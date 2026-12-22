import type { EffectScope, PassiveDef, PassiveModifier, PassiveTrigger, SkillDef, SkillEffect, TargetRule } from '@/domain/types';
import { STATUSES } from './meta';

/** Mô tả kỹ năng sinh từ số liệu, nên lời văn luôn khớp với engine. */

const percent = (value: number) => `${Math.round(value * 100)}%`;

const TARGETS: Record<TargetRule, string> = {
  'enemy-front': 'một kẻ địch phía trước',
  'enemy-back': 'một kẻ địch hàng sau',
  'enemy-weakest': 'kẻ địch có tỷ lệ HP thấp nhất',
  'enemy-strongest': 'kẻ địch có Công cao nhất',
  'enemy-front-row': 'hàng trước của địch',
  'enemy-back-row': 'hàng sau của địch',
  'enemy-column': 'một cột địch',
  'enemy-all': 'toàn bộ kẻ địch',
  'enemy-random': 'kẻ địch ngẫu nhiên',
  'ally-lowest': 'đồng đội có tỷ lệ HP thấp nhất',
  'ally-strongest': 'đồng đội có Công cao nhất',
  'ally-all': 'toàn đội',
  self: 'bản thân',
};

const SCOPES: Record<Exclude<EffectScope, 'targets'>, string> = {
  self: 'bản thân',
  allies: 'toàn đội',
  enemies: 'toàn bộ kẻ địch',
  'lowest-ally': 'đồng đội có tỷ lệ HP thấp nhất',
  'front-allies': 'hàng trước phe mình',
  source: 'kẻ tấn công',
};

const TRIGGERS: Record<PassiveTrigger, string> = {
  battleStart: 'Vào trận',
  turnStart: 'Đầu lượt',
  basic: 'Khi đánh thường',
  ultimate: 'Khi thi triển kỹ năng Nộ',
  crit: 'Khi đánh chí mạng',
  damaged: 'Khi bị đánh trúng',
  lowHp: 'Khi HP xuống dưới',
  allyDeath: 'Khi đồng đội gục ngã',
  kill: 'Khi hạ gục kẻ địch',
  death: 'Khi gục ngã',
};

function clause(effect: SkillEffect, who: string): string {
  switch (effect.type) {
    case 'damage':
      return [
        `gây ${percent(effect.multiplier)} Công lên ${who}`,
        effect.ignoreDef && `bỏ qua ${percent(effect.ignoreDef)} Thủ`,
        effect.lifesteal && `hồi HP bằng ${percent(effect.lifesteal)} sát thương gây ra`,
        effect.execute && `mục tiêu dưới ${percent(effect.execute.below)} HP chịu thêm ${percent(effect.execute.bonus)}`,
      ].filter(Boolean).join(', ');
    case 'heal':
      return `hồi HP bằng ${percent(effect.multiplier)} Công cho ${who}`;
    case 'healPct':
      return `hồi ${percent(effect.hpPct)} HP tối đa cho ${who}`;
    case 'shield':
      return `cho ${who} hộ thuẫn bằng ${percent(effect.hpPct)} HP tối đa của bản thân trong ${effect.duration} lượt`;
    case 'status': {
      const { name, kind, tick } = STATUSES[effect.status];
      const value = !effect.value ? '' : tick ? ` (${percent(effect.value)} Công mỗi tầng mỗi lượt)` : effect.status === 'counter' ? ` ${percent(effect.value)} Công` : ` ${percent(effect.value)}`;
      const stacks = effect.stacks && effect.stacks > 1 ? `${effect.stacks} tầng ` : '';
      const chance = effect.chance < 1 ? `${percent(effect.chance)} cơ hội ` : '';
      return kind === 'debuff'
        ? `${chance}gây ${stacks}${name}${value} lên ${who} trong ${effect.duration} lượt`
        : `${chance}cho ${who} ${name}${value} trong ${effect.duration} lượt`;
    }
    case 'cleanse':
      return `giải ${effect.count} hiệu ứng bất lợi cho ${who}`;
    case 'dispel':
      return `xóa ${effect.count} hiệu ứng có lợi của ${who}`;
    case 'rage':
      return effect.amount > 0 ? `cộng ${effect.amount} Nộ cho ${who}` : `giảm ${-effect.amount} Nộ của ${who}`;
    case 'detonate':
      return `kích nổ ngay ${percent(effect.pct)} sát thương duy trì trên ${who}`;
    case 'revive':
      return effect.scope === 'self'
        ? `hồi sinh bản thân với ${percent(effect.hpPct)} HP`
        : `hồi sinh ${effect.count} đồng đội với ${percent(effect.hpPct)} HP`;
  }
}

function sentence(effects: SkillEffect[], target: string): string {
  let named = false;
  const parts = effects.map((effect) => {
    if (effect.scope && effect.scope !== 'targets') return clause(effect, SCOPES[effect.scope]);
    if (effect.type === 'revive') return clause(effect, target);
    const who = named && target !== 'bản thân' && target !== 'toàn đội' ? 'mục tiêu' : target;
    named = true;
    return clause(effect, who);
  });
  return parts.join('; ');
}

const finish = (text: string) => `${text.charAt(0).toUpperCase()}${text.slice(1)}.`;

export function describeSkill({ effects, target, hits }: Pick<SkillDef, 'effects' | 'target' | 'hits'>): string {
  return finish(`${hits ? `${hits} đòn liên tiếp, mỗi đòn ` : ''}${sentence(effects, TARGETS[target])}`);
}

function describeModifier(modifier: PassiveModifier): string {
  switch (modifier.type) {
    case 'lowHpDamage':
      return `Khi HP dưới ${percent(modifier.below)}, sát thương gây ra tăng ${percent(modifier.pct)}.`;
    case 'dotAmp':
      return `Sát thương duy trì do bản thân gây ra tăng ${percent(modifier.pct)}.`;
    case 'afflictedDamage':
      return `Sát thương lên mục tiêu đang bị ${modifier.statuses.map((id) => STATUSES[id].name).join(', ')} tăng ${percent(modifier.pct)}.`;
    case 'damageReduction':
      return `Giảm ${percent(modifier.pct)} sát thương nhận từ đòn đánh.`;
    case 'teamCrit':
      return `Toàn đội tăng ${percent(modifier.amount)} tỷ lệ chí mạng.`;
  }
}

export function describePassive(passive: Omit<PassiveDef, 'description'>): string {
  if (passive.modifier) return describeModifier(passive.modifier);
  if (!passive.trigger || !passive.effects) return '';
  const when = `${TRIGGERS[passive.trigger]}${passive.trigger === 'lowHp' ? ` ${percent(passive.below ?? 0)}` : ''}`;
  const chance = passive.chance === undefined ? '' : `${percent(passive.chance)} cơ hội `;
  const limit = passive.limit === undefined ? '' : `, tối đa ${passive.limit} lần mỗi trận`;
  return finish(`${when}, ${chance}${sentence(passive.effects, 'mục tiêu')}${limit}`);
}
