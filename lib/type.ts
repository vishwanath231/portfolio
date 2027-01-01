/**
 * Approximate width of a line in average letters, so CSS can size a name or
 * address to its measure on the server, with no layout shift and no JavaScript.
 */
const weights: [RegExp, number][] = [
  [/[MWmw@]/, 1.5],
  [/[IJijl.,'’|!:\s-]/, 0.55],
  [/[ftr]/, 0.75],
];

export const lineUnits = (text: string) =>
  Number([...text].reduce((sum, letter) => sum + (weights.find(([match]) => match.test(letter))?.[1] ?? 1), 0).toFixed(2));
