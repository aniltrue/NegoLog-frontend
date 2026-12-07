import {useEffect, useMemo, useState} from "react";
import {fetchTournaments, openFolder, stopTournament} from "../../api";
import PageHeader from "../../components/PageHeader";
import ActionBar from "../../components/ActionBar";
import Icon from "../../components/Icon";
import HelpTip, {Hint} from "../../components/HelpTip";
import {Empty, Loading} from "../../components/StatusMessage";
import InfoModal, {MODAL_ERROR, MODAL_SUCCESS, MODAL_WARNING} from "../../components/modals/InfoModal";
import {nextSortType, SortIcon} from "../domain/components/DomainTable";
import {compareValues} from "../../utils/lists";
import {MONITOR_HELP, PAGE_HELP} from "../../help/texts";
import {PAGES} from "../index";


const STATUS = {
    Active: {className: "text-bg-success", icon: "play-circle"},
    Finish: {className: "text-bg-primary", icon: "check-circle"},
    Pending: {className: "text-bg-secondary", icon: "hourglass"},
    Cancelled: {className: "text-bg-warning", icon: "slash-circle"},
    Error: {className: "text-bg-danger", icon: "x-circle"}
};


const COLUMNS = [
    ["name", "Name", null],
    ["status", "Status", MONITOR_HELP.status],
    ["completed_percentage", "Progress", MONITOR_HELP.progress],
    ["estimated_remaining_time", "Estimated Remaining Time", MONITOR_HELP.remaining],
    ["current", "Current", MONITOR_HELP.current],
    ["start_time", "Start Time", null],
    ["elapsed_time", "Elapsed Time", null],
    ["result_dir", "Result Directory", null],
    ["last_update", "Last Update", null]
];


export const TournamentRow = ({tournament, selected, onSelect, onOpen}) => {
    const status = STATUS[tournament.status] ?? STATUS.Pending;
    const percentage = Math.max(0, Math.min(100, parseFloat(tournament.completed_percentage) || 0));

    return (
        <tr onClick={() => onSelect(tournament.name)} className={selected ? "table-primary" : ""} aria-selected={selected}>
            <th scope="row" className="text-center">{tournament.name}</th>
            <td className="text-center">
                <span className={"badge rounded-pill " + status.className}>
                    <Icon name={status.icon} className="me-1"/>{tournament.status}
                </span>
                {tournament.errorMessage && <div className="small text-danger mt-1">{tournament.errorMessage}</div>}
            </td>
            <td className="progress-cell">
                <div className="progress" role="progressbar" aria-label={"Progress of " + tournament.name}
                     aria-valuenow={percentage} aria-valuemin={0} aria-valuemax={100}>
                    <div className={"progress-bar" + (tournament.status === "Active" ? " progress-bar-striped progress-bar-animated" : "")}
                         style={{width: percentage + "%"}}/>
                </div>
                <small className="text-body-secondary">{tournament.completed_percentage}</small>
            </td>
            <td className="text-center">{tournament.estimated_remaining_time}</td>
            <td className="text-center small">{tournament.current}</td>
            <td className="text-center small">{tournament.start_time}</td>
            <td className="text-center">{tournament.elapsed_time}</td>
            <td className="text-center">
                <Hint text="Open the result directory">
                    <button className="btn btn-link btn-sm p-0" onClick={(e) => { e.stopPropagation(); onOpen(tournament); }}>
                        <Icon name="folder2-open" className="me-1"/>{tournament.result_dir}
                    </button>
                </Hint>
            </td>
            <td className="text-center small">{tournament.last_update}</td>
        </tr>
    );
};


