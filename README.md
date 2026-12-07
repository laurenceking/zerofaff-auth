# zerofaff-auth
NodeJS JWT Authorization service with React frontend. User information is held in a PostgreSQL database, with passwords encrypted. The service can be accessed through it's frontend react app or via a rest API.

Supports local username/password accounts (with email activation) and optional Google sign-in/sign-up via Google Identity Services.

---


## Configure
Configuration is held in `config/config.dev.js` and `config/config.prod.js`. These files are not commited into the repo. Copy `config/config.sample.js`, rename the copy for development or production and change the settings as necessary.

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
3. Set `google.clientId` in `config/config.dev.js` / `config/config.prod.js`.
4. Restart the server. The login and sign-up screens will show a "Continue with Google" button when a client ID is configured.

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