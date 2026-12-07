import {useState} from "react";
import {useDispatch, useSelector} from "react-redux";
import {setGeneratedDomains} from "../../store/domainSlice";
import {updateBundle, updateDomains} from "../../store/configSlice";
import {generateBundle} from "../../api";
import PageHeader from "../../components/PageHeader";
import WizardSteps from "../../components/layout/WizardSteps";
import ActionBar from "../../components/ActionBar";
import Section from "../../components/Section";
import FormField, {FieldError, inputClass} from "../../components/FormField";
import Icon from "../../components/Icon";
import HelpTip from "../../components/HelpTip";
import {Loading} from "../../components/StatusMessage";
import InfoModal, {MODAL_ERROR, MODAL_SUCCESS, MODAL_WARNING} from "../../components/modals/InfoModal";
import AdvancedSettings, {ADVANCED_DEFAULTS, advancedRequest} from "./components/AdvancedSettings";
import checkForType, {FloatType, IntegerType, NamespaceType, OptionalFloatType, OptionalNameType,
    validateText} from "../../utils/validation";
import {BUNDLE_HELP, GENERATOR_HELP, PAGE_HELP} from "../../help/texts";
import {PAGES} from "../index";


const MAX_DOMAINS = 100;
const MAX_DOMAIN_SIZE = 100000;
const MAX_TRY = 100;
const MAX_ITEMS = 26;  // Issues and values are lettered A - Z

const optionalNumber = (text) => String(text).trim() === "" ? null : Number(text);


// The advanced parameters of a bundle (e.g., of the tournament configuration); the missing ones have their defaults.
const fromBundle = (bundle) => {
    const settings = bundle.settings ?? {};
    return {...ADVANCED_DEFAULTS, MaxSamples: settings.MaxSamples ?? ADVANCED_DEFAULTS.MaxSamples,
        Seed: bundle.seed ?? "", Decimals: settings.Decimals ?? ""};
};


// A utility range with both bounds empty means no rescaling (null).
const isEmptyRange = (range) => range.every((value) => String(value ?? "").trim() === "");

// The errors of the minimum and the maximum of a range; the utility ranges need a lower minimum (strict) and can be
// empty (optional).
const rangeErrors = (range, strict, type = FloatType, max = null, optional = false) => {
    if (optional && isEmptyRange(range)) {
        return ["", ""];
    }

    const errors = range.map((value) => validateText(String(value ?? ""), type, max));

    if (errors.every((error) => error === "") && (strict ? Number(range[0]) >= Number(range[1]) :
        Number(range[0]) > Number(range[1]))) {
        return ["Min. value must be lower", "Max. value must be greater"];
    }

    return errors;
};


