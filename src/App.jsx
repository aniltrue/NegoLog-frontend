import {useState} from "react";
import NavBar from "./components/layout/NavBar";
import Icon from "./components/Icon";
import HomePage from "./pages/HomePage";
import AgentsStep from "./pages/tournament/create/AgentsStep";
import DomainsStep from "./pages/tournament/create/DomainsStep";
import LoggersStep from "./pages/tournament/create/LoggersStep";
import OpponentModelsStep from "./pages/tournament/create/OpponentModelsStep";
import TournamentSettingsStep from "./pages/tournament/create/TournamentSettingsStep";
import RunTournamentsPage from "./pages/tournament/RunTournamentsPage";
import MonitorTournamentsPage from "./pages/tournament/MonitorTournamentsPage";
import DomainListPage from "./pages/domain/DomainListPage";
import DomainGeneratorPage from "./pages/domain/DomainGeneratorPage";
import DomainBundlePage, {TournamentBundlePage} from "./pages/domain/DomainBundlePage";
import ManualDomainPage from "./pages/domain/ManualDomainPage";
import DomainEditPage from "./pages/domain/DomainEditPage";
import DomainViewPage from "./pages/domain/DomainViewPage";
import {DOCUMENTATION_URL, PAGES, REPOSITORY_URL} from "./pages";


const PAGE_COMPONENTS = {
    [PAGES.HOME]: HomePage,
    [PAGES.AGENTS]: AgentsStep,
    [PAGES.DOMAINS]: DomainsStep,
    [PAGES.LOGGERS]: LoggersStep,
    [PAGES.OPPONENT_MODELS]: OpponentModelsStep,
    [PAGES.TOURNAMENT_SETTINGS]: TournamentSettingsStep,
    [PAGES.TOURNAMENT_BUNDLE]: TournamentBundlePage,
    [PAGES.RUN_TOURNAMENTS]: RunTournamentsPage,
    [PAGES.MONITOR_TOURNAMENTS]: MonitorTournamentsPage,
    [PAGES.DOMAIN_LIST]: DomainListPage,
    [PAGES.GENERATE_DOMAINS]: DomainGeneratorPage,
    [PAGES.GENERATE_BUNDLE]: DomainBundlePage,
    [PAGES.CREATE_DOMAIN]: ManualDomainPage,
    [PAGES.EDIT_DOMAIN]: DomainEditPage,
    [PAGES.VIEW_DOMAIN]: DomainViewPage
};


const App = () => {
    const [page, setPage] = useState(PAGES.HOME);

    const navigate = (target) => {
        setPage(target);
        window.scrollTo(0, 0);
    };

    const Page = PAGE_COMPONENTS[page] ?? HomePage;

    return (
        <div className="app-shell">
            <NavBar page={page} navigate={navigate}/>
            <main className="app-main">
                <div className="container-xxl py-3 py-md-4">
                    <Page key={page} setPage={navigate}/>
                </div>
            </main>
            <footer className="app-footer">
                <div className="container-xxl d-flex flex-wrap justify-content-between gap-2">
                    <span>NegoLog {__APP_VERSION__} &middot; Bilateral automated negotiation &amp; opponent-model assessment</span>
                    <span className="d-flex gap-3">
                        <a href={DOCUMENTATION_URL} target="_blank" rel="noreferrer"><Icon name="book" className="me-1"/>Docs</a>
                        <a href={REPOSITORY_URL} target="_blank" rel="noreferrer"><Icon name="github" className="me-1"/>GitHub</a>
                    </span>
                </div>
            </footer>
        </div>
    );
};

export default App;
