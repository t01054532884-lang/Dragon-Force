import { M } from './stats';
import { SEASON1_ENEMIES } from './season1';
import { SEASON2_ENEMIES } from './season2';

// 적 데이터. 체력은 공격력 10 스케일.
// 1단계 잿빛 숲 5종(4단계 기획서)은 고유 행동 그대로, 2~20단계(7단계 기획서)는 공통 AI 5종 + 보스 패턴 모듈을 데이터로 조합.
export type EnemyKind = string;
export type Rank = 'normal' | 'elite' | 'boss';
/** 1단계 고유 행동 5종 + 7단계 공통 AI(chase 추적 · charge 돌진 · ranged 원거리 · tank 방어 · summoner 소환) + module(엘리트·보스 패턴 모듈) */
export type Behavior = 'flank' | 'charger' | 'moonfang' | 'matriarch' | 'graymane' | 'chase' | 'charge' | 'ranged' | 'tank' | 'summoner' | 'module';

/**
 * 공통 보스·엘리트 패턴(7단계 6장 "피할 수 있는 공통 패턴 언어"). 예고시간은 종류마다 고정(난이도와 무관):
 * 투사체 0.8초 · 돌진 1.0초 · 원형 장판 1.2초 · 충격파 1.3초 · 브레스 1.5초(근접 부채꼴 베기 0.9초).
 * damage는 1단계 기준 값, 실제로는 스테이지 피해 배율을 곱하고 한 방 35% 상한 안에서 들어간다.
 */
export type PatternSpec =
  | { t: 'projectile'; count: number; spread: number; speed: number; damage: number; radial?: boolean; repeat?: number; size?: number }
  | { t: 'charge'; count: number; speed: number; ms: number; then?: PatternSpec }
  | { t: 'area'; count: number; r: number; damage: number; at: 'player' | 'scatter' | 'self'; delayMs?: number; slowPlayer?: boolean }
  | { t: 'shockwave'; r: number; damage: number }
  | { t: 'ring'; inner: number; outer: number; damage: number } // 바깥으로 퍼지는 충격파: 보스 가까이가 안전
  | { t: 'cone'; half: number; r: number; damage: number; breath?: boolean; slowPlayer?: boolean }
  | { t: 'line'; count: number; width: number; length: number; damage: number; cross?: boolean; sequential?: boolean } // 검기·뿌리·가시: 직선 범위
  | { t: 'summon'; kind: string; count: number }
  | { t: 'shield'; ms: number; reduce: number; front?: boolean } // 피해 감소(front면 정면만)
  | { t: 'teleport' } // 짧게 사라졌다가 플레이어 옆(4~5m)으로
  | { t: 'orbs'; count: number; speed: number; lifeMs: number; damage: number } // 느린 추적 구체
  | { t: 'slowZone'; r: number; ms: number; slow: number } // 플레이어 둔화 지대
  // ── 보스 2페이즈 전용(2026-11-25, src/data/bossPhase2.ts) ──
  | { t: 'lineRadial'; count: number; width: number; length: number; damage: number } // 보스 둘레 n방향 직선
  | { t: 'spiral'; waves: number; count: number; speed: number; damage: number; turn: number } // 사방 탄을 조금씩 돌려 여러 번(회전 탄막)
  | { t: 'march'; count: number; r: number; gap: number; damage: number; slowPlayer?: boolean } // 보스에서 드래곤 쪽으로 차례로 터지는 원
  | { t: 'ringWaves'; count: number; step: number; width: number; damage: number } // 안쪽부터 차례로 퍼지는 고리 여러 개
  // ── 21~30단계 새 패턴(1.0.7, src/data/season2.ts) ──
  | { t: 'pull'; at: 'self' | 'near'; count: number; ms: number; speed: number; r: number; damage: number } // 끌어당김(보스 쪽·소용돌이) + 가운데 원
  | { t: 'pendulum'; swings: number; half: number; r: number; damage: number } // 진자: 앞 반원을 좌우로 번갈아 쓸기
  | { t: 'boomerang'; count: number; spread: number; speed: number; range: number; damage: number } // 나갔다 같은 길로 돌아오는 투척
  | { t: 'brand'; ms: number; r: number; damage: number } // 낙인: 표식 뒤 그 자리 폭발
  | { t: 'burrow'; strikes: number; r: number; damage: number } // 모래 잠행: 땅속(피해 감소) → 발밑 솟구침
  | { t: 'safeCircle'; safe: number; outer: number; ms: number; damage: number }; // 안전 원 밖 전체 피해

