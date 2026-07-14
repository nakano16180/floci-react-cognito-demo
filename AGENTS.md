# Repository Guidelines

## Project Structure & Module Organization

Application code lives in `src/`: `main.tsx` mounts React, `App.tsx` contains the Cognito login flow and UI, and `config.ts` reads Vite environment variables. Browser tests are in `tests/`, currently `tests/login.spec.ts`. `scripts/setup-floci.sh` provisions the local Cognito resources and writes `.env`. Root configuration files include `vite.config.ts`, `playwright.config.ts`, `eslint.config.js`, and `tsconfig.json`. Build output goes to `dist/` and must not be committed.

## Build, Test, and Development Commands

- `npm install`: install dependencies from `package-lock.json`.
- `npm run setup:floci`: create the Floci user pool, app client, and demo user.
- `npm run dev`: start Vite at `http://127.0.0.1:5173` with the `/aws` proxy.
- `npm run build`: type-check and create a production build.
- `npm run typecheck`: run TypeScript validation without emitting files.
- `npm run lint`: check source and configuration files with ESLint.
- `npm run format:check`: verify Prettier formatting.
- `npm run test:e2e`: run Playwright login and CORS tests.

## Coding Style & Naming Conventions

Use strict TypeScript and React function components. Follow the repository Prettier settings: two-space indentation, single quotes, no semicolons, trailing commas where ES5 permits, and a 100-character line width. Use `PascalCase` for React components and types, `camelCase` for functions and variables, and uppercase snake case for exported configuration constants such as `AWS_REGION`. Run `npm run lint` and `npm run format:check` before submitting changes.

## Testing Guidelines

Use Playwright for browser-level behavior. Name test files `*.spec.ts` under `tests/` and select stable UI elements through `data-testid` attributes. Tests require Floci on port `4566` and resources created by `npm run setup:floci`. No coverage threshold is configured; add assertions for each changed authentication or proxy behavior.

## Commit & Pull Request Guidelines

The history currently contains only `Initial commit: Floci x Cognito React demo`, so no broader convention is established. Use concise, imperative commit subjects, for example `Add refresh-token login test`. Keep commits focused. Pull requests should explain the behavior change, list verification commands, link related issues, and include screenshots for visible UI changes. Do not commit `.env`, tokens, passwords beyond documented demo credentials, or generated Playwright reports.
