import {useEffect, useState} from "react";
import {useDispatch, useSelector} from "react-redux";
import {setGeneratedDomains, setTemplate} from "../../store/domainSlice";
import {generateDomains} from "../../api";
import PageHeader from "../../components/PageHeader";
import ActionBar from "../../components/ActionBar";
import Section from "../../components/Section";
import FormField, {FieldError, inputClass} from "../../components/FormField";
import Icon from "../../components/Icon";
import HelpTip from "../../components/HelpTip";
import {Loading} from "../../components/StatusMessage";
import InfoModal, {MODAL_ERROR, MODAL_SUCCESS} from "../../components/modals/InfoModal";
import AdvancedSettings, {ADVANCED_DEFAULTS, advancedRequest} from "./components/AdvancedSettings";
import checkForType, {checkForMinMaxType, FloatType, IntegerType, MaxValue, MinValue, NameType, NamespaceType,
    OptionalFloatType} from "../../utils/validation";
import {GENERATOR_HELP, PAGE_HELP} from "../../help/texts";
import {PAGES} from "../index";


const MAX_DOMAINS = 100;
const MAX_DOMAIN_SIZE = 100000;
const MAX_ITEMS = 26;  // Issues and values are lettered A - Z


// The reservation values are optional: empty (None) for a domain without a reservation bid (i.e., 0).
const optionalValue = (value) => {
    const number = parseFloat(value);

    return Number.isFinite(number) && number > 0 ? number : "";
};

const optionalNumber = (text) => String(text).trim() === "" ? null : Number(text);


// The constraints of a domain used as a template: the same structure.
const fromTemplate = (domain) => ({
    issueRange: [domain.IssueValues.length, domain.IssueValues.length],
    valueRange: [Math.min(...domain.IssueValues), Math.max(...domain.IssueValues)],
    sizeRange: [domain.DomainSize, domain.DomainSize],
    balanceScoreRange: [Math.max(0., Math.abs(parseFloat(domain.BalanceScore)) - 0.05), Math.min(1., Math.abs(parseFloat(domain.BalanceScore)) + 0.05)],
    oppositionRange: [Math.max(0., parseFloat(domain.Opposition) - 0.1), Math.min(1., parseFloat(domain.Opposition) + 0.1)],
    reservationValueA: optionalValue(domain.ReservationValueA),
    reservationValueB: optionalValue(domain.ReservationValueB)
});


