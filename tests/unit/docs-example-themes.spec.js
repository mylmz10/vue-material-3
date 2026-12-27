import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const luminance = (hex) => {
  const [r, g, b] = [1, 3, 5].map((index) => parseInt(hex.slice(index, index + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
};
const surfaces = ['surface', 'surface-container-low', 'surface-container', 'surface-container-high', 'surface-container-highest'];
const pairs = [
  ...['primary', 'secondary', 'tertiary', 'primary-container', 'secondary-container', 'tertiary-container'].map((role) => [`on-${role}`, role]),
  ...surfaces.flatMap((role) => [
    ['on-surface', role],
    ['on-surface-variant', role],
  ]),
  ['primary', 'surface'],
  ['primary', 'surface-container-low'],
  ['inverse-on-surface', 'inverse-surface'],
  ['inverse-primary', 'inverse-surface'],
];

describe.each(['inbox', 'chat', 'stays', 'foodDelivery'])('%s theme', (name) => {
  const css = readFileSync(`docs/examples/${name}Theme.css`, 'utf8');
  const [light, dark] = css
    .split('}')
    .slice(0, 2)
    .map((block) => Object.fromEntries([...block.matchAll(/--md-sys-color-([\w-]+): (#\w{6});/g)].map((match) => match.slice(1))));

  it.each([
    ['light', light],
    ['dark', dark],
  ])('keeps text readable in the %s scheme', (_, colors) => {
    const low = pairs.map(([text, surface]) => `${text} on ${surface}: ${contrast(colors[text], colors[surface]).toFixed(2)}`).filter((line) => Number(line.split(': ')[1]) < 4.5);
    expect(low).toEqual([]);
  });
});
