import Icon from "../../../components/Icon";
import HelpTip from "../../../components/HelpTip";
import {Loading} from "../../../components/StatusMessage";
import {bidSpaceUrl} from "../../../api";
import {DOMAIN_HELP} from "../../../help/texts";


const round = (value) => value === null || value === undefined ? "-" : Math.round(value * 1000) / 1000;


// Bid space picture and the specifications of a domain; specs is {Opposition, BalanceScore, ConflictLevel,
// BalanceValueA, BalanceValueB, BalanceSimilarity, NumberOfBids} (the measures are null in the old domains).
const BidSpacePanel = ({domain, specs, version = 0, outdated = false}) => {
    const stats = [
        ["Opposition", round(specs?.Opposition), DOMAIN_HELP.opposition],
        ["Balance Score", round(specs?.BalanceScore), DOMAIN_HELP.balanceScore],
        ["Number of Bids", specs?.NumberOfBids ?? "-", DOMAIN_HELP.numberOfBids],
        ["Conflict Level", round(specs?.ConflictLevel), DOMAIN_HELP.conflictLevel],
        ["Balance Values", round(specs?.BalanceValueA) + " / " + round(specs?.BalanceValueB), DOMAIN_HELP.balanceValues],
        ["Balance Similarity", round(specs?.BalanceSimilarity), DOMAIN_HELP.balanceSimilarity]
    ];

    return (
        <div className="card h-100">
            <div className="card-header d-flex align-items-center gap-2">
                <Icon name="graph-up" className="text-primary"/>
                <span className="fw-semibold">Bid Space</span>
                <HelpTip help={DOMAIN_HELP.bidSpace} label="Bid Space"/>
                {outdated && <span className="badge text-bg-warning ms-auto">Update to refresh</span>}
            </div>
            <div className="card-body">
                {specs === null && <Loading/>}
                {specs !== null &&
                    <>
                        <div className={"bid-space mb-3" + (outdated ? " opacity-50" : "")}>
                            <img className="img-fluid" src={bidSpaceUrl(domain, version)} alt="Bid Space"/>
                        </div>
                        <div className="row g-2 text-center">
                            {stats.map(([label, value, help]) => (
                                <div className="col-4" key={label}>
                                    <div className="stat-tile">
                                        <div className="stat-value">{value}</div>
                                        <div className="stat-label">{label}<HelpTip help={help} label={label}/></div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </>}
            </div>
        </div>
    );
};

export default BidSpacePanel;
