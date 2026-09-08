import { type EventKind, eventKindLabel } from './event-kinds';
import { musicalKeyName } from './musical-keys';

export type RepertoireCanvasEvent = {
  kind: EventKind;
  title: string;
  startsAt: string;
  endsAt: string | null;
  allDay: boolean;
};

export type RepertoireCanvasItem =
  | { type: 'section'; value: { title: string } }
  | { type: 'song'; value: { title: string; instrumentation: string; musicalKey: string } };

export type RepertoireCanvasTemplate = 'minimal' | 'himnodia' | 'traditional';

export async function downloadRepertoireImage(
  event: RepertoireCanvasEvent,
  items: RepertoireCanvasItem[],
  template: RepertoireCanvasTemplate,
) {
  const canvas = template === 'traditional' ? renderTraditionalImage(event, items) : await renderHimnodiaImage(event, items, template === 'minimal');
  await saveCanvas(canvas, `repertorio-${template}-${eventDateKey(event.startsAt)}.png`);
}

function renderTraditionalImage(event: RepertoireCanvasEvent, items: RepertoireCanvasItem[]) {
  const width = 1000;
  const margin = 44;
  const headerHeight = 92;
  const rowHeight = 52;
  const emptyHeight = 82;
  const contentRows = Math.max(items.length, 1);
  const height = margin * 2 + headerHeight + (items.length ? contentRows * rowHeight : emptyHeight);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (!context) return;
  context.fillStyle = '#fff';
  context.fillRect(0, 0, width, height);
  context.strokeStyle = '#1b211c';
  context.lineWidth = 3;
  context.strokeRect(margin, margin, width - margin * 2, height - margin * 2);
  context.fillStyle = '#c7d9ee';
  context.fillRect(margin + 1, margin + 1, width - margin * 2 - 2, headerHeight - 1);
  drawCenteredText(context, shareDate(event.startsAt), width / 2, margin + headerHeight / 2 + 2, 34, 700, width - margin * 2 - 40);
  let y = margin + headerHeight;
  let songIndex = 0;
  if (!items.length) {
    context.fillStyle = '#f7f7f3';
    context.fillRect(margin + 1, y, width - margin * 2 - 2, emptyHeight - 1);
    drawCenteredText(context, 'REPERTORIO SIN ELEMENTOS', width / 2, y + emptyHeight / 2, 24, 600, width - margin * 2 - 40);
  } else {
    for (const item of items) {
      context.fillStyle = item.type === 'section' ? '#fff' : songIndex++ % 2 === 0 ? '#e8e5f0' : '#fae8d9';
      context.fillRect(margin + 1, y, width - margin * 2 - 2, rowHeight);
      context.strokeStyle = '#d8d8d2';
      context.lineWidth = 1;
      context.beginPath();
      context.moveTo(margin, y);
      context.lineTo(width - margin, y);
      context.stroke();
      const label = item.type === 'section' ? item.value.title.toUpperCase() : shareSongLabel(item.value);
      drawCenteredText(context, label, width / 2, y + rowHeight / 2 + 1, 25, item.type === 'section' ? 700 : 500, width - margin * 2 - 36);
      y += rowHeight;
    }
  }
  return canvas;
}

