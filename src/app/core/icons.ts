import { tuiIconsProvider } from '@taiga-ui/core';

/**
 * Brand icons that Taiga's Lucide set doesn't ship (it has `@tui.github` but no LinkedIn).
 * They are bundled through Taiga's icon registry, so templates use them like any other icon
 * (`iconStart="@tui.linkedin"`). The registry is checked before the asset resolver, and the
 * `@tui.` prefix keeps the same stroke styling as the built-in icons.
 *
 * LinkedIn: Lucide's former `linkedin` glyph (ISC license), with the same SVG attributes
 * as node_modules/@taiga-ui/icons/src/github.svg.
 */
const LINKEDIN = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="calc((100vw - 100vh) / 10)" stroke-linecap="round" stroke-linejoin="round"><path vector-effect="non-scaling-stroke" d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect vector-effect="non-scaling-stroke" width="4" height="12" x="2" y="9"/><circle vector-effect="non-scaling-stroke" cx="4" cy="4" r="2"/></svg>`;

export function provideAppIcons() {
  return tuiIconsProvider({ '@tui.linkedin': LINKEDIN });
}
