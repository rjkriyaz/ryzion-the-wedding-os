# Deployment

> Supersedes the earlier `/DEPLOYMENT.md` in the repo root — this file is the single source of truth going forward.

## Environments

Three isolated Lovable projects, one Supabase per project.

| Env | Project | `VITE_APP_ENV` | Banner |
| --- | --- | --- | --- |
| Development | `ryzion-dev` | `development` | red |
| Staging | `ryzion-staging` | `staging` | orange |
| Production | `ryzion-prod` | `production` | hidden |

See `ENVIRONMENTS.md` for the promotion runbook.

## Secrets

| Secret | Server-only | How to set |
| --- | --- | --- |
| `SUPABASE_URL` / `VITE_SUPABASE_URL` | mixed | Cloud auto |
| `SUPABASE_PUBLISHABLE_KEY` / `VITE_SUPABASE_PUBLISHABLE_KEY` | mixed | Cloud auto |
| `SUPABASE_SERVICE_ROLE_KEY` | yes | Cloud auto |
| `SUPABASE_DB_URL` | yes | Cloud auto |
| `LOVABLE_API_KEY` | yes | Cloud auto |
| `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` / `RAZORPAY_WEBHOOK_SECRET` | yes | `add_secret` |
| `DEV_SUPER_ADMIN_EMAIL` / `DEV_SUPER_ADMIN_PASSWORD` | yes | `add_secret` (per-env) |

## Supabase

Managed by Lovable Cloud. No dashboard access required. Migrations replayed in filename order.

## Storage

Bucket `ryzion-media` (private) created via migration. Provider swap = data copy job (see `STORAGE_ARCHITECTURE.md`).

## Email

Only Supabase Auth transactional. Custom domain email is planned.

## Domain / SSL

Custom domain configured per-project in Lovable Cloud → Domains. SSL auto.

## Deployment Checklist (before flipping prod)

- [ ] All migrations replayed in prod DB
- [ ] Razorpay LIVE keys set
- [ ] Custom domain live + SSL green
- [ ] Env banner hidden (`VITE_APP_ENV=production`)
- [ ] Superadmin bootstrapped
- [ ] Backups enabled (prod only)
- [ ] `is_demo` rows purged
- [ ] Password HIBP + email verification enabled (Supabase Auth settings)
- [ ] Rate limits on sensitive server fns (planned)

## Rollback

- Code: remix a prior commit / snapshot in Lovable, redeploy.
- DB: replay compensating migration. **Never** replay data from lower env into prod.
- Storage: retain original files 30 days after any provider migration.
