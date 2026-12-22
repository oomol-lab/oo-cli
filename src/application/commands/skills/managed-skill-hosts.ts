import type { Stats } from "node:fs";
import type { BundledSkillAgentName } from "./managed-skill-agents.ts";

import { lstat, realpath } from "node:fs/promises";
import { join } from "node:path";
import { CliUserError } from "../../contracts/cli.ts";
import { isFileMissingError, isPathMissingError } from "../../shared/fs-errors.ts";
import { directoryExists } from "./bundled-skill-observation.ts";
import {
    availableBundledSkillAgentNames,
    readExplicitManagedSkillAgentHomeDirectory,
    readManagedSkillAgent,
    resolveManagedSkillAgentHomeDirectory,
} from "./managed-skill-agents.ts";
import {
    resolveManagedSkillDirectoryPath,
    resolveManagedSkillsDirectoryPath,
} from "./managed-skill-paths.ts";

export interface ManagedSkillHost {
    agentName: BundledSkillAgentName;
    homeDirectory: string;
    /**
     * The universal `~/.agents/skills` directory this host links its skills
     * to. Absent when the host reads that directory itself, when the user
     * moved the host's home through its environment variable, or when the
     * directory cannot be used; such a host receives real copies.
     */
    sharedSkillsDirectoryPath?: string;
}

export interface ManagedSkillHostInstallation extends ManagedSkillHost {
    installedSkillDirectoryPath: string;
    sharedSkillDirectoryPath?: string;
}

const sharedSkillHostAgentName = "universal" satisfies BundledSkillAgentName;

export async function resolveAvailableManagedSkillHosts(
    env: Record<string, string | undefined>,
): Promise<ManagedSkillHost[]> {
    const hosts = await Promise.all(
        availableBundledSkillAgentNames.map(async (agentName) => {
            const homeDirectory = resolveManagedSkillAgentHomeDirectory(env, agentName);

            // Always-provision hosts (the universal `~/.agents` host) are treated
            // as available even when their home directory does not exist yet; the
            // directory is created when skills are materialized. Every other host
            // is only available once its home directory is present on disk.
            if (
                !readManagedSkillAgent(agentName).alwaysProvision
                && !(await directoryExists(homeDirectory))
            ) {
                return undefined;
            }

            if (!(await isManagedSkillsDirectoryProvisionable(homeDirectory))) {
                return undefined;
            }

            return {
                agentName,
                homeDirectory,
            } satisfies ManagedSkillHost;
        }),
    );

    const availableHosts = await collapseAliasedManagedSkillHosts(
        hosts.filter(host => host !== undefined),
    );

    return await Promise.all(
        availableHosts.map(host => withSharedSkillsDirectory(host, env)),
    );
}

export async function resolveManagedSkillHost(
    env: Record<string, string | undefined>,
    agentName: BundledSkillAgentName,
): Promise<ManagedSkillHost> {
    return await withSharedSkillsDirectory(
        {
            agentName,
            homeDirectory: resolveManagedSkillAgentHomeDirectory(env, agentName),
        },
        env,
    );
}

async function withSharedSkillsDirectory(
    host: ManagedSkillHost,
    env: Record<string, string | undefined>,
): Promise<ManagedSkillHost> {
    // A relocated home is often a volume that outlives or is mounted without
    // the user's home directory. A link into `~/.agents` would then dangle, and
    // some agents abort their whole skill scan on a dangling link.
    if (readExplicitManagedSkillAgentHomeDirectory(env, host.agentName) !== undefined) {
        return host;
    }

    const sharedHomeDirectory = resolveManagedSkillAgentHomeDirectory(
        env,
        sharedSkillHostAgentName,
    );

    if (!(await isManagedSkillsDirectoryProvisionable(sharedHomeDirectory))) {
        return host;
    }

    const [hostIdentity, sharedIdentity] = await Promise.all([
        resolveManagedSkillsDirectoryIdentity(host.homeDirectory),
        resolveManagedSkillsDirectoryIdentity(sharedHomeDirectory),
    ]);

    return hostIdentity === sharedIdentity
        ? host
        : {
                ...host,
                sharedSkillsDirectoryPath: resolveManagedSkillsDirectoryPath(
                    sharedHomeDirectory,
                ),
            };
}

