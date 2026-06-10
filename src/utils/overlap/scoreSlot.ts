import type { DateTime } from 'luxon';
import type { FamilyMember } from '../../types';

export function calculateSlotScore(
  start: DateTime,
  end: DateTime,
  availableMemberIds: string[],
  allMembers: FamilyMember[]
): number {
  let score = 0;

  score += availableMemberIds.length * 100;

  const duration = end.diff(start, 'minutes').minutes;
  score += Math.min(duration, 120) * 2;

  for (const memberId of availableMemberIds) {
    const member = allMembers.find(m => m.id === memberId);
    if (member) {
      const localTime = start.setZone(member.timezone);
      const hour = localTime.hour;

      if (hour >= 9 && hour <= 12) {
        score += 30;
      } else if (hour >= 14 && hour <= 20) {
        score += 25;
      } else if (hour >= 8 && hour < 9) {
        score += 15;
      } else if (hour > 20 && hour <= 22) {
        score += 10;
      } else if (hour >= 22 || hour < 7) {
        score -= 50;
      }

      if (member.role === 'elder') {
        const elderLocalHour = start.setZone(member.timezone).hour;
        if (elderLocalHour >= 9 && elderLocalHour <= 18) {
          score += 40;
        }
      }
    }
  }

  const hasElders = availableMemberIds.some(id =>
    allMembers.find(m => m.id === id)?.role === 'elder'
  );
  if (hasElders) {
    score += 50;
  }

  return score;
}
