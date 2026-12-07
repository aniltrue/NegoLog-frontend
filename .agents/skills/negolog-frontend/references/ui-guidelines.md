# Interface rules

A checklist for new or changed pages, adapted to this interface (Bootstrap 5.3 + React-Bootstrap) from common
practice (Anthropic `frontend-design`, Vercel `react-best-practices` and `web-design-guidelines`). The existing pages
are the reference: a new page should look like it was always there, not introduce a new visual style.

## Look and layout

- Reuse the page frame: `PageHeader` -> cards / `Section` -> `ActionBar`. Same spacing classes (`g-3`, `mb-3`),
  same card style, Bootstrap Icons through `Icon`.
- Colors only from the theme (`text-bg-*`, `text-body-secondary`, `bg-body-tertiary`, `var(--bs-...)`); check every
  change in light and dark mode. Status colors keep their meaning (success = done / active, danger = error / destructive,
  warning = cancelled / caution, secondary = pending).
- Responsive: the layout must work from a laptop screen down to a narrow window; wide tables use `table-responsive`.
- Numbers in tables are right- or center-aligned consistently and rounded as elsewhere (3 decimals for utilities).

## Text

- The vocabulary of NegoLog: agent, opponent model (estimator), logger, domain, profile, issue, value, bid,
  reservation value, deadline, session, tournament. Same words as the documentation and the docstrings.
- Buttons say what they do ("Generate", "Stop / Remove", "Save"); errors say what went wrong and, when known, how to fix
  it (the server message is shown as it is). Sentence-style help texts in `help/texts.js`.

## Interaction

- Every action that waits for the server disables its controls and shows `Loading`; the page never freezes silently.
- Destructive actions (remove domains, stop a tournament, delete a configuration) ask for confirmation in an
  `InfoModal` with `MODAL_WARNING`.
- Invalid fields are marked (`is-invalid` + `FieldError`) and block the action that needs them, not the whole page.
- Leaving a page discards its local state unless it is in the store; say so where work could be lost.

## Accessibility

- Icon-only buttons have `aria-label`; inputs have a `<label>` or `aria-label`; tables use `th scope`.
- Use `<button>` for actions and links only for navigation; clickable rows also have a keyboard path (a button or a
  checkbox).
- Keep the Bootstrap focus rings (no `outline: none`); modals trap focus (React-Bootstrap does).
- Do not rely on color alone: status badges carry an icon and a word.

## React

- Derive values during render (`useMemo` only when it is expensive) instead of copying props into state with effects.
- Functional updates (`setX((current) => ...)`) when the new state depends on the old one, especially after `await`.
- No component defined inside another component; lift shared pieces to `components/` only when two pages use them.
- Independent requests run in parallel (`Promise.all`); effects clean up (cancelled flag, timers).
- Large lists (domain tables with hundreds of rows) avoid work per row in render; sort and filter once with `useMemo`.
- No new dependency for something a few lines or Bootstrap already do.
