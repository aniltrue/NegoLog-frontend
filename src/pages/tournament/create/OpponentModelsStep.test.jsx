import {render, screen, fireEvent} from "@testing-library/react";
import {Provider} from "react-redux";
import axios from "axios";
import store from "../../../store";
import {updateOpponentModels} from "../../../store/configSlice";
import OpponentModelsStep from "./OpponentModelsStep";


vi.mock("axios");


test("the opponent models are listed from the server, without the selected ones", async () => {
    store.dispatch(updateOpponentModels(["BayesianOpponentModel"]));
    axios.get.mockResolvedValue({data: {error: false, opponent_models: {
        BayesianOpponentModel: {name: "BayesianOpponentModel", description: "Bayes."},
        NewOpponentModel: {name: "NewOpponentModel", description: "**New model**: A new one. [Someone2026]_"}
    }}});
    const setPage = vi.fn();

    render(<Provider store={store}><OpponentModelsStep setPage={setPage}/></Provider>);

    fireEvent.doubleClick(await screen.findByText("NewOpponentModel"));
    expect(screen.getAllByText("BayesianOpponentModel")).toHaveLength(1);

    // Tooltips come from the docstrings served by the API, also for a model added by a user
    fireEvent.mouseOver(screen.getByLabelText("Help: NewOpponentModel"));
    expect(await screen.findByText("New model")).toBeTruthy();
    expect(await screen.findByText("A new one.")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", {name: "Next"}));

    expect(store.getState().config.estimators).toEqual(["BayesianOpponentModel", "NewOpponentModel"]);
});
