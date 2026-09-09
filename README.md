# 💰 SGSS Financial Dashboard

Live portfolio value, spending (currently $0), future plans, and Paystack donation revenue for **SGSS** (Spiritual Growth & Scientific Studies) — all the games, books, websites, and apps built by Walusimbi Leon.

**Live dashboard:** https://walusimbi-leon1.github.io/financial_dashboard/

## What it shows

| Section | Description |
|---------|-------------|
| **Portfolio Worth** | Estimated development / market value of all products (Discord games, browser games, books, websites, apps). Values rise when new products ship. |
| **Spending** | Current monthly spend is **$0**. Everything runs on free tiers (GitHub Actions, free OpenCode models, Cloudflare free plan, Vercel free, Firebase free, Discord free, etc.). |
| **Future Spending Plans** | Roadmap for when we start paying: paid OpenCode / AI models, Cloudflare paid plans, domains, etc. |
| **Revenue (Paystack)** | Donations and support payments via [Paystack](https://walusimbi-leon1.github.io/voice-support/). Currently the only revenue stream. |

## How it works

| Piece | What it does |
|-------|--------------|
| **GitHub Actions** (`weekly-update.yml`) | Runs every Monday + manual trigger |
| **data/portfolio.json** | Source of truth for products, estimated values, spending, plans, revenue |
| **scripts/generate.mjs** | Builds a polished, self-contained `index.html` from the JSON (deterministic + optional big-pickle enhancement) |
| **GitHub Pages** | Serves the dashboard for free |

## Enabling GitHub Pages (one-time)

1. Go to the repo **Settings → Pages**
2. Under **Build and deployment → Source**, choose **GitHub Actions**
3. The next successful workflow run will publish the site to  
   `https://walusimbi-leon1.github.io/financial_dashboard/`

## Secrets (optional, for live revenue)

| Secret | Purpose |
|--------|---------|
| `PAYSTACK_SECRET_KEY` | (Optional) Live key to pull real transaction totals into `data/portfolio.json` |
| `OPENCODE_API_KEY` | (Optional) For AI-enhanced dashboard generation via big-pickle |

Without these secrets the dashboard still works perfectly with the static / estimated data.

## Updating product worth

- Add or edit entries in `data/portfolio.json` under `products`.
- Or let the weekly Action + Grok automation detect new public repos that look like games/books and propose updates.
- Estimated values are conservative development-cost equivalents (not sale prices). They increase the total SGSS portfolio worth when new titles ship.

## Local generation

```bash
node scripts/generate.mjs
```

Built with ❤️ for SGSS — free forever until we choose to scale.
