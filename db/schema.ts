import { EVENT_KINDS } from '../lib/event-kinds';
import { sql } from 'drizzle-orm';
import { check, index, integer, primaryKey, sqliteTable, text, uniqueIndex } from 'drizzle-orm/sqlite-core';
export const users=sqliteTable('users',{
  id:text('id').primaryKey(),
  authSubject:text('auth_subject'),
  email:text('email').notNull(),
  firstName:text('first_name').notNull(),
  lastName:text('last_name').notNull(),
  age:integer('age'),
  birthDate:text('birth_date'),
  musicalCode:text('musical_code'),
  instruments:text('instruments'),
  status:text('status',{enum:['active','invited','suspended']}).notNull().default('invited'),
  musicalStatus:text('musical_status',{enum:['active','inactive','historical']}).notNull().default('active'),
  role:text('role',{enum:['admin','coordinator','musician','leader','viewer']}).notNull().default('musician'),
  createdAt:integer('created_at',{mode:'timestamp'}).notNull(),
  lastLoginAt:integer('last_login_at',{mode:'timestamp'})
},t=>[uniqueIndex('idx_users_email').on(t.email),uniqueIndex('idx_users_auth_subject').on(t.authSubject),uniqueIndex('idx_users_musical_code').on(sql`lower(trim(${t.musicalCode}))`)]);
export const songs=sqliteTable('songs',{id:integer('id').primaryKey({autoIncrement:true}),title:text('title').notNull(),originalTitle:text('original_title'),yearWritten:integer('year_written'),yearLabel:text('year_label'),author:text('author').notNull(),translator:text('translator'),category:text('category',{enum:['hymn','praise','worship','exaltation']}).notNull(),theme:text('theme'),history:text('history'),directorNotes:text('director_notes'),requiresAttention:integer('requires_attention',{mode:'boolean'}).notNull().default(false),instrumentation:text('instrumentation'),scripture:text('scripture'),musicalKey:text('musical_key'),timeSignature:text('time_signature'),bpm:integer('bpm'),lyrics:text('lyrics').notNull(),youtubeUrl:text('youtube_url'),published:integer('published',{mode:'boolean'}).notNull().default(false),createdBy:text('created_by').references(()=>users.id),createdAt:integer('created_at',{mode:'timestamp'}).notNull(),updatedBy:text('updated_by').references(()=>users.id),updatedAt:integer('updated_at',{mode:'timestamp'}),archivedBy:text('archived_by').references(()=>users.id),archivedAt:integer('archived_at',{mode:'timestamp'}),archiveReason:text('archive_reason'),deletedBy:text('deleted_by').references(()=>users.id),deletedAt:integer('deleted_at',{mode:'timestamp'})},table=>[index('idx_songs_archived_at_created_at').on(table.archivedAt,table.createdAt),index('idx_songs_active_title').on(table.published,table.archivedAt,table.deletedAt,table.title,table.id)]);
export const appMeta=sqliteTable('app_meta',{key:text('key').primaryKey(),value:text('value').notNull()});
export const contributors=sqliteTable('contributors',{id:integer('id').primaryKey({autoIncrement:true}),name:text('name').notNull(),displayName:text('display_name'),notes:text('notes')},t=>[uniqueIndex('idx_contributors_name').on(t.name)]);
export const songContributors=sqliteTable('song_contributors',{songId:integer('song_id').notNull().references(()=>songs.id,{onDelete:'cascade'}),contributorId:integer('contributor_id').notNull().references(()=>contributors.id,{onDelete:'cascade'}),role:text('role',{enum:['author','translator','composer','arranger']}).notNull(),position:integer('position').notNull().default(0)},t=>[primaryKey({columns:[t.songId,t.contributorId,t.role]})]);
export const themes=sqliteTable('themes',{id:integer('id').primaryKey({autoIncrement:true}),name:text('name').notNull(),slug:text('slug').notNull()},t=>[uniqueIndex('idx_themes_name').on(t.name),uniqueIndex('idx_themes_slug').on(t.slug)]);
export const songThemes=sqliteTable('song_themes',{songId:integer('song_id').notNull().references(()=>songs.id,{onDelete:'cascade'}),themeId:integer('theme_id').notNull().references(()=>themes.id,{onDelete:'cascade'})},t=>[primaryKey({columns:[t.songId,t.themeId]})]);
export const resources=sqliteTable('resources',{id:integer('id').primaryKey({autoIncrement:true}),songId:integer('song_id').notNull().references(()=>songs.id,{onDelete:'cascade'}),kind:text('kind',{enum:['score','chords','audio','video']}).notNull(),label:text('label').notNull(),visibility:text('visibility',{enum:['public','private']}).notNull().default('private'),objectKey:text('object_key'),externalUrl:text('external_url'),mimeType:text('mime_type'),createdAt:integer('created_at',{mode:'timestamp'}).notNull()});
export const songResearchSources=sqliteTable('song_research_sources',{id:integer('id').primaryKey({autoIncrement:true}),songId:integer('song_id').notNull().references(()=>songs.id,{onDelete:'cascade'}),title:text('title').notNull(),publisher:text('publisher'),url:text('url').notNull(),supports:text('supports').notNull(),notes:text('notes'),accessedAt:integer('accessed_at',{mode:'timestamp'}).notNull(),createdAt:integer('created_at',{mode:'timestamp'}).notNull()},table=>[index('idx_song_research_sources_song_id').on(table.songId)]);
export const auditLog=sqliteTable('audit_log',{id:integer('id').primaryKey({autoIncrement:true}),actorId:text('actor_id').references(()=>users.id),action:text('action').notNull(),entityType:text('entity_type').notNull(),entityId:text('entity_id'),details:text('details'),createdAt:integer('created_at',{mode:'timestamp'}).notNull()},table=>[
  index('idx_audit_log_created_at').on(table.createdAt),
  index('idx_audit_log_actor_created_at').on(table.actorId,table.createdAt),
  index('idx_audit_log_action_created_at').on(table.action,table.createdAt),
  index('idx_audit_log_entity').on(table.entityType,table.entityId),
]);

