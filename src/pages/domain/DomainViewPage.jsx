import {useEffect, useState} from "react";
import {useDispatch, useSelector} from "react-redux";
import {startEditing} from "../../store/domainSlice";
import {fetchProfiles} from "../../api";
import PageHeader from "../../components/PageHeader";
import ActionBar from "../../components/ActionBar";
import Icon from "../../components/Icon";
import {Loading} from "../../components/StatusMessage";
import InfoModal, {MODAL_ERROR} from "../../components/modals/InfoModal";
import ProfileCard from "./components/ProfileCard";
import BidSpacePanel from "./components/BidSpacePanel";
import {PAGES} from "../index";


const DomainViewPage = ({setPage}) => {
    const domain = useSelector((state) => state.domains.viewing);

    const [profiles, setProfiles] = useState(null);
    const [specs, setSpecs] = useState(null);

    const [errorMessage, setErrorMessage] = useState(null);

    const dispatch = useDispatch();

    useEffect(() => {
        if (domain === null) {
            setPage(PAGES.DOMAIN_LIST);

            return;
        }

        fetchProfiles(domain).then((response) => {
            if (response.error) {
                setErrorMessage(response.errorMessage);
            } else {
                setProfiles({...response.profiles, reservationBid: response.reservationBid ?? null});
                setSpecs(response.specs);
            }
        });
    }, [domain, setPage]);

    const onClickToEdit = () => {
        dispatch(startEditing(domain, false));
        setPage(PAGES.EDIT_DOMAIN);
    };

    return (
        <>
            <PageHeader icon="eye" title={"Domain" + (domain ?? "")} subtitle="Preference profiles and the bid space.">
                <button className="btn btn-outline-primary" onClick={onClickToEdit} disabled={profiles === null}>
                    <Icon name="pencil" className="me-1"/>Edit
                </button>
            </PageHeader>

            <div className="row g-3">
                <div className="col-lg-4">
                    {profiles === null ? <Loading/> :
                        <ProfileCard title="Profile A" profile={profiles.ProfileA} reservationBid={profiles.reservationBid}/>}
                </div>
                <div className="col-lg-4">
                    {profiles === null ? <Loading/> :
                        <ProfileCard title="Profile B" profile={profiles.ProfileB} reservationBid={profiles.reservationBid}/>}
                </div>
                <div className="col-lg-4">
                    {domain !== null && <BidSpacePanel domain={domain} specs={specs}/>}
                </div>
            </div>

            <ActionBar>
                <button className="btn btn-outline-secondary" onClick={() => setPage(PAGES.DOMAIN_LIST)}>
                    <Icon name="arrow-left" className="me-1"/>Back
                </button>
            </ActionBar>

            {errorMessage !== null &&
                <InfoModal modalType={MODAL_ERROR} setModal={() => setErrorMessage(null)} message={errorMessage}/>}
        </>
    );
};

export default DomainViewPage;
