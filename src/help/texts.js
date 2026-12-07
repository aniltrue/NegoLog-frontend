// Help texts of the pages and form fields, based on the NegoLog documentation and docstrings.


export const PAGE_HELP = {
    agents: {title: "Agents", text: ["Select at least two agents. The built-in agents are listed in the pool; add your " +
        "own agent by its import path (e.g., my_agents.MyAgent), which must extend nenv.AbstractAgent.",
        "With the OneVsAll pairing scheme, the first selected agent negotiates against all the others."]},
    domains: {title: "Domains", text: ["Each pair of agents negotiates on each selected domain. Click the rows to " +
        "select them; click a column header to sort. Click a namespace to list only its domains, or check it to " +
        "select all its domains.", "Without a selected domain, a domain bundle can be added instead; its domains are " +
        "generated when the tournament starts."]},
    loggers: {title: "Loggers", text: ["Loggers extract information from the negotiations into the session and " +
        "tournament logs, and draw the summaries and graphs.",
        "Some loggers depend on others (e.g., FinalGraphsLogger needs BidSpaceLogger); the dependencies are added " +
        "automatically."]},
    opponentModels: {title: "Opponent models", text: ["The selected opponent models (estimators) are given to every " +
        "agent, so their estimation performance can be evaluated by the estimator loggers.",
        "They are optional. The built-in models are in opponent_models; your own models must extend nenv.AbstractOpponentModel."]},
    settings: {title: "Settings", text: "At least one deadline is required. The configuration is saved as a YAML file " +
            "in tournament_configurations/, so it can also be run via run.py."},
    run: {title: "Run tournaments", text: ["Select a configuration to see its details and start it. Only one tournament " +
        "can run at a time.", "Continue and Replay are available when the result directory has previous results."]},
    monitor: {title: "Monitor", text: "The list is refreshed every second. Click a row to select it, and click its " +
            "result directory to open it."},
    domainList: {title: "Domains", text: "The domains in domains/ with their information. Select one domain to show, " +
            "edit, open or use it as a template; select several to remove them. Click a namespace to list only its " +
            "domains."},
    domainGenerator: {title: "Domain generator", text: "Generates random domains until they satisfy the given " +
            "constraints. Narrow ranges or a high opposition (above 0.2) may fail within the maximum number of " +
            "samples."},
    domainBundle: {title: "Domain bundle", text: ["Generates a domain for each combination of the size, opposition, " +
        "balance score and value utility ranges, Repeat times each. Add or remove the rows to change the combinations.",
        "A domain that does not satisfy its constraints is tried again with another seed; after the last attempt, it " +
        "is skipped and reported. The same bundle can be given via a YAML file to generate_domains.py or to a " +
        "tournament configuration."]},
    manualDomain: {title: "Manual domain", text: "Define the structure of the domain here. In the next step, edit the " +
            "issue weights, value utilities and reservation bid of both profiles."},
    domainEdit: {title: "Edit domain", text: ["Click an issue weight, a value utility or a reservation value to edit it. " +
        "The reservation bid is shared by both profiles. " +
        "Renaming an issue or a value renames it in both profiles.",
        "Update recalculates the bid space; Save stores the domain."]}
};


