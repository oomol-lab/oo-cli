import { mkdir, symlink, writeFile } from "node:fs/promises";
import { join } from "node:path";

import { describe, expect, test } from "bun:test";
import { createTemporaryDirectory } from "../../../../__tests__/helpers.ts";
import { compareSkillDirectoryContent } from "./skill-directory-comparison.ts";

describe("compareSkillDirectoryContent", () => {
    test("returns equal for identical directory contents", async () => {
        const root = await createTemporaryDirectory("oo-skills-info-equal");
        const left = join(root, "left");
        const right = join(root, "right");

        await mkdir(left, { recursive: true });
        await mkdir(right, { recursive: true });
        await writeFile(join(left, "SKILL.md"), "hello\n");
        await writeFile(join(right, "SKILL.md"), "hello\n");

        const verdict = await compareSkillDirectoryContent(left, right);

        expect(verdict).toBe("equal");
    });

    test("returns different when a file body differs", async () => {
        const root = await createTemporaryDirectory("oo-skills-info-diff");
        const left = join(root, "left");
        const right = join(root, "right");

        await mkdir(left, { recursive: true });
        await mkdir(right, { recursive: true });
        await writeFile(join(left, "SKILL.md"), "hello\n");
        await writeFile(join(right, "SKILL.md"), "goodbye\n");

        const verdict = await compareSkillDirectoryContent(left, right);

        expect(verdict).toBe("different");
    });

    test("returns different when one side is missing a file", async () => {
        const root = await createTemporaryDirectory("oo-skills-info-missing");
        const left = join(root, "left");
        const right = join(root, "right");

        await mkdir(left, { recursive: true });
        await mkdir(right, { recursive: true });
        await writeFile(join(left, "SKILL.md"), "hello\n");
        await writeFile(join(left, "extra.txt"), "extra\n");
        await writeFile(join(right, "SKILL.md"), "hello\n");

        const verdict = await compareSkillDirectoryContent(left, right);

        expect(verdict).toBe("different");
    });

    test("returns unreadable when a side does not exist", async () => {
        const root = await createTemporaryDirectory("oo-skills-info-unreadable");
        const left = join(root, "left");
        const right = join(root, "missing");

        await mkdir(left, { recursive: true });
        await writeFile(join(left, "SKILL.md"), "hello\n");

        const verdict = await compareSkillDirectoryContent(left, right);

        expect(verdict).toBe("unreadable");
    });

    test("returns different when host contains a symlink not present in source", async () => {
        const root = await createTemporaryDirectory("oo-skills-info-inner-symlink");
        const host = join(root, "host");
        const source = join(root, "source");
        const target = join(root, "target.txt");

        await mkdir(host, { recursive: true });
        await mkdir(source, { recursive: true });
        await writeFile(target, "outside\n");
        await writeFile(join(host, "SKILL.md"), "hello\n");
        await writeFile(join(source, "SKILL.md"), "hello\n");
        await symlink(target, join(host, "extra.txt"));

        const verdict = await compareSkillDirectoryContent(host, source);

        expect(verdict).toBe("different");
    });

    test("returns equal for nested directories with identical files", async () => {
        const root = await createTemporaryDirectory("oo-skills-info-nested");
        const left = join(root, "left");
        const right = join(root, "right");

        await mkdir(join(left, "references"), { recursive: true });
        await mkdir(join(right, "references"), { recursive: true });
        await writeFile(join(left, "SKILL.md"), "hello\n");
        await writeFile(join(left, "references", "ref.md"), "body\n");
        await writeFile(join(right, "SKILL.md"), "hello\n");
        await writeFile(join(right, "references", "ref.md"), "body\n");

        const verdict = await compareSkillDirectoryContent(left, right);

        expect(verdict).toBe("equal");
    });
});
