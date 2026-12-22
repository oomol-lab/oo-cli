import { mkdir, symlink, writeFile } from "node:fs/promises";
import { join } from "node:path";

import { describe, expect, test } from "bun:test";
import { createTemporaryDirectory } from "../../../../__tests__/helpers.ts";
import {
    resolveHostControlState,
} from "./info-inventory.ts";

describe("resolveHostControlState", () => {
    const basePath = "/tmp/host/path";

    test("returns non-managed when metadata file is absent", async () => {
        const verdict = await resolveHostControlState({
            copy: { path: basePath, state: "unmanaged" },
            sourcePath: null,
            kind: "registry",
        });

        expect(verdict).toBe("non-managed");
    });

    test("returns unknown when metadata is present but unparseable", async () => {
        const verdict = await resolveHostControlState({
            copy: { path: basePath, state: "unparseable" },
            sourcePath: null,
            kind: "registry",
        });

        expect(verdict).toBe("unknown");
    });

    test("returns controlled for local skill with metadata regardless of sourcePath", async () => {
        const verdict = await resolveHostControlState({
            copy: { path: basePath, state: "managed" },
            sourcePath: null,
            kind: "local",
        });

        expect(verdict).toBe("controlled");
    });

    test("returns unknown when sourcePath is null for non-local kind", async () => {
        const verdict = await resolveHostControlState({
            copy: { path: basePath, state: "managed" },
            sourcePath: null,
            kind: "registry",
        });

        expect(verdict).toBe("unknown");
    });

    test("returns unknown when sourcePath directory does not exist", async () => {
        const verdict = await resolveHostControlState({
            copy: { path: basePath, state: "managed" },
            sourcePath: "/nonexistent/source/path",
            kind: "registry",
        });

        expect(verdict).toBe("unknown");
    });

    test("returns controlled when host and source contents match", async () => {
        const root = await createTemporaryDirectory("oo-skills-info-state-controlled");
        const hostPath = join(root, "host");
        const sourcePath = join(root, "source");

        await mkdir(hostPath, { recursive: true });
        await mkdir(sourcePath, { recursive: true });
        await writeFile(join(hostPath, "SKILL.md"), "hello\n");
        await writeFile(join(sourcePath, "SKILL.md"), "hello\n");

        const verdict = await resolveHostControlState({
            copy: { path: hostPath, state: "managed" },
            sourcePath,
            kind: "registry",
        });

        expect(verdict).toBe("controlled");
    });

    test("returns modified when host content diverges from source", async () => {
        const root = await createTemporaryDirectory("oo-skills-info-state-modified");
        const hostPath = join(root, "host");
        const sourcePath = join(root, "source");

        await mkdir(hostPath, { recursive: true });
        await mkdir(sourcePath, { recursive: true });
        await writeFile(join(hostPath, "SKILL.md"), "user-edited\n");
        await writeFile(join(sourcePath, "SKILL.md"), "original\n");

        const verdict = await resolveHostControlState({
            copy: { path: hostPath, state: "managed" },
            sourcePath,
            kind: "registry",
        });

        expect(verdict).toBe("modified");
    });

    test("returns modified when host contains a symlink absent from source", async () => {
        const root = await createTemporaryDirectory("oo-skills-info-state-tampered-symlink");
        const hostPath = join(root, "host");
        const sourcePath = join(root, "source");
        const target = join(root, "target.txt");

        await mkdir(hostPath, { recursive: true });
        await mkdir(sourcePath, { recursive: true });
        await writeFile(target, "outside\n");
        await writeFile(join(hostPath, "SKILL.md"), "hello\n");
        await writeFile(join(sourcePath, "SKILL.md"), "hello\n");
        await symlink(target, join(hostPath, "extra.txt"));

        const verdict = await resolveHostControlState({
            copy: { path: hostPath, state: "managed" },
            sourcePath,
            kind: "registry",
        });

        expect(verdict).toBe("modified");
    });

    test("symlink fast-path returns controlled when host realpath equals source", async () => {
        const root = await createTemporaryDirectory("oo-skills-info-state-symlink");
        const realPath = join(root, "real");
        const linkPath = join(root, "link");

        await mkdir(realPath, { recursive: true });
        await writeFile(join(realPath, "SKILL.md"), "hello\n");
        await symlink(realPath, linkPath, "dir");

        const verdict = await resolveHostControlState({
            copy: { path: linkPath, state: "managed" },
            sourcePath: realPath,
            kind: "registry",
        });

        expect(verdict).toBe("controlled");
    });
});
