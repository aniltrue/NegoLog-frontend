import axios from "axios";
import {describeError, request} from "./client";
import {startTournament, stopTournament} from "./index";


vi.mock("axios");


afterEach(() => vi.clearAllMocks());


describe("describeError", () => {
    test("the message of the server is shown as it is", () => {
        expect(describeError({response: {status: 400, data: {error: true, errorMessage: "Unknown tournament."}}}))
            .toBe("Unknown tournament.");
    });

    test("a server error without a message reports its status", () => {
        expect(describeError({response: {status: 500, data: "<html>Internal Server Error</html>"}}))
            .toBe("The server returned an error (500).");
    });

    test("an unanswered request means the server is not reachable", () => {
        expect(describeError({request: {}, message: "Network Error"}))
            .toBe("Cannot reach the NegoLog server. Check that it is still running.");
    });

    test("any other failure is described by its message", () => {
        expect(describeError(new Error("Broken"))).toBe("Broken");
        expect(describeError("Broken")).toBe("Broken");
    });
});


describe("request", () => {
    test("resolves to the response data", async () => {
        axios.get.mockResolvedValue({data: {error: false, agents: {}}});

        expect(await request("get", "/api/agents")).toEqual({error: false, agents: {}});
    });

    test("never throws: a failure resolves to an error response", async () => {
        axios.post.mockRejectedValue({response: {status: 400, data: {error: true, errorMessage: "Invalid path."}}});

        expect(await request("post", "/api/agents/check", {path: "x"})).toEqual({error: true, errorMessage: "Invalid path."});
    });

    test("the body is sent as JSON, also for a delete request", async () => {
        axios.post.mockResolvedValue({data: {error: false}});
        axios.delete.mockResolvedValue({data: {error: false, stopping: true}});

        await startTournament("tournament_configurations/a.yaml", "replay");
        await stopTournament("tournament_configurations/a.yaml");

        expect(axios.post).toHaveBeenCalledWith("/api/tournaments",
            JSON.stringify({path: "tournament_configurations/a.yaml", continue: false, replay: true}),
            {headers: {"Content-Type": "application/json"}});
        expect(axios.delete).toHaveBeenCalledWith("/api/tournaments", {
            data: JSON.stringify({path: "tournament_configurations/a.yaml"}),
            headers: {"Content-Type": "application/json"}
        });
    });
});
