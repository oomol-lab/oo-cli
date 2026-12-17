import type { CliExecutionContext } from "../../contracts/cli.ts";
import type { BackendDeploy, Space } from "./api.ts";
import type { SpaceBackendSource } from "./backend-bundle.ts";

import { readFile, stat } from "node:fs/promises";
import { join, resolve } from "node:path";
import { CliUserError } from "../../contracts/cli.ts";
import { isPathMissingError } from "../../shared/fs-errors.ts";
import { formatFileSize } from "../shared/file-size.ts";
import { deployBackendBundle, isLiveBackendDeploy, isSupersededBackendDeploy } from "./api.ts";
import { buildBackendBundle, findSpaceBackend } from "./backend-bundle.ts";
import { createEmbeddedRuntime, createRuntimeEnv, describeExit, runProcess } from "./embedded-runtime.ts";
import { waitForBackendDeploy } from "./wait.ts";

// A deployable project: a package.json project whose build writes a static
// site, optionally with a backend in `backend/` that the platform hosts.

const defaultDistDir = "dist";
const defaultBuildCommand = "bun run build";

export interface ProjectInfo {
    /** `null` skips the build; the site must then already be in `distDir`. */
    buildCommand: string | null;
    distDir: string;
    /** The project has a `convex/` directory, left from a backend that ran on Convex. */
    hasConvexBackend: boolean;
    root: string;
    /** The backend in `backend/`, which the platform hosts. */
    spaceBackend: SpaceBackendSource | null;
}

async function pathIs(path: string, kind: "directory" | "file"): Promise<boolean> {
    const info = await stat(path).catch((error: unknown) => {
        if (isPathMissingError(error)) {
            return undefined;
        }

        throw error;
    });

    return info !== undefined && (kind === "directory" ? info.isDirectory() : info.isFile());
}

async function readBuildScript(root: string): Promise<string | undefined> {
    const path = join(root, "package.json");
    const text = await readFile(path, "utf8").catch((error: unknown) => {
        if (isPathMissingError(error)) {
            throw new CliUserError("errors.spaces.packageJsonMissing", 2, { path: root });
        }

        throw error;
    });
    let parsed: unknown;

    try {
        parsed = JSON.parse(text);
    }
    catch (error) {
        throw new CliUserError("errors.spaces.packageJsonInvalid", 2, {
            message: error instanceof Error ? error.message : String(error),
            path,
        });
    }

    if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) {
        throw new CliUserError("errors.spaces.packageJsonInvalid", 2, { message: "not an object", path });
    }

    const scripts: unknown = (parsed as { scripts?: unknown }).scripts;
    const build: unknown = scripts !== null && typeof scripts === "object"
        ? (scripts as { build?: unknown }).build
        : undefined;

    return typeof build === "string" ? build : undefined;
}

// Reads the project layout without running anything. `--build ""` (or blank)
// skips the build explicitly.
export async function inspectProject(
    root: string,
    options: { buildCommand?: string; distDir?: string },
): Promise<ProjectInfo> {
    if (!(await pathIs(root, "directory"))) {
        throw new CliUserError("errors.spaces.projectNotFound", 2, { path: root });
    }

    const buildScript = await readBuildScript(root);
    const explicitBuild = options.buildCommand?.trim();
    const buildCommand = explicitBuild === undefined
        ? (buildScript === undefined ? null : defaultBuildCommand)
        : (explicitBuild === "" ? null : explicitBuild);
    const distDir = resolve(root, options.distDir ?? defaultDistDir);

    if (buildCommand === null && !(await pathIs(join(distDir, "index.html"), "file"))) {
        throw new CliUserError("errors.spaces.buildRequired", 2, { path: distDir });
    }

    return {
        buildCommand,
        distDir,
        hasConvexBackend: await pathIs(join(root, "convex"), "directory"),
        root,
        spaceBackend: await findSpaceBackend(root),
    };
}

