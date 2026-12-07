import {useState} from "react";
import FormModal, {ModalField, validateUnit} from "../../../components/modals/FormModal";


// Edits the weight of an issue; renaming the issue renames it in both profiles.
const EditIssueModal = ({profile, setProfile, otherProfile, setOtherProfile, onClose, issue, reservationBid = null,
                            setReservationBid = null}) => {
    const [issueName, setIssueName] = useState(issue);
    const [weight, setWeight] = useState(String(profile.issueWeights[issue]));

    const nameError = issueName.trim() === "" ? "Enter a valid name." :
        profile.issueWeights.hasOwnProperty(issueName) && issueName !== issue ? "Issue names must be unique." : "";
    const weightError = validateUnit(weight, "Issue weight");

    const rename = (source) => {
        const renamed = {...source, issueWeights: {...source.issueWeights}, issues: {...source.issues}};

        renamed.issueWeights[issueName] = renamed.issueWeights[issue];
        renamed.issues[issueName] = renamed.issues[issue];

        delete renamed.issueWeights[issue];
        delete renamed.issues[issue];

        return renamed;
    };

    const onSubmit = () => {
        const newProfile = issueName !== issue ? rename(profile) : {...profile, issueWeights: {...profile.issueWeights}};

        newProfile.issueWeights[issueName] = parseFloat(weight);

        if (issueName !== issue) {
            setOtherProfile(rename(otherProfile));

            if (reservationBid && setReservationBid) {  // The reservation bid keeps the order of the issues
                setReservationBid(Object.fromEntries(Object.entries(reservationBid).map(([key, value]) =>
                    [key === issue ? issueName : key, value])));
            }
        }

        setProfile(newProfile);
        onClose();
    };

    return (
        <FormModal title="Edit Issue" onClose={onClose} onSubmit={onSubmit}
                   disabledSubmit={nameError !== "" || weightError !== ""}>
            <ModalField id="edit-issue-name" label="Issue Name" value={issueName} onChange={setIssueName}
                        error={nameError}/>
            <ModalField id="edit-issue-weight" label="Issue Weight" hint="[0.0, 1.0]" value={weight}
                        onChange={setWeight} error={weightError}/>
        </FormModal>
    );
};

export default EditIssueModal;
