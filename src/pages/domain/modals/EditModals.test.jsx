import {render, screen, fireEvent} from "@testing-library/react";
import EditIssueModal from "./EditIssueModal";
import EditValueModal from "./EditValueModal";
import EditReservationBidModal from "./EditReservationBidModal";
import ProfileCard, {bidUtility} from "../components/ProfileCard";


const profile = () => ({
    issueWeights: {IssueA: 0.4, IssueB: 0.6},
    issues: {IssueA: {ValueA: 1, ValueB: 0}, IssueB: {ValueA: 0.5}}
});


test("renaming an issue renames it in the weights and the values of both profiles", () => {
    const own = profile(), other = profile();
    const setProfile = vi.fn(), setOtherProfile = vi.fn(), onClose = vi.fn();

    render(<EditIssueModal profile={own} setProfile={setProfile} otherProfile={other}
                           setOtherProfile={setOtherProfile} onClose={onClose} issue="IssueA"/>);

    fireEvent.change(screen.getByDisplayValue("IssueA"), {target: {value: "Price"}});
    fireEvent.click(screen.getByText("Save"));

    for (const call of [setProfile.mock.calls[0][0], setOtherProfile.mock.calls[0][0]]) {
        expect(Object.keys(call.issueWeights).sort()).toEqual(["IssueB", "Price"]);
        expect(Object.keys(call.issues).sort()).toEqual(["IssueB", "Price"]);
        expect(call.issues["Price"]).toEqual({ValueA: 1, ValueB: 0});
    }

    // The originals are left untouched.
    expect(setProfile.mock.calls[0][0].issueWeights["Price"]).toBe(0.4);
    expect(Object.keys(own.issueWeights)).toEqual(["IssueA", "IssueB"]);
    expect(onClose).toHaveBeenCalled();
});

test("an issue cannot take the name of another issue, and the weight must be in [0, 1]", () => {
    render(<EditIssueModal profile={profile()} setProfile={() => {}} otherProfile={profile()}
                           setOtherProfile={() => {}} onClose={() => {}} issue="IssueA"/>);

    fireEvent.change(screen.getByDisplayValue("IssueA"), {target: {value: "IssueB"}});

    expect(screen.getByText("Issue names must be unique.")).toBeTruthy();

    fireEvent.change(screen.getByDisplayValue("IssueB"), {target: {value: "IssueA"}});
    fireEvent.change(screen.getByDisplayValue("0.4"), {target: {value: "1.5"}});

    expect(screen.getByText("Issue weight must be in range [0.0, 1.0]")).toBeTruthy();
    expect(screen.getByText("Save").closest("button").disabled).toBe(true);
});

test("editing a value changes only its utility in the edited profile", () => {
    const setProfile = vi.fn(), setOtherProfile = vi.fn();

    render(<EditValueModal profile={profile()} setProfile={setProfile} otherProfile={profile()}
                           setOtherProfile={setOtherProfile} onClose={() => {}} issueName="IssueA" value="ValueB"/>);

    fireEvent.change(screen.getByDisplayValue("0"), {target: {value: "0.25"}});
    fireEvent.click(screen.getByText("Save"));

    expect(setProfile.mock.calls[0][0].issues.IssueA).toEqual({ValueA: 1, ValueB: 0.25});
    expect(setOtherProfile).not.toHaveBeenCalled();
});


test("renaming an issue or a value renames it in the reservation bid", () => {
    const setReservationBid = vi.fn();
    const reservationBid = {IssueA: "ValueB", IssueB: "ValueA"};

    const {unmount} = render(<EditIssueModal profile={profile()} setProfile={() => {}} otherProfile={profile()}
                                             setOtherProfile={() => {}} onClose={() => {}} issue="IssueA"
                                             reservationBid={reservationBid} setReservationBid={setReservationBid}/>);

    fireEvent.change(screen.getByDisplayValue("IssueA"), {target: {value: "Price"}});
    fireEvent.click(screen.getByText("Save"));

    expect(setReservationBid).toHaveBeenLastCalledWith({Price: "ValueB", IssueB: "ValueA"});
    expect(Object.keys(setReservationBid.mock.calls[0][0])).toEqual(["Price", "IssueB"]);

    unmount();

    render(<EditValueModal profile={profile()} setProfile={() => {}} otherProfile={profile()}
                           setOtherProfile={() => {}} onClose={() => {}} issueName="IssueA" value="ValueB"
                           reservationBid={reservationBid} setReservationBid={setReservationBid}/>);

    fireEvent.change(screen.getByDisplayValue("ValueB"), {target: {value: "Cheap"}});
    fireEvent.click(screen.getByText("Save"));

    expect(setReservationBid).toHaveBeenLastCalledWith({IssueA: "Cheap", IssueB: "ValueA"});
});

test("the reservation bid can be chosen for each issue or removed", () => {
    const setReservationBid = vi.fn();

    const {unmount} = render(<EditReservationBidModal profile={profile()} reservationBid={null}
                                                      setReservationBid={setReservationBid} onClose={() => {}}/>);

    expect(screen.getByLabelText("IssueA").disabled).toBe(true);

    fireEvent.click(screen.getByLabelText("Reservation Bid"));
    fireEvent.change(screen.getByLabelText("IssueA"), {target: {value: "ValueB"}});
    fireEvent.click(screen.getByText("Save"));

    expect(setReservationBid).toHaveBeenLastCalledWith({IssueA: "ValueB", IssueB: "ValueA"});

    unmount();

    render(<EditReservationBidModal profile={profile()} reservationBid={{IssueA: "ValueB", IssueB: "ValueA"}}
                                    setReservationBid={setReservationBid} onClose={() => {}}/>);

    fireEvent.click(screen.getByLabelText("Reservation Bid"));
    fireEvent.click(screen.getByText("Save"));

    expect(setReservationBid).toHaveBeenLastCalledWith(null);
});

test("the reservation value is the utility of the reservation bid, or 0", () => {
    const bid = {IssueA: "ValueA", IssueB: "ValueA"};

    expect(bidUtility(profile(), bid)).toBeCloseTo(0.4 * 1 + 0.6 * 0.5);
    expect(bidUtility({...profile(), issueWeights: {IssueA: 2, IssueB: 2}}, bid)).toBeCloseTo(0.75);

    const {unmount} = render(<ProfileCard title="A" profile={profile()} onEditReservationBid={() => {}}/>);

    expect(screen.getByLabelText("Edit reservation bid").textContent).toBe("0");
    expect(screen.queryByText("Reservation bid:")).toBeNull();

    unmount();

    render(<ProfileCard title="A" profile={profile()} reservationBid={bid}/>);

    expect(screen.getByText("0.7")).toBeTruthy();
    expect(screen.getAllByText("Reservation bid:")).toHaveLength(2);
});
