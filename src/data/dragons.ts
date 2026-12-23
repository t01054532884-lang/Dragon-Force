import { M } from './stats';
import { RED_BASIC } from './basicAttack';

// 개발 6단계 — 드래곤 10종 (제작자 기획서 6단계 v1.0, 2026-11-18)
// 원문에 없는 전투 수치(공격 주기·계수·상태이상 확률 등)는 AI 1차안이다. 모두 이 파일에 모아
// 테스트로 조정한다. 1차안 기준: 공격력 100일 때 Lv.5 단일 대상 DPS가 레드(152.9)와 크게 벌어지지 않게,
// 대신 다수 대상·제어·생존에서 차이를 낸다(`docs/DRAGONS.md` 측정표).

export type DragonId = 'red' | 'blue' | 'yellow' | 'green' | 'white' | 'black' | 'stone' | 'wind' | 'water' | 'arcane'
  // 신규 1묶음(2026-11-22, docs/NEW_DRAGONS_DEV_PLAN.md) — DRAGON_RELEASED가 켜지기 전까지 상점·도감에 안 나옴
  | 'sand' | 'steel' | 'bloom'
  // 신규 2묶음(2026-11-22)
  | 'howl' | 'crimson' | 'mirror'
  // 신규 3묶음(2026-11-22) — 전용 스킬 대신 "기본 공격 N회마다 자동 발동"(제작자 결정)
  | 'chrono' | 'void' | 'aurora'
  // 신규 4묶음(2026-11-27, 제작자 기획 — docs/NEW_DRAGONS_24.md)
  | 'gears' | 'silva' | 'forge' | 'crystal' | 'bahamut'
  // 챕터 2 신규 5종 시제품(2026-12-24, 코드 id만 — 이름은 출시 전 비공개). DRAGON_RELEASED 꺼짐
  | 'nd2a' | 'nd2b' | 'nd2c';
/** 신규 시제품 id · 그 밖의 드래곤 id(표에서 신규 칸을 임시로 빌려 채울 때) */
export type NdId = 'nd2a' | 'nd2b' | 'nd2c';
export type BaseDragonId = Exclude<DragonId, NdId>;
export type DragonRarity = 'starter' | 'common' | 'rare' | 'epic' | 'legendary' | 'mythic';
export type DragonElement = 'fire' | 'ice' | 'lightning' | 'poison' | 'light' | 'dark' | 'earth' | 'wind' | 'water' | 'arcane' | 'sand' | 'steel' | 'bloom' | 'sound' | 'blood' | 'mirror' | 'time' | 'gravity' | 'aurora'
  | 'machine' | 'forest' | 'forge' | 'crystal' | 'dragonking';

export const RARITY_LABEL: Record<DragonRarity, string> = { starter: '기본', common: '일반', rare: '희귀', epic: '영웅', legendary: '전설', mythic: '신화' };
export const RARITY_COLOR: Record<DragonRarity, number> = { starter: 0xb0bec5, common: 0x9ccc65, rare: 0x4fc3f7, epic: 0xba68c8, legendary: 0xffb300, mythic: 0x7fe3ff }; // 신화 = 신화 장비와 같은 하늘색(MYTHIC_COLOR.to)
export const ELEMENT_LABEL: Record<DragonElement, string> = {
  fire: '화염', ice: '얼음', lightning: '번개', poison: '독', light: '빛', dark: '암흑', earth: '대지', wind: '바람', water: '물', arcane: '신비',
  sand: '모래', steel: '강철', bloom: '꽃', sound: '음파', blood: '혈기', mirror: '거울', time: '시간', gravity: '중력', aurora: '극광',
  machine: '기계', forest: '숲', forge: '대장간', crystal: '수정', dragonking: '용왕',
};

/** 기본 공격 한 레벨의 상태(앞 레벨 효과를 모두 포함한 누적값) */
export interface BasicLevel {
  shots: number; // 한 공격 주기의 투사체 수
  coef: number; // 한 발 피해 계수(1.0 = 공격력 100%)
  levelMod: number; // 레벨 강화 배율(피해 +20% 같은 것)
  interval: number; // 공격 주기(ms)
  speed: number; // 탄속(px/초)
  homing: number; // 추적 회전 속도(라디안/초). 0이면 직선
  pierce: number; // 추가로 꿰뚫는 적 수
  scale: number; // 투사체 크기 배율(시각·명중 판정)
  chain: number; // 적중 후 튀는 횟수(번개)
  slow?: { ratio: number; ms: number };
  freeze?: { chance: number; ms: number; burst?: { radius: number; coef: number } };
  burn?: boolean; // 레드 화상(초당 20%, 3초, 3중첩)
  poison?: { perSec: number; ms: number; maxStacks: number };
  shock?: { mult: number; ms: number }; // 감전: 받는 피해 증가
  knock?: { speed: number; ms: number };
  stun?: { chance: number; ms: number };
  explodeEvery?: number; // N번째 발사 묶음의 첫 발이 적중하면 폭발(1이면 매번)
  /** core: 폭발 가운데 색(없으면 기본 밝은 노랑 — 챕터 1 그대로) */
  explosion?: { radius: number; coef: number; color: number; core?: number; pull?: number }; // pull = 챕터 2 보이드 ② 사건의 지평선: 폭발이 일반 적을 가운데로 당기는 시간(ms)
  rootElite?: number; // 챕터 2 블룸 ② 뿌리 감옥: 엘리트도 이 시간(ms) 멈춤(보스는 기존처럼 둔화)
  bounceGrow?: number; // 챕터 2 미러 ② 증폭 거울: 튕길 때마다 탄 크기 +x(판정도 같이)
  /** 챕터 2 크로노 시작 모양 "멈춘 초침": every번째 공격의 화살 shots발이 드래곤 앞 dist에 ms 동안 멈췄다가 한꺼번에 날아감(한 발 coef 이상 · 관통 pierce 이상) */
  hold?: { every: number; shots: number; coef: number; pierce: number; ms: number; dist: number; gap?: number }; // gap: 멈춘 화살 옆 간격(px, 보이는 자리만)
  timeBomb?: { every: number; delay: number; radius: number; coef: number }; // 챕터 2 크로노 ① 시계 폭탄: every번째 공격의 첫 화살이 적에 박혀 delay 뒤 폭발
  splash?: { radius: number; coef: number; knock?: number }; // 적중 지점 주변 다른 적에게 피해(충격파)
  split?: { count: number; coef: number; homing: number }; // 적중 시 분열
  splitBoostEvery?: number; // 챕터 2 아케인 마력 범람: N번째 발사 묶음의 분열은 갈래 2배
  shardsOnKill?: { count: number; coef: number }; // 기본 공격으로 처치 시 파편
  cloud?: { every: number; radius: number; ms: number }; // N번째 묶음마다 독구름(0.5초마다 중독 1중첩)
  poisonBurst?: { radius: number; coef: number }; // 중독된 적이 죽으면 독 폭발
  healChance?: number; // 처치 회복 확률(화이트 Lv.5 강화)
  spin?: { count: number; radius: number; coef: number; speed: number }; // 회전 칼날
  wave?: { every: number; radius: number; coef: number }; // 주기적 파도
  band?: { every: number; coef: number; height: number }; // 챕터 2 오로라 극광 띠(가로 띠, ms · 계수 · px) — defenseLegend.AuroraBands
  // ── 신규 1묶음(샌드·스틸·블룸) ──
  spread?: number; // 부채꼴 산탄: 가장 가까운 적 방향으로 shots발을 이 각도(라디안) 안에 고르게(샌드)
  weaken?: { ratio: number; ms: number }; // 약화: 맞은 적의 공격 피해 −ratio(엘리트·보스는 효과 60% 감소)
  root?: number; // 속박(ms): 일반 적은 이동 불가(공격은 함), 엘리트·보스는 15% 둔화 1초
  returning?: { dist: number; mult: number }; // 되돌아오는 원반: dist만큼 날아간 뒤 드래곤에게 돌아오며 다시 맞힘(돌아올 때 피해 ×mult)
  seed?: { delay: number; radius: number; flower?: boolean }; // 씨앗 폭탄: 적 발밑에 심고 delay 뒤 범위 폭발(flower = 터진 자리 회복 꽃)
  // ── 신규 4묶음(2026-11-27) ──
  turret?: { max: number; life: number; fire: number; range: number; boom?: number }; // boom = 챕터 2 전장 포탑 작은 폭발 반경 배율(없으면 1)
  // 기어스: 공격 주기마다 발밑에 포탑 설치(최대 max대·life ms), 포탑이 fire ms마다 가까운 적에게 shots발(coef)
  focus?: { every: number; coef: number; radius?: number }; // (예전 실바 안) 같은 적을 every번 연속 맞히면 굵은 가지 추가 공격 — 지금은 쓰지 않음, 엔진만 남김
  plant?: { count: number; fire: number; range: number }; // 실바(2026-11-27 제작자 결정): 드래곤 둘레에 식물 count개가 따라다니며 fire ms마다 가까운 적에게 잎 shots장(coef)
  // ── 신규 2묶음(하울·크림슨·미러) ──
  pulse?: { radius: number; layers: number; stunEvery?: number; stunMs?: number }; // 음파 고리: 드래곤 둘레로 퍼지는 고리(적마다 고리당 1회), layers겹, stunEvery번째 고리마다 일반 적 기절
  // ── 챕터 2 신규 5종(시제품, 코드 id nd2a~nd2e — systems/NdAttacks.ts) ──
  /** B 낚아채 부딪치기: 앞선 적 + 둘레 radius 안 count-1마리를 끌어 blast 반경 coef 폭발(낚은 수마다 +bonusPer, 최대 5). chains 2 = 두 갈래(각 chainCoef) */
  /** A 깔고 터뜨린다: 덩어리 폭발 blast 반경(계수 = coef) + 지름 pool 웅덩이(tick ms마다 tick 계수, life ms). 웅덩이 need개면 gap ms 간격으로 분화(erupt). shards = 진화 파편, path = 고유 ① 용암길 */
  lava?: { blast: number; pool: number; tick: number; life: number; need: number; gap: number; erupt: { radius: number; coef: number }; shards?: { count: number; coef: number }; path?: boolean };
  snag?: { count: number; radius: number; blast: number; bonusPer: number; chains?: number; chainCoef?: number }; // 폭발 계수 = coef
  /** C 날개 무리: wings개(+ 추가 탄)가 사냥감을 날개마다 bite ms로 coef 물기, 무리 전체 need번이면 blast 반경 blastCoef 폭발. groups 2 = 두 무리, nest = 폭발마다 5초 날개 +1 */
  swarm?: { wings: number; need: number; blast: number; blastCoef: number; groups?: number; nest?: boolean }; // 물기 계수 = coef, 날개마다 물기 간격 = interval
  melee?: { range: number; arc: number; back?: boolean; spinEvery?: number; artArc?: number }; // artArc = 베기 그림이 그려진 폭(챕터 2 크림슨만, 그림 폭을 arc/artArc 배로) // 근접 베기: 가장 가까운 적 쪽 부채꼴(arc 라디안) 안 모두, back = 뒤쪽도, spinEvery번째마다 360°(×1.5)
  bounceFalloff?: number; // 튕길 때마다 피해 감소율(미러 0.15, Lv.7 0)
  // ── 6단계 v1.2 영구 성장(permGrowth.ts)이 덧붙이는 값. 전투 중 Lv.1~7 데이터에는 없다 ──
  bounce?: number; // 적중 후 근처 다른 적으로 튕기는 횟수
  burnMult?: number; // 화상 피해 배율
  freezeShards?: { count: number; coef: number }; // 얼어붙는 순간 파편
  blast?: { every: number; radius: number; coef: number; color: number; status: boolean }; // 최종 고유 공격 폭발
  areaBonus?: number; // 범위 +x
  text: string; // 카드 설명
}

