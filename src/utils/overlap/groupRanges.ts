import type { AvailabilityRange, RangesByMember } from './types';

export function groupRangesByMember(
  ranges: AvailabilityRange[]
): RangesByMember {
  const map = new Map<string, AvailabilityRange[]>();

  for (const range of ranges) {
    const existing = map.get(range.memberId);
    if (existing) {
      existing.push(range);
    } else {
      map.set(range.memberId, [range]);
    }
  }

  return map;
}
