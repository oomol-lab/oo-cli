import type { Logger } from "pino";
import type { CliExecutionContext } from "../../contracts/cli.ts";

import { readdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { isNodeNotFoundError, removePath } from "./bundled-skill-filesystem.ts";
import {
    canonicalBundledSkillsDirectoryName,
    canonicalBundledSkillsRenderingName,
    canonicalLocalSkillsDirectoryName,
    canonicalRegistrySkillsDirectoryName,
    managedSkillsDirectoryName,
} from "./bundled-skill-paths.ts";

type LegacyCanonicalKind
    = | "claudeSkillsRoot"
        | "legacySkillsChild"
        | "perAgentBundledChild"
        | "openClawSkillsRoot";

interface LegacyCanonicalCandidate {
    kind: LegacyCanonicalKind;
    path: string;
}

const legacyClaudeBundledSkillsDirectoryName = "claude-skills";
const legacyOpenClawBundledSkillsDirectoryName = "openclaw-skills";

export async function migrateLegacyCanonicalSkillLayout(
    context: Pick<CliExecutionContext, "logger" | "settingsStore">,
): Promise<void> {
    // Migration is best-effort: any failure is logged and swallowed so the
    // surrounding `skills install` flow can still run.
    const configDirectoryPath = dirname(context.settingsStore.getFilePath());
    const candidates = await collectLegacyCanonicalCandidates(
        configDirectoryPath,
        context.logger,
    );

    for (const candidate of candidates) {
        try {
            await removePath(candidate.path);
            context.logger.info(
                {
                    kind: candidate.kind,
                    path: candidate.path,
                },
                "Removed legacy canonical skill directory.",
            );
        }
        catch (error) {
            context.logger.warn(
                {
                    err: error,
                    kind: candidate.kind,
                    path: candidate.path,
                },
                "Failed to remove legacy canonical skill directory.",
            );
        }
    }
}

async function collectLegacyCanonicalCandidates(
    configDirectoryPath: string,
    logger: Pick<Logger, "warn">,
): Promise<LegacyCanonicalCandidate[]> {
    const skillsDirectoryPath = join(configDirectoryPath, managedSkillsDirectoryName);
    const bundledDirectoryPath = join(
        skillsDirectoryPath,
        canonicalBundledSkillsDirectoryName,
    );
    const [
        legacySkillsChildren,
        perAgentBundledChildren,
        claudeRootPath,
        openClawRootPath,
    ] = await Promise.all([
        readChildDirectoriesExcept(
            skillsDirectoryPath,
            [
                canonicalBundledSkillsDirectoryName,
                canonicalLocalSkillsDirectoryName,
                canonicalRegistrySkillsDirectoryName,
            ],
            logger,
        ),
        readChildDirectoriesExcept(
            bundledDirectoryPath,
            [canonicalBundledSkillsRenderingName],
            logger,
        ),
        readDirectoryIfPresent(
            join(configDirectoryPath, legacyClaudeBundledSkillsDirectoryName),
            logger,
        ),
        readDirectoryIfPresent(
            join(configDirectoryPath, legacyOpenClawBundledSkillsDirectoryName),
            logger,
        ),
    ]);
    const candidates: LegacyCanonicalCandidate[] = [];

    if (claudeRootPath !== undefined) {
        candidates.push({
            kind: "claudeSkillsRoot",
            path: claudeRootPath,
        });
    }

    if (openClawRootPath !== undefined) {
        candidates.push({
            kind: "openClawSkillsRoot",
            path: openClawRootPath,
        });
    }

    for (const entryName of legacySkillsChildren) {
        candidates.push({
            kind: "legacySkillsChild",
            path: join(skillsDirectoryPath, entryName),
        });
    }

    for (const entryName of perAgentBundledChildren) {
        candidates.push({
            kind: "perAgentBundledChild",
            path: join(bundledDirectoryPath, entryName),
        });
    }

    return candidates;
}

async function readChildDirectoriesExcept(
    directoryPath: string,
    retainedNames: readonly string[],
    logger: Pick<Logger, "warn">,
): Promise<string[]> {
    try {
        const entries = await readdir(directoryPath, { withFileTypes: true });

        return entries
            .filter(entry => entry.isDirectory() || entry.isSymbolicLink())
            .map(entry => entry.name)
            .filter(name => !retainedNames.includes(name));
    }
    catch (error) {
        if (!isNodeNotFoundError(error)) {
            logger.warn(
                {
                    err: error,
                    path: directoryPath,
                },
                "Failed to inspect legacy canonical skills directory.",
            );
        }

        return [];
    }
}

async function readDirectoryIfPresent(
    directoryPath: string,
    logger: Pick<Logger, "warn">,
): Promise<string | undefined> {
    try {
        await readdir(directoryPath);

        return directoryPath;
    }
    catch (error) {
        if (!isNodeNotFoundError(error)) {
            logger.warn(
                {
                    err: error,
                    path: directoryPath,
                },
                "Failed to inspect legacy canonical skills directory.",
            );
        }

        return undefined;
    }
}
