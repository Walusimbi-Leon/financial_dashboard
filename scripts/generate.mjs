#!/usr/bin/env node
/**
 * Generates a self-contained index.html financial dashboard from data/portfolio.json
 * Deterministic (no external AI required).
 */
import { readFileSync, writeFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const dataPath = join(root, "data", "portfolio.json");
const raw = readFileSync(dataPath, "utf8");
const data = JSON.parse(raw);

const games = data.products.games || [];
const books = data.products.books || [];
const websites = data.products.websites || [];
const androidApps = data.products.androidApps || [];
const windowsApps = data.products.windowsApps || [];
const media = data.products.mediaChannels || [];

const sum = (arr) => arr.reduce((s, p) => s + (Number(p.estimatedWorth) || 0), 0);
const gamesWorth = sum(games);
const booksWorth = sum(books);
const websitesWorth = sum(websites);
const androidWorth = sum(androidApps);
const windowsWorth = sum(windowsApps);
const mediaWorth = sum(media);
const totalWorth = gamesWorth + booksWorth + websitesWorth + androidWorth + windowsWorth + mediaWorth;
const productCount = games.length + books.length + websites.length + androidApps.length + windowsApps.length + media.length;

data.summary.totalPortfolioWorth = totalWorth;
data.summary.productCount = productCount;
data.summary.currentMonthlySpend = data.spending?.total ?? 0;
data.summary.lifetimeRevenue = data.revenue?.lifetimeTotal ?? 0;
data.lastUpdated = new Date().toISOString();

const monthlyGoal = data.monthlyGoal || { target: 75000, monthLabel: "December 2026", entries: [] };
const monthlyTarget = Number(monthlyGoal.target) || 75000;
const monthlyEntries = Array.isArray(monthlyGoal.entries) ? monthlyGoal.entries : [];
const monthlyAdded = monthlyEntries.reduce((s, e) => s + (Number(e.worth) || 0), 0);
const monthlyPct = Math.min(100, Math.round((monthlyAdded / monthlyTarget) * 100));
const monthlyReached = monthlyAdded >= monthlyTarget;
const monthlyLeft = Math.max(0, monthlyTarget - monthlyAdded);
const monthLabel = monthlyGoal.monthLabel || monthlyGoal.month || "This Month";

const ytStats = media[0]?.stats || {};
const ytVideos = Number(ytStats.videos ?? 160).toLocaleString("en-US");
const ytViews = Number(ytStats.views ?? 4817).toLocaleString("en-US");
const ytSubs = Number(ytStats.subscribers ?? 14).toLocaleString("en-US");
const ytSeries = ytStats.audiobookSeries ?? 5;

writeFileSync(dataPath, JSON.stringify(data, null, 2) + "\n");

const fmt = (n) => new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: data.currency || "USD",
  maximumFractionDigits: 0
}).format(n);

const fmtDate = (iso) => new Date(iso).toLocaleString("en-GB", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "UTC"
}) + " UTC";

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function statusClass(status = "") {
  const s = status.toLowerCase();
  if (s.includes("amazon")) return "badge badge-gold";
  if (s.includes("youtube")) return "badge badge-red";
  if (s.includes("youbooks")) return "badge badge-blue";
  if (s.includes("channel")) return "badge badge-red";
  if (s.includes("live")) return "badge badge-green";
  return "badge";
}

const productRows = (list, emoji, emptyMessage = "No items added yet.") => {
  if (!list.length) {
    return `      <tr>
        <td colspan="4" class="empty-row">${escapeHtml(emptyMessage)}</td>
      </tr>`;
  }
  return list.map((p) => {
    const nameHtml = p.url
      ? `<a href="${escapeHtml(p.url)}" target="_blank" rel="noopener">${escapeHtml(p.name)}</a>`
      : escapeHtml(p.name);
    return `      <tr>
        <td class="name">${emoji} ${nameHtml}</td>
        <td>${escapeHtml(p.type || "")}</td>
        <td><span class="${statusClass(p.status)}">${escapeHtml(p.status || "")}</span></td>
        <td class="worth">${fmt(p.estimatedWorth)}</td>
      </tr>`;
  }).join("\n");
};

