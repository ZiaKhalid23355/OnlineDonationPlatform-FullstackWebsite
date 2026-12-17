# Online Donation Platform

A full-stack MERN web app for giving to charitable causes. Donors browse 15 causes, give in under a minute (as a guest or with an account) and watch each cause's photo fill with colour as it gets closer to its goal. Admins manage causes, donations and contact messages. Every total on the site is calculated from real donation records.

**Live demo:** https://zia-donation-platform.vercel.app (one-click demo accounts for a donor and an admin; no sign-up needed)

![Home page: cause photos fill with colour up to their funding level](docs/screenshots/home.webp)

> Brighten is a fictional charity. The checkout is a demo: it never asks for card details and no money is taken. The public demo resets to its starting data every day.

## Features

**Donors**
- Browse causes by area, search them, and sort by featured, progress or amount raised (filters live in the URL, so they can be shared)
- Demo checkout with preset or custom amounts, an optional message and anonymous giving
- Receipt page with a unique reference
- Accounts with a giving history and totals; guest giving works without one

**Admins**
- Overview of totals, monthly trend and latest gifts
- Create, edit, archive and restore causes (causes with donations are archived, never deleted, so history is kept)
- Paginated donations table and a contact-message inbox

**Impact dashboard**
- Live totals, money raised per month, a breakdown by area and the most funded causes
- Every chart has a keyboard-accessible tooltip and a table view

| Cause page | Impact dashboard |
| --- | --- |
| ![Cause page with donation form](docs/screenshots/cause.webp) | ![Impact dashboard with charts](docs/screenshots/impact.webp) |

| Admin: causes | Mobile |
| --- | --- |
| ![Admin cause manager](docs/screenshots/admin.webp) | ![Mobile home and donation form](docs/screenshots/mobile.webp) |

## Tech stack

| Layer | Tools |
| --- | --- |
| Frontend | React 19, React Router, TanStack Query, CSS Modules, Vite |
| Backend | Node.js, Express 5, Mongoose, zod |
| Database | MongoDB Atlas |
| Auth and security | JWT in httpOnly cookies, bcrypt, role-based access, Helmet, rate limiting |
| Testing | Vitest, Supertest, mongodb-memory-server (real MongoDB in memory) |
| CI and hosting | GitHub Actions, Vercel (static site, serverless API, Cron) |

## Architecture

```
client/                React single-page app
  src/components/      Shared UI: FillPhoto, DonatePanel, charts, layout
  src/pages/           Routes: home, causes, cause, impact, account, admin
  src/lib/             API client, React Query hooks, formatting
  public/media/        Compressed cause photos (WebP) and videos (H.264)
server/                Express REST API
  src/routes/          auth, causes, donations, admin, cron, public
  src/models/          User, Cause, Donation, Message
  src/middleware/      auth, validation, rate limits, error handling
  src/services/        impact statistics (MongoDB aggregations)
  src/seed/            demo accounts, causes and donation history
  tests/               API tests against an in-memory MongoDB replica set
api/index.js           Vercel serverless entry: runs the same Express app
```

The site and the API are served from one origin. Locally, Vite proxies `/api` to the Express server; on Vercel, static files come from `client/dist` and `/api/*` runs the Express app as a serverless function.

## Engineering decisions

- **Money is stored in whole cents.** Floating-point euros drift (`0.1 + 0.2 !== 0.3`); integers don't. The API accepts and returns euros.
- **Donations run in a MongoDB transaction.** Recording a gift and updating the cause's total happen together, so totals can never disagree with the records. A test fires 25 simultaneous donations and checks that the total is exact.
- **Sessions use an httpOnly, SameSite=Lax cookie.** Page JavaScript can't read the token, so a script injected through an XSS bug can't steal it, and other sites can't send it with forged requests.
- **The server decides roles.** Sign-up always creates a donor, whatever the request says. Unknown fields are dropped by validation, so a client can't set things like `raisedCents`.
- **Privacy by default.** Emails are never returned by public endpoints, and anonymous gifts show as "Anonymous". In the shared demo admin account, visitors' emails are partly masked.
- **The public demo looks after itself.** Demo data seeds automatically on first start, and a Vercel Cron job (protected by a secret) resets it every day.
- **One page template replaces 15 copies.** The original version had a hand-copied page per cause; now every cause is a database record rendered by one template.

## API

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| GET | `/api/causes` | Public | List causes (`category`, `q`, `sort`) |
| GET | `/api/causes/:slug` | Public | Cause details and recent supporters |
| POST | `/api/donations` | Public | Make a demo donation |
| GET | `/api/donations/receipt/:reference` | Public | Look up a receipt |
| GET | `/api/donations/mine` | Signed in | Giving history and totals |
| GET | `/api/impact` | Public | Live impact statistics |
| POST | `/api/messages` | Public | Send a contact message |
| POST | `/api/auth/register`, `/login`, `/logout`, `/demo` | Public | Accounts and demo sign-in |
| GET | `/api/auth/me` | Public | Current user, or `null` |
| GET, POST, PATCH, DELETE | `/api/admin/...` | Admin | Overview, causes, donations, messages |

Errors share one shape: `{ "message": "...", "fields": { "amount": "The minimum donation is €1." } }`.

## Run it locally

You need Node.js 20+ and a MongoDB replica set (a free MongoDB Atlas cluster works, or a local `mongod --replSet rs0`).

```bash
npm run install:all
cp server/.env.example server/.env   # then set MONGO_URI and JWT_SECRET
npm run seed                         # loads the demo data
npm run dev:api                      # API on http://localhost:5000
npm run dev:web                      # site on http://localhost:5173
```

Demo accounts: `donor@demo.com` and `admin@demo.com`, password `demo1234` (or use the one-click buttons on the sign-in page).

## Tests

```bash
npm test
```

47 API tests cover authentication, roles, validation, the donation transaction under concurrent load, privacy of public responses, admin actions and the demo reset. They run against a real MongoDB replica set started in memory, so no database setup is needed. GitHub Actions runs the tests, linting and a production build on every push.

## Deployment

Deployed on Vercel's free tier with a free MongoDB Atlas cluster. `vercel.json` defines the build, the API rewrite, caching headers and the daily reset job. Environment variables: `MONGODB_URI` (from the Atlas integration), `MONGO_DB_NAME`, `JWT_SECRET`, `CRON_SECRET`, `DEMO_MODE=true` and `SEED_DEMO_DATA=true`.

## Project history

[Version 1](https://github.com/ZiaKhalid23355/OnlineDonationPlatform-FirstFrontendProject) ([live](https://zia-donation-platform-v1.vercel.app)) was a React front end with static pages and a hardcoded revenue chart. This version is a full rebuild: a real database and API, accounts and roles, a new design and an automated test suite. Photos were compressed from about 40 MB to 3 MB and videos from 72 MB to 11 MB.

## Author

Zia Khalid: [LinkedIn](https://www.linkedin.com/in/ziakhalid1) · [GitHub](https://github.com/ZiaKhalid23355)