export const ministryEvents=sqliteTable('ministry_events',{
  id:integer('id').primaryKey({autoIncrement:true}),
  kind:text('kind',{enum:EVENT_KINDS}).notNull(),
  title:text('title').notNull(),
  startsAt:integer('starts_at',{mode:'timestamp'}).notNull(),
  endsAt:integer('ends_at',{mode:'timestamp'}),
  allDay:integer('all_day',{mode:'boolean'}).notNull().default(false),
  location:text('location'),
  status:text('status',{enum:['draft','published','cancelled','completed']}).notNull().default('draft'),
  assignmentMode:text('assignment_mode',{enum:['fixed','song']}).notNull().default('fixed'),
  notes:text('notes'),
  inviteAll:integer('invite_all',{mode:'boolean'}).notNull().default(false),
  isHistoricalRecord:integer('is_historical_record',{mode:'boolean'}).notNull().default(false),
  createdBy:text('created_by').notNull().references(()=>users.id),
  createdAt:integer('created_at',{mode:'timestamp'}).notNull(),
  updatedBy:text('updated_by').references(()=>users.id),
  updatedAt:integer('updated_at',{mode:'timestamp'}),
  publishedBy:text('published_by').references(()=>users.id),
  publishedAt:integer('published_at',{mode:'timestamp'}),
},table=>[
  index('idx_ministry_events_starts_at').on(table.startsAt),
  index('idx_ministry_events_status_starts_at').on(table.status,table.startsAt),
]);

export const eventSections=sqliteTable('event_sections',{
  id:integer('id').primaryKey({autoIncrement:true}),
  eventId:integer('event_id').notNull().references(()=>ministryEvents.id,{onDelete:'cascade'}),
  kind:text('kind',{enum:['welcome','prayer','locution','scripture','sermon','offering','closing','session','custom']}).notNull().default('custom'),
  title:text('title').notNull(),
  startsAt:integer('starts_at',{mode:'timestamp'}),
  position:integer('position').notNull().default(0),
},table=>[index('idx_event_sections_event_position').on(table.eventId,table.position)]);

