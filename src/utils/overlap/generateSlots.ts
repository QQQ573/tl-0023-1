import { DateTime } from 'luxon';
import type { AvailabilityRange } from './types';
import { generateTimeSlots } from '../timezone';

export function getTimeBounds(ranges: AvailabilityRange[]): {
  earliest: DateTime;
  latest: DateTime;
} {
  let earliest = ranges[0].start;
  let latest = ranges[0].end;

  for (let i = 1; i < ranges.length; i++) {
    if (ranges[i].start < earliest) earliest = ranges[i].start;
    if (ranges[i].end > latest) latest = ranges[i].end;
  }

  return { earliest, latest };
}

export function generateCandidateSlots(
  earliest: DateTime,
  latest: DateTime,
  intervalMinutes: number
) {
  return generateTimeSlots(
    earliest.toISO() || '',
    latest.toISO() || '',
    intervalMinutes
  );
}
