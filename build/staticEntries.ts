import type { Plugin } from 'vite';
import { characterIds } from '../src/modules/genesis/types';
import { challengeRoutes } from '../src/modules/genesis/challenge/routes';

/** Real HTML entries make direct URLs and reloads work on GitHub Pages. */
export function staticEntries(): Plugin {
  return {
    name: 'bible-discovery-static-entries',
    apply: 'build',
    generateBundle: {
      order: 'post',
      handler(_options, bundle) {
        const entry = bundle['index.html'];
        if (!entry || entry.type !== 'asset') throw new Error('找不到網站 HTML 入口');
        const routes = ['genesis', 'genesis/quiz', 'genesis/result', 'genesis/characters', ...challengeRoutes.map(route => route.slice(1)), ...characterIds.flatMap(id => [`genesis/result/${id}`, `genesis/characters/${id}`])];
        for (const route of routes) this.emitFile({ type: 'asset', fileName: `${route}/index.html`, source: entry.source });
        this.emitFile({ type: 'asset', fileName: '404.html', source: entry.source });
      },
    },
  };
}
