export type SongAuditChange = {
  field: SongAuditField;
  kind: 'value' | 'content';
  before?: string | number | boolean | null;
  after?: string | number | boolean | null;
};

export type SongAuditField =
  | 'title'
  | 'originalTitle'
  | 'year'
  | 'authors'
  | 'translator'
  | 'category'
  | 'themes'
  | 'history'
  | 'directorNotes'
  | 'requiresAttention'
  | 'instrumentation'
  | 'scripture'
  | 'musicalKey'
  | 'timeSignature'
  | 'bpm'
  | 'lyrics'
  | 'youtubeUrl'
  | 'researchSources';

type SongAuditSnapshot = {
  title: string;
  originalTitle: string | null;
  year: string | number | null;
  authors: string;
  translator: string | null;
  category: string;
  themes: string;
  history: string;
  directorNotes: string;
  requiresAttention: boolean;
  instrumentation: string;
  scripture: string;
  musicalKey: string;
  timeSignature: string;
  bpm: number | null;
  lyrics: string;
  youtubeUrl: string | null;
  researchSources: string;
};

const contentFields = new Set<SongAuditField>(['history', 'directorNotes', 'lyrics', 'youtubeUrl', 'researchSources']);
const fields: SongAuditField[] = ['title', 'originalTitle', 'year', 'authors', 'translator', 'category', 'themes', 'history', 'directorNotes', 'requiresAttention', 'instrumentation', 'scripture', 'musicalKey', 'timeSignature', 'bpm', 'lyrics', 'youtubeUrl', 'researchSources'];

export function buildSongAuditChanges(before: SongAuditSnapshot, after: SongAuditSnapshot): SongAuditChange[] {
  return fields.flatMap<SongAuditChange>(field => {
    const previous = normalized(before[field]);
    const next = normalized(after[field]);
    if (previous === next) return [];
    if (contentFields.has(field)) return [{ field, kind: 'content' as const, before: presence(previous), after: presence(next) }];
    return [{ field, kind: 'value' as const, before: displayable(previous), after: displayable(next) }];
  });
}

export function researchSourcesFingerprint(sources: Array<{ title: string; publisher?: string | null; url: string; supports: string; notes?: string | null }>) {
  return JSON.stringify(sources.map(source => ({
    title: source.title.trim(),
    publisher: source.publisher?.trim() ?? '',
    url: source.url.trim(),
    supports: source.supports.trim(),
    notes: source.notes?.trim() ?? '',
  })).sort((left, right) => left.url.localeCompare(right.url)));
}

function normalized(value: SongAuditSnapshot[SongAuditField]) {
  return typeof value === 'string' ? value.trim().replace(/\r\n/g, '\n') : value;
}

function presence(value: SongAuditSnapshot[SongAuditField]) {
  return value === null || value === '' ? null : true;
}

function displayable(value: SongAuditSnapshot[SongAuditField]) {
  if (typeof value === 'string') return value.slice(0, 300);
  return value;
}
