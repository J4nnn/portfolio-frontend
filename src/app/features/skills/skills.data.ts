// ─── Tech Stack Data ──────────────────────────────────────────────────────────
// Edit this file to update the "Core Stack" bento grid cards.
// No need to touch the component or template.

export interface StackItem {
  title:       string;
  label:       string;   // category label shown in the card header (e.g. "Framework")
  symbol:      string;   // Material Symbols Outlined name
  description: string;
}

export const TECH_STACK: StackItem[] = [
  {
    title:       'Angular',
    label:       'Framework',
    symbol:      'change_history',
    description: 'Expertise in Signals, Standalone Components, and complex reactive state management.',
  },
  {
    title:       'Python',
    label:       'Logic',
    symbol:      'terminal',
    description: 'Data processing, AI model fine-tuning, and research scripting.',
  },
  {
    title:       'Linux Systems',
    label:       'Environment',
    symbol:      'memory',
    description: 'System-level engineering, kernel modification, and high-performance setups.',
  },
];