export const eventSectionPresets=sqliteTable('event_section_presets',{
  id:integer('id').primaryKey({autoIncrement:true}),
  slot:integer('slot').notNull(),
  name:text('name').notNull(),
  createdBy:text('created_by').notNull().references(()=>users.id,{onDelete:'restrict'}),
  createdAt:integer('created_at',{mode:'timestamp'}).notNull(),
  updatedBy:text('updated_by').references(()=>users.id,{onDelete:'restrict'}),
  updatedAt:integer('updated_at',{mode:'timestamp'}),
},table=>[
  uniqueIndex('idx_event_section_presets_slot').on(table.slot),
  uniqueIndex('idx_event_section_presets_name').on(sql`lower(trim(${table.name}))`),
  check('chk_event_section_presets_slot',sql`${table.slot} BETWEEN 1 AND 5`),
]);

export const eventSectionPresetItems=sqliteTable('event_section_preset_items',{
  presetId:integer('preset_id').notNull().references(()=>eventSectionPresets.id,{onDelete:'cascade'}),
  position:integer('position').notNull(),
  kind:text('kind',{enum:['welcome','prayer','locution','scripture','sermon','offering','closing','session','custom']}).notNull().default('custom'),
  title:text('title').notNull(),
},table=>[
  primaryKey({columns:[table.presetId,table.position]}),
  check('chk_event_section_preset_items_position',sql`${table.position} BETWEEN 0 AND 19`),
]);

export const eventSongs=sqliteTable('event_songs',{
  id:integer('id').primaryKey({autoIncrement:true}),
  eventId:integer('event_id').notNull().references(()=>ministryEvents.id,{onDelete:'cascade'}),
  sectionId:integer('section_id').references(()=>eventSections.id,{onDelete:'cascade'}),
  songId:integer('song_id').notNull().references(()=>songs.id,{onDelete:'restrict'}),
  targetEventId:integer('target_event_id').references(()=>ministryEvents.id,{onDelete:'set null'}),
  notes:text('notes'),
  position:integer('position').notNull().default(0),
},table=>[
  index('idx_event_songs_event_position').on(table.eventId,table.position),
  index('idx_event_songs_section_position').on(table.sectionId,table.position),
  index('idx_event_songs_song_id').on(table.songId),
]);

export const eventAssignments=sqliteTable('event_assignments',{
  eventId:integer('event_id').notNull().references(()=>ministryEvents.id,{onDelete:'cascade'}),
  userId:text('user_id').notNull().references(()=>users.id,{onDelete:'restrict'}),
  role:text('role',{enum:['piano','drums','bass','electric_guitar','acoustic_guitar','vocals','brass','mandolin','other']}).notNull(),
  notes:text('notes'),
  position:integer('position').notNull().default(0),
},table=>[
  primaryKey({columns:[table.eventId,table.userId,table.role]}),
  index('idx_event_assignments_user_id').on(table.userId),
]);

export const eventSongAssignments=sqliteTable('event_song_assignments',{
  id:integer('id').primaryKey({autoIncrement:true}),
  eventSongId:integer('event_song_id').notNull().references(()=>eventSongs.id,{onDelete:'cascade'}),
  role:text('role').notNull(),
  userId:text('user_id').notNull().references(()=>users.id,{onDelete:'restrict'}),
  position:integer('position').notNull().default(0),
},table=>[
  uniqueIndex('idx_event_song_assignments_slot').on(table.eventSongId,table.role),
  index('idx_event_song_assignments_song').on(table.eventSongId),
  index('idx_event_song_assignments_user').on(table.userId),
  check('chk_event_song_assignments_role',sql`${table.role} IN ('piano','drums','bass','electric_guitar','acoustic_guitar','voice_1','voice_2','voice_3','voice_4')`),
]);

