import {useState} from "react";
import Icon from "../../../components/Icon";
import HelpTip from "../../../components/HelpTip";


// Text field to add a custom component by its import path; onAdd(path) returns whether it was added.
const PathInput = ({label, ariaLabel, placeholder, help, onAdd, disabled = false, className = "mb-3"}) => {
    const [path, setPath] = useState("");
    const [busy, setBusy] = useState(false);

    const add = async () => {
        if (disabled || busy || path.trim() === "") {
            return;
        }

        setBusy(true);

        if (await onAdd(path.trim())) {
            setPath("");
        }

        setBusy(false);
    };

    return (
        <div className={"input-group " + className}>
            <span className="input-group-text gap-1">
                <Icon name="box-arrow-in-down-right"/>{label}<HelpTip help={help} label={label}/>
            </span>
            <input type="text" className="form-control font-monospace" placeholder={placeholder} aria-label={ariaLabel}
                   value={path} onChange={(e) => setPath(e.target.value)} disabled={disabled}
                   onKeyUp={(e) => e.key === "Enter" && add()}/>
            <button className="btn btn-outline-primary" onClick={add} disabled={disabled || busy || path.trim() === ""}>
                Add
            </button>
        </div>
    );
};

export default PathInput;