// In a tournament (i.e., the "Create Tournament" wizard), the bundle is added to the configuration instead of being
// generated, so its domains are generated when the tournament starts.
const DomainBundlePage = ({setPage, tournament = false}) => {
    // The bundle of the tournament is edited; a bundle file (i.e., its path) is not loaded into the form.
    const configBundle = useSelector((state) => state.config.bundle);
    const [initial] = useState(tournament && configBundle !== null && typeof configBundle === "object" ? configBundle : {});
    const settings = initial.settings ?? {};

    const [prefix, setPrefix] = useState(initial.prefix ?? "");
    const [namespace, setNamespace] = useState(initial.namespace ?? "");
    const [description, setDescription] = useState(settings.Description ?? "");
    const [repeat, setRepeat] = useState(initial.repeat ?? 1);
    const [maxTry, setMaxTry] = useState(initial.max_try ?? 3);

    // Each combination of the ranges is a domain; the defaults are as in domain_generator.BundleModel.
    const [sizeRanges, setSizeRanges] = useState(initial.size_ranges ?? [[1, MAX_DOMAIN_SIZE]]);
    const [oppositionRanges, setOppositionRanges] = useState(initial.opposition_ranges ?? [[0.0, 1.0]]);
    const [balanceRanges, setBalanceRanges] = useState(initial.balance_ranges ?? [[0.0, 0.05]]);
    const [utilityRanges, setUtilityRanges] = useState((initial.utility_ranges ?? [null])
        .map((range) => range ?? ["", ""]));
    const [issueRange, setIssueRange] = useState([settings.MinIssues ?? 3, settings.MaxIssues ?? 6]);
    const [valueRange, setValueRange] = useState([settings.MinValues ?? 3, settings.MaxValues ?? 6]);

    const [reservationValueA, setReservationValueA] = useState(settings.ReservationProfileA ?? "");
    const [reservationValueB, setReservationValueB] = useState(settings.ReservationProfileB ?? "");
    const [applyNoise, setApplyNoise] = useState(settings.ApplyNoise ?? true);
    const [advanced, setAdvanced] = useState(() => fromBundle(initial));

    const [checkList, setCheckList] = useState({});
    const [disabledAll, setDisabledAll] = useState(false);

    const [errorMessage, setErrorMessage] = useState(null);
    const [result, setResult] = useState(null);

    const dispatch = useDispatch();

    // The number of domains is shown before the generation, since it grows with each added row.
    const validRepeat = validateText(String(repeat), IntegerType) === "";
    const numberOfDomains = sizeRanges.length * oppositionRanges.length * balanceRanges.length * utilityRanges.length *
        (validRepeat ? parseInt(repeat, 10) : 0);

    const invalidRows = sizeRanges.some((range) =>
            rangeErrors(range, false, IntegerType, MAX_DOMAIN_SIZE).some((error) => error !== "")) ||
        [issueRange, valueRange].some((range) =>
            rangeErrors(range, false, IntegerType, MAX_ITEMS).some((error) => error !== "")) ||
        [[oppositionRanges, false], [balanceRanges, false], [utilityRanges, true]].some(([ranges, strict]) =>
            ranges.some((range) => rangeErrors(range, strict, FloatType, null, strict).some((error) => error !== "")));
    const invalidFields = Object.values(checkList).some((message) => message !== "");
    const disabledSubmit = disabledAll || invalidRows || invalidFields || numberOfDomains <= 0 ||
        numberOfDomains > MAX_DOMAINS;

    // Without a namespace, the domains of a tournament are placed into the namespace of the tournament name.
    const bundle = () => ({
        prefix: prefix.trim(),
        ...(namespace.trim() === "" ? (tournament ? {} : {namespace: null}) : {namespace: namespace.trim()}),
        size_ranges: sizeRanges.map((range) => range.map(Number)),
        opposition_ranges: oppositionRanges.map((range) => range.map(Number)),
        balance_ranges: balanceRanges.map((range) => range.map(Number)),
        utility_ranges: utilityRanges.map((range) => isEmptyRange(range) ? null : range.map(Number)),
        repeat: Number(repeat),
        max_try: Number(maxTry),
        seed: optionalNumber(advanced.Seed),
        settings: {
            ...(description.trim() === "" ? {} : {Description: description.trim()}),
            MinIssues: Number(issueRange[0]),
            MaxIssues: Number(issueRange[1]),
            MinValues: Number(valueRange[0]),
            MaxValues: Number(valueRange[1]),
            ReservationProfileA: optionalNumber(reservationValueA),
            ReservationProfileB: optionalNumber(reservationValueB),
            ApplyNoise: applyNoise,
            ...advancedRequest(advanced)
        }
    });

    const addToTournament = () => {
        dispatch(updateBundle(bundle()));
        dispatch(updateDomains([]));
        setPage(PAGES.LOGGERS);
    };

    const handleSubmit = async () => {
        setDisabledAll(true);

        const response = await generateBundle(bundle());

        if (response.error) {
            setErrorMessage(response.errorMessage);
        } else {
            dispatch(setGeneratedDomains(response.domains));
            setResult(response);
        }

        setDisabledAll(false);
    };

    const single = (key, value, setValue, type, max = null, placeholder = "") => (
        <>
            <input type="text" className={inputClass(checkList, key)} value={value} aria-label={key}
                   placeholder={placeholder}
                   onChange={(e) => checkForType(e, setValue, checkList, setCheckList, key, type, max)}
                   disabled={disabledAll}/>
            <FieldError name={key} checkList={checkList}/>
        </>
    );

    const removeButton = (rows, setRows, index, label) => (
        <button type="button" className="btn btn-outline-danger" aria-label={"Remove " + label + " " + (index + 1)}
                onClick={() => setRows(rows.filter((_, i) => i !== index))} disabled={disabledAll || rows.length === 1}>
            <Icon name="trash"/>
        </button>
    );

    // A new row is a copy of the last one.
    const addButton = (rows, setRows, label) => (
        <button type="button" className="btn btn-outline-secondary btn-sm" disabled={disabledAll}
                onClick={() => setRows([...rows, rows[rows.length - 1]])}>
            <Icon name="plus-lg" className="me-1"/>Add {label}
        </button>
    );

    const rangeList = (label, ranges, setRanges, strict = false, type = FloatType, max = null, optional = false) => (
        <>
            {ranges.map((range, index) => {
                const errors = rangeErrors(range, strict, type, max, optional);
                const error = errors.find((message) => message !== "");

                const setValue = (position, text) => setRanges(ranges.map((value, i) =>
                    i === index ? value.map((bound, j) => j === position ? text : bound) : value));

                return (
                    <div className="mb-2" key={index}>
                        <div className="input-group">
                            {["Min", "Max"].map((bound, position) => [
                                <span className="input-group-text" key={bound + "-label"}>{bound}</span>,
                                <input type="text" key={bound}
                                       className={"form-control" + (errors[position] !== "" ? " is-invalid" : "")}
                                       value={range[position] ?? ""} placeholder={optional ? "None" : ""}
                                       aria-label={label + " " + (index + 1) + " " + bound}
                                       onChange={(e) => setValue(position, e.target.value)} disabled={disabledAll}/>
                            ])}
                            {removeButton(ranges, setRanges, index, label)}
                        </div>
                        {error !== undefined && <div className="invalid-feedback d-block">{error}</div>}
                    </div>
                );
            })}
            {addButton(ranges, setRanges, "Range")}
        </>
    );

    // A single range of integers (e.g., the number of issues) shared by all domains.
    const singleRange = (label, range, setRange, max) => {
        const errors = rangeErrors(range, false, IntegerType, max);
        const error = errors.find((message) => message !== "");

        return (
            <div className="mb-2">
                <div className="input-group">
                    {["Min", "Max"].map((bound, position) => [
                        <span className="input-group-text" key={bound + "-label"}>{bound}</span>,
                        <input type="text" key={bound}
                               className={"form-control" + (errors[position] !== "" ? " is-invalid" : "")}
                               value={range[position]} aria-label={label + " " + bound} disabled={disabledAll}
                               onChange={(e) => setRange(range.map((value, i) => i === position ? e.target.value :
                                   value))}/>
                    ])}
                </div>
                {error !== undefined && <div className="invalid-feedback d-block">{error}</div>}
            </div>
        );
    };

    // The skipped domains are reported as a warning; without any generated domain, the page is kept.
    const resultModal = () => {
        const generated = result.domains.length;

        if (result.failed.length === 0) {
            return <InfoModal modalType={MODAL_SUCCESS} closeHandler={() => setPage(PAGES.DOMAIN_LIST)}
                              message={generated === 1 ? "The domain was generated successfully." :
                                  generated + " domains were generated successfully."}/>;
        }

        return (
            <InfoModal modalType={MODAL_WARNING}
                       closeHandler={generated > 0 ? () => setPage(PAGES.DOMAIN_LIST) : () => setResult(null)}
                       message={<>
                           <p>{generated} of {generated + result.failed.length} domains are generated. The following
                               domains do not satisfy their constraints after the last attempt, so they are
                               skipped:</p>
                           <p className="fw-medium text-break">{result.failed.join(", ")}</p>
                           <p className="mb-0 text-body-secondary small">Widen their ranges, or increase Max. Attempts
                               or Max. Samples (Advanced).</p>
                       </>}/>
        );
    };

    return (
        <>
            <PageHeader icon="boxes" title={tournament ? "Domain Bundle" : "Generate Bundle"} help={PAGE_HELP.domainBundle}
                        subtitle={tournament ? "The domains of the bundle are generated when the tournament starts." :
                            "Generate a domain for each combination of the given ranges."}/>
            {tournament && <WizardSteps current={PAGES.DOMAINS}/>}

            <div className="row g-3">
                <div className="col-xl-6">
                    <Section icon="tag" title="General">
                        <FormField label="Name Prefix" hint="Optional" help={BUNDLE_HELP.prefix}>
                            {single("Prefix", prefix, setPrefix, OptionalNameType, null, "None, e.g., Example")}
                        </FormField>
                        <FormField label="Namespace" hint="Optional" help={GENERATOR_HELP.namespace}>
                            {single("Namespace", namespace, setNamespace, NamespaceType, null,
                                tournament ? "Tournament name" : "None, e.g., A/B")}
                        </FormField>
                        <FormField label="Description" hint="Optional" help={BUNDLE_HELP.description}>
                            <input type="text" className="form-control" value={description} disabled={disabledAll}
                                   placeholder="Each domain describes its combination" aria-label="Description"
                                   onChange={(e) => setDescription(e.target.value)}/>
                        </FormField>
                        <div className="row g-2">
                            <div className="col-6">
                                <FormField label="Repeat" hint="≥ 1" help={BUNDLE_HELP.repeat}>
                                    {single("Repeat", repeat, setRepeat, IntegerType, MAX_DOMAINS)}
                                </FormField>
                            </div>
                            <div className="col-6">
                                <FormField label="Max. Attempts" hint={"1 - " + MAX_TRY} help={BUNDLE_HELP.maxTry}>
                                    {single("MaxTry", maxTry, setMaxTry, IntegerType, MAX_TRY)}
                                </FormField>
                            </div>
                        </div>
                    </Section>
                    <Section icon="diagram-2" title="Structure">
                        <FormField label="Number of Issues" hint={"1 - " + MAX_ITEMS} help={BUNDLE_HELP.issueRange}>
                            {singleRange("Issues", issueRange, setIssueRange, MAX_ITEMS)}
                        </FormField>
                        <FormField label="Number of Values" hint={"1 - " + MAX_ITEMS} help={BUNDLE_HELP.valueRange}>
                            {singleRange("Values", valueRange, setValueRange, MAX_ITEMS)}
                        </FormField>
                        <FormField label="Domain Size Ranges" hint={"1 - " + MAX_DOMAIN_SIZE} help={BUNDLE_HELP.sizeRanges}>
                            {rangeList("Size", sizeRanges, setSizeRanges, false, IntegerType, MAX_DOMAIN_SIZE)}
                        </FormField>
                    </Section>
                </div>
                <div className="col-xl-6">
                    <Section icon="bullseye" title="Bid Space">
                        <FormField label="Opposition Ranges" hint="0 - 1" help={BUNDLE_HELP.oppositionRanges}>
                            {rangeList("Opposition", oppositionRanges, setOppositionRanges)}
                        </FormField>
                        <FormField label="Balance Score Ranges" hint="0 - 1" help={BUNDLE_HELP.balanceRanges}>
                            {rangeList("Balance", balanceRanges, setBalanceRanges)}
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
                        <FormField label="Value Utility Ranges" hint="0 - 1, optional" help={BUNDLE_HELP.utilityRanges}>
                            {rangeList("Utility", utilityRanges, setUtilityRanges, true, FloatType, null, true)}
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
                              setCheckList={setCheckList} disabled={disabledAll}
                              seedHelp={BUNDLE_HELP.seed}/>

            <ActionBar>
                {tournament ?
                    <button className="btn btn-outline-secondary" onClick={() => setPage(PAGES.DOMAINS)}>
                        <Icon name="arrow-left" className="me-1"/>Cancel
                    </button> :
                    <button className="btn btn-outline-secondary" disabled={disabledAll} onClick={() => setPage(PAGES.HOME)}>
                        <Icon name="house" className="me-1"/>Home Page
                    </button>}
                {disabledAll && <Loading text="Generating the bundle, please wait..."/>}
                <div className="d-flex align-items-center gap-2">
                    <span className={"badge " + (numberOfDomains > MAX_DOMAINS ? "text-bg-danger" : "text-bg-secondary")}>
                        {numberOfDomains} / {MAX_DOMAINS} domains
                    </span>
                    {tournament ?
                        <button className="btn btn-primary" onClick={addToTournament} disabled={disabledSubmit}>
                            Next<Icon name="arrow-right" className="ms-1"/>
                        </button> :
                        <button className="btn btn-primary" onClick={handleSubmit} disabled={disabledSubmit}>
                            <Icon name="boxes" className="me-1"/>Generate
                        </button>}
                </div>
            </ActionBar>

            {errorMessage !== null &&
                <InfoModal modalType={MODAL_ERROR} setModal={() => setErrorMessage(null)} message={errorMessage}/>}
            {result !== null && resultModal()}
        </>
    );
};

export const TournamentBundlePage = ({setPage}) => <DomainBundlePage setPage={setPage} tournament/>;

export default DomainBundlePage;
