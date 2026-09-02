export type InstrumentDesignation = {
  overrideInstruments: boolean;
  instruments: Record<string, string>;
};

export function resolveDesignationInstrumentUserId(
  songData: InstrumentDesignation | undefined,
  baseAssignments: Record<string, string>,
  role: string,
): string | undefined {
  return songData?.overrideInstruments
    ? songData.instruments[role]
    : baseAssignments[role];
}
