# NegoLog Web UI

React source of the NegoLog Web UI. The Flask app serves the built files from `web_framework/` together with the API, so
end users never run Node. This folder is the [NegoLog-frontend](https://github.com/aniltrue/NegoLog-frontend) repository, linked into NegoLog as an
optional Git submodule that is not downloaded by default:

```sh
git submodule update --init --checkout frontend
```

You need it only to change the interface. Requires Node.js 26 LTS (or 22.22.2+ / 24.15+).

## Commands

| Command | What it does |
| --- | --- |
| `npm install` | Installs the dependencies. |
| `npm run dev` | Starts the Vite dev server on http://localhost:3000. It proxies the API to a running `python app.py` on port 5000. |
| `npm test` | Runs the Vitest tests once (`npm run test:watch` keeps watching). |
| `npm run lint` | Runs ESLint on `src`. |
| `npm run build` | Builds the production files into `../web_framework/` (its old content is deleted). |

Use another API address for the dev server with `NEGOLOG_API=http://127.0.0.1:5001 npm run dev`.

## Structure

| Folder | Content |
| --- | --- |
| `src/api/` | All requests to the Flask API. Each call resolves to the response data or to `{error, errorMessage}`. |
| `src/store/` | Redux Toolkit slices: the tournament configuration being created and the domain page state. |
| `src/pages/` | One component per page (`pages/index.js` lists the page names and the wizard steps, `App.jsx` maps them). |
| `src/components/` | Shared components: layout, page header, action bar, transfer list, form fields, modals, help tips. |
| `src/help/` | Help texts of the pages and fields; tooltips of agents, opponent models and loggers come from their docstrings. |
| `src/utils/` | Validation and list helpers. |
| `src/styles/` | Additions to Bootstrap 5.3 (light and dark color modes). |

The interface uses Bootstrap 5.3 with React-Bootstrap and Bootstrap Icons. Tests are next to the files they test
(`X.test.jsx` beside `X.jsx`).

## Making a change

1. Start NegoLog (`python app.py` in the repository root) and the dev server (`npm run dev`), then open
   http://localhost:3000. Changes in `src/` appear immediately.
2. Find the page in `src/pages/` and read its test. Reuse the shared components and the existing page layout
   (`PageHeader`, cards, `ActionBar`), and send every request through `src/api/index.js`.
3. If the interface needs new data, the endpoint is added to NegoLog first (`api/routes/`, `api/schemas/`, tested in
   `tests/test_web.py`, listed in the Web API section of the Web UI guide).
4. Update `src/help/texts.js` when a page or a field changes. Check the page in light and dark mode.

## Tests: write them, run them

**Every change comes with tests, and all tests must pass before it is committed.**

- A new or changed behaviour gets a test next to its file: what the page sends to the API, what it stores, when an
  action is blocked, how a server error is shown. A fixed bug gets a test that fails without the fix.
- The tests use [Vitest](https://vitest.dev) and [Testing Library](https://testing-library.com); the server is not
  needed, because `axios` is mocked with responses of the real API. Look at a test of a similar page and follow it.
- Before committing, all of these must be green:

  ```sh
  npm run lint        # no errors, no new warnings
  npm test            # all tests pass
  npm run build       # builds ../web_framework/
  python -m pytest -q tests/test_web.py     # in the NegoLog root
  ```

The `frontend.yml` workflow of NegoLog runs lint, tests and the build, and fails if `web_framework/` is not the build
of the source.

## Updating the build

`npm run build` replaces the content of `../web_framework/`; never edit that folder by hand. Commit the source in this
repository, then the new build and the updated submodule pointer in NegoLog. (In a development copy of NegoLog where
`frontend/` is a plain folder, source and build go into the same commit.)

## Making it reachable from other machines

The Web UI is a local tool without login, users or database, and the server accepts only local requests. Do not
expose it as it is: [DEPLOYMENT.md](DEPLOYMENT.md) explains why, and what a public or shared deployment needs
(authentication with JWT and a login page, roles, a database - SQLite at least -, per-user isolation, job queue, CORS,
HTTPS) together with its tests.

## AI assistants

`AGENTS.md` (read by most assistants; `CLAUDE.md` imports it) and the skill `negolog-frontend` in `.agents/skills/`
(`.claude/skills` links to it) describe the structure, the rules and the tests of this source for AI coding assistants.

## Notes

- All requests are in `src/api/index.js`. They use relative URLs under `/api` (see the Web API section of the NegoLog
  Web UI guide), so the interface works on any port.
- The Flask app only accepts browser requests whose `Origin` matches its own host. The dev proxy therefore sets that header
  and targets `127.0.0.1`, because Flask listens on IPv4 only.
