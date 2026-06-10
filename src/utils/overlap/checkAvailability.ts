import { DateTime } from 'luxon';
import type { FamilyMember } from '../../types';
import type { RangesByMember, TimeSlot } from './types';

export function isMemberAvailable(
  member: FamilyMember,
  slotStart: DateTime,
  slotEnd: DateTime,
  rangesByMember: RangesByMember
): boolean {
  const memberRanges = rangesByMember.get(member.id);
  if (!memberRanges) return false;

  for (const range of memberRanges) {
    if (slotStart >= range.start && slotEnd <= range.end) {
      return true;
    }
  }

  return false;
}

export function getAvailableMembersForSlot(
  slot: TimeSlot,
  members: FamilyMember[],
  rangesByMember: RangesByMember
): string[] {
  const slotStart = DateTime.fromISO(slot.startIso);
  const slotEnd = DateTime.fromISO(slot.endIso);
  const available: string[] = [];

  for (const member of members) {
    if (isMemberAvailable(member, slotStart, slotEnd, rangesByMember)) {
      available.push(member.id);
    }
  }

  return available;
}
