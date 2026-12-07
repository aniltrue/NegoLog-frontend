import {useEffect, useState} from "react";
import {useDispatch, useSelector} from "react-redux";
import {updateOpponentModels} from "../../../store/configSlice";
import {checkOpponentModel, fetchOpponentModels} from "../../../api";
import PageHeader from "../../../components/PageHeader";
import WizardSteps from "../../../components/layout/WizardSteps";
import TransferList from "../../../components/TransferList";
import ActionBar from "../../../components/ActionBar";
import Icon from "../../../components/Icon";
import InfoModal, {MODAL_ERROR} from "../../../components/modals/InfoModal";
import PathInput from "./PathInput";
import {docstringHelp} from "../../../help/docstring";
import {PAGE_HELP} from "../../../help/texts";
import {className} from "../../../utils/lists";
import {PAGES} from "../../index";




const OpponentModelsStep = ({setPage}) => {
    const configModels = useSelector((state) => state.config.estimators);

    // Built-in opponent models of 'opponent_models' are given by their class names, others by their import paths.
    const [catalog, setCatalog] = useState(null);
    const [models, setModels] = useState(() => [...configModels]);
    const [pool, setPool] = useState([]);

    const [errorMessage, setErrorMessage] = useState(null);

    const dispatch = useDispatch();

    useEffect(() => {
        let cancelled = false;

        fetchOpponentModels().then((response) => {
            if (cancelled) {
                return;
            }

            if (response.error) {
                setErrorMessage(response.errorMessage);
                setCatalog({});

                return;
            }

            setCatalog(response.opponent_models);
            setPool(Object.keys(response.opponent_models).filter((model) => !configModels.includes(model)));
        });

        return () => {
            cancelled = true;
        };
    }, [configModels]);

    const addModel = async (path) => {
        if (models.includes(path) || pool.includes(path)) {
            setErrorMessage("The opponent model is already in the list.");

            return false;
        }

        const response = await checkOpponentModel(path);

        if (response.error) {
            setErrorMessage(response.errorMessage);

            return false;
        }

        setCatalog({...catalog, [path]: {name: response.class_name, description: response.description}});
        setModels([...models, path]);

        return true;
    };

    const leave = (page) => {
        dispatch(updateOpponentModels(models));
        setPage(page);
    };

    // Tooltips from the docstrings
    const getHelp = (model) => docstringHelp(className(model), catalog?.[model]?.description);

    return (
        <>
            <PageHeader icon="eye" title="Opponent Models" help={PAGE_HELP.opponentModels}
                        subtitle="Select the opponent models (preference estimators) to evaluate."/>
            <WizardSteps current={PAGES.OPPONENT_MODELS}/>

            <PathInput label="Opponent Model Path" ariaLabel="OpponentModelPath"
                       placeholder="path.to.estimator.OpponentModelClass"
                       help="Import path of your own opponent model class (a subclass of AbstractOpponentModel)."
                       onAdd={addModel} disabled={catalog === null}/>

            <TransferList pool={pool} selected={models} loading={catalog === null} getLabel={className} getHelp={getHelp}
                          onChange={(newModels, newPool) => { setModels(newModels); setPool(newPool); }}
                          poolTitle="Opponent Model Pool" selectedTitle="Selected Opponent Models"
                          poolEmpty="No remaining opponent model." selectedEmpty="No opponent model has been selected yet."/>

            <ActionBar>
                <button className="btn btn-outline-secondary" onClick={() => leave(PAGES.LOGGERS)} disabled={catalog === null}>
                    <Icon name="arrow-left" className="me-1"/>Back
                </button>
                <span className="text-body-secondary small">Opponent models are optional.</span>
                <button className="btn btn-primary" onClick={() => leave(PAGES.TOURNAMENT_SETTINGS)} disabled={catalog === null}>
                    Next<Icon name="arrow-right" className="ms-1"/>
                </button>
            </ActionBar>

            {errorMessage !== null &&
                <InfoModal modalType={MODAL_ERROR} setModal={() => setErrorMessage(null)} message={errorMessage}/>}
        </>
    );
};

export default OpponentModelsStep;