export const SETTINGS_HELP = {
    name: "Name of the configuration file (tournament_configurations/<name>.yaml) and the default result directory.",
    deadlineRound: "Round-based deadline: the session ends after this number of rounds.",
    deadlineTime: "Time-based deadline in seconds. With both deadlines, the session ends when either is reached.",
    pairingScheme: "Which agents negotiate with each other. Select a built-in scheme (its description is shown below " +
        "the list), or add your own subclass of AbstractPairingScheme by its import path.",
    selfNegotiation: "Whether an agent also negotiates against itself.",
    repeat: "Number of times each negotiation is repeated. Each repetition has its own session log.",
    learning: "Whether the agents can learn across the sessions (repeated negotiation). If enabled, each agent gets the " +
        "opponent name and its own directory (agent_storage/<tournament name>/<agent name>/) to keep its data between " +
        "the sessions. The directory is cleaned when the tournament starts, but kept for continue and replay. " +
        "Some built-in agents (e.g., Rubick, DreamTeam109Agent, ChargingBoul, ExploitAgent) learn only if it is enabled.",
    resultDir: "Directory of the results. By default, results/<name>/. It is cleaned before the tournament starts.",
    shuffle: "Whether the order of the sessions is shuffled.",
    seed: "Random seed for Python and NumPy. Each session gets its own seed from it, so the results do not depend " +
        "on the order of the sessions.",
    drawingFormat: "Format of the graphs: PNG or SVG via matplotlib, or interactive HTML via plotly.",
    logFormat: "Format of the logs. Parquet is the fastest; the CSV formats differ in their column separators; Excel writes a " +
        "sheet for each namespace.",
    nWorker: "Number of worker processes that run the sessions in parallel. Max uses all threads. A negative value " +
        "leaves threads idle: -2 leaves one, -3 leaves two (-3 or -4 is recommended). More workers do not guarantee " +
        "a speed-up, since the agents and libraries may use several threads themselves. Busy threads may affect the " +
        "sessions with a time-based deadline."
};


export const START_HELP = {
    run: "Start from scratch. The existing results are deleted.",
    continue: "Keep the existing results and run only the remaining negotiations. Keep the configuration unchanged.",
    replay: "Re-run the opponent models and loggers on the session logs without the agents, then rebuild the " +
        "tournament log. Useful to evaluate new opponent models or loggers."
};


export const DOMAIN_HELP = {
    domainSize: "Number of bids, i.e., the product of the number of values of the issues.",
    namespace: "Group of the domain, i.e., domains/<namespace>/domain<name>. A namespace can have several levels " +
        "(e.g., A/B is the B branch of A); selecting a namespace includes its sub-namespaces. The domain names are " +
        "unique in all namespaces.",
    issueValues: "Number of values of each issue.",
    description: "Description of the domain (e.g., how it was generated), saved in its specs.json.",
    opposition: "How competitive the domain is: the distance of the Kalai point to the ideal point (1, 1). Higher " +
        "means more opposed preferences.",
    balanceScore: "Mean difference between the i-th highest utilities of the two profiles. Zero means that both " +
        "profiles have the same utility distribution.",
    absBalanceScore: "Absolute value of the balance score, regardless of the favored side (as in the names of " +
        "the generated domains).",
    numberOfIssues: "Number of issues of the domain.",
    conflictLevel: "Conflict level of NegMAS (Mohammad et al., 2020): the ratio of the bid pairs whose utilities " +
        "change in opposite directions for the two profiles. 1 means zero-sum, 0 means the same preferences.",
    balanceValues: "Balance values of profile A / B in the MiCRO analysis (de Jonge, 2022): the lowest utilities " +
        "that MiCRO concedes to when both sides concede one bid at a time. MiCRO never agrees below its balance " +
        "value against a consistent opponent.",
    balanceSimilarity: "Similarity score of the MiCRO analysis (de Jonge, 2022): the largest distance of the balance " +
        "values to the Nash point. Lower means the domain is easier for simple rank-based strategies such as MiCRO.",
    numberOfBids: "Number of all possible bids in the domain.",
    reservationBid: "Outcome of the session without an agreement, as if it was accepted. Both profiles have the same " +
        "reservation bid; its values are marked.",
    reservationValue: "Utility of the reservation bid for the profile, i.e., the utility of no agreement. An agent " +
        "should not accept an offer below it. Without a reservation bid, it is 0.",
    issueWeight: "Importance of the issue. The issue weights of a profile sum to one.",
    valueUtility: "Utility of the value within its issue, in [0, 1].",
    bidSpace: "All bids as points of the utilities of both profiles, with the Pareto frontier, Nash and Kalai points."
};


