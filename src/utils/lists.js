const collator = new Intl.Collator(undefined, {numeric: true, sensitivity: "base"});


// Compare numbers numerically and other text naturally, so 0.5 sorts after 0.12 and "Domain2" before "Domain10".
export const compareValues = (a, b) => {
    const left = String(a).trim(), right = String(b).trim();

    if (left !== "" && right !== "" && Number.isFinite(Number(left)) && Number.isFinite(Number(right))) {
        return Number(left) - Number(right);
    }

    return collator.compare(left, right);
};


export const naturalSort = (items) => [...items].sort(compareValues);


export const toggleItem = (items, item) => items.includes(item) ? items.filter((other) => other !== item) : [...items, item];


// Add (select = true) or remove the given items, keeping the order of the others.
export const selectItems = (items, given, select) => select ? [...items, ...given.filter((item) => !items.includes(item))] :
    items.filter((item) => !given.includes(item));


// Last part of a dotted import path, e.g., "agents.HardHeaded.HardHeaded" -> "HardHeaded".
export const className = (path) => String(path).split(".").pop();


// File name of a path without its YAML extension.
export const fileName = (path) => String(path).split(/[/\\]/).pop().replace(/\.ya?ml$/, "");
