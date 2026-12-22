import {
    chmod,
    lstat,
    mkdir,
    readFile,
    readlink,
    realpath,
    rmdir,
    stat,
    writeFile,
} from "node:fs/promises";
import { dirname, join } from "node:path";

import { describe, expect, test } from "bun:test";

import { createCliSandbox } from "../../../../__tests__/helpers.ts";
import {
    createDirectorySymbolicLinkForTest,
    readOnlyDirectoriesAreEnforced,
} from "./__tests__/helpers.ts";
import { resolveManagedSkillAgentHomeDirectory } from "./managed-skill-agents.ts";
import {
    resolveManagedSkillDirectoryPath,
} from "./managed-skill-paths.ts";
import { installedRegistrySkillCompatibility } from "./registry-skill-markdown.ts";
import {
    createLocalSkillMetadata,
    renderSkillMetadataJson,
} from "./skill-metadata.ts";

describe("skills init command", () => {
    test("initializes a local skill in the requested agent skill directory", async () => {
        const sandbox = await createCliSandbox();
        const universalHomeDirectory = resolveManagedSkillAgentHomeDirectory(sandbox.env, "universal");
        const skillDirectoryPath = resolveManagedSkillDirectoryPath(
            universalHomeDirectory,
            "campaign-writer",
        );

        try {
            await mkdir(universalHomeDirectory, { recursive: true });

            const result = await sandbox.run([
                "skills",
                "init",
                "Campaign Writer",
                "--agent",
                "universal",
                "--description",
                "Write campaign briefs using a known package workflow.",
                "--icon",
                ":lucide:wrench:",
                "--title",
                "Campaign Writer",
            ]);

            expect(result.exitCode).toBe(0);
            expect(result.stdout).toBe(
                `Initialized skill campaign-writer at ${skillDirectoryPath}.\n`,
            );
            expect(result.stderr).toBe("");
            expect((await lstat(skillDirectoryPath)).isSymbolicLink()).toBeFalse();
            expect(await readFile(join(skillDirectoryPath, ".oo-metadata.json"), "utf8")).toBe(
                renderSkillMetadataJson(createLocalSkillMetadata()),
            );
            expect(
                await readFile(join(skillDirectoryPath, "SKILL.md"), "utf8"),
            ).toBe([
                "---",
                "name: campaign-writer",
                "description: Write campaign briefs using a known package workflow.",
                `compatibility: ${installedRegistrySkillCompatibility}`,
                "metadata:",
                "  icon: ':lucide:wrench:'",
                "  title: Campaign Writer",
                "---",
                "",
                "# Campaign Writer",
                "",
                "## When to Use",
                "",
                "TODO: Describe the user requests and outcomes that should trigger this skill.",
                "",
                "## Inputs",
                "",
                "- TODO: List required files, config values, credentials, or user decisions.",
                "- TODO: List optional inputs and defaults.",
                "",
                "## Execution",
                "",
                "TODO: Describe the local scripts, commands, working directory, environment variables, and generated files.",
                "",
                "## Result Handling",
                "",
                "TODO: Describe output files, validation checks, previews, and what to report to the user.",
                "",
                "## Failure Handling",
                "",
                "TODO: Describe missing files, invalid config, dependency, permission, timeout, and validation failures.",
                "",
            ].join("\n"));
        }
        finally {
            await sandbox.cleanup();
        }
    });

    test("uses default display metadata when no title or icon is provided", async () => {
        const sandbox = await createCliSandbox();
        const universalHomeDirectory = resolveManagedSkillAgentHomeDirectory(sandbox.env, "universal");
        const skillDirectoryPath = resolveManagedSkillDirectoryPath(
            universalHomeDirectory,
            "minimal-skill",
        );

        try {
            await mkdir(universalHomeDirectory, { recursive: true });

            const result = await sandbox.run([
                "skills",
                "init",
                "minimal-skill",
                "--agent",
                "universal",
                "--description",
                "Use a known package workflow.",
            ]);

            expect(result.exitCode).toBe(0);
            expect(
                await readFile(join(skillDirectoryPath, "SKILL.md"), "utf8"),
            ).toBe([
                "---",
                "name: minimal-skill",
                "description: Use a known package workflow.",
                `compatibility: ${installedRegistrySkillCompatibility}`,
                "metadata:",
                "  icon: ':lucide:wrench:'",
                "  title: Minimal Skill",
                "---",
                "",
                "# Minimal Skill",
                "",
                "## When to Use",
                "",
                "TODO: Describe the user requests and outcomes that should trigger this skill.",
                "",
                "## Inputs",
                "",
                "- TODO: List required files, config values, credentials, or user decisions.",
                "- TODO: List optional inputs and defaults.",
                "",
                "## Execution",
                "",
                "TODO: Describe the local scripts, commands, working directory, environment variables, and generated files.",
                "",
                "## Result Handling",
                "",
                "TODO: Describe output files, validation checks, previews, and what to report to the user.",
                "",
                "## Failure Handling",
                "",
                "TODO: Describe missing files, invalid config, dependency, permission, timeout, and validation failures.",
                "",
            ].join("\n"));
        }
        finally {
            await sandbox.cleanup();
        }
    });

    test("initializes a local skill for CodeBuddy", async () => {
        const sandbox = await createCliSandbox();
        const codeBuddyHomeDirectory = resolveManagedSkillAgentHomeDirectory(sandbox.env, "codebuddy");
        const skillDirectoryPath = resolveManagedSkillDirectoryPath(
            codeBuddyHomeDirectory,
            "codebuddy-skill",
        );

        try {
            await mkdir(codeBuddyHomeDirectory, { recursive: true });

            const result = await sandbox.run([
                "skills",
                "init",
                "codebuddy-skill",
                "--agent",
                "codebuddy",
                "--description",
                "Use a known package workflow.",
            ]);

            expect(result.exitCode).toBe(0);
            expect(result.stdout).toBe(
                `Initialized skill codebuddy-skill at ${skillDirectoryPath}.\n`,
            );
            expect((await lstat(skillDirectoryPath)).isSymbolicLink()).toBeFalse();
        }
        finally {
            await sandbox.cleanup();
        }
    });

    test("initializes a local skill for DeepSeek TUI", async () => {
        const sandbox = await createCliSandbox();
        const deepSeekTuiHomeDirectory = resolveManagedSkillAgentHomeDirectory(sandbox.env, "deepseek-tui");
        const skillDirectoryPath = resolveManagedSkillDirectoryPath(
            deepSeekTuiHomeDirectory,
            "deepseek-tui-skill",
        );

        try {
            await mkdir(deepSeekTuiHomeDirectory, { recursive: true });

            const result = await sandbox.run([
                "skills",
                "init",
                "deepseek-tui-skill",
                "--agent",
                "deepseek-tui",
                "--description",
                "Use a known package workflow.",
            ]);

            expect(result.exitCode).toBe(0);
            expect(result.stdout).toBe(
                `Initialized skill deepseek-tui-skill at ${skillDirectoryPath}.\n`,
            );
            expect((await lstat(skillDirectoryPath)).isSymbolicLink()).toBeFalse();
        }
        finally {
            await sandbox.cleanup();
        }
    });

    test("initializes a local skill for Trae", async () => {
        const sandbox = await createCliSandbox();
        const traeHomeDirectory = resolveManagedSkillAgentHomeDirectory(sandbox.env, "trae");
        const skillDirectoryPath = resolveManagedSkillDirectoryPath(
            traeHomeDirectory,
            "trae-skill",
        );

        try {
            await mkdir(traeHomeDirectory, { recursive: true });

            const result = await sandbox.run([
                "skills",
                "init",
                "trae-skill",
                "--agent",
                "trae",
                "--description",
                "Use a known package workflow.",
            ]);

            expect(result.exitCode).toBe(0);
            expect(result.stdout).toBe(
                `Initialized skill trae-skill at ${skillDirectoryPath}.\n`,
            );
            expect((await lstat(skillDirectoryPath)).isSymbolicLink()).toBeFalse();
        }
        finally {
            await sandbox.cleanup();
        }
    });

    test("initializes a local skill for Trae CN", async () => {
        const sandbox = await createCliSandbox();
        const traeCnHomeDirectory = resolveManagedSkillAgentHomeDirectory(sandbox.env, "trae-cn");
        const skillDirectoryPath = resolveManagedSkillDirectoryPath(
            traeCnHomeDirectory,
            "trae-cn-skill",
        );

        try {
            await mkdir(traeCnHomeDirectory, { recursive: true });

            const result = await sandbox.run([
                "skills",
                "init",
                "trae-cn-skill",
                "--agent",
                "trae-cn",
                "--description",
                "Use a known package workflow.",
            ]);

            expect(result.exitCode).toBe(0);
            expect(result.stdout).toBe(
                `Initialized skill trae-cn-skill at ${skillDirectoryPath}.\n`,
            );
            expect((await lstat(skillDirectoryPath)).isSymbolicLink()).toBeFalse();
        }
        finally {
            await sandbox.cleanup();
        }
    });

    test("requires an agent before writing", async () => {
        const sandbox = await createCliSandbox();
        const universalHomeDirectory = resolveManagedSkillAgentHomeDirectory(sandbox.env, "universal");
        const skillDirectoryPath = resolveManagedSkillDirectoryPath(
            universalHomeDirectory,
            "missing-agent",
        );

        try {
            await mkdir(universalHomeDirectory, { recursive: true });

            const result = await sandbox.run([
                "skills",
                "init",
                "missing-agent",
                "--description",
                "Use a known package workflow.",
            ]);

            expect(result.exitCode).toBe(1);
            expect(result.stdout).toBe("");
            expect(result.stderr).toBe(
                "Missing required --agent. Choose universal, claude, hermes, codebuddy, workbuddy, trae, trae-cn, openclaw, qoderwork, deepseek-tui.\n",
            );
            await expect(stat(skillDirectoryPath)).rejects.toMatchObject({
                code: "ENOENT",
            });
        }
        finally {
            await sandbox.cleanup();
        }
    });

    test("requires a description before writing", async () => {
        const sandbox = await createCliSandbox();
        const universalHomeDirectory = resolveManagedSkillAgentHomeDirectory(sandbox.env, "universal");
        const skillDirectoryPath = resolveManagedSkillDirectoryPath(
            universalHomeDirectory,
            "missing-description",
        );

        try {
            await mkdir(universalHomeDirectory, { recursive: true });

            const result = await sandbox.run([
                "skills",
                "init",
                "missing-description",
                "--agent",
                "universal",
            ]);

            expect(result.exitCode).toBe(1);
            expect(result.stdout).toBe("");
            expect(result.stderr).toBe(
                "Missing required --description. Provide a concise trigger description for the generated skill.\n",
            );
            await expect(stat(skillDirectoryPath)).rejects.toMatchObject({
                code: "ENOENT",
            });
        }
        finally {
            await sandbox.cleanup();
        }
    });

    test("fails before writing when the agent skill directory already exists", async () => {
        const sandbox = await createCliSandbox();
        const universalHomeDirectory = resolveManagedSkillAgentHomeDirectory(sandbox.env, "universal");
        const skillDirectoryPath = resolveManagedSkillDirectoryPath(
            universalHomeDirectory,
            "existing-skill",
        );

        try {
            await mkdir(skillDirectoryPath, { recursive: true });

            const result = await sandbox.run([
                "skills",
                "init",
                "existing-skill",
                "--agent",
                "universal",
                "--description",
                "Use an existing package workflow.",
            ]);

            expect(result.exitCode).toBe(1);
            expect(result.stderr).toBe(
                `Skill name existing-skill is already used at ${skillDirectoryPath}. To turn that directory into an oo-managed local skill, use oo skills adopt.\n`,
            );
            await expect(
                stat(join(skillDirectoryPath, "SKILL.md")),
            ).rejects.toMatchObject({
                code: "ENOENT",
            });
        }
        finally {
            await sandbox.cleanup();
        }
    });

    test("links a new universal skill into the other agents without touching existing names", async () => {
        const sandbox = await createCliSandbox();
        const [universalPath, claudePath, hermesPath] = (["universal", "claude", "hermes"] as const)
            .map(agentName => resolveManagedSkillDirectoryPath(
                resolveManagedSkillAgentHomeDirectory(sandbox.env, agentName),
                "shared-skill",
            )) as [string, string, string];

        try {
            await mkdir(resolveManagedSkillAgentHomeDirectory(sandbox.env, "universal"));
            await mkdir(resolveManagedSkillAgentHomeDirectory(sandbox.env, "claude"));
            await mkdir(hermesPath, { recursive: true });
            await writeFile(join(hermesPath, "SKILL.md"), "mine\n");

            const result = await sandbox.run([
                "skills",
                "init",
                "shared-skill",
                "--agent",
                "universal",
                "--description",
                "Use a known package workflow.",
            ]);

            expect(result.exitCode).toBe(0);
            expect(result.stdout).toBe(
                `Initialized skill shared-skill at ${universalPath}.\n`,
            );
            expect((await lstat(claudePath)).isSymbolicLink()).toBeTrue();
            expect(await realpath(claudePath)).toBe(await realpath(universalPath));
            expect((await lstat(hermesPath)).isSymbolicLink()).toBeFalse();
            expect(await readFile(join(hermesPath, "SKILL.md"), "utf8")).toBe("mine\n");
        }
        finally {
            await sandbox.cleanup();
        }
    });

    test("does not replace an entry that already occupies the skill name", async () => {
        const sandbox = await createCliSandbox();
        const claudePath = resolveManagedSkillDirectoryPath(
            resolveManagedSkillAgentHomeDirectory(sandbox.env, "claude"),
            "shared-skill",
        );
        const removedPath = join(sandbox.cwd, "removed");

        try {
            await mkdir(dirname(claudePath), { recursive: true });
            await mkdir(removedPath);
            await createDirectorySymbolicLinkForTest(removedPath, claudePath);
            await rmdir(removedPath);

            // The link has no target, so it reads as missing while the name is taken.
            const target = await readlink(claudePath);
            const result = await sandbox.run([
                "skills",
                "init",
                "shared-skill",
                "--agent",
                "universal",
                "--description",
                "Use a known package workflow.",
            ]);

            expect(result.exitCode).toBe(0);
            expect(await readlink(claudePath)).toBe(target);
        }
        finally {
            await sandbox.cleanup();
        }
    });

    test.skipIf(!readOnlyDirectoriesAreEnforced)("creates and links a skill when another agent home cannot be read", async () => {
        const sandbox = await createCliSandbox();
        const [universalPath, claudePath] = (["universal", "claude"] as const)
            .map(agentName => resolveManagedSkillDirectoryPath(
                resolveManagedSkillAgentHomeDirectory(sandbox.env, agentName),
                "shared-skill",
            )) as [string, string];
        const hermesHomeDirectory = resolveManagedSkillAgentHomeDirectory(sandbox.env, "hermes");

        try {
            await mkdir(resolveManagedSkillAgentHomeDirectory(sandbox.env, "universal"));
            await mkdir(resolveManagedSkillAgentHomeDirectory(sandbox.env, "claude"));
            await mkdir(hermesHomeDirectory);
            await chmod(hermesHomeDirectory, 0o000);

            const result = await sandbox.run([
                "skills",
                "init",
                "shared-skill",
                "--agent",
                "universal",
                "--description",
                "Use a known package workflow.",
            ]);

            expect(result.exitCode).toBe(0);
            expect(await realpath(claudePath)).toBe(await realpath(universalPath));
        }
        finally {
            await chmod(hermesHomeDirectory, 0o755);
            await sandbox.cleanup();
        }
    });

    test.skipIf(!readOnlyDirectoriesAreEnforced)("creates a skill for one agent when the shared home cannot be read", async () => {
        const sandbox = await createCliSandbox();
        const claudeHomeDirectory = resolveManagedSkillAgentHomeDirectory(sandbox.env, "claude");
        const universalHomeDirectory = resolveManagedSkillAgentHomeDirectory(sandbox.env, "universal");

        try {
            await mkdir(claudeHomeDirectory, { recursive: true });
            await mkdir(universalHomeDirectory, { recursive: true });
            await chmod(universalHomeDirectory, 0o000);

            const result = await sandbox.run([
                "skills",
                "init",
                "claude-skill",
                "--agent",
                "claude",
                "--description",
                "Use a known package workflow.",
            ]);

            expect(result.exitCode).toBe(0);
            await expect(stat(join(
                resolveManagedSkillDirectoryPath(claudeHomeDirectory, "claude-skill"),
                "SKILL.md",
            ))).resolves.toBeDefined();
        }
        finally {
            await chmod(universalHomeDirectory, 0o755);
            await sandbox.cleanup();
        }
    });

    test("keeps a skill created for one agent out of the other agents", async () => {
        const sandbox = await createCliSandbox();

        try {
            for (const agentName of ["universal", "claude", "codebuddy"] as const) {
                await mkdir(resolveManagedSkillAgentHomeDirectory(sandbox.env, agentName));
            }

            const result = await sandbox.run([
                "skills",
                "init",
                "single-agent-skill",
                "--agent",
                "claude",
                "--description",
                "Use a known package workflow.",
            ]);

            expect(result.exitCode).toBe(0);
            for (const agentName of ["universal", "codebuddy"] as const) {
                await expect(lstat(resolveManagedSkillDirectoryPath(
                    resolveManagedSkillAgentHomeDirectory(sandbox.env, agentName),
                    "single-agent-skill",
                ))).rejects.toMatchObject({ code: "ENOENT" });
            }
        }
        finally {
            await sandbox.cleanup();
        }
    });

    test("does not leave a trailing hyphen after truncating the normalized name", async () => {
        const sandbox = await createCliSandbox();
        const universalHomeDirectory = resolveManagedSkillAgentHomeDirectory(sandbox.env, "universal");
        const normalizedSkillName = "a".repeat(63);
        const inputName = `${"A".repeat(63)} B`;
        const skillDirectoryPath = resolveManagedSkillDirectoryPath(
            universalHomeDirectory,
            normalizedSkillName,
        );

        try {
            await mkdir(universalHomeDirectory, { recursive: true });

            const result = await sandbox.run([
                "skills",
                "init",
                inputName,
                "--agent",
                "universal",
                "--description",
                "Use a known package workflow.",
            ]);

            expect(result.exitCode).toBe(0);
            expect(result.stdout).toBe(
                `Initialized skill ${normalizedSkillName} at ${skillDirectoryPath}.\n`,
            );
            expect(
                await readFile(join(skillDirectoryPath, "SKILL.md"), "utf8"),
            ).toContain(`name: ${normalizedSkillName}\n`);
        }
        finally {
            await sandbox.cleanup();
        }
    });
});
