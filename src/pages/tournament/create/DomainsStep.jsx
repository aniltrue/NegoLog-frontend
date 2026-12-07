import {useEffect, useMemo, useState} from "react";
import {useDispatch, useSelector} from "react-redux";
import {updateBundle, updateDomains} from "../../../store/configSlice";
import {fetchDomains} from "../../../api";
import PageHeader from "../../../components/PageHeader";
import WizardSteps from "../../../components/layout/WizardSteps";
import ActionBar from "../../../components/ActionBar";
import Section from "../../../components/Section";
import Icon from "../../../components/Icon";
import InfoModal, {MODAL_ERROR} from "../../../components/modals/InfoModal";
import DomainTable, {nextSortType, sortDomains} from "../../domain/components/DomainTable";
import NamespaceTree, {expandIdentifiers, inNamespace, listNamespaces} from "../../domain/components/NamespaceTree";
import {PAGE_HELP} from "../../../help/texts";
import {selectItems, toggleItem} from "../../../utils/lists";
import {bundleSize} from "../../../utils/bundle";
import {PAGES} from "../../index";


const DomainsStep = ({setPage}) => {
    const [domains, setDomains] = useState(null);
    const [sortType, setSortType] = useState([null, null]);
    const [namespace, setNamespace] = useState(null);

    // Configurations store domain names or namespaces; YAML may hold the names as numbers.
    const configDomains = useSelector((state) => state.config.domains);
    const [selectedDomains, setSelectedDomains] = useState(() => configDomains.map(String));

    // A domain bundle (or the path of its file) is used instead of the domains; it is removed to select domains.
    const configBundle = useSelector((state) => state.config.bundle);
    const [bundle, setBundle] = useState(configBundle);

    const [errorMessage, setErrorMessage] = useState(null);

    const dispatch = useDispatch();

    const sortedDomains = useMemo(() => sortDomains(domains, sortType), [domains, sortType]);
    const listedDomains = sortedDomains === null ? null : sortedDomains.filter((domain) => inNamespace(domain, namespace));
    const hasNamespaces = listNamespaces(domains).length > 0;

    useEffect(() => {
        fetchDomains().then((response) => {
            if (response.error) {
                setDomains([]);
                setErrorMessage(response.errorMessage);
            } else {
                setDomains(response.domains);
                setSelectedDomains((current) => expandIdentifiers(current, response.domains));  // Namespaces
            }
        });
    }, []);

    // Select or clear several domains (e.g., of a namespace), keeping the other selected domains.
    const selectMany = (names, select) => setSelectedDomains(selectItems(selectedDomains, names, select));

    const leave = (page) => {
        dispatch(updateDomains(selectedDomains));
        dispatch(updateBundle(bundle));
        setPage(page);
    };

    const handleSubmit = () => {
        if (selectedDomains.length === 0 && bundle === null) {
            setErrorMessage("You must select at least one domain or add a domain bundle.");
        } else {
            leave(PAGES.LOGGERS);
        }
    };

    return (
        <>
            <PageHeader icon="grid-3x3-gap" title="Domains" help={PAGE_HELP.domains}
                        subtitle="Select the domains on which the agents negotiate.">
                {bundle === null &&
                    <button className="btn btn-outline-primary" onClick={() => leave(PAGES.TOURNAMENT_BUNDLE)}
                            disabled={selectedDomains.length > 0}
                            title={selectedDomains.length > 0 ? "Unselect the domains to use a domain bundle." : undefined}>
                        <Icon name="boxes" className="me-1"/>Domain Bundle
                    </button>}
                <button className="btn btn-outline-success" onClick={() => leave(PAGES.GENERATE_DOMAINS)}>
                    <Icon name="magic" className="me-1"/>Generate Domains
                </button>
            </PageHeader>
            <WizardSteps current={PAGES.DOMAINS}/>

            {bundle !== null &&
                <Section icon="boxes" title="Domain Bundle">
                    <p className="text-body-secondary">
                        {typeof bundle === "object" ?
                            <>{bundleSize(bundle)} domain(s) are generated when the tournament starts, in{" "}
                                <code>domains/{bundle.namespace ?? "<tournament name>"}/</code>
                                {bundle.prefix ? <> as <b>{bundle.prefix}1</b>, <b>{bundle.prefix}2</b>, ...</> : null}.</> :
                            <>The domains of the bundle file <code>{String(bundle)}</code> are generated when the
                                tournament starts.</>}
                    </p>
                    <div className="d-flex flex-wrap gap-2">
                        <button className="btn btn-outline-primary" onClick={() => leave(PAGES.TOURNAMENT_BUNDLE)}
                                disabled={typeof bundle !== "object"}>
                            <Icon name="pencil-square" className="me-1"/>Edit Bundle
                        </button>
                        <button className="btn btn-outline-danger" onClick={() => setBundle(null)}>
                            <Icon name="trash" className="me-1"/>Remove Bundle and Select Domains
                        </button>
                    </div>
                </Section>}

            {bundle === null && <div className="row g-3">
                {hasNamespaces &&
                    <div className="col-lg-3">
                        <NamespaceTree domains={domains} filter={namespace} onFilter={setNamespace}
                                       selected={selectedDomains} onSelectNamespace={selectMany}/>
                    </div>}
                <div className={hasNamespaces ? "col-lg-9" : "col-12"}>
                    <DomainTable domains={listedDomains} selected={selectedDomains}
                                 onToggle={(name) => setSelectedDomains(toggleItem(selectedDomains, name))}
                                 onSelectAll={selectMany}
                                 sortType={sortType} onSort={(column) => setSortType(nextSortType(sortType, column))}/>
                </div>
            </div>}

            <ActionBar>
                <button className="btn btn-outline-secondary" onClick={() => leave(PAGES.AGENTS)}>
                    <Icon name="arrow-left" className="me-1"/>Back
                </button>
                <button className="btn btn-outline-danger" disabled={selectedDomains.length === 0 || bundle !== null}
                        onClick={() => setSelectedDomains([])}>
                    <Icon name="x-circle" className="me-1"/>
                    {selectedDomains.length === 0 ? "No Selection" : "Unselect " + selectedDomains.length + " Domains"}
                </button>
                <button className="btn btn-primary" onClick={handleSubmit} disabled={domains === null}>
                    Next<Icon name="arrow-right" className="ms-1"/>
                </button>
            </ActionBar>

            {errorMessage !== null &&
                <InfoModal modalType={MODAL_ERROR} setModal={() => setErrorMessage(null)} message={errorMessage}/>}
        </>
    );
};

export default DomainsStep;
