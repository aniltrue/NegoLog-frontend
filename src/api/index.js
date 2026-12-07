import {request} from "./client";


// Components (agents, opponent models, loggers, pairing schemes)

export const fetchAgents = () => request("get", "/api/agents");

export const checkAgent = (path) => request("post", "/api/agents/check", {path});

export const fetchOpponentModels = () => request("get", "/api/opponent-models");

export const checkOpponentModel = (path) => request("post", "/api/opponent-models/check", {path});

export const fetchLoggers = () => request("get", "/api/loggers");

export const checkLogger = (path) => request("post", "/api/loggers/check", {path});

export const fetchPairingSchemes = () => request("get", "/api/pairing-schemes");

export const checkPairingScheme = (path) => request("post", "/api/pairing-schemes/check", {path});


// Tournament configurations and runs

export const fetchTournamentConfigurations = () => request("get", "/api/configurations");

export const createTournamentConfiguration = (config) => request("post", "/api/configurations", {config});

export const removeTournamentConfiguration = (name) => request("delete", "/api/configurations", {name});

export const fetchTournaments = () => request("get", "/api/tournaments");

export const startTournament = (path, mode = "run") =>
    request("post", "/api/tournaments", {path, continue: mode === "continue", replay: mode === "replay"});

export const stopTournament = (path) => request("delete", "/api/tournaments", {path});


// Domains (identified by their catalog names, e.g., "Holiday" for "domains/Human/domainHoliday", unique in all namespaces)

const domainUrl = (name) => "/api/domains/" + encodeURIComponent(name);

export const fetchDomains = () => request("get", "/api/domains");

// The namespace is null for a domain directly in domains/.
export const createDomain = (name, numberOfIssues, numberOfValuesPerIssue, namespace = null) =>
    request("post", "/api/domains", {name, namespace, numberOfIssues, numberOfValuesPerIssue});

export const generateDomains = (constraints) => request("post", "/api/domains/generate", constraints);

// The bundle has the same keys as its YAML file (e.g., opposition_ranges); it returns the generated and failed domains.
export const generateBundle = (bundle) => request("post", "/api/domains/bundle", bundle);

export const removeDomains = (domainNames) => request("delete", "/api/domains", {domainNames});

export const fetchProfiles = (name) => request("get", domainUrl(name) + "/profiles");

// The reservation bid of the domain is shared by both profiles; null for no reservation bid.
export const previewDomain = (name, profileA, profileB, reservationBid = null) =>
    request("post", domainUrl(name) + "/preview", {profileA, profileB, reservationBid});

export const saveDomain = (name, profileA, profileB, reservationBid = null) =>
    request("put", domainUrl(name), {profileA, profileB, reservationBid});

// The picture is drawn by the server; the version only forces the browser to reload it after an update.
export const bidSpaceUrl = (name, version = 0) => domainUrl(name) + "/bid-space" + (version > 0 ? "?v=" + version : "");


// Others

export const openFolder = (path) => request("post", "/api/folders/open", {path});
