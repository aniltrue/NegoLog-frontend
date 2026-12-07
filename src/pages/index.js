// Page names used for navigation (App renders one page at a time).
export const PAGES = {
    HOME: "HOME",

    AGENTS: "AGENTS",
    DOMAINS: "DOMAINS",
    LOGGERS: "LOGGERS",
    OPPONENT_MODELS: "OPPONENT_MODELS",
    TOURNAMENT_SETTINGS: "TOURNAMENT_SETTINGS",
    TOURNAMENT_BUNDLE: "TOURNAMENT_BUNDLE",
    RUN_TOURNAMENTS: "RUN_TOURNAMENTS",
    MONITOR_TOURNAMENTS: "MONITOR_TOURNAMENTS",

    DOMAIN_LIST: "DOMAIN_LIST",
    GENERATE_DOMAINS: "GENERATE_DOMAINS",
    GENERATE_BUNDLE: "GENERATE_BUNDLE",
    CREATE_DOMAIN: "CREATE_DOMAIN",
    EDIT_DOMAIN: "EDIT_DOMAIN",
    VIEW_DOMAIN: "VIEW_DOMAIN"
};


// Steps of the "Create Tournament" wizard in their order.
export const WIZARD_STEPS = [
    {page: PAGES.AGENTS, label: "Agents", icon: "people"},
    {page: PAGES.DOMAINS, label: "Domains", icon: "grid-3x3-gap"},
    {page: PAGES.LOGGERS, label: "Loggers", icon: "journal-text"},
    {page: PAGES.OPPONENT_MODELS, label: "Opponent Models", icon: "eye"},
    {page: PAGES.TOURNAMENT_SETTINGS, label: "Settings", icon: "sliders"}
];


export const DOCUMENTATION_URL = "https://aniltrue.github.io/NegoLog/";

export const REPOSITORY_URL = "https://github.com/aniltrue/NegoLog";
