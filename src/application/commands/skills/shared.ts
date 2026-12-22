import type { CliExecutionContext } from "../../contracts/cli.ts";

import type { SkillAutoTriggerPolicy } from "./auto-trigger-policy.ts";
import type {
    BundledSkillAgentName,
    BundledSkillName,
} from "./embedded-assets.ts";
import type {
    ManagedSkillInstallPublication,
    ManagedSkillInstallSummary,
} from "./install-output.ts";
import type {
    ManagedSkillHost,
    ManagedSkillHostInstallation,
} from "./managed-skill-hosts.ts";
import { mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { CliUserError } from "../../contracts/cli.ts";
import { readSkillAutoTriggerPolicy } from "./auto-trigger-policy.ts";
import { removePath } from "./bundled-skill-filesystem.ts";
import {
    writeInstalledBundledSkillMetadata,
} from "./bundled-skill-observation.ts";
import {
    resolveBundledSkillCanonicalDirectoryPath,
} from "./bundled-skill-paths.ts";
import {
    availableBundledSkillNames,
    getBundledSkillFiles,
    readBundledSkillFileContent,
} from "./embedded-assets.ts";
import {
    createMissingManagedSkillHostError,
    resolveAvailableManagedSkillHosts,
    resolveManagedSkillHostInstallation,
    resolveManagedSkillPublicationHosts,
} from "./managed-skill-hosts.ts";
import {
    isBundledSkillDirectoryWritable,
    readSkillDirectoryState,
} from "./skill-directory-state.ts";
import {
    publishSkillInstallation,
    sortSharedInstallationsFirst,
} from "./skill-publication.ts";

export interface BundledSkillHostInstallation extends ManagedSkillHostInstallation {
    canonicalSkillDirectoryPath: string;
}

export async function installBundledSkill(
    skillName: BundledSkillName,
    context: CliExecutionContext,
    options: { force?: boolean } = {},
): Promise<ManagedSkillInstallSummary> {
    const force = options.force === true;
    const installations = await resolveBundledSkillPublicationInstallations(
        context,
        skillName,
    );

    if (installations.length === 0) {
        throw createMissingManagedSkillHostError(context.env);
    }

    for (const installation of installations) {
        await validateBundledSkillInstallationTarget(
            skillName,
            installation,
            context,
            force,
        );
    }

    const publications: ManagedSkillInstallPublication[] = [];
    const autoTriggerPolicy = await readSkillAutoTriggerPolicy(
        context.settingsStore,
    );

    const canonicalSkillDirectoryPath = await writeBundledSkillCanonical({
        autoTriggerPolicy,
        settingsFilePath: context.settingsStore.getFilePath(),
        skillName,
        version: context.version,
    });

    for (const installation of sortSharedInstallationsFirst(installations)) {
        const publicationMode = await publishSkillInstallation({
            canonicalSkillDirectoryPath,
            installation,
        });

        publications.push({
            agentName: installation.agentName,
            path: installation.installedSkillDirectoryPath,
        });
        context.logger.info(
            {
                agentName: installation.agentName,
                canonicalPath: canonicalSkillDirectoryPath,
                path: installation.installedSkillDirectoryPath,
                publicationMode,
                skillName,
                version: context.version,
            },
            "Bundled skill installed explicitly.",
        );
    }

    return {
        name: skillName,
        publications,
    };
}

// Rewrites the one canonical copy every host is published from. The
// auto-trigger policy is required rather than defaulted: this is the only path
// by which a policy change reaches disk, so a caller that forgets it would
// silently publish skills that ignore the user's configuration.
export async function writeBundledSkillCanonical(options: {
    autoTriggerPolicy: SkillAutoTriggerPolicy;
    settingsFilePath: string;
    skillName: BundledSkillName;
    version: string;
}): Promise<string> {
    const canonicalSkillDirectoryPath = resolveBundledSkillCanonicalDirectoryPath(
        options.settingsFilePath,
        options.skillName,
    );

    await removePath(canonicalSkillDirectoryPath);
    await mkdir(canonicalSkillDirectoryPath, { recursive: true });

    for (const file of getBundledSkillFiles(options.skillName)) {
        const destinationPath = join(
            canonicalSkillDirectoryPath,
            file.relativePath,
        );

        await mkdir(dirname(destinationPath), { recursive: true });
        await Bun.write(
            destinationPath,
            await readBundledSkillFileContent(file, options.autoTriggerPolicy),
        );
    }

    await writeInstalledBundledSkillMetadata(
        canonicalSkillDirectoryPath,
        {
            version: options.version,
        },
    );

    return canonicalSkillDirectoryPath;
}

// Where the skill may be installed, including agents the user excluded.
export async function resolveAvailableBundledSkillHostInstallations(
    context: Pick<CliExecutionContext, "env" | "settingsStore">,
    skillName: BundledSkillName,
): Promise<BundledSkillHostInstallation[]> {
    return createBundledSkillHostInstallations(
        await resolveAvailableManagedSkillHosts(context.env),
        skillName,
        context.settingsStore.getFilePath(),
    );
}

// Where installing the skill puts it, without the agents the user excluded.
export async function resolveBundledSkillPublicationInstallations(
    context: Pick<CliExecutionContext, "env" | "settingsStore">,
    skillName: BundledSkillName,
): Promise<BundledSkillHostInstallation[]> {
    return createBundledSkillHostInstallations(
        await resolveManagedSkillPublicationHosts(context),
        skillName,
        context.settingsStore.getFilePath(),
    );
}

function createBundledSkillHostInstallations(
    hosts: readonly ManagedSkillHost[],
    skillName: BundledSkillName,
    settingsFilePath: string,
): BundledSkillHostInstallation[] {
    return hosts.map(host => ({
        ...resolveManagedSkillHostInstallation(host, skillName),
        canonicalSkillDirectoryPath: resolveBundledSkillCanonicalDirectoryPath(
            settingsFilePath,
            skillName,
        ),
    }) satisfies BundledSkillHostInstallation);
}

export function isBundledSkillName(value: string): value is BundledSkillName {
    return availableBundledSkillNames.includes(value as BundledSkillName);
}

// A bare argument is treated directly as a registry package specifier (rather
// than a skill name) when it is a scoped package identity: it starts with "@"
// and contains a "/" separator. Skill names never contain a path separator, so
// this disambiguation never collides with a real skill name.
export function isScopedPackageName(value: string): boolean {
    return value.startsWith("@") && value.includes("/");
}

async function validateBundledSkillInstallationTarget(
    skillName: BundledSkillName,
    installation: BundledSkillHostInstallation,
    context: Pick<CliExecutionContext, "logger">,
    force: boolean,
): Promise<void> {
    const installedState = await readSkillDirectoryState(
        installation.installedSkillDirectoryPath,
    );

    if (
        !isBundledSkillDirectoryWritable(installedState, {
            reclaimNonDirectory: true,
        })
    ) {
        reportUnmanagedBundledSkillConflict(context.logger, {
            agentName: installation.agentName,
            blockedMessage: "Bundled skill install was blocked by an unmanaged directory.",
            errorKey: "errors.skills.nameConflict",
            force,
            forcedMessage: "Forcefully overwriting unmanaged skill directory because --force was set.",
            path: installation.installedSkillDirectoryPath,
            skillName,
        });
    }

    const canonicalState = await readSkillDirectoryState(
        installation.canonicalSkillDirectoryPath,
    );

    if (
        isBundledSkillDirectoryWritable(canonicalState, {
            reclaimNonDirectory: true,
        })
    ) {
        return;
    }

    reportUnmanagedBundledSkillConflict(context.logger, {
        agentName: installation.agentName,
        blockedMessage: "Bundled skill install was blocked by an unmanaged canonical directory.",
        errorKey: "errors.skills.storageConflict",
        force,
        forcedMessage: "Forcefully overwriting unmanaged bundled skill canonical storage because --force was set.",
        path: installation.canonicalSkillDirectoryPath,
        skillName,
    });
}

function reportUnmanagedBundledSkillConflict(
    logger: Pick<CliExecutionContext["logger"], "warn">,
    options: {
        agentName: BundledSkillAgentName;
        blockedMessage: string;
        errorKey: string;
        force: boolean;
        forcedMessage: string;
        path: string;
        skillName: BundledSkillName;
    },
): void {
    const logFields = {
        agentName: options.agentName,
        path: options.path,
        skillName: options.skillName,
    };

    if (options.force) {
        logger.warn(logFields, options.forcedMessage);
        return;
    }

    logger.warn(logFields, options.blockedMessage);
    throw new CliUserError(options.errorKey, 1, {
        name: options.skillName,
        path: options.path,
    });
}
