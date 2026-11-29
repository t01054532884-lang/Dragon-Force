import { M } from './stats';
import type { Upgrade } from './upgrades';

/**
 * 1.0.5 전투 스킬 10종 + 진화 16종(기획팀 v0.3, 제작자 확정 11/29 축소안 2). 수치는 모두 임시(비교 테스트용).
 * 원문: docs/plan/기획팀_전투스킬10종_기획서_v0.3.md · 범위·일정: docs/plan/기획팀_1.0.5_일정_축소안_1129.md
 * 효과는 src/systems/NewSkills.ts(새 10종)·Skills.ts(기존 6종 진화).
 */

const pick = <T>(arr: readonly T[], lv: number): T => arr[Math.max(0, Math.min(arr.length - 1, lv - 1))];

// ── 레벨별 수치(Lv.1~5). 피해 = 공격력 대비 계수, 거리 = px ──
export const SKILL10 = {
  venom: { // 맹독 궤적
    dps: (lv: number) => pick([0.4, 0.55, 0.55, 0.75, 0.75], lv),
    width: (lv: number) => (lv >= 3 ? 1.1 : 0.9) * M,
    lifeMs: (lv: number) => pick([2000, 2000, 2800, 2800, 3500], lv),
    poison: (lv: number) => lv >= 5,
    dropEvery: 70, // 이 거리(px)마다 띠 조각 하나
    // 1.0.5 보스 피해 보강(관리자팀·기획팀 11/29, 임시): 독 띠에서 3m 안 엘리트·보스 발밑에 웅덩이(반지름 1.2m, 1.5초, 따라다니지 않음),
    // 같은 대상 4초에 1번, 피해 = 띠 초당 값(엘리트·보스만). ×1.8은 E안으로 대체(기획서 5-1-2)
    puddle: { range: 3 * M, radius: 1.2 * M, ms: 1500, everyMs: 4000, mult: 1 },
  },
  chain: { // 그림자 사슬
    interval: (lv: number) => (lv >= 3 ? 5000 : 6000),
    range: () => 7 * M,
    linkMs: (lv: number) => (lv >= 3 ? 4000 : 3000),
    dps: (lv: number) => pick([0.6, 0.85, 0.85, 0.85, 1.4], lv),
    lineDps: () => 0.3,
    chains: (lv: number) => (lv >= 4 ? 2 : 1),
    vuln: (lv: number) => (lv >= 5 ? 0.1 : 0),
  },
  aegis: { // 비늘 방벽
    interval: (lv: number) => (lv >= 4 ? 10000 : 12000),
    shield: (lv: number) => pick([0.08, 0.11, 0.11, 0.15, 0.2], lv),
    shieldMs: () => 6000,
    shards: (lv: number) => pick([6, 6, 10, 10, 14], lv),
    shardCoef: (lv: number) => pick([0.8, 0.8, 1.0, 1.0, 1.4], lv),
  },
  gaze: { // 석화의 눈길
    interval: () => 5000,
    radius: (lv: number) => pick([4.5, 4.5, 5.5, 5.5, 6], lv) * M,
    beams: (lv: number) => (lv >= 4 ? 2 : 1),
    petrifyMs: (lv: number) => pick([1000, 1400, 1400, 1400, 2000], lv),
    vuln: (lv: number) => pick([0.15, 0.15, 0.2, 0.2, 0.25], lv),
    coef: (lv: number) => pick([0.5, 0.7, 0.7, 0.9, 1.4], lv), // Lv.5 1.1 → 1.4(E안, 기획서 5-1-2)
    sweepMs: () => 800,
  },
  fang: { // 용의 이빨
    interval: (lv: number) => (lv >= 4 ? 3800 : 4500),
    range: () => 8 * M,
    coef: (lv: number) => pick([2.0, 2.6, 2.6, 3.8, 4.8], lv),
    vuln: (lv: number) => pick([0.08, 0.08, 0.12, 0.12, 0.15], lv),
    vulnMs: () => 4000,
    execute: (lv: number) => lv >= 3,
    executeAt: () => 0.4, // E안(기획서 5-1-2): 30% → 40%
    /** Lv.5: 두 번 물기 + 처형은 한 번에 2마리까지(E안, 임시) */
    double: (lv: number) => lv >= 5,
  },
  cyclone: { // 떠도는 회오리
    interval: () => 8000,
    count: (lv: number) => (lv >= 3 ? 2 : 1),
    lifeMs: () => 7000,
    radius: (lv: number) => pick([1.2, 1.2, 1.2, 1.5, 1.8], lv) * M,
    dps: (lv: number) => pick([0.6, 0.8, 0.8, 1.0, 1.2], lv),
    endBurst: (lv: number) => (lv >= 5 ? 1.5 : 0),
    speed: () => 95,
    pull: () => 55,
  },
  ricochet: { // 도탄 구슬
    interval: (lv: number) => (lv >= 4 ? 3500 : 4000),
    orbs: (lv: number) => (lv >= 3 ? 2 : 1),
    coef: (lv: number) => pick([1.0, 1.2, 1.3, 1.5, 1.7], lv),
    hits: (lv: number) => pick([4, 5, 5, 5, 6], lv),
    lifeMs: () => 3000,
    speed: () => 560,
    redirect: () => 4 * M,
  },
  wyrmling: { // 새끼 용
    count: (lv: number) => pick([1, 2, 2, 3, 3], lv),
    interval: () => 3000,
    coef: (lv: number) => pick([0.7, 0.7, 1.0, 1.0, 1.3], lv),
    range: () => 7 * M,
    status: (lv: number) => lv >= 5,
  },
  fault: { // 대지 균열
    interval: () => 4000,
    length: (lv: number) => (lv >= 4 ? 11 : 9) * M,
    coef: (lv: number) => pick([1.2, 1.6, 1.6, 2.0, 2.6], lv),
    branches: (lv: number) => (lv >= 3 ? 2 : 1),
    width: () => 0.9 * M,
    pillarR: () => 1 * M,
    slow: (lv: number) => (lv >= 5 ? 0.3 : 0),
    /** 엘리트·보스 배율 — 1.0.5 ×1.8은 E안으로 대체(1) */
    bossMult: 1,
  },
  reverse: { // 역류 파동
    interval: () => 6000,
    radius: (lv: number) => pick([6, 6, 6.5, 6.5, 7], lv) * M,
    coef: (lv: number) => pick([1.8, 2.0, 2.2, 2.4, 2.6], lv),
    rings: (lv: number) => (lv >= 4 ? 2 : 1),
    gapMs: () => 700,
    shrinkMs: () => 1500,
    /** 엘리트·보스 배율 — 1.0.5 ×1.8은 E안으로 대체(1) */
    bossMult: 1,
  },
} as const;