// The local half of a project deploy. Everything that can fail on this
// machine comes first (install, bundle the backend and read its schema, build
// the front end, pack the built site), so a broken project never touches the
// space. The backend then goes
// live before the site is uploaded, and the deploy is waited for: a backend
// that was refused must not leave a new front end talking to the old backend.
// The packed site is handed back for the caller to upload.
export async function deployProjectLocally<Site>(
    options: {
        client: Parameters<typeof deployBackendBundle>[0];
        /** Schema changes that break deployed code and are intended. */
        confirm: readonly string[];
        install: boolean;
        note: (message: string) => void;
        /** Packs the built site. Runs after the build and before anything is uploaded. */
        packSite: () => Promise<Site>;
        project: ProjectInfo;
        space: Space;
        timeoutMs: number;
    },
    context: Pick<CliExecutionContext, "env" | "execPath" | "stderr" | "translator">,
): Promise<{ backend: BackendDeploy | null; site: Site }> {
    const { client, note, project, space } = options;
    const t = context.translator.t.bind(context.translator);
    const runtime = await createEmbeddedRuntime(context.execPath);

    try {
        const run = { cwd: project.root, output: context.stderr };
        const env = createRuntimeEnv({ base: context.env, projectRoot: project.root, shimDir: runtime.shimDir });

        if (options.install) {
            note(t("spaces.deploy.installing", { path: project.root }));

            const installed = await runProcess(runtime.execPath, ["install"], { ...run, env });

            if (installed.exitCode !== 0) {
                throw new CliUserError("errors.spaces.installFailed", 1, { exit: describeExit(installed) });
            }
        }

        let bundle: Awaited<ReturnType<typeof buildBackendBundle>> | undefined;

        if (project.spaceBackend === null) {
            note(t("spaces.deploy.noSpaceBackend"));
        }
        else {
            note(t("spaces.deploy.bundlingBackend"));
            bundle = await buildBackendBundle({
                env,
                output: context.stderr,
                projectRoot: project.root,
                runtimeExecPath: runtime.execPath,
                source: project.spaceBackend,
            });
        }

        if (project.buildCommand !== null) {
            note(t("spaces.deploy.building", { command: project.buildCommand }));

            const built = await runProcess(project.buildCommand, [], { ...run, env, shell: true });

            if (built.exitCode !== 0) {
                throw new CliUserError("errors.spaces.buildFailed", 1, { exit: describeExit(built) });
            }
        }

        const site = await options.packSite();

        if (bundle === undefined) {
            return { backend: null, site };
        }

        note(t("spaces.deploy.uploadingBackend", {
            module: formatFileSize(bundle.moduleBytes),
            size: formatFileSize(bundle.zip.byteLength),
            space: space.slug,
        }));

        const queued = await deployBackendBundle(client, space.id, bundle.zip, options.confirm);

        note(t("spaces.deploy.backendStatus", { id: queued.id, status: queued.status }));

        const finished = await waitForBackendDeploy(client, space.id, queued, {
            onUpdate: update => note(t("spaces.deploy.backendStatus", { id: update.id, status: update.status })),
            timeoutMs: options.timeoutMs,
        });

        // Another deploy of the same space went live after this one. The site
        // built here belongs to a backend that is no longer the live one.
        if (isSupersededBackendDeploy(finished)) {
            throw new CliUserError("errors.spaces.backendSuperseded", 1, { id: finished.id }, {
                details: { backendDeployId: finished.id, backendDeployStatus: finished.status },
            });
        }

        if (!isLiveBackendDeploy(finished)) {
            throw new CliUserError("errors.spaces.backendDeployEnded", 1, {
                id: finished.id,
                message: finished.error ?? "-",
                status: finished.status,
            }, { details: { backendDeployId: finished.id, backendDeployStatus: finished.status } });
        }

        return { backend: finished, site };
    }
    finally {
        await runtime.dispose();
    }
}
