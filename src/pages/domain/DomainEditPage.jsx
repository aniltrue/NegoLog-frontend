import {useEffect, useState} from "react";
import {useDispatch, useSelector} from "react-redux";
import {setGeneratedDomains} from "../../store/domainSlice";
import {fetchProfiles, previewDomain, removeDomains, saveDomain} from "../../api";
import PageHeader from "../../components/PageHeader";
import ActionBar from "../../components/ActionBar";
import Icon from "../../components/Icon";
import {Hint} from "../../components/HelpTip";
import {Loading} from "../../components/StatusMessage";
import InfoModal, {MODAL_ERROR, MODAL_SUCCESS} from "../../components/modals/InfoModal";
import EditReservationBidModal from "./modals/EditReservationBidModal";
import EditIssueModal from "./modals/EditIssueModal";
import EditValueModal from "./modals/EditValueModal";
import ProfileCard from "./components/ProfileCard";
import BidSpacePanel from "./components/BidSpacePanel";
import {PAGE_HELP} from "../../help/texts";
import {PAGES} from "../index";


const DomainEditPage = ({setPage}) => {
    const domain = useSelector((state) => state.domains.editing);
    const removeOnCancel = useSelector((state) => state.domains.removeOnCancel);

    const [profileA, setProfileA] = useState(null);
    const [profileB, setProfileB] = useState(null);
    const [reservationBid, setReservationBid] = useState(null);  // Shared by both profiles
    const [specs, setSpecs] = useState(null);

    // The edited field: {profile: "A" | "B", type: "reservation" | "issue" | "value", issue, value}
    const [editing, setEditing] = useState(null);

    const [updated, setUpdated] = useState(false);
    const [imageVersion, setImageVersion] = useState(() => Date.now());
    const [disabled, setDisabled] = useState(false);

    const [errorMessage, setErrorMessage] = useState(null);
    const [successMessage, setSuccessMessage] = useState(null);

    const dispatch = useDispatch();

    useEffect(() => {
        if (domain === null) {
            setPage(PAGES.HOME);

            return;
        }

        fetchProfiles(domain).then((response) => {
            if (response.error) {
                setErrorMessage(response.errorMessage);
            } else {
                setProfileA(response.profiles.ProfileA);
                setProfileB(response.profiles.ProfileB);
                setReservationBid(response.reservationBid ?? null);
                setSpecs(response.specs);
            }
        });
    }, [domain, setPage]);

    // Only user edits invalidate the preview; loading the saved profiles does not.
    const editProfile = (setProfile) => (profile) => {
        setProfile(profile);
        setUpdated(true);
    };

    const goBack = async () => {
        setDisabled(true);

        if (removeOnCancel) {  // A new manual domain is already saved; leaving without creating it removes it.
            const response = await removeDomains([domain]);

            if (response.error) {
                setErrorMessage(response.errorMessage);
                setDisabled(false);

                return;
            }
        }

        setPage(removeOnCancel ? PAGES.HOME : PAGES.DOMAIN_LIST);
    };

    const onClickToUpdate = async () => {
        setDisabled(true);

        const response = await previewDomain(domain, profileA, profileB, reservationBid);

        if (response.error) {
            setErrorMessage(response.errorMessage);
        } else {
            // The preview is not stored on disk, so keep the edited profiles instead of refetching them.
            setSpecs(response.specs);
            setImageVersion(Date.now());
            setUpdated(false);
        }

        setDisabled(false);
    };

    const onClickToSave = async () => {
        setDisabled(true);

        const response = await saveDomain(domain, profileA, profileB, reservationBid);

        if (response.error) {
            setErrorMessage(response.errorMessage);
            setDisabled(false);
        } else {
            dispatch(setGeneratedDomains(response.domains));
            setSuccessMessage("The domain was saved successfully.");
        }
    };

    const editors = (name) => disabled ? {} : {
        onEditReservationBid: () => setEditing({profile: name, type: "reservation"}),
        onEditIssue: (issue) => setEditing({profile: name, type: "issue", issue}),
        onEditValue: (issue, value) => setEditing({profile: name, type: "value", issue, value})
    };

    // Renaming an issue or a value also renames it in the reservation bid.
    const shared = {reservationBid, setReservationBid: editProfile(setReservationBid)};
    const modalProps = editing === null ? null : editing.profile === "A" ?
        {...shared, profile: profileA, setProfile: editProfile(setProfileA), otherProfile: profileB, setOtherProfile: editProfile(setProfileB)} :
        {...shared, profile: profileB, setProfile: editProfile(setProfileB), otherProfile: profileA, setOtherProfile: editProfile(setProfileA)};

    return (
        <>
            <PageHeader icon="pencil-square" title={"Edit Domain" + (domain ?? "")} help={PAGE_HELP.domainEdit}
                        subtitle="Click a number to edit it. Update recalculates the bid space before saving."/>

            <div className="row g-3">
                <div className="col-lg-4">
                    {profileA === null ? <Loading/> :
                        <ProfileCard title="Profile A" profile={profileA} reservationBid={reservationBid} {...editors("A")}/>}
                </div>
                <div className="col-lg-4">
                    {profileB === null ? <Loading/> :
                        <ProfileCard title="Profile B" profile={profileB} reservationBid={reservationBid} {...editors("B")}/>}
                </div>
                <div className="col-lg-4">
                    {domain !== null &&
                        <BidSpacePanel domain={domain} specs={specs} version={imageVersion} outdated={updated}/>}
                </div>
            </div>

            <ActionBar>
                <button className="btn btn-outline-secondary" onClick={goBack} disabled={disabled}>
                    <Icon name="arrow-left" className="me-1"/>Back
                </button>
                {disabled && successMessage === null && <span className="text-body-secondary"><Loading text="Please, wait..."/></span>}
                <div className="d-flex gap-2">
                    <Hint text="Recalculate the bid space with the edited profiles.">
                        <button className="btn btn-outline-success" onClick={onClickToUpdate} disabled={disabled || !updated}>
                            <Icon name="arrow-repeat" className="me-1"/>Update
                        </button>
                    </Hint>
                    <Hint text={updated ? "Update the bid space first." : "Save the domain."}>
                        <button className="btn btn-primary" onClick={onClickToSave} disabled={disabled || updated}>
                            <Icon name="save" className="me-1"/>{removeOnCancel ? "Create" : "Save"}
                        </button>
                    </Hint>
                </div>
            </ActionBar>

            {editing?.type === "reservation" &&
                <EditReservationBidModal {...modalProps} onClose={() => setEditing(null)}/>}
            {editing?.type === "issue" &&
                <EditIssueModal {...modalProps} issue={editing.issue} onClose={() => setEditing(null)}/>}
            {editing?.type === "value" &&
                <EditValueModal {...modalProps} issueName={editing.issue} value={editing.value}
                                onClose={() => setEditing(null)}/>}

            {errorMessage !== null &&
                <InfoModal modalType={MODAL_ERROR} setModal={() => setErrorMessage(null)} message={errorMessage}/>}
            {successMessage !== null &&
                <InfoModal modalType={MODAL_SUCCESS} message={successMessage} closeHandler={() => setPage(PAGES.DOMAIN_LIST)}/>}
        </>
    );
};

export default DomainEditPage;
