// Tooltips of the components (agents, opponent models, loggers, pairing schemes) are generated from their docstrings,
// which the API serves as "description" (the first docstring paragraph). There is no hand-written catalog, so new
// components get their tooltips automatically. A component without a docstring has no tooltip.
//
// Descriptions contain reStructuredText markup and citations, e.g.,
// "**AgentGG by Shaobo Xu**: AgentGG applies ... :math:`u(t)` ... [Aydogan2021]_".


// Plain text of a reStructuredText description.
export const plainText = (text) => text
    .replace(/\s*\[[^\]\s]+\]_/g, "")          // Citations: [Faratin1998]_
    .replace(/:\w+:`([^`]*)`/g, "$1")         // Roles: :math:`x`, :class:`Bid`
    .replace(/`+([^`]*)`+/g, "$1")            // Literals: ``x``, `x`
    .replace(/\*+([^*]+)\*+/g, "$1")          // Emphasis: **x**, *x*
    .replace(/\s+/g, " ")
    .trim();


// Help entry ({title, text}) of a component from its docstring description; null without a description.
// A leading bold title ("**MyAgent by Name**: ...") becomes the title; otherwise the component name is the title.
export const docstringHelp = (name, description) => {
    if (!description || !description.trim()) {
        return null;
    }

    let title = name;
    let text = description.trim();

    const header = text.match(/^\*\*([^*]+)\*\*:?\s*/);

    if (header) {
        title = plainText(header[1]);
        text = text.slice(header[0].length);
    }

    text = plainText(text);

    return text ? {title, text} : {title: name, text: title};
};
