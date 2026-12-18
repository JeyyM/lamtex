import { supabase } from '@/src/lib/supabase';

/** Dispatch after inserting/updating branches so the header selector refetches. */
export const LAMTEX_BRANCHES_CHANGED_EVENT = 'lamtex:branches-changed';

export type ActiveBranch = {
  id: string;
  name: string;
  code: string | null;
};

let activeBranchesLoad: Promise<ActiveBranch[]> | null = null;

export function invalidateActiveBranches(): void {
  activeBranchesLoad = null;
}

/** One shared read of the active branch list for the whole session. */
export function fetchActiveBranches(): Promise<ActiveBranch[]> {
  if (activeBranchesLoad) return activeBranchesLoad;
  const pending = (async () => {
    const { data, error } = await supabase
      .from('branches')
      .select('id, name, code')
      .eq('is_active', true)
      .order('name');
    if (error) {
      if (activeBranchesLoad === pending) activeBranchesLoad = null;
      throw error;
    }
    return (data ?? []).map((row) => ({
      id: String(row.id),
      name: String(row.name ?? ''),
      code: row.code != null && String(row.code).trim() ? String(row.code) : null,
    }));
  })();
  activeBranchesLoad = pending;
  return pending;
}

function nameKey(value: string): string {
  return value.trim().toLowerCase();
}

function firstSegment(value: string): string {
  return value.split(/\s*-\s*/)[0]?.trim().toLowerCase() ?? '';
}

/** Match a top-bar branch name against the shared active list. */
export async function findActiveBranchByName(branchName: string): Promise<ActiveBranch | null> {
  const raw = branchName.trim();
  if (!raw) return null;
  const rows = await fetchActiveBranches();
  const lower = nameKey(raw);
  const exact = rows.find((row) => nameKey(row.name) === lower);
  if (exact) return exact;
  return rows.find((row) => firstSegment(row.name) === lower) ?? null;
}

export async function branchIdByName(branchName: string): Promise<string | null> {
  const row = await findActiveBranchByName(branchName);
  return row?.id ?? null;
}

export function notifyBranchesChanged(): void {
  invalidateActiveBranches();
  window.dispatchEvent(new Event(LAMTEX_BRANCHES_CHANGED_EVENT));
}

export async function createBranchRecord(input: {
  name: string;
  code: string;
}): Promise<{ ok: true; id: string } | { ok: false; error: string }> {
  const name = input.name.trim();
  const code = input.code.trim().toUpperCase();
  if (!name) return { ok: false, error: 'Branch name is required.' };
  if (!code) return { ok: false, error: 'Branch code is required.' };
  if (code.length > 10) return { ok: false, error: 'Branch code must be 10 characters or fewer.' };

  const { data, error } = await supabase
    .from('branches')
    .insert({ name, code, is_active: true })
    .select('id')
    .single();

  if (error) return { ok: false, error: error.message };
  if (!data?.id) return { ok: false, error: 'Could not create branch.' };
  return { ok: true, id: String(data.id) };
}