const DomainGeneratorPage = ({setPage}) => {
    // The template is taken once, so it does not stick to the next visit of this page.
    const storedTemplate = useSelector((state) => state.domains.template);
    const [template] = useState(storedTemplate);
    const initial = template !== null ? fromTemplate(template) : null;

    const [numberOfDomains, setNumberOfDomains] = useState(1);
    const [name, setName] = useState(template !== null ? template.RealName : "");
    const [namespace, setNamespace] = useState(template?.Namespace ?? "");
    const [description, setDescription] = useState("");

    // The defaults are as in domain_generator.RequestModel.
    const [issueRange, setIssueRange] = useState(initial?.issueRange ?? [3, 6]);
    const [valueRange, setValueRange] = useState(initial?.valueRange ?? [3, 6]);
    const [sizeRange, setSizeRange] = useState(initial?.sizeRange ?? [1, MAX_DOMAIN_SIZE]);
    const [oppositionRange, setOppositionRange] = useState(initial?.oppositionRange ?? [0.0, 1.0]);
    const [balanceScoreRange, setBalanceScoreRange] = useState(initial?.balanceScoreRange ?? [0.0, 0.05]);
    const [reservationValueA, setReservationValueA] = useState(initial?.reservationValueA ?? "");
    const [reservationValueB, setReservationValueB] = useState(initial?.reservationValueB ?? "");
    const [customUtility, setCustomUtility] = useState(false);
    const [utilityRange, setUtilityRange] = useState([0.0, 1.0]);
    const [applyNoise, setApplyNoise] = useState(true);

    const [advanced, setAdvanced] = useState(ADVANCED_DEFAULTS);

    const [checkList, setCheckList] = useState({});
    const [disabledAll, setDisabledAll] = useState(false);

    const [errorMessage, setErrorMessage] = useState(null);
    const [successMessage, setSuccessMessage] = useState(null);

    const dispatch = useDispatch();

    useEffect(() => {
        if (storedTemplate !== null) {
            dispatch(setTemplate(null));
        }
    }, [storedTemplate, dispatch]);

    // The fields of the unchecked options are not sent, so their errors are ignored.
    const ignored = customUtility ? [] : ["UtilityRangeMinValue", "UtilityRangeMaxValue"];
    const reservationValues = [reservationValueA, reservationValueB].filter((value) => optionalNumber(value) !== null);
    const numbers = [...issueRange, ...valueRange, ...sizeRange, ...oppositionRange, ...balanceScoreRange, ...reservationValues,
        ...(customUtility ? utilityRange : []), advanced.MaxSamples, numberOfDomains];
    const hasError = (key, message) => message !== "" && !ignored.includes(key);
    const disabledSubmit = disabledAll || numberOfDomains <= 0 || !name || numbers.some((value) => isNaN(value)) ||
        Object.entries(checkList).some(([key, message]) => hasError(key, message));

    const handleSubmit = async () => {
        setDisabledAll(true);

        const response = await generateDomains({
            numberOfDomains: numberOfDomains,
            DomainName: name,
            Namespace: namespace.trim() === "" ? null : namespace.trim(),
            Description: description.trim() === "" ? null : description.trim(),
            MinIssues: Number(issueRange[0]),
            MaxIssues: Number(issueRange[1]),
            MinValues: Number(valueRange[0]),
            MaxValues: Number(valueRange[1]),
            MinSize: Number(sizeRange[0]),
            MaxSize: Number(sizeRange[1]),
            MinOpposition: oppositionRange[0],
            MaxOpposition: oppositionRange[1],
            MinBalance: balanceScoreRange[0],
            MaxBalance: balanceScoreRange[1],
            ReservationProfileA: optionalNumber(reservationValueA),
            ReservationProfileB: optionalNumber(reservationValueB),
            MinUtility: customUtility ? utilityRange[0] : null,
            MaxUtility: customUtility ? utilityRange[1] : null,
            ApplyNoise: applyNoise,
            ...advancedRequest(advanced),
            Seed: String(advanced.Seed).trim() === "" ? null : advanced.Seed
        });

        if (response.error) {
            setErrorMessage(response.errorMessage);
        } else {
            dispatch(setGeneratedDomains(response.domains));
            setSuccessMessage(parseInt(numberOfDomains, 10) === 1 ? "The domain was generated successfully." :
                "The domains were generated successfully.");
        }

        setDisabledAll(false);
    };

    const single = (key, value, setValue, type, max = null, placeholder = "", enabled = true) => (
        <>
            <input type="text" className={inputClass(checkList, key)} value={value} aria-label={key}
                   placeholder={placeholder}
                   onChange={(e) => checkForType(e, setValue, checkList, setCheckList, key, type, max)}
                   disabled={disabledAll || !enabled}/>
            {enabled && <FieldError name={key} checkList={checkList}/>}
        </>
    );

    const checkbox = (id, checked, setChecked, label) => (
        <input type="checkbox" className="form-check-input mt-0" id={id} checked={checked}
               onChange={() => setChecked(!checked)} disabled={disabledAll} aria-label={label}/>
    );

    const range = (key, value, setValue, type = FloatType, max = null, enabled = true) => (
        <div className="row g-2">
            {[[MinValue, "Min", 0], [MaxValue, "Max", 1]].map(([minMax, label, index]) => (
                <div className="col-6" key={minMax}>
                    <div className="input-group">
                        <span className="input-group-text">{label}</span>
                        <input type="text" className={inputClass(checkList, key + minMax)} value={value[index]}
                               aria-label={key + " " + label}
                               onChange={(e) => checkForMinMaxType(e, value, setValue, checkList, setCheckList, key,
                                   minMax, type, max)}
                               disabled={disabledAll || !enabled}/>
                    </div>
                    {enabled && <FieldError name={key + minMax} checkList={checkList}/>}
                </div>
            ))}
        </div>
    );

    return (
        <>
            <PageHeader icon="magic" title="Generate Domains" help={PAGE_HELP.domainGenerator}
                        subtitle={template !== null ? "Constraints are taken from the domain " + template.RealName + "." :
                            "Generate random domains that satisfy the given constraints."}/>

            <div className="row g-3">
                <div className="col-xl-6">
                    <Section icon="tag" title="General">
                        <FormField label="Number of Domains" hint={"1 - " + MAX_DOMAINS} help={GENERATOR_HELP.numberOfDomains}>
                            {single("NumberOfDomains", numberOfDomains, setNumberOfDomains, IntegerType, MAX_DOMAINS)}
                        </FormField>
                        <FormField label={numberOfDomains > 1 ? "Name Prefix" : "Name"} help={GENERATOR_HELP.name}>
                            {single("Name", name, setName, NameType, null, "Example")}
                            {template !== null && String(numberOfDomains) === "1" && name === template.RealName &&
                                <div className="form-text text-warning-emphasis">
                                    <Icon name="exclamation-triangle" className="me-1"/>
                                    Domain{name} will be replaced. Change the name to keep it.
                                </div>}
                        </FormField>
                        <FormField label="Namespace" hint="Optional" help={GENERATOR_HELP.namespace}>
                            {single("Namespace", namespace, setNamespace, NamespaceType, null, "None, e.g., A/B")}
                        </FormField>
                        <FormField label="Description" hint="Optional" help={GENERATOR_HELP.description}>
                            <input type="text" className="form-control" value={description} disabled={disabledAll}
                                   placeholder="e.g., Small, low opposition domains" aria-label="Description"
                                   onChange={(e) => setDescription(e.target.value)}/>
                        </FormField>
                    </Section>
                    <Section icon="diagram-2" title="Structure">
                        <FormField label="Number of Issues" hint={"1 - " + MAX_ITEMS} help={GENERATOR_HELP.issueRange}>
                            {range("IssueRange", issueRange, setIssueRange, IntegerType, MAX_ITEMS)}
                        </FormField>
                        <FormField label="Number of Values" hint={"1 - " + MAX_ITEMS} help={GENERATOR_HELP.valueRange}>
                            {range("ValueRange", valueRange, setValueRange, IntegerType, MAX_ITEMS)}
                        </FormField>
                        <FormField label="Domain Size" hint={"1 - " + MAX_DOMAIN_SIZE} help={GENERATOR_HELP.size}>
                            {range("SizeRange", sizeRange, setSizeRange, IntegerType, MAX_DOMAIN_SIZE)}
                        </FormField>
                    </Section>
                </div>
                <div className="col-xl-6">
                    <Section icon="bullseye" title="Bid Space">
                        <FormField label="Opposition" hint="0 - 1" help={GENERATOR_HELP.opposition}>
                            {range("OppositionRange", oppositionRange, setOppositionRange)}
                        </FormField>
                        <FormField label="Balance Score" hint="0 - 1" help={GENERATOR_HELP.balanceScore}>
                            {range("BalanceScoreRange", balanceScoreRange, setBalanceScoreRange)}
                        </FormField>
                    </Section>
                    <Section icon="person-badge" title="Profiles">
                        <FormField label="Reservation Value A" hint="0 - 1, optional" help={GENERATOR_HELP.reservationValue}>
                            {single("ReservationValueA", reservationValueA, setReservationValueA, OptionalFloatType,
                                null, "None")}
                        </FormField>
                        <FormField label="Reservation Value B" hint="0 - 1, optional" help={GENERATOR_HELP.reservationValue}>
                            {single("ReservationValueB", reservationValueB, setReservationValueB, OptionalFloatType,
                                null, "None")}
                        </FormField>
                        <FormField label="Value Utility Range" hint="0 - 1" help={GENERATOR_HELP.utilityRange}
                                   toggle={checkbox("check-utility", customUtility, setCustomUtility, "Custom utility range")}>
                            {range("UtilityRange", utilityRange, setUtilityRange, FloatType, null, customUtility)}
                        </FormField>
                        <div className="form-check form-switch d-flex align-items-center gap-2">
                            <input type="checkbox" role="switch" className="form-check-input" id="check-noise"
                                   checked={applyNoise} onChange={() => setApplyNoise(!applyNoise)}
                                   disabled={disabledAll}/>
                            <label className="form-check-label fw-medium" htmlFor="check-noise">Apply Noise</label>
                            <HelpTip help={GENERATOR_HELP.noise} label="Apply Noise"/>
                        </div>
                    </Section>
                </div>
            </div>

            <AdvancedSettings advanced={advanced} setAdvanced={setAdvanced} checkList={checkList}
                              setCheckList={setCheckList} disabled={disabledAll}/>

            <ActionBar>
                <button className="btn btn-outline-secondary" disabled={disabledAll} onClick={() => setPage(PAGES.HOME)}>
                    <Icon name="house" className="me-1"/>Home Page
                </button>
                {disabledAll && <Loading text="Generating, please wait..."/>}
                <button className="btn btn-primary" onClick={handleSubmit} disabled={disabledSubmit}>
                    <Icon name="magic" className="me-1"/>Generate
                </button>
            </ActionBar>

            {errorMessage !== null &&
                <InfoModal modalType={MODAL_ERROR} setModal={() => setErrorMessage(null)} message={errorMessage}/>}
            {successMessage !== null &&
                <InfoModal modalType={MODAL_SUCCESS} message={successMessage}
                           closeHandler={() => setPage(PAGES.DOMAIN_LIST)}/>}
        </>
    );
};

export default DomainGeneratorPage;
