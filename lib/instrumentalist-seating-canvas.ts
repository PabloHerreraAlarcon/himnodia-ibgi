import { computeMusicalCode, type ActiveMember } from './musical-members.ts';
import {
  SEATING_STAGE_GROUPS,
  type SeatingAssignment,
  type SeatingSeatCounts,
} from './instrumentalist-seating.ts';

type SeatingEvent = { title: string; startsAt: string };

export async function downloadInstrumentalistSeatingImage(
  event: SeatingEvent,
  assignments: SeatingAssignment[],
  seatCounts: SeatingSeatCounts,
  members: Map<string, ActiveMember>,
  nameMode: 'short' | 'full',
  template: 'minimal' | 'himnodia' | 'traditional',
) {
  const width = 1200;
  const activeGroups = SEATING_STAGE_GROUPS.filter(group => seatCounts[group.id] > 0);
  const rowStep = 145;
  const height = Math.max(760, 305 + activeGroups.length * rowStep);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('No pudimos preparar la imagen.');

  const traditional = template === 'traditional';
  const minimal = template === 'minimal';
  context.fillStyle = traditional ? '#ffffff' : '#f7f5ef';
  context.fillRect(0, 0, width, height);
  roundedRect(context, 55, 42, 1090, 650, traditional ? 0 : 22, '#ffffff', traditional ? '#ffffff' : '#cfd3c8');
  if (traditional) {
    context.fillStyle = '#1471a8';
    context.font = '700 28px Arial, sans-serif';
    context.textAlign = 'center';
    context.fillText(`${shortDate(event.startsAt)} · ${event.title.toUpperCase()}`, width / 2, 102);
    context.textAlign = 'left';
  } else {
    context.fillStyle = minimal ? '#f1f1ed' : '#34452f';
    context.fillRect(55, 42, 1090, 106);
    if (minimal) {
      context.fillStyle = '#7b836e';
      context.fillRect(55, 42, 1090, 3);
    }
    context.fillStyle = minimal ? '#252923' : '#ffffff';
    context.font = '700 30px Georgia, serif';
    context.fillText('HIMNODIA IBGI', 92, 92);
    context.font = '700 14px Arial, sans-serif';
    context.fillText('DISTRIBUCIÓN DE INSTRUMENTISTAS', 92, 121);
    context.textAlign = 'right';
    context.font = '700 19px Arial, sans-serif';
    context.fillText(shortDate(event.startsAt), 1108, 96);
    context.textAlign = 'left';
  }

  for (const [rowIndex, group] of activeGroups.entries()) {
    const y = 210 + rowIndex * rowStep;
    const fill = traditional ? group.shareFill.traditional : group.shareFill.himnodia;
    const placed = assignments.filter(item => item.group === group.id && item.position >= 0).sort((a, b) => a.position - b.position);
    const slots = seatCounts[group.id];
    const gap = 14;
    const slotWidth = Math.min(190, (980 - gap * (slots - 1)) / slots);
    const totalWidth = slotWidth * slots + gap * (slots - 1);
    let x = (width - totalWidth) / 2;
    context.fillStyle = '#6b7566';
    context.font = '700 13px Arial, sans-serif';
    context.fillText(group.label.toUpperCase(), x, y - 18);
    for (let index = 0; index < slots; index += 1) {
      roundedRect(context, x, y, slotWidth, 82, 10, fill, '#c8cec2');
      const assignment = placed.find(item => item.position === index);
      const member = assignment ? members.get(assignment.userId) : undefined;
      context.fillStyle = member ? '#1d261b' : '#9ba097';
      context.textAlign = 'center';
      context.font = member ? '700 18px Georgia, serif' : '500 15px Arial, sans-serif';
      context.fillText(
        member ? fitText(context, memberName(member, nameMode), slotWidth - 18) : 'Puesto disponible',
        x + slotWidth / 2,
        y + 47,
      );
      context.textAlign = 'left';
      x += slotWidth + gap;
    }
  }

  const link = document.createElement('a');
  link.download = `distribucion-instrumentistas-${event.startsAt.slice(0, 10)}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

function memberName(member: ActiveMember, mode: 'short' | 'full') {
  return mode === 'short'
    ? computeMusicalCode(member.firstName, member.lastName, member.musicalCode)
    : `${member.firstName} ${member.lastName}`;
}

function shortDate(value: string) {
  return new Intl.DateTimeFormat('es-CL', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' })
    .format(new Date(value)).replace(/[.,]/g, '').toUpperCase();
}

function fitText(context: CanvasRenderingContext2D, value: string, maxWidth: number) {
  if (context.measureText(value).width <= maxWidth) return value;
  let shortened = value;
  while (shortened.length > 1 && context.measureText(`${shortened}…`).width > maxWidth) shortened = shortened.slice(0, -1);
  return `${shortened}…`;
}

function roundedRect(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
  fill: string,
  stroke: string,
) {
  context.beginPath();
  context.roundRect(x, y, width, height, radius);
  context.fillStyle = fill;
  context.fill();
  context.strokeStyle = stroke;
  context.stroke();
}
