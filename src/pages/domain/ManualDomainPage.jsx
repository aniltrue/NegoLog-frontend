import {useState} from "react";
import {useDispatch} from "react-redux";
import {startEditing} from "../../store/domainSlice";
import {createDomain} from "../../api";
import PageHeader from "../../components/PageHeader";
import ActionBar from "../../components/ActionBar";
import Section from "../../components/Section";
import FormField, {FieldError, inputClass} from "../../components/FormField";
import Icon from "../../components/Icon";
import {Loading} from "../../components/StatusMessage";
import InfoModal, {MODAL_ERROR} from "../../components/modals/InfoModal";
import checkForType, {IntegerType, MAX_ITEMS, NamespaceType, NameType, validateText} from "../../utils/validation";
import {GENERATOR_HELP, PAGE_HELP} from "../../help/texts";
import {PAGES} from "../index";


const ManualDomainPage = ({setPage}) => {
    const [name, setName] = useState("");
    const [namespace, setNamespace] = useState("");
    const [numberOfIssues, setNumberOfIssues] = useState("");

    // Number of values per issue index; an issue without an entry has not been filled in yet.
    const [numberOfValuesPerIssue, setNumberOfValuesPerIssue] = useState({});

    const [checkList, setCheckList] = useState({});
    const [disabledAll, setDisabledAll] = useState(false);
    const [errorMessage, setErrorMessage] = useState(null);

    const dispatch = useDispatch();

    const issueCount = validateText(numberOfIssues, IntegerType, MAX_ITEMS) === "" ? parseInt(numberOfIssues, 10) : 0;

    const valuesFilled = issueCount > 0 && Array.from(Array(issueCount), (_, index) =>
        validateText(numberOfValuesPerIssue[index] ?? "", IntegerType, MAX_ITEMS) === "").every(Boolean);

    const domainSize = valuesFilled ?
        Array.from(Array(issueCount), (_, index) => parseInt(numberOfValuesPerIssue[index], 10)).reduce((a, b) => a * b, 1) :
        null;

    const disabledSubmit = disabledAll || validateText(name, NameType) !== "" ||
        validateText(namespace, NamespaceType) !== "" || !valuesFilled;

    const clickToSubmit = async () => {
        if (disabledSubmit) {
            return;
        }

        setDisabledAll(true);

        const valueCounts = {};

        for (let i = 0; i < issueCount; ++i) {
            valueCounts[i] = numberOfValuesPerIssue[i];
        }

        const response = await createDomain(name.trim(), issueCount, valueCounts,
            namespace.trim() === "" ? null : namespace.trim());

        if (response.error) {
            setErrorMessage(response.errorMessage);
            setDisabledAll(false);
        } else {
            // The new domain is already saved; leaving the editor without creating it removes it again.
            dispatch(startEditing(response.domain.RealName, true));
            setPage(PAGES.EDIT_DOMAIN);
        }
    };

    const valueKey = (index) => "NumberOfValuesInIssue" + (index + 1);

    return (
        <>
            <PageHeader icon="pencil-square" title="Create Domain Manually" help={PAGE_HELP.manualDomain}
                        subtitle="Step 1 of 2: the structure of the domain. Next, edit the preferences."/>

            <Section icon="diagram-2" title="Structure">
                <FormField label="Name" help={GENERATOR_HELP.name} htmlFor="manual-name">
                    <input id="manual-name" type="text" className={inputClass(checkList, "Name")} placeholder="Example"
                           onChange={(e) => checkForType(e, setName, checkList, setCheckList, "Name", NameType)}
                           value={name} disabled={disabledAll}/>
                    <FieldError name="Name" checkList={checkList}/>
                </FormField>
                <FormField label="Namespace" hint="Optional" help={GENERATOR_HELP.namespace} htmlFor="manual-namespace">
                    <input id="manual-namespace" type="text" className={inputClass(checkList, "Namespace")}
                           placeholder="None, e.g., A/B" value={namespace} disabled={disabledAll}
                           onChange={(e) => checkForType(e, setNamespace, checkList, setCheckList, "Namespace",
                               NamespaceType)}/>
                    <FieldError name="Namespace" checkList={checkList}/>
                </FormField>
                <FormField label="Number of Issues" hint={"1 - " + MAX_ITEMS} help={GENERATOR_HELP.numberOfIssues}
                           htmlFor="manual-issues">
                    <input id="manual-issues" type="text" className={inputClass(checkList, "NumberOfIssues")}
                           placeholder="3" value={numberOfIssues} disabled={disabledAll}
                           onChange={(e) => checkForType(e, setNumberOfIssues, checkList, setCheckList, "NumberOfIssues",
                               IntegerType, MAX_ITEMS)}/>
                    <FieldError name="NumberOfIssues" checkList={checkList}/>
                </FormField>
                {issueCount > 0 &&
                    <FormField label="Values per Issue" hint={"1 - " + MAX_ITEMS} help={GENERATOR_HELP.numberOfValues}>
                        <div className="row g-2">
                            {Array.from(Array(issueCount), (_, index) => (
                                <div className="col-6 col-md-4 col-xl-3" key={valueKey(index)}>
                                    <div className="input-group input-group-sm">
                                        <span className="input-group-text">Issue {index + 1}</span>
                                        <input type="text" className={inputClass(checkList, valueKey(index))} placeholder="3"
                                               aria-label={"Number of values in issue " + (index + 1)}
                                               value={numberOfValuesPerIssue[index] ?? ""} disabled={disabledAll}
                                               onChange={(e) => checkForType(e, (value) => setNumberOfValuesPerIssue(
                                                   {...numberOfValuesPerIssue, [index]: value}), checkList, setCheckList,
                                                   valueKey(index), IntegerType, MAX_ITEMS)}/>
                                    </div>
                                    <FieldError name={valueKey(index)} checkList={checkList}/>
                                </div>
                            ))}
                        </div>
                        {domainSize !== null &&
                            <div className="form-text">Domain size: <b>{domainSize}</b> bids.</div>}
                    </FormField>}
            </Section>

            <ActionBar>
                <button className="btn btn-outline-secondary" disabled={disabledAll} onClick={() => setPage(PAGES.HOME)}>
                    <Icon name="house" className="me-1"/>Home Page
                </button>
                {disabledAll && <Loading text="Please, wait..."/>}
                <button className="btn btn-primary" onClick={clickToSubmit} disabled={disabledSubmit}>
                    Next<Icon name="arrow-right" className="ms-1"/>
                </button>
            </ActionBar>

            {errorMessage !== null &&
                <InfoModal modalType={MODAL_ERROR} setModal={() => setErrorMessage(null)} message={errorMessage}/>}
        </>
    );
};


export default ManualDomainPage;
