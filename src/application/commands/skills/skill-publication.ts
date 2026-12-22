import type { CliExecutionContext } from "../../contracts/cli.ts";
import type { BundledSkillAgentName } from "./managed-skill-agents.ts";
import type { ManagedSkillHostInstallation } from "./managed-skill-hosts.ts";

import { mkdir, realpath, rename, symlink } from "node:fs/promises";
import { basename, dirname, join, relative } from "node:path";
import process from "node:process";
import { isDeepStrictEqual } from "node:util";
import { randomUUIDv7 } from "bun";
import {
    publishBundledSkillInstallation,
    removePath,
    removeSymbolicLink,
} from "./bundled-skill-filesystem.ts";
import { resolveManagedSkillAgentHomeDirectory } from "./managed-skill-agents.ts";
import {
    resolveAvailableManagedSkillHosts,
    resolveManagedSkillHostInstallations,
    sharedSkillHostAgentName,
} from "./managed-skill-hosts.ts";
import { resolveManagedSkillsDirectoryPath } from "./managed-skill-paths.ts";
import { compareSkillDirectoryContent } from "./skill-directory-comparison.ts";
import { readSkillDirectoryState, resolvesToSamePath } from "./skill-directory-state.ts";

// A skill is released once, into the universal `~/.agents/skills` directory,
// and every other agent links to that copy. "copy" is what the shared
// directory itself receives, and the fallback for a host that cannot link.
export type SkillPublicationMode = "copy" | "link";

type SkillInstallationTarget = Pick<
    ManagedSkillHostInstallation,
    "installedSkillDirectoryPath" | "sharedSkillDirectoryPath"
>;

// Publishes one skill into one host. A host that reads the shared directory
// itself gets a real copy; any other host links to the shared copy, so callers
// publishing to several hosts must go through `sortSharedInstallationsFirst`.
//
// The host falls back to a copy of the canonical source when there is no usable
// shared copy of the same skill (the path belongs to somebody else, holds
// another version because its own publication failed or was skipped, or is
// itself a link) or when the filesystem refuses the link.
export async function publishSkillInstallation(options: {
    canonicalSkillDirectoryPath: string;
    installation: SkillInstallationTarget;
}): Promise<SkillPublicationMode> {
    const { canonicalSkillDirectoryPath, installation } = options;
    const { installedSkillDirectoryPath, sharedSkillDirectoryPath } = installation;

    if (
        sharedSkillDirectoryPath !== undefined
        && await holdsSamePublication(sharedSkillDirectoryPath, canonicalSkillDirectoryPath)
        && await linkSkillDirectory(sharedSkillDirectoryPath, installedSkillDirectoryPath)
    ) {
        return "link";
    }

    await publishBundledSkillInstallation({
        canonicalSkillDirectoryPath,
        installedSkillDirectoryPath,
    });

    return "copy";
}

// Turns an up-to-date host copy back into a link to the shared copy. Copies
// come from releases that published one per agent, including an older `oo` that
// is still in use next to this one. Only a copy whose content equals the shared
// one is replaced, so a copy the user has edited is never discarded. Returns
// whether the host was changed to a link.
export async function relinkSkillInstallation(
    installation: SkillInstallationTarget,
): Promise<boolean> {
    const { installedSkillDirectoryPath, sharedSkillDirectoryPath } = installation;

    if (
        sharedSkillDirectoryPath === undefined
        || !(await isRealManagedSkillDirectory(installedSkillDirectoryPath))
        || !(await isRealManagedSkillDirectory(sharedSkillDirectoryPath))
        || await compareSkillDirectoryContent(
            installedSkillDirectoryPath,
            sharedSkillDirectoryPath,
        ) !== "equal"
    ) {
        return false;
    }

    if (await linkSkillDirectory(sharedSkillDirectoryPath, installedSkillDirectoryPath)) {
        return true;
    }

    // Linking can fail after the old copy is gone. Put the copy back rather
    // than leave the agent without the skill.
    if ((await readSkillDirectoryState(installedSkillDirectoryPath)).kind === "missing") {
        await publishBundledSkillInstallation({
            canonicalSkillDirectoryPath: sharedSkillDirectoryPath,
            installedSkillDirectoryPath,
        });
    }

    return false;
}

