import type { CliExecutionContext } from "../../contracts/cli.ts";
import type { SkillAutoTriggerPolicy } from "./auto-trigger-policy.ts";
import type { BundledSkillName } from "./embedded-assets.ts";
import type {
    ManagedSkillHost,
    ManagedSkillHostInstallation,
} from "./managed-skill-hosts.ts";
import type { RegistrySkillMetadata } from "./skill-metadata.ts";

import { join } from "node:path";
import { isBundledSkillAutoSyncEnabled } from "../../schemas/settings.ts";
import { resolveSkillAutoTriggerPolicy } from "./auto-trigger-policy.ts";
import {
    resolveBundledSkillCanonicalDirectoryPath,
} from "./bundled-skill-paths.ts";
import {
    availableBundledSkillNames,
    bundledSkillDevelopmentVersion,
} from "./embedded-assets.ts";
import {
    resolveAvailableManagedSkillHosts,
    resolveManagedSkillHostInstallations,
} from "./managed-skill-hosts.ts";
import { readSkillsDirectoryEntries } from "./managed-skill-listings.ts";
import {
    isManagedSkillPathContained,
    resolveManagedSkillCanonicalRootDirectoryPath,
} from "./managed-skill-paths.ts";
import { writeBundledSkillCanonical } from "./shared.ts";
import {
    isBundledSkillDirectoryWritable,
    managedMetadataOfKind,
    readSkillDirectoryState,
} from "./skill-directory-state.ts";
import {
    publishSkillInstallation,
    relinkSkillInstallation,
    sortSharedInstallationsFirst,
} from "./skill-publication.ts";

interface CanonicalRegistrySkill {
    metadata: RegistrySkillMetadata;
    name: string;
    path: string;
}

type SkillSyncContext = Pick<
    CliExecutionContext,
    "env" | "logger" | "settingsStore" | "version"
>;

export async function synchronizeManagedSkillsForAvailableHosts(
    context: SkillSyncContext,
): Promise<void> {
    try {
        const hosts = await resolveAvailableManagedSkillHosts(context.env);

        if (hosts.length === 0) {
            return;
        }

        await Promise.all([
            synchronizeBundledSkills(hosts, context),
            synchronizeRegistrySkills(hosts, context),
        ]);
    }
    catch (error) {
        context.logger.warn(
            {
                err: error,
            },
            "Managed skill startup synchronization failed.",
        );
    }
}

// Settings are read here rather than by the caller so that a settings file
// this run cannot parse fails only the bundled half. Registry synchronization
// depends on neither the policy nor `skills.bundled.auto_sync`, and awaiting
// the read while the caller builds its `Promise.all` array would stop it from
// ever being started.
async function synchronizeBundledSkills(
    hosts: readonly ManagedSkillHost[],
    context: SkillSyncContext,
): Promise<void> {
    const settings = await context.settingsStore.read();

    if (!isBundledSkillAutoSyncEnabled(settings)) {
        context.logger.info(
            "Bundled skill startup synchronization skipped because skills.bundled.auto_sync is false.",
        );
        return;
    }

    const autoTriggerPolicy = resolveSkillAutoTriggerPolicy(settings);

    await Promise.all(
        availableBundledSkillNames.map(async (skillName) => {
            // Hosts share one canonical source, written at most once and only
            // when some host turns out to need it.
            let canonicalSource: Promise<string | undefined> | undefined;

            for (const installation of sortSharedInstallationsFirst(
                resolveManagedSkillHostInstallations(hosts, skillName),
            )) {
                await synchronizeBundledSkill(installation, skillName, context, () => {
                    canonicalSource ??= prepareBundledCanonicalSkill(
                        skillName,
                        context,
                        autoTriggerPolicy,
                    );

                    return canonicalSource;
                });
            }
        }),
    );
}

