#!/usr/bin/env node
/**
 * Generates a self-contained index.html financial dashboard from data/portfolio.json
 * Deterministic (no external AI required). Optionally enhanced later with big-pickle.
 */
import { readFileSync, writeFileSync, mkdirSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, '..');
const dataPath = join(root, 'data', 'portfolio.json');

const raw = readFileSync(dataPath, 'utf8');
const data = JSON.parse(raw);

// Recalculate totals from products
const games = data.products.games || [];
const books = data.products.books || [];
const sites = data.products.websitesApps || [];

const sum = (arr) => arr.reduce((s, p) => s + (Number(p.estimatedWorth) || 0), 0);
const gamesWorth = sum(games);
const booksWorth = sum(books);
const sitesWorth = sum(sites);
const totalWorth = gamesWorth + booksWorth + sitesWorth;
const productCount = games.length + books.length + sites.length;

data.summary.totalPortfolioWorth = totalWorth;
data.summary.productCount = productCount;
data.summary.currentMonthlySpend = data.spending?.total ?? 0;
data.summary.lifetimeRevenue = data.revenue?.lifetimeTotal ?? 0;
data.lastUpdated = new Date().toISOString();

// Persist recalculated numbers
writeFileSync(dataPath, JSON.stringify(data, null, 2) + '\n');

const fmt = (n) => new Intl.NumberFormat('en-US', { style: 'currency', currency: data.currency || 'USD', maximumFractionDigits: 0 }).format(n);
const fmtDate = (iso) => new Date(iso).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' }) + ' UTC';

const productRows = (list, emoji) => list.map(p => `
      <tr>
        <td class="name">${emoji} ${escapeHtml(p.name)}</td>
        <td>${escapeHtml(p.type || '')}</td>
        <td><span class="badge">${escapeHtml(p.status || '')}</span></td>
        <td class="worth">${fmt(p.estimatedWorth)}</td>
      </tr>`).join('');

