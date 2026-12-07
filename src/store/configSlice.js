import {createSlice} from "@reduxjs/toolkit";


// Tournament configuration that is built step by step in the "Create Tournament" pages.
export const initialState = {
    name: "",
    deadline_time: null,
    deadline_round: null,
    agents: [],
    domains: [],
    bundle: null,   // Domain bundle generated when the tournament starts, instead of the domains
    loggers: [],
    estimators: [],

    pairing_scheme: "RoundRobin",
    self_negotiation: false,
    repeat: 1,
    learning: false,
    result_dir: "results/",
    seed: 1234,
    shuffle: false,
    drawing_format: "plotly",
    log_format: "Parquet",
    n_worker: 1
};

const SETTINGS = ["name", "deadline_time", "deadline_round", "pairing_scheme", "self_negotiation", "repeat", "learning",
    "result_dir", "seed", "shuffle", "drawing_format", "log_format", "n_worker"];

// Older configurations may not have these settings, so they fall back to their defaults.
const DEFAULTED_SETTINGS = ["pairing_scheme", "learning", "log_format", "n_worker"];

const pickSettings = (payload) => Object.fromEntries(SETTINGS.map((key) =>
    [key, DEFAULTED_SETTINGS.includes(key) ? payload[key] ?? initialState[key] : payload[key]]));


const configSlice = createSlice({
    name: "config",
    initialState,
    reducers: {
        updateAgents: (state, action) => ({...state, agents: [...action.payload]}),
        updateOpponentModels: (state, action) => ({...state, estimators: [...action.payload]}),
        updateLoggers: (state, action) => ({...state, loggers: [...action.payload]}),
        updateDomains: (state, action) => ({...state, domains: [...action.payload]}),
        updateBundle: (state, action) => ({...state, bundle: action.payload}),
        updateSettings: (state, action) => ({...state, ...pickSettings(action.payload)}),
        setConfig: (state, action) => ({
            agents: action.payload.agents,
            estimators: action.payload.estimators,
            loggers: action.payload.loggers,
            domains: action.payload.domains,
            bundle: action.payload.bundle ?? null,
            ...pickSettings(action.payload)
        })
    }
});

export const {updateAgents, updateOpponentModels, updateLoggers, updateDomains, updateBundle, updateSettings,
    setConfig} = configSlice.actions;

export default configSlice.reducer;
