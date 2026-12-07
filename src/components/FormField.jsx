import HelpTip from "./HelpTip";


export const fieldError = (checkList, name) => checkList[name] ?? "";


// Bootstrap class of a validated text input.
export const inputClass = (checkList, name) => "form-control" + (fieldError(checkList, name) !== "" ? " is-invalid" : "");


export const FieldError = ({checkList, name}) => {
    const text = fieldError(checkList, name);

    return text !== "" ? <div className="invalid-feedback d-block" id={name}>{text}</div> : null;
};


// A labelled form field: the label (with an optional toggle, hint and help) above its input.
const FormField = ({label, help = null, htmlFor = undefined, hint = null, toggle = null, children}) => {
    return (
        <div className="form-field">
            <div className="d-flex align-items-center gap-2 mb-1">
                {toggle}
                <label className="form-label fw-medium mb-0" htmlFor={htmlFor}>{label}</label>
                {hint && <span className="badge bg-body-tertiary text-body-secondary border fw-normal">{hint}</span>}
                <HelpTip help={help} label={label}/>
            </div>
            {children}
        </div>
    );
};

export default FormField;
