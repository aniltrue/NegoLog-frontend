import {useEffect, useMemo, useState} from "react";
import {useDispatch, useSelector} from "react-redux";
import {setGeneratedDomains, setTemplate, startEditing, viewDomain} from "../../store/domainSlice";
import {fetchDomains, openFolder, removeDomains} from "../../api";
import PageHeader from "../../components/PageHeader";
import ActionBar from "../../components/ActionBar";
import Icon from "../../components/Icon";
import {Hint} from "../../components/HelpTip";
import InfoModal, {MODAL_ERROR, MODAL_SUCCESS, MODAL_WARNING} from "../../components/modals/InfoModal";
import DomainTable, {nextSortType, sortDomains} from "./components/DomainTable";
import NamespaceTree, {inNamespace, listNamespaces} from "./components/NamespaceTree";
import {PAGE_HELP} from "../../help/texts";
import {selectItems, toggleItem} from "../../utils/lists";
import {PAGES} from "../index";


const DomainListPage = ({setPage}) => {
    const [domains, setDomains] = useState(null);
    const [selectedDomains, setSelectedDomains] = useState([]);
    const [sortType, setSortType] = useState([null, null]);
    const [namespace, setNamespace] = useState(null);

    const [disabledAll, setDisabledAll] = useState(false);

    const [errorMessage, setErrorMessage] = useState(null);
    const [successMessage, setSuccessMessage] = useState(null);
    const [removeModal, setRemoveModal] = useState(false);

    // Domains that were just generated are shown alone until the whole catalog is requested.
    const generatedDomains = useSelector((state) => state.domains.generated);
    const showsGenerated = domains !== null && generatedDomains.length > 0;

    const dispatch = useDispatch();

    const sortedDomains = useMemo(() => sortDomains(domains, sortType), [domains, sortType]);
    const listedDomains = sortedDomains === null ? null : sortedDomains.filter((domain) => inNamespace(domain, namespace));
    const hasNamespaces = listNamespaces(domains).length > 0;

    const single = !disabledAll && selectedDomains.length === 1 && domains !== null ?
        domains.find((domain) => domain.RealName === selectedDomains[0]) : null;

    const loadDomains = async () => {
        const response = await fetchDomains();

        if (response.error) {
            setDomains([]);
            setErrorMessage(response.errorMessage);
        } else {
            setDomains(response.domains);
        }
    };

    useEffect(() => {
        if (generatedDomains.length > 0) {
            setDomains(generatedDomains);
        } else {
            loadDomains();
        }
    }, [generatedDomains]);

    const showAll = () => {
        setDomains(null);
        setSelectedDomains([]);
        dispatch(setGeneratedDomains([]));
    };

    const goHome = () => {
        dispatch(setGeneratedDomains([]));
        setPage(PAGES.HOME);
    };

    const onClickToShow = () => {
        dispatch(viewDomain(single.RealName));
        setPage(PAGES.VIEW_DOMAIN);
    };

    const onClickToEdit = () => {
        dispatch(startEditing(single.RealName, false));
        setPage(PAGES.EDIT_DOMAIN);
    };

    const onClickToUseAsTemplate = () => {
        dispatch(setTemplate(single));
        setPage(PAGES.GENERATE_DOMAINS);
    };

    const onClickToOpen = async () => {
        const response = await openFolder("domains/" + (single.Namespace ? single.Namespace + "/" : "") + "domain" +
            single.RealName);

        if (response.error) {
            setErrorMessage(response.errorMessage);
        }
    };

    const removeSelected = async () => {
        setRemoveModal(false);
        setDisabledAll(true);

        const response = await removeDomains(selectedDomains);

        if (response.error) {
            setErrorMessage(response.errorMessage);
        } else {
            setSuccessMessage("The selected domains were removed successfully.");

            // Drop the "just generated" list so the full catalog is shown again.
            dispatch(setGeneratedDomains([]));
            await loadDomains();
        }

        setSelectedDomains([]);
        setDisabledAll(false);
    };

    const toolButton = (icon, label, onClick, hint, className = "btn-outline-secondary") => (
        <Hint text={single === null ? "Select one domain." : hint}>
            <button className={"btn " + className} disabled={single === null} onClick={onClick}>
                <Icon name={icon} className="me-1"/>{label}
            </button>
        </Hint>
    );

    return (
        <>
            <PageHeader icon="list-ul" title="Domains" help={PAGE_HELP.domainList}
                        subtitle={showsGenerated ? "The domains that were just generated." : "All domains in domains/."}>
                <button className="btn btn-outline-success" onClick={() => setPage(PAGES.GENERATE_DOMAINS)}>
                    <Icon name="magic" className="me-1"/>Generate
                </button>
                <button className="btn btn-outline-primary" onClick={() => setPage(PAGES.CREATE_DOMAIN)}>
                    <Icon name="pencil-square" className="me-1"/>Create Manually
                </button>
            </PageHeader>

            {showsGenerated &&
                <div className="alert alert-success d-flex flex-wrap align-items-center gap-2 py-2">
                    <Icon name="check-circle-fill"/>
                    <span className="flex-grow-1">{generatedDomains.length} new domain(s) are listed.</span>
                    <button className="btn btn-sm btn-success" onClick={showAll}>Show All Domains</button>
                </div>}

            <div className="toolbar d-flex flex-wrap gap-2 mb-3">
                {toolButton("eye", "Show", onClickToShow, "Show the profiles and the bid space.", "btn-primary")}
                {toolButton("pencil", "Edit", onClickToEdit, "Edit the issue weights, utilities and reservation bid.")}
                {toolButton("files", "Use as Template", onClickToUseAsTemplate,
                    "Generate new domains with constraints similar to this domain.")}
                {toolButton("folder2-open", "Open Folder", onClickToOpen, "Open the domain folder.")}
                <Hint text={selectedDomains.length === 0 ? "Select the domains to remove." : null}>
                    <button className="btn btn-outline-danger ms-md-auto" disabled={disabledAll || selectedDomains.length === 0}
                            onClick={() => setRemoveModal(true)}>
                        <Icon name="trash" className="me-1"/>Remove{selectedDomains.length > 1 ? " " + selectedDomains.length : ""}
                    </button>
                </Hint>
            </div>

            <div className="row g-3">
                {hasNamespaces &&
                    <div className="col-lg-3">
                        <NamespaceTree domains={domains} filter={namespace} onFilter={setNamespace}/>
                    </div>}
                <div className={hasNamespaces ? "col-lg-9" : "col-12"}>
                    <DomainTable domains={listedDomains} selected={selectedDomains}
                                 onToggle={(name) => setSelectedDomains(toggleItem(selectedDomains, name))}
                                 onSelectAll={(names, select) =>
                                     setSelectedDomains(selectItems(selectedDomains, names, select))}
                                 sortType={sortType} onSort={(column) => setSortType(nextSortType(sortType, column))}/>
                </div>
            </div>

            <ActionBar>
                <button className="btn btn-outline-secondary" onClick={goHome}>
                    <Icon name="house" className="me-1"/>Home Page
                </button>
            </ActionBar>

            {errorMessage !== null &&
                <InfoModal modalType={MODAL_ERROR} setModal={() => setErrorMessage(null)} message={errorMessage}/>}
            {successMessage !== null &&
                <InfoModal modalType={MODAL_SUCCESS} setModal={() => setSuccessMessage(null)} message={successMessage}/>}
            {removeModal &&
                <InfoModal modalType={MODAL_WARNING} title="Remove Domains" setModal={setRemoveModal}
                           message={selectedDomains.length > 1 ? "Are you sure you want to remove the " + selectedDomains.length +
                               " domains?" : "Are you sure you want to remove the domain?"}
                           buttons={[{className: "btn btn-danger", onClick: removeSelected, name: "Remove"}]}/>}
        </>
    );
};

export default DomainListPage;
