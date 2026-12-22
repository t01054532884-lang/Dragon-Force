import { NO_TRAITS, type BasicTraits, type DragonDef } from '../data/dragons';

/**
 * 챕터 2 보조 드래곤 특성(관리자팀 12/22: 처음 시험 맵부터 NO_TRAITS로 꺼져 있던 것을 켬, 제작자 "보조애들도 강화시킬 맛이 나야 한다").
 * - 피해 특성(화상 · 둔화 · 속박 · 엘리트 · 처형 · 연속 적중 등)은 보조 자기 피해(이미 옆 칸 배율 × 0.6)에 붙으므로 그대로 둠
 * - 피해가 아닌 효과(독 · 둔화 지속, 연쇄 완화, 처치 회복 확률, 흡수, 공격 속도)는 옆 칸 배율 k만큼만
 */
export function subTraits(t: BasicTraits, k: number): BasicTraits {
  const mul = (x: number | undefined) => 1 + ((x ?? 1) - 1) * k;
  return {
    ...t,
    intervalMult: mul(t.intervalMult),
    poisonDurMult: mul(t.poisonDurMult),
    slowDurMult: mul(t.slowDurMult),
    chainRelief: t.chainRelief * k,
    killHealChance: t.killHealChance * k,
    healAdd: t.healAdd * k,
    drain: t.drain === undefined ? undefined : t.drain * k,
    turretHaste: t.turretHaste === undefined ? undefined : t.turretHaste * k,
  };
}

/** 피해 계산에 쓰는 적 상태(Enemy의 일부) */
export interface TraitTarget { hp: number; maxHp: number; burnCount: number; slowed: boolean; rooted: boolean; rank: string }

/** 보조 드래곤 자기 특성의 피해 보너스(더하기 값). GameScene.damageBonus의 특성 줄과 같은 규칙, 지속 피해 제외 */
export function subTraitBonus(def: DragonDef, traitMult: number, traits: BasicTraits, e: TraitTarget, source: string, tag: string): number {
  if (source === 'dot') return 0;
  const t = def.trait;
  const v = t.value * traitMult;
  let add = 0;
  if (t.id === 'burnBonus' && e.burnCount > 0) add += v;
  if (t.id === 'slowBonus' && e.slowed) add += v;
  if (t.id === 'rootBonus' && e.rooted) add += v;
  if (t.id === 'returnBonus' && tag === 'basic-return') add += v;
  if (t.id === 'bounceBonus' && tag === 'basic-bounce') add += v;
  if (t.id === 'eliteHunter' && e.rank !== 'normal') add += v;
  if (t.id === 'fullHp' && e.hp >= e.maxHp * 0.7) add += v;
  if (t.id === 'allBonus') add += v;
  if (source === 'basic' && e.hp <= e.maxHp * 0.3) add += traits.executeBonus;
  return add;
}

export { NO_TRAITS };