async function renderHimnodiaImage(event: RepertoireCanvasEvent, items: RepertoireCanvasItem[], minimal = false) {
  const width = 1000;
  const margin = 40;
  const brandHeight = minimal ? 82 : 74;
  const titleHeight = minimal ? 94 : 76;
  const sectionHeight = 42;
  const songHeight = minimal ? 60 : 52;
  const footerHeight = 40;
  const programHeight = items.length
    ? items.reduce((total, item) => total + (item.type === 'section' ? sectionHeight : songHeight), 0)
    : 76;
  const height = margin * 2 + brandHeight + titleHeight + programHeight + footerHeight;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (!context) return;

  context.fillStyle = '#f3f1ea';
  context.fillRect(0, 0, width, height);
  context.fillStyle = '#ffffff';
  context.strokeStyle = '#c8cdc2';
  context.lineWidth = 2;
  context.beginPath();
  context.roundRect(margin, margin, width - margin * 2, height - margin * 2, 16);
  context.fill();
  context.stroke();

  context.save();
  context.beginPath();
  context.roundRect(margin, margin, width - margin * 2, height - margin * 2, 16);
  context.clip();
  context.fillStyle = minimal ? '#f1f1ed' : '#35442f';
  context.fillRect(margin, margin, width - margin * 2, brandHeight);
  if (minimal) {
    context.fillStyle = '#7b836e';
    context.fillRect(margin, margin, width - margin * 2, 3);
  }

  const logo = await loadCanvasImage('/brand/ibgi.svg');
  if (logo) {
    context.fillStyle = '#ffffff';
    context.beginPath();
    context.roundRect(margin + 24, margin + 14, 100, 46, 8);
    context.fill();
    context.drawImage(logo, margin + 30, margin + 21, 88, 32);
  } else {
    context.fillStyle = minimal ? '#252923' : '#fff';
    context.font = '700 24px Georgia, serif';
    context.textAlign = 'left';
    context.fillText('IBGI', margin + 25, margin + 46);
  }

  context.fillStyle = minimal ? '#252923' : '#ffffff';
  context.textAlign = 'left';
  context.textBaseline = 'alphabetic';
  context.font = '700 18px Georgia, serif';
  context.fillText('HIMNODIA IBGI', margin + 142, margin + 36);
  context.fillStyle = minimal ? '#70746c' : '#d0d8c8';
  context.font = '750 9px Arial, sans-serif';
  context.fillText('REPERTORIO CONGREGACIONAL', margin + 142, margin + 54);
  context.textAlign = 'right';
  context.fillStyle = minimal ? '#252923' : '#ffffff';
  context.font = '750 14px Arial, sans-serif';
  context.fillText(shareDate(event.startsAt), width - margin - 26, margin + 44);

  let y = margin + brandHeight;
  context.fillStyle = '#ffffff';
  context.fillRect(margin, y, width - margin * 2, titleHeight);
  context.fillStyle = '#7f8976';
  context.textAlign = 'left';
  context.font = '750 10px Arial, sans-serif';
  context.fillText(kindLabel(event.kind).toUpperCase(), margin + 26, y + 20);
  drawLeftText(context, event.title, margin + 26, y + 46, 26, 600, width - margin * 2 - 52, 'Georgia, serif');
  context.fillStyle = '#687262';
  context.font = '500 12px Arial, sans-serif';
  context.fillText(`${formatDate(event.startsAt)} · ${formatRange(event)}`, margin + 26, y + 68);
  y += titleHeight;

  if (!items.length) {
    context.fillStyle = '#ffffff';
    context.fillRect(margin, y, width - margin * 2, 76);
    drawCenteredText(context, 'REPERTORIO SIN ELEMENTOS', width / 2, y + 38, 18, 650, width - margin * 2 - 50);
    y += 76;
  } else {
    let hymnNumber = 0;
    for (const item of items) {
      if (item.type === 'section') {
        context.fillStyle = minimal ? '#f5f4f0' : '#ecefe6';
        context.fillRect(margin, y, width - margin * 2, sectionHeight);
        context.strokeStyle = '#e1e6db';
        context.lineWidth = 1;
        context.beginPath();
        context.moveTo(margin, y);
        context.lineTo(width - margin, y);
        context.moveTo(margin, y + sectionHeight);
        context.lineTo(width - margin, y + sectionHeight);
        context.stroke();
        context.fillStyle = '#747d6e';
        context.textAlign = 'left';
        context.font = '750 9px Arial, sans-serif';
        context.fillText('SECCIÓN', margin + 26, y + sectionHeight / 2 + 3);
        drawLeftText(context, item.value.title.toUpperCase(), margin + 110, y + sectionHeight / 2 + 4, 12.5, 800, width - margin * 2 - 130, 'Arial, sans-serif');
        y += sectionHeight;
      } else {
        hymnNumber += 1;
        context.fillStyle = '#ffffff';
        context.fillRect(margin, y, width - margin * 2, songHeight);
        context.strokeStyle = '#edf0ea';
        context.lineWidth = 1;
        context.beginPath();
        context.moveTo(margin, y + songHeight);
        context.lineTo(width - margin, y + songHeight);
        context.stroke();
        context.fillStyle = '#747f6d';
        context.textAlign = 'left';
        context.font = '700 13px Arial, sans-serif';
        context.fillText(String(hymnNumber).padStart(2, '0'), margin + 26, y + 30);
        drawLeftText(context, item.value.title, margin + 68, y + 23, 16, 700, width - margin * 2 - 200, 'Georgia, serif');
        context.fillStyle = '#889281';
        context.font = '500 10.5px Arial, sans-serif';
        context.fillText(item.value.instrumentation || 'Instrumentistas', margin + 68, y + 42);
        const keyLabel = item.value.musicalKey ? formatMusicalKey(item.value.musicalKey) : '—';
        const pillWidth = 62;
        const pillHeight = 26;
        const pillX = width - margin - 26 - pillWidth;
        const pillY = y + (songHeight - pillHeight) / 2;
        context.fillStyle = minimal ? '#fafaf8' : '#e9ede4';
        context.strokeStyle = '#dde3d7';
        context.lineWidth = 1;
        context.beginPath();
        context.roundRect(pillX, pillY, pillWidth, pillHeight, 13);
        context.fill();
        context.stroke();
        context.fillStyle = '#35442f';
        context.textAlign = 'center';
        context.font = '800 11.5px Arial, sans-serif';
        context.fillText(keyLabel, pillX + pillWidth / 2, pillY + 17);
        y += songHeight;
      }
    }
  }

  context.fillStyle = minimal ? '#f7f6f2' : '#35442f';
  context.fillRect(margin, y, width - margin * 2, footerHeight);
  context.fillStyle = minimal ? '#252923' : '#ffffff';
  context.textAlign = 'center';
  context.font = '750 11px Arial, sans-serif';
  context.fillText('HIMNODIA IBGI · PLANIFICACIÓN MUSICAL', width / 2, y + footerHeight / 2 + 4);
  context.restore();
  return canvas;
}