export const eventSongSettings=sqliteTable('event_song_settings',{
  eventSongId:integer('event_song_id').primaryKey().references(()=>eventSongs.id,{onDelete:'cascade'}),
  voiceCount:integer('voice_count').notNull().default(1),
  overrideInstruments:integer('override_instruments',{mode:'boolean'}).notNull().default(false),
},table=>[
  check('chk_event_song_settings_voice_count',sql`${table.voiceCount} BETWEEN 1 AND 4`),
  check('chk_event_song_settings_override',sql`${table.overrideInstruments} IN (0,1)`),
]);

export const eventAttendance=sqliteTable('event_attendance',{
  eventId:integer('event_id').notNull().references(()=>ministryEvents.id,{onDelete:'cascade'}),
  userId:text('user_id').notNull().references(()=>users.id,{onDelete:'restrict'}),
  status:text('status',{enum:['pending','present','late','absent','excused']}).notNull().default('pending'),
  recordedBy:text('recorded_by').notNull().references(()=>users.id,{onDelete:'restrict'}),
  updatedAt:integer('updated_at',{mode:'timestamp'}).notNull(),
},table=>[
  primaryKey({columns:[table.eventId,table.userId]}),
  index('idx_event_attendance_event_status').on(table.eventId,table.status),
  index('idx_event_attendance_user_event').on(table.userId,table.eventId),
  check('chk_event_attendance_status',sql`${table.status} IN ('pending','present','late','absent','excused')`),
]);

export const eventSongOutcomes=sqliteTable('event_song_outcomes',{
  eventSongId:integer('event_song_id').primaryKey().references(()=>eventSongs.id,{onDelete:'cascade'}),
  status:text('status',{enum:['pending','performed','skipped']}).notNull().default('pending'),
  recordedBy:text('recorded_by').notNull().references(()=>users.id,{onDelete:'restrict'}),
  updatedAt:integer('updated_at',{mode:'timestamp'}).notNull(),
},table=>[
  index('idx_event_song_outcomes_status').on(table.status),
  check('chk_event_song_outcomes_status',sql`${table.status} IN ('pending','performed','skipped')`),
]);

export const rehearsalTargets=sqliteTable('rehearsal_targets',{
  rehearsalId:integer('rehearsal_id').notNull().references(()=>ministryEvents.id,{onDelete:'cascade'}),
  targetEventId:integer('target_event_id').notNull().references(()=>ministryEvents.id,{onDelete:'cascade'}),
},table=>[primaryKey({columns:[table.rehearsalId,table.targetEventId]})]);

export const rehearsalStudies=sqliteTable('rehearsal_studies',{
  id:integer('id').primaryKey({autoIncrement:true}),
  rehearsalId:integer('rehearsal_id').notNull().references(()=>ministryEvents.id,{onDelete:'cascade'}),
  title:text('title').notNull(),
  summary:text('summary'),
  transcript:text('transcript'),
  formUrl:text('form_url'),
  createdAt:integer('created_at',{mode:'timestamp'}).notNull(),
  updatedAt:integer('updated_at',{mode:'timestamp'}),
},table=>[uniqueIndex('idx_rehearsal_studies_rehearsal').on(table.rehearsalId)]);

export const studyMaterials=sqliteTable('study_materials',{
  id:integer('id').primaryKey({autoIncrement:true}),
  studyId:integer('study_id').notNull().references(()=>rehearsalStudies.id,{onDelete:'cascade'}),
  kind:text('kind',{enum:['presentation','document','transcript','link']}).notNull(),
  label:text('label').notNull(),
  externalUrl:text('external_url'),
  objectKey:text('object_key'),
  mimeType:text('mime_type'),
  position:integer('position').notNull().default(0),
  createdAt:integer('created_at',{mode:'timestamp'}).notNull(),
},table=>[index('idx_study_materials_study_position').on(table.studyId,table.position)]);
