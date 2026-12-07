import {useState} from "react";
import Icon from "../Icon";
import {Hint} from "../HelpTip";


const STORAGE_KEY = "negolog-theme";


const readTheme = () => {
    try {
        const stored = window.localStorage.getItem(STORAGE_KEY);

        if (stored === "light" || stored === "dark") {
            return stored;
        }
    } catch {
        // The storage may be unavailable (e.g., private mode); the system preference is used then.
    }

    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
};


// Applies the stored (or system) color theme of Bootstrap before the first render.
export const applyStoredTheme = () => {
    document.documentElement.setAttribute("data-bs-theme", readTheme());
};


const ThemeToggle = () => {
    const [theme, setTheme] = useState(() => document.documentElement.getAttribute("data-bs-theme") || "light");

    const toggle = () => {
        const next = theme === "dark" ? "light" : "dark";

        document.documentElement.setAttribute("data-bs-theme", next);
        setTheme(next);

        try {
            window.localStorage.setItem(STORAGE_KEY, next);
        } catch {
            // Not remembered without storage.
        }
    };

    return (
        <Hint text={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"} placement="bottom">
            <button type="button" className="btn btn-link nav-link px-2" onClick={toggle} aria-label="Toggle theme">
                <Icon name={theme === "dark" ? "sun" : "moon-stars"}/>
            </button>
        </Hint>
    );
};

export default ThemeToggle;
