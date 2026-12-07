import configReducer, {initialState, setConfig, updateSettings} from "./configSlice";


test("defaults of the optional settings", () => {
    expect(initialState.log_format).toBe("Parquet");
    expect(initialState.n_worker).toBe(1);
    expect(initialState.pairing_scheme).toBe("RoundRobin");
    expect(initialState.learning).toBe(false);
});

describe.each([["updateSettings", updateSettings], ["setConfig", setConfig]])("%s", (name, action) => {
    test("keeps the given settings", () => {
        const state = configReducer(initialState, action({log_format: "Excel", n_worker: -1, pairing_scheme: "OneVsAll",
            learning: true}));

        expect(state.learning).toBe(true);
        expect(state.log_format).toBe("Excel");
        expect(state.n_worker).toBe(-1);
        expect(state.pairing_scheme).toBe("OneVsAll");
    });

    test("falls back to the defaults of the optional settings", () => {
        const state = configReducer(initialState, action({}));

        expect(state.learning).toBe(false);
        expect(state.log_format).toBe("Parquet");
        expect(state.n_worker).toBe(1);
        expect(state.pairing_scheme).toBe("RoundRobin");
    });
});

test("updateSettings keeps the selected components", () => {
    const state = configReducer({...initialState, agents: ["BoulwareAgent"]}, updateSettings({name: "Test"}));

    expect(state.agents).toEqual(["BoulwareAgent"]);
    expect(state.name).toBe("Test");
});


test("setConfig keeps the domain bundle, or has none", () => {
    const bundle = {prefix: "Tour", sizes: [100]};

    expect(configReducer(initialState, setConfig({bundle})).bundle).toEqual(bundle);
    expect(configReducer(initialState, setConfig({domains: ["1"]})).bundle).toBeNull();
});
