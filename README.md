# Floci × Cognito React Demo

A minimal **React + TypeScript** single-page app that authenticates against
**Amazon Cognito** running on [**Floci**](https://github.com/floci-io/floci), the
free local AWS emulator. It demonstrates a full browser login flow
(`InitiateAuth` with `USER_PASSWORD_AUTH`) plus an authenticated `GetUser` call —
entirely offline, no AWS account required.

## Why the Vite proxy?

Floci's `cognito-idp` endpoint does **not** emit CORS headers, so a browser SPA
cannot call `http://localhost:4566` directly (the preflight is rejected). This
demo routes all AWS calls through the same-origin path `/aws`, which the Vite dev
server proxies to Floci. See [`vite.config.ts`](./vite.config.ts).

> Server-side code (Node/SSR/test runners) is unaffected by CORS and can call
> Floci directly.

## Prerequisites

- Node.js 18+
- Docker (to run Floci)

## Quick start

```bash
# 1. Start Floci (compat image bundles the AWS CLI used by the setup script)
docker run -d --name floci-test -p 4566:4566 floci/floci:latest-compat

# 2. Install dependencies
npm install

# 3. Create the Cognito user pool / app client / demo user and write .env
npm run setup:floci
#   -> demo user: demo@example.com / Passw0rd!23

# 4. Run the app
npm run dev
# open http://127.0.0.1:5173 and click "ログイン"
```

## Scripts

| Script                            | Description                                            |
| --------------------------------- | ------------------------------------------------------ |
| `npm run dev`                     | Start the Vite dev server (with the Floci proxy)       |
| `npm run build`                   | Type-check and build for production                    |
| `npm run typecheck`               | Run `tsc --noEmit`                                     |
| `npm run lint` / `lint:fix`       | ESLint (flat config + typescript-eslint)               |
| `npm run format` / `format:check` | Prettier                                               |
| `npm run test:e2e`                | Playwright E2E login test (auto-starts the dev server) |
| `npm run setup:floci`             | Provision Cognito resources in Floci and write `.env`  |

## End-to-end test

[`tests/login.spec.ts`](./tests/login.spec.ts) drives a real headless browser to:

1. log in through the proxied Cognito endpoint and assert tokens are returned,
2. confirm that a **direct** cross-origin call to Floci is blocked by CORS
   (proving why the proxy is necessary).

```bash
npx playwright install chromium   # first time only
npm run test:e2e
```

## Configuration

Settings come from Vite env vars (see [`.env.example`](./.env.example)):

| Variable                 | Meaning                                          |
| ------------------------ | ------------------------------------------------ |
| `VITE_COGNITO_CLIENT_ID` | Cognito app client id (written by `setup:floci`) |
| `VITE_AWS_REGION`        | AWS region label (default `us-east-1`)           |

## License

[MIT](./LICENSE)
