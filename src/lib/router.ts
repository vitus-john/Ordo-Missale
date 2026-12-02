export type AppRoute =
  | '/sacristy'
  | '/missal'
  | '/rosary'
  | '/saints'
  | '/prayers'
  | '/bible'
  | '/favorites';

export const APP_ROUTES: AppRoute[] = [
  '/sacristy',
  '/missal',
  '/rosary',
  '/saints',
  '/prayers',
  '/bible',
  '/favorites',
];

export function normalizeRoute(pathname: string): AppRoute {
  const cleaned = pathname.replace(/\/+$/, '') || '/';
  if (cleaned === '/' || cleaned === '/calendar') return '/sacristy';
  if ((APP_ROUTES as string[]).includes(cleaned)) {
    return cleaned as AppRoute;
  }
  return '/sacristy';
}

export function navigateToRoute(route: AppRoute): void {
  if (typeof window === 'undefined') return;
  if (window.location.pathname !== route) {
    window.history.pushState({ route }, '', route);
    window.dispatchEvent(new PopStateEvent('popstate'));
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
