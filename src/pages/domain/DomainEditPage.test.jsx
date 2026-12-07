import {cleanup, render, screen, fireEvent, waitFor, within} from "@testing-library/react";
import {Provider} from "react-redux";
import axios from "axios";
import store from "../../store";
import {startEditing} from "../../store/domainSlice";
import DomainEditPage from "./DomainEditPage";
import {PAGES} from "../index";


vi.mock("axios");


const profile = () => ({issueWeights: {Price: 0.7, Color: 0.3}, issues: {Price: {Low: 1, High: 0}, Color: {Red: 0.5}}});


const renderPage = async (removeOnCancel) => {
    store.dispatch(startEditing("Holiday", removeOnCancel));
    axios.get.mockResolvedValue({data: {error: false, profiles: {ProfileA: profile(), ProfileB: profile()},
        reservationBid: {Price: "Low", Color: "Red"}, specs: {Opposition: 0.2, BalanceScore: 0.1, NumberOfBids: 2}}});
    const setPage = vi.fn();

    render(<Provider store={store}><DomainEditPage setPage={setPage}/></Provider>);

    await screen.findByText("Profile B");

    return setPage;
};


const body = (mock) => JSON.parse(mock.mock.calls[0][1]);


afterEach(() => vi.clearAllMocks());


test("leaving a new manual domain removes it, leaving an existing one keeps it", async () => {
    axios.delete.mockResolvedValue({data: {error: false}});

    const newDomain = await renderPage(true);
    fireEvent.click(screen.getByRole("button", {name: "Back"}));

    await waitFor(() => expect(newDomain).toHaveBeenCalledWith(PAGES.HOME));
    expect(JSON.parse(axios.delete.mock.calls[0][1].data)).toEqual({domainNames: ["Holiday"]});

    cleanup();
    vi.clearAllMocks();

    const existing = await renderPage(false);
    fireEvent.click(screen.getByRole("button", {name: "Back"}));

    await waitFor(() => expect(existing).toHaveBeenCalledWith(PAGES.DOMAIN_LIST));
    expect(axios.delete).not.toHaveBeenCalled();
});

test("an edit must be previewed before saving, and both carry the edited profiles and the reservation bid", async () => {
    const setPage = await renderPage(false);
    axios.post.mockResolvedValue({data: {error: false, specs: {Opposition: 0.3, BalanceScore: 0.1, NumberOfBids: 2}}});
    axios.put.mockResolvedValue({data: {error: false, domains: ["Holiday"]}});

    const card = screen.getByText("Profile A").closest(".card");
    fireEvent.click(within(card).getByLabelText("Edit utility of High in Price"));
    const dialog = screen.getByRole("dialog");
    fireEvent.change(within(dialog).getByLabelText(/Value Utility/), {target: {value: "0.25"}});
    fireEvent.click(within(dialog).getByRole("button", {name: "Save"}));

    const save = () => screen.getAllByRole("button", {name: "Save"}).find((button) => !button.closest(".modal"));
    await waitFor(() => expect(save().disabled).toBe(true));

    fireEvent.click(screen.getByRole("button", {name: "Update"}));
    await waitFor(() => expect(save().disabled).toBe(false));

    expect(axios.post.mock.calls[0][0]).toBe("/api/domains/Holiday/preview");
    expect(body(axios.post).profileA.issues.Price.High).toBe(0.25);
    expect(body(axios.post).profileB.issues.Price.High).toBe(0);

    fireEvent.click(save());

    expect(await screen.findByText("The domain was saved successfully.")).toBeTruthy();
    expect(body(axios.put)).toEqual(body(axios.post));
    expect(body(axios.put).reservationBid).toEqual({Price: "Low", Color: "Red"});
    expect(store.getState().domains.generated).toEqual(["Holiday"]);

    fireEvent.click(screen.getByText("Close"));
    expect(setPage).toHaveBeenCalledWith(PAGES.DOMAIN_LIST);
});
