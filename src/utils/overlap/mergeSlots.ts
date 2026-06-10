import { DateTime } from 'luxon';
import type { OverlapSlot } from '../../types';

export function mergeConsecutiveSlots(slots: OverlapSlot[]): OverlapSlot[] {
  if (slots.length <= 1) return slots;

  const sorted = [...slots].sort((a, b) =>
    DateTime.fromISO(a.startIso).toMillis() - DateTime.fromISO(b.startIso).toMillis()
  );

  const merged: OverlapSlot[] = [];
  let current = { ...sorted[0] };

  for (let i = 1; i < sorted.length; i++) {
    const slot = sorted[i];
    const currentEnd = DateTime.fromISO(current.endIso);
    const slotStart = DateTime.fromISO(slot.startIso);

    const sameMembers =
      current.availableMemberIds.length === slot.availableMemberIds.length &&
      current.availableMemberIds.every(id => slot.availableMemberIds.includes(id));

    if (slotStart <= currentEnd && sameMembers) {
      current.endIso = slot.endIso;
      current.durationMinutes += slot.durationMinutes;
    } else {
      merged.push({ ...current });
      current = { ...slot };
    }
  }

  merged.push({ ...current });

  return merged;
}