export interface BasicSpec {
  name: string;
  icon: string;
  texture: string; // 투사체 그림
  range: number; // 사거리(px)
  life: number; // 투사체 최대 비행 시간(ms)
  retarget: number; // 추적탄: 대상이 죽으면 이 반경에서 새 대상
  sameVolley: number; // 같은 묶음이 같은 적을 다시 맞히면 이 배율(레드 규칙을 모두에게)
  chainRange: number;
  chainFalloff: number; // 연쇄 1회마다 피해 감소율(0.3 = 30% 감소)
  levels: BasicLevel[];
}

/** 드래곤 고유 특성 중 기본 공격 엔진이 직접 쓰는 값(별 등급 특성 강화까지 반영된 값) */
export interface BasicTraits {
  intervalMult: number; // 아케인: 재사용 대기시간 −10%
  poisonDurMult: number; // 그린: 중독 지속 +30%
  slowDurMult: number; // 워터: 둔화 지속 +15%
  chainRelief: number; // 옐로: 연쇄 감소율 20% 완화(상대값)
  killHealChance: number; // 화이트: 처치 회복 확률
  killHealPct: number;
  healAdd: number; // 화이트 영구 성장: 처치 회복 확률 +x
  executeBonus: number; // 블랙: HP 30% 이하 적에게 기본 공격 피해 +x(특성 + 영구 성장)
  extraChain: number; // 천둥의 문장(장착형 특수 스킬): 연쇄가 있는 기본 공격의 연쇄 +n
  ringBonus?: number; // 하울: 고리가 맞힌 적 1마리당 그 고리 피해 +x(최대 10마리분)
  drain?: number; // 크림슨: 기본 공격 피해의 x만큼 회복(1초에 최대 HP 1%까지)
  turretHaste?: number; // 기어스: 포탑 공격 속도 +x
  focusBonus?: number; // 실바·바하무트: 같은 적을 연속으로 맞힐 때마다 기본 공격 피해 +x(최대 FOCUS_MAX_STACKS중첩)
  splashBonus?: number; // 포지: 망치 충격파 피해 +x
  pierceRamp?: number; // 크리스탈: 관통할 때마다(두 번째 적부터) 피해 +x
  focusMax?: number; // 연속 적중 최대 중첩(없으면 FOCUS_MAX_STACKS) — 챕터 2 크로노 시계 표식 3
  focusRanked?: boolean; // 연속 적중을 엘리트 · 보스에게만(챕터 2 크로노)
  ch2Ranked?: number; // 챕터 2 크림슨: 엘리트 · 보스 피해 +(data/chapter2 CH2_EDGE)
  ch2Slowed?: number; // 챕터 2 크로노: 느려진 적 피해 +(CH2_EDGE)
  wallHeal?: { chance: number; pct: number }; // 챕터 2 화이트 ② 성광: 기본 공격 처치 때 chance 확률로 회복 pct(챕터 2는 방어선 회복) — 특성 처치 회복과 따로 굴림
  executeAdd?: number; // 챕터 2 블랙 ② 파편 처형: 체력 30% 이하 적에게 처형 특성 +x만큼(BasicAttack.hitE에서 곱하기로 — 장면은 카드가 바꾼 traits를 안 읽음)
  ndBlast?: number; // 신규 B 충돌 폭발 · C 무리 폭발 피해 +x(고유 특성 snagBlast · swarmBlast, 관리자팀 12/24 시작값)
  rootedAdd?: number; // 챕터 2 블룸 ② 뿌리 감옥: 속박된 적에게 씨앗 피해 +x(곱하기)
}

/** 실바·바하무트 연속 적중 보너스 최대 중첩 */
export const FOCUS_MAX_STACKS = 5;

export const NO_TRAITS: BasicTraits = { intervalMult: 1, poisonDurMult: 1, slowDurMult: 1, chainRelief: 0, killHealChance: 0, killHealPct: 0, healAdd: 0, executeBonus: 0, extraChain: 0 };

export interface DragonDef {
  id: DragonId;
  name: string; // 레드 드래곤
  short: string; // 레드
  element: DragonElement;
  rarity: DragonRarity;
  role: string;
  /** 대표 색(그림·UI), 콘셉트 아틀라스 색을 참고 */
  color: number;
  accent: number;
  belly: number;
  baseAttack: number;
  baseHp: number;
  baseMoveSpeed: number;
  trait: { id: string; text: string; value: number };
  basic: BasicSpec;
}

// ───────── 레벨 누적 도우미: Lv.1 상태에 레벨별 변경분을 차례로 덧붙인다 ─────────
type Delta = Partial<BasicLevel> & { text: string };
function build(base: Omit<BasicLevel, 'text'>, deltas: Delta[]): BasicLevel[] {
  const out: BasicLevel[] = [];
  let cur = { ...base, text: '' } as BasicLevel;
  for (const d of deltas) {
    cur = { ...cur, ...d };
    out.push(cur);
  }
  return out;
}

const STRAIGHT = { speed: 560, homing: 0, pierce: 0, scale: 1, chain: 0 };
const common = (name: string, icon: string, texture: string, levels: BasicLevel[], extra: Partial<BasicSpec> = {}): BasicSpec => ({
  name, icon, texture, range: 12 * M, life: 1600, retarget: 3 * M, sameVolley: RED_BASIC.sameVolley, chainRange: 3.5 * M, chainFalloff: 0.3, levels, ...extra,
});

// ───────── 레드: 기존 구현(기획서 v0.2·BALANCE.md 검증값)을 그대로 보존 ─────────
// 6단계 기획서 표(Lv.2 2발 · Lv.3 +20% · Lv.5 범위 · Lv.7 매 적중 폭발 +30%)와 다르지만,
// 기획서 지시대로 "기존 수치를 보존하고 별도 밸런스 변경으로" 처리한다(검토 기록 참고).
const RED: BasicSpec = {
  name: RED_BASIC.name, icon: RED_BASIC.icon, texture: 'fireball', range: RED_BASIC.range, life: RED_BASIC.life,
  retarget: RED_BASIC.retarget, sameVolley: RED_BASIC.sameVolley, chainRange: 0, chainFalloff: 0,
  levels: RED_BASIC.levels.map((L) => ({
    shots: L.shots, coef: L.coef, levelMod: L.levelMod, interval: L.interval, speed: RED_BASIC.speed, homing: RED_BASIC.turnRate,
    pierce: 0, scale: 1, chain: 0, burn: L.burn,
    explodeEvery: L.explodeEvery || undefined,
    explosion: L.explodeEvery ? { radius: RED_BASIC.explosion.radius, coef: RED_BASIC.explosion.coef, color: 0xff4500 } : undefined,
    text: L.text,
  })),
};

