// Cognito settings are injected at build/dev time via Vite env vars.
// Copy .env.example to .env and fill in the IDs produced by `npm run setup:floci`.
export const COGNITO_CLIENT_ID: string = import.meta.env.VITE_COGNITO_CLIENT_ID ?? ''

// All AWS calls go through the same-origin "/aws" path, which the Vite dev
// server proxies to Floci (see vite.config.ts).
export const AWS_ENDPOINT: string = `${window.location.origin}/aws`

export const AWS_REGION: string = import.meta.env.VITE_AWS_REGION ?? 'us-east-1'
