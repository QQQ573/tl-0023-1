import { DateTime } from 'luxon';
import type { FamilyMember, AvailabilityWindow, OverlapSlot } from '../types';
import {
  convertAvailabilitiesToRanges,
  groupRangesByMember,
  getTimeBounds,
  generateCandidateSlots,
  getAvailableMembersForSlot,
  calculateSlotScore,
  mergeConsecutiveSlots,
} from './overlap/index';

export function findOverlappingSlots(
  members: FamilyMember[],
  availabilities: AvailabilityWindow[],
  options: {
    minDurationMinutes?: number;
    slotIntervalMinutes?: number;
    startDate?: string;
    endDate?: string;
  } = {}
): OverlapSlot[] {
  const { minDurationMinutes = 30, slotIntervalMinutes = 15 } = options;

  if (members.length < 3 || availabilities.length === 0) {
    return [];
  }

  const ranges = convertAvailabilitiesToRanges(availabilities);
  if (ranges.length === 0) return [];

  const rangesByMember = groupRangesByMember(ranges);
  const { earliest, latest } = getTimeBounds(ranges);
  const candidateSlots = generateCandidateSlots(earliest, latest, slotIntervalMinutes);

  const overlapSlots: OverlapSlot[] = [];

  for (const slot of candidateSlots) {
    const availableMemberIds = getAvailableMembersForSlot(slot, members, rangesByMember);
    if (availableMemberIds.length < 2) continue;

    const slotStart = DateTime.fromISO(slot.startIso);
    const slotEnd = DateTime.fromISO(slot.endIso);
    const duration = slotEnd.diff(slotStart, 'minutes').minutes;

    if (duration >= minDurationMinutes) {
      const score = calculateSlotScore(slotStart, slotEnd, availableMemberIds, members);
      overlapSlots.push({
        startIso: slot.startIso,
        endIso: slot.endIso,
        durationMinutes: duration,
        availableMemberIds,
        score,
      });
    }
  }

  return mergeConsecutiveSlots(overlapSlots);
}

export function recommendTopSlots(
  overlapSlots: OverlapSlot[],
  count: number = 3
): OverlapSlot[] {
  return [...overlapSlots]
    .sort((a, b) => b.score - a.score)
    .slice(0, count);
}

export function formatSlotDisplay(
  slot: OverlapSlot,
  timezone: string,
  members: FamilyMember[]
): { time: string; duration: string; memberNames: string[]; isGoodTime: boolean } {
  const start = DateTime.fromISO(slot.startIso).setZone(timezone);
  const end = DateTime.fromISO(slot.endIso).setZone(timezone);

  const time = `${start.toFormat('MM/dd HH:mm')} - ${end.toFormat('HH:mm')}`;

  const hours = Math.floor(slot.durationMinutes / 60);
  const mins = slot.durationMinutes % 60;
  const duration = hours > 0
    ? `${hours}小时${mins > 0 ? mins + '分钟' : ''}`
    : `${mins}分钟`;

  const memberNames = slot.availableMemberIds
    .map(id => members.find(m => m.id === id)?.name || '未知')
    .filter(Boolean);

  const localHour = start.hour;
  const isGoodTime = localHour >= 9 && localHour <= 21;

  return { time, duration, memberNames, isGoodTime };
}

export function getSlotsForDate(
  slots: OverlapSlot[],
  date: string,
  timezone: string
): OverlapSlot[] {
  const targetDate = DateTime.fromFormat(date, 'yyyy-MM-dd', { zone: timezone });

  return slots.filter(slot => {
    const start = DateTime.fromISO(slot.startIso).setZone(timezone);
    const end = DateTime.fromISO(slot.endIso).setZone(timezone);

    return start.hasSame(targetDate, 'day') || end.hasSame(targetDate, 'day');
  });
}
