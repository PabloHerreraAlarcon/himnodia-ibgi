type EventAssignmentRevisionRow = {
  role: string;
  userId: string;
  position: number;
};

type SongAssignmentRevisionRow = EventAssignmentRevisionRow & {
  eventSongId: number;
};

type SongSettingRevisionRow = {
  eventSongId: number;
  voiceCount: number;
  overrideInstruments: boolean | number;
};

export type DesignationRevisionState = {
  assignmentMode: string;
  eventAssignments: EventAssignmentRevisionRow[];
  songAssignments: SongAssignmentRevisionRow[];
  songSettings: SongSettingRevisionRow[];
};

export function designationRevision(state: DesignationRevisionState) {
  const canonical = JSON.stringify({
    assignmentMode: state.assignmentMode,
    eventAssignments: [...state.eventAssignments].sort(compareEventAssignments),
    songAssignments: [...state.songAssignments].sort(compareSongAssignments),
    songSettings: [...state.songSettings]
      .map(setting => ({ ...setting, overrideInstruments: Boolean(setting.overrideInstruments) }))
      .sort((left, right) => left.eventSongId - right.eventSongId),
  });

  let hash = 0x811c9dc5;
  for (let index = 0; index < canonical.length; index += 1) {
    hash ^= canonical.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193);
  }
  return `v1-${(hash >>> 0).toString(16).padStart(8, '0')}`;
}

function compareEventAssignments(left: EventAssignmentRevisionRow, right: EventAssignmentRevisionRow) {
  return left.role.localeCompare(right.role) || left.position - right.position || left.userId.localeCompare(right.userId);
}

function compareSongAssignments(left: SongAssignmentRevisionRow, right: SongAssignmentRevisionRow) {
  return left.eventSongId - right.eventSongId || compareEventAssignments(left, right);
}
