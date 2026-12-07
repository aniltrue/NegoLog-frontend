import {Spinner} from "react-bootstrap";
import Icon from "./Icon";


export const Loading = ({text = "Loading..."}) => {
    return (
        <div className="status-message">
            <Spinner animation="border" size="sm" className="me-2" role="status"/>
            <span>{text}</span>
        </div>
    );
};


export const Empty = ({icon = "inbox", text, children = null}) => {
    return (
        <div className="status-message flex-column">
            <Icon name={icon} className="fs-3 mb-1"/>
            <span>{text}</span>
            {children}
        </div>
    );
};
