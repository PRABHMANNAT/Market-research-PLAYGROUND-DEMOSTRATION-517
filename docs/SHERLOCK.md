# Sherlock beta

Sherlock runs on the existing Next.js founder workspace and Supabase session. The production entry is /founder/pilots. Dashboard, Sherlock and Atlas are the primary founder destinations. Earlier demo modules remain in the repository and do not supply candidates, counts or calendar records to this flow.

## Run the workspace

1. Provision or select a Supabase project. Apply the existing migrations and then 0004–0007 in order. For a project linked with the Supabase CLI, use `supabase db push` after checking the project reference.
2. Set NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY and SUPABASE_SERVICE_ROLE_KEY. Keep the service-role key server-side. Copy .env.example to an ignored .env.local.
3. Add `http://localhost:5189/auth/callback` to the Supabase Auth redirect URLs for local sign-in. Start or restart Next.js with `corepack pnpm dev --port 5189`. Sign in through the existing founder login. Before Supabase is configured, Dashboard shows its layout and a collapsible setup guide. The live API returns 503.
4. The landing site's Join and Sign in links hand off to `/founder/start`. First-time founders complete their context before entering `/founder`. Returning founders with a completed context go directly to their dashboard. Use `/founder/onboarding` to edit the answers.
5. Grant operations access by writing `sherlock_ops: true` to the operator's Supabase **app metadata** via a trusted admin. Ops is at /founder/operations/sherlock. Never use user-editable metadata for this grant.

### Use the landing site's local accounts

To develop the entry flow without Supabase, run the Playgrounds-tester-landing-website checkout on port 5188 with `FOUNDER_PRODUCT_ORIGIN=http://localhost:5189` and `LOCAL_FOUNDER_ACCOUNTS=true`. Set `PLAYGROUND_LOCAL_LANDING_ORIGIN=http://localhost:5188` in this app's ignored `.env.local` and run the founder app on port 5189. Open `http://localhost:5188` and choose **Join workspace**. Both apps must be opened on the hostname `localhost`. The landing server owns the local session and stores startup answers per account. Hosted deployments use the founder app's Supabase configuration.

For a dedicated InGen Student demo login, set `PLAYGROUND_INGEN_DEMO_ACCOUNT_ID` to that account's authenticated UUID in the founder app. Its dashboard opens the populated InGen overview. **Exit demo** returns to the account dashboard.

## Import the network

```powershell
node scripts/import-sherlock-connections.mjs "C:/path/to/connections.csv" --dry-run
node --env-file=.env.local scripts/import-sherlock-connections.mjs "C:/path/to/connections.csv"
```

The normal import stages records as pending approval. Add `--authorized-for-search` only for an import whose records the team has reviewed and approved for searchable use. To approve just part of a list, pass a CSV containing only that eligible subset. Repeat imports safely by source fingerprint and normalized name/organization. The importer recognizes multiple column headings, validates professional context and stores row numbers and reasons for invalid rows. It drops email, phone, relationship notes and LinkedIn values from database writes. It uses LinkedIn URLs in memory as a duplicate signal. It does not copy the CSV into the repository.

Use the service-only `pg_sherlock_privacy(profile_id, action)` RPC for opt-out or removal. Supported actions are `opt_out` and `remove_details`. Removal retains a hashed identity tombstone so an identical profile is not reintroduced by future imports. To correct a record, verify the change against its source and update the canonical profile and provenance through an authorized database operation. Review near-matches manually when an identity or organization changed.

## Start research and reminders

```powershell
node --env-file=.env.local scripts/run-sherlock-worker.mjs
```

Run this as a supervised background process or schedule authenticated calls to `/api/playground/sherlock/worker` on the deployed app. Send `Authorization: Bearer <SHERLOCK_WORKER_SECRET>`. The worker can also be invoked once with `--once`. Schedule it even for a database-only deployment if meeting reminders are required.

