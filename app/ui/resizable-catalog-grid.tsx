'use client';

import { Children, type KeyboardEvent, type PointerEvent, type ReactNode, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { GripVertical } from 'lucide-react';
import { catalogSplitBounds, clampCatalogSplit, defaultCatalogSplit, DESKTOP_CATALOG_SPLIT } from '../../lib/catalog-split';

const storageKey = 'himnodia:catalog-split';
const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

export function ResizableCatalogGrid({ children }: { children: ReactNode }) {
  const panels = Children.toArray(children);
  const containerRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);
  const splitPercentRef = useRef(DESKTOP_CATALOG_SPLIT);
  const [splitPercent, setSplitPercent] = useState(DESKTOP_CATALOG_SPLIT);
  const [bounds, setBounds] = useState(() => catalogSplitBounds(1440, 1440));
  const [dragging, setDragging] = useState(false);

  const containerWidth = () => containerRef.current?.getBoundingClientRect().width ?? (typeof window === 'undefined' ? 1440 : window.innerWidth);
  const applySplit = (value: number) => {
    splitPercentRef.current = value;
    if (typeof document !== 'undefined') {
      document.documentElement.style.setProperty('--catalog-list-width', `${value}%`);
    }
    setSplitPercent(value);
  };
  const persist = (value: number) => { try { window.localStorage.setItem(storageKey, value.toFixed(3)); } catch { /* El ajuste sigue funcionando aunque el navegador bloquee almacenamiento local. */ } };
  const updateFromClientX = (clientX: number) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect?.width) return;
    applySplit(clampCatalogSplit((clientX - rect.left) / rect.width * 100, rect.width, window.innerWidth));
  };
  const reset = () => {
    const value = clampCatalogSplit(defaultCatalogSplit(window.innerWidth), containerWidth(), window.innerWidth);
    applySplit(value);
    persist(value);
  };

  useIsomorphicLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const width = container.getBoundingClientRect().width || window.innerWidth;
    let saved = Number.NaN;
    try { saved = Number(window.localStorage.getItem(storageKey)); } catch { /* Se usa el ancho recomendado. */ }
    const initial = clampCatalogSplit(Number.isFinite(saved) && saved > 0 ? saved : defaultCatalogSplit(window.innerWidth), width, window.innerWidth);
    setBounds(catalogSplitBounds(width, window.innerWidth));
    if (Math.abs(initial - splitPercentRef.current) > 0.01) {
      applySplit(initial);
    }
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(entries => {
      const nextWidth = entries[0]?.contentRect.width;
      if (nextWidth) {
        setBounds(catalogSplitBounds(nextWidth, window.innerWidth));
        const clamped = clampCatalogSplit(splitPercentRef.current, nextWidth, window.innerWidth);
        if (Math.abs(clamped - splitPercentRef.current) > 0.01) {
          applySplit(clamped);
        }
      }
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  useEffect(() => () => document.body.classList.remove('catalog-resizing'), []);

  const startDragging = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    draggingRef.current = true;
    setDragging(true);
    document.body.classList.add('catalog-resizing');
    event.currentTarget.setPointerCapture(event.pointerId);
    updateFromClientX(event.clientX);
  };
  const moveDragging = (event: PointerEvent<HTMLDivElement>) => {
    if (draggingRef.current) updateFromClientX(event.clientX);
  };
  const stopDragging = (event: PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    setDragging(false);
    document.body.classList.remove('catalog-resizing');
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
    persist(splitPercentRef.current);
  };
  const adjustWithKeyboard = (event: KeyboardEvent<HTMLDivElement>) => {
    const direction = event.key === 'ArrowLeft' ? -1 : event.key === 'ArrowRight' ? 1 : 0;
    if (event.key === 'Home') {
      event.preventDefault();
      reset();
      return;
    }
    if (!direction) return;
    event.preventDefault();
    const width = containerWidth();
    const pixels = event.shiftKey ? 24 : 8;
    setSplitPercent(current => {
        const next = clampCatalogSplit(current + direction * pixels / width * 100, width, window.innerWidth);
        splitPercentRef.current = next;
        if (typeof document !== 'undefined') {
          document.documentElement.style.setProperty('--catalog-list-width', `${next}%`);
        }
        persist(next);
        return next;
      });
    };

  return <div ref={containerRef} className={`content-grid fixed-grid resizable-catalog-grid${dragging ? ' is-resizing' : ''}`}>
    {panels[0]}
    <div
      className="catalog-splitter"
      role="separator"
      aria-label="Ajustar ancho del listado y la ficha"
      aria-orientation="vertical"
      aria-valuemin={Math.round(bounds.min)}
      aria-valuemax={Math.round(bounds.max)}
      aria-valuenow={Math.round(splitPercent)}
      aria-valuetext={`El listado ocupa ${Math.round(splitPercent)} por ciento`}
      tabIndex={0}
      title="Arrastra para ajustar · Doble clic para restablecer"
      onPointerDown={startDragging}
      onPointerMove={moveDragging}
      onPointerUp={stopDragging}
      onPointerCancel={stopDragging}
      onLostPointerCapture={() => {
        draggingRef.current = false;
        setDragging(false);
        document.body.classList.remove('catalog-resizing');
        persist(splitPercentRef.current);
      }}
      onDoubleClick={reset}
      onKeyDown={adjustWithKeyboard}
    ><span aria-hidden="true"><GripVertical size={14}/></span></div>
    {panels[1]}
  </div>;
}
