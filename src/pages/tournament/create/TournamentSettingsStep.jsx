import {useEffect, useState} from "react";
import {useDispatch, useSelector} from "react-redux";
import {updateSettings} from "../../../store/configSlice";
import {checkPairingScheme, createTournamentConfiguration, fetchPairingSchemes} from "../../../api";
import PageHeader from "../../../components/PageHeader";
import WizardSteps from "../../../components/layout/WizardSteps";
import ActionBar from "../../../components/ActionBar";
import Section from "../../../components/Section";
import FormField, {FieldError, inputClass} from "../../../components/FormField";
import Icon from "../../../components/Icon";
import InfoModal, {MODAL_ERROR, MODAL_SUCCESS} from "../../../components/modals/InfoModal";
import {Loading} from "../../../components/StatusMessage";
import PathInput from "./PathInput";
import checkForType, {IntegerType, NameType, NonZeroIntegerType, SignedIntegerType, StringType} from "../../../utils/validation";
import {PAGE_HELP, SETTINGS_HELP} from "../../../help/texts";
import {className} from "../../../utils/lists";
import {plainText} from "../../../help/docstring";
import {PAGES} from "../../index";


const CUSTOM_PAIRING_SCHEME = "__custom__";

const ROUND_REQUIRED = "Value must be a positive integer (number of rounds).";

const TIME_REQUIRED = "Value must be a positive number (seconds).";


const defaultResultsDir = (name) => name !== "" ? "results/" + name + "/" : "results/";

const isDefaultResultsDir = (dir, name) => String(dir).replace(/\\/g, "/") === defaultResultsDir(name);

// The last folder of the result directory, as the server names the tournament.
const tournamentName = (dir) => String(dir).replace(/\\/g, "/").replace(/\/+$/, "").split("/").pop();

const isEmpty = (value) => value === "" || value === null || value === undefined;


