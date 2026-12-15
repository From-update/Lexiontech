# LexionTech Solution

React + Vite migration of the LexionTech website. The original static implementation remains at the workspace root for rollback.

## Local development

From this directory:

```sh
npm install
Copy-Item .env.example .env
npm run dev
```

`npm run dev` starts the Vite frontend and the contact API. The frontend proxies `/api` requests to the local Node server.

Run `npm test` for API tests, `npm run lint` for lint checks, and `npm run build` for a production build. After building, `npm start` serves both the app and API from one Node process.

## Contact email setup

The contact form submits to `POST /api/contact`. The server validates and bounds every field, rejects the honeypot field, limits submissions to five per IP per 15 minutes, and sends a plain-text and HTML notification to `lexiontechsolution@gmail.com`. The visitor's validated address is used as `Reply-To`. Success is returned only after the SMTP server accepts the message.

Configure these values in an ignored local `.env` file and in the production host's secret environment settings:

- `SMTP_USER` — the Gmail account used to send notifications (normally `lexiontechsolution@gmail.com`)
- `SMTP_PASS` — a Google App Password; do not use or commit the account password
- `SMTP_HOST` — defaults to `smtp.gmail.com`
- `SMTP_PORT` — defaults to `465`
- `SMTP_SECURE` — defaults to `true` for port 465
- `PORT` — optional; the production host may assign this
- `TRUST_PROXY_HOPS` — set to the number of trusted reverse proxies in front of the Node server when required for accurate IP-based rate limiting

Create a Google App Password for the sending account with two-step verification enabled. Never put SMTP credentials in frontend `VITE_*` variables or commit `.env`.

## Production runtime

The app can run on a Node.js host with `npm start`, which serves the Vite build and handles `/api/contact`. On Vercel, `api/contact.js` exposes the same validated contact endpoint as a serverless function; Vercel builds it alongside the Vite frontend.

Configure `SMTP_USER` and `SMTP_PASS` as server-side environment variables in the production host to enable email delivery. For Vercel, add them in the project settings and redeploy. Optional SMTP connection settings are documented above. Without SMTP credentials, the endpoint responds with a JSON service-unavailable error rather than reporting a false success.

## Routes

- `/` — Home
- `/about` — About
- `/services` — Service details; service IDs are hash-addressable
- `/products` — Product showcase
- `/products/:slug` — Product details
- `/projects` — Compatibility redirect to `/products`
- `/contact` — Contact form and contact details

## Notes

- Content data is kept in `src/data/siteData.js`; shared UI, page sections, hooks, and animations are separated under `src/`.
- The contact form reports success only after the backend receives an SMTP acceptance response; no live email can be delivered until SMTP environment variables are configured.
- Production hosting, domain/SSL, and staging details are not present in the workspace. Do not deploy or alter production infrastructure until those details and approval are provided.
