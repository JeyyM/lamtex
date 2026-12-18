/**
 * Short hold for reads that rarely change: permission tables, the branch
 * list, and the signed-in employee row.
 *
 * Working screens (orders, stock, payments, trips, dashboards) are not
 * stored here. Those use the query client: show the saved screen, then
 * recheck the server, as in RFC 5861 and TanStack's staleTime of 0.
 * A hold of several minutes is the documented treatment for permissions
 * and reference tables (context/cache-references/tanstack-important-defaults.md).
 *
 * The Supabase client still uses `cache: 'no-store'` so the browser HTTP
 * cache cannot hide a write. A write, a logout, or a Refresh click drops
 * this hold immediately. Notifications, chat, and RPC calls are never saved.
 */

import { clearPersistedQueries, queryClient } from '@/src/lib/queryClient';

const HOLD_MS = 5 * 60 * 1000;
const MAX_BODY_BYTES = 20 * 1024 * 1024;
const DB_NAME = 'lamtex-rest-read-cache';
const STORE = 'entries';
const GENERATION_KEY = 'lamtex-rest-cache-generation';

type CacheEntry = {
  storedAt: number;
  generation: number;
  status: number;
  statusText: string;
  headers: [string, string][];
  body: ArrayBuffer;
};

type CacheStats = {
  hits: number;
  misses: number;
  stored: number;
  invalidated: number;
};

const stats: CacheStats = { hits: 0, misses: 0, stored: 0, invalidated: 0 };

declare global {
  interface Window {
    __lamtexReadCache?: CacheStats;
  }
}
const inflight = new Map<string, Promise<Response>>();
let dbPromise: Promise<IDBDatabase> | null = null;
let refreshBypassInstalled = false;
let seenUserId: string | null = null;

function cacheAvailable(): boolean {
  return typeof indexedDB !== 'undefined' && typeof localStorage !== 'undefined';
}

function publishStats(): void {
  if (typeof window === 'undefined') return;
  window.__lamtexReadCache = stats;
}

function currentGeneration(): number {
  if (!cacheAvailable()) return 1;
  const parsed = Number(localStorage.getItem(GENERATION_KEY) || '1');
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
}

function openDb(): Promise<IDBDatabase> {
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, 1);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE);
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => {
        dbPromise = null;
        reject(request.error);
      };
    });
  }
  return dbPromise;
}

async function readEntry(key: string): Promise<CacheEntry | null> {
  try {
    const db = await openDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, 'readonly');
      const request = tx.objectStore(STORE).get(key);
      request.onsuccess = () => resolve((request.result as CacheEntry | undefined) ?? null);
      request.onerror = () => reject(request.error);
    });
  } catch {
    return null;
  }
}

async function writeEntry(key: string, entry: CacheEntry): Promise<void> {
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite');
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.objectStore(STORE).put(entry, key);
  });
}

async function deleteAllEntries(): Promise<void> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE, 'readwrite');
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
      tx.objectStore(STORE).clear();
    });
  } catch {
    /* a failed clear still misses, because the generation moved */
  }
}

/** Drop every saved read. The next request downloads again. */
export function invalidateRestReadCache(): void {
  if (!cacheAvailable()) return;
  const next = currentGeneration() + 1;
  localStorage.setItem(GENERATION_KEY, String(next));
  stats.invalidated += 1;
  publishStats();
  void deleteAllEntries();
}

function installRefreshBypass(): void {
  if (refreshBypassInstalled || typeof document === 'undefined') return;
  refreshBypassInstalled = true;
  document.addEventListener(
    'click',
    (event) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const button = target.closest('button');
      if (!button) return;
      const label = `${button.getAttribute('aria-label') || ''} ${button.textContent || ''}`;
      if (/\brefresh\b/i.test(label)) invalidateRestReadCache();
    },
    true,
  );
}

function requestUrl(input: RequestInfo | URL): string {
  if (typeof input === 'string') return input;
  if (input instanceof URL) return input.toString();
  return input.url;
}

function requestMethod(input: RequestInfo | URL, init?: RequestInit): string {
  if (init?.method) return init.method.toUpperCase();
  if (typeof Request !== 'undefined' && input instanceof Request) return input.method.toUpperCase();
  return 'GET';
}

function requestHeaders(input: RequestInfo | URL, init?: RequestInit): Headers {
  if (init?.headers) return new Headers(init.headers);
  if (typeof Request !== 'undefined' && input instanceof Request) return new Headers(input.headers);
  return new Headers();
}

function userIdFromAuthorization(header: string | null): string | null {
  if (!header) return null;
  const match = /^Bearer\s+(.+)$/i.exec(header);
  if (!match) return null;
  const payload = match[1].split('.')[1];
  if (!payload) return null;
  try {
    const json = JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/'))) as { sub?: unknown; role?: unknown };
    if (json.role === 'anon') return null;
    return typeof json.sub === 'string' ? json.sub : null;
  } catch {
    return null;
  }
}