// ───────── 빙하(아이디 blue, 2026-11-25 블루 → 빙하 드래곤·영웅, 워터와 등급·기본 능력치 맞바꿈): 얼음탄 — 둔화·빙결 ─────────
const BLUE = common('얼음탄', '🧊', 'bolt-ice', build(
  { ...STRAIGHT, speed: 520, shots: 1, coef: 1.0, levelMod: 1, interval: 1200, slow: { ratio: 0.3, ms: 1500 } },
  [
    { text: '가장 가까운 적에게 얼음탄 1발, 맞은 적 30% 둔화(1.5초)' },
    { shots: 2, coef: 0.75, text: '얼음탄 2발(각 75%)' },
    { slow: { ratio: 0.45, ms: 2000 }, text: '둔화 강화: 45%, 2초' },
    { shots: 3, coef: 0.65, text: '얼음탄 3발(각 65%)' },
    { levelMod: 1.15, text: '피해 +15%' },
    { freeze: { chance: 0.1, ms: 1000 }, text: '빙결: 10% 확률로 1초 얼림(엘리트·보스는 강한 둔화)' },
    { freeze: { chance: 0.1, ms: 1000, burst: { radius: 1.8 * M, coef: 1.2 } }, text: '진화 — 빙결 폭발: 얼어붙는 순간 주변 1.8m 얼음 폭발(120%)' },
  ],
));

// ───────── 옐로: 번개탄 — 연쇄 ─────────
const YELLOW = common('번개탄', '⚡', 'bolt-lightning', build(
  { ...STRAIGHT, speed: 900, shots: 1, coef: 1.05, levelMod: 1, interval: 1150 },
  [
    { text: '빠른 번개탄 1발(105%)' },
    { chain: 1, text: '연쇄 1회: 맞은 적 근처(3.5m) 다른 적에게 튐(튈 때마다 피해 −30%)' },
    { levelMod: 1.2, text: '피해 +20%' },
    { shots: 2, coef: 0.8, text: '번개탄 2발(각 80%)' },
    { chain: 2, text: '연쇄 2회' },
    { shock: { mult: 1.1, ms: 2000 }, text: '감전: 맞은 적이 2초 동안 모든 피해를 10% 더 받음' },
    { chain: 4, text: '진화 — 연쇄 4회' },
  ],
));

// ───────── 그린: 독액탄 — 중독 ─────────
const POISON = (perSec: number, ms: number) => ({ perSec, ms, maxStacks: 5 });
const GREEN = common('독액탄', '🧪', 'bolt-poison', build(
  { ...STRAIGHT, speed: 480, shots: 1, coef: 0.8, levelMod: 1, interval: 1200, poison: POISON(0.08, 3000) },
  [
    { text: '독액탄 1발(80%) + 중독(초당 8%, 3초, 최대 5중첩)' },
    { poison: POISON(0.12, 3000), text: '중독 강화: 초당 12%' },
    { shots: 2, coef: 0.65, text: '독액탄 2발(각 65%)' },
    { poison: POISON(0.12, 3750), text: '독 지속 +25%' },
    { shots: 3, coef: 0.55, text: '독액탄 3발(각 55%)' },
    { cloud: { every: 3, radius: 1.5 * M, ms: 2500 }, text: '독구름: 3번째 공격마다 적중 지점에 2.5초 독구름(0.5초마다 중독 1중첩)' },
    { poisonBurst: { radius: 1.8 * M, coef: 0.8 }, text: '진화 — 독 폭발: 중독된 적이 죽으면 주변 1.8m 폭발(80%) + 중독 전염' },
  ],
));

// ───────── 화이트: 빛탄 — 관통·회복 ─────────
const WHITE = common('빛탄', '✨', 'bolt-light', build(
  { ...STRAIGHT, speed: 640, shots: 1, coef: 1.0, levelMod: 1, interval: 1150 },
  [
    { text: '빛탄 1발' },
    { pierce: 1, text: '관통 1회' },
    { levelMod: 1.2, text: '피해 +20%' },
    { shots: 2, coef: 0.8, text: '빛탄 2발(각 80%)' },
    { healChance: 0.04, text: '회복 확률 증가: 기본 공격 처치 시 4% 확률로 최대 HP 1% 회복' },
    { pierce: 3, text: '관통 3회' },
    { explodeEvery: 4, explosion: { radius: 2 * M, coef: 1.4, color: 0xfff3c4 }, text: '진화 — 빛 폭발: 4번째 공격마다 반경 2m 폭발(140%)' },
  ],
));

// ───────── 블랙: 암흑탄 — 관통·추가 피해 ─────────
const BLACK = common('암흑탄', '🌑', 'bolt-dark', build(
  { ...STRAIGHT, speed: 600, shots: 1, coef: 1.05, levelMod: 1, interval: 1200 },
  [
    { text: '암흑탄 1발(105%)' },
    { pierce: 1, text: '관통 1회' },
    { levelMod: 1.2, text: '피해 +20%' },
    { shots: 2, coef: 0.8, text: '암흑탄 2발(각 80%)' },
    { pierce: 3, text: '관통 3회' },
    { shardsOnKill: { count: 3, coef: 0.5 }, text: '처치 시 파편: 기본 공격으로 처치하면 암흑 파편 3개(각 50%)' },
    { explodeEvery: 5, explosion: { radius: 2.2 * M, coef: 1.6, color: 0x7e57c2 }, text: '진화 — 암흑 폭발: 5번째 공격마다 반경 2.2m 폭발(160%)' },
  ],
));

// ───────── 스톤: 바위탄 — 넉백·방어 ─────────
const STONE = common('바위탄', '🪨', 'bolt-rock', build(
  { ...STRAIGHT, speed: 430, shots: 1, coef: 1.2, levelMod: 1, interval: 1400, scale: 1.2, knock: { speed: 300, ms: 120 } },
  [
    { text: '묵직한 바위탄 1발(120%), 맞은 적을 밀어냄' },
    { knock: { speed: 460, ms: 150 }, text: '넉백 강화' },
    { levelMod: 1.25, text: '피해 +25%' },
    { shots: 2, coef: 0.95, text: '바위탄 2발(각 95%)' },
    { scale: 1.44, splash: { radius: 1.0 * M, coef: 0.4 }, text: '범위 +20%: 더 큰 바위, 맞은 자리 1m 파편(40%)' },
    { stun: { chance: 0.12, ms: 800 }, text: '기절: 12% 확률로 0.8초 기절(엘리트·보스는 강한 둔화)' },
    { splash: { radius: 1.8 * M, coef: 0.6, knock: 380 }, text: '진화 — 충격파: 맞은 자리 1.8m 충격파(60%) + 밀쳐냄' },
  ],
));

// ───────── 윈드: 바람 칼날 — 다중 투사체·연사 ─────────
const WIND = common('바람 칼날', '🌪️', 'bolt-wind', build(
  { ...STRAIGHT, speed: 720, shots: 1, coef: 0.75, levelMod: 1, interval: 900 },
  [
    { text: '빠른 바람 칼날 1개(75%), 0.9초마다' },
    { shots: 2, coef: 0.6, text: '칼날 2개(각 60%)' },
    { interval: 783, text: '연사 +15%(0.78초마다)' },
    { shots: 3, coef: 0.52, text: '칼날 3개(각 52%)' },
    { pierce: 1, text: '관통 1회' },
    { shots: 4, coef: 0.46, text: '칼날 4개(각 46%)' },
    { spin: { count: 2, radius: 1.5 * M, coef: 0.45, speed: 4.5 }, text: '진화 — 회전 칼날: 드래곤 주위를 도는 칼날 2개(45%)' },
  ],
), { life: 1100, range: 10 * M });

// ───────── 워터: 물탄 — 둔화·감속 ─────────
const WATER = common('물탄', '💧', 'bolt-water', build(
  { ...STRAIGHT, speed: 500, shots: 1, coef: 1.0, levelMod: 1, interval: 1200 },
  [
    { text: '물탄 1발' },
    { slow: { ratio: 0.25, ms: 1500 }, text: '둔화: 맞은 적 25% 느려짐(1.5초)' },
    { shots: 2, coef: 0.8, text: '물탄 2발(각 80%)' },
    { splash: { radius: 1.2 * M, coef: 0.35 }, text: '충격파: 맞은 자리 1.2m 물보라(35%) + 둔화' },
    { levelMod: 1.2, text: '피해 +20%' },
    { knock: { speed: 360, ms: 140 }, text: '넉백 강화: 맞은 적을 밀어냄' },
    { wave: { every: 4000, radius: 3.2 * M, coef: 1.0 }, text: '진화 — 파도: 4초마다 드래곤 주위 3.2m 파도(100%) + 둔화·밀쳐냄' },
  ],
));

