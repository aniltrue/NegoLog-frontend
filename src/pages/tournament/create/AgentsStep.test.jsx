import {render, screen, fireEvent, waitFor} from "@testing-library/react";
import {Provider} from "react-redux";
import axios from "axios";
import store from "../../../store";
import {updateAgents} from "../../../store/configSlice";
import AgentsStep from "./AgentsStep";
import {PAGES} from "../../index";


vi.mock("axios");


const catalog = {
    BoulwareAgent: "agents.time_based.BoulwareAgent",
    ConcederAgent: "agents.time_based.ConcederAgent",
    HardHeaded: "agents.HardHeaded.HardHeaded"
};


const renderPage = async (agents = []) => {
    store.dispatch(updateAgents(agents));
    axios.get.mockResolvedValue({data: {error: false, agents: catalog, descriptions: {}}});
    const setPage = vi.fn();

    render(<Provider store={store}><AgentsStep setPage={setPage}/></Provider>);

    await waitFor(() => expect(screen.getByRole("button", {name: "Next"}).disabled).toBe(false));

    return setPage;
};


const addPath = async (path) => {
    fireEvent.change(screen.getByLabelText("AgentPath"), {target: {value: path}});
    fireEvent.click(screen.getByRole("button", {name: "Add"}));

    await waitFor(() => expect(screen.getByLabelText("AgentPath").value).toBe(""));
};


afterEach(() => vi.clearAllMocks());


test("the agents of a configuration are selected by class name, import path or custom path", async () => {
    const setPage = await renderPage(["BoulwareAgent", "agents.HardHeaded.HardHeaded", "my_agents.mine.MyAgent"]);

    fireEvent.click(screen.getByRole("button", {name: "Next"}));

    // The configuration stores the import paths; the selected agents are no longer in the pool
    expect(store.getState().config.agents)
        .toEqual(["agents.time_based.BoulwareAgent", "agents.HardHeaded.HardHeaded", "my_agents.mine.MyAgent"]);
    expect(screen.getAllByText("BoulwareAgent")).toHaveLength(1);
    expect(setPage).toHaveBeenCalledWith(PAGES.DOMAINS);
});

test("a custom agent is checked by the server, and a taken class name keeps its full path", async () => {
    await renderPage(["ConcederAgent"]);
    axios.post.mockResolvedValue({data: {error: false, class_name: "BoulwareAgent", path: "my_agents.b.BoulwareAgent",
        description: "**Mine**: My Boulware."}});

    await addPath("my_agents.b.BoulwareAgent");

    expect(JSON.parse(axios.post.mock.calls[0][1])).toEqual({path: "my_agents.b.BoulwareAgent"});
    expect(screen.getByText("my_agents.b.BoulwareAgent")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", {name: "Next"}));

    expect(store.getState().config.agents).toEqual(["agents.time_based.ConcederAgent", "my_agents.b.BoulwareAgent"]);
});

test("an invalid or repeated custom agent is reported and not added", async () => {
    await renderPage(["ConcederAgent"]);
    axios.post.mockResolvedValue({data: {error: true, errorMessage: "No agent class in my_agents.none."}});

    fireEvent.change(screen.getByLabelText("AgentPath"), {target: {value: "my_agents.none.Agent"}});
    fireEvent.click(screen.getByRole("button", {name: "Add"}));

    expect(await screen.findByText("No agent class in my_agents.none.")).toBeTruthy();
    fireEvent.click(screen.getByText("Close"));
    await waitFor(() => expect(screen.queryByText("No agent class in my_agents.none.")).toBeNull());

    fireEvent.change(screen.getByLabelText("AgentPath"), {target: {value: "agents.time_based.ConcederAgent"}});
    fireEvent.click(screen.getByRole("button", {name: "Add"}));

    expect(await screen.findByText("The agent is already in the list.")).toBeTruthy();
    expect(axios.post).toHaveBeenCalledTimes(1);
});

test("at least two agents are needed", async () => {
    const setPage = await renderPage(["ConcederAgent"]);

    fireEvent.click(screen.getByRole("button", {name: "Next"}));

    expect(await screen.findByText("You must select at least two agents.")).toBeTruthy();
    expect(setPage).not.toHaveBeenCalled();
});
