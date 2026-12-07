---
name: negolog-frontend
description: Develop the NegoLog Web UI (React 19 + Vite + Redux Toolkit + Bootstrap 5.3) - new or changed pages, wizard steps, components, modals, API calls to the Flask app, help texts and tooltips, validation, light/dark styles, Vitest tests and the build into web_framework/. Use for any change in this frontend folder, when a NegoLog API change needs an interface change, or when the user asks how the Web UI code or its tests are organized.
---

# NegoLog Web UI development

The interface is a single-page React app without a router: `App.jsx` renders one page at a time and every page gets
`setPage(PAGES.X)` to navigate. All data comes from the Flask API of NegoLog (`/api`, same origin); the interface never
reads files itself.

| Read | When |
| --- | --- |
| [references/structure.md](references/structure.md) | Always first: pages, components, store, API functions |
| [references/testing.md](references/testing.md) | Before writing a test: conventions, patterns, test map |
| [references/ui-guidelines.md](references/ui-guidelines.md) | New or changed pages: look, text, interaction, accessibility, React |
| [../../../DEPLOYMENT.md](../../../DEPLOYMENT.md) | Login, users, roles, database, CORS, public or shared hosting |

**No change is finished without tests and a green run.** Every change gets a new or updated test, and `npm run lint`,
`npm test`, `npm run build` (and `tests/test_web.py` in NegoLog) must pass before you say it works. Never delete or
weaken a failing test to make the run green; fix the cause or report it.

## Workflow

1. **Locate.** Find the page / component, its store slice and API function in `references/structure.md`, read them
   and their test, and run that test once (`npx vitest run <file>`), so the starting state is known.
2. **API first if needed.** If the change needs new data, the endpoint belongs to NegoLog (`../api/routes/`,
   `../api/schemas/`, tested in `../tests/test_web.py`, listed in the "Web API" table of the Web UI guide). Change the
   server and its test there, then add the call to `src/api/index.js`. Without the parent NegoLog, describe the needed
   endpoint to the user instead of guessing its response.
3. **Test first.** Write or update the colocated test (`X.test.jsx` next to `X.jsx`) for the behaviour, see it fail,
   then implement. Test every change; keep only the tests of lasting behaviour (see `references/testing.md`).
4. **Implement** with the existing building blocks (rules below).
5. **Verify**: `npm run lint` (no new warnings), `npm test`, `npm run build`; in NegoLog also
   `python -m pytest -q tests/test_web.py`. For a visible change, check it in the browser: `python app.py` in NegoLog
   and `npm run dev` here (or open `http://127.0.0.1:5000` after the build), in light and dark mode.
6. **Deliver.** `web_framework/` is generated - never edit it by hand; always rebuild it after a source change. When
   `frontend/` is a submodule, the source is committed in this repository and NegoLog gets the new build and the
   updated submodule pointer (its `frontend.yml` workflow checks that the build matches the source). When it is a plain
   folder of a development copy of NegoLog, source and build go into the same commit. Commit only when the user asks.

## Rules

- **Requests**: only through `src/api/index.js` with relative `/api/...` URLs. A request never throws: it resolves to
  the response data or to `{error: true, errorMessage}`; a page shows `errorMessage` in an `InfoModal` with
  `MODAL_ERROR` and stays usable.
- **Effects**: requests in `useEffect` use a `cancelled` flag in the cleanup; polling is sequential (`setTimeout`
  after the answer, never `setInterval`) and reports a lost server once (see `MonitorTournamentsPage`).
- **State**: `configSlice` is the tournament configuration being created and uses the keys of the tournament YAML file
  (`agents`, `estimators`, `deadline_round`, ...) - keep them identical to `nenv.utils.TournamentConfig`; agents and
  other components are stored by their import paths. `domainSlice` holds the state shared by the domain pages. Local UI
  state stays in the component.
- **Pages**: a new page gets a name in `PAGES` (`pages/index.js`), an entry in `PAGE_COMPONENTS` (`App.jsx`), its
  menu group in `NavBar` (`TOURNAMENT_PAGES` / `DOMAIN_PAGES`), and a link in `NavBar` / `HomePage` or a wizard step in
  `WIZARD_STEPS`. Layout: `PageHeader` (with `help`), content,
  `ActionBar` with Back/Home on the left and the main action on the right.
- **Help**: page and field help in `src/help/texts.js` (from the NegoLog documentation and docstrings); component
  tooltips come from the docstrings the API serves (`help/docstring.js`) - never hard-code a catalog of built-in agents,
  opponent models or loggers. Users add their own components by import path, so lists always come from the server.
- **Validation**: `utils/validation.js` checks fields before a request (types such as `IntegerType`, `SeedType`); the
  server is the authority and its message is shown when it rejects.
- **Look**: Bootstrap 5.3 classes, React-Bootstrap components and Bootstrap Icons via `components/Icon`. Use theme-aware
  classes and variables (`text-body-secondary`, `bg-body-tertiary`, `var(--bs-...)`), no fixed colors, so light and
  dark mode both work; additions go to `src/styles/app.css`.
- **Accessibility**: buttons have names, inputs have labels or `aria-label`, editable numbers have
  `aria-label="Edit ..."`. Tests query by these, so keep them stable.
- **Style**: 4 spaces, double quotes, semicolons, arrow-function components with `export default`, two blank lines
  between top-level definitions, comments as full sentences that say why. ESLint (`eslint.config.js`) must stay clean.
- **Dependencies**: no new npm package without the user's approval; keep `package-lock.json` consistent (`npm install`).
- **Minimal and local changes**: change what the task needs; no unrelated refactors.
- **Local tool**: the server accepts only loopback requests and imports user modules by path. Never remove the origin
  check, bind to `0.0.0.0` or add hosting code as a side effect; a request to make the interface public or multi-user
  follows `DEPLOYMENT.md` (authentication, roles, database, isolation, CORS) as a planned core change of NegoLog
  together with the user.
