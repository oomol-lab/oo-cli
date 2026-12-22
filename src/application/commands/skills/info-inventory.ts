import type { CliExecutionContext } from "../../contracts/cli.ts";
import type { BundledSkillAgentName } from "./embedded-assets.ts";
import type {
    InstalledSkill,
    InstalledSkillAgentCopy,
    InstalledSkillKind,
} from "./installed-skills.ts";
import { readFile, realpath } from "node:fs/promises";
import { join } from "node:path";
import {
    toNonBlankString,
} from "./blank-string.ts";
import {
    resolveBundledSkillCanonicalDirectoryPath,
} from "./bundled-skill-paths.ts";
import { readInstalledSkills } from "./installed-skills.ts";
import {
    resolveManagedSkillCanonicalDirectoryPath,
} from "./managed-skill-paths.ts";
import {
    isBundledSkillName,
} from "./shared.ts";
import { compareSkillDirectoryContent } from "./skill-directory-comparison.ts";
import {
    hasFrontmatter,
    isSkillFrontmatterRecord,
    parseSkillMarkdownMatter,
} from "./skill-frontmatter.ts";

export type SkillInventoryKind = InstalledSkillKind;

export type SkillHostStatus = "installed";

export type SkillHostControlState
    = | "controlled"
        | "modified"
        | "non-managed"
        | "unknown";

export interface SkillInventoryHostEntry {
    agentId: BundledSkillAgentName;
    status: SkillHostStatus;
    path: string;
    sourcePath: string | null;
    version: string | null;
    controlState: SkillHostControlState;
}

export interface SkillInventoryEntry {
    id: string;
    name: string;
    kind: SkillInventoryKind;
    packageName: string | null;
    version: string | null;
    description: string;
    hosts: SkillInventoryHostEntry[];
}

export interface SkillInventorySummary {
    bundledSkills: number;
    registrySkills: number;
    localSkills: number;
}

export interface SkillInventory {
    summary: SkillInventorySummary;
    skills: SkillInventoryEntry[];
}

export interface CollectSkillsInfoInventoryOptions {
    agentName?: BundledSkillAgentName;
    source?: SkillInventoryKind;
}

type InventoryContext = Pick<CliExecutionContext, "env" | "settingsStore">;

/**
 * `summary` always reflects the unfiltered inventory; `skills` reflects the
 * requested view. Default view hides local skills; pass `source: "local"` to
 * include them.
 */
export async function collectSkillsInfoInventory(
    context: InventoryContext,
    options: CollectSkillsInfoInventoryOptions = {},
): Promise<SkillInventory> {
    const fullInventory = await scanFullInventory(context);
    const summary = computeSummary(fullInventory);
    const filtered = applyFilters(fullInventory, options);

    return {
        summary,
        skills: filtered,
    };
}

async function scanFullInventory(
    context: InventoryContext,
): Promise<SkillInventoryEntry[]> {
    const settingsFilePath = context.settingsStore.getFilePath();
    const installedSkills = await readInstalledSkills(context.env, settingsFilePath);
    const builtEntries = await Promise.all(
        installedSkills.map(skill =>
            buildSkillInventoryEntry(skill, settingsFilePath),
        ),
    );

    // Rows arrive in the documented inventory order (bundled in embedded
    // order, then registry, then local, names sorted within each kind), so no
    // re-sort is needed here.
    return builtEntries.filter(entry => entry !== undefined);
}

async function buildSkillInventoryEntry(
    skill: InstalledSkill,
    settingsFilePath: string,
): Promise<SkillInventoryEntry | undefined> {
    // Canonical-only rows have no host copy and stay out of the inventory
    // view; update/check-update/sync still see them through the shared rows.
    if (skill.agents.length === 0) {
        return undefined;
    }

    const skillSourcePath = resolveSkillSourcePath(skill, settingsFilePath);
    const hosts = await Promise.all(
        skill.agents.map(async (copy): Promise<SkillInventoryHostEntry> => {
            // Hosts without metadata shadow the managed skill name but are not
            // tied to its canonical source, so they surface sourcePath=null.
            const sourcePath = copy.state === "unmanaged"
                ? null
                : skillSourcePath;
            const controlState = await resolveHostControlState({
                copy,
                sourcePath,
                kind: skill.kind,
            });

            return {
                agentId: copy.agentName,
                status: "installed",
                path: copy.path,
                sourcePath,
                version: copy.version ?? null,
                controlState,
            };
        }),
    );

    const description = await readSkillDescription({
        sourcePath: skillSourcePath,
        hosts,
    });

    return {
        id: skill.name,
        name: skill.name,
        kind: skill.kind,
        packageName: skill.packageName ?? null,
        version: skill.version ?? null,
        description,
        hosts,
    };
}

