import {render, screen, fireEvent, waitFor} from "@testing-library/react";
import {Provider} from "react-redux";
import axios from "axios";
import store from "../../store";
import DomainGeneratorPage from "./DomainGeneratorPage";

vi.mock("axios");


const renderPage = () => render(<Provider store={store}><DomainGeneratorPage setPage={vi.fn()}/></Provider>);

const change = (label, value) => fireEvent.change(screen.getByLabelText(label), {target: {value}});


test("advanced parameters are collapsed and their defaults are sent", async () => {
    axios.post.mockResolvedValue({data: {error: false, domains: []}});

    renderPage();

    const advanced = screen.getByRole("button", {name: /Advanced/});

    expect(advanced.getAttribute("aria-expanded")).toBe("false");

    change("Name", "Generated");
    fireEvent.click(screen.getByText("Generate"));

    await waitFor(() => expect(axios.post).toHaveBeenCalled());

    const body = JSON.parse(axios.post.mock.calls[0][1]);

    expect(body).toMatchObject({
        DomainName: "Generated", ApplyNoise: true, MaxSamples: 1000, Seed: null, MinIssues: 3, MaxIssues: 6,
        MinValues: 3, MaxValues: 6, MinSize: 1, MaxSize: 100000, MinOpposition: 0, MaxOpposition: 1, MinBalance: 0,
        MaxBalance: 0.05, MinUtility: null, MaxUtility: null
    });
    expect(body).not.toHaveProperty("Size");
});


test("decimal places are sent only when they are given", async () => {
    axios.post.mockResolvedValue({data: {error: false, domains: []}});

    renderPage();

    change("Name", "Generated");
    fireEvent.click(screen.getByText("Generate"));

    await waitFor(() => expect(axios.post).toHaveBeenCalledTimes(1));
    expect(JSON.parse(axios.post.mock.calls[0][1])).not.toHaveProperty("Decimals");

    change("Decimals", "9");
    expect(screen.getByText("Generate").disabled).toBe(true);

    change("Decimals", "3");
    fireEvent.click(screen.getByText("Generate"));

    await waitFor(() => expect(axios.post).toHaveBeenCalledTimes(2));
    expect(JSON.parse(axios.post.mock.calls[1][1])).toMatchObject({Decimals: 3});
});


test("reservation values are optional: empty ones are sent as null", async () => {
    axios.post.mockResolvedValue({data: {error: false, domains: []}});

    renderPage();

    change("Name", "Generated");
    change("ReservationValueA", "0.3");
    change("ReservationValueB", "1.5");

    expect(screen.getByText("Generate").disabled).toBe(true);

    change("ReservationValueB", "");
    fireEvent.click(screen.getByText("Generate"));

    await waitFor(() => expect(axios.post).toHaveBeenCalled());

    const body = JSON.parse(axios.post.mock.calls.at(-1)[1]);

    expect(body.ReservationProfileA).toBe(0.3);
    expect(body.ReservationProfileB).toBeNull();
});


test("invalid advanced fields block generation until reset", () => {
    renderPage();

    const advanced = screen.getByRole("button", {name: /Advanced/});
    const generate = screen.getByText("Generate");

    change("Name", "Generated");
    fireEvent.click(advanced);
    change("MaxSamples", "0");

    expect(generate.disabled).toBe(true);

    fireEvent.click(advanced);
    expect(screen.getByText("Invalid")).toBeTruthy();

    fireEvent.click(screen.getByText("Reset to Defaults"));
    expect(generate.disabled).toBe(false);
    expect(screen.queryByText("Invalid")).toBeNull();
});
