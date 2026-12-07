import {useEffect, useState} from "react";
import {useDispatch, useSelector} from "react-redux";
import {updateLoggers} from "../../../store/configSlice";
import {checkLogger, fetchLoggers} from "../../../api";
import PageHeader from "../../../components/PageHeader";
import WizardSteps from "../../../components/layout/WizardSteps";
import TransferList from "../../../components/TransferList";
import ActionBar from "../../../components/ActionBar";
import Icon from "../../../components/Icon";
import InfoModal, {MODAL_ERROR, MODAL_WARNING} from "../../../components/modals/InfoModal";
import PathInput from "./PathInput";
import {addDependencies, missingDependencies} from "./loggerDependencies";
import {docstringHelp} from "../../../help/docstring";
import {PAGE_HELP} from "../../../help/texts";
import {PAGES} from "../../index";


const LoggersStep = ({setPage}) => {
    // Logger catalog: {name: {name, description, dependencies, provides}}; built-in loggers are named by their class names.
    const [loggerMap, setLoggerMap] = useState({});
    const [pool, setPool] = useState([]);
    const [loggers, setLoggers] = useState([]);
    const [loading, setLoading] = useState(true);

    const [errorMessage, setErrorMessage] = useState(null);
    const [dependencyModal, setDependencyModal] = useState(false);

    const configLoggers = useSelector((state) => state.config.loggers);

    const dispatch = useDispatch();

    const missing = missingDependencies(loggers, loggerMap);

    const getName = (logger) => loggerMap[logger]?.name ?? logger;

    // Selects the given loggers with their dependencies, and keeps the others in the pool.
    const selectLoggers = (newLoggers, newPool, map = loggerMap) => {
        const fullLoggers = addDependencies(newLoggers, map);

        setLoggers(fullLoggers);
        setPool(newPool.filter((logger) => !fullLoggers.includes(logger)));
    };

    useEffect(() => {
        let cancelled = false;

        const load = async () => {
            const response = await fetchLoggers();

            if (cancelled) {
                return;
            }

            if (response.error) {
                setErrorMessage(response.errorMessage);
                setLoading(false);

                return;
            }

            let newLoggerMap = {...response.loggers};
            let newLoggers = [];

            // Loggers out of 'nenv.logger' module are checked to learn their names and dependencies.
            for (const logger of configLoggers) {
                if (newLoggerMap.hasOwnProperty(logger)) {
                    newLoggers.push(logger);
                    continue;
                }

                const checked = await checkLogger(logger);

                if (checked.error) {
                    newLoggers.push(logger);
                } else {
                    newLoggerMap = {...checked.loggers, ...newLoggerMap};
                    newLoggers.push(checked.path);
                }
            }

            if (cancelled) {
                return;
            }

            newLoggers = [...new Set(newLoggers)];

            setLoggerMap(newLoggerMap);
            setLoggers(newLoggers);
            setPool(Object.keys(response.loggers).filter((logger) => !newLoggers.includes(logger)));
            setLoading(false);
        };

        load();

        return () => {
            cancelled = true;
        };
    }, [configLoggers]);

    const addLogger = async (path) => {
        const response = await checkLogger(path);

        if (response.error) {
            setErrorMessage(response.errorMessage);

            return false;
        }

        if (loggers.includes(response.path) || pool.includes(response.path)) {
            setErrorMessage("The logger is already in the list.");

            return false;
        }

        const newLoggerMap = {...response.loggers, ...loggerMap};

        setLoggerMap(newLoggerMap);
        selectLoggers([...loggers, response.path], pool, newLoggerMap);

        return true;
    };

    // Moving loggers into the selection adds their dependencies; removing them only warns.
    const onChange = (newLoggers, newPool, action) => {
        if (action === "select") {
            selectLoggers(newLoggers, newPool);
        } else {
            setLoggers(newLoggers);
            setPool(newPool);
        }
    };

    const leave = (page) => {
        dispatch(updateLoggers(loggers));
        setPage(page);
    };

    const handleSubmit = () => {
        if (missing.length > 0) {
            setDependencyModal(true);
        } else {
            leave(PAGES.OPPONENT_MODELS);
        }
    };

    const handleAddMissing = () => {
        selectLoggers(loggers, pool);
        setDependencyModal(false);
    };

    const getDetails = (logger) => {
        const dependencies = loggerMap[logger]?.dependencies ?? [];

        return dependencies.length > 0 ? <>requires {dependencies.map(getName).join(", ")}</> : null;
    };

    // Tooltips from the docstrings
    const getHelp = (logger) => docstringHelp(getName(logger), loggerMap[logger]?.description);

    const missingAlert = missing.length > 0 &&
        <div className="alert alert-warning d-flex gap-2 py-2 px-3 mb-2 small" role="alert">
            <Icon name="exclamation-triangle-fill"/>
            <span>
                Missing dependencies: {missing.map(({logger, dependency}) =>
                    getName(logger) + " requires " + getName(dependency)).join("; ")}
            </span>
        </div>;

    const missingMessage = (
        <>
            <p>The following dependencies are missing:</p>
            <ul>
                {missing.map(({logger, dependency}) => (
                    <li key={logger + dependency}><b>{getName(logger)}</b> requires <b>{getName(dependency)}</b></li>
                ))}
            </ul>
            <p className="mb-0">Add the missing dependencies to continue.</p>
        </>
    );

    return (
        <>
            <PageHeader icon="journal-text" title="Loggers" help={PAGE_HELP.loggers}
                        subtitle="Select the loggers that analyze the negotiations. Their dependencies are added automatically."/>
            <WizardSteps current={PAGES.LOGGERS}/>

            <PathInput label="Logger Path" ariaLabel="LoggerPath" placeholder="path.to.logger.LoggerClass"
                       help="Import path of your own logger class (a subclass of nenv.logger.AbstractLogger)."
                       onAdd={addLogger} disabled={loading}/>

            <TransferList pool={pool} selected={loggers} loading={loading} onChange={onChange}
                          getLabel={getName} getDetails={getDetails} getHelp={getHelp}
                          poolTitle="Loggers" selectedTitle="Selected Loggers" selectedAlert={missingAlert}
                          poolEmpty="No remaining logger." selectedEmpty="No logger has been selected yet."/>

            <ActionBar>
                <button className="btn btn-outline-secondary" onClick={() => leave(PAGES.DOMAINS)} disabled={loading}>
                    <Icon name="arrow-left" className="me-1"/>Back
                </button>
                <span className="text-body-secondary small">Loggers are optional.</span>
                <button className="btn btn-primary" onClick={handleSubmit} disabled={loading}>
                    Next<Icon name="arrow-right" className="ms-1"/>
                </button>
            </ActionBar>

            {errorMessage !== null &&
                <InfoModal modalType={MODAL_ERROR} setModal={() => setErrorMessage(null)} message={errorMessage}/>}
            {dependencyModal &&
                <InfoModal modalType={MODAL_WARNING} title="Missing Dependencies" setModal={setDependencyModal}
                           message={missingMessage}
                           buttons={[{name: "Add Missing Dependencies", className: "btn btn-primary",
                               onClick: handleAddMissing}]}/>}
        </>
    );
};

export default LoggersStep;