// ───────── 아케인: 추적 마력탄 — 분열·추가 발동 ─────────
const ARCANE = common('추적 마력탄', '🔮', 'bolt-arcane', build(
  { ...STRAIGHT, speed: 520, homing: Math.PI * 1.5, shots: 1, coef: 0.9, levelMod: 1, interval: 1200 },
  [
    { text: '적을 쫓는 마력탄 1발(90%)' },
    { shots: 2, coef: 0.7, text: '마력탄 2발(각 70%)' },
    { homing: Math.PI * 4, speed: 620, text: '추적 강화: 더 빠르고 날카롭게 꺾임' },
    { shots: 3, coef: 0.6, text: '마력탄 3발(각 60%)' },
    { levelMod: 1.2, text: '피해 +20%' },
    { split: { count: 2, coef: 0.3, homing: 0 }, text: '적중 시 분열: 작은 마력탄 2개(각 30%)로 갈라짐' },
    { split: { count: 3, coef: 0.35, homing: Math.PI * 3 }, text: '진화 — 분열 + 추적: 3개(각 35%)로 갈라져 다른 적을 쫓음' },
  ],
), { life: 2000 });

// ───────── 신규 1묶음(2026-11-22) — 수치는 AI 1차안: 공격력 100 기준 Lv.5 단일 대상 DPS가 레드(152.9)와 크게 벌어지지 않게 ─────────
// 샌드: 모래 산탄 — 짧은 사거리 부채꼴 + 약화. 단일 DPS(공격력 100): Lv.1 90 · Lv.5 140 · Lv.6 151
const SAND = common('모래 산탄', '🏜️', 'bolt-sand', build(
  { ...STRAIGHT, speed: 620, shots: 3, coef: 0.45, levelMod: 1, interval: 1000, spread: 0.5, weaken: { ratio: 0.15, ms: 2000 } },
  [
    { text: '가장 가까운 적 쪽으로 모래 3발 부채꼴(각 45%, 짧은 사거리) + 약화(적 공격 피해 −15%, 2초)' },
    { levelMod: 1.15, text: '피해 +15%' },
    { shots: 4, coef: 0.4, text: '모래 4발(각 40%)' },
    { weaken: { ratio: 0.2, ms: 2500 }, text: '약화 강화: 적 공격 피해 −20%, 2.5초' },
    { spread: 0.8, levelMod: 1.4, text: '부채꼴 넓어짐 + 피해 +40%' },
    { shots: 5, coef: 0.36, text: '모래 5발(각 36%)' },
    { explodeEvery: 5, explosion: { radius: 1.6 * M, coef: 1.2, color: 0xd8b27a }, text: '진화 — 모래 기둥: 5번째 공격마다 맞은 자리 1.6m 모래 폭발(120%)' },
  ],
), { range: 7.2 * M, life: 650 });

// 스틸: 강철 원반 — 관통하며 날아갔다가 드래곤에게 되돌아옴(갈 때·올 때 각 1회 적중). Lv.1 86 · Lv.5 139 · Lv.7 203
const STEEL = common('강철 원반', '⚙️', 'bolt-steel', build(
  { ...STRAIGHT, speed: 520, shots: 1, coef: 0.6, levelMod: 1, interval: 1400, pierce: 99, returning: { dist: 6 * M, mult: 1 } },
  [
    { text: '원반 1개(60%): 적을 꿰뚫고 6m 날아간 뒤 되돌아오며 다시 맞힘' },
    { levelMod: 1.15, text: '피해 +15%' },
    { shots: 2, coef: 0.5, text: '원반 2개(각 50%)' },
    { scale: 1.4, text: '원반 크기 +40%' },
    { levelMod: 1.3, text: '피해 +30%' },
    { interval: 1200, text: '던지는 간격 1.4 → 1.2초' },
    { returning: { dist: 6 * M, mult: 1.5 }, text: '진화 — 되돌아올 때 피해 ×1.5' },
  ],
), { range: 9 * M, life: 2600 });

// 블룸: 씨앗 폭탄 — 적 발밑에 씨앗 → 0.6초 뒤 덩굴 폭발 + 속박. 단일 DPS Lv.1 75 · Lv.5 114 · Lv.6 125(범위·속박형이라 단일은 낮게)
// 제작자 플레이(2026-11-22): "너무 안 좋다" → 처음부터 씨앗 2개 · 범위 1.3 → 1.8m(Lv.5 2.3m) · 0.8 → 0.6초 · 화려한 폭발 연출.
// (그 전 봇 측정은 계수 1.1 때 4/4라 −18% 했었음 — 사람이 쓸 때는 씨앗이 늦게 터져 빗나가는 느낌이 더 컸음)
const BLOOM = common('씨앗 폭탄', '🌱', 'bolt-seed', build(
  { ...STRAIGHT, speed: 0, shots: 2, coef: 0.65, levelMod: 1, interval: 1300, root: 1000, seed: { delay: 600, radius: 1.8 * M } },
  [
    { text: '적 발밑에 씨앗 2개(각 65%) → 0.6초 뒤 1.8m 꽃 폭발 + 속박 1초(이동 불가)' },
    { levelMod: 1.15, text: '피해 +15%' },
    { shots: 3, coef: 0.55, text: '씨앗 3개(각 55%)' },
    { root: 1500, text: '속박 1.5초' },
    { seed: { delay: 600, radius: 2.3 * M }, levelMod: 1.35, text: '폭발 범위 2.3m + 피해 +35%' },
    { shots: 4, coef: 0.48, text: '씨앗 4개(각 48%)' },
    { seed: { delay: 600, radius: 2.3 * M, flower: true }, text: '진화 — 터진 자리에 꽃 3초: 드래곤이 닿으면 최대 HP 1% 회복(판당 20회)' },
  ],
), { range: 10 * M });

// ───────── 신규 2묶음(2026-11-22) — 수치는 AI 1차안 ─────────
// 하울: 음파 고리 — 드래곤 둘레로 퍼지는 고리(모든 방향·적 관통). 범위형이라 단일 DPS는 낮게: Lv.1 65 · Lv.5 126 · Lv.6 142
// 봇 측정(2026-11-22): 보스 처치가 느려(166~217초) 계수 +6%
const HOWL = common('음파 고리', '🔊', 'bolt-sound', build(
  { ...STRAIGHT, speed: 0, shots: 1, coef: 0.85, levelMod: 1, interval: 1300, pulse: { radius: 3.2 * M, layers: 1 } },
  [
    { text: '드래곤 둘레로 퍼지는 음파 고리(3.2m, 85%): 닿은 모든 적에게 한 번씩(엘리트·보스 ×1.6)' },
    { levelMod: 1.15, text: '피해 +15%' },
    { pulse: { radius: 3.8 * M, layers: 1 }, text: '고리 범위 3.8m' },
    { levelMod: 1.3, text: '피해 +30%' },
    { pulse: { radius: 3.8 * M, layers: 2 }, coef: 0.63, text: '고리 2겹(각 63%)' },
    { interval: 1150, text: '고리 간격 1.3 → 1.15초' },
    { pulse: { radius: 3.8 * M, layers: 2, stunEvery: 3, stunMs: 500 }, text: '진화 — 3번째 고리마다 일반 적 0.5초 기절' },
  ],
), { range: 3.8 * M });

// 크림슨: 진홍 낫 — 가까운 적 쪽 반원 근접 베기(부채꼴 안 모든 적). Lv.1 100 · Lv.5 125 · Lv.6 145
// 봇 측정(2026-11-22): 총 피해가 레드의 1.8배 → 계수 −8%
const CRIMSON = common('진홍 낫', '🌙', 'bolt-crescent', build(
  { ...STRAIGHT, speed: 0, shots: 1, coef: 1.1, levelMod: 1, interval: 1100, melee: { range: 3 * M, arc: 2.2 } },
  [
    { text: '가장 가까운 적 쪽으로 반원 베기(3m, 110%) — 범위 안 모든 적' },
    { levelMod: 1.15, text: '피해 +15%' },
    { melee: { range: 3.6 * M, arc: 2.2 }, text: '베기 범위 3.6m' },
    { levelMod: 1.25, text: '피해 +25%' },
    { melee: { range: 3.6 * M, arc: 2.2, back: true }, text: '앞뒤로 두 번 베기' },
    { interval: 950, text: '베기 간격 1.1 → 0.95초' },
    { melee: { range: 3.6 * M, arc: 2.2, back: true, spinEvery: 5 }, text: '진화 — 5번째마다 360° 회전 베기(×1.5)' },
  ],
), { range: 3.6 * M }); // 봇 측정(10단계): 2.4m는 보스를 피하며 싸울 때 거의 닿지 않아 시간 초과 → 3m(Lv.3 3.6m)

