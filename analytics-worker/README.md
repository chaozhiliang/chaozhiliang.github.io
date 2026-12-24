# First-party portfolio analytics

This small Worker + D1 collector is written for this portfolio. It is not Plausible and does not use a third-party analytics dashboard. The website sends page path, referrer hostname, device class, a random tab-session ID and server receipt time. It does not store raw IP addresses, names, email addresses, full referrer URLs or query strings.

The public collector accepts `POST /v1/track`. The private dashboard API is `GET /v1/stats?range=7d` (or `30d`) and requires `X-Analytics-Key`.

## Deploy

The production collector for this portfolio is deployed at `https://chaozhi-portfolio-analytics.chaozhi-liang1.workers.dev` and uses the `chaozhi-portfolio-analytics` D1 database. The local `wrangler.toml` now contains that database ID and the website's collector endpoint is configured in `assets/analytics-config.js`.

The production `ADMIN_KEY` is stored as an encrypted Cloudflare Worker secret. A local copy is kept in the ignored file `analytics-worker/admin-key.txt`; never commit or share that file.

1. Create a Cloudflare D1 database named `chaozhi-portfolio-analytics` in your own Cloudflare account.
2. Put the database ID in `wrangler.toml` in place of `REPLACE_WITH_D1_DATABASE_ID`.
3. From this folder, run `npx wrangler d1 execute chaozhi-portfolio-analytics --remote --file=schema.sql`.
4. Set a private dashboard key with `npx wrangler secret put ADMIN_KEY`.
5. Deploy with `npx wrangler deploy`.
6. Copy the resulting Worker URL into `assets/analytics-config.js` as the `endpoint` value. The frontend tracker is intentionally inactive until that value is set.

The Worker only accepts dashboard requests from origins in `ALLOWED_ORIGINS`. Add any production custom domain there if the portfolio later moves to one.

## Dashboard

Open `/admin/analytics.html`, enter the deployed Worker URL and dashboard key, then select **Connect**. Until a collector is deployed and connected, the dashboard shows zeroes and an explicit “No live data yet” message. It never fills the page with fabricated visit counts. The key is kept in the current browser tab's `sessionStorage` and is not committed to the repository.
