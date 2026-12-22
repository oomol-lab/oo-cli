import { lstat, mkdir, readdir, readFile, readlink, realpath, stat, writeFile } from "node:fs/promises";
import { join } from "node:path";
import process from "node:process";
import { beforeEach, describe, expect, test } from "bun:test";

import {
    createTemporaryDirectory,
    useTemporaryDirectoryCleanup,
} from "../../../../__tests__/helpers.ts";
import { createDirectorySymbolicLinkForTest } from "./__tests__/helpers.ts";
import { resolveManagedSkillMetadataFilePath } from "./managed-skill-paths.ts";
import {
    createLocalSkillMetadata,
    createRegistrySkillMetadata,
    renderSkillMetadataJson,
} from "./skill-metadata.ts";
import {
    publishSkillInstallation,
    relinkSkillInstallation,
    sortLinkedInstallationsFirst,
    sortSharedInstallationsFirst,
} from "./skill-publication.ts";

const cleanup = useTemporaryDirectoryCleanup();
const demoMetadata = renderSkillMetadataJson(
    createRegistrySkillMetadata({ packageName: "@alice/demo", version: "1.0.0" }),
);
let canonicalSkillDirectoryPath = "";
let sharedSkillDirectoryPath = "";
let installedSkillDirectoryPath = "";

beforeEach(async () => {
    const rootDirectoryPath = await createTemporaryDirectory("skill-publication");

    cleanup.track(rootDirectoryPath);
    canonicalSkillDirectoryPath = join(rootDirectoryPath, "config", "demo");
    sharedSkillDirectoryPath = join(rootDirectoryPath, ".agents", "skills", "demo");
    installedSkillDirectoryPath = join(rootDirectoryPath, ".claude", "skills", "demo");
    await writeSkill(canonicalSkillDirectoryPath, "# Fresh\n");
});

describe("publishSkillInstallation", () => {
    test("copies into a host that has no shared copy to link to", async () => {
        await expect(publishSkillInstallation({
            canonicalSkillDirectoryPath,
            installation: { installedSkillDirectoryPath: sharedSkillDirectoryPath },
        })).resolves.toBe("copy");

        await expectRealSkill(sharedSkillDirectoryPath, "# Fresh\n");
    });

    test("links a host to the shared copy and replaces what was installed", async () => {
        await writeSkill(sharedSkillDirectoryPath, "# Fresh\n");
        await writeSkill(installedSkillDirectoryPath, "# Stale\n");

        await expect(publishToLinkedHost()).resolves.toBe("link");

        await expectLinkToSharedSkill();
        // No temporary link is left beside the skill.
        expect(await readdir(join(installedSkillDirectoryPath, ".."))).toEqual(["demo"]);

        if (process.platform !== "win32") {
            expect(await readlink(installedSkillDirectoryPath)).toBe(
                join("..", "..", ".agents", "skills", "demo"),
            );
        }
    });

    test("replaces a legacy link to the canonical copy", async () => {
        await writeSkill(sharedSkillDirectoryPath, "# Fresh\n");
        await mkdir(join(installedSkillDirectoryPath, ".."), { recursive: true });
        await createDirectorySymbolicLinkForTest(
            canonicalSkillDirectoryPath,
            installedSkillDirectoryPath,
        );

        await expect(publishToLinkedHost()).resolves.toBe("link");

        await expectLinkToSharedSkill();
        await expectRealSkill(canonicalSkillDirectoryPath, "# Fresh\n");
    });

    test("copies when the shared path holds a skill oo does not manage", async () => {
        await mkdir(sharedSkillDirectoryPath, { recursive: true });
        await writeFile(join(sharedSkillDirectoryPath, "SKILL.md"), "# Mine\n");

        await expect(publishToLinkedHost()).resolves.toBe("copy");

        await expectRealSkill(installedSkillDirectoryPath, "# Fresh\n");
        expect(await readFile(join(sharedSkillDirectoryPath, "SKILL.md"), "utf8")).toBe("# Mine\n");
    });

    for (const [title, metadata] of [
        ["a skill of another package", createRegistrySkillMetadata({ packageName: "@bob/demo", version: "1.0.0" })],
        ["another version of the skill", createRegistrySkillMetadata({ packageName: "@alice/demo", version: "0.9.0" })],
        ["another kind of skill", createLocalSkillMetadata()],
    ] as const) {
        test(`copies when the shared path holds ${title}`, async () => {
            await writeSkill(
                sharedSkillDirectoryPath,
                "# Other\n",
                renderSkillMetadataJson(metadata),
            );

            await expect(publishToLinkedHost()).resolves.toBe("copy");

            await expectRealSkill(installedSkillDirectoryPath, "# Fresh\n");
        });
    }

    test("copies when the shared path is itself a link", async () => {
        await mkdir(join(sharedSkillDirectoryPath, ".."), { recursive: true });
        await createDirectorySymbolicLinkForTest(
            canonicalSkillDirectoryPath,
            sharedSkillDirectoryPath,
        );

        await expect(publishToLinkedHost()).resolves.toBe("copy");

        await expectRealSkill(installedSkillDirectoryPath, "# Fresh\n");
    });

    test("keeps the shared copy when the host path is an alias of it", async () => {
        await writeSkill(sharedSkillDirectoryPath, "# Fresh\n");
        await mkdir(join(installedSkillDirectoryPath, "..", ".."), { recursive: true });
        await createDirectorySymbolicLinkForTest(
            join(sharedSkillDirectoryPath, ".."),
            join(installedSkillDirectoryPath, ".."),
        );

        await publishToLinkedHost();

        await expectRealSkill(sharedSkillDirectoryPath, "# Fresh\n");
    });
});

