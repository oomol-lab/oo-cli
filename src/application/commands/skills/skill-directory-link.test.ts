import {
    lstat,
    mkdir,
    readdir,
    readFile,
    readlink,
    realpath,
    writeFile,
} from "node:fs/promises";
import { dirname, join } from "node:path";
import { beforeEach, describe, expect, test } from "bun:test";

import {
    createTemporaryDirectory,
    useTemporaryDirectoryCleanup,
} from "../../../../__tests__/helpers.ts";
import { createDirectorySymbolicLinkForTest } from "./__tests__/helpers.ts";
import { resolveManagedSkillMetadataFilePath } from "./managed-skill-paths.ts";
import { linkMissingSkillDirectory } from "./skill-directory-link.ts";
import { createLocalSkillMetadata, renderSkillMetadataJson } from "./skill-metadata.ts";

const cleanup = useTemporaryDirectoryCleanup();
let linkPath = "";
let sharedSkillDirectoryPath = "";

beforeEach(async () => {
    const rootDirectoryPath = await createTemporaryDirectory("skill-directory-link");

    cleanup.track(rootDirectoryPath);
    sharedSkillDirectoryPath = join(rootDirectoryPath, ".agents", "skills", "demo");
    linkPath = join(rootDirectoryPath, ".claude", "skills", "demo");
    await mkdir(sharedSkillDirectoryPath, { recursive: true });
    await writeFile(join(sharedSkillDirectoryPath, "SKILL.md"), "# Demo\n");
    await writeFile(
        resolveManagedSkillMetadataFilePath(sharedSkillDirectoryPath),
        renderSkillMetadataJson(createLocalSkillMetadata()),
    );
});

describe("linkMissingSkillDirectory", () => {
    test("creates the link and leaves no temporary link behind", async () => {
        await expect(linkMissingSkillDirectory(sharedSkillDirectoryPath, linkPath))
            .resolves
            .toBeTrue();

        expect(await realpath(linkPath)).toBe(await realpath(sharedSkillDirectoryPath));
        expect(await readdir(dirname(linkPath))).toEqual(["demo"]);
    });

    test("creates nothing when the link does not lead to a managed skill", async () => {
        const unmanagedDirectoryPath = join(dirname(sharedSkillDirectoryPath), "unmanaged");

        await mkdir(unmanagedDirectoryPath);

        await expect(linkMissingSkillDirectory(unmanagedDirectoryPath, linkPath))
            .resolves
            .toBeFalse();
        expect(await readdir(dirname(linkPath))).toEqual([]);
    });

    // The function does not look at the path first, so these are also what
    // happens when another process takes the path at the last moment.
    test("keeps a file at the path", async () => {
        await mkdir(dirname(linkPath), { recursive: true });
        await writeFile(linkPath, "mine\n");

        await expectLinkRefused();
        expect(await readFile(linkPath, "utf8")).toBe("mine\n");
    });

    test("keeps a directory at the path", async () => {
        await mkdir(linkPath, { recursive: true });
        await writeFile(join(linkPath, "SKILL.md"), "mine\n");

        await expectLinkRefused();
        expect((await lstat(linkPath)).isDirectory()).toBeTrue();
        expect(await readFile(join(linkPath, "SKILL.md"), "utf8")).toBe("mine\n");
    });

    test("keeps another link at the path", async () => {
        await mkdir(dirname(linkPath), { recursive: true });
        await createDirectorySymbolicLinkForTest(dirname(sharedSkillDirectoryPath), linkPath);

        const target = await readlink(linkPath);

        await expectLinkRefused();
        expect(await readlink(linkPath)).toBe(target);
    });
});

async function expectLinkRefused(): Promise<void> {
    await expect(linkMissingSkillDirectory(sharedSkillDirectoryPath, linkPath))
        .rejects
        .toMatchObject({ code: "EEXIST" });
    expect(await readdir(dirname(linkPath))).toEqual(["demo"]);
}
