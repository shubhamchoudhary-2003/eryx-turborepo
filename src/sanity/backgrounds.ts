/** Section background choices, shared by the schema and the renderers. */
export type Background = 'paper' | 'paperAlt' | 'card' | 'ink';

export const BACKGROUND_OPTIONS = [
  { title: 'Paper (page default)', value: 'paper' },
  { title: 'Paper — recessed', value: 'paperAlt' },
  { title: 'Card white', value: 'card' },
  { title: 'Ink (dark band)', value: 'ink' },
];

export const isDarkBackground = (bg?: Background | null) => bg === 'ink';
