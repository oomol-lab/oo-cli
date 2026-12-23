import { mkdir, readdir, readFile, rm } from "node:fs/promises";

import { dirname, join } from "node:path";

import { version as openFlowVersion } from "@oomol-lab/open-flow/package.json";
import { describe, expect, test } from "bun:test";
import { createTemporaryDirectory } from "../../__tests__/helpers.ts";
import {
    getBundledSkillFiles,
    readBundledSkillFileContent,
} from "../../src/application/commands/skills/embedded-assets.ts";
import { writeReleaseBundleBinaryFixture } from "./__tests__/helpers.ts";
import {
    assembleReleaseArtifacts,
    buildCompileCommandArgs,
    buildCompileDefineArgs,
    buildPlatformPackageManifest,
    buildWrapperPackageManifest,

    decodeOutput,
    getPlatformTargets,
    parseBuildTargetIds,
    releasePackagesDirectoryName,
    resolveCurrentPlatformTarget,
    resolvePackageVersion,
    selectPlatformTargets,
    stagePlatformReleasePackages,
} from "./npm-packages.ts";
import {
    buildReleaseBundleLatestMetadata,
    releaseBundleFileName,
    releaseBundleLatestFileName,
    resolveReleaseBundleTargetDirectory,
} from "./release-bundle.ts";

const baseManifest = JSON.stringify({
    name: "@oomol-lab/oo-cli",
    type: "module",
    version: "0.0.0-development",
    private: true,
    description: "OOMOL CLI",
    author: "OOMOL",
    license: "MIT",
    repository: {
        type: "git",
        url: "git+https://github.com/oomol-lab/oo-cli.git",
    },
    keywords: ["oomol", "cli"],
    module: "index.ts",
    bin: {
        oo: "./index.ts",
    },
    files: ["index.ts"],
    scripts: {
        dev: "bun run index.ts",
    },
    peerDependencies: {
        typescript: "^5",
    },
    dependencies: {
        zod: "^4.3.6",
    },
    devDependencies: {
        "@types/bun": "latest",
    },
});

const reorderedBaseManifest = JSON.stringify({
    repository: {
        type: "git",
        url: "git+https://github.com/oomol-lab/oo-cli.git",
    },
    version: "0.0.0-development",
    name: "@oomol-lab/oo-cli",
    devDependencies: {
        "@types/bun": "latest",
    },
    keywords: ["oomol", "cli"],
    files: ["index.ts"],
    private: true,
    author: "OOMOL",
    description: "OOMOL CLI",
    dependencies: {
        zod: "^4.3.6",
    },
    bin: {
        oo: "./index.ts",
    },
    peerDependencies: {
        typescript: "^5",
    },
    type: "module",
    scripts: {
        dev: "bun run index.ts",
    },
    license: "MIT",
    module: "index.ts",
});

const compiledBinaryInstallTestTimeoutMs = 60_000;
const compiledBinaryInstallTest = process.platform === "win32" ? test.skip : test;

