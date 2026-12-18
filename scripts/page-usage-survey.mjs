/**
 * Times every main page against the running app and writes usage_report.md.
 *
 *   npm run usage:pages
 *
 * The app must already be running (npm run dev). Uses the Chrome installed
 * on this machine. One warmup load per scenario is discarded. The mean is
 * the arithmetic mean of the measured runs (default 5).
 *
 * Default scenario: open the page the way it first loads (Manila, executive,
 * the page's own default date range).
 * All-time scenario: after that load settles, set every visible date control
 * to All time and time the refetch.
 */
import fs from 'fs';
import os from 'os';
import path from 'path';
import { fileURLToPath } from 'url';
import { chromium } from 'playwright';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BASE = (process.env.USAGE_BASE_URL || 'http://localhost:3000').replace(/\/$/, '');
const RUNS = Number(process.env.USAGE_RUNS || 5);
const WARMUP = Number(process.env.USAGE_WARMUP || 1);
const QUIET_MS = 1200;
const MAX_OPEN_MS = 45000;
const MAX_FILTER_MS = 90000;
const OUT_DIR = path.join(os.tmpdir(), 'lamtex-page-usage');
const CACHE_RUN = process.env.USAGE_CACHE === '1';
const SWR_RUN = process.env.USAGE_SWR === '1';
const REPORT_PATH = path.join(
  ROOT,
  SWR_RUN ? 'usage_report_swr.md' : CACHE_RUN ? 'usage_report_cache.md' : 'usage_report.md',
);
const JSON_PATH = path.join(
  ROOT,
  'scripts',
  SWR_RUN ? 'page-usage-swr-results.json' : CACHE_RUN ? 'page-usage-cache-results.json' : 'page-usage-results.json',
);

const ROUTES = [
  { name: 'Executive overview', path: '/' },
  { name: 'Orders', path: '/orders' },
  { name: 'Products', path: '/products' },
  { name: 'Raw materials', path: '/materials' },
  { name: 'Logistics', path: '/logistics' },
  { name: 'Trips', path: '/trips' },
  { name: 'Warehouse', path: '/warehouse' },
  { name: 'Customers', path: '/customers' },
  { name: 'Suppliers', path: '/suppliers' },
  { name: 'Finance', path: '/finance' },
  { name: 'Employees', path: '/employees' },
  { name: 'Agent analytics', path: '/agents' },
  { name: 'Reports', path: '/reports' },
  { name: 'Settings', path: '/settings' },
  { name: 'Audit log', path: '/audit' },
  { name: 'Purchase requests', path: '/purchase-requests' },
  { name: 'Purchase orders', path: '/purchase-orders' },
  { name: 'Production requests', path: '/production-requests' },
  { name: 'Inter-branch requests', path: '/inter-branch-requests' },
  { name: 'Chats', path: '/chats' },
];

const ROLE_OVERVIEWS = [
  { name: 'Warehouse overview', path: '/', role: 'Warehouse' },
  { name: 'Logistics overview', path: '/', role: 'Logistics' },
  { name: 'Agent overview', path: '/', role: 'Agent' },
  { name: 'Driver overview', path: '/', role: 'Driver' },
];

const DETAIL_RULES = [
  { name: 'Order detail', re: /^\/orders\/[^/]+$/ },
  { name: 'Product category', re: /^\/products\/category\/[^/]+$/ },
  { name: 'Product family', re: /^\/products\/category\/[^/]+\/family\/[^/]+$/ },
  { name: 'Material category', re: /^\/materials\/category\/[^/]+$/ },
  { name: 'Material detail', re: /^\/materials\/(?:category\/[^/]+\/details\/)?[^/]+$/ },
  { name: 'Truck detail', re: /^\/logistics\/[^/]+$/ },
  { name: 'Customer detail', re: /^\/customers\/(?!new$)[^/]+$/ },
  { name: 'Supplier detail', re: /^\/suppliers\/(?!new$)[^/]+$/ },
  { name: 'Employee detail', re: /^\/employees\/(?!new$)[^/]+$/ },
  { name: 'Purchase order detail', re: /^\/purchase-orders\/[^/]+$/ },
  { name: 'Production request detail', re: /^\/production-requests\/[^/]+$/ },
  { name: 'Inter-branch request detail', re: /^\/inter-branch-requests\/[^/]+$/ },
  { name: 'Chat thread', re: /^\/chats\/[^/]+$/ },
];

