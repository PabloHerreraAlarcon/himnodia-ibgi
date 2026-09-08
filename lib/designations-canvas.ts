import { computeMusicalCode, type InstrumentRole, type ActiveMember } from './musical-members';
import { musicalKeyName } from './musical-keys';
import { resolveDesignationInstrumentUserId } from './designation-instruments';

export interface DesignationSongItem {
  id: number;
  songId: number;
  title: string;
  musicalKey: string;
  voiceCount: number;
  overrideInstruments: boolean;
  voices: Record<string, string>;
  instruments: Record<string, string>;
}

export interface DesignationProgramItem {
  type: 'section' | 'song';
  id: number;
  title: string;
  musicalKey?: string;
  songData?: DesignationSongItem;
}

export type DesignationShareTemplate = 'minimal' | 'himnodia' | 'traditional';

export function formatSongKey(value: string): string {
  if (!value) return '';
  const latin = musicalKeyName(value);
  return latin === value ? value : `${value}/${latin}`;
}

export function shareDate(value: string): string {
  const date = new Date(value);
  const days = ['DOM', 'LUN', 'MAR', 'MIÉ', 'JUE', 'VIE', 'SÁB'];
  const months = ['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC'];
  return `${days[date.getDay()]} ${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
}

function eventDateKey(value: string): string {
  const date = new Date(value);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

// TOKENS VISUALES HIMNODIA IBGI
export const DESIGNATION_HIMNODIA_THEME = {
  bgOuter: '#f7f6f2',
  cardBg: '#ffffff',
  brandDark: '#35442f',
  headerBg: '#e6ebe0',
  sectionBg: '#f6f5ef',
  rowBorder: '#d4d8ce',
  inkPrimary: '#20251f',
  inkMuted: '#687064',
  inkNone: '#a8aea3',
  fontSerif: 'Georgia, serif',
  fontSans: 'Arial, sans-serif',
};

// TOKENS VISUALES TRADICIONAL
export const DESIGNATION_TRADITIONAL_THEME = {
  bgOuter: '#ffffff',
  cardBg: '#ffffff',
  yellowHeader: '#f9e866',
  dateBlue: '#0b57d0',
  gridBorder: '#1b211c',
  tone0: '#e8e5f0', // Lila suave
  tone1: '#fae8d9', // Durazno suave
  inkPrimary: '#111811',
  inkMuted: '#4b5548',
  inkNone: '#9ca3af',
  fontSerif: 'Georgia, serif',
  fontSans: 'Arial, sans-serif',
};

export async function downloadDesignationsImage(
  event: { title: string; startsAt: string },
  items: DesignationProgramItem[],
  baseAssignments: Record<string, string>,
  membersMap: Map<string, ActiveMember>,
  nameMode: 'short' | 'full',
  template: DesignationShareTemplate = 'himnodia',
) {
  const canvas =
    template === 'traditional'
      ? renderDesignationsTraditionalCanvas(event, items, baseAssignments, membersMap, nameMode)
      : renderDesignationsHimnodiaCanvas(event, items, baseAssignments, membersMap, nameMode, template === 'minimal');

  if (!canvas) return;

  const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/png', 1));
  if (!blob) return;

  const dateKey = eventDateKey(event.startsAt);
  const suffix = nameMode === 'full' ? 'nombres' : 'nomenclaturas';
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `designacion-musical-${template}-${dateKey}-${suffix}.png`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

// 1. PLANTILLA HIMNODIA IBGI (Institucional Moderna)
export function renderDesignationsHimnodiaCanvas(
  event: { title: string; startsAt: string },
  items: DesignationProgramItem[],
  baseAssignments: Record<string, string>,
  membersMap: Map<string, ActiveMember>,
  nameMode: 'short' | 'full',
  minimal = false,
): HTMLCanvasElement | undefined {
  const scale = 2;
  const logicalWidth = 1160;
  const margin = 32;
  const tableWidth = logicalWidth - margin * 2;
  const titleHeight = 56;
  const headerHeight = 44;
  const sectionHeight = 38;
  const rowHeight = nameMode === 'full' ? 52 : 46;
  const footerHeight = 34;

  let totalRowsHeight = 0;
  for (const item of items) {
    totalRowsHeight += item.type === 'section' ? sectionHeight : rowHeight;
  }
  if (items.length === 0) totalRowsHeight = 80;

  const logicalHeight = margin * 2 + titleHeight + headerHeight + totalRowsHeight + footerHeight;

  const canvas = document.createElement('canvas');
  canvas.width = logicalWidth * scale;
  canvas.height = logicalHeight * scale;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.scale(scale, scale);

  // Fondo
  ctx.fillStyle = DESIGNATION_HIMNODIA_THEME.bgOuter;
  ctx.fillRect(0, 0, logicalWidth, logicalHeight);

  // Tarjeta contenedora
  const cardX = margin;
  const cardY = margin;
  const cardH = titleHeight + headerHeight + totalRowsHeight + footerHeight;

  ctx.fillStyle = DESIGNATION_HIMNODIA_THEME.cardBg;
  ctx.fillRect(cardX, cardY, tableWidth, cardH);

  // Barra de Título Superior
  ctx.fillStyle = minimal ? '#f1f1ed' : DESIGNATION_HIMNODIA_THEME.brandDark;
  ctx.fillRect(cardX, cardY, tableWidth, titleHeight);
  if (minimal) {
    ctx.fillStyle = '#7b836e';
    ctx.fillRect(cardX, cardY, tableWidth, 3);
  }

  ctx.fillStyle = minimal ? '#252923' : '#ffffff';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.font = `700 18px ${DESIGNATION_HIMNODIA_THEME.fontSerif}`;
  ctx.fillText('DESIGNACIÓN MUSICAL', cardX + 20, cardY + titleHeight / 2);

  ctx.textAlign = 'right';
  ctx.font = `700 14px ${DESIGNATION_HIMNODIA_THEME.fontSans}`;
  ctx.fillText(shareDate(event.startsAt), cardX + tableWidth - 20, cardY + titleHeight / 2);

  // Anchos de columnas
  const programColWidth = nameMode === 'full' ? 290 : 330;
  const voiceColWidth = nameMode === 'full' ? 270 : 230;
  const remainingWidth = tableWidth - programColWidth - voiceColWidth;
  const instColWidth = remainingWidth / 5;

  const colX = [
    cardX,
    cardX + programColWidth,
    cardX + programColWidth + instColWidth,
    cardX + programColWidth + instColWidth * 2,
    cardX + programColWidth + instColWidth * 3,
    cardX + programColWidth + instColWidth * 4,
    cardX + programColWidth + instColWidth * 5,
    cardX + tableWidth,
  ];

  let currentY = cardY + titleHeight;

  // Fila de Encabezados
  ctx.fillStyle = minimal ? '#f5f4f0' : DESIGNATION_HIMNODIA_THEME.headerBg;
  ctx.fillRect(cardX, currentY, tableWidth, headerHeight);

  ctx.strokeStyle = DESIGNATION_HIMNODIA_THEME.rowBorder;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(cardX, currentY + headerHeight);
  ctx.lineTo(cardX + tableWidth, currentY + headerHeight);
  ctx.stroke();

  const headers = ['Programa', 'Piano', 'Batería', 'Bajo', 'G. eléctrica', 'G. acústica', 'Voces'];
  for (let i = 0; i < headers.length; i++) {
    const isFirst = i === 0;
    const startX = colX[i];
    const colW = colX[i + 1] - startX;

    if (i > 0) {
      ctx.beginPath();
      ctx.moveTo(startX, currentY);
      ctx.lineTo(startX, currentY + headerHeight);
      ctx.stroke();
    }

    ctx.fillStyle = DESIGNATION_HIMNODIA_THEME.inkPrimary;
    ctx.font = `750 12px ${DESIGNATION_HIMNODIA_THEME.fontSans}`;
    ctx.textBaseline = 'middle';
    if (isFirst) {
      ctx.textAlign = 'left';
      ctx.fillText(headers[i], startX + 16, currentY + headerHeight / 2);
    } else {
      ctx.textAlign = 'center';
      ctx.fillText(headers[i], startX + colW / 2, currentY + headerHeight / 2);
    }
  }

  currentY += headerHeight;

  // Filas del Programa
  if (items.length === 0) {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(cardX, currentY, tableWidth, 80);
    ctx.fillStyle = DESIGNATION_HIMNODIA_THEME.inkMuted;
    ctx.textAlign = 'center';
    ctx.font = `600 14px ${DESIGNATION_HIMNODIA_THEME.fontSans}`;
    ctx.fillText('EL REPERTORIO TODAVÍA NO TIENE ALABANZAS ASIGNADAS', logicalWidth / 2, currentY + 40);
    currentY += 80;
  } else {
    for (const item of items) {
      if (item.type === 'section') {
        ctx.fillStyle = DESIGNATION_HIMNODIA_THEME.sectionBg;
        ctx.fillRect(cardX, currentY, tableWidth, sectionHeight);

        ctx.strokeStyle = DESIGNATION_HIMNODIA_THEME.rowBorder;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(cardX, currentY + sectionHeight);
        ctx.lineTo(cardX + tableWidth, currentY + sectionHeight);
        ctx.stroke();

        ctx.fillStyle = DESIGNATION_HIMNODIA_THEME.brandDark;
        ctx.font = `750 11px ${DESIGNATION_HIMNODIA_THEME.fontSans}`;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(item.title.toUpperCase(), cardX + 16, currentY + sectionHeight / 2);

        currentY += sectionHeight;
      } else {
        const songData = item.songData;
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(cardX, currentY, tableWidth, rowHeight);

        ctx.strokeStyle = DESIGNATION_HIMNODIA_THEME.rowBorder;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(cardX, currentY + rowHeight);
        ctx.lineTo(cardX + tableWidth, currentY + rowHeight);
        ctx.stroke();

        const keyLabel = item.musicalKey ? ` (${formatSongKey(item.musicalKey)})` : '';
        const fullTitle = `${item.title}${keyLabel}`;

        ctx.fillStyle = DESIGNATION_HIMNODIA_THEME.inkPrimary;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.font = `600 13px ${DESIGNATION_HIMNODIA_THEME.fontSerif}`;
        drawFittedText(ctx, fullTitle, colX[0] + 16, currentY + rowHeight / 2, programColWidth - 28, 13, DESIGNATION_HIMNODIA_THEME.fontSerif, '600');

        for (let i = 1; i < headers.length; i++) {
          const startX = colX[i];
          ctx.strokeStyle = DESIGNATION_HIMNODIA_THEME.rowBorder;
          ctx.beginPath();
          ctx.moveTo(startX, currentY);
          ctx.lineTo(startX, currentY + rowHeight);
          ctx.stroke();
        }

        const instList: InstrumentRole[] = ['piano', 'drums', 'bass', 'electric_guitar', 'acoustic_guitar'];
        instList.forEach((instRole, idx) => {
          const startX = colX[idx + 1];
          const colW = colX[idx + 2] - startX;

          const assignedUserId = resolveDesignationInstrumentUserId(songData, baseAssignments, instRole);

          const member = assignedUserId ? membersMap.get(assignedUserId) : undefined;
          const text = member
            ? (nameMode === 'short'
                ? computeMusicalCode(member.firstName, member.lastName, member.musicalCode)
                : `${member.firstName} ${member.lastName.charAt(0)}.`)
            : '—';

          ctx.fillStyle = member ? DESIGNATION_HIMNODIA_THEME.inkPrimary : DESIGNATION_HIMNODIA_THEME.inkNone;
          ctx.textAlign = 'center';
          const fontSize = nameMode === 'short' ? 12 : 11;
          const fontWeight = nameMode === 'short' ? '700' : '600';
          drawFittedText(ctx, text, startX + colW / 2, currentY + rowHeight / 2, colW - 8, fontSize, DESIGNATION_HIMNODIA_THEME.fontSans, fontWeight, 'center');
        });

        const voiceStartX = colX[6];
        const voiceColW = colX[7] - voiceStartX;
        const voiceCount = songData?.voiceCount ?? 4;
        const voiceNames: string[] = [];

        for (let v = 1; v <= voiceCount; v++) {
          const userId = songData?.voices[`voice_${v}`];
          const member = userId ? membersMap.get(userId) : undefined;
          if (member) {
            voiceNames.push(nameMode === 'short'
              ? computeMusicalCode(member.firstName, member.lastName, member.musicalCode)
              : `${member.firstName} ${member.lastName.charAt(0)}.`);
          }
        }

        const voiceText = voiceNames.length > 0 ? voiceNames.join(' / ') : '—';
        ctx.fillStyle = voiceNames.length > 0 ? DESIGNATION_HIMNODIA_THEME.inkPrimary : DESIGNATION_HIMNODIA_THEME.inkNone;
        ctx.textAlign = 'center';
        const vFontSize = nameMode === 'short' ? 12 : 10.5;
        const vFontWeight = nameMode === 'short' ? '700' : '600';
        drawFittedText(ctx, voiceText, voiceStartX + voiceColW / 2, currentY + rowHeight / 2, voiceColW - 14, vFontSize, DESIGNATION_HIMNODIA_THEME.fontSans, vFontWeight, 'center');

        currentY += rowHeight;
      }
    }
  }

  // Footer
  ctx.fillStyle = minimal ? '#f5f4f0' : DESIGNATION_HIMNODIA_THEME.brandDark;
  ctx.fillRect(cardX, currentY, tableWidth, footerHeight);

  ctx.fillStyle = minimal ? '#252923' : '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `700 11px ${DESIGNATION_HIMNODIA_THEME.fontSans}`;
  ctx.fillText('HIMNODIA IBGI · PLANIFICACIÓN MUSICAL', logicalWidth / 2, currentY + footerHeight / 2);

  ctx.strokeStyle = DESIGNATION_HIMNODIA_THEME.brandDark;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(cardX, cardY, tableWidth, cardH);

  return canvas;
}

// 2. PLANTILLA TRADICIONAL (Formato Histórico con identidad refinada)
export function renderDesignationsTraditionalCanvas(
  event: { title: string; startsAt: string },
  items: DesignationProgramItem[],
  baseAssignments: Record<string, string>,
  membersMap: Map<string, ActiveMember>,
  nameMode: 'short' | 'full',
): HTMLCanvasElement | undefined {
  const scale = 2;
  const logicalWidth = 1160;
  const margin = 32;
  const tableWidth = logicalWidth - margin * 2;
  const yellowTitleHeight = 44;
  const headerHeight = 40;
  const sectionHeight = 36;
  const rowHeight = nameMode === 'full' ? 50 : 44;

  let totalRowsHeight = 0;
  for (const item of items) {
    totalRowsHeight += item.type === 'section' ? sectionHeight : rowHeight;
  }
  if (items.length === 0) totalRowsHeight = 80;

  const logicalHeight = margin * 2 + yellowTitleHeight + headerHeight + totalRowsHeight;

  const canvas = document.createElement('canvas');
  canvas.width = logicalWidth * scale;
  canvas.height = logicalHeight * scale;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.scale(scale, scale);

  // Fondo exterior
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, logicalWidth, logicalHeight);

  const cardX = margin;
  const cardY = margin;
  const cardH = yellowTitleHeight + headerHeight + totalRowsHeight;

  // 1. Barra Amarilla de Cabecera: DESIGNACIÓN MUSICAL
  ctx.fillStyle = DESIGNATION_TRADITIONAL_THEME.yellowHeader;
  ctx.fillRect(cardX, cardY, tableWidth, yellowTitleHeight);

  ctx.fillStyle = '#000000';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `750 16px ${DESIGNATION_TRADITIONAL_THEME.fontSans}`;
  ctx.fillText('DESIGNACIÓN MUSICAL', cardX + tableWidth / 2, cardY + yellowTitleHeight / 2);

  // Anchos de columnas
  const programColWidth = nameMode === 'full' ? 300 : 330;
  const voiceColWidth = nameMode === 'full' ? 260 : 230;
  const remainingWidth = tableWidth - programColWidth - voiceColWidth;
  const instColWidth = remainingWidth / 5;

  const colX = [
    cardX,
    cardX + programColWidth,
    cardX + programColWidth + instColWidth,
    cardX + programColWidth + instColWidth * 2,
    cardX + programColWidth + instColWidth * 3,
    cardX + programColWidth + instColWidth * 4,
    cardX + programColWidth + instColWidth * 5,
    cardX + tableWidth,
  ];

  let currentY = cardY + yellowTitleHeight;

  // 2. Fila de Encabezados (Fecha azul a la izquierda + Columnas históricas)
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(cardX, currentY, tableWidth, headerHeight);

  // Fecha azul en Columna 1
  ctx.fillStyle = DESIGNATION_TRADITIONAL_THEME.dateBlue;
  ctx.font = `750 14px ${DESIGNATION_TRADITIONAL_THEME.fontSans}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(shareDate(event.startsAt), cardX + programColWidth / 2, currentY + headerHeight / 2);

  // Encabezados de instrumentos históricos: PIANO | DRUMS | BASS | GUITAR | ACOUST | VOCES
  const tradHeaders = ['PIANO', 'DRUMS', 'BASS', 'GUITAR', 'ACOUST', 'VOCES'];
  for (let i = 0; i < tradHeaders.length; i++) {
    const startX = colX[i + 1];
    const colW = colX[i + 2] - startX;

    ctx.fillStyle = '#000000';
    ctx.font = `750 12px ${DESIGNATION_TRADITIONAL_THEME.fontSans}`;
    ctx.textAlign = 'center';
    ctx.fillText(tradHeaders[i], startX + colW / 2, currentY + headerHeight / 2);
  }

  // Divisores de la fila de encabezados
  ctx.strokeStyle = DESIGNATION_TRADITIONAL_THEME.gridBorder;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(cardX, currentY);
  ctx.lineTo(cardX + tableWidth, currentY);
  ctx.moveTo(cardX, currentY + headerHeight);
  ctx.lineTo(cardX + tableWidth, currentY + headerHeight);

  for (let i = 1; i < colX.length - 1; i++) {
    ctx.moveTo(colX[i], currentY);
    ctx.lineTo(colX[i], currentY + headerHeight);
  }
  ctx.stroke();

  currentY += headerHeight;

  // 3. Filas de Secciones y Canciones
  let songRowIndex = 0;

  if (items.length === 0) {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(cardX, currentY, tableWidth, 80);
    ctx.fillStyle = DESIGNATION_TRADITIONAL_THEME.inkMuted;
    ctx.textAlign = 'center';
    ctx.font = `600 13px ${DESIGNATION_TRADITIONAL_THEME.fontSans}`;
    ctx.fillText('EL REPERTORIO TODAVÍA NO TIENE ALABANZAS ASIGNADAS', logicalWidth / 2, currentY + 40);
    currentY += 80;
  } else {
    for (const item of items) {
      if (item.type === 'section') {
        // Sección (Fondo blanco, texto en mayúsculas negrita)
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(cardX, currentY, tableWidth, sectionHeight);

        ctx.strokeStyle = DESIGNATION_TRADITIONAL_THEME.gridBorder;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(cardX, currentY + sectionHeight);
        ctx.lineTo(cardX + tableWidth, currentY + sectionHeight);
        ctx.stroke();

        ctx.fillStyle = '#000000';
        ctx.font = `750 12px ${DESIGNATION_TRADITIONAL_THEME.fontSans}`;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(item.title.toUpperCase(), cardX + 14, currentY + sectionHeight / 2);

        currentY += sectionHeight;
      } else {
        // Canción: Franjas alternadas Lila suave (#e8e5f0) y Durazno suave (#fae8d9)
        const rowBg = songRowIndex % 2 === 0 ? DESIGNATION_TRADITIONAL_THEME.tone0 : DESIGNATION_TRADITIONAL_THEME.tone1;
        songRowIndex++;

        ctx.fillStyle = rowBg;
        ctx.fillRect(cardX, currentY, tableWidth, rowHeight);

        // Línea horizontal inferior
        ctx.strokeStyle = DESIGNATION_TRADITIONAL_THEME.gridBorder;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(cardX, currentY + rowHeight);
        ctx.lineTo(cardX + tableWidth, currentY + rowHeight);

        // Líneas verticales entre columnas
        for (let i = 1; i < colX.length - 1; i++) {
          ctx.moveTo(colX[i], currentY);
          ctx.lineTo(colX[i], currentY + rowHeight);
        }
        ctx.stroke();

        // 1. Título de alabanza + tonalidad
        const keyLabel = item.musicalKey ? ` (${formatSongKey(item.musicalKey)})` : '';
        const fullTitle = `${item.title}${keyLabel}`;

        ctx.fillStyle = '#000000';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.font = `600 13px ${DESIGNATION_TRADITIONAL_THEME.fontSans}`;
        drawFittedText(ctx, fullTitle, colX[0] + 14, currentY + rowHeight / 2, programColWidth - 24, 13, DESIGNATION_TRADITIONAL_THEME.fontSans, '600');

        // 2. Instrumentos (Piano, Batería, Bajo, G. eléctrica, G. acústica)
        const songData = item.songData;
        const instList: InstrumentRole[] = ['piano', 'drums', 'bass', 'electric_guitar', 'acoustic_guitar'];
        instList.forEach((instRole, idx) => {
          const startX = colX[idx + 1];
          const colW = colX[idx + 2] - startX;

          const assignedUserId = resolveDesignationInstrumentUserId(songData, baseAssignments, instRole);

          const member = assignedUserId ? membersMap.get(assignedUserId) : undefined;
          const text = member
            ? (nameMode === 'short'
                ? computeMusicalCode(member.firstName, member.lastName, member.musicalCode)
                : `${member.firstName} ${member.lastName.charAt(0)}.`)
            : '—';

          ctx.fillStyle = member ? '#000000' : DESIGNATION_TRADITIONAL_THEME.inkNone;
          ctx.textAlign = 'center';
          const fontSize = nameMode === 'short' ? 12 : 11;
          const fontWeight = nameMode === 'short' ? '700' : '600';
          drawFittedText(ctx, text, startX + colW / 2, currentY + rowHeight / 2, colW - 8, fontSize, DESIGNATION_TRADITIONAL_THEME.fontSans, fontWeight, 'center');
        });

        // 3. Voces
        const voiceStartX = colX[6];
        const voiceColW = colX[7] - voiceStartX;
        const voiceCount = songData?.voiceCount ?? 4;
        const voiceNames: string[] = [];

        for (let v = 1; v <= voiceCount; v++) {
          const userId = songData?.voices[`voice_${v}`];
          const member = userId ? membersMap.get(userId) : undefined;
          if (member) {
            voiceNames.push(nameMode === 'short'
              ? computeMusicalCode(member.firstName, member.lastName, member.musicalCode)
              : `${member.firstName} ${member.lastName.charAt(0)}.`);
          }
        }

        const voiceText = voiceNames.length > 0 ? voiceNames.join(' / ') : '—';
        ctx.fillStyle = voiceNames.length > 0 ? '#000000' : DESIGNATION_TRADITIONAL_THEME.inkNone;
        ctx.textAlign = 'center';
        const vFontSize = nameMode === 'short' ? 12 : 10.5;
        const vFontWeight = nameMode === 'short' ? '700' : '600';
        drawFittedText(ctx, voiceText, voiceStartX + voiceColW / 2, currentY + rowHeight / 2, voiceColW - 12, vFontSize, DESIGNATION_TRADITIONAL_THEME.fontSans, vFontWeight, 'center');

        currentY += rowHeight;
      }
    }
  }

  // Borde perimetral exterior sólido
  ctx.strokeStyle = DESIGNATION_TRADITIONAL_THEME.gridBorder;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(cardX, cardY, tableWidth, cardH);

  return canvas;
}

function drawFittedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  startSize: number,
  family: string,
  weight: string,
  align: CanvasTextAlign = 'left',
) {
  let size = startSize;
  ctx.font = `${weight} ${size}px ${family}`;
  while (ctx.measureText(text).width > maxWidth && size > 7.5) {
    size -= 0.5;
    ctx.font = `${weight} ${size}px ${family}`;
  }
  ctx.textAlign = align;
  ctx.fillText(text, x, y, maxWidth);
}
