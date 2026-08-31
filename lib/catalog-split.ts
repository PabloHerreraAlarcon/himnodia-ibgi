export const DESKTOP_CATALOG_SPLIT = 31;
export const TABLET_CATALOG_SPLIT = 34;

export function defaultCatalogSplit(viewportWidth: number) {
  return viewportWidth >= 721 && viewportWidth <= 1280
    ? TABLET_CATALOG_SPLIT
    : DESKTOP_CATALOG_SPLIT;
}

export function catalogSplitBounds(containerWidth: number) {
  if (!Number.isFinite(containerWidth) || containerWidth <= 720) return { min: 100, max: 100 };
  const minimumListWidth = containerWidth <= 1000 ? 250 : 280;
  const minimumDetailWidth = containerWidth <= 1000 ? 400 : 480;
  const min = minimumListWidth / containerWidth * 100;
  const max = Math.min(50, (containerWidth - minimumDetailWidth) / containerWidth * 100);
  const safeMin = Math.min(min, max);
  return { min: safeMin, max: Math.max(safeMin, max) };
}

export function clampCatalogSplit(percent: number, containerWidth: number) {
  const bounds = catalogSplitBounds(containerWidth);
  const safePercent = Number.isFinite(percent) ? percent : DESKTOP_CATALOG_SPLIT;
  return Math.min(bounds.max, Math.max(bounds.min, safePercent));
}