/** 도형 그림 종류(src/enemyArt.ts) */
export type ArtShape = 'beast' | 'boar' | 'humanoid' | 'knight' | 'mage' | 'archer' | 'slime' | 'spirit' | 'flyer' | 'insect' | 'golem' | 'plant' | 'imp' | 'dragon';

export interface EnemyDef {
  name: string;
  texture: string;
  rank: Rank;
  behavior: Behavior;
  hp: number; // 기본 체력(스테이지 배율 적용 전)
  speed: number; // 초당 px
  contactDamage: number; // 몸에 닿았을 때 드래곤이 받는 피해
  radius: number; // 충돌 원 반지름
  xp: number; // 처치 시 경험치
  // ── 7단계 공통 AI·패턴 설정(없으면 1단계 고유 행동) ──
  art?: { shape: ArtShape; body: number; accent: number; size: number };
  keep?: number; // 원거리·소환형이 유지하는 거리(px)
  shot?: { every: number; speed: number; damage: number; count: number; spread: number; lob?: boolean }; // 원거리형 기본 사격(lob = 곡사: 드래곤 자리에 원 예고 뒤 폭발, 31~35)
  guard?: number; // 방어형: 정면(±60°)에서 받는 피해 감소
  summon?: { kind: string; count: number; every: number; max: number }; // 소환형
  patterns?: PatternSpec[]; // 엘리트·보스: 차례로 돌아가며 사용(시드 재현)
  patterns2?: PatternSpec[]; // HP 50% 이하 강화 패턴
  patternGap?: number; // 패턴 사이 대기(ms)
  phaseAt?: number; // 강화 시작 HP 비율(기본 0.5)
  /** 3페이즈(30단계 최종보스): 이 HP 비율 아래에서 patterns3 */
  phase3At?: number;
  patterns3?: PatternSpec[];
  lifeMs?: number; // 분신: 시간이 지나면 보상 없이 사라짐
  noReward?: boolean; // 소환수·분신: 경험치·처치 보상 없음
  /** 다시 일어남(1.1.3 뼈 병사): 처음 쓰러지면 뼈 더미 ms 동안 남고, 그동안 안 맞으면 체력 hp(비율)로 한 번 다시 일어남. 보상은 최종 처치 때 한 번 */
  revive?: { hp: number; ms: number };
}

const STAGE1: Record<string, EnemyDef> = {
  shadow_wolf: { name: '그림자 늑대', texture: 'wolf', rank: 'normal', behavior: 'flank', hp: 9, speed: 125, contactDamage: 8, radius: 15, xp: 1 },
  iron_boar: { name: '철갑 멧돼지', texture: 'boar', rank: 'normal', behavior: 'charger', hp: 26, speed: 70, contactDamage: 12, radius: 19, xp: 2 },
  moonfang_alpha: { name: '월광송곳니', texture: 'moonfang', rank: 'elite', behavior: 'moonfang', hp: 520, speed: 95, contactDamage: 16, radius: 34, xp: 25 },
  ironback_matriarch: { name: '철갑어미', texture: 'matriarch', rank: 'elite', behavior: 'matriarch', hp: 850, speed: 60, contactDamage: 18, radius: 40, xp: 25 },
  graymane_alpha: { name: '회색갈기 우두머리', texture: 'graymane', rank: 'boss', behavior: 'graymane', hp: 3000, speed: 80, contactDamage: 20, radius: 52, xp: 0, phaseAt: 0.6 },
};

