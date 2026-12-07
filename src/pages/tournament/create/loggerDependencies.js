// Logger catalog format (from the API): {name: {name, dependencies: [name], provides: [name]}}.
// "provides" lists the logger and its parent loggers, since a subclass also satisfies a dependency.

const provides = (logger, loggerMap) => loggerMap[logger]?.provides ?? [logger];

const isSatisfied = (dependency, selected, loggerMap) =>
    selected.some((logger) => provides(logger, loggerMap).includes(dependency));

// Returns the unsatisfied dependencies as [{logger, dependency}] in the selection order.
export const missingDependencies = (selected, loggerMap) => {
    const missing = [];

    for (const logger of selected) {
        for (const dependency of loggerMap[logger]?.dependencies ?? []) {
            if (!isSatisfied(dependency, selected, loggerMap)) {
                missing.push({logger: logger, dependency: dependency});
            }
        }
    }

    return missing;
};

// Appends the missing dependencies, and their dependencies, to the selected loggers.
export const addDependencies = (selected, loggerMap) => {
    const result = [...selected];

    for (let i = 0; i < result.length; i++) {
        for (const dependency of loggerMap[result[i]]?.dependencies ?? []) {
            if (!isSatisfied(dependency, result, loggerMap)) {
                result.push(dependency);
            }
        }
    }

    return result;
};
