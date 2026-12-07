# Testing the Web UI

Vitest (jsdom, globals) + Testing Library. Tests sit next to their modules as `X.test.js(x)` and are found by
`src/**/*.test.{js,jsx}` (`vite.config.js`). The server is never needed: `axios` is mocked.

```bash
npm test                                   # all tests
npx vitest run src/pages/domain            # a folder or a file
npm run test:watch                         # while coding
```

## Permanent vs. temporary

Test every change, then decide what stays (as in NegoLog's `AGENTS.md`):

- **Permanent** (committed): behaviour a user relies on or a later change could break - what a page sends to the API,
  what it stores in the configuration, when an action is blocked, how a server error is shown, a bug that came back.
- **Temporary** (deleted before finishing): checks of a refactor, a rename or a one-off layout detail.

Assert behaviour (requests, store, navigation, visible messages), not markup or class names.

## Patterns

```jsx
import {render, screen, fireEvent, waitFor, within} from "@testing-library/react";
import {Provider} from "react-redux";
import axios from "axios";
import store from "../../../store";
import {updateAgents} from "../../../store/configSlice";
import AgentsStep from "./AgentsStep";
import {PAGES} from "../../index";


vi.mock("axios");


afterEach(() => vi.clearAllMocks());


test("at least two agents are needed", async () => {
    store.dispatch(updateAgents(["ConcederAgent"]));     // the store is shared in a file: set what the test needs
    axios.get.mockResolvedValue({data: {error: false, agents: {ConcederAgent: "agents.x.ConcederAgent"}, descriptions: {}}});
    const setPage = vi.fn();

    render(<Provider store={store}><AgentsStep setPage={setPage}/></Provider>);
    await waitFor(() => expect(screen.getByRole("button", {name: "Next"}).disabled).toBe(false));

    fireEvent.click(screen.getByRole("button", {name: "Next"}));

    expect(await screen.findByText("You must select at least two agents.")).toBeTruthy();
    expect(setPage).not.toHaveBeenCalled();
});
```

- **Responses** have the shape of the real API (`{data: {error: false, ...}}`, keys as in `api/schemas/`); a failure
  is `{data: {error: true, errorMessage}}` or `mockRejectedValue({response: {status, data}})`.
- **Request bodies** are JSON strings: `JSON.parse(axios.post.mock.calls[0][1])`; for `delete` the body is in
  `axios.delete.mock.calls[0][1].data`.
- **Store**: one store per test file (Vitest isolates files), so dispatch the needed state at the start of each test
  and read the result with `store.getState()`.
- **Queries**: by role and name, label (`getByLabelText("AgentPath")`, `"Edit utility of High in Price"`) or text.
  An `InfoModal` has two "Close" buttons (header and footer): use `getByText("Close")`. Scope dialogs with
  `within(screen.getByRole("dialog"))`.
- **Timers** (polling): `vi.useFakeTimers()` + `await act(() => vi.advanceTimersByTimeAsync(ms))`; `findBy*` and
  `waitFor` do not advance fake timers, so use `getBy*` after advancing, and restore with `vi.useRealTimers()`.
- **Several renders in one test**: call `cleanup()` between them.
- **Check that a test can fail**: break the behaviour once (e.g. remove the condition) and see the test fail.

## Test map

| Area | Tests |
| --- | --- |
| API client (error contract, JSON bodies) | `api/client.test.js` |
| Shared components (help tip, transfer list) | `components/components.test.jsx` |
| Docstring tooltips | `help/docstring.test.js` |
| Wizard: agents, domains, loggers (+ dependencies), opponent models, settings | `pages/tournament/create/*.test.jsx` |
| Run (start / continue / replay) and monitor (polling, stop / remove) | `pages/tournament/*.test.jsx` |
| Domain generator, bundle (also in a tournament), manual domain, editor (preview / save / cancel) | `pages/domain/*.test.jsx` |
| Domain table, namespace tree, edit modals (rename, reservation bid) | `pages/domain/components/`, `pages/domain/modals/` |
| Configuration slice | `store/configSlice.test.js` |
| Validation, list helpers | `utils/*.test.js` |

Not covered by unit tests (check in the browser when changed): `HomePage`, `NavBar` / `ThemeToggle`,
`DomainListPage`, `DomainViewPage`, the bid space picture. The server side of every endpoint is tested in NegoLog's
`tests/test_web.py`.
