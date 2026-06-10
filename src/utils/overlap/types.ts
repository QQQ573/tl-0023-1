import type { DateTime } from 'luxon';

export interface AvailabilityRange {
  memberId: string;
  start: DateTime;
  end: DateTime;
}

export interface TimeSlot {
  startIso: string;
  endIso: string;
}

export type RangesByMember = Map<string, AvailabilityRange[]>;
