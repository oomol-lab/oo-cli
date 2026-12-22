import type { AppSettings } from "../../schemas/settings.ts";
import { mkdir, rm } from "node:fs/promises";
import { join } from "node:path";

import { describe, expect, test } from "bun:test";

import { createTemporaryDirectory } from "../../../../__tests__/helpers.ts";
import { createDirectorySymbolicLinkForTest } from "./__tests__/helpers.ts";
import {
    resolveAvailableManagedSkillHosts,
    resolveManagedSkillHost,
    resolveManagedSkillHostInstallations,
    resolveManagedSkillPublicationHosts,
} from "./managed-skill-hosts.ts";

describe("resolveAvailableManagedSkillHosts", () => {
    test("always includes the universal host even when its home directory does not exist", async () => {
        const hostSandbox = await createManagedSkillHostSandbox();
        const rootDirectory = hostSandbox.rootDirectory;

        try {
            const hosts = await resolveAvailableManagedSkillHosts(hostSandbox.env);

            expect(hosts.map(host => host.agentName)).toEqual(["universal"]);
            expect(hosts[0]!.homeDirectory).toBe(join(rootDirectory, ".agents"));
        }
        finally {
            await hostSandbox.cleanup();
        }
    });

    test("includes non-always-provision hosts only when their home directory exists", async () => {
        const hostSandbox = await createManagedSkillHostSandbox();
        const rootDirectory = hostSandbox.rootDirectory;

        try {
            await mkdir(join(rootDirectory, ".claude"), { recursive: true });

            const hosts = await resolveAvailableManagedSkillHosts(hostSandbox.env);
            const agentNames = hosts.map(host => host.agentName);

            // universal is always provisioned; claude is included because its home
            // exists; hermes is excluded because its home does not.
            expect(agentNames).toContain("universal");
            expect(agentNames).toContain("claude");
            expect(agentNames).not.toContain("hermes");
        }
        finally {
            await hostSandbox.cleanup();
        }
    });

    test("collapses hosts whose skills directories resolve to the same path", async () => {
        const hostSandbox = await createManagedSkillHostSandbox();
        const rootDirectory = hostSandbox.rootDirectory;

        try {
            const sharedSkillsDirectory = join(rootDirectory, ".shared", "skills");

            await mkdir(sharedSkillsDirectory, { recursive: true });
            await mkdir(join(rootDirectory, ".agents"), { recursive: true });
            await mkdir(join(rootDirectory, ".claude"), { recursive: true });
            await createDirectorySymbolicLinkForTest(
                sharedSkillsDirectory,
                join(rootDirectory, ".agents", "skills"),
            );
            await createDirectorySymbolicLinkForTest(
                sharedSkillsDirectory,
                join(rootDirectory, ".claude", "skills"),
            );

            const hosts = await resolveAvailableManagedSkillHosts(hostSandbox.env);

            // Both homes publish into the same directory, so they are one host;
            // the universal fallback yields to the concrete agent.
            expect(hosts.map(host => host.agentName)).toEqual(["claude"]);
            expect(hosts[0]!.homeDirectory).toBe(join(rootDirectory, ".claude"));
        }
        finally {
            await hostSandbox.cleanup();
        }
    });

    test("keeps the first concrete agent when two concrete agents share a skills directory", async () => {
        const hostSandbox = await createManagedSkillHostSandbox();
        const rootDirectory = hostSandbox.rootDirectory;

        try {
            const claudeSkillsDirectory = join(rootDirectory, ".claude", "skills");

            await mkdir(claudeSkillsDirectory, { recursive: true });
            await mkdir(join(rootDirectory, ".trae-cn"), { recursive: true });
            await createDirectorySymbolicLinkForTest(
                claudeSkillsDirectory,
                join(rootDirectory, ".trae-cn", "skills"),
            );

            const hosts = await resolveAvailableManagedSkillHosts(hostSandbox.env);

            // The universal host has its own (still missing) skills directory, so
            // only the two aliased concrete agents collapse.
            expect(hosts.map(host => host.agentName)).toEqual(["universal", "claude"]);
        }
        finally {
            await hostSandbox.cleanup();
        }
    });

    test("collapses hosts whose home directories are aliased before any skills directory exists", async () => {
        const hostSandbox = await createManagedSkillHostSandbox();
        const rootDirectory = hostSandbox.rootDirectory;

        try {
            await mkdir(join(rootDirectory, ".agents"), { recursive: true });
            await createDirectorySymbolicLinkForTest(
                join(rootDirectory, ".agents"),
                join(rootDirectory, ".claude"),
            );

            const hosts = await resolveAvailableManagedSkillHosts(hostSandbox.env);

            expect(hosts.map(host => host.agentName)).toEqual(["claude"]);
        }
        finally {
            await hostSandbox.cleanup();
        }
    });

    test("drops a host whose skills directory is a symbolic link to a removed target", async () => {
        const hostSandbox = await createManagedSkillHostSandbox();
        const rootDirectory = hostSandbox.rootDirectory;

        try {
            const removedSkillsDirectory = join(rootDirectory, ".removed", "skills");

            await mkdir(removedSkillsDirectory, { recursive: true });
            await mkdir(join(rootDirectory, ".agents"), { recursive: true });
            await mkdir(join(rootDirectory, ".claude", "skills"), { recursive: true });
            await createDirectorySymbolicLinkForTest(
                removedSkillsDirectory,
                join(rootDirectory, ".agents", "skills"),
            );
            await rm(join(rootDirectory, ".removed"), { force: true, recursive: true });

            const hosts = await resolveAvailableManagedSkillHosts(hostSandbox.env);

            // The dangling link can never be created, so publishing through it
            // would fail with EEXIST; the intact host still installs.
            expect(hosts.map(host => host.agentName)).toEqual(["claude"]);
        }
        finally {
            await hostSandbox.cleanup();
        }
    });

    test("drops a host whose skills path is occupied by a file", async () => {
        const hostSandbox = await createManagedSkillHostSandbox();
        const rootDirectory = hostSandbox.rootDirectory;

        try {
            await mkdir(join(rootDirectory, ".agents"), { recursive: true });
            await Bun.write(join(rootDirectory, ".agents", "skills"), "not a directory\n");

            const hosts = await resolveAvailableManagedSkillHosts(hostSandbox.env);

            expect(hosts).toEqual([]);
        }
        finally {
            await hostSandbox.cleanup();
        }
    });

    test("points every other host at the universal skills directory", async () => {
        const hostSandbox = await createManagedSkillHostSandbox();
        const rootDirectory = hostSandbox.rootDirectory;

        try {
            await mkdir(join(rootDirectory, ".claude"), { recursive: true });

            const hosts = await resolveAvailableManagedSkillHosts(hostSandbox.env);
            const installations = resolveManagedSkillHostInstallations(hosts, "demo");

            expect(installations.map(installation => [
                installation.agentName,
                installation.sharedSkillDirectoryPath,
            ])).toEqual([
                ["universal", undefined],
                ["claude", join(rootDirectory, ".agents", "skills", "demo")],
            ]);
        }
        finally {
            await hostSandbox.cleanup();
        }
    });

    test("does not link a host that reads the universal skills directory itself", async () => {
        const hostSandbox = await createManagedSkillHostSandbox();
        const rootDirectory = hostSandbox.rootDirectory;

        try {
            await mkdir(join(rootDirectory, ".agents", "skills"), { recursive: true });
            await mkdir(join(rootDirectory, ".claude"), { recursive: true });
            await createDirectorySymbolicLinkForTest(
                join(rootDirectory, ".agents", "skills"),
                join(rootDirectory, ".claude", "skills"),
            );

            const hosts = await resolveAvailableManagedSkillHosts(hostSandbox.env);

            expect(hosts).toEqual([{
                agentName: "claude",
                homeDirectory: join(rootDirectory, ".claude"),
            }]);
        }
        finally {
            await hostSandbox.cleanup();
        }
    });

    test("does not link a directory that a relocated home shares with another agent", async () => {
        const hostSandbox = await createManagedSkillHostSandbox();
        const claudeHomeDirectory = join(hostSandbox.rootDirectory, ".claude");

        try {
            await mkdir(claudeHomeDirectory, { recursive: true });

            const env = { ...hostSandbox.env, HERMES_HOME: claudeHomeDirectory };
            const claudeHost = { agentName: "claude" as const, homeDirectory: claudeHomeDirectory };

            expect(await resolveAvailableManagedSkillHosts(env)).toContainEqual(claudeHost);
            await expect(resolveManagedSkillHost(env, "claude")).resolves.toEqual(claudeHost);
        }
        finally {
            await hostSandbox.cleanup();
        }
    });

    test("does not link hosts when the universal skills directory cannot be used", async () => {
        const hostSandbox = await createManagedSkillHostSandbox();
        const rootDirectory = hostSandbox.rootDirectory;

        try {
            await mkdir(join(rootDirectory, ".agents"), { recursive: true });
            await Bun.write(join(rootDirectory, ".agents", "skills"), "not a directory\n");
            await mkdir(join(rootDirectory, ".claude"), { recursive: true });

            await expect(resolveAvailableManagedSkillHosts(hostSandbox.env)).resolves.toEqual([{
                agentName: "claude",
                homeDirectory: join(rootDirectory, ".claude"),
            }]);
        }
        finally {
            await hostSandbox.cleanup();
        }
    });
});

