import {useState} from "react";
import Icon from "../../../components/Icon";
import HelpTip from "../../../components/HelpTip";
import {compareValues} from "../../../utils/lists";
import {DOMAIN_HELP} from "../../../help/texts";


// Filter of the domains without a namespace (null filters nothing).
export const NO_NAMESPACE = "";


// Whether the domain is in the namespace or in one of its sub-namespaces (e.g., "A/B" is in "A").
export const inNamespace = (domain, namespace) => {
    if (namespace === null) {
        return true;
    }

    const own = domain["Namespace"] ?? NO_NAMESPACE;

    return namespace === NO_NAMESPACE ? own === NO_NAMESPACE : own === namespace || own.startsWith(namespace + "/");
};


// All namespaces of the domains, including their parents (e.g., "A" and "A/B" for "A/B"), in tree order.
export const listNamespaces = (domains) => {
    const namespaces = new Set();

    for (const domain of domains ?? []) {
        const levels = (domain["Namespace"] ?? NO_NAMESPACE).split("/").filter((level) => level !== "");

        levels.forEach((_, index) => namespaces.add(levels.slice(0, index + 1).join("/")));
    }

    return [...namespaces].sort((a, b) => {
        const left = a.split("/"), right = b.split("/");

        for (let i = 0; i < Math.min(left.length, right.length); ++i) {
            if (left[i] !== right[i]) {
                return compareValues(left[i], right[i]);
            }
        }

        return left.length - right.length;
    });
};


// Domain names of the identifiers of a configuration, which are domain names or namespaces (e.g., "A/B").
export const expandIdentifiers = (identifiers, domains) => {
    const names = identifiers.flatMap((identifier) => {
        const namespace = String(identifier).replace(/^\/+|\/+$/g, "");

        if (domains.some((domain) => domain["RealName"] === String(identifier)) || namespace === NO_NAMESPACE) {
            return [String(identifier)];
        }

        const members = domains.filter((domain) => inNamespace(domain, namespace)).map((domain) => domain["RealName"]);

        return members.length > 0 ? members : [String(identifier)];  // Unknown ones are reported by the server
    });

    return [...new Set(names)];
};


/*
    Namespaces of the domains as a tree with a search. Clicking a namespace filters the domains to it and its
    sub-namespaces (onFilter receives null for all domains). onSelectNamespace(names, select) is optional; it adds a
    checkbox to each namespace to select or clear all its domains.
*/
const NamespaceTree = ({domains, filter, onFilter, selected = [], onSelectNamespace = null}) => {
    const [query, setQuery] = useState("");
    const [collapsed, setCollapsed] = useState([]);

    const namespaces = listNamespaces(domains);
    const search = query.trim().toLowerCase();

    // A namespace is listed if it or one of its sub-namespaces matches, and none of its parents is collapsed.
    const visible = namespaces.filter((namespace) =>
        (search === "" || namespaces.some((other) => (other === namespace || other.startsWith(namespace + "/")) &&
            other.toLowerCase().includes(search))) &&
        !collapsed.some((parent) => namespace.startsWith(parent + "/")));

    const members = (namespace) => (domains ?? []).filter((domain) => inNamespace(domain, namespace))
        .map((domain) => domain["RealName"]);

    const checkbox = (namespace, label) => {
        const names = members(namespace);
        const count = names.filter((name) => selected.includes(name)).length;
        const all = names.length > 0 && count === names.length;

        return (
            <input type="checkbox" className="form-check-input mt-0" aria-label={"Select " + label} checked={all}
                   ref={(element) => element && (element.indeterminate = count > 0 && !all)}
                   onClick={(e) => e.stopPropagation()} onChange={() => onSelectNamespace(names, !all)}/>
        );
    };

    const item = (namespace, label, depth = 0, icon = "folder2") => {
        const hasChildren = namespace !== null && namespace !== NO_NAMESPACE &&
            namespaces.some((other) => other.startsWith(namespace + "/"));
        const isCollapsed = collapsed.includes(namespace);

        return (
            <li key={namespace ?? "all"} role="treeitem" aria-selected={filter === namespace}
                className={"list-group-item list-group-item-action d-flex align-items-center gap-2 namespace-item" +
                    (filter === namespace ? " active" : "")}
                style={{paddingLeft: (0.75 + depth * 1.1) + "rem"}} onClick={() => onFilter(namespace)}>
                {onSelectNamespace && checkbox(namespace, label)}
                {hasChildren ?
                    <button type="button" className="btn btn-sm btn-link p-0 namespace-toggle"
                            aria-label={(isCollapsed ? "Expand " : "Collapse ") + label}
                            onClick={(e) => {
                                e.stopPropagation();
                                setCollapsed(isCollapsed ? collapsed.filter((other) => other !== namespace) :
                                    [...collapsed, namespace]);
                            }}>
                        <Icon name={isCollapsed ? "chevron-right" : "chevron-down"}/>
                    </button> :
                    <Icon name={icon}/>}
                <span className="flex-grow-1 text-truncate">{label}</span>
                <span className="badge rounded-pill text-bg-secondary">{members(namespace).length}</span>
            </li>
        );
    };

    const hasRoot = (domains ?? []).some((domain) => (domain["Namespace"] ?? NO_NAMESPACE) === NO_NAMESPACE);

    return (
        <div className="card h-100">
            <div className="card-header d-flex flex-wrap align-items-center gap-2">
                <span className="fw-semibold">Namespaces</span>
                <HelpTip help={DOMAIN_HELP.namespace} label="Namespaces"/>
                <div className="input-group input-group-sm">
                    <span className="input-group-text"><Icon name="search"/></span>
                    <input type="search" className="form-control" placeholder="Search namespaces"
                           aria-label="Search namespaces" value={query} onChange={(e) => setQuery(e.target.value)}/>
                </div>
            </div>
            <ul className="list-group list-group-flush namespace-tree" role="tree">
                {search === "" && item(null, "All domains", 0, "collection")}
                {search === "" && hasRoot && item(NO_NAMESPACE, "No namespace", 0, "dash-circle")}
                {visible.map((namespace) =>
                    item(namespace, namespace.split("/").pop(), namespace.split("/").length - 1))}
                {search !== "" && visible.length === 0 &&
                    <li className="list-group-item text-body-secondary small">No namespace matches the search.</li>}
            </ul>
        </div>
    );
};


export default NamespaceTree;
