import {render, screen, fireEvent, waitFor} from "@testing-library/react";
import {Provider} from "react-redux";
import axios from "axios";
import store from "../../../store";
import {initialState, setConfig} from "../../../store/configSlice";
import DomainsStep from "./DomainsStep";
import {PAGES} from "../../index";


vi.mock("axios");


const domain = (name) => ({RealName: name, DomainName: "Domain" + name, Namespace: null, DomainSize: 10,
    IssueValues: [2, 5], Opposition: "0.300", BalanceScore: "0.010", ReservationValueA: null, ReservationValueB: null});

const renderStep = (setPage = vi.fn()) => render(<Provider store={store}><DomainsStep setPage={setPage}/></Provider>);


beforeEach(() => {
    axios.get.mockResolvedValue({data: {error: false, domains: [domain("1"), domain("2")]}});
});


test("a domain bundle can be used only without selected domains", async () => {
    store.dispatch(setConfig({...initialState, domains: ["1"]}));
    const setPage = vi.fn();

    renderStep(setPage);

    const bundle = screen.getByRole("button", {name: /Domain Bundle/});

    expect(bundle.disabled).toBe(true);

    fireEvent.click(await screen.findByText(/Unselect 1 Domains/));
    fireEvent.click(bundle);

    expect(setPage).toHaveBeenCalledWith(PAGES.TOURNAMENT_BUNDLE);
});


test("the bundle replaces the domain table until it is removed", async () => {
    store.dispatch(setConfig({...initialState, bundle: {prefix: "Tour", sizes: [32, 64], repeat: 2}}));
    const setPage = vi.fn();

    renderStep(setPage);

    expect(screen.getByText(/4 domain\(s\) are generated/)).toBeTruthy();
    expect(screen.queryByText("Domain1")).toBeNull();

    const next = screen.getByRole("button", {name: /Next/});

    await waitFor(() => expect(next.disabled).toBe(false));  // After the domains are loaded
    fireEvent.click(next);

    expect(setPage).toHaveBeenCalledWith(PAGES.LOGGERS);
    expect(store.getState().config.bundle).toMatchObject({prefix: "Tour"});

    fireEvent.click(screen.getByRole("button", {name: /Remove Bundle/}));

    expect(await screen.findByText("Domain1")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", {name: /Next/}));

    expect(screen.getByText(/at least one domain or add a domain bundle/)).toBeTruthy();
});
