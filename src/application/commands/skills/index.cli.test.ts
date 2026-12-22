import { cp, lstat, mkdir, readFile, realpath, rm, stat, symlink } from "node:fs/promises";
import { dirname, join } from "node:path";

import { describe, expect, test } from "bun:test";

import {
    createCliSandbox,
    createCliSnapshot,
    readLatestLogContent,
} from "../../../../__tests__/helpers.ts";
import { resolveStorePaths } from "../../../adapters/store/store-path.ts";
import { APP_NAME } from "../../config/app-config.ts";
import { readBundledSkillSourceContent, seedRegistrySkill } from "./__tests__/helpers.ts";
import {
    resolveBundledSkillMetadataFilePath,
} from "./bundled-skill-paths.ts";
import { availableBundledSkillNames, bundledSkillDevelopmentVersion } from "./embedded-assets.ts";
import { resolveManagedSkillAgentHomeDirectory } from "./managed-skill-agents.ts";
import {
    resolveManagedSkillCanonicalDirectoryPath,
    resolveManagedSkillDirectoryPath,
    resolveManagedSkillMetadataFilePath,
} from "./managed-skill-paths.ts";
import {
    createBundledSkillMetadata,
    createLocalSkillMetadata,
    createRegistrySkillMetadata,
    renderSkillMetadataJson,
} from "./skill-metadata.ts";

