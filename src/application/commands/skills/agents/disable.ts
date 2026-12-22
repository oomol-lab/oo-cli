import type { CliExecutionContext } from "../../../contracts/cli.ts";
import type { BundledSkillAgentName } from "../managed-skill-agents.ts";
import type { ManagedSkillHost } from "../managed-skill-hosts.ts";
import type { SkillAgentResult, SkillAgentSkillResult } from "./toggle-command.ts";

import { addExcludedSkillAgents } from "../../../schemas/settings.ts";
import { removePath } from "../bundled-skill-filesystem.ts";
import { directoryExists } from "../bundled-skill-observation.ts";
import {
    managedSkillHostsShareDirectory,
    resolveManagedSkillHost,
    resolveManagedSkillHostInstallation,
    resolveManagedSkillPublicationHosts,
} from "../managed-skill-hosts.ts";
import { readSkillsDirectoryEntries } from "../managed-skill-listings.ts";
import { resolveManagedSkillsDirectoryPath } from "../managed-skill-paths.ts";
import { readSkillDirectoryState, resolvesToSamePath } from "../skill-directory-state.ts";
import { createSkillAgentsToggleCommand } from "./toggle-command.ts";

export const skillsAgentsDisableCommand = createSkillAgentsToggleCommand({
    apply: removeSkillsFromAgents,
    name: "disable",
    updateSettings: addExcludedSkillAgents,
});

async function removeSkillsFromAgents(
    agentNames: readonly BundledSkillAgentName[],
    context: CliExecutionContext,
): Promise<SkillAgentResult[]> {
    const enabledHosts = await resolveManagedSkillPublicationHosts(context, {
        onHostError: (agentName, error) => {
            context.logger.warn(
                { agentName, err: error },
                "Agent skill directory could not be inspected.",
            );
        },
    });
    const results: SkillAgentResult[] = [];

    for (const agentName of agentNames) {
        try {
            results.push(await removeSkillsFromAgent(agentName, enabledHosts, context));
        }
        catch (error) {
            context.logger.warn(
                { agentName, err: error },
                "Skills could not be removed from a disabled agent.",
            );
            results.push({ agent: agentName, skills: [], status: "failed" });
        }
    }

    return results;
}

async function removeSkillsFromAgent(
    agentName: BundledSkillAgentName,
    enabledHosts: readonly ManagedSkillHost[],
    context: Pick<CliExecutionContext, "env" | "logger">,
): Promise<SkillAgentResult> {
    const host = await resolveManagedSkillHost(context.env, agentName);

    if (!(await directoryExists(host.homeDirectory))) {
        return { agent: agentName, skills: [], status: "not-installed" };
    }

    // The directory is also the one of an agent that stays enabled, so what is
    // in it still belongs there.
    for (const enabledHost of enabledHosts) {
        if (await managedSkillHostsShareDirectory(host, enabledHost)) {
            return { agent: agentName, skills: [], status: "shared-directory" };
        }
    }

    const skillNames = await readSkillsDirectoryEntries(
        resolveManagedSkillsDirectoryPath(host.homeDirectory),
    );
    const skills: SkillAgentSkillResult[] = [];

    for (const name of skillNames.sort((left, right) => left.localeCompare(right))) {
        const status = await removeSkillFromAgent(host, name, context);

        if (status !== undefined) {
            skills.push({ name, status });
        }
    }

    return {
        agent: agentName,
        skills,
        status: skills.some(skill => skill.status === "failed") ? "failed" : "completed",
    };
}

// Resolves to `undefined` for a skill that is not oo's to remove.
async function removeSkillFromAgent(
    host: ManagedSkillHost,
    skillName: string,
    context: Pick<CliExecutionContext, "logger">,
): Promise<"failed" | "removed" | undefined> {
    const { installedSkillDirectoryPath, sharedSkillDirectoryPath }
        = resolveManagedSkillHostInstallation(host, skillName);

    try {
        const state = await readSkillDirectoryState(installedSkillDirectoryPath);

        if (state.kind !== "managed") {
            return undefined;
        }

        // A local skill is the user's own work and stays. Only a link that leads
        // to a local skill in the shared directory goes: the skill is still there.
        if (
            state.metadata.kind === "local"
            && (
                sharedSkillDirectoryPath === undefined
                || !(await resolvesToSamePath(
                    installedSkillDirectoryPath,
                    sharedSkillDirectoryPath,
                ))
            )
        ) {
            return undefined;
        }

        // Removes a link without following it.
        await removePath(installedSkillDirectoryPath);
        context.logger.info(
            {
                agentName: host.agentName,
                path: installedSkillDirectoryPath,
                skillName,
            },
            "Skill removed from a disabled agent.",
        );

        return "removed";
    }
    catch (error) {
        context.logger.warn(
            {
                agentName: host.agentName,
                err: error,
                path: installedSkillDirectoryPath,
                skillName,
            },
            "Skill could not be removed from a disabled agent.",
        );

        return "failed";
    }
}