Database search and call requests require no model keys. For Groq, set GROQ_API_KEY and SHERLOCK_GROQ_MODEL to a model with JSON object mode, such as `openai/gpt-oss-20b`. For public professional research, set OPENAI_FALLBACK_ENABLED=true, OPENAI_API_KEY, SHERLOCK_OPENAI_MODEL to a Responses model with domain filtering such as `gpt-5-mini`, and SHERLOCK_RESEARCH_DOMAINS to a reviewed list of permitted professional biography domains. The environment template documents beta quotas and provider cost inputs. [Groq structured outputs](https://console.groq.com/docs/structured-outputs) · [OpenAI web search](https://developers.openai.com/api/docs/guides/tools-web-search) · [OpenAI model compatibility](https://developers.openai.com/api/docs/models/gpt-5-mini)

The endpoint first writes eligible indexed network results and then queues enrichment. Groq expands the search vocabulary and proposes research focuses. Optional external batches use public sources on the domain allowlist and accept profiles only when source URLs match tool citations. The worker does not scrape LinkedIn, initiate outreach, fetch private contact details or assume availability. Current identity matching is deterministic; a URL citation is a provenance check, and operators should verify identity before outreach.

An advisory lock and leases enforce concurrency. A lease expiry permits one recovery attempt. Cancelled leases reject new batches. Research uses up to two external calls per job and a per-provider rate limit, budget reservations and usage counters. Keep the reservation amounts conservatively above model and tool costs and enter current provider prices if spending should reconcile against measured token usage. Failed and unpriced calls retain their reservation. Cache entries contain public professional results keyed by a normalized, hashed criteria fingerprint. Similar role and skill queries can reuse research when their hashed keywords substantially overlap within the same geography and approved source set. Raw conversations and startup context are kept out of the shared cache. The dataset is searchable without Groq or OpenAI. There is no paid lookup when the worker secret is unset.

## Connections

Open `/founder/connections` to see saved professionals, recent Sherlock searches, current call requests and the shared calendar. Up to five eligible network profiles are suggested from the latest relevant Sherlock criteria or completed startup context. The lookup uses existing PostgreSQL full-text classifications, relevance and location. It does not call a model. Set `SHERLOCK_CONNECTIONS_LIMIT` to reduce the recommendation cap. Use an approved CRM export with populated industry and expertise fields when available so those classifications can be retained at import.

Migration `0007_playground_connections.sql` adds recommendation and history queries, request changes, pending reschedule fields, and the unavailable status. Founder rescheduling records preferred times for operations while the existing meeting stays confirmed. Confirmed changes and cancellations use the same meeting record as Dashboard.

## Call requests and calendar

Requests, candidates, notifications and audit entries are persisted together. Operators record outreach manually, choose the professional whose availability they verified, then confirm the meeting. Times must carry an explicit offset. Confirmed meetings are displayed in the founder's recorded timezone. Scheduling checks for overlapping bookings for both founder and professional. Enter a Playground Meet reference only when a real session is available. No meeting link is generated by Sherlock.

## Verification and initial limitations

```powershell
node --experimental-strip-types --test scripts/sherlock.test.mjs
corepack pnpm exec tsc --noEmit
corepack pnpm lint
corepack pnpm build
```

The database integration script uses a disposable PostgreSQL WASM instance. Install PGlite in a temporary folder and point SHERLOCK_TEST_POSTGRES_MODULE at its dist/index.js, then run `node scripts/test-sherlock-db.mjs`. Passing a CSV path also exercises private staged ingestion. The script never connects to a production project.

Before opening the beta, run a full signed-in test using the linked Supabase project and confirm the worker is scheduled. Verify one paid call per configured provider, check its token usage and cost, confirm source licences, and review the subset that can be made searchable. SQL-ranked search uses indexed full text, skill expansion and geography. Embedding/vector search, licensed providers beyond the current interface, live market intelligence, email delivery and Meet session creation are follow-up work. Existing Atlas features have their own surface; startupContext is available as a server-only integration point.
