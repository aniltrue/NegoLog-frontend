import {useState} from "react";
import Icon from "../../../components/Icon";
import HelpTip from "../../../components/HelpTip";
import {Empty, Loading} from "../../../components/StatusMessage";
import {compareValues} from "../../../utils/lists";
import {DOMAIN_HELP} from "../../../help/texts";


const COLUMNS = [
    ["DomainName", "Domain Name", null],
    ["Namespace", "Namespace", DOMAIN_HELP.namespace],
    ["DomainSize", "Domain Size", DOMAIN_HELP.domainSize],
    ["IssueValues", "Issue Values", DOMAIN_HELP.issueValues],
    ["Opposition", "Opposition", DOMAIN_HELP.opposition],
    ["BalanceScore", "Balance Score", DOMAIN_HELP.balanceScore],
    ["ConflictLevel", "Conflict Level", DOMAIN_HELP.conflictLevel],
    ["BalanceValues", "Balance Values (A / B)", DOMAIN_HELP.balanceValues],
    ["BalanceSimilarity", "Balance Similarity", DOMAIN_HELP.balanceSimilarity],
    ["Description", "Description", DOMAIN_HELP.description]
];


// Numeric fields that can be filtered by a range: [field, label, help]
export const FILTERS = [
    ["DomainSize", "Domain Size", DOMAIN_HELP.domainSize],
    ["NumberOfIssues", "Number of Issues", DOMAIN_HELP.numberOfIssues],
    ["Opposition", "Opposition", DOMAIN_HELP.opposition],
    ["BalanceScore", "Balance Score", DOMAIN_HELP.balanceScore],
    ["AbsBalanceScore", "|Balance Score|", DOMAIN_HELP.absBalanceScore],
    ["ConflictLevel", "Conflict Level", DOMAIN_HELP.conflictLevel],
    ["BalanceValueA", "Balance Value A", DOMAIN_HELP.balanceValues],
    ["BalanceValueB", "Balance Value B", DOMAIN_HELP.balanceValues],
    ["BalanceSimilarity", "Balance Similarity", DOMAIN_HELP.balanceSimilarity]
];


const filterValue = (domain, field) => {
    if (field === "NumberOfIssues") {
        return domain["IssueValues"].length;
    }

    if (field === "AbsBalanceScore") {
        return Math.abs(parseFloat(domain["BalanceScore"]));
    }

    return parseFloat(domain[field]);
};


const parseBound = (bound) => bound === undefined || String(bound).trim() === "" ? null : Number(bound);


/*
    Keep the domains whose values are in the given ranges ({field: [min, max]}, both inclusive, empty means no bound).
    A domain without a value (e.g., "-" of an old domain) is removed as soon as its field has a bound.
*/
export const filterDomains = (domains, ranges) => {
    if (domains === null) {
        return null;
    }

    const active = Object.entries(ranges)
        .map(([field, [min, max]]) => [field, parseBound(min), parseBound(max)])
        .filter(([, min, max]) => (min !== null && Number.isFinite(min)) || (max !== null && Number.isFinite(max)));

    return domains.filter((domain) => active.every(([field, min, max]) => {
        const value = filterValue(domain, field);

        return Number.isFinite(value) && (min === null || !Number.isFinite(min) || value >= min) &&
            (max === null || !Number.isFinite(max) || value <= max);
    }));
};


export const countFilters = (ranges) =>
    Object.values(ranges).filter(([min, max]) => parseBound(min) !== null || parseBound(max) !== null).length;


export const sortDomains = (domains, sortType) => {
    const [column, direction] = sortType;

    if (domains === null || column === null || direction === null) {
        return domains;
    }

    // Balance values are sorted by the value of profile A
    const field = column === "BalanceValues" ? "BalanceValueA" : column;
    const key = column === "IssueValues" ? (domain) => domain["IssueValues"].length : (domain) => domain[field] ?? "";
    const sorted = [...domains].sort((a, b) => compareValues(key(a), key(b)));

    return direction === "DESC" ? sorted.reverse() : sorted;
};


export const nextSortType = (sortType, column) => {
    if (sortType[0] === column) {
        return [column, sortType[1] === "DESC" ? "ASC" : "DESC"];
    }

    return [column, "ASC"];
};


export const SortIcon = ({active, direction}) => (
    <Icon name={active ? (direction === "ASC" ? "sort-up" : "sort-down") : "chevron-expand"}
          className={"ms-1 " + (active ? "text-primary" : "text-body-tertiary")}/>
);