const planRows = (data.futurePlans || []).map((p) => `      <tr>
        <td>${escapeHtml(p.item)}</td>
        <td>${fmt(p.estimatedMonthly)}/mo</td>
        <td>${escapeHtml(p.trigger)}</td>
        <td><span class="prio ${escapeHtml((p.priority || "").toLowerCase())}">${escapeHtml(p.priority || "")}</span></td>
      </tr>`).join("\n");

const spendRows = (data.spending?.items || []).map((i) => `      <tr>
        <td>${escapeHtml(i.name)}</td>
        <td class="worth">${fmt(i.cost)}</td>
        <td class="muted">${escapeHtml(i.note || "")}</td>
      </tr>`).join("\n");

const bookBreakdown = data.summary?.bookBreakdown || {};
const pct = (part) => totalWorth > 0 ? Math.round((part / totalWorth) * 100) : 0;

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>SGSS Financial Dashboard</title>
<link rel="icon" type="image/jpeg" href="/favicon.jpeg">
<link rel="shortcut icon" type="image/jpeg" href="/favicon.jpeg">
<link rel="apple-touch-icon" href="/favicon.jpeg">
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
.wrap { max-width: 1120px; margin: 0 auto; }
.title-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; margin-bottom: 4px; }
h1 { font-size: 28px; display: flex; align-items: center; gap: 10px; }
.brand-icon { width: 36px; height: 36px; border-radius: 8px; object-fit: cover; border: 1px solid var(--border); }
.env-badge { display: none; font-size: 11px; font-weight: 700; letter-spacing: .6px; padding: 4px 10px; border-radius: 999px; background: rgba(240,193,75,.16); color: var(--gold); border: 1px solid rgba(240,193,75,.4); }
.sub { color: var(--muted); font-size: 14px; margin-bottom: 22px; }