// 미러: 반사 광탄 — 맞힌 뒤 3.5m 안 다른 적으로 튕김(튕길 때마다 −15%). Lv.1 83 · Lv.5 137(튕김 피해 별도)
// 봇 측정(2026-11-22): 클리어 3/4·총 피해 레드의 1.6배 → 계수 −9%
const MIRROR = common('반사 광탄', '💎', 'bolt-prism', build(
  { ...STRAIGHT, speed: 700, shots: 1, coef: 0.95, levelMod: 1, interval: 1150, bounce: 2, bounceFalloff: 0.15 },
  [
    { text: '빠른 광탄 1발(95%): 맞힌 뒤 다른 적으로 2번 튕김(튕길 때마다 −15%)' },
    { levelMod: 1.2, text: '피해 +20%' },
    { bounce: 3, text: '튕김 3번' },
    { shots: 2, coef: 0.78, text: '광탄 2발(각 78%)' },
    { levelMod: 1.35, text: '피해 +35%' },
    { bounce: 4, text: '튕김 4번' },
    { bounceFalloff: 0, text: '진화 — 튕겨도 피해가 줄지 않음' },
  ],
), { life: 1800 });

// ───────── 신규 3묶음(2026-11-22, 제작자 결정): 시간 정지·끌어당김 상태·상태이상 섞기 대신 단순한 피해형 기본 공격 ─────────
// 전설 3종은 60초 전용 스킬이 없고, 기본 공격 N회마다 자동으로 나가는 고유 공격이 있다(src/data/signature.ts kind 'counter').
// 크로노: 시곗바늘 화살 — 빠른 직선 화살. Lv.1 92 · Lv.5 139 · Lv.6 156
const CHRONO = common('시곗바늘 화살', '🕰️', 'bolt-clock', build(
  { ...STRAIGHT, speed: 950, shots: 2, coef: 0.55, levelMod: 1, interval: 900 },
  [
    { text: '빠른 시곗바늘 화살 2발(각 55%)' },
    { levelMod: 1.15, text: '피해 +15%' },
    { pierce: 1, text: '관통 1회' },
    { shots: 3, coef: 0.48, text: '화살 3발(각 48%)' },
    { levelMod: 1.3, text: '피해 +30%' },
    { interval: 800, text: '쏘는 간격 0.9 → 0.8초' },
    { pierce: 3, text: '진화 — 관통 3회' },
  ],
), { life: 1300 });

// 보이드: 중력 구슬 — 느리고 묵직한 관통 구슬. Lv.1 100 · Lv.5 150
const VOID = common('중력 구슬', '🌀', 'bolt-void', build(
  { ...STRAIGHT, speed: 380, shots: 1, coef: 1.3, levelMod: 1, interval: 1300, pierce: 1, scale: 1.4 },
  [
    { text: '느리고 묵직한 중력 구슬 1개(130%), 관통 1회' },
    { levelMod: 1.15, text: '피해 +15%' },
    { pierce: 2, scale: 1.6, text: '구슬 크기 +15% · 관통 2회' },
    { shots: 2, coef: 1.0, text: '구슬 2개(각 100%)' },
    { levelMod: 1.3, text: '피해 +30%' },
    { splash: { radius: 1.2 * M, coef: 0.4 }, text: '맞힌 자리 1.2m 중력 파편(40%)' },
    { explodeEvery: 3, explosion: { radius: 2.2 * M, coef: 1.4, color: 0x7c4dff }, text: '진화 — 3번째 공격마다 2.2m 중력 폭발(140%)' },
  ],
), { life: 2600 });

// 오로라: 분광 빛살 — 적을 따라가는 빛살. Lv.1 105 · Lv.5 151 · Lv.7 163
const AURORA = common('분광 빛살', '🌈', 'bolt-aurora', build(
  { ...STRAIGHT, speed: 760, homing: Math.PI * 2, shots: 2, coef: 0.7, levelMod: 1, interval: 1000 },
  [
    { text: '적을 따라가는 빛살 2발(각 70%)' },
    { levelMod: 1.15, text: '피해 +15%' },
    { pierce: 1, text: '관통 1회' },
    { shots: 3, coef: 0.58, text: '빛살 3발(각 58%)' },
    { levelMod: 1.3, text: '피해 +30%' },
    { split: { count: 2, coef: 0.3, homing: Math.PI * 2 }, text: '적중 시 작은 빛 2개로 갈라짐(각 30%)' },
    { shots: 4, coef: 0.5, text: '진화 — 빛살 4발(각 50%)' },
  ],
), { life: 1800 });

// ───────── 10종 정의 ─────────
// 기본 능력치: 기획 수정안 v1.2 2장 표(Lv.1·1성·장비·연구소 미적용 기준). 레드는 기존과 같은 10 / 100 / 260.
// 2026-11-23 밤 19종 봇 측정(10단계·시드 3개, docs/SKINS.md 9절)으로 기본 공격력 조정(AI 1차안):
// 하울 9.5→10.5 · 스틸 10→11 · 샌드 10.2→11(느린 쪽, 하울은 3판 중 2판 시간 초과) / 미러 12→11.3 · 오로라 14→13.3(전설·영웅 중 너무 빠름).
// 스톤도 느리지만 기획서 v1.2 확정 값이라 그대로(3판 모두 클리어한 방어형). 기존 10종 값은 건드리지 않음.
/**
 * 모든 드래곤 기본 공격력 상향(2026-11-26 제작자 결정, 매우 어려움과 함께 — docs/VERY_HARD.md 6절). 표의 숫자는 그대로 두고 여기서 곱한다.
 * 공격력이 오르면 전투력(CP)도 함께 오른다(CP ∝ 공격력^0.75). 수치는 AI 1차안.
 */
export const ATTACK_UP = 1.3;
const B = (baseAttack: number, baseHp: number, baseMoveSpeed: number) => ({ baseAttack: Math.round(baseAttack * ATTACK_UP * 100) / 100, baseHp, baseMoveSpeed });


