import {Modal} from "react-bootstrap";
import Icon from "../Icon";


export const MODAL_INFO = "INFO_MODAL";

export const MODAL_SUCCESS = "SUCCESS_MODAL";

export const MODAL_WARNING = "WARNING_MODAL";

export const MODAL_ERROR = "ERROR_MODAL";


const TYPES = {
    [MODAL_INFO]: {title: "Info", icon: "info-circle-fill", header: "text-bg-secondary", message: ""},
    [MODAL_WARNING]: {title: "Warning", icon: "exclamation-triangle-fill", header: "text-bg-warning",
        message: "A warning occurred during the process."},
    [MODAL_SUCCESS]: {title: "Success", icon: "check-circle-fill", header: "text-bg-success",
        message: "The process completed successfully."},
    [MODAL_ERROR]: {title: "Error", icon: "x-octagon-fill", header: "text-bg-danger",
        message: "An error occurred during the process."}
};


// A message dialog. The message is plain text or React content; the buttons are shown before "Close".
const InfoModal = ({modalType = MODAL_INFO, message = "", title = "", setModal = () => {}, closeHandler = null,
                       buttons = []}) => {
    const type = TYPES[modalType] ?? TYPES[MODAL_INFO];
    const close = closeHandler ?? (() => setModal(false));
    const content = typeof message === "string" || message === null || message === undefined ?
        String(message ?? "") || type.message : message;

    return (
        <Modal show onHide={close} centered>
            <Modal.Header className={type.header} closeButton closeVariant={modalType === MODAL_WARNING ? undefined : "white"}>
                <Modal.Title as="h2" className="h5 d-flex align-items-center gap-2">
                    <Icon name={type.icon}/>{title || type.title}
                </Modal.Title>
            </Modal.Header>
            <Modal.Body>
                {typeof content === "string" ? <p className="mb-0 text-break">{content}</p> : content}
            </Modal.Body>
            <Modal.Footer className={buttons.length > 0 ? "justify-content-between" : ""}>
                {buttons.map((button, index) => (
                    <button key={index} className={button.className} onClick={button.onClick} disabled={button.disabled}>
                        {button.name}
                    </button>
                ))}
                <button className="btn btn-outline-secondary" onClick={close}>Close</button>
            </Modal.Footer>
        </Modal>
    );
};

export default InfoModal;
