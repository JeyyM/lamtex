import { useEffect } from 'react';

/**
 * Nested/stacked modals each lock document.body.overflow. Restoring the
 * previous inline style on unmount is unsafe: the inner modal saved
 * `hidden` from the outer one, so closing both at once can leave the
 * page unscrollable.
 */
let lockCount = 0;
let savedOverflow: string | null = null;

export function lockBodyScroll(): void {
  if (typeof document === 'undefined') return;
  if (lockCount === 0) {
    savedOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
  }
  lockCount += 1;
}

export function unlockBodyScroll(): void {
  if (typeof document === 'undefined') return;
  if (lockCount === 0) return;
  lockCount -= 1;
  if (lockCount === 0) {
    document.body.style.overflow = savedOverflow ?? '';
    savedOverflow = null;
  }
}

/** Reference-counted body scroll lock for modal open state. */
export function useBodyScrollLock(locked: boolean): void {
  useEffect(() => {
    if (!locked) return;
    lockBodyScroll();
    return () => {
      unlockBodyScroll();
    };
  }, [locked]);
}
