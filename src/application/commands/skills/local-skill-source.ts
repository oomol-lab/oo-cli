import type { BundledSkillAgentName } from "./managed-skill-agents.ts";

import { lstat, realpath } from "node:fs/promises";
import {
    availableBundledSkillAgentNames,
    resolveManagedSkillAgentHomeDirectory,
} from "./managed-skill-agents.ts";
import { sharedSkillHostAgentName } from "./managed-skill-hosts.ts";
import { readSkillsDirectoryEntries } from "./managed-skill-listings.ts";
import {
    resolveManagedSkillDirectoryPath,
    resolveManagedSkillsDirectoryPath,
} from "./managed-skill-paths.ts";
import {
    managedMetadataOfKind,
    readSkillDirectoryState,
    resolvesToSamePath,
} from "./skill-directory-state.ts";
import { createSkillInstallationRemover } from "./skill-publication.ts";

interface LocalSkillLocation {
    agentName: BundledSkillAgentName;
    path: string;
}

export interface LocalSkillSource extends LocalSkillLocation {
    /**
     * Other agents that reach this same skill through a link. They hold no
     * skill of their own, so they never count as separate sources.
     */
    links: LocalSkillLocation[];
    name: string;
    /**
     * Set when an agent that may link to this skill could not be read, so
     * `links` may be incomplete and the skill must not be removed.
     */
    unreadableLinksError?: unknown;
}

interface LocalSkillEntry extends LocalSkillLocation {
    isLink: boolean;
    name: string;
    realPath: string;
}

export interface LocalSkillSourceContext {
    env: Record<string, string | undefined>;
}

export async function findLocalSkillSources(options: {
    agentName?: BundledSkillAgentName;
    context: LocalSkillSourceContext;
    skillName: string;
}): Promise<LocalSkillSource[]> {
    const sources = await listLocalSkillSources(options.context, {
        agentName: options.agentName,
    });

    return sources.filter(source => source.name === options.skillName);
}

export async function listLocalSkillSources(
    context: LocalSkillSourceContext,
    options: {
        agentName?: BundledSkillAgentName;
    } = {},
): Promise<LocalSkillSource[]> {
    let unreadableAgentError: unknown;
    // Every agent is scanned even when one is requested: its skill may be the
    // one that other agents link to. The other agents are not what was asked
    // for, so one that cannot be read does not fail the listing.
    const entries = (await Promise.all(
        availableBundledSkillAgentNames.map(async (agentName) => {
            try {
                return await listAgentLocalSkillEntries(context.env, agentName);
            }
            catch (error) {
                if (options.agentName === undefined || options.agentName === agentName) {
                    throw error;
                }

                unreadableAgentError = error;

                return [];
            }
        }),
    )).flat();
    const linkedRealPaths = new Set(
        entries.filter(entry => !entry.isLink).map(entry => entry.realPath),
    );

    const sources = entries
        .filter(entry => options.agentName === undefined
            ? !entry.isLink || !linkedRealPaths.has(entry.realPath)
            : entry.agentName === options.agentName)
        .map((entry): LocalSkillSource => ({
            agentName: entry.agentName,
            links: entry.isLink
                ? []
                : entries
                        .filter(other => other.isLink && other.realPath === entry.realPath)
                        .map(({ agentName, path }) => ({ agentName, path })),
            name: entry.name,
            path: entry.path,
        }))
        .sort(compareLocalSkillSources);

    if (unreadableAgentError !== undefined) {
        for (const source of sources) {
            if (await isSharedSkillDirectory(context.env, source)) {
                source.unreadableLinksError = unreadableAgentError;
            }
        }
    }

    return sources;
}

// Only skills in the shared directory are linked into other agents.
async function isSharedSkillDirectory(
    env: Record<string, string | undefined>,
    { name, path }: Pick<LocalSkillSource, "name" | "path">,
): Promise<boolean> {
    if ((await lstat(path)).isSymbolicLink()) {
        return false;
    }

    try {
        return await resolvesToSamePath(path, resolveManagedSkillDirectoryPath(
            resolveManagedSkillAgentHomeDirectory(env, sharedSkillHostAgentName),
            name,
        ));
    }
    catch {
        // `path` itself is readable, so an unreadable shared directory is
        // somewhere else.
        return false;
    }
}

export interface LocalSkillRemoval extends LocalSkillLocation {
    error?: unknown;
    /** The skill itself is "kept" while a link to it could not be removed. */
    status: "failed" | "kept" | "removed";
}

// Removes a local skill together with the links to it, links first. Reports
// every location, the skill itself first; a failure does not stop the others.
// Nothing is removed when not every link could be found.
export async function removeLocalSkillSource(
    source: LocalSkillSource,
): Promise<LocalSkillRemoval[]> {
    if (source.unreadableLinksError !== undefined) {
        return [{
            agentName: source.agentName,
            error: source.unreadableLinksError,
            path: source.path,
            status: "failed",
        }];
    }

    const removeInstallation = createSkillInstallationRemover();
    const removeLocation = async (
        { agentName, path }: LocalSkillLocation,
        sharedSkillDirectoryPath?: string,
    ): Promise<LocalSkillRemoval> => {
        try {
            const removed = await removeInstallation({
                installedSkillDirectoryPath: path,
                sharedSkillDirectoryPath,
            });

            return { agentName, path, status: removed ? "removed" : "kept" };
        }
        catch (error) {
            return { agentName, error, path, status: "failed" };
        }
    };
    const linkRemovals: LocalSkillRemoval[] = [];

    for (const link of source.links) {
        linkRemovals.push(await removeLocation(link, source.path));
    }

    return [await removeLocation(source), ...linkRemovals];
}

export async function isLocalSkillDirectory(
    skillDirectoryPath: string,
): Promise<boolean> {
    const state = await readSkillDirectoryState(skillDirectoryPath);

    return managedMetadataOfKind(state, "local") !== undefined;
}

async function listAgentLocalSkillEntries(
    env: Record<string, string | undefined>,
    agentName: BundledSkillAgentName,
): Promise<LocalSkillEntry[]> {
    const homeDirectory = resolveManagedSkillAgentHomeDirectory(env, agentName);
    const skillsDirectoryPath = resolveManagedSkillsDirectoryPath(homeDirectory);
    const skillNames = await readSkillsDirectoryEntries(skillsDirectoryPath);
    const entries = await Promise.all(
        skillNames.map(async (skillName) => {
            const path = resolveManagedSkillDirectoryPath(homeDirectory, skillName);

            if (!(await isLocalSkillDirectory(path))) {
                return undefined;
            }

            return {
                agentName,
                isLink: (await lstat(path)).isSymbolicLink(),
                name: skillName,
                path,
                realPath: await realpath(path),
            } satisfies LocalSkillEntry;
        }),
    );

    return entries.filter(entry => entry !== undefined);
}

function compareLocalSkillSources(
    left: LocalSkillSource,
    right: LocalSkillSource,
): number {
    const nameDifference = left.name.localeCompare(right.name);

    if (nameDifference !== 0) {
        return nameDifference;
    }

    return left.agentName.localeCompare(right.agentName);
}