export type NewSkillId = keyof typeof SKILL10;
/**
 * 1.0.5 E안(제작자 지시 11/29, 임시): 새 10종이 일반 적에게 주는 피해 배율(군중 처리 보강, 엘리트·보스는 그대로).
 * 기준: 기존 6종 군중 처리 중간값(약 430), 스킬마다 350 이상. 예외(기획서 5-1-2): 이빨은 처형으로 250, 방벽·석화는 생존 판정, 사슬은 선(chain-line) 피해로.
 * 키는 피해 태그 전체(예: chain-line)가 먼저, 없으면 앞부분(venom-pool → venom).
 */
export const SKILL10_CROWD_MULT: Record<string, number> = { venom: 1, chain: 1, 'chain-line': 2.3, aegis: 1, gaze: 1, fang: 1, cyclone: 1.7, ricochet: 2.0, wyrmling: 8.5, fault: 3, reverse: 1 };
/**
 * 1.0.5 새 10종이 엘리트·보스에게 주는 피해 배율. 일반 적 피해는 SKILL10_CROWD_MULT 그대로.
 * 11/29 첫 시험 ×1.3, 이빨 ×1.1(보스 피해를 오브 바로 아래로).
 * 11/30 집중 봇 비교에서 보스 등장 때 레벨 1당 보스 초당 피해가 얼음(7.6)보다 낮은 6종을 얼음 근처로 올림
 * (독 1.9 → ×5, 균열 3.5 → ×2.8, 사슬 4.3 → ×2.3, 새끼 용 4.6 → ×2.1, 튕김 5.4 → ×1.8, 반사 6.3 → ×1.6).
 * 통과 확인: 영웅 빙하 + 권장 CP, 무작위 봇, 쉬움 15단계 20/30 · 20단계 25/30(기준 18/30).
 */