export const GENERATOR_HELP = {
    numberOfDomains: "How many domains to generate with these constraints.",
    name: "Name of the domain (domains/domain<name>). With several domains, it is used as a prefix followed by the " +
        "domain number. It cannot be the same as a namespace.",
    namespace: "Optional namespace of the domain (domains/<namespace>/domain<name>), e.g., A or A/B. It is created " +
        "if it does not exist. It cannot be the same as a domain name.",
    description: "Optional description of the domains, shown in the domain list and saved in specs.json.",
    issueRange: "Range of the number of issues. Each sample draws the number of issues from it.",
    valueRange: "Range of the number of values of each issue. Each sample draws the number of values from it.",
    size: "Range of the number of bids. A sample whose size is out of the range is rejected.",
    maxSamples: "Maximum number of samples (domain structures and profile pairs). The generation stops as soon " +
        "as a domain satisfies the constraints; otherwise, it fails.",
    opposition: DOMAIN_HELP.opposition,
    balanceScore: DOMAIN_HELP.balanceScore,
    reservationValue: "Optional target reservation value of the profile. The reservation bid of the domain is the " +
        "bid whose utilities are the closest to the target reservation values; an empty value is ignored. If both " +
        "are empty, the domain has no reservation bid (i.e., the reservation values are 0).",
    utilityRange: "Range of the value utilities of each issue. By default (unchecked), the value utilities are " +
        "not rescaled, and the best value of each issue has the utility 1.",
    noise: "Add Gaussian noise to the issue weights and value utilities of the profiles. Without noise, both " +
        "profiles are the same.",
    seed: "Random seed for reproducible domains. Empty for a random one. With several domains, consecutive " +
        "seeds are used (seed, seed + 1, ...).",
    decimals: "Decimal places of the issue weights and value utilities of the profiles; the issue weights still " +
        "sum to 1. Empty for the default (4).",
    advanced: "Algorithmic parameters of the generator. Defaults are used unless they are changed here.",
    numberOfIssues: "Number of issues of the domain (at most 26).",
    numberOfValues: "Number of values of each issue (at most 26)."
};


export const BUNDLE_HELP = {
    prefix: "Optional prefix of the domain names: the domains are named as prefix1, prefix2, ... (or 1, 2, ... " +
        "without a prefix), continuing from the last number of the prefix in the catalog, so the existing domains " +
        "are kept.",
    description: "Optional description of all domains. By default, each domain describes its combination.",
    sizeRanges: "Ranges of the number of bids as [minimum, maximum] pairs. Each size range is combined with each " +
        "other range.",
    issueRange: GENERATOR_HELP.issueRange + " Shared by all domains.",
    valueRange: GENERATOR_HELP.valueRange + " Shared by all domains.",
    oppositionRanges: "Opposition ranges as [minimum, maximum] pairs. " + DOMAIN_HELP.opposition,
    balanceRanges: "Absolute balance score ranges as [minimum, maximum] pairs. " + DOMAIN_HELP.balanceScore,
    utilityRanges: "Value utility ranges as [minimum, maximum] pairs; the minimum must be lower than the maximum. " +
        "Leave both empty for no rescaling (the best value of each issue has the utility 1).",
    repeat: "Number of domains for each combination.",
    maxTry: "Maximum number of attempts for each domain. Each attempt has another seed.",
    seed: "Random seed for reproducible bundles. The i-th domain (starting from 0) gets seed + i, and seed + i + k * N " +
        "in its k-th retry, where N is the number of domains. Empty for random seeds."
};


export const MONITOR_HELP = {
    status: "Pending: waiting to start. Active: running. Finish: completed. Cancelled: stopped by the user. Error: " +
        "failed; see the message and the terminal of app.py.",
    progress: "Percentage of the completed negotiations.",
    remaining: "Estimated from the elapsed time and the completed percentage. TBD until the first negotiation ends.",
    current: "The negotiation that is running now."
};
