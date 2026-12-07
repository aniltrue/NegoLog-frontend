import {useState} from "react";
import FormModal from "../../../components/modals/FormModal";


// Edits the reservation bid of the domain (shared by both profiles): a value for each issue, or no reservation bid.
const EditReservationBidModal = ({profile, reservationBid, setReservationBid, onClose}) => {
    const issues = Object.keys(profile.issues);

    const [enabled, setEnabled] = useState(reservationBid !== null && reservationBid !== undefined);
    const [bid, setBid] = useState(() => Object.fromEntries(issues.map((issue) =>
        [issue, reservationBid?.[issue] ?? Object.keys(profile.issues[issue])[0]])));

    const onSubmit = () => {
        setReservationBid(enabled ? bid : null);
        onClose();
    };

    return (
        <FormModal title="Edit Reservation Bid" onClose={onClose} onSubmit={onSubmit}>
            <div className="form-check form-switch">
                <input type="checkbox" role="switch" className="form-check-input" id="edit-reservation-enabled"
                       checked={enabled} onChange={() => setEnabled(!enabled)}/>
                <label className="form-check-label fw-medium" htmlFor="edit-reservation-enabled">Reservation Bid</label>
                <div className="form-text mt-0">
                    The outcome without an agreement, shared by both profiles. Without it, the reservation values
                    are 0.
                </div>
            </div>
            {issues.map((issue) => (
                <div key={issue}>
                    <label className="form-label fw-medium mb-1" htmlFor={"edit-reservation-" + issue}>{issue}</label>
                    <select id={"edit-reservation-" + issue} className="form-select" value={bid[issue]}
                            disabled={!enabled} onChange={(e) => setBid({...bid, [issue]: e.target.value})}>
                        {Object.keys(profile.issues[issue]).map((value) => (
                            <option key={value} value={value}>{value}</option>
                        ))}
                    </select>
                </div>
            ))}
        </FormModal>
    );
};

export default EditReservationBidModal;
