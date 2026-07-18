# DEPLOYMENT — Ryzion Low-Cost Production Stack

## Target architecture

| Layer | Provider | Plan |
| --- | --- | --- |
| Frontend | Vercel | Hobby (free) |
| Backend / API | Supabase (server fns run on Vercel edge) | Free/Pro |
| Database | Supabase Postgres | Free/Pro |
| Auth | Supabase Auth | included |
| Storage | Backblaze B2 | pay-per-GB |
| CDN | Cloudflare | Free |
| DNS | Cloudflare | Free |
| Domain | Cloudflare Registrar | at-cost |

## Deployment order

1. **Provision Supabase** — already provisioned by Lovable Cloud; nothing to migrate.
2. **Create Backblaze bucket** `ryzion-dev` (private). Repeat for `ryzion-test` and `ryzion-prod` later.
3. **Create Cloudflare zone** for your domain, set DNS to Vercel target (`cname.vercel-dns.com`).
4. **Register domain** at Cloudflare Registrar.
5. **Import repo into Vercel**, set env vars from `ENVIRONMENT_VARIABLES.md`.
6. **First deploy** → smoke-test with `PRODUCTION_CHECKLIST.md`.
7. **Flip Cloudflare proxy ON** once the origin is stable.

See `VERCEL_SETUP.md`, `SUPABASE_SETUP.md`, `BACKBLAZE_SETUP.md`, `CLOUDFLARE_SETUP.md` for step-by-step wiring.

## Rollback

Follow `ROLLBACK_PLAN.md`. Code rollbacks in Vercel are instant; DB rollbacks require compensating migrations.