// Makes a local skill created in the shared directory available to every other
// agent. A name an agent already uses is left alone, and there is no copy
// fallback: a local skill is edited in place, so a copy would only go stale. A
// skill created anywhere else belongs to that one agent. Returns the agents
// that now link to the skill.
export async function linkLocalSkill(options: {
    context: Pick<CliExecutionContext, "env" | "logger">;
    skillDirectoryPath: string;
}): Promise<BundledSkillAgentName[]> {
    const { context, skillDirectoryPath } = options;

    if (!(await isSharedSkillDirectory(context.env, skillDirectoryPath))) {
        return [];
    }

    const linkedAgentNames: BundledSkillAgentName[] = [];
    // The skill itself is in place; an agent directory that cannot be read or
    // written is no reason to fail its creation or to skip the other agents.
    const reportHostError = (agentName: BundledSkillAgentName, error: unknown): void => {
        context.logger.warn(
            { agentName, err: error, skillDirectoryPath },
            "Local skill could not be linked into an agent skill directory.",
        );
    };
    const hosts = await resolveAvailableManagedSkillHosts(context.env, {
        onHostError: reportHostError,
    });

    for (const { agentName, installedSkillDirectoryPath, sharedSkillDirectoryPath }
        of resolveManagedSkillHostInstallations(hosts, basename(skillDirectoryPath))) {
        try {
            if (
                sharedSkillDirectoryPath !== undefined
                && (await readSkillDirectoryState(installedSkillDirectoryPath)).kind === "missing"
                && await linkMissingSkillDirectory(
                    sharedSkillDirectoryPath,
                    installedSkillDirectoryPath,
                )
            ) {
                linkedAgentNames.push(agentName);
            }
        }
        catch (error) {
            reportHostError(agentName, error);
        }
    }

    return linkedAgentNames;
}

// Whether a readable skill directory lies in the directory other agents link to.
export async function isSharedSkillDirectory(
    env: Record<string, string | undefined>,
    skillDirectoryPath: string,
): Promise<boolean> {
    try {
        return await resolvesToSamePath(
            dirname(skillDirectoryPath),
            resolveManagedSkillsDirectoryPath(
                resolveManagedSkillAgentHomeDirectory(env, sharedSkillHostAgentName),
            ),
        );
    }
    catch {
        // The skill itself is readable, so a shared directory that is not must
        // be somewhere else.
        return false;
    }
}

// Links can only be made once the copy they point to is in place.
export function sortSharedInstallationsFirst<Installation extends SkillInstallationTarget>(
    installations: readonly Installation[],
): Installation[] {
    return [
        ...installations.filter(item => item.sharedSkillDirectoryPath === undefined),
        ...installations.filter(item => item.sharedSkillDirectoryPath !== undefined),
    ];
}

// Removal goes the other way: some agents abort their whole skill scan on a
// dangling link, so no link may outlive the copy it points to.
export function sortLinkedInstallationsFirst<Installation extends SkillInstallationTarget>(
    installations: readonly Installation[],
): Installation[] {
    return [
        ...installations.filter(item => item.sharedSkillDirectoryPath !== undefined),
        ...installations.filter(item => item.sharedSkillDirectoryPath === undefined),
    ];
}

// Creates a function that removes installations of one uninstall run, given in
// `sortLinkedInstallationsFirst` order. When a link cannot be removed, the
// shared copy it points to is kept as well: the function returns `false` for
// that copy instead of removing it. A removal that fails throws.
export function createSkillInstallationRemover(): (
    installation: SkillInstallationTarget,
) => Promise<boolean> {
    const keptSharedSkillDirectoryPaths = new Set<string>();

    return async ({ installedSkillDirectoryPath, sharedSkillDirectoryPath }) => {
        if (sharedSkillDirectoryPath === undefined) {
            for (const keptPath of keptSharedSkillDirectoryPaths) {
                if (await resolvesToSamePath(installedSkillDirectoryPath, keptPath)) {
                    return false;
                }
            }
        }

        try {
            await removePath(installedSkillDirectoryPath);
        }
        catch (error) {
            if (
                sharedSkillDirectoryPath !== undefined
                && await resolvesToSamePath(
                    installedSkillDirectoryPath,
                    sharedSkillDirectoryPath,
                ).catch(() => true)
            ) {
                keptSharedSkillDirectoryPaths.add(sharedSkillDirectoryPath);
            }

            throw error;
        }

        return true;
    };
}

