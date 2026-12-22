import type { CliCommandDefinition, CliExecutionContext } from "../../../contracts/cli.ts";
import type { BundledSkillAgentName } from "../managed-skill-agents.ts";

import { z } from "zod";
import { getExcludedSkillAgents } from "../../../schemas/settings.ts";
import { bucketTelemetryCount } from "../../../telemetry/buckets.ts";
import { writeLine } from "../../shared/output.ts";
import { directoryExists } from "../bundled-skill-observation.ts";
import {
    availableBundledSkillAgentNames,
    readManagedSkillAgentLabel,
    resolveManagedSkillAgentHomeDirectory,
} from "../managed-skill-agents.ts";
import { isExcludedSkillAgent } from "../managed-skill-hosts.ts";
import { resolveManagedSkillsDirectoryPath } from "../managed-skill-paths.ts";

interface SkillAgentEntry {
    enabled: boolean;
    id: BundledSkillAgentName;
    installed: boolean;
    skillDir: string;
}

export const skillsAgentsListCommand: CliCommandDefinition<Record<string, never>> = {
    name: "list",
    summaryKey: "commands.skills.agents.list.summary",
    descriptionKey: "commands.skills.agents.list.description",
    output: "standard",
    inputSchema: z.object({}),
    handler: async (_input, context) => {
        const excluded = getExcludedSkillAgents(await context.settingsStore.read());
        const agents = await Promise.all(
            availableBundledSkillAgentNames.map(async (agentName) => {
                const homeDirectory = resolveManagedSkillAgentHomeDirectory(
                    context.env,
                    agentName,
                );

                return {
                    enabled: !isExcludedSkillAgent(agentName, excluded),
                    id: agentName,
                    installed: await directoryExists(homeDirectory),
                    skillDir: resolveManagedSkillsDirectoryPath(homeDirectory),
                } satisfies SkillAgentEntry;
            }),
        );

        context.telemetry?.recordProperties({
            disabled_count_bucket: bucketTelemetryCount(
                agents.filter(agent => !agent.enabled).length,
            ),
        });
        context.output.emit({ agents, excluded }, () => {
            writeAgentsText(context, agents);
        });
    },
};

function writeAgentsText(
    context: Pick<CliExecutionContext, "stdout" | "translator">,
    agents: readonly SkillAgentEntry[],
): void {
    for (const agent of agents) {
        const state = agent.enabled ? "enabled" : "disabled";

        writeLine(
            context.stdout,
            context.translator.t(
                `skills.agents.list.${agent.installed ? "line" : "lineNotInstalled"}`,
                {
                    agent: readManagedSkillAgentLabel(agent.id, context.translator),
                    id: agent.id,
                    state: context.translator.t(`skills.agents.state.${state}`),
                },
            ),
        );
    }
}
