# AGENTS.md - guidance for AI coding assistants in the NegoLog Web UI

This folder is the React source of the NegoLog Web UI ([NegoLog-frontend](https://github.com/aniltrue/NegoLog-frontend)).
In NegoLog it is the `frontend/` folder (an optional Git submodule); its build goes to `../web_framework/`, which the
Flask app of NegoLog (`python app.py`) serves together with the JSON API under `/api`. This file applies to Claude Code,
Codex, Cursor, Copilot, Gemini and any other assistant. When working inside NegoLog, the rules of `../AGENTS.md` apply
as well.

## Behave like this

1. **Short and direct.** Lead with the answer or the change; use the user's language.
2. **Read before changing.** Find the page or component and its test first (skill `negolog-frontend`); follow the
   existing patterns instead of adding new libraries or abstractions.
3. **Test every change.** Write or update the test next to the changed file; `npm run lint`, `npm test` and
   `npm run build` must pass before you say it works. Never delete or weaken a failing test; report failures honestly.
4. **Keep it local.** The Web UI is a local tool; making it public or multi-user follows `DEPLOYMENT.md`, never a quick
   change of the server's origin check.

## Skills

Skills live in `.agents/skills/` (Codex and others); `.claude/skills` is a symlink to it (Claude Code, Copilot). If
your tool does not load skills automatically, **read the matching `SKILL.md` before starting the task**.

| Skill | Use for |
| --- | --- |
| `negolog-frontend` | Any change in the Web UI: pages, components, API calls, help texts, styles, tests, build |

## Map

- `src/api/` - every request to the Flask API (`index.js`); `client.js` turns failures into `{error, errorMessage}`.
- `src/pages/` - one component per page; `pages/index.js` has the page names and the wizard steps, `App.jsx` maps them.
- `src/components/` - shared components (layout, modals, transfer list, form fields, help tips).
- `src/store/` - Redux Toolkit: `configSlice` (tournament configuration, YAML keys), `domainSlice` (domain pages).
- `src/help/` - help texts of pages and fields; component tooltips come from the docstrings served by the API.
- `src/utils/` - validation and list helpers. `src/styles/app.css` - additions to Bootstrap 5.3 (light and dark).
- `README.md` - for people: commands, workflow, tests; `DEPLOYMENT.md` - what a public / shared deployment needs.
- Tests are next to their modules (`*.test.js(x)`, Vitest + Testing Library, jsdom).

## Commands

```bash
npm install          # Node.js 26 LTS (or 22.22.2+ / 24.15+), see .nvmrc
npm test             # Vitest, once (npm run test:watch keeps watching)
npm run lint         # ESLint on src
npm run build        # writes ../web_framework/ (its old content is deleted)
npm run dev          # http://localhost:3000, proxies /api to python app.py on port 5000
```
