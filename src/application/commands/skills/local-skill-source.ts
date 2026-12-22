import type { BundledSkillAgentName } from "./managed-skill-agents.ts";

import { lstat, realpath } from "node:fs/promises";
import { removePath } from "./bundled-skill-filesystem.ts";
import {
    availableBundledSkillAgentNames,
    resolveManagedSkillAgentHomeDirectory,
} from "./managed-skill-agents.ts";
import { readSkillsDirectoryEntries } from "./managed-skill-listings.ts";
import {
    resolveManagedSkillDirectoryPath,
    resolveManagedSkillsDirectoryPath,
} from "./managed-skill-paths.ts";
import {
    managedMetadataOfKind,
    readSkillDirectoryState,
} from "./skill-directory-state.ts";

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
    // Every agent is scanned even when one is requested: its skill may be the
    // one that other agents link to.
    const entries = (await Promise.all(
        availableBundledSkillAgentNames.map(
            agentName => listAgentLocalSkillEntries(context.env, agentName),
        ),
    )).flat();
    const linkedRealPaths = new Set(
        entries.filter(entry => !entry.isLink).map(entry => entry.realPath),
    );

    return entries
        .filter(entry => options.agentName === undefined
            ? !entry.isLink || !linkedRealPaths.has(entry.realPath)
            : entry.agentName === options.agentName)
        .map(entry => ({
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
}

// Removes a local skill together with the links to it. The links go first, so
// that none of them is left dangling.
export async function removeLocalSkillSource(source: LocalSkillSource): Promise<void> {
    for (const { path } of [...source.links, source]) {
        await removePath(path);
    }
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