async function synchronizeBundledSkill(
    installation: ManagedSkillHostInstallation,
    skillName: BundledSkillName,
    context: SkillSyncContext,
    prepareCanonicalSource: () => Promise<string | undefined>,
): Promise<void> {
    try {
        const targetState = await readSkillDirectoryState(
            installation.installedSkillDirectoryPath,
        );
        if (
            !isBundledSkillDirectoryWritable(targetState, {
                reclaimNonDirectory: false,
            })
        ) {
            context.logger.warn(
                {
                    agentName: installation.agentName,
                    path: installation.installedSkillDirectoryPath,
                    skillName,
                },
                "Bundled skill startup synchronization skipped because the target is not managed by oo.",
            );
            return;
        }

        const installedMetadata = managedMetadataOfKind(targetState, "bundled");

        if (installedMetadata?.version === context.version) {
            await relinkSynchronizedSkill(installation, skillName, context);
            return;
        }

        if (installedMetadata?.version === bundledSkillDevelopmentVersion) {
            context.logger.info(
                {
                    agentName: installation.agentName,
                    path: installation.installedSkillDirectoryPath,
                    skillName,
                    version: context.version,
                },
                "Bundled skill startup synchronization skipped because the installed skill is a development version.",
            );
            return;
        }

        if (
            installedMetadata !== undefined
            && context.version === bundledSkillDevelopmentVersion
        ) {
            context.logger.info(
                {
                    agentName: installation.agentName,
                    path: installation.installedSkillDirectoryPath,
                    previousVersion: installedMetadata.version,
                    skillName,
                    version: context.version,
                },
                "Bundled skill startup synchronization skipped because the current CLI version is a development version.",
            );
            return;
        }

        const canonicalSkillDirectoryPath = await prepareCanonicalSource();

        if (canonicalSkillDirectoryPath === undefined) {
            return;
        }

        const publicationMode = await publishSkillInstallation({
            canonicalSkillDirectoryPath,
            installation,
        });

        context.logger.info(
            {
                agentName: installation.agentName,
                canonicalPath: canonicalSkillDirectoryPath,
                path: installation.installedSkillDirectoryPath,
                previousVersion: installedMetadata?.version,
                publicationMode,
                skillName,
                version: context.version,
            },
            "Bundled skill synchronized during CLI startup.",
        );
    }
    catch (error) {
        context.logger.warn(
            {
                agentName: installation.agentName,
                err: error,
                path: installation.installedSkillDirectoryPath,
                skillName,
            },
            "Bundled skill startup synchronization failed.",
        );
    }
}

// Resolves to `undefined` when canonical storage holds something oo did not
// write, which leaves every host as it is.
async function prepareBundledCanonicalSkill(
    skillName: BundledSkillName,
    context: SkillSyncContext,
    autoTriggerPolicy: SkillAutoTriggerPolicy,
): Promise<string | undefined> {
    const settingsFilePath = context.settingsStore.getFilePath();
    const canonicalSkillDirectoryPath = resolveBundledSkillCanonicalDirectoryPath(
        settingsFilePath,
        skillName,
    );
    const canonicalState = await readSkillDirectoryState(
        canonicalSkillDirectoryPath,
    );

    if (
        !isBundledSkillDirectoryWritable(canonicalState, {
            reclaimNonDirectory: false,
        })
    ) {
        context.logger.warn(
            {
                path: canonicalSkillDirectoryPath,
                skillName,
            },
            "Bundled skill startup synchronization skipped because canonical storage is not managed by oo.",
        );

        return undefined;
    }

    return await writeBundledSkillCanonical({
        autoTriggerPolicy,
        settingsFilePath,
        skillName,
        version: context.version,
    });
}

// A host already at the right version only needs its publication form checked:
// a copy left by an older release, or written back by an older `oo` that is
// still in use, becomes a link again.
async function relinkSynchronizedSkill(
    installation: ManagedSkillHostInstallation,
    skillName: string,
    context: SkillSyncContext,
): Promise<void> {
    if (!(await relinkSkillInstallation(installation))) {
        return;
    }

    context.logger.info(
        {
            agentName: installation.agentName,
            path: installation.installedSkillDirectoryPath,
            sharedPath: installation.sharedSkillDirectoryPath,
            skillName,
        },
        "Skill copy replaced with a link to the shared copy during CLI startup.",
    );
}