/**
 * 일반 몬스터 재조정(2026-11-20 전투 속도·성장 체감 개선 4번): 몬스터 수 −30%, 대신 한 마리를 "구분하며" 싸우게.
 * - 가벼운 적(기본 체력 15 이하: 늑대·추적·고속·원거리·소환형): 체력 +6, 13~15 사이 → 초반 기본 공격(공격력 10) 2회 명중.
 *   공격력 +30% 정도 성장한 드래곤 + 기본 공격 Lv.2(+20%)면 한 번에 처치(15.6 ≥ 15).
 * - 무거운 적(돌진·방어형 등 15 초과): 체력은 그대로(3~4회). 공격력(접촉·사격 피해)은 올리지 않는다.
 * - 경험치: 보상 있는 일반 몬스터 모두 +1(늑대 1 → 2). 수가 줄어든 만큼 레벨업 속도를 지킨다.
 * 소환수·분신(noReward)은 바꾸지 않는다.
 */
export const NORMAL_RETUNE = { lightMaxHp: 15, hpAdd: 6, hpMin: 13, hpMax: 15, xpAdd: 1 };
function retune(def: EnemyDef): EnemyDef {
  if (def.rank !== 'normal' || def.noReward) return def;
  const R = NORMAL_RETUNE;
  const hp = def.hp <= R.lightMaxHp ? Math.min(R.hpMax, Math.max(R.hpMin, def.hp + R.hpAdd)) : def.hp;
  return { ...def, hp, xp: def.xp + R.xpAdd };
}

export const ENEMIES: Record<EnemyKind, EnemyDef> = Object.fromEntries(
  Object.entries({ ...STAGE1, ...SEASON1_ENEMIES, ...SEASON2_ENEMIES }).map(([k, d]) => [k, retune(d)]),
);

// 군중제어 저항 (기획서 4장): 엘리트는 둔화 효과 60% 감소, 밀치기 거리 30%만. 보스는 밀리지 않음.
export const CC = {
  elite: { slowKeep: 0.4, knockKeep: 0.3 },
  boss: { slowKeep: 0.4, knockKeep: 0 },
  normal: { slowKeep: 1, knockKeep: 1 },
} as const;

// 패턴 수치. 큰 공격은 최소 0.8초 전에 바닥 예고(기획서 5장).
export const PATTERN = {
  wolf: { flankDist: 4 * M, flankOffset: 3 * M }, // 4m 밖에서는 옆으로 돌아 들어온다
  boar: { trigger: 6 * M, windup: 800, dashMs: 500, dashSpeed: 600, stunMs: 900, cooldown: 3200 },
  moonfang: { every: 5600, trigger: 9 * M, windup: 800, dashMs: 420, dashSpeed: 720, curve: 2.2, gap: 600, dashes: 3 }, // 연속 돌진 사이 0.6초 예고
  matriarch: { every: 6000, windup: 1000, dashSpeed: 780, maxMs: 2600, shockR: 3.4 * M, shockWarn: 800, shockDamage: 26, stunMs: 1400 },
  graymane: {
    every: 3000, // 패턴 사이 간격(ms), 2페이즈는 0.75배
    phaseAt: 0.6, // 60% 체력에 패턴 변화
    dash: { windup: 900, gap: 800, ms: 520, speed: 760 }, // 연속 돌진도 매번 0.8초 예고
    claw: { windup: 850, r: 4 * M, halfAngle: 0.7, damage: 24 }, // 전방 부채꼴 할퀴기
    howl: { wolves: 4 }, // 그림자 늑대 소환(보스전 중 유일한 일반 적)
    phase2Dashes: 3,
  },
};

// 한 번에 받는 피해 상한(플레이어 최대 HP 대비, 기획서 5장): 일반 보스·엘리트 35%, 최종보스 45%
export const HIT_CAP = { normal: 1, elite: 0.35, boss: 0.35, finalBoss: 0.45 };
/** 21~30 일반 몹 한 방 상한(1.0.7 봇: 매우 어려움 23·25·29·30에서 일반 몹 한 방이 최대 HP의 54~61% — 즉사 방지) */
export const HIT_CAP_S2_NORMAL = 0.35;

// v1.2 QA: 보스(와 엘리트)는 빙결·기절로 멈추지 않고 이동속도 −15%·1초 둔화로 대체
export const HARD_CC_BOSS = { slow: 0.15, ms: 1000 };
