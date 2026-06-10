import { DateTime } from 'luxon';
import type { AvailabilityWindow } from '../../types';
import { availabilityToUtcRange } from '../timezone';
import type { AvailabilityRange } from './types';

export function convertAvailabilitiesToRanges(
  availabilities: AvailabilityWindow[]
): AvailabilityRange[] {
  const ranges: AvailabilityRange[] = [];

  for (const avail of availabilities) {
    const { startIso, endIso } = availabilityToUtcRange(
      avail.date,
      avail.startTime,
      avail.endTime,
      avail.timezone
    );

    if (startIso && endIso) {
      ranges.push({
        memberId: avail.memberId,
        start: DateTime.fromISO(startIso),
        end: DateTime.fromISO(endIso),
      });
    }
  }

  return ranges;
}