async function holdsSamePublication(
    sharedSkillDirectoryPath: string,
    canonicalSkillDirectoryPath: string,
): Promise<boolean> {
    const [sharedState, canonicalState] = await Promise.all([
        readSkillDirectoryState(sharedSkillDirectoryPath),
        readSkillDirectoryState(canonicalSkillDirectoryPath),
    ]);

    return sharedState.kind === "managed"
        && sharedState.publicationCurrent
        && canonicalState.kind === "managed"
        && isDeepStrictEqual(sharedState.metadata, canonicalState.metadata);
}

async function isRealManagedSkillDirectory(skillDirectoryPath: string): Promise<boolean> {
    const state = await readSkillDirectoryState(skillDirectoryPath);

    return state.kind === "managed" && state.publicationCurrent;
}

// Replaces whatever is at `linkPath` with a link to the shared copy. The link
// is created next to its final path and read through before anything is
// removed, so a filesystem that refuses or cannot follow links leaves the
// existing installation untouched. Any failure is reported as `false`: the
// caller's copy fallback either succeeds or raises the error worth showing.
async function linkSkillDirectory(
    sharedSkillDirectoryPath: string,
    linkPath: string,
): Promise<boolean> {
    let temporaryLinkPath: string | undefined;

    try {
        const linkParentPath = dirname(linkPath);

        await mkdir(linkParentPath, { recursive: true });

        // Already linked. This also covers a path that is the shared copy itself,
        // reached through an aliased directory: replacing that would destroy it.
        if (await resolvesToSamePath(linkPath, sharedSkillDirectoryPath)) {
            return true;
        }

        const realLinkParentPath = await realpath(linkParentPath);

        temporaryLinkPath = join(realLinkParentPath, `.oo-link-${randomUUIDv7()}`);
        await createDirectoryLink(
            sharedSkillDirectoryPath,
            realLinkParentPath,
            temporaryLinkPath,
        );

        if ((await readSkillDirectoryState(temporaryLinkPath)).kind !== "managed") {
            await removePath(temporaryLinkPath);
            return false;
        }

        await removePath(linkPath);
        await rename(temporaryLinkPath, linkPath);

        return true;
    }
    catch {
        if (temporaryLinkPath !== undefined) {
            await removePath(temporaryLinkPath).catch(() => undefined);
        }

        return false;
    }
}

// Creates a link at a path nothing occupies. Unlike `linkSkillDirectory` it
// never replaces anything, not even an entry that appears at the last moment:
// creating the link fails then, and the error is thrown.
async function linkMissingSkillDirectory(
    sharedSkillDirectoryPath: string,
    linkPath: string,
): Promise<boolean> {
    const linkParentPath = dirname(linkPath);

    await mkdir(linkParentPath, { recursive: true });
    await createDirectoryLink(
        sharedSkillDirectoryPath,
        await realpath(linkParentPath),
        linkPath,
    );

    if ((await readSkillDirectoryState(linkPath)).kind === "managed") {
        return true;
    }

    await removeSymbolicLink(linkPath);

    return false;
}

async function createDirectoryLink(
    sharedSkillDirectoryPath: string,
    realLinkParentPath: string,
    linkPath: string,
): Promise<void> {
    if (process.platform === "win32") {
        // Junctions need no elevated privilege, but take absolute targets only.
        await symlink(sharedSkillDirectoryPath, linkPath, "junction");
        return;
    }

    // Relative, so the links survive a home directory that is moved or mounted
    // elsewhere. The agent home is resolved, but a linked `skills` directory in
    // it is not: links keep working when it is pointed somewhere else.
    const sharedSkillsDirectoryPath = dirname(sharedSkillDirectoryPath);
    const linkTargetPath = join(
        await realpath(dirname(sharedSkillsDirectoryPath)),
        basename(sharedSkillsDirectoryPath),
        basename(sharedSkillDirectoryPath),
    );

    await symlink(relative(realLinkParentPath, linkTargetPath), linkPath, "dir");
}
