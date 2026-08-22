export const musicalKeyOptions = [
  ['C', 'C (DO)', 'DO'], ['C♯', 'C♯ (DO♯)', 'DO♯'], ['D', 'D (RE)', 'RE'], ['E♭', 'E♭ (MI♭)', 'MI♭'],
  ['E', 'E (MI)', 'MI'], ['F', 'F (FA)', 'FA'], ['F♯', 'F♯ (FA♯)', 'FA♯'], ['G', 'G (SOL)', 'SOL'],
  ['A♭', 'A♭ (LA♭)', 'LA♭'], ['A', 'A (LA)', 'LA'], ['B♭', 'B♭ (SI♭)', 'SI♭'], ['B', 'B (SI)', 'SI'],
  ['Cm', 'Cm (DOm)', 'DOm'], ['C♯m', 'C♯m (DO♯m)', 'DO♯m'], ['Dm', 'Dm (REm)', 'REm'], ['E♭m', 'E♭m (MI♭m)', 'MI♭m'],
  ['Em', 'Em (MIm)', 'MIm'], ['Fm', 'Fm (FAm)', 'FAm'], ['F♯m', 'F♯m (FA♯m)', 'FA♯m'], ['Gm', 'Gm (SOLm)', 'SOLm'],
  ['A♭m', 'A♭m (LA♭m)', 'LA♭m'], ['Am', 'Am (LAm)', 'LAm'], ['B♭m', 'B♭m (SI♭m)', 'SI♭m'], ['Bm', 'Bm (SIm)', 'SIm'],
] as const;

export const musicalKeyValues = new Set<string>(musicalKeyOptions.map(([value]) => value));

export function musicalKeyName(value: string) {
  return musicalKeyOptions.find(([key]) => key === value)?.[2] ?? value;
}
