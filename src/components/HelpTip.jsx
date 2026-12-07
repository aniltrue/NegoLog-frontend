import {OverlayTrigger, Popover, Tooltip} from "react-bootstrap";
import Icon from "./Icon";


// Help entries are strings, or {title, text} objects whose text may be a list of paragraphs.
const normalize = (help) => typeof help === "string" ? {title: null, text: [help]} :
    {title: help.title ?? null, text: Array.isArray(help.text) ? help.text : [help.text]};


// A small question mark that explains the item next to it on hover, focus or click.
const HelpTip = ({help, label = null, placement = "auto", className = ""}) => {
    if (!help) {
        return null;
    }

    const {title, text} = normalize(help);

    const popover = (
        <Popover className="help-popover">
            {title && <Popover.Header as="div" className="fw-semibold">{title}</Popover.Header>}
            <Popover.Body>
                {text.map((paragraph, index) => <p key={index} className="mb-1">{paragraph}</p>)}
            </Popover.Body>
        </Popover>
    );

    return (
        <OverlayTrigger placement={placement} trigger={["hover", "focus"]} overlay={popover}>
            <button type="button" className={"help-tip " + className} aria-label={"Help: " + (label ?? title ?? "")}
                    onClick={(e) => e.stopPropagation()}>
                <Icon name="question-circle"/>
            </button>
        </OverlayTrigger>
    );
};


// A short tooltip for a button. Disabled buttons do not fire mouse events, so the tooltip is attached to a wrapper.
export const Hint = ({text, placement = "top", children}) => {
    if (!text) {
        return children;
    }

    return (
        <OverlayTrigger placement={placement} overlay={<Tooltip>{text}</Tooltip>}>
            <span className="d-inline-block">{children}</span>
        </OverlayTrigger>
    );
};


export default HelpTip;
