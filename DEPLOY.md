# Deploy Forma PVC Studio on Hostinger

## Local setup

Use Node.js 22.12+ or 24 with MySQL or MariaDB.

1. Copy `api/.env.example` to `api/.env` and fill in your local database connection, a cryptographically random JWT secret, and an absolute upload directory. Generate a secret with `node -e "console.log(require('node:crypto').randomBytes(48).toString('base64url'))"`.
2. From `api`, run `npm ci`, `npm run build`, `npm run migrate`, then `npm run seed` and `npm start`. Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` for the first seed. Re-running seed keeps an existing account password and existing content.
3. Copy `web/.env.example` to `web/.env.local`. Set `SITE_URL` and both API URLs to your local origins. Keep the web origin exactly equal to `WEB_ORIGIN` on the API. Start the web app with `npm ci` and `npm run dev -- --hostname 127.0.0.1 --port 4331` from `web`.
4. Open `http://127.0.0.1:4331` for the site and `/admin` to sign in. The seeded projects are clearly marked design concepts. Reviews and comparison images are excluded from the seed. The unverified FAQ drafts remain unpublished.

For local regression checks, install Python Playwright with `python -m pip install playwright`,
keep both services running, and run `python qa/smoke.py` from the workspace with Chrome available.
Use a disposable local database: the script creates test enquiries and temporary content while
checking CRUD, submissions, and authenticated access to private attachments.

## Hostinger applications

Create two Node.js Web Apps from the same repository with Node.js 24, or Node.js 22.12+ if the plan exposes a sufficiently recent 22.x version. Point each application at its own directory using the root-directory setting. Configure HTTPS certificates for both names and verify the apex URL you configure here is the one users are redirected to. [Hostinger Node.js setup](https://www.hostinger.com/support/how-to-deploy-a-nodejs-website-in-hostinger/)

| Application | Root | Domain | Build | Start |
|---|---|---|---|---|
| Web | `web` | `https://{{DOMAIN}}` | `npm run build` | `npm start` |
| API | `api` | `https://api.{{DOMAIN}}` | `npm run build` | `npm start` |

Create the MySQL database and account in the API site's hPanel. Use `127.0.0.1` for Hostinger-managed MySQL. Percent-encode reserved characters in the database username or password when composing the connection URL. Add the variables through the respective app's environment variables screen. [Hostinger MySQL](https://www.hostinger.com/support/connecting-a-hostinger-mysql-database-to-a-node-js-application/) · [Environment variables](https://www.hostinger.com/support/how-to-add-environment-variables-during-node-js-application-deployment/)

| API variable | Value |
|---|---|
| `DATABASE_URL` | `mysql://USERNAME:ENCODED_PASSWORD@127.0.0.1:3306/DATABASE` |
| `WEB_ORIGIN` | `https://{{DOMAIN}}` |
| `JWT_SECRET` | Random secret of at least 32 characters |
| `UPLOAD_DIR` | Absolute writable folder outside the release directory and outside any directly served web root |
| `NODE_ENV` | `production` |
| `HOST` / `PORT` | `0.0.0.0` and the port supplied by the platform |
| `TRUST_PROXY` | Confirm the number of trusted hops with your deployment before changing the default of `0` |

| Web variable | Value |
|---|---|
| `SITE_URL` | `https://{{DOMAIN}}` |
| `SITE_INDEXABLE` | `false` on the temporary preview. Set to `true` on the public domain and redeploy. |
| `API_BASE_URL` | `https://api.{{DOMAIN}}` |
| `NEXT_PUBLIC_API_BASE_URL` | `https://api.{{DOMAIN}}` |
| `BUSINESS_WHATSAPP_NUMBER` | Country code and business number in international format, or leave blank |

Use SSH or an authorised release shell for the database migration from `api`, with production variables loaded. Run `npm ci`, `npm run build`, and `npm run migrate` before starting a release that needs the new schema. Keep the Prisma CLI available during the build and release steps. Use `npm run seed` once to provision the initial administrator and labelled concept content. The seed imports shared content from `web`, so run it from a full repository checkout even if the API is deployed separately. Remove the seed password variable from the release environment after provisioning. [Hostinger Prisma deployment](https://www.hostinger.com/support/how-to-deploy-prisma-apps-on-hostinger-node-js-hosting/)

## Current Hostinger preview

Use these values on the frontend app and redeploy the `build` script from the `web` directory.

```dotenv
SITE_URL=https://cultural-goldenrod-zebra-92.hostingersite.com
SITE_INDEXABLE=false
API_BASE_URL=https://curated-powderblue-moose-04.hostingersite.com
NEXT_PUBLIC_API_BASE_URL=https://curated-powderblue-moose-04.hostingersite.com
```

On the backend app, check that the Hostinger MySQL user has access to the selected database. Copy the full database name and username from hPanel, including their account prefixes. Enter the database password directly in hPanel and percent-encode reserved characters in the URL.

```dotenv
WEB_ORIGIN=https://cultural-goldenrod-zebra-92.hostingersite.com
DATABASE_URL=mysql://FULL_DB_USER:ENCODED_PASSWORD@127.0.0.1:3306/FULL_DB_NAME
```

Keep the existing `JWT_SECRET` and persistent `UPLOAD_DIR`. Apply the backend variables and run `npm run migrate` from `api` with the production environment loaded. Restart the backend, then verify that `/health` returns `{"status":"ok"}` and `/categories` returns HTTP 200. The health endpoint runs a database query, so a 500 here calls for checking the database connection and migration output before debugging frontend forms. Seed the design concepts from a full checkout if the database is new and the catalogue is empty.

## Release checks

- On both hostnames, verify HTTPS and the expected canonical domain. Confirm the API's `/health` endpoint responds with `{"status":"ok"}`.
- Submit a test enquiry through the public website with one photo. Confirm the enquiry and photo are visible in the admin. Change its status and reload. The private photo URL should require an admin session.
- Upload a public test image in admin. Record its URL and SHA-256 checksum. Redeploy the API with the same `UPLOAD_DIR`, then verify the image URL and checksum. Run the same check for an enquiry photo while signed in.
- Back up both the MySQL database and the entire upload directory. Confirm your hosting backup includes the custom upload directory, or back it up separately. Restore the database and media together when testing recovery. [Hostinger file and database backups](https://www.hostinger.com/support/5981435-how-to-download-backups-at-hostinger/)
- Add the real business name, service areas, and contact details before launch. Review the policy copy and publish verified FAQ answers only. Publish comparison pairs only after confirming they show the same site and angle. Reviews must come from real customers.

Hostinger redeploy, public DNS, production SSL and backup recovery require the actual hosting account and domain.
