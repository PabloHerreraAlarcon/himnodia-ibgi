const combiningMarks = /[\u0300-\u036f]/g;

export function normalizeSearchText(value: string) {
  return value
    .normalize('NFD')
    .replace(combiningMarks, '')
    .toLocaleLowerCase('es')
    .replace(/\s+/g, ' ')
    .trim();
}

export function matchesSearchText(query: string, values: ReadonlyArray<string | null | undefined>) {
  const normalizedQuery = normalizeSearchText(query);
  if (!normalizedQuery) return true;
  const searchableText = normalizeSearchText(values.filter(Boolean).join(' '));
  return normalizedQuery.split(' ').every(term => searchableText.includes(term));
}
