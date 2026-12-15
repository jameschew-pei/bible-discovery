import { Compass, Search, Lightbulb, Network, Route, Signpost, Users } from 'lucide-react';
const icons = { compass: Compass, search: Search, lightbulb: Lightbulb, network: Network, route: Route, signpost: Signpost, users: Users };
export function GameIcon({ name, size = 24 }: { name: keyof typeof icons; size?: number }) {
  const Icon = icons[name];
  return <Icon size={size} strokeWidth={1.5} aria-hidden="true" />;
}