function supabaseHost() {
  try {
    const env = fs.readFileSync(path.join(ROOT, '.env'), 'utf8');
    const match = env.match(/^VITE_SUPABASE_URL=(.+)$/m);
    if (match) return new URL(match[1].trim().replace(/^["']|["']$/g, '')).host;
  } catch {
    /* fall through */
  }
  return null;
}

function mean(values) {
  const nums = values.filter((n) => typeof n === 'number' && Number.isFinite(n));
  if (!nums.length) return null;
  return nums.reduce((sum, n) => sum + n, 0) / nums.length;
}

function fmtMs(ms) {
  if (ms == null || !Number.isFinite(ms)) return '—';
  if (ms >= 10000) return `${(ms / 1000).toFixed(1)} s`;
  if (ms >= 1000) return `${(ms / 1000).toFixed(2)} s`;
  return `${Math.round(ms)} ms`;
}

function fmtBytes(bytes) {
  if (bytes == null || !Number.isFinite(bytes)) return '—';
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  if (bytes >= 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${Math.round(bytes)} B`;
}

function mdCell(value) {
  return String(value ?? '—').replace(/\|/g, '\\|').replace(/\r?\n/g, ' ');
}

function rangeInfo(header) {
  const match = /^(\d+)-(\d+)\/(\d+|\*)/.exec(header || '');
  if (!match) return null;
  const count = Number(match[2]) - Number(match[1]) + 1;
  const total = match[3] === '*' ? null : Number(match[3]);
  return { count, total, capped: count >= 1000 };
}

function redactIds(value) {
  return String(value).replace(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi, '{id}');
}

function truncate(value, max) {
  const text = String(value);
  if (text.length <= max) return text;
  return `${text.slice(0, max - 1)}…`;
}

function describeCall(call) {
  const url = new URL(call.url);
  const pathName = decodeURIComponent(url.pathname.replace(/^\/rest\/v1\//, '').replace(/^\/storage\/v1\//, 'storage/'));
  const filters = [];
  let select = '';
  for (const [key, value] of url.searchParams) {
    if (key === 'apikey') continue;
    if (key === 'select') {
      select = value;
      continue;
    }
    filters.push(`${key}=${truncate(redactIds(value), 160)}`);
  }
  filters.sort();
  if (call.method !== 'GET' && call.method !== 'HEAD' && call.postData) {
    filters.push(`body=${truncate(redactIds(call.postData), 180)}`);
  }
  const key = `${call.method} ${url.pathname}?${filters.join('&')}#${redactIds(select)}`;
  const filterText = filters.length ? `?${filters.join('&')}` : '';
  const selectText = select ? truncate(redactIds(select), 180) : '';
  return {
    key,
    call: `${call.method} ${pathName}${filterText}`,
    select: selectText,
  };
}

function aggregateCalls(samples) {
  const groups = new Map();
  samples.forEach((sample, runIndex) => {
    const seen = new Map();
    for (const call of sample.calls) {
      const described = describeCall(call);
      if (!groups.has(described.key)) {
        groups.set(described.key, {
          call: described.call,
          select: described.select,
          counts: Array(samples.length).fill(0),
          durations: [],
          bytes: [],
          rows: [],
          capped: false,
          statuses: new Set(),
        });
      }
      const group = groups.get(described.key);
      group.counts[runIndex] += 1;
      if (call.durationMs != null) group.durations.push(call.durationMs);
      if (call.bytes != null) group.bytes.push(call.bytes);
      if (call.rows != null) group.rows.push(call.rows);
      if (call.capped) group.capped = true;
      group.statuses.add(call.status);
      seen.set(described.key, true);
    }
    void seen;
  });
  return [...groups.values()]
    .map((group) => ({
      call: group.call,
      select: group.select,
      meanCount: mean(group.counts),
      meanMs: mean(group.durations),
      meanBytes: mean(group.bytes),
      meanRows: mean(group.rows),
      capped: group.capped,
      statuses: [...group.statuses].sort((a, b) => a - b).join(', '),
    }))
    .sort((a, b) => (b.meanCount * (b.meanMs || 0)) - (a.meanCount * (a.meanMs || 0)));
}

function isShellUrl(urlString) {
  try {
    const pathName = new URL(urlString).pathname.replace(/^\/rest\/v1\//, '');
    if (pathName === 'employees' || pathName === 'notifications' || pathName === 'branches') return true;
    if (pathName.startsWith('employee_')) return true;
    if (pathName.startsWith('rpc/my_access_revoked')) return true;
    return false;
  } catch {
    return false;
  }
}

function pageCallsOf(sample) {
  return (sample.calls || []).filter((call) => !isShellUrl(call.url));
}

function scenarioStats(samples) {
  if (!samples?.length) return null;
  if (samples.every((sample) => sample.noRefetch)) {
    return { noRefetch: true, samples, meanMs: null, meanRequests: 0, meanBytes: 0, calls: [] };
  }
  const timed = samples.filter((sample) => typeof sample.ms === 'number');
  return {
    samples,
    meanMs: mean(timed.map((s) => s.ms)),
    minMs: timed.length ? Math.min(...timed.map((s) => s.ms)) : null,
    maxMs: timed.length ? Math.max(...timed.map((s) => s.ms)) : null,
    meanRequests: mean(samples.map((s) => s.calls.length)),
    meanBytes: mean(samples.map((s) => s.calls.reduce((sum, call) => sum + (call.bytes || 0), 0))),
    meanPageRequests: mean(samples.map((s) => pageCallsOf(s).length)),
    meanPageBytes: mean(samples.map((s) => pageCallsOf(s).reduce((sum, call) => sum + (call.bytes || 0), 0))),
    cappedRuns: samples.filter((s) => s.cappedWait || s.calls.some((c) => c.capped)).length,
    calls: aggregateCalls(samples),
  };
}

function loadingLocator(page) {
  return page.getByText(/Loading[^.\n]{0,80}(…|\.\.\.)/);
}

async function loadingVisible(page) {
  const locator = loadingLocator(page);
  const count = await locator.count().catch(() => 0);
  for (let i = 0; i < count; i += 1) {
    if (await locator.nth(i).isVisible().catch(() => false)) return true;
  }
  return false;
}

async function readCacheStats(page) {
  return page
    .evaluate(() => {
      const stats = window.__lamtexReadCache;
      return { hits: stats?.hits || 0, misses: stats?.misses || 0 };
    })
    .catch(() => ({ hits: 0, misses: 0 }));
}

async function waitForSettle(page, collector, since, maxMs, cacheFloor = null) {
  const started = Date.now();
  let loadingSeenAt = since;
  const deadline = started + maxMs;
  const cacheAtStart = cacheFloor || (await readCacheStats(page));
  while (Date.now() < deadline) {
    const mine = collector.calls.filter((call) => call.at >= since);
    const last = mine.length ? mine[mine.length - 1].at : since;
    const quietFor = Date.now() - last;
    const elapsed = Date.now() - started;
    const loading = await loadingVisible(page);
    if (loading) loadingSeenAt = Date.now();
    const pending = collector.inflight() > 0;
    const cacheNow = await readCacheStats(page);
    const cacheHits = Math.max(0, cacheNow.hits - cacheAtStart.hits);
    const dataSettled = mine.length > 0 && !pending && quietFor >= QUIET_MS;
    // A saved response does not hit the network. Settle when the page has
    // painted from it, instead of waiting out the empty-load floor.
    const cacheSettled = cacheHits > 0 && mine.length === 0 && !pending && !loading && quietFor >= QUIET_MS && elapsed >= 400;
    const noDataSettled = mine.length === 0 && !pending && elapsed >= 8000;
    if (!loading && elapsed >= 400 && (dataSettled || cacheSettled || noDataSettled)) {
      const readyAt = mine.length ? Math.max(last, loadingSeenAt) : Date.now();
      return { ms: Math.max(0, readyAt - since), cappedWait: false, calls: mine, cacheHits };
    }
    await page.waitForTimeout(200);
  }
  const calls = collector.calls.filter((call) => call.at >= since);
  const cacheNow = await readCacheStats(page);
  return {
    ms: Date.now() - since,
    cappedWait: true,
    calls,
    cacheHits: Math.max(0, cacheNow.hits - cacheAtStart.hits),
  };
}

async function waitForRoleOverview(page, collector, since, maxMs) {
  const started = Date.now();
  const deadline = started + maxMs;
  let sawLoading = false;
  const cacheAtStart = await readCacheStats(page);
  while (Date.now() < deadline) {
    const loading = await loadingVisible(page);
    if (loading) sawLoading = true;
    const mine = collector.calls.filter((call) => call.at >= since);
    const pageCalls = mine.filter((call) => !isShellUrl(call.url));
    const last = mine.length ? mine[mine.length - 1].at : since;
    const quietFor = Date.now() - last;
    const pending = collector.inflight() > 0;
    const elapsed = Date.now() - started;
    const quiet = !pending && quietFor >= QUIET_MS;
    const cacheNow = await readCacheStats(page);
    const cacheHits = Math.max(0, cacheNow.hits - cacheAtStart.hits);
    const servedFromCache = cacheHits > 0;
    if (!loading && quiet && elapsed >= 400 && (pageCalls.length > 0 || servedFromCache) && (sawLoading || elapsed >= 1500 || servedFromCache)) {
      const readyAt = mine.length ? last : Date.now();
      return { ms: Math.max(0, readyAt - since), cappedWait: false, calls: mine, cacheHits };
    }
    await page.waitForTimeout(200);
  }
  const calls = collector.calls.filter((call) => call.at >= since);
  const cacheNow = await readCacheStats(page);
  return {
    ms: Date.now() - since,
    cappedWait: true,
    calls,
    cacheHits: Math.max(0, cacheNow.hits - cacheAtStart.hits),
  };
}

async function waitForRefetch(page, collector, since, maxMs, cacheFloor = null) {
  const cacheAtStart = cacheFloor || (await readCacheStats(page));
  const firstDeadline = since + 5000;
  while (Date.now() < firstDeadline) {
    const mine = collector.calls.filter((call) => call.at >= since);
    const cacheNow = await readCacheStats(page);
    const cacheMoved = cacheNow.hits > cacheAtStart.hits || cacheNow.misses > cacheAtStart.misses;
    if (mine.length > 0 || collector.inflightSince(since) || cacheMoved) {
      return waitForSettle(page, collector, since, maxMs, cacheAtStart);
    }
    await page.waitForTimeout(200);
  }
  return { ms: null, noRefetch: true, cappedWait: false, calls: [], cacheHits: 0 };
}

function isDataRequest(urlString, host) {
  try {
    const url = new URL(urlString);
    const onSupabase = host ? url.host === host : url.host.endsWith('.supabase.co');
    return onSupabase && (url.pathname.startsWith('/rest/') || url.pathname.startsWith('/storage/'));
  } catch {
    return false;
  }
}

function attachCollector(page, host) {
  const calls = [];
  const startedAt = new WeakMap();
  const openStarts = [];
  let inflight = 0;

  const onRequest = (request) => {
    if (request.method() === 'OPTIONS') return;
    if (!isDataRequest(request.url(), host)) return;
    const at = Date.now();
    startedAt.set(request, at);
    openStarts.push({ at, done: false, request });
    inflight += 1;
  };
  const onFailed = (request) => {
    if (!startedAt.has(request)) return;
    inflight = Math.max(0, inflight - 1);
    const row = openStarts.find((item) => item.request === request && !item.done);
    if (row) row.done = true;
    startedAt.delete(request);
  };
  const onResponse = (response) => {
    const request = response.request();
    const began = startedAt.get(request);
    if (began == null) return;
    inflight = Math.max(0, inflight - 1);
    const row = openStarts.find((item) => item.request === request && !item.done);
    if (row) row.done = true;
    startedAt.delete(request);
    const headers = response.headers();
    const range = rangeInfo(headers['content-range']);
    let bytes = Number(headers['content-length']);
    if (!Number.isFinite(bytes) || bytes < 0) bytes = null;
    const entry = {
      at: Date.now(),
      method: request.method(),
      url: response.url(),
      status: response.status(),
      durationMs: Math.max(0, Date.now() - began),
      bytes,
      rows: range?.count ?? null,
      capped: Boolean(range?.capped),
      postData: request.postData() || '',
    };
    calls.push(entry);
    if (entry.bytes == null) {
      response.body().then((buf) => {
        entry.bytes = buf.length;
      }).catch(() => {});
    }
  };
  page.on('request', onRequest);
  page.on('requestfailed', onFailed);
  page.on('response', onResponse);
  return {
    calls,
    inflight: () => inflight,
    inflightSince: (since) => openStarts.some((item) => !item.done && item.at >= since),
    stop() {
      page.off('request', onRequest);
      page.off('requestfailed', onFailed);
      page.off('response', onResponse);
    },
  };
}

function roleSelect(page) {
  return page.locator('select').filter({ has: page.locator('option[value="Warehouse"]') }).locator('visible=true').first();
}

function branchSelect(page) {
  return page.locator('select').filter({ has: page.locator('option[value="Manila"]') }).locator('visible=true').first();
}

async function waitForRoleSwitcher(page) {
  await roleSelect(page).waitFor({ timeout: 120000 });
}

async function ensureExecutiveSession(page) {
  let signedIn = false;
  for (let attempt = 1; attempt <= 3 && !signedIn; attempt += 1) {
    await page.goto(`${BASE}/login`, { waitUntil: 'domcontentloaded' });
    if (!page.url().includes('/login')) {
      signedIn = true;
      break;
    }
    await page.locator('#email').waitFor({ timeout: 20000 });
    await page.locator('#email').fill('executive@lamtex.com');
    await page.locator('#password').fill('Lamtex@2026');
    const authResponse = page.waitForResponse(
      (res) => res.url().includes('/auth/v1/token'),
      { timeout: 60000 },
    ).catch(() => null);
    await page.getByRole('button', { name: 'Sign In' }).click();
    const token = await authResponse;
    if (!token || token.status() >= 400) {
      console.log(`login attempt ${attempt} did not get a token (${token ? token.status() : 'no response'})`);
      continue;
    }
    await page.waitForURL((url) => !url.pathname.includes('login'), { timeout: 30000, waitUntil: 'commit' });
    signedIn = true;
  }
  if (!signedIn) throw new Error('Could not sign in');
  await waitForRoleSwitcher(page);
  await page.evaluate(() => localStorage.setItem('lamtex:selectedBranch', 'Manila'));
  await branchSelect(page).selectOption('Manila');
  await roleSelect(page).selectOption('Executive');
}

async function setRole(page, role) {
  await waitForRoleSwitcher(page);
  await roleSelect(page).selectOption(role);
}

async function applyWidestDates(page) {
  const buttons = page.locator('button[aria-haspopup="dialog"][aria-label^="Choose "]');
  const count = await buttons.count();
  const labels = [];
  let firstClick = null;
  for (let i = 0; i < count; i += 1) {
    const button = buttons.nth(i);
    if (!(await button.isVisible().catch(() => false))) continue;
    if (await button.isDisabled().catch(() => false)) continue;
    const label = ((await button.innerText().catch(() => '')) || '').replace(/\s+/g, ' ').trim();
    if (/all time/i.test(label)) continue;
    try {
      if (firstClick == null) firstClick = Date.now();
      await button.click();
      const allTime = page.getByRole('button', { name: 'All time', exact: true });
      await allTime.waitFor({ state: 'visible', timeout: 4000 });
      await allTime.click();
      labels.push(label || 'date control');
      await page.waitForTimeout(250);
    } catch {
      await page.keyboard.press('Escape').catch(() => {});
    }
  }
  if (!labels.length) return null;
  return { since: firstClick, labels };
}

async function discoverDetails(page, found) {
  const hrefs = await page.locator('a[href]').evaluateAll((anchors) => anchors.map((a) => a.getAttribute('href') || ''));
  for (const href of hrefs) {
    let pathname = '';
    try {
      pathname = new URL(href, BASE).pathname;
    } catch {
      continue;
    }
    if (pathname === '/customers/new' || pathname === '/suppliers/new' || pathname === '/employees/new') continue;
    for (const rule of DETAIL_RULES) {
      if (!rule.re.test(pathname)) continue;
      if (!found.has(rule.name)) found.set(rule.name, { name: rule.name, path: pathname, discovered: true });
      break;
    }
  }
}

function pathnameOf(page) {
  try {
    return new URL(page.url()).pathname;
  } catch {
    return '';
  }
}

async function waitForQuiet(collector, maxMs) {
  const started = Date.now();
  const deadline = started + maxMs;
  while (Date.now() < deadline) {
    const last = collector.calls.length ? collector.calls[collector.calls.length - 1].at : started;
    const quiet = collector.inflight() === 0 && Date.now() - last >= 800;
    if (quiet && Date.now() - started >= 400) return;
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
}

async function openTarget(page, target, collector) {
  if (target.role && target.role !== 'Executive') {
    if (pathnameOf(page) !== '/') {
      await page.goto(`${BASE}/`, { waitUntil: 'domcontentloaded' });
      await waitForSettle(page, collector, Date.now(), MAX_OPEN_MS);
    }
    const away = target.role === 'Driver' ? 'Executive' : 'Driver';
    await setRole(page, away);
    await waitForQuiet(collector, 15000);
    const since = Date.now();
    await setRole(page, target.role);
    return { since, how: 'role switch' };
  }
  const since = Date.now();
  await page.goto(`${BASE}${target.path}`, { waitUntil: 'domcontentloaded' });
  if (page.url().includes('/login')) throw new Error('Redirected to login');
  return { since, how: 'reload' };
}

async function surveyTarget(page, collector, target, found) {
  const opened = [];
  const filtered = [];
  let warmupOpen = null;
  let warmupFiltered = null;
  let how = target.role && target.role !== 'Executive' ? 'role switch' : 'reload';
  let filterLabels = [];
  let error = null;
  try {
    for (let i = 0; i < WARMUP + RUNS; i += 1) {
      const open = await openTarget(page, target, collector);
      how = open.how;
      const roleOverview = Boolean(target.role && target.role !== 'Executive');
      const landing = roleOverview
        ? await waitForRoleOverview(page, collector, open.since, MAX_OPEN_MS)
        : await waitForSettle(page, collector, open.since, MAX_OPEN_MS);
      let heavy = null;
      const cacheBeforeDates = await readCacheStats(page);
      const widest = await applyWidestDates(page);
      if (widest) {
        filterLabels = widest.labels;
        heavy = await waitForRefetch(page, collector, widest.since, MAX_FILTER_MS, cacheBeforeDates);
      }
      if (i < WARMUP) {
        warmupOpen = landing;
        warmupFiltered = heavy;
        continue;
      }
      opened.push(landing);
      if (heavy) filtered.push(heavy);
      if (i === WARMUP && found) await discoverDetails(page, found);
      console.log(
        `  run ${i - WARMUP + 1}/${RUNS}  open ${fmtMs(landing.ms)}  requests ${landing.calls.length}` +
          (landing.cacheHits ? `  saved ${landing.cacheHits}` : '') +
          (heavy ? `  all-time ${fmtMs(heavy.ms)}  requests ${heavy.calls.length}` : '') +
          (heavy?.cacheHits ? `  saved ${heavy.cacheHits}` : '') +
          (landing.cappedWait || heavy?.cappedWait ? '  (hit wait cap)' : ''),
      );
    }
  } catch (err) {
    error = err instanceof Error ? err.message : String(err);
    console.log(`  failed: ${error}`);
  }
  return {
    name: target.name,
    path: target.path,
    role: target.role || 'Executive',
    how,
    filterLabels,
    error,
    warmupOpen,
    warmupFiltered,
    opened: scenarioStats(opened),
    filtered: scenarioStats(filtered),
  };
}

function renderDownloaded(title, sample) {
  if (!sample) return '';
  if (sample.noRefetch) {
    return [`### ${title}`, '', 'No Supabase calls started, and no saved response was reused.', ''].join('\n');
  }
  const bytes = (sample.calls || []).reduce((sum, call) => sum + (call.bytes || 0), 0);
  return [
    `### ${title}`,
    '',
    `This first load is not in the mean. Wall time **${fmtMs(sample.ms)}**, ${sample.calls.length} Supabase calls, ${fmtBytes(bytes)}.`,
    '',
  ].join('\n');
}

function renderScenario(title, stats) {
  if (!stats) return '';
  const runList = stats.samples
    .map((sample) => {
      const saved = sample.cacheHits ? ` (${sample.cacheHits} saved)` : '';
      return `${fmtMs(sample.ms)}${sample.cappedWait ? '*' : ''}${saved}`;
    })
    .join(', ');
  const lines = [
    `### ${title}`,
    '',
    `Mean wall time **${fmtMs(stats.meanMs)}** (min ${fmtMs(stats.minMs)}, max ${fmtMs(stats.maxMs)}). Runs: ${runList}.`,
    `Mean Supabase calls **${stats.meanRequests.toFixed(1)}**. Mean transfer **${fmtBytes(stats.meanBytes)}**.`,
  ];
  if (stats.cappedRuns) {
    lines.push(`${stats.cappedRuns} of ${stats.samples.length} runs hit the wait cap or a 1,000-row response.`);
  }
  lines.push('', '| Calls/run | Mean time | Mean size | Rows | Capped | Status | API call | Select |', '| ---: | ---: | ---: | ---: | --- | --- | --- | --- |');
  if (!stats.calls.length) {
    lines.push('| 0 | — | — | — | no | — | No Supabase data calls | — |');
  }
  for (const call of stats.calls) {
    lines.push(
      `| ${call.meanCount.toFixed(1)} | ${fmtMs(call.meanMs)} | ${fmtBytes(call.meanBytes)} | ${call.meanRows == null ? '—' : call.meanRows.toFixed(0)} | ${call.capped ? 'yes' : 'no'} | ${mdCell(call.statuses)} | ${mdCell(call.call)} | ${mdCell(call.select || '—')} |`,
    );
  }
  lines.push('');
  return lines.join('\n');
}

function withPageSplit(stats) {
  if (!stats?.samples || stats.meanPageRequests != null) return stats;
  return {
    ...stats,
    meanPageRequests: mean(stats.samples.map((sample) => pageCallsOf(sample).length)),
    meanPageBytes: mean(stats.samples.map((sample) => pageCallsOf(sample).reduce((sum, call) => sum + (call.bytes || 0), 0))),
  };
}

function renderReport(results, startedAt) {
  const header = [
    '# Page usage report',
    '',
    `Surveyed ${startedAt} against ${BASE}, signed in as executive@lamtex.com, branch Manila.`,
    `Each mean is ${RUNS} measured runs after ${WARMUP} discarded warmup. Wall time starts at navigation or the role switch and stops when no “Loading…” text is visible and Supabase has been quiet for ${QUIET_MS} ms (open cap ${MAX_OPEN_MS / 1000}s, all-time cap ${MAX_FILTER_MS / 1000}s). A star on a run means it hit that cap.`,
    'The all-time figure is the refetch after every visible date control on that page was set to All time. It is not a second cold navigation. “no refetch” means that click started no Supabase calls, so it is not counted as a load. Pages with no date control have no all-time row.',
    'Role overviews other than Executive are opened with the role switch and are timed only after that overview’s own tables respond. A reload returns the session to Executive.',
    'Page calls leave out the repeated shell reads (employee, role, permissions, notifications, branches).',
    'API calls are Supabase REST and storage requests. Auth token calls are omitted. Record ids in filters are written as `{id}`. “Capped” means a response came back with at least 1,000 rows, which is the usual PostgREST page size, so the page may be missing rows.',
  ];
  if (CACHE_RUN) {
    header.push(
      'This run saves each read and reuses that copy for 2 minutes. The mean is those later loads. The first load of each page is listed separately and is not in the mean. Refresh, save, delete, and logout drop the saved copies. Notifications, chat, and RPC calls are never saved. The earlier numbers, from loads that always downloaded, are still in usage_report.md.',
    );
  }
  if (SWR_RUN) {
    header.push(
      'This run shows the saved screen, then always asks the server again. The clock stops only after that recheck is quiet, so the mean is the fresh answer, not the moment the saved numbers first appear. Permission tables, the branch list, and the signed-in employee can be reused for five minutes. Other reads are downloaded again. The always-download numbers remain in usage_report.md. The two-minute reuse numbers remain in usage_report_cache.md.',
    );
  }
  header.push(
    '',
    '## Summary',
    '',
    '| Page | Path | How opened | Mean open | Calls | Page calls | Transfer | All-time refetch | All-time calls |',
    '| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |',
  );
  const retried = results.filter((page) => page.retriedAt).map((page) => page.name);
  if (retried.length) {
    const summaryAt = header.indexOf('## Summary');
    header.splice(summaryAt, 0, '', `Retried ${results.find((page) => page.retriedAt)?.retriedAt}: ${retried.join(', ')}.`);
  }
  const ranked = [...results].map((page) => ({ ...page, opened: withPageSplit(page.opened), filtered: withPageSplit(page.filtered) })).sort((a, b) => (b.filtered?.meanMs || b.opened?.meanMs || 0) - (a.filtered?.meanMs || a.opened?.meanMs || 0));
  for (const page of ranked) {
    const allTime = page.filtered?.noRefetch ? 'no refetch' : fmtMs(page.filtered?.meanMs);
    const allCalls = page.filtered?.noRefetch ? '0' : (page.filtered ? page.filtered.meanRequests.toFixed(1) : '—');
    header.push(
      `| ${mdCell(page.name)} | ${mdCell(page.path)} | ${mdCell(page.how)} | ${fmtMs(page.opened?.meanMs)} | ${page.opened ? page.opened.meanRequests.toFixed(1) : '—'} | ${page.opened?.meanPageRequests == null ? '—' : page.opened.meanPageRequests.toFixed(1)} | ${fmtBytes(page.opened?.meanBytes)} | ${allTime} | ${allCalls} |`,
    );
  }
  header.push('', '## Pages', '');
  for (const page of results.map((item) => ({ ...item, opened: withPageSplit(item.opened), filtered: withPageSplit(item.filtered) }))) {
    header.push(`## ${page.name}`);
    header.push('');
    header.push(`Path \`${page.path}\`. Role ${page.role}. Opened by ${page.how}.`);
    if (page.filterLabels?.length) {
      header.push(`Date controls set to All time: ${page.filterLabels.map((label) => label.replace(/\s+/g, ' ')).join('; ')}.`);
    }
    if (page.error) header.push(`Error: ${page.error}`);
    header.push('');
    if (CACHE_RUN && page.warmupOpen) header.push(renderDownloaded('Default filters, first download', page.warmupOpen));
    if (CACHE_RUN && page.warmupFiltered) header.push(renderDownloaded('All time, first download', page.warmupFiltered));
    header.push(renderScenario('Default filters', page.opened));
    if (page.filtered?.noRefetch) {
      header.push('### All time', '', 'The date control was set to All time and no new Supabase calls started.', '');
    } else if (page.filtered) header.push(renderScenario('All time', page.filtered));
  }
  return `${header.join('\n').replace(/\n{3,}/g, '\n\n')}\n`;
}

function writeOutputs(results, startedAt, publish) {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const report = renderReport(results, startedAt);
  const json = JSON.stringify({ startedAt, base: BASE, runs: RUNS, results }, null, 2);
  fs.writeFileSync(path.join(OUT_DIR, 'usage_report.md'), report);
  fs.writeFileSync(path.join(OUT_DIR, 'page-usage-results.json'), json);
  if (publish) {
    fs.writeFileSync(REPORT_PATH, report);
    fs.writeFileSync(JSON_PATH, json);
  }
}

async function main() {
  if (process.env.USAGE_RENDER === '1') {
    const previous = JSON.parse(fs.readFileSync(JSON_PATH, 'utf8'));
    writeOutputs(previous.results, previous.startedAt, true);
    console.log(`\nWrote ${REPORT_PATH}`);
    return;
  }
  const host = supabaseHost();
  const startedAt = new Date().toLocaleString('en-US', { timeZone: 'Asia/Manila' });
  console.log(`Survey ${BASE}  runs=${RUNS}  warmup=${WARMUP}`);
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const collector = attachCollector(page, host);
  const results = [];
  const found = new Map();
  const merge = process.env.USAGE_MERGE === '1' && fs.existsSync(JSON_PATH);
  try {
    await ensureExecutiveSession(page);
    const only = (process.env.USAGE_ONLY || '').split(',').map((item) => item.trim()).filter(Boolean);
    const queue = (only.length ? ROUTES.filter((route) => only.includes(route.name) || only.includes(route.path)) : ROUTES).map((route) => ({ ...route }));
    const seen = new Set();
    while (queue.length) {
      const target = queue.shift();
      const key = `${target.role || 'Executive'} ${target.path}`;
      if (seen.has(key)) continue;
      seen.add(key);
      console.log(`\n${target.name}  ${target.path}`);
      const before = found.size;
      const result = await surveyTarget(page, collector, target, found);
      results.push(result);
      writeOutputs(results, startedAt, false);
      if (!only.length && found.size > before) {
        for (const detail of found.values()) {
          const detailKey = `Executive ${detail.path}`;
          if (!seen.has(detailKey)) queue.push(detail);
        }
      }
    }
    for (const target of ROLE_OVERVIEWS) {
      if (only.length && !only.includes(target.name)) continue;
      console.log(`\n${target.name}  role ${target.role}`);
      results.push(await surveyTarget(page, collector, target, null));
      writeOutputs(results, startedAt, false);
    }
    await setRole(page, 'Executive').catch(() => {});
  } finally {
    collector.stop();
    await browser.close();
  }
  let published = results;
  let publishedAt = startedAt;
  if (merge) {
    const previous = JSON.parse(fs.readFileSync(JSON_PATH, 'utf8'));
    const byName = new Map((previous.results || []).map((page) => [page.name, page]));
    for (const page of results) byName.set(page.name, { ...page, retriedAt: startedAt });
    const order = (previous.results || []).map((page) => page.name);
    for (const page of results) if (!order.includes(page.name)) order.push(page.name);
    published = order.map((name) => byName.get(name)).filter(Boolean);
    publishedAt = previous.startedAt || startedAt;
  }
  writeOutputs(published, publishedAt, true);
  console.log(`\nWrote ${REPORT_PATH}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
