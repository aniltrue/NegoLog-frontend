import {useState} from "react";
import {Collapse} from "react-bootstrap";
import Section from "../../../components/Section";
import FormField, {FieldError, inputClass} from "../../../components/FormField";
import Icon from "../../../components/Icon";
import checkForType, {IntegerType, OptionalIntegerType, SeedType} from "../../../utils/validation";
import {GENERATOR_HELP} from "../../../help/texts";


const MAX_SAMPLES = 100000;
const MAX_DECIMALS = 8;

// Defaults of the advanced (algorithmic) parameters, as in domain_generator.RequestModel.
export const ADVANCED_DEFAULTS = {
    MaxSamples: 1000,
    Seed: "",
    Decimals: ""  // Empty: the default decimal places of the request (RequestModel.decimals, 4)
};
// Placeholders of the advanced fields whose empty value has a meaning.
const ADVANCED_PLACEHOLDERS = {Seed: "Random", Decimals: "Default"};
export const ADVANCED_KEYS = Object.keys(ADVANCED_DEFAULTS);


// The request fields of the advanced parameters except the seed.
export const advancedRequest = (advanced) => ({
    MaxSamples: Number(advanced.MaxSamples),
    ...(String(advanced.Decimals).trim() === "" ? {} : {Decimals: Number(advanced.Decimals)})
});


// The collapsible advanced parameters of the domain generators. Their errors are kept in the checkList of the page.
const AdvancedSettings = ({advanced, setAdvanced, checkList, setCheckList, disabled,
                              seedHelp = GENERATOR_HELP.seed}) => {
    const [showAdvanced, setShowAdvanced] = useState(false);

    // The button shows whether the hidden fields are changed or invalid.
    const hasError = (key) => (checkList[key] ?? "") !== "";
    const advancedChanged = ADVANCED_KEYS.some((key) => String(advanced[key]) !== String(ADVANCED_DEFAULTS[key]));
    const advancedInvalid = ADVANCED_KEYS.some(hasError);

    const resetAdvanced = () => {
        setAdvanced(ADVANCED_DEFAULTS);
        setCheckList(Object.fromEntries(Object.entries(checkList).filter(([key]) => !ADVANCED_KEYS.includes(key))));
    };

    const field = (key, label, type, help, hint, max = null) => (
        <FormField label={label} hint={hint} help={help}>
            <input type="text" className={inputClass(checkList, key)} value={advanced[key]} aria-label={key}
                   placeholder={ADVANCED_PLACEHOLDERS[key] ?? ""}
                   onChange={(e) => checkForType(e, (value) => setAdvanced((current) => ({...current, [key]: value})),
                       checkList, setCheckList, key, type, max)}
                   disabled={disabled}/>
            <FieldError name={key} checkList={checkList}/>
        </FormField>
    );

    return (
        <>
            <div className="d-flex align-items-center gap-2 mb-3">
                <button type="button" className="btn btn-outline-secondary btn-sm" aria-expanded={showAdvanced}
                        aria-controls="advanced-settings" onClick={() => setShowAdvanced(!showAdvanced)}>
                    <Icon name="sliders" className="me-1"/>Advanced
                    <Icon name={showAdvanced ? "chevron-up" : "chevron-down"} className="ms-1"/>
                </button>
                {advancedInvalid && !showAdvanced &&
                    <span className="badge text-bg-danger"><Icon name="exclamation-circle" className="me-1"/>Invalid</span>}
                {advancedChanged && !advancedInvalid && <span className="badge text-bg-info">Modified</span>}
            </div>

            <Collapse in={showAdvanced}>
                <div id="advanced-settings">
                    <Section icon="sliders" title="Advanced">
                        <div className="d-flex align-items-start justify-content-between gap-2 mb-3">
                            <div className="form-text mt-0">{GENERATOR_HELP.advanced}</div>
                            <button type="button" className="btn btn-outline-secondary btn-sm text-nowrap"
                                    onClick={resetAdvanced} disabled={disabled || !advancedChanged}>
                                <Icon name="arrow-counterclockwise" className="me-1"/>Reset to Defaults
                            </button>
                        </div>
                        <div className="row g-3">
                            <div className="col-xl-6">
                                <h3 className="h6 text-body-secondary"><Icon name="cpu" className="me-1"/>Sampling</h3>
                                {field("MaxSamples", "Max. Samples", IntegerType,
                                    GENERATOR_HELP.maxSamples, "1 - " + MAX_SAMPLES, MAX_SAMPLES)}
                                {field("Seed", "Seed", SeedType, seedHelp, "Optional")}
                            </div>
                            <div className="col-xl-6">
                                <h3 className="h6 text-body-secondary"><Icon name="file-earmark-text" className="me-1"/>Output</h3>
                                {field("Decimals", "Decimal Places", OptionalIntegerType, GENERATOR_HELP.decimals,
                                    "1 - " + MAX_DECIMALS + ", optional", MAX_DECIMALS)}
                            </div>
                        </div>
                    </Section>
                </div>
            </Collapse>
        </>
    );
};

export default AdvancedSettings;