// ───────── 신규 4묶음(2026-11-27, 제작자 기획 — 수치는 AI 1차안, 봇 측정 후 조정) ─────────
// 기어스(희귀): 소형 포탑 설치 → 포탑이 자동 공격. 드래곤 자신은 쏘지 않는다(포탑 자리에서 사거리)
const GEARS = common('소형 포탑', '⚙️', 'bolt-gear', build(
  { ...STRAIGHT, speed: 640, shots: 1, coef: 0.2, levelMod: 1, interval: 2500, turret: { max: 2, life: 8000, fire: 900, range: 8 * M } },
  [
    { text: '발밑에 소형 포탑 설치(최대 2대, 8초) — 포탑이 0.9초마다 가까운 적에게 포탄(20%)' }, // 봇(쉬움 10단계, 11/28): 22% 5:14(희귀 블랙 5:42·화이트 6:15보다 빠름) / 17% 8:30 실패·7:14(기본 레드 7:14 수준) → 20%
    { levelMod: 1.2, text: '피해 +20%' },
    { turret: { max: 3, life: 8000, fire: 900, range: 8 * M }, text: '포탑 최대 3대' },
    { turret: { max: 3, life: 8000, fire: 750, range: 8 * M }, text: '포탑 사격 간격 0.9 → 0.75초' },
    { levelMod: 1.45, text: '피해 +25%' },
    { turret: { max: 4, life: 9000, fire: 750, range: 8.5 * M }, text: '포탑 최대 4대 · 9초 유지' },
    { shots: 2, text: '진화 — 포탑이 2발씩 쏨' },
  ],
), { range: 9 * M });
// 챕터 2 신규 A(희귀 · 불, 기획 v1.0 3절) [임시]: 덩어리를 던져 웅덩이를 깔고, 웅덩이 4개가 차면 오래된 것부터 차례로 분화
/** A 웅덩이: 화면에 동시에 남는 최대 개수(분화 차례 기다리는 것 포함, 넘으면 가장 오래된 것이 굳어 사라짐) · 길 조각 최대 · 쉬는 그림 최대 */
export const ND_LAVA_CAP = { pools: 8, paths: 6, spare: 12 } as const;
const ND2A_LAVA = { blast: 1.0 * M, pool: 2 * M, tick: 0.12, life: 8000, need: 4, gap: 120, erupt: { radius: 1.4 * M, coef: 0.75 } };
const ND2A = common('용암 덩어리', '🌋', 'bolt-fire', build(
  { ...STRAIGHT, shots: 1, coef: 0.8, levelMod: 1, interval: 1700, lava: ND2A_LAVA },
  [
    { text: '용암 덩어리로 웅덩이를 깔고 4개가 차면 모두 분화' },
    { levelMod: 1.15, text: '피해 +15%' },
    { lava: { ...ND2A_LAVA, pool: 2.4 * M }, text: '웅덩이 지름 2.4m' },
    { shots: 2, coef: 0.65, lava: { ...ND2A_LAVA, pool: 2.4 * M }, text: '덩어리 2개(각 65%)' },
    { levelMod: 1.45, text: '피해 +30%' },
    { interval: 1500, text: '간격 1.7 → 1.5초' },
    { lava: { ...ND2A_LAVA, pool: 2.4 * M, shards: { count: 3, coef: 0.35 } }, text: '진화 — 분화 파편' },
  ],
), { range: 8 * M });
// 챕터 2 신규 B(영웅 · 대지, 기획 v1.0 1절) [임시]: 사슬로 앞선 적 + 둘레 적을 낚아 한 점에서 부딪쳐 폭발
const ND2B = common('사슬 낚기', '⛓️', 'bolt-rock', build(
  { ...STRAIGHT, shots: 1, coef: 1.2, levelMod: 1, interval: 1300, snag: { count: 3, radius: 3.5 * M, blast: 1.6 * M, bonusPer: 0.1 } },
  [
    { text: '사슬로 3마리를 낚아 부딪쳐 폭발' },
    { levelMod: 1.15, text: '피해 +15%' },
    { snag: { count: 3, radius: 4.5 * M, blast: 1.6 * M, bonusPer: 0.1 }, text: '더 넓게 낚기' },
    { snag: { count: 3, radius: 4.5 * M, blast: 2.0 * M, bonusPer: 0.1 }, text: '폭발 반경 1.6 → 2.0m' },
    { levelMod: 1.45, text: '피해 +30%' },
    { interval: 1100, text: '간격 1.3 → 1.1초' },
    { snag: { count: 5, radius: 4.5 * M, blast: 2.0 * M, bonusPer: 0.1 }, text: '진화 5마리 낚기' },
  ],
), { range: 7 * M });
// 챕터 2 신규 C(영웅 · 생명, 기획 v1.0 2절) [임시]: 날개 무리가 사냥감을 물고, 무리 전체 12번 물면 본체가 내리쳐 무리 폭발
const ND2C = common('날개 무리', '🪲', 'bolt-leaf', build(
  { ...STRAIGHT, shots: 1, coef: 0.2, levelMod: 1, interval: 800, swarm: { wings: 4, need: 12, blast: 1.2 * M, blastCoef: 0.9 } },
  [
    { text: '날개 무리가 12번 물면 터뜨리기' },
    { levelMod: 1.15, text: '피해 +15%' },
    { swarm: { wings: 5, need: 12, blast: 1.2 * M, blastCoef: 0.9 }, text: '날개 5마리' },
    { interval: 700, text: '물기 간격 0.8 → 0.7초' },
    { levelMod: 1.45, text: '피해 +30%' },
    { swarm: { wings: 5, need: 12, blast: 1.5 * M, blastCoef: 1.1 }, text: '폭발 반경 1.5m 피해 110%' },
    { swarm: { wings: 6, need: 12, blast: 1.5 * M, blastCoef: 1.1, nest: true }, text: '진화 둥지' },
  ],
), { range: 9 * M });
// 실바(영웅): 나뭇가지 탄, 같은 적을 연속으로 맞히면 굵은 가지가 뻗어 추가 공격
// 2026-11-27 제작자 결정: 나뭇가지 탄 → 드래곤 둘레에 식물을 소환(강화할수록 1 → 2 → 3개), 식물이 잎을 쏜다. 드래곤 자신은 쏘지 않음
const SILVA = common('세계수 새싹', '🌱', 'bolt-leaf', build(
  { ...STRAIGHT, speed: 680, shots: 1, coef: 0.9, levelMod: 1, interval: 1000, plant: { count: 1, fire: 1000, range: 7 * M } },
  [
    { text: '드래곤 곁에 식물 1개 소환 — 1초마다 가까운 적에게 잎(90%)' },
    { levelMod: 1.15, text: '피해 +15%' },
    { coef: 0.6, plant: { count: 2, fire: 1000, range: 7 * M }, text: '식물 2개(잎 각 60%)' },
    { plant: { count: 2, fire: 850, range: 7 * M }, text: '잎 쏘는 간격 1.0 → 0.85초' },
    { levelMod: 1.35, text: '피해 +20%' },
    { coef: 0.45, plant: { count: 3, fire: 850, range: 7.5 * M }, text: '식물 3개(잎 각 45%)' },
    { pierce: 2, scale: 1.3, text: '진화 — 큰 잎: 2명 관통 · 크기 +30%' },
  ],
), { range: 7.5 * M });
// 포지(영웅): 거대한 망치를 던져 맞힌 자리에 충격파
const FORGE = common('대장장이 망치', '🔨', 'bolt-hammer', build(
  { ...STRAIGHT, speed: 430, shots: 1, coef: 0.9, levelMod: 1, interval: 1300, splash: { radius: 1.6 * M, coef: 0.4 } }, // 11/28 봇: 4:42로 영웅 중 빠른 편 → −10%
  [
    { text: '망치 1개(90%) — 맞힌 자리에 1.6m 충격파(40%)' },
    { levelMod: 1.15, text: '피해 +15%' },
    { splash: { radius: 2 * M, coef: 0.6 }, text: '충격파 2m(60%)' },
    { shots: 2, coef: 0.9, text: '망치 2개(각 90%)' },
    { levelMod: 1.35, text: '피해 +20%' },
    { interval: 1100, text: '던지는 간격 1.3 → 1.1초' },
    { splash: { radius: 2.4 * M, coef: 0.9, knock: 320 }, text: '진화 — 충격파 2.4m(90%) + 밀쳐냄' },
  ],
), { range: 10 * M, life: 1900 });
// 크리스탈(영웅): 수정 창을 전방으로 연속 발사, 적 무리를 관통
const CRYSTAL = common('수정 창', '🔷', 'bolt-crystal', build(
  { ...STRAIGHT, speed: 780, shots: 1, coef: 0.64, levelMod: 1, interval: 1050, pierce: 2 }, // 11/28 봇: 4:13으로 모든 드래곤보다 빠름(관통+관통 가중) → 82 → 64%
  [
    { text: '수정 창 1발(64%) — 적 2명 관통' },
    { levelMod: 1.15, text: '피해 +15%' },
    { pierce: 4, text: '관통 4명' },
    { shots: 2, coef: 0.7, text: '수정 창 2발(각 70%)' },
    { levelMod: 1.35, text: '피해 +20%' },
    { interval: 900, text: '쏘는 간격 1.05 → 0.9초' },
    { pierce: 8, scale: 1.4, text: '진화 — 거대한 수정 창: 8명 관통 · 크기 +40%' },
  ],
), { range: 13 * M, life: 1500 });
// 바하무트(전설): 에너지 브레스로 전방을 쓸어버림(부채꼴 범위 안 모든 적)
const BAHAMUT = common('용왕의 브레스', '🐲', 'bolt-breath', build(
  { ...STRAIGHT, speed: 0, shots: 1, coef: 1.45, levelMod: 1, interval: 900, melee: { range: 4.6 * M, arc: 1.2 } }, // 11/28 봇: 115% 6:23 · 130% 6:34/5:27 — 전설 평균(아케인 6:23·보이드 4:33·오로라 4:34)보다 느림 → 145% // 봇: 4m는 보스를 피하며 잘 안 닿아 영웅보다 느림 → 4.6m·115%
  [
    { text: '전방 4.6m 부채꼴 에너지 브레스(145%) — 범위 안 모든 적' },
    { levelMod: 1.15, text: '피해 +15%' },
    { melee: { range: 5.4 * M, arc: 1.4 }, text: '브레스 5.4m · 더 넓게' },
    { levelMod: 1.3, text: '피해 +15%' },
    { interval: 780, text: '브레스 간격 0.9 → 0.78초' },
    { burn: true, text: '용왕의 열기: 맞은 적 화상' },
    { melee: { range: 5.4 * M, arc: 1.4, spinEvery: 4 }, text: '진화 — 4번째마다 360° 브레스(×1.5)' },
  ],
), { range: 5.4 * M });

