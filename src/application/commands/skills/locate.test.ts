import { mkdir } from "node:fs/promises";
import { basename, dirname, join } from "node:path";
import { describe, expect, test } from "bun:test";
import {
    createCliSandbox,
    readSandboxTelemetryRows,
} from "../../../../__tests__/helpers.ts";
import { resolveStorePaths } from "../../../adapters/store/store-path.ts";
import { APP_NAME } from "../../config/app-config.ts";
import {
    parseTelemetryRowPayload,
} from "../../telemetry/outbox.ts";
import { createDirectorySymbolicLinkForTest } from "./__tests__/helpers.ts";
import { resolveManagedSkillAgentHomeDirectory } from "./managed-skill-agents.ts";
import {
    resolveManagedSkillCanonicalDirectoryPath,
    resolveManagedSkillDirectoryPath,
} from "./managed-skill-paths.ts";

describe("skills locate command", () => {
    test("prints the selected agent skill path", async () => {
        const sandbox = await createCliSandbox();
        const skillDirectoryPath = resolveManagedSkillDirectoryPath(
            resolveManagedSkillAgentHomeDirectory(sandbox.env, "universal"),
            "agent-skill",
        );

        try {
            await writeSkillFile(skillDirectoryPath);

            const result = await sandbox.run([
                "skills",
                "locate",
                "agent-skill",
                "--agent",
                "universal",
            ]);

            expect(result.exitCode).toBe(0);
            expect(result.stdout).toBe(`${skillDirectoryPath}\n`);
            expect(result.stderr).toBe("");

            const telemetryPayload = parseTelemetryRowPayload(
                readSandboxTelemetryRows(sandbox)[0]!,
            );

            expect(telemetryPayload).toMatchObject({
                properties: {
                    command_full: "skills.locate",
                    has_agent_filter: true,
                },
            });
        }
        finally {
            await sandbox.cleanup();
        }
    });

    test("prints a unique canonical registry skill path without an agent", async () => {
        const sandbox = await createCliSandbox();
        const storePaths = resolveStorePaths({
            appName: APP_NAME,
            env: sandbox.env,
            platform: process.platform,
        });
        const skillDirectoryPath = resolveManagedSkillCanonicalDirectoryPath(
            storePaths.settingsFilePath,
            "registry-skill",
        );

        try {
            await writeSkillFile(skillDirectoryPath);

            const result = await sandbox.run([
                "skills",
                "locate",
                "registry-skill",
            ]);

            expect(result.exitCode).toBe(0);
            expect(result.stdout).toBe(`${skillDirectoryPath}\n`);
            expect(result.stderr).toBe("");
        }
        finally {
            await sandbox.cleanup();
        }
    });

    test("does not count links to the shared copy as further matches", async () => {
        const sandbox = await createCliSandbox();
        const [universalPath, claudePath] = (["universal", "claude"] as const)
            .map(agentName => resolveManagedSkillDirectoryPath(
                resolveManagedSkillAgentHomeDirectory(sandbox.env, agentName),
                "linked-skill",
            )) as [string, string];

        try {
            await writeSkillFile(universalPath);
            await mkdir(dirname(claudePath), { recursive: true });
            await createDirectorySymbolicLinkForTest(universalPath, claudePath);

            const result = await sandbox.run(["skills", "locate", "linked-skill"]);
            const agentResult = await sandbox.run(
                ["skills", "locate", "linked-skill", "--agent", "claude"],
            );

            expect(result.exitCode).toBe(0);
            expect(result.stdout).toBe(`${universalPath}\n`);
            expect(agentResult.stdout).toBe(`${claudePath}\n`);
        }
        finally {
            await sandbox.cleanup();
        }
    });

    test("reports ambiguous matches without an agent", async () => {
        const sandbox = await createCliSandbox();
        const universalSkillDirectoryPath = resolveManagedSkillDirectoryPath(
            resolveManagedSkillAgentHomeDirectory(sandbox.env, "universal"),
            "shared-skill",
        );
        const storePaths = resolveStorePaths({
            appName: APP_NAME,
            env: sandbox.env,
            platform: process.platform,
        });
        const canonicalSkillDirectoryPath = resolveManagedSkillCanonicalDirectoryPath(
            storePaths.settingsFilePath,
            "shared-skill",
        );

        try {
            await Promise.all([
                writeSkillFile(universalSkillDirectoryPath),
                writeSkillFile(canonicalSkillDirectoryPath),
            ]);

            const result = await sandbox.run([
                "skills",
                "locate",
                "shared-skill",
            ]);

            expect(result.exitCode).toBe(1);
            expect(result.stdout).toBe("");
            expect(result.stderr).toContain(
                "Skill shared-skill matches multiple local paths.",
            );
            expect(result.stderr).toContain(`- universal: ${universalSkillDirectoryPath}`);
            expect(result.stderr).toContain(`- registry: ${canonicalSkillDirectoryPath}`);
        }
        finally {
            await sandbox.cleanup();
        }
    });

    test("rejects path-shaped skill ids", async () => {
        const sandbox = await createCliSandbox();

        try {
            const result = await sandbox.run([
                "skills",
                "locate",
                "../demo-skill",
            ]);

            expect(result.exitCode).toBe(1);
            expect(result.stdout).toBe("");
            expect(result.stderr).toBe(
                "Invalid skill id ../demo-skill. Pass a skill id to locate, or pass a path directly to oo skills publish.\n",
            );
        }
        finally {
            await sandbox.cleanup();
        }
    });

    test("rejects unsupported agents", async () => {
        const sandbox = await createCliSandbox();

        try {
            const result = await sandbox.run([
                "skills",
                "locate",
                "demo-skill",
                "--agent",
                "unknown",
            ]);

            expect(result.exitCode).toBe(2);
            expect(result.stderr).toBe(
                "Unsupported skill agent: unknown. Use universal, claude, hermes, codebuddy, workbuddy, trae, trae-cn, openclaw, qoderwork, deepseek-tui.\n",
            );
        }
        finally {
            await sandbox.cleanup();
        }
    });
});

async function writeSkillFile(directoryPath: string): Promise<void> {
    await mkdir(directoryPath, { recursive: true });
    await Bun.write(
        join(directoryPath, "SKILL.md"),
        [
            "---",
            `name: ${basename(directoryPath)}`,
            "description: Use this located skill.",
            "---",
            "",
        ].join("\n"),
    );
}