function resolveSkillSourcePath(
    skill: Pick<InstalledSkill, "kind" | "name">,
    settingsFilePath: string,
): string | null {
    switch (skill.kind) {
        case "bundled":
            return isBundledSkillName(skill.name)
                ? resolveBundledSkillCanonicalDirectoryPath(settingsFilePath, skill.name)
                : null;
        case "registry":
            return resolveManagedSkillCanonicalDirectoryPath(settingsFilePath, skill.name);
        case "local":
            // Local skills are their own source.
            return null;
    }
}

interface ResolveHostControlStateInput {
    copy: Pick<InstalledSkillAgentCopy, "path" | "state">;
    sourcePath: string | null;
    kind: SkillInventoryKind;
}

export async function resolveHostControlState(
    input: ResolveHostControlStateInput,
): Promise<SkillHostControlState> {
    if (input.copy.state === "unmanaged") {
        return "non-managed";
    }

    if (input.copy.state === "unparseable") {
        return "unknown";
    }

    if (input.kind === "local") {
        return "controlled";
    }

    if (input.sourcePath === null) {
        return "unknown";
    }

    // Symlink fast path: equal realpaths short-circuit the content compare.
    try {
        const [hostReal, sourceReal] = await Promise.all([
            realpath(input.copy.path),
            realpath(input.sourcePath),
        ]);

        if (hostReal === sourceReal) {
            return "controlled";
        }
    }
    catch {
        // Fall through to content comparison; it will yield "unreadable" if
        // either side is missing, which maps to "unknown".
    }

    const verdict = await compareSkillDirectoryContent(
        input.copy.path,
        input.sourcePath,
    );

    switch (verdict) {
        case "equal":
            return "controlled";
        case "different":
            return "modified";
        case "unreadable":
            return "unknown";
    }
}

interface ReadSkillDescriptionOptions {
    sourcePath: string | null;
    hosts: readonly SkillInventoryHostEntry[];
}

async function readSkillDescription(
    options: ReadSkillDescriptionOptions,
): Promise<string> {
    // Try canonical source first (most authoritative).
    if (options.sourcePath !== null) {
        const description = await readSkillDescriptionFromSkillMd(options.sourcePath);

        if (description !== undefined) {
            return description;
        }
    }

    // Fallback: read SKILL.md from the first installed host directory.
    for (const host of options.hosts) {
        const description = await readSkillDescriptionFromSkillMd(host.path);

        if (description !== undefined) {
            return description;
        }
    }

    return "";
}

async function readSkillDescriptionFromSkillMd(
    skillDirectoryPath: string,
): Promise<string | undefined> {
    let content: string;

    try {
        content = await readFile(join(skillDirectoryPath, "SKILL.md"), "utf8");
    }
    catch {
        return undefined;
    }

    if (!hasFrontmatter(content)) {
        return undefined;
    }

    let parsed;

    try {
        parsed = parseSkillMarkdownMatter(content);
    }
    catch {
        return undefined;
    }

    if (!isSkillFrontmatterRecord(parsed.data)) {
        return undefined;
    }

    return toNonBlankString(parsed.data.description);
}

function computeSummary(entries: readonly SkillInventoryEntry[]): SkillInventorySummary {
    const summary: SkillInventorySummary = {
        bundledSkills: 0,
        registrySkills: 0,
        localSkills: 0,
    };

    for (const entry of entries) {
        switch (entry.kind) {
            case "bundled":
                summary.bundledSkills += 1;
                break;
            case "registry":
                summary.registrySkills += 1;
                break;
            case "local":
                summary.localSkills += 1;
                break;
        }
    }

    return summary;
}

function applyFilters(
    entries: readonly SkillInventoryEntry[],
    options: CollectSkillsInfoInventoryOptions,
): SkillInventoryEntry[] {
    const sourceFilter: SkillInventoryKind | "default" = options.source ?? "default";
    const agentFilter = options.agentName;
    const result: SkillInventoryEntry[] = [];

    for (const entry of entries) {
        if (sourceFilter === "default") {
            // Default view hides local skills (matches historical `oo skills list` behavior).
            if (entry.kind === "local") {
                continue;
            }
        }
        else if (entry.kind !== sourceFilter) {
            continue;
        }

        if (agentFilter === undefined) {
            result.push(entry);
            continue;
        }

        const filteredHosts = entry.hosts.filter(host => host.agentId === agentFilter);

        if (filteredHosts.length === 0) {
            continue;
        }

        result.push({
            ...entry,
            hosts: filteredHosts,
        });
    }

    return result;
}