describe("npm-packages", () => {
    test("builds the wrapper package manifest with optional platform packages", () => {
        const wrapperManifestContent = buildWrapperPackageManifest(baseManifest, "1.2.3");
        const wrapperManifest = JSON.parse(wrapperManifestContent) as {
            bin: Record<string, string>;
            files: string[];
            optionalDependencies: Record<string, string>;
            type: string;
            version: string;
        };

        expect(wrapperManifest.version).toBe("1.2.3");
        expect(wrapperManifest.type).toBe("commonjs");
        expect(wrapperManifest.bin).toEqual({
            oo: "./bin/oo.cjs",
        });
        expect(wrapperManifest.files).not.toContain("bin/postinstall.cjs");
        expect(wrapperManifest.files).toContain("bin/platform-targets.json");
        expect(wrapperManifest.optionalDependencies).toEqual(
            Object.fromEntries(
                getPlatformTargets().map(target => [target.packageName, "1.2.3"]),
            ),
        );
        expect(Object.keys(JSON.parse(wrapperManifestContent) as Record<string, unknown>)).toEqual([
            "name",
            "type",
            "version",
            "private",
            "description",
            "author",
            "license",
            "repository",
            "keywords",
            "bin",
            "files",
            "main",
            "engines",
            "optionalDependencies",
            "publishConfig",
        ]);
    });

    test("builds the platform package manifest for a musl binary", () => {
        const muslTarget = getPlatformTargets().find(
            target => target.id === "linux-x64-musl",
        );

        if (!muslTarget) {
            throw new Error("linux-x64-musl target is required for this test.");
        }

        const platformManifestContent = buildPlatformPackageManifest(
            baseManifest,
            "1.2.3",
            muslTarget,
        );
        const platformManifest = JSON.parse(platformManifestContent) as {
            cpu: string[];
            files: string[];
            libc?: string[];
            name: string;
            os: string[];
            version: string;
        };

        expect(platformManifest.name).toBe("@oomol-lab/oo-cli-linux-x64-musl");
        expect(platformManifest.version).toBe("1.2.3");
        expect(platformManifest.os).toEqual(["linux"]);
        expect(platformManifest.cpu).toEqual(["x64"]);
        expect(platformManifest.libc).toEqual(["musl"]);
        expect(platformManifest.files).toEqual(["bin/oo"]);
        expect(Object.keys(JSON.parse(platformManifestContent) as Record<string, unknown>)).toEqual([
            "name",
            "version",
            "private",
            "description",
            "author",
            "license",
            "repository",
            "keywords",
            "files",
            "os",
            "cpu",
            "libc",
            "publishConfig",
        ]);
    });

    test("rejects an empty release version", () => {
        expect(() => buildWrapperPackageManifest(baseManifest, "")).toThrow(
            "RELEASE_VERSION is required.",
        );
    });

    test("uses the explicit field order even when the source manifest order changes", () => {
        const wrapperManifestContent = buildWrapperPackageManifest(
            reorderedBaseManifest,
            "1.2.3",
        );

        expect(Object.keys(JSON.parse(wrapperManifestContent) as Record<string, unknown>)).toEqual([
            "name",
            "type",
            "version",
            "private",
            "description",
            "author",
            "license",
            "repository",
            "keywords",
            "bin",
            "files",
            "main",
            "engines",
            "optionalDependencies",
            "publishConfig",
        ]);
    });

    test("uses the package manifest version when no release override is provided", () => {
        expect(resolvePackageVersion(baseManifest, undefined)).toBe(
            "0.0.0-development",
        );
    });

    test("allows the build script to narrow the selected platform targets", () => {
        expect(selectPlatformTargets(["darwin-arm64", "linux-x64-musl"])).toEqual(
            getPlatformTargets().filter(target =>
                target.id === "darwin-arm64" || target.id === "linux-x64-musl",
            ),
        );
    });

    test("parses comma-separated build targets from the environment", () => {
        expect(parseBuildTargetIds(" darwin-arm64, linux-x64-musl ,win32-x64 ")).toEqual([
            "darwin-arm64",
            "linux-x64-musl",
            "win32-x64",
        ]);
        expect(parseBuildTargetIds("")).toBeUndefined();
    });

    test("builds define arguments for compile-time metadata", () => {
        expect(
            buildCompileDefineArgs({
                buildTimestamp: 1_742_867_323_456,
                gitCommit: "1234567890abcdef",
                version: "1.2.3",
            }),
        ).toEqual([
            "--define",
            "BUILD_VERSION=\"1.2.3\"",
            "--define",
            "BUILD_TIMESTAMP=1742867323456",
            "--define",
            "GIT_COMMIT=\"1234567890abcdef\"",
        ]);
    });

    test("builds compile command arguments with the production executable flags", () => {
        expect(
            buildCompileCommandArgs(
                {
                    buildTimestamp: 1_742_867_323_456,
                    gitCommit: "1234567890abcdef",
                    version: "1.2.3",
                },
                join("dist", "bin", "oo"),
                [],
            ),
        ).toEqual([
            process.execPath,
            "compile",
            "--aot-allow-code-from-disk",
            "--format",
            "esm",
            "--minify",
            "--no-compile-autoload-dotenv",
            "--no-compile-autoload-bunfig",
            "--asset-naming=[name]-[hash].[ext]",
            "--define",
            "BUILD_VERSION=\"1.2.3\"",
            "--define",
            "BUILD_TIMESTAMP=1742867323456",
            "--define",
            "GIT_COMMIT=\"1234567890abcdef\"",
            "./index.ts",
            "--outfile",
            join("dist", "bin", "oo"),
        ]);
    });

    test("separates AOT recording from ordered compilation", () => {
        const metadata = { buildTimestamp: 123, gitCommit: "abc", version: "1.2.3" };
        expect(buildCompileCommandArgs(metadata, "oo", "record")).toContain("--aot-record-order");
        const profiles = ["first.order", "second.order"];
        const args = buildCompileCommandArgs(metadata, "oo", profiles);
        expect(args).not.toContain("--aot-record-order");
        expect(args.filter(arg => arg.startsWith("--aot-order="))).toEqual([
            "--aot-order=first.order",
            "--aot-order=second.order",
        ]);
    });

    test("assembles staged platform packages into release artifacts", async () => {
        const rootDirectoryPath = process.cwd();
        const temporaryDirectoryPath = await createTemporaryDirectory(
            "oo-assemble-release-artifacts",
        );
        const outDirectoryPath = join(temporaryDirectoryPath, "dist");
        const extractDirectoryPath = join(temporaryDirectoryPath, "extract");
        const stagingDirectoryPath = join(
            outDirectoryPath,
            releasePackagesDirectoryName,
        );
        const releaseVersion = "1.2.3";
        const targetIds = ["darwin-arm64", "win32-x64"] as const;

        try {
            await Promise.all(
                targetIds.map(targetId =>
                    writeStagedPlatformPackageFixture({
                        releaseVersion,
                        stagingDirectoryPath,
                        targetId,
                    }),
                ),
            );

            const tarballPaths = await assembleReleaseArtifacts({
                outDir: outDirectoryPath,
                releaseVersion,
                rootDir: rootDirectoryPath,
                targetIds,
            });

            expect(tarballPaths).toHaveLength(3);
            expect(tarballPaths[0]).toContain("darwin-arm64");
            expect(tarballPaths[1]).toContain("win32-x64");
            expect(tarballPaths[2]).toContain("oo-cli-1.2.3.tgz");
            expect(
                tarballPaths.every(tarballPath =>
                    dirname(tarballPath) === outDirectoryPath,
                ),
            ).toBeTrue();
            expect(
                (await readdir(outDirectoryPath)).some(entry =>
                    entry.startsWith(".pack-"),
                ),
            ).toBeFalse();

            expect(
                await readFile(join(outDirectoryPath, "npm-publish-order.txt"), "utf8"),
            ).toBe(`${tarballPaths.join("\n")}\n`);
            expect(
                await readFile(join(outDirectoryPath, "github-release-assets.txt"), "utf8"),
            ).toBe(
                `${[...tarballPaths, join(outDirectoryPath, releaseBundleFileName)].join("\n")}\n`,
            );

            const archive = new Bun.Archive(
                await Bun.file(join(outDirectoryPath, releaseBundleFileName)).bytes(),
            );
            await archive.extract(extractDirectoryPath);

            expect(
                await readFile(join(extractDirectoryPath, releaseBundleLatestFileName), "utf8"),
            ).toBe(buildReleaseBundleLatestMetadata(releaseVersion));

            for (const targetId of targetIds) {
                const target = getRequiredTarget(targetId);
                expect(
                    await readFile(
                        join(
                            extractDirectoryPath,
                            releaseVersion,
                            resolveReleaseBundleTargetDirectory(target.id),
                            target.executableFileName,
                        ),
                        "utf8",
                    ),
                ).toBe(`${target.id}\n`);
            }
        }
        finally {
            await rm(temporaryDirectoryPath, { force: true, recursive: true });
        }
    });

    test("rejects release assembly when a requested target was not staged", async () => {
        const rootDirectoryPath = process.cwd();
        const temporaryDirectoryPath = await createTemporaryDirectory(
            "oo-assemble-release-artifacts-missing-target",
        );
        const outDirectoryPath = join(temporaryDirectoryPath, "dist");
        const stagingDirectoryPath = join(
            outDirectoryPath,
            releasePackagesDirectoryName,
        );

        try {
            await writeStagedPlatformPackageFixture({
                releaseVersion: "1.2.3",
                stagingDirectoryPath,
                targetId: "darwin-arm64",
            });

            await expect(
                assembleReleaseArtifacts({
                    outDir: outDirectoryPath,
                    releaseVersion: "1.2.3",
                    rootDir: rootDirectoryPath,
                    targetIds: ["darwin-arm64", "win32-x64"],
                }),
            ).rejects.toThrow("Missing staged package for target: win32-x64");
        }
        finally {
            await rm(temporaryDirectoryPath, { force: true, recursive: true });
        }
    });

    compiledBinaryInstallTest(
        "compiled binary runs bundled Flow and installs bundled skills",
        async () => {
            const rootDirectoryPath = process.cwd();
            const temporaryDirectoryPath = await createTemporaryDirectory(
                "oo-compiled-bundled-skills",
            );
            const currentTarget = resolveCurrentPlatformTarget();
            const executablePath = join(
                temporaryDirectoryPath,
                releasePackagesDirectoryName,
                currentTarget.id,
                "bin",
                currentTarget.executableFileName,
            );
            const configHomeDirectoryPath = join(temporaryDirectoryPath, "config-home");
            const homeDirectoryPath = join(temporaryDirectoryPath, "home");

            try {
                await stagePlatformReleasePackages({
                    outDir: temporaryDirectoryPath,
                    selection: "current-platform",
                    releaseVersion: "1.2.3",
                });
                expect(await readdir(join(temporaryDirectoryPath, releasePackagesDirectoryName))).toEqual([currentTarget.id]);

                await Promise.all([
                    mkdir(configHomeDirectoryPath, { recursive: true }),
                    mkdir(homeDirectoryPath, { recursive: true }),
                ]);

                for (const args of [[], ["--help"], ["--version"]]) {
                    const flowResult = Bun.spawnSync([executablePath, "flow", ...args], {
                        cwd: temporaryDirectoryPath,
                        env: {
                            ...process.env,
                            HOME: homeDirectoryPath,
                            XDG_CONFIG_HOME: configHomeDirectoryPath,
                            XDG_CACHE_HOME: join(temporaryDirectoryPath, "cache"),
                            LOCALAPPDATA: join(temporaryDirectoryPath, "local-app-data"),
                            OO_OPEN_FLOW_COMMAND_DIR: "",
                            OO_TELEMETRY_DISABLED: "1",
                        },
                        stderr: "pipe",
                        stdin: "ignore",
                        stdout: "pipe",
                        timeout: 5_000,
                    });

                    expect(decodeOutput(flowResult.stderr)).toBe("");
                    expect(flowResult.exitCode).toBe(0);
                    expect(decodeOutput(flowResult.stdout)).toContain(
                        args[0] === "--version" ? openFlowVersion : "oo flow",
                    );
                }

                await Bun.write(join(temporaryDirectoryPath, "entry.js"), [
                    "export const commandArtifactVersion = 2;",
                    "export function runOpenFlowCommand() { console.log('external-flow'); return 0; }",
                ].join("\n"));
                const externalFlow = Bun.spawnSync([executablePath, "flow", "--help"], {
                    env: {
                        ...process.env,
                        HOME: homeDirectoryPath,
                        XDG_CONFIG_HOME: configHomeDirectoryPath,
                        OO_OPEN_FLOW_COMMAND_DIR: temporaryDirectoryPath,
                        OO_TELEMETRY_DISABLED: "1",
                    },
                });
                expect(externalFlow.exitCode).toBe(0);
                expect(decodeOutput(externalFlow.stdout).trim()).toBe("external-flow");

                const installResult = Bun.spawnSync(
                    [executablePath, "skills", "add"],
                    {
                        cwd: rootDirectoryPath,
                        env: {
                            ...process.env,
                            HOME: homeDirectoryPath,
                            XDG_CONFIG_HOME: configHomeDirectoryPath,
                        },
                        stderr: "pipe",
                        stdin: "ignore",
                        stdout: "pipe",
                    },
                );

                if (installResult.exitCode !== 0) {
                    throw new Error(decodeOutput(installResult.stderr));
                }

                const installedSkillDirectoryPath = join(
                    homeDirectoryPath,
                    ".agents",
                    "skills",
                    "oo-find-skills",
                );

                for (const file of getBundledSkillFiles("oo-find-skills", "universal")) {
                    expect(
                        await readFile(
                            join(installedSkillDirectoryPath, file.relativePath),
                            "utf8",
                        ),
                    ).toBe(await readBundledSkillFileContent(file));
                }
            }
            finally {
                await rm(temporaryDirectoryPath, { force: true, recursive: true });
            }
        },
        compiledBinaryInstallTestTimeoutMs,
    );

    test("rejects unsupported build targets", () => {
        expect(() => selectPlatformTargets(["unknown-target"])).toThrow(
            "Unsupported build target: unknown-target",
        );
    });

    test("resolves the current platform target for darwin arm64", () => {
        const expectedTarget = getRequiredTarget("darwin-arm64");

        expect(
            resolveCurrentPlatformTarget({
                arch: "arm64",
                platform: "darwin",
            }),
        ).toEqual(expectedTarget);
    });

    test("resolves the current platform target for linux x64 glibc", () => {
        const expectedTarget = getRequiredTarget("linux-x64-gnu");

        expect(
            resolveCurrentPlatformTarget({
                arch: "x64",
                platform: "linux",
                report: {
                    getReport: () => ({
                        header: {
                            glibcVersionRuntime: "2.39",
                        },
                    }),
                },
            }),
        ).toEqual(expectedTarget);
    });

    test("resolves the current platform target for linux x64 musl", () => {
        const expectedTarget = getRequiredTarget("linux-x64-musl");

        expect(
            resolveCurrentPlatformTarget({
                arch: "x64",
                platform: "linux",
                report: {
                    getReport: () => ({
                        header: {},
                    }),
                },
            }),
        ).toEqual(expectedTarget);
    });

    test("rejects unsupported current platforms", () => {
        expect(() =>
            resolveCurrentPlatformTarget({
                arch: "arm",
                platform: "linux",
                report: {
                    getReport: () => ({
                        header: {
                            glibcVersionRuntime: "2.39",
                        },
                    }),
                },
            }),
        ).toThrow("No build target is configured for linux arm glibc.");
    });
});

function getRequiredTarget(targetId: string) {
    const matchedTarget = getPlatformTargets().find(target => target.id === targetId);

    if (!matchedTarget) {
        throw new Error(`Missing target for test: ${targetId}`);
    }

    return matchedTarget;
}

async function writeStagedPlatformPackageFixture(options: {
    releaseVersion: string;
    stagingDirectoryPath: string;
    targetId: string;
}): Promise<void> {
    const target = getRequiredTarget(options.targetId);
    const packageDirectoryPath = join(options.stagingDirectoryPath, target.id);

    await mkdir(packageDirectoryPath, { recursive: true });
    await Promise.all([
        Bun.write(
            join(packageDirectoryPath, "package.json"),
            buildPlatformPackageManifest(
                baseManifest,
                options.releaseVersion,
                target,
            ),
        ),
        writeReleaseBundleBinaryFixture(
            options.stagingDirectoryPath,
            target.id,
            target.executableFileName,
        ),
    ]);
}
