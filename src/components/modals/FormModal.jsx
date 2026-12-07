import {Modal} from "react-bootstrap";
import Icon from "../Icon";


// A small dialog with a form; "Save" calls onSubmit and is disabled while the form is invalid.
const FormModal = ({icon = "pencil-square", title, onClose, onSubmit, disabledSubmit = false, children}) => {
    const submit = (e) => {
        e.preventDefault();

        if (!disabledSubmit) {
            onSubmit();
        }
    };

    return (
        <Modal show onHide={onClose} centered>
            <form onSubmit={submit} noValidate>
                <Modal.Header closeButton>
                    <Modal.Title as="h2" className="h5 d-flex align-items-center gap-2">
                        <Icon name={icon} className="text-primary"/>{title}
                    </Modal.Title>
                </Modal.Header>
                <Modal.Body className="d-flex flex-column gap-3">
                    {children}
                </Modal.Body>
                <Modal.Footer className="justify-content-between">
                    <button type="button" className="btn btn-outline-secondary" onClick={onClose}>Cancel</button>
                    <button type="submit" className="btn btn-success" disabled={disabledSubmit}>
                        <Icon name="check-lg" className="me-1"/>Save
                    </button>
                </Modal.Footer>
            </form>
        </Modal>
    );
};


// A labelled input of a form dialog with its validation message.
export const ModalField = ({id, label, hint = null, value, onChange = null, error = "", disabled = false}) => {
    return (
        <div>
            <label className="form-label fw-medium mb-1" htmlFor={id}>
                {label}{hint && <small className="text-body-secondary ms-2">{hint}</small>}
            </label>
            <input id={id} type="text" className={"form-control" + (error !== "" ? " is-invalid" : "")} value={value}
                   onChange={onChange ? (e) => onChange(e.target.value) : undefined} disabled={disabled}
                   readOnly={onChange === null}/>
            {error !== "" && <div className="invalid-feedback">{error}</div>}
        </div>
    );
};


// Validation of a utility, weight or reservation value given as text.
export const validateUnit = (text, label) => {
    const value = Number(String(text).trim());

    if (String(text).trim() === "" || !Number.isFinite(value)) {
        return "Enter a valid value.";
    }

    return value < 0 || value > 1 ? label + " must be in range [0.0, 1.0]" : "";
};


export default FormModal;
