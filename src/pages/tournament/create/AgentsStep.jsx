import {useEffect, useState} from "react";
import {useDispatch, useSelector} from "react-redux";
import {updateAgents} from "../../../store/configSlice";
import {checkAgent, fetchAgents} from "../../../api";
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


const AgentsStep = ({setPage}) => {
    // Agents are listed by their names; the map gives their import paths.
    const [agentMap, setAgentMap] = useState(null);
    // Agent name -> first docstring paragraph (tooltip)
    const [descriptions, setDescriptions] = useState({});
    const [pool, setPool] = useState([]);
    const [agents, setAgents] = useState([]);

    const [errorMessage, setErrorMessage] = useState(null);

    const configAgents = useSelector((state) => state.config.agents);

    const dispatch = useDispatch();

    useEffect(() => {
        let cancelled = false;

        fetchAgents().then((response) => {
            if (cancelled) {
                return;
            }

            if (response.error) {
                setErrorMessage(response.errorMessage);
                setAgentMap({});

                return;
            }

            const map = {...response.agents};
            const selected = [];

            // A configuration may name an agent by its class name, full path or a custom path.
            for (const agent of configAgents) {
                let name = Object.keys(map).find((key) => key === agent || map[key] === agent);

                if (!name) {
                    name = map.hasOwnProperty(className(agent)) ? agent : className(agent);
                    map[name] = agent;
                }

                if (!selected.includes(name)) {
                    selected.push(name);
                }
            }

            setAgentMap(map);
            setDescriptions(response.descriptions ?? {});
            setAgents(selected);
            setPool(Object.keys(response.agents).filter((name) => !selected.includes(name)));
        });

        return () => {
            cancelled = true;
        };
    }, [configAgents]);

    const addAgent = async (path) => {
        if (Object.values(agentMap).includes(path)) {
            setErrorMessage("The agent is already in the list.");

            return false;
        }

        const response = await checkAgent(path);

        if (response.error) {
            setErrorMessage(response.errorMessage);

            return false;
        }

        // Two agents may share a class name; the full path keeps them apart.
        const name = agentMap.hasOwnProperty(response.class_name) && agentMap[response.class_name] !== response.path ?
            response.path : response.class_name;

        setAgentMap({...agentMap, [name]: response.path});
        setDescriptions({...descriptions, [name]: response.description});
        setAgents([...agents, name]);

        return true;
    };

    const handleSubmit = () => {
        if (agents.length < 2) {
            setErrorMessage("You must select at least two agents.");

            return;
        }

        dispatch(updateAgents(agents.map((name) => agentMap[name])));

        setPage(PAGES.DOMAINS);
    };

    // Tooltips from the docstrings
    const getHelp = (name) => docstringHelp(className(name), descriptions[name]);

    return (
        <>
            <PageHeader icon="people" title="Agents" help={PAGE_HELP.agents}
                        subtitle="Select the negotiating agents. Drag them, double-click them or use the arrows."/>
            <WizardSteps current={PAGES.AGENTS}/>

            <PathInput label="Agent Path" ariaLabel="AgentPath" placeholder="path.to.agent.AgentClass"
                       help="Import path of your own agent class (a subclass of nenv.AbstractAgent)."
                       onAdd={addAgent} disabled={agentMap === null}/>

            <TransferList pool={pool} selected={agents} loading={agentMap === null}
                          onChange={(newAgents, newPool) => { setAgents(newAgents); setPool(newPool); }}
                          getHelp={getHelp} poolTitle="Agent Pool" selectedTitle="Selected Agents"
                          poolEmpty="No remaining agent." selectedEmpty="No agent has been selected yet."/>

            <ActionBar>
                <button className="btn btn-outline-secondary" onClick={() => setPage(PAGES.HOME)}>
                    <Icon name="house" className="me-1"/>Home Page
                </button>
                <span className="text-body-secondary small">{agents.length} agent(s) selected</span>
                <button className="btn btn-primary" onClick={handleSubmit} disabled={agentMap === null}>
                    Next<Icon name="arrow-right" className="ms-1"/>
                </button>
            </ActionBar>

            {errorMessage !== null &&
                <InfoModal modalType={MODAL_ERROR} setModal={() => setErrorMessage(null)} message={errorMessage}/>}
        </>
    );
};

export default AgentsStep;