async function synchronizeRegistrySkills(
    hosts: readonly ManagedSkillHost[],
    context: SkillSyncContext,
): Promise<void> {
    const skills = await listCanonicalRegistrySkills(context);

    await Promise.all(
        skills.map(async (skill) => {
            for (const installation of sortSharedInstallationsFirst(
                resolveManagedSkillHostInstallations(hosts, skill.name),
            )) {
                await synchronizeRegistrySkill(installation, skill, context);
            }
        }),
    );
}

async function synchronizeRegistrySkill(
    installation: ManagedSkillHostInstallation,
    skill: CanonicalRegistrySkill,
    context: SkillSyncContext,
): Promise<void> {
    try {
        if (
            !isManagedSkillPathContained(
                installation.homeDirectory,
                context.settingsStore.getFilePath(),
                skill.name,
            )
        ) {
            context.logger.warn(
                {
                    agentName: installation.agentName,
                    skillName: skill.name,
                },
                "Registry skill startup synchronization skipped because the target path is outside the managed skills directory.",
            );
            return;
        }

        const targetState = await readSkillDirectoryState(
            installation.installedSkillDirectoryPath,
        );
        const installedMetadata = managedMetadataOfKind(targetState, "registry");

        if (targetState.kind !== "missing" && installedMetadata === undefined) {
            context.logger.warn(
                {
                    agentName: installation.agentName,
                    path: installation.installedSkillDirectoryPath,
                    skillName: skill.name,
                },
                "Registry skill startup synchronization skipped because the target is not managed by oo.",
            );
            return;
        }

        if (installedMetadata !== undefined) {
            if (
                installedMetadata.packageName !== skill.metadata.packageName
                || installedMetadata.version !== skill.metadata.version
            ) {
                context.logger.warn(
                    {
                        agentName: installation.agentName,
                        canonicalPackageName: skill.metadata.packageName,
                        canonicalVersion: skill.metadata.version,
                        path: installation.installedSkillDirectoryPath,
                        skillName: skill.name,
                        targetPackageName: installedMetadata.packageName,
                        targetVersion: installedMetadata.version,
                    },
                    "Registry skill startup synchronization skipped because the target metadata does not match canonical metadata.",
                );
                return;
            }

            await relinkSynchronizedSkill(installation, skill.name, context);
            return;
        }

        const publicationMode = await publishSkillInstallation({
            canonicalSkillDirectoryPath: skill.path,
            installation,
        });

        context.logger.info(
            {
                agentName: installation.agentName,
                canonicalPath: skill.path,
                packageName: skill.metadata.packageName,
                path: installation.installedSkillDirectoryPath,
                publicationMode,
                skillName: skill.name,
                version: skill.metadata.version,
            },
            "Registry skill synchronized during CLI startup.",
        );
    }
    catch (error) {
        context.logger.warn(
            {
                agentName: installation.agentName,
                err: error,
                path: installation.installedSkillDirectoryPath,
                skillName: skill.name,
            },
            "Registry skill startup synchronization failed.",
        );
    }
}

async function listCanonicalRegistrySkills(
    context: Pick<SkillSyncContext, "logger" | "settingsStore">,
): Promise<CanonicalRegistrySkill[]> {
    const canonicalRootDirectoryPath = resolveManagedSkillCanonicalRootDirectoryPath(
        context.settingsStore.getFilePath(),
    );
    const entries = await readSkillsDirectoryEntries(canonicalRootDirectoryPath);
    const skills = await Promise.all(
        entries.map(async (entryName) => {
            const canonicalSkillDirectoryPath = join(
                canonicalRootDirectoryPath,
                entryName,
            );

            try {
                const canonicalMetadata = managedMetadataOfKind(
                    await readSkillDirectoryState(canonicalSkillDirectoryPath),
                    "registry",
                );

                if (canonicalMetadata === undefined) {
                    return undefined;
                }

                return {
                    metadata: canonicalMetadata,
                    name: entryName,
                    path: canonicalSkillDirectoryPath,
                } satisfies CanonicalRegistrySkill;
            }
            catch (error) {
                context.logger.warn(
                    {
                        err: error,
                        path: canonicalSkillDirectoryPath,
                        skillName: entryName,
                    },
                    "Canonical registry skill inspection failed during startup synchronization.",
                );

                return undefined;
            }
        }),
    );

    return skills.filter(skill => skill !== undefined);
}
