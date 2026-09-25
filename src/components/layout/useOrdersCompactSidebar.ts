import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';

const ORDERS_COMPACT_SIDEBAR_MQ = '(max-width: 1300px)';

export function isOrdersListOrDetailPath(pathname: string): boolean {
  return pathname === '/orders' || pathname.startsWith('/orders/');
}

/** On /orders routes, use the mobile slide-out drawer (hidden nav) at ≤1300px for table space. */
export function useOrdersCompactSidebar(): boolean {
  const { pathname } = useLocation();
  const isOrdersRoute = isOrdersListOrDetailPath(pathname);
  const [viewportCompact, setViewportCompact] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia(ORDERS_COMPACT_SIDEBAR_MQ).matches;
  });

  useEffect(() => {
    if (!isOrdersRoute) return;
    const mq = window.matchMedia(ORDERS_COMPACT_SIDEBAR_MQ);
    const onChange = () => setViewportCompact(mq.matches);
    onChange();
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [isOrdersRoute]);

  return isOrdersRoute && viewportCompact;
}
