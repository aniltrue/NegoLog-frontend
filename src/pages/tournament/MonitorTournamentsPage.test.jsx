import {render, screen, fireEvent, waitFor, within, act} from "@testing-library/react";
import axios from "axios";
import MonitorTournamentsPage from "./MonitorTournamentsPage";


vi.mock("axios");


const tournament = (name, status, percentage = "50.00 %") => ({
    name, status, completed_percentage: percentage, estimated_remaining_time: "TBD", elapsed_time: "0:00:10",
    current: "", start_time: "TBD", last_update: "TBD", errorMessage: null, result_dir: "results/" + name,
    full_result_dir: "/negolog/results/" + name
});


const rowNames = () => screen.getAllByRole("row").slice(1).map((row) => within(row).getByRole("rowheader").textContent);


const stop = async (name) => {
    fireEvent.click(screen.getByText(name));
    fireEvent.click(screen.getByRole("button", {name: "Stop / Remove"}));
    fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", {name: "Stop / Remove"}));

    await waitFor(() => expect(axios.delete).toHaveBeenCalled());

    return JSON.parse(axios.delete.mock.calls[0][1].data);
};


afterEach(() => {
    vi.clearAllMocks();
    vi.useRealTimers();
});


test("the tournaments are listed by status, then by name, until a column is sorted", async () => {
    axios.get.mockResolvedValue({data: {error: false, tournaments: [tournament("b", "Finish", "100.00 %"),
        tournament("a10", "Active", "5.00 %"), tournament("a2", "Active", "40.00 %")]}});

    render(<MonitorTournamentsPage setPage={() => {}}/>);

    await screen.findByText("b");
    expect(rowNames()).toEqual(["a2", "a10", "b"]);

    fireEvent.click(screen.getByText("Progress"));
    expect(rowNames()).toEqual(["a10", "a2", "b"]);
});

test("stopping a running tournament keeps it as cancelled", async () => {
    axios.get.mockResolvedValue({data: {error: false, tournaments: [tournament("running", "Active")]}});
    axios.delete.mockResolvedValue({data: {error: false, stopping: true}});

    render(<MonitorTournamentsPage setPage={() => {}}/>);
    await screen.findByText("running");

    expect(await stop("running")).toEqual({path: "running"});
    expect(await screen.findByText(/Stop requested/)).toBeTruthy();
    expect(screen.getByText("Cancelled")).toBeTruthy();
});

test("removing a stopped tournament removes it from the list", async () => {
    axios.get.mockResolvedValue({data: {error: false, tournaments: [tournament("done", "Finish"), tournament("other", "Finish")]}});
    axios.delete.mockResolvedValue({data: {error: false, stopping: false}});

    render(<MonitorTournamentsPage setPage={() => {}}/>);
    await screen.findByText("done");

    await stop("done");

    expect(await screen.findByText("The selected tournament was stopped/removed successfully.")).toBeTruthy();
    expect(rowNames()).toEqual(["other"]);
});

test("an unreachable server is reported once, and polling goes on", async () => {
    vi.useFakeTimers();
    axios.get.mockRejectedValue({request: {}, message: "Network Error"});

    const message = "Cannot reach the NegoLog server. Check that it is still running.";

    render(<MonitorTournamentsPage setPage={() => {}}/>);
    await act(() => vi.advanceTimersByTimeAsync(0));

    expect(screen.getByText(message)).toBeTruthy();
    fireEvent.click(screen.getByText("Close"));
    await act(() => vi.advanceTimersByTimeAsync(5000 * 3));

    // The next failed polls do not open the message again
    expect(axios.get.mock.calls.length).toBeGreaterThan(2);
    expect(screen.queryByText(message)).toBeNull();

    // Once the server answers again, the list is shown
    axios.get.mockResolvedValue({data: {error: false, tournaments: [tournament("back", "Pending")]}});
    await act(() => vi.advanceTimersByTimeAsync(5000));

    expect(screen.getByText("back")).toBeTruthy();
});
