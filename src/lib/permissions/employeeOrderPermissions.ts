import { supabase } from '@/src/lib/supabase';
import { resolveEmployeePermissionsWithRoleFallback } from './employeePermissionRoleFallback';
import {
  ALL_ORDER_PERMISSIONS_GRANTED,
  ORDER_PERMISSIONS,
  type OrderPermissionKey,
  type OrderPermissionSet,
} from './orderPermissions';

const PERMISSION_KEYS = ORDER_PERMISSIONS.map((p) => p.key);

/**
 * Destructive permissions that must NOT be granted just because they are absent
 * from an older stored row. These default to `false` unless explicitly enabled.
 */
const SECURE_DEFAULT_FALSE_KEYS: readonly OrderPermissionKey[] = ['deletion'];

/**
 * Merge stored JSON with defaults. Missing keys stay granted for backward
 * compatibility, EXCEPT destructive keys (see SECURE_DEFAULT_FALSE_KEYS) which
 * default to false so existing employees don't silently gain delete rights.
 */
export function normalizeOrderPermissionSet(raw: unknown): OrderPermissionSet {
  const base = { ...ALL_ORDER_PERMISSIONS_GRANTED };
  for (const key of SECURE_DEFAULT_FALSE_KEYS) base[key] = false;
  if (!raw || typeof raw !== 'object') return base;
  const obj = raw as Record<string, unknown>;
  for (const key of PERMISSION_KEYS) {
    if (typeof obj[key] === 'boolean') base[key] = obj[key];
  }
  return base;
}

export function orderPermissionSetsEqual(a: OrderPermissionSet, b: OrderPermissionSet): boolean {
  return PERMISSION_KEYS.every((k) => a[k] === b[k]);
}

export function serializeOrderPermissionSet(permissions: OrderPermissionSet): Record<string, boolean> {
  const out: Record<string, boolean> = {};
  for (const key of PERMISSION_KEYS) out[key] = permissions[key];
  return out;
}

export async function fetchEmployeeOrderPermissions(employeeId: string): Promise<OrderPermissionSet> {
  return resolveEmployeePermissionsWithRoleFallback(
    employeeId,
    'employee_order_permissions',
    normalizeOrderPermissionSet,
    { ...ALL_ORDER_PERMISSIONS_GRANTED },
    (merged) => merged.orders,
  );
}

export async function saveEmployeeOrderPermissions(
  employeeId: string,
  permissions: OrderPermissionSet,
): Promise<void> {
  const id = employeeId.trim();
  if (!id) throw new Error('Employee id is required.');

  const { error } = await supabase.from('employee_order_permissions').upsert(
    {
      employee_id: id,
      permissions: serializeOrderPermissionSet(permissions),
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'employee_id' },
  );

  if (error) throw new Error(error.message);
}

export function toggleOrderPermission(
  current: OrderPermissionSet,
  key: OrderPermissionKey,
): OrderPermissionSet {
  return { ...current, [key]: !current[key] };
}
