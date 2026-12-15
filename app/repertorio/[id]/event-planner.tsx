'use client';

import {
  ArrowLeft,
  CalendarCheck,
  CalendarDays,
  ChevronDown,
  ClipboardPaste,
  Copy,
  Download,
  ExternalLink,
  FileText,
  GripVertical,
  Hash,
  LayoutGrid,
  MoreHorizontal,
  MoveHorizontal,
  Music2,
  Pencil,
  Plus,
  Printer,
  Save,
  Trash2,
  Type,
  Users,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { jsonString, readJsonRecord } from '../../../lib/http-json';
import { Badge, Button } from '../../../lib/ui-core';
import { downloadRepertoireImage } from '../../../lib/repertoire-canvas';
import {
  INSTRUMENT_ROLES,
  DEFAULT_VOICE_COUNT,
  computeMusicalCode,
  getEligibleMembersForInstrument,
  getEligibleMembersForVoice,
  getVoiceRoles,
  memberDisplayName,
  type ActiveMember,
  type InstrumentRole,
  type VoiceRole,
} from '../../../lib/musical-members';
import {
  downloadDesignationsImage,
  type DesignationProgramItem,
} from '../../../lib/designations-canvas';
import { resolveDesignationInstrumentUserId } from '../../../lib/designation-instruments';
import { downloadInstrumentalistSeatingImage } from '../../../lib/instrumentalist-seating-canvas';
import {
  seatingCountsFromAssignments,
  seatingLimitsFromMembers,
  type SeatingAssignment,
  type SeatingSeatCounts,
} from '../../../lib/instrumentalist-seating';
import {
  InstrumentalistSeatingBuilder,
  InstrumentalistSeatingPreview,
} from './instrumentalist-seating';
import { ConfirmationDialog } from '../../ui/confirmation-dialog';
import { AppLink } from '../../ui/app-link';
import type { RepertoireSectionPreset } from '../../../lib/repertoire-presets';
import { matchesSearchText, normalizeSearchText } from '../../../lib/search';
import {
  buildDesignationItems,
  eventDateKey,
  formatDate,
  formatDayMonth,
  formatHistoryDate,
  formatMusicalKey,
  formatRange,
  kindLabel,
  programItemKey,
  sectionTypePresets,
  shareDate,
  shareSongLabel,
  statusLabel,
  type EventDetail,
  type EventSong,
  type PlannerPayload,
  type PlannerTab,
  type ProgramItem,
  type Section,
  type ShareTemplate,
} from './event-planner-model';

export default function EventPlanner({
  eventId,
  canEdit,
  viewMode = false,
}: {
  eventId: number;
  canEdit: boolean;
  viewMode?: boolean;
}) {
  const router = useRouter();
  const [data, setData] = useState<PlannerPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [actionsOpen, setActionsOpen] = useState(false);
  const actionsRef = useRef<HTMLDivElement>(null);
  const errorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!actionsOpen) return;
    const frame = window.requestAnimationFrame(() => {
      actionsRef.current?.querySelector<HTMLButtonElement>('[role="menuitem"]:not(:disabled)')?.focus();
    });
    const closeOutside = (event: PointerEvent | FocusEvent) => {
      if (event.target instanceof Node && !actionsRef.current?.contains(event.target)) {
        setActionsOpen(false);
      }
    };
    const handleMenuNav = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setActionsOpen(false);
        actionsRef.current?.querySelector<HTMLButtonElement>('button.planner-more-button')?.focus();
        return;
      }
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        const items = [...(actionsRef.current?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]:not(:disabled)') ?? [])];
        if (items.length < 2) return;
        event.preventDefault();
        const activeIndex = items.indexOf(document.activeElement as HTMLButtonElement);
        if (event.key === 'ArrowDown') {
          const next = activeIndex >= 0 && activeIndex < items.length - 1 ? activeIndex + 1 : 0;
          items[next]?.focus();
        } else {
          const prev = activeIndex > 0 ? activeIndex - 1 : items.length - 1;
          items[prev]?.focus();
        }
      }
    };
    document.addEventListener('pointerdown', closeOutside);
    document.addEventListener('focusin', closeOutside);
    document.addEventListener('keydown', handleMenuNav);
    return () => {
      window.cancelAnimationFrame(frame);
      document.removeEventListener('pointerdown', closeOutside);
      document.removeEventListener('focusin', closeOutside);
      document.removeEventListener('keydown', handleMenuNav);
    };
  }, [actionsOpen]);

  useEffect(() => {
    if (error && errorRef.current) {
      errorRef.current.focus();
    }
  }, [error]);

  // Tab state
  const [activeTab, setActiveTab] = useState<PlannerTab>('program');
  const [shareDoc, setShareDoc] = useState<'repertoire' | 'designations' | 'seating'>('repertoire');
  const [shareTemplate, setShareTemplate] = useState<ShareTemplate>('himnodia');

  // Program constructor state
  const [sectionKind, setSectionKind] = useState('welcome');
  const [sectionTitle, setSectionTitle] = useState('Bienvenida y oración');
  const [selectedSong, setSelectedSong] = useState('');
  const [songPickerMode, setSongPickerMode] = useState<'search' | 'library'>('search');
  const [songQuery, setSongQuery] = useState('');
  const [songNotes, setSongNotes] = useState('');
  const [removeSong, setRemoveSong] = useState<EventSong | null>(null);
  const [removeSection, setRemoveSection] = useState<Section | null>(null);
  const [editingSection, setEditingSection] = useState<Section | null>(null);
  const [editingSectionTitle, setEditingSectionTitle] = useState('');
  const [sectionPresets, setSectionPresets] = useState<RepertoireSectionPreset[]>([]);
  const [selectedPresetId, setSelectedPresetId] = useState('');
  const [presetName, setPresetName] = useState('');
  const [removePreset, setRemovePreset] = useState<RepertoireSectionPreset | null>(null);
  const [showPresetSave, setShowPresetSave] = useState(false);
  const [showSectionForm, setShowSectionForm] = useState(false);
  const [ordering, setOrdering] = useState(false);
  const [draggedKey, setDraggedKey] = useState<string | null>(null);
  const [dropIndex, setDropIndex] = useState<number | null>(null);

  // Designations state
  const [assignmentMode, setAssignmentMode] = useState<'fixed' | 'song'>('fixed');
  const [baseAssignments, setBaseAssignments] = useState<Record<string, string>>({});
  const [songDesignations, setSongDesignations] = useState<
    Record<
      number,
      {
        voiceCount: number;
        overrideInstruments: boolean;
        voices: Record<string, string>;
        instruments: Record<string, string>;
      }
    >
  >({});
  const designationsInitializedRef = useRef(false);
  const seatingInitializedRef = useRef(false);
  const [seatingAssignments, setSeatingAssignments] = useState<SeatingAssignment[]>([]);
  const [seatingSeatCounts, setSeatingSeatCounts] = useState<SeatingSeatCounts>(() => seatingCountsFromAssignments([]));
  const [selectedDesignationSongId, setSelectedDesignationSongId] = useState<number | null>(null);
  const voiceDesignerRef = useRef<HTMLDivElement | null>(null);
  const [voiceClipboard, setVoiceClipboard] = useState<{
    sourceSongId: number;
    sourceTitle: string;
    voiceCount: number;
    voices: Record<string, string>;
  } | null>(null);
  const [instrumentClipboard, setInstrumentClipboard] = useState<{
    sourceSongId: number;
    sourceTitle: string;
    instruments: Record<string, string>;
  } | null>(null);

  // Share view state
  const [nameMode, setNameMode] = useState<'short' | 'full'>('short');
  const [historicalModalOpen, setHistoricalModalOpen] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [leaveConfirmationOpen, setLeaveConfirmationOpen] = useState(false);

  useEffect(() => {
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      if (isDirty) {
        event.preventDefault();
        event.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isDirty]);

  const isStepCompleted = (tab: PlannerTab) => {
    if (tab === 'program') return (data?.songs.length ?? 0) > 0;
    if (tab === 'designations') {
      return Object.values(songDesignations).some(d => Object.keys(d.voices).length > 0);
    }
    if (tab === 'seating') return seatingAssignments.length > 0;
    if (tab === 'share') return data?.event.status === 'published';
    return false;
  };

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch(`/api/repertoire/${eventId}`, { cache: 'no-store' });
      const body = await readJsonRecord(response);
      if (!response.ok) throw new Error(jsonString(body.error) || 'No pudimos cargar la actividad.');
      const payload = body as PlannerPayload;
      if (!payload || !payload.event || !Array.isArray(payload.songs)) {
        throw new Error('Respuesta incompleta de la actividad.');
      }
      setData(payload);
      if (!designationsInitializedRef.current) {
        setIsDirty(false);
      }

      if (!designationsInitializedRef.current) {
        setAssignmentMode(payload.event.assignmentMode || 'fixed');
        if (payload.baseAssignments && typeof payload.baseAssignments === 'object') {
          const validBaseAssignments = Object.fromEntries(
            Object.entries(payload.baseAssignments).filter(([role, userId]) => {
              return Boolean(userId && INSTRUMENT_ROLES.some(instrument => instrument.id === role));
            }),
          );
          setBaseAssignments(validBaseAssignments);
        }
      }
      if (!seatingInitializedRef.current) {
        if (Array.isArray(payload.seatingAssignments)) {
          const loadedSeating = payload.seatingAssignments;
          setSeatingAssignments(loadedSeating);
          setSeatingSeatCounts(seatingCountsFromAssignments(
            loadedSeating,
            seatingLimitsFromMembers(payload.activeMembers || [], payload.event),
          ));
          seatingInitializedRef.current = true;
        }
      }

      setSongDesignations(prev => {
        const next: typeof prev = {};
        for (const song of payload.songs) {
          if (designationsInitializedRef.current && prev[song.id]) {
            next[song.id] = prev[song.id];
          } else {
            const validVoices = Object.fromEntries(
              Object.entries(song.voices || {}).filter(([role, userId]) => {
                return Boolean(userId && /^voice_[1-4]$/.test(role));
              }),
            );
            const validInstruments = Object.fromEntries(
              Object.entries(song.instruments || {}).filter(([role, userId]) => {
                return Boolean(userId && INSTRUMENT_ROLES.some(instrument => instrument.id === role));
              }),
            );
            next[song.id] = {
              voiceCount: song.voiceCount ?? DEFAULT_VOICE_COUNT,
              overrideInstruments: Boolean(song.overrideInstruments),
              voices: validVoices,
              instruments: validInstruments,
            };
          }
        }
        return next;
      });
      if (payload.baseAssignments && typeof payload.baseAssignments === 'object') {
        designationsInitializedRef.current = true;
      }

      if (payload.songs.length > 0) {
        setSelectedDesignationSongId(prev => (prev && payload.songs.some(s => s.id === prev) ? prev : payload.songs[0].id));
      }
    } catch (reason) {
      setError(reason instanceof Error? reason.message : 'No pudimos cargar la actividad.');
    } finally {
      setLoading(false);
    }
  }, [eventId, setIsDirty]);

  const loadSectionPresets = useCallback(async () => {
    if (!canEdit) return;
    try {
      const response = await fetch('/api/repertoire/presets', { cache: 'no-store' });
      const body = await readJsonRecord(response);
      if (!response.ok) throw new Error(jsonString(body.error) || 'No pudimos cargar los presets.');
      const presets = Array.isArray(body.presets) ? body.presets as RepertoireSectionPreset[] : [];
      setSectionPresets(presets);
      setSelectedPresetId(current => presets.some(preset => String(preset.id) === current)
        ? current
        : presets[0] ? String(presets[0].id) : '');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'No pudimos cargar los presets.');
    }
  }, [canEdit]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void load();
      void loadSectionPresets();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [load, loadSectionPresets]);

  const membersMap = useMemo(() => {
    const map = new Map<string, ActiveMember>();
    for (const member of data?.activeMembers || []) {
      map.set(member.id, member);
    }
    return map;
  }, [data?.activeMembers]);

  const programItems = useMemo<ProgramItem[]>(
    () =>
      [
        ...(data?.sections ?? []).map(section => ({
          type: 'section' as const,
          position: section.position,
          id: section.id,
          value: section,
        })),
        ...(data?.songs ?? []).map(song => ({
          type: 'song' as const,
          position: song.position,
          id: song.id,
          value: song,
        })),
      ].sort(
        (first, second) =>
          first.position - second.position ||
          (first.type === 'section' ? -1 : 1) ||
          first.id - second.id,
      ),
    [data],
  );

  const filteredSongs = useMemo(() => {
    const query = normalizeSearchText(songQuery);
    if (!query) return [];
    return (data?.availableSongs ?? [])
      .filter(song => matchesSearchText(query, [song.title, ...song.authors]))
      .slice(0, 7);
  }, [data, songQuery]);

  // Actions for Program Tab
  const addSection = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const response = await fetch(`/api/repertoire/${eventId}/sections`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kind: sectionKind, title: sectionTitle }),
      });
      const body = await readJsonRecord(response);
      if (!response.ok) throw new Error(jsonString(body.error) || 'No pudimos añadir la sección.');
      setNotice(jsonString(body.message) || 'Sección añadida.');
      setShowSectionForm(false);
      await load();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'No pudimos añadir la sección.');
    } finally {
      setBusy(false);
    }
  };

  const saveSectionPreset = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!data || !presetName.trim() || data.sections.length === 0) return;
    setBusy(true);
    setError('');
    try {
      const sections = [...data.sections]
        .sort((left, right) => left.position - right.position || left.id - right.id)
        .map(section => ({ kind: section.kind, title: section.title }));
      const response = await fetch('/api/repertoire/presets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: presetName, sections }),
      });
      const body = await readJsonRecord(response);
      if (!response.ok) throw new Error(jsonString(body.error) || 'No pudimos guardar el preset.');
      setPresetName('');
      setShowPresetSave(false);
      setNotice(jsonString(body.message) || 'Preset guardado para todo el equipo.');
      await loadSectionPresets();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'No pudimos guardar el preset.');
    } finally {
      setBusy(false);
    }
  };

  const applySectionPreset = async () => {
    if (!selectedPresetId || programItems.length > 0) return;
    setBusy(true);
    setError('');
    try {
      const response = await fetch(`/api/repertoire/${eventId}/presets/${selectedPresetId}`, { method: 'POST' });
      const body = await readJsonRecord(response);
      if (!response.ok) throw new Error(jsonString(body.error) || 'No pudimos aplicar el preset.');
      setNotice(jsonString(body.message) || 'Preset aplicado.');
      await load();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'No pudimos aplicar el preset.');
    } finally {
      setBusy(false);
    }
  };

  const confirmRemovePreset = async () => {
    if (!removePreset) return;
    const preset = removePreset;
    setBusy(true);
    setError('');
    try {
      const response = await fetch(`/api/repertoire/presets/${preset.id}`, { method: 'DELETE' });
      const body = await readJsonRecord(response);
      if (!response.ok) throw new Error(jsonString(body.error) || 'No pudimos eliminar el preset.');
      setRemovePreset(null);
      setNotice(jsonString(body.message) || 'Preset eliminado.');
      await loadSectionPresets();
    } catch (reason) {
      setRemovePreset(null);
      setError(reason instanceof Error ? reason.message : 'No pudimos eliminar el preset.');
    } finally {
      setBusy(false);
    }
  };

  const addSong = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const response = await fetch(`/api/repertoire/${eventId}/songs`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ songId: Number(selectedSong), notes: songNotes }),
      });
      const body = await readJsonRecord(response);
      if (!response.ok) throw new Error(jsonString(body.error) || 'No pudimos añadir la alabanza.');
      setSelectedSong('');
      setSongQuery('');
      setSongNotes('');
      setNotice(jsonString(body.message) || 'Alabanza añadida.');
      await load();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'No pudimos añadir la alabanza.');
    } finally {
      setBusy(false);
    }
  };

  const revertToDraft = async () => {
    if (typeof loading !== 'undefined' && loading) return;
    if (!data) return;
    setBusy(true);
    setError('');
    try {
      if (isDirty) {
        const payload = {
          designationRevision: data.designationRevision,
          assignmentMode,
          baseAssignments: Object.entries(baseAssignments).map(([role, userId]) => ({ role, userId })),
          songDesignations: Object.entries(songDesignations).map(([idStr, desig]) => ({
            eventSongId: Number(idStr),
            voiceCount: desig.voiceCount,
            overrideInstruments: desig.overrideInstruments,
            voices: desig.voices,
            instruments: desig.instruments,
          })),
          seatingAssignments: (typeof seatingInitializedRef !== 'undefined' && !seatingInitializedRef.current) ? undefined : seatingAssignments,
        };
        const desigResponse = await fetch(`/api/repertoire/${eventId}/designations`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const desigBody = await readJsonRecord(desigResponse);
        if (!desigResponse.ok) throw new Error(jsonString(desigBody.error) || 'No pudimos guardar los cambios.');
      }
      const response = await fetch(`/api/repertoire/${eventId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'draft' }),
      });
      const body = await readJsonRecord(response);
      if (!response.ok) throw new Error(jsonString(body.error) || 'No pudimos cambiar a borrador.');
      designationsInitializedRef.current = false;
      seatingInitializedRef.current = false;
      setIsDirty(false);
      setNotice(jsonString(body.message) || 'Actividad cambiada a borrador.');
      await load();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'No pudimos cambiar a borrador.');
    } finally {
      setBusy(false);
    }
  };

  const changeHistoricalRecord = async (newVal: boolean) => {
    setBusy(true);
    setError('');
    try {
      const response = await fetch(`/api/repertoire/${eventId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'update_historical_record', isHistoricalRecord: newVal }),
      });
      const body = await readJsonRecord(response);
      if (!response.ok) throw new Error(jsonString(body.error) || 'No pudimos actualizar la clasificación.');
      setHistoricalModalOpen(false);
      setNotice(jsonString(body.message) || 'Clasificación actualizada.');
      await load();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'No pudimos actualizar la clasificación.');
    } finally {
      setBusy(false);
    }
  };

  const confirmRemove = async () => {
    if (!removeSong) return;
    setBusy(true);
    setError('');
    try {
      const response = await fetch(`/api/repertoire/${eventId}/songs/${removeSong.id}`, { method: 'DELETE' });
      const body = await readJsonRecord(response);
      if (!response.ok) throw new Error(jsonString(body.error) || 'No pudimos retirar la alabanza.');
      setRemoveSong(null);
      setNotice(jsonString(body.message) || 'Alabanza retirada.');
      await load();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'No pudimos retirar la alabanza.');
    } finally {
      setBusy(false);
    }
  };

  const confirmRemoveSection = async () => {
    if (!removeSection) return;
    setBusy(true);
    setError('');
    try {
      const response = await fetch(`/api/repertoire/${eventId}/sections/${removeSection.id}`, { method: 'DELETE' });
      const body = await readJsonRecord(response);
      if (!response.ok) throw new Error(jsonString(body.error) || 'No pudimos retirar la sección.');
      setRemoveSection(null);
      setNotice(jsonString(body.message) || 'Sección retirada.');
      await load();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'No pudimos retirar la sección.');
    } finally {
      setBusy(false);
    }
  };

  const confirmEditSection = async () => {
    if (!editingSection || !editingSectionTitle.trim()) return;
    setBusy(true);
    setError('');
    try {
      const response = await fetch(`/api/repertoire/${eventId}/sections/${editingSection.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: editingSectionTitle }),
      });
      const body = await readJsonRecord(response);
      if (!response.ok) throw new Error(jsonString(body.error) || 'No pudimos actualizar la sección.');
      setEditingSection(null);
      setEditingSectionTitle('');
      setNotice(jsonString(body.message) || 'Sección actualizada.');
      await load();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'No pudimos actualizar la sección.');
    } finally {
      setBusy(false);
    }
  };

  const saveProgramOrder = async (items: ProgramItem[]) => {
    if (!data || ordering) return;
    const previous = data;
    const positions = new Map(items.map((item, index) => [programItemKey(item), index]));
    setOrdering(true);
    setError('');
    setData({
      ...data,
      sections: data.sections.map(section => ({
        ...section,
        position: positions.get(`section:${section.id}`) ?? section.position,
      })),
      songs: data.songs.map(song => ({
        ...song,
        position: positions.get(`song:${song.id}`) ?? song.position,
      })),
    });
    try {
      const response = await fetch(`/api/repertoire/${eventId}/order`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: items.map(item => ({ type: item.type, id: item.id })) }),
      });
      const body = await readJsonRecord(response);
      if (!response.ok) throw new Error(jsonString(body.error) || 'No pudimos guardar el nuevo orden.');
      setNotice('Orden actualizado.');
    } catch (reason) {
      setData(previous);
      setError(reason instanceof Error ? reason.message : 'No pudimos guardar el nuevo orden.');
    } finally {
      setOrdering(false);
    }
  };

  const moveToIndex = (key: string, toIndex: number) => {
    const fromIndex = programItems.findIndex(item => programItemKey(item) === key);
    if (fromIndex < 0 || toIndex < 0 || toIndex >= programItems.length || fromIndex === toIndex) return;
    const next = [...programItems];
    const [moved] = next.splice(fromIndex, 1);
    next.splice(toIndex, 0, moved);
    void saveProgramOrder(next);
  };

  const moveToBoundary = (key: string, boundary: number) => {
    const fromIndex = programItems.findIndex(item => programItemKey(item) === key);
    if (fromIndex < 0) return;
    const destination = Math.max(0, Math.min(programItems.length - 1, boundary - (fromIndex < boundary ? 1 : 0)));
    moveToIndex(key, destination);
  };

  const saveAllAndExit = async (options?: { publishAfter?: boolean }) => {
    if (typeof loading !== 'undefined' && loading) return;
    if (!data) return;
    if (options?.publishAfter && (!data.songs || data.songs.length === 0)) {
      setError('Añade al menos una alabanza al programa antes de publicar.');
      return;
    }
    if (typeof designationsInitializedRef !== 'undefined' && !designationsInitializedRef.current) {
      setError('La información de las designaciones aún no se ha cargado por completo. Espera un momento antes de guardar.');
      return;
    }
    if (typeof seatingInitializedRef !== 'undefined' && !seatingInitializedRef.current) {
      setError('La distribución de instrumentistas aún no se ha cargado por completo. Espera un momento antes de guardar.');
      return;
    }
    if (data.songs && data.songs.length > 0 && data.songs.some(s => !songDesignations[s.id])) {
      setError('Faltan alabanzas en la designación. Espera a que termine de cargar o recarga la página.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const payload = {
        designationRevision: data.designationRevision,
        assignmentMode: typeof assignmentMode !== 'undefined' ? assignmentMode : 'fixed',
        baseAssignments: Object.entries(baseAssignments).map(([role, userId]) => ({ role, userId })),
        songDesignations: Object.entries(songDesignations).map(([idStr, desig]) => ({
          eventSongId: Number(idStr),
          voiceCount: desig.voiceCount,
          overrideInstruments: desig.overrideInstruments,
          voices: desig.voices,
          instruments: desig.instruments,
        })),
        seatingAssignments: (typeof seatingInitializedRef !== 'undefined' && !seatingInitializedRef.current) ? undefined : seatingAssignments,
      };

      const response = await fetch(`/api/repertoire/${eventId}/designations`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const body = await readJsonRecord(response);
      if (!response.ok) throw new Error(jsonString(body.error) || 'No pudimos guardar los cambios.');

      if (options?.publishAfter) {
        const publishResponse = await fetch(`/api/repertoire/${eventId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'publish' }),
        });
        const publishBody = await readJsonRecord(publishResponse);
        if (!publishResponse.ok) throw new Error(jsonString(publishBody.error) || 'No pudimos publicar el repertorio.');
        if (typeof setIsDirty !== 'undefined') setIsDirty(false);
        router.push(`/repertorio?date=${eventDateKey(data.event.startsAt)}&published=${eventId}`);
        return;
      }

      if (typeof setIsDirty !== 'undefined') setIsDirty(false);
      router.push(`/repertorio?date=${eventDateKey(data!.event.startsAt)}&saved=${eventId}`);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'No pudimos guardar los cambios.');
      setBusy(false);
    }
  };

  const publishAllAndExit = async () => {
    await saveAllAndExit({ publishAfter: true });
  };

  const handleSelectSongForDesignation = (songId: number) => {
    setSelectedDesignationSongId(songId);
    if (voiceDesignerRef.current) {
      voiceDesignerRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const handleUpdateSongVoicesCount = (songId: number, count: number) => {
    setIsDirty(true);
    const safeCount = Math.max(1, Math.min(4, count));
    setSongDesignations(prev => {
      const current = prev[songId] || { voiceCount: DEFAULT_VOICE_COUNT, overrideInstruments: false, voices: {}, instruments: {} };
      const voices = Object.fromEntries(
        Object.entries(current.voices).filter(([role]) => Number(role.replace('voice_', '')) <= safeCount),
      );
      return { ...prev, [songId]: { ...current, voiceCount: safeCount, voices } };
    });
  };

  const handleUpdateSongVoiceMember = (songId: number, role: VoiceRole, userId: string) => {
    setIsDirty(true);
    setSongDesignations(prev => {
      const current = prev[songId] || { voiceCount: DEFAULT_VOICE_COUNT, overrideInstruments: false, voices: {}, instruments: {} };
      return {
        ...prev,
        [songId]: {
          ...current,
          voices: {
            ...current.voices,
            [role]: userId,
          },
        },
      };
    });
  };

  const handleToggleSongInstrumentOverride = (songId: number, enabled: boolean) => {
    setIsDirty(true);
    setSongDesignations(prev => {
      const current = prev[songId] || { voiceCount: DEFAULT_VOICE_COUNT, overrideInstruments: false, voices: {}, instruments: {} };
      return {
        ...prev,
        [songId]: {
          ...current,
          overrideInstruments: enabled,
          instruments: enabled && Object.keys(current.instruments).length === 0 ? { ...baseAssignments } : current.instruments,
        },
      };
    });
  };

  const handleUpdateSongInstrumentMember = (songId: number, role: InstrumentRole, userId: string) => {
    setIsDirty(true);
    setSongDesignations(prev => {
      const current = prev[songId] || { voiceCount: DEFAULT_VOICE_COUNT, overrideInstruments: false, voices: {}, instruments: {} };
      return {
        ...prev,
        [songId]: {
          ...current,
          instruments: {
            ...current.instruments,
            [role]: userId,
          },
        },
      };
    });
  };

  const handleCopyVoices = (song: EventSong, designation: NonNullable<typeof currentSongDesignation>) => {
    const assignedVoices = Object.fromEntries(Object.entries(designation.voices).filter(([, userId]) => Boolean(userId)));
    if (Object.keys(assignedVoices).length === 0) return;
    setVoiceClipboard({
      sourceSongId: song.id,
      sourceTitle: song.title,
      voiceCount: designation.voiceCount,
      voices: assignedVoices,
    });
    setNotice(`Voces de “${song.title}” copiadas.`);
  };

  const handlePasteVoices = (songId: number) => {
    if (!voiceClipboard) return;
    setIsDirty(true);
    setSongDesignations(prev => {
      const current = prev[songId] || {
        voiceCount: DEFAULT_VOICE_COUNT,
        overrideInstruments: false,
        voices: {},
        instruments: {},
      };
      return {
        ...prev,
        [songId]: {
          ...current,
          voiceCount: Math.max(current.voiceCount, voiceClipboard.voiceCount),
          voices: { ...current.voices, ...voiceClipboard.voices },
        },
      };
    });
    setNotice(`Voces copiadas desde “${voiceClipboard.sourceTitle}”.`);
  };

  const effectiveSongInstruments = (designation: NonNullable<typeof currentSongDesignation>) =>
    assignmentMode === 'song' || designation.overrideInstruments
      ? designation.instruments
      : baseAssignments;

  const handleCopyInstruments = (song: EventSong, designation: NonNullable<typeof currentSongDesignation>) => {
    const assignedInstruments = Object.fromEntries(
      Object.entries(effectiveSongInstruments(designation)).filter(([, userId]) => Boolean(userId)),
    );
    if (Object.keys(assignedInstruments).length === 0) return;
    setInstrumentClipboard({
      sourceSongId: song.id,
      sourceTitle: song.title,
      instruments: assignedInstruments,
    });
    setNotice(`Músicos de “${song.title}” copiados.`);
  };

  const handlePasteInstruments = (songId: number) => {
    if (!instrumentClipboard) return;
    setIsDirty(true);
    setSongDesignations(prev => {
      const current = prev[songId] || {
        voiceCount: DEFAULT_VOICE_COUNT,
        overrideInstruments: false,
        voices: {},
        instruments: {},
      };
      return {
        ...prev,
        [songId]: {
          ...current,
          overrideInstruments: assignmentMode === 'fixed' ? true : current.overrideInstruments,
          instruments: { ...effectiveSongInstruments(current), ...instrumentClipboard.instruments },
        },
      };
    });
    setNotice(`Músicos copiados desde “${instrumentClipboard.sourceTitle}”.`);
  };

  if (loading && !data) {
    return (
      <main className="planner-loading">
        <Music2 size={28} />
        <p>Cargando planificación…</p>
      </main>
    );
  }

  if (error && !data) {
    return (
      <main className="planner-loading">
        <p role="alert">{error}</p>
        <button className="secondary" onClick={() => void load()}>
          Reintentar
        </button>
        <AppLink href="/repertorio">Volver al calendario</AppLink>
      </main>
    );
  }

  if (!data) return null;

  if (viewMode) {
    return <PublishedEventViewer data={data} items={programItems} />;
  }

  const isRehearsal = data.event.kind === 'rehearsal';
  const selectedSongData = data.availableSongs.find(song => song.id === Number(selectedSong));
  const activeMembersList = data.activeMembers || [];

  const selectedSongForDesignation = data.songs.find(s => s.id === selectedDesignationSongId) || data.songs[0];
  const currentSongDesignation = selectedSongForDesignation
    ? songDesignations[selectedSongForDesignation.id] || {
        voiceCount: selectedSongForDesignation.voiceCount ?? DEFAULT_VOICE_COUNT,
        overrideInstruments: Boolean(selectedSongForDesignation.overrideInstruments),
        voices: selectedSongForDesignation.voices || {},
        instruments: selectedSongForDesignation.instruments || {},
      }
    : null;
  const currentHasAssignedVoices = currentSongDesignation
    ? Object.values(currentSongDesignation.voices).some(Boolean)
    : false;
  const canPasteVoices = Boolean(
    voiceClipboard && selectedSongForDesignation && voiceClipboard.sourceSongId !== selectedSongForDesignation.id,
  );
  const currentHasAssignedInstruments = currentSongDesignation
    ? Object.values(effectiveSongInstruments(currentSongDesignation)).some(Boolean)
    : false;
  const canPasteInstruments = Boolean(
    instrumentClipboard
      && selectedSongForDesignation
      && instrumentClipboard.sourceSongId !== selectedSongForDesignation.id,
  );

  // Prepare items for the share sheet
  const designationItems: DesignationProgramItem[] = programItems.map(item => {
    if (item.type === 'section') {
      return {
        type: 'section',
        id: item.id,
        title: item.value.title,
      };
    }
    const songDesig = songDesignations[item.value.id];
    const overrideInstruments = songDesig?.overrideInstruments ?? item.value.overrideInstruments ?? false;
    const instruments = songDesig?.instruments || item.value.instruments || {};
    const usesSongInstruments = assignmentMode === 'song' || overrideInstruments;
    return {
      type: 'song',
      id: item.value.id,
      title: item.value.title,
      musicalKey: item.value.musicalKey,
      songData: {
        id: item.value.id,
        songId: item.value.songId,
        title: item.value.title,
        musicalKey: item.value.musicalKey,
        voiceCount: songDesig?.voiceCount ?? item.value.voiceCount ?? DEFAULT_VOICE_COUNT,
        overrideInstruments: usesSongInstruments,
        voices: songDesig?.voices || item.value.voices || {},
        instruments: usesSongInstruments ? { ...instruments } : {},
      },
    };
  });

  return (
    <main className="planner-shell">
      {/* Top Header */}
      <header className="planner-header">
        <Button
          variant="ghost"
          size="sm"
          icon="arrow-left"
          className="planner-back"
          onClick={() => {
            if (isDirty) {
              setLeaveConfirmationOpen(true);
            } else {
              router.push('/repertorio');
            }
          }}
        >
          Calendario
        </Button>
        <div className="planner-event-heading">
          <p className="eyebrow">{kindLabel(data.event.kind).toUpperCase()}</p>
          <h1>{data.event.title}</h1>
          <div className="planner-event-date" aria-label={`Fecha de ${data.event.title}`}>
            <CalendarDays size={15} />
            <strong>{formatDate(data.event.startsAt)}</strong>
          </div>
          <p className="planner-event-details">
            {formatRange(data.event)}{data.event.location ? ` · ${data.event.location}` : ''}
          </p>
        </div>
        <div className="planner-header-actions">
          <Badge tone={data.event.status === 'published' ? 'success' : data.event.status === 'completed' ? 'info' : data.event.status === 'cancelled' ? 'danger' : 'neutral'} size="sm" dot>
            {statusLabel(data.event.status)}
          </Badge>
          {isDirty && <Badge tone="warning" size="sm" dot>Cambios sin guardar</Badge>}
          {data.event.isHistoricalRecord && <Badge tone="neutral" size="sm">Histórico</Badge>}
          {canEdit && (
            <>
              <div className="planner-more-wrap" ref={actionsRef}>
                <button
                  type="button"
                  className="planner-more-button"
                  aria-label="Más acciones de la actividad"
                  aria-expanded={actionsOpen}
                  onClick={() => setActionsOpen(value => !value)}
                >
                  <MoreHorizontal size={18} />
                </button>
                {actionsOpen && (
                  <div className="planner-more-menu" role="menu">
                    <button type="button" role="menuitem" disabled={busy} onClick={() => { setActionsOpen(false); setHistoricalModalOpen(true); }}>
                      {data.event.isHistoricalRecord ? 'Cambiar a operativo' : 'Marcar como histórico'}
                    </button>
                    {data.event.status === 'published' && (
                      <button type="button" role="menuitem" disabled={busy} onClick={() => { setActionsOpen(false); void revertToDraft(); }}>
                        Volver a borrador
                      </button>
                    )}
                  </div>
                )}
              </div>
              {data.event.status === 'draft' ? (
                <>
                  <Button
                    variant="outlined"
                    size="sm"
                    icon="check"
                    disabled={busy || loading || !data}
                    onClick={() => void saveAllAndExit()}
                  >
                    Guardar borrador
                  </Button>
                  <Button
                    size="sm"
                    icon="send"
                    className="planner-publish-action"
                    disabled={busy || loading || !data}
                    onClick={() => void publishAllAndExit()}
                  >
                    Publicar repertorio
                  </Button>
                </>
              ) : (
                <Button
                  size="sm"
                  icon="check"
                  disabled={busy || loading || !data}
                  onClick={() => void saveAllAndExit()}
                >
                  Guardar cambios
                </Button>
              )}
            </>
          )}
        </div>
      </header>

      {/* Stepper Navigation */}
      <nav className="planner-stepper" aria-label="Progreso de la actividad">
        <div className="planner-stepper-inner">
          <button
            className={`planner-step-btn${activeTab === 'program' ? ' is-active' : ''}${isStepCompleted('program') ? ' is-completed' : ''}`}
            type="button"
            onClick={() => setActiveTab('program')}
          >
            <span className="planner-step-badge">1</span>
            <span className="planner-step-title planner-step-title-full">Programa</span>
            <span className="planner-step-title planner-step-title-short">Programa</span>
          </button>
          <span className="planner-step-line" aria-hidden="true" />
          <button
            className={`planner-step-btn${activeTab === 'designations' ? ' is-active' : ''}${isStepCompleted('designations') ? ' is-completed' : ''}`}
            type="button"
            onClick={() => setActiveTab('designations')}
          >
            <span className="planner-step-badge">2</span>
            <span className="planner-step-title planner-step-title-full">Designaciones</span>
            <span className="planner-step-title planner-step-title-short">Designar</span>
          </button>
          <span className="planner-step-line" aria-hidden="true" />
          <button
            className={`planner-step-btn${activeTab === 'seating' ? ' is-active' : ''}${isStepCompleted('seating') ? ' is-completed' : ''}`}
            type="button"
            onClick={() => setActiveTab('seating')}
          >
            <span className="planner-step-badge">3</span>
            <span className="planner-step-title planner-step-title-full">Distribución</span>
            <span className="planner-step-title planner-step-title-short">Distribuir</span>
          </button>
          <span className="planner-step-line" aria-hidden="true" />
          <button
            className={`planner-step-btn${activeTab === 'share' ? ' is-active' : ''}${isStepCompleted('share') ? ' is-completed' : ''}`}
            type="button"
            onClick={() => setActiveTab('share')}
          >
            <span className="planner-step-badge">4</span>
            <span className="planner-step-title planner-step-title-full">Vista para compartir</span>
            <span className="planner-step-title planner-step-title-short">Compartir</span>
          </button>
        </div>
      </nav>

      {notice && (
        <div className="repertoire-notice" role="status">
          {notice}
          <button type="button" aria-label="Cerrar aviso" onClick={() => setNotice('')}>×</button>
        </div>
      )}
      {error && (
        <div className="repertoire-error" role="alert" tabIndex={-1} ref={errorRef}>
          {error}
          <button type="button" aria-label="Cerrar mensaje de error" onClick={() => {
            setError('');
            actionsRef.current?.querySelector<HTMLButtonElement>('button.planner-more-button')?.focus();
          }}>Cerrar</button>
        </div>
      )}

      {/* TAB 1: PROGRAMA */}
      {activeTab === 'program' && (
        <div className="planner-layout">
          <section className="planner-program">
            <div className="planner-section-heading">
              <div>
                <p className="eyebrow">ORDEN MUSICAL</p>
                <h2>{isRehearsal ? 'Canciones del ensayo' : 'Programa del culto'}</h2>
                {canEdit && programItems.length > 1 && (
                  <p className="planner-order-hint">
                    <GripVertical size={12} /> Arrastra cada elemento para cambiar su posición.
                  </p>
                )}
              </div>
              <span>
                {data.songs.length} {data.songs.length === 1 ? 'alabanza' : 'alabanzas'}
              </span>
            </div>
            {programItems.length === 0 && (
              <div className="planner-empty">
                <b>El programa todavía está vacío</b>
                <p>
                  Añade separadores visuales cuando sean necesarios e incorpora las alabanzas en el orden en que se
                  utilizarán.
                </p>
              </div>
            )}
            <div className="planner-sequence">
              {programItems.map((item, index) => {
                const key = programItemKey(item);
                return (
                  <div
                    key={key}
                    className={`planner-sortable${canEdit ? ' is-editable' : ''}${
                      draggedKey === key ? ' is-dragging' : ''
                    }${dropIndex === index ? ' drop-before' : ''}${dropIndex === index + 1 ? ' drop-after' : ''}`}
                    draggable={canEdit && !ordering}
                    tabIndex={canEdit ? 0 : undefined}
                    aria-label={
                      canEdit
                        ? `${
                            item.type === 'section' ? 'Sección' : 'Alabanza'
                          } ${index + 1}. Arrastra o usa las flechas arriba y abajo para cambiar su posición.`
                        : undefined
                    }
                    onKeyDown={event => {
                      if (event.target !== event.currentTarget) return;
                      if (event.key === 'ArrowUp') {
                        event.preventDefault();
                        moveToIndex(key, index - 1);
                      }
                      if (event.key === 'ArrowDown') {
                        event.preventDefault();
                        moveToIndex(key, index + 1);
                      }
                    }}
                    onDragStart={event => {
                      event.dataTransfer.effectAllowed = 'move';
                      event.dataTransfer.setData('text/plain', key);
                      setDraggedKey(key);
                    }}
                    onDragOver={event => {
                      if (!canEdit || ordering) return;
                      event.preventDefault();
                      event.dataTransfer.dropEffect = 'move';
                      const rect = event.currentTarget.getBoundingClientRect();
                      setDropIndex(index + (event.clientY > rect.top + rect.height / 2 ? 1 : 0));
                    }}
                    onDrop={event => {
                      event.preventDefault();
                      const source = draggedKey || event.dataTransfer.getData('text/plain');
                      const rect = event.currentTarget.getBoundingClientRect();
                      const boundary = index + (event.clientY > rect.top + rect.height / 2 ? 1 : 0);
                      if (source) moveToBoundary(source, boundary);
                      setDraggedKey(null);
                      setDropIndex(null);
                    }}
                    onDragEnd={() => {
                      setDraggedKey(null);
                      setDropIndex(null);
                    }}
                  >
                    {canEdit && (
                      <span className="planner-drag-indicator" aria-hidden="true">
                        <GripVertical size={15} />
                      </span>
                    )}
                    {item.type === 'section' ? (
                      <SectionRow
                        section={item.value}
                        index={index}
                        canEdit={canEdit}
                        onEdit={() => {
                          setEditingSection(item.value);
                          setEditingSectionTitle(item.value.title);
                        }}
                        onRemove={() => setRemoveSection(item.value)}
                      />
                    ) : (
                      <SongRow
                        song={item.value}
                        index={index}
                        canEdit={canEdit}
                        onRemove={() => setRemoveSong(item.value)}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {canEdit && (
            <aside className="planner-tools">
              {!isRehearsal && (
                <section className="planner-presets">
                  <div className="planner-presets-heading">
                    <div>
                      <p className="eyebrow">PLANTILLAS</p>
                      <h2>Presets del programa</h2>
                    </div>
                    <span>{sectionPresets.length}/5</span>
                  </div>
                  {sectionPresets.length > 0 ? (
                    <div className="planner-preset-picker">
                      <label>
                        <span>Preset compartido</span>
                        <select value={selectedPresetId} onChange={event => setSelectedPresetId(event.target.value)}>
                          {sectionPresets.map(preset => (
                            <option key={preset.id} value={preset.id}>
                              {preset.name} · {preset.sections.length} {preset.sections.length === 1 ? 'sección' : 'secciones'}
                            </option>
                          ))}
                        </select>
                      </label>
                      <div className="planner-preset-actions">
                        <button
                          type="button"
                          className="secondary"
                          disabled={busy || !selectedPresetId || programItems.length > 0}
                          onClick={() => void applySectionPreset()}
                        >
                          <ClipboardPaste size={14} /> Aplicar
                        </button>
                        <button
                          type="button"
                          className="planner-preset-remove"
                          aria-label="Eliminar preset seleccionado"
                          disabled={busy || !selectedPresetId}
                          onClick={() => setRemovePreset(sectionPresets.find(preset => String(preset.id) === selectedPresetId) ?? null)}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                      {programItems.length > 0 && <p className="planner-preset-help">Solo puede aplicarse a un programa vacío.</p>}
                    </div>
                  ) : (
                    <p className="planner-preset-empty">Todavía no hay presets guardados para el equipo.</p>
                  )}
                  <div className="planner-compact-actions">
                    <button
                      type="button"
                      aria-expanded={showPresetSave}
                      disabled={busy || data.sections.length === 0 || sectionPresets.length >= 5}
                      onClick={() => setShowPresetSave(value => !value)}
                    >
                      <Save size={13} /> Guardar como preset <ChevronDown size={13} className={showPresetSave ? 'is-open' : ''} />
                    </button>
                    <button
                      type="button"
                      aria-expanded={showSectionForm}
                      disabled={busy}
                      onClick={() => setShowSectionForm(value => !value)}
                    >
                      <Plus size={13} /> Sección manual <ChevronDown size={13} className={showSectionForm ? 'is-open' : ''} />
                    </button>
                  </div>
                  {showPresetSave && (
                    <form className="planner-compact-form" onSubmit={saveSectionPreset}>
                      <label>
                        <span>Nombre del preset</span>
                        <input
                          autoFocus
                          value={presetName}
                          maxLength={60}
                          onChange={event => setPresetName(event.target.value)}
                          placeholder="Ej. Culto habitual"
                        />
                      </label>
                      <button className="secondary" disabled={busy || !presetName.trim()} aria-label="Guardar preset">
                        <Save size={14} />
                      </button>
                    </form>
                  )}
                  {showSectionForm && (
                    <form className="planner-compact-section-form" onSubmit={addSection}>
                      <label>
                        <span>Tipo</span>
                        <select
                          value={sectionKind}
                          onChange={event => {
                            setSectionKind(event.target.value);
                            const preset = sectionTypePresets.find(item => item[0] === event.target.value);
                            if (preset) setSectionTitle(preset[1]);
                          }}
                        >
                          {sectionTypePresets.map(preset => (
                            <option key={preset[0]} value={preset[0]}>{preset[1]}</option>
                          ))}
                        </select>
                      </label>
                      <label>
                        <span>Nombre visible</span>
                        <input value={sectionTitle} maxLength={100} onChange={event => setSectionTitle(event.target.value)} />
                      </label>
                      <button className="secondary" disabled={busy} aria-label="Añadir sección">
                        <Plus size={14} />
                      </button>
                    </form>
                  )}
                </section>
              )}
              <section>
                <p className="eyebrow">{isRehearsal ? 'CANCIONES' : 'PASO 2'}</p>
                <h2>Añadir alabanza</h2>
                <div className="planner-picker-tabs" role="tablist" aria-label="Forma de seleccionar alabanza">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={songPickerMode === 'search'}
                    onClick={() => setSongPickerMode('search')}
                  >
                    Buscar por nombre
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={songPickerMode === 'library'}
                    onClick={() => setSongPickerMode('library')}
                  >
                    Ver biblioteca
                  </button>
                </div>
                <form onSubmit={addSong}>
                  {songPickerMode === 'search' ? (
                    <div className="planner-song-search">
                      <label>
                        <span>Nombre de la alabanza</span>
                        <input
                          value={songQuery}
                          placeholder="Escribe un título o autor…"
                          autoComplete="off"
                          onChange={event => {
                            setSongQuery(event.target.value);
                            setSelectedSong('');
                          }}
                        />
                      </label>
                      {songQuery && !selectedSong && (
                        <div className="planner-song-suggestions">
                          {filteredSongs.length ? (
                            filteredSongs.map(song => (
                              <button
                                type="button"
                                key={song.id}
                                onClick={() => {
                                  setSelectedSong(String(song.id));
                                  setSongQuery(song.title);
                                }}
                              >
                                <span>
                                  <b>{song.title}</b>
                                  <small>{song.authors.join(' · ') || 'Autor desconocido'}</small>
                                </span>
                                <em>{song.musicalKey || '—'}</em>
                              </button>
                            ))
                          ) : (
                            <p>No encontramos alabanzas publicadas.</p>
                          )}
                        </div>
                      )}
                    </div>
                  ) : (
                    <label>
                      <span>Biblioteca de alabanzas publicadas</span>
                      <select required value={selectedSong} onChange={event => setSelectedSong(event.target.value)}>
                        <option value="">Seleccionar…</option>
                        {data.availableSongs.map(song => (
                          <option value={song.id} key={song.id}>
                            {song.title}
                            {song.musicalKey ? ` · ${song.musicalKey}` : ''}
                          </option>
                        ))}
                      </select>
                    </label>
                  )}
                  {selectedSongData && (
                    <div className="planner-key-rule">
                      <b>
                        {selectedSongData.title}
                        {selectedSongData.musicalKey ? ` (${formatMusicalKey(selectedSongData.musicalKey)})` : ''}
                      </b>
                      <p>
                        {selectedSongData.lastEventAt
                          ? `Última vez en ${
                              selectedSongData.lastEventKind === 'special' ? 'una actividad especial' : selectedSongData.lastEventKind === 'conference' ? 'una conferencia' : 'un culto'
                            }: ${formatHistoryDate(selectedSongData.lastEventAt)}.`
                          : 'Aún no registra apariciones anteriores en cultos o conferencias.'}
                      </p>
                    </div>
                  )}
                  <label>
                    <span>
                      Nota para músicos <small>Opcional</small>
                    </span>
                    <input value={songNotes} maxLength={500} onChange={event => setSongNotes(event.target.value)} />
                  </label>
                  <button className="primary" disabled={busy || !selectedSong}>
                    <Plus size={14} /> Añadir alabanza
                  </button>
                </form>
              </section>
            </aside>
          )}
        </div>
      )}

      {/* TAB 2: DESIGNACIONES */}
      {activeTab === 'designations' && (
        <section className="hm-designations-container">
          <div className="planner-section-heading" style={{ marginBottom: '18px' }}>
            <div>
              <p className="eyebrow">PASO 2 · DESIGNACIÓN MUSICAL</p>
              <h2>Designación musical</h2>
              <p style={{ margin: '4px 0 0', color: 'var(--muted)', fontSize: '13px' }}>
                El repertorio ya creado para este día se carga automáticamente.
              </p>
            </div>
            <span className="hm-badge">
              {activeMembersList.length}{' '}
              {activeMembersList.length === 1 ? 'integrante disponible' : 'integrantes disponibles'}
            </span>
          </div>

          <div className="hm-source-banner">
            <span>
              <CalendarCheck size={16} />
              <strong>Repertorio del {formatDayMonth(data.event.startsAt)} cargado</strong>
            </span>
            <small>
              {data.songs.length} {data.songs.length === 1 ? 'alabanza' : 'alabanzas'} · {data.sections.length}{' '}
              {data.sections.length === 1 ? 'sección' : 'secciones'} · Sincronizado
            </small>
          </div>

          {/* Section 1: Instrumentistas Base */}
          <section className="hm-base-section" aria-label="Instrumentistas del culto">
            <div className="hm-base-head">
              <div>
                <h3>1. Equipo instrumental base</h3>
                <p>Este equipo se aplica a todas las alabanzas, salvo las excepciones que marques individualmente.</p>
              </div>
            </div>

            <div className="hm-base-subhead">
              <strong>Equipo instrumental base</strong>
              <span>Se aplicará automáticamente a todas las alabanzas</span>
            </div>

            <div className="hm-base-grid">
              {INSTRUMENT_ROLES.map(inst => {
                const assignedUserId = baseAssignments[inst.id] || '';
                const member = membersMap.get(assignedUserId);
                return (
                  <div className="hm-base-slot" key={inst.id}>
                    <small>{inst.name}</small>
                    {canEdit ? (
                      <select
                        className="hm-base-select"
                        value={assignedUserId}
                        onChange={e => {
                          const val = e.target.value;
                          setBaseAssignments(prev => ({ ...prev, [inst.id]: val }));
                          setIsDirty(true);
                        }}
                      >
                        <option value="">Sin asignar</option>
                        {getEligibleMembersForInstrument(activeMembersList, inst.id, assignedUserId, data.event).map(m => (
                          <option key={m.id} value={m.id}>
                            {memberDisplayName(m)}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <strong>{member ? memberDisplayName(member) : 'Sin asignar'}</strong>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* Section 2: Designación por alabanza */}
          <div className="hm-editor-grid">
            <section className="hm-program-table-section" aria-label="Programa y designaciones">
              <h3 className="hm-program-title">2. Designación por alabanza</h3>
              <div className="hm-program-head">
                <span>Orden</span>
                <span>Programa importado</span>
                <span>Voces asignadas</span>
                <span></span>
              </div>

              {programItems.length === 0 ? (
                <div className="planner-empty">
                  <p>No hay secciones ni alabanzas en el programa.</p>
                </div>
              ) : (
                programItems.map((item, index) => {
                  const orderNum = String(index + 1).padStart(2, '0');
                  if (item.type === 'section') {
                    return (
                      <div className="hm-program-row is-section" key={programItemKey(item)}>
                        <span className="hm-order">{orderNum}</span>
                        <span className="hm-section-text">{item.value.title}</span>
                      </div>
                    );
                  }

                  const song = item.value;
                  const desig = songDesignations[song.id];
                  const voiceCount = desig?.voiceCount ?? song.voiceCount ?? DEFAULT_VOICE_COUNT;
                  const voiceCodes: string[] = [];

                  for (let v = 1; v <= voiceCount; v++) {
                    const userId = desig?.voices?.[`voice_${v}`] || song.voices?.[`voice_${v}`];
                    const member = userId ? membersMap.get(userId) : undefined;
                    if (member) {
                      voiceCodes.push(computeMusicalCode(member.firstName, member.lastName, member.musicalCode));
                    }
                  }

                  const isSelected = selectedDesignationSongId === song.id;
                  const voicesSummary =
                    voiceCodes.length > 0
                      ? `${voiceCount} ${voiceCount === 1 ? 'voz' : 'voces'} · ${voiceCodes.join(' / ')}`
                      : `${voiceCount} ${voiceCount === 1 ? 'voz' : 'voces'} · Sin asignar`;

                  return (
                    <div className={`hm-program-row${isSelected ? ' is-selected-row' : ''}`} key={programItemKey(item)}>
                      <span className="hm-order">{orderNum}</span>
                      <div className="hm-song-info">
                        <strong>{song.title}</strong>
                        <span>{song.musicalKey ? formatMusicalKey(song.musicalKey) : '—'}</span>
                      </div>
                      <span className="hm-persons">{voicesSummary}</span>
                      <button
                        className={`hm-assign-trigger${isSelected ? ' is-current' : ''}`}
                        type="button"
                        onClick={() => handleSelectSongForDesignation(song.id)}
                      >
                        {voiceCodes.length > 0 ? 'Editar voces' : 'Designar voces'}
                      </button>
                    </div>
                  );
                })
              )}
            </section>

            {/* Paneles de voces y músicos de la alabanza seleccionada */}
            {selectedSongForDesignation && currentSongDesignation && (
              <div className="hm-designation-side" ref={voiceDesignerRef} id="hm-voice-designer">
              <aside className="hm-side hm-voices-card">
                <span className="hm-side-eyebrow">DESIGNAR VOCES</span>
                <h3 id="hm-selected-song">{selectedSongForDesignation.title}</h3>
                <p>Elige cuántas voces se requieren y asigna un integrante del equipo a cada puesto.</p>

                {(currentHasAssignedVoices || canPasteVoices) && (
                  <div className="hm-copy-actions" aria-label="Copiar o pegar voces">
                    {currentHasAssignedVoices && (
                      <button
                        type="button"
                        className="secondary"
                        disabled={!canEdit}
                        onClick={() => handleCopyVoices(selectedSongForDesignation, currentSongDesignation)}
                      >
                        <Copy size={14} /> Copiar voces
                      </button>
                    )}
                    {canPasteVoices && (
                      <button
                        type="button"
                        className="secondary"
                        disabled={!canEdit}
                        title={`Pegar voces desde ${voiceClipboard?.sourceTitle ?? ''}`}
                        onClick={() => handlePasteVoices(selectedSongForDesignation.id)}
                      >
                        <ClipboardPaste size={14} /> Pegar voces
                      </button>
                    )}
                  </div>
                )}

                <label className="hm-form-label">CANTIDAD DE VOCES</label>
                <div className="hm-voice-count" role="group" aria-label="Cantidad de voces">
                  {[1, 2, 3, 4].map(num => (
                    <button
                      key={num}
                      type="button"
                      className={currentSongDesignation.voiceCount === num ? 'is-selected' : ''}
                      disabled={!canEdit}
                      onClick={() => {
                        handleUpdateSongVoicesCount(selectedSongForDesignation.id, num);
                      }}
                    >
                      {num}
                    </button>
                  ))}
                </div>

                <div className="hm-voice-fields">
                  {getVoiceRoles(currentSongDesignation.voiceCount).map(vr => {
                    const assignedUserId = currentSongDesignation.voices[vr.id] || '';
                    const otherAssignedIds = Object.entries(currentSongDesignation.voices)
                      .filter(([r]) => r !== vr.id)
                      .map(([, uid]) => uid);

                    return (
                      <label className="hm-voice-field" key={vr.id}>
                        <span className={vr.isLead ? 'hm-lead' : ''}>
                          {vr.label}
                          {vr.isLead && <small>Dirige</small>}
                        </span>
                        <select
                          className="hm-select"
                          value={assignedUserId}
                          disabled={!canEdit}
                          aria-label={vr.isLead ? 'Primera voz y dirección de la alabanza' : vr.label}
                          onChange={e =>
                            handleUpdateSongVoiceMember(selectedSongForDesignation.id, vr.id, e.target.value)
                          }
                        >
                          <option value="">Seleccionar voz…</option>
                          {getEligibleMembersForVoice(activeMembersList, assignedUserId, otherAssignedIds, data.event).map(m => (
                            <option key={m.id} value={m.id}>
                              {memberDisplayName(m)}
                            </option>
                          ))}
                        </select>
                      </label>
                    );
                  })}
                </div>
              </aside>

              <aside className="hm-side hm-musicians-card">
                <span className="hm-side-eyebrow">DESIGNAR MÚSICOS</span>
                <h3>{selectedSongForDesignation.title}</h3>
                <p>Usa el equipo base o despliega los selectores para cambiar los músicos únicamente en esta alabanza.</p>

                {/* Excepción de músicos */}
                <div className="hm-instrument-exception">
                  <label className="hm-check">
                    <input
                      type="checkbox"
                      id="hm-change-instruments"
                      checked={currentSongDesignation.overrideInstruments || assignmentMode === 'song'}
                      disabled={!canEdit}
                      onChange={e =>
                        handleToggleSongInstrumentOverride(selectedSongForDesignation.id, e.target.checked)
                      }
                    />
                    <span>
                      <strong>
                        Cambiar músicos solo en esta alabanza
                      </strong>
                    </span>
                  </label>
                  <p id="hm-instrument-help">
                    El equipo base seguirá igual en las demás alabanzas.
                  </p>

                  {(currentSongDesignation.overrideInstruments || assignmentMode === 'song') && (
                    <>
                      {(currentHasAssignedInstruments || canPasteInstruments) && (
                        <div className="hm-copy-actions hm-copy-actions-instruments" aria-label="Copiar o pegar músicos">
                          {currentHasAssignedInstruments && (
                            <button
                              type="button"
                              className="secondary"
                              disabled={!canEdit}
                              onClick={() => handleCopyInstruments(selectedSongForDesignation, currentSongDesignation)}
                            >
                              <Copy size={14} /> Copiar músicos
                            </button>
                          )}
                          {canPasteInstruments && (
                            <button
                              type="button"
                              className="secondary"
                              disabled={!canEdit}
                              title={`Pegar músicos desde ${instrumentClipboard?.sourceTitle ?? ''}`}
                              onClick={() => handlePasteInstruments(selectedSongForDesignation.id)}
                            >
                              <ClipboardPaste size={14} /> Pegar músicos
                            </button>
                          )}
                        </div>
                      )}
                      <div className="hm-instrument-fields">
                      {INSTRUMENT_ROLES.map(inst => {
                        const assignedUserId = currentSongDesignation.instruments[inst.id] ?? '';
                        return (
                          <label className="hm-instrument-field" key={inst.id}>
                            <span>{inst.shortName}</span>
                            <select
                              className="hm-select"
                              value={assignedUserId}
                              disabled={!canEdit}
                              onChange={e =>
                                handleUpdateSongInstrumentMember(
                                  selectedSongForDesignation.id,
                                  inst.id,
                                  e.target.value,
                                )
                              }
                            >
                              <option value="">Sin asignar</option>
                              {getEligibleMembersForInstrument(activeMembersList, inst.id, assignedUserId, data.event).map(m => (
                                <option key={m.id} value={m.id}>
                                  {memberDisplayName(m)}
                                </option>
                              ))}
                            </select>
                          </label>
                        );
                      })}
                      </div>
                    </>
                  )}
                </div>
              </aside>
              </div>
            )}
          </div>
        </section>
      )}

      {/* TAB 3: DISTRIBUCIÓN DE INSTRUMENTISTAS */}
      {activeTab === 'seating' && (
        <InstrumentalistSeatingBuilder
          members={activeMembersList}
          assignments={seatingAssignments}
          seatCounts={seatingSeatCounts}
          eventContext={data.event}
          onChange={assignments => {
            setSeatingAssignments(assignments);
            setIsDirty(true);
          }}
          onSeatCountsChange={counts => {
            setSeatingSeatCounts(counts);
            setIsDirty(true);
          }}
        />
      )}

      {/* TAB 4: VISTA PARA COMPARTIR */}
      {activeTab === 'share' && (
        <section className="hm-share-container" aria-label="Vista para compartir">
          <div className="share-page-header">
            <h1>Vista para compartir</h1>
            <p>Prepara el repertorio, las designaciones o la distribución en el formato que necesites.</p>
          </div>

          <div className="share-toolbar-panel" role="toolbar" aria-label="Configuración de vista para compartir">
            <div className="share-controls-top">
              {/* Nivel 1: DOCUMENTO */}
              <div className="share-control-group">
                <span className="share-control-label" id="share-doc-label">DOCUMENTO</span>
                <div className="share-segmented-control" role="radiogroup" aria-labelledby="share-doc-label">
                  <button
                    type="button"
                    role="radio"
                    aria-checked={shareDoc === 'repertoire'}
                    className={shareDoc === 'repertoire' ? 'is-selected' : ''}
                    onClick={() => setShareDoc('repertoire')}
                  >
                    <FileText size={15} />
                    <span>Repertorio del culto</span>
                  </button>
                  <button
                    type="button"
                    role="radio"
                    aria-checked={shareDoc === 'designations'}
                    className={shareDoc === 'designations' ? 'is-selected' : ''}
                    onClick={() => setShareDoc('designations')}
                  >
                    <Users size={15} />
                    <span>Designación musical</span>
                  </button>
                  <button
                    type="button"
                    role="radio"
                    aria-checked={shareDoc === 'seating'}
                    className={shareDoc === 'seating' ? 'is-selected' : ''}
                    onClick={() => setShareDoc('seating')}
                  >
                    <LayoutGrid size={15} />
                    <span>Distribución</span>
                  </button>
                </div>
              </div>

              {/* Nivel 2: DISEÑO */}
              <div className="share-control-group">
                <span className="share-control-label" id="share-design-label">DISEÑO</span>
                <div className="share-segmented-control" role="radiogroup" aria-labelledby="share-design-label">

                  <button
                    type="button"
                    role="radio"
                    aria-checked={shareTemplate === 'himnodia'}
                    className={shareTemplate === 'himnodia' ? 'is-selected' : ''}
                    onClick={() => setShareTemplate('himnodia')}
                  >
                    <span>Verde</span>
                  </button>
                  <button type="button" role="radio" aria-checked={shareTemplate === 'minimal'} className={shareTemplate === 'minimal' ? 'is-selected' : ''} onClick={() => setShareTemplate('minimal')}>Claro</button>
                  <button
                    type="button"
                    role="radio"
                    aria-checked={shareTemplate === 'traditional'}
                    className={shareTemplate === 'traditional' ? 'is-selected' : ''}
                    onClick={() => setShareTemplate('traditional')}
                  >
                    <LayoutGrid size={15} />
                    <span>Tradicional</span>
                  </button>
                </div>
              </div>

              {/* Nivel 3: NOMBRES (Solo para Designaciones) */}
              {(shareDoc === 'designations' || shareDoc === 'seating') ? (
                <div className="share-control-group share-names-group">
                  <span className="share-control-label" id="share-names-label">NOMBRES</span>
                  <div className="share-segmented-control" role="radiogroup" aria-labelledby="share-names-label">
                    <button
                      type="button"
                      role="radio"
                      aria-checked={nameMode === 'short'}
                      className={nameMode === 'short' ? 'is-selected' : ''}
                      onClick={() => setNameMode('short')}
                    >
                      <Hash size={14} />
                      <span className="name-label-full">Nomenclaturas</span>
                      <span className="name-label-short">Códigos</span>
                    </button>
                    <button
                      type="button"
                      role="radio"
                      aria-checked={nameMode === 'full'}
                      className={nameMode === 'full' ? 'is-selected' : ''}
                      onClick={() => setNameMode('full')}
                    >
                      <Type size={14} />
                      <span className="name-label-full">Nombres completos</span>
                      <span className="name-label-short">Nombres</span>
                    </button>
                  </div>
                </div>
              ) : <div className="share-control-group is-placeholder" aria-hidden="true" />}
            </div>

            {/* Nivel 4: ACCIONES */}
            <div className="share-actions-row">
              <button className="secondary" type="button" onClick={() => window.print()}>
                <Printer size={15} /> <span>Imprimir / PDF</span>
              </button>
              <button
                className="primary"
                type="button"
                onClick={() => {
                  if (shareDoc === 'repertoire') {
                    void downloadRepertoireImage(data.event, programItems, shareTemplate);
                  } else if (shareDoc === 'designations') {
                    void downloadDesignationsImage(
                      data.event,
                      designationItems,
                      baseAssignments,
                      membersMap,
                      nameMode,
                      shareTemplate,
                    );
                  } else {
                    void downloadInstrumentalistSeatingImage(
                      data.event,
                      seatingAssignments,
                      seatingSeatCounts,
                      membersMap,
                      nameMode,
                      shareTemplate,
                    );
                  }
                }}
              >
                <Download size={15} /> <span>Descargar imagen</span>
              </button>
            </div>
          </div>

          {/* PREVIEW CONTAINER: HERO DE LA PANTALLA, CENTRADO */}
          <div className="share-preview-stage">
            {shareDoc === 'repertoire' ? (
              <RepertoirePreviewCard event={data.event} items={programItems} template={shareTemplate} />
            ) : shareDoc === 'designations' ? (
              <DesignationsPreviewCard
                event={data.event}
                items={designationItems}
                baseAssignments={baseAssignments}
                membersMap={membersMap}
                nameMode={nameMode}
                template={shareTemplate}
              />
            ) : (
              <InstrumentalistSeatingPreview
                event={data.event}
                members={membersMap}
                assignments={seatingAssignments}
                seatCounts={seatingSeatCounts}
                nameMode={nameMode}
                template={shareTemplate}
              />
            )}
          </div>
          <p className="repertoire-share-help" style={{ margin: '18px auto 0' }}>
            {shareDoc === 'repertoire'
              ? 'Esta presentación es la versión de lectura del orden del culto para lectura, impresión o descarga.'
              : shareDoc === 'designations'
                ? 'Esta presentación corresponde a la planilla de designación musical para los músicos e instrumentistas del servicio.'
                : 'Esta presentación muestra la ubicación de los instrumentistas convocados para el servicio.'}
          </p>
        </section>
      )}

      {/* Confirmation Dialogs */}
      <ConfirmationDialog
        open={Boolean(removeSong)}
        title="Retirar alabanza"
        description={`¿Quieres retirar “${removeSong?.title ?? ''}” de esta actividad? La alabanza permanecerá intacta en la biblioteca.`}
        confirmLabel="Retirar"
        tone="danger"
        busy={busy}
        onCancel={() => setRemoveSong(null)}
        onConfirm={() => void confirmRemove()}
      />
      <ConfirmationDialog
        open={Boolean(removeSection)}
        title="Retirar sección"
        description={`¿Quieres retirar el separador “${removeSection?.title ?? ''}”? Las alabanzas permanecerán en el programa como elementos independientes.`}
        confirmLabel="Retirar"
        tone="danger"
        busy={busy}
        onCancel={() => setRemoveSection(null)}
        onConfirm={() => void confirmRemoveSection()}
      />
      <ConfirmationDialog
        open={Boolean(removePreset)}
        title="Eliminar preset compartido"
        description={`¿Quieres eliminar “${removePreset?.name ?? ''}”? Dejará de estar disponible para todo el equipo, pero no cambiará ningún culto existente.`}
        confirmLabel="Eliminar preset"
        tone="danger"
        busy={busy}
        onCancel={() => setRemovePreset(null)}
        onConfirm={() => void confirmRemovePreset()}
      />
      <ConfirmationDialog
        open={Boolean(editingSection)}
        title="Editar sección"
        description="Actualiza el texto que se mostrará en el programa, el visor y la imagen para compartir."
        confirmLabel="Guardar cambios"
        busy={busy}
        confirmDisabled={!editingSectionTitle.trim()}
        onCancel={() => {
          setEditingSection(null);
          setEditingSectionTitle('');
        }}
        onConfirm={() => void confirmEditSection()}
      >
        <label className="planner-edit-section-field">
          <span>Nombre visible</span>
          <input
            value={editingSectionTitle}
            maxLength={100}
            autoFocus
            onChange={event => setEditingSectionTitle(event.target.value)}
            onKeyDown={event => {
              if (event.key === 'Enter' && editingSectionTitle.trim()) {
                event.preventDefault();
                void confirmEditSection();
              }
            }}
          />
        </label>
      </ConfirmationDialog>
      <ConfirmationDialog
        open={historicalModalOpen}
        title={data.event.isHistoricalRecord ? 'Cambiar a culto operativo' : 'Marcar como registro histórico'}
        description={
          data.event.isHistoricalRecord
            ? 'Si cambias este culto a operativo, dejará de considerarse parte del archivo histórico. Los integrantes históricos que no hayan sido asignados dejarán de aparecer como opciones en los desplegables de designación. Las asignaciones que ya estén guardadas se conservarán intactas.'
            : 'Si marcas este culto como registro histórico, se considerará parte del archivo retrospectivo y permitirá seleccionar integrantes que pertenecían anteriormente al ministerio para completar las designaciones.'
        }
        confirmLabel={data.event.isHistoricalRecord ? 'Sí, cambiar a operativo' : 'Sí, marcar como histórico'}
        busy={busy}
        onCancel={() => setHistoricalModalOpen(false)}
        onConfirm={() => void changeHistoricalRecord(!data.event.isHistoricalRecord)}
      />
      <ConfirmationDialog
        open={leaveConfirmationOpen}
        title="¿Salir sin guardar los cambios?"
        description="Tienes modificaciones sin guardar en las designaciones o la distribución de instrumentistas. Si sales al calendario ahora, se perderán las asignaciones realizadas."
        confirmLabel="Salir sin guardar"
        cancelLabel="Permanecer aquí"
        tone="danger"
        onConfirm={() => {
          setIsDirty(false);
          setLeaveConfirmationOpen(false);
          router.push('/repertorio');
        }}
        onCancel={() => setLeaveConfirmationOpen(false)}
      />
    </main>
  );
}

function SectionRow({
  section,
  index,
  canEdit,
  onEdit,
  onRemove,
}: {
  section: Section;
  index: number;
  canEdit: boolean;
  onEdit: () => void;
  onRemove: () => void;
}) {
  return (
    <div className={`planner-divider${canEdit ? '' : ' is-readonly'}`}>
      <span>{String(index + 1).padStart(2, '0')}</span>
      <b>{section.title}</b>
      {canEdit && (
        <div className="planner-divider-actions">
          <button aria-label={`Editar sección ${section.title}`} onClick={onEdit}>
            <Pencil size={14} />
          </button>
          <button aria-label={`Retirar sección ${section.title}`} onClick={onRemove}>
            <Trash2 size={14} />
          </button>
        </div>
      )}
    </div>
  );
}

function SongRow({
  song,
  index,
  canEdit,
  onRemove,
}: {
  song: EventSong;
  index: number;
  canEdit: boolean;
  onRemove: () => void;
}) {
  return (
    <div className={`planner-song${canEdit ? '' : ' is-readonly'}`}>
      <span className="planner-song-order">{String(index + 1).padStart(2, '0')}</span>
      <div>
        <AppLink
          href={`/?song=db-${song.songId}#biblioteca`}
          className="planner-song-title-link"
          aria-label={`Ver ficha de ${song.title}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          <b>{song.title}</b>
        </AppLink>
        <small>
          {song.instrumentation || 'Participación sin definir'}
          {song.notes ? ` · ${song.notes}` : ''}
        </small>
      </div>
      <span className="planner-song-key">
        {song.musicalKey ? formatMusicalKey(song.musicalKey) : '—'}
        <small>Ficha de la alabanza</small>
      </span>
      {canEdit && (
        <AppLink
          href={`/hymnos/db-${song.songId}/editar`}
          className="planner-edit-song"
          aria-label={`Editar ficha de ${song.title}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          <ExternalLink size={14} />
        </AppLink>
      )}
      {canEdit && (
        <button type="button" className="planner-remove-song" aria-label={`Retirar ${song.title}`} onClick={onRemove}>
          <Trash2 size={14} />
        </button>
      )}
    </div>
  );
}

function PublishedEventViewer({ data, items }: { data: PlannerPayload; items: ProgramItem[] }) {
  const [document, setDocument] = useState<'repertoire' | 'designations' | 'seating'>('repertoire');
  const [template, setTemplate] = useState<ShareTemplate>('himnodia');
  const [nameMode, setNameMode] = useState<'short' | 'full'>('short');
  const members = useMemo(() => new Map((data.activeMembers || []).map(member => [member.id, member])), [data.activeMembers]);
  const designationItems = useMemo(() => buildDesignationItems(items, data), [items, data]);
  const seatingAssignments = useMemo(() => data.seatingAssignments || [], [data.seatingAssignments]);
  const seatingSeatCounts = useMemo(
    () => seatingCountsFromAssignments(seatingAssignments, seatingLimitsFromMembers(data.activeMembers || [])),
    [seatingAssignments, data.activeMembers],
  );

  const download = () => {
    if (document === 'repertoire') {
      void downloadRepertoireImage(data.event, items, template);
    } else if (document === 'designations') {
      void downloadDesignationsImage(data.event, designationItems, data.baseAssignments || {}, members, nameMode, template);
    } else {
      void downloadInstrumentalistSeatingImage(data.event, seatingAssignments, seatingSeatCounts, members, nameMode, template);
    }
  };

  return (
    <main className="repertoire-viewer-shell">
      <header className="repertoire-viewer-header">
        <AppLink href={`/repertorio?date=${eventDateKey(data.event.startsAt)}`} className="planner-back">
          <ArrowLeft size={16} /> Volver al calendario
        </AppLink>
        <div>
          <p className="eyebrow">REPERTORIO PUBLICADO</p>
          <h1>{data.event.title}</h1>
          <p><CalendarDays size={13} /> {formatDate(data.event.startsAt)} · {formatRange(data.event)}</p>
        </div>
      </header>

      <section className="repertoire-share-stage" style={{ padding: '20px 24px 40px' }}>
        <div className="share-toolbar-panel" role="toolbar" aria-label="Contenido publicado">
          <div className="share-controls-top">
            <div className="share-control-group">
              <span className="share-control-label">DOCUMENTO</span>
              <div className="share-segmented-control" role="radiogroup" aria-label="Documento">
                {([
                  ['repertoire', 'Repertorio del culto'],
                  ['designations', 'Designación musical'],
                  ['seating', 'Distribución'],
                ] as const).map(([value, label]) => (
                  <button key={value} type="button" role="radio" aria-checked={document === value} className={document === value ? 'is-selected' : ''} onClick={() => setDocument(value)}>
                    {label}
                  </button>
                ))}
              </div>
            </div>
            <div className="share-control-group">
              <span className="share-control-label">DISEÑO</span>
              <div className="share-segmented-control" role="radiogroup" aria-label="Diseño">
                <button type="button" role="radio" aria-checked={template === 'himnodia'} className={template === 'himnodia' ? 'is-selected' : ''} onClick={() => setTemplate('himnodia')}>Verde</button>
                <button type="button" role="radio" aria-checked={template === 'minimal'} className={template === 'minimal' ? 'is-selected' : ''} onClick={() => setTemplate('minimal')}>Claro</button>
                <button type="button" role="radio" aria-checked={template === 'traditional'} className={template === 'traditional' ? 'is-selected' : ''} onClick={() => setTemplate('traditional')}>Tradicional</button>
              </div>
            </div>
            {document !== 'repertoire' && (
              <div className="share-control-group share-names-group">
                <span className="share-control-label">NOMBRES</span>
                <div className="share-segmented-control" role="radiogroup" aria-label="Nombres">
                  <button type="button" role="radio" aria-checked={nameMode === 'short'} className={nameMode === 'short' ? 'is-selected' : ''} onClick={() => setNameMode('short')}>Nomenclaturas</button>
                  <button type="button" role="radio" aria-checked={nameMode === 'full'} className={nameMode === 'full' ? 'is-selected' : ''} onClick={() => setNameMode('full')}>Nombres completos</button>
                </div>
              </div>
            )}
          </div>
          <div className="share-actions-row">
            <button className="secondary" type="button" onClick={() => window.print()}><Printer size={14} /> Imprimir / PDF</button>
            <button className="primary" type="button" onClick={download}><Download size={14} /> Descargar imagen</button>
          </div>
        </div>

        <div className="share-preview-stage">
          {document === 'repertoire' ? <RepertoirePreviewCard event={data.event} items={items} template={template} />
            : document === 'designations' ? <DesignationsPreviewCard event={data.event} items={designationItems} baseAssignments={data.baseAssignments || {}} membersMap={members} nameMode={nameMode} template={template} />
            : <InstrumentalistSeatingPreview event={data.event} members={members} assignments={seatingAssignments} seatCounts={seatingSeatCounts} nameMode={nameMode} template={template} />}
        </div>
        <p className="repertoire-share-help">Vista de solo lectura para músicos. Aquí puedes consultar el repertorio, las designaciones de alabanzas y la distribución de instrumentistas.</p>
      </section>
    </main>
  );
}

export function RepertoirePreviewCard({
  event,
  items,
  template,
}: {
  event: EventDetail;
  items: ProgramItem[];
  template: ShareTemplate;
}) {
  let songIndex = 0;
  if (template === 'traditional') {
    return (
      <div className="repertoire-preview-wrapper">
        <div
          className="repertoire-share-card template-traditional"
          aria-label={`Repertorio tradicional de ${formatDate(event.startsAt)}`}
        >
          <div className="repertoire-share-date">{shareDate(event.startsAt)}</div>
          {items.length === 0 ? (
            <div className="repertoire-share-empty">El repertorio todavía no tiene elementos.</div>
          ) : (
            items.map(item =>
              item.type === 'section' ? (
                <div className="repertoire-share-section" key={programItemKey(item)}>
                  {item.value.title}
                </div>
              ) : (
                <div className={`repertoire-share-song tone-${songIndex++ % 2}`} key={programItemKey(item)}>
                  {item.value.songId ? (
                    <AppLink
                      href={`/?song=db-${item.value.songId}#biblioteca`}
                      className="repertoire-share-song-link"
                      title={`Ver alabanza ${item.value.title}`}
                    >
                      {shareSongLabel(item.value)}
                    </AppLink>
                  ) : (
                    shareSongLabel(item.value)
                  )}
                </div>
              ),
            )
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="repertoire-preview-wrapper">
      <HimnodiaShareCard event={event} items={items} minimal={template === 'minimal'} />
    </div>
  );
}

export function DesignationsPreviewCard({
  event,
  items,
  baseAssignments,
  membersMap,
  nameMode,
  template,
}: {
  event: EventDetail;
  items: DesignationProgramItem[];
  baseAssignments: Record<string, string>;
  membersMap: Map<string, ActiveMember>;
  nameMode: 'short' | 'full';
  template: ShareTemplate;
}) {
  let songIndex = 0;
  const isTraditional = template === 'traditional';

  return (
    <div className="share-preview-scroll-wrapper">
      <div className={`hm-sheet-wrapper${isTraditional ? ' template-traditional' : template === 'minimal' ? ' template-minimal' : ''}`}>
        <div className={`hm-sheet${isTraditional ? ' template-traditional' : ''}${nameMode === 'full' ? ' show-full-names' : ''}`}>
          <div className="hm-sheet-title">
            <strong>DESIGNACIÓN MUSICAL</strong>
            {!isTraditional && <span>{shareDate(event.startsAt)}</span>}
          </div>

          <div className="hm-sheet-grid">
            <div className="hm-sheet-header">
              <div className="hm-left">{isTraditional ? shareDate(event.startsAt) : 'Programa'}</div>
              <div>{isTraditional ? 'PIANO' : 'Piano'}</div>
              <div>{isTraditional ? 'DRUMS' : 'Batería'}</div>
              <div>{isTraditional ? 'BASS' : 'Bajo'}</div>
              <div>{isTraditional ? 'GUITAR' : 'G. eléctrica'}</div>
              <div>{isTraditional ? 'ACOUST' : 'G. acústica'}</div>
              <div>{isTraditional ? 'VOCES' : 'Voces'}</div>
            </div>

            {items.length === 0 ? (
              <div className="hm-sheet-empty">El repertorio todavía no tiene alabanzas asignadas.</div>
            ) : (
              items.map(item => {
                if (item.type === 'section') {
                  return (
                    <div className="hm-sheet-section" key={`sec-${item.id}`}>
                      {item.title}
                    </div>
                  );
                }

                const songData = item.songData;
                const keyLabel = item.musicalKey ? ` (${formatMusicalKey(item.musicalKey)})` : '';
                const fullTitle = `${item.title}${keyLabel}`;
                const instRoles: InstrumentRole[] = [
                  'piano',
                  'drums',
                  'bass',
                  'electric_guitar',
                  'acoustic_guitar',
                ];

                const voiceCount = songData?.voiceCount || 1;
                const voiceCodes: string[] = [];
                const voiceFullNames: string[] = [];

                for (let v = 1; v <= voiceCount; v++) {
                  const uid = songData?.voices[`voice_${v}`];
                  const member = uid ? membersMap.get(uid) : undefined;
                  if (member) {
                    voiceCodes.push(computeMusicalCode(member.firstName, member.lastName, member.musicalCode));
                    voiceFullNames.push(`${member.firstName} ${member.lastName.charAt(0)}.`);
                  }
                }

                const rowToneClass = isTraditional ? ` tone-${songIndex++ % 2}` : '';

                return (
                  <div className={`hm-sheet-row-group${rowToneClass}`} key={`song-${item.id}`}>
                    <div className="hm-left">
                      {songData?.songId ? (
                        <AppLink
                          href={`/?song=db-${songData.songId}#biblioteca`}
                          className="hm-sheet-song-link"
                          title={`Ver alabanza ${item.title}`}
                        >
                          <strong>{fullTitle}</strong>
                        </AppLink>
                      ) : (
                        <strong>{fullTitle}</strong>
                      )}
                    </div>
                    {instRoles.map(inst => {
                      const uid = resolveDesignationInstrumentUserId(songData, baseAssignments, inst);
                      const member = uid ? membersMap.get(uid) : undefined;
                      return (
                        <div key={inst}>
                          {member ? (
                            <>
                              <span className="hm-name-short">
                                {computeMusicalCode(member.firstName, member.lastName, member.musicalCode)}
                              </span>
                              <span className="hm-name-full">
                                {member.firstName} {member.lastName.charAt(0)}.
                              </span>
                            </>
                          ) : (
                            <span className="hm-name-none">—</span>
                          )}
                        </div>
                      );
                    })}
                    <div>
                      {voiceCodes.length > 0 ? (
                        <>
                          <span className="hm-name-short">{voiceCodes.join(' / ')}</span>
                          <span className="hm-name-full">{voiceFullNames.join(' / ')}</span>
                        </>
                      ) : (
                        <span className="hm-name-none">—</span>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
      <p className="share-mobile-scroll-hint">
        <MoveHorizontal size={13} /> Desliza para ver la planilla completa
      </p>
    </div>
  );
}

export function HimnodiaShareCard({ event, items, minimal = false }: { event: EventDetail; items: ProgramItem[]; minimal?: boolean }) {
  let hymnNumber = 0;
  return (
    <div className={`repertoire-share-card template-himnodia${minimal ? ' template-minimal' : ''}`} aria-label={`Repertorio Himnodia IBGI de ${formatDate(event.startsAt)}`}>
      <header className="himnodia-share-brand">
        <div className="brand-badge">
          <img src="/brand/ibgi.svg" alt="IBGI" />
        </div>
        <div>
          <b>HIMNODIA IBGI</b>
          <span>REPERTORIO CONGREGACIONAL</span>
        </div>
        <time>{shareDate(event.startsAt)}</time>
      </header>
      <div className="himnodia-share-title">
        <span>{kindLabel(event.kind).toUpperCase()}</span>
        <h2>{event.title}</h2>
        <p>
          <CalendarDays size={13} />
          {formatDate(event.startsAt)} · {formatRange(event)}
        </p>
      </div>
      <div className="himnodia-share-program">
        {items.length === 0 ? (
          <div className="repertoire-share-empty">El repertorio todavía no tiene elementos.</div>
        ) : (
          items.map(item =>
            item.type === 'section' ? (
              <div className="himnodia-share-section" key={programItemKey(item)}>
                <span>SECCIÓN</span>
                <b>{item.value.title}</b>
              </div>
            ) : (
              <div className="himnodia-share-song" key={programItemKey(item)}>
                <span>{String(++hymnNumber).padStart(2, '0')}</span>
                <div>
                  {item.value.songId ? (
                    <AppLink
                      href={`/?song=db-${item.value.songId}#biblioteca`}
                      className="himnodia-share-song-link"
                      title={`Ver alabanza ${item.value.title}`}
                    >
                      <b>{item.value.title}</b>
                    </AppLink>
                  ) : (
                    <b>{item.value.title}</b>
                  )}
                  <small>{item.value.instrumentation || 'Instrumentistas'}</small>
                </div>
                <em>{item.value.musicalKey ? formatMusicalKey(item.value.musicalKey) : '—'}</em>
              </div>
            ),
          )
        )}
      </div>
      <footer>HIMNODIA IBGI · PLANIFICACIÓN MUSICAL</footer>
    </div>
  );
}
