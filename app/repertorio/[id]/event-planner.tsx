'use client';

import {
  ArrowLeft,
  CalendarCheck,
  CalendarDays,
  ClipboardPaste,
  Copy,
  Download,
  ExternalLink,
  FileText,
  GripVertical,
  Hash,
  LayoutGrid,
  MoveHorizontal,
  Music2,
  Pencil,
  Plus,
  Printer,
  Save,
  Send,
  ShieldCheck,
  Trash2,
  Type,
  Users,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { jsonString, readJsonRecord } from '../../../lib/http-json';
import { musicalKeyName } from '../../../lib/musical-keys';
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

type EventDetail = {
  id: number;
  kind: 'service' | 'conference' | 'rehearsal';
  title: string;
  startsAt: string;
  endsAt: string | null;
  allDay: boolean;
  location: string;
  status: 'draft' | 'published' | 'cancelled' | 'completed';
  assignmentMode?: 'fixed' | 'song';
};

type Section = { id: number; kind: string; title: string; startsAt: string | null; position: number };

type EventSong = {
  id: number;
  sectionId: number | null;
  songId: number;
  title: string;
  authors: string[];
  instrumentation: string;
  musicalKey: string;
  notes: string;
  position: number;
  voiceCount?: number;
  overrideInstruments?: boolean;
  voices?: Record<string, string>;
  instruments?: Record<string, string>;
};

type AvailableSong = {
  id: number;
  title: string;
  authors: string[];
  musicalKey: string;
  lastEventAt: string | null;
  lastEventKind: 'service' | 'conference' | null;
};

type PlannerPayload = {
  canEdit: boolean;
  event: EventDetail;
  baseAssignments?: Record<string, string>;
  seatingAssignments?: SeatingAssignment[];
  sections: Section[];
  songs: EventSong[];
  activeMembers?: ActiveMember[];
  availableSongs: AvailableSong[];
};

type ProgramItem =
  | { type: 'section'; position: number; id: number; value: Section }
  | { type: 'song'; position: number; id: number; value: EventSong };

type PlannerTab = 'program' | 'designations' | 'seating' | 'share';
type ShareTemplate = 'himnodia' | 'traditional';

const sectionPresets = [
  ['welcome', 'Bienvenida y oración'],
  ['prayer', 'Oración'],
  ['locution', 'Locución'],
  ['scripture', 'Lectura bíblica'],
  ['sermon', 'Sermón'],
  ['offering', 'Ofrenda'],
  ['closing', 'Oración pastoral y cierre'],
  ['session', 'Sesión'],
  ['custom', 'Sección personalizada'],
] as const;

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
      setData(payload);

      if (!designationsInitializedRef.current) {
        setAssignmentMode(payload.event.assignmentMode || 'fixed');
        setBaseAssignments(payload.baseAssignments || {});
      }
      if (!seatingInitializedRef.current) {
        const loadedSeating = payload.seatingAssignments || [];
        setSeatingAssignments(loadedSeating);
        setSeatingSeatCounts(seatingCountsFromAssignments(
          loadedSeating,
          seatingLimitsFromMembers(payload.activeMembers || []),
        ));
        seatingInitializedRef.current = true;
      }

      setSongDesignations(prev => {
        const next: typeof prev = {};
        for (const song of payload.songs) {
          if (designationsInitializedRef.current && prev[song.id]) {
            next[song.id] = prev[song.id];
          } else {
            next[song.id] = {
              voiceCount: song.voiceCount ?? DEFAULT_VOICE_COUNT,
              overrideInstruments: Boolean(song.overrideInstruments),
              voices: song.voices || {},
              instruments: song.instruments || {},
            };
          }
        }
        return next;
      });
      designationsInitializedRef.current = true;

      if (payload.songs.length > 0) {
        setSelectedDesignationSongId(prev => (prev && payload.songs.some(s => s.id === prev) ? prev : payload.songs[0].id));
      }
    } catch (reason) {
      setError(reason instanceof Error? reason.message : 'No pudimos cargar la actividad.');
    } finally {
      setLoading(false);
    }
  }, [eventId]);

  useEffect(() => {
    const timer = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(timer);
  }, [load]);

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
    const query = normalize(songQuery);
    if (!query) return [];
    return (data?.availableSongs ?? [])
      .filter(song => normalize(`${song.title} ${song.authors.join(' ')}`).includes(query))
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
      await load();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'No pudimos añadir la sección.');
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

  const changeStatus = async (action: 'publish' | 'draft') => {
    setBusy(true);
    setError('');
    try {
      const response = await fetch(`/api/repertoire/${eventId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action }),
      });
      const body = await readJsonRecord(response);
      if (!response.ok) throw new Error(jsonString(body.error) || 'No pudimos cambiar el estado.');
      if (action === 'publish' && data) {
        router.push(`/repertorio?date=${eventDateKey(data.event.startsAt)}&published=${eventId}`);
        return;
      }
      setNotice(jsonString(body.message) || 'Estado actualizado.');
      await load();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'No pudimos cambiar el estado.');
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

  const saveAllAndExit = async () => {
    setBusy(true);
    setError('');
    try {
      const payload = {
        assignmentMode,
        baseAssignments: Object.entries(baseAssignments).map(([role, userId]) => ({ role, userId })),
        songDesignations: Object.entries(songDesignations).map(([idStr, desig]) => ({
          eventSongId: Number(idStr),
          voiceCount: desig.voiceCount,
          overrideInstruments: desig.overrideInstruments,
          voices: desig.voices,
          instruments: desig.instruments,
        })),
        seatingAssignments,
      };

      const response = await fetch(`/api/repertoire/${eventId}/designations`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const body = await readJsonRecord(response);
      if (!response.ok) throw new Error(jsonString(body.error) || 'No pudimos guardar los cambios.');

      router.push(`/repertorio?date=${eventDateKey(data!.event.startsAt)}&saved=${eventId}`);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'No pudimos guardar los cambios.');
      setBusy(false);
    }
  };

  const handleSelectSongForDesignation = (songId: number) => {
    setSelectedDesignationSongId(songId);
    if (voiceDesignerRef.current) {
      voiceDesignerRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const handleUpdateSongVoicesCount = (songId: number, count: number) => {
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

  const effectiveSongInstruments = (designation: NonNullable<typeof currentSongDesignation>) => ({
    ...baseAssignments,
    ...designation.instruments,
  });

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
    return <RepertoireViewer event={data.event} items={programItems} />;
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
        instruments: usesSongInstruments ? { ...baseAssignments, ...instruments } : {},
      },
    };
  });

  return (
    <main className="planner-shell">
      {/* Top Header */}
      <header className="planner-header">
        <AppLink href="/repertorio" className="planner-back">
          <ArrowLeft size={16} /> Calendario
        </AppLink>
        <div>
          <p className="eyebrow">{kindLabel(data.event.kind).toUpperCase()}</p>
          <h1>{data.event.title}</h1>
          <p>
            <CalendarDays size={13} />
            {formatDate(data.event.startsAt)} · {formatRange(data.event)}
            {data.event.location ? ` · ${data.event.location}` : ''}
          </p>
        </div>
        <div className="planner-header-actions">
          <span className={`repertoire-status status-${data.event.status}`}>{statusLabel(data.event.status)}</span>
          {canEdit && (
            <>
              <button className="primary" disabled={busy} onClick={() => void saveAllAndExit()}>
                <Save size={14} /> Guardar nuevos cambios
              </button>
              {data.event.status === 'draft' ? (
                <button className="secondary" disabled={busy} onClick={() => void changeStatus('publish')}>
                  <Send size={14} /> Publicar
                </button>
              ) : data.event.status === 'published' ? (
                <button className="secondary" disabled={busy} onClick={() => void changeStatus('draft')}>
                  Volver a borrador
                </button>
              ) : null}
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
            <span className="planner-step-title">Programa</span>
          </button>
          <span className="planner-step-line" aria-hidden="true" />
          <button
            className={`planner-step-btn${activeTab === 'designations' ? ' is-active' : ''}${isStepCompleted('designations') ? ' is-completed' : ''}`}
            type="button"
            onClick={() => setActiveTab('designations')}
          >
            <span className="planner-step-badge">2</span>
            <span className="planner-step-title">Designaciones</span>
          </button>
          <span className="planner-step-line" aria-hidden="true" />
          <button
            className={`planner-step-btn${activeTab === 'seating' ? ' is-active' : ''}${isStepCompleted('seating') ? ' is-completed' : ''}`}
            type="button"
            onClick={() => setActiveTab('seating')}
          >
            <span className="planner-step-badge">3</span>
            <span className="planner-step-title">Distribución</span>
          </button>
          <span className="planner-step-line" aria-hidden="true" />
          <button
            className={`planner-step-btn${activeTab === 'share' ? ' is-active' : ''}${isStepCompleted('share') ? ' is-completed' : ''}`}
            type="button"
            onClick={() => setActiveTab('share')}
          >
            <span className="planner-step-badge">4</span>
            <span className="planner-step-title">Vista para compartir</span>
          </button>
        </div>
      </nav>

      {notice && (
        <div className="repertoire-notice" role="status">
          {notice}
          <button onClick={() => setNotice('')}>×</button>
        </div>
      )}
      {error && (
        <div className="repertoire-error" role="alert">
          {error}
          <button onClick={() => setError('')}>Cerrar</button>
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
                <section>
                  <p className="eyebrow">PASO 1</p>
                  <h2>Añadir sección</h2>
                  <form onSubmit={addSection}>
                    <label>
                      <span>Tipo de sección</span>
                      <select
                        value={sectionKind}
                        onChange={event => {
                          setSectionKind(event.target.value);
                          const preset = sectionPresets.find(item => item[0] === event.target.value);
                          if (preset) setSectionTitle(preset[1]);
                        }}
                      >
                        {sectionPresets.map(preset => (
                          <option key={preset[0]} value={preset[0]}>
                            {preset[1]}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label>
                      <span>Nombre visible</span>
                      <input
                        value={sectionTitle}
                        maxLength={100}
                        onChange={event => setSectionTitle(event.target.value)}
                      />
                    </label>
                    <button className="secondary" disabled={busy}>
                      <Plus size={14} /> Añadir sección
                    </button>
                  </form>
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
                              selectedSongData.lastEventKind === 'conference' ? 'una conferencia' : 'un culto'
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
              {activeMembersList.length === 1 ? 'integrante activo disponible' : 'integrantes activos disponibles'}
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
                <h3>1. ¿Cómo se asignarán los instrumentistas?</h3>
                <p>Esta decisión puede cambiarse mientras la designación siga en borrador</p>
              </div>
            </div>

            <div className="hm-team-mode" role="radiogroup" aria-label="Forma de asignar instrumentistas">
              <label className={`hm-team-choice${assignmentMode === 'fixed' ? ' is-selected' : ''}`}>
                <input
                  type="radio"
                  name="team-mode"
                  value="fixed"
                  checked={assignmentMode === 'fixed'}
                  disabled={!canEdit}
                  onChange={() => setAssignmentMode('fixed')}
                />
                <span>
                  <strong>Mismos músicos en todo el servicio</strong>
                  <span>La opción habitual. Se elige un equipo base y se aplica a todas las alabanzas.</span>
                </span>
              </label>
              <label className={`hm-team-choice${assignmentMode === 'song' ? ' is-selected' : ''}`}>
                <input
                  type="radio"
                  name="team-mode"
                  value="song"
                  checked={assignmentMode === 'song'}
                  disabled={!canEdit}
                  onChange={() => setAssignmentMode('song')}
                />
                <span>
                  <strong>Designar músicos alabanza por alabanza</strong>
                  <span>Para servicios especiales donde cambian uno o más instrumentistas.</span>
                </span>
              </label>
            </div>

            <div className="hm-base-subhead">
              <strong>
                {assignmentMode === 'song' ? 'Equipo instrumental de referencia' : 'Equipo instrumental base'}
              </strong>
              <span>
                {assignmentMode === 'song'
                  ? 'Podrás cambiarlo al designar cada alabanza'
                  : 'Se aplicará automáticamente a todas las alabanzas'}
              </span>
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
                        }}
                      >
                        <option value="">Sin asignar</option>
                        {getEligibleMembersForInstrument(activeMembersList, inst.id, assignedUserId).map(m => (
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

            {/* Aside: Asignador de Voces e Instrumentos de la Alabanza */}
            {selectedSongForDesignation && currentSongDesignation && (
              <aside className="hm-side" ref={voiceDesignerRef} id="hm-voice-designer">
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
                          {getEligibleMembersForVoice(activeMembersList, assignedUserId, otherAssignedIds).map(m => (
                            <option key={m.id} value={m.id}>
                              {memberDisplayName(m)}
                            </option>
                          ))}
                        </select>
                      </label>
                    );
                  })}
                </div>

                {/* Excepción de Instrumentistas */}
                <div className="hm-instrument-exception">
                  <label className="hm-check">
                    <input
                      type="checkbox"
                      id="hm-change-instruments"
                      checked={currentSongDesignation.overrideInstruments || assignmentMode === 'song'}
                      disabled={!canEdit || assignmentMode === 'song'}
                      onChange={e =>
                        handleToggleSongInstrumentOverride(selectedSongForDesignation.id, e.target.checked)
                      }
                    />
                    <span>
                      <strong>
                        {assignmentMode === 'song'
                          ? 'Instrumentistas de esta alabanza'
                          : 'Cambiar instrumentistas solo en esta alabanza'}
                      </strong>
                    </span>
                  </label>
                  <p id="hm-instrument-help">
                    {assignmentMode === 'song'
                      ? 'Asigna los músicos de esta alabanza; puedes repetir el equipo anterior.'
                      : 'El equipo base seguirá igual en las demás alabanzas.'}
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
                        const assignedUserId =
                          currentSongDesignation.instruments[inst.id] ?? baseAssignments[inst.id] ?? '';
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
                              {getEligibleMembersForInstrument(activeMembersList, inst.id, assignedUserId).map(m => (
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
          onChange={setSeatingAssignments}
          onSeatCountsChange={setSeatingSeatCounts}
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
                    <ShieldCheck size={15} />
                    <span>Himnodia IBGI</span>
                  </button>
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
                <div className="share-control-group">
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
        <b>{song.title}</b>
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
        >
          <ExternalLink size={14} />
        </AppLink>
      )}
      {canEdit && (
        <button className="planner-remove-song" aria-label={`Retirar ${song.title}`} onClick={onRemove}>
          <Trash2 size={14} />
        </button>
      )}
    </div>
  );
}

function kindLabel(value: EventDetail['kind']) {
  return value === 'service' ? 'Culto' : value === 'conference' ? 'Conferencia' : 'Ensayo';
}

function statusLabel(value: EventDetail['status']) {
  return value === 'draft' ? 'Borrador' : value === 'published' ? 'Publicado' : value === 'cancelled' ? 'Cancelado' : 'Realizado';
}

function formatDate(value: string) {
  const date = new Date(value);
  const text = new Intl.DateTimeFormat('es-CL', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
    .format(date)
    .replace(',', '');
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function formatDayMonth(value: string) {
  const date = new Date(value);
  return new Intl.DateTimeFormat('es-CL', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })
    .format(date)
    .replace(',', '');
}

function formatRange(event: EventDetail) {
  if (event.allDay) return 'Todo el día';
  const time = (val: string) =>
    new Intl.DateTimeFormat('es-CL', { hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date(val));
  return event.endsAt ? `${time(event.startsAt)}–${time(event.endsAt)} hrs` : `${time(event.startsAt)} hrs`;
}

function normalize(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('es')
    .trim();
}

function formatMusicalKey(value: string) {
  const latin = musicalKeyName(value);
  return latin === value ? value : `${value}/${latin}`;
}

function formatHistoryDate(value: string) {
  return new Intl.DateTimeFormat('es-CL', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
    .format(new Date(value))
    .replace(',', '');
}

function programItemKey(item: ProgramItem) {
  return `${item.type}:${item.id}`;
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

function shareSongLabel(song: EventSong) {
  return `${song.title}${song.musicalKey ? ` (${formatMusicalKey(song.musicalKey)})` : ''}`;
}

export function RepertoireViewer({ event, items }: { event: EventDetail; items: ProgramItem[] }) {
  const [template, setTemplate] = useState<ShareTemplate>('himnodia');
  return (
    <main className="repertoire-viewer-shell">
      <header className="repertoire-viewer-header">
        <AppLink href={`/repertorio?date=${eventDateKey(event.startsAt)}`} className="planner-back">
          <ArrowLeft size={16} /> Volver al calendario
        </AppLink>
        <div>
          <p className="eyebrow">REPERTORIO PUBLICADO</p>
          <h1>{event.title}</h1>
          <p>
            <CalendarDays size={13} />
            {formatDate(event.startsAt)} · {formatRange(event)}
          </p>
        </div>
      </header>
      <section className="repertoire-share-stage" style={{ padding: '20px 24px 40px' }}>
        <div className="repertoire-template-switch" role="tablist" aria-label="Modelo de presentación">
          <button
            type="button"
            role="tab"
            aria-selected={template === 'himnodia'}
            onClick={() => setTemplate('himnodia')}
          >
            Himnodia IBGI
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={template === 'traditional'}
            onClick={() => setTemplate('traditional')}
          >
            Tradicional
          </button>
        </div>

        <div style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
          <button
            className="secondary"
            style={{ minHeight: '36px', display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '0 12px' }}
            onClick={() => window.print()}
          >
            <Printer size={14} /> Imprimir / PDF
          </button>
          <button
            className="primary"
            style={{ minHeight: '36px', display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '0 12px' }}
            onClick={() => void downloadRepertoireImage(event, items, template)}
          >
            <Download size={14} /> Descargar imagen
          </button>
        </div>

        <RepertoirePreviewCard event={event} items={items} template={template} />
        <p className="repertoire-share-help">
          Esta presentación es la versión de lectura del orden del culto. Puedes imprimirla, guardarla como PDF o descargarla como imagen.
        </p>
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
                  {shareSongLabel(item.value)}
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
      <HimnodiaShareCard event={event} items={items} />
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
      <div className={`hm-sheet-wrapper${isTraditional ? ' template-traditional' : ''}`}>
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
                      <strong>{fullTitle}</strong>
                    </div>
                    {instRoles.map(inst => {
                      const uid =
                        songData?.overrideInstruments && songData.instruments[inst]
                          ? songData.instruments[inst]
                          : baseAssignments[inst];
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

export function HimnodiaShareCard({ event, items }: { event: EventDetail; items: ProgramItem[] }) {
  let hymnNumber = 0;
  return (
    <div className="repertoire-share-card template-himnodia" aria-label={`Repertorio Himnodia IBGI de ${formatDate(event.startsAt)}`}>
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
                  <b>{item.value.title}</b>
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

async function downloadRepertoireImage(event: EventDetail, items: ProgramItem[], template: ShareTemplate) {
  const canvas = template === 'traditional' ? renderTraditionalImage(event, items) : await renderHimnodiaImage(event, items);
  await saveCanvas(canvas, `repertorio-${template}-${eventDateKey(event.startsAt)}.png`);
}

function renderTraditionalImage(event: EventDetail, items: ProgramItem[]) {
  const width = 1000,
    margin = 44,
    headerHeight = 92,
    rowHeight = 52,
    emptyHeight = 82,
    contentRows = Math.max(items.length, 1),
    height = margin * 2 + headerHeight + (items.length ? contentRows * rowHeight : emptyHeight);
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
  let y = margin + headerHeight,
    songIndex = 0;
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

async function renderHimnodiaImage(event: EventDetail, items: ProgramItem[]) {
  const width = 1000,
    margin = 40,
    brandHeight = 74,
    titleHeight = 76,
    sectionHeight = 42,
    songHeight = 52,
    footerHeight = 40,
    programHeight = items.length ? items.reduce((total, item) => total + (item.type === 'section' ? sectionHeight : songHeight), 0) : 76,
    height = margin * 2 + brandHeight + titleHeight + programHeight + footerHeight;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (!context) return;

  // Outer background
  context.fillStyle = '#f3f1ea';
  context.fillRect(0, 0, width, height);

  // Card container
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

  // Brand Header
  context.fillStyle = '#35442f';
  context.fillRect(margin, margin, width - margin * 2, brandHeight);

  const logo = await loadCanvasImage('/brand/ibgi.svg');
  if (logo) {
    context.fillStyle = '#ffffff';
    context.beginPath();
    context.roundRect(margin + 24, margin + 14, 100, 46, 8);
    context.fill();
    context.drawImage(logo, margin + 30, margin + 21, 88, 32);
  } else {
    context.fillStyle = '#fff';
    context.font = '700 24px Georgia, serif';
    context.textAlign = 'left';
    context.fillText('IBGI', margin + 25, margin + 46);
  }

  context.fillStyle = '#ffffff';
  context.textAlign = 'left';
  context.textBaseline = 'alphabetic';
  context.font = '700 18px Georgia, serif';
  context.fillText('HIMNODIA IBGI', margin + 142, margin + 36);

  context.fillStyle = '#d0d8c8';
  context.font = '750 9px Arial, sans-serif';
  context.fillText('REPERTORIO CONGREGACIONAL', margin + 142, margin + 54);

  context.textAlign = 'right';
  context.fillStyle = '#ffffff';
  context.font = '750 14px Arial, sans-serif';
  context.fillText(shareDate(event.startsAt), width - margin - 26, margin + 44);

  // Title Box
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
        context.fillStyle = '#ecefe6';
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

        context.fillStyle = '#273123';
        context.font = '800 12.5px Arial, sans-serif';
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

        // Song Number
        context.fillStyle = '#747f6d';
        context.textAlign = 'left';
        context.font = '700 13px Arial, sans-serif';
        context.fillText(String(hymnNumber).padStart(2, '0'), margin + 26, y + 30);

        // Song Title
        drawLeftText(context, item.value.title, margin + 68, y + 23, 16, 700, width - margin * 2 - 200, 'Georgia, serif');

        // Subtitle
        context.fillStyle = '#889281';
        context.font = '500 10.5px Arial, sans-serif';
        context.fillText(item.value.instrumentation || 'Instrumentistas', margin + 68, y + 42);

        // Key Pill
        const keyLabel = item.value.musicalKey ? formatMusicalKey(item.value.musicalKey) : '—';
        const pillWidth = 62;
        const pillHeight = 26;
        const pillX = width - margin - 26 - pillWidth;
        const pillY = y + (songHeight - pillHeight) / 2;

        context.fillStyle = '#e9ede4';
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

  // Footer
  context.fillStyle = '#35442f';
  context.fillRect(margin, y, width - margin * 2, footerHeight);

  context.fillStyle = '#ffffff';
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
