import { chmodSync, copyFileSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { mkdtemp, rename, rm } from "node:fs/promises";
import { basename, dirname, isAbsolute, join, resolve } from "node:path";
import process from "node:process";

import platformTargetsData from "../npm/platform-targets.json";
import { createGitHubReleaseBundle } from "./release-bundle.ts";
import { ensureReleaseVersion } from "./release-version.ts";

interface PackageManifest {
    author?: string;
    description?: string;
    keywords?: string[];
    license?: string;
    name: string;
    repository?: Record<string, unknown>;
    version: string;
}

interface PlatformTarget {
    cpu: string;
    executableFileName: string;
    id: string;
    libc?: string;
    os: string;
    packageName: string;
}

interface RuntimeLike {
    arch: string;
    platform: string;
    report?: {
        getReport?: () => {
            header?: {
                glibcVersionRuntime?: string;
            };
        };
    };
}

interface CompileBuildMetadata {
    buildTimestamp: number;
    gitCommit: string;
    version: string;
}

const wrapperFiles = [
    "bin/oo.cjs",
    "bin/platform-runtime.cjs",
    "bin/platform-targets.json",
    "README.md",
] as const;

const referenceManifestKeyOrder = [
    "name",
    "type",
    "version",
    "private",
    "description",
    "author",
    "license",
    "repository",
    "keywords",
    "module",
    "bin",
    "files",
    "scripts",
    "peerDependencies",
    "dependencies",
    "devDependencies",
] as const;

const explicitExtraOrder = [
    "main",
    "engines",
    "os",
    "cpu",
    "libc",
    "optionalDependencies",
    "publishConfig",
] as const;

const platformTargets = platformTargetsData as PlatformTarget[];
const compileAssetNamingPattern = "[name]-[hash].[ext]";
export const releasePackagesDirectoryName = "release-packages";
const wrapperPackageDirectoryName = "wrapper";
// Bun prioritizes the first AOT order profile.
const aotOrderProfileArgs = [
    ["config", "list"],
    ["--version"],
    ["--help"],
] as const;
const aotOrderProfileTimeoutMs = 30_000;

export function getPlatformTargets(): readonly PlatformTarget[] {
    return [...platformTargets];
}

export function buildWrapperPackageManifest(
    packageManifestContent: string,
    releaseVersion: string,
): string {
    ensureReleaseVersion(releaseVersion);
    const baseManifest = parsePackageManifest(packageManifestContent);
    const optionalDependencies = Object.fromEntries(
        platformTargets.map(target => [target.packageName, releaseVersion]),
    );

    const wrapperManifest = {
        author: baseManifest.author,
        bin: {
            oo: "./bin/oo.cjs",
        },
        description: baseManifest.description,
        engines: {
            node: ">=18",
        },
        files: [...wrapperFiles],
        keywords: baseManifest.keywords,
        license: baseManifest.license,
        main: "./bin/platform-runtime.cjs",
        name: baseManifest.name,
        optionalDependencies,
        private: false,
        publishConfig: {
            access: "public",
        },
        repository: baseManifest.repository,
        type: "commonjs",
        version: releaseVersion,
    };

    return serializeManifest(wrapperManifest);
}

export function buildPlatformPackageManifest(
    packageManifestContent: string,
    releaseVersion: string,
    target: PlatformTarget,
): string {
    ensureReleaseVersion(releaseVersion);
    const baseManifest = parsePackageManifest(packageManifestContent);
    const platformManifest = {
        author: baseManifest.author,
        cpu: [target.cpu],
        description: `${baseManifest.description ?? "oo CLI"} (${formatTargetLabel(target)} binary)`,
        files: [`bin/${target.executableFileName}`],
        keywords: baseManifest.keywords,
        license: baseManifest.license,
        name: target.packageName,
        os: [target.os],
        private: false,
        publishConfig: {
            access: "public",
        },
        repository: baseManifest.repository,
        version: releaseVersion,
        ...(target.libc
            ? {
                    libc: [target.libc],
                }
            : {}),
    };

    return serializeManifest(platformManifest);
}

export async function stagePlatformReleasePackages(options: {
    outDir?: string;
    packageManifestPath?: string;
    rootDir?: string;
    releaseVersion?: string;
    selection: string | undefined;
}): Promise<void> {
    const target = resolveNativeBuildTarget(options.selection);
    const releaseBuildOptions = await resolveReleaseBuildOptions(options);
    const compileBuildMetadata = resolveCompileBuildMetadata(
        releaseBuildOptions.rootDir,
        releaseBuildOptions.releaseVersion,
    );

    rmSync(releaseBuildOptions.stagingDir, { force: true, recursive: true });

    const packageDir = join(releaseBuildOptions.stagingDir, target.id);
    mkdirSync(packageDir, { recursive: true });
    writeFileSync(
        join(packageDir, "package.json"),
        buildPlatformPackageManifest(
            releaseBuildOptions.packageManifestContent,
            releaseBuildOptions.releaseVersion,
            target,
        ),
    );
    copyReadme(releaseBuildOptions.rootDir, packageDir);
    const profileDir = join(releaseBuildOptions.stagingDir, ".aot-order");
    try {
        const profiles = target.os === "linux"
            ? recordAotOrderProfiles(releaseBuildOptions.rootDir, compileBuildMetadata, profileDir, target.executableFileName)
            : [];
        compileExecutable(
            releaseBuildOptions.rootDir,
            compileBuildMetadata,
            join(packageDir, "bin", target.executableFileName),
            profiles,
        );
    }
    finally {
        rmSync(profileDir, { force: true, recursive: true });
    }
}

function recordAotOrderProfiles(
    rootDir: string,
    buildMetadata: CompileBuildMetadata,
    directory: string,
    executableFileName: string,
): string[] {
    // Absolute because the profiled runs use the home directory as their
    // working directory, which a relative `dist/...` path would miss.
    const profileDir = resolve(directory);
    const executablePath = join(profileDir, executableFileName);
    const homeDirectoryPath = join(profileDir, "home");
    mkdirSync(homeDirectoryPath, { recursive: true });
    compileExecutable(rootDir, buildMetadata, executablePath, "record");

    // An unrecorded first run performs one-time setup (bundled skills, device
    // id), so the recorded runs follow the steady-state startup path.
    runAotOrderProfileInvocation(executablePath, ["--version"], homeDirectoryPath);

    return aotOrderProfileArgs.map((args, index) => {
        const orderPath = join(profileDir, `profile-${index}.order`);

        runAotOrderProfileInvocation(
            executablePath,
            args,
            homeDirectoryPath,
            orderPath,
        );

        if (statSync(orderPath).size === 0) {
            throw new Error(`Bun did not write an AOT order profile for "oo ${args.join(" ")}".`);
        }

        return orderPath;
    });
}

function runAotOrderProfileInvocation(
    executablePath: string,
    args: readonly string[],
    homeDirectoryPath: string,
    orderPath?: string,
): void {
    const result = Bun.spawnSync([executablePath, ...args], {
        cwd: homeDirectoryPath,
        env: {
            ...process.env,
            APPDATA: join(homeDirectoryPath, "app-data"),
            HOME: homeDirectoryPath,
            LOCALAPPDATA: join(homeDirectoryPath, "local-app-data"),
            USERPROFILE: homeDirectoryPath,
            XDG_CACHE_HOME: join(homeDirectoryPath, "cache"),
            XDG_CONFIG_HOME: join(homeDirectoryPath, "config"),
            XDG_DATA_HOME: join(homeDirectoryPath, "data"),
            XDG_STATE_HOME: join(homeDirectoryPath, "state"),
            BUN_AOT_ORDER_OUT: orderPath,
            OO_TELEMETRY_DISABLED: "1",
        },
        stderr: "pipe",
        stdin: "ignore",
        stdout: "pipe",
        timeout: aotOrderProfileTimeoutMs,
    });

    if (result.exitCode !== 0) {
        throw new Error(
            [
                `Failed to run "oo ${args.join(" ")}" for the AOT order profile.`,
                decodeOutput(result.stderr),
            ].join("\n"),
        );
    }
}

export async function assembleReleaseArtifacts(options: {
    outDir?: string;
    packageManifestPath?: string;
    rootDir?: string;
    releaseVersion?: string;
    targetIds?: readonly string[];
}): Promise<readonly string[]> {
    const releaseBuildOptions = await resolveReleaseBuildOptions(options);
    const selectedTargets = resolveAssemblyTargets(
        releaseBuildOptions.stagingDir,
        options.targetIds,
    );

    clearReleaseOutputDirectory(
        releaseBuildOptions.outDir,
        releaseBuildOptions.stagingDir,
    );

    const wrapperDir = stageWrapperPackage({
        packageManifestContent: releaseBuildOptions.packageManifestContent,
        releaseVersion: releaseBuildOptions.releaseVersion,
        rootDir: releaseBuildOptions.rootDir,
        stagingDir: releaseBuildOptions.stagingDir,
    });
    const packageDirs = [
        ...selectedTargets.map(target =>
            join(releaseBuildOptions.stagingDir, target.id),
        ),
        wrapperDir,
    ];
    const tarballPaths = unwrapPackResults(await Promise.allSettled(
        packageDirs.map(packageDir =>
            packPackage(packageDir, releaseBuildOptions.outDir),
        ),
    ));

    const releaseBundlePath = await createGitHubReleaseBundle({
        outDir: releaseBuildOptions.outDir,
        releaseVersion: releaseBuildOptions.releaseVersion,
        stagingDir: releaseBuildOptions.stagingDir,
        targets: selectedTargets.map(target => ({
            executableFileName: target.executableFileName,
            id: target.id,
        })),
    });

    writeFileSync(
        join(releaseBuildOptions.outDir, "npm-publish-order.txt"),
        `${tarballPaths.join("\n")}\n`,
    );
    writeFileSync(
        join(releaseBuildOptions.outDir, "github-release-assets.txt"),
        `${[...tarballPaths, releaseBundlePath].join("\n")}\n`,
    );

    return tarballPaths;
}

function parsePackageManifest(packageManifestContent: string): PackageManifest {
    return JSON.parse(packageManifestContent) as PackageManifest;
}

export function resolvePackageVersion(
    packageManifestContent: string,
    releaseVersionOverride: string | undefined,
): string {
    const baseManifest = parsePackageManifest(packageManifestContent);
    const resolvedVersion = releaseVersionOverride ?? baseManifest.version;

    ensureReleaseVersion(resolvedVersion);

    return resolvedVersion;
}

export function selectPlatformTargets(targetIds: readonly string[] | undefined): readonly PlatformTarget[] {
    if (!targetIds || targetIds.length === 0) {
        return platformTargets;
    }

    const selectedTargets: PlatformTarget[] = [];

    for (const targetId of targetIds) {
        const matchedTarget = platformTargets.find(target => target.id === targetId);

        if (!matchedTarget) {
            throw new Error(`Unsupported build target: ${targetId}`);
        }

        selectedTargets.push(matchedTarget);
    }

    return selectedTargets;
}

export function resolveCurrentPlatformTarget(
    runtime: RuntimeLike = process,
): PlatformTarget {
    const libc = runtime.platform === "linux" ? detectLinuxLibc(runtime) : undefined;
    const matchedTarget = platformTargets.find(target =>
        target.os === runtime.platform
        && target.cpu === runtime.arch
        && (target.libc ?? null) === (libc ?? null),
    );

    if (!matchedTarget) {
        throw new Error(
            `No build target is configured for ${formatRuntimeTarget(runtime, libc)}.`,
        );
    }

    return matchedTarget;
}

export function parseBuildTargetIds(rawTargetIds: string): readonly string[] | undefined {
    if (rawTargetIds === "") {
        return undefined;
    }

    return rawTargetIds
        .split(",")
        .map(targetId => targetId.trim())
        .filter(targetId => targetId !== "");
}

export function resolveNativeBuildTarget(
    selection: string | undefined,
    runtime: RuntimeLike = process,
): PlatformTarget {
    if (!selection) {
        throw new Error("Build target selection is required.");
    }

    const target = resolveCurrentPlatformTarget(runtime);
    const platform = target.os === "darwin" ? "macos" : target.os;
    if (selection !== "current-platform" && selection !== target.id && selection !== platform) {
        throw new Error(`Bun AOT requires a native build for ${selection}. Current target: ${target.id}.`);
    }
    return target;
}

function serializeManifest(packageManifest: Record<string, unknown>): string {
    const orderedManifest = orderManifestFields(packageManifest);

    return `${JSON.stringify(orderedManifest, null, 2)}\n`;
}

function orderManifestFields(packageManifest: Record<string, unknown>): Record<string, unknown> {
    const orderedManifest: Record<string, unknown> = {};

    for (const key of referenceManifestKeyOrder) {
        if (key in packageManifest) {
            orderedManifest[key] = packageManifest[key];
        }
    }

    for (const key of explicitExtraOrder) {
        if (key in packageManifest && !(key in orderedManifest)) {
            orderedManifest[key] = packageManifest[key];
        }
    }

    for (const [key, value] of Object.entries(packageManifest)) {
        if (!(key in orderedManifest)) {
            orderedManifest[key] = value;
        }
    }

    return orderedManifest;
}

function preparePackageDirectory(packageDir: string): void {
    rmSync(packageDir, { force: true, recursive: true });
    mkdirSync(packageDir, { recursive: true });
}

function stageWrapperPackage(options: {
    packageManifestContent: string;
    releaseVersion: string;
    rootDir: string;
    stagingDir: string;
}): string {
    const wrapperDir = join(options.stagingDir, wrapperPackageDirectoryName);

    preparePackageDirectory(wrapperDir);
    writeFileSync(
        join(wrapperDir, "package.json"),
        buildWrapperPackageManifest(
            options.packageManifestContent,
            options.releaseVersion,
        ),
    );
    copyReadme(options.rootDir, wrapperDir);
    copyFile(
        join(options.rootDir, "contrib/npm/oo.cjs"),
        join(wrapperDir, "bin/oo.cjs"),
    );
    copyFile(
        join(options.rootDir, "contrib/npm/platform-runtime.cjs"),
        join(wrapperDir, "bin/platform-runtime.cjs"),
    );
    copyFile(
        join(options.rootDir, "contrib/npm/platform-targets.json"),
        join(wrapperDir, "bin/platform-targets.json"),
    );

    return wrapperDir;
}

function copyReadme(rootDir: string, packageDir: string): void {
    copyFile(join(rootDir, "README.md"), join(packageDir, "README.md"));
}

function copyFile(sourcePath: string, destinationPath: string): void {
    mkdirSync(dirname(destinationPath), { recursive: true });
    copyFileSync(sourcePath, destinationPath);
}

function clearReleaseOutputDirectory(outDir: string, stagingDir: string): void {
    mkdirSync(outDir, { recursive: true });
    const resolvedStagingDir = resolve(stagingDir);

    for (const entry of readdirSync(outDir, { withFileTypes: true })) {
        const entryPath = join(outDir, entry.name);

        if (resolve(entryPath) === resolvedStagingDir) {
            continue;
        }

        rmSync(entryPath, { force: true, recursive: true });
    }
}

function compileExecutable(
    rootDir: string,
    buildMetadata: CompileBuildMetadata,
    outputPath: string,
    order: "record" | readonly string[],
): void {
    const result = Bun.spawnSync(buildCompileCommandArgs(buildMetadata, outputPath, order), {
        cwd: rootDir,
        stderr: "pipe",
        stdin: "ignore",
        stdout: "pipe",
    });
    if (result.exitCode !== 0) {
        throw new Error(`Bun AOT compilation failed for ${outputPath}: ${decodeOutput(result.stderr)}`);
    }
    if (process.platform !== "win32") {
        chmodSync(outputPath, 0o755);
    }
}

export function buildCompileCommandArgs(
    buildMetadata: CompileBuildMetadata,
    outputPath: string,
    order: "record" | readonly string[],
): string[] {
    // Keep embedded asset filenames unique across bundled skills.
    return [
        process.execPath,
        "compile",
        "--aot-allow-code-from-disk",
        "--format",
        "esm",
        "--minify",
        "--no-compile-autoload-dotenv",
        "--no-compile-autoload-bunfig",
        `--asset-naming=${compileAssetNamingPattern}`,
        ...(order === "record" ? ["--aot-record-order"] : order.map(path => `--aot-order=${path}`)),
        ...buildCompileDefineArgs(buildMetadata),
        "./index.ts",
        "--outfile",
        outputPath,
    ];
}

export function buildCompileDefineArgs(
    buildMetadata: CompileBuildMetadata,
): readonly string[] {
    return [
        "--define",
        `BUILD_VERSION=${JSON.stringify(buildMetadata.version)}`,
        "--define",
        `BUILD_TIMESTAMP=${buildMetadata.buildTimestamp}`,
        "--define",
        `GIT_COMMIT=${JSON.stringify(buildMetadata.gitCommit)}`,
    ];
}

async function packPackage(packageDir: string, outDir: string): Promise<string> {
    const temporaryOutDir = await mkdtemp(join(outDir, ".pack-"));

    try {
        const packResult = Bun.spawn(
            ["bun", "pm", "pack", "--destination", temporaryOutDir, "--quiet"],
            {
                cwd: packageDir,
                stderr: "pipe",
                stdin: "ignore",
                stdout: "pipe",
            },
        );
        const [exitCode, stdout, stderr] = await Promise.all([
            packResult.exited,
            new Response(packResult.stdout).text(),
            new Response(packResult.stderr).text(),
        ]);

        if (exitCode !== 0) {
            throw new Error(
                [
                    `Failed to pack ${packageDir}.`,
                    stderr,
                ].join("\n"),
            );
        }

        const packedTarballPath = resolvePackedTarballPath(
            stdout.trim(),
            temporaryOutDir,
            packageDir,
        );
        const tarballPath = join(outDir, basename(packedTarballPath));
        await rename(packedTarballPath, tarballPath);

        return tarballPath;
    }
    finally {
        await rm(temporaryOutDir, { force: true, recursive: true });
    }
}

function unwrapPackResults(
    packResults: readonly PromiseSettledResult<string>[],
): readonly string[] {
    const tarballPaths: string[] = [];

    for (const packResult of packResults) {
        if (packResult.status === "rejected") {
            throw packResult.reason;
        }

        tarballPaths.push(packResult.value);
    }

    return tarballPaths;
}

function resolvePackedTarballPath(
    packOutput: string,
    temporaryOutDir: string,
    packageDir: string,
): string {
    if (packOutput === "") {
        throw new Error(`Failed to resolve packed tarball path for ${packageDir}.`);
    }

    return isAbsolute(packOutput)
        ? packOutput
        : join(temporaryOutDir, packOutput);
}

export function decodeOutput(
    output: ArrayBufferView | SharedArrayBuffer | ArrayBuffer,
): string {
    const bytes = ArrayBuffer.isView(output)
        ? new Uint8Array(output.buffer, output.byteOffset, output.byteLength)
        : new Uint8Array(output);

    return new TextDecoder().decode(bytes);
}

function resolveCompileBuildMetadata(
    rootDir: string,
    version: string,
): CompileBuildMetadata {
    return {
        buildTimestamp: Date.now(),
        gitCommit: readGitCommitHash(rootDir),
        version,
    };
}

function readGitCommitHash(rootDir: string): string {
    const gitResult = Bun.spawnSync(
        ["git", "rev-parse", "HEAD"],
        {
            cwd: rootDir,
            stderr: "pipe",
            stdin: "ignore",
            stdout: "pipe",
        },
    );

    if (gitResult.exitCode !== 0) {
        return "unknown";
    }

    const gitCommitHash = decodeOutput(gitResult.stdout).trim();

    return gitCommitHash === "" ? "unknown" : gitCommitHash;
}

function formatTargetLabel(target: PlatformTarget): string {
    return [target.os, target.cpu, target.libc].filter(Boolean).join(" ");
}

function detectLinuxLibc(runtime: RuntimeLike): string | undefined {
    if (runtime.platform !== "linux") {
        return undefined;
    }

    const report = typeof runtime.report?.getReport === "function"
        ? runtime.report.getReport()
        : undefined;
    const header = report && typeof report === "object" ? report.header : undefined;

    if (
        header
        && typeof header.glibcVersionRuntime === "string"
        && header.glibcVersionRuntime !== ""
    ) {
        return "glibc";
    }

    return "musl";
}

function formatRuntimeTarget(
    runtime: RuntimeLike,
    libc: string | undefined,
): string {
    return [runtime.platform, runtime.arch, libc].filter(Boolean).join(" ");
}

async function resolveReleaseBuildOptions(options: {
    outDir?: string;
    packageManifestPath?: string;
    rootDir?: string;
    releaseVersion?: string;
}): Promise<{
    outDir: string;
    packageManifestContent: string;
    releaseVersion: string;
    rootDir: string;
    stagingDir: string;
}> {
    const rootDir = options.rootDir ?? process.cwd();
    const packageManifestPath = options.packageManifestPath ?? join(rootDir, "package.json");
    const outDir = options.outDir ?? join(rootDir, "dist");
    const packageManifestContent = await Bun.file(packageManifestPath).text();
    const releaseVersion = resolvePackageVersion(
        packageManifestContent,
        options.releaseVersion,
    );

    return {
        outDir,
        packageManifestContent,
        releaseVersion,
        rootDir,
        stagingDir: join(outDir, releasePackagesDirectoryName),
    };
}

function resolveAssemblyTargets(
    stagingDir: string,
    targetIds: readonly string[] | undefined,
): readonly PlatformTarget[] {
    const stagedTargetIds = discoverStagedTargetIds(stagingDir);

    if (!targetIds || targetIds.length === 0) {
        return selectPlatformTargets(stagedTargetIds);
    }

    const stagedTargetIdSet = new Set(stagedTargetIds);
    const selectedTargets = selectPlatformTargets(targetIds);

    for (const target of selectedTargets) {
        if (!stagedTargetIdSet.has(target.id)) {
            throw new Error(`Missing staged package for target: ${target.id}`);
        }
    }

    return selectedTargets;
}

function discoverStagedTargetIds(stagingDir: string): readonly string[] {
    const stagedTargetNameSet = new Set(
        readdirSync(stagingDir, { withFileTypes: true })
            .filter(entry => entry.isDirectory())
            .map(entry => entry.name)
            .filter(entryName => entryName !== wrapperPackageDirectoryName),
    );

    if (stagedTargetNameSet.size === 0) {
        throw new Error("No staged platform packages were found.");
    }

    const knownTargetIdSet = new Set(platformTargets.map(target => target.id));

    for (const entryName of stagedTargetNameSet) {
        if (!knownTargetIdSet.has(entryName)) {
            throw new Error(`Unsupported staged package target: ${entryName}`);
        }
    }

    return platformTargets
        .filter(target => stagedTargetNameSet.has(target.id))
        .map(target => target.id);
}
