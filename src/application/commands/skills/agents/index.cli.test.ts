import type { CliSandbox } from "../../../../../__tests__/helpers.ts";
import type { BundledSkillAgentName } from "../managed-skill-agents.ts";

import { chmod, lstat, mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import process from "node:process";
import { describe, expect, test } from "bun:test";

import {
    createCliSandbox,
    createRegistrySkillArchiveBytes,
    toRequest,
    writeAuthFile,
} from "../../../../../__tests__/helpers.ts";
import { resolveStorePaths } from "../../../../adapters/store/store-path.ts";
import { APP_NAME } from "../../../config/app-config.ts";
import {
    parseTelemetryRowPayload,
    readTelemetryRowsForTest,
} from "../../../telemetry/outbox.ts";
import {
    createDirectorySymbolicLinkForTest,
    packageInfoResponse,
    readOnlyDirectoriesAreEnforced,
    seedRegistrySkill,
} from "../__tests__/helpers.ts";
import { resolveManagedSkillAgentHomeDirectory } from "../managed-skill-agents.ts";
import { resolveManagedSkillMetadataFilePath } from "../managed-skill-paths.ts";
import { createLocalSkillMetadata, renderSkillMetadataJson } from "../skill-metadata.ts";

const version = "9.9.9";
const bundledSkillNames = ["oo", "oo-create-skill", "oo-find-skills", "oo-publish-skill"];

describe("skills agents disable", () => {
    test("removes the skills at once and keeps later runs from adding them back", async () => {
        await withSandbox(["claude", "trae-cn"], async (sandbox) => {
            await seedRegistrySkill({
                packageName: "@alice/demo",
                sandbox,
                skillName: "demo",
                version: "1.0.0",
            });
            await runOk(sandbox, ["skills", "agents", "list"]);
            expect(await listSkills(sandbox, "trae-cn")).toEqual(["demo", ...bundledSkillNames]);

            const payload = await runJson(sandbox, ["skills", "agents", "disable", "trae-cn"]);

            expect(payload).toEqual({
                excluded: ["trae-cn"],
                results: [{
                    agent: "trae-cn",
                    skills: ["demo", ...bundledSkillNames].map(name => ({ name, status: "removed" })),
                    status: "completed",
                }],
            });

            for (const argv of [
                ["skills", "install"],
                ["skills", "auto-trigger", "off", "oo"],
                ["skills", "repair", "--skill", "oo", "--skill", "demo"],
            ]) {
                await runOk(sandbox, argv);
                expect(await listSkills(sandbox, "trae-cn")).toEqual([]);
            }

            expect(await listSkills(sandbox, "claude")).toEqual(["demo", ...bundledSkillNames]);
            expect(await listSkills(sandbox, "universal")).toEqual(["demo", ...bundledSkillNames]);
        });
    });

    test("keeps local and unmanaged skills but removes links to shared local skills", async () => {
        await withSandbox(["trae"], async (sandbox) => {
            await runOk(sandbox, [
                "skills",
                "init",
                "shared-note",
                "--agent",
                "universal",
                "--description",
                "Use a known workflow.",
            ]);
            await writeSkill(sandbox, "trae", "own-note", renderSkillMetadataJson(createLocalSkillMetadata()));
            await writeSkill(sandbox, "trae", "foreign");
            expect(await isLink(sandbox, "trae", "shared-note")).toBeTrue();

            await runOk(sandbox, ["skills", "agents", "disable", "trae"]);

            expect(await listSkills(sandbox, "trae")).toEqual(["foreign", "own-note"]);
            expect(await listSkills(sandbox, "universal")).toContain("shared-note");
        });
    });

    test("does not link a local skill created afterwards", async () => {
        await withSandbox(["claude", "trae"], async (sandbox) => {
            await runOk(sandbox, ["skills", "agents", "disable", "trae"]);
            await runOk(sandbox, [
                "skills",
                "init",
                "shared-note",
                "--agent",
                "universal",
                "--description",
                "Use a known workflow.",
            ]);

            expect(await listSkills(sandbox, "trae")).toEqual([]);
            expect(await isLink(sandbox, "claude", "shared-note")).toBeTrue();
        });
    });

    test("removes nothing from a directory an enabled agent also uses", async () => {
        await withSandbox(["universal", "claude"], async (sandbox) => {
            await mkdir(skillsDirectory(sandbox, "universal"), { recursive: true });
            await createDirectorySymbolicLinkForTest(
                skillsDirectory(sandbox, "universal"),
                skillsDirectory(sandbox, "claude"),
            );

            const payload = await runJson(sandbox, ["skills", "agents", "disable", "claude"]);

            expect(payload.results).toEqual([
                { agent: "claude", skills: [], status: "shared-directory" },
            ]);
            // The universal directory keeps being filled under its own name.
            await runOk(sandbox, ["skills", "install"]);
            expect(await listSkills(sandbox, "universal")).toEqual(bundledSkillNames);
        });
    });

    test("saves the choice for an agent that is not installed yet", async () => {
        await withSandbox([], async (sandbox) => {
            const payload = await runJson(sandbox, ["skills", "agents", "disable", "trae-cn"]);

            expect(payload).toEqual({
                excluded: ["trae-cn"],
                results: [{ agent: "trae-cn", skills: [], status: "not-installed" }],
            });

            await mkdir(home(sandbox, "trae-cn"), { recursive: true });
            await runOk(sandbox, ["skills", "agents", "list"]);
            expect(await listSkills(sandbox, "trae-cn")).toEqual([]);
        });
    });

    test("cleans up after an agent was added to the settings file by hand", async () => {
        await withSandbox(["trae"], async (sandbox) => {
            await runOk(sandbox, ["skills", "agents", "list"]);
            await writeSettings(sandbox, "[skills.agents]\nexclude = [\"trae\"]\n");
            await runOk(sandbox, ["skills", "agents", "list"]);
            expect(await listSkills(sandbox, "trae")).toEqual(bundledSkillNames);

            await runOk(sandbox, ["skills", "agents", "disable", "trae"]);
            expect(await listSkills(sandbox, "trae")).toEqual([]);
        });
    });

    test("rejects universal, unknown agents, and a missing agent without saving", async () => {
        await withSandbox([], async (sandbox) => {
            for (const [agents, message] of [
                [["universal"], "The universal agent cannot be disabled"],
                [["trae", "cursor"], "Unsupported skill agent: cursor"],
                [[], "Pass at least one agent"],
            ] as const) {
                const result = await sandbox.run(
                    ["skills", "agents", "disable", ...agents],
                    { version },
                );

                expect(result.exitCode).toBe(2);
                expect(result.stderr).toContain(message);
            }

            expect((await runJson(sandbox, ["skills", "agents", "list"])).excluded).toEqual([]);
        });
    });

    test.skipIf(!readOnlyDirectoriesAreEnforced)("exits 1 and names what could not be removed", async () => {
        await withSandbox(["trae"], async (sandbox) => {
            await runOk(sandbox, ["skills", "agents", "list"]);
            await chmod(skillsDirectory(sandbox, "trae"), 0o555);

            try {
                const result = await sandbox.run(
                    ["skills", "agents", "disable", "trae"],
                    { version },
                );

                expect(result.exitCode).toBe(1);
                expect(result.stderr).toContain("Trae/oo-find-skills");
                expect(result.stderr).toContain("oo skills agents disable trae");
            }
            finally {
                await chmod(skillsDirectory(sandbox, "trae"), 0o755);
            }

            await runOk(sandbox, ["skills", "agents", "disable", "trae"]);
            expect(await listSkills(sandbox, "trae")).toEqual([]);
        });
    });
});

describe("skills commands with a disabled agent", () => {
    test("repair still writes to a disabled agent that is named explicitly", async () => {
        await withSandbox(["trae"], async (sandbox) => {
            await runOk(sandbox, ["skills", "agents", "disable", "trae"]);
            await runOk(sandbox, ["skills", "repair", "--skill", "oo", "--agent", "trae"]);

            expect(await listSkills(sandbox, "trae")).toEqual(["oo"]);
        });
    });

    for (const format of [[], ["--json"]]) {
        test(`uninstall ${format.join(" ")} leaves no dangling link in a disabled agent`, async () => {
            await withSandbox(["trae"], async (sandbox) => {
                await seedRegistrySkill({
                    packageName: "@alice/demo",
                    sandbox,
                    skillName: "demo",
                    version: "1.0.0",
                });
                await runOk(sandbox, ["skills", "agents", "list"]);
                await writeSettings(sandbox, "[skills.agents]\nexclude = [\"trae\"]\n");
                expect(await isLink(sandbox, "trae", "demo")).toBeTrue();
                expect(await isLink(sandbox, "trae", "oo")).toBeTrue();

                await runOk(sandbox, ["skills", "uninstall", "demo", "oo", ...format]);

                // readdir also reports links whose target is gone.
                expect(await listSkills(sandbox, "trae")).toEqual(
                    bundledSkillNames.filter(name => name !== "oo"),
                );
            });
        });
    }

    test("check-update and update do not count the missing skill as outdated", async () => {
        await withSandbox(["trae"], async (sandbox) => {
            await writeAuthFile(sandbox);
            await seedRegistrySkill({
                packageName: "@alice/demo",
                sandbox,
                skillName: "demo",
                version: "1.0.0",
            });
            await runOk(sandbox, ["skills", "agents", "disable", "trae"]);

            for (const [command, status] of [["check-update", "up-to-date"], ["update", "current"]] as const) {
                const result = await sandbox.run(["skills", command, "--json"], {
                    fetcher: async (input, init) => {
                        const request = toRequest(input, init);

                        if (request.url.includes("/package-info/")) {
                            return packageInfoResponse("@alice/demo", "1.0.0", "demo");
                        }
                        throw new Error(`Unexpected request: ${request.url}`);
                    },
                    version,
                });

                expect(result.exitCode).toBe(0);
                expect(JSON.parse(result.stdout).skills).toMatchObject([{ skillId: "demo", status }]);
            }
        });
    });
});

describe("skills commands that write new skill content with a disabled agent", () => {
    test("update writes the new version to the enabled agents only", async () => {
        await withSandbox(["claude", "trae"], async (sandbox) => {
            await writeAuthFile(sandbox);
            await seedRegistrySkill({
                packageName: "@alice/demo",
                sandbox,
                skillName: "demo",
                version: "1.0.0",
            });
            await runOk(sandbox, ["skills", "agents", "disable", "trae"]);

            const result = await sandbox.run(["skills", "update", "--json"], {
                fetcher: async (input, init) => {
                    const request = toRequest(input, init);

                    if (request.url.includes("/package-info/")) {
                        return packageInfoResponse("@alice/demo", "1.1.0", "demo");
                    }

                    if (request.url.endsWith(".tgz")) {
                        return new Response(await createRegistrySkillArchiveBytes({
                            "package/package/skills/demo/SKILL.md": "# Demo fresh\n",
                        }));
                    }

                    return new Response(null, { status: 204 });
                },
                version,
            });

            expect(result.exitCode).toBe(0);
            expect(JSON.parse(result.stdout).skills).toMatchObject([
                { skillId: "demo", status: "updated" },
            ]);
            expect(await listSkills(sandbox, "trae")).toEqual([]);

            for (const agentName of ["universal", "claude"] as const) {
                expect(await readFile(
                    join(skillsDirectory(sandbox, agentName), "demo", "SKILL.md"),
                    "utf8",
                )).toContain("# Demo fresh");
            }
        });
    });

    test("publish writes the published skill back to the enabled agents only", async () => {
        await withSandbox(["claude", "trae"], async (sandbox) => {
            await writeAuthFile(sandbox);

            const skillMarkdown = [
                "---",
                "name: demo",
                "description: Use a registry package workflow.",
                "metadata:",
                "  version: '1.1.0'",
                "---",
                "",
                "# Edited",
                "",
            ].join("\n");
            const { hostDirectory } = await seedRegistrySkill({
                hostSkillMd: skillMarkdown,
                packageName: "@alice/demo",
                sandbox,
                skillName: "demo",
                version: "1.0.0",
            });

            await runOk(sandbox, ["skills", "agents", "disable", "trae"]);
            // Unmanaged content in a disabled agent is no publication conflict.
            await writeSkill(sandbox, "trae", "demo");

            const result = await sandbox.run(
                ["skills", "publish", hostDirectory, "--visibility", "private"],
                {
                    fetcher: async (input, init) =>
                        toRequest(input, init).url.includes("/package-info/")
                            ? new Response("not found", { status: 404 })
                            : new Response("", { status: 201 }),
                    version,
                },
            );

            expect(result.stderr).toBe("");
            expect(result.exitCode).toBe(0);
            expect(await readFile(
                join(skillsDirectory(sandbox, "claude"), "demo", "SKILL.md"),
                "utf8",
            )).toContain("# Edited");
            expect(await readFile(
                join(skillsDirectory(sandbox, "trae"), "demo", "SKILL.md"),
                "utf8",
            )).toBe("# demo\n");
        });
    });

    test("adopt links the skill to the enabled agents only", async () => {
        await withSandbox(["claude", "trae"], async (sandbox) => {
            await runOk(sandbox, ["skills", "agents", "disable", "trae"]);
            await writeSkill(sandbox, "universal", "shared-note");

            const result = await sandbox.run([
                "skills",
                "adopt",
                join(skillsDirectory(sandbox, "universal"), "shared-note"),
                "--description",
                "Use a known workflow.",
            ], { version });

            expect(result.exitCode).toBe(0);
            expect(await isLink(sandbox, "claude", "shared-note")).toBeTrue();
            expect(await listSkills(sandbox, "trae")).toEqual([]);
        });
    });
});

describe("skills agents enable", () => {
    test("adds bundled, registry, and shared local skills again at once", async () => {
        await withSandbox(["trae"], async (sandbox) => {
            await seedRegistrySkill({
                packageName: "@alice/demo",
                sandbox,
                skillName: "demo",
                version: "1.0.0",
            });
            await runOk(sandbox, [
                "skills",
                "init",
                "shared-note",
                "--agent",
                "universal",
                "--description",
                "Use a known workflow.",
            ]);
            await runOk(sandbox, ["skills", "agents", "disable", "trae"]);
            await writeSkill(sandbox, "trae", "oo");

            const payload = await runJson(sandbox, ["skills", "agents", "enable", "trae"]);

            expect(payload).toEqual({
                excluded: [],
                results: [{
                    agent: "trae",
                    skills: [
                        { name: "demo", status: "published" },
                        { name: "oo", status: "skipped" },
                        { name: "oo-create-skill", status: "published" },
                        { name: "oo-find-skills", status: "published" },
                        { name: "oo-publish-skill", status: "published" },
                        { name: "shared-note", status: "published" },
                    ],
                    status: "completed",
                }],
            });
            expect(await isLink(sandbox, "trae", "demo")).toBeTrue();
            expect(await isLink(sandbox, "trae", "shared-note")).toBeTrue();
            expect(await readSettings(sandbox)).not.toContain("\n[skills.agents]");
        });
    });

    test("does not add bundled skills while skills.bundled.auto_sync is false", async () => {
        await withSandbox(["trae"], async (sandbox) => {
            await writeSettings(
                sandbox,
                "[skills.agents]\nexclude = [\"trae\"]\n\n[skills.bundled]\nauto_sync = false\n",
            );

            const payload = await runJson(sandbox, ["skills", "agents", "enable", "trae"]);

            expect(payload.results).toEqual([
                { agent: "trae", skills: [], status: "completed" },
            ]);
            expect(await listSkills(sandbox, "trae")).toEqual([]);
        });
    });

    test("reports a kept registry copy of another version as skipped", async () => {
        await withSandbox(["claude"], async (sandbox) => {
            await writeSettings(sandbox, "[skills.agents]\nexclude = [\"claude\"]\n");
            await seedRegistrySkill({
                agent: "claude",
                packageName: "@alice/demo",
                sandbox,
                skillName: "demo",
                version: "1.0.0",
            });
            await seedRegistrySkill({
                packageName: "@alice/demo",
                sandbox,
                skillName: "demo",
                version: "2.0.0",
            });

            const payload = await runJson(sandbox, ["skills", "agents", "enable", "claude"]);

            expect(payload.results[0].skills).toContainEqual({ name: "demo", status: "skipped" });
            expect(await readFile(
                resolveManagedSkillMetadataFilePath(
                    join(skillsDirectory(sandbox, "claude"), "demo"),
                ),
                "utf8",
            )).toContain("1.0.0");
        });
    });

    test("links a local skill into a directory shared with an agent that was already enabled", async () => {
        await withSandbox(["claude", "trae"], async (sandbox) => {
            await mkdir(skillsDirectory(sandbox, "claude"), { recursive: true });
            await createDirectorySymbolicLinkForTest(
                skillsDirectory(sandbox, "claude"),
                skillsDirectory(sandbox, "trae"),
            );
            await writeSettings(sandbox, "[skills.agents]\nexclude = [\"trae\"]\n");
            await writeSkill(
                sandbox,
                "universal",
                "shared-note",
                renderSkillMetadataJson(createLocalSkillMetadata()),
            );

            const payload = await runJson(sandbox, ["skills", "agents", "enable", "trae"]);

            expect(payload.results[0]).toMatchObject({ agent: "trae", status: "completed" });
            expect(payload.results[0].skills).toContainEqual({
                name: "shared-note",
                status: "published",
            });
            expect(await isLink(sandbox, "claude", "shared-note")).toBeTrue();
        });
    });

    test.skipIf(!readOnlyDirectoriesAreEnforced)("fails when the shared local skills cannot be read", async () => {
        await withSandbox(["trae"], async (sandbox) => {
            await writeSettings(
                sandbox,
                "[skills.agents]\nexclude = [\"trae\"]\n\n[skills.bundled]\nauto_sync = false\n",
            );
            await writeSkill(
                sandbox,
                "universal",
                "shared-note",
                renderSkillMetadataJson(createLocalSkillMetadata()),
            );
            await chmod(skillsDirectory(sandbox, "universal"), 0o311);

            try {
                const result = await sandbox.run(
                    ["skills", "agents", "enable", "trae", "--json"],
                    { version },
                );

                expect(result.exitCode).toBe(1);
                expect(JSON.parse(result.stdout).results).toEqual([
                    { agent: "trae", skills: [], status: "failed" },
                ]);
            }
            finally {
                await chmod(skillsDirectory(sandbox, "universal"), 0o755);
            }

            // Running the command again finishes the job.
            await runOk(sandbox, ["skills", "agents", "enable", "trae"]);
            expect(await isLink(sandbox, "trae", "shared-note")).toBeTrue();
        });
    });

    test("clears a stored name this release does not know", async () => {
        await withSandbox([], async (sandbox) => {
            await writeSettings(sandbox, "[skills.agents]\nexclude = [\"future-agent\", \"trae\"]\n");

            expect(await runJson(sandbox, ["skills", "agents", "enable", "future-agent"])).toEqual({
                excluded: ["trae"],
                results: [],
            });
        });
    });
});

describe("skills agents list", () => {
    test("reports every agent and ignores universal in a hand-edited list", async () => {
        await withSandbox(["trae"], async (sandbox) => {
            await writeSettings(sandbox, "[skills.agents]\nexclude = [\"trae\", \"universal\"]\n");

            const payload = await runJson(sandbox, ["skills", "agents", "list"]);

            expect(payload.excluded).toEqual(["trae", "universal"]);
            expect(payload.agents).toHaveLength(10);
            expect(payload.agents).toContainEqual({
                enabled: false,
                id: "trae",
                installed: true,
                skillDir: skillsDirectory(sandbox, "trae"),
            });
            expect(payload.agents[0]).toMatchObject({ enabled: true, id: "universal" });
            // The shared copies are still provisioned.
            expect(await listSkills(sandbox, "universal")).toEqual(bundledSkillNames);

            const { stdout } = await runOk(sandbox, ["skills", "agents", "list"]);

            expect(stdout).toContain("Trae (trae): disabled\n");
            expect(stdout).toContain("Trae CN (trae-cn): enabled, not installed\n");
        });
    });
});

describe("skills agents telemetry", () => {
    for (const [argv, expected] of [
        [["disable", "trae"], { agent_count_bucket: "1-5", failed_count_bucket: "0" }],
        [["enable", "trae"], { agent_count_bucket: "1-5", failed_count_bucket: "0" }],
        [["list"], { disabled_count_bucket: "1-5" }],
    ] as const) {
        test(`${argv[0]} records counts without agent names`, async () => {
            await withSandbox(["trae"], async (sandbox) => {
                await writeSettings(sandbox, "[skills.agents]\nexclude = [\"trae\"]\n");
                await runOk(sandbox, ["skills", "agents", ...argv]);

                const row = readTelemetryRowsForTest(
                    storePathsOf(sandbox).databaseFilePath,
                ).at(-1)!;
                const properties = parseTelemetryRowPayload(row)?.properties;

                expect(properties).toMatchObject(expected);
                expect(JSON.stringify(properties)).not.toContain("trae");
            });
        });
    }
});

async function withSandbox(
    agentNames: readonly BundledSkillAgentName[],
    run: (sandbox: CliSandbox) => Promise<void>,
): Promise<void> {
    const sandbox = await createCliSandbox();

    try {
        for (const agentName of agentNames) {
            await mkdir(home(sandbox, agentName), { recursive: true });
        }

        await run(sandbox);
    }
    finally {
        await sandbox.cleanup();
    }
}

async function runOk(sandbox: CliSandbox, argv: readonly string[]) {
    const result = await sandbox.run([...argv], { version });

    expect(result.stderr).toBe("");
    expect(result.exitCode).toBe(0);

    return result;
}

async function runJson(sandbox: CliSandbox, argv: readonly string[]) {
    return JSON.parse((await runOk(sandbox, [...argv, "--json"])).stdout);
}

function home(sandbox: CliSandbox, agentName: BundledSkillAgentName): string {
    return resolveManagedSkillAgentHomeDirectory(sandbox.env, agentName);
}

function skillsDirectory(sandbox: CliSandbox, agentName: BundledSkillAgentName): string {
    return join(home(sandbox, agentName), "skills");
}

async function listSkills(
    sandbox: CliSandbox,
    agentName: BundledSkillAgentName,
): Promise<string[]> {
    try {
        return (await readdir(skillsDirectory(sandbox, agentName))).sort();
    }
    catch {
        return [];
    }
}

async function isLink(
    sandbox: CliSandbox,
    agentName: BundledSkillAgentName,
    skillName: string,
): Promise<boolean> {
    return (await lstat(join(skillsDirectory(sandbox, agentName), skillName))).isSymbolicLink();
}

async function writeSkill(
    sandbox: CliSandbox,
    agentName: BundledSkillAgentName,
    skillName: string,
    metadata?: string,
): Promise<void> {
    const path = join(skillsDirectory(sandbox, agentName), skillName);

    await mkdir(path, { recursive: true });
    await writeFile(join(path, "SKILL.md"), `# ${skillName}\n`);

    if (metadata !== undefined) {
        await writeFile(resolveManagedSkillMetadataFilePath(path), metadata);
    }
}

function storePathsOf(sandbox: CliSandbox) {
    return resolveStorePaths({
        appName: APP_NAME,
        env: sandbox.env,
        platform: process.platform,
    });
}

async function writeSettings(sandbox: CliSandbox, content: string): Promise<void> {
    await Bun.write(storePathsOf(sandbox).settingsFilePath, content);
}

async function readSettings(sandbox: CliSandbox): Promise<string> {
    return await Bun.file(storePathsOf(sandbox).settingsFilePath).text();
}