describe("relinkSkillInstallation", () => {
    test("turns an identical copy into a link", async () => {
        await writeSkill(sharedSkillDirectoryPath, "# Fresh\n");
        await writeSkill(installedSkillDirectoryPath, "# Fresh\n");

        await expect(relink()).resolves.toBeTrue();

        await expectLinkToSharedSkill();
        await expect(relink()).resolves.toBeFalse();
    });

    test("keeps a copy the user has edited", async () => {
        await writeSkill(sharedSkillDirectoryPath, "# Fresh\n");
        await writeSkill(installedSkillDirectoryPath, "# Edited\n");

        await expect(relink()).resolves.toBeFalse();

        await expectRealSkill(installedSkillDirectoryPath, "# Edited\n");
    });

    test("keeps the copy when there is no shared copy", async () => {
        await writeSkill(installedSkillDirectoryPath, "# Fresh\n");

        await expect(relink()).resolves.toBeFalse();

        await expectRealSkill(installedSkillDirectoryPath, "# Fresh\n");
        await expect(stat(sharedSkillDirectoryPath)).rejects.toMatchObject({ code: "ENOENT" });
    });

    test("does nothing for a host that has no shared copy to link to", async () => {
        await writeSkill(installedSkillDirectoryPath, "# Fresh\n");

        await expect(relinkSkillInstallation({ installedSkillDirectoryPath }))
            .resolves
            .toBeFalse();
    });
});

describe("installation ordering", () => {
    const claude = { installedSkillDirectoryPath: "claude", sharedSkillDirectoryPath: "shared" };
    const shared = { installedSkillDirectoryPath: "shared" };
    const hermes = { installedSkillDirectoryPath: "hermes", sharedSkillDirectoryPath: "shared" };

    test("publishes the shared copy before the links to it", () => {
        expect(sortSharedInstallationsFirst([claude, shared, hermes]))
            .toEqual([shared, claude, hermes]);
    });

    test("removes the links before the shared copy", () => {
        expect(sortLinkedInstallationsFirst([claude, shared, hermes]))
            .toEqual([claude, hermes, shared]);
    });
});

async function publishToLinkedHost() {
    return await publishSkillInstallation({
        canonicalSkillDirectoryPath,
        installation: { installedSkillDirectoryPath, sharedSkillDirectoryPath },
    });
}

async function relink() {
    return await relinkSkillInstallation({
        installedSkillDirectoryPath,
        sharedSkillDirectoryPath,
    });
}

async function writeSkill(
    skillDirectoryPath: string,
    markdown: string,
    metadata = demoMetadata,
): Promise<void> {
    await mkdir(skillDirectoryPath, { recursive: true });
    await writeFile(join(skillDirectoryPath, "SKILL.md"), markdown);
    await writeFile(resolveManagedSkillMetadataFilePath(skillDirectoryPath), metadata);
}

async function expectRealSkill(
    skillDirectoryPath: string,
    markdown: string,
): Promise<void> {
    expect((await lstat(skillDirectoryPath)).isSymbolicLink()).toBeFalse();
    expect(await readFile(join(skillDirectoryPath, "SKILL.md"), "utf8")).toBe(markdown);
}

async function expectLinkToSharedSkill(): Promise<void> {
    expect((await lstat(installedSkillDirectoryPath)).isSymbolicLink()).toBeTrue();
    expect(await realpath(installedSkillDirectoryPath)).toBe(
        await realpath(sharedSkillDirectoryPath),
    );
    await expectRealSkill(sharedSkillDirectoryPath, "# Fresh\n");
}
