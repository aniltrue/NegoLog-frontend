import {render, screen, fireEvent, waitFor, within} from "@testing-library/react";
import {Provider} from "react-redux";
import axios from "axios";
import store from "../../../store";
import {updateLoggers} from "../../../store/configSlice";
import LoggersPage from "./LoggersStep";
import {addDependencies, missingDependencies} from "./loggerDependencies";


vi.mock("axios");


const logger = (name, dependencies = [], provides = [name]) => ({name, dependencies, provides});

const catalog = {
    BidSpaceLogger: logger("BidSpaceLogger"),
    FinalGraphsLogger: logger("FinalGraphsLogger", ["BidSpaceLogger"]),
    DomainGraphsLogger: logger("DomainGraphsLogger", ["BidSpaceLogger"], ["DomainGraphsLogger", "FinalGraphsLogger"]),
    MoveAnalyzeLogger: logger("MoveAnalyzeLogger"),
    EstimatedMoveLogger: logger("EstimatedMoveLogger", ["MoveAnalyzeLogger"]),
    Chained: logger("Chained", ["FinalGraphsLogger"])
};


describe("logger dependencies", () => {
    test("adds the dependencies recursively", () => {
        expect(addDependencies(["Chained"], catalog)).toEqual(["Chained", "FinalGraphsLogger", "BidSpaceLogger"]);
    });

    test("a subclass satisfies a dependency", () => {
        expect(addDependencies(["Chained", "DomainGraphsLogger"], catalog))
            .toEqual(["Chained", "DomainGraphsLogger", "BidSpaceLogger"]);
        expect(missingDependencies(["Chained", "DomainGraphsLogger", "BidSpaceLogger"], catalog)).toEqual([]);
    });

    test("lists the missing dependencies", () => {
        expect(missingDependencies(["FinalGraphsLogger", "EstimatedMoveLogger", "MoveAnalyzeLogger"], catalog))
            .toEqual([{logger: "FinalGraphsLogger", dependency: "BidSpaceLogger"}]);
    });
});


describe("LoggersPage", () => {
    const setPage = vi.fn();

    const renderPage = async (loggers = []) => {
        store.dispatch(updateLoggers(loggers));
        axios.get.mockResolvedValue({data: {error: false, loggers: catalog}});

        render(<Provider store={store}><LoggersPage setPage={setPage}/></Provider>);

        await waitFor(() => expect(screen.getByRole("button", {name: "Next"}).disabled).toBe(false));
    };

    const selectedNames = () => store.getState().config.loggers;

    afterEach(() => vi.clearAllMocks());

    test("adding a logger adds its dependencies", async () => {
        await renderPage();

        fireEvent.doubleClick(screen.getByText("EstimatedMoveLogger"));
        fireEvent.click(screen.getByRole("button", {name: "Next"}));

        expect(selectedNames()).toEqual(["EstimatedMoveLogger", "MoveAnalyzeLogger"]);
        expect(setPage).toHaveBeenCalledWith("OPPONENT_MODELS");
    });

    test("removing a dependency warns and blocks Next until it is added back", async () => {
        await renderPage(["FinalGraphsLogger", "BidSpaceLogger"]);

        fireEvent.doubleClick(screen.getByText("BidSpaceLogger"));
        expect(screen.getByRole("alert").textContent).toContain("FinalGraphsLogger requires BidSpaceLogger");

        fireEvent.click(screen.getByRole("button", {name: "Next"}));
        const modal = await screen.findByRole("dialog");
        expect(modal.textContent).toContain("Missing Dependencies");
        expect(setPage).not.toHaveBeenCalled();

        fireEvent.click(within(modal).getByRole("button", {name: "Add Missing Dependencies"}));
        await waitFor(() => expect(screen.queryByRole("alert")).toBeNull());

        fireEvent.click(screen.getByRole("button", {name: "Next"}));
        expect(selectedNames()).toEqual(["FinalGraphsLogger", "BidSpaceLogger"]);
        expect(setPage).toHaveBeenCalledWith("OPPONENT_MODELS");
    });

    test("a custom logger is added with its dependencies from the check response", async () => {
        await renderPage();
        axios.post.mockResolvedValue({data: {error: false, class_name: "Custom", path: "my.Custom",
            loggers: {"my.Custom": logger("Custom", ["BidSpaceLogger"]), BidSpaceLogger: catalog.BidSpaceLogger}}});

        fireEvent.change(screen.getByLabelText("LoggerPath"), {target: {value: "my.Custom"}});
        fireEvent.click(screen.getByRole("button", {name: "Add"}));
        await screen.findByText("Custom");

        fireEvent.click(screen.getByRole("button", {name: "Next"}));
        expect(selectedNames()).toEqual(["my.Custom", "BidSpaceLogger"]);
    });
});
