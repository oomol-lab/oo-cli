import type { CliExecutionContext } from "../../../contracts/cli.ts";
import type { SkillAutoTriggerPolicy } from "../auto-trigger-policy.ts";
import type { BundledSkillName } from "../embedded-assets.ts";
import type { ManagedSkillHostInstallation } from "../managed-skill-hosts.ts";
import type { SkillAutoTriggerPublication } from "./report.ts";

import { isBundledSkillAutoSyncEnabled } from "../../../schemas/settings.ts";
import { resolveBundledSkillCanonicalDirectoryPath } from "../bundled-skill-paths.ts";
import { availableBundledSkillNames } from "../embedded-assets.ts";
import {
    createMissingManagedSkillHostError,
    resolveManagedSkillHostInstallations,
    resolveManagedSkillPublicationHosts,
} from "../managed-skill-hosts.ts";
import { writeBundledSkillCanonical } from "../shared.ts";
import {
    isBundledSkillDirectoryWritable,
    readSkillDirectoryState,
} from "../skill-directory-state.ts";
import {
    publishSkillInstallation,
    sortSharedInstallationsFirst,
} from "../skill-publication.ts";

type SkillAutoTriggerPublishContext = Pick<
    CliExecutionContext,
    "env" | "logger" | "settingsStore" | "version"
>;

/**
 * Rewrites every bundled skill for every available host so the policy that was
 * just persisted reaches disk.
 *
 * A same-name directory that oo does not manage is skipped rather than
 * overwritten, the way startup synchronization treats it. This deliberately
 * differs from `oo skills install`, which aborts the whole run on such a
 * directory: the user is changing a preference, not installing, so one
 * hand-made directory must not stop the policy reaching the other agents. The
 * caller reports the skipped targets. Anything else that goes wrong is recorded
 * as a failure so the caller can exit non-zero — a half-applied policy that
 * reported success would leave the user believing skills are manual-only when
 * some agent still auto-triggers them.
 *
 * With `skills.bundled.auto_sync = false` only bundled skills that are already
 * installed are rewritten. A target with no skill in it (missing, empty, or a
 * non-directory such as a regular file) is left as it is and kept
 * out of the result: it holds nothing the policy could apply to, and writing it
 * would release a bundled skill the user asked oo not to release on its own.
 */
export async function publishBundledSkillsForAutoTrigger(
    context: SkillAutoTriggerPublishContext,
    autoTriggerPolicy: SkillAutoTriggerPolicy,
): Promise<readonly SkillAutoTriggerPublication[]> {
    const hosts = await resolveManagedSkillPublicationHosts(context);

    if (hosts.length === 0) {
        throw createMissingManagedSkillHostError(context.env);
    }

    const installedOnly = !isBundledSkillAutoSyncEnabled(
        await context.settingsStore.read(),
    );
    const publicationsBySkill = await Promise.all(
        availableBundledSkillNames.map(async (skillName) => {
            const publications: Array<SkillAutoTriggerPublication | undefined> = [];
            // Hosts share one canonical source, written at most once and only
            // when some host is going to be published.
            let canonicalSource: Promise<string> | undefined;

            for (const installation of sortSharedInstallationsFirst(
                resolveManagedSkillHostInstallations(hosts, skillName),
            )) {
                publications.push(await publishOneBundledSkill(installation, skillName, {
                    context,
                    installedOnly,
                    writeCanonicalSource: () => {
                        canonicalSource ??= writeBundledSkillCanonical({
                            autoTriggerPolicy,
                            settingsFilePath: context.settingsStore.getFilePath(),
                            skillName,
                            version: context.version,
                        });

                        return canonicalSource;
                    },
                }));
            }

            return publications;
        }),
    );

    // Reported host by host, each with its skills in embedded order.
    return hosts
        .flatMap((_, hostIndex) => publicationsBySkill.map(
            publications => publications[hostIndex],
        ))
        .filter(publication => publication !== undefined);
}

async function publishOneBundledSkill(
    installation: ManagedSkillHostInstallation,
    skillName: BundledSkillName,
    options: {
        context: SkillAutoTriggerPublishContext;
        installedOnly: boolean;
        writeCanonicalSource: () => Promise<string>;
    },
): Promise<SkillAutoTriggerPublication | undefined> {
    const { context } = options;
    const { agentName } = installation;
    const logFields = {
        agentName,
        path: installation.installedSkillDirectoryPath,
        skillName,
    };

    try {
        const states = await Promise.all([
            readSkillDirectoryState(installation.installedSkillDirectoryPath),
            readSkillDirectoryState(
                resolveBundledSkillCanonicalDirectoryPath(
                    context.settingsStore.getFilePath(),
                    skillName,
                ),
            ),
        ]);
        const installedState = states[0];

        // A non-directory holds no installed skill either. Reclaiming it here
        // would delete the user's file and install the skill in its place.
        if (
            options.installedOnly
            && (
                installedState.kind === "missing"
                || installedState.kind === "empty"
                || installedState.kind === "not-directory"
            )
        ) {
            context.logger.info(
                logFields,
                "Auto-trigger publication skipped because the bundled skill is not installed and skills.bundled.auto_sync is false.",
            );

            return undefined;
        }
        const blocked = states.some(state => !isBundledSkillDirectoryWritable(
            state,
            { reclaimNonDirectory: true },
        ));

        if (blocked) {
            context.logger.warn(
                logFields,
                "Auto-trigger publication skipped because the target is not managed by oo.",
            );

            return { agent: agentName, skill: skillName, status: "skipped" };
        }

        await publishSkillInstallation({
            canonicalSkillDirectoryPath: await options.writeCanonicalSource(),
            installation,
        });

        return { agent: agentName, skill: skillName, status: "published" };
    }
    catch (error) {
        context.logger.warn(
            { ...logFields, err: error },
            "Auto-trigger publication failed.",
        );

        return { agent: agentName, skill: skillName, status: "failed" };
    }
}
