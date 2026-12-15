import type { AnchorHTMLAttributes } from 'react';
import { navigate, routeHref } from '../lib/navigation';

export function AppLink({ to, children, onClick, ...props }: AnchorHTMLAttributes<HTMLAnchorElement> & { to: string }) {
  return <a {...props} href={routeHref(to)} onClick={event => {
    onClick?.(event);
    if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || props.target === '_blank') return;
    event.preventDefault(); navigate(to);
  }}>{children}</a>;
}