const MonitorTournamentsPage = ({setPage}) => {
    const [tournaments, setTournaments] = useState(null);
    const [selectedTournament, setSelectedTournament] = useState(null);

    const [sortType, setSortType] = useState([null, null]);

    const [disabledAll, setDisabledAll] = useState(false);

    const [errorMessage, setErrorMessage] = useState(null);
    const [successMessage, setSuccessMessage] = useState(null);
    const [removeModal, setRemoveModal] = useState(false);

    useEffect(() => {
        // Poll sequentially so requests never overlap, and report an unreachable server only once.
        let cancelled = false;
        let failed = false;
        let timer = null;

        const poll = async () => {
            const response = await fetchTournaments();

            if (cancelled) {
                return;
            }

            if (response.error) {
                if (!failed) {
                    setErrorMessage(response.errorMessage);
                }

                failed = true;
            } else {
                failed = false;
                setTournaments(response.tournaments);
            }

            timer = setTimeout(poll, failed ? 5000 : 1000);
        };

        poll();

        return () => {
            cancelled = true;
            clearTimeout(timer);
        };
    }, []);

    const sortedTournaments = useMemo(() => {
        if (tournaments === null) {
            return null;
        }

        const sorted = [...tournaments];

        if (sortType[0] === null || sortType[1] === null) {
            sorted.sort((a, b) => compareValues(a.name, b.name));
            sorted.sort((a, b) => compareValues(a.status, b.status));

            return sorted;
        }

        const key = (tournament) => sortType[0] === "completed_percentage" ?
            parseFloat(tournament.completed_percentage) : tournament[sortType[0]];

        sorted.sort((a, b) => compareValues(key(a), key(b)));

        return sortType[1] === "DESC" ? sorted.reverse() : sorted;
    }, [tournaments, sortType]);

    const onOpen = async (tournament) => {
        const response = await openFolder(tournament.full_result_dir);

        if (response.error) {
            setErrorMessage(response.errorMessage);
        }
    };

    const removeTournament = async () => {
        setRemoveModal(false);
        setDisabledAll(true);

        const response = await stopTournament(selectedTournament);

        if (response.error) {
            setErrorMessage(response.errorMessage);
        } else {
            setSuccessMessage(response.stopping ?
                "Stop requested. The run is still shutting down, so new runs and domain changes stay blocked until it finishes." :
                "The selected tournament was stopped/removed successfully.");

            if (response.stopping) {  // Stopped tournament stays in the list as cancelled
                setTournaments((current) => current === null ? current : current.map((item) =>
                    item.name === selectedTournament ? {...item, status: "Cancelled"} : item));
            } else {
                setTournaments((current) => current === null ? current :
                    current.filter((item) => item.name !== selectedTournament));
            }

            setSelectedTournament(null);
        }

        setDisabledAll(false);
    };

    return (
        <>
            <PageHeader icon="activity" title="Monitor Tournament" help={PAGE_HELP.monitor}
                        subtitle="Progress of the tournaments started in this session.">
                <span className="badge rounded-pill text-bg-success align-self-center live-badge">
                    <Icon name="broadcast" className="me-1"/>Live
                </span>
            </PageHeader>

            <div className="card">
                <div className="table-responsive table-scroll">
                    <table className="table table-hover align-middle mb-0 selectable-table">
                        <thead className="sticky-top">
                        <tr>
                            {COLUMNS.map(([column, label, help]) => (
                                <th scope="col" key={column} className="text-center text-nowrap">
                                    <span className="sortable" onClick={() => setSortType(nextSortType(sortType, column))}>
                                        {label}<SortIcon active={sortType[0] === column} direction={sortType[1]}/>
                                    </span>
                                    <HelpTip help={help} label={label}/>
                                </th>
                            ))}
                        </tr>
                        </thead>
                        <tbody>
                        {tournaments === null && <tr><td colSpan={COLUMNS.length}><Loading/></td></tr>}
                        {tournaments !== null && tournaments.length === 0 &&
                            <tr><td colSpan={COLUMNS.length}>
                                <Empty text="No tournament exists. Start one from the Run Tournament page."/>
                            </td></tr>}
                        {sortedTournaments !== null && sortedTournaments.map((tournament) => (
                            <TournamentRow key={tournament.name} tournament={tournament} onOpen={onOpen}
                                           selected={selectedTournament === tournament.name}
                                           onSelect={(name) => setSelectedTournament(name === selectedTournament ? null : name)}/>
                        ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <ActionBar>
                <button className="btn btn-outline-secondary" onClick={() => setPage(PAGES.HOME)} disabled={disabledAll}>
                    <Icon name="house" className="me-1"/>Home Page
                </button>
                <button className="btn btn-danger" disabled={disabledAll || selectedTournament === null}
                        onClick={() => setRemoveModal(true)}>
                    <Icon name="stop-circle" className="me-1"/>Stop / Remove
                </button>
            </ActionBar>

            {errorMessage !== null &&
                <InfoModal modalType={MODAL_ERROR} setModal={() => setErrorMessage(null)} message={errorMessage}/>}
            {successMessage !== null &&
                <InfoModal modalType={MODAL_SUCCESS} setModal={() => setSuccessMessage(null)} message={successMessage}/>}
            {removeModal &&
                <InfoModal modalType={MODAL_WARNING} title="Stop Tournament" setModal={setRemoveModal}
                           message="Are you sure you want to stop/remove the tournament?"
                           buttons={[{className: "btn btn-danger", onClick: removeTournament, name: "Stop / Remove"}]}/>}
        </>
    );
};

export default MonitorTournamentsPage;
