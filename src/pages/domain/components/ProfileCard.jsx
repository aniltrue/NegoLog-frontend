import Icon from "../../../components/Icon";
import HelpTip from "../../../components/HelpTip";
import {DOMAIN_HELP} from "../../../help/texts";


const round = (value) => Math.round(value * 1000) / 1000;


// Utility of a bid for the profile; the issue weights are normalized as in the server.
export const bidUtility = (profile, bid) => {
    const issues = Object.keys(profile.issues);
    const total = issues.reduce((sum, issue) => sum + profile.issueWeights[issue], 0);

    return issues.reduce((sum, issue) => sum + (total === 0 ? 1 / issues.length : profile.issueWeights[issue] / total) *
        (profile.issues[issue][bid[issue]] ?? 0), 0);
};


// A number that opens its editor on click when the card is editable.
const EditableValue = ({value, onEdit, label}) => {
    const text = typeof value === "number" ? round(value) : value;

    if (!onEdit) {
        return <span className="font-monospace">{text}</span>;
    }

    return (
        <button type="button" className="editable-value font-monospace" onClick={onEdit} aria-label={"Edit " + label}>
            {text}<Icon name="pencil" className="ms-1"/>
        </button>
    );
};


/*
    Preference profile of a domain: reservation value, issue weights and value utilities. The reservation value is the
    utility of the reservation bid of the domain (reservationBid, null for no reservation bid, i.e., 0); the values of the
    reservation bid are marked. With the edit callbacks (onEditReservationBid(), onEditIssue(issue),
    onEditValue(issue, value)), the numbers can be clicked to edit them.
*/
const ProfileCard = ({title, profile, reservationBid = null, onEditReservationBid = null, onEditIssue = null,
                         onEditValue = null}) => {
    return (
        <div className="card h-100 profile-card">
            <div className="card-header d-flex align-items-center gap-2">
                <Icon name="person-badge" className="text-primary"/>
                <span className="fw-semibold">{title}</span>
            </div>
            <div className="card-body">
                <div className="d-flex align-items-center justify-content-between mb-3 pb-2 border-bottom">
                    <span className="fw-medium">
                        Reservation Value<HelpTip help={{title: "Reservation bid & value",
                        text: [DOMAIN_HELP.reservationBid, DOMAIN_HELP.reservationValue]}} label="Reservation Value"/>
                    </span>
                    <EditableValue value={reservationBid ? bidUtility(profile, reservationBid) : 0}
                                   label="reservation bid" onEdit={onEditReservationBid}/>
                </div>
                <div className="small text-body-secondary mb-2 d-flex align-items-center">
                    Issues with their weights and value utilities
                    <HelpTip label="Issues" help={{title: "Issue weights & value utilities",
                        text: [DOMAIN_HELP.issueWeight, DOMAIN_HELP.valueUtility]}}/>
                </div>
                {Object.entries(profile.issues).map(([issueName, values]) => (
                    <div className="issue-block mb-3" key={issueName}>
                        <div className="d-flex align-items-center justify-content-between">
                            <span className="fw-semibold text-break">{issueName}</span>
                            <span className="d-flex align-items-center gap-2">
                                <span className="small text-body-secondary">weight</span>
                                <EditableValue value={profile.issueWeights[issueName]} label={"weight of " + issueName}
                                               onEdit={onEditIssue && (() => onEditIssue(issueName))}/>
                            </span>
                        </div>
                        <div className="progress issue-weight mb-2" role="presentation">
                            <div className="progress-bar" style={{width: round(profile.issueWeights[issueName]) * 100 + "%"}}/>
                        </div>
                        <ul className="list-unstyled mb-0 ps-2">
                            {Object.entries(values).map(([valueName, utility]) => (
                                <li key={valueName} className="d-flex align-items-center gap-2 value-row">
                                    <span className="value-name text-truncate">
                                        {reservationBid?.[issueName] === valueName &&
                                            <span title="Value of the reservation bid">
                                                <Icon name="bookmark-fill" className="text-warning me-1"/>
                                                <span className="visually-hidden">Reservation bid: </span>
                                            </span>}
                                        {valueName}
                                    </span>
                                    <div className="progress flex-grow-1 value-utility" role="presentation">
                                        <div className="progress-bar bg-info" style={{width: round(utility) * 100 + "%"}}/>
                                    </div>
                                    <EditableValue value={utility} label={"utility of " + valueName + " in " + issueName}
                                                   onEdit={onEditValue && (() => onEditValue(issueName, valueName))}/>
                                </li>
                            ))}
                        </ul>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default ProfileCard;