export const SKILL10_BOSS_MULT: Record<string, number> = { venom: 5, chain: 2.3, aegis: 1.3, gaze: 1.3, fang: 1.1, cyclone: 1.3, ricochet: 1.8, wyrmling: 2.1, fault: 2.8, reverse: 1.6 };
export const NEW_SKILL_IDS = Object.keys(SKILL10) as NewSkillId[];

const pct = (x: number) => `${Math.round(x * 100)}%`;
const sec = (ms: number) => `${(ms / 1000).toFixed(1)}초`;
const m1 = (px: number) => `${(px / M).toFixed(1)}m`;

/** 새 액티브 10종 카드(최대 Lv.5 + 진화). 효과는 NewSkills.ts */
export const NEW_ACTIVES: Upgrade[] = [
  {
    id: 'venom', kind: 'active', icon: '🐍', name: '맹독 궤적', maxLevel: 5, tags: ['독', '지속'],
    stat: (lv) => ({ '초당 피해': pct(SKILL10.venom.dps(lv)), 유지: sec(SKILL10.venom.lifeMs(lv)), 폭: m1(SKILL10.venom.width(lv)) }),
    describe: (lv) => [
      `움직인 길에 독 띠(${sec(SKILL10.venom.lifeMs(1))}), 띠 위 적 초당 ${pct(SKILL10.venom.dps(1))}`,
      `초당 피해 ${pct(SKILL10.venom.dps(2))}`,
      `유지 ${sec(SKILL10.venom.lifeMs(3))}, 폭 ${m1(SKILL10.venom.width(3))}`,
      `초당 피해 ${pct(SKILL10.venom.dps(4))}`,
      `유지 ${sec(SKILL10.venom.lifeMs(5))}, 밟은 적 중독`,
    ][lv - 1],
  },
  {
    id: 'chain', kind: 'active', icon: '⛓️', name: '그림자 사슬', maxLevel: 5, tags: ['암흑', '연쇄'],
    stat: (lv) => ({ '초당 피해': pct(SKILL10.chain.dps(lv)), 사슬: `${SKILL10.chain.chains(lv)}줄`, 연결: sec(SKILL10.chain.linkMs(lv)) }),
    describe: (lv) => [
      `${sec(SKILL10.chain.interval(1))}마다 체력이 가장 많은 적과 사슬 연결(초당 ${pct(SKILL10.chain.dps(1))}), 사슬에 닿은 적 초당 30%`,
      `초당 피해 ${pct(SKILL10.chain.dps(2))}`,
      `연결 ${sec(SKILL10.chain.linkMs(3))}, 간격 ${sec(SKILL10.chain.interval(3))}`,
      '사슬 2줄',
      `초당 피해 ${pct(SKILL10.chain.dps(5))}, 연결된 적 취약 10%`,
    ][lv - 1],
  },
  {
    id: 'aegis', kind: 'active', icon: '🧱', name: '비늘 방벽', maxLevel: 5, tags: ['생존', '투사체'],
    stat: (lv) => ({ 보호막: `최대 HP ${pct(SKILL10.aegis.shield(lv))}`, 파편: `${SKILL10.aegis.shards(lv)}개`, '파편 피해': pct(SKILL10.aegis.shardCoef(lv)) }),
    describe: (lv) => [
      `${sec(SKILL10.aegis.interval(1))}마다 최대 HP ${pct(SKILL10.aegis.shield(1))} 보호막, 깨지면 비늘 파편 ${SKILL10.aegis.shards(1)}개(${pct(SKILL10.aegis.shardCoef(1))})`,
      `보호막 ${pct(SKILL10.aegis.shield(2))}`,
      `파편 ${SKILL10.aegis.shards(3)}개, ${pct(SKILL10.aegis.shardCoef(3))}`,
      `보호막 ${pct(SKILL10.aegis.shield(4))}, 간격 ${sec(SKILL10.aegis.interval(4))}`,
      `보호막 ${pct(SKILL10.aegis.shield(5))}, 파편 ${SKILL10.aegis.shards(5)}개 ${pct(SKILL10.aegis.shardCoef(5))}`,
    ][lv - 1],
  },
  {
    id: 'gaze', kind: 'active', icon: '👁️', name: '석화의 눈길', maxLevel: 5, tags: ['빛', '제어'],
    stat: (lv) => ({ 피해: pct(SKILL10.gaze.coef(lv)), 범위: m1(SKILL10.gaze.radius(lv)), 석화: sec(SKILL10.gaze.petrifyMs(lv)) }),
    describe: (lv) => [
      `${sec(SKILL10.gaze.interval())}마다 둘레를 도는 빛줄기, 맞은 일반 적 석화 ${sec(SKILL10.gaze.petrifyMs(1))}(취약 15%) + ${pct(SKILL10.gaze.coef(1))}`,
      `석화 ${sec(SKILL10.gaze.petrifyMs(2))}, 피해 ${pct(SKILL10.gaze.coef(2))}`,
      `범위 ${m1(SKILL10.gaze.radius(3))}, 취약 20%`,
      `빛줄기 2개, 피해 ${pct(SKILL10.gaze.coef(4))}`,
      `범위 ${m1(SKILL10.gaze.radius(5))}, 석화 ${sec(SKILL10.gaze.petrifyMs(5))}, 취약 25%, 피해 ${pct(SKILL10.gaze.coef(5))}`,
    ][lv - 1],
  },
  {
    id: 'fang', kind: 'active', icon: '🦷', name: '용의 이빨', maxLevel: 5, tags: ['근접', '처형'],
    stat: (lv) => ({ 피해: pct(SKILL10.fang.coef(lv)), 간격: sec(SKILL10.fang.interval(lv)), 취약: pct(SKILL10.fang.vuln(lv)) }),
    describe: (lv) => [
      `${sec(SKILL10.fang.interval(1))}마다 8m 안 적을 물어 ${pct(SKILL10.fang.coef(1))} + 출혈(취약 8%, 4초)`,
      `피해 ${pct(SKILL10.fang.coef(2))}`,
      `체력 ${pct(SKILL10.fang.executeAt())} 이하 일반 적 처형, 취약 12%`,
      `간격 ${sec(SKILL10.fang.interval(4))}, 피해 ${pct(SKILL10.fang.coef(4))}`,
      `피해 ${pct(SKILL10.fang.coef(5))}, 0.3초 뒤 한 번 더, 처형 한 번에 2마리, 취약 15%`,
    ][lv - 1],
  },
  {
    id: 'cyclone', kind: 'active', icon: '🌀', name: '떠도는 회오리', maxLevel: 5, tags: ['바람', '지속'],
    stat: (lv) => ({ '초당 피해': pct(SKILL10.cyclone.dps(lv)), 회오리: `${SKILL10.cyclone.count(lv)}개`, 반지름: m1(SKILL10.cyclone.radius(lv)) }),
    describe: (lv) => [
      `${sec(SKILL10.cyclone.interval())}마다 적 많은 쪽으로 떠도는 회오리(${sec(SKILL10.cyclone.lifeMs())}), 초당 ${pct(SKILL10.cyclone.dps(1))} + 끌어당김`,
      `초당 피해 ${pct(SKILL10.cyclone.dps(2))}`,
      '회오리 2개',
      `반지름 ${m1(SKILL10.cyclone.radius(4))}, 초당 ${pct(SKILL10.cyclone.dps(4))}`,
      `반지름 ${m1(SKILL10.cyclone.radius(5))}, 초당 ${pct(SKILL10.cyclone.dps(5))}, 끝날 때 150% 폭발`,
    ][lv - 1],
  },
  {
    id: 'ricochet', kind: 'active', icon: '🔮', name: '도탄 구슬', maxLevel: 5, tags: ['투사체', '도탄'],
    stat: (lv) => ({ 구슬: `${SKILL10.ricochet.orbs(lv)}개`, 피해: pct(SKILL10.ricochet.coef(lv)), 충돌: `${SKILL10.ricochet.hits(lv)}회` }),
    describe: (lv) => [
      `${sec(SKILL10.ricochet.interval(1))}마다 적·벽에 튕기는 구슬(최대 ${SKILL10.ricochet.hits(1)}회, ${pct(SKILL10.ricochet.coef(1))})`,
      `피해 ${pct(SKILL10.ricochet.coef(2))}, 최대 ${SKILL10.ricochet.hits(2)}회`,
      `구슬 2개, 피해 ${pct(SKILL10.ricochet.coef(3))}`,
      `간격 ${sec(SKILL10.ricochet.interval(4))}, 피해 ${pct(SKILL10.ricochet.coef(4))}`,
      `피해 ${pct(SKILL10.ricochet.coef(5))}, 최대 ${SKILL10.ricochet.hits(5)}회`,
    ][lv - 1],
  },
  {
    id: 'wyrmling', kind: 'active', icon: '🐣', name: '새끼 용', maxLevel: 5, tags: ['소환', '근접'],
    stat: (lv) => ({ 새끼: `${SKILL10.wyrmling.count(lv)}마리`, 피해: pct(SKILL10.wyrmling.coef(lv)) }),
    describe: (lv) => [
      `새끼 용 1마리가 ${sec(SKILL10.wyrmling.interval())}마다 날아가 물고 돌아옴(${pct(SKILL10.wyrmling.coef(1))})`,
      '새끼 용 2마리',
      `피해 ${pct(SKILL10.wyrmling.coef(3))}`,
      '새끼 용 3마리',
      `피해 ${pct(SKILL10.wyrmling.coef(5))}, 출격 드래곤 속성 상태이상`,
    ][lv - 1],
  },
  {
    id: 'fault', kind: 'active', icon: '🪨', name: '대지 균열', maxLevel: 5, tags: ['대지', '범위'],
    stat: (lv) => ({ 피해: pct(SKILL10.fault.coef(lv)), 길이: m1(SKILL10.fault.length(lv)), 갈래: `${SKILL10.fault.branches(lv)}` }),
    describe: (lv) => [
      `${sec(SKILL10.fault.interval())}마다 적 많은 방향으로 ${m1(SKILL10.fault.length(1))} 균열(${pct(SKILL10.fault.coef(1))}), 끝에 돌기둥 + 밀쳐냄`,
      `피해 ${pct(SKILL10.fault.coef(2))}`,
      '균열 2갈래',
      `길이 ${m1(SKILL10.fault.length(4))}, 피해 ${pct(SKILL10.fault.coef(4))}`,
      `피해 ${pct(SKILL10.fault.coef(5))}, 2초 30% 둔화`,
    ][lv - 1],
  },
  {
    id: 'reverse', kind: 'active', icon: '🌊', name: '역류 파동', maxLevel: 5, tags: ['범위', '파동'],
    stat: (lv) => ({ 피해: pct(SKILL10.reverse.coef(lv)), 반지름: m1(SKILL10.reverse.radius(lv)), 고리: `${SKILL10.reverse.rings(lv)}개` }),
    describe: (lv) => [
      `${sec(SKILL10.reverse.interval())}마다 반지름 ${m1(SKILL10.reverse.radius(1))} 고리가 안쪽으로 오므라들며 지나간 적 ${pct(SKILL10.reverse.coef(1))}`,
      `피해 ${pct(SKILL10.reverse.coef(2))}`,
      `반지름 ${m1(SKILL10.reverse.radius(3))}, 피해 ${pct(SKILL10.reverse.coef(3))}`,
      `고리 2개(0.7초 간격), 피해 ${pct(SKILL10.reverse.coef(4))}`,
      `반지름 ${m1(SKILL10.reverse.radius(5))}, 피해 ${pct(SKILL10.reverse.coef(5))}`,
    ][lv - 1],
  },
];

