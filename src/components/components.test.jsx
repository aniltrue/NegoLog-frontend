import {render, screen, fireEvent} from "@testing-library/react";
import HelpTip from "./HelpTip";
import TransferList from "./TransferList";


test("a help tip shows its title and paragraphs on hover", async () => {
    render(<HelpTip help={{title: "Repeat", text: ["First paragraph.", "Second paragraph."]}}/>);

    fireEvent.mouseOver(screen.getByLabelText("Help: Repeat"));

    expect(await screen.findByText("First paragraph.")).toBeTruthy();
    expect(screen.getByText("Second paragraph.")).toBeTruthy();
});

test("a help tip without a text renders nothing", () => {
    const {container} = render(<HelpTip help={null}/>);

    expect(container.innerHTML).toBe("");
});

describe("TransferList", () => {
    const renderList = (pool, selected, onChange) => render(
        <TransferList pool={pool} selected={selected} onChange={onChange} poolTitle="Pool" selectedTitle="Selected"
                      poolEmpty="Empty pool" selectedEmpty="Nothing selected"/>);

    test("double click moves an item to the end of the selection", () => {
        const onChange = vi.fn();

        renderList(["B", "A"], ["C"], onChange);
        fireEvent.doubleClick(screen.getByText("A"));

        expect(onChange).toHaveBeenCalledWith(["C", "A"], ["B"], "select");
    });

    test("the arrow adds only the filtered items, or the clicked ones", () => {
        const onChange = vi.fn();

        renderList(["Boulware", "Conceder", "Linear"], [], onChange);
        fireEvent.change(screen.getByLabelText("Filter"), {target: {value: "con"}});
        fireEvent.click(screen.getByLabelText("Add all"));

        expect(onChange).toHaveBeenLastCalledWith(["Conceder"], ["Boulware", "Linear"], "select");

        fireEvent.change(screen.getByLabelText("Filter"), {target: {value: ""}});
        fireEvent.click(screen.getByText("Linear"));
        fireEvent.click(screen.getByLabelText("Add clicked"));

        expect(onChange).toHaveBeenLastCalledWith(["Linear"], ["Boulware", "Conceder"], "select");
    });

    test("removing items returns them to the pool", () => {
        const onChange = vi.fn();

        renderList([], ["A", "B"], onChange);
        fireEvent.click(screen.getByLabelText("Remove all"));

        expect(onChange).toHaveBeenCalledWith([], ["A", "B"], "remove");
    });
});
