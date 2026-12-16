const baseRoot = import.meta.env.BASE_URL.replace(/\/$/, '');
export const GENESIS_HOME = '/genesis';
export const QUIZ_ROUTE = '/genesis/quiz';
export const RESULT_ROUTE = '/genesis/result';
export const CHARACTERS_ROUTE = '/genesis/characters';
export { CHALLENGE_HOME, CHALLENGE_PLAY, CHALLENGE_RESULT, CHALLENGE_REVIEW, challengeRoutes } from '../modules/genesis/challenge/routes';
export const characterRoute = (id: string) => `${CHARACTERS_ROUTE}/${id}`;

export function routeHref(route: string) {
  return `${baseRoot}${route === '/' ? '/' : route}`;
}

export function readRoute() {
  const path = window.location.pathname;
  const relative = path === baseRoot ? '/' : path.startsWith(`${baseRoot}/`) ? path.slice(baseRoot.length) : '/';
  return relative.replace(/\/+$/, '') || '/';
}

export function navigate(route: string, replace = false) {
  window.history[replace ? 'replaceState' : 'pushState'](null, '', routeHref(route));
  window.dispatchEvent(new PopStateEvent('popstate'));
}

/** Keep previously shared hash links usable after moving to clean URLs. */
export function migrateLegacyRoute() {
  const oldRoute = window.location.hash.slice(1);
  if (!oldRoute.startsWith('/')) return;
  const route = oldRoute === '/' ? GENESIS_HOME : oldRoute === '/quiz' ? QUIZ_ROUTE : oldRoute.startsWith('/result') ? `${GENESIS_HOME}${oldRoute}` : '/';
  window.history.replaceState(null, '', routeHref(route));
}
