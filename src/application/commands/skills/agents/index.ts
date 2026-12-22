import type { CliCommandDefinition } from "../../../contracts/cli.ts";

import { skillsAgentsDisableCommand } from "./disable.ts";
import { skillsAgentsEnableCommand } from "./enable.ts";
import { skillsAgentsListCommand } from "./list.ts";

export const skillsAgentsCommand: CliCommandDefinition = {
    name: "agents",
    summaryKey: "commands.skills.agents.summary",
    descriptionKey: "commands.skills.agents.description",
    children: [
        skillsAgentsListCommand,
        skillsAgentsDisableCommand,
        skillsAgentsEnableCommand,
    ],
};
