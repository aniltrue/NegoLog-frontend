import {render, screen, fireEvent} from "@testing-library/react";
import NamespaceTree, {expandIdentifiers, inNamespace, listNamespaces, NO_NAMESPACE} from "./NamespaceTree";


const domain = (RealName, Namespace = null) => ({RealName, DomainName: "Domain" + RealName, Namespace});

const DOMAINS = [domain("0"), domain("1", "A"), domain("2", "A/B"), domain("3", "A/B"), domain("4", "C")];


test("a namespace includes its sub-namespaces, and the parents are listed in tree order", () => {
    expect(DOMAINS.filter((d) => inNamespace(d, "A")).map((d) => d.RealName)).toEqual(["1", "2", "3"]);
    expect(DOMAINS.filter((d) => inNamespace(d, "A/B")).map((d) => d.RealName)).toEqual(["2", "3"]);
    expect(DOMAINS.filter((d) => inNamespace(d, NO_NAMESPACE)).map((d) => d.RealName)).toEqual(["0"]);
    expect(DOMAINS.filter((d) => inNamespace(d, null))).toHaveLength(5);
    expect(inNamespace(domain("5", "AB"), "A")).toBe(false);

    expect(listNamespaces([domain("x", "Z/Y"), ...DOMAINS])).toEqual(["A", "A/B", "C", "Z", "Z/Y"]);
    expect(listNamespaces(null)).toEqual([]);
});

test("the identifiers of a configuration are expanded into domain names", () => {
    expect(expandIdentifiers(["4", "A", "2"], DOMAINS)).toEqual(["4", "1", "2", "3"]);
    expect(expandIdentifiers(["/A/B/", "unknown"], DOMAINS)).toEqual(["2", "3", "unknown"]);
});

test("clicking a namespace filters, and its checkbox selects all its domains", () => {
    const onFilter = vi.fn(), onSelectNamespace = vi.fn();

    render(<NamespaceTree domains={DOMAINS} filter={null} onFilter={onFilter} selected={["2"]}
                          onSelectNamespace={onSelectNamespace}/>);

    fireEvent.click(screen.getByText("B"));

    expect(onFilter).toHaveBeenCalledWith("A/B");

    const checkbox = screen.getByLabelText("Select A");

    expect(checkbox.checked).toBe(false);
    expect(checkbox.indeterminate).toBe(true);

    fireEvent.click(checkbox);

    expect(onSelectNamespace).toHaveBeenCalledWith(["1", "2", "3"], true);
    expect(onFilter).toHaveBeenCalledTimes(1);  // The checkbox does not filter
});

test("the search and the collapse hide the other namespaces", () => {
    render(<NamespaceTree domains={DOMAINS} filter={null} onFilter={() => {}}/>);

    expect(screen.queryByLabelText(/Select/)).toBeNull();  // Without selection

    fireEvent.click(screen.getByLabelText("Collapse A"));

    expect(screen.queryByText("B")).toBeNull();

    fireEvent.click(screen.getByLabelText("Expand A"));
    fireEvent.change(screen.getByLabelText("Search namespaces"), {target: {value: "b"}});

    expect(screen.getByText("A")).toBeTruthy();  // Parent of the match
    expect(screen.getByText("B")).toBeTruthy();
    expect(screen.queryByText("C")).toBeNull();
    expect(screen.queryByText("All domains")).toBeNull();
});
