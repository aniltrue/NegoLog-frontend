import Icon from "../components/Icon";
import HelpTip from "../components/HelpTip";
import {DOCUMENTATION_URL, PAGES} from "./index";


const SECTIONS = [
    {
        title: "Tournament",
        icon: "trophy",
        description: "Set up negotiation tournaments, run them and follow their progress.",
        items: [
            {
                step: "1",
                icon: "plus-circle",
                title: "Create Tournament",
                text: "Choose agents, domains, loggers, opponent models and tournament settings.",
                button: "Create",
                page: PAGES.AGENTS,
                variant: "primary",
            },
            {
                step: "2",
                icon: "play-circle",
                title: "Run Tournament",
                text: "Start, continue or replay one of your saved tournament configurations.",
                button: "Run",
                page: PAGES.RUN_TOURNAMENTS,
                variant: "success",
            },
            {
                step: "3",
                icon: "activity",
                title: "Monitor Tournament",
                text: "Track running tournaments and open their results.",
                button: "Monitor",
                page: PAGES.MONITOR_TOURNAMENTS,
                variant: "info",
            },
        ],
    },
    {
        title: "Domain Generator",
        icon: "grid-3x3-gap",
        description: "Prepare the negotiation domains that your tournaments will use.",
        items: [
            {
                step: "A",
                icon: "magic",
                title: "Generate Automatically",
                text: "Generate multiple domains with the desired opposition, balance and size.",
                button: "Generate",
                page: PAGES.GENERATE_DOMAINS,
                variant: "primary",
            },
            {
                step: "B",
                icon: "boxes",
                title: "Generate Bundle",
                text: "Generate a domain for each combination of the given sizes and ranges.",
                button: "Generate",
                page: PAGES.GENERATE_BUNDLE,
                variant: "success",
            },
            {
                step: "C",
                icon: "pencil-square",
                title: "Create Manually",
                text: "Define issues, values and preferences of a domain by yourself.",
                button: "Create",
                page: PAGES.CREATE_DOMAIN,
                variant: "secondary",
            },
            {
                step: "D",
                icon: "list-ul",
                title: "Show Domains",
                text: "Browse, inspect and edit the existing domains.",
                button: "Show",
                page: PAGES.DOMAIN_LIST,
                variant: "dark",
            },
        ],
    },
];


const HomePage = ({setPage}) => {
    return (
        <>
            <div className="hero p-4 p-md-5 mb-4 rounded-4 text-white text-center shadow-sm">
                <img src="/negolog-dark.svg" alt="" width="88" height="88" className="mb-3"/>
                <h1 className="display-5 fw-bold mb-2">NegoLog</h1>
                <p className="lead mb-4 text-white-50">
                    A framework for automated negotiation: build domains, configure tournaments and analyze outcomes.
                </p>
                <div className="d-flex flex-wrap justify-content-center gap-2">
                    <button className="btn btn-light" onClick={() => setPage(PAGES.AGENTS)}>
                        <Icon name="plus-circle" className="me-2"/>New Tournament
                    </button>
                    <a className="btn btn-outline-light" href={DOCUMENTATION_URL} target="_blank" rel="noreferrer">
                        <Icon name="book" className="me-2"/>Documentation
                    </a>
                </div>
            </div>

            {SECTIONS.map((section) => (
                <section key={section.title} className="mb-4">
                    <div className="border-bottom pb-2 mb-3">
                        <h2 className="h4 mb-0 d-flex align-items-center gap-2">
                            <Icon name={section.icon} className="text-primary"/>{section.title}
                        </h2>
                        <small className="text-body-secondary">{section.description}</small>
                    </div>
                    <div className="row g-3">
                        {section.items.map((item) => (
                            <div key={item.title}
                                 className={"col-12 " + (section.items.length > 3 ? "col-md-6 col-xl-3" : "col-md-4")}>
                                <div className="card feature-card h-100 shadow-sm">
                                    <div className="card-body d-flex flex-column">
                                        <div className="d-flex align-items-center justify-content-between mb-3">
                                            <span className={`feature-icon text-bg-${item.variant}`}>
                                                <Icon name={item.icon}/>
                                            </span>
                                            <span className="badge rounded-pill text-bg-light border">
                                                Step {item.step}
                                            </span>
                                        </div>
                                        <h3 className="h5 card-title">{item.title}</h3>
                                        <p className="card-text text-body-secondary flex-grow-1">{item.text}</p>
                                        <button className={`btn btn-${item.variant} w-100`}
                                                onClick={() => setPage(item.page)}>
                                            {item.button}<Icon name="arrow-right" className="ms-2"/>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            ))}

            <div className="card tip-card">
                <div className="card-body d-flex align-items-start gap-3">
                    <Icon name="lightbulb" className="fs-4 text-warning"/>
                    <div>
                        <div className="fw-semibold">Need help?</div>
                        <div className="text-body-secondary small">
                            Look for the <HelpTip help="Hover over or focus these icons to see a short explanation."
                                                  label="Help icons"/> icons: they explain the fields and the
                            components. The documentation has the user guides and tutorials.
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};


export default HomePage;
