import { mkdir, realpath, rename, symlink } from "node:fs/promises";
import { basename, dirname, join, relative } from "node:path";
import process from "node:process";
import { randomUUIDv7 } from "bun";
import { removePath } from "./bundled-skill-filesystem.ts";
import { readSkillDirectoryState, resolvesToSamePath } from "./skill-directory-state.ts";

// Replaces whatever is at `linkPath` with a link to the shared copy. The link
// is created next to its final path and read through before anything is
// removed, so a filesystem that refuses or cannot follow links leaves the
// existing installation untouched. Any failure is reported as `false`: the
// caller's copy fallback either succeeds or raises the error worth showing.
export async function linkSkillDirectory(
    sharedSkillDirectoryPath: string,
    linkPath: string,
): Promise<boolean> {
    let temporaryLinkPath: string | undefined;

    try {
        const linkParentPath = dirname(linkPath);

        await mkdir(linkParentPath, { recursive: true });

        // Already linked. This also covers a path that is the shared copy itself,
        // reached through an aliased directory: replacing that would destroy it.
        if (await resolvesToSamePath(linkPath, sharedSkillDirectoryPath)) {
            return true;
        }

        const realLinkParentPath = await realpath(linkParentPath);

        temporaryLinkPath = resolveTemporaryLinkPath(realLinkParentPath);
        await createDirectoryLink(
            sharedSkillDirectoryPath,
            realLinkParentPath,
            temporaryLinkPath,
        );

        if ((await readSkillDirectoryState(temporaryLinkPath)).kind !== "managed") {
            await removePath(temporaryLinkPath);
            return false;
        }

        // The target is relative to the resolved parent, so the link has to go
        // there even when `linkPath` leads somewhere else by now.
        const realLinkPath = join(realLinkParentPath, basename(linkPath));

        await removePath(realLinkPath);
        await rename(temporaryLinkPath, realLinkPath);

        return await resolvesToSamePath(linkPath, sharedSkillDirectoryPath);
    }
    catch {
        if (temporaryLinkPath !== undefined) {
            await removePath(temporaryLinkPath).catch(() => undefined);
        }

        return false;
    }
}

// Creates a link at a path nothing occupies. Unlike `linkSkillDirectory` it
// never replaces or removes anything there, not even an entry that appears at
// the last moment: creating the link fails then, and the error is thrown. That
// is why a temporary link is tried first: a link that cannot be read through
// would otherwise have to be removed from a path others may use by then.
export async function linkMissingSkillDirectory(
    sharedSkillDirectoryPath: string,
    linkPath: string,
): Promise<boolean> {
    const linkParentPath = dirname(linkPath);

    await mkdir(linkParentPath, { recursive: true });

    const realLinkParentPath = await realpath(linkParentPath);
    const temporaryLinkPath = resolveTemporaryLinkPath(realLinkParentPath);

    try {
        await createDirectoryLink(
            sharedSkillDirectoryPath,
            realLinkParentPath,
            temporaryLinkPath,
        );

        if ((await readSkillDirectoryState(temporaryLinkPath)).kind !== "managed") {
            return false;
        }
    }
    finally {
        await removePath(temporaryLinkPath);
    }

    // Written to the resolved parent for the same reason as above.
    await createDirectoryLink(
        sharedSkillDirectoryPath,
        realLinkParentPath,
        join(realLinkParentPath, basename(linkPath)),
    );

    return await resolvesToSamePath(linkPath, sharedSkillDirectoryPath);
}

function resolveTemporaryLinkPath(realLinkParentPath: string): string {
    return join(realLinkParentPath, `.oo-link-${randomUUIDv7()}`);
}

async function createDirectoryLink(
    sharedSkillDirectoryPath: string,
    realLinkParentPath: string,
    linkPath: string,
): Promise<void> {
    if (process.platform === "win32") {
        // Junctions need no elevated privilege, but take absolute targets only.
        await symlink(sharedSkillDirectoryPath, linkPath, "junction");
        return;
    }

    // Relative, so the links survive a home directory that is moved or mounted
    // elsewhere. The agent home is resolved, but a linked `skills` directory in
    // it is not: links keep working when it is pointed somewhere else.
    const sharedSkillsDirectoryPath = dirname(sharedSkillDirectoryPath);
    const linkTargetPath = join(
        await realpath(dirname(sharedSkillsDirectoryPath)),
        basename(sharedSkillsDirectoryPath),
        basename(sharedSkillDirectoryPath),
    );

    await symlink(relative(realLinkParentPath, linkTargetPath), linkPath, "dir");
}
