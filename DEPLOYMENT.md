# Making the Web UI reachable from other machines

The NegoLog Web UI is a **local tool**. It has no users, no login and no database, and the Flask app rejects every
request that does not come from the loopback address (`api/security.py`, `require_local_origin`). Do **not** simply
bind it to `0.0.0.0`, remove that check or put it behind a public proxy: anyone who reaches it could run code on the
server and delete files. This guide lists what a public or shared (lab, course, intranet) deployment needs. It is a
design guide, not a ready feature: the parts below must be built and tested first.

## Why the local version is not safe to expose

| Feature | Risk when public |
| --- | --- |
| Custom components by import path (`POST /api/<components>/check`, tournament configurations) | Imports any Python module on the server: arbitrary code execution. |
| `result_dir` of a configuration | A tournament **deletes its result directory** first: any folder the server can write could be deleted. |
| `POST /api/folders/open` | Opens folders in the file manager of the server. |
| Domain create / edit / remove | Writes and deletes files under `domains/` for everybody. |
| Tournaments | CPU- and disk-heavy; one tournament at a time for the whole server; state only in memory. |
| Flask development server (`python app.py`) | Not made for production traffic. |

## What a public deployment needs

### 1. Authentication (login)

- A login page in the interface and `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me` on the server.
- Passwords stored only as hashes (Argon2 or bcrypt), never in plain text; a rate limit on login attempts.
- Sessions with **JWT** (e.g. `Flask-JWT-Extended`) or server-side sessions (`Flask-Login`):
  - short-lived access token (minutes) + refresh token, both in `HttpOnly`, `Secure`, `SameSite=Strict` (or `Lax`)
    cookies, not in `localStorage` (readable by any injected script);
  - with cookies, a CSRF token for every state-changing request (`Flask-JWT-Extended` has double-submit CSRF
    protection; `Flask-WTF` for sessions);
  - logout revokes the refresh token (store revoked token ids in the database).
- Every `/api` route requires a logged-in user, except login itself; the static interface may stay public.

### 2. Roles

Checked **on the server** for every endpoint (a decorator such as `@require_role("researcher")`); the interface only
hides what a role cannot use.

| Role | Allowed |
| --- | --- |
| `viewer` | See domains, own / shared results and tournament status. |
| `researcher` | Create, run, stop own tournaments within quotas; create domains in own namespace. |
| `admin` | Manage users and roles, shared domains, custom component paths, quotas; stop any tournament. |

### 3. Database

Needed for users, roles, revoked tokens, configurations and tournaments with their owners, and an audit log.

- **SQLite** (`sqlite3`, at least) is enough for a single server with a few users: enable WAL mode, keep the file
  outside the web root and back it up.
- **PostgreSQL** for several server processes or many users.
- Use SQLAlchemy with migrations (Alembic), so the schema can change between NegoLog versions.
- Tournament state (now `ServerState` in memory) moves to the database, so a restart does not lose it.

### 4. Isolation and resources

- Each user works under their own folders (e.g. `results/<user>/`, `domains/<user>/`, `tournament_configurations/<user>/`);
  the server builds the paths and rejects any given path that leaves them (`..`, absolute paths, links).
- Custom import paths only for admins, or only from an allow-list of reviewed modules; uploading code means running it,
  so do that only in an isolated container per user.
- Remove or disable `POST /api/folders/open`; offer result downloads (ZIP) instead.
- Run tournaments through a job queue (e.g. RQ or Celery with one or few workers) with quotas: number of agents and
  domains, `repeat`, `n_worker`, deadline, domain size, and a time limit per job.

### 5. CORS and origins

- **Keep one origin** if possible: Flask (or the reverse proxy) serves both the built interface and `/api`, so no CORS
  is needed and cookies stay same-site.
- If the interface is served from another domain, allow exactly that origin (e.g. `flask-cors` with
  `origins=["https://negolog.example.org"]`, `supports_credentials=True`). Never `*` together with credentials.
- Replace the loopback check of `require_local_origin` with a check of the configured public host and allowed origins;
  keep rejecting `Sec-Fetch-Site: cross-site` requests that change data.

### 6. Server and transport

- A production WSGI server (`gunicorn`, or `waitress` on Windows) behind a reverse proxy (nginx, Caddy) with HTTPS only
  (HSTS), request size limits and timeouts.
- Security headers: `Content-Security-Policy` (`default-src 'self'`), `X-Content-Type-Options: nosniff`,
  `frame-ancestors 'none'`, `Referrer-Policy`.
- Secrets (JWT key, database password) from environment variables, never in the repository; debug mode off.
- Logs without passwords or tokens.

### 7. Interface changes

- A `LOGIN` page (and optionally account / user management pages for admins) in `PAGES`.
- An `auth` slice in the store with the current user and role (from `GET /api/auth/me`).
- In `src/api/client.js`: send cookies (`withCredentials` only for another origin), add the CSRF header, and on `401`
  go to the login page (after one refresh attempt); `403` shows the server message.
- Navigation and buttons hidden or disabled by role; the home page shows the user and a logout button.

## Tests are part of the work

Every item above needs tests before it is used by others, and the existing tests must keep passing:

- Server (`tests/test_web.py` in NegoLog): every endpoint returns `401` without login and `403` for a role that is not
  allowed; paths outside the user's folders are rejected; quotas are enforced; login rate limit; CSRF required.
- Interface (`npm test`): the login page, the redirect on `401`, the role-based navigation, and logout.
- Before every deployment: `npm run lint`, `npm test`, `npm run build` here and `python -m pytest -q tests` in NegoLog,
  all green.