export const DRAGONS: Record<DragonId, DragonDef> = {
  red: { id: 'red', name: '레드 드래곤', short: '레드', element: 'fire', rarity: 'starter', role: '안정적인 범용 딜러', color: 0xd23b2a, accent: 0xff9a3c, belly: 0xf3d6a2, ...B(10, 100, 260), trait: { id: 'burnBonus', text: '5성부터: 화상 상태 적에게 피해 +20%', value: 0.2 }, basic: RED },
  blue: { id: 'blue', name: '빙하 드래곤', short: '빙하', element: 'ice', rarity: 'epic', role: '둔화·빙결', color: 0x9cc8f0, accent: 0xe3f4ff, belly: 0xdcecff, ...B(11.5, 125, 260), trait: { id: 'slowBonus', text: '둔화된 적에게 추가 피해 +20%', value: 0.2 }, basic: BLUE },
  yellow: { id: 'yellow', name: '옐로 드래곤', short: '옐로', element: 'lightning', rarity: 'common', role: '연쇄 공격', color: 0xf2c230, accent: 0xfff27a, belly: 0xfff0c2, ...B(10.5, 95, 270), trait: { id: 'chainRelief', text: '연쇄 공격 피해 감소율 20% 완화', value: 0.2 }, basic: YELLOW },
  green: { id: 'green', name: '그린 드래곤', short: '그린', element: 'poison', rarity: 'common', role: '지속 피해', color: 0x4f9a3a, accent: 0xa35cff, belly: 0xc9e6a0, ...B(9.8, 110, 255), trait: { id: 'poisonDuration', text: '중독 지속시간 +30%', value: 0.3 }, basic: GREEN },
  white: { id: 'white', name: '화이트 드래곤', short: '화이트', element: 'light', rarity: 'rare', role: '관통·회복', color: 0xf2efe6, accent: 0xe7c25a, belly: 0xffffff, ...B(10.8, 120, 255), trait: { id: 'killHeal', text: '기본 공격 처치 시 2% 확률로 최대 HP 1% 회복', value: 0.02 }, basic: WHITE },
  black: { id: 'black', name: '블랙 드래곤', short: '블랙', element: 'dark', rarity: 'rare', role: '관통·추가 피해', color: 0x2e2540, accent: 0xa66bff, belly: 0x4a3d63, ...B(12, 100, 260), trait: { id: 'execute', text: 'HP 30% 이하인 적에게 기본 공격 피해 +20%', value: 0.2 }, basic: BLACK },
  stone: { id: 'stone', name: '스톤 드래곤', short: '스톤', element: 'earth', rarity: 'rare', role: '넉백·방어', color: 0x8d7558, accent: 0x7fae4e, belly: 0xb9a383, ...B(10.5, 135, 240), trait: { id: 'guard', text: '받는 피해 −10%', value: 0.1 }, basic: STONE },
  wind: { id: 'wind', name: '윈드 드래곤', short: '윈드', element: 'wind', rarity: 'epic', role: '다중 투사체·연사', color: 0x6fd6b8, accent: 0xd8fff3, belly: 0xe6fff7, ...B(12, 105, 285), trait: { id: 'swift', text: '이동속도 +10%', value: 0.1 }, basic: WIND },
  water: { id: 'water', name: '워터 드래곤', short: '워터', element: 'water', rarity: 'common', role: '둔화·감속', color: 0x2fa6d9, accent: 0xff9ec4, belly: 0xbdeeff, ...B(10, 105, 255), trait: { id: 'slowDuration', text: '기본 공격 둔화 지속시간 +15%', value: 0.15 }, basic: WATER },
  sand: { id: 'sand', name: '샌드 드래곤', short: '샌드', element: 'sand', rarity: 'common', role: '근거리 산탄·약화', color: 0xd9b27c, accent: 0xc8643c, belly: 0xf1e0c0, ...B(11, 115, 255), trait: { id: 'weakGuard', text: '약화된 적에게 받는 피해 −15%', value: 0.15 }, basic: SAND },
  steel: { id: 'steel', name: '스틸 드래곤', short: '스틸', element: 'steel', rarity: 'common', role: '되돌아오는 원반·관통', color: 0x9aa3ad, accent: 0xff8a2a, belly: 0xc9d0d6, ...B(11, 125, 255), trait: { id: 'returnBonus', text: '되돌아오는 원반 피해 +20%', value: 0.2 }, basic: STEEL },
  bloom: { id: 'bloom', name: '블룸 드래곤', short: '블룸', element: 'bloom', rarity: 'rare', role: '지연 폭발·속박', color: 0xf48fb1, accent: 0x9ccc65, belly: 0xf1f8e0, ...B(10.5, 110, 260), trait: { id: 'rootBonus', text: '속박된 적에게 피해 +20%', value: 0.2 }, basic: BLOOM },
  howl: { id: 'howl', name: '하울 드래곤', short: '하울', element: 'sound', rarity: 'rare', role: '관통 음파·광역', color: 0x2f4fd6, accent: 0xcfd8e6, belly: 0xdde6ff, ...B(10.5, 110, 280), trait: { id: 'resonance', text: '음파 고리가 맞힌 적 1마리당 그 고리 피해 +2%(최대 +20%)', value: 0.02 }, basic: HOWL },
  crimson: { id: 'crimson', name: '크림슨 드래곤', short: '크림슨', element: 'blood', rarity: 'epic', role: '근접 베기·흡수', color: 0x8e1b3a, accent: 0xe0b44a, belly: 0xd88a9a, ...B(13, 115, 270), trait: { id: 'drain', text: '흡수: 기본 공격 피해의 1%만큼 HP 회복(1초에 최대 HP 1%까지)', value: 0.01 }, basic: CRIMSON },
  mirror: { id: 'mirror', name: '미러 드래곤', short: '미러', element: 'mirror', rarity: 'epic', role: '튕기는 탄', color: 0xd8dde6, accent: 0x9be7ff, belly: 0xf4f6fa, ...B(11.3, 95, 285), trait: { id: 'bounceBonus', text: '튕긴 탄 피해 +15%', value: 0.15 }, basic: MIRROR },
  chrono: { id: 'chrono', name: '크로노 드래곤', short: '크로노', element: 'time', rarity: 'legendary', role: '빠른 화살·시계 폭탄', color: 0x9c5b2e, accent: 0x1f2d5c, belly: 0xe7c9a0, ...B(14, 115, 270), trait: { id: 'eliteHunter', text: '엘리트·보스에게 피해 +15%', value: 0.15 }, basic: CHRONO },
  void: { id: 'void', name: '보이드 드래곤', short: '보이드', element: 'gravity', rarity: 'legendary', role: '묵직한 구슬·블랙홀', color: 0x3a3d45, accent: 0xbfe9ff, belly: 0x6b6f7a, ...B(14.5, 125, 255), trait: { id: 'fullHp', text: 'HP 70% 이상인 적에게 피해 +20%', value: 0.2 }, basic: VOID },
  aurora: { id: 'aurora', name: '오로라 드래곤', short: '오로라', element: 'aurora', rarity: 'legendary', role: '추적 빛살·극광 휩쓸기', color: 0x1e2a6e, accent: 0x7cf2c4, belly: 0xd9e6ff, ...B(13.3, 120, 275), trait: { id: 'allBonus', text: '모든 피해 +10%', value: 0.1 }, basic: AURORA },
  arcane: { id: 'arcane', name: '아케인 드래곤', short: '아케인', element: 'arcane', rarity: 'legendary', role: '분열·추가 발동', color: 0x9b6fe0, accent: 0xff8de8, belly: 0xe9d9ff, ...B(14, 120, 275), trait: { id: 'haste', text: '기본 공격 재사용 대기시간 −10%', value: 0.1 }, basic: ARCANE },
  // 신규 4묶음(2026-11-27, 제작자 기획): 기본 능력치는 같은 등급과 비슷하게(AI 1차안)
  gears: { id: 'gears', name: '기어스 드래곤', short: '기어스', element: 'machine', rarity: 'rare', role: '포탑 설치·자동 공격', color: 0x26a69a, accent: 0xcfd8dc, belly: 0xb2dfdb, ...B(10.5, 115, 260), trait: { id: 'turretHaste', text: '포탑 공격 속도 +15%', value: 0.15 }, basic: GEARS },
  silva: { id: 'silva', name: '실바 드래곤', short: '실바', element: 'forest', rarity: 'epic', role: '식물 소환·잎 발사', color: 0x6d4c41, accent: 0xa1887f, belly: 0xdcedc8, ...B(12, 115, 265), trait: { id: 'focus', text: '같은 적을 연속으로 맞힐 때마다 피해 +4%(최대 5번)', value: 0.04 }, basic: SILVA },
  forge: { id: 'forge', name: '포지 드래곤', short: '포지', element: 'forge', rarity: 'epic', role: '망치 투척·충격파', color: 0x5d4037, accent: 0xff7043, belly: 0xbcaaa4, ...B(13, 125, 250), trait: { id: 'splashBonus', text: '망치 충격파 피해 +25%', value: 0.25 }, basic: FORGE },
  crystal: { id: 'crystal', name: '크리스탈 드래곤', short: '크리스탈', element: 'crystal', rarity: 'epic', role: '관통 수정 창', color: 0xeceff1, accent: 0xffd54f, belly: 0xffffff, ...B(12.5, 110, 270), trait: { id: 'pierceRamp', text: '수정 창이 관통할 때마다 피해 +15%', value: 0.15 }, basic: CRYSTAL },
  bahamut: { id: 'bahamut', name: '바하무트 드래곤', short: '바하무트', element: 'dragonking', rarity: 'legendary', role: '전방 광역 브레스', color: 0x263238, accent: 0xffd54f, belly: 0x90a4ae, ...B(14.5, 125, 270), trait: { id: 'focus', text: '브레스가 같은 적을 연속으로 맞힐 때마다 피해 +5%(최대 5번)', value: 0.05 }, basic: BAHAMUT },
  // 챕터 2 신규 5종 시제품(이름 · 색 · 특성은 임시, 출시 전 기획팀 표로 교체)
  nd2a: { id: 'nd2a', name: '신규 A', short: '신규 A', element: 'fire', rarity: 'rare', role: '웅덩이 깔고 분화', color: 0x8a2d1c, accent: 0xff8a3d, belly: 0x3a2a26, ...B(11, 115, 260), trait: { id: 'eruptBlast', text: '분화 피해 +20%', value: 0.2 }, basic: ND2A },
  nd2b: { id: 'nd2b', name: '신규 B', short: '신규 B', element: 'earth', rarity: 'epic', role: '낚아채 부딪치기', color: 0x6d5a45, accent: 0xb0b0b0, belly: 0xc9b79c, ...B(12, 120, 255), trait: { id: 'snagBlast', text: '충돌 폭발 피해 +20%', value: 0.2 }, basic: ND2B },
  nd2c: { id: 'nd2c', name: '신규 C', short: '신규 C', element: 'forest', rarity: 'epic', role: '날개 무리 물기', color: 0x3f7d3a, accent: 0xc6e86a, belly: 0xdcedc8, ...B(12.5, 105, 275), trait: { id: 'swarmBlast', text: '무리 폭발 피해 +25%', value: 0.25 }, basic: ND2C },
};