describe("skills CLI", () => {
    test("requires login before installing published skills", async () => {
        const sandbox = await createCliSandbox();

        try {
            const result = await sandbox.run(["skills", "install", "unknown"]);

            expect(createCliSnapshot(result)).toMatchSnapshot();
        }
        finally {
            await sandbox.cleanup();
        }
    });

    test("treats the removed allow-implicit-invocation subcommand as unknown", async () => {
        const sandbox = await createCliSandbox();

        try {
            const result = await sandbox.run([
                "skills",
                "allow-implicit-invocation",
                "false",
            ]);

            expect(createCliSnapshot(result)).toMatchSnapshot();
            expect(result.stderr).toContain("Unknown command");
        }
        finally {
            await sandbox.cleanup();
        }
    });

    test("auto-installs bundled skills during cli startup", async () => {
        const sandbox = await createCliSandbox();
        const universalHomeDirectory = resolveManagedSkillAgentHomeDirectory(sandbox.env, "universal");
        const skillDirectoryPath = join(universalHomeDirectory, "skills", "oo");
        const findSkillsDirectoryPath = join(universalHomeDirectory, "skills", "oo-find-skills");

        try {
            await mkdir(universalHomeDirectory, { recursive: true });

            const result = await sandbox.run(["--help"], {
                version: "9.9.9",
            });
            const content = await readLatestLogContent(sandbox);

            expect(result.exitCode).toBe(0);
            expect(result.stderr).toBe("");
            expect(result.stdout).toContain("Options:");
            expect(result.stdout).not.toContain("Installed skill");
            await expect(stat(skillDirectoryPath)).resolves.toMatchObject({
                isDirectory: expect.any(Function),
            });
            await expect(stat(findSkillsDirectoryPath)).resolves.toMatchObject({
                isDirectory: expect.any(Function),
            });
            expect(content).not.toContain(
                `"msg":"Bundled skill installed during first-run bootstrap."`,
            );
            expect(content).toContain(
                `"msg":"Bundled skill synchronized during CLI startup."`,
            );
        }
        finally {
            await sandbox.cleanup();
        }
    });

    test("auto-refreshes installed bundled skills during cli startup", async () => {
        const sandbox = await createCliSandbox();
        const universalHomeDirectory = resolveManagedSkillAgentHomeDirectory(sandbox.env, "universal");
        const skillDirectoryPath = join(universalHomeDirectory, "skills", "oo");
        const metadataFilePath = resolveBundledSkillMetadataFilePath(skillDirectoryPath);
        const skillFilePath = join(skillDirectoryPath, "SKILL.md");

        try {
            await mkdir(skillDirectoryPath, { recursive: true });
            await Bun.write(
                metadataFilePath,
                renderSkillMetadataJson(createBundledSkillMetadata("0.0.1")),
            );
            await Bun.write(skillFilePath, "stale\n");

            const result = await sandbox.run(["--help"], {
                version: "9.9.9",
            });
            const content = await readLatestLogContent(sandbox);

            expect(result.exitCode).toBe(0);
            expect(result.stderr).toBe("");
            expect(result.stdout).toContain("Options:");
            expect(await readFile(metadataFilePath, "utf8")).toBe(
                renderSkillMetadataJson(createBundledSkillMetadata("9.9.9")),
            );
            expect(await readFile(skillFilePath, "utf8")).toBe(
                await readBundledSkillSourceContent("oo", "SKILL.md"),
            );
            expect(content).toContain(
                `"msg":"Bundled skill synchronized during CLI startup."`,
            );
        }
        finally {
            await sandbox.cleanup();
        }
    });

    // An install interrupted after the target directory was created but before
    // its files were written leaves an empty directory. It holds no skill, so
    // startup synchronization fills it like a missing one. Same state #337
    // fixed for the install path.
    test("synchronizes a bundled skill into an empty target directory during cli startup", async () => {
        const sandbox = await createCliSandbox();
        const universalHomeDirectory = resolveManagedSkillAgentHomeDirectory(sandbox.env, "universal");
        const skillDirectoryPath = join(universalHomeDirectory, "skills", "oo");

        try {
            await mkdir(skillDirectoryPath, { recursive: true });

            const result = await sandbox.run(["--help"], {
                version: "9.9.9",
            });
            const content = await readLatestLogContent(sandbox);

            expect(result.exitCode).toBe(0);
            expect(result.stderr).toBe("");
            expect(await readFile(join(skillDirectoryPath, "SKILL.md"), "utf8")).toBe(
                await readBundledSkillSourceContent("oo", "SKILL.md"),
            );
            expect(
                await readFile(
                    resolveBundledSkillMetadataFilePath(skillDirectoryPath),
                    "utf8",
                ),
            ).toBe(renderSkillMetadataJson(createBundledSkillMetadata("9.9.9")));
            expect(content).toContain(
                `"msg":"Bundled skill synchronized during CLI startup."`,
            );
            expect(content).not.toContain(
                `"msg":"Bundled skill startup synchronization skipped because the target is not managed by oo."`,
            );
        }
        finally {
            await sandbox.cleanup();
        }
    });

    // The other half of the ownership policy: startup synchronization runs
    // unasked, so it never deletes a file the user never pointed it at.
    test("leaves a file occupying a bundled skill target path untouched during cli startup", async () => {
        const sandbox = await createCliSandbox();
        const universalHomeDirectory = resolveManagedSkillAgentHomeDirectory(sandbox.env, "universal");
        const skillTargetPath = join(universalHomeDirectory, "skills", "oo");

        try {
            await mkdir(join(universalHomeDirectory, "skills"), { recursive: true });
            await Bun.write(skillTargetPath, "not a directory\n");

            const result = await sandbox.run(["--help"], {
                version: "9.9.9",
            });
            const content = await readLatestLogContent(sandbox);

            expect(result.exitCode).toBe(0);
            expect(result.stderr).toBe("");
            expect(await readFile(skillTargetPath, "utf8")).toBe("not a directory\n");
            expect(content).toContain(
                `"msg":"Bundled skill startup synchronization skipped because the target is not managed by oo."`,
            );
        }
        finally {
            await sandbox.cleanup();
        }
    });

    test("does not auto-refresh installed bundled skills during development-version cli startup", async () => {
        const sandbox = await createCliSandbox();
        const universalHomeDirectory = resolveManagedSkillAgentHomeDirectory(sandbox.env, "universal");
        const skillTargets = availableBundledSkillNames.map(skillName => ({
            directoryPath: join(universalHomeDirectory, "skills", skillName),
            name: skillName,
        }));
        const installedVersion = "9.9.9";

        try {
            for (const skillTarget of skillTargets) {
                await mkdir(skillTarget.directoryPath, { recursive: true });
                await Bun.write(
                    resolveBundledSkillMetadataFilePath(skillTarget.directoryPath),
                    renderSkillMetadataJson(
                        createBundledSkillMetadata(installedVersion),
                    ),
                );
                await Bun.write(
                    join(skillTarget.directoryPath, "SKILL.md"),
                    `# Local ${skillTarget.name}\n`,
                );
            }

            const result = await sandbox.run(["--help"], {
                version: bundledSkillDevelopmentVersion,
            });
            const content = await readLatestLogContent(sandbox);

            expect(result.exitCode).toBe(0);
            expect(result.stderr).toBe("");
            expect(result.stdout).toContain("Options:");
            for (const skillTarget of skillTargets) {
                expect(
                    await readFile(join(skillTarget.directoryPath, "SKILL.md"), "utf8"),
                ).toBe(
                    `# Local ${skillTarget.name}\n`,
                );
                expect(
                    await readFile(
                        resolveBundledSkillMetadataFilePath(skillTarget.directoryPath),
                        "utf8",
                    ),
                ).toBe(renderSkillMetadataJson(
                    createBundledSkillMetadata(installedVersion),
                ));
            }
            expect(content).toContain(
                `"msg":"Bundled skill startup synchronization skipped because the current CLI version is a development version."`,
            );
            expect(content).not.toContain(
                `"msg":"Bundled skill synchronized during CLI startup."`,
            );
        }
        finally {
            await sandbox.cleanup();
        }
    });

    test("does not auto-refresh development-version bundled skills during release-version cli startup", async () => {
        const sandbox = await createCliSandbox();
        const universalHomeDirectory = resolveManagedSkillAgentHomeDirectory(sandbox.env, "universal");
        const skillTargets = availableBundledSkillNames.map(skillName => ({
            directoryPath: join(universalHomeDirectory, "skills", skillName),
            name: skillName,
        }));

        try {
            for (const skillTarget of skillTargets) {
                await mkdir(skillTarget.directoryPath, { recursive: true });
                await Bun.write(
                    resolveBundledSkillMetadataFilePath(skillTarget.directoryPath),
                    renderSkillMetadataJson(
                        createBundledSkillMetadata(bundledSkillDevelopmentVersion),
                    ),
                );
                await Bun.write(
                    join(skillTarget.directoryPath, "SKILL.md"),
                    `# Local ${skillTarget.name}\n`,
                );
            }

            const result = await sandbox.run(["--help"], {
                version: "9.9.9",
            });
            const content = await readLatestLogContent(sandbox);

            expect(result.exitCode).toBe(0);
            expect(result.stderr).toBe("");
            expect(result.stdout).toContain("Options:");
            for (const skillTarget of skillTargets) {
                expect(
                    await readFile(join(skillTarget.directoryPath, "SKILL.md"), "utf8"),
                ).toBe(
                    `# Local ${skillTarget.name}\n`,
                );
                expect(
                    await readFile(
                        resolveBundledSkillMetadataFilePath(skillTarget.directoryPath),
                        "utf8",
                    ),
                ).toBe(renderSkillMetadataJson(
                    createBundledSkillMetadata(bundledSkillDevelopmentVersion),
                ));
            }
            expect(content).toContain(
                `"msg":"Bundled skill startup synchronization skipped because the installed skill is a development version."`,
            );
            expect(content).not.toContain(
                `"msg":"Bundled skill synchronized during CLI startup."`,
            );
        }
        finally {
            await sandbox.cleanup();
        }
    });

    test("does not link a host to a protected development-version shared copy during cli startup", async () => {
        const sandbox = await createCliSandbox();
        const [universalSkillDirectory, claudeSkillDirectory] = (["universal", "claude"] as const)
            .map(agentName => join(
                resolveManagedSkillAgentHomeDirectory(sandbox.env, agentName),
                "skills",
                "oo",
            )) as [string, string];

        try {
            await mkdir(dirname(dirname(claudeSkillDirectory)), { recursive: true });
            await mkdir(universalSkillDirectory, { recursive: true });
            await Bun.write(join(universalSkillDirectory, "SKILL.md"), "# In development\n");
            await Bun.write(
                resolveBundledSkillMetadataFilePath(universalSkillDirectory),
                renderSkillMetadataJson(createBundledSkillMetadata(bundledSkillDevelopmentVersion)),
            );

            await sandbox.run(["--help"], { version: "9.9.9" });

            expect(await readFile(join(universalSkillDirectory, "SKILL.md"), "utf8"))
                .toBe("# In development\n");
            expect((await lstat(claudeSkillDirectory)).isSymbolicLink()).toBeFalse();
            expect(await readFile(
                resolveBundledSkillMetadataFilePath(claudeSkillDirectory),
                "utf8",
            )).toBe(renderSkillMetadataJson(createBundledSkillMetadata("9.9.9")));
        }
        finally {
            await sandbox.cleanup();
        }
    });

    test("publishes canonical registry skills during cli startup", async () => {
        const sandbox = await createCliSandbox();
        const claudeHomeDirectory = resolveManagedSkillAgentHomeDirectory(sandbox.env, "claude");
        const claudeSkillDirectoryPath = join(claudeHomeDirectory, "skills", "chatgpt");
        const storePaths = resolveStorePaths({
            appName: APP_NAME,
            env: sandbox.env,
            platform: process.platform,
        });
        const canonicalSkillDirectoryPath = resolveManagedSkillCanonicalDirectoryPath(
            storePaths.settingsFilePath,
            "chatgpt",
        );

        try {
            await mkdir(claudeHomeDirectory, { recursive: true });
            await mkdir(canonicalSkillDirectoryPath, { recursive: true });
            await Bun.write(
                join(canonicalSkillDirectoryPath, "SKILL.md"),
                "# ChatGPT\n",
            );
            await Bun.write(
                resolveManagedSkillMetadataFilePath(canonicalSkillDirectoryPath),
                renderSkillMetadataJson(createRegistrySkillMetadata({
                    packageName: "openai",
                    version: "0.0.3",
                })),
            );

            const result = await sandbox.run(["--help"], {
                fetcher: async () => {
                    throw new Error("startup synchronization should not fetch");
                },
            });
            const content = await readLatestLogContent(sandbox);

            expect(result.exitCode).toBe(0);
            expect(result.stderr).toBe("");
            expect(result.stdout).toContain("Options:");
            expect(result.stdout).not.toContain("Installed skill");
            expect(await readFile(join(claudeSkillDirectoryPath, "SKILL.md"), "utf8")).toBe(
                "# ChatGPT\n",
            );
            expect(content).toContain(
                `"msg":"Registry skill synchronized during CLI startup."`,
            );
        }
        finally {
            await sandbox.cleanup();
        }
    });

    test("skips bundled skills but still publishes registry skills when skills.bundled.auto_sync is false", async () => {
        const sandbox = await createCliSandbox();
        const universalHomeDirectory = resolveManagedSkillAgentHomeDirectory(sandbox.env, "universal");
        const installedSkillDirectoryPath = join(universalHomeDirectory, "skills", "oo");
        const installedMetadataFilePath = resolveBundledSkillMetadataFilePath(installedSkillDirectoryPath);
        const findSkillsDirectoryPath = join(universalHomeDirectory, "skills", "oo-find-skills");
        const claudeHomeDirectory = resolveManagedSkillAgentHomeDirectory(sandbox.env, "claude");
        const storePaths = resolveStorePaths({
            appName: APP_NAME,
            env: sandbox.env,
            platform: process.platform,
        });
        const canonicalSkillDirectoryPath = resolveManagedSkillCanonicalDirectoryPath(
            storePaths.settingsFilePath,
            "chatgpt",
        );

        try {
            await Bun.write(
                storePaths.settingsFilePath,
                "[skills.bundled]\nauto_sync = false\n",
            );
            await mkdir(installedSkillDirectoryPath, { recursive: true });
            await Bun.write(
                installedMetadataFilePath,
                renderSkillMetadataJson(createBundledSkillMetadata("0.0.1")),
            );
            await Bun.write(join(installedSkillDirectoryPath, "SKILL.md"), "stale\n");
            await mkdir(claudeHomeDirectory, { recursive: true });
            await mkdir(canonicalSkillDirectoryPath, { recursive: true });
            await Bun.write(
                join(canonicalSkillDirectoryPath, "SKILL.md"),
                "# ChatGPT\n",
            );
            await Bun.write(
                resolveManagedSkillMetadataFilePath(canonicalSkillDirectoryPath),
                renderSkillMetadataJson(createRegistrySkillMetadata({
                    packageName: "openai",
                    version: "0.0.3",
                })),
            );

            const result = await sandbox.run(["--help"], {
                fetcher: async () => {
                    throw new Error("startup synchronization should not fetch");
                },
                version: "9.9.9",
            });
            const content = await readLatestLogContent(sandbox);

            expect(result.exitCode).toBe(0);
            expect(result.stderr).toBe("");
            // The installed bundled skill is left as it was, not refreshed.
            expect(await readFile(installedMetadataFilePath, "utf8")).toBe(
                renderSkillMetadataJson(createBundledSkillMetadata("0.0.1")),
            );
            expect(await readFile(join(installedSkillDirectoryPath, "SKILL.md"), "utf8")).toBe(
                "stale\n",
            );
            // A bundled skill that was never installed is not released.
            await expect(stat(findSkillsDirectoryPath)).rejects.toMatchObject({
                code: "ENOENT",
            });
            await expect(stat(join(claudeHomeDirectory, "skills", "oo"))).rejects.toMatchObject({
                code: "ENOENT",
            });
            expect(await readFile(join(claudeHomeDirectory, "skills", "chatgpt", "SKILL.md"), "utf8")).toBe(
                "# ChatGPT\n",
            );
            expect(content).toContain(
                `"msg":"Bundled skill startup synchronization skipped because skills.bundled.auto_sync is false."`,
            );
            expect(content).not.toContain(
                `"msg":"Bundled skill synchronized during CLI startup."`,
            );
            expect(content).toContain(
                `"msg":"Registry skill synchronized during CLI startup."`,
            );
        }
        finally {
            await sandbox.cleanup();
        }
    });

    for (const [homeEnvVar, homeDirectoryName] of [
        ["HERMES_HOME", "hermes-volume"],
        ["OPENCLAW_HOME", "openclaw-volume"],
    ] as const) {
        test(`keeps real copies in a home set by ${homeEnvVar}`, async () => {
            const sandbox = await createCliSandbox();
            const homeDirectory = join(sandbox.cwd, homeDirectoryName);
            const skillDirectory = join(homeDirectory, "skills", "oo");

            sandbox.env[homeEnvVar] = homeDirectory;

            try {
                await mkdir(homeDirectory, { recursive: true });
                await mkdir(resolveManagedSkillAgentHomeDirectory(sandbox.env, "claude"), {
                    recursive: true,
                });

                // The second run would turn an identical copy into a link.
                await sandbox.run(["--help"], { version: "9.9.9" });
                await sandbox.run(["--help"], { version: "9.9.9" });

                expect((await lstat(skillDirectory)).isSymbolicLink()).toBeFalse();
                expect(await readFile(join(skillDirectory, "SKILL.md"), "utf8"))
                    .toBe(await readBundledSkillSourceContent("oo", "SKILL.md"));
                expect((await lstat(join(
                    resolveManagedSkillAgentHomeDirectory(sandbox.env, "claude"),
                    "skills",
                    "oo",
                ))).isSymbolicLink()).toBeTrue();
            }
            finally {
                await sandbox.cleanup();
            }
        });
    }

    test("turns up-to-date copies back into links during cli startup", async () => {
        const sandbox = await createCliSandbox();
        const [universalSkillsDirectory, claudeSkillsDirectory] = (["universal", "claude"] as const)
            .map(agentName => join(
                resolveManagedSkillAgentHomeDirectory(sandbox.env, agentName),
                "skills",
            )) as [string, string];

        try {
            await seedRegistrySkill({
                sandbox,
                skillName: "chatgpt",
                packageName: "openai",
                version: "0.0.3",
            });
            await mkdir(dirname(claudeSkillsDirectory), { recursive: true });
            await sandbox.run(["--help"], { version: "9.9.9" });

            // What an older `oo` leaves behind: a copy per agent.
            for (const skillName of ["oo", "oo-find-skills", "chatgpt"]) {
                const claudeSkillDirectory = join(claudeSkillsDirectory, skillName);

                expect((await lstat(claudeSkillDirectory)).isSymbolicLink()).toBeTrue();
                await rm(claudeSkillDirectory, { force: true, recursive: true });
                await cp(join(universalSkillsDirectory, skillName), claudeSkillDirectory, {
                    recursive: true,
                });
            }

            // A copy the user has edited is theirs to keep.
            await Bun.write(join(claudeSkillsDirectory, "oo-find-skills", "SKILL.md"), "edited\n");

            const result = await sandbox.run(["--help"], { version: "9.9.9" });

            expect(result.exitCode).toBe(0);
            for (const skillName of ["oo", "chatgpt"]) {
                expect(await realpath(join(claudeSkillsDirectory, skillName))).toBe(
                    await realpath(join(universalSkillsDirectory, skillName)),
                );
            }
            expect(await readFile(join(claudeSkillsDirectory, "oo-find-skills", "SKILL.md"), "utf8"))
                .toBe("edited\n");
        }
        finally {
            await sandbox.cleanup();
        }
    });

    test("leaves synchronized registry symlink targets unchanged during cli startup", async () => {
        const sandbox = await createCliSandbox();
        const universalHomeDirectory = resolveManagedSkillAgentHomeDirectory(sandbox.env, "universal");
        const universalSkillsDirectory = join(universalHomeDirectory, "skills");
        const universalSkillDirectoryPath = join(universalSkillsDirectory, "chatgpt");
        const codeBuddyHomeDirectory = resolveManagedSkillAgentHomeDirectory(sandbox.env, "codebuddy");
        const codeBuddySkillsDirectory = join(codeBuddyHomeDirectory, "skills");
        const codeBuddySkillDirectoryPath = join(codeBuddySkillsDirectory, "chatgpt");
        const storePaths = resolveStorePaths({
            appName: APP_NAME,
            env: sandbox.env,
            platform: process.platform,
        });
        const canonicalSkillDirectoryPath = resolveManagedSkillCanonicalDirectoryPath(
            storePaths.settingsFilePath,
            "chatgpt",
        );

        try {
            await mkdir(universalSkillsDirectory, { recursive: true });
            await mkdir(codeBuddySkillsDirectory, { recursive: true });
            await mkdir(canonicalSkillDirectoryPath, { recursive: true });
            await Bun.write(
                join(canonicalSkillDirectoryPath, "SKILL.md"),
                "# ChatGPT\n",
            );
            await Bun.write(
                resolveManagedSkillMetadataFilePath(canonicalSkillDirectoryPath),
                renderSkillMetadataJson(createRegistrySkillMetadata({
                    packageName: "openai",
                    version: "0.0.3",
                })),
            );
            // The universal host is always provisioned, so it must already hold a
            // correct symlink for the registry skill to stay unchanged at startup.
            await symlink(
                canonicalSkillDirectoryPath,
                universalSkillDirectoryPath,
                process.platform === "win32" ? "junction" : "dir",
            );
            await symlink(
                canonicalSkillDirectoryPath,
                codeBuddySkillDirectoryPath,
                process.platform === "win32" ? "junction" : "dir",
            );

            const result = await sandbox.run(["--help"], {
                fetcher: async () => {
                    throw new Error("startup synchronization should not fetch");
                },
            });
            const content = await readLatestLogContent(sandbox);

            expect(result.exitCode).toBe(0);
            expect(result.stderr).toBe("");
            expect(result.stdout).toContain("Options:");
            expect(await realpath(universalSkillDirectoryPath)).toBe(
                await realpath(canonicalSkillDirectoryPath),
            );
            expect((await lstat(universalSkillDirectoryPath)).isSymbolicLink()).toBeTrue();
            expect(await realpath(codeBuddySkillDirectoryPath)).toBe(
                await realpath(canonicalSkillDirectoryPath),
            );
            expect((await lstat(codeBuddySkillDirectoryPath)).isSymbolicLink()).toBeTrue();
            expect(await readFile(join(codeBuddySkillDirectoryPath, "SKILL.md"), "utf8")).toBe(
                "# ChatGPT\n",
            );
            expect(content).not.toContain(
                `"msg":"Registry skill synchronized during CLI startup."`,
            );
        }
        finally {
            await sandbox.cleanup();
        }
    });

    test("does not synchronize agent-native local skills during cli startup", async () => {
        const sandbox = await createCliSandbox();
        const universalHomeDirectory = resolveManagedSkillAgentHomeDirectory(sandbox.env, "universal");
        const universalSkillDirectoryPath = resolveManagedSkillDirectoryPath(
            universalHomeDirectory,
            "campaign-writer",
        );
        const skillFilePath = join(universalSkillDirectoryPath, "SKILL.md");

        try {
            await mkdir(universalSkillDirectoryPath, { recursive: true });
            await Bun.write(
                skillFilePath,
                "# Campaign Writer\n",
            );
            await Bun.write(
                resolveManagedSkillMetadataFilePath(universalSkillDirectoryPath),
                renderSkillMetadataJson(createLocalSkillMetadata()),
            );

            const result = await sandbox.run(["--help"], {
                fetcher: async () => {
                    throw new Error("startup synchronization should not fetch");
                },
            });
            const content = await readLatestLogContent(sandbox);

            expect(result.exitCode).toBe(0);
            expect(result.stderr).toBe("");
            expect(result.stdout).toContain("Options:");
            expect(await readFile(skillFilePath, "utf8")).toBe(
                "# Campaign Writer\n",
            );
            expect(content).not.toContain(
                `"msg":"Local skill synchronized during CLI startup."`,
            );
        }
        finally {
            await sandbox.cleanup();
        }
    });

    test("does not overwrite synchronized registry targets with same-name local skills", async () => {
        const sandbox = await createCliSandbox();
        const universalHomeDirectory = resolveManagedSkillAgentHomeDirectory(sandbox.env, "universal");
        const codeBuddyHomeDirectory = resolveManagedSkillAgentHomeDirectory(sandbox.env, "codebuddy");
        const universalSkillsDirectory = join(universalHomeDirectory, "skills");
        const universalSkillDirectoryPath = join(universalSkillsDirectory, "chatgpt");
        const codeBuddySkillDirectoryPath = resolveManagedSkillDirectoryPath(
            codeBuddyHomeDirectory,
            "chatgpt",
        );
        const storePaths = resolveStorePaths({
            appName: APP_NAME,
            env: sandbox.env,
            platform: process.platform,
        });
        const registryCanonicalSkillDirectoryPath = resolveManagedSkillCanonicalDirectoryPath(
            storePaths.settingsFilePath,
            "chatgpt",
        );

        try {
            await mkdir(universalSkillsDirectory, { recursive: true });
            await mkdir(registryCanonicalSkillDirectoryPath, { recursive: true });
            await mkdir(codeBuddySkillDirectoryPath, { recursive: true });
            await Bun.write(
                join(registryCanonicalSkillDirectoryPath, "SKILL.md"),
                "# Registry ChatGPT\n",
            );
            await Bun.write(
                resolveManagedSkillMetadataFilePath(registryCanonicalSkillDirectoryPath),
                renderSkillMetadataJson(createRegistrySkillMetadata({
                    packageName: "openai",
                    version: "0.0.3",
                })),
            );
            await Bun.write(
                join(codeBuddySkillDirectoryPath, "SKILL.md"),
                "# Local ChatGPT\n",
            );
            await Bun.write(
                resolveManagedSkillMetadataFilePath(codeBuddySkillDirectoryPath),
                renderSkillMetadataJson(createLocalSkillMetadata()),
            );

            const result = await sandbox.run(["--help"], {
                fetcher: async () => {
                    throw new Error("startup synchronization should not fetch");
                },
            });
            const content = await readLatestLogContent(sandbox);

            expect(result.exitCode).toBe(0);
            expect(result.stderr).toBe("");
            expect(await readFile(join(universalSkillDirectoryPath, "SKILL.md"), "utf8")).toBe(
                "# Registry ChatGPT\n",
            );
            expect(await readFile(
                resolveManagedSkillMetadataFilePath(universalSkillDirectoryPath),
                "utf8",
            )).toBe(renderSkillMetadataJson(createRegistrySkillMetadata({
                packageName: "openai",
                version: "0.0.3",
            })));
            expect(content).toContain(
                `"msg":"Registry skill synchronized during CLI startup."`,
            );
            expect(content).not.toContain(
                `"msg":"Local skill synchronized during CLI startup."`,
            );
        }
        finally {
            await sandbox.cleanup();
        }
    });

    test("does not overwrite unmanaged bundled skill targets during cli startup", async () => {
        const sandbox = await createCliSandbox();
        const universalHomeDirectory = resolveManagedSkillAgentHomeDirectory(sandbox.env, "universal");
        const skillDirectoryPath = join(universalHomeDirectory, "skills", "oo");
        const skillFilePath = join(skillDirectoryPath, "SKILL.md");

        try {
            await mkdir(skillDirectoryPath, { recursive: true });
            await Bun.write(skillFilePath, "# Custom\n");

            const result = await sandbox.run(["--help"], {
                version: "9.9.9",
            });
            const content = await readLatestLogContent(sandbox);

            expect(result.exitCode).toBe(0);
            expect(result.stderr).toBe("");
            expect(result.stdout).toContain("Options:");
            expect(await readFile(skillFilePath, "utf8")).toBe("# Custom\n");
            expect(content).toContain(
                `"msg":"Bundled skill startup synchronization skipped because the target is not managed by oo."`,
            );
        }
        finally {
            await sandbox.cleanup();
        }
    });

    test("supports skills remove as an alias for uninstall", async () => {
        const sandbox = await createCliSandbox();
        const universalHomeDirectory = resolveManagedSkillAgentHomeDirectory(sandbox.env, "universal");
        const ooSkillDirectoryPath = join(universalHomeDirectory, "skills", "oo");
        const findSkillsDirectoryPath = join(universalHomeDirectory, "skills", "oo-find-skills");
        const createSkillDirectoryPath = join(universalHomeDirectory, "skills", "oo-create-skill");
        const publishSkillDirectoryPath = join(universalHomeDirectory, "skills", "oo-publish-skill");

        try {
            await mkdir(universalHomeDirectory, { recursive: true });
            await sandbox.run(["skills", "install"], {
                version: "9.9.9",
            });

            const result = await sandbox.run(["skills", "remove"]);

            expect(result.exitCode).toBe(0);
            expect(result.stdout).toBe(
                [
                    `Removed skill oo from ${ooSkillDirectoryPath}.`,
                    `Removed skill oo-find-skills from ${findSkillsDirectoryPath}.`,
                    `Removed skill oo-create-skill from ${createSkillDirectoryPath}.`,
                    `Removed skill oo-publish-skill from ${publishSkillDirectoryPath}.`,
                    "",
                ].join("\n"),
            );
            expect(result.stderr).toBe("");
        }
        finally {
            await sandbox.cleanup();
        }
    });

    test("supports skills add as an alias for install", async () => {
        const sandbox = await createCliSandbox();
        const universalHomeDirectory = resolveManagedSkillAgentHomeDirectory(sandbox.env, "universal");

        try {
            await mkdir(universalHomeDirectory, { recursive: true });

            const result = await sandbox.run(["skills", "add"], {
                version: "9.9.9",
            });

            expect(result.exitCode).toBe(0);
            expect(result.stdout).toBe(
                [
                    "Installed 4 skills to Universal.",
                    "Skills: oo, oo-find-skills, oo-create-skill, oo-publish-skill",
                    "",
                ].join("\n"),
            );
            expect(result.stderr).toBe("");
        }
        finally {
            await sandbox.cleanup();
        }
    });

    test("writes explicit skills install and uninstall logs", async () => {
        const sandbox = await createCliSandbox();
        const universalHomeDirectory = resolveManagedSkillAgentHomeDirectory(sandbox.env, "universal");
        const ooSkillDirectoryPath = join(universalHomeDirectory, "skills", "oo");
        const findSkillsDirectoryPath = join(universalHomeDirectory, "skills", "oo-find-skills");
        const publishSkillDirectoryPath = join(universalHomeDirectory, "skills", "oo-publish-skill");
        const serializedOoSkillDirectoryPath = JSON.stringify(ooSkillDirectoryPath);
        const serializedFindSkillsDirectoryPath = JSON.stringify(findSkillsDirectoryPath);
        const serializedPublishSkillDirectoryPath = JSON.stringify(publishSkillDirectoryPath);

        try {
            await mkdir(universalHomeDirectory, { recursive: true });

            const installResult = await sandbox.run(["skills", "install"], {
                version: "9.9.9",
            });
            const installContent = await readLatestLogContent(sandbox);
            const uninstallResult = await sandbox.run(["skills", "uninstall"]);
            const uninstallContent = await readLatestLogContent(sandbox);

            expect({
                installResult: createCliSnapshot(installResult, { sandbox }),
                uninstallResult: createCliSnapshot(uninstallResult, { sandbox }),
            }).toMatchSnapshot();
            expect(installContent).toContain(
                `"msg":"Bundled skill installed explicitly."`,
            );
            expect(installContent).toContain(`"skillName":"oo"`);
            expect(installContent).toContain(`"skillName":"oo-find-skills"`);
            expect(installContent).toContain(`"skillName":"oo-publish-skill"`);
            expect(installContent).toContain(`"path":${serializedOoSkillDirectoryPath}`);
            expect(installContent).toContain(`"path":${serializedFindSkillsDirectoryPath}`);
            expect(installContent).toContain(`"path":${serializedPublishSkillDirectoryPath}`);
            expect(installContent).toContain(`"version":"9.9.9"`);

            expect(uninstallContent).toContain(
                `"msg":"Bundled skill removed explicitly."`,
            );
            expect(uninstallContent).toContain(`"skillName":"oo"`);
            expect(uninstallContent).toContain(`"path":${serializedOoSkillDirectoryPath}`);
        }
        finally {
            await sandbox.cleanup();
        }
    });
});
