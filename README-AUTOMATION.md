# Macro Terminal — daily market data setup

## What this package changes
- Replaces hardcoded ticker values with values read from `public/data/market.json`.
- Replaces the Macro Pulse cards with the same fetched quotes. If a quote is absent, the UI shows N/A instead of inventing a value.
- Adds a GitHub Actions workflow that runs daily and can also be started manually.
- Other tabs (regime, sector rotation, scorecard, event calendar, written briefs) are still demo placeholders. They are visibly labelled as such; they are not silently presented as live research.

## Data-source caveat
The collector uses `yfinance` against Yahoo Finance's unofficial public endpoints. It requires no API key, but it is not an exchange-authorised feed, may be delayed, may be rate-limited, and may stop working without notice. It is suitable for a low-cost personal prototype, not trading execution or audited reporting. It does not supply verified CPI/GDP releases, RBI/Fed calendars, FPI/DII flows, or AI-generated macro analysis.

## One-time setup for automatic daily refresh + a hosted website

1. Create a **new GitHub repository** (Public is easiest for GitHub Pages; Private repositories may require a paid Pages plan depending on your account).
2. Extract this ZIP on your computer. On the new GitHub repository page, choose **Add file → Upload files**, then upload the *contents* of this project folder (including `.github`, `src`, `public`, `scripts`, `package.json`, and the other root files). Commit the upload to the `main` branch.
3. In that repository, open **Settings → Pages**. Under **Build and deployment**, set **Source** to **GitHub Actions**.
4. Open **Actions → Update daily market data and publish site → Run workflow**. Wait for the run to finish. It fetches quotes, builds the website, and publishes it.
5. GitHub will show your website URL under **Settings → Pages**. Save that URL. The same workflow runs automatically at about **05:00 India time, Monday–Saturday**, and republishes the site after refreshing data.

You do this setup once. You do not paste JSON each day. The existing Bolt-hosted URL is not changed automatically; publishing the updated source to GitHub Pages creates a new URL. Replacing the Bolt-hosted deployment requires access to that hosting account.

## Local test
```bash
npm install
npm run build
python -m pip install yfinance
python scripts/update_market_data.py
npm run dev
```

## Honest status
A scheduled quote feed is not the same thing as a complete live macro-intelligence system. To automate official macro releases, FPI/DII flows, policy calendars, and the written strategist brief, additional reliable source integrations and (for generated analysis) a secured AI service are still required. Never put provider/API secrets in frontend code.
