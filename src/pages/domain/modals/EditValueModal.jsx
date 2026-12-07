import {useState} from "react";
import FormModal, {ModalField, validateUnit} from "../../../components/modals/FormModal";


// Edits the utility of a value; renaming the value renames it in both profiles.
const EditValueModal = ({profile, setProfile, otherProfile, setOtherProfile, onClose, issueName, value,
                            reservationBid = null, setReservationBid = null}) => {
    const [valueName, setValueName] = useState(value);
    const [utility, setUtility] = useState(String(profile.issues[issueName][value]));

    const nameError = valueName.trim() === "" ? "Enter a valid name." :
        profile.issues[issueName].hasOwnProperty(valueName) && valueName !== value ? "Value names must be unique." : "";
    const utilityError = validateUnit(utility, "Value utility");

    const rename = (source) => {
        const values = {...source.issues[issueName]};

        values[valueName] = values[value];
        delete values[value];

        return {...source, issues: {...source.issues, [issueName]: values}};
    };

    const onSubmit = () => {
        const newProfile = valueName !== value ? rename(profile) :
            {...profile, issues: {...profile.issues, [issueName]: {...profile.issues[issueName]}}};

        newProfile.issues[issueName][valueName] = parseFloat(utility);

        if (valueName !== value) {
            setOtherProfile(rename(otherProfile));

            if (reservationBid?.[issueName] === value && setReservationBid) {
                setReservationBid({...reservationBid, [issueName]: valueName});
            }
        }

        setProfile(newProfile);
        onClose();
    };

    return (
        <FormModal title="Edit Value" onClose={onClose} onSubmit={onSubmit}
                   disabledSubmit={nameError !== "" || utilityError !== ""}>
            <ModalField id="edit-value-issue" label="Issue Name" value={issueName}/>
            <ModalField id="edit-value-name" label="Value Name" value={valueName} onChange={setValueName}
                        error={nameError}/>
            <ModalField id="edit-value-utility" label="Value Utility" hint="[0.0, 1.0]" value={utility}
                        onChange={setUtility} error={utilityError}/>
        </FormModal>
    );
};

export default EditValueModal;
