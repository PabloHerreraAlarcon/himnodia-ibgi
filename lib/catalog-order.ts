export const catalogTitleCollator = new Intl.Collator('es', {
  sensitivity: 'base',
  numeric: true,
});

export function compareCatalogEntries(
  left: { id: number; title: string },
  right: { id: number; title: string },
) {
  return catalogTitleCollator.compare(left.title, right.title) || left.id - right.id;
}
