import type { BundledSkillName } from "./embedded-assets.ts";

import { dirname, join } from "node:path";

export const managedSkillsDirectoryName = "skills";
export const canonicalBundledSkillsDirectoryName = "bundled";
// Every agent shares one bundled rendering, stored under this name. Releases
// that rendered per agent kept the other agents' sources next to it.
export const canonicalBundledSkillsRenderingName = "universal";
export const canonicalLocalSkillsDirectoryName = "local";
export const canonicalRegistrySkillsDirectoryName = "registry";

export const bundledSkillMetadataFileName = ".oo-metadata.json";

export function resolveBundledSkillCanonicalRootDirectoryPath(
    settingsFilePath: string,
): string {
    return join(
        dirname(settingsFilePath),
        managedSkillsDirectoryName,
        canonicalBundledSkillsDirectoryName,
        canonicalBundledSkillsRenderingName,
    );
}

export function resolveBundledSkillCanonicalDirectoryPath(
    settingsFilePath: string,
    skillName: BundledSkillName,
): string {
    return join(
        resolveBundledSkillCanonicalRootDirectoryPath(settingsFilePath),
        skillName,
    );
}

export function resolveBundledSkillMetadataFilePath(
    skillDirectoryPath: string,
): string {
    return join(skillDirectoryPath, bundledSkillMetadataFileName);
}
