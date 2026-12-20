import { DRAGONS, type BasicLevel, type DragonId } from '../data/dragons';
import { M } from '../data/stats';

/**
 * 챕터 1 B안 1차 + 2차(기획팀 12/20, 전투력 비교 문서 6절·6-2) — 시험용, 출시 반영은 관리자팀 보고 뒤.
 * 약한 7종의 사거리·범위를 먼저 올림(공격력·HP·속도·공식은 그대로). 기획은 1레벨 값만 정했으므로
 * 강화 단계의 같은 값도 같은 비율로 올린다(예: 하울 3레벨 고리 3.8m → 4.5m).
 * 개발 창에서 window.ch1BPlan() 한 번 부르면 DRAGONS의 기본 공격 값을 그 자리에서 바꾼다(새로 고침하면 원래대로).
 */
type Patch = { range?: number; life?: number; coef?: number; level?: (L: BasicLevel) => Partial<BasicLevel> };
const r = (a: number, b: number) => b / a;

export const CH1_BPLAN: Partial<Record<DragonId, Patch>> = {
  howl: { range: 4.6 * M, coef: 0.95, level: (L) => (L.pulse ? { pulse: { ...L.pulse, radius: L.pulse.radius * r(3.2, 3.8) } } : {}) },
  // 2차(6-2): 퍼짐 0.5 → 0.35(강화 단계도 같은 비율), 계수 45 → 48%
  sand: { range: 9 * M, life: 812, coef: 0.48, level: (L) => (L.spread != null ? { spread: L.spread * r(0.5, 0.35) } : {}) }, // 탄 수명 650ms × 620px/s ≈ 8.1m라 사거리와 같은 비율로 늘림
  wind: { range: 12 * M },
  // 2차(6-2): 베기 3.5 → 4.2m, 사거리 4.2 → 5.0m, 계수 120% 그대로
  crimson: { range: 5 * M, coef: 1.2, level: (L) => (L.melee ? { melee: { ...L.melee, range: L.melee.range * r(3, 4.2) } } : {}) },
  // 2차(6-2): 포탑 발사 간격 0.9 → 0.8초(강화 단계도 같은 비율), 포탄 23 → 25%
  gears: { coef: 0.25, level: (L) => (L.turret ? { turret: { ...L.turret, range: L.turret.range * r(8, 9.5), fire: Math.round(L.turret.fire * r(900, 800)) } } : {}) },
  steel: { range: 10.5 * M, level: (L) => (L.returning ? { returning: { ...L.returning, dist: L.returning.dist * r(6, 7) } } : {}) },
  silva: { range: 9 * M, level: (L) => (L.plant ? { plant: { ...L.plant, range: L.plant.range * r(7, 8.5) } } : {}) },
};

let applied = false;

export function applyCh1BPlan(): string[] {
  if (applied) return ['already'];
  applied = true;
  const out: string[] = [];
  for (const [id, p] of Object.entries(CH1_BPLAN) as [DragonId, Patch][]) {
    const spec = DRAGONS[id].basic as unknown as { range: number; life: number; levels: BasicLevel[] };
    const base = spec.levels[0];
    const coefK = p.coef != null ? p.coef / base.coef : 1;
    if (p.range != null) spec.range = p.range;
    if (p.life != null) spec.life = p.life;
    spec.levels = spec.levels.map((L) => ({ ...L, coef: L.coef * coefK, ...(p.level ? p.level(L) : {}) }));
    out.push(`${id}: range ${(spec.range / M).toFixed(1)}m coef ${spec.levels[0].coef.toFixed(2)}`);
  }
  return out;
}
