import {render, screen, fireEvent, waitFor} from "@testing-library/react";
import {Provider} from "react-redux";
import axios from "axios";
import store from "../../store";
import {initialState, setConfig, updateBundle} from "../../store/configSlice";
import DomainBundlePage, {TournamentBundlePage} from "./DomainBundlePage";
import {PAGES} from "../index";

vi.mock("axios");


const renderPage = (setPage = vi.fn()) => render(<Provider store={store}><DomainBundlePage setPage={setPage}/></Provider>);

const change = (label, value) => fireEvent.change(screen.getByLabelText(label), {target: {value}});

const generate = () => screen.getByRole("button", {name: /^Generate$/});


test("the bundle is sent with the keys of its YAML file", async () => {
    axios.post.mockResolvedValue({data: {error: false, domains: [], failed: []}});

    renderPage();

    change("Prefix", "Web");
    fireEvent.click(screen.getAllByText("Add Range")[0]);  // Size ranges
    change("Size 2 Min", "1000");
    change("Size 2 Max", "10000");
    fireEvent.click(generate());

    await waitFor(() => expect(axios.post).toHaveBeenCalled());

    expect(axios.post.mock.calls[0][0]).toBe("/api/domains/bundle");
    expect(JSON.parse(axios.post.mock.calls[0][1])).toMatchObject({
        prefix: "Web", namespace: null, size_ranges: [[1, 100000], [1000, 10000]], opposition_ranges: [[0, 1]],
        balance_ranges: [[0, 0.05]], utility_ranges: [null], repeat: 1, max_try: 3, seed: null,
        settings: {MinIssues: 3, MaxIssues: 6, MinValues: 3, MaxValues: 6, ReservationProfileA: null,
            ReservationProfileB: null, ApplyNoise: true, MaxSamples: 1000}
    });
});


test("the number of domains is the product of the rows and repeat", () => {
    renderPage();

    expect(screen.getByText("1 / 100 domains")).toBeTruthy();

    fireEvent.click(screen.getAllByText("Add Range")[0]);  // Size ranges
    fireEvent.click(screen.getAllByText("Add Range")[1]);  // Opposition ranges
    change("Repeat", "3");

    expect(screen.getByText("12 / 100 domains")).toBeTruthy();

    fireEvent.click(screen.getByLabelText("Remove Opposition 2"));

    expect(screen.getByText("6 / 100 domains")).toBeTruthy();
    expect(screen.getByLabelText("Remove Opposition 1").disabled).toBe(true);  // The last row is kept

    change("Repeat", "60");

    expect(generate().disabled).toBe(true);  // More than 100 domains
});


test("invalid rows disable the generation", () => {
    renderPage();

    change("Opposition 1 Min", "0.8");
    change("Opposition 1 Max", "0.2");

    expect(screen.getByText("Min. value must be lower")).toBeTruthy();
    expect(generate().disabled).toBe(true);

    change("Opposition 1 Max", "0.9");
    expect(generate().disabled).toBe(false);  // An empty utility range is no rescaling

    change("Utility 1 Min", "0.5");

    expect(generate().disabled).toBe(true);  // Both bounds or none

    change("Utility 1 Max", "0.5");

    expect(generate().disabled).toBe(true);  // The utility range needs a lower minimum

    change("Utility 1 Max", "1");

    expect(generate().disabled).toBe(false);

    change("Size 1 Min", "0");

    expect(generate().disabled).toBe(true);

    change("Size 1 Min", "1");
    change("Issues Max", "27");

    expect(generate().disabled).toBe(true);
});


test("the skipped domains are reported", async () => {
    axios.post.mockResolvedValue({data: {error: false, domains: [{RealName: "Web1"}], failed: ["Web2"]}});

    renderPage();

    fireEvent.click(generate());

    expect(await screen.findByText("Web2")).toBeTruthy();
    expect(screen.getByText(/1 of 2 domains are generated/)).toBeTruthy();
});


describe("in a tournament", () => {
    const renderTournament = (setPage = vi.fn()) =>
        render(<Provider store={store}><TournamentBundlePage setPage={setPage}/></Provider>);

    beforeEach(() => {
        store.dispatch(setConfig({...initialState, domains: ["1"]}));
        axios.post.mockClear();
    });

    test("the bundle is added to the configuration instead of being generated", () => {
        const setPage = vi.fn();

        renderTournament(setPage);

        change("Prefix", "Tour");
        change("Repeat", "2");
        fireEvent.click(screen.getByRole("button", {name: /Next/}));

        expect(axios.post).not.toHaveBeenCalled();
        expect(setPage).toHaveBeenCalledWith(PAGES.LOGGERS);

        const config = store.getState().config;

        expect(config.domains).toEqual([]);
        expect(config.bundle).toMatchObject({prefix: "Tour", size_ranges: [[1, 100000]], repeat: 2});
        expect(config.bundle).not.toHaveProperty("namespace");  // The namespace of the tournament name
    });

    test("the bundle of the configuration is edited, and cancel keeps it", () => {
        const bundle = {prefix: "Old", size_ranges: [[0, 32], [33, 64]], seed: 5, settings: {MaxSamples: 10, MaxIssues: 4}};
        const setPage = vi.fn();

        store.dispatch(updateBundle(bundle));
        renderTournament(setPage);

        expect(screen.getByLabelText("Prefix").value).toBe("Old");
        expect(screen.getByLabelText("Size 2 Max").value).toBe("64");
        expect(screen.getByLabelText("Issues Max").value).toBe("4");
        expect(screen.getByLabelText("MaxSamples").value).toBe("10");
        expect(screen.getByLabelText("Seed").value).toBe("5");

        change("Prefix", "New");
        fireEvent.click(screen.getByRole("button", {name: /Cancel/}));

        expect(setPage).toHaveBeenCalledWith(PAGES.DOMAINS);
        expect(store.getState().config.bundle).toEqual(bundle);
    });
});
