import { APP_NAME } from "../application/config/app-config.ts";

export const enMessages = {
    "options.team": "Use this team name for the current invocation",
    "app.description": `${APP_NAME} is OOMOL's CLI toolkit. Everything can be done in the CLI.`,
    "auth.login.openManually": "Open this login URL in your browser:",
    "auth.account.activeAccountMissing":
        "The active account is missing from the auth store.",
    "auth.account.loggedIn": "Logged in to {endpoint} account {name}",
    "auth.envOverride.unsetHint": "Unset OO_API_KEY to manage saved accounts.",
    "auth.login.waiting": "Waiting for the device login to complete...",
    "auth.login.envOverrideHint":
        "Commands keep using the API key from OO_API_KEY, not this account. Unset OO_API_KEY to use the account you just saved.",
    "auth.login.selfHostedConnectorHint":
        "Connector commands keep using your self-hosted connector at {url}. Run `oo connector logout` to switch them back to OOMOL.",
    "auth.login.selfHostedConnectorHintEnv":
        "Connector commands keep using your self-hosted connector at {url} (set via OO_CONNECTOR_URL). Unset that variable to switch them back to OOMOL.",
    "auth.login.teamDefault": "Default team identity: {team}",
    "auth.login.teamOverview":
        "You belong to {count} teams: {teams}. Switch with `oo team use <name>`.",
    "auth.login.teamUnresolved":
        "Could not load your teams, so the default team identity is unchanged. Run `oo team list` to inspect them later.",
    "auth.login.teamDefaultUnresolved":
        "Could not determine your default team, so the default team identity is unchanged. Set one with `oo team use <name>`.",
    "auth.logout.envOverrideNoop":
        "Nothing was logged out: the active credential comes from OO_API_KEY, not from a saved account.",
    "auth.logout.success": "Logged out the current account.",
    "auth.status.accountActive": "active",
    "auth.status.accountId": "Account ID",
    "auth.status.accountsLabel": "Accounts",
    "auth.status.activeAccount": "Active account",
    "auth.status.apiKeyInvalid": "Invalid",
    "auth.status.apiKeyRequestFailed": "Request failed",
    "auth.status.apiKeyRequestFailedSandbox":
        "Request failed (network-restricted sandbox, try requesting elevated permissions)",
    "auth.status.apiKeyStatus": "API key status",
    "auth.status.apiKeyValid": "Valid",
    "auth.status.authFileCorrupt":
        "The auth file at {path} is unreadable; saved accounts are not shown.",
    "auth.status.envOverride": "Logged in to {endpoint} with the API key from OO_API_KEY",
    "auth.status.loggedOut": "Not logged in to any OOMOL account.",
    "auth.status.savedAccountsIgnored":
        "Saved accounts are not in use while OO_API_KEY is set.",
    "auth.status.selfHostedConnector": "Self-hosted connector: {url}",
    "auth.status.selfHostedConnectorSource": "Source",
    "auth.status.selfHostedConnectorToken": "Token configured",
    "auth.status.selfHostedConnectorToken.no": "no",
    "auth.status.selfHostedConnectorToken.yes": "yes",
    "auth.status.team": "Default team",
    "auth.status.teamEnvOverride": "{team} (via {envVar})",
    "auth.status.teamServerDefault": "server default (no saved team)",
    "auth.status.teamBackendDefault": "{team} (server default, no saved team)",
    "auth.switch.envOverrideNoop":
        "Nothing was switched: the active credential comes from OO_API_KEY, not from a saved account.",
    "auth.switch.success": "Switched active account for {endpoint} to {name}",
    "auth.web.doNotShare": "Anyone who opens this URL is signed in to your account. Do not share it.",
    "auth.web.expires": "The URL expires in {seconds} seconds.",
    "auth.web.open": "Open this URL in your browser to sign in to OOMOL:",
    "commands.auth.description": "Manage CLI authentication accounts.",
    "commands.auth.login.description":
        "Log in with an OOMOL account using device login, a session token, or an API key.",
    "commands.auth.login.summary": "Log in with an OOMOL account",
    "commands.auth.logout.description": "Remove the current account from persisted auth data.",
    "commands.auth.logout.summary": "Log out the current account",
    "commands.auth.status.description": "Show saved auth accounts and validate the active API key.",
    "commands.auth.status.summary": "Show auth status",
    "commands.auth.summary": "Manage CLI authentication",
    "commands.auth.switch.description": "Switch to the next saved auth account, or to a specific account with --user.",
    "commands.auth.switch.summary": "Switch to the next auth account",
    "options.auth.switch.user": "Switch to the account whose id or unique name matches the given value",
    "commands.auth.web.description":
        "Create a short-lived URL that signs the current account in to the OOMOL website in a browser.",
    "commands.auth.web.summary": "Create a browser sign-in URL",
    "options.auth.web.redirect":
        "Browser destination after the sign-in completes; an http(s) URL on the account endpoint's domain or a subdomain of it (defaults to the endpoint's console)",
    "commands.checkUpdate.description":
        "Check whether a newer CLI release is available.",
    "commands.checkUpdate.summary": "Check for CLI updates",
    "commands.connector.description":
        "Search connector actions and run authenticated connector operations.",
    "commands.connector.summary": "Manage connector actions",
    "commands.connector.search.description":
        "Search connector actions.",
    "commands.connector.search.summary": "Search connector actions",
    "commands.connector.schema.description":
        "Show the schema contract for one or more connector actions.",
    "commands.connector.schema.refresh.description":
        "Clear all locally cached connector action schemas.",
    "commands.connector.schema.refresh.summary":
        "Clear connector action schema cache",
    "commands.connector.schema.summary": "Show connector action schema",
    "commands.connector.run.description":
        "Validate input data and run one connector action.",
    "commands.connector.run.summary": "Run a connector action",
    "commands.connector.proxy.description":
        "Proxy a provider API request through a connected connector app.",
    "commands.connector.proxy.summary": "Proxy a connector API request",
    "commands.connector.apps.description":
        "List connected connector apps, optionally scoped to one service.",
    "commands.connector.apps.summary": "List connector apps",
    "commands.connector.login.description":
        "Validate and save a self-hosted connector server so connector commands use it instead of the OOMOL-hosted connector.",
    "commands.connector.login.summary": "Connect a self-hosted connector",
    "commands.connector.logout.description":
        "Remove the saved self-hosted connector configuration.",
    "commands.connector.logout.summary": "Disconnect the self-hosted connector",
    "commands.completion.description":
        "Output a shell completion script for a supported shell.",
    "commands.completion.summary": "Generate shell completion scripts",
    "commands.internalCompletion.description":
        "Return dynamic shell completion candidates.",
    "commands.internalCompletion.summary": "Return shell completion candidates",
    "commands.config.description": "Read and update persisted user settings.",
    "commands.config.summary": "Manage persisted configuration",
    "commands.config.get.description": "Read a persisted configuration value.",
    "commands.config.get.summary": "Read a configuration value",
    "commands.config.list.description":
        "Print all persisted configuration values that are currently configured.",
    "commands.config.list.summary": "List configured values",
    "commands.config.path.description":
        "Print the current persisted configuration file path.",
    "commands.config.path.summary": "Show config file path",
    "commands.config.set.description": "Persist a configuration value.",
    "commands.config.set.summary": "Persist a configuration value",
    "commands.config.unset.description": "Remove a persisted configuration value.",
    "commands.config.unset.summary": "Remove a configuration value",
    "commands.telemetry.description":
        "Inspect and update privacy-constrained CLI telemetry settings.",
    "commands.telemetry.summary": "Manage CLI telemetry",
    "commands.telemetry.disable.description":
        "Disable CLI telemetry and synchronously purge pending telemetry events.",
    "commands.telemetry.disable.summary": "Disable CLI telemetry",
    "commands.telemetry.enable.description": "Enable CLI telemetry.",
    "commands.telemetry.enable.summary": "Enable CLI telemetry",
    "commands.telemetry.status.description":
        "Show the effective telemetry state, device id prefix, pending count, and last flush time.",
    "commands.telemetry.status.summary": "Show telemetry status",
    "commands.file.cleanup.description":
        "Delete expired or stale file transfer records.",
    "commands.file.cleanup.summary": "Clean file transfer records",
    "commands.file.description": "Manage temporary file transfers.",
    "commands.file.list.description":
        "List locally recorded temporary file uploads.",
    "commands.file.list.summary": "List uploaded files",
    "commands.file.download.description":
        "Download one file from a URL and save it locally.",
    "commands.file.download.summary": "Download a file from a URL",
    "commands.file.summary": "Manage temporary file transfers",
    "commands.file.upload.description":
        "Upload a file and store the signed download URL locally.",
    "commands.file.upload.summary": "Upload a file",
    "commands.flow.description":
        "Run the Open Flow CLI with all following arguments passed through unchanged.",
    "commands.flow.summary": "Run Open Flow",
    "arguments.flowArgs": "Arguments passed to Open Flow",
    "errors.flow.commandEntryInvalid":
        "The Open Flow command entry at {path} is invalid.",
    "errors.flow.commandEntryLoadFailed":
        "Failed to load the Open Flow command entry at {path}: {message}",
    "errors.flow.serverConfigIncomplete":
        "OO_OPEN_FLOW_URL and OO_OPEN_FLOW_TOKEN must be set together.",
    "errors.flow.serverOriginInvalid":
        "OO_OPEN_FLOW_URL must be an HTTP(S) origin without credentials, a path, query, or fragment.",
    "errors.flow.teamRequired":
        "No team is available to open the Open Flow Workbench for this account. Run `oo login` again, or select one with `oo team use <name>`.",
    "commands.info.description":
        "Print CLI environment details, persisted store paths, and detected skill agents.",
    "commands.info.summary": "Show CLI environment info",
    "commands.install.description":
        "Install one oo-managed CLI release into the local managed runtime.",
    "commands.install.summary": "Install the CLI",
    "commands.llm.config.description":
        "Print the current account's LLM client configuration as JSON.",
    "commands.llm.config.summary": "Show LLM client config",
    "commands.llm.description":
        "Expose LLM client configuration for the current account.",
    "commands.llm.json.description":
        "Call the configured LLM, require structured JSON output, validate it against a JSON Schema, and retry malformed or schema-invalid responses.",
    "commands.llm.json.summary": "Generate validated JSON with the LLM",
    "commands.llm.summary": "Manage LLM client config",
    "commands.help.summary": "Show help for a command",
    "commands.log.description": "Inspect persisted CLI debug logs.",
    "commands.log.summary": "Manage persisted debug logs",
    "commands.log.path.description": "Print the current persisted log directory path.",
    "commands.log.path.summary": "Show log directory path",
    "commands.log.print.description":
        "Print one previous persisted debug log file by index.",
    "commands.log.print.summary": "Print a previous debug log",
    "commands.login.description":
        "Log in with an OOMOL account using device login, a session token, or an API key. Alias for auth login.",
    "commands.login.summary": "Log in with an OOMOL account (alias for auth login)",
    "commands.logout.description":
        "Remove the current account from persisted auth data. Alias for auth logout.",
    "commands.logout.summary":
        "Log out the current account (alias for auth logout)",
    "commands.team.description":
        "List the teams your account can access and manage the default team identity used by team-aware commands (connector, variables, file upload).",
    "commands.team.summary": "Manage team identity",
    "commands.team.list.description":
        "List the teams the active account can authenticate as, marking the current default.",
    "commands.team.list.summary": "List accessible teams",
    "commands.team.current.description":
        "Show the default team identity used by team-aware commands (connector, variables, file upload) when no --team flag is given.",
    "commands.team.current.summary": "Show the default team identity",
    "commands.team.use.description":
        "Set the default team identity used by team-aware commands (connector, variables, file upload), after checking the account can access it.",
    "commands.team.use.summary": "Set the default team identity",
    "commands.search.description":
        "Search connector actions with one free-form query.",
    "commands.search.summary": "Search connector actions",
    "commands.skills.description":
        "Manage local AI agent skills.",
    "commands.skills.summary": "Manage AI agent skills",
    "commands.skills.search.description":
        "Search published skills against the skills search API.",
    "commands.skills.search.summary":
        "Search published skills",
    "commands.skills.info.description":
        "Show bundled, registry, and local skills installed in this environment.",
    "commands.skills.info.summary":
        "Show installed skills",
    "commands.skills.locate.description":
        "Print the local path for an installed skill.",
    "commands.skills.locate.summary": "Locate a skill path",
    "commands.skills.sync.description":
        "Sync oo-managed registry skills through the skills sync API.",
    "commands.skills.sync.summary": "Sync registry skills",
    "commands.skills.sync.upload.description":
        "Upload installed oo-managed registry skills to the skills sync API.",
    "commands.skills.sync.upload.summary": "Upload registry skills",
    "commands.skills.sync.apply.description":
        "Install uploaded oo-managed registry skills into supported local skill directories.",
    "commands.skills.sync.apply.summary": "Apply uploaded registry skills",
    "commands.skills.check.description":
        "Check whether this environment can author local skills for an agent.",
    "commands.skills.check.summary": "Preflight local skill editing",
    "commands.skills.init.description":
        "Initialize a local skill in the selected agent's skill directory.",
    "commands.skills.init.summary": "Initialize a local skill",
    "commands.skills.adopt.description":
        "Turn an existing local workflow directory into an oo-managed local skill.",
    "commands.skills.adopt.summary": "Adopt an existing skill workflow",
    "commands.skills.validate.description":
        "Validate a local skill directory against the generic skill contract.",
    "commands.skills.validate.summary": "Validate a skill directory",
    "commands.skills.publish.description":
        "Convert one skill into an OOMOL package and publish it.",
    "commands.skills.publish.summary": "Publish a skill",
    "commands.skills.share.description":
        "Share a published skill, including private packages through temporary shares.",
    "commands.skills.share.summary": "Share a published skill",
    "commands.skills.install.description":
        "Install bundled or published skills into supported local skill directories.",
    "commands.skills.install.summary": "Install skills",
    "commands.skills.update.description":
        "Update installed oo-managed published skills to the latest available version.",
    "commands.skills.update.summary": "Update oo-managed skills",
    "commands.skills.uninstall.description":
        "Remove oo-managed skills from supported local skill directories. A package name removes every installed skill that belongs to it.",
    "commands.skills.uninstall.summary": "Remove a managed skill",
    "commands.skills.repair.description":
        "Force re-deploy one or more oo-managed skills from their trusted source into one or more agent skill directories.",
    "commands.skills.repair.summary": "Repair installed skills from trusted source",
    "options.skills.repair.skill":
        "Skill name to repair (required, may be repeated)",
    "options.skills.repair.agent":
        "Agent to repair into (may be repeated; defaults to all currently available supported agents)",
    "skills.repair.success":
        "Repaired {skillCount} skill(s) for {agentCount} agent(s).",
    "skills.repair.success.line": "  {name}: {agents}",
    "skills.repair.failure":
        "Failed to repair {count} skill-agent pair(s).",
    "skills.repair.failure.line": "  {name} ({agent}): {reason}",
    "errors.skills.repair.skillRequired":
        "At least one --skill <name> is required.",
    "errors.skills.repair.localUnsupported":
        "Skill {name} is a local skill and is not repairable; local skills are agent-native sources.",
    "errors.skills.repair.partialFailure":
        "{count} skill-agent pair(s) failed to repair.",
    "errors.skills.install.partialFailure":
        "{count} skill operation(s) failed.",
    "errors.skills.uninstall.partialFailure":
        "{count} skill operation(s) failed.",
    "errors.skills.update.partialFailure":
        "{count} skill operation(s) failed.",
    "errors.skills.sync.upload.partialFailure":
        "Skill sync upload failed.",
    "errors.skills.sync.apply.partialFailure":
        "{count} skill operation(s) failed.",
    "errors.skills.repair.sourceNotFound":
        "Managed registry canonical source was not found.",
    "errors.skills.repair.sourceInvalid":
        "Managed registry canonical metadata is missing or not a registry skill.",
    "errors.skills.repair.invalidPath":
        "Target path escapes the managed skills directory.",
    "errors.skills.repair.writeFailed":
        "Failed to write the skill source to the target agent directory.",
    "config.set.success": "Set {key} to {value}.",
    "config.unset.success": "Removed {key}.",
    "telemetry.disable.success": "Telemetry disabled.",
    "telemetry.enable.success": "Telemetry enabled.",
    "telemetry.status.deviceId": "device_id: {value}",
    "telemetry.status.enabled": "enabled: {value}",
    "telemetry.status.lastFlush": "last_flush: {value}",
    "telemetry.status.none": "none",
    "telemetry.status.pending": "pending: {value}",
    "errors.commander.excessArguments": "Too many arguments were provided.",
    "errors.commander.invalidArgument": "Invalid argument: {value}.",
    "errors.commander.missingArgument": "Missing required argument: {value}.",
    "errors.commander.missingMandatoryOptionValue":
        "Missing value for required option: {value}.",
    "errors.commander.optionMissingArgument":
        "Missing value for option: {value}.",
    "errors.commander.suggestion": "Did you mean {value}?",
    "errors.commander.unknownCommand": "Unknown command: {value}.",
    "errors.commander.unknownOption": "Unknown option: {value}.",
    "errors.auth.apiKeyInvalid":
        "The API key is invalid or has expired.",
    "errors.auth.apiKeyRequired":
        "API key must not be empty.",
    "errors.auth.loginInvalidResponse":
        "The auth login service returned an unsupported response body.",
    "errors.auth.loginMethodConflict":
        "Use only one of --api-key or --session-token.",
    "errors.auth.loginRequestError":
        "The auth login request failed: {message}",
    "errors.auth.loginRequestFailed":
        "The auth login request returned HTTP {status}.",
    "errors.auth.loginTimeout":
        "Timed out after {timeout} waiting for the device login to complete.",
    "errors.auth.noSavedAccounts":
        "There are no auth accounts to switch to.",
    "errors.auth.accountSelectorAmbiguous":
        "Multiple saved accounts match {selector}. Use an account ID instead.",
    "errors.auth.accountSelectorNotFound":
        "No saved account matches {selector}. Use an account ID or endpoint/name.",
    "errors.auth.required":
        "You must log in before using this command.",
    "errors.auth.requiredConnectorOnly":
        "Your self-hosted connector only supports connector commands. This command requires an OOMOL account; run `oo auth login` first.",
    "errors.auth.sessionTokenRequired":
        "Session token must not be empty.",
    "errors.auth.switch.userAmbiguous":
        "Multiple saved accounts have the name {value}. Pass --user <account-id> to disambiguate.",
    "errors.auth.switch.userNotFound":
        "No saved account matches {value}.",
    "errors.auth.web.invalidResponse":
        "The session code service returned an unsupported response body.",
    "errors.auth.web.redirectInvalid":
        "The redirect target {value} is not allowed. Use an http(s) URL on {endpoint} or one of its subdomains.",
    "errors.auth.web.requestError":
        "The session code request failed: {message}",
    "errors.auth.web.requestFailed":
        "The session code request returned HTTP {status}.",
    "errors.authStore.invalidToml":
        "The auth file at {path} is not valid TOML.",
    "errors.authStore.invalidSchema":
        "The auth file at {path} has an unsupported shape.",
    "errors.authStore.readFailed":
        "Failed to read the auth file at {path}.",
    "errors.authStore.writeFailed":
        "Failed to write the auth file at {path}.",
    "errors.connector.teamUnsupported":
        "The --team option is not supported by a self-hosted connector.",
    "errors.connector.selfHostedUnreachable":
        "Could not reach the self-hosted connector at {url}. Check that the server is running, or run `oo connector login` to reconfigure it.",
    "errors.connectorLogin.invalidToken":
        "The connector token must not be empty or contain whitespace or control characters.",
    "errors.connectorLogin.invalidUrl":
        "The connector URL {url} is not a valid http(s) URL.",
    "errors.connectorLogin.notConnectorServer":
        "The server at {url} did not return a connector health response.",
    "errors.connectorLogin.unauthorized":
        "The connector server rejected the request (HTTP 401). Create a runtime token at {accessUrl} and try again.",
    "errors.connectorLogin.unexpectedStatus":
        "The connector server at {url} returned HTTP {status}.",
    "errors.connectorLogin.unreachable":
        "Could not reach the connector server at {url}: {message}",
    "errors.connectorStore.invalidToml":
        "The connector file at {path} is not valid TOML.",
    "errors.connectorStore.invalidSchema":
        "The connector file at {path} has an unsupported shape.",
    "errors.connectorStore.readFailed":
        "Failed to read the connector file at {path}.",
    "errors.connectorStore.writeFailed":
        "Failed to write the connector file at {path}.",
    "errors.billing.insufficientCredit":
        "Your OOMOL account balance is insufficient. Recharge before retrying: {url}",
    "errors.shared.invalidFormat":
        "Invalid format: {value}. Use json.",
    "errors.shared.invalidPositiveIntegerOption":
        "Invalid value for {option}: {value}. Use an integer greater than or equal to 1.",
    "errors.shared.networkRestrictedSandboxHint":
        "Current environment may be running in a network-restricted sandbox. Try requesting elevated permissions.",
    "errors.shared.stdinInputConsumed":
        "Only one option can read from stdin with @- in a single command.",
    "errors.shared.stdinInputTty":
        "@- requires piped input; refusing to read from an interactive terminal.",
    "errors.connectorApps.invalidResponse":
        "The connector apps response body is unsupported.",
    "errors.connectorApps.requestError":
        "The connector apps request failed: {message}",
    "errors.connectorApps.requestFailed":
        "The connector apps request returned HTTP {status}.",
    "errors.team.envIdNotAccessible":
        "The team id \"{teamId}\" from OO_TEAM_ID cannot be used: {reason}. Run `oo team list` to see the teams you can use.",
    "errors.team.envNameNotAccessible":
        "The active account cannot access the team \"{team}\" from OO_TEAM_NAME. Run `oo team list` to see the teams you can use.",
    "errors.team.accountDefaultNotAccessible":
        "The saved default team \"{team}\" cannot be used: {reason}. Run `oo team use <name>` to pick another team, or `oo login` to refresh the default.",
    "errors.team.invalidResponse":
        "The team list response body is unsupported.",
    "errors.team.nameEmpty": "The team name must not be empty.",
    "errors.team.notAccessible":
        "The active account cannot access the team \"{team}\". Run `oo team list` to see the teams you can use.",
    "errors.team.requestError": "The team list request failed: {message}",
    "errors.team.requestFailed":
        "The team list request returned HTTP {status}.",
    "errors.team.teamEmpty":
        "The --team value cannot be empty.",
    "errors.connectorMetadata.invalidResponse":
        "The connector action metadata response body is unsupported.",
    "errors.connectorMetadata.requestError":
        "The connector action metadata request failed: {message}",
    "errors.connectorMetadata.requestFailed":
        "The connector action metadata request returned HTTP {status}.",
    "errors.connectorRun.appIdEmpty": "--app-id must not be empty.",
    "errors.connectorRun.actionRequired":
        "The --action option is required.",
    "errors.connectorRun.connectionSelectorConflict": "--app-id cannot be combined with --connection-name.",
    "errors.connectorRun.connectionNameEmpty":
        "The --connection-name value cannot be empty.",
    "errors.connectorRun.dataFilePathRequired":
        "The @data file path cannot be empty.",
    "errors.connectorRun.dataReadFailed":
        "Failed to read input data from {path}: {message}",
    "errors.connectorRun.invalidActionSchema":
        "The connector action input schema is invalid: {message}",
    "errors.connectorRun.invalidDataJson":
        "The --data value is not valid JSON: {message}",
    "errors.connectorRun.invalidFileReference":
        "The file reference at {path} in --data is invalid. Use an object with only a non-empty \"$file\" path, for example {\"$file\": \"./report.pdf\"}.",
    "errors.connectorRun.fileReferenceNotFile":
        "The file reference path {path} is not a regular file.",
    "errors.connectorRun.fileReferenceReadFailed":
        "Failed to read the referenced file {path}: {message}",
    "errors.connectorRun.fileReferenceTooLarge":
        "The referenced file {path} is {size} bytes, which exceeds the 500 MiB limit of {max} bytes.",
    "errors.connectorRun.invalidPayload":
        "The connector action input payload is invalid: {message}",
    "errors.connectorRun.invalidResponse":
        "The connector action run response body is unsupported.",
    "errors.connectorRun.asyncFailed":
        "The async connector action failed with state {state}.",
    "errors.connectorRun.asyncHandleMissing":
        "The async connector action submit response is missing handle field {field}.",
    "errors.connectorRun.asyncResultMissing":
        "The async connector action poll response is missing result field {field}.",
    "errors.connectorRun.asyncStateMissing":
        "The async connector action poll response is missing state field {field}.",
    "errors.connectorRun.asyncTimedOut":
        "Timed out waiting for async connector action {action}.",
    "errors.connectorRun.asyncUnknownState":
        "The async connector action returned unsupported state {state}.",
    "errors.connectorRun.requestError":
        "The connector action run request failed: {message}",
    "errors.connectorRun.approvalRequired":
        "Action {action} was not executed (HTTP {status}, errorCode: {errorCode}). The policy for this action requires the user to confirm it before it runs. Show the user this operation and its key parameters and ask for confirmation. Retry the same action with the same key parameters and --approval only after the user confirms, or when the user has explicitly said this action needs no confirmation; ask again if any key parameter changes. The original request to perform the action does not count as confirmation.",
    "errors.connectorRun.asyncApprovalRequired":
        "Task submission succeeded, but this result query for {action} was not executed (HTTP {status}, errorCode: {errorCode}). Ask the user to confirm this result query, unless the user has explicitly said it needs no confirmation. After the user confirms, resume the result action with --wait and --approval using the same team, connection and recovery input. Do not resubmit the task.\nRecovery JSON:\n{recovery}",
    "errors.connectorRun.requestFailed":
        "Connector action {action} returned HTTP {status}.",
    "errors.connectorRun.requestFailedWithBody":
        "Connector action {action} returned HTTP {status}: {body}",
    "errors.connectorRun.requestFailedWithCode":
        "Connector action {action} returned HTTP {status} (errorCode: {errorCode}).",
    "errors.connectorRun.requestFailedWithMessage":
        "Connector action {action} returned HTTP {status}: {message}",
    "errors.connectorRun.requestFailedWithMessageAndCode":
        "Connector action {action} returned HTTP {status} (errorCode: {errorCode}): {message}",
    "errors.connectorRun.waitUnsupported":
        "The --wait option is only supported for connector actions with an async result lifecycle.",
    "errors.connectorRun.waitModeConflict":
        "Use either --wait or --wait-result, not both.",
    "errors.connectorRun.waitResultActionUnsupported":
        "The result action {action} configured for --wait-result must declare an async result lifecycle.",
    "errors.connectorRun.waitResultUnsupported":
        "The --wait-result option is only supported for connector actions with an async submit lifecycle.",
    "errors.connectorProxy.dataConflict":
        "Use either --data or the split proxy request options, not both.",
    "errors.connectorProxy.dataFilePathRequired":
        "The @data file path cannot be empty.",
    "errors.connectorProxy.dataReadFailed":
        "Failed to read proxy request data from {path}: {message}",
    "errors.connectorProxy.endpointRequired":
        "The --endpoint option is required when --data is omitted.",
    "errors.connectorProxy.invalidBodyJson":
        "The --body value is not valid JSON: {message}",
    "errors.connectorProxy.invalidDataJson":
        "The --data value is not valid JSON: {message}",
    "errors.connectorProxy.invalidHeadersJson":
        "The --headers value is not valid JSON: {message}",
    "errors.connectorProxy.invalidPayload":
        "The connector proxy request payload is invalid: {message}",
    "errors.connectorProxy.invalidQueryJson":
        "The --query value is not valid JSON: {message}",
    "errors.connectorProxy.invalidResponse":
        "The connector proxy response body is unsupported.",
    "errors.connectorProxy.requestError":
        "The connector proxy request failed: {message}",
    "errors.connectorProxy.requestFailed":
        "Connector proxy service {service} returned HTTP {status}.",
    "errors.connectorProxy.requestFailedWithBody":
        "Connector proxy service {service} returned HTTP {status}: {body}",
    "errors.connectorProxy.requestFailedWithCode":
        "Connector proxy service {service} returned HTTP {status} (errorCode: {errorCode}).",
    "errors.connectorProxy.requestFailedWithMessage":
        "Connector proxy service {service} returned HTTP {status}: {message}",
    "errors.connectorProxy.requestFailedWithMessageAndCode":
        "Connector proxy service {service} returned HTTP {status} (errorCode: {errorCode}): {message}",
    "errors.connectorSchema.actionIdRequired":
        "Provide at least one action id in the form <service>.<action>.",
    "errors.connectorSchema.invalidActionId":
        "Invalid action id \"{actionId}\". Use the form <service>.<action>, for example cal.create_schedule.",
    "errors.connectorSchema.legacyActionSingleService":
        "The --action option accepts exactly one bare service name. To look up one or more actions by identifier, omit --action and pass <service>.<action> arguments instead.",
    "errors.connectorSearch.teamConflict": "--all-teams cannot be combined with --team.",
    "errors.connectorSearch.allTeamsUnsupported": "--all-teams requires the OOMOL-hosted connector and a user identity.",
    "errors.connectorSearch.invalidResponse":
        "The connector action search response body is unsupported.",
    "errors.connectorSearch.requestError":
        "The connector action search request failed: {message}",
    "errors.connectorSearch.requestFailed":
        "The connector action search request returned HTTP {status}.",
    "errors.llmJson.authFailed":
        "The LLM request returned HTTP {status}. Check the current account credentials.",
    "errors.llmJson.endpointNotFound":
        "The LLM chat completions endpoint returned HTTP {status}. Use the normalized endpoint from oo llm config.",
    "errors.llmJson.inputFilePathRequired":
        "The @input file path cannot be empty.",
    "errors.llmJson.inputReadFailed":
        "Failed to read input from {path}: {message}",
    "errors.llmJson.invalidInputJson":
        "The --input value is not valid JSON: {message}",
    "errors.llmJson.invalidMaxRetries":
        "Invalid value for {option}: {value}. Use an integer between 0 and {max}.",
    "errors.llmJson.invalidResponse":
        "The LLM response body is unsupported.",
    "errors.llmJson.invalidSchema":
        "The response JSON Schema is invalid: {message}",
    "errors.llmJson.invalidSchemaJson":
        "The --schema value is not valid JSON: {message}",
    "errors.llmJson.rateLimited":
        "The LLM request returned HTTP {status}. Retry later or reduce request frequency.",
    "errors.llmJson.requestError":
        "The LLM request failed: {message}",
    "errors.llmJson.requestFailed":
        "The LLM request returned HTTP {status}.",
    "errors.llmJson.schemaFilePathRequired":
        "The @schema file path cannot be empty.",
    "errors.llmJson.schemaReadFailed":
        "Failed to read schema from {path}: {message}",
    "errors.llmJson.schemaRequired":
        "The --schema option is required.",
    "errors.llmJson.systemFilePathRequired":
        "The @system file path cannot be empty.",
    "errors.llmJson.systemReadFailed":
        "Failed to read system prompt from {path}: {message}",
    "errors.llmJson.unsupportedRootSchema":
        "The response JSON Schema root type must be object for this endpoint.",
    "errors.llmJson.validationFailed":
        "The LLM did not return valid JSON matching the schema after retries: {message}",
    "errors.completion.invalidShell":
        "Unsupported shell: {value}. Use bash, zsh, or fish.",
    "errors.checkUpdate.failed": "Failed to check for CLI updates.",
    "errors.config.invalidKey": "Invalid config key: {value}.",
    "errors.config.invalidLangValue":
        "Invalid lang value: {value}. Use en or zh.",
    "errors.config.invalidFileDownloadOutDirValue":
        "Invalid file.download.out_dir value: {value}. Use a non-empty path.",
    "errors.config.invalidTelemetryEnabledValue":
        "Invalid telemetry.enabled value: {value}. Use true or false.",
    "errors.config.invalidBundledSkillAutoSyncValue":
        "Invalid skills.bundled.auto_sync value: {value}. Use true or false.",
    "errors.skills.invalidPath":
        "Skill name {name} resolves outside the local skill directories.",
    "errors.skills.init.invalidIcon":
        "Invalid value for --icon. Use a non-empty icon reference.",
    "errors.skills.init.agentRequired":
        "Missing required --agent. Choose {agents}.",
    "errors.skills.init.invalidAgent":
        "Unsupported skill agent: {value}. Use {agents}.",
    "errors.skills.init.invalidTitle":
        "Invalid value for --title. Use a non-empty display title.",
    "errors.skills.init.descriptionRequired":
        "Missing required --description. Provide a concise trigger description for the generated skill.",
    "errors.skills.init.invalidName":
        "Invalid skill name: {value}. Use a name that can be normalized to lowercase hyphen-case.",
    "errors.skills.init.nameConflict":
        "Skill name {name} is already used at {path}. To turn that directory into an oo-managed local skill, use oo skills adopt.",
    "errors.skills.adopt.foreignMetadata":
        "Cannot adopt skill at {path} because its .oo-metadata.json belongs to another oo-managed skill or is invalid.",
    "errors.skills.adopt.invalidAgent":
        "Unsupported skill agent: {value}. Use {agents}.",
    "errors.skills.adopt.invalidDescription":
        "Invalid value for --description. Use a non-empty trigger description for the adopted skill.",
    "errors.skills.adopt.invalidName":
        "Invalid skill name: {value}. Use --name with a value that can be normalized to lowercase hyphen-case.",
    "errors.skills.adopt.invalidSkillMarkdown":
        "Cannot adopt the existing SKILL.md because its frontmatter is invalid YAML.",
    "errors.skills.adopt.pathMissing":
        "Cannot adopt missing directory {path}.",
    "errors.skills.adopt.pathNotDirectory":
        "Cannot adopt {path} because it is not a directory.",
    "errors.skills.check.agentRequired":
        "Missing required --agent. Choose {agents}.",
    "errors.skills.check.invalidAgent":
        "Unsupported skill agent: {value}. Use {agents}.",
    "errors.skills.publish.invalidPackageMetadata":
        "Invalid skill package metadata: {message}",
    "errors.skills.locate.invalidAgent":
        "Unsupported skill agent: {value}. Use {agents}.",
    "errors.skills.locate.ambiguous":
        "Skill {name} matches multiple local paths. Pass --agent or publish one path directly:\n{paths}",
    "errors.skills.locate.invalidSkillId":
        "Invalid skill id {name}. Pass a skill id to locate, or pass a path directly to oo skills publish.",
    "errors.skills.locate.notFound":
        "Cannot find skill {name} in installed skill paths.",
    "errors.skills.publish.invalidSkillFile":
        "Cannot publish the skill at {path}: {message}",
    "errors.skills.publish.invalidOwnershipMetadata":
        "Cannot publish the skill because its oo metadata file at {path} is invalid.",
    "errors.skills.publish.invalidVisibility":
        "Invalid skill publish visibility: {value}. Use private or public.",
    "errors.skills.publish.bundledSkill":
        "Bundled skill {name} cannot be published directly because it is managed by the oo CLI release. Create a local skill before publishing.",
    "errors.skills.publish.envApiKeyPackageName":
        "Publishing with OO_API_KEY requires an explicit scoped package name. Add a `packageName` (for example `@scope/name`) to the skill's frontmatter.",
    "errors.skills.share.localSkillAmbiguous":
        "Local skill {name} exists in multiple local sources ({agents}). Pass --agent to choose which agent-native skill to share.",
    "errors.skills.publish.registryPackageConfirmationRequired":
        "Skill {name} is installed from {packageName}. Run in an interactive terminal to confirm publishing it as {targetPackageName}.",
    "errors.skills.publish.registryPackageMismatch":
        "Publishing skill {name} as {targetPackageName} was cancelled because it is installed from {packageName}.",
    "errors.skills.publish.remotePackageHasBlocks":
        "Publishing skill {name} as {packageName} was cancelled because remote package {packageName}@{version} contains blocks.",
    "errors.skills.publish.remotePackageHasBlocksConfirmationRequired":
        "Remote package {packageName}@{version} contains blocks. Run in an interactive terminal to confirm publishing skill {name} as {packageName}.",
    "errors.skills.publish.remotePackageInvalidVersion":
        "Cannot publish skill {name} as {packageName}: remote package {packageName}@{version} has an invalid semver version.",
    "errors.skills.publish.requestError":
        "The skill package publish request failed: {message}",
    "errors.skills.publish.requestFailed":
        "The skill package publish request returned HTTP {status}: {message}",
    "errors.skills.publish.skillNotFound":
        "Cannot find a skill directory or SKILL.md at {name}. Use oo skills locate <skill-id> to resolve an installed skill path.",
    "errors.skills.publish.visibilityRequired":
        "Package {packageName} does not have an existing visibility to preserve. Run in an interactive terminal or pass --visibility private or --visibility public.",
    "errors.skills.list.invalidAgent":
        "Unsupported skill agent: {value}. Use {agents}.",
    "errors.skills.uninstall.invalidAgent":
        "Unsupported skill agent: {value}. Use {agents}.",
    "errors.skills.share.cancelled":
        "Share cancelled for skill {name}.",
    "errors.skills.share.confirmationRequired":
        "Confirm the skill before sharing. Run again with -y to share skill {name} from package {packageName}.",
    "errors.skills.share.invalidNumberOption":
        "Invalid value for {option}: {value}. Use a number.",
    "errors.skills.share.invalidResponse":
        "The skill package share response was invalid.",
    "errors.skills.share.notPublished":
        "Package or skill {name} is not published yet.",
    "errors.skills.share.referenceRequired":
        "Provide a skill id, package name, or skill directory path to share.",
    "errors.skills.share.requestError":
        "The skill package share request failed: {message}",
    "errors.skills.share.requestFailed":
        "The skill package share request returned HTTP {status}.",
    "errors.fileDownload.downloadFailed":
        "Failed to download the file at {path}: {message}",
    "errors.fileDownload.invalidExt":
        "Invalid value for --ext: {value}. Use a non-empty extension without path separators.",
    "errors.fileDownload.invalidName":
        "Invalid value for --name: {value}. Use a non-empty file name without path separators.",
    "errors.fileDownload.invalidUrl":
        "Invalid URL: {value}. Use an http or https URL.",
    "errors.fileDownload.outDirCreateFailed":
        "Failed to prepare the output directory {path}: {message}",
    "errors.fileDownload.outDirNotDirectory":
        "The output path {path} exists but is not a directory.",
    "errors.fileDownload.requestError":
        "The download request failed: {message}",
    "errors.fileDownload.requestFailed":
        "The download request returned HTTP {status}.",
    "errors.fileList.invalidStatus":
        "Invalid status: {value}. Use active or expired.",
    "errors.fileUpload.invalidRegion":
        "Invalid region: {value}. Use global or cn.",
    "errors.fileUpload.invalidResponse":
        "The file upload service returned an unsupported response body.",
    "errors.fileUpload.pathNotFile":
        "The path {path} is not a regular file.",
    "errors.fileUpload.readFailed":
        "Failed to read file metadata from {path}: {message}",
    "errors.fileUpload.requestError":
        "The file upload request failed: {message}",
    "errors.fileUpload.requestFailed":
        "The file upload request returned HTTP {status}.",
    "errors.fileUpload.tooLarge":
        "The file at {path} is {size} bytes, which exceeds the 500 MiB limit of {max} bytes.",
    "errors.lang.invalidFlag":
        "Invalid value for --lang: {value}. Use en or zh.",
    "errors.skillsSearch.invalidResponse":
        "The skills search service returned an unsupported response body.",
    "errors.skillsSearch.requestError":
        "The skills search request failed: {message}",
    "errors.skillsSearch.requestFailed":
        "The skills search request returned HTTP {status}.",
    "errors.packageInfo.invalidPackageSpecifier":
        "Invalid package specifier: {value}.",
    "errors.packageInfo.invalidResponse":
        "The package info service returned an unsupported response body.",
    "errors.packageInfo.requestError":
        "The package info request failed: {message}",
    "errors.packageInfo.requestFailed":
        "The package info request returned HTTP {status}.",
    "errors.skills.agentNotInstalled":
        "{agentName} is not installed. Expected the {agentName} home directory at {path}.",
    "errors.skills.noSupportedBundledSkillHosts":
        "No supported skill host is installed. Expected one of: {paths}.",
    "errors.skills.install.agentFormatRequiresOutDir":
        "--agent-format can only be used together with --out-dir.",
    "errors.skills.install.confirmationRequired":
        "Skill {name} already exists and requires interactive confirmation.",
    "errors.skills.install.invalidOutDir":
        "--out-dir requires a non-empty directory path.",
    "errors.skills.install.invalidAgentFormat":
        "Unsupported agent format: {value}. Use {agents}.",
    "errors.skills.install.invalidArchive":
        "Downloaded package archive does not contain a valid skill directory for {name}.",
    "errors.skills.install.invalidPackageInfo":
        "The skills install package info service returned an unsupported response body.",
    "errors.skills.install.invalidPackageSpecifier":
        "Invalid skills package specifier: {value}.",
    "errors.skills.install.noPublishedSkills":
        "Package {packageName} does not publish any skills.",
    "errors.skills.list.invalidSource":
        "Invalid source: {value}. Use bundled, registry, or local.",
    "errors.skills.sync.invalidResponse":
        "The skills sync service returned an unsupported response body.",
    "errors.skills.sync.invalidSource":
        "Invalid sync source: {value}. Use registry.",
    "errors.skills.sync.requestError":
        "The skills sync request failed: {message}",
    "errors.skills.sync.requestFailed":
        "The skills sync request returned HTTP {status}.",
    "errors.skills.install.packageDownloadError":
        "The skills package download failed: {message}",
    "errors.skills.install.packageDownloadFailed":
        "The skills package download returned HTTP {status}.",
    "errors.skills.install.packageInfoRequestError":
        "The skills install package info request failed: {message}",
    "errors.skills.install.packageInfoRequestFailed":
        "The skills install package info request returned HTTP {status}.",
    "errors.skills.install.skillNotFound":
        "Skill {name} was not found in package {packageName}.",
    "errors.skills.skillFilterNoMatch":
        "None of the requested skills exist. Available skills: {skills}.",
    "errors.skills.update.bundledUnsupported":
        "Bundled skill {name} is managed by oo and cannot be updated with skills update. Use oo skills add {name} instead.",
    "errors.skills.update.packageNotInstalled":
        "No installed oo-managed skill belongs to package {packageName}.",
    "errors.skills.uninstall.packageNotInstalled":
        "No installed oo-managed skill belongs to {name}.",
    "errors.skills.nameConflict":
        "Skill name {name} is already used by a non-OOMOL skill at {path}.",
    "errors.skills.storageConflict":
        "Bundled skill storage for {name} is already occupied by non-OOMOL content at {path}.",
    "errors.skills.notInstalled":
        "Skill {name} is not installed at {path}.",
    "errors.skills.notManaged":
        "{name} is not managed by oo and cannot be removed.",
    "errors.skills.check.storageNotWritable":
        "Local skill storage at {path} is not writable: {message}",
    "errors.skills.validate.failed":
        "Skill validation failed: {message}",
    "errors.store.invalidToml":
        "The settings file at {path} is not valid TOML.",
    "errors.store.invalidSchema":
        "The settings file at {path} has an unsupported shape.",
    "errors.store.readFailed":
        "Failed to read the settings file at {path}.",
    "errors.store.writeFailed":
        "Failed to write the settings file at {path}.",
    "errors.selfUpdate.disabledByEnv":
        "Self-update is disabled by the OO_NO_SELF_UPDATE environment variable.",
    "errors.selfUpdate.downloadError":
        "Failed to download the target CLI release: {message}",
    "errors.selfUpdate.downloadFailed":
        "The CLI download request returned HTTP {status}.",
    "errors.selfUpdate.downloadStalled":
        "The download stopped making progress after several retries. Please try again later.",
    "errors.selfUpdate.downloadTimedOut":
        "Timed out while downloading the target CLI release.",
    "errors.selfUpdate.invalidTargetVersion":
        "Invalid target CLI version: {version}. Use a semver version.",
    "errors.selfUpdate.latestVersionUnavailable":
        "Failed to resolve the latest CLI release version.",
    "errors.selfUpdate.unsupportedPlatform":
        "Self-update is not supported on {platform}/{arch}.",
    "errors.selfUpdate.verifyEntrypointInvalid":
        "The installed CLI entrypoint at {path} is invalid.",
    "errors.selfUpdate.verifyEntrypointMissing":
        "The installed CLI entrypoint at {path} is missing.",
    "errors.selfUpdate.verifyTargetMissing":
        "The installed CLI version file at {path} is missing.",
    "errors.unexpected": "Unexpected error: {message}",
    "errors.log.invalidIndex":
        "Invalid log index: {value}. Use an integer greater than or equal to 1.",
    "log.print.missing": "No debug log was found for index {index}.",
    "info.section.cli": "CLI",
    "info.section.agents": "Agents",
    "info.section.features": "Features",
    "info.cli.version": "Version",
    "info.cli.platform": "Platform",
    "info.cli.arch": "Architecture",
    "info.cli.storeDir": "Store directory",
    "info.cli.logDir": "Log directory",
    "info.cli.authFile": "Auth file",
    "info.cli.settingsFile": "Settings file",
    "info.agents.empty": "No supported skill agents detected.",
    "info.agents.skillDir": "Skill directory",
    "info.agents.status.available": "available",
    "info.agents.status.no_skills": "no skills",
    "info.agents.status.not_installed": "not installed",
    "info.features.empty": "No optional features enabled.",
    "checkUpdate.unavailable":
        "Unable to check for updates right now. Please try again later.",
    "checkUpdate.upToDate": "Already up to date at {version}.",
    "checkUpdate.unsupportedVersion":
        "Current version {version} does not support update checks.",
    "update.available.message":
        "Update available {currentVersion} → {latestVersion}",
    "update.available.command":
        "Run {command} to update",
    "commands.update.description":
        "Update the managed CLI install to the latest published release.",
    "commands.update.summary": "Update the CLI",
    "commands.uninstall.description":
        "Uninstall the CLI runtime and its built-in skills. Use --purge to also remove user data and all oo-managed registry skills.",
    "commands.uninstall.summary": "Uninstall the CLI",
    "options.uninstall.yes": "Skip the confirmation prompt (required in non-interactive terminals)",
    "options.uninstall.dryRun": "Print what would be removed without deleting anything",
    "options.uninstall.purge":
        "Also remove user data (auth, settings, cache, logs, telemetry) and all oo-managed registry skills",
    "uninstall.plan.header": "oo uninstall plan",
    "uninstall.plan.removeRuntime": "Runtime to remove:",
    "uninstall.plan.removeSkills": "Skills to remove:",
    "uninstall.plan.removeData": "User data to remove:",
    "uninstall.plan.deferred": "Removed after this process exits:",
    "uninstall.plan.retained": "Retained:",
    "uninstall.plan.retainedSkill.registry": "  registry skill: {path}",
    "uninstall.plan.retainedSkill.local": "  local skill: {path}",
    "uninstall.plan.retainedSkill.unmanaged": "  unmanaged: {path}",
    "uninstall.plan.item": "  {label}: {path}",
    "uninstall.plan.nothing": "Nothing to remove.",
    "uninstall.confirm.prompt":
        "This will uninstall oo and remove the listed items. Continue? [y/N] ",
    "uninstall.confirm.purgePrompt":
        "This will uninstall oo and PERMANENTLY delete your auth, settings, and oo-managed registry skills. Continue? [y/N] ",
    "uninstall.confirm.invalid": "Please answer y or n.",
    "uninstall.confirm.cancelled": "Uninstall cancelled.",
    "uninstall.error.confirmationRequired":
        "Refusing to uninstall without confirmation. Re-run with --yes in a non-interactive terminal.",
    "uninstall.busy":
        "Another oo process (pid {pid}) is still running. Close it and retry.",
    "uninstall.partialFailure":
        "Uninstall could not remove {count} path(s). Check permissions and retry.",
    "uninstall.success": "oo has been uninstalled.",
    "uninstall.success.scheduled":
        "oo runtime cleanup scheduled; the executable is removed once this process exits.",
    "uninstall.packageManager":
        "oo was installed with {method}. Removed oo-managed skills; remove the binary with: {command}",
    "uninstall.unknown":
        "Cannot locate a managed oo install for the current executable. Removed oo-managed skills only; remove the binary manually.",
    "commands.skills.checkUpdate.description":
        "Check for available updates for installed registry skills without downloading or modifying them.",
    "commands.skills.checkUpdate.summary":
        "Check registry skills for updates",
    "skills.checkUpdate.allCurrent":
        "All checked registry skills are up to date.",
    "skills.checkUpdate.summary":
        "{updates} update(s) available, {repairs} repair(s) required, {current} up-to-date, {failed} failed.",
    "skills.checkUpdate.updatesHeader": "Updates:",
    "skills.checkUpdate.updatesLine":
        "  {skillId}  {packageName}  {currentVersion} -> {latestVersion}",
    "skills.checkUpdate.repairsHeader": "Repairs:",
    "skills.checkUpdate.repairsLine":
        "  {skillId}  {packageName}  {currentVersion}",
    "skills.checkUpdate.failuresHeader": "Failures:",
    "skills.checkUpdate.failuresLine":
        "  {skillId}: {message}",
    "commands.skills.agents.description":
        "Choose which agents oo adds skills to. By default that is every supported agent whose home directory exists.",
    "commands.skills.agents.summary": "Choose which agents receive skills",
    "commands.skills.agents.list.description":
        "List the supported agents and whether oo adds skills to them.",
    "commands.skills.agents.list.summary": "List agents that receive skills",
    "commands.skills.agents.disable.description":
        "Stop adding skills to the given agents and remove the bundled and registry skills oo added to them. Local skills created in those agents are kept.",
    "commands.skills.agents.disable.summary": "Stop adding skills to agents",
    "commands.skills.agents.enable.description":
        "Add skills to the given agents again, starting now.",
    "commands.skills.agents.enable.summary": "Add skills to agents again",
    "arguments.skills.agents.disable.agents": "Agent(s) to stop adding skills to",
    "arguments.skills.agents.enable.agents": "Agent(s) to add skills to again",
    "errors.skills.agents.missingAgent":
        "Pass at least one agent. Supported agents: {agents}.",
    "errors.skills.agents.invalidAgent":
        "Unsupported skill agent: {value}. Use {agents}.",
    "errors.skills.agents.universalRequired":
        "The universal agent cannot be disabled: other agents link to the skills in ~/.agents/skills.",
    "errors.skills.agents.disableFailed":
        "Saved the setting, but could not remove: {targets}. Run `oo skills agents disable {agents}` again to finish.",
    "errors.skills.agents.enableFailed":
        "Saved the setting, but could not add: {targets}. Run `oo skills agents enable {agents}` again to finish.",
    "skills.agents.disable.success": "oo no longer adds skills to: {agents}",
    "skills.agents.disable.line": "  {agent}: removed {count} skill(s)",
    "skills.agents.disable.notInstalled": "  {agent}: not installed, nothing to remove",
    "skills.agents.disable.sharedDirectory":
        "  {agent}: kept its skills, because an enabled agent uses the same skill directory",
    "skills.agents.enable.success": "oo adds skills again to: {agents}",
    "skills.agents.enable.line": "  {agent}: {count} skill(s) available",
    "skills.agents.enable.notInstalled":
        "  {agent}: not installed, skills are added once it is",
    "skills.agents.enable.skipped":
        "  {agent}: skipped {count} skill(s) whose name is already in use: {skills}",
    "skills.agents.list.line": "{agent} ({id}): {state}",
    "skills.agents.list.lineNotInstalled": "{agent} ({id}): {state}, not installed",
    "skills.agents.state.disabled": "disabled",
    "skills.agents.state.enabled": "enabled",
    "commands.skills.autoTrigger.description":
        "Control whether agents may load a bundled skill on their own. Turning auto-trigger off leaves the skill installed and invocable by name, and republishes the bundled skills so the change reaches every agent.",
    "commands.skills.autoTrigger.summary": "Control bundled skill auto-trigger",
    "commands.skills.autoTrigger.off.description":
        "Make the given bundled skills manual-only, or use --all to make every bundled skill manual-only, including ones added by later releases.",
    "commands.skills.autoTrigger.off.summary": "Turn auto-trigger off",
    "commands.skills.autoTrigger.on.description":
        "Let agents load the given bundled skills on their own again, or use --all to restore the default for every bundled skill.",
    "commands.skills.autoTrigger.on.summary": "Turn auto-trigger on",
    "commands.skills.autoTrigger.status.description":
        "Show the auto-trigger state of every bundled skill.",
    "commands.skills.autoTrigger.status.summary": "Show auto-trigger state",
    "arguments.skills.autoTrigger.off.skillName":
        "Bundled skill name(s) to make manual-only",
    "arguments.skills.autoTrigger.on.skillName":
        "Bundled skill name(s) to allow auto-trigger for again",
    "options.skills.autoTrigger.off.all":
        "Make every bundled skill manual-only instead of specific skills",
    "options.skills.autoTrigger.on.all":
        "Restore the default for every bundled skill instead of specific skills",
    "errors.skills.autoTrigger.conflictingScope":
        "Pass bundled skill names or --all, not both.",
    "errors.skills.autoTrigger.missingScope":
        "Pass at least one bundled skill name, or --all.",
    "errors.skills.autoTrigger.unknownSkill":
        "Unknown bundled skill: {value}. Supported skills: {skills}.",
    "errors.skills.autoTrigger.publishFailed":
        "Saved the setting, but {count} skill target(s) could not be republished: {targets}. Run `oo skills repair {repairArguments}` to finish applying it.",
    "skills.autoTrigger.off.success.all":
        "Every bundled skill is now manual-only.",
    "skills.autoTrigger.off.success.skills":
        "{count} bundled skill(s) are now manual-only: {skills}",
    "skills.autoTrigger.on.success.all":
        "Every bundled skill can auto-trigger again.",
    "skills.autoTrigger.on.success.skills":
        "{count} bundled skill(s) can auto-trigger again: {skills}",
    "skills.autoTrigger.standingPolicyNote":
        "  Note: every bundled skill stays manual-only until `oo skills auto-trigger on --all` lifts the standing policy.",
    "skills.autoTrigger.publishedLine":
        "  republished {count} skill target(s) across {agents} agent(s)",
    "skills.autoTrigger.skippedLine":
        "  skipped {count} target(s) not managed by oo: {targets}",
    "skills.autoTrigger.status.headerAll":
        "Auto-trigger is off for every bundled skill.",
    "skills.autoTrigger.status.headerSkills":
        "Auto-trigger is off for {count} bundled skill(s).",
    "skills.autoTrigger.status.headerDefault":
        "Auto-trigger is on for every bundled skill.",
    "skills.autoTrigger.status.line": "  {name}: {state}",
    "skills.autoTrigger.state.all": "manual (all)",
    "skills.autoTrigger.state.default": "auto",
    "skills.autoTrigger.state.skill": "manual",
    "commands.skills.recommend.description":
        "Plan end-of-session skill suggestions for the bundled oo skill and manage which packages are never suggested.",
    "commands.skills.recommend.summary": "Manage skill suggestions",
    "commands.skills.recommend.plan.description":
        "Given the connector services used this session, derive each oo-<service> skill package, confirm it is published, and report which to install or update — skipping packages that are already current, unpublished, dismissed, or globally muted.",
    "commands.skills.recommend.plan.summary": "Plan skill suggestions",
    "commands.skills.recommend.mute.description":
        "Stop suggesting the given packages, or use --all to stop every skill suggestion.",
    "commands.skills.recommend.mute.summary": "Mute skill suggestions",
    "commands.skills.recommend.unmute.description":
        "Resume suggesting the given packages, or use --all to clear the global mute.",
    "commands.skills.recommend.unmute.summary": "Unmute skill suggestions",
    "arguments.skills.recommend.connectorService":
        "Connector service(s) used this session (the `service` field from oo search); each maps to one oo-<service> skill package",
    "arguments.skills.recommend.mute.packageName":
        "Package name(s) to stop suggesting",
    "arguments.skills.recommend.unmute.packageName":
        "Package name(s) to resume suggesting",
    "options.skills.recommend.plan.force":
        "Surface suggestions even when they were already suggested recently this session",
    "options.skills.recommend.mute.all":
        "Mute every skill suggestion instead of specific packages",
    "options.skills.recommend.unmute.all":
        "Clear the global mute instead of specific packages",
    "errors.skills.recommend.conflictingScope":
        "Pass package names or --all, not both.",
    "errors.skills.recommend.missingScope":
        "Pass at least one package name, or --all.",
    "skills.recommend.plan.muted":
        "Skill suggestions are muted.",
    "skills.recommend.plan.none":
        "No skill suggestions.",
    "skills.recommend.plan.header": "Suggested skills:",
    "skills.recommend.plan.installLine": "  install {packageName}",
    "skills.recommend.plan.updateLine":
        "  update {packageName}  {currentVersion} -> {latestVersion}",
    "skills.recommend.mute.success.all":
        "Muted every skill suggestion.",
    "skills.recommend.mute.success.packages":
        "Will no longer suggest {count} package(s): {packages}",
    "skills.recommend.unmute.success.all":
        "Cleared the global skill suggestion mute.",
    "skills.recommend.unmute.success.packages":
        "Will suggest {count} package(s) again: {packages}",
    "commands.version.description":
        "Print the CLI version. Use --json for a stable machine-readable payload.",
    "commands.version.summary": "Print the CLI version",
    "help.arguments": "Arguments:",
    "help.commands": "Commands:",
    "help.extra.choices": "choices",
    "help.globalOptions": "Global Options:",
    "help.options": "Options:",
    "help.appDescription.colored":
        "{appName} is {companyName}'s CLI toolkit. Everything can be done in the CLI.",
    "help.usage": "Usage:",
    "arguments.install.version":
        "Specify the target CLI version to install",
    "options.action": "Specify the target action name",
    "options.data": "Provide JSON input values or @path to a JSON file",
    "options.dryRun": "Validate the request without creating a task",
    "options.connectorRunApproval": "Declare that the user confirmed this action",
    "options.connectorRunWait":
        "Poll until an async result action reaches a terminal state",
    "options.connectorRunWaitResult":
        "Submit an async action and wait for its result action",
    "options.connectorRunAppId": "Run with the exact app ID returned by search; conflicts with --connection-name",
    "options.connectorRunConnectionName":
        "Run the action with the connector app connection name",
    "options.connectorAppsTeam":
        "List connected apps under the given team identity",
    "options.searchAllTeams": "Search all your teams (ignores the current team; conflicts with --team; hosted only)",
    "connector.search.text.team": "Team",
    "connector.search.text.appId": "App ID",
    "options.searchTeam":
        "Report each action's authenticated status under the given team identity",
    "options.connectorRunTeam":
        "Run the action under the given team identity",
    "options.fileUploadTeam":
        "Upload the file under the given team identity",
    "options.fileUploadRegion":
        "Target upload storage region (global or cn)",
    "options.connectorLoginToken":
        "Runtime API token for the self-hosted connector (created on the server's /access page)",
    "options.connectorProxyBody":
        "Specify the upstream request body as JSON",
    "options.connectorProxyConnectionName":
        "Run the proxy request with the connector app connection name",
    "options.connectorProxyData":
        "Provide the full proxy request as JSON or @path to a JSON file",
    "options.connectorProxyEndpoint":
        "Specify the upstream endpoint path or allowed absolute HTTPS URL",
    "options.connectorProxyHeaders":
        "Specify non-authentication upstream headers as a JSON object",
    "options.connectorProxyMethod":
        "Specify the upstream HTTP method (default: GET)",
    "options.connectorProxyTeam":
        "Run the proxy request under the given team identity",
    "options.connectorProxyQuery":
        "Specify upstream query parameters as a JSON object",
    "options.debug": "Print the current log file path when the CLI exits",
    "options.description": "Set the required generated skill description",
    "options.days":
        "Set temporary private share duration in days (default 7, maximum 7)",
    "options.downloads":
        "Limit temporary private share installs",
    "options.fileDownloadExt": "Specify the saved file extension",
    "options.fileDownloadName": "Specify the saved file name without the extension",
    "options.fileStatus": "Filter by upload status",
    "options.force":
        "Force reinstallation even when the target version already exists",
    "options.refresh": "Bypass any cached response and fetch fresh data",
    "options.help": "Show help for command",
    "options.noModifyPath":
        "Do not add the executable directory to PATH automatically",
    "options.limit": "Specify the maximum number of items to return",
    "options.format": "Specify output format (use json for structured output)",
    "options.input": "Provide LLM input JSON or @path to a JSON file",
    "options.json": "Alias for --format=json",
    "options.showSchemaVersion":
        "Include schemaVersion in JSON output (no effect without --json)",
    "options.keywords":
        "Specify comma-separated keywords to refine the skill search",
    "options.maxRetries": "Maximum retry count",
    "options.model": "LLM model name",
    "options.skillListSource":
        "Filter by skill source (bundled, registry, or local)",
    "options.skillSyncSource":
        "Select the skill sync source (registry; default registry)",
    "options.skillSyncIgnore":
        "Ignore registry skills by package or skill name pattern",
    "options.skills.adopt.name":
        "Set the adopted skill id; defaults to existing frontmatter name or directory name",
    "options.icon": "Set the generated skill icon reference",
    "options.title": "Set the generated skill display title",
    "options.visibility":
        "Set package visibility (private or public)",
    "options.agent": "Check one supported skill host",
    "options.apiKey": "Log in with an existing API key",
    "options.sessionToken": "Log in with a session token",
    "options.loginTeam": "Set the default team identity after login",
    "options.schema": "Provide response JSON Schema or @path to a JSON file",
    "options.system": "System prompt text or @path to a text file",
    "options.yes": "Skip confirmation prompts",
    "options.skills.install.force":
        "Force install even when a same-name skill directory exists and is not managed by oo",
    "options.skills.skill":
        "Skill name(s) to limit the operation to (case-insensitive; non-matching names are ignored)",
    "options.skills.install.outDir":
        "Export bundled or registry skills into this directory instead of installing them into local agent homes; writes only inside this directory",
    "options.skills.install.agentFormat":
        "Agent render format for exported bundled skills; only applies with --out-dir (default: universal)",
    "options.lang": "Specify the display language",
    "options.version": "Show the current version",
    "selfUpdate.install.success": "Installed oo {version}.",
    "selfUpdate.install.executable": "Executable: {path}",
    "selfUpdate.pathConfiguredNote":
        "Added {path} to PATH. Restart your shell to reload PATH and use oo.",
    "selfUpdate.pathPartiallyConfigured.updatedHeader":
        "Updated PATH in:",
    "selfUpdate.pathPartiallyConfigured.failedHeader":
        "Could not update:",
    "selfUpdate.pathPartiallyConfigured.restart":
        "Restart your shell to reload PATH and use oo.",
    "selfUpdate.install.pathNote":
        "Add {path} to PATH to run oo in new shells.",
    "selfUpdate.pathShadowedNote":
        "PATH currently resolves oo to {path} before the managed directory {directory}. Move {directory} earlier in PATH or remove that oo entry, then restart your shell.",
    "selfUpdate.progress.install.header": "Installing oo",
    "selfUpdate.progress.update.header": "Updating oo",
    "selfUpdate.progress.resolve.start": "Resolving latest release...",
    "selfUpdate.progress.resolve.complete": "Resolved latest release {version}.",
    "selfUpdate.progress.prepare.start": "Preparing managed install...",
    "selfUpdate.progress.prepare.complete": "Prepared managed install.",
    "selfUpdate.progress.download.start": "Downloading oo {version}...",
    "selfUpdate.progress.download.complete": "Downloaded oo {version}.",
    "selfUpdate.progress.reuse.start": "Reusing installed oo {version}...",
    "selfUpdate.progress.reuse.complete": "Reused installed oo {version}.",
    "selfUpdate.progress.activate.start": "Activating executable...",
    "selfUpdate.progress.activate.complete": "Activated executable.",
    "selfUpdate.progress.verify.start": "Verifying installation...",
    "selfUpdate.progress.verify.complete": "Verified installation.",
    "selfUpdate.progress.cleanup.start": "Cleaning up old artifacts...",
    "selfUpdate.progress.cleanup.complete": "Cleaned up old artifacts.",
    "selfUpdate.lockBusy":
        "Another update is already in progress. Please try again later.",
    "selfUpdate.lockBusyWithPid":
        "Another update is already in progress (PID {ownerPid}). Please try again later.",
    "selfUpdate.unsupportedDevelopmentVersion":
        "Current version {version} does not support managed install or update.",
    "selfUpdate.update.success":
        "Updated oo from {currentVersion} to {version}.",
    "skills.install.allSelected":
        "Installing all {count} skills.",
    "skills.install.filteredSelected":
        "Installing {count} of {total} skills.",
    "skills.check.success":
        "Local skill editing is ready. Writable storage: {path}. Supported hosts: {count}.",
    "skills.list.noResults":
        "No skills were found.",
    "skills.list.host.claude": "Claude Code",
    "skills.list.host.codebuddy": "CodeBuddy",
    "skills.list.host.deepseek-tui": "DeepSeek TUI",
    "skills.list.host.hermes": "Hermes",
    "skills.list.host.openclaw": "OpenClaw",
    "skills.list.host.qoderwork": "QoderWork",
    "skills.list.host.trae": "Trae",
    "skills.list.host.trae-cn": "Trae CN",
    "skills.list.host.universal": "Universal",
    "skills.list.host.workbuddy": "WorkBuddy",
    "skills.list.package": "Package",
    "skills.info.summary":
        "Found {count} skills (bundled: {bundled}, registry: {registry}, local: {local}).",
    "skills.info.kind": "Kind",
    "skills.info.kind.bundled": "bundled",
    "skills.info.kind.registry": "registry",
    "skills.info.kind.local": "local",
    "skills.info.description": "Description",
    "skills.info.hosts": "Hosts",
    "skills.info.host.status.installed": "installed",
    "skills.info.host.controlState.controlled": "controlled",
    "skills.info.host.controlState.modified": "modified",
    "skills.info.host.controlState.non-managed": "non-managed",
    "skills.info.host.controlState.unknown": "unknown",
    "skills.info.package.internal": "<internal>",
    "skills.info.package.local": "<local>",
    "labels.status": "Status",
    "labels.version": "Version",
    "skills.init.success": "Initialized skill {name} at {path}.",
    "skills.adopt.success": "Adopted skill {name} at {path}.",
    "skills.publish.success":
        "Published skill {name} as {visibility} package {packageName}@{version}. View it at {hubUrl}.",
    "skills.publish.confirm.invalid":
        "Invalid choice. Enter y/yes or n/no.",
    "skills.publish.visibility.invalid":
        "Invalid choice. Enter private or public.",
    "skills.publish.visibility.private": "private",
    "skills.publish.visibility.prompt":
        "Publish skill {name} as package {packageName} with which visibility? [private/public] ",
    "skills.publish.visibility.public": "public",
    "skills.publish.registryPackage.prompt":
        "Skill {name} is installed from {packageName}. Publish it as {targetPackageName}? [y/N] ",
    "skills.publish.remoteBlocks.invalid":
        "Invalid choice. Enter y/yes or n/no.",
    "skills.publish.remoteBlocks.prompt":
        "Remote package {packageName}@{version} contains blocks. Continue publishing skill {name} as {packageName}? [y/N] ",
    "skills.share.confirm.invalid":
        "Invalid choice. Enter y/yes or n/no.",
    "skills.share.confirm.packagePrompt":
        "Share package {packageName}? [y/N] ",
    "skills.share.confirm.prompt":
        "Share skill {name} from package {packageName}? [y/N] ",
    "skills.share.reference.prompt":
        "Which skill id, package name, or skill directory path do you want to share? ",
    "skills.share.packageSuccess":
        "Share prompt for {visibility} package {packageName}:",
    "skills.share.success":
        "Share prompt for skill {skillName} in {visibility} package {packageName}:",
    "skills.share.subject.package": "package",
    "skills.share.subject.skill": "skill",
    "skills.share.visibility.private": "private",
    "skills.share.visibility.public": "public",
    "skills.share.prompt.hubLine": "Hub: {hubUrl}",
    "skills.share.prompt.installPackageSpecifierLine":
        "Install package specifier: {installPackageSpecifier}",
    "skills.share.prompt.installPreparationLabel":
        "General install preparation:",
    "skills.share.prompt.intro":
        "Please help me install this OO {subject}.",
    "skills.share.prompt.packageLine": "Package: {packageName}",
    "skills.share.prompt.privatePackageIntro":
        "This private OO package must be installed with this exact temporary share specifier:",
    "skills.share.prompt.privateSkillIntro":
        "This private OO skill must be installed with this exact temporary share specifier:",
    "skills.share.prompt.publicPackageIntro":
        "The package is already published and public:",
    "skills.share.prompt.publicSkillIntro":
        "The skill is already published and public:",
    "skills.share.prompt.runInstruction":
        "First follow the guide to check OO CLI and login state, then run:",
    "skills.share.prompt.skillLine": "Skill: {skillId}",
    "warnings.skills.localUninstallAmbiguous":
        "Warning: Local skill {name} exists in multiple local sources ({agents}). Nothing was removed; pass --agent to choose one.",
    "skills.install.success": "Installed skill {name} to {path}.",
    "skills.install.export.single":
        "Exported skill {name} ({format}) to {path}.",
    "skills.install.export.multiple":
        "Exported {count} skills ({format}) to {path}.",
    "skills.install.summary.agentsLabel": "Agents",
    "skills.install.summary.detailLine": "{label}: {values}",
    "skills.install.summary.installed": "Installed",
    "skills.install.summary.multipleSkillsMultipleAgents":
        "{status} {skillCount} skills to {agentCount} agents.",
    "skills.install.summary.multipleSkillsSingleAgent":
        "{status} {skillCount} skills to {agentName}.",
    "skills.install.summary.singleSkillMultipleAgents":
        "{status} skill {skillName} to {agentCount} agents: {agentNames}.",
    "skills.install.summary.skillsLabel": "Skills",
    "skills.install.overwrite.invalid":
        "Invalid choice. Enter y/yes or n/no.",
    "skills.install.overwrite.prompt":
        "Skill {name} already exists. Overwrite? [y/N] ",
    "skills.install.skipped": "Skipped skill {name}.",
    "skills.install.singleSelected":
        "Skill: {name}",
    "skills.update.noResults":
        "No updatable oo-managed skills were found.",
    "skills.update.current":
        "Skill {name} is already up to date at {version}.",
    "skills.update.failure":
        "Failed to update skill {name}: {message}",
    "skills.update.progress.header": "Updating installed skills",
    "skills.update.progress.checking": "checking for updates",
    "skills.update.progress.preparing": "updating canonical files",
    "skills.update.progress.publishing": "publishing to supported hosts",
    "skills.update.progress.current": "up to date",
    "skills.update.progress.updated": "updated",
    "skills.update.progress.failed": "failed",
    "skills.update.success": "Updated skill {name} to {path}.",
    "skills.sync.apply.noResults":
        "No uploaded registry skills were found.",
    "skills.sync.apply.success":
        "Applied {count} uploaded registry skills.",
    "skills.sync.upload.success":
        "Uploaded {count} registry skills.",
    "skills.uninstall.success": "Removed skill {name} from {path}.",
    "skills.validate.success": "Skill at {path} is valid.",
    "versionInfo.buildTime": "Build Time",
    "versionInfo.commit": "Commit",
    "versionInfo.unknown": "unknown",
    "arguments.filePath": "File path",
    "arguments.index": "Log index",
    "arguments.key": "Configuration key",
    "arguments.outDir": "Output directory",
    "arguments.packageName": "Package name(s) to install",
    "arguments.skills.update.packageName": "Package name(s) to update; updates every installed skill of each package",
    "arguments.skills.checkUpdate.packageName": "Package name(s) to check; checks every installed skill of each package",
    "arguments.skills.uninstall.name": "Skill or package name(s) to remove; a package name removes every installed skill that belongs to it",
    "arguments.serviceName": "Service name",
    "arguments.connectorAppsServiceName": "Optional service name; omit to list every connected app",
    "arguments.teamUseName": "Team name to use as the default identity",
    "arguments.completionProvider": "Dynamic completion provider",
    "arguments.completionPrefix": "Current token prefix",
    "arguments.connectorUrl": "Self-hosted connector server URL, for example http://localhost:3000",
    "arguments.actionId": "Action id(s) in the form <service>.<action>, for example cal.create_schedule",
    "arguments.shell": "Target shell",
    "arguments.skill": "Skill name",
    "arguments.text": "Search text",
    "arguments.url": "URL",
    "arguments.value": "Configuration value",
    "connector.search.text.accessStatus": "Access status",
    "connector.search.text.accessStatus.available": "available",
    "connector.search.text.accessStatus.connectionRequired": "connection required",
    "connector.search.text.authenticated": "Authenticated",
    "connector.search.text.authenticated.no": "no",
    "connector.search.text.authenticated.yes": "yes",
    "connector.search.text.noResults":
        "No matching connector actions were found.",
    "connector.apps.text.auth": "Auth",
    "connector.apps.text.connectionName": "Connection Name",
    "connector.apps.text.default": "Default",
    "connector.apps.text.name": "Name",
    "connector.apps.text.noConnections":
        "No connected connector apps were found.",
    "connector.apps.text.noResults":
        "No connector apps were found for this service.",
    "connector.apps.text.service": "Service",
    "connector.apps.text.status": "Status",
    "team.list.text.team": "Team",
    "team.list.text.role": "Role",
    "team.list.text.default": "Default",
    "team.list.text.current": "Current",
    "team.list.text.noTeams":
        "The active account has no teams; team-aware commands send no team selection.",
    "team.current.text.accountDefault": "Default team identity: {team}",
    "team.current.text.serverDefault":
        "No default team saved; team-aware commands use the server-side default team.",
    "team.current.text.backendDefault":
        "No default team saved; team-aware commands use the server-side default team: {team}",
    "team.current.text.envId":
        "Team identity comes from the OO_TEAM_ID environment variable: {team}",
    "team.current.text.envName":
        "Team identity comes from the OO_TEAM_NAME environment variable: {team}",
    "team.current.text.accountDefaultIgnored":
        "The default team saved on your account ({team}) is not in use while {envVar} is set.",
    "team.identity.nameWithId": "{name} ({teamId})",
    "team.identity.statusSuffix": "{value} — {reason}",
    "team.identity.status.notAMember":
        "the active account is not a member of this team",
    "team.identity.status.notFound": "no team exists with this id",
    "team.identity.status.deleted": "this team has been deleted",
    "team.identity.status.requestFailed": "could not look up the team",
    "team.identity.status.requestFailedSandbox":
        "could not look up the team; the sandbox blocked the request",
    "team.identity.status.noCredential":
        "log in to look up the team",
    "team.use.success": "Set the default team identity to {team}.",
    "team.use.envOverrideNoop":
        "Nothing was saved: the active credential comes from OO_API_KEY, which has no saved default team. Pin a team with OO_TEAM_ID or OO_TEAM_NAME instead.",
    "team.use.envOverrideHint":
        "Team-aware commands keep using the team from {envVar}, not this default. Unset {envVar} to use the saved default.",
    "connector.run.text.dryRunPassed": "Validation passed.",
    "connector.run.text.fileUploaded":
        "Temporarily uploaded {fileName} for {inputPath} (expires {expiresAt}).",
    "connector.login.manageTokens": "Manage runtime tokens at {accessUrl}",
    "connector.login.noToken":
        "No token configured. If the server enables runtime tokens later, create one at {accessUrl} and log in again.",
    "connector.login.oomolAccountNote":
        "Connector commands now use this server. Other features still require an OOMOL account (run `oo auth login`).",
    "connector.login.success": "Connected to the self-hosted connector at {url}",
    "connector.login.tokenUnverified":
        "The server currently accepts unauthenticated requests, so the token could not be verified.",
    "connector.login.tokenVerified": "The token was accepted by the server.",
    "connector.logout.cleared":
        "Removed the self-hosted connector configuration. Connector commands now use your OOMOL account when logged in.",
    "connector.logout.notConfigured": "No self-hosted connector is configured.",
    "connector.logout.success":
        "Disconnected the self-hosted connector at {url}. Connector commands now use your OOMOL account when logged in.",
    "connector.run.text.executionId": "Execution ID",
    "connector.run.text.resultData": "Result data",
    "connector.proxy.text.status": "Status",
    "connector.run.progress.completed":
        "Completed {action} (polls: {pollCount})",
    "connector.run.progress.polling":
        "Polling {action} (poll {pollCount}, state {state})",
    "connector.run.progress.waiting":
        "Waiting for async connector result from {action}...",
    "connector.schema.refresh.success":
        "Cleared locally cached connector action schemas.",
    "file.cleanup.success":
        "Deleted {deletedCount} expired or stale file transfer records.",
    "file.download.savedTo": "Saved to: {path}",
    "file.list.noResults": "No uploaded files were found.",
    "file.list.noResultsForStatus":
        "No {status} uploaded files were found.",
    "file.status.active": "active",
    "file.status.expired": "expired",
    "file.text.downloadUrl": "Download URL",
    "file.text.expiresAt": "Expires at",
    "file.text.fileSize": "File size",
    "file.text.id": "ID",
    "file.text.uploadedAt": "Uploaded at",
    "file.upload.success": "Uploaded {fileName}.",
    "skills.search.text.noResults": "No matching skills were found.",
    "skills.search.text.package": "Package",
    "skills.search.text.unnamedSkill": "unnamed-skill",
    "arguments.variableName": "Variable name",
    "arguments.variableValue": "Variable value (string)",
    "commands.variables.summary": "Manage cloud-stored variables",
    "commands.variables.description": "List, read, create, update, and delete cloud-stored string variables for the current team; every member of the team shares them.",
    "commands.variables.list.summary": "List variables",
    "commands.variables.list.description": "List all variables of the current team, most recently updated first.",
    "commands.variables.get.summary": "Read a variable",
    "commands.variables.get.description": "Read the value of a variable of the current team.",
    "commands.variables.create.summary": "Create or update a variable",
    "commands.variables.create.description": "Create or update the value of a variable for the current team (last-write-wins).",
    "commands.variables.delete.summary": "Delete a variable",
    "commands.variables.delete.description": "Delete a variable of the current team. Idempotent: succeeds even if the name does not exist.",
    "options.variablesFromFile": "Read the variable value from a file (UTF-8)",
    "options.variablesStdin": "Read the variable value from standard input (UTF-8)",
    "options.variablesTeam": "Run the command for the given team",
    "errors.variables.invalidName": "Invalid variable name: {value}. Names must be 1-256 characters and must not contain '/' or control characters.",
    "errors.variables.valueSource": "Provide exactly one variable value source: a value argument, --from-file, or --stdin.",
    "errors.variables.stdinTty": "--stdin requires piped input; refusing to read from an interactive terminal.",
    "errors.variables.fromFileReadFailed": "Failed to read value file: {message}",
    "errors.variables.valueTooLarge": "Variable value exceeds the maximum size of {max} bytes (UTF-8).",
    "errors.variables.notFound": "Variable not found: {name}",
    "errors.variables.quotaExceeded": "Variable quota exceeded. Each team can store at most 200 variables.",
    "errors.variables.teamRequired": "Variables are stored per team, and this account belongs to no team. Create or join a team, then run the command again.",
    "errors.variables.teamAccessDenied": "This account cannot use the selected team for variables: it is not a member, or the team does not exist.",
    "errors.variables.teamUnavailable": "Could not verify your team right now; try again later.",
    "errors.variables.requestFailed": "Variables request failed with status {status}.",
    "errors.variables.requestError": "Variables request failed: {message}",
    "errors.variables.invalidResponse": "The variables service returned an unexpected response.",
    "variables.list.empty": "No variables.",
    "variables.create.success": "Saved variable {name} (updated {updatedAt}).",
    "variables.delete.success": "Deleted variable {name}.",
    "arguments.websiteManaged.deployment": "Deployment ID",
    "commands.website.deployments.summary": "List a website's deployments, newest first",
    "commands.website.deployment.summary": "Show one website deployment",
    "commands.website.inquiries.summary": "Read website inquiries in the selected team",
    "options.websiteManaged.cursor": "Continue from the previous page cursor",
    "commands.website.rollback.summary": "Switch a website back to a restorable deployment",
    "commands.website.domain.summary": "Show a website's custom domain and its DNS record",
    "commands.website.domain.set.summary": "Bind a custom domain to a website (one per website)",
    "commands.website.domain.remove.summary": "Remove a website's custom domain",
    "arguments.websiteManaged.hostname": "Domain name to bind, for example www.example.com",
    "commands.website.create.summary": "Create a managed Astro website and local project",
    "commands.website.create.description": "Create a team-owned website and scaffold its Astro project. A website is billed monthly from the team balance, starting when it is created.",
    "commands.website.resume.summary": "Resume a website suspended for insufficient balance",
    "commands.website.resume.description": "Charge a new billing period and put a suspended website back online at once. Top up the team balance first.",
    "commands.website.delete.summary": "Delete a website permanently",
    "commands.website.delete.description": "Delete a website with its deployments, custom domain and inquiries. This cannot be undone and the current billing period is not refunded.",
    "options.websiteManaged.deleteYes": "Confirm the permanent deletion",
    "commands.website.list.summary": "List the current team’s websites",
    "commands.website.get.summary": "Show a website and its publication status",
    "commands.website.analytics.summary": "Show a website's visit statistics",
    "commands.website.analytics.description": "Show the visit numbers of a website: totals compared with the previous period, the top pages, sources, countries and devices, and the URL of the full report. The period is counted in calendar days of the time zone, today included, and defaults to the last 7 days.",
    "options.websiteManaged.analyticsDays": "Number of days to cover, today included (1 to 90, default 7)",
    "options.websiteManaged.analyticsFrom": "First day of the period as YYYY-MM-DD (use with --to)",
    "options.websiteManaged.analyticsTo": "Last day of the period as YYYY-MM-DD (use with --from)",
    "options.websiteManaged.analyticsTimezone": "IANA time zone the days are counted in, for example Asia/Shanghai (defaults to the system time zone)",
    "options.websiteManaged.analyticsLimit": "Entries per breakdown (1 to 50, default 10)",
    "errors.websiteManaged.invalidDays": "Invalid value for {option}: {value}. Use an integer from 1 to 90.",
    "errors.websiteManaged.invalidAnalyticsLimit": "Invalid value for {option}: {value}. Use an integer from 1 to 50.",
    "errors.websiteManaged.invalidDate": "Invalid value for {option}: {value}. Use a date such as 2026-01-31.",
    "errors.websiteManaged.invalidPeriod": "Pass either --days, or --from together with --to, with --from not after --to and a period of at most 90 days.",
    "errors.websiteManaged.invalidTimezone": "Invalid value for {option}: {value}. Use a time zone name such as Asia/Shanghai.",
    "errors.websiteManaged.futurePeriod": "Invalid value for {option}: {value} is in the future. Today is {today} in {timezone}.",
    "errors.websiteManaged.analyticsNotReady": "This website has no visit statistics yet. They start after the first deploy; if the website was just published, try again in a few minutes.",
    "errors.websiteManaged.analyticsUnavailable": "The visit statistics are temporarily unavailable. Try again later, or open the report URL shown by oo website get.",
    "websiteManaged.analytics.title": "Visits from {from} to {to} ({timezone})",
    "websiteManaged.analytics.titlePartial": "Visits from {from} to {to} ({timezone}, the last day is not over yet)",
    "websiteManaged.analytics.previous": "previous period: {value}",
    "websiteManaged.analytics.visitors": "Visitors",
    "websiteManaged.analytics.visits": "Visits",
    "websiteManaged.analytics.pageviews": "Pageviews",
    "websiteManaged.analytics.bounceRate": "Bounce rate",
    "websiteManaged.analytics.averageVisit": "Average visit",
    "websiteManaged.analytics.visitorsAndPageviews": "visitors / pageviews",
    "websiteManaged.analytics.visitorsOnly": "visitors",
    "websiteManaged.analytics.pages": "Top pages",
    "websiteManaged.analytics.channels": "Channels",
    "websiteManaged.analytics.referrers": "Referrers",
    "websiteManaged.analytics.hostnames": "Domains",
    "websiteManaged.analytics.countries": "Countries",
    "websiteManaged.analytics.devices": "Devices",
    "websiteManaged.analytics.browsers": "Browsers",
    "websiteManaged.analytics.report": "Full report",
    "commands.website.deploy.summary": "Build an Astro website and publish it as a new deployment",
    "arguments.websiteManaged.name": "Website display name",
    "options.websiteManaged.site": "Website ID (defaults to the website linked in the current directory)",
    "options.websiteManaged.dir": "Empty directory for the new Astro project (defaults to the current directory when it is empty, otherwise a subdirectory named after the website)",
    "options.websiteManaged.project": "Astro project directory (defaults to the current directory)",
    "errors.websiteManaged.dirNotEmpty": "Choose an empty directory for a new website.",
    "errors.websiteManaged.dirLinkedElsewhere": "This directory is linked to a different website.",
    "errors.websiteManaged.templateChanged": "A generated project file was edited before setup finished. Keep your edits and continue with website {id}.",
    "errors.websiteManaged.projectNotLinked": "The project has no valid sitelive-website.json. Create the project with oo website create.",
    "errors.websiteManaged.projectMismatch": "This project belongs to a website of a different team.",
    "errors.websiteManaged.siteRequired": "No website selected. Pass --site <website-id>, or run this command in a website project directory (one with sitelive-website.json).",
    "websiteManaged.text.id": "ID",
    "websiteManaged.text.url": "URL",
    "websiteManaged.text.activeDeployment": "Active deployment",
    "websiteManaged.text.notPublished": "none (not published yet)",
    "websiteManaged.text.customDomain": "Custom domain",
    "websiteManaged.text.none": "none",
    "websiteManaged.text.analytics": "Analytics",
    "websiteManaged.text.analyticsNotReady": "available after the first deploy",
    "websiteManaged.text.billing": "Billing",
    "websiteManaged.text.billingActive": "active, next charge {date}",
    "websiteManaged.text.billingSuspended": "suspended since {since} for insufficient balance; top up and run oo website resume before {deadline}, after which the website is deleted",
    "websiteManaged.text.deleted": "Deleted website {id}.",
    "websiteManaged.text.noCustomDomain": "No custom domain is bound.",
    "websiteManaged.text.ownershipRecord": "Ownership record",
    "websiteManaged.text.dnsRecord": "DNS record",
    "websiteManaged.text.message": "Message",
    "websiteManaged.text.dnsHint": "Add the DNS record at your DNS provider, then run oo website domain to check the status.",
    "websiteManaged.text.verifyHint": "Add both records at your DNS provider, then run oo website domain to verify ownership of the domain.",
    "errors.websiteManaged.invalidHostname": "{hostname} is not a valid domain name. Use a full domain such as www.example.com.",
    "websiteManaged.text.createdAt": "Created at",
    "websiteManaged.text.updatedAt": "Updated at",
    "errors.websiteManaged.buildFailed": "Website build failed: {message}",
    "errors.websiteManaged.assetSymlink": "Symbolic links are not supported in website assets: {path}",
    "errors.websiteManaged.assetTooLarge": "Website asset {path} exceeds {max}.",
    "errors.websiteManaged.assetCount": "A website build must contain 1 to {max} static assets.",
    "errors.websiteManaged.workerTooLarge": "The website server bundle exceeds the {max} publish limit.",
    "errors.websiteManaged.uploadFailed": "Uploading website files failed with HTTP {status}: {message}",
    "errors.websiteManaged.deploymentLimitReached": "Deployment limit reached for the rolling 24-hour window ({code}). Run oo website deployments to see recent deployments.",
    "errors.websiteManaged.deploymentLimitReachedWithRetry": "Deployment limit reached for the rolling 24-hour window ({code}). Retry in {duration} ({retryAfterSeconds} seconds), at {retryAt}.",
    "errors.websiteManaged.deploymentRejected": "The deployment was rejected: {message}",
    "errors.websiteManaged.serviceError": "Website request failed with HTTP {status} ({code}): {message}",
    "errors.websiteManaged.suspended": "This website is suspended because the team balance could not cover its monthly charge. Top up the team balance, then run oo website resume.",
    "errors.websiteManaged.notSuspended": "This website is not suspended, so there is nothing to resume.",
    "errors.websiteManaged.busy": "Another operation is running on this website. Wait a moment and run the command again.",
    "errors.websiteManaged.managerRequired": "This action requires a team creator or admin. Ask one of them to run it.",
    "errors.websiteManaged.limitReached": "The team has reached its website limit. Delete a website that is no longer needed before creating another.",
    "errors.websiteManaged.deleteNotConfirmed": "Deleting website {id} is permanent: its deployments, custom domain and inquiries are removed and the current billing period is not refunded. Pass --yes to confirm.",
    "errors.websiteManaged.invalidResponse": "The website service returned an unexpected response.",
    "errors.websiteManaged.requestError": "Website request failed: {message}",
    "errors.websiteManaged.requestFailed": "Website request returned HTTP {status}.",
    "commands.website.summary": "Create and publish websites",
    "commands.website.description": "Manage Astro websites and their inquiries, or upload single HTML files.",
    "commands.website.upload.summary": "Upload an HTML file and print its public URL",
    "commands.website.upload.description":
        "Upload one HTML file to long-term website storage and print the public URL it is served from.",
    "options.websiteUploadTeam":
        "Upload the website under the given team identity",
    "errors.websiteUpload.invalidResponse":
        "The website upload service returned an unsupported response body.",
    "errors.websiteUpload.notHtml":
        "The file {path} is not an HTML file. Use a file that ends with .html or .htm.",
    "errors.websiteUpload.pathNotFile":
        "The path {path} is not a regular file.",
    "errors.websiteUpload.readFailed":
        "Failed to read file metadata from {path}: {message}",
    "errors.websiteUpload.requestError":
        "The website upload request failed: {message}",
    "errors.websiteUpload.requestFailed":
        "The website upload request returned HTTP {status}.",
    "errors.websiteUpload.teamRequired":
        "Websites are stored per team, and this account belongs to no team. Create or join a team, then run the command again.",
    "errors.websiteUpload.tooLarge":
        "The file at {path} is {size} bytes, which exceeds the 20 MiB limit of {max} bytes.",
    "website.text.url": "URL",
    "website.upload.success": "Uploaded {fileName}.",
    "commands.spaces.summary": "Create and deploy full-stack apps on OOMOL Spaces",
    "commands.spaces.description": "Manage Spaces: a Space is one static site plus its own backend, served on its own subdomain and billed monthly from the team balance.",
    "commands.spaces.list.summary": "List the current team's spaces",
    "commands.spaces.create.summary": "Create a space",
    "commands.spaces.create.description": "Create a team-owned space and provision its backend. A space is billed monthly from the team balance, and the first period is charged when it is created.",
    "commands.spaces.get.summary": "Show a space and its URL",
    "commands.spaces.delete.summary": "Delete a space permanently",
    "commands.spaces.delete.description": "Delete a space with its site, its versions and its backend, including all data and files. This cannot be undone and the current billing period is not refunded.",
    "commands.spaces.resume.summary": "Resume spaces suspended for insufficient balance",
    "commands.spaces.resume.description": "Charge a new billing period for each space and put it back online at once, instead of waiting for the automatic check. Pass spaces, or --all for every suspended space of the team. Top up the team balance first.",
    "commands.spaces.deploy.summary": "Deploy a project to a space, backend and front end",
    "commands.spaces.deploy.description": "Deploy the project in the current directory: install its dependencies, bundle the backend in backend/, build the front end, then put the backend live and upload the built site as a new version. With --dir or --zip, upload a site that is already built and leave the backend untouched.",
    "commands.spaces.deployments.summary": "List a space's deploy and rollback jobs, newest first",
    "commands.spaces.deployment.summary": "Show one deploy or rollback job",
    "commands.spaces.rollback.summary": "Switch the site back to an earlier version",
    "commands.spaces.rollback.description": "Activate an earlier front end version of a space. Only the site is switched; the backend keeps its current code and data.",
    "commands.spaces.artifacts.summary": "List the uploaded versions of a space",
    "commands.spaces.artifacts.description": "List the front end versions uploaded to a space. Only a version marked as rollbackable can be rolled back to.",
    "commands.spaces.env.summary": "Manage backend environment variables",
    "commands.spaces.env.description": "Manage the environment variables of a space's backend, which receives them as env.NAME. Values are never displayed.",
    "commands.spaces.env.list.summary": "List the names of the backend environment variables",
    "commands.spaces.env.set.summary": "Set a backend environment variable from stdin",
    "commands.spaces.env.set.description": "Set a backend environment variable to the exact content of stdin, including any trailing newline. The value is never accepted as an argument.",
    "commands.spaces.env.remove.summary": "Remove a backend environment variable",
    "commands.spaces.access.summary": "Control who can open the site",
    "commands.spaces.access.description": "Show or change who can open the site of a space. Visibility gates the front end only; data access is enforced by the app's own backend.",
    "commands.spaces.access.get.summary": "Show the visibility of a space",
    "commands.spaces.access.set.summary": "Change the visibility of a space (team manager only)",
    "commands.spaces.access.revokeSessions.summary": "Sign every visitor of a space out (team manager only)",
    "commands.spaces.usage.summary": "Show the usage and quotas of a space",
    "commands.spaces.usage.description": "Show the daily usage snapshots of a space and how much of each quota is used. Days are UTC and the default period is the last 30 days.",
    "arguments.spaces.space": "Space ID or slug",
    "arguments.spaces.slug": "Slug of the new space: lowercase letters, digits and hyphens, at most 32 characters",
    "arguments.spaces.resumeSpaces": "IDs or slugs of the spaces to resume",
    "arguments.spaces.job": "Job ID, as printed by deploy, rollback or deployments",
    "arguments.spaces.version": "Version to activate, as listed by artifacts",
    "arguments.spaces.envName": "Variable name: a letter followed by letters, digits or underscores",
    "options.spaces.status": "Only list spaces in this status (creating, live, suspended, failed, deleting)",
    "options.spaces.name": "Display name (defaults to the slug)",
    "options.spaces.createVisibility": "Who can open the site: team (default) or public; public requires a team manager",
    "options.spaces.visibility": "Who can open the site: team or public",
    "options.spaces.yes": "Confirm the permanent removal",
    "options.spaces.resumeAll": "Resume every suspended space of the team",
    "options.spaces.project": "Project directory with a package.json (defaults to the current directory)",
    "options.spaces.build": "Front end build command (defaults to \"bun run build\" when package.json has a build script; pass \"\" to skip the build)",
    "options.spaces.dist": "Build output directory, relative to the project (defaults to dist)",
    "options.spaces.noInstall": "Skip installing the project's dependencies before the build",
    "options.spaces.confirmSchema": "Confirm schema changes that break code already deployed, comma-separated: column_rename, unique_index",
    "options.spaces.zip": "Upload this prebuilt zip (index.html at its root) instead of a project; nothing is built and the backend is left untouched",
    "options.spaces.dir": "Upload this prebuilt directory (index.html at its root) instead of a project; nothing is built and the backend is left untouched",
    "options.spaces.wait": "Wait until the job finishes",
    "options.spaces.timeout": "Give up waiting after this long, for example 90s or 10m (defaults to 5m)",
    "options.spaces.envStdin": "Read the value from stdin, exactly as it is",
    "options.spaces.usageFrom": "First day of the period as YYYY-MM-DD in UTC (defaults to 29 days before --to)",
    "options.spaces.usageTo": "Last day of the period as YYYY-MM-DD in UTC (defaults to today)",
    "errors.spaces.requestFailed": "Spaces request returned HTTP {status}.",
    "errors.spaces.requestError": "Spaces request failed: {message}",
    "errors.spaces.invalidResponse": "The Spaces service returned an unexpected response.",
    "errors.spaces.serviceError": "Spaces request failed with HTTP {status} ({code}): {message}",
    "errors.spaces.unauthorized": "The Spaces service rejected the credential. Check the account with oo auth status.",
    "errors.spaces.managerRequired": "This action requires a team creator or admin. Ask one of them to run it.",
    "errors.spaces.suspended": "This space is suspended because the team balance could not cover its monthly charge. Top up the team balance, then run oo spaces resume <space>.",
    "errors.spaces.deployInProgress": "Another deploy or rollback is still running on this space. Follow it with oo spaces deployments <space>, then run the command again.",
    "errors.spaces.balanceUnavailable": "The team balance could not be checked right now. Try again later.",
    "errors.spaces.deployUploadsPending": "This space has too many site uploads that were started but never finished. Each one is released an hour after it started; wait for that, then run the command again.",
    "errors.spaces.deployUploadExpired": "The site upload was not finished within an hour and has expired. Run the command again to upload the site anew.",
    "errors.spaces.deployUploadIncomplete": "The Spaces service has not received the site archive. Run the command again to upload the site anew.",
    "errors.spaces.archiveInvalid": "The Spaces service refused the site archive: {message}",
    "errors.spaces.archiveTooLarge": "The site is too large for the Spaces service: {message}",
    "errors.spaces.uploadFailed": "Uploading the archive to storage failed with HTTP {status}. Run the command again.",
    "errors.spaces.uploadError": "Uploading the archive to storage failed: {message}",
    "errors.spaces.notReady": "Space {slug} is {status}; only a live space can be deployed to.",
    "errors.spaces.invalidStatus": "Invalid status: {value}. Use creating, live, suspended, failed, or deleting.",
    "errors.spaces.invalidVisibility": "Invalid visibility: {value}. Use team or public.",
    "errors.spaces.visibilityRequired": "Pass --visibility team or --visibility public.",
    "errors.spaces.deleteNotConfirmed": "Deleting space {space} is permanent: its site, its versions and its backend with all data are removed, and the current billing period is not refunded. Pass --yes to confirm.",
    "errors.spaces.resumeTargets": "Pass either the spaces to resume or --all, not both.",
    "errors.spaces.invalidVersion": "Invalid version: {value}. Use a version number listed by oo spaces artifacts.",
    "errors.spaces.invalidDuration": "Invalid value for --timeout: {value}. Use a duration such as 90s, 5m, or 300 (seconds).",
    "errors.spaces.invalidDay": "Invalid value for {option}: {value}. Use a UTC date such as 2026-01-31.",
    "errors.spaces.deploySourceConflict": "Pass at most one of --zip and --dir. They upload a prebuilt site and cannot be combined with --project, --build, --dist, --confirm-schema or --no-install.",
    "errors.spaces.jobFailed": "The {kind} job {id} ended as {status}: {message}",
    "errors.spaces.waitTimeout": "Job {id} is still {status} after {seconds}s. It keeps running; follow it with oo spaces deployment {space} {id}.",
    "errors.spaces.projectNotFound": "Project directory not found: {path}",
    "errors.spaces.packageJsonMissing": "No package.json in {path}. Run the command in the project directory, pass --project, or upload a prebuilt site with --dir.",
    "errors.spaces.packageJsonInvalid": "{path} is not a valid package.json: {message}",
    "errors.spaces.buildRequired": "package.json has no build script and {path} has no index.html. Add a build script, pass --build, or point --dist at the built site.",
    "errors.spaces.installFailed": "Installing the project's dependencies failed ({exit}). Fix package.json or the lockfile and run the command again, or pass --no-install to skip this step.",
    "errors.spaces.buildFailed": "The front end build failed ({exit}). Read the output above, fix the project and run the command again.",
    "errors.spaces.backendNeedsMigration": "This project has its backend in convex/, and Convex backends are no longer supported. Rewrite the backend in backend/index.ts with the @oomol-lab/spaces package, then deploy to space {slug} again.",
    "errors.spaces.backendBundleFailed": "Bundling the backend failed ({exit}). Read the output above, fix backend/ and run the command again.",
    "errors.spaces.backendBundleFiles": "The backend must bundle into a single JavaScript module, but the build also produced: {files}. Remove imports of files that are not JavaScript (for example .wasm or assets) from backend/.",
    "errors.spaces.schemaReadFailed": "Reading the schema from {path} failed ({exit}). The file must default-export defineSchema({ tables: { ... } }); read the output above.",
    "errors.spaces.backendTooLarge": "The backend is {size}, over the limit of {max}.",
    "errors.spaces.backendBundleInvalid": "The Spaces service refused the backend bundle: {message}",
    "errors.spaces.schemaConfirmationRequired": "This deploy changes the schema in a way that breaks code already deployed. {message}. Once that is intended, run the command again with --confirm-schema and the values listed after confirm=.",
    "errors.spaces.schemaRejected": "The Spaces service rejected the schema: {message}",
    "errors.spaces.invalidSchemaConfirmation": "Unknown value for --confirm-schema: {value}. Use {allowed}.",
    "errors.spaces.backendUploadsPending": "This space has too many backend uploads that were started but never finished. Each one is released an hour after it started; wait for that, then run the command again.",
    "errors.spaces.backendDeployEnded": "Backend deploy {id} ended as {status}: {message}. The backend that was live stays live and the site was not uploaded.",
    "errors.spaces.backendSuperseded": "Backend deploy {id} went live, but another deploy of this space has replaced it since. The site was not uploaded, so it does not end up in front of a backend it was not built for. Run the command again to deploy this project on top.",
    "errors.spaces.backendUploadExpired": "The backend upload was not finished within an hour and has expired. Run the command again to upload the backend anew.",
    "errors.spaces.backendUploadIncomplete": "The Spaces service has not received the backend bundle. Run the command again to upload the backend anew.",
    "errors.spaces.backendWaitTimeout": "Backend deploy {id} is still {status} after {seconds}s. It keeps running; the site was not uploaded. Run the command again once it has ended.",
    "errors.spaces.spawnFailed": "Could not start {command}: {message}",
    "errors.spaces.dirNotFound": "Site directory not found: {path}",
    "errors.spaces.symlinkNotSupported": "Symbolic links are not supported in a site: {path}",
    "errors.spaces.tooManyFiles": "The site has more than {max} files.",
    "errors.spaces.indexHtmlMissing": "No index.html at the root of {path}.",
    "errors.spaces.zipNotFound": "Zip file not found: {path}",
    "errors.spaces.notAZip": "{path} is not a zip file.",
    "errors.spaces.siteTooLarge": "The packed site is {size}, which exceeds the {max} limit.",
    "errors.spaces.invalidEnvName": "Invalid variable name: {value}. Use a letter followed by at most 255 letters, digits or underscores.",
    "errors.spaces.stdinRequired": "Pass --stdin and pipe the value in; a value is never accepted as an argument.",
    "errors.spaces.stdinTty": "--stdin requires piped input; refusing to read from an interactive terminal.",
    "errors.spaces.envValueTooLarge": "The value exceeds the maximum size of {max} bytes (UTF-8).",
    "errors.spaces.invalidEnvValue": "The value is not valid UTF-8.",
    "errors.spaces.envRemoveNotConfirmed": "Removing variable {name} cannot be undone. Pass --yes to confirm.",
    "spaces.deploy.installing": "Installing dependencies in {path}",
    "spaces.deploy.noSpaceBackend": "No backend/index.ts: the backend is left untouched",
    "spaces.deploy.bundlingBackend": "Bundling the backend in backend/",
    "spaces.deploy.uploadingBackend": "Uploading the backend to {space} ({module} of code, {size} packed)",
    "spaces.deploy.backendStatus": "Backend deploy {id} is {status}",
    "spaces.deploy.building": "Building the front end with: {command}",
    "spaces.deploy.packed": "Packed {count} files into {size}",
    "spaces.deploy.uploading": "Uploading {size} to {space}",
    "spaces.deploy.waiting": "Waiting for job {id} (timeout {timeout})",
    "spaces.deploy.jobStatus": "Job {id} is {status}",
    "spaces.text.id": "ID",
    "spaces.text.slug": "Slug",
    "spaces.text.name": "Name",
    "spaces.text.statusBuilding": "{status} (building)",
    "spaces.text.visibility": "Visibility",
    "spaces.text.url": "URL",
    "spaces.text.nextCharge": "Next charge",
    "spaces.text.suspendedAt": "Suspended at",
    "spaces.text.graceUntil": "Grace until",
    "spaces.text.lastError": "Last error",
    "spaces.text.createdBy": "Created by",
    "spaces.text.createdAt": "Created at",
    "spaces.text.updatedAt": "Updated at",
    "spaces.text.startedAt": "Started at",
    "spaces.text.finishedAt": "Finished at",
    "spaces.text.noSpaces": "No spaces.",
    "spaces.text.deleteQueued": "Delete queued for {space} (job {id}, {status}).",
    "spaces.text.resumeSummary": "Resumed {resumed}, skipped {skipped}",
    "spaces.text.resumed": "resumed",
    "spaces.text.skipped": "skipped",
    "spaces.text.deployQueued": "Deploy queued: job {id} ({status})",
    "spaces.text.rollbackQueued": "Rollback queued: job {id} ({status})",
    "spaces.text.deploySucceeded": "Deploy succeeded: version {version}",
    "spaces.text.rollbackSucceeded": "Rollback succeeded: version {version}",
    "spaces.text.job": "Job",
    "spaces.text.kind": "Kind",
    "spaces.text.attempt": "Attempt",
    "spaces.text.error": "Error",
    "spaces.text.noJobs": "No jobs.",
    "spaces.text.active": "Active",
    "spaces.text.rollbackable": "Rollbackable",
    "spaces.text.size": "Size",
    "spaces.text.files": "Files",
    "spaces.text.sha256": "SHA-256",
    "spaces.text.yes": "yes",
    "spaces.text.no": "no",
    "spaces.text.noArtifacts": "No versions.",
    "spaces.text.noEnvironmentVariables": "No environment variables.",
    "spaces.text.envSet": "Set {name}.",
    "spaces.text.envRemoved": "Removed {name}.",
    "spaces.text.sessionsRevoked": "Revoked every session of {space}.",
    "spaces.text.day": "Day",
    "spaces.text.requestsDay": "Requests (day)",
    "spaces.text.requestsPeriod": "Requests (period)",
    "spaces.text.cpuMs": "CPU ms",
    "spaces.text.dbCalls": "DB calls",
    "spaces.text.rowsWritten": "Rows written",
    "spaces.text.sampledAt": "Sampled at",
    "spaces.text.noUsage": "No usage samples between {from} and {to}.",
    "spaces.text.quota": "Quota",
    "spaces.text.quotaDay": "Today",
    "spaces.text.quotaPeriod": "Billing period",
    "spaces.text.quotaExhausted": "Used up",
} as const;