// Every publication starts by creating the host's skills directory, so a host
// is only usable while that path is a directory or free to become one. A path
// occupied by anything else — most often a symlink whose target has since been
// removed, but a regular file too — can never be created: `mkdir` reports
// EEXIST for the entry that is already there, and the recursive mode cannot
// treat it as an existing directory either. Such a host is dropped rather than
// left to fail mid-install; `oo info` still reports its skill directory so the
// broken path stays visible.
async function isManagedSkillsDirectoryProvisionable(
    homeDirectory: string,
): Promise<boolean> {
    const skillsDirectoryPath = resolveManagedSkillsDirectoryPath(homeDirectory);
    let entry: Stats;

    try {
        entry = await lstat(skillsDirectoryPath);
    }
    catch (error) {
        if (isFileMissingError(error)) {
            // Nothing occupies the path: it is created on demand.
            return true;
        }

        // ENOTDIR means an ancestor is a file, which no publication can fix.
        if (isPathMissingError(error)) {
            return false;
        }

        throw error;
    }

    return entry.isSymbolicLink()
        ? await directoryExists(skillsDirectoryPath)
        : entry.isDirectory();
}

// Several supported agents can share one physical skills directory: a
// symlinked `~/.claude/skills -> ~/.agents/skills`, or two `*_HOME` overrides
// pointing at the same place. Such hosts are a single install target, and
// treating them as separate ones publishes the same skill into the same
// directory twice — concurrently, so one copy fails with EEXIST while the
// other is still writing. Hosts are therefore collapsed by the real path of
// their skills directory. The always-provisioned universal host yields to a
// concrete agent sharing its directory, because the concrete agent is the name
// the user recognizes in reports; otherwise the first host in agent declaration
// order is kept.
async function collapseAliasedManagedSkillHosts(
    hosts: readonly ManagedSkillHost[],
): Promise<ManagedSkillHost[]> {
    const identifiedHosts = await Promise.all(
        hosts.map(async host => ({
            host,
            skillsDirectoryIdentity: await resolveManagedSkillsDirectoryIdentity(
                host.homeDirectory,
            ),
        })),
    );
    const hostsByIdentity = new Map<string, ManagedSkillHost>();

    for (const identifiedHost of identifiedHosts) {
        const collapsedHost = hostsByIdentity.get(
            identifiedHost.skillsDirectoryIdentity,
        );

        if (
            collapsedHost !== undefined
            && readManagedSkillAgent(collapsedHost.agentName).alwaysProvision !== true
        ) {
            continue;
        }

        hostsByIdentity.set(
            identifiedHost.skillsDirectoryIdentity,
            identifiedHost.host,
        );
    }

    return [...hostsByIdentity.values()];
}

// A host is identified by the real path of the directory its skills are
// published into. The skills directory is created on demand, so a host that
// does not have one yet falls back to its resolved home directory, which still
// collapses an aliased home before its first publication. A path that cannot be
// resolved at all is its own identity, which simply leaves the host uncollapsed.
async function resolveManagedSkillsDirectoryIdentity(
    homeDirectory: string,
): Promise<string> {
    const skillsDirectoryPath = resolveManagedSkillsDirectoryPath(homeDirectory);
    const resolvedSkillsDirectoryPath = await readRealPath(skillsDirectoryPath);

    if (resolvedSkillsDirectoryPath !== undefined) {
        return resolvedSkillsDirectoryPath;
    }

    const resolvedHomeDirectory = await readRealPath(homeDirectory);

    return resolvedHomeDirectory === undefined
        ? skillsDirectoryPath
        : resolveManagedSkillsDirectoryPath(resolvedHomeDirectory);
}

async function readRealPath(path: string): Promise<string | undefined> {
    try {
        return await realpath(path);
    }
    catch {
        // Missing, inaccessible, or otherwise unresolvable paths carry no
        // identity to compare; the caller falls back to the literal path.
        return undefined;
    }
}

export function resolveManagedSkillHostInstallation(
    host: ManagedSkillHost,
    skillName: string,
): ManagedSkillHostInstallation {
    return {
        ...host,
        installedSkillDirectoryPath: resolveManagedSkillDirectoryPath(
            host.homeDirectory,
            skillName,
        ),
        ...host.sharedSkillsDirectoryPath === undefined
            ? {}
            : {
                    sharedSkillDirectoryPath: join(
                        host.sharedSkillsDirectoryPath,
                        skillName,
                    ),
                },
    };
}

export function resolveManagedSkillHostInstallations(
    hosts: readonly ManagedSkillHost[],
    skillName: string,
): ManagedSkillHostInstallation[] {
    return hosts.map(host => resolveManagedSkillHostInstallation(host, skillName));
}

export function createMissingManagedSkillHostError(
    env: Record<string, string | undefined>,
): CliUserError {
    return new CliUserError("errors.skills.noSupportedBundledSkillHosts", 1, {
        paths: availableBundledSkillAgentNames
            .map(agentName => resolveManagedSkillAgentHomeDirectory(env, agentName))
            .join(", "),
    });
}
