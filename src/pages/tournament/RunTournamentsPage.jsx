import {useEffect, useState} from "react";
import {useDispatch} from "react-redux";
import {initialState, setConfig} from "../../store/configSlice";
import {fetchAgents, fetchLoggers, fetchOpponentModels, fetchTournamentConfigurations, removeTournamentConfiguration,
    startTournament} from "../../api";
import PageHeader from "../../components/PageHeader";
import ActionBar from "../../components/ActionBar";
import Icon from "../../components/Icon";
import HelpTip, {Hint} from "../../components/HelpTip";
import {Empty, Loading} from "../../components/StatusMessage";
import InfoModal, {MODAL_ERROR, MODAL_SUCCESS, MODAL_WARNING} from "../../components/modals/InfoModal";
import {docstringHelp} from "../../help/docstring";
import {PAGE_HELP, SETTINGS_HELP, START_HELP} from "../../help/texts";
import {className, fileName, naturalSort} from "../../utils/lists";
import {bundleSize} from "../../utils/bundle";
import {PAGES} from "../index";


// How a tournament can be started; "available" tells whether the previous results allow it.
export const START_MODES = {
    replay: {
        label: "Replay", icon: "arrow-counterclockwise", variant: "info", available: (config) => config.replayable,
        title: START_HELP.replay, unavailableTitle: "No session logs to replay.",
        message: "The replay of the selected configuration has started."
    },
    continue: {
        label: "Continue", icon: "fast-forward-fill", variant: "warning", available: (config) => config.resumable,
        title: START_HELP.continue, unavailableTitle: "No previous tournament log (results) to continue.",
        message: "The selected configuration continues from its previous results."
    },
    run: {
        label: "Run", icon: "play-fill", variant: "success", available: () => true,
        title: START_HELP.run, message: "The selected configuration has started."
    }
};


// Name or path -> first docstring paragraph, from a component catalog of the API ({name: {description}}).
const catalogDescriptions = (catalog = {}) =>
    Object.fromEntries(Object.entries(catalog).map(([name, info]) => [name, info.description ?? ""]));


const ComponentList = ({label, items, descriptions = {}, format = className}) => {
    return (
        <div className="mb-3">
            <div className="detail-label">{label} <span className="text-body-tertiary">({items.length})</span></div>
            {items.length === 0 && <span className="text-body-secondary">None</span>}
            <div className="d-flex flex-wrap gap-1">
                {items.map((item, index) => (
                    <span key={item} className="badge text-bg-light border fw-normal component-badge">
                        <span className="text-body-tertiary me-1">{index + 1}.</span>{format(item)}
                        <HelpTip help={docstringHelp(format(item), descriptions[item])} label={format(item)}/>
                    </span>
                ))}
            </div>
        </div>
    );
};


const Detail = ({label, help = null, children}) => (
    <div className="col-sm-6 col-lg-4">
        <div className="detail-label">{label}<HelpTip help={help} label={label}/></div>
        <div className="detail-value">{children}</div>
    </div>
);