export const zhMessages = {
    "options.team": "本次调用使用指定名称的团队",
    "app.description": `${APP_NAME} 是 OOMOL 的 CLI 工具集，一切均可在 CLI 中完成`,
    "auth.login.openManually": "请在你的浏览器中打开此登录 URL：",
    "auth.account.activeAccountMissing": "当前激活账号不存在于认证数据中。",
    "auth.account.loggedIn": "已登录 {endpoint} 账号 {name}",
    "auth.envOverride.unsetHint": "如需管理保存的账号，请取消 OO_API_KEY 环境变量。",
    "auth.login.waiting": "正在等待 device login 完成...",
    "auth.logout.envOverrideNoop":
        "没有登出任何账号：当前生效的凭证来自 OO_API_KEY，而不是保存的账号。",
    "auth.logout.success": "已登出当前账号。",
    "auth.login.envOverrideHint":
        "命令仍会使用 OO_API_KEY 中的 API key，而不是这个账号。取消 OO_API_KEY 后即可使用刚保存的账号。",
    "auth.login.selfHostedConnectorHint":
        "Connector 命令仍会使用你的自部署 Connector（{url}）。运行 `oo connector logout` 可切回 OOMOL。",
    "auth.login.selfHostedConnectorHintEnv":
        "Connector 命令仍会使用你的自部署 Connector（{url}，由 OO_CONNECTOR_URL 指定）。取消该环境变量可切回 OOMOL。",
    "auth.login.teamDefault": "当前默认团队身份：{team}",
    "auth.login.teamOverview":
        "你共有 {count} 个团队：{teams}。可使用 `oo team use <name>` 切换。",
    "auth.login.teamUnresolved":
        "无法获取团队列表，默认团队身份保持不变。可稍后运行 `oo team list` 查看。",
    "auth.login.teamDefaultUnresolved":
        "无法确定默认团队，默认团队身份保持不变。可使用 `oo team use <name>` 设置。",
    "auth.status.accountActive": "激活",
    "auth.status.accountId": "账号 ID",
    "auth.status.accountsLabel": "账号列表",
    "auth.status.selfHostedConnector": "自部署 Connector：{url}",
    "auth.status.selfHostedConnectorSource": "来源",
    "auth.status.selfHostedConnectorToken": "已配置令牌",
    "auth.status.selfHostedConnectorToken.no": "否",
    "auth.status.selfHostedConnectorToken.yes": "是",
    "auth.status.activeAccount": "当前激活账号",
    "auth.status.apiKeyInvalid": "无效",
    "auth.status.apiKeyRequestFailed": "请求失败",
    "auth.status.apiKeyRequestFailedSandbox":
        "请求失败（网络受限沙箱，请尝试提权）",
    "auth.status.apiKeyStatus": "API key 状态",
    "auth.status.apiKeyValid": "有效",
    "auth.status.authFileCorrupt": "无法读取 {path} 的 auth 文件，已保存的账号未能展示。",
    "auth.status.envOverride": "已使用 OO_API_KEY 中的 API key 登录 {endpoint}",
    "auth.status.loggedOut": "当前没有登录任何 OOMOL 账号。",
    "auth.status.savedAccountsIgnored": "设置了 OO_API_KEY 时，保存的账号不会被使用。",
    "auth.status.team": "默认团队",
    "auth.status.teamEnvOverride": "{team}（来自 {envVar}）",
    "auth.status.teamServerDefault": "服务端默认团队（未保存默认团队）",
    "auth.status.teamBackendDefault": "{team} (服务端默认团队，未保存默认团队)",
    "auth.switch.envOverrideNoop":
        "没有切换任何账号：当前生效的凭证来自 OO_API_KEY，而不是保存的账号。",
    "auth.switch.success": "已将 {endpoint} 的当前激活账号切换为 {name}",
    "auth.web.doNotShare": "任何打开此 URL 的人都会登录你的账号，请勿分享。",
    "auth.web.expires": "该 URL 将在 {seconds} 秒后失效。",
    "auth.web.open": "在浏览器中打开此 URL 即可登录 OOMOL：",
    "commands.auth.description": "管理 CLI 的认证账号。",
    "commands.auth.login.description": "通过 device login、session token 或 API key 登录 OOMOL 账号。",
    "commands.auth.login.summary": "登录 OOMOL 账号",
    "commands.auth.logout.description": "从持久化认证数据中移除当前账号。",
    "commands.auth.logout.summary": "登出当前账号",
    "commands.auth.status.description": "显示已保存的认证账号，并校验当前激活账号的 API key。",
    "commands.auth.status.summary": "显示认证状态",
    "commands.auth.summary": "管理 CLI 认证",
    "commands.auth.switch.description": "切换到下一个已保存的认证账号，或通过 --user 切换到指定账号。",
    "commands.auth.switch.summary": "切换到下一个认证账号",
    "options.auth.switch.user": "切换到 id 或唯一 name 与该值匹配的账号",
    "commands.auth.web.description": "生成一个短期有效的 URL，在浏览器中打开后即以当前账号登录 OOMOL 网站。",
    "commands.auth.web.summary": "生成浏览器登录 URL",
    "options.auth.web.redirect":
        "登录完成后浏览器跳转的地址；必须是当前 endpoint 域名或其子域名下的 http(s) URL（默认为当前 endpoint 的控制台）",
    "commands.checkUpdate.description": "检查是否有新的 CLI 版本可用。",
    "commands.checkUpdate.summary": "检查 CLI 更新",
    "commands.connector.description":
        "搜索 connector action，并运行已认证的 connector 操作。",
    "commands.connector.summary": "管理 connector action",
    "commands.connector.search.description":
        "搜索 connector action。",
    "commands.connector.search.summary":
        "搜索 connector action",
    "commands.connector.schema.description":
        "显示一个或多个 connector action 的 schema contract。",
    "commands.connector.schema.refresh.description":
        "清除所有本地缓存的 connector action schema。",
    "commands.connector.schema.refresh.summary":
        "清除 connector action schema cache",
    "commands.connector.schema.summary":
        "显示 connector action schema",
    "commands.connector.run.description":
        "校验输入数据，并运行一个 connector action。",
    "commands.connector.run.summary":
        "运行 connector action",
    "commands.connector.proxy.description":
        "通过已连接的 connector app 代理 provider API 请求。",
    "commands.connector.proxy.summary":
        "代理 connector API 请求",
    "commands.connector.apps.description":
        "列出已连接的 connector app，可选按单个服务过滤。",
    "commands.connector.apps.summary":
        "列出 connector app",
    "commands.connector.login.description":
        "校验并保存自部署 Connector 服务，使 connector 命令改用该服务而非 OOMOL 托管的 Connector。",
    "commands.connector.login.summary": "连接自部署 Connector",
    "commands.connector.logout.description": "移除已保存的自部署 Connector 配置。",
    "commands.connector.logout.summary": "断开自部署 Connector",
    "commands.completion.description": "输出受支持 shell 的补全脚本。",
    "commands.completion.summary": "生成 shell 补全脚本",
    "commands.internalCompletion.description": "返回动态 shell 补全候选项。",
    "commands.internalCompletion.summary": "返回 shell 补全候选项",
    "commands.config.description": "读取并更新持久化的用户配置。",
    "commands.config.summary": "管理持久化配置",
    "commands.config.get.description": "读取一个持久化配置值。",
    "commands.config.get.summary": "读取配置值",
    "commands.config.list.description": "查看当前已配置的全部持久化配置值。",
    "commands.config.list.summary": "查看已配置的配置值",
    "commands.config.path.description": "打印当前持久化配置文件路径。",
    "commands.config.path.summary": "显示配置文件路径",
    "commands.config.set.description": "持久化一个配置值。",
    "commands.config.set.summary": "持久化配置值",
    "commands.config.unset.description": "移除一个持久化配置值。",
    "commands.config.unset.summary": "移除配置值",
    "commands.telemetry.description":
        "查看并更新受隐私约束的 CLI telemetry 设置。",
    "commands.telemetry.summary": "管理 CLI telemetry",
    "commands.telemetry.disable.description":
        "关闭 CLI telemetry，并同步清空待发送 telemetry 事件。",
    "commands.telemetry.disable.summary": "关闭 CLI telemetry",
    "commands.telemetry.enable.description": "开启 CLI telemetry。",
    "commands.telemetry.enable.summary": "开启 CLI telemetry",
    "commands.telemetry.status.description":
        "显示 telemetry 的实际开关状态、device id 前缀、待发送数量和最后 flush 时间。",
    "commands.telemetry.status.summary": "显示 telemetry 状态",
    "commands.file.cleanup.description": "删除过期或陈旧的文件传输记录。",
    "commands.file.cleanup.summary": "清理文件传输记录",
    "commands.file.description": "管理临时文件传输。",
    "commands.file.list.description": "查看本地记录的临时文件上传记录。",
    "commands.file.list.summary": "查看上传文件列表",
    "commands.file.download.description": "从 URL 下载单个文件并保存到本地。",
    "commands.file.download.summary": "下载远程文件到本地",
    "commands.file.summary": "管理临时文件传输",
    "commands.file.upload.description": "上传文件，并在本地保存带签名的下载地址。",
    "commands.file.upload.summary": "上传文件",
    "commands.flow.description": "运行 Open Flow CLI，并将后续参数原样传递给它。",
    "commands.flow.summary": "运行 Open Flow",
    "arguments.flowArgs": "传递给 Open Flow 的参数",
    "errors.flow.commandEntryInvalid": "{path} 中的 Open Flow 命令入口无效。",
    "errors.flow.commandEntryLoadFailed":
        "无法加载 {path} 中的 Open Flow 命令入口：{message}",
    "errors.flow.serverConfigIncomplete":
        "必须同时设置 OO_OPEN_FLOW_URL 和 OO_OPEN_FLOW_TOKEN。",
    "errors.flow.serverOriginInvalid":
        "OO_OPEN_FLOW_URL 必须是不含凭据、路径、查询参数或片段的 HTTP(S) origin。",
    "errors.flow.teamRequired":
        "当前账号没有可用于打开 Open Flow Workbench 的团队。请重新运行 `oo login`，或使用 `oo team use <name>` 选择一个团队。",
    "commands.info.description":
        "打印 CLI 运行环境信息、本地存储路径以及检测到的 skill 代理。",
    "commands.info.summary": "显示 CLI 环境信息",
    "commands.install.description":
        "把一个由 oo 管理的 CLI 版本安装到本地托管运行时中。",
    "commands.install.summary": "安装 CLI",
    "commands.llm.config.description":
        "以 JSON 输出当前账号的 LLM client 配置。",
    "commands.llm.config.summary": "显示 LLM client 配置",
    "commands.llm.description":
        "导出当前账号可用的 LLM client 配置。",
    "commands.llm.json.description":
        "调用当前配置的 LLM，要求输出结构化 JSON，使用 JSON Schema 校验，并重试格式错误或不符合 schema 的响应。",
    "commands.llm.json.summary": "使用 LLM 生成已校验的 JSON",
    "commands.llm.summary": "管理 LLM client 配置",
    "commands.help.summary": "显示命令帮助",
    "commands.log.description": "查看持久化的 CLI debug 日志。",
    "commands.log.summary": "管理持久化 debug 日志",
    "commands.log.path.description": "打印当前持久化日志目录路径。",
    "commands.log.path.summary": "显示日志目录路径",
    "commands.log.print.description": "按序号打印某一份更早的持久化 debug 日志文件内容。",
    "commands.log.print.summary": "输出某一份更早的 debug 日志",
    "commands.login.description": "通过 device login、session token 或 API key 登录 OOMOL 账号。是 auth login 的别名。",
    "commands.login.summary": "登录 OOMOL 账号（auth login 的别名）",
    "commands.logout.description": "从持久化认证数据中移除当前账号。是 auth logout 的别名。",
    "commands.logout.summary": "登出当前账号（auth logout 的别名）",
    "commands.team.description":
        "列出当前账号可访问的团队，并管理团队相关命令（connector、variables、file upload）使用的默认团队身份。",
    "commands.team.summary": "管理团队身份",
    "commands.team.list.description":
        "列出当前活动账号可认证的团队，并标出当前默认团队。",
    "commands.team.list.summary": "列出可访问的团队",
    "commands.team.current.description":
        "显示未传 --team 时团队相关命令（connector、variables、file upload）使用的默认团队身份。",
    "commands.team.current.summary": "显示默认团队身份",
    "commands.team.use.description":
        "在确认账号可访问后，设置团队相关命令（connector、variables、file upload）使用的默认团队身份。",
    "commands.team.use.summary": "设置默认团队身份",
    "commands.search.description":
        "使用一个自由文本查询搜索 connector action。",
    "commands.search.summary": "搜索 connector action",
    "commands.skills.description": "管理本地 AI Agent skill。",
    "commands.skills.summary": "管理 AI Agent skill",
    "commands.skills.search.description":
        "使用自由文本通过 skills search API 搜索已发布的 skill。",
    "commands.skills.search.summary":
        "搜索已发布的 skill",
    "commands.skills.info.description":
        "查看当前环境中已安装的 bundled、registry 和 local skill。",
    "commands.skills.info.summary":
        "查看已安装的 skill",
    "commands.skills.locate.description":
        "输出已安装 skill 的本地路径。",
    "commands.skills.locate.summary": "定位 skill 路径",
    "commands.skills.sync.description":
        "通过 skills sync API 同步由 oo 管理的 registry skill。",
    "commands.skills.sync.summary": "同步 registry skill",
    "commands.skills.sync.upload.description":
        "将已安装且由 oo 管理的 registry skill 上传到 skills sync API。",
    "commands.skills.sync.upload.summary": "上传 registry skill",
    "commands.skills.sync.apply.description":
        "将已上传且由 oo 管理的 registry skill 安装到受支持的本地 skill 目录。",
    "commands.skills.sync.apply.summary": "应用已上传的 registry skill",
    "commands.skills.check.description":
        "检查当前环境是否有权限为指定 Agent 创建本地 skills。",
    "commands.skills.check.summary": "预检本地 skill 编辑环境",
    "commands.skills.init.description":
        "在指定 Agent 的 skill 目录中初始化本地 skill。",
    "commands.skills.init.summary": "初始化本地 skill",
    "commands.skills.adopt.description":
        "将已有本地工作流目录转换为由 oo 管理的本地 skill。",
    "commands.skills.adopt.summary": "接管已有 skill 工作流",
    "commands.skills.validate.description":
        "按照通用 skill 契约校验本地 skill 目录。",
    "commands.skills.validate.summary": "校验 skill 目录",
    "commands.skills.publish.description":
        "将一个 skill 转换为 OOMOL 包并发布。",
    "commands.skills.publish.summary": "发布 skill",
    "commands.skills.share.description":
        "分享已发布 skill，私有包会生成临时分享。",
    "commands.skills.share.summary": "分享已发布 skill",
    "commands.skills.install.description":
        "将内置或已发布 skill 安装到受支持的本地 skill 目录。",
    "commands.skills.install.summary": "安装 skill",
    "commands.skills.update.description":
        "将已安装且由 oo 管理的已发布 skill 更新到最新可用版本。",
    "commands.skills.update.summary": "更新由 oo 管理的 skill",
    "commands.skills.uninstall.description": "从受支持的本地 skill 目录移除由 oo 管理的 skill。传入包名会移除该包已安装的全部 skill。",
    "commands.skills.uninstall.summary": "移除一个受管理的 skill",
    "commands.skills.repair.description":
        "从可信 source 强制将一个或多个由 oo 管理的 skill 重新部署到一个或多个 Agent 的 skill 目录。",
    "commands.skills.repair.summary": "从可信 source 修复已安装的 skill",
    "options.skills.repair.skill":
        "要修复的 skill 名称（必填，可重复传入）",
    "options.skills.repair.agent":
        "目标 Agent 名称（可重复；缺省时为当前所有可用的受支持 Agent）",
    "skills.repair.success":
        "已为 {agentCount} 个 Agent 修复 {skillCount} 个 skill。",
    "skills.repair.success.line": "  {name}：{agents}",
    "skills.repair.failure":
        "有 {count} 个 skill-Agent 组合修复失败。",
    "skills.repair.failure.line": "  {name}（{agent}）：{reason}",
    "errors.skills.repair.skillRequired":
        "至少需要传入一个 --skill <name>。",
    "errors.skills.repair.localUnsupported":
        "skill {name} 是 local skill，不支持 repair；local skill 是 Agent 原生 source。",
    "errors.skills.repair.partialFailure":
        "有 {count} 个 skill-Agent 组合修复失败。",
    "errors.skills.install.partialFailure":
        "有 {count} 个 skill 操作失败。",
    "errors.skills.uninstall.partialFailure":
        "有 {count} 个 skill 操作失败。",
    "errors.skills.update.partialFailure":
        "有 {count} 个 skill 操作失败。",
    "errors.skills.sync.upload.partialFailure":
        "Skill sync upload 失败。",
    "errors.skills.sync.apply.partialFailure":
        "有 {count} 个 skill 操作失败。",
    "errors.skills.repair.sourceNotFound":
        "未找到由 oo 管理的 registry canonical source。",
    "errors.skills.repair.sourceInvalid":
        "registry canonical metadata 缺失或不是 registry skill。",
    "errors.skills.repair.invalidPath":
        "目标路径超出受管 skills 目录范围。",
    "errors.skills.repair.writeFailed":
        "写入 skill source 到目标 Agent 目录失败。",
    "config.set.success": "已将 {key} 设置为 {value}。",
    "config.unset.success": "已移除 {key}。",
    "telemetry.disable.success": "已关闭 telemetry。",
    "telemetry.enable.success": "已开启 telemetry。",
    "telemetry.status.deviceId": "device_id: {value}",
    "telemetry.status.enabled": "enabled: {value}",
    "telemetry.status.lastFlush": "last_flush: {value}",
    "telemetry.status.none": "none",
    "telemetry.status.pending": "pending: {value}",
    "errors.commander.excessArguments": "提供了过多的参数。",
    "errors.commander.invalidArgument": "参数无效：{value}。",
    "errors.commander.missingArgument": "缺少必填参数：{value}。",
    "errors.commander.missingMandatoryOptionValue":
        "缺少必填选项的值：{value}。",
    "errors.commander.optionMissingArgument": "选项缺少值：{value}。",
    "errors.commander.suggestion": "你是想输入 {value} 吗？",
    "errors.commander.unknownCommand": "未知命令：{value}。",
    "errors.commander.unknownOption": "未知选项：{value}。",
    "errors.auth.apiKeyInvalid": "API key 无效或已过期。",
    "errors.auth.apiKeyRequired": "API key 不能为空。",
    "errors.auth.loginInvalidResponse": "auth login 服务返回了不受支持的响应内容。",
    "errors.auth.loginMethodConflict": "--api-key 与 --session-token 只能使用其中一个。",
    "errors.auth.loginRequestError": "auth login 请求失败：{message}",
    "errors.auth.loginRequestFailed": "auth login 请求返回了 HTTP {status}。",
    "errors.auth.loginTimeout": "等待 device login 完成超过 {timeout}，已超时。",
    "errors.auth.noSavedAccounts": "没有可切换的认证账号。",
    "errors.auth.accountSelectorAmbiguous":
        "有多个已保存账号匹配 {selector}，请改用账号 ID。",
    "errors.auth.accountSelectorNotFound":
        "没有已保存账号匹配 {selector}，请使用账号 ID 或 endpoint/name。",
    "errors.auth.required":
        "使用此命令前请先登录。",
    "errors.auth.requiredConnectorOnly":
        "自部署 Connector 仅支持 connector 相关命令。此命令需要 OOMOL 账号，请先运行 `oo auth login`。",
    "errors.auth.sessionTokenRequired": "session token 不能为空。",
    "errors.auth.switch.userAmbiguous":
        "存在多个 name 为 {value} 的账号。请通过 --user <account-id> 进行消歧。",
    "errors.auth.switch.userNotFound":
        "没有匹配 {value} 的已保存账号。",
    "errors.auth.web.invalidResponse": "session code 服务返回了不受支持的响应内容。",
    "errors.auth.web.redirectInvalid":
        "不允许跳转到 {value}。请使用 {endpoint} 或其子域名下的 http(s) URL。",
    "errors.auth.web.requestError": "session code 请求失败：{message}",
    "errors.auth.web.requestFailed": "session code 请求返回了 HTTP {status}。",
    "errors.billing.insufficientCredit":
        "你的 OOMOL 账户余额不足。请充值后再重试：{url}",
    "errors.authStore.invalidToml": "认证文件 {path} 不是有效的 TOML。",
    "errors.authStore.invalidSchema": "认证文件 {path} 的结构不受支持。",
    "errors.authStore.readFailed": "读取认证文件 {path} 失败。",
    "errors.authStore.writeFailed": "写入认证文件 {path} 失败。",
    "errors.connector.teamUnsupported":
        "自部署 Connector 不支持 --team 选项。",
    "errors.connector.selfHostedUnreachable":
        "无法连接自部署 Connector（{url}）。请确认服务已启动，或运行 `oo connector login` 重新配置。",
    "errors.connectorLogin.invalidToken":
        "Connector 令牌不能为空，且不能包含空白或控制字符。",
    "errors.connectorLogin.invalidUrl":
        "Connector 地址 {url} 不是有效的 http(s) URL。",
    "errors.connectorLogin.notConnectorServer":
        "{url} 未返回 Connector 健康检查响应。",
    "errors.connectorLogin.unauthorized":
        "Connector 服务拒绝了该请求（HTTP 401）。请在 {accessUrl} 创建 Runtime Token 后重试。",
    "errors.connectorLogin.unexpectedStatus":
        "Connector 服务 {url} 返回了 HTTP {status}。",
    "errors.connectorLogin.unreachable":
        "无法连接 Connector 服务 {url}：{message}",
    "errors.connectorStore.invalidToml": "Connector 配置文件 {path} 不是有效的 TOML。",
    "errors.connectorStore.invalidSchema": "Connector 配置文件 {path} 的结构不受支持。",
    "errors.connectorStore.readFailed": "读取 Connector 配置文件 {path} 失败。",
    "errors.connectorStore.writeFailed": "写入 Connector 配置文件 {path} 失败。",
    "errors.shared.invalidFormat":
        "无效的 format：{value}。请使用 json。",
    "errors.shared.invalidPositiveIntegerOption":
        "{option} 的值无效：{value}。请使用大于等于 1 的整数。",
    "errors.shared.networkRestrictedSandboxHint":
        "当前环境可能在网络受限的沙箱中，请尝试提权。",
    "errors.shared.stdinInputConsumed":
        "同一条命令中只能有一个选项通过 @- 读取 stdin。",
    "errors.shared.stdinInputTty":
        "@- 需要管道输入；拒绝从交互式终端读取。",
    "errors.connectorApps.invalidResponse":
        "connector app 列表返回了不受支持的响应内容。",
    "errors.connectorApps.requestError":
        "获取 connector app 列表失败：{message}",
    "errors.connectorApps.requestFailed":
        "获取 connector app 列表返回了 HTTP {status}。",
    "errors.team.envIdNotAccessible":
        "无法使用 OO_TEAM_ID 指定的团队 id “{teamId}”：{reason}。运行 `oo team list` 查看可用的团队。",
    "errors.team.envNameNotAccessible":
        "当前活动账号无法访问 OO_TEAM_NAME 指定的团队 “{team}”。运行 `oo team list` 查看可用的团队。",
    "errors.team.accountDefaultNotAccessible":
        "无法使用已保存的默认团队 “{team}”：{reason}。运行 `oo team use <name>` 选择其他团队，或重新运行 `oo login` 刷新默认团队。",
    "errors.team.invalidResponse":
        "团队列表返回了不受支持的响应内容。",
    "errors.team.nameEmpty": "团队名称不能为空。",
    "errors.team.notAccessible":
        "当前活动账号无法访问团队 “{team}”。运行 `oo team list` 查看可用的团队。",
    "errors.team.requestError": "获取团队列表失败：{message}",
    "errors.team.requestFailed":
        "获取团队列表返回了 HTTP {status}。",
    "errors.team.teamEmpty":
        "--team 的值不能为空。",
    "errors.connectorMetadata.invalidResponse":
        "connector action 元数据返回了不受支持的响应内容。",
    "errors.connectorMetadata.requestError":
        "获取 connector action 元数据失败：{message}",
    "errors.connectorMetadata.requestFailed":
        "获取 connector action 元数据返回了 HTTP {status}。",
    "errors.connectorRun.appIdEmpty": "--app-id 不能为空。",
    "errors.connectorRun.actionRequired":
        "--action 选项为必填。",
    "errors.connectorRun.connectionSelectorConflict": "--app-id 不能与 --connection-name 同时使用。",
    "errors.connectorRun.connectionNameEmpty":
        "--connection-name 的值不能为空。",
    "errors.connectorRun.dataFilePathRequired":
        "@data 文件路径不能为空。",
    "errors.connectorRun.dataReadFailed":
        "读取 {path} 中的输入数据失败：{message}",
    "errors.connectorRun.invalidActionSchema":
        "connector action 的输入 schema 无效：{message}",
    "errors.connectorRun.invalidDataJson":
        "--data 的值不是合法 JSON：{message}",
    "errors.connectorRun.invalidFileReference":
        "--data 中 {path} 处的文件引用无效。请使用只包含非空 \"$file\" 路径的对象，例如 {\"$file\": \"./report.pdf\"}。",
    "errors.connectorRun.fileReferenceNotFile":
        "文件引用路径 {path} 不是普通文件。",
    "errors.connectorRun.fileReferenceReadFailed":
        "读取引用文件 {path} 失败：{message}",
    "errors.connectorRun.fileReferenceTooLarge":
        "引用文件 {path} 大小为 {size} 字节，超过 500 MiB（{max} 字节）上限。",
    "errors.connectorRun.invalidPayload":
        "connector action 的输入 payload 无效：{message}",
    "errors.connectorRun.invalidResponse":
        "connector action 运行返回了不受支持的响应内容。",
    "errors.connectorRun.asyncFailed":
        "异步 connector action 返回失败状态 {state}。",
    "errors.connectorRun.asyncHandleMissing":
        "异步 connector action 的 submit 响应缺少 handle 字段 {field}。",
    "errors.connectorRun.asyncResultMissing":
        "异步 connector action 轮询响应缺少结果字段 {field}。",
    "errors.connectorRun.asyncStateMissing":
        "异步 connector action 轮询响应缺少状态字段 {field}。",
    "errors.connectorRun.asyncTimedOut":
        "等待异步 connector action {action} 超时。",
    "errors.connectorRun.asyncUnknownState":
        "异步 connector action 返回了不支持的状态 {state}。",
    "errors.connectorRun.requestError":
        "运行 connector action 失败：{message}",
    "errors.connectorRun.approvalRequired":
        "Action {action} 尚未执行（HTTP {status}，errorCode: {errorCode}）。该操作的策略要求执行前由用户确认。请向用户说明本次操作及关键参数并征得确认；只有用户确认后，或用户已明确表示该操作无需确认时，才保持关键参数不变并使用 --approval 重试相同操作；关键参数有变化时需重新确认。用户最初要求执行该操作不算作确认。",
    "errors.connectorRun.asyncApprovalRequired":
        "任务已成功提交，但本次结果查询 {action} 尚未执行（HTTP {status}，errorCode: {errorCode}）。请先让用户确认本次结果查询，除非用户已明确表示无需确认。用户确认后，使用原团队、连接和恢复参数，带 --wait 和 --approval 继续结果查询。不要重新提交任务。\n恢复 JSON：\n{recovery}",
    "errors.connectorRun.requestFailed":
        "Connector action {action} 返回了 HTTP {status}。",
    "errors.connectorRun.requestFailedWithBody":
        "Connector action {action} 返回了 HTTP {status}：{body}",
    "errors.connectorRun.requestFailedWithCode":
        "Connector action {action} 返回了 HTTP {status}（errorCode: {errorCode}）。",
    "errors.connectorRun.requestFailedWithMessage":
        "Connector action {action} 返回了 HTTP {status}：{message}",
    "errors.connectorRun.requestFailedWithMessageAndCode":
        "Connector action {action} 返回了 HTTP {status}（errorCode: {errorCode}）：{message}",
    "errors.connectorRun.waitUnsupported":
        "--wait 选项仅支持带有异步结果 lifecycle 的 connector action。",
    "errors.connectorRun.waitModeConflict":
        "--wait 和 --wait-result 只能使用其中一个。",
    "errors.connectorRun.waitResultActionUnsupported":
        "--wait-result 配置的结果 action {action} 必须声明异步结果 lifecycle。",
    "errors.connectorRun.waitResultUnsupported":
        "--wait-result 选项仅支持带有异步 submit lifecycle 的 connector action。",
    "errors.connectorProxy.dataConflict":
        "--data 和拆分的 proxy request 选项只能使用其中一种。",
    "errors.connectorProxy.dataFilePathRequired":
        "@data 文件路径不能为空。",
    "errors.connectorProxy.dataReadFailed":
        "读取 proxy request 数据 {path} 失败：{message}",
    "errors.connectorProxy.endpointRequired":
        "省略 --data 时必须传入 --endpoint。",
    "errors.connectorProxy.invalidBodyJson":
        "--body 的值不是有效 JSON：{message}",
    "errors.connectorProxy.invalidDataJson":
        "--data 的值不是有效 JSON：{message}",
    "errors.connectorProxy.invalidHeadersJson":
        "--headers 的值不是有效 JSON：{message}",
    "errors.connectorProxy.invalidPayload":
        "Connector proxy request payload 无效：{message}",
    "errors.connectorProxy.invalidQueryJson":
        "--query 的值不是有效 JSON：{message}",
    "errors.connectorProxy.invalidResponse":
        "Connector proxy 响应内容不受支持。",
    "errors.connectorProxy.requestError":
        "Connector proxy 请求失败：{message}",
    "errors.connectorProxy.requestFailed":
        "Connector proxy service {service} 返回了 HTTP {status}。",
    "errors.connectorProxy.requestFailedWithBody":
        "Connector proxy service {service} 返回了 HTTP {status}：{body}",
    "errors.connectorProxy.requestFailedWithCode":
        "Connector proxy service {service} 返回了 HTTP {status}（errorCode: {errorCode}）。",
    "errors.connectorProxy.requestFailedWithMessage":
        "Connector proxy service {service} 返回了 HTTP {status}：{message}",
    "errors.connectorProxy.requestFailedWithMessageAndCode":
        "Connector proxy service {service} 返回了 HTTP {status}（errorCode: {errorCode}）：{message}",
    "errors.connectorSchema.actionIdRequired":
        "请至少提供一个 <service>.<action> 形式的 action id。",
    "errors.connectorSchema.invalidActionId":
        "无效的 action id “{actionId}”。请使用 <service>.<action> 形式，例如 cal.create_schedule。",
    "errors.connectorSchema.legacyActionSingleService":
        "--action 选项只接受一个纯服务名（不含点号）。若要按标识查询一个或多个 action，请省略 --action 并改用 <service>.<action> 形式的参数。",
    "errors.connectorSearch.teamConflict": "--all-teams 不能与 --team 同时使用。",
    "errors.connectorSearch.allTeamsUnsupported": "--all-teams 需要 OOMOL 托管 connector 和用户身份。",
    "errors.connectorSearch.invalidResponse":
        "connector action 搜索返回了不受支持的响应内容。",
    "errors.connectorSearch.requestError":
        "connector action 搜索请求失败：{message}",
    "errors.connectorSearch.requestFailed":
        "connector action 搜索请求返回了 HTTP {status}。",
    "errors.llmJson.authFailed":
        "LLM 请求返回了 HTTP {status}。请检查当前账号认证信息。",
    "errors.llmJson.endpointNotFound":
        "LLM chat completions endpoint 返回了 HTTP {status}。请使用 oo llm config 提供的规范化 endpoint。",
    "errors.llmJson.inputFilePathRequired":
        "@input 文件路径不能为空。",
    "errors.llmJson.inputReadFailed":
        "读取 {path} 中的输入失败：{message}",
    "errors.llmJson.invalidInputJson":
        "--input 的值不是合法 JSON：{message}",
    "errors.llmJson.invalidMaxRetries":
        "{option} 的值无效：{value}。请使用 0 到 {max} 之间的整数。",
    "errors.llmJson.invalidResponse":
        "LLM 响应内容不受支持。",
    "errors.llmJson.invalidSchema":
        "响应 JSON Schema 无效：{message}",
    "errors.llmJson.invalidSchemaJson":
        "--schema 的值不是合法 JSON：{message}",
    "errors.llmJson.rateLimited":
        "LLM 请求返回了 HTTP {status}。请稍后重试或降低请求频率。",
    "errors.llmJson.requestError":
        "LLM 请求失败：{message}",
    "errors.llmJson.requestFailed":
        "LLM 请求返回了 HTTP {status}。",
    "errors.llmJson.schemaFilePathRequired":
        "@schema 文件路径不能为空。",
    "errors.llmJson.schemaReadFailed":
        "读取 {path} 中的 schema 失败：{message}",
    "errors.llmJson.schemaRequired":
        "--schema 选项为必填。",
    "errors.llmJson.systemFilePathRequired":
        "@system 文件路径不能为空。",
    "errors.llmJson.systemReadFailed":
        "读取 {path} 中的 system prompt 失败：{message}",
    "errors.llmJson.unsupportedRootSchema":
        "当前 endpoint 要求响应 JSON Schema 的根类型必须是 object。",
    "errors.llmJson.validationFailed":
        "重试后 LLM 仍未返回符合 schema 的合法 JSON：{message}",
    "errors.completion.invalidShell":
        "不支持的 shell：{value}。请使用 bash、zsh 或 fish。",
    "errors.checkUpdate.failed": "检查 CLI 更新失败。",
    "errors.config.invalidKey": "无效的配置键：{value}。",
    "errors.config.invalidLangValue":
        "无效的 lang 值：{value}。请使用 en 或 zh。",
    "errors.config.invalidFileDownloadOutDirValue":
        "无效的 file.download.out_dir 值：{value}。请使用非空路径。",
    "errors.config.invalidTelemetryEnabledValue":
        "无效的 telemetry.enabled 值：{value}。请使用 true 或 false。",
    "errors.config.invalidBundledSkillAutoSyncValue":
        "无效的 skills.bundled.auto_sync 值：{value}。请使用 true 或 false。",
    "errors.skills.invalidPath":
        "skill 名称 {name} 解析到了本地 skill 目录之外。",
    "errors.skills.init.invalidIcon":
        "--icon 的值无效。请使用非空 icon 引用。",
    "errors.skills.init.agentRequired":
        "缺少必填的 --agent。请使用 {agents}。",
    "errors.skills.init.invalidAgent":
        "不支持的 skill Agent：{value}。请使用 {agents}。",
    "errors.skills.init.invalidTitle":
        "--title 的值无效。请使用非空显示标题。",
    "errors.skills.init.descriptionRequired":
        "缺少必填的 --description。请为生成的 skill 提供简洁的触发描述。",
    "errors.skills.init.invalidName":
        "无效的 skill 名称：{value}。请使用可规范化为小写短横线格式的名称。",
    "errors.skills.init.nameConflict":
        "skill 名称 {name} 已被 {path} 使用。如需将该目录转换为由 oo 管理的本地 skill，请使用 oo skills adopt。",
    "errors.skills.adopt.foreignMetadata":
        "无法接管 {path} 中的 skill，因为其 .oo-metadata.json 属于其他由 oo 管理的 skill 或无效。",
    "errors.skills.adopt.invalidAgent":
        "不支持的 skill Agent：{value}。请使用 {agents}。",
    "errors.skills.adopt.invalidDescription":
        "--description 的值无效。请为接管的 skill 提供非空触发描述。",
    "errors.skills.adopt.invalidName":
        "无效 skill 名称：{value}。请使用 --name 并提供可规范化为小写短横线格式的值。",
    "errors.skills.adopt.invalidSkillMarkdown":
        "无法接管已有 SKILL.md，因为其 frontmatter 不是有效 YAML。",
    "errors.skills.adopt.pathMissing":
        "无法接管不存在的目录 {path}。",
    "errors.skills.adopt.pathNotDirectory":
        "无法接管 {path}，因为它不是目录。",
    "errors.skills.check.agentRequired":
        "缺少必填的 --agent。请使用 {agents}。",
    "errors.skills.check.invalidAgent":
        "不支持的 skill Agent：{value}。请使用 {agents}。",
    "errors.skills.publish.invalidPackageMetadata":
        "skill 包元数据无效：{message}",
    "errors.skills.locate.invalidAgent":
        "不支持的 skill Agent：{value}。请使用 {agents}。",
    "errors.skills.locate.ambiguous":
        "skill {name} 匹配到多个本地路径。请传入 --agent，或直接发布其中一个路径：\n{paths}",
    "errors.skills.locate.invalidSkillId":
        "无效的 skill id：{name}。请给 locate 传入 skill id；如需发布路径，请直接传给 oo skills publish。",
    "errors.skills.locate.notFound":
        "无法在已安装 skill 路径中找到 skill {name}。",
    "errors.skills.publish.invalidSkillFile":
        "无法发布 {path} 中的 skill：{message}",
    "errors.skills.publish.invalidOwnershipMetadata":
        "无法发布该 skill，因为位于 {path} 的 oo 元数据文件无效。",
    "errors.skills.publish.invalidVisibility":
        "无效的 skill 发布可见性：{value}。请使用 private 或 public。",
    "errors.skills.publish.bundledSkill":
        "不能直接发布内置 skill {name}，因为它由 oo CLI 版本管理。请先创建本地 skill 再发布。",
    "errors.skills.publish.envApiKeyPackageName":
        "使用 OO_API_KEY 发布时需要显式的带 scope 的包名。请在 skill 的 frontmatter 中添加 `packageName`（例如 `@scope/name`）。",
    "errors.skills.share.localSkillAmbiguous":
        "本地 skill {name} 存在于多个本地来源（{agents}）。请传入 --agent 选择要分享的 Agent 本地 skill。",
    "errors.skills.publish.registryPackageConfirmationRequired":
        "skill {name} 安装自 {packageName}。请在交互式终端中确认是否将它发布为 {targetPackageName}。",
    "errors.skills.publish.registryPackageMismatch":
        "已取消将 skill {name} 发布为 {targetPackageName}：它安装自 {packageName}。",
    "errors.skills.publish.remotePackageHasBlocks":
        "已取消将 skill {name} 发布为 {packageName}：远端包 {packageName}@{version} 中存在区块。",
    "errors.skills.publish.remotePackageHasBlocksConfirmationRequired":
        "远端包 {packageName}@{version} 中存在区块。请在交互式终端中确认是否将 skill {name} 发布为 {packageName}。",
    "errors.skills.publish.remotePackageInvalidVersion":
        "无法将 skill {name} 发布为 {packageName}：远端包 {packageName}@{version} 的版本不是有效 semver。",
    "errors.skills.publish.requestError":
        "skill 包发布请求失败：{message}",
    "errors.skills.publish.requestFailed":
        "skill 包发布请求返回了 HTTP {status}：{message}",
    "errors.skills.publish.visibilityRequired":
        "包 {packageName} 没有可沿用的已有可见性。请在交互式终端中运行，或传入 --visibility private / --visibility public。",
    "errors.skills.list.invalidAgent":
        "不支持的 skill Agent：{value}。请使用 {agents}。",
    "errors.skills.uninstall.invalidAgent":
        "不支持的 skill Agent：{value}。请使用 {agents}。",
    "errors.skills.publish.skillNotFound":
        "无法在 {name} 找到 skill 目录或 SKILL.md。可使用 oo skills locate <skill-id> 解析已安装 skill 路径。",
    "errors.skills.share.cancelled":
        "已取消分享 skill {name}。",
    "errors.skills.share.confirmationRequired":
        "分享前需要确认 skill。请重新运行并传入 -y，以分享来自 {packageName} 的 skill {name}。",
    "errors.skills.share.invalidNumberOption":
        "{option} 的值无效：{value}。请使用数字。",
    "errors.skills.share.invalidResponse":
        "skill 包分享响应无效。",
    "errors.skills.share.notPublished":
        "package 或 skill {name} 尚未发布。",
    "errors.skills.share.referenceRequired":
        "请提供要分享的 skill id、package 名称或 skill 目录路径。",
    "errors.skills.share.requestError":
        "skill 包分享请求失败：{message}",
    "errors.skills.share.requestFailed":
        "skill 包分享请求返回了 HTTP {status}。",
    "errors.fileDownload.downloadFailed":
        "下载文件到 {path} 失败：{message}",
    "errors.fileDownload.invalidExt":
        "--ext 的值无效：{value}。请使用非空且不包含路径分隔符的扩展名。",
    "errors.fileDownload.invalidName":
        "--name 的值无效：{value}。请使用非空且不包含路径分隔符的文件名。",
    "errors.fileDownload.invalidUrl":
        "无效的 URL：{value}。请使用 http 或 https URL。",
    "errors.fileDownload.outDirCreateFailed":
        "准备输出目录 {path} 失败：{message}",
    "errors.fileDownload.outDirNotDirectory":
        "输出路径 {path} 已存在且不是目录。",
    "errors.fileDownload.requestError":
        "下载请求失败：{message}",
    "errors.fileDownload.requestFailed":
        "下载请求返回了 HTTP {status}。",
    "errors.fileList.invalidStatus":
        "无效的 status：{value}。请使用 active 或 expired。",
    "errors.fileUpload.invalidRegion":
        "无效的上传区域：{value}。请使用 global 或 cn。",
    "errors.fileUpload.invalidResponse":
        "文件上传服务返回了不受支持的响应内容。",
    "errors.fileUpload.pathNotFile":
        "路径 {path} 不是普通文件。",
    "errors.fileUpload.readFailed":
        "读取文件 {path} 的元数据失败：{message}",
    "errors.fileUpload.requestError":
        "文件上传请求失败：{message}",
    "errors.fileUpload.requestFailed":
        "文件上传请求返回了 HTTP {status}。",
    "errors.fileUpload.tooLarge":
        "文件 {path} 的大小为 {size} 字节，超出了 500 MiB 上限 {max} 字节。",
    "errors.lang.invalidFlag":
        "--lang 的值无效：{value}。请使用 en 或 zh。",
    "errors.skillsSearch.invalidResponse":
        "skills 搜索服务返回了不受支持的响应内容。",
    "errors.skillsSearch.requestError":
        "skills 搜索请求失败：{message}",
    "errors.skillsSearch.requestFailed":
        "skills 搜索请求返回了 HTTP {status}。",
    "errors.packageInfo.invalidPackageSpecifier":
        "无效的包标识：{value}。",
    "errors.packageInfo.invalidResponse":
        "包信息服务返回了不受支持的响应内容。",
    "errors.packageInfo.requestError":
        "包信息请求失败：{message}",
    "errors.packageInfo.requestFailed":
        "包信息请求返回了 HTTP {status}。",
    "errors.skills.agentNotInstalled":
        "未检测到 {agentName} 安装。期望的 {agentName} 根目录为 {path}。",
    "errors.skills.noSupportedBundledSkillHosts":
        "未检测到已安装的受支持 Agent。期望其中之一位于：{paths}。",
    "errors.skills.install.agentFormatRequiresOutDir":
        "--agent-format 只能与 --out-dir 一起使用。",
    "errors.skills.install.confirmationRequired":
        "Skill {name} 已存在，且需要在交互终端中确认覆盖。",
    "errors.skills.install.invalidOutDir":
        "--out-dir 需要一个非空的目录路径。",
    "errors.skills.install.invalidAgentFormat":
        "不受支持的 agent 格式：{value}。请使用 {agents}。",
    "errors.skills.install.invalidArchive":
        "下载的包归档中不包含 {name} 对应的有效 skill 目录。",
    "errors.skills.install.invalidPackageInfo":
        "skills install 使用的包信息服务返回了不受支持的响应内容。",
    "errors.skills.install.invalidPackageSpecifier":
        "无效的 skills 包标识：{value}。",
    "errors.skills.install.noPublishedSkills":
        "包 {packageName} 没有发布任何 skill。",
    "errors.skills.list.invalidSource":
        "无效的 source：{value}。请使用 bundled、registry 或 local。",
    "errors.skills.sync.invalidResponse":
        "skills sync 服务返回了不受支持的响应内容。",
    "errors.skills.sync.invalidSource":
        "无效的 sync source：{value}。请使用 registry。",
    "errors.skills.sync.requestError":
        "skills sync 请求失败：{message}",
    "errors.skills.sync.requestFailed":
        "skills sync 请求返回了 HTTP {status}。",
    "errors.skills.install.packageDownloadError":
        "下载 skills 包失败：{message}",
    "errors.skills.install.packageDownloadFailed":
        "skills 包下载请求返回了 HTTP {status}。",
    "errors.skills.install.packageInfoRequestError":
        "skills install 的包信息请求失败：{message}",
    "errors.skills.install.packageInfoRequestFailed":
        "skills install 的包信息请求返回了 HTTP {status}。",
    "errors.skills.install.skillNotFound":
        "在包 {packageName} 中未找到 skill {name}。",
    "errors.skills.skillFilterNoMatch":
        "指定的 skill 都不存在。可用的 skill：{skills}。",
    "errors.skills.update.bundledUnsupported":
        "内置 skill {name} 由 oo 管理，不能通过 skills update 更新。请改用 oo skills add {name}。",
    "errors.skills.update.packageNotInstalled":
        "没有任何已安装的 oo 管理 skill 属于包 {packageName}。",
    "errors.skills.uninstall.packageNotInstalled":
        "没有任何已安装的 oo 管理 skill 属于 {name}。",
    "errors.skills.nameConflict":
        "Skill 名称 {name} 已被 {path} 中的非 OOMOL skill 占用。",
    "errors.skills.storageConflict":
        "{path} 中用于 {name} 的内置 skill 存储目录已被非 OOMOL 内容占用。",
    "errors.skills.notInstalled":
        "Skill {name} 未安装在 {path}。",
    "errors.skills.notManaged":
        "{name} 不是由 oo 管理的 skill，无法移除。",
    "errors.skills.check.storageNotWritable":
        "本地 skill 存储目录 {path} 不可写：{message}",
    "errors.skills.validate.failed":
        "Skill 校验失败：{message}",
    "errors.store.invalidToml": "配置文件 {path} 不是有效的 TOML。",
    "errors.store.invalidSchema": "配置文件 {path} 的结构不受支持。",
    "errors.store.readFailed": "读取配置文件 {path} 失败。",
    "errors.store.writeFailed": "写入配置文件 {path} 失败。",
    "errors.selfUpdate.disabledByEnv":
        "self-update 已被环境变量 OO_NO_SELF_UPDATE 禁用。",
    "errors.selfUpdate.downloadError":
        "下载目标 CLI 版本失败：{message}",
    "errors.selfUpdate.downloadFailed":
        "CLI 下载请求返回了 HTTP {status}。",
    "errors.selfUpdate.downloadStalled":
        "下载长时间没有进度，自动重试后仍未完成，请稍后再试。",
    "errors.selfUpdate.downloadTimedOut":
        "下载目标 CLI 版本超时。",
    "errors.selfUpdate.invalidTargetVersion":
        "无效的目标 CLI 版本：{version}。请使用 semver 版本号。",
    "errors.selfUpdate.latestVersionUnavailable":
        "解析最新 CLI 版本失败。",
    "errors.selfUpdate.unsupportedPlatform":
        "当前平台 {platform}/{arch} 暂不支持 self-update。",
    "errors.selfUpdate.verifyEntrypointInvalid":
        "已安装的 CLI 入口文件 {path} 无效。",
    "errors.selfUpdate.verifyEntrypointMissing":
        "已安装的 CLI 入口文件 {path} 不存在。",
    "errors.selfUpdate.verifyTargetMissing":
        "已安装的 CLI 版本文件 {path} 不存在。",
    "errors.unexpected": "发生了未预期错误：{message}",
    "errors.log.invalidIndex":
        "无效的日志序号：{value}。请使用大于等于 1 的整数。",
    "log.print.missing": "未找到序号为 {index} 的 debug 日志。",
    "info.section.cli": "CLI",
    "info.section.agents": "代理",
    "info.section.features": "特性",
    "info.cli.version": "版本",
    "info.cli.platform": "操作系统",
    "info.cli.arch": "架构",
    "info.cli.storeDir": "存储目录",
    "info.cli.logDir": "日志目录",
    "info.cli.authFile": "认证文件",
    "info.cli.settingsFile": "配置文件",
    "info.agents.empty": "未检测到任何支持的 skill 代理。",
    "info.agents.skillDir": "Skill 目录",
    "info.agents.status.available": "已安装",
    "info.agents.status.no_skills": "尚未注入 skill",
    "info.agents.status.not_installed": "未安装",
    "info.features.empty": "暂未启用任何可选特性。",
    "checkUpdate.unavailable": "暂时无法检查更新，请稍后重试。",
    "checkUpdate.upToDate": "当前已是最新版本 {version}。",
    "checkUpdate.unsupportedVersion":
        "当前版本 {version} 暂不支持执行更新检查。",
    "update.available.message":
        "发现新版本 {currentVersion} → {latestVersion}",
    "update.available.command":
        "运行 {command} 进行升级",
    "commands.update.description":
        "把托管 CLI 安装更新到最新发布版本。",
    "commands.update.summary": "更新 CLI",
    "commands.uninstall.description":
        "卸载 CLI 运行时及其内置 skills。使用 --purge 可同时删除用户数据和全部由 oo 管理的 registry skills。",
    "commands.uninstall.summary": "卸载 CLI",
    "options.uninstall.yes": "跳过确认提示（非交互式终端下必须传入）",
    "options.uninstall.dryRun": "只打印将删除的内容，不实际删除",
    "options.uninstall.purge":
        "同时删除用户数据（auth、settings、cache、logs、telemetry）和全部由 oo 管理的 registry skills",
    "uninstall.plan.header": "oo 卸载计划",
    "uninstall.plan.removeRuntime": "将删除的运行时：",
    "uninstall.plan.removeSkills": "将删除的 skills：",
    "uninstall.plan.removeData": "将删除的用户数据：",
    "uninstall.plan.deferred": "在当前进程退出后删除：",
    "uninstall.plan.retained": "将保留：",
    "uninstall.plan.retainedSkill.registry": "  registry skill：{path}",
    "uninstall.plan.retainedSkill.local": "  local skill：{path}",
    "uninstall.plan.retainedSkill.unmanaged": "  未受管：{path}",
    "uninstall.plan.item": "  {label}：{path}",
    "uninstall.plan.nothing": "没有可删除的内容。",
    "uninstall.confirm.prompt":
        "这将卸载 oo 并删除上面列出的内容。是否继续？[y/N] ",
    "uninstall.confirm.purgePrompt":
        "这将卸载 oo，并**永久删除**你的 auth、settings 以及全部由 oo 管理的 registry skills。是否继续？[y/N] ",
    "uninstall.confirm.invalid": "请输入 y 或 n。",
    "uninstall.confirm.cancelled": "已取消卸载。",
    "uninstall.error.confirmationRequired":
        "未确认，拒绝卸载。在非交互式终端中请加 --yes 重试。",
    "uninstall.busy":
        "还有另一个 oo 进程（pid {pid}）在运行。请先关闭它再重试。",
    "uninstall.partialFailure":
        "卸载未能删除 {count} 个路径。请检查权限后重试。",
    "uninstall.success": "oo 已卸载。",
    "uninstall.success.scheduled":
        "oo 运行时清理已计划；可执行文件会在当前进程退出后删除。",
    "uninstall.packageManager":
        "oo 是通过 {method} 安装的。已删除 oo 管理的 skills；请用以下命令删除二进制：{command}",
    "uninstall.unknown":
        "无法定位当前可执行文件对应的受管 oo 安装。仅删除了 oo 管理的 skills；请手动删除二进制。",
    "commands.skills.checkUpdate.description":
        "检查已安装的 registry skill 是否有可用更新，仅查询不下载也不写入。",
    "commands.skills.checkUpdate.summary":
        "检查 registry skill 是否有更新",
    "skills.checkUpdate.allCurrent":
        "已检查的 registry skill 均为最新。",
    "skills.checkUpdate.summary":
        "{updates} 个可升级，{repairs} 个需修复，{current} 个已最新，{failed} 个失败。",
    "skills.checkUpdate.updatesHeader": "可升级：",
    "skills.checkUpdate.updatesLine":
        "  {skillId}  {packageName}  {currentVersion} -> {latestVersion}",
    "skills.checkUpdate.repairsHeader": "需修复：",
    "skills.checkUpdate.repairsLine":
        "  {skillId}  {packageName}  {currentVersion}",
    "skills.checkUpdate.failuresHeader": "失败：",
    "skills.checkUpdate.failuresLine":
        "  {skillId}：{message}",
    "commands.skills.agents.description":
        "选择 oo 向哪些 Agent 添加 skill。默认是所有 home 目录已存在的受支持 Agent。",
    "commands.skills.agents.summary": "选择接收 skill 的 Agent",
    "commands.skills.agents.list.description":
        "列出受支持的 Agent，以及 oo 是否向它们添加 skill。",
    "commands.skills.agents.list.summary": "列出接收 skill 的 Agent",
    "commands.skills.agents.disable.description":
        "不再向指定 Agent 添加 skill，并删除 oo 已添加到其中的内置和 registry skill。在这些 Agent 中创建的本地 skill 会保留。",
    "commands.skills.agents.disable.summary": "停止向 Agent 添加 skill",
    "commands.skills.agents.enable.description":
        "重新向指定 Agent 添加 skill，立即生效。",
    "commands.skills.agents.enable.summary": "重新向 Agent 添加 skill",
    "arguments.skills.agents.disable.agents": "不再添加 skill 的 Agent(可指定多个)",
    "arguments.skills.agents.enable.agents": "重新添加 skill 的 Agent(可指定多个)",
    "errors.skills.agents.missingAgent":
        "请至少传入一个 Agent。支持的 Agent：{agents}。",
    "errors.skills.agents.invalidAgent":
        "不支持的 skill Agent：{value}。请使用 {agents}。",
    "errors.skills.agents.universalRequired":
        "universal 不能停用：其他 Agent 会链接到 ~/.agents/skills 中的 skill。",
    "errors.skills.agents.disableFailed":
        "设置已保存，但以下内容未能删除：{targets}。请再次运行 `oo skills agents disable {agents}` 完成操作。",
    "errors.skills.agents.enableFailed":
        "设置已保存，但以下内容未能添加：{targets}。请再次运行 `oo skills agents enable {agents}` 完成操作。",
    "skills.agents.disable.success": "oo 不再向以下 Agent 添加 skill：{agents}",
    "skills.agents.disable.line": "  {agent}：已删除 {count} 个 skill",
    "skills.agents.disable.notInstalled": "  {agent}：未安装，没有可删除的内容",
    "skills.agents.disable.sharedDirectory":
        "  {agent}：保留其中的 skill，因为有已启用的 Agent 使用同一个 skill 目录",
    "skills.agents.enable.success": "oo 重新向以下 Agent 添加 skill：{agents}",
    "skills.agents.enable.line": "  {agent}：{count} 个 skill 可用",
    "skills.agents.enable.notInstalled":
        "  {agent}：未安装，安装后会自动添加 skill",
    "skills.agents.enable.skipped":
        "  {agent}：跳过 {count} 个名称已被占用的 skill：{skills}",
    "skills.agents.list.line": "{agent} ({id})：{state}",
    "skills.agents.list.lineNotInstalled": "{agent} ({id})：{state}，未安装",
    "skills.agents.state.disabled": "已停用",
    "skills.agents.state.enabled": "已启用",
    "commands.skills.autoTrigger.description":
        "控制 agent 能否自行加载内置 skill。关闭自动触发后 skill 仍然安装着、仍可按名调用，同时会重新发布内置 skill，使改动对每个 agent 生效。",
    "commands.skills.autoTrigger.summary": "控制内置 skill 的自动触发",
    "commands.skills.autoTrigger.off.description":
        "把指定的内置 skill 改为仅手动触发；使用 --all 把所有内置 skill 改为仅手动触发，包括后续版本新增的。",
    "commands.skills.autoTrigger.off.summary": "关闭自动触发",
    "commands.skills.autoTrigger.on.description":
        "重新允许 agent 自行加载指定的内置 skill；使用 --all 把所有内置 skill 恢复为默认。",
    "commands.skills.autoTrigger.on.summary": "开启自动触发",
    "commands.skills.autoTrigger.status.description":
        "显示每个内置 skill 的自动触发状态。",
    "commands.skills.autoTrigger.status.summary": "显示自动触发状态",
    "arguments.skills.autoTrigger.off.skillName":
        "要改为仅手动触发的内置 skill 名称（可指定多个）",
    "arguments.skills.autoTrigger.on.skillName":
        "要恢复自动触发的内置 skill 名称（可指定多个）",
    "options.skills.autoTrigger.off.all":
        "把所有内置 skill 改为仅手动触发，而非指定的 skill",
    "options.skills.autoTrigger.on.all":
        "把所有内置 skill 恢复为默认，而非指定的 skill",
    "errors.skills.autoTrigger.conflictingScope":
        "请传入内置 skill 名称或 --all，不能同时使用。",
    "errors.skills.autoTrigger.missingScope":
        "请至少传入一个内置 skill 名称，或使用 --all。",
    "errors.skills.autoTrigger.unknownSkill":
        "未知的内置 skill：{value}。支持的 skill：{skills}。",
    "errors.skills.autoTrigger.publishFailed":
        "设置已保存，但有 {count} 个 skill 目标未能重新发布：{targets}。请运行 `oo skills repair {repairArguments}` 完成应用。",
    "skills.autoTrigger.off.success.all":
        "所有内置 skill 现在仅手动触发。",
    "skills.autoTrigger.off.success.skills":
        "{count} 个内置 skill 现在仅手动触发：{skills}",
    "skills.autoTrigger.on.success.all":
        "所有内置 skill 已恢复自动触发。",
    "skills.autoTrigger.on.success.skills":
        "{count} 个内置 skill 已恢复自动触发：{skills}",
    "skills.autoTrigger.standingPolicyNote":
        "  注意：在 `oo skills auto-trigger on --all` 解除全局策略之前，所有内置 skill 仍然仅手动触发。",
    "skills.autoTrigger.publishedLine":
        "  已在 {agents} 个 agent 上重新发布 {count} 个 skill 目标",
    "skills.autoTrigger.skippedLine":
        "  跳过 {count} 个非 oo 管理的目标：{targets}",
    "skills.autoTrigger.status.headerAll":
        "所有内置 skill 的自动触发已关闭。",
    "skills.autoTrigger.status.headerSkills":
        "有 {count} 个内置 skill 的自动触发已关闭。",
    "skills.autoTrigger.status.headerDefault":
        "所有内置 skill 的自动触发均已开启。",
    "skills.autoTrigger.status.line": "  {name}：{state}",
    "skills.autoTrigger.state.all": "手动（全部关闭）",
    "skills.autoTrigger.state.default": "自动",
    "skills.autoTrigger.state.skill": "手动",
    "commands.skills.recommend.description":
        "为内置 oo skill 规划收尾阶段的 skill 推荐，并管理哪些包永不推荐。",
    "commands.skills.recommend.summary": "管理 skill 推荐",
    "commands.skills.recommend.plan.description":
        "根据本次会话用到的 connector service，推导各自的 oo-<service> skill 包并确认其已发布，给出应安装或更新的 skill；跳过已是最新、未发布、已忽略或已全局静音的包。",
    "commands.skills.recommend.plan.summary": "规划 skill 推荐",
    "commands.skills.recommend.mute.description":
        "停止推荐指定的包；使用 --all 停止所有 skill 推荐。",
    "commands.skills.recommend.mute.summary": "静音 skill 推荐",
    "commands.skills.recommend.unmute.description":
        "恢复推荐指定的包；使用 --all 清除全局静音。",
    "commands.skills.recommend.unmute.summary": "取消静音 skill 推荐",
    "arguments.skills.recommend.connectorService":
        "本次会话用到的 connector service（oo search 结果中的 service 字段，可指定多个）；每个对应一个 oo-<service> skill 包",
    "arguments.skills.recommend.mute.packageName":
        "要停止推荐的包名（可指定多个）",
    "arguments.skills.recommend.unmute.packageName":
        "要恢复推荐的包名（可指定多个）",
    "options.skills.recommend.plan.force":
        "即使本会话最近已推荐过，也仍然展示推荐",
    "options.skills.recommend.mute.all":
        "静音所有 skill 推荐，而非指定的包",
    "options.skills.recommend.unmute.all":
        "清除全局静音，而非指定的包",
    "errors.skills.recommend.conflictingScope":
        "请传入包名或 --all，二者不能同时使用。",
    "errors.skills.recommend.missingScope":
        "请至少传入一个包名，或使用 --all。",
    "skills.recommend.plan.muted":
        "skill 推荐已静音。",
    "skills.recommend.plan.none":
        "没有可推荐的 skill。",
    "skills.recommend.plan.header": "推荐的 skill：",
    "skills.recommend.plan.installLine": "  安装 {packageName}",
    "skills.recommend.plan.updateLine":
        "  更新 {packageName}  {currentVersion} -> {latestVersion}",
    "skills.recommend.mute.success.all":
        "已静音所有 skill 推荐。",
    "skills.recommend.mute.success.packages":
        "将不再推荐 {count} 个包：{packages}",
    "skills.recommend.unmute.success.all":
        "已清除全局 skill 推荐静音。",
    "skills.recommend.unmute.success.packages":
        "将重新推荐 {count} 个包：{packages}",
    "commands.version.description":
        "输出 CLI 版本。使用 --json 输出稳定的机器可读 payload。",
    "commands.version.summary": "输出 CLI 版本",
    "help.arguments": "参数：",
    "help.commands": "命令：",
    "help.extra.choices": "可选值",
    "help.globalOptions": "全局选项：",
    "help.options": "选项：",
    "help.appDescription.colored":
        "{appName} 是 {companyName} 的 CLI 工具集，一切均可在 CLI 中完成",
    "help.usage": "用法：",
    "arguments.install.version":
        "指定要安装的目标 CLI 版本",
    "options.action": "指定目标 action 名称",
    "options.data": "提供 JSON 输入值，或使用 @路径 读取 JSON 文件",
    "options.dryRun": "仅校验请求，不真正创建任务",
    "options.connectorRunApproval": "声明用户已确认本次操作",
    "options.connectorRunWait":
        "轮询异步结果 action，直到进入终态",
    "options.connectorRunWaitResult":
        "提交异步 action，并等待它的结果 action",
    "options.connectorRunAppId": "使用搜索返回的精确 app ID 执行，与 --connection-name 互斥",
    "options.connectorRunConnectionName":
        "使用指定 connector app 连接名称运行该 action",
    "options.connectorAppsTeam":
        "以指定团队身份列出已连接的 app",
    "options.searchAllTeams": "搜索所属的全部团队（忽略当前团队，与 --team 互斥，仅限托管服务）",
    "connector.search.text.team": "团队",
    "connector.search.text.appId": "应用 ID",
    "options.searchTeam":
        "以指定团队身份报告每个 action 的 authenticated 状态",
    "options.connectorRunTeam":
        "以指定团队身份运行该 action",
    "options.fileUploadTeam":
        "以指定团队身份上传该文件",
    "options.fileUploadRegion":
        "指定上传存储区域（global 或 cn）",
    "options.connectorLoginToken":
        "自部署 Connector 的 Runtime API 令牌（在服务的 /access 页面创建）",
    "options.connectorProxyBody":
        "以 JSON 指定上游请求体",
    "options.connectorProxyConnectionName":
        "使用指定 connector app 连接名称运行该 proxy 请求",
    "options.connectorProxyData":
        "提供完整 proxy request JSON，或使用 @路径读取 JSON 文件",
    "options.connectorProxyEndpoint":
        "指定上游 endpoint path 或允许的绝对 HTTPS URL",
    "options.connectorProxyHeaders":
        "以 JSON object 指定非认证上游请求头",
    "options.connectorProxyMethod":
        "指定上游 HTTP method (默认 GET)",
    "options.connectorProxyTeam":
        "以指定团队身份运行该 proxy 请求",
    "options.connectorProxyQuery":
        "以 JSON object 指定上游 query 参数",
    "options.debug": "在 CLI 退出时打印当前日志文件路径",
    "options.description": "设置必填的生成 skill 描述",
    "options.days": "设置私有包临时分享天数（默认 7，最长 7）",
    "options.downloads": "限制私有包临时分享安装次数",
    "options.fileDownloadExt": "指定保存文件的扩展名",
    "options.fileDownloadName": "指定不带扩展名的保存文件名",
    "options.fileStatus": "按上传状态过滤",
    "options.force":
        "即使目标版本已存在也强制重新安装",
    "options.refresh": "绕过缓存并获取最新数据",
    "options.help": "显示命令帮助",
    "options.noModifyPath":
        "不要自动将可执行目录加入 PATH",
    "options.limit": "指定最多返回多少条记录",
    "options.format": "指定输出格式（使用 json 返回结构化内容）",
    "options.input": "提供 LLM 输入 JSON，或使用 @路径 读取 JSON 文件",
    "options.json": "--format=json 的别名",
    "options.showSchemaVersion":
        "在 JSON 输出中加入 schemaVersion 字段（未指定 --json 时无效）",
    "options.keywords":
        "指定用于细化 skill 搜索的逗号分隔关键词",
    "options.maxRetries": "最大重试次数",
    "options.model": "LLM 模型名",
    "options.skillListSource":
        "按 skill 来源过滤（bundled、registry 或 local）",
    "options.skillSyncSource":
        "选择 skill 同步来源（registry；默认 registry）",
    "options.skillSyncIgnore":
        "按 package 或 skill 名称模式忽略 registry skill",
    "options.skills.adopt.name":
        "设置接管后的 skill id；默认使用已有 frontmatter name 或目录名",
    "options.icon": "设置生成的 skill icon 引用",
    "options.title": "设置生成的 skill 显示标题",
    "options.visibility":
        "设置包可见性（private 或 public）",
    "options.agent": "检查一个受支持的 Agent",
    "options.apiKey": "使用已有 API key 登录",
    "options.sessionToken": "使用 session token 登录",
    "options.loginTeam": "登录后设置的默认团队身份",
    "options.schema": "提供响应 JSON Schema，或使用 @路径 读取 JSON 文件",
    "options.system": "System prompt 文本，或使用 @路径 读取文本文件",
    "options.yes": "跳过确认提示",
    "options.skills.install.force":
        "强制安装，即使同名 skill 目录已存在且不受 oo 管理",
    "options.skills.skill":
        "限定操作的 skill 名称（可指定多个；大小写不敏感；不匹配的名称会被忽略）",
    "options.skills.install.outDir":
        "将内置或 Registry skill 释放到该目录，而不是安装到本地 Agent 主目录；仅在该目录内写入文件",
    "options.skills.install.agentFormat":
        "导出内置 skill 时使用的 Agent 渲染格式；仅在指定 --out-dir 时生效（默认：universal）",
    "options.lang": "指定显示语言",
    "options.version": "显示当前版本",
    "selfUpdate.install.success": "已安装 oo {version}。",
    "selfUpdate.install.executable": "可执行入口：{path}",
    "selfUpdate.pathConfiguredNote":
        "已将 {path} 加入 PATH。请重启 shell 以重新加载 PATH 后使用 oo。",
    "selfUpdate.pathPartiallyConfigured.updatedHeader":
        "已为以下 profile 配置 PATH：",
    "selfUpdate.pathPartiallyConfigured.failedHeader":
        "以下 profile 写入失败：",
    "selfUpdate.pathPartiallyConfigured.restart":
        "请重启 shell 以重新加载 PATH 后使用 oo。",
    "selfUpdate.install.pathNote":
        "请把 {path} 加入 PATH，新的 shell 才能直接运行 oo。",
    "selfUpdate.pathShadowedNote":
        "当前 PATH 会先解析到 {path}，早于托管目录 {directory}。请把 {directory} 移到 PATH 更靠前的位置，或移除该 oo 入口，然后重启 shell。",
    "selfUpdate.progress.install.header": "正在安装 oo",
    "selfUpdate.progress.update.header": "正在更新 oo",
    "selfUpdate.progress.resolve.start": "正在解析最新发布版本...",
    "selfUpdate.progress.resolve.complete": "已解析最新发布版本 {version}。",
    "selfUpdate.progress.prepare.start": "正在准备托管安装目录...",
    "selfUpdate.progress.prepare.complete": "已准备托管安装目录。",
    "selfUpdate.progress.download.start": "正在下载 oo {version}...",
    "selfUpdate.progress.download.complete": "已下载 oo {version}。",
    "selfUpdate.progress.reuse.start": "正在复用已安装的 oo {version}...",
    "selfUpdate.progress.reuse.complete": "已复用已安装的 oo {version}。",
    "selfUpdate.progress.activate.start": "正在激活可执行入口...",
    "selfUpdate.progress.activate.complete": "已激活可执行入口。",
    "selfUpdate.progress.verify.start": "正在校验安装结果...",
    "selfUpdate.progress.verify.complete": "已校验安装结果。",
    "selfUpdate.progress.cleanup.start": "正在清理旧产物...",
    "selfUpdate.progress.cleanup.complete": "已清理旧产物。",
    "selfUpdate.lockBusy":
        "另一个更新已在进行中，请稍后再试。",
    "selfUpdate.lockBusyWithPid":
        "另一个更新已在进行中（PID {ownerPid}），请稍后再试。",
    "selfUpdate.unsupportedDevelopmentVersion":
        "当前版本 {version} 暂不支持托管 install 或 update。",
    "selfUpdate.update.success":
        "已将 oo 从 {currentVersion} 更新到 {version}。",
    "skills.install.allSelected":
        "将安装全部 {count} 个 skill。",
    "skills.install.filteredSelected":
        "将安装 {total} 个 skill 中的 {count} 个。",
    "skills.check.success":
        "本地 skill 编辑环境可用。可写存储：{path}。受支持 Agents：{count}。",
    "skills.list.noResults":
        "未找到 skill。",
    "skills.list.host.claude": "Claude Code",
    "skills.list.host.codebuddy": "CodeBuddy",
    "skills.list.host.deepseek-tui": "DeepSeek TUI",
    "skills.list.host.hermes": "Hermes",
    "skills.list.host.openclaw": "OpenClaw",
    "skills.list.host.qoderwork": "QoderWork",
    "skills.list.host.trae": "Trae",
    "skills.list.host.trae-cn": "Trae CN",
    "skills.list.host.universal": "Universal",
    "skills.list.host.workbuddy": "WorkBuddy",
    "skills.list.package": "Package",
    "skills.info.summary":
        "找到 {count} 个 skill（bundled: {bundled}, registry: {registry}, local: {local}）。",
    "skills.info.kind": "类型",
    "skills.info.kind.bundled": "bundled",
    "skills.info.kind.registry": "registry",
    "skills.info.kind.local": "local",
    "skills.info.description": "描述",
    "skills.info.hosts": "Agents",
    "skills.info.host.status.installed": "installed",
    "skills.info.host.controlState.controlled": "controlled",
    "skills.info.host.controlState.modified": "modified",
    "skills.info.host.controlState.non-managed": "non-managed",
    "skills.info.host.controlState.unknown": "unknown",
    "skills.info.package.internal": "<internal>",
    "skills.info.package.local": "<local>",
    "labels.status": "状态",
    "labels.version": "版本",
    "skills.init.success": "已在 {path} 初始化 skill {name}。",
    "skills.adopt.success": "已在 {path} 接管 skill {name}。",
    "skills.publish.success":
        "已将 skill {name} 以{visibility}发布为 {packageName}@{version}。可在 {hubUrl} 查看。",
    "skills.publish.confirm.invalid":
        "输入无效。请输入 y/yes 或 n/no。",
    "skills.publish.visibility.invalid":
        "输入无效。请输入 private 或 public。",
    "skills.publish.visibility.private": "私有包",
    "skills.publish.visibility.prompt":
        "要以哪种可见性发布 skill {name} 为包 {packageName}？[private/public] ",
    "skills.publish.visibility.public": "公开包",
    "skills.publish.registryPackage.prompt":
        "skill {name} 安装自 {packageName}。是否发布为 {targetPackageName}？[y/N] ",
    "skills.publish.remoteBlocks.invalid":
        "输入无效。请输入 y/yes 或 n/no。",
    "skills.publish.remoteBlocks.prompt":
        "远端包 {packageName}@{version} 中存在区块。是否继续将 skill {name} 发布为 {packageName}？[y/N] ",
    "skills.share.confirm.invalid":
        "输入无效。请输入 y/yes 或 n/no。",
    "skills.share.confirm.packagePrompt":
        "是否分享 package {packageName}？[y/N] ",
    "skills.share.confirm.prompt":
        "是否分享来自包 {packageName} 的 skill {name}？[y/N] ",
    "skills.share.reference.prompt":
        "要分享哪个 skill id、package 名称或 skill 目录路径？",
    "skills.share.packageSuccess":
        "{visibility} package {packageName} 的分享提示词：",
    "skills.share.success":
        "skill {skillName} 在 {visibility} package {packageName} 中的分享提示词：",
    "skills.share.subject.package": "package",
    "skills.share.subject.skill": "skill",
    "skills.share.visibility.private": "私有",
    "skills.share.visibility.public": "公开",
    "skills.share.prompt.hubLine": "Hub: {hubUrl}",
    "skills.share.prompt.installPackageSpecifierLine":
        "Install package specifier: {installPackageSpecifier}",
    "skills.share.prompt.installPreparationLabel":
        "通用安装准备说明：",
    "skills.share.prompt.intro":
        "请帮我安装这个 OO {subject}。",
    "skills.share.prompt.packageLine": "Package: {packageName}",
    "skills.share.prompt.privatePackageIntro":
        "这个私有 OO package 必须使用下面这个临时分享标识精确安装：",
    "skills.share.prompt.privateSkillIntro":
        "这个私有 OO skill 必须使用下面这个临时分享标识精确安装：",
    "skills.share.prompt.publicPackageIntro":
        "这个 package 已经发布并且是公开的：",
    "skills.share.prompt.publicSkillIntro":
        "这个 skill 已经发布并且是公开的：",
    "skills.share.prompt.runInstruction":
        "请先按通用说明检查 OO CLI 和登录状态，然后执行：",
    "skills.share.prompt.skillLine": "Skill: {skillId}",
    "warnings.skills.localUninstallAmbiguous":
        "警告：本地 skill {name} 存在于多个本地来源（{agents}）。未删除任何内容；请传入 --agent 选择一个。",
    "skills.install.success": "已将 skill {name} 安装到 {path}。",
    "skills.install.export.single":
        "已将 skill {name}（{format}）导出到 {path}。",
    "skills.install.export.multiple":
        "已将 {count} 个 skills（{format}）导出到 {path}。",
    "skills.install.summary.agentsLabel": "Agents",
    "skills.install.summary.detailLine": "{label}：{values}",
    "skills.install.summary.installed": "已安装",
    "skills.install.summary.multipleSkillsMultipleAgents":
        "{status} {skillCount} 个 skills 到 {agentCount} 个 Agents。",
    "skills.install.summary.multipleSkillsSingleAgent":
        "{status} {skillCount} 个 skills 到 {agentName}。",
    "skills.install.summary.singleSkillMultipleAgents":
        "{status} skill {skillName} 到 {agentCount} 个 Agents：{agentNames}。",
    "skills.install.summary.skillsLabel": "Skills",
    "skills.install.overwrite.invalid":
        "输入无效。请输入 y/yes 或 n/no。",
    "skills.install.overwrite.prompt":
        "Skill {name} 已存在，是否覆盖？[y/N] ",
    "skills.install.skipped": "已跳过 skill {name}。",
    "skills.install.singleSelected":
        "Skill：{name}",
    "skills.update.noResults":
        "未找到可更新的 oo-managed skill。",
    "skills.update.current":
        "skill {name} 已是最新版本 {version}。",
    "skills.update.failure":
        "更新 skill {name} 失败：{message}",
    "skills.update.progress.header": "正在更新已安装的 skill",
    "skills.update.progress.checking": "检查更新中",
    "skills.update.progress.preparing": "更新 canonical 文件中",
    "skills.update.progress.publishing": "同步到受支持 Agents 中",
    "skills.update.progress.current": "已是最新",
    "skills.update.progress.updated": "已更新",
    "skills.update.progress.failed": "失败",
    "skills.update.success": "已将 skill {name} 更新到 {path}。",
    "skills.sync.apply.noResults":
        "未找到已上传的 registry skill。",
    "skills.sync.apply.success":
        "已应用 {count} 个已上传的 registry skill。",
    "skills.sync.upload.success":
        "已上传 {count} 个 registry skill。",
    "skills.uninstall.success": "已从 {path} 移除 skill {name}。",
    "skills.validate.success": "{path} 中的 skill 有效。",
    "versionInfo.buildTime": "构建时间",
    "versionInfo.commit": "提交",
    "versionInfo.unknown": "未知",
    "arguments.filePath": "文件路径",
    "arguments.index": "日志序号",
    "arguments.key": "配置键",
    "arguments.outDir": "输出目录",
    "arguments.packageName": "要安装的包名（可指定多个）",
    "arguments.skills.update.packageName": "要更新的包名（可指定多个）；会更新每个包已安装的全部 skill",
    "arguments.skills.checkUpdate.packageName": "要检查的包名（可指定多个）；会检查每个包已安装的全部 skill",
    "arguments.skills.uninstall.name": "要移除的 skill 或包名（可指定多个）；传入包名会移除该包已安装的全部 skill",
    "arguments.serviceName": "服务名",
    "arguments.connectorAppsServiceName": "可选的服务名；省略时列出全部已连接的 app",
    "arguments.teamUseName": "用作默认身份的团队名称",
    "arguments.completionProvider": "动态补全提供器",
    "arguments.completionPrefix": "当前 token 前缀",
    "arguments.connectorUrl": "自部署 Connector 服务地址，例如 http://localhost:3000",
    "arguments.actionId": "<service>.<action> 形式的 action id（可多个），例如 cal.create_schedule",
    "arguments.shell": "目标 shell",
    "arguments.skill": "skill 名称",
    "arguments.text": "搜索文本",
    "arguments.url": "URL",
    "arguments.value": "配置值",
    "connector.search.text.accessStatus": "访问状态",
    "connector.search.text.accessStatus.available": "可用",
    "connector.search.text.accessStatus.connectionRequired": "需要连接",
    "connector.search.text.authenticated": "已认证",
    "connector.search.text.authenticated.no": "否",
    "connector.search.text.authenticated.yes": "是",
    "connector.search.text.noResults": "未找到匹配的 connector action。",
    "connector.apps.text.auth": "认证",
    "connector.apps.text.connectionName": "连接名称",
    "connector.apps.text.default": "默认",
    "connector.apps.text.name": "名称",
    "connector.apps.text.noConnections":
        "未找到已连接的 connector app。",
    "connector.apps.text.noResults":
        "该服务下未找到 connector app。",
    "connector.apps.text.service": "服务",
    "connector.apps.text.status": "状态",
    "team.list.text.team": "团队",
    "team.list.text.role": "角色",
    "team.list.text.default": "默认",
    "team.list.text.current": "当前",
    "team.list.text.noTeams":
        "当前活动账号没有任何团队；团队相关命令不会发送团队选择。",
    "team.current.text.accountDefault": "默认团队身份：{team}",
    "team.current.text.serverDefault":
        "未保存默认团队；团队相关命令使用服务端默认团队。",
    "team.current.text.backendDefault":
        "未保存默认团队；团队相关命令使用服务端默认团队：{team}",
    "team.current.text.envId":
        "团队身份来自 OO_TEAM_ID 环境变量：{team}",
    "team.current.text.envName":
        "团队身份来自 OO_TEAM_NAME 环境变量：{team}",
    "team.current.text.accountDefaultIgnored":
        "设置了 {envVar} 时，账号保存的默认团队（{team}）不会生效。",
    "team.identity.nameWithId": "{name}（{teamId}）",
    "team.identity.statusSuffix": "{value} —— {reason}",
    "team.identity.status.notAMember": "当前账号不是该团队的成员",
    "team.identity.status.notFound": "不存在该 id 对应的团队",
    "team.identity.status.deleted": "该团队已被删除",
    "team.identity.status.requestFailed": "无法查询团队信息",
    "team.identity.status.requestFailedSandbox":
        "无法查询团队信息：沙箱拦截了该请求",
    "team.identity.status.noCredential": "登录后才能查询团队信息",
    "team.use.success": "已将默认团队身份设置为 {team}。",
    "team.use.envOverrideNoop":
        "未保存任何内容：当前凭据来自 OO_API_KEY，它没有保存的默认团队。如需固定团队，请使用 OO_TEAM_ID 或 OO_TEAM_NAME。",
    "team.use.envOverrideHint":
        "团队相关命令仍会使用 {envVar} 指定的团队，而不是这个默认值。取消 {envVar} 后保存的默认值才会生效。",
    "connector.run.text.dryRunPassed": "校验通过。",
    "connector.run.text.fileUploaded":
        "已为 {inputPath} 临时上传 {fileName}（{expiresAt} 过期）。",
    "connector.login.manageTokens": "可在 {accessUrl} 管理 Runtime Token。",
    "connector.login.noToken":
        "未配置令牌。若服务之后启用了 Runtime Token，请在 {accessUrl} 创建后重新登录。",
    "connector.login.oomolAccountNote":
        "Connector 命令将使用该服务。其他功能仍需要 OOMOL 账号（运行 `oo auth login`）。",
    "connector.login.success": "已连接自部署 Connector：{url}",
    "connector.login.tokenUnverified":
        "该服务当前接受未认证请求，因此无法验证令牌是否有效。",
    "connector.login.tokenVerified": "令牌已通过服务验证。",
    "connector.logout.cleared":
        "已移除自部署 Connector 配置。登录 OOMOL 账号后，connector 命令将改用 OOMOL 服务。",
    "connector.logout.notConfigured": "当前未配置自部署 Connector。",
    "connector.logout.success":
        "已断开自部署 Connector（{url}）。登录 OOMOL 账号后，connector 命令将改用 OOMOL 服务。",
    "connector.run.text.executionId": "执行 ID",
    "connector.run.text.resultData": "结果数据",
    "connector.proxy.text.status": "状态",
    "connector.run.progress.completed":
        "{action} 已完成（轮询次数：{pollCount}）",
    "connector.run.progress.polling":
        "正在轮询 {action}（第 {pollCount} 次，状态 {state}）",
    "connector.run.progress.waiting":
        "正在等待 {action} 的异步 connector 结果...",
    "connector.schema.refresh.success":
        "已清除本地缓存的 connector action schema。",
    "file.cleanup.success": "已删除 {deletedCount} 条过期或陈旧的文件传输记录。",
    "file.download.savedTo": "已保存到：{path}",
    "file.list.noResults": "未找到任何上传记录。",
    "file.list.noResultsForStatus": "未找到状态为 {status} 的上传记录。",
    "file.status.active": "有效",
    "file.status.expired": "已过期",
    "file.text.downloadUrl": "下载 URL",
    "file.text.expiresAt": "过期时间",
    "file.text.fileSize": "文件大小",
    "file.text.id": "ID",
    "file.text.uploadedAt": "上传时间",
    "file.upload.success": "已上传 {fileName}。",
    "skills.search.text.noResults": "未找到匹配的 skill。",
    "skills.search.text.package": "包",
    "skills.search.text.unnamedSkill": "未命名 skill",
    "arguments.variableName": "变量 name",
    "arguments.variableValue": "变量值（字符串）",
    "commands.variables.summary": "管理云端变量",
    "commands.variables.description": "列出、读取、创建、更新和删除当前团队的云端字符串变量；团队成员共享同一份变量。",
    "commands.variables.list.summary": "列出变量",
    "commands.variables.list.description": "列出当前团队的全部变量，按最近更新时间倒序。",
    "commands.variables.get.summary": "读取变量",
    "commands.variables.get.description": "读取当前团队指定 name 的变量值。",
    "commands.variables.create.summary": "创建或更新变量",
    "commands.variables.create.description": "为当前团队创建或替换指定 name 的变量（last-write-wins）。",
    "commands.variables.delete.summary": "删除变量",
    "commands.variables.delete.description": "删除当前团队指定 name 的变量。幂等：即使 name 不存在也成功。",
    "options.variablesFromFile": "从文件读取变量值（UTF-8）",
    "options.variablesStdin": "从标准输入读取变量值（UTF-8）",
    "options.variablesTeam": "以指定团队执行该命令",
    "errors.variables.invalidName": "无效的变量 name：{value}。name 必须为 1-256 个字符，且不能包含 '/' 或控制字符。",
    "errors.variables.valueSource": "请只提供一个变量值来源：value 参数、--from-file 或 --stdin。",
    "errors.variables.stdinTty": "--stdin 需要管道输入；拒绝从交互式终端读取。",
    "errors.variables.fromFileReadFailed": "读取变量值文件失败：{message}",
    "errors.variables.valueTooLarge": "变量值超过最大限制 {max} 字节（UTF-8）。",
    "errors.variables.notFound": "变量不存在：{name}",
    "errors.variables.quotaExceeded": "变量数量超出上限。每个团队最多存储 200 个变量。",
    "errors.variables.teamRequired": "变量按团队存储，而当前账号不属于任何团队。请先创建或加入团队，然后重新执行该命令。",
    "errors.variables.teamAccessDenied": "当前账号无法使用所选团队的变量：不是该团队成员，或团队不存在。",
    "errors.variables.teamUnavailable": "暂时无法校验团队信息，请稍后重试。",
    "errors.variables.requestFailed": "variables 请求失败，状态码 {status}。",
    "errors.variables.requestError": "variables 请求失败：{message}",
    "errors.variables.invalidResponse": "variables 服务返回了非预期的响应。",
    "variables.list.empty": "暂无变量。",
    "variables.create.success": "已保存变量 {name}（更新于 {updatedAt}）。",
    "variables.delete.success": "已删除变量 {name}。",
    "arguments.websiteManaged.deployment": "发布 ID",
    "commands.website.deployments.summary": "按时间倒序列出网站的发布记录",
    "commands.website.deployment.summary": "查看一次网站发布",
    "commands.website.inquiries.summary": "读取当前团队网站的询盘",
    "options.websiteManaged.cursor": "继续读取上一页返回的游标",
    "commands.website.rollback.summary": "将网站切换回可恢复的发布版本",
    "commands.website.domain.summary": "查看网站的自定义域名及其 DNS 记录",
    "commands.website.domain.set.summary": "为网站绑定自定义域名（每个网站一个）",
    "commands.website.domain.remove.summary": "移除网站的自定义域名",
    "arguments.websiteManaged.hostname": "要绑定的域名，例如 www.example.com",
    "commands.website.create.summary": "创建托管 Astro 网站和本地项目",
    "commands.website.create.description": "创建归团队所有的网站并生成 Astro 项目。网站按月从团队余额扣费，自创建时开始。",
    "commands.website.resume.summary": "恢复因余额不足而暂停的网站",
    "commands.website.resume.description": "扣一个新的计费周期并立即恢复被暂停的网站。请先为团队充值。",
    "commands.website.delete.summary": "永久删除网站",
    "commands.website.delete.description": "删除网站及其发布记录、自定义域名和询盘。此操作无法撤销，当前计费周期不退款。",
    "options.websiteManaged.deleteYes": "确认永久删除",
    "commands.website.list.summary": "列出当前团队的网站",
    "commands.website.get.summary": "查看网站和发布状态",
    "commands.website.analytics.summary": "查看网站的访问统计",
    "commands.website.analytics.description": "查看网站的访问数字：汇总及与上一周期的对比，热门页面、来源、国家和设备，以及完整报表的地址。时间范围按所选时区的自然日计算 (含今天)，默认最近 7 天。",
    "options.websiteManaged.analyticsDays": "统计的天数，含今天 (1 到 90，默认 7)",
    "options.websiteManaged.analyticsFrom": "起始日期 YYYY-MM-DD (与 --to 一起使用)",
    "options.websiteManaged.analyticsTo": "结束日期 YYYY-MM-DD (与 --from 一起使用)",
    "options.websiteManaged.analyticsTimezone": "划分自然日用的 IANA 时区，例如 Asia/Shanghai (默认取系统时区)",
    "options.websiteManaged.analyticsLimit": "每个维度显示的条数 (1 到 50，默认 10)",
    "errors.websiteManaged.invalidDays": "{option} 的值无效：{value}。请使用 1 到 90 的整数。",
    "errors.websiteManaged.invalidAnalyticsLimit": "{option} 的值无效：{value}。请使用 1 到 50 的整数。",
    "errors.websiteManaged.invalidDate": "{option} 的值无效：{value}。请使用 2026-01-31 这样的日期。",
    "errors.websiteManaged.invalidPeriod": "请只传 --days，或同时传 --from 和 --to，且 --from 不晚于 --to、范围不超过 90 天。",
    "errors.websiteManaged.invalidTimezone": "{option} 的值无效：{value}。请使用 Asia/Shanghai 这样的时区名。",
    "errors.websiteManaged.futurePeriod": "{option} 的值无效：{value} 还没到。{timezone} 的今天是 {today}。",
    "errors.websiteManaged.analyticsNotReady": "这个网站还没有访问统计。统计在首次发布后开通；如果刚刚发布，请过几分钟再试。",
    "errors.websiteManaged.analyticsUnavailable": "访问统计暂时不可用。请稍后再试，或打开 oo website get 显示的报表地址。",
    "websiteManaged.analytics.title": "{from} 至 {to} 的访问 ({timezone})",
    "websiteManaged.analytics.titlePartial": "{from} 至 {to} 的访问 ({timezone}，最后一天尚未结束)",
    "websiteManaged.analytics.previous": "上一周期：{value}",
    "websiteManaged.analytics.visitors": "访客",
    "websiteManaged.analytics.visits": "访问次数",
    "websiteManaged.analytics.pageviews": "浏览量",
    "websiteManaged.analytics.bounceRate": "跳出率",
    "websiteManaged.analytics.averageVisit": "平均访问时长",
    "websiteManaged.analytics.visitorsAndPageviews": "访客 / 浏览量",
    "websiteManaged.analytics.visitorsOnly": "访客",
    "websiteManaged.analytics.pages": "热门页面",
    "websiteManaged.analytics.channels": "来源渠道",
    "websiteManaged.analytics.referrers": "来源网站",
    "websiteManaged.analytics.hostnames": "访问的域名",
    "websiteManaged.analytics.countries": "国家或地区",
    "websiteManaged.analytics.devices": "设备",
    "websiteManaged.analytics.browsers": "浏览器",
    "websiteManaged.analytics.report": "完整报表",
    "commands.website.deploy.summary": "构建 Astro 网站并作为新版本发布",
    "arguments.websiteManaged.name": "网站名称",
    "options.websiteManaged.site": "网站 ID（默认取当前目录关联的网站）",
    "options.websiteManaged.dir": "新 Astro 项目的空目录（默认：当前目录为空时用当前目录，否则用以网站名命名的子目录）",
    "options.websiteManaged.project": "Astro 项目目录（默认当前目录）",
    "errors.websiteManaged.dirNotEmpty": "请为新网站选择一个空目录。",
    "errors.websiteManaged.dirLinkedElsewhere": "该目录已关联到另一个网站。",
    "errors.websiteManaged.templateChanged": "项目文件在初始化完成前已被修改。请保留修改，并继续使用网站 {id}。",
    "errors.websiteManaged.projectNotLinked": "项目缺少有效的 sitelive-website.json，请使用 oo website create 创建项目。",
    "errors.websiteManaged.projectMismatch": "该项目的网站属于另一个团队。",
    "errors.websiteManaged.siteRequired": "没有选定网站。请传入 --site <网站 ID>，或在网站项目目录 (包含 sitelive-website.json) 中运行此命令。",
    "websiteManaged.text.id": "ID",
    "websiteManaged.text.url": "地址",
    "websiteManaged.text.activeDeployment": "当前发布",
    "websiteManaged.text.notPublished": "无（尚未发布）",
    "websiteManaged.text.customDomain": "自定义域名",
    "websiteManaged.text.none": "无",
    "websiteManaged.text.analytics": "访问统计",
    "websiteManaged.text.analyticsNotReady": "首次发布后开通",
    "websiteManaged.text.billing": "计费",
    "websiteManaged.text.billingActive": "正常，下次扣费 {date}",
    "websiteManaged.text.billingSuspended": "自 {since} 起因余额不足暂停；请在 {deadline} 前充值并运行 oo website resume，逾期网站将被删除",
    "websiteManaged.text.deleted": "已删除网站 {id}。",
    "websiteManaged.text.noCustomDomain": "尚未绑定自定义域名。",
    "websiteManaged.text.ownershipRecord": "归属校验记录",
    "websiteManaged.text.dnsRecord": "DNS 记录",
    "websiteManaged.text.message": "说明",
    "websiteManaged.text.dnsHint": "请在 DNS 服务商处添加这条记录，然后运行 oo website domain 查看状态。",
    "websiteManaged.text.verifyHint": "请在 DNS 服务商处添加这两条记录，然后运行 oo website domain 校验域名归属。",
    "errors.websiteManaged.invalidHostname": "{hostname} 不是有效的域名，请使用完整域名，例如 www.example.com。",
    "websiteManaged.text.createdAt": "创建时间",
    "websiteManaged.text.updatedAt": "更新时间",
    "errors.websiteManaged.buildFailed": "网站构建失败：{message}",
    "errors.websiteManaged.assetSymlink": "网站静态资源不支持符号链接：{path}",
    "errors.websiteManaged.assetTooLarge": "网站静态资源 {path} 超过 {max}。",
    "errors.websiteManaged.assetCount": "网站构建产物必须包含 1 到 {max} 个静态资源。",
    "errors.websiteManaged.workerTooLarge": "网站服务端代码超过发布上限 {max}。",
    "errors.websiteManaged.uploadFailed": "上传网站文件失败，HTTP {status}：{message}",
    "errors.websiteManaged.deploymentLimitReached": "滚动 24 小时内的发布次数已达上限（{code}）。运行 oo website deployments 查看最近的发布记录。",
    "errors.websiteManaged.deploymentLimitReachedWithRetry": "滚动 24 小时内的发布次数已达上限（{code}）。请等待 {duration}（{retryAfterSeconds} 秒），于 {retryAt} 重试。",
    "errors.websiteManaged.deploymentRejected": "发布被拒绝：{message}",
    "errors.websiteManaged.serviceError": "网站请求失败，HTTP {status}，错误码 {code}：{message}",
    "errors.websiteManaged.suspended": "团队余额不足以支付该网站的月费，网站已暂停。请为团队充值后运行 oo website resume。",
    "errors.websiteManaged.notSuspended": "该网站没有被暂停，无需恢复。",
    "errors.websiteManaged.busy": "该网站正有其他操作在进行，请稍后重试。",
    "errors.websiteManaged.managerRequired": "此操作需要团队创建者或管理员执行，请联系他们操作。",
    "errors.websiteManaged.limitReached": "团队的网站数量已达上限。请先删除不再使用的网站，再创建新的。",
    "errors.websiteManaged.deleteNotConfirmed": "删除网站 {id} 无法撤销：发布记录、自定义域名和询盘会一并删除，当前计费周期不退款。传入 --yes 以确认。",
    "errors.websiteManaged.invalidResponse": "网站服务返回了不符合契约的响应。",
    "errors.websiteManaged.requestError": "网站请求失败：{message}",
    "errors.websiteManaged.requestFailed": "网站请求返回 HTTP {status}。",
    "commands.website.summary": "创建和发布网站",
    "commands.website.description": "管理 Astro 网站及其询盘，或上传单文件网页。",
    "commands.website.upload.summary": "上传 HTML 文件并输出公开 URL",
    "commands.website.upload.description":
        "将单个 HTML 文件上传到长期网站存储，并输出其公开访问 URL。",
    "options.websiteUploadTeam":
        "以指定团队身份上传该网站",
    "errors.websiteUpload.invalidResponse":
        "网站上传服务返回了不受支持的响应内容。",
    "errors.websiteUpload.notHtml":
        "文件 {path} 不是 HTML 文件。请使用以 .html 或 .htm 结尾的文件。",
    "errors.websiteUpload.pathNotFile":
        "路径 {path} 不是普通文件。",
    "errors.websiteUpload.readFailed":
        "读取文件 {path} 的元数据失败：{message}",
    "errors.websiteUpload.requestError":
        "网站上传请求失败：{message}",
    "errors.websiteUpload.requestFailed":
        "网站上传请求返回了 HTTP {status}。",
    "errors.websiteUpload.teamRequired":
        "网站按团队存储，而当前账号不属于任何团队。请先创建或加入团队，然后重新执行该命令。",
    "errors.websiteUpload.tooLarge":
        "文件 {path} 的大小为 {size} 字节，超出了 20 MiB 上限 {max} 字节。",
    "website.text.url": "URL",
    "website.upload.success": "已上传 {fileName}。",
    "commands.spaces.summary": "在 OOMOL Spaces 上创建和部署全栈应用",
    "commands.spaces.description": "管理 Space：一个 Space 是一个静态站点加它自己的后端，使用独立子域名访问，按月从团队余额扣费。",
    "commands.spaces.list.summary": "列出当前团队的 Space",
    "commands.spaces.create.summary": "创建 Space",
    "commands.spaces.create.description": "创建归团队所有的 Space 并开通它的后端。Space 按月从团队余额扣费，创建时即扣第一个周期。",
    "commands.spaces.get.summary": "查看 Space 和它的访问地址",
    "commands.spaces.delete.summary": "永久删除 Space",
    "commands.spaces.delete.description": "删除 Space 及其站点、所有版本和后端 (含全部数据与文件)。此操作无法撤销，当前计费周期不退款。",
    "commands.spaces.resume.summary": "恢复因余额不足而暂停的 Space",
    "commands.spaces.resume.description": "为每个 Space 扣一个新的计费周期并立即恢复，不必等待自动检查。传入若干 Space，或用 --all 恢复团队里所有被暂停的 Space。请先为团队充值。",
    "commands.spaces.deploy.summary": "把项目 (后端与前端) 部署到 Space",
    "commands.spaces.deploy.description": "部署当前目录里的项目：安装依赖、打包 backend/ 里的后端、构建前端，然后让后端生效并把构建产物上传为新版本。使用 --dir 或 --zip 时只上传已经构建好的站点，不改动后端。",
    "commands.spaces.deployments.summary": "按时间倒序列出 Space 的部署与回滚作业",
    "commands.spaces.deployment.summary": "查看一个部署或回滚作业",
    "commands.spaces.rollback.summary": "把站点切换回较早的版本",
    "commands.spaces.rollback.description": "启用 Space 较早的前端版本。只切换站点，后端的代码与数据保持不变。",
    "commands.spaces.artifacts.summary": "列出 Space 已上传的版本",
    "commands.spaces.artifacts.description": "列出上传到 Space 的前端版本。只有标记为可回滚的版本才能回滚。",
    "commands.spaces.env.summary": "管理后端环境变量",
    "commands.spaces.env.description": "管理 Space 后端的环境变量，后端通过 env.NAME 读取。变量的值永不显示。",
    "commands.spaces.env.list.summary": "列出后端环境变量的名称",
    "commands.spaces.env.set.summary": "从标准输入设置后端环境变量",
    "commands.spaces.env.set.description": "把后端环境变量设为标准输入的原样内容 (含结尾换行)。值不会以命令行参数的形式接收。",
    "commands.spaces.env.remove.summary": "删除后端环境变量",
    "commands.spaces.access.summary": "控制谁可以打开站点",
    "commands.spaces.access.description": "查看或修改谁可以打开 Space 的站点。可见性只限制前端，数据访问由应用自己的后端控制。",
    "commands.spaces.access.get.summary": "查看 Space 的可见性",
    "commands.spaces.access.set.summary": "修改 Space 的可见性 (仅团队管理员)",
    "commands.spaces.access.revokeSessions.summary": "让 Space 的所有访客重新登录 (仅团队管理员)",
    "commands.spaces.usage.summary": "查看 Space 的用量与额度",
    "commands.spaces.usage.description": "查看 Space 的每日用量快照以及各项额度已用多少。日期按 UTC 计算，默认最近 30 天。",
    "arguments.spaces.space": "Space 的 ID 或 slug",
    "arguments.spaces.slug": "新 Space 的 slug：小写字母、数字和连字符，最多 32 个字符",
    "arguments.spaces.resumeSpaces": "要恢复的 Space 的 ID 或 slug",
    "arguments.spaces.job": "作业 ID，由 deploy、rollback 或 deployments 输出",
    "arguments.spaces.version": "要启用的版本，见 artifacts 的输出",
    "arguments.spaces.envName": "变量名：以字母开头，后接字母、数字或下划线",
    "options.spaces.status": "只列出该状态的 Space (creating、live、suspended、failed、deleting)",
    "options.spaces.name": "显示名称 (默认与 slug 相同)",
    "options.spaces.createVisibility": "谁可以打开站点：team (默认) 或 public；public 需要团队管理员",
    "options.spaces.visibility": "谁可以打开站点：team 或 public",
    "options.spaces.yes": "确认永久删除",
    "options.spaces.resumeAll": "恢复团队里所有被暂停的 Space",
    "options.spaces.project": "含 package.json 的项目目录 (默认当前目录)",
    "options.spaces.build": "前端构建命令 (package.json 有 build 脚本时默认 \"bun run build\"；传 \"\" 跳过构建)",
    "options.spaces.dist": "构建产物目录，相对于项目目录 (默认 dist)",
    "options.spaces.noInstall": "构建前不安装项目依赖",
    "options.spaces.confirmSchema": "确认会让已部署代码出错的表结构变更，用逗号分隔：column_rename、unique_index",
    "options.spaces.zip": "上传这个已构建好的 zip (根目录需有 index.html)，不走项目流程；不构建，也不改动后端",
    "options.spaces.dir": "上传这个已构建好的目录 (根目录需有 index.html)，不走项目流程；不构建，也不改动后端",
    "options.spaces.wait": "等待作业结束",
    "options.spaces.timeout": "最长等待时间，例如 90s 或 10m (默认 5m)",
    "options.spaces.envStdin": "从标准输入原样读取值",
    "options.spaces.usageFrom": "起始日期 YYYY-MM-DD (UTC，默认 --to 之前 29 天)",
    "options.spaces.usageTo": "结束日期 YYYY-MM-DD (UTC，默认今天)",
    "errors.spaces.requestFailed": "Spaces 请求返回了 HTTP {status}。",
    "errors.spaces.requestError": "Spaces 请求失败：{message}",
    "errors.spaces.invalidResponse": "Spaces 服务返回了意料之外的响应。",
    "errors.spaces.serviceError": "Spaces 请求失败，HTTP {status} ({code})：{message}",
    "errors.spaces.unauthorized": "Spaces 服务拒绝了当前凭据。请用 oo auth status 检查账号。",
    "errors.spaces.managerRequired": "该操作需要团队创建者或管理员。请让他们来执行。",
    "errors.spaces.suspended": "这个 Space 因团队余额不足以支付月费而被暂停。请先为团队充值，再执行 oo spaces resume <space>。",
    "errors.spaces.deployInProgress": "这个 Space 还有部署或回滚在进行。请用 oo spaces deployments <space> 查看进度，结束后再执行该命令。",
    "errors.spaces.balanceUnavailable": "暂时无法查询团队余额。请稍后再试。",
    "errors.spaces.deployUploadsPending": "这个 Space 有太多已开始但没有完成的站点上传。每个上传在开始一小时后释放，请等待后再执行该命令。",
    "errors.spaces.deployUploadExpired": "站点上传没有在一小时内完成，已经过期。请重新执行该命令再上传一次。",
    "errors.spaces.deployUploadIncomplete": "Spaces 服务没有收到站点压缩包。请重新执行该命令再上传一次。",
    "errors.spaces.archiveInvalid": "Spaces 服务拒绝了站点压缩包：{message}",
    "errors.spaces.archiveTooLarge": "站点超出了 Spaces 服务的大小限制：{message}",
    "errors.spaces.uploadFailed": "向存储上传压缩包失败，HTTP 状态码 {status}。请重新执行该命令。",
    "errors.spaces.uploadError": "向存储上传压缩包失败：{message}",
    "errors.spaces.notReady": "Space {slug} 的状态是 {status}；只有 live 状态的 Space 才能部署。",
    "errors.spaces.invalidStatus": "无效的 status：{value}。请使用 creating、live、suspended、failed 或 deleting。",
    "errors.spaces.invalidVisibility": "无效的 visibility：{value}。请使用 team 或 public。",
    "errors.spaces.visibilityRequired": "请传入 --visibility team 或 --visibility public。",
    "errors.spaces.deleteNotConfirmed": "删除 Space {space} 无法撤销：站点、所有版本以及后端 (含全部数据) 都会被移除，当前计费周期不退款。请传入 --yes 确认。",
    "errors.spaces.resumeTargets": "请传入要恢复的 Space，或者传 --all，两者只能选一。",
    "errors.spaces.invalidVersion": "无效的版本：{value}。请使用 oo spaces artifacts 列出的版本号。",
    "errors.spaces.invalidDuration": "--timeout 的值无效：{value}。请使用 90s、5m 或 300 (秒) 这样的时长。",
    "errors.spaces.invalidDay": "{option} 的值无效：{value}。请使用 2026-01-31 这样的 UTC 日期。",
    "errors.spaces.deploySourceConflict": "--zip 与 --dir 最多传一个。它们上传已构建好的站点，不能与 --project、--build、--dist、--confirm-schema、--no-install 同时使用。",
    "errors.spaces.jobFailed": "{kind} 作业 {id} 以 {status} 结束：{message}",
    "errors.spaces.waitTimeout": "作业 {id} 在 {seconds} 秒后仍是 {status}。作业仍在运行，可用 oo spaces deployment {space} {id} 继续查看。",
    "errors.spaces.projectNotFound": "找不到项目目录：{path}",
    "errors.spaces.packageJsonMissing": "{path} 里没有 package.json。请在项目目录里执行该命令、传入 --project，或用 --dir 上传已构建好的站点。",
    "errors.spaces.packageJsonInvalid": "{path} 不是有效的 package.json：{message}",
    "errors.spaces.buildRequired": "package.json 没有 build 脚本，且 {path} 里没有 index.html。请添加 build 脚本、传入 --build，或用 --dist 指向已构建好的站点。",
    "errors.spaces.installFailed": "安装项目依赖失败 ({exit})。请修复 package.json 或 lockfile 后重新执行，或传入 --no-install 跳过这一步。",
    "errors.spaces.buildFailed": "前端构建失败 ({exit})。请查看上面的输出，修复项目后重新执行。",
    "errors.spaces.backendNeedsMigration": "这个项目的后端在 convex/ 里，已不再支持 Convex 后端。请用 @oomol-lab/spaces 包把后端改写到 backend/index.ts 里，然后重新部署到 Space {slug}。",
    "errors.spaces.backendBundleFailed": "打包后端失败 ({exit})。请查看上面的输出，修复 backend/ 后重新执行。",
    "errors.spaces.backendBundleFiles": "后端必须打包成单个 JavaScript 模块，但构建还产生了：{files}。请去掉 backend/ 里对非 JavaScript 文件 (例如 .wasm 或资源文件) 的引用。",
    "errors.spaces.schemaReadFailed": "从 {path} 读取表结构失败 ({exit})。该文件必须默认导出 defineSchema({ tables: { ... } })，请查看上面的输出。",
    "errors.spaces.backendTooLarge": "后端的大小为 {size}，超过上限 {max}。",
    "errors.spaces.backendBundleInvalid": "Spaces 服务拒绝了后端的包：{message}",
    "errors.spaces.schemaConfirmationRequired": "这次部署对表结构的改动会让已部署的代码出错。{message}。确认要这样改之后，请带上 --confirm-schema 和 confirm= 后面列出的值重新执行。",
    "errors.spaces.schemaRejected": "Spaces 服务拒绝了表结构：{message}",
    "errors.spaces.invalidSchemaConfirmation": "--confirm-schema 的值无法识别：{value}。可用的值：{allowed}。",
    "errors.spaces.backendUploadsPending": "这个 Space 有太多已开始但没有完成的后端上传。每个上传在开始一小时后释放，请等待后再执行该命令。",
    "errors.spaces.backendDeployEnded": "后端部署 {id} 以 {status} 结束：{message}。原来在线的后端保持不变，站点没有上传。",
    "errors.spaces.backendSuperseded": "后端部署 {id} 已经上线，但之后这个 Space 的另一次部署顶替了它。站点没有上传，以免它对着不是为它构建的后端。请重新执行该命令，在此基础上再部署一次。",
    "errors.spaces.backendUploadExpired": "后端上传没有在一小时内完成，已经过期。请重新执行该命令再上传一次。",
    "errors.spaces.backendUploadIncomplete": "Spaces 服务没有收到后端的包。请重新执行该命令再上传一次。",
    "errors.spaces.backendWaitTimeout": "后端部署 {id} 在 {seconds} 秒后仍是 {status}。它仍在运行，站点没有上传。请等它结束后重新执行该命令。",
    "errors.spaces.spawnFailed": "无法启动 {command}：{message}",
    "errors.spaces.dirNotFound": "找不到站点目录：{path}",
    "errors.spaces.symlinkNotSupported": "站点里不支持符号链接：{path}",
    "errors.spaces.tooManyFiles": "站点的文件数超过了 {max} 个。",
    "errors.spaces.indexHtmlMissing": "{path} 的根目录下没有 index.html。",
    "errors.spaces.zipNotFound": "找不到 zip 文件：{path}",
    "errors.spaces.notAZip": "{path} 不是 zip 文件。",
    "errors.spaces.siteTooLarge": "打包后的站点为 {size}，超出了 {max} 的上限。",
    "errors.spaces.invalidEnvName": "无效的变量名：{value}。请以字母开头，后接最多 255 个字母、数字或下划线。",
    "errors.spaces.stdinRequired": "请传入 --stdin 并通过管道提供值；值不能作为命令行参数传入。",
    "errors.spaces.stdinTty": "--stdin 需要管道输入；拒绝从交互式终端读取。",
    "errors.spaces.envValueTooLarge": "值超出了 {max} 字节 (UTF-8) 的上限。",
    "errors.spaces.invalidEnvValue": "值不是有效的 UTF-8。",
    "errors.spaces.envRemoveNotConfirmed": "删除变量 {name} 无法撤销。请传入 --yes 确认。",
    "spaces.deploy.installing": "正在 {path} 安装依赖",
    "spaces.deploy.noSpaceBackend": "没有 backend/index.ts：不改动后端",
    "spaces.deploy.bundlingBackend": "正在打包 backend/ 里的后端",
    "spaces.deploy.uploadingBackend": "正在把后端上传到 {space} (代码 {module}，打包后 {size})",
    "spaces.deploy.backendStatus": "后端部署 {id} 的状态为 {status}",
    "spaces.deploy.building": "正在构建前端：{command}",
    "spaces.deploy.packed": "已把 {count} 个文件打包为 {size}",
    "spaces.deploy.uploading": "正在上传 {size} 到 {space}",
    "spaces.deploy.waiting": "正在等待作业 {id} (超时 {timeout})",
    "spaces.deploy.jobStatus": "作业 {id} 的状态为 {status}",
    "spaces.text.id": "ID",
    "spaces.text.slug": "Slug",
    "spaces.text.name": "名称",
    "spaces.text.statusBuilding": "{status} (构建中)",
    "spaces.text.visibility": "可见性",
    "spaces.text.url": "URL",
    "spaces.text.nextCharge": "下次扣费",
    "spaces.text.suspendedAt": "暂停时间",
    "spaces.text.graceUntil": "宽限截止",
    "spaces.text.lastError": "最近错误",
    "spaces.text.createdBy": "创建者",
    "spaces.text.createdAt": "创建时间",
    "spaces.text.updatedAt": "更新时间",
    "spaces.text.startedAt": "开始时间",
    "spaces.text.finishedAt": "结束时间",
    "spaces.text.noSpaces": "没有 Space。",
    "spaces.text.deleteQueued": "已提交删除 {space} (作业 {id}，{status})。",
    "spaces.text.resumeSummary": "已恢复 {resumed} 个，跳过 {skipped} 个",
    "spaces.text.resumed": "已恢复",
    "spaces.text.skipped": "已跳过",
    "spaces.text.deployQueued": "部署已排队：作业 {id} ({status})",
    "spaces.text.rollbackQueued": "回滚已排队：作业 {id} ({status})",
    "spaces.text.deploySucceeded": "部署成功：版本 {version}",
    "spaces.text.rollbackSucceeded": "回滚成功：版本 {version}",
    "spaces.text.job": "作业",
    "spaces.text.kind": "类型",
    "spaces.text.attempt": "尝试次数",
    "spaces.text.error": "错误",
    "spaces.text.noJobs": "没有作业。",
    "spaces.text.active": "生效中",
    "spaces.text.rollbackable": "可回滚",
    "spaces.text.size": "大小",
    "spaces.text.files": "文件数",
    "spaces.text.sha256": "SHA-256",
    "spaces.text.yes": "是",
    "spaces.text.no": "否",
    "spaces.text.noArtifacts": "没有版本。",
    "spaces.text.noEnvironmentVariables": "没有环境变量。",
    "spaces.text.envSet": "已设置 {name}。",
    "spaces.text.envRemoved": "已删除 {name}。",
    "spaces.text.sessionsRevoked": "已撤销 {space} 的全部会话。",
    "spaces.text.day": "日期",
    "spaces.text.requestsDay": "请求 (当日)",
    "spaces.text.requestsPeriod": "请求 (本周期)",
    "spaces.text.cpuMs": "CPU 毫秒",
    "spaces.text.dbCalls": "数据库调用",
    "spaces.text.rowsWritten": "写入行数",
    "spaces.text.sampledAt": "采样时间",
    "spaces.text.noUsage": "{from} 至 {to} 之间没有用量样本。",
    "spaces.text.quota": "额度",
    "spaces.text.quotaDay": "今天",
    "spaces.text.quotaPeriod": "计费周期",
    "spaces.text.quotaExhausted": "已用完",
} satisfies Record<keyof typeof enMessages, string>;

export const messageCatalog = {
    en: enMessages,
    zh: zhMessages,
} as const;

export type MessageKey = keyof typeof enMessages;