async function saveCanvas(canvas: HTMLCanvasElement | undefined, filename: string) {
  if (!canvas) return;
  const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/png', 1));
  if (!blob) return;
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

async function loadCanvasImage(source: string) {
  return new Promise<HTMLImageElement | null>(resolve => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => resolve(null);
    image.src = source;
  });
}

function kindLabel(value: RepertoireCanvasEvent['kind']) {
  return eventKindLabel(value);
}

function formatDate(value: string) {
  const text = new Intl.DateTimeFormat('es-CL', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
    .format(new Date(value))
    .replace(',', '');
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function formatRange(event: RepertoireCanvasEvent) {
  if (event.allDay) return 'Todo el día';
  const time = (value: string) => new Intl.DateTimeFormat('es-CL', { hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date(value));
  return event.endsAt ? `${time(event.startsAt)}–${time(event.endsAt)} hrs` : `${time(event.startsAt)} hrs`;
}

function formatMusicalKey(value: string) {
  const latin = musicalKeyName(value);
  return latin === value ? value : `${value}/${latin}`;
}

function eventDateKey(value: string) {
  const date = new Date(value);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function shareDate(value: string) {
  const date = new Date(value);
  const days = ['DOM', 'LUN', 'MAR', 'MIÉ', 'JUE', 'VIE', 'SÁB'];
  const months = ['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC'];
  return `${days[date.getDay()]} ${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
}

function shareSongLabel(song: Extract<RepertoireCanvasItem, { type: 'song' }>['value']) {
  return `${song.title}${song.musicalKey ? ` (${formatMusicalKey(song.musicalKey)})` : ''}`;
}

function drawCenteredText(context: CanvasRenderingContext2D, text: string, x: number, y: number, size: number, weight: number, maxWidth: number) {
  let fontSize = size;
  do {
    context.font = `${weight} ${fontSize}px Arial, sans-serif`;
    if (context.measureText(text).width <= maxWidth) break;
    fontSize -= 1;
  } while (fontSize > 15);
  context.fillStyle = '#171b17';
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillText(text, x, y, maxWidth);
}

function drawLeftText(context: CanvasRenderingContext2D, text: string, x: number, y: number, size: number, weight: number, maxWidth: number, family: string) {
  let fontSize = size;
  do {
    context.font = `${weight} ${fontSize}px ${family}`;
    if (context.measureText(text).width <= maxWidth) break;
    fontSize -= 1;
  } while (fontSize > 14);
  context.fillStyle = '#20251f';
  context.textAlign = 'left';
  context.textBaseline = 'middle';
  context.fillText(text, x, y, maxWidth);
}
