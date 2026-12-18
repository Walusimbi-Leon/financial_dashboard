# 💰 SGSS Financial Dashboard

Live portfolio net worth, spending ($0), YouTube channel (@sgss-1), published books, applications, future plans, and Paystack revenue for **SGSS** — built by Walusimbi Leon.

- **Production (`main` branch)**: https://financial-dashboard.walusimbileon1.workers.dev
- **Development (`dev` branch)**: https://financial-dashboard-dev.walusimbileon1.workers.dev

## Branching & Deployment Workflow
1. Always update and test changes on the **`dev`** branch first (`npm run deploy:dev`).
2. Verify on the dev worker (`https://financial-dashboard-dev.walusimbileon1.workers.dev`).
3. Merge **`dev`** into **`main`** and deploy production (`npm run deploy`).

## What it tracks
- **YouTube Channel Asset**: [Walusimbi Leon (@sgss-1)](https://www.youtube.com/@sgss-1) included in net worth valuation.
- **Published Books**: Only books available on **Amazon**, inside **[YouBooks](https://youbooks.walusimbileon1.workers.dev/)**, or published as **free YouTube audiobooks** (unpublished GitHub-only drafts excluded).
- **Games & Applications**: Live Cloudflare Workers, Cloudflare Pages apps, Android apps, and Discord Activities.
- **Spending & Revenue**: Free-tier $0 monthly spend and [Donate to SGSS](https://donate-to-sgss.pages.dev) Paystack tracking.

## Local generation
```bash
node scripts/generate.mjs
```
