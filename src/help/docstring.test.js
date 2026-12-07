import {docstringHelp, plainText} from "./docstring";


test("a bold leading title becomes the tooltip title and the markup is removed", () => {
    expect(docstringHelp("AgentGG", "**AgentGG by Shaobo Xu**: Applies *Frequentist* model, :math:`u(t)` and ``x``. [Aydogan2021]_"))
        .toEqual({title: "AgentGG by Shaobo Xu", text: "Applies Frequentist model, u(t) and x."});
});

test("without a title the component name is the title", () => {
    expect(docstringHelp("BoulwareAgent", "Time-Based Concession Agent based on [Faratin1998]_"))
        .toEqual({title: "BoulwareAgent", text: "Time-Based Concession Agent based on"});
});

test("a component without a docstring has no tooltip", () => {
    expect(docstringHelp("MyAgent", "")).toBeNull();
    expect(docstringHelp("MyAgent", undefined)).toBeNull();
    expect(docstringHelp("MyAgent", "   ")).toBeNull();
});

test("a title-only description is still shown", () => {
    expect(docstringHelp("MyAgent", "**MyAgent by Someone**:")).toEqual({title: "MyAgent", text: "MyAgent by Someone"});
});

test("plain text keeps normal punctuation", () => {
    expect(plainText("A [B] list: 1, 2 & 3.")).toBe("A [B] list: 1, 2 & 3.");
});
