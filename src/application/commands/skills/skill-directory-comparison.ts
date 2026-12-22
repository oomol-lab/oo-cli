import { createHash } from "node:crypto";
import { readdir, readFile, readlink } from "node:fs/promises";
import { join, relative } from "node:path";

export type SkillDirectoryComparisonVerdict
    = | "equal"
        | "different"
        | "unreadable";

export async function compareSkillDirectoryContent(
    leftPath: string,
    rightPath: string,
): Promise<SkillDirectoryComparisonVerdict> {
    let leftFingerprint: DirectoryFingerprint;
    let rightFingerprint: DirectoryFingerprint;

    try {
        [leftFingerprint, rightFingerprint] = await Promise.all([
            collectDirectoryFingerprint(leftPath),
            collectDirectoryFingerprint(rightPath),
        ]);
    }
    catch {
        return "unreadable";
    }

    return fingerprintsEqual(leftFingerprint, rightFingerprint)
        ? "equal"
        : "different";
}

interface DirectoryFingerprintEntry {
    relPath: string;
    kind: "file" | "directory" | "symlink";
    size: number;
    sha256: string;
}

type DirectoryFingerprint = readonly DirectoryFingerprintEntry[];

async function collectDirectoryFingerprint(
    rootPath: string,
): Promise<DirectoryFingerprint> {
    const entries: DirectoryFingerprintEntry[] = [];

    await walkDirectory(rootPath, rootPath, entries);
    entries.sort((left, right) => left.relPath.localeCompare(right.relPath));

    return entries;
}

async function walkDirectory(
    rootPath: string,
    currentPath: string,
    entries: DirectoryFingerprintEntry[],
): Promise<void> {
    const dirEntries = await readdir(currentPath, { withFileTypes: true });

    for (const entry of dirEntries) {
        const entryPath = join(currentPath, entry.name);
        const relPath = relative(rootPath, entryPath);

        if (entry.isDirectory()) {
            entries.push({
                relPath,
                kind: "directory",
                size: 0,
                sha256: "",
            });
            await walkDirectory(rootPath, entryPath, entries);
            continue;
        }

        if (entry.isFile()) {
            const content = await readFile(entryPath);

            entries.push({
                relPath,
                kind: "file",
                size: content.byteLength,
                sha256: hashContent(content),
            });
            continue;
        }

        if (entry.isSymbolicLink()) {
            // Managed skill source trees never contain symlinks (the publish
            // pipeline rejects them), so any symlink inside a host directory
            // must be local tampering. Record it with a dedicated kind so the
            // fingerprint diverges from the clean source and the host is
            // reported as `modified` instead of `controlled`. The target is part
            // of it: two links are only the same when they point to the same place.
            entries.push({
                relPath,
                kind: "symlink",
                size: 0,
                sha256: hashContent(await readlink(entryPath)),
            });
            continue;
        }

        // Sockets, devices, and FIFOs have no content to compare. Failing makes
        // the verdict "unreadable", so such a directory never passes for equal.
        throw new Error(`Unsupported file type in skill directory: ${relPath}`);
    }
}

function hashContent(content: string | Uint8Array): string {
    return createHash("sha256").update(content).digest("hex");
}

function fingerprintsEqual(
    left: DirectoryFingerprint,
    right: DirectoryFingerprint,
): boolean {
    if (left.length !== right.length) {
        return false;
    }

    for (let index = 0; index < left.length; index++) {
        const leftEntry = left[index]!;
        const rightEntry = right[index]!;

        if (
            leftEntry.relPath !== rightEntry.relPath
            || leftEntry.kind !== rightEntry.kind
            || leftEntry.size !== rightEntry.size
            || leftEntry.sha256 !== rightEntry.sha256
        ) {
            return false;
        }
    }

    return true;
}
