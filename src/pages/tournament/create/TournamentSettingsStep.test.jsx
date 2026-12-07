import {render, screen, fireEvent, waitFor} from "@testing-library/react";
import {Provider} from "react-redux";
import axios from "axios";
import store from "../../../store";
import TournamentSettingsPage from "./TournamentSettingsStep";


vi.mock("axios");


const SCHEMES = {
    RoundRobin: {name: "RoundRobin", description: "Each agent negotiates with each other agent."},
    OneVsAll: {name: "OneVsAll", description: "The first agent negotiates with each other agent."}
};

const CUSTOM = {error: false, class_name: "MyPairingScheme", path: "my_scheme.MyPairingScheme", name: "Mine",
    description: "My own scheme."};


const renderPage = async () => {
    axios.get.mockResolvedValue({data: {error: false, pairing_schemes: SCHEMES, default: "RoundRobin"}});

    render(<Provider store={store}><TournamentSettingsPage setPage={() => {}}/></Provider>);

    return await screen.findByLabelText("PairingScheme");
};


afterEach(() => vi.clearAllMocks());


test("max workers disables the number of workers and stores -1", async () => {
    await renderPage();

    const workers = screen.getByLabelText("NWorker");

    expect(workers.value).toBe("1");

    fireEvent.click(screen.getByLabelText("MaxWorker"));

    expect(workers.value).toBe("max");
    expect(workers.disabled).toBe(true);

    fireEvent.click(screen.getByText("Back"));

    expect(store.getState().config.n_worker).toBe(-1);
});


test("number of workers must be a nonzero integer", async () => {
    await renderPage();

    if (screen.getByLabelText("MaxWorker").checked) {  // The store is shared between the tests
        fireEvent.click(screen.getByLabelText("MaxWorker"));
    }

    fireEvent.change(screen.getByLabelText("NWorker"), {target: {value: "0"}});

    expect(screen.getByText("Value must be a nonzero integer.")).toBeTruthy();

    fireEvent.change(screen.getByLabelText("NWorker"), {target: {value: "-3"}});

    expect(screen.queryByText("Value must be a nonzero integer.")).toBeNull();
});


test("the pairing schemes are listed from the server with their descriptions", async () => {
    const select = await renderPage();

    expect([...select.options].map((option) => option.value)).toEqual(["RoundRobin", "OneVsAll", "__custom__"]);

    fireEvent.change(select, {target: {value: "OneVsAll"}});

    expect(screen.getByText("The first agent negotiates with each other agent.")).toBeTruthy();
});


test("a custom pairing scheme is checked by the server and stored by its import path", async () => {
    axios.post.mockResolvedValue({data: CUSTOM});

    fireEvent.change(await renderPage(), {target: {value: "__custom__"}});
    fireEvent.change(screen.getByLabelText("CustomPairingScheme"), {target: {value: "my_scheme.MyPairingScheme"}});
    fireEvent.click(screen.getByRole("button", {name: "Add"}));

    await screen.findByText("My own scheme.");

    expect(JSON.parse(axios.post.mock.calls[0][1])).toEqual({path: "my_scheme.MyPairingScheme"});
    expect(screen.getByLabelText("PairingScheme").value).toBe("my_scheme.MyPairingScheme");

    fireEvent.click(screen.getByText("Back"));

    expect(store.getState().config.pairing_scheme).toBe("my_scheme.MyPairingScheme");
});


test("a custom pairing scheme of the configuration is checked when the page opens", async () => {
    axios.post.mockResolvedValue({data: CUSTOM});

    await renderPage();  // The previous test stored the custom scheme

    await waitFor(() => expect(screen.getByLabelText("PairingScheme").value).toBe("my_scheme.MyPairingScheme"));
    expect(screen.getByText("My own scheme.")).toBeTruthy();

    fireEvent.change(screen.getByLabelText("PairingScheme"), {target: {value: "RoundRobin"}});
    fireEvent.click(screen.getByText("Back"));

    expect(store.getState().config.pairing_scheme).toBe("RoundRobin");
});


test("an invalid custom pairing scheme is reported and not added", async () => {
    axios.post.mockResolvedValue({data: {error: true, errorMessage: "Not a pairing scheme."}});

    fireEvent.change(await renderPage(), {target: {value: "__custom__"}});
    fireEvent.change(screen.getByLabelText("CustomPairingScheme"), {target: {value: "nenv.Preference"}});
    fireEvent.click(screen.getByRole("button", {name: "Add"}));

    expect(await screen.findByText("Not a pairing scheme.")).toBeTruthy();
    expect(screen.getByLabelText("PairingScheme").value).toBe("__custom__");
    expect([...screen.getByLabelText("PairingScheme").options].map((option) => option.value))
        .not.toContain("nenv.Preference");
});


test("learning shows the storage of the agents and is stored", async () => {
    await renderPage();

    const learning = screen.getByLabelText("Learning");

    expect(learning.value).toBe("false");
    expect(screen.queryByText(/agent_storage\//)).toBeNull();

    fireEvent.change(screen.getByLabelText("Name"), {target: {value: "Repeated"}});
    fireEvent.change(learning, {target: {value: "true"}});

    expect(screen.getByText("agent_storage/Repeated/<agent name>/")).toBeTruthy();

    fireEvent.click(screen.getByText("Back"));

    expect(store.getState().config.learning).toBe(true);
});
