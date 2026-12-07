import {render, screen, fireEvent, waitFor} from "@testing-library/react";
import {Provider} from "react-redux";
import axios from "axios";
import store from "../../store";
import ManualDomainPage from "./ManualDomainPage";

vi.mock("axios");


const type = (placeholderOrLabel, value, index = 0) => {
    fireEvent.change(screen.getAllByPlaceholderText(placeholderOrLabel)[index], {target: {value}});
};


test("every issue needs a value count before Next is enabled, and the payload carries them", async () => {
    axios.post.mockResolvedValue({data: {error: false, domain: {RealName: "Mine"}}});
    const setPage = vi.fn();

    render(<Provider store={store}><ManualDomainPage setPage={setPage}/></Provider>);

    const next = screen.getByText("Next");

    expect(next.disabled).toBe(true);

    type("Example", "Mine");
    type("3", "2");

    // Two issues exist but no value counts were entered yet.
    expect(next.disabled).toBe(true);

    const counts = screen.getAllByPlaceholderText("3");

    fireEvent.change(counts[1], {target: {value: "4"}});
    expect(next.disabled).toBe(true);

    fireEvent.change(counts[2], {target: {value: "27"}});
    expect(next.disabled).toBe(true);

    fireEvent.change(counts[2], {target: {value: "5"}});
    expect(next.disabled).toBe(false);

    fireEvent.click(next);

    await waitFor(() => expect(setPage).toHaveBeenCalledWith("EDIT_DOMAIN"));

    const body = JSON.parse(axios.post.mock.calls[0][1]);

    expect(body).toEqual({name: "Mine", namespace: null, numberOfIssues: 2, numberOfValuesPerIssue: {0: "4", 1: "5"}});
    expect(store.getState().domains.editing).toBe("Mine");
    expect(store.getState().domains.removeOnCancel).toBe(true);
});
