# EstateFlow

A fictional real estate agency showcase for Dhanmondi and Uttara in Dhaka. The animated public landing page and authenticated workspace use React, TypeScript, Tailwind, Framer Motion and Recharts. The Express API supports MongoDB Atlas M0 through Mongoose. Images are bundled locally.

## Quick walkthrough without Atlas

Use Node.js 22.14 or a compatible newer LTS and npm. From the repository root:

```sh
cd frontend
npm ci
npm run build
cd ../backend
npm ci
npm run preview
```

Open [the preview](http://127.0.0.1:4180/) and choose Workspace. This explicit preview uses the same Express handlers with temporary in-memory records. Stopping the process discards all changes. It never contacts Atlas. Each run writes a new ignored file named backend/.preview-<timestamp>.seed containing the private logins. Use the exact file named by the terminal. Do not share it publicly.

## Persistent demo

1. Set up an isolated Atlas Free M0 cluster, a database user with read/write access to estateflow_demo only and your current IP in Network Access. Refer to [Atlas Drivers setup](https://www.mongodb.com/docs/atlas/connect-your-application/).
2. Install dependencies in both directories with npm ci. Run `npm run setup` in backend. It creates the ignored backend/.env and generates a local signing secret if missing. Save the full Drivers URI in DATABASE_URL with the database path /estateflow_demo before the query string. Never put secrets in frontend variables.
3. In backend run `npm run seed` once. It creates one showcase record and writes passwords to the ignored backend/.accounts.seed file. An existing file or existing record prevents replacement. If startup reports an uncertain write, keep the generated account file and verify database state before retrying.
4. Run `npm start` in backend, then `npm run dev` in frontend in another terminal. Visit [the public site](http://localhost:5173/) or [the workspace](http://localhost:5173/workspace). Use the exact localhost origin. Vite proxies /api to 127.0.0.1 port 4000. If changing the ports, update both Vite configuration and backend/.env.
5. Check a record after restarting Express. A failed Atlas connection stops the API. Running the public frontend alone retains the local listing and mail draft fallback.

To intentionally restore fixtures, use the backend seed script with --reset-demo and set CONFIRM_DEMO_RESET to estateflow_demo for that process. This replaces **all** records and passwords in the EstateFlow showcase document. It requires an existing demo and creates a new timestamped account file. No reset option is exposed through the web UI.

## Deploying on Vercel

Deploy the backend and frontend as two Vercel projects from this repository.

1. Create and deploy the frontend project with **Root Directory** `frontend` to obtain its stable production URL. API calls will not work yet.
2. Create the backend project with **Root Directory** `backend`. Vercel deploys `backend/api/[...path].js` as the API function; check service and Atlas connectivity at `/api/v1/health`, not at the backend site's root. Set `DATABASE_URL`, `JWT_ACCESS_SECRET` (at least 32 characters) and `FRONTEND_URL` in the backend project's Production environment. Use the frontend's production origin for `FRONTEND_URL`, with no trailing slash. The backend checks the exact request origin, so Vercel preview deployments need their own matching origin configuration before authenticated writes will work there.
3. Seed the production Atlas database once from a trusted local terminal with the backend's `DATABASE_URL`, using `npm run seed` in `backend`. Ensure Atlas Network Access permits the backend's Vercel egress.
4. Set `BACKEND_URL` to the backend project's origin, with no trailing slash, in the frontend project's Production environment, then redeploy the frontend. The server-side `frontend/api/[...path].js` function proxies `/api/*` requests; the browser continues to use same-origin requests and cookies.
For local Vercel Function testing, copy `frontend/.env.example` to `frontend/.env.local` with the deployed backend origin and use `vercel dev` from `frontend`. The regular Vite dev server still uses its existing local API proxy.

## Accounts and demo stories

Each login uses the role alias followed by @estateflow.example. Use generated passwords from the correct private file. There are 12 sign-ins for admin, manager, hr, sales, employee, accountant, customer, tenant, owner, auditor, marketing and property. Additional employees are directory records.

- **Sales**. Submit an inquiry for Dhanmondi A-402. Open the row in Manager's Lead pipeline and assign Tanvir. As Sales, record a visit and an offer of 8000000. Manager approves, Sales reserves, Manager confirms, then Admin records 1000000. Expand the agreement to inspect its partial installment. Use unique references for separate payments.
- **Rent**. In Sales & rentals find the active agreement for Omar Ali in Uttara. Check the dues before recording a partial receipt. Renew through Manage. Receipts are ledger entries and do not move money.
- **People**. As Employee, check in and request a future working day. As Manager, open the pending request and approve it. Refresh Employee and select the date on the annual heatmap. HR can also review corrections and prepare monthly pay previews in Operations.
- **Operations**. Select a record type matching the role. Expand a row to see the next available action. Try a marketing article draft followed by Admin publication. Reload the public site to see the published update.

Dashboards read a role-scoped snapshot. Use Refresh after switching roles or wait for the next visible-tab refresh. Controls and workflows are simplified for a fictional presentation. No email delivery, cloud uploads, payment processing, biometric capture or AI calls are configured.

## Verification and status

Run `npm test` in backend, and `npm run build` and `npm run lint` in frontend. See [DEV_LOG.md](DEV_LOG.md) for PRD coverage, remaining work and test scope. The owner's PRD.md, REQ.md and devLogs.txt are local planning files excluded by the existing Git rules. No real customer or employee information belongs in this demo.