export const DRAGON_ORDER: DragonId[] = ['red', 'blue', 'yellow', 'green', 'white', 'black', 'stone', 'wind', 'water', 'arcane', 'sand', 'steel', 'bloom', 'howl', 'crimson', 'mirror', 'chrono', 'void', 'aurora', 'gears', 'silva', 'forge', 'crystal', 'bahamut', 'nd2a', 'nd2b', 'nd2c'];

/**
 * 출시 스위치(2026-11-22): 켜진 드래곤만 상점 뽑기·도감·로비·미션 고르기에 나온다. 저장 데이터는 모든 드래곤 칸을 갖는다.
 * 개발 중 시험: 주소에 ?newdragons=1 을 붙이면 꺼진 드래곤도 보인다(시험용 — 진행 저장은 그대로).
 */
export const DRAGON_RELEASED: Record<DragonId, boolean> = {
  red: true, blue: true, yellow: true, green: true, white: true, black: true, stone: true, wind: true, water: true, arcane: true,
  // 첫 출시(제작자 결정 2026-11-22): 신규 9종 중 5종은 처음부터, 4종(미러·전설 3종)은 "신규 드래곤 업데이트"로
  sand: true, steel: true, bloom: true, howl: true, crimson: true,
  // 제작자 결정 2026-11-23 밤: 남은 4종(미러·크로노·보이드·오로라)도 첫 출시에 함께 → 19종 모두
  mirror: true, chrono: true, void: true, aurora: true,
  // 신규 5종(2026-11-27 기획, 11/28 그림·영상·이펙트가 모두 와서 1.0.4에 공개)
  gears: true, silva: true, forge: true, crystal: true, bahamut: true,
  // 챕터 2 신규 5종 시제품: 출시 전까지 꺼 둠(?newdragons=1 시험 주소에서만)
  nd2a: false, nd2b: false, nd2c: false,
};
/**
 * 신화 드래곤 등급(챕터 2 신규 5종 기획 v1.0 · 관리자팀 확정안 12/24) [임시]
 * - show: 화면 스위치. 끄면 신화 드래곤은 도감 · 로비 · 편성 · 상점 · 디펜스 어디에도 안 보여요(출시 전 기본 끔, ?newdragons=1 시험 주소에서는 보임)
 * - unlockFragments: 미보유 해금 조각 수(전설 160보다 많게, 임시 240) · essenceToFragments: 중복 정수 1개 = 조각 수(임시 120)
 * - 상자 · 무작위 조각 · 카드 보상 후보에서는 늘 빠져요(economy Rarity에 신화가 없음). 얻는 길은 패스 · 이벤트에서 따로 정해요.
 */
export const MYTHIC_DRAGON = { show: false, unlockFragments: 240, essenceToFragments: 120 };
/** 화면에 보여도 되는 드래곤인지(출시 스위치 + 신화 스위치) */
export const dragonShown = (id: DragonId): boolean => DRAGON_RELEASED[id] && (DRAGONS[id].rarity !== 'mythic' || MYTHIC_DRAGON.show);
const PREVIEW_NEW = typeof location !== 'undefined' && new URLSearchParams(location.search).has('newdragons');
/** 화면·뽑기에 쓰는 드래곤 목록(출시된 것 + 시험 주소면 전부) */
export const releasedDragons = (): DragonId[] => DRAGON_ORDER.filter((id) => dragonShown(id) || PREVIEW_NEW);

const RARITY_RANK: Record<DragonRarity, number> = { starter: 0, common: 1, rare: 2, epic: 3, legendary: 4, mythic: 5 };
/**
 * 화면에 보이는 드래곤 순서(1.0.5, 제작자 2026-11-29): 레드 → 일반 → 희귀 → 영웅 → 전설, 같은 등급 안에서는 DRAGON_ORDER 순서.
 * 뽑기 후보(releasedDragons·poolOf)는 순서를 바꾸지 않는다(같은 시드 → 같은 결과 유지).
 */
export const displayDragons = (): DragonId[] =>
  releasedDragons()
    .map((id, i) => ({ id, i }))
    .sort((a, b) => RARITY_RANK[DRAGONS[a.id].rarity] - RARITY_RANK[DRAGONS[b.id].rarity] || a.i - b.i)
    .map((x) => x.id);

// ───────── 영구 육성 (6단계 기획서 6장) ─────────
export const GROWTH = {
  maxLevel: 40, // v1.2: 30 → 40
  attackPerLevel: 0.01, // Lv.1 초과 레벨마다 +1% (Lv.40 = +39%)
  hpPerLevel: 0.015, // Lv.40 = +58.5%
  maxStars: 5,
  starCost: [20, 40, 80, 160], // 1→2, 2→3, 3→4, 4→5성
  /**
   * 레벨업 골드 비용: ceil(60 × 1.12^(현재레벨−1)). Lv.1→30 누적 12,890G(기존 그대로).
   * Lv.31→40은 같은 곡선을 연장(제작자 결정 2026-11-18, 임시 밸런스 수치).
   */
  levelCost: (level: number) => Math.ceil(60 * Math.pow(1.12, level - 1)),
  /** 레벨업 카드 비용(v1.2 5장): 도달 레벨 2~10 1장 · 11~20 2장 · 21~30 3장 · 31~40 4장 → Lv.1→40 총 99장 */
  cardCost: (level: number) => (level < 10 ? 1 : level < 20 ? 2 : level < 30 ? 3 : 4),
};

/** 별 등급 보너스(누적): 2성 공격력 +5% · 3성 HP +5% · 4성 특성 강화 · 5성 공격력 +10%·특성 추가 강화 */
export function starBonus(stars: number): { attack: number; hp: number; traitMult: number } {
  return {
    attack: (stars >= 2 ? 0.05 : 0) + (stars >= 5 ? 0.1 : 0),
    hp: stars >= 3 ? 0.05 : 0,
    // v1.2 7장: 레드 외 9종은 1~3성 기본, 4성 ×1.5, 5성 ×2.0
    traitMult: stars >= 5 ? 2 : stars >= 4 ? 1.5 : 1,
  };
}

/** 고유 특성 배율. 레드는 1~4성 비활성(기존 DPS 보존), 5성부터 +20%(v1.2 7장) */
export function traitMultFor(id: DragonId, stars: number): number {
  if (id === 'red') return stars >= 5 ? 1 : 0;
  return starBonus(stars).traitMult;
}

/**
 * 드래곤 화면의 고유 특성 한 줄(1.0.5: 영어에서 "(승급 강화 ×2)"가 붙으면 번역 틀이 깨져 한영이 섞이던 것 —
 * 특성 문장과 꼬리를 같은 틀로 만들어 사전 틀 "고유 특성: {0} (승급 강화 ×{1})" 등이 통째로 잡게 한다)
 */
export function traitLine(id: DragonId, stars: number): string {
  const d = DRAGONS[id];
  const tm = traitMultFor(id, stars);
  const note = id === 'red' ? (tm > 0 ? ' (활성)' : ' (1~4성 비활성)') : tm > 1 ? ` (승급 강화 ×${tm})` : '';
  return `고유 특성: ${d.trait.text}${note}`;
}

export function levelBonus(level: number): { attack: number; hp: number } {
  const n = Math.max(0, Math.min(GROWTH.maxLevel, level) - 1);
  return { attack: n * GROWTH.attackPerLevel, hp: n * GROWTH.hpPerLevel };
}

// ───────── 소환 (6단계 기획서 5장) ─────────
export const SUMMON = {
  pool: releasedDragons().filter((id) => id !== 'red'),
  rarityWeights: { common: 70, rare: 22, epic: 7, legendary: 1 } as Record<Exclude<DragonRarity, 'starter'>, number>,
  rareGuarantee: 10, // 연속 9번 일반이면 10번째는 희귀 이상
  legendaryGuarantee: 90, // 89번 연속 전설이 아니면 90번째는 전설
};

/** 소환권 획득처(원문: 최초 클리어·이벤트·업적·튜토리얼). 수량은 원문 미정 → AI 1차안 */
export const TICKET_REWARDS = {
  tutorial: 1, // 처음 시작(기존 저장 이어받기 포함)
  firstClear: 10, // 단계 첫 클리어
  achievements: [
    { id: 'first-run', text: '첫 출격: 30초 이상 전투', tickets: 1 },
    { id: 'first-elite', text: '엘리트 첫 처치', tickets: 2 },
    { id: 'kills-1000', text: '마수 누적 1,000마리 처치', tickets: 2 },
    { id: 'kills-10000', text: '마수 누적 10,000마리 처치', tickets: 5 },
    { id: 'collector-3', text: '드래곤 3종 보유', tickets: 2 },
  ],
};
