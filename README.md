# AI Studio — A2E AI Platform

A React + Vite + TypeScript starter for an AI creation dashboard powered by the A2E API. It includes a Supabase authentication shell, a server-side Netlify Function proxy, and a starter database schema.

## Status

This is a starter scaffold, not a complete production clone. The tool cards are UI entry points; exact A2E routes, request/response schemas, task polling, uploads, billing, and production credit enforcement still need to be wired to the current A2E API documentation.

## Stack

- React, Vite, TypeScript
- Supabase Auth and Postgres
- Netlify Functions

## Local setup

1. Install Node.js 20 or newer.
2. Run `npm install`.
3. Copy `.env.example` to `.env` and fill in the public Supabase URL and anon key.
4. Run `npm run dev`.

## Supabase setup

Run `supabase/schema.sql` in the Supabase SQL Editor. Enable Email authentication. The schema creates user profiles, credit accounts, a credit ledger, and generation task records with row-level security.

## Netlify environment variables

Set these in Netlify site settings (never put server secrets in `VITE_` variables):

- `A2E_API_KEY` — A2E secret API key
- `A2E_BASE_URL` — A2E API base URL
- `A2E_TOOL_ROUTES` — JSON mapping of UI tool IDs to verified A2E endpoint paths
- `SUPABASE_URL` — Supabase project URL
- `SUPABASE_SERVICE_ROLE_KEY` — Supabase service-role secret
- `VITE_SUPABASE_URL` — Supabase project URL exposed to the browser
- `VITE_SUPABASE_ANON_KEY` — Supabase anon/public key

The A2E proxy validates the caller's Supabase access token before forwarding configured routes. Do not expose `A2E_API_KEY` or `SUPABASE_SERVICE_ROLE_KEY` to the browser.

## Build and deploy

- Build command: `npm run build`
- Publish directory: `dist`
- Netlify Functions directory: `netlify/functions`

`netlify.toml` contains the build and SPA redirect configuration.

## Next implementation steps

1. Verify each A2E endpoint and payload against the current A2E developer documentation.
2. Implement per-tool forms, uploads, async task polling, and result rendering.
3. Add server-side atomic credit debit/refund and admin-only controls using database functions and role checks.
4. Add payment provider integration and production security headers after allowed API origins and custom domain are known.

## License

No license has been selected yet.
