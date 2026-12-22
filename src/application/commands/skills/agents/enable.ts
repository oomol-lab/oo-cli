import type { CliExecutionContext } from "../../../contracts/cli.ts";
import type { BundledSkillAgentName } from "../managed-skill-agents.ts";
import type { RegistrySkillMetadata, SkillMetadata } from "../skill-metadata.ts";
import type { SkillAgentResult, SkillAgentSkillResult } from "./toggle-command.ts";

import {
    isBundledSkillAutoSyncEnabled,
    removeExcludedSkillAgents,
} from "../../../schemas/settings.ts";
import {
    listCanonicalRegistrySkills,
    synchronizeManagedSkillsForAvailableHosts,
} from "../auto-sync.ts";
import { directoryExists } from "../bundled-skill-observation.ts";
import { availableBundledSkillNames } from "../embedded-assets.ts";
import { resolveManagedSkillAgentHomeDirectory } from "../managed-skill-agents.ts";
import {
    resolveManagedSkillHost,
    resolveManagedSkillHostInstallation,
    sharedSkillHostAgentName,
} from "../managed-skill-hosts.ts";
import { listManagedSkillInstallations } from "../managed-skill-listings.ts";
import { resolveManagedSkillsDirectoryPath } from "../managed-skill-paths.ts";
import {
    managedMetadataOfKind,
    readSkillDirectoryState,
} from "../skill-directory-state.ts";
import { linkLocalSkill } from "../skill-publication.ts";
import { createSkillAgentsToggleCommand } from "./toggle-command.ts";

interface ExpectedSkill {
    kind: SkillMetadata["kind"];
    name: string;
    /** The registry skill that has to be there, not just any of that name. */
    registryMetadata?: RegistrySkillMetadata;
}

export const skillsAgentsEnableCommand = createSkillAgentsToggleCommand({
    apply: addSkillsToAgents,
    name: "enable",
    updateSettings: removeExcludedSkillAgents,
});

async function addSkillsToAgents(
    agentNames: readonly BundledSkillAgentName[],
    context: CliExecutionContext,
): Promise<SkillAgentResult[]> {
    // The same work the next startup would do, done now. It reports problems to
    // the log only, so the outcome is read back from the agent directories.
    await synchronizeManagedSkillsForAvailableHosts(context);

    const localSkills = await listSharedLocalSkills(context);

    for (const { path } of localSkills ?? []) {
        await linkLocalSkill({ agentNames, context, skillDirectoryPath: path });
    }

    const publishedSkills: ExpectedSkill[] = [
        ...isBundledSkillAutoSyncEnabled(await context.settingsStore.read())
            ? availableBundledSkillNames.map(name => ({ kind: "bundled", name }) as const)
            : [],
        ...(await listCanonicalRegistrySkills(context)).map(
            ({ metadata, name }) =>
                ({ kind: "registry", name, registryMetadata: metadata }) as const,
        ),
    ];

    return await Promise.all(agentNames.map(async agentName =>
        await readAgentResult(
            agentName,
            publishedSkills,
            localSkills?.map(({ name }) => ({ kind: "local", name })),
            context,
        ),
    ));
}

// Resolves to `undefined` when the shared directory could not be read.
async function listSharedLocalSkills(
    context: Pick<CliExecutionContext, "env" | "logger">,
): Promise<{ name: string; path: string }[] | undefined> {
    const skillsDirectoryPath = resolveManagedSkillsDirectoryPath(
        resolveManagedSkillAgentHomeDirectory(context.env, sharedSkillHostAgentName),
    );

    try {
        const skills = await listManagedSkillInstallations(skillsDirectoryPath);

        return skills.filter(skill => skill.metadata?.kind === "local");
    }
    catch (error) {
        context.logger.warn(
            { err: error, path: skillsDirectoryPath },
            "Shared local skills could not be listed.",
        );

        return undefined;
    }
}

async function readAgentResult(
    agentName: BundledSkillAgentName,
    publishedSkills: readonly ExpectedSkill[],
    localSkills: readonly ExpectedSkill[] | undefined,
    context: Pick<CliExecutionContext, "env" | "logger">,
): Promise<SkillAgentResult> {
    try {
        const host = await resolveManagedSkillHost(context.env, agentName);

        if (!(await directoryExists(host.homeDirectory))) {
            return { agent: agentName, skills: [], status: "not-installed" };
        }

        // Local skills only reach an agent through a link to the shared directory.
        const receivesLocalSkills = host.sharedSkillsDirectoryPath !== undefined;
        const expectedSkills = receivesLocalSkills
            ? [...publishedSkills, ...localSkills ?? []]
            : publishedSkills;
        const skills = await Promise.all(
            expectedSkills.map(async (
                { kind, name, registryMetadata },
            ): Promise<SkillAgentSkillResult> => {
                const state = await readSkillDirectoryState(
                    resolveManagedSkillHostInstallation(host, name)
                        .installedSkillDirectoryPath,
                );

                if (state.kind === "missing" || state.kind === "empty") {
                    return { name, status: "failed" };
                }

                const metadata = managedMetadataOfKind(state, kind);
                // The synchronization keeps a registry copy of another package
                // or version, so its presence alone is no publication.
                const isExpected = metadata !== undefined
                    && (
                        registryMetadata === undefined
                        || (
                            metadata.kind === "registry"
                            && metadata.packageName === registryMetadata.packageName
                            && metadata.version === registryMetadata.version
                        )
                    );

                return { name, status: isExpected ? "published" : "skipped" };
            }),
        );

        return {
            agent: agentName,
            skills: skills.sort((left, right) => left.name.localeCompare(right.name)),
            status: (receivesLocalSkills && localSkills === undefined)
                || skills.some(skill => skill.status === "failed")
                ? "failed"
                : "completed",
        };
    }
    catch (error) {
        context.logger.warn(
            { agentName, err: error },
            "Skills of an enabled agent could not be inspected.",
        );

        return { agent: agentName, skills: [], status: "failed" };
    }
}
