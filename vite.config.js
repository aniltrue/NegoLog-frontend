import {defineConfig} from "vite";
import react from "@vitejs/plugin-react";
import {readFileSync} from "node:fs";

// The Flask app (python app.py) serves the built interface and the API from one origin.
const FLASK = process.env.NEGOLOG_API || "http://127.0.0.1:5000";

// Flask only accepts browser calls whose Origin matches its own, so the dev proxy presents it.
const toFlask = {
    target: FLASK,
    changeOrigin: true,
    configure: (proxy) => {
        proxy.on("proxyReq", (request) => request.setHeader("origin", FLASK));
    }
};

const {version} = JSON.parse(readFileSync(new URL("./package.json", import.meta.url), "utf-8"));

export default defineConfig({
    plugins: [react()],
    define: {
        __APP_VERSION__: JSON.stringify(version)
    },
    build: {
        // The Flask app serves the build from here; everything in this folder is replaced by each build.
        outDir: "../web_framework",
        emptyOutDir: true,
        rolldownOptions: {
            output: {
                // Libraries change rarely, so they are kept in their own (cacheable) file.
                codeSplitting: {
                    groups: [{name: "vendor", test: /node_modules/}]
                }
            }
        }
    },
    server: {
        port: 3000,
        proxy: Object.fromEntries(["/api"].map(
            (path) => [path, toFlask]))
    },
    test: {
        environment: "jsdom",
        globals: true,
        include: ["src/**/*.test.{js,jsx}"]
    }
});