// ───────── 진화 16종(기획서 3절): 액티브 Lv.5 + 짝 패시브 Lv.2(EVO_PASSIVE_LV, 1.0.5 예비안 11/29 — 처음 기획 Lv.3) → 진화 카드(레벨업 때만, 한 번에 1장) ─────────
export interface Evolution {
  id: string; // 카드 아이디(upgradeLevels에 1로 저장)
  base: string; // 액티브 아이디
  passive: string; // 짝 패시브 아이디
  name: string;
  text: string;
}

export const EVOLUTIONS: Evolution[] = [
  { id: 'evo-wyrmling', base: 'wyrmling', passive: 'heart', name: '용의 둥지', text: '새끼 용이 함께 10마리 처치할 때마다 피해 +10%(최대 +50%)' },
  { id: 'evo-orb', base: 'orb', passive: 'heart', name: '용의 수호환', text: '보주가 닿은 적 탄을 지움(보주마다 3초에 1발)' },
  { id: 'evo-aegis', base: 'aegis', passive: 'scale', name: '역린', text: '보호막이 깨질 때 0.6초 무적 + 비늘 파편 2바퀴' },
  { id: 'evo-wind', base: 'wind', passive: 'scale', name: '태풍의 눈', text: '밀쳐낸 1초 뒤 다시 끌어당기며 2차 피해(100%)' },
  { id: 'evo-fang', base: 'fang', passive: 'amp', name: '용왕의 턱', text: '같은 엘리트·보스 3번째 물기마다 ×2, 준 피해 2% 흡혈(판당 최대 HP 30%까지)' },
  { id: 'evo-meteor', base: 'meteor', passive: 'amp', name: '유성 파편', text: '운석이 떨어질 때 파편 6개가 사방으로 튐(각 60%)' },
  { id: 'evo-gaze', base: 'gaze', passive: 'clock', name: '메두사의 원', text: '빛줄기가 두 바퀴, 석화 2.5초' },
  { id: 'evo-fault', base: 'fault', passive: 'clock', name: '대협곡', text: '균열 3갈래, 끝 돌기둥이 3초 동안 적을 막음' },
  { id: 'evo-chain', base: 'chain', passive: 'eye', name: '속박 사슬', text: '사슬이 끊기지 않고, 끝날 때 대상 자리 2m 폭발(300%), 사슬에 닿은 일반 적 0.5초 속박' },
  { id: 'evo-ricochet', base: 'ricochet', passive: 'eye', name: '무한 반사', text: '튕길 때마다 피해 +10%(최대 +50%), 충돌 최대 7회, 마지막에 가까운 적에게 한 번 더' },
  { id: 'evo-venom', base: 'venom', passive: 'wings', name: '역병의 길', text: '독 띠가 사라질 때 띠를 따라 차례로 독 폭발(100%) + 중독' },
  { id: 'evo-breath', base: 'breath', passive: 'wings', name: '잔불 부채', text: '브레스가 지나간 부채꼴에 2초 불바닥(초당 40%)' },
  { id: 'evo-cyclone', base: 'cyclone', passive: 'reach', name: '폭풍 군단', text: '회오리 최대 3개, 둘이 닿으면 큰 회오리 하나로 합체' },
  { id: 'evo-reverse', base: 'reverse', passive: 'reach', name: '삼중 역류', text: '고리 3개, 안쪽으로 갈수록 피해 증가(중심 최대 +50%)' },
  { id: 'evo-ice', base: 'ice', passive: 'greed', name: '빙창 연사', text: '파편이 2명 관통, 둔화된 적에 맞으면 파편 2개로 갈라짐(각 50%)' },
  { id: 'evo-lightning', base: 'lightning', passive: 'greed', name: '뇌운', text: '연쇄 마지막 적 위에 2초 뇌운, 0.5초마다 낙뢰(80%)' },
];

