import {render, screen, fireEvent} from "@testing-library/react";
import DomainTable, {countFilters, filterDomains, nextSortType, sortDomains} from "./DomainTable";
import {toggleItem} from "../../../utils/lists";


const domain = (RealName, extra = {}) => ({
    RealName, DomainName: "Domain" + RealName, DomainSize: 10, IssueValues: [2, 3],
    Opposition: "0.500", BalanceScore: "0.010", ...extra
});


const renderTable = (domains, props = {}) => render(
    <DomainTable domains={domains} selected={[]} onToggle={() => {}} sortType={[null, null]} onSort={() => {}}
                 {...props}/>);


test("sorting is natural for names and numeric for decimal strings", () => {
    const domains = [domain("10"), domain("2"), domain("1")];

    expect(sortDomains(domains, ["DomainName", "ASC"]).map((d) => d.RealName)).toEqual(["1", "2", "10"]);

    const scores = [domain("a", {Opposition: "0.5"}), domain("b", {Opposition: "0.12"})];

    expect(sortDomains(scores, ["Opposition", "ASC"]).map((d) => d.RealName)).toEqual(["b", "a"]);
    expect(sortDomains(scores, ["Opposition", "DESC"]).map((d) => d.RealName)).toEqual(["a", "b"]);
});

test("conflict level and balance values are shown and sortable; old domains show a dash", () => {
    const domains = [domain("a", {ConflictLevel: "0.700", BalanceValueA: "0.800", BalanceValueB: "0.600",
        BalanceSimilarity: "0.050"}), domain("b", {ConflictLevel: "0.200", BalanceValueA: "0.650"}), domain("old")];

    expect(sortDomains(domains, ["ConflictLevel", "ASC"]).map((d) => d.RealName)).toEqual(["old", "b", "a"]);
    expect(sortDomains(domains, ["BalanceValues", "DESC"]).map((d) => d.RealName)).toEqual(["a", "b", "old"]);

    renderTable(domains);

    expect(screen.getByText("0.700")).toBeTruthy();
    expect(screen.getByText("0.800 / 0.600")).toBeTruthy();
    expect(screen.getByText("0.650 / -")).toBeTruthy();
    expect(screen.getByText("- / -")).toBeTruthy();
});

test("sort type cycles ascending, descending, ascending", () => {
    expect(nextSortType([null, null], "Opposition")).toEqual(["Opposition", "ASC"]);
    expect(nextSortType(["Opposition", "ASC"], "Opposition")).toEqual(["Opposition", "DESC"]);
    expect(nextSortType(["Opposition", "DESC"], "Opposition")).toEqual(["Opposition", "ASC"]);
});

test("rows report the real domain name, even when sorted", () => {
    const onToggle = vi.fn();
    const domains = sortDomains([domain("BalancedHighOpp"), domain("0")], ["DomainName", "DESC"]);

    renderTable(domains, {selected: ["0"], onToggle, sortType: ["DomainName", "DESC"]});

    fireEvent.click(screen.getByText("DomainBalancedHighOpp"));

    expect(onToggle).toHaveBeenCalledWith("BalancedHighOpp");
    expect(toggleItem(["0"], "BalancedHighOpp")).toEqual(["0", "BalancedHighOpp"]);
    expect(toggleItem(["0"], "0")).toEqual([]);
});

test("an empty catalog shows a message instead of loading forever", () => {
    renderTable([]);

    expect(screen.getByText("No domain exists.")).toBeTruthy();
});

test("the search filters the rows and select all selects only the listed rows", () => {
    const onSelectAll = vi.fn();

    renderTable([domain("Holiday"), domain("Job")], {onSelectAll});

    fireEvent.change(screen.getByLabelText("Search domains"), {target: {value: "holi"}});

    expect(screen.getByText("DomainHoliday")).toBeTruthy();
    expect(screen.queryByText("DomainJob")).toBeNull();

    fireEvent.click(screen.getByLabelText("Select all"));

    expect(onSelectAll).toHaveBeenCalledWith(["Holiday"], true);
});


test("the description is the last column and is searched", () => {
    renderTable([domain("a", {Description: "No noise; small size"}), domain("b")]);

    const headers = screen.getAllByRole("columnheader");

    expect(headers[headers.length - 1].textContent).toContain("Description");
    expect(screen.queryByText("No noise; small size")).not.toBeNull();

    fireEvent.change(screen.getByLabelText("Search domains"), {target: {value: "no noise"}});

    expect(screen.queryByText("Domaina")).not.toBeNull();
    expect(screen.queryByText("Domainb")).toBeNull();
});


test("the namespace is shown and searched", () => {
    renderTable([domain("a", {Namespace: "Bundles/Small"}), domain("b")]);

    expect(screen.getByText("Bundles/Small")).toBeTruthy();

    fireEvent.change(screen.getByLabelText("Search domains"), {target: {value: "small"}});

    expect(screen.queryByText("Domaina")).not.toBeNull();
    expect(screen.queryByText("Domainb")).toBeNull();
});


test("numeric ranges filter domains; a bound removes domains without the value", () => {
    const domains = [domain("a", {Opposition: "0.100", BalanceScore: "-0.300", ConflictLevel: "0.700"}),
        domain("b", {Opposition: "0.400", BalanceScore: "0.050", ConflictLevel: "0.200", IssueValues: [2, 3, 4]}),
        domain("old", {Opposition: "0.500", BalanceScore: "0.000", ConflictLevel: "-"})];
    const names = (ranges) => filterDomains(domains, ranges).map((d) => d.RealName);

    expect(names({})).toEqual(["a", "b", "old"]);
    expect(names({Opposition: ["0.1", "0.4"]})).toEqual(["a", "b"]);
    expect(names({Opposition: ["", "0.1"]})).toEqual(["a"]);
    expect(names({AbsBalanceScore: ["0.2", ""]})).toEqual(["a"]);
    expect(names({BalanceScore: ["", "0"]})).toEqual(["a", "old"]);
    expect(names({ConflictLevel: ["0", ""]})).toEqual(["a", "b"]);
    expect(names({NumberOfIssues: ["3", "3"]})).toEqual(["b"]);
    expect(names({Opposition: ["0.1", ""], ConflictLevel: ["", "0.5"]})).toEqual(["b"]);
    expect(countFilters({Opposition: ["", ""], ConflictLevel: ["", "0.5"]})).toEqual(1);
});


test("the filter panel filters the rows, counts the filters and clears them", () => {
    renderTable([domain("a", {ConflictLevel: "0.700"}), domain("b", {ConflictLevel: "0.200"})]);

    fireEvent.click(screen.getByRole("button", {name: /Filters/}));
    fireEvent.change(screen.getByLabelText("Conflict Level minimum"), {target: {value: "0.5"}});

    expect(screen.queryByText("Domaina")).not.toBeNull();
    expect(screen.queryByText("Domainb")).toBeNull();
    expect(screen.getByRole("button", {name: /Filters \(1\)/})).toBeTruthy();
    expect(screen.getByText("1 shown")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", {name: /Clear filters/}));

    expect(screen.queryByText("Domainb")).not.toBeNull();
});


test("every value column has a header", () => {
    renderTable([domain("a")]);

    expect(screen.getAllByRole("columnheader").length).toEqual(screen.getAllByRole("row")[1].children.length);
});
