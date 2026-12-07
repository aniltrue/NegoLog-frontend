import {createRoot} from "react-dom/client";
import {Provider} from "react-redux";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap-icons/font/bootstrap-icons.min.css";
import "./styles/app.css";
import App from "./App";
import store from "./store";
import {applyStoredTheme} from "./components/layout/ThemeToggle";


applyStoredTheme();

createRoot(document.getElementById("root")).render(
    <Provider store={store}>
        <App/>
    </Provider>
);