export const EVO_PASSIVE_LV = 2; // 1.0.5 예비안(기획팀·관리자팀 11/29): 기획 Lv.3 → 진화율 20단계 쉬움 25%·매우 어려움 40%(목표 35·50%), Lv.2 → 50%·65%

/**
 * 취약(받는 피해 증가, 기획서 4-1): 출처가 여럿이어도 가장 큰 값 하나만, 일반 적 최대 +25%, 엘리트·보스는 절반(최대 +12.5%).
 * 최종 피해에 한 번 곱한다. 감전(기존 shock)은 따로 그대로.
 */
export const VULN = { cap: 0.25, bossFactor: 0.5 };
export function vulnValue(values: number[], rank: 'normal' | 'elite' | 'boss'): number {
  const v = Math.min(VULN.cap, Math.max(0, ...values));
  return rank === 'normal' ? v : v * VULN.bossFactor;
}
export const evoOf = (activeId: string) => EVOLUTIONS.find((e) => e.base === activeId);

/** 진화 카드(레벨업 카드 칸에 들어가는 Upgrade 모양) */
export const EVOLVE_CARDS: Upgrade[] = EVOLUTIONS.map((e) => ({
  id: e.id, kind: 'evolve', icon: '✨', name: e.name, maxLevel: 1, tags: ['진화'],
  describe: () => e.text,
}));

/** 진화 조건을 채웠고 아직 진화하지 않은 것(기획서 순서대로) */
export function readyEvolutions(levels: Map<string, number>, baseMax: (id: string) => number): Evolution[] {
  const lv = (id: string) => levels.get(id) ?? 0;
  return EVOLUTIONS.filter((e) => lv(e.id) === 0 && lv(e.base) >= baseMax(e.base) && lv(e.passive) >= EVO_PASSIVE_LV);
}