const TournamentSetting = ({config, descriptions}) => {
    const deadline = [config.deadline_round !== null && config.deadline_round !== undefined ? config.deadline_round + " rounds" : null,
        config.deadline_time !== null && config.deadline_time !== undefined ? config.deadline_time + " s" : null]
        .filter((item) => item !== null).join(" or ") || "-";

    return (
        <>
            <ComponentList label="Agents" items={config.agents} descriptions={descriptions.agents}/>
            {config.bundle ?
                <div className="mb-3">
                    <div className="detail-label">Domain Bundle</div>
                    {typeof config.bundle === "object" ?
                        <span>{bundleSize(config.bundle)} domain(s) generated when the tournament starts</span> :
                        <code>{String(config.bundle)}</code>}
                </div> :
                <ComponentList label="Domains" items={config.domains} format={(domain) => "Domain" + domain}/>}
            <ComponentList label="Loggers" items={config.loggers} descriptions={descriptions.loggers}/>
            <ComponentList label="Opponent Models" items={config.estimators} descriptions={descriptions.estimators}/>

            <hr/>

            <div className="row g-3">
                <Detail label="Deadline" help={SETTINGS_HELP.deadlineRound + " " + SETTINGS_HELP.deadlineTime}>{deadline}</Detail>
                <Detail label="Pairing Scheme" help={SETTINGS_HELP.pairingScheme}>{className(config.pairing_scheme ?? "RoundRobin")}</Detail>
                <Detail label="Self-Negotiation" help={SETTINGS_HELP.selfNegotiation}>{config.self_negotiation ? "Yes" : "No"}</Detail>
                <Detail label="Session Repeat" help={SETTINGS_HELP.repeat}>{String(config.repeat)}</Detail>
                <Detail label="Learning" help={SETTINGS_HELP.learning}>{config.learning ? "Yes" : "No"}</Detail>
                <Detail label="Shuffle" help={SETTINGS_HELP.shuffle}>{config.shuffle ? "Yes" : "No"}</Detail>
                <Detail label="Random Seed" help={SETTINGS_HELP.seed}>{String(config.seed ?? "-")}</Detail>
                <Detail label="Graph Format" help={SETTINGS_HELP.drawingFormat}>{String(config.drawing_format)}</Detail>
                <Detail label="Log Format" help={SETTINGS_HELP.logFormat}>{String(config.log_format)}</Detail>
                <Detail label="Parallel Workers" help={SETTINGS_HELP.nWorker}>
                    {config.n_worker === -1 ? "max" : String(config.n_worker)}
                </Detail>
                <div className="col-12">
                    <div className="detail-label">Result Directory<HelpTip help={SETTINGS_HELP.resultDir} label="Result Directory"/></div>
                    <code>{config.result_dir}</code>
                </div>
            </div>

            {(config.resumable || config.replayable) &&
                <div className="card border-warning mt-3 small">
                    <div className="card-header bg-warning-subtle py-1">
                        <Icon name="clock-history" className="me-1"/><b>Previous results</b> in <code>{config.result_dir}</code>
                    </div>
                    <ul className="list-group list-group-flush">
                        {Object.entries(START_MODES).filter(([, mode]) => mode.available(config)).map(([key, mode]) => (
                            <li className="list-group-item py-1 d-flex align-items-start" key={key}>
                                <span className={"badge me-2 text-bg-" + mode.variant} style={{minWidth: "5.5rem"}}>
                                    <Icon name={mode.icon} className="me-1"/>{mode.label}
                                </span>
                                <span className="text-body-secondary">{mode.title}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            }
        </>
    );
};


const RunTournamentsPage = ({setPage}) => {
    const [configs, setConfigs] = useState(null);
    const [invalidSettings, setInvalidSettings] = useState([]);
    const [selectedConfig, setSelectedConfig] = useState(-1);

    const [errorMessage, setErrorMessage] = useState(null);
    const [successMessage, setSuccessMessage] = useState(null);
    const [removeModal, setRemoveModal] = useState(false);

    const [disabledAll, setDisabledAll] = useState(false);

    // Tooltips of the components from their docstrings: {agents, loggers, estimators}, each name or path -> description
    const [descriptions, setDescriptions] = useState({agents: {}, loggers: {}, estimators: {}});

    const dispatch = useDispatch();

    const selected = selectedConfig !== -1 && configs !== null ? configs[selectedConfig] : null;

    useEffect(() => {
        if (configs !== null) {
            return;
        }

        fetchTournamentConfigurations().then((response) => {
            if (response.error) {
                setErrorMessage(response.errorMessage);
                setConfigs([]);

                return;
            }

            const settings = response.settings.map((setting) => ({
                ...setting,
                agents: naturalSort(setting.agents),
                domains: naturalSort(setting.domains),
                estimators: naturalSort(setting.estimators)
            }));

            setInvalidSettings(response.invalidSettings || []);
            setConfigs(settings);
        });
    }, [configs]);

    useEffect(() => {
        let cancelled = false;

        // Missing tooltips are not an error; the catalogs only provide the descriptions here.
        Promise.all([fetchAgents(), fetchLoggers(), fetchOpponentModels()]).then(([agents, loggers, models]) => {
            if (cancelled) {
                return;
            }

            const agentDescriptions = {};

            for (const [name, path] of Object.entries(agents.agents ?? {})) {
                agentDescriptions[name] = agentDescriptions[path] = agents.descriptions?.[name] ?? "";
            }

            setDescriptions({agents: agentDescriptions, loggers: catalogDescriptions(loggers.loggers),
                estimators: catalogDescriptions(models.opponent_models)});
        });

        return () => {
            cancelled = true;
        };
    }, []);

    const onClickToSelect = (index) => {
        if (!disabledAll) {
            setSelectedConfig(index === selectedConfig ? -1 : index);
        }
    };

    const onClickToAdd = () => {
        dispatch(setConfig(initialState));
        setPage(PAGES.AGENTS);
    };

    const onClickToEdit = () => {
        dispatch(setConfig({...selected, name: fileName(selected.name)}));
        setPage(PAGES.AGENTS);
    };

    const removeConfig = async () => {
        setRemoveModal(false);
        setDisabledAll(true);

        const response = await removeTournamentConfiguration(selected.name);

        setSelectedConfig(-1);

        if (response.error) {
            setErrorMessage(response.errorMessage);
        } else {
            setSuccessMessage({text: "The selected configuration was removed successfully.", started: false});
        }

        setDisabledAll(false);
    };

    const onClickToStart = async (mode) => {
        setDisabledAll(true);

        const response = await startTournament(selected.name, mode);

        if (response.error) {
            setErrorMessage(response.errorMessage);
        } else {
            setSuccessMessage({text: START_MODES[mode].message, started: true});
        }

        setDisabledAll(false);
    };

    const onCloseSuccessModal = () => {
        if (successMessage.started) {
            setPage(PAGES.MONITOR_TOURNAMENTS);
        } else {
            setConfigs(null);
        }

        setSuccessMessage(null);
    };

    return (
        <>
            <PageHeader icon="play-circle" title="Run Tournament" help={PAGE_HELP.run}
                        subtitle="Saved configurations in tournament_configurations/.">
                <button className="btn btn-primary" disabled={disabledAll} onClick={onClickToAdd}>
                    <Icon name="plus-lg" className="me-1"/>New Configuration
                </button>
            </PageHeader>

            <div className="row g-3">
                <div className="col-lg-4">
                    <div className="card h-100">
                        <div className="card-header d-flex align-items-center gap-2">
                            <span className="fw-semibold">Tournament Configurations</span>
                            {configs !== null && <span className="badge rounded-pill text-bg-secondary">{configs.length}</span>}
                        </div>
                        <div className="list-group list-group-flush config-list">
                            {configs === null && <Loading/>}
                            {configs !== null && configs.length === 0 && <Empty text="No tournament configuration exists."/>}
                            {configs !== null && configs.map((setting, index) => (
                                <button type="button" key={setting.name} onClick={() => onClickToSelect(index)}
                                        className={"list-group-item list-group-item-action d-flex align-items-center gap-2" +
                                            (index === selectedConfig ? " active" : "")}>
                                    <Icon name="file-earmark-code"/>
                                    <span className="flex-grow-1 text-truncate">{fileName(setting.name)}</span>
                                    {(setting.resumable || setting.replayable) &&
                                        <Icon name="clock-history" className="opacity-75"/>}
                                </button>
                            ))}
                        </div>
                        {invalidSettings.length > 0 &&
                            <div className="card-footer">
                                {invalidSettings.map((setting) => (
                                    <div className="alert alert-danger py-1 px-2 my-1 small" key={setting.name}>
                                        <b>{fileName(setting.name)}</b> cannot be used: {setting.errorMessage}
                                    </div>
                                ))}
                            </div>}
                    </div>
                </div>
                <div className="col-lg-8">
                    <div className="card h-100">
                        <div className="card-header d-flex flex-wrap align-items-center gap-2">
                            <Icon name="info-square" className="text-primary"/>
                            <span className="fw-semibold">Details</span>
                            {selected !== null &&
                                <div className="ms-auto d-flex gap-2">
                                    <button className="btn btn-sm btn-outline-primary" disabled={disabledAll}
                                            onClick={onClickToEdit}>
                                        <Icon name="pencil" className="me-1"/>Edit
                                    </button>
                                    <button className="btn btn-sm btn-outline-danger" disabled={disabledAll}
                                            onClick={() => setRemoveModal(true)}>
                                        <Icon name="trash" className="me-1"/>Remove
                                    </button>
                                </div>}
                        </div>
                        <div className="card-body">
                            {selected === null && <Empty icon="hand-index" text="Select a configuration to see its details."/>}
                            {selected !== null && <TournamentSetting config={selected} descriptions={descriptions}/>}
                        </div>
                        <div className="card-footer d-flex flex-wrap justify-content-end gap-2">
                            {Object.entries(START_MODES).map(([key, mode]) => {
                                const available = selected !== null && mode.available(selected);

                                return (
                                    <Hint key={key} text={available || selected === null ? mode.title : mode.unavailableTitle}>
                                        <button className={"btn btn-" + mode.variant} disabled={disabledAll || !available}
                                                onClick={() => onClickToStart(key)}>
                                            <Icon name={mode.icon} className="me-1"/>{mode.label}
                                        </button>
                                    </Hint>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </div>

            <ActionBar>
                <button className="btn btn-outline-secondary" onClick={() => setPage(PAGES.HOME)} disabled={disabledAll}>
                    <Icon name="house" className="me-1"/>Home Page
                </button>
                <button className="btn btn-outline-info" onClick={() => setPage(PAGES.MONITOR_TOURNAMENTS)}>
                    <Icon name="activity" className="me-1"/>Monitor
                </button>
            </ActionBar>

            {errorMessage !== null &&
                <InfoModal modalType={MODAL_ERROR} setModal={() => setErrorMessage(null)} message={errorMessage}/>}
            {successMessage !== null &&
                <InfoModal modalType={MODAL_SUCCESS} message={successMessage.text} closeHandler={onCloseSuccessModal}/>}
            {removeModal &&
                <InfoModal modalType={MODAL_WARNING} title="Remove Configuration" setModal={setRemoveModal}
                           message="Are you sure you want to remove the tournament configuration?"
                           buttons={[{className: "btn btn-danger", onClick: removeConfig, name: "Remove"}]}/>}
        </>
    );
};


export default RunTournamentsPage;
