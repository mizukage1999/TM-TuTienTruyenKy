import type { HeroDef, SkillDef, StageDef } from '@/domain/types';
import { STAGES } from './campaign';
import { ENEMIES } from './enemies';
import { HEROES } from './heroes';

export * from './campaign';
export * from './economy';
export * from './enemies';
export * from './heroes';
export * from './meta';

const units = new Map<string, HeroDef>([...HEROES, ...ENEMIES].map((unit) => [unit.id, unit]));

export function getUnitDef(id: string): HeroDef {
  const def = units.get(id);
  if (!def) throw new Error(`Không tìm thấy nhân vật "${id}"`);
  return def;
}

export const isPlayableHero = (id: string): boolean => HEROES.some((hero) => hero.id === id);

export const skillsOf = (def: HeroDef): [SkillDef, SkillDef] => [def.basic, def.ultimate];

export function getStage(id: string | undefined): StageDef | undefined {
  return STAGES.find((stage) => stage.id === id);
}
