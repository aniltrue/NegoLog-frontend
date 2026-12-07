import {className, compareValues, fileName, naturalSort, selectItems, toggleItem} from "./lists";


test("numbers sort numerically and names naturally", () => {
    expect(naturalSort(["Domain10", "Domain2", "domain1"])).toEqual(["domain1", "Domain2", "Domain10"]);
    expect(naturalSort(["0.5", "0.12", "-1"])).toEqual(["-1", "0.12", "0.5"]);
    expect(compareValues("", "0")).toBeLessThan(0);
});

test("selecting keeps the order of the others and adds no duplicates", () => {
    expect(selectItems(["a", "b"], ["c", "a"], true)).toEqual(["a", "b", "c"]);
    expect(selectItems(["a", "b", "c"], ["b"], false)).toEqual(["a", "c"]);
    expect(toggleItem(["a", "b"], "a")).toEqual(["b"]);
    expect(toggleItem(["b"], "a")).toEqual(["b", "a"]);
});

test("class and file names are taken from import paths and file paths", () => {
    expect(className("agents.HardHeaded.HardHeaded")).toBe("HardHeaded");
    expect(className("MyAgent")).toBe("MyAgent");
    expect(fileName("tournament_configurations\\sub/quickstart.yaml")).toBe("quickstart");
    expect(fileName("a/b.yml")).toBe("b");
});