describe("resolveManagedSkillPublicationHosts", () => {
    test("leaves out excluded agents that the scan still lists", async () => {
        const hostSandbox = await createManagedSkillHostSandbox();

        try {
            await mkdir(join(hostSandbox.rootDirectory, ".claude"), { recursive: true });
            await mkdir(join(hostSandbox.rootDirectory, ".trae-cn"), { recursive: true });

            expect(await readPublicationAgentNames(hostSandbox.env, [
                "trae-cn",
                "universal",
                "future-agent",
            ])).toEqual(["universal", "claude"]);
            expect(
                (await resolveAvailableManagedSkillHosts(hostSandbox.env))
                    .map(host => host.agentName),
            ).toEqual(["universal", "claude", "trae-cn"]);
        }
        finally {
            await hostSandbox.cleanup();
        }
    });

    test("keeps a directory that an excluded agent shares with another agent", async () => {
        const hostSandbox = await createManagedSkillHostSandbox();
        const { rootDirectory } = hostSandbox;

        try {
            await mkdir(join(rootDirectory, ".agents", "skills"), { recursive: true });
            await mkdir(join(rootDirectory, ".claude"), { recursive: true });
            await createDirectorySymbolicLinkForTest(
                join(rootDirectory, ".agents", "skills"),
                join(rootDirectory, ".claude", "skills"),
            );

            expect(await readPublicationAgentNames(hostSandbox.env, [])).toEqual(["claude"]);
            expect(await readPublicationAgentNames(hostSandbox.env, ["claude"])).toEqual(["universal"]);
        }
        finally {
            await hostSandbox.cleanup();
        }
    });
});

async function readPublicationAgentNames(
    env: Record<string, string | undefined>,
    exclude: string[],
): Promise<string[]> {
    const settings: AppSettings = { skills: { agents: { exclude } } };
    const hosts = await resolveManagedSkillPublicationHosts({
        env,
        settingsStore: {
            getFilePath: () => "",
            read: async () => settings,
            update: async updater => updater(settings),
            write: async next => next,
        },
    });

    return hosts.map(host => host.agentName);
}

// Every host test needs an empty home directory tree plus the environment that
// points home resolution at it, and must remove the tree afterwards.
async function createManagedSkillHostSandbox(): Promise<{
    cleanup: () => Promise<void>;
    env: Record<string, string | undefined>;
    rootDirectory: string;
}> {
    const rootDirectory = await createTemporaryDirectory("oo-managed-hosts");

    return {
        cleanup: async () => {
            await rm(rootDirectory, { force: true, recursive: true });
        },
        env: { HOME: rootDirectory, USERPROFILE: rootDirectory },
        rootDirectory,
    };
}