function restPath(url: string): string | null {
  try {
    const pathname = new URL(url).pathname;
    const marker = '/rest/v1/';
    const at = pathname.indexOf(marker);
    if (at < 0) return null;
    return pathname.slice(at + marker.length);
  } catch {
    return null;
  }
}

function isLiveRead(path: string): boolean {
  return path.startsWith('rpc/') || path === 'notifications' || path.startsWith('notifications') || path.startsWith('chat_');
}

/** Permissions, the branch list, and the signed-in employee row. Not the employee directory. */
function isHeldRead(path: string, url: string): boolean {
  if (path.startsWith('employee_')) return true;
  if (path === 'branches') return true;
  if (path !== 'employees') return false;
  return /[?&](?:auth_user_id|email)=eq\./.test(url);
}

function isTableWrite(method: string, url: string): boolean {
  if (method === 'GET' || method === 'HEAD') return false;
  const path = restPath(url);
  return path != null && !path.startsWith('rpc/');
}

function cacheKey(userId: string, method: string, url: string, headers: Headers): string {
  return [
    userId,
    method,
    url,
    headers.get('accept') || '',
    headers.get('prefer') || '',
    headers.get('range') || '',
  ].join('\n');
}

function entryToResponse(entry: CacheEntry): Response {
  return new Response(entry.body.slice(0), {
    status: entry.status,
    statusText: entry.statusText,
    headers: entry.headers,
  });
}

async function freshResponse(key: string): Promise<Response | null> {
  const entry = await readEntry(key);
  if (!entry) return null;
  if (entry.generation !== currentGeneration()) return null;
  if (Date.now() - entry.storedAt > HOLD_MS) return null;
  return entryToResponse(entry);
}

async function storeResponse(key: string, response: Response, generation: number): Promise<void> {
  if (!response.ok) return;
  if (generation !== currentGeneration()) return;
  const body = await response.clone().arrayBuffer();
  if (body.byteLength > MAX_BODY_BYTES) return;
  if (generation !== currentGeneration()) return;
  const headers = [...response.headers.entries()].filter(([name]) => name.toLowerCase() !== 'set-cookie');
  await writeEntry(key, {
    storedAt: Date.now(),
    generation,
    status: response.status,
    statusText: response.statusText,
    headers,
    body,
  });
  stats.stored += 1;
  publishStats();
}

async function noteOverdueChanges(url: string, response: Response): Promise<void> {
  if (!url.includes('/rpc/process_newly_overdue_orders') || !response.ok) return;
  try {
    const text = await response.clone().text();
    if (text && text !== '[]' && text !== 'null') {
      invalidateRestReadCache();
      void queryClient.invalidateQueries();
    }
  } catch {
    /* the caller still receives the original response */
  }
}

/**
 * Fetch wrapper. Held reads return a saved response for a few minutes.
 * Every other read goes to the network. Identical held reads already in
 * flight share that one response. Writes and logout drop the saved copies.
 */
export function cachedRestFetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  installRefreshBypass();
  publishStats();
  const method = requestMethod(input, init);
  const url = requestUrl(input);
  const send = () => fetch(input, { ...init, cache: 'no-store' });

  if (!cacheAvailable()) return send();

  if (url.includes('/auth/v1/logout')) {
    invalidateRestReadCache();
    clearPersistedQueries();
    seenUserId = null;
    return send();
  }

  const headers = requestHeaders(input, init);
  const userId = userIdFromAuthorization(headers.get('authorization'));
  if (userId) {
    if (seenUserId && seenUserId !== userId) {
      invalidateRestReadCache();
      clearPersistedQueries();
    }
    seenUserId = userId;
  }

  const path = restPath(url);
  if (isTableWrite(method, url)) {
    return send().then((response) => {
      const skip = path != null && (path.startsWith('chat_') || path.startsWith('notifications'));
      if (response.ok && !skip) {
        invalidateRestReadCache();
        void queryClient.invalidateQueries();
      }
      return response;
    });
  }

  if ((method !== 'GET' && method !== 'HEAD') || path == null || isLiveRead(path) || !userId || !isHeldRead(path, url)) {
    return send().then(async (response) => {
      await noteOverdueChanges(url, response);
      return response;
    });
  }

  const key = cacheKey(userId, method, url, headers);
  const generation = currentGeneration();

  const pending = inflight.get(key);
  if (pending) return pending.then((response) => response.clone());

  const task = (async () => {
    const saved = await freshResponse(key);
    if (saved && currentGeneration() === generation) {
      stats.hits += 1;
      publishStats();
      return saved;
    }
    stats.misses += 1;
    publishStats();
    const response = await send();
    try {
      await storeResponse(key, response, generation);
    } catch {
      /* the page still gets the network response */
    }
    return response;
  })();

  inflight.set(key, task);
  void task.finally(() => {
    if (inflight.get(key) === task) inflight.delete(key);
  });
  // Every caller gets its own clone. The shared response stays unread so a
  // second identical read (Strict Mode) cannot consume the first body.
  return task.then((response) => response.clone());
}
