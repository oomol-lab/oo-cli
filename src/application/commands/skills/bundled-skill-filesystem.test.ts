import { lstat, mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { describe, expect, test } from "bun:test";

import {
    createTemporaryDirectory,
    useTemporaryDirectoryCleanup,
} from "../../../../__tests__/helpers.ts";
import { createDirectorySymbolicLinkForTest } from "./__tests__/helpers.ts";
import { removeSymbolicLink } from "./bundled-skill-filesystem.ts";

const cleanup = useTemporaryDirectoryCleanup();

describe("removeSymbolicLink", () => {
    test("removes a directory link and keeps its target", async () => {
        const { linkPath, targetPath } = await createPaths();

        await mkdir(targetPath);
        await writeFile(join(targetPath, "SKILL.md"), "target\n");
        await createDirectorySymbolicLinkForTest(targetPath, linkPath);

        await removeSymbolicLink(linkPath);

        await expect(lstat(linkPath)).rejects.toMatchObject({ code: "ENOENT" });
        expect(await readFile(join(targetPath, "SKILL.md"), "utf8")).toBe("target\n");
    });

    test("does not remove a directory that took the place of the link", async () => {
        const { linkPath } = await createPaths();

        await mkdir(linkPath);
        await writeFile(join(linkPath, "SKILL.md"), "mine\n");

        await expect(removeSymbolicLink(linkPath)).rejects.toThrow();
        expect(await readFile(join(linkPath, "SKILL.md"), "utf8")).toBe("mine\n");
    });
});

async function createPaths(): Promise<{ linkPath: string; targetPath: string }> {
    const rootDirectoryPath = await createTemporaryDirectory("bundled-skill-filesystem");

    cleanup.track(rootDirectoryPath);

    return {
        linkPath: join(rootDirectoryPath, "link"),
        targetPath: join(rootDirectoryPath, "target"),
    };
}
