import {render, screen, fireEvent, waitFor} from "@testing-library/react";
import {Provider} from "react-redux";
import axios from "axios";
import store from "../../store";
import RunTournamentsPage from "./RunTournamentsPage";


vi.mock("axios");


const setting = (name, resumable, replayable) => ({
    name: "tournament_configurations/" + name + ".yaml", agents: ["BoulwareAgent"], domains: ["0"], loggers: [],
    estimators: [], deadline_time: null, deadline_round: 10, self_negotiation: false, repeat: 1,
    result_dir: "results/" + name, seed: null, shuffle: false, drawing_format: "plotly", log_format: "CSV", n_worker: 4, resumable,
    replayable
});


const renderPage = async (settings) => {
    axios.get.mockResolvedValue({data: {error: false, settings, invalidSettings: []}});
    axios.post.mockResolvedValue({data: {error: false}});

    render(<Provider store={store}><RunTournamentsPage setPage={() => {}}/></Provider>);

    await screen.findByText(settings[0].name.replace("tournament_configurations/", "").replace(".yaml", ""));
};


const startWith = async (configName, buttonName) => {
    fireEvent.click(screen.getByText(configName));
    fireEvent.click(screen.getByRole("button", {name: buttonName}));

    await waitFor(() => expect(axios.post).toHaveBeenCalled());

    return JSON.parse(axios.post.mock.calls[0][1]);
};


afterEach(() => vi.clearAllMocks());


test.each([
    ["Continue", {continue: true, replay: false}, "The selected configuration continues from its previous results."],
    ["Replay", {continue: false, replay: true}, "The replay of the selected configuration has started."],
    ["Run", {continue: false, replay: false}, "The selected configuration has started."]
])("%s starts the tournament with the corresponding options", async (buttonName, options, message) => {
    await renderPage([setting("previous", true, true)]);

    expect(await startWith("previous", buttonName)).toEqual({path: "tournament_configurations/previous.yaml", ...options});
    expect(await screen.findByText(message)).toBeTruthy();
});

test("continue and replay are disabled without previous results", async () => {
    await renderPage([setting("fresh", false, false)]);

    fireEvent.click(screen.getByText("fresh"));

    expect(screen.getByRole("button", {name: "Continue"}).disabled).toBe(true);
    expect(screen.getByRole("button", {name: "Replay"}).disabled).toBe(true);
    expect(screen.getByRole("button", {name: "Run"}).disabled).toBe(false);
    expect(screen.queryByText("Previous results")).toBeNull();
});

test("replay is available with session logs even without the tournament log", async () => {
    await renderPage([setting("logs", false, true)]);

    fireEvent.click(screen.getByText("logs"));

    expect(screen.getByRole("button", {name: "Continue"}).disabled).toBe(true);
    expect(screen.getByRole("button", {name: "Replay"}).disabled).toBe(false);
    expect(screen.getByText("Previous results")).toBeTruthy();
});

test("selected setting shows its log format", async () => {
    await renderPage([setting("formatted", false, false)]);

    fireEvent.click(screen.getByText("formatted"));

    expect(screen.getByText("Log Format")).toBeTruthy();
    expect(screen.getByText("Parallel Workers")).toBeTruthy();
    expect(screen.getByText("CSV")).toBeTruthy();
});

test("all threads except one are shown as max workers", async () => {
    await renderPage([{...setting("parallel", false, false), n_worker: -1}]);

    fireEvent.click(screen.getByText("parallel"));

    expect(screen.getByText("Parallel Workers")).toBeTruthy();
    expect(screen.getByText("max")).toBeTruthy();
});

test.each([[true, "Yes"], [false, "No"], [undefined, "No"]])("learning %s is shown as %s", async (learning, shown) => {
    await renderPage([{...setting("learning", false, false), learning}]);

    fireEvent.click(screen.getByText("learning"));

    expect(screen.getByText("Learning").nextSibling.textContent).toBe(shown);
});