/*
    Sortable, searchable (by name, namespace and description) and filterable (numeric ranges) table of domains. Domains are identified by their real (catalog) name, never by their row
    position. onSelectAll(names, select) is optional; it adds a checkbox column and selects or clears the listed rows.
*/
const DomainTable = ({domains, selected, onToggle, onSelectAll = null, sortType, onSort}) => {
    const [query, setQuery] = useState("");
    const [ranges, setRanges] = useState({});
    const [showFilters, setShowFilters] = useState(false);

    const search = query.trim().toLowerCase();
    const filterCount = countFilters(ranges);
    const visible = domains === null ? null :
        filterDomains(domains, ranges).filter((domain) => search === "" || domain["DomainName"].toLowerCase().includes(search) ||
            (domain["Namespace"] ?? "").toLowerCase().includes(search) ||
            (domain["Description"] ?? "").toLowerCase().includes(search));
    const allSelected = visible !== null && visible.length > 0 &&
        visible.every((domain) => selected.includes(domain["RealName"]));
    const columnCount = COLUMNS.length + (onSelectAll ? 1 : 0);

    return (
        <div className="card">
            <div className="card-header d-flex flex-wrap align-items-center gap-2">
                <span className="fw-semibold">Domains</span>
                {domains !== null && <span className="badge rounded-pill text-bg-secondary">{domains.length}</span>}
                {selected.length > 0 &&
                    <span className="badge rounded-pill text-bg-primary">{selected.length} selected</span>}
                {domains !== null && visible.length !== domains.length &&
                    <span className="badge rounded-pill text-bg-info">{visible.length} shown</span>}
                <button type="button" className={"btn btn-sm ms-auto " + (filterCount > 0 ? "btn-primary" : "btn-outline-secondary")}
                        aria-expanded={showFilters} aria-controls="domain-filters"
                        onClick={() => setShowFilters(!showFilters)}>
                    <Icon name="funnel" className="me-1"/>Filters{filterCount > 0 && " (" + filterCount + ")"}
                </button>
                <div className="input-group input-group-sm table-search">
                    <span className="input-group-text"><Icon name="search"/></span>
                    <input type="search" className="form-control" placeholder="Search names, namespaces and descriptions"
                           aria-label="Search domains" value={query} onChange={(e) => setQuery(e.target.value)}/>
                </div>
            </div>
            {showFilters &&
                <div id="domain-filters" className="card-body border-bottom py-2">
                    <div className="row g-2 align-items-end">
                        {FILTERS.map(([field, label, help]) => {
                            const [min, max] = ranges[field] ?? ["", ""];
                            const change = (index, value) => setRanges((current) => {
                                const range = [...(current[field] ?? ["", ""])];

                                range[index] = value;

                                return {...current, [field]: range};
                            });

                            return (
                                <div className="col-6 col-md-4 col-xl-3" key={field}>
                                    <div className="small text-body-secondary">
                                        {label}<HelpTip help={help} label={label}/>
                                    </div>
                                    <div className="input-group input-group-sm">
                                        <input type="number" className="form-control" placeholder="min" step="any"
                                               aria-label={label + " minimum"} value={min}
                                               onChange={(e) => change(0, e.target.value)}/>
                                        <input type="number" className="form-control" placeholder="max" step="any"
                                               aria-label={label + " maximum"} value={max}
                                               onChange={(e) => change(1, e.target.value)}/>
                                    </div>
                                </div>
                            );
                        })}
                        <div className="col-auto ms-auto">
                            <button type="button" className="btn btn-sm btn-outline-secondary"
                                    disabled={filterCount === 0} onClick={() => setRanges({})}>
                                <Icon name="x-circle" className="me-1"/>Clear filters
                            </button>
                        </div>
                    </div>
                </div>}
            <div className="table-responsive table-scroll">
                <table className="table table-hover align-middle mb-0 selectable-table">
                    <thead className="sticky-top">
                    <tr>
                        {onSelectAll &&
                            <th scope="col" className="text-center check-column">
                                <input type="checkbox" className="form-check-input" aria-label="Select all"
                                       checked={allSelected} disabled={visible === null || visible.length === 0}
                                       onChange={() => onSelectAll(visible.map((domain) => domain["RealName"]),
                                           !allSelected)}/>
                            </th>}
                        {COLUMNS.map(([column, label, help]) => (
                            <th scope="col" key={column} className="text-center text-nowrap">
                                <span className="sortable" onClick={() => onSort(column)}>
                                    {label}<SortIcon active={sortType[0] === column} direction={sortType[1]}/>
                                </span>
                                <HelpTip help={help} label={label}/>
                            </th>
                        ))}
                    </tr>
                    </thead>
                    <tbody>
                    {visible === null &&
                        <tr><td colSpan={columnCount}><Loading/></td></tr>}
                    {visible !== null && visible.length === 0 &&
                        <tr><td colSpan={columnCount}>
                            <Empty text={domains.length === 0 ? "No domain exists." : "No domain matches the search and filters."}/>
                        </td></tr>}
                    {visible !== null && visible.map((domain) => {
                        const isSelected = selected.includes(domain["RealName"]);

                        return (
                            <tr key={domain["RealName"]} onClick={() => onToggle(domain["RealName"])}
                                className={isSelected ? "table-primary" : ""} aria-selected={isSelected}>
                                {onSelectAll &&
                                    <td className="text-center check-column">
                                        <input type="checkbox" className="form-check-input" checked={isSelected}
                                               aria-label={"Select " + domain["DomainName"]} readOnly tabIndex={-1}/>
                                    </td>}
                                <th scope="row" className="text-center">{domain["DomainName"]}</th>
                                <td className="text-center small text-body-secondary">{domain["Namespace"] ?? "-"}</td>
                                <td className="text-center">{domain["DomainSize"]}</td>
                                <td className="text-center font-monospace small">[{domain["IssueValues"].join(", ")}]</td>
                                <td className="text-center">{domain["Opposition"]}</td>
                                <td className="text-center">
                                    {parseFloat(domain["BalanceScore"]) === 0 ? 0 : domain["BalanceScore"]}
                                </td>
                                <td className="text-center">{domain["ConflictLevel"] ?? "-"}</td>
                                <td className="text-center text-nowrap">
                                    {(domain["BalanceValueA"] ?? "-") + " / " + (domain["BalanceValueB"] ?? "-")}
                                </td>
                                <td className="text-center">{domain["BalanceSimilarity"] ?? "-"}</td>
                                <td className="small text-body-secondary description-column">
                                    {domain["Description"] ?? "-"}
                                </td>
                            </tr>
                        );
                    })}
                    </tbody>
                </table>
            </div>
        </div>
    );
};


export default DomainTable;
