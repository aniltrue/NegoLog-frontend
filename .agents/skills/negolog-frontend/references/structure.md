# Structure of the Web UI

## Pages

`App.jsx` maps each name in `PAGES` (`src/pages/index.js`) to a component; `NavBar.jsx` groups them
(`TOURNAMENT_PAGES`, `DOMAIN_PAGES`) to mark the active menu, and `HomePage.jsx` links the main ones.

| Page (`PAGES.`) | File | API calls | Store |
| --- | --- | --- | --- |
| `HOME` | `pages/HomePage.jsx` | - | - |
| `AGENTS` (wizard 1) | `pages/tournament/create/AgentsStep.jsx` | `fetchAgents`, `checkAgent` | `config.agents` |
| `DOMAINS` (wizard 2) | `pages/tournament/create/DomainsStep.jsx` | `fetchDomains` | `config.domains`, `config.bundle` |
| `TOURNAMENT_BUNDLE` | `TournamentBundlePage` in `pages/domain/DomainBundlePage.jsx` | - | `config.bundle` |
| `LOGGERS` (wizard 3) | `pages/tournament/create/LoggersStep.jsx` (+ `loggerDependencies.js`) | `fetchLoggers`, `checkLogger` | `config.loggers` |
| `OPPONENT_MODELS` (wizard 4) | `pages/tournament/create/OpponentModelsStep.jsx` | `fetchOpponentModels`, `checkOpponentModel` | `config.estimators` |
| `TOURNAMENT_SETTINGS` (wizard 5) | `pages/tournament/create/TournamentSettingsStep.jsx` | `fetchPairingSchemes`, `checkPairingScheme`, `createTournamentConfiguration` | settings of `config` |
| `RUN_TOURNAMENTS` | `pages/tournament/RunTournamentsPage.jsx` | `fetchTournamentConfigurations`, `removeTournamentConfiguration`, `startTournament`, component catalogs | `setConfig` (edit a saved configuration) |
| `MONITOR_TOURNAMENTS` | `pages/tournament/MonitorTournamentsPage.jsx` | `fetchTournaments` (polled), `stopTournament`, `openFolder` | - |
| `DOMAIN_LIST` | `pages/domain/DomainListPage.jsx` | `fetchDomains`, `removeDomains`, `openFolder` | `domains.generated`, starts view / edit / template |
| `GENERATE_DOMAINS` | `pages/domain/DomainGeneratorPage.jsx` (+ `components/AdvancedSettings.jsx`) | `generateDomains` | `domains.template`, `domains.generated` |
| `GENERATE_BUNDLE` | `pages/domain/DomainBundlePage.jsx` | `generateBundle` | `domains.generated` |
| `CREATE_DOMAIN` | `pages/domain/ManualDomainPage.jsx` | `createDomain` | `startEditing(name, true)` |
| `EDIT_DOMAIN` | `pages/domain/DomainEditPage.jsx` (+ `modals/`, `ProfileCard`, `BidSpacePanel`) | `fetchProfiles`, `previewDomain`, `saveDomain`, `removeDomains` | `domains.editing`, `domains.removeOnCancel` |
| `VIEW_DOMAIN` | `pages/domain/DomainViewPage.jsx` | `fetchProfiles`, `bidSpaceUrl` | `domains.viewing` |

The wizard order is `WIZARD_STEPS` in `pages/index.js`; `components/layout/WizardSteps.jsx` shows it.

## Shared components

| Component | Use |
| --- | --- |
| `PageHeader` | Icon, title, subtitle, page help (`PAGE_HELP.x`) and optional badges |
| `ActionBar` | Bottom bar: Back/Home on the left, status in the middle, main action on the right |
| `TransferList` | Pool -> selection with drag and drop, double click, arrows and search; `getHelp(name)` for tooltips |
| `FormField`, `fieldError`, `inputClass`, `FieldError` | Labelled form field with help and validation message |
| `HelpTip`, `Hint` | Help popover (`{title, text}`) and a plain tooltip |
| `InfoModal` (`MODAL_INFO/SUCCESS/WARNING/ERROR`), `FormModal`, `ModalField` | Messages, confirmations and edit dialogs |
| `Loading`, `Empty` (`StatusMessage`) | Loading and empty states |
| `Icon` | Bootstrap Icons by name |
| `ThemeToggle` | Light / dark mode (`data-bs-theme`, stored in `localStorage`) |

Page-specific components stay next to their page (`pages/domain/components/`, `pages/domain/modals/`,
`pages/tournament/create/PathInput.jsx`).

## Store

- `configSlice`: the tournament configuration being created, with the keys of the YAML file. `updateAgents`,
  `updateOpponentModels`, `updateLoggers`, `updateDomains`, `updateBundle`, `updateSettings` (only the known settings;
  `pairing_scheme`, `learning`, `log_format`, `n_worker` fall back to defaults), `setConfig` (load a saved one).
- `domainSlice`: `generated` (the domain list shows only these), `editing` + `removeOnCancel` (a new manual domain is
  removed when the editor is left), `template` (domain generator), `viewing`.

## API

`src/api/index.js` has one function per endpoint; `client.js` `request(method, url, data)` sends JSON and resolves to
the data or `{error: true, errorMessage}` (`describeError`: server message, status, unreachable server). Domains are
identified by their catalog names (`"Holiday"`), unique in all namespaces. The server side is in NegoLog:
`api/routes/` (Flask blueprints `components`, `tournaments`, `domains`, `system`), `api/schemas/` (Pydantic; JSON keys are
the field aliases, e.g. `errorMessage`, `RealName`), tests in `tests/test_web.py`, and the endpoint table in the
"Web API" section of the Web UI guide (`docs_src/user_guide/web_ui.rst`). The server only accepts browser requests
whose `Origin` matches its host; the Vite dev proxy (`vite.config.js`) sets it.

## Help and validation

- `help/texts.js`: `PAGE_HELP`, field and domain help (`DOMAIN_HELP`, `MONITOR_HELP`, ...). Update it when a field or a
  page changes, in line with the NegoLog documentation.
- `help/docstring.js`: `docstringHelp(name, description)` turns the first docstring paragraph served by the API into a
  tooltip (bold title, reStructuredText removed).
- `utils/validation.js`: `validateText(text, type, ...)` with the field types (`IntegerType`, `SeedType`, `NameType`,
  `NamespaceType`, ...); `utils/lists.js`: natural sorting and selection helpers; `utils/bundle.js`: number of domains
  of a bundle.
