import { renameSync } from "node:fs";
import {
    lstat,
    mkdir,
    readdir,
    readFile,
    readlink,
    realpath,
    symlink,
    writeFile,
} from "node:fs/promises";
import { dirname, join } from "node:path";
import process from "node:process";
import { beforeEach, describe, expect, test } from "bun:test";

import {
    createTemporaryDirectory,
    useTemporaryDirectoryCleanup,
} from "../../../../__tests__/helpers.ts";
import { createDirectorySymbolicLinkForTest } from "./__tests__/helpers.ts";
import { resolveManagedSkillMetadataFilePath } from "./managed-skill-paths.ts";
import { linkMissingSkillDirectory, linkSkillDirectory } from "./skill-directory-link.ts";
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

describe("a parent directory that changes while a link is created", () => {
    for (const createLink of [linkMissingSkillDirectory, linkSkillDirectory]) {
        // Junctions have absolute targets, so only POSIX links can end up wrong.
        test.skipIf(process.platform === "win32")(`${createLink.name} never leaves a dangling link`, async () => {
            const rootDirectoryPath = dirname(dirname(dirname(sharedSkillDirectoryPath)));

            let completedAttempts = 0;

            // Each attempt changes the parent at a later point of the operation.
            for (let delay = 0; delay < 40; delay += 1) {
                const attemptPath = join(rootDirectoryPath, `attempt-${delay}`);
                const parentPath = join(attemptPath, "skills");
                const parentTargets = [
                    join(attemptPath, "first"),
                    join(attemptPath, "deeper", "second"),
                ] as const;

                for (const parentTarget of parentTargets) {
                    await mkdir(parentTarget, { recursive: true });
                }
                await symlink(parentTargets[0], parentPath);
                await symlink(parentTargets[1], `${parentPath}-next`);

                const linked = createLink(sharedSkillDirectoryPath, join(parentPath, "demo"));

                for (let turn = 0; turn < delay; turn += 1) {
                    await new Promise(resolve => setImmediate(resolve));
                }
                renameSync(`${parentPath}-next`, parentPath);

                // An attempt may fail when the parent changes at a bad moment (a
                // macOS CI runner reported EEXIST from `mkdir`). What matters is
                // that no broken link is left behind.
                await linked.then(() => completedAttempts += 1, () => undefined);

                for (const parentTarget of parentTargets) {
                    for (const name of await readdir(parentTarget)) {
                        expect(await realpath(join(parentTarget, name)))
                            .toBe(await realpath(sharedSkillDirectoryPath));
                    }
                }
            }

            expect(completedAttempts).toBeGreaterThan(0);
        });
    }
});

async function expectLinkRefused(): Promise<void> {
    await expect(linkMissingSkillDirectory(sharedSkillDirectoryPath, linkPath))
        .rejects
        .toMatchObject({ code: "EEXIST" });
    expect(await readdir(dirname(linkPath))).toEqual(["demo"]);
}
