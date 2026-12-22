import { STATUSES } from '@/data';
import type { BattleEvent, BattleUnit } from './engine/types';

export interface LogSegment {
  text: string;
  tone?: 'player' | 'enemy' | 'damage' | 'heal' | 'skill';
}

export interface LogEntry {
  id: number;
  segments: LogSegment[];
  heading?: boolean;
}

export const formatNumber = (value: number): string => Math.round(value).toLocaleString('vi-VN');

/** Chuyển sự kiện của engine thành câu nhật ký; null nghĩa là không cần ghi. */
export function describeEvent(event: BattleEvent, units: BattleUnit[]): LogSegment[] | null {
  const name = (uid: string): LogSegment => {
    const unit = units.find((candidate) => candidate.uid === uid);
    return { text: unit?.name ?? uid, tone: unit?.side };
  };
  const text = (value: string): LogSegment => ({ text: value });

  switch (event.type) {
    case 'round':
      return [text(`Lượt ${event.round}`)];
    case 'action':
      return [name(event.uid), text(event.kind === 'basic' ? ' đánh thường: ' : ' thi triển '), { text: event.skillName, tone: 'skill' }];
    case 'damage': {
      const amount: LogSegment = { text: formatNumber(event.amount), tone: 'damage' };
      const absorbed = event.absorbed > 0 ? text(` (hộ thuẫn hấp thụ ${formatNumber(event.absorbed)})`) : text('');
      if (event.immune) return [name(event.target), text(' miễn sát thương')];
      if (event.status) return [name(event.target), text(` mất `), amount, text(` vì ${STATUSES[event.status].name}`), absorbed];
      return [name(event.target), text(event.crit ? ' trúng đòn chí mạng, chịu ' : ' chịu '), amount, text(' sát thương'), absorbed];
    }
    case 'miss':
      return [name(event.target), text(' né được đòn đánh')];
    case 'heal':
      return [name(event.target), text(' hồi '), { text: formatNumber(event.amount), tone: 'heal' }, text(' HP')];
    case 'shield':
      return [name(event.target), text(' nhận hộ thuẫn '), { text: formatNumber(event.amount), tone: 'heal' }];
    case 'status':
      return [name(event.target), text(` chịu tác dụng ${STATUSES[event.status].name}${event.stacks > 1 ? ` (${event.stacks} tầng)` : ''}`)];
    case 'resist':
      return [name(event.target), text(` ${event.immune ? 'miễn nhiễm' : 'kháng được'} ${STATUSES[event.status].name}`)];
    case 'statusEnd':
      if (event.reason === 'expired') return null;
      return [
        name(event.target),
        text(event.reason === 'broken' ? ' bị phá hộ thuẫn' : ` được xóa ${STATUSES[event.status].name}`),
      ];
    case 'skip':
      return [name(event.uid), text(` bị ${STATUSES[event.status].name.toLocaleLowerCase('vi')}, mất lượt`)];
    case 'passive':
      return [name(event.uid), text(' kích hoạt '), { text: event.name, tone: 'skill' }];
    case 'death':
      return [name(event.target), text(' đã bị hạ gục')];
    case 'revive':
      return [name(event.target), text(' được hồi sinh')];
    case 'end':
      return [text(event.winner === 'player' ? 'Trận đấu kết thúc: Thắng lợi' : event.reason === 'timeout' ? 'Hết 30 lượt: Thất bại' : 'Trận đấu kết thúc: Thất bại')];
    case 'turn':
    case 'rage':
      return null;
  }
}