const TournamentSettingsStep = ({setPage}) => {
    const config = useSelector((state) => state.config);

    const [name, setName] = useState(config.name);

    const [checkRound, setCheckRound] = useState(config.deadline_round !== null);
    const [round, setRound] = useState(config.deadline_round);

    const [checkTime, setCheckTime] = useState(config.deadline_time !== null);
    const [time, setTime] = useState(config.deadline_time);

    // Built-in schemes are given by their class names, the custom ones (checked by the server) by their import paths.
    const [pairingSchemes, setPairingSchemes] = useState(null);
    const [pairingScheme, setPairingScheme] = useState(config.pairing_scheme ?? "");
    const [addingPairingScheme, setAddingPairingScheme] = useState(false);

    const [selfNegotiation, setSelfNegotiation] = useState(config.self_negotiation);
    const [repeat, setRepeat] = useState(config.repeat);
    const [learning, setLearning] = useState(config.learning ?? false);

    const [checkResultsDir, setCheckResultsDir] = useState(!isDefaultResultsDir(config.result_dir, config.name));
    const [resultsDir, setResultsDir] = useState(config.result_dir);

    const [seed, setSeed] = useState(config.seed ?? 1234);
    const [shuffle, setShuffle] = useState(config.shuffle);

    const [drawingFormat, setDrawingFormat] = useState(config.drawing_format);
    const [logFormat, setLogFormat] = useState(config.log_format ?? "Parquet");

    const [maxWorker, setMaxWorker] = useState(config.n_worker === -1);
    const [nWorker, setNWorker] = useState(config.n_worker === -1 ? 1 : config.n_worker ?? 1);

    const [checkList, setCheckList] = useState({});

    const [disabledAll, setDisabledAll] = useState(false);

    const [errorMessage, setErrorMessage] = useState(null);
    const [successMessage, setSuccessMessage] = useState(null);

    const dispatch = useDispatch();

    const effectiveResultsDir = checkResultsDir ? resultsDir : defaultResultsDir(name);

    const hasErrors = Object.values(checkList).some((message) => message !== "");
    const hasMissing = (checkTime && isEmpty(time)) || (checkRound && isEmpty(round)) || isEmpty(repeat) ||
        name === "" || effectiveResultsDir === "" || isEmpty(seed) || isEmpty(nWorker) || pairingScheme === "";
    const disabledSubmit = disabledAll || pairingSchemes === null || (!checkTime && !checkRound) || hasErrors || hasMissing;

    useEffect(() => {
        let cancelled = false;

        const load = async () => {
            const response = await fetchPairingSchemes();

            if (response.error) {
                setErrorMessage(response.errorMessage);
            }

            const schemes = response.error ? {} : {...response.pairing_schemes};
            const selected = config.pairing_scheme || response.default || "";

            // A custom scheme of the configuration is checked to show its description.
            if (selected !== "" && !(selected in schemes)) {
                const checked = await checkPairingScheme(selected);

                schemes[selected] = {name: className(selected), description: checked.error ? checked.errorMessage :
                    checked.description, custom: true};
            }

            if (!cancelled) {
                setPairingSchemes(schemes);
                setPairingScheme(selected);
            }
        };

        load();

        return () => {
            cancelled = true;
        };
    }, [config.pairing_scheme]);

    const addPairingScheme = async (path) => {
        const response = await checkPairingScheme(path);

        if (response.error) {
            setErrorMessage(response.errorMessage);

            return false;
        }

        setPairingSchemes({...pairingSchemes, [path]: {name: response.class_name, description: response.description,
            custom: true}});
        setPairingScheme(path);
        setAddingPairingScheme(false);

        return true;
    };

    const selectPairingScheme = (value) => {
        setAddingPairingScheme(value === CUSTOM_PAIRING_SCHEME);

        if (value !== CUSTOM_PAIRING_SCHEME) {
            setPairingScheme(value);
        }
    };

    const settings = (parse) => ({
        name: name,
        deadline_time: checkTime ? parse(time) : null,
        deadline_round: checkRound ? parse(round) : null,
        pairing_scheme: pairingScheme,
        self_negotiation: selfNegotiation,
        repeat: parse(repeat),
        learning: learning,
        result_dir: effectiveResultsDir,
        seed: parse(seed),
        shuffle: shuffle,
        drawing_format: drawingFormat,
        log_format: logFormat,
        n_worker: maxWorker ? -1 : parse(nWorker)
    });

    const handleSubmit = async () => {
        if (disabledSubmit) {
            return;
        }

        setDisabledAll(true);

        const newSettings = settings((value) => parseInt(value, 10));

        dispatch(updateSettings(newSettings));

        // The bundle is saved only when it is given, so the other configurations are not changed.
        const {bundle, ...components} = config;
        const response = await createTournamentConfiguration({...components, ...(bundle !== null ? {bundle} : {}),
            ...newSettings});

        if (response.error) {
            setErrorMessage(response.errorMessage);
        } else {
            setSuccessMessage(response.message);
        }

        setDisabledAll(false);
    };

    const goBack = () => {
        dispatch(updateSettings(settings((value) => value)));
        setPage(PAGES.OPPONENT_MODELS);
    };

    const toggleDeadline = (enabled, setEnabled, value, setValue, key, requiredMessage) => {
        setEnabled(enabled);

        if (enabled && isEmpty(value)) {
            setValue("");
            setCheckList((previous) => ({...previous, [key]: requiredMessage}));
        } else if (!enabled) {
            setValue(null);
            setCheckList((previous) => ({...previous, [key]: ""}));
        }
    };

    const toggleResultsDir = () => {
        if (!checkResultsDir) {
            setResultsDir(defaultResultsDir(name));
        }

        setCheckResultsDir(!checkResultsDir);
    };

    const toggleMaxWorker = () => {
        if (!maxWorker) {
            setCheckList((previous) => ({...previous, NWorker: ""}));
            setNWorker(1);
        }

        setMaxWorker(!maxWorker);
    };

    const check = (setValue, key, type) => (e) => checkForType(e, setValue, checkList, setCheckList, key, type);

    const checkbox = (id, checked, onChange, label) => (
        <input type="checkbox" className="form-check-input mt-0" id={id} checked={checked} onChange={onChange}
               disabled={disabledAll} aria-label={label}/>
    );

    return (
        <>
            <PageHeader icon="sliders" title="Tournament Settings" help={PAGE_HELP.settings}
                        subtitle="Name the configuration and set the deadline, pairing and output options."/>
            <WizardSteps current={PAGES.TOURNAMENT_SETTINGS}/>

            <div className="row g-3">
                <div className="col-xl-6">
                    <Section icon="tag" title="General">
                        <FormField label="Name" help={SETTINGS_HELP.name} htmlFor="settings-name">
                            <input id="settings-name" type="text" className={inputClass(checkList, "Name")}
                                   placeholder="tournament_example" aria-label="Name" value={name}
                                   onChange={check(setName, "Name", NameType)} disabled={disabledAll}/>
                            <FieldError name="Name" checkList={checkList}/>
                        </FormField>
                        <FormField label="Directory for Results" help={SETTINGS_HELP.resultDir} htmlFor="settings-result-dir"
                                   toggle={checkbox("check-result-dir", checkResultsDir, toggleResultsDir, "Custom result directory")}>
                            <input id="settings-result-dir" type="text" className="form-control font-monospace"
                                   placeholder="results/" aria-label="ResultsDir" value={effectiveResultsDir}
                                   onChange={check(setResultsDir, "ResultDir", StringType)}
                                   disabled={disabledAll || !checkResultsDir}/>
                            {checkResultsDir && <FieldError name="ResultDir" checkList={checkList}/>}
                        </FormField>
                    </Section>

                    <Section icon="hourglass-split" title="Deadline">
                        <FormField label="Round-Based Deadline" help={SETTINGS_HELP.deadlineRound} htmlFor="settings-round"
                                   toggle={checkbox("check-round", checkRound, () => toggleDeadline(!checkRound,
                                       setCheckRound, round, setRound, "Round", ROUND_REQUIRED), "Use round-based deadline")}>
                            <input id="settings-round" type="text" className={inputClass(checkList, "Round")}
                                   placeholder="Number of rounds" aria-label="Round" value={round ?? ""}
                                   onChange={check(setRound, "Round", IntegerType)} disabled={disabledAll || !checkRound}/>
                            {checkRound && <FieldError name="Round" checkList={checkList}/>}
                        </FormField>
                        <FormField label="Time-Based Deadline" help={SETTINGS_HELP.deadlineTime} htmlFor="settings-time"
                                   toggle={checkbox("check-time", checkTime, () => toggleDeadline(!checkTime,
                                       setCheckTime, time, setTime, "Time", TIME_REQUIRED), "Use time-based deadline")}>
                            <div className="input-group">
                                <input id="settings-time" type="text" className={inputClass(checkList, "Time")}
                                       placeholder="Seconds" aria-label="Time" value={time ?? ""}
                                       onChange={check(setTime, "Time", IntegerType)} disabled={disabledAll || !checkTime}/>
                                <span className="input-group-text">s</span>
                            </div>
                            {checkTime && <FieldError name="Time" checkList={checkList}/>}
                        </FormField>
                        {!checkRound && !checkTime &&
                            <div className="alert alert-info py-2 px-3 mb-0 small d-flex gap-2">
                                <Icon name="info-circle"/>Select at least one deadline (rounds or time).
                            </div>}
                    </Section>

                    <Section icon="cpu" title="Performance">
                        <FormField label="Parallel Workers" help={SETTINGS_HELP.nWorker} htmlFor="settings-n-worker">
                            <div className="d-flex align-items-center gap-3">
                                <input id="settings-n-worker" type="text" className={inputClass(checkList, "NWorker")}
                                       placeholder="1" aria-label="NWorker" value={maxWorker ? "max" : nWorker}
                                       onChange={check(setNWorker, "NWorker", NonZeroIntegerType)}
                                       disabled={disabledAll || maxWorker}/>
                                <div className="form-check form-switch mb-0 text-nowrap">
                                    <input type="checkbox" className="form-check-input" id="check-max-worker" role="switch"
                                           aria-label="MaxWorker" checked={maxWorker} disabled={disabledAll}
                                           onChange={toggleMaxWorker}/>
                                    <label className="form-check-label" htmlFor="check-max-worker">Max</label>
                                </div>
                            </div>
                            {!maxWorker && <FieldError name="NWorker" checkList={checkList}/>}
                        </FormField>
                    </Section>
                </div>

                <div className="col-xl-6">
                    <Section icon="diagram-3" title="Negotiations">
                        <FormField label="Pairing Scheme" help={SETTINGS_HELP.pairingScheme} htmlFor="settings-pairing">
                            {pairingSchemes === null && <Loading/>}
                            {pairingSchemes !== null &&
                                <select id="settings-pairing" className="form-select" aria-label="PairingScheme"
                                        value={addingPairingScheme ? CUSTOM_PAIRING_SCHEME : pairingScheme}
                                        onChange={(e) => selectPairingScheme(e.target.value)} disabled={disabledAll}>
                                    {Object.entries(pairingSchemes).map(([key, scheme]) => (
                                        <option key={key} value={key}>
                                            {scheme.custom ? scheme.name + " (" + key + ")" : scheme.name}
                                        </option>
                                    ))}
                                    <option value={CUSTOM_PAIRING_SCHEME}>Add your own (import path)...</option>
                                </select>}

                            {addingPairingScheme &&
                                <PathInput label="Pairing Scheme Path" ariaLabel="CustomPairingScheme"
                                           placeholder="my_scheme.MyPairingScheme" className="mt-2"
                                           help="Import path of your own pairing scheme class (a subclass of AbstractPairingScheme)."
                                           onAdd={addPairingScheme} disabled={disabledAll}/>}

                            {!addingPairingScheme && pairingSchemes?.[pairingScheme]?.description &&
                                <div className="form-text">{plainText(pairingSchemes[pairingScheme].description)}</div>}
                            {!addingPairingScheme && pairingScheme === "OneVsAll" && config.agents.length > 0 &&
                                <div className="form-text">
                                    Target agent: <b>{className(config.agents[0])}</b> (the first selected agent).
                                </div>}
                        </FormField>
                        <FormField label="Self-Negotiation" help={SETTINGS_HELP.selfNegotiation} htmlFor="settings-self">
                            <select id="settings-self" className="form-select" value={String(selfNegotiation)}
                                    onChange={(e) => setSelfNegotiation(e.target.value === "true")}
                                    aria-label="SelfNegotiation" disabled={disabledAll}>
                                <option value="true">Yes</option>
                                <option value="false">No</option>
                            </select>
                        </FormField>
                        <FormField label="Session Repeat" help={SETTINGS_HELP.repeat} htmlFor="settings-repeat">
                            <input id="settings-repeat" type="text" className={inputClass(checkList, "Repeat")}
                                   placeholder="Number of repetitions of each session" aria-label="Repeat" value={repeat}
                                   onChange={check(setRepeat, "Repeat", IntegerType)} disabled={disabledAll}/>
                            <FieldError name="Repeat" checkList={checkList}/>
                        </FormField>
                        <FormField label="Learning" help={SETTINGS_HELP.learning} htmlFor="settings-learning">
                            <select id="settings-learning" className="form-select" value={String(learning)}
                                    onChange={(e) => setLearning(e.target.value === "true")} aria-label="Learning"
                                    disabled={disabledAll}>
                                <option value="true">Yes</option>
                                <option value="false">No</option>
                            </select>
                            {learning &&
                                <div className="form-text">
                                    Storage: <code>agent_storage/{tournamentName(effectiveResultsDir)}/&lt;agent name&gt;/</code>
                                </div>}
                        </FormField>
                        <FormField label="Shuffle" help={SETTINGS_HELP.shuffle} htmlFor="settings-shuffle">
                            <select id="settings-shuffle" className="form-select" value={String(shuffle)}
                                    onChange={(e) => setShuffle(e.target.value === "true")} aria-label="Shuffle"
                                    disabled={disabledAll}>
                                <option value="true">Yes</option>
                                <option value="false">No</option>
                            </select>
                        </FormField>
                        <FormField label="Random Seed" help={SETTINGS_HELP.seed} htmlFor="settings-seed">
                            <input id="settings-seed" type="text" className={inputClass(checkList, "Seed")}
                                   placeholder="1234" aria-label="Seed" value={seed}
                                   onChange={check(setSeed, "Seed", SignedIntegerType)} disabled={disabledAll}/>
                            <FieldError name="Seed" checkList={checkList}/>
                        </FormField>
                    </Section>

                    <Section icon="file-earmark-bar-graph" title="Output">
                        <FormField label="Graph Format" help={SETTINGS_HELP.drawingFormat} htmlFor="settings-drawing">
                            <select id="settings-drawing" className="form-select" value={drawingFormat}
                                    onChange={(e) => setDrawingFormat(e.target.value)} aria-label="DrawingFormat"
                                    disabled={disabledAll}>
                                <option value="matplotlib-PNG">PNG with matplotlib</option>
                                <option value="matplotlib-SVG">SVG with matplotlib</option>
                                <option value="plotly">HTML with plotly</option>
                            </select>
                        </FormField>
                        <FormField label="Log Format" help={SETTINGS_HELP.logFormat} htmlFor="settings-log">
                            <select id="settings-log" className="form-select" value={logFormat}
                                    onChange={(e) => setLogFormat(e.target.value)} aria-label="LogFormat"
                                    disabled={disabledAll}>
                                <option value="Parquet">Parquet (fastest)</option>
                                <option value="CSV">CSV (separated by ,)</option>
                                <option value="CSV-Semicolon">CSV (separated by ;)</option>
                                <option value="Excel">Excel (a sheet for each namespace)</option>
                            </select>
                        </FormField>
                    </Section>
                </div>
            </div>

            <ActionBar>
                <button className="btn btn-outline-secondary" onClick={goBack} disabled={disabledAll}>
                    <Icon name="arrow-left" className="me-1"/>Back
                </button>
                <span className="text-body-secondary small">
                    {config.agents.length} agent(s), {config.bundle !== null ? "domain bundle" :
                    config.domains.length + " domain(s)"}, {config.loggers.length} logger(s),
                    {" "}{config.estimators.length} opponent model(s)
                </span>
                <button className="btn btn-success" onClick={handleSubmit} disabled={disabledSubmit}>
                    <Icon name="save" className="me-1"/>Create
                </button>
            </ActionBar>

            {errorMessage !== null &&
                <InfoModal modalType={MODAL_ERROR} setModal={() => setErrorMessage(null)} message={errorMessage}/>}
            {successMessage !== null &&
                <InfoModal modalType={MODAL_SUCCESS} message={successMessage} closeHandler={() => setPage(PAGES.HOME)}
                           buttons={[{name: "Run Tournaments", className: "btn btn-success",
                               onClick: () => setPage(PAGES.RUN_TOURNAMENTS)}]}/>}
        </>
    );
};


export default TournamentSettingsStep;
