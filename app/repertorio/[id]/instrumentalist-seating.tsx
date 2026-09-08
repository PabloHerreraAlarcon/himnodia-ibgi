'use client';

import { ArrowLeft, ArrowRight, GripVertical, Minus, Plus, RotateCcw, Users } from 'lucide-react';
import { useEffect, useMemo } from 'react';
import { canAssignMemberToEvent, computeMusicalCode, type ActiveMember, type EventMusicalContext } from '../../../lib/musical-members';
import {
  clampSeatingCounts,
  memberSeatingGroups,
  SEATING_ROSTER_GROUPS,
  SEATING_GROUPS,
  SEATING_STAGE_GROUPS,
  seatingLimitsFromMembers,
  type SeatingAssignment,
  type SeatingGroup,
  type SeatingSeatCounts,
} from '../../../lib/instrumentalist-seating';

type NameMode = 'short' | 'full';

export function InstrumentalistSeatingBuilder({
  members,
  assignments,
  seatCounts,
  eventContext,
  onChange,
  onSeatCountsChange,
}: {
  members: ActiveMember[];
  assignments: SeatingAssignment[];
  seatCounts: SeatingSeatCounts;
  eventContext?: EventMusicalContext;
  onChange: (assignments: SeatingAssignment[]) => void;
  onSeatCountsChange: (counts: SeatingSeatCounts) => void;
}) {
  const assignedIds = useMemo(() => new Set(assignments.map(item => item.userId)), [assignments]);
  const eligibleMembers = useMemo(
    () => members.filter(member => memberSeatingGroups(member).length > 0 && canAssignMemberToEvent(member, eventContext, { isAssigned: assignedIds.has(member.id) })),
    [members, assignedIds, eventContext],
  );
  const resting = eligibleMembers.filter(member => !assignedIds.has(member.id));
  const rosterGroups = SEATING_ROSTER_GROUPS.map(group => {
    const groupMembers = eligibleMembers
      .filter(member => SEATING_ROSTER_GROUPS.find(candidate => memberSeatingGroups(member).includes(candidate.id))?.id === group.id)
      .sort((left, right) => `${left.firstName} ${left.lastName}`.localeCompare(
        `${right.firstName} ${right.lastName}`,
        'es',
        { sensitivity: 'base' },
      ));
    return {
      ...group,
      members: groupMembers,
      assignedCount: groupMembers.filter(member => assignedIds.has(member.id)).length,
    };
  }).filter(group => group.members.length > 0);
  const seatLimits = useMemo(() => seatingLimitsFromMembers(members, eventContext, { isAssignedIds: assignedIds }), [members, eventContext, assignedIds]);
  const defaultCounts = useMemo(
    () => Object.fromEntries(SEATING_GROUPS.map(group => [
      group.id,
      Math.min(group.defaultSeats, seatLimits[group.id]),
    ])) as SeatingSeatCounts,
    [seatLimits],
  );

  useEffect(() => {
    const clamped = clampSeatingCounts(seatCounts, seatLimits, assignments);
    if (SEATING_GROUPS.some(group => clamped[group.id] !== seatCounts[group.id])) {
      onSeatCountsChange(clamped);
    }
  }, [assignments, onSeatCountsChange, seatCounts, seatLimits]);

  const placeMember = (userId: string, group: SeatingGroup, position?: number) => {
    const member = eligibleMembers.find(item => item.id === userId);
    if (!member || !memberSeatingGroups(member).includes(group)) return;
    const previous = assignments.find(item => item.userId === userId);
    const occupiedPositions = new Set(assignments.filter(item => item.group === group && item.position >= 0).map(item => item.position));
    const firstAvailable = Array.from({ length: seatCounts[group] }, (_, index) => index).find(index => !occupiedPositions.has(index));
    const target = position ?? firstAvailable ?? seatCounts[group];
    if (target < 0 || target >= seatLimits[group]) return;
    const displaced = assignments.find(item => item.group === group && item.position === target && item.userId !== userId);
    const next = assignments
      .filter(item => item.userId !== userId && item.userId !== displaced?.userId)
      .concat({ userId, group, position: target });
    if (displaced) next.push({ ...displaced, position: previous?.position ?? -1 });
    if (target >= seatCounts[group]) {
      onSeatCountsChange({ ...seatCounts, [group]: target + 1 });
    }
    onChange(next);
  };

  const setMemberStatus = (member: ActiveMember, value: string) => {
    if (value === 'rest') {
      onChange(assignments.filter(item => item.userId !== member.id));
      return;
    }
    const [group] = value.split(':') as [SeatingGroup, 'placed'];
    placeMember(member.id, group);
  };

  const move = (assignment: SeatingAssignment, direction: -1 | 1) => {
    if (assignment.position < 0) return;
    placeMember(assignment.userId, assignment.group, Math.max(0, assignment.position + direction));
  };

  const removeLastSeat = (group: SeatingGroup) => {
    const lastPosition = seatCounts[group] - 1;
    if (lastPosition < 1 || assignments.some(item => item.group === group && item.position === lastPosition)) return;
    onSeatCountsChange({ ...seatCounts, [group]: lastPosition });
  };

  const reset = () => {
    onChange([]);
    onSeatCountsChange(defaultCounts);
  };

  const isDefaultLayout = SEATING_GROUPS.every(group => seatCounts[group.id] === defaultCounts[group.id]);

  return (
    <section className="hm-seating-builder" aria-labelledby="seating-title">
      <header className="hm-seating-intro">
        <div>
          <p className="eyebrow">PASO 3</p>
          <h2 id="seating-title">Distribución de instrumentistas</h2>
          <p>Arrastra cada integrante a su puesto o utiliza el selector accesible de su tarjeta.</p>
        </div>
        <button className="secondary" type="button" disabled={assignments.length === 0 && isDefaultLayout} onClick={reset}>
          <RotateCcw size={14} /> Restablecer
        </button>
      </header>

      <div className="hm-seating-layout">
        <div className="hm-seating-stage" aria-label="Plano de distribución">
          {SEATING_STAGE_GROUPS.filter(group => seatLimits[group.id] > 0).map(group => {
            const placed = assignments.filter(item => item.group === group.id && item.position >= 0).sort((a, b) => a.position - b.position);
            const seatCount = seatCounts[group.id];
            const seatLimit = seatLimits[group.id];
            const lastSeatOccupied = placed.some(item => item.position === seatCount - 1);
            return (
              <section className={`hm-seating-zone zone-${group.id}`} key={group.id}>
                <header className="hm-seating-zone-header">
                  <div><h3>{group.label}</h3><span>{placed.length} ocupados · {seatCount} visibles de {seatLimit} disponibles</span></div>
                  <div className="hm-seat-count-controls" aria-label={`Cantidad de puestos de ${group.label}`}>
                    <button type="button" disabled={seatCount <= (seatLimit > 0 ? 1 : 0) || lastSeatOccupied} onClick={() => removeLastSeat(group.id)} aria-label={`Quitar un puesto de ${group.label}`}><Minus size={14} /></button>
                    <strong>{seatCount}</strong>
                    <button
                      type="button"
                      disabled={seatCount >= seatLimit}
                      onClick={() => onSeatCountsChange({ ...seatCounts, [group.id]: seatCount + 1 })}
                      aria-label={seatCount >= seatLimit ? `Límite de puestos de ${group.label} alcanzado` : `Añadir un puesto a ${group.label}`}
                      title={seatCount >= seatLimit ? `Ya están visibles todos los puestos posibles para ${group.label}.` : undefined}
                    ><Plus size={14} /></button>
                  </div>
                </header>
                <div className="hm-seating-row">
                  {Array.from({ length: seatCount }, (_, position) => {
                    const assignment = placed.find(item => item.position === position);
                    const member = assignment ? members.find(item => item.id === assignment.userId) : undefined;
                    return (
                      <div
                        className={`hm-seat${member ? ' is-occupied' : ''}`}
                        key={`${group.id}-${position}`}
                        onDragOver={event => event.preventDefault()}
                        onDrop={event => {
                          event.preventDefault();
                          placeMember(event.dataTransfer.getData('text/plain'), group.id, position);
                        }}
                      >
                        {member && assignment ? (
                          <>
                            <button
                              className="hm-seat-card"
                              type="button"
                              draggable
                              onDragStart={event => event.dataTransfer.setData('text/plain', member.id)}
                              aria-label={`${member.firstName} ${member.lastName}, puesto ${position + 1} de ${group.label}`}
                            >
                              <GripVertical size={14} aria-hidden="true" />
                              <span>{member.firstName} {member.lastName}</span>
                            </button>
                            <div className="hm-seat-move" aria-label={`Mover a ${member.firstName} dentro de ${group.label}`}>
                              <button type="button" disabled={position === 0} onClick={() => move(assignment, -1)} aria-label="Mover un puesto a la izquierda"><ArrowLeft size={13} /></button>
                              <button type="button" disabled={position >= seatCount - 1} onClick={() => move(assignment, 1)} aria-label="Mover un puesto a la derecha"><ArrowRight size={13} /></button>
                            </div>
                          </>
                        ) : (
                          <span>Puesto {position + 1}</span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>

        <aside className="hm-seating-roster" aria-label="Convocatoria de instrumentistas">
          <header className="hm-seating-roster-header">
            <div><p className="eyebrow">CONVOCATORIA</p><h3>Integrantes disponibles</h3></div>
            <div className="hm-seating-summary">
            <Users size={18} />
            <div><strong>{assignments.length} convocados</strong><span>{resting.length} libres</span></div>
            </div>
          </header>
          {eligibleMembers.length === 0 ? (
            <p className="hm-seating-empty">No hay integrantes habilitados como guitarristas, mandolinistas o bronces.</p>
          ) : <div className="hm-roster-groups">{rosterGroups.map(group => (
            <section className={`hm-roster-group zone-${group.id}`} key={group.id} aria-labelledby={`roster-${group.id}`}>
              <header className="hm-roster-group-header">
                <h4 id={`roster-${group.id}`}>{group.label}</h4>
                <span>{group.members.length} {group.members.length === 1 ? 'integrante' : 'integrantes'} · {group.assignedCount} {group.assignedCount === 1 ? 'convocado' : 'convocados'}</span>
              </header>
              <div className="hm-roster-members-grid">{group.members.map(member => {
                const assignment = assignments.find(item => item.userId === member.id);
                const currentValue = assignment ? `${assignment.group}:placed` : 'rest';
                return (
                  <label
                    className="hm-roster-member"
                    key={member.id}
                    draggable
                    onDragStart={event => event.dataTransfer.setData('text/plain', member.id)}
                  >
                    <span><GripVertical size={13} aria-hidden="true" /><strong>{member.firstName} {member.lastName}</strong><small>{assignment ? SEATING_GROUPS.find(item => item.id === assignment.group)?.label : 'Libre'}</small></span>
                    <select value={currentValue} onChange={event => setMemberStatus(member, event.target.value)} aria-label={`Estado de ${member.firstName} ${member.lastName}`}>
                      <option value="rest">Libre</option>
                      {memberSeatingGroups(member).map(memberGroup => (
                        <option key={`${memberGroup}-placed`} value={`${memberGroup}:placed`}>Asignar a {SEATING_GROUPS.find(item => item.id === memberGroup)?.label}</option>
                      ))}
                    </select>
                  </label>
                );
              })}</div>
            </section>
          ))}</div>}
        </aside>
      </div>
    </section>
  );
}

export function InstrumentalistSeatingPreview({
  event,
  members,
  assignments,
  seatCounts,
  nameMode,
  template,
}: {
  event: { title: string; startsAt: string };
  members: Map<string, ActiveMember>;
  assignments: SeatingAssignment[];
  seatCounts: SeatingSeatCounts;
  nameMode: NameMode;
  template: 'minimal' | 'himnodia' | 'traditional';
}) {
  const traditional = template === 'traditional';
  return (
    <div className={`hm-seating-share-card${traditional ? ' template-traditional' : template === 'minimal' ? ' template-minimal' : ''}`}>
      {traditional ? (
        <header className="hm-seating-traditional-title"><strong>{shareDate(event.startsAt)} · {event.title.toUpperCase()}</strong></header>
      ) : (
        <><header><div><b>HIMNODIA IBGI</b><span>DISTRIBUCIÓN DE INSTRUMENTISTAS</span></div><time>{shareDate(event.startsAt)}</time></header><div className="hm-seating-share-title"><span>CULTO</span><h2>{event.title}</h2></div></>
      )}
      {SEATING_STAGE_GROUPS.filter(group => seatCounts[group.id] > 0).map(group => {
        const placed = assignments.filter(item => item.group === group.id && item.position >= 0).sort((a, b) => a.position - b.position);
        const count = seatCounts[group.id];
        return (
          <section className={`hm-seating-share-zone zone-${group.id}`} key={group.id}>
            <h3>{group.label}</h3>
            <div>{Array.from({ length: count }, (_, position) => {
              const assignment = placed.find(item => item.position === position);
              const member = assignment ? members.get(assignment.userId) : undefined;
              return <span key={position}>{member ? displayName(member, nameMode) : '—'}</span>;
            })}</div>
          </section>
        );
      })}
      {!traditional && <footer>HIMNODIA IBGI · PLANIFICACIÓN MUSICAL</footer>}
    </div>
  );
}

function displayName(member: ActiveMember, mode: NameMode) {
  return mode === 'short' ? computeMusicalCode(member.firstName, member.lastName, member.musicalCode) : `${member.firstName} ${member.lastName}`;
}

function shareDate(value: string) {
  return new Intl.DateTimeFormat('es-CL', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' })
    .format(new Date(value)).replace(/[.,]/g, '').toUpperCase();
}