function escapeHtml(s) {
  return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

const planRows = (data.futurePlans || []).map(p => `
      <tr>
        <td>${escapeHtml(p.item)}</td>
        <td>${fmt(p.estimatedMonthly)}/mo</td>
        <td>${escapeHtml(p.trigger)}</td>
        <td><span class="prio ${p.priority?.toLowerCase()}">${escapeHtml(p.priority || '')}</span></td>
      </tr>`).join('');

const spendRows = (data.spending?.items || []).map(i => `
      <tr>
        <td>${escapeHtml(i.name)}</td>
        <td class="worth">${fmt(i.cost)}</td>
        <td class="muted">${escapeHtml(i.note || '')}</td>
      </tr>`).join('');

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>💰 SGSS Financial Dashboard</title>
<style>
:root {
  --bg: #0a1628;
  --card: #12263a;
  --card2: #1a3348;
  --border: #2a4a66;
  --text: #e8f0f8;
  --muted: #8ba3b8;
  --gold: #f0c14b;
  --green: #3ecf8e;
  --blue: #5b9fd4;
  --red: #ff7b7b;
  --purple: #a78bfa;
}
* { box-sizing: border-box; margin: 0; padding: 0; }
body {
  background: radial-gradient(900px 500px at 30% -10%, #1a3a5c 0%, var(--bg) 55%) fixed, var(--bg);
  color: var(--text);
  font-family: "Segoe UI", system-ui, -apple-system, sans-serif;
  padding: 24px 16px 48px;
  line-height: 1.45;
}
.wrap { max-width: 1100px; margin: 0 auto; }
h1 { font-size: 28px; margin-bottom: 4px; display: flex; align-items: center; gap: 10px; }
.sub { color: var(--muted); font-size: 14px; margin-bottom: 22px; }
.cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 14px; margin-bottom: 28px; }
.card {
  background: var(--card);
  border: 1px solid var(--border);
  border-radius: 14px;
  padding: 18px 16px;
}
.card .label { color: var(--muted); font-size: 12px; text-transform: uppercase; letter-spacing: .4px; }
.card .value { font-size: 26px; font-weight: 700; margin-top: 8px; color: var(--gold); }
.card .value.green { color: var(--green); }
.card .value.blue { color: var(--blue); }
.card .hint { font-size: 11px; color: var(--muted); margin-top: 6px; }
section { margin-bottom: 32px; }
h2 { font-size: 18px; margin-bottom: 12px; color: var(--text); display: flex; align-items: center; gap: 8px; }
.table-wrap {
  overflow-x: auto;
  background: var(--card);
  border: 1px solid var(--border);
  border-radius: 14px;
}
table { border-collapse: collapse; width: 100%; font-size: 13.5px; }
th, td { padding: 10px 14px; text-align: left; border-bottom: 1px solid var(--border); }
th {
  color: var(--muted);
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: .4px;
  background: var(--card2);
  position: sticky; top: 0;
}
td.worth, th.worth { text-align: right; font-variant-numeric: tabular-nums; }
td.name { font-weight: 600; }
.badge {
  display: inline-block;
  background: var(--card2);
  border: 1px solid var(--border);
  border-radius: 20px;
  padding: 2px 9px;
  font-size: 11px;
  color: var(--muted);
}
.prio { font-size: 11px; font-weight: 600; padding: 2px 8px; border-radius: 6px; }
.prio.high { background: rgba(255,123,123,.15); color: var(--red); }
.prio.medium { background: rgba(240,193,75,.15); color: var(--gold); }
.prio.low { background: rgba(62,207,142,.12); color: var(--green); }
.muted { color: var(--muted); font-size: 12.5px; }
.note {
  background: var(--card2);
  border-left: 3px solid var(--blue);
  padding: 12px 16px;
  border-radius: 0 10px 10px 0;
  font-size: 13px;
  color: var(--muted);
  margin-top: 12px;
}
a { color: var(--blue); text-decoration: none; }
a:hover { text-decoration: underline; }
footer { margin-top: 36px; text-align: center; color: var(--muted); font-size: 12px; }
.grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
@media (max-width: 720px) { .grid-2 { grid-template-columns: 1fr; } }
</style>
</head>
<body>
<div class="wrap">
  <h1>💰 SGSS Financial Dashboard</h1>
  <p class="sub">Portfolio worth · Current spend ($0) · Future plans · Paystack revenue &nbsp;·&nbsp; Updated ${fmtDate(data.lastUpdated)}</p>

  <div class="cards">
    <div class="card">
      <div class="label">Total Portfolio Worth</div>
      <div class="value">${fmt(totalWorth)}</div>
      <div class="hint">Estimated development / market value of all products</div>
    </div>
    <div class="card">
      <div class="label">Current Monthly Spend</div>
      <div class="value green">${fmt(data.spending?.total ?? 0)}</div>
      <div class="hint">Everything currently runs on free tiers</div>
    </div>
    <div class="card">
      <div class="label">Lifetime Revenue (Paystack)</div>
      <div class="value blue">${fmt(data.revenue?.lifetimeTotal ?? 0)}</div>
      <div class="hint">Donations via support page</div>
    </div>
    <div class="card">
      <div class="label">Products Tracked</div>
      <div class="value" style="color:var(--purple)">${productCount}</div>
      <div class="hint">Games · Books · Websites & Apps</div>
    </div>
  </div>

  <section>
    <h2>🎮 Games <span class="muted" style="font-weight:400;font-size:14px">(${games.length}) · ${fmt(gamesWorth)}</span></h2>
    <div class="table-wrap">
      <table>
        <thead><tr><th>Product</th><th>Type</th><th>Status</th><th class="worth">Est. Worth</th></tr></thead>
        <tbody>${productRows(games, '🎮')}</tbody>
      </table>
    </div>
  </section>

  <section>
    <h2>📚 Books <span class="muted" style="font-weight:400;font-size:14px">(${books.length}) · ${fmt(booksWorth)}</span></h2>
    <div class="table-wrap">
      <table>
        <thead><tr><th>Title</th><th>Type</th><th>Status</th><th class="worth">Est. Worth</th></tr></thead>
        <tbody>${productRows(books, '📖')}</tbody>
      </table>
    </div>
  </section>

  <section>
    <h2>🌐 Websites & Apps <span class="muted" style="font-weight:400;font-size:14px">(${sites.length}) · ${fmt(sitesWorth)}</span></h2>
    <div class="table-wrap">
      <table>
        <thead><tr><th>Product</th><th>Type</th><th>Status</th><th class="worth">Est. Worth</th></tr></thead>
        <tbody>${productRows(sites, '🌐')}</tbody>
      </table>
    </div>
  </section>

  <div class="grid-2">
    <section>
      <h2>💸 Current Spending</h2>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Service</th><th class="worth">Cost</th><th>Note</th></tr></thead>
          <tbody>${spendRows}</tbody>
        </table>
      </div>
      <p class="note">All tools we use today (GitHub Actions, free OpenCode models, Cloudflare free plan, Vercel, Firebase Spark, Discord, etc.) cost <strong>$0</strong>.</p>
    </section>

    <section>
      <h2>🗺️ Future Spending Plans</h2>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Item</th><th>Est. Monthly</th><th>Trigger</th><th>Priority</th></tr></thead>
          <tbody>${planRows}</tbody>
        </table>
      </div>
    </section>
  </div>

  <section>
    <h2>💳 Revenue — Paystack</h2>
    <div class="cards" style="margin-bottom:12px">
      <div class="card">
        <div class="label">Lifetime donations</div>
        <div class="value blue">${fmt(data.revenue?.lifetimeTotal ?? 0)}</div>
      </div>
      <div class="card">
        <div class="label">Support page</div>
        <div class="value" style="font-size:16px;margin-top:10px">
          <a href="${data.revenue?.supportPage || 'https://walusimbi-leon1.github.io/voice-support/'}" target="_blank" rel="noopener">Open support / donate →</a>
        </div>
      </div>
    </div>
    <p class="note">${escapeHtml(data.revenue?.note || '')}<br>
    This is currently the <strong>only</strong> revenue stream from all SGSS products. To show live totals, add the <code>PAYSTACK_SECRET_KEY</code> repository secret and the weekly Action can pull real transaction data.</p>
  </section>

  <footer>
    SGSS · Walusimbi Leon · Generated ${fmtDate(data.lastUpdated)} ·
    <a href="https://github.com/Walusimbi-Leon1/financial_dashboard">Source</a> ·
    Data driven by <code>data/portfolio.json</code>
  </footer>
</div>
</body>
</html>`;

writeFileSync(join(root, 'index.html'), html);
console.log(`✅ Dashboard generated. Total portfolio worth: ${fmt(totalWorth)} across ${productCount} products.`);
