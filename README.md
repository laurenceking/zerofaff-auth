# zerofaff-auth
NodeJS JWT Authorization service with React frontend. User information is held in a PostgreSQL database, with passwords encrypted. The service can be accessed through it's frontend react app or via a rest API.

Supports local username/password accounts (with email activation) and optional Google sign-in/sign-up via Google Identity Services.

---


## Configure
Configuration is read from environment variables (and a local `.env` file if present).

```bash
cp .env.example .env
```

Edit `.env` as needed. Real process environment variables take precedence over values in `.env`.

## Database
The service uses PostgreSQL. Create a database and apply the schema before starting the service:

```bash
createdb <database_name>
psql -d <database_name> -f schema.sql
```

For an existing database, apply the Google-account columns manually:

```sql
ALTER TABLE users ALTER COLUMN password DROP NOT NULL;
ALTER TABLE users ADD COLUMN IF NOT EXISTS google_id VARCHAR(255) UNIQUE;
ALTER TABLE users ADD COLUMN IF NOT EXISTS avatar_url TEXT;
```

## Keys
Encryption keys should be stored in `server/keys/private.key` and `server/keys/public.key`.

## Docker
The server must listen on `0.0.0.0` inside a container (not `localhost`) to be reachable via port mapping.

Build and run (exposed on host port 3002):

```bash
docker build -t zerofaff-auth .
docker run --rm -p 3002:3002 --env-file .env \
  -e API_HOST=0.0.0.0 \
  -e DB_HOST=host.docker.internal \
  -v "$(pwd)/server/keys:/usr/src/app/server/keys:ro" \
  zerofaff-auth
```

Notes:
- `host.docker.internal` works on Docker Desktop (macOS/Windows) for a DB running on the host. On Linux, use the host IP or a Docker network.
- Mount real JWT keys into `/usr/src/app/server/keys` (the repo contains placeholders).
- `APP_BASE_URL` controls links in activation/recovery emails.
- If you build a Docker image, `LOGIN_URL` / `SITE_TITLE` / `GOOGLE_CLIENT_ID` are also used at frontend build time (set them in `.env` before `docker build`, or rebuild with those envs).

---
## Npm commands
```javascript
npm install // standard installation

npm start // start development server so frontend is rebuilt when changed

npm run start:server //start server

npm run clean // delete the bundled js
npm run build // Remove the old bundles and Webpack bundle the frontend 
npm run build:run  // bundle the frontend and run the server 
npm run build:webpack  // webpack bundle the frontend

npm test // run jest watchAll

npm run prefLint // run prettier and eslint across front and backend

npm run lint // run eslint
npm run lint:app // run eslint on the frontend
npm run lint:server // run eslint on the backend

npm run prettier // run prettier on the frontend and backend
npm run prettier:app // run prettier on the frontend
npm run prettier:server // run prettier on the backend
```
---
## Google sign-in (optional)
1. Create an OAuth 2.0 **Web application** client ID in [Google Cloud Console](https://console.cloud.google.com/apis/credentials).
2. Add your auth app origin to **Authorized JavaScript origins** (e.g. `http://localhost:3002`).
3. Set `GOOGLE_CLIENT_ID` in `.env`.
4. Restart/rebuild the app. The login and sign-up screens will show a "Continue with Google" button when a client ID is configured.

Google accounts are created/linked server-side after verifying the Google ID token (`/auth/google`). If a verified Google email matches an existing local account, the Google identity is linked to that account.

## API Paths
All requests are `post` requests unless noted.
```javascript
/activate // activate token
/activate/resend // resend activation email
/auth/google // sign in / sign up with a Google ID token credential
/change/password // change password
/check/email // validate email & check already in the system
/check/token // validate token
/check/username // validate username & check already in the system
/config/public // (GET) public config used by the frontend (e.g. google client id)
/login // validate login details, retrieve token
/recover // reset password
/recover/send // send recovery email
/signup // signup
```