.hero-row { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; margin-bottom: 14px; }
@media (max-width: 760px) { .hero-row { grid-template-columns: 1fr; } }
.card {
  background: var(--card);
  border: 1px solid var(--border);
  border-radius: 14px;
  padding: 16px 18px;
}
.hero-worth { display: flex; flex-direction: column; justify-content: space-between; background: linear-gradient(145deg, #142c44, var(--card)); border-color: #355b7d; }
.hero-worth .value { font-size: 32px; font-weight: 800; margin-top: 6px; color: var(--gold); letter-spacing: -0.5px; }
.goal-card { display: flex; flex-direction: column; justify-content: space-between; background: linear-gradient(145deg, #132940, var(--card)); border-color: #355b7d; }
.goal-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; }
.goal-nums { display: flex; align-items: baseline; gap: 6px; margin-top: 6px; flex-wrap: wrap; }
.goal-current { font-size: 26px; font-weight: 800; color: var(--gold); font-variant-numeric: tabular-nums; }
.goal-current.reached { color: var(--green); }
.goal-target { font-size: 13.5px; color: var(--muted); font-variant-numeric: tabular-nums; }
.goal-status { font-size: 11px; font-weight: 700; padding: 3px 9px; border-radius: 999px; background: rgba(240,193,75,.14); color: var(--gold); border: 1px solid rgba(240,193,75,.35); white-space: nowrap; }
.goal-status.reached { background: rgba(62,207,142,.15); color: var(--green); border-color: rgba(62,207,142,.4); }
.progress-track { width: 100%; height: 8px; background: #0d1d2e; border: 1px solid var(--border); border-radius: 999px; overflow: hidden; margin: 10px 0 8px; }
.progress-fill { height: 100%; background: linear-gradient(90deg, var(--gold), #ffd970); border-radius: 999px; }
.progress-fill.reached { background: linear-gradient(90deg, #2bb673, var(--green)); }

.cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 14px; margin-bottom: 24px; }
.card .label { color: var(--muted); font-size: 12px; text-transform: uppercase; letter-spacing: .4px; }
.card .value { font-size: 26px; font-weight: 700; margin-top: 8px; color: var(--gold); }
.card .value.green { color: var(--green); }
.card .value.blue { color: var(--blue); }
.card .value.red { color: var(--red); }
.card .hint { font-size: 11.5px; color: var(--muted); margin-top: 6px; }
.breakdown { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-bottom: 28px; }
@media (max-width: 900px) { .breakdown { grid-template-columns: repeat(2, 1fr); } }
@media (max-width: 520px) { .breakdown { grid-template-columns: 1fr; } }
.mini-card { background: var(--card2); border: 1px solid var(--border); border-radius: 12px; padding: 14px; }
.mini-card .m-label { font-size: 12px; color: var(--muted); }
.mini-card .m-val { font-size: 20px; font-weight: 700; margin-top: 4px; color: var(--text); }
.mini-card .m-sub { font-size: 11px; color: var(--muted); margin-top: 3px; }
section { margin-bottom: 32px; }
h2 { font-size: 18px; margin-bottom: 12px; color: var(--text); display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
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
td.worth, th.worth { text-align: right; font-variant-numeric: tabular-nums; white-space: nowrap; }
td.name { font-weight: 600; }
td.empty-row { text-align: center; color: var(--muted); font-style: italic; padding: 20px 14px; }
.badge {
  display: inline-block;
  background: var(--card2);
  border: 1px solid var(--border);
  border-radius: 20px;
  padding: 2px 9px;
  font-size: 11px;
  color: var(--muted);
  white-space: nowrap;
}
.badge-gold { background: rgba(240,193,75,.14); border-color: rgba(240,193,75,.45); color: var(--gold); }
.badge-red { background: rgba(255,123,123,.14); border-color: rgba(255,123,123,.45); color: var(--red); }
.badge-blue { background: rgba(91,159,212,.14); border-color: rgba(91,159,212,.45); color: var(--blue); }
.badge-green { background: rgba(62,207,142,.12); border-color: rgba(62,207,142,.4); color: var(--green); }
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
  <div class="title-row">
    <h1><img src="/favicon.jpeg" alt="SGSS Logo" class="brand-icon"> SGSS Financial Dashboard</h1>
    <span id="env-badge" class="env-badge">DEV WORKER ENVIRONMENT</span>
  </div>
  <p class="sub">Net worth &amp; monthly creation goal ($75k/mo) · YouTube Channel (@sgss-1) · Amazon &amp; YouBooks books · Websites, Android &amp; Windows apps · Spend ($0) &nbsp;·&nbsp; Updated ${fmtDate(data.lastUpdated)}</p>

  <div class="hero-row">
    <div class="card hero-worth">
      <div>
        <div class="label">Total Estimated Net Worth</div>
        <div class="value">${fmt(totalWorth)}</div>
      </div>
      <div class="hint">Across games, websites, Android apps, Windows apps, published books &amp; YouTube Channel</div>
    </div>

    <div class="card goal-card">
      <div>
        <div class="goal-top">
          <div class="label">🎯 Monthly Creation Goal (${escapeHtml(monthLabel)})</div>
          <span class="goal-status${monthlyReached ? " reached" : ""}">${monthlyReached ? `Goal Reached (${monthlyPct}%)` : `${fmt(monthlyLeft)} left · ${monthlyPct}%`}</span>
        </div>
        <div class="goal-nums">
          <span class="goal-current${monthlyReached ? " reached" : ""}">${fmt(monthlyAdded)}</span>
          <span class="goal-target">/ ${fmt(monthlyTarget)} added this month</span>
        </div>
        <div class="progress-track">
          <div class="progress-fill${monthlyReached ? " reached" : ""}" style="width:${monthlyPct}%"></div>
        </div>
      </div>
      <div class="hint">${monthlyEntries.length} addition${monthlyEntries.length === 1 ? "" : "s"} tracked this month · Updated when new books, games, websites, Android or Windows apps are reported.</div>
    </div>
  </div>

  <div class="cards">
    <div class="card">
      <div class="label">Current Monthly Spend</div>
      <div class="value green">${fmt(data.spending?.total ?? 0)}</div>
      <div class="hint">All infrastructure currently operates on free tiers</div>
    </div>
    <div class="card">
      <div class="label">Lifetime Revenue (Paystack)</div>
      <div class="value blue">${fmt(data.revenue?.lifetimeTotal ?? 0)}</div>
      <div class="hint">Voluntary support via donate-to-sgss.pages.dev + KDP sales</div>
    </div>
    <div class="card">
      <div class="label">Assets &amp; Products Tracked</div>
      <div class="value" style="color:var(--purple)">${productCount}</div>
      <div class="hint">${games.length} Games · ${websites.length} Websites · ${androidApps.length} Android Apps · ${windowsApps.length} Windows Apps · ${books.length} Books · ${media.length} Channel</div>
    </div>
  </div>

  <div class="breakdown">
    <div class="mini-card">
      <div class="m-label">🎮 Games Portfolio (${pct(gamesWorth)}%)</div>
      <div class="m-val">${fmt(gamesWorth)}</div>
      <div class="m-sub">${games.length} active Discord &amp; web games</div>
    </div>
    <div class="mini-card">
      <div class="m-label">🌐 Websites (${pct(websitesWorth)}%)</div>
      <div class="m-val">${fmt(websitesWorth)}</div>
      <div class="m-sub">${websites.length} deployed web platforms &amp; Workers</div>
    </div>
    <div class="mini-card">
      <div class="m-label">📱 Android Apps (${pct(androidWorth)}%)</div>
      <div class="m-val">${fmt(androidWorth)}</div>
      <div class="m-sub">${androidApps.length} mobile Android applications</div>
    </div>
    <div class="mini-card">
      <div class="m-label">🪟 Windows Apps (${pct(windowsWorth)}%)</div>
      <div class="m-val">${fmt(windowsWorth)}</div>
      <div class="m-sub">${windowsApps.length === 0 ? "0 desktop apps (upcoming)" : `${windowsApps.length} desktop Windows application${windowsApps.length === 1 ? "" : "s"}`}</div>
    </div>
    <div class="mini-card">
      <div class="m-label">📚 Published Books (${pct(booksWorth)}%)</div>
      <div class="m-val">${fmt(booksWorth)}</div>
      <div class="m-sub">${bookBreakdown.amazonCount ?? 2} Amazon · ${bookBreakdown.youbooksCount ?? 12} YouBooks · ${bookBreakdown.youtubeFreeCount ?? 5} YouTube free</div>
    </div>
    <div class="mini-card">
      <div class="m-label">📺 YouTube Channel (${pct(mediaWorth)}%)</div>
      <div class="m-val">${fmt(mediaWorth)}</div>
      <div class="m-sub">@sgss-1 · ${ytVideos} videos · ${ytViews} views · ${ytSubs} subs</div>
    </div>
  </div>

  <section>
    <h2>📺 YouTube Channel <span class="muted" style="font-weight:400;font-size:14px">(${media.length}) · ${fmt(mediaWorth)}</span></h2>
    <div class="table-wrap">
      <table>
        <thead><tr><th>Channel</th><th>Details</th><th>Status</th><th class="worth">Est. Worth</th></tr></thead>
        <tbody>${productRows(media, "📺")}</tbody>
      </table>
    </div>
  </section>

  <section>
    <h2>📚 Published Books (Amazon · YouBooks · Free YouTube Audiobooks) <span class="muted" style="font-weight:400;font-size:14px">(${books.length}) · ${fmt(booksWorth)}</span></h2>
    <div class="table-wrap">
      <table>
        <thead><tr><th>Title</th><th>Edition &amp; Availability</th><th>Distribution</th><th class="worth">Est. Worth</th></tr></thead>
        <tbody>${productRows(books, "📖")}</tbody>
      </table>
    </div>
    <p class="note">Only books available on <strong>Amazon</strong> (${bookBreakdown.amazonCount ?? 2}), inside the <strong>YouBooks</strong> app (${bookBreakdown.youbooksCount ?? 12}), or published free as narrated <strong>YouTube audiobooks</strong> (${ytSeries}) are counted. Unpublished GitHub-only drafts are excluded.</p>
  </section>

  <section>
    <h2>🎮 Games <span class="muted" style="font-weight:400;font-size:14px">(${games.length}) · ${fmt(gamesWorth)}</span></h2>
    <div class="table-wrap">
      <table>
        <thead><tr><th>Product</th><th>Type</th><th>Status</th><th class="worth">Est. Worth</th></tr></thead>
        <tbody>${productRows(games, "🎮")}</tbody>
      </table>
    </div>
  </section>

  <section>
    <h2>🌐 Websites <span class="muted" style="font-weight:400;font-size:14px">(${websites.length}) · ${fmt(websitesWorth)}</span></h2>
    <div class="table-wrap">
      <table>
        <thead><tr><th>Website</th><th>Type</th><th>Status</th><th class="worth">Est. Worth</th></tr></thead>
        <tbody>${productRows(websites, "🌐")}</tbody>
      </table>
    </div>
  </section>

  <section>
    <h2>📱 Android Apps <span class="muted" style="font-weight:400;font-size:14px">(${androidApps.length}) · ${fmt(androidWorth)}</span></h2>
    <div class="table-wrap">
      <table>
        <thead><tr><th>App</th><th>Type</th><th>Status</th><th class="worth">Est. Worth</th></tr></thead>
        <tbody>${productRows(androidApps, "📱", "No Android apps included yet.")}</tbody>
      </table>
    </div>
  </section>

  <section>
    <h2>🪟 Windows Apps <span class="muted" style="font-weight:400;font-size:14px">(${windowsApps.length}) · ${fmt(windowsWorth)}</span></h2>
    <div class="table-wrap">
      <table>
        <thead><tr><th>App</th><th>Type</th><th>Status</th><th class="worth">Est. Worth</th></tr></thead>
        <tbody>${productRows(windowsApps, "🪟", "No Windows apps added yet — ready for upcoming desktop releases.")}</tbody>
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
      <p class="note">Infrastructure across GitHub Actions, Cloudflare Workers + Pages, Firebase Spark, Vercel, and Discord currently costs <strong>$0/mo</strong>.</p>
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
    <h2>💳 Revenue — Paystack &amp; Publishing</h2>
    <div class="cards" style="margin-bottom:12px">
      <div class="card">
        <div class="label">Lifetime Paystack donations</div>
        <div class="value blue">${fmt(data.revenue?.lifetimeTotal ?? 0)}</div>
      </div>
      <div class="card">
        <div class="label">Support &amp; Donate Page</div>
        <div class="value" style="font-size:16px;margin-top:10px">
          <a href="${escapeHtml(data.revenue?.supportPage || "https://donate-to-sgss.pages.dev")}" target="_blank" rel="noopener">donate-to-sgss.pages.dev →</a>
        </div>
      </div>
      <div class="card">
        <div class="label">Amazon Author Storefront</div>
        <div class="value" style="font-size:16px;margin-top:10px">
          <a href="https://www.amazon.com/author/walusimbileon" target="_blank" rel="noopener">amazon.com/author/walusimbileon →</a>
        </div>
      </div>
    </div>
    <p class="note">${escapeHtml(data.revenue?.note || "")}</p>
  </section>

  <footer>
    SGSS · Walusimbi Leon · Generated ${fmtDate(data.lastUpdated)} ·
    <a href="https://github.com/Walusimbi-Leon/financial_dashboard" target="_blank" rel="noopener">Source</a> ·
    Data driven by <code>data/portfolio.json</code>
  </footer>
</div>
<script>
if (location.hostname.includes("-dev.")) {
  var b = document.getElementById("env-badge");
  if (b) b.style.display = "inline-block";
}
</script>
</body>
</html>`;

writeFileSync(join(root, "index.html"), html);
console.log(`✅ Dashboard generated. Net worth: ${fmt(totalWorth)} · Monthly goal: ${fmt(monthlyAdded)} / ${fmt(monthlyTarget)} (${monthlyPct}%).`);
