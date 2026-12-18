import { QueryClient } from '@tanstack/react-query';
import { type PersistedClient, type Persister } from '@tanstack/react-query-persist-client';
import { del, get, set } from 'idb-keyval';

/** Matches persistQueryClient's default maxAge. gcTime must be at least this long. */
export const SAVED_READ_MAX_AGE_MS = 24 * 60 * 60 * 1000;

/** Drop every saved screen if the saved shape changes. */
export const SAVED_READ_BUSTER = 'lamtex-swr-1';

const IDB_KEY = 'lamtex-query-cache';

/**
 * Working screens follow TanStack's default staleTime of 0: show the saved
 * copy, then refetch on mount, focus, and reconnect. retry stays off so a
 * failed read surfaces the way it does today. Structural sharing is off
 * because report payloads are large.
 *
 * See context/cache-references/tanstack-important-defaults.md
 * and context/cache-references/tanstack-caching.md.
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 0,
      gcTime: SAVED_READ_MAX_AGE_MS,
      retry: false,
      refetchOnWindowFocus: true,
      refetchOnReconnect: true,
      structuralSharing: false,
    },
  },
});

let persistWrites = true;

/** IndexedDB persister shaped like the persistQueryClient example. */
export const queryPersister: Persister = {
  persistClient: async (client: PersistedClient) => {
    if (!persistWrites) return;
    await set(IDB_KEY, client);
  },
  restoreClient: async () => get<PersistedClient>(IDB_KEY),
  removeClient: async () => {
    await del(IDB_KEY);
  },
};

/** Forget saved screens. Used on logout and when a different person signs in. */
export function clearPersistedQueries(): void {
  persistWrites = false;
  queryClient.clear();
  void Promise.resolve(queryPersister.removeClient()).finally(() => {
    persistWrites = true;
  });
}
