import type { CliCommandDefinition, CliExecutionContext } from "../../../contracts/cli.ts";
import type { AppSettings } from "../../../schemas/settings.ts";
import type { BundledSkillAgentName } from "../managed-skill-agents.ts";

import { z } from "zod";
import { CliUserError } from "../../../contracts/cli.ts";
import { getExcludedSkillAgents } from "../../../schemas/settings.ts";
import { bucketTelemetryCount } from "../../../telemetry/buckets.ts";
import { writeLine } from "../../shared/output.ts";
import {
    availableBundledSkillAgentNames,
    readManagedSkillAgentLabel,
} from "../managed-skill-agents.ts";
import { sharedSkillHostAgentName } from "../managed-skill-hosts.ts";

export interface SkillAgentSkillResult {
    name: string;
    /** "skipped" is a name the agent already uses for a skill of another kind. */
    status: "failed" | "published" | "removed" | "skipped";
}

export interface SkillAgentResult {
    agent: BundledSkillAgentName;
    skills: SkillAgentSkillResult[];
    /**
     * "shared-directory" is an agent whose skill directory is also the one of an
     * agent that stays enabled, so nothing could be removed from it.
     */
    status: "completed" | "failed" | "not-installed" | "shared-directory";
}

interface SkillAgentsToggleInput {
    agents?: string[];
}

interface SkillAgentsToggleConfig {
    apply: (
        agentNames: readonly BundledSkillAgentName[],
        context: CliExecutionContext,
    ) => Promise<SkillAgentResult[]>;
    name: "disable" | "enable";
    updateSettings: (
        settings: AppSettings,
        agentNames: readonly string[],
    ) => AppSettings;
}

// Builds the `disable`/`enable` pair: both persist the exclude list first and
// then bring the agent directories in line with it.
export function createSkillAgentsToggleCommand(
    config: SkillAgentsToggleConfig,
): CliCommandDefinition<SkillAgentsToggleInput> {
    return {
        name: config.name,
        summaryKey: `commands.skills.agents.${config.name}.summary`,
        descriptionKey: `commands.skills.agents.${config.name}.description`,
        arguments: [
            {
                name: "agents",
                descriptionKey: `arguments.skills.agents.${config.name}.agents`,
                required: false,
                variadic: true,
            },
        ],
        output: "standard",
        inputSchema: z.object({
            agents: z.array(z.string()).optional(),
        }),
        handler: async (input, context) => {
            const requested = [...new Set(input.agents ?? [])];

            if (requested.length === 0) {
                throw new CliUserError("errors.skills.agents.missingAgent", 2, {
                    agents: formatToggleableAgentNames(),
                });
            }

            // `enable` also accepts a name that is only in the stored list, such
            // as one from another release: there is no other way to clear it.
            const clearable = config.name === "enable"
                ? getExcludedSkillAgents(await context.settingsStore.read())
                : [];

            for (const value of requested) {
                if (isToggleableAgentName(value) || clearable.includes(value)) {
                    continue;
                }

                throw value === sharedSkillHostAgentName
                    ? new CliUserError("errors.skills.agents.universalRequired", 2)
                    : new CliUserError("errors.skills.agents.invalidAgent", 2, {
                            agents: formatToggleableAgentNames(),
                            value,
                        });
            }

            context.telemetry?.recordProperties({
                agent_count_bucket: bucketTelemetryCount(requested.length),
            });

            // Settings first: when the rest fails half-way, running the command
            // again finishes it.
            const settings = await context.settingsStore.update(
                current => config.updateSettings(current, requested),
            );
            const results = await config.apply(
                requested.filter(isToggleableAgentName),
                context,
            );
            const failed = results.filter(result => result.status === "failed");

            context.telemetry?.recordProperties({
                failed_count_bucket: bucketTelemetryCount(failed.length),
            });
            context.output.emit(
                { excluded: getExcludedSkillAgents(settings), results },
                () => writeToggleText(context, config.name, requested, results),
            );

            if (failed.length > 0) {
                throw new CliUserError(`errors.skills.agents.${config.name}Failed`, 1, {
                    agents: failed.map(result => result.agent).join(" "),
                    targets: formatFailedTargets(failed, context),
                });
            }
        },
    };
}

function isToggleableAgentName(value: string): value is BundledSkillAgentName {
    return value !== sharedSkillHostAgentName
        && availableBundledSkillAgentNames.includes(value as BundledSkillAgentName);
}

function formatToggleableAgentNames(): string {
    return availableBundledSkillAgentNames.filter(isToggleableAgentName).join(", ");
}

function writeToggleText(
    context: Pick<CliExecutionContext, "stdout" | "translator">,
    name: SkillAgentsToggleConfig["name"],
    requested: readonly string[],
    results: readonly SkillAgentResult[],
): void {
    const { stdout, translator } = context;

    writeLine(
        stdout,
        translator.t(`skills.agents.${name}.success`, {
            agents: requested.map(value => isToggleableAgentName(value)
                ? readManagedSkillAgentLabel(value, translator)
                : value).join(", "),
        }),
    );

    for (const result of results) {
        const agent = readManagedSkillAgentLabel(result.agent, translator);

        if (result.status === "not-installed" || result.status === "shared-directory") {
            writeLine(stdout, translator.t(
                `skills.agents.${name}.${result.status === "not-installed" ? "notInstalled" : "sharedDirectory"}`,
                { agent },
            ));
            continue;
        }

        const changed = result.skills.filter(
            skill => skill.status === "removed" || skill.status === "published",
        );
        const skipped = result.skills.filter(skill => skill.status === "skipped");

        writeLine(stdout, translator.t(`skills.agents.${name}.line`, {
            agent,
            count: changed.length,
        }));

        if (skipped.length > 0) {
            writeLine(stdout, translator.t("skills.agents.enable.skipped", {
                agent,
                count: skipped.length,
                skills: skipped.map(skill => skill.name).join(", "),
            }));
        }
    }
}

// `<agent label>/<skill name>`, or the agent alone when its directory could not
// be read at all.
function formatFailedTargets(
    results: readonly SkillAgentResult[],
    context: Pick<CliExecutionContext, "translator">,
): string {
    return results.flatMap((result) => {
        const agent = readManagedSkillAgentLabel(result.agent, context.translator);
        const skills = result.skills.filter(skill => skill.status === "failed");

        return skills.length === 0
            ? [agent]
            : skills.map(skill => `${agent}/${skill.name}`);
    }).join(", ");
}
