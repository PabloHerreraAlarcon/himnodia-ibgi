import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

test('EventDetailsDialog asigna cancelLabel="Cerrar" tras guardado confirmado', () => {
  const source = readFileSync(new URL('../app/repertorio/event-details-dialog.tsx', import.meta.url), 'utf8');
  assert.match(source, /cancelLabel=\{saved \? 'Cerrar' : 'Cancelar'\}/);
  assert.match(source, /confirmDisabled=\{saved \|\| !title\.trim\(\) \|\| !start\}/);
});

test('event-planner maneja navegación WAI-ARIA en menú Más acciones y auto-foco en error', () => {
  const source = readFileSync(new URL('../app/repertorio/[id]/event-planner.tsx', import.meta.url), 'utf8');

  // Menu items receive focus on open
  assert.match(source, /\[role="menuitem"\]:not\(:disabled\)/);

  // ArrowDown and ArrowUp navigation
  assert.match(source, /event\.key === 'ArrowDown' \|\| event\.key === 'ArrowUp'/);

  // Escape restores focus to the trigger button
  assert.match(source, /actionsRef\.current\?\.querySelector<HTMLButtonElement>\('button\.planner-more-button'\)\?\.focus\(\)/);

  // Error alert is focusable and auto-focused on error state
  assert.match(source, /className="repertoire-error" role="alert" tabIndex=\{-1\} ref=\{errorRef\}/);
  assert.match(source, /if \(error && errorRef\.current\) \{\s*errorRef\.current\.focus\(\);/);
});

test('event-planner y globals.css implementan accesibilidad móvil, etiquetas y foco visible en alertas y canciones', () => {
  const source = readFileSync(new URL('../app/repertorio/[id]/event-planner.tsx', import.meta.url), 'utf8');
  const css = readFileSync(new URL('../app/globals.css', import.meta.url), 'utf8');

  // Notice and error close buttons have explicit type="button" and accessible aria-labels
  assert.match(source, /<button type="button" aria-label="Cerrar aviso" onClick=\{/);
  assert.match(source, /<button type="button" aria-label="Cerrar mensaje de error" onClick=\{/);

  // Songs are accessible via tapping on mobile and keyboards
  assert.match(source, /className="planner-song-title-link"/);
  assert.match(source, /aria-label=\{`Ver ficha de \$\{song\.title\}`\}/);
  assert.match(source, /<button type="button" className="planner-remove-song"/);

  // Focus-visible CSS rules ensure visible outlines for keyboards
  assert.match(css, /\.repertoire-error button:focus-visible/);
  assert.match(css, /\.planner-more-menu button:focus-visible/);
  assert.match(css, /\.planner-song-title-link:focus-visible/);
  assert.match(css, /\.planner-remove-song:focus-visible/);
});

