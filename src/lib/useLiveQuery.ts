import { useQuery, useIsRestoring, type QueryKey } from '@tanstack/react-query';
import { queryClient } from '@/src/lib/queryClient';

/**
 * A working-screen read: paint the saved result, always ask the server, then
 * update the screen. staleTime 0 is TanStack's default lifecycle
 * (context/cache-references/tanstack-caching.md). A date or branch change is
 * a different key, so the previous range is not kept on screen.
 */
export function useLiveQuery<T>(options: {
  queryKey: QueryKey;
  queryFn: () => Promise<T>;
  enabled?: boolean;
}) {
  const restoring = useIsRestoring();
  const enabled = options.enabled ?? true;
  const query = useQuery({
    queryKey: options.queryKey,
    queryFn: options.queryFn,
    enabled,
    staleTime: 0,
    retry: false,
  });

  return {
    ...query,
    loading: restoring || (enabled && query.isPending),
    refreshing: query.isFetching && query.data !== undefined,
  };
}

export function queryErrorMessage(error: unknown, fallback: string): string {
  return error instanceof Error && error.message ? error.message : fallback;
}

/**
 * Same lifecycle for a loader that already keeps its own React state.
 * The saved value is applied before the network request, then replaced
 * when the request finishes. fetchQuery with staleTime 0 always rechecks.
 */
export async function paintThenRefresh<T>(
  queryKey: QueryKey,
  queryFn: () => Promise<T>,
  apply: (data: T) => void,
): Promise<T> {
  const cached = queryClient.getQueryData<T>(queryKey);
  if (cached !== undefined) apply(cached);
  const fresh = await queryClient.fetchQuery({
    queryKey,
    queryFn,
    staleTime: 0,
  });
  apply(fresh);
  return fresh;
}
