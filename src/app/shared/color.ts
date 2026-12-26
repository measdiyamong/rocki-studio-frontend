const COLOR_HEX: Record<string, string> = {
  black: '#111111',
  white: '#f8f7f3',
  ivory: '#f1ebdd',
  cream: '#ece5d4',
  stone: '#c9c1b2',
  sand: '#d7c5a7',
  'heather grey': '#a7a7a3',
  grey: '#8d8d89',
  gray: '#8d8d89',
  charcoal: '#3a3a3a',
  olive: '#6c6b4c',
  navy: '#1f2a3a',
  indigo: '#3b4a68',
  blue: '#4d6a86',
  brown: '#6a4e39',
  beige: '#d8cbb6',
};

export function colorHex(name: string | undefined | null): string {
  if (!name) return '#b8b2a8';
  const normalized = name.trim().toLowerCase();
  return COLOR_HEX[normalized] ?? '#b8b2a8';
}

export const SIZE_ORDER = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'One Size'];
