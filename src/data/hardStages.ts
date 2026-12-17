// 어려움 모드 1~20단계(제작자 기획서 "어려움 모드 1~20단계 신규 개발 기획서 v1.0", 2026-11-21).
// 쉬움(기획서의 "일반 모드") 1~20단계의 몬스터·테마·웨이브 구조를 그대로 쓰고, 아래 데이터로만 차별화한다.
// 숫자는 모두 원문 값. 원문에 없는 것(엘리트 2마리 체력 75%, 시간차 1.5초, 기믹 세부 수치, 보상 루비 수량)은 "AI 1차안" — 실측 후 조정.

export interface HardMechanics {
  /** 1: 보스 HP 50% 이하에서 패턴 간격 −x */
  bossPhaseHaste?: number;
  /** 2·4·7: 같은 슬롯 엘리트 여러 마리의 첫 공격 시간차(ms) */
  eliteStaggerMs?: number;
  /** 3: 보스 공격 범위 배율(예고 시간은 그대로) */
  bossAreaMult?: number;
  /** 4: 같은 슬롯 엘리트 한 마리가 죽으면 남은 엘리트 이동속도 +x */
  eliteDeathHaste?: number;
  /** 6: 엘리트 추격(이동)속도 +x */
  eliteChase?: number;
  /** 8: 보스 원형 공격 뒤 잠시 남는 위험 지대 */
  lingeringZones?: boolean;
  /** 9: 엘리트 HP 비율 이하에서 공격 주기 −haste + 붉은 오라 */
  eliteEnrage?: { at: number; haste: number };
  /** 10·19: 보스 한 마리를 잡으면 남은 보스 공격속도 +x */
  bossKillHaste?: number;
  /** 11: 보스 투사체 패턴이 부채꼴로 +n발 */
  fanShots?: number;
  /** 12: 엘리트가 번갈아(동시에 아님) 주기적 범위 공격(ms) */
  eliteAoeEveryMs?: number;
  /** 13: 보스 HP 비율에서 범위 공격(단계적으로 넓어짐, 안전지대 유지) */
  bossThresholdAoe?: number[];
  /** 14·19·20: 보스 두 마리 역할 분리(근거리 패턴 / 원거리 패턴) */
  bossRoleSplit?: boolean;
  /** 15·20: 보스 HP 비율 이하 광폭화(공격속도만 +haste, 공격력 그대로) */
  bossEnrage?: { at: number; haste: number };
  /** 20: 한 마리를 잡으면 남은 보스 최종 광폭화(공격속도 +x, 예고 시간은 그대로) */
  finalEnrage?: number;
  /** 16: 엘리트 일부 공격이 짧은 지연 뒤 2차 공격 */
  eliteEcho?: boolean;
  /** 18: 보스 일부 공격이 연속 2회 */
  bossEcho?: boolean;
  /** 20: 전용 클리어 연출 */
  finale?: boolean;
  /**
   * 매우 어려움 후보 수식어(2026-11-27, 제작자 선택 대기 — 기본 꺼짐): 일반 적이 죽을 때 chance 확률로 그 자리에
   * ms 예고 뒤 반지름 r(px) 폭발, 피해 = 그 적 접촉 피해 × dmgMult. 예고가 있어 피할 수 있다.
   */
  deathBurst?: { chance: number; r: number; ms: number; dmgMult: number };
}

export interface HardStageDef {
  stageId: number;
  title: string;
  recommendedPowerMultiplier: number;
  arenaSizeMultiplier: number;
  enemyHpMultiplier: number;
  /** 경험치 획득 배율(21~30, 1.0.7): 메테오·번개 없이도 깰 수 있게 적 대신 성장 쪽을 올림 */
  xpMult?: number;
  enemyDamageMultiplier: number;
  startingSkillChoices: number;
  /** [엘리트 1 수, 엘리트 2 수] */
  eliteSpawnCount: [number, number];
  bossSpawnCount: 1 | 2;
  /** 보스가 2마리일 때 한 마리 체력 배율(단독 어려움 보스 = 1) */
  bossHpMultiplier: number;
  /** 엘리트가 2마리일 때 한 마리 체력 배율(AI 1차안 0.75 — 원문 "70~80% 우선 검토") */
  eliteHpEachMultiplier: number;
  specialMechanic: HardMechanics;
  /** 로비·결과 화면에 보일 기믹 한 줄 */
  mechanicText: string;
  /** 최초 클리어 보상(기본 클리어 보상과 따로) — 수량은 AI 1차안, 경제 확인 후 확정 */
  clearReward: { rubies: number; milestone?: boolean };
  /** 전투 길이 보정(없으면 HARD_PACE) — 매우 어려움은 VERY_HARD_PACE(2026-11-26) */
  pace?: { waveKills: number; bossHp: number; eliteHp: number; eliteDmg?: number };
  /** 일반 적 생성 속도 배율(없으면 1) — 매우 어려움 후보(2026-11-27, 기본 꺼짐) */
  spawnMult?: number;
  /** 한 판 회복 물약 최대 개수(없으면 기본 6) — 매우 어려움 후보(2026-11-27, 기본 꺼짐) */
  potionCap?: number;
  /** 보스가 1마리일 때 체력 배율(없으면 1) — 매우 어려움 15단계(챕터 보스 ×1.8)용(2026-11-26) */
  soloBossHpMultiplier?: number;
  /** 화면 난이도 이름(없으면 '어려움') */
  label?: string;
}

const ELITE_EACH = 0.75;
/**
 * 어려움 최초 클리어 루비(종합 개선 기획서 v1.1, 2026-11-21): 단계마다 100(확정),
 * 20단계는 장식 시스템 전까지 장식 대신 추가 300(제안) → 20단계 합계 2,300
 */
const RUBY = 100;
const MILESTONE: Record<number, number> = { 20: 300, 25: 300, 30: 800, 35: 300, 40: 500 }; // 40: 1부 마지막(1.1.3 기획서 1-7) // 35: 31-35 기획서 4절 // 25·30(기획서 v0.3 4-3 제안)

type Row = [title: string, rec: number, arena: number, hp: number, dmg: number, elites: [number, number], bosses: 1 | 2, bossHp: number, mech: HardMechanics, text: string];
const ROWS: Row[] = [
  ['첫 번째 시련', 1.5, 0.95, 1.1, 1.15, [1, 1], 1, 1, { bossPhaseHaste: 0.1 }, '보스 HP 50% 이하 공격 간격 −10%'],
  ['협공의 시작', 1.5, 0.95, 1.1, 1.15, [1, 2], 1, 1, { eliteStaggerMs: 1500 }, '두 번째 엘리트 2마리(다른 위치·시간차)'],
  ['위험한 전장', 1.55, 0.95, 1.12, 1.17, [1, 1], 1, 1, { bossAreaMult: 1.1 }, '보스 공격 범위 +10%(예고 시간 그대로)'],
  ['쌍둥이 엘리트', 1.55, 0.9, 1.12, 1.17, [2, 2], 1, 1, { eliteStaggerMs: 1500, eliteDeathHaste: 0.1 }, '엘리트 2마리씩 · 한 마리 처치 시 남은 엘리트 +10% 속도'],
  ['두 보스의 등장', 1.6, 0.9, 1.15, 1.2, [1, 1], 2, 0.65, {}, '보스 2마리(양쪽 등장, 공격 번갈아) · 각 체력 65%'],
  ['추격전', 1.6, 0.9, 1.15, 1.2, [2, 1], 1, 1, { eliteChase: 0.1, eliteStaggerMs: 1500 }, '엘리트 추격속도 +10%'],
  ['포위 공격', 1.65, 0.85, 1.17, 1.23, [2, 2], 1, 1, { eliteStaggerMs: 1500 }, '엘리트 2마리 좌우 협공(공격 간격 분리)'],
  ['위험 지대', 1.65, 0.85, 1.17, 1.23, [1, 1], 1, 1, { lingeringZones: true }, '보스 공격 뒤 잠시 남는 위험 지대'],
  ['강화 엘리트', 1.7, 0.85, 1.2, 1.25, [2, 2], 1, 1, { eliteEnrage: { at: 0.5, haste: 0.1 }, eliteStaggerMs: 1500 }, '엘리트 HP 50% 이하 공격 주기 −10%(붉은 오라)'],
  ['이중 보스 격돌', 1.7, 0.8, 1.2, 1.25, [2, 2], 2, 0.65, { bossKillHaste: 0.1, eliteStaggerMs: 1500 }, '보스 2마리 · 한 마리 처치 시 남은 보스 공격속도 +10%'],
  ['좁아진 전장', 1.75, 0.8, 1.22, 1.28, [2, 2], 1, 1, { fanShots: 2, eliteStaggerMs: 1500 }, '보스 원거리 공격이 부채꼴로(+2발)'],
  ['엘리트의 반격', 1.75, 0.8, 1.22, 1.28, [2, 2], 1, 1, { eliteAoeEveryMs: 7000, eliteStaggerMs: 1500 }, '엘리트가 번갈아 주기적 범위 공격'],
  ['생존의 시험', 1.8, 0.75, 1.25, 1.3, [2, 2], 1, 1, { bossThresholdAoe: [0.7, 0.35], eliteStaggerMs: 1500 }, '보스 HP 70%·35%에서 범위 공격(안전지대 있음)'],
  ['폭풍 협공', 1.8, 0.75, 1.25, 1.3, [2, 2], 2, 0.6, { bossRoleSplit: true, eliteStaggerMs: 1500 }, '보스 2마리: 근거리 담당 · 원거리 담당 · 각 60%'],
  ['광폭화 전투', 1.85, 0.75, 1.27, 1.33, [2, 2], 1, 1, { bossEnrage: { at: 0.4, haste: 0.15 }, eliteStaggerMs: 1500 }, '보스 HP 40% 이하 광폭화(공격속도 +15%)'],
  ['압박의 시작', 1.85, 0.72, 1.27, 1.33, [2, 2], 1, 1, { eliteEcho: true, eliteStaggerMs: 1500 }, '엘리트 공격 뒤 짧은 지연 2차 공격'],
  ['지휘관의 협공', 1.9, 0.72, 1.28, 1.37, [2, 2], 2, 0.6, { eliteStaggerMs: 1500 }, '보스 2마리 패턴 번갈아 · 각 60%'],
  ['최후의 생존', 1.9, 0.72, 1.28, 1.37, [2, 2], 1, 1, { bossEcho: true, eliteStaggerMs: 1500 }, '보스 일부 공격 연속 2회'],
  ['최종 관문', 1.95, 0.7, 1.3, 1.4, [2, 2], 2, 0.6, { bossRoleSplit: true, bossKillHaste: 0.15, eliteStaggerMs: 1500 }, '보스 2마리 서로 다른 패턴 · 한 마리 처치 시 +15%'],
  ['드래곤의 최종 시련', 2.0, 0.7, 1.3, 1.45, [2, 2], 2, 0.65, { bossRoleSplit: true, finalEnrage: 0.15, finale: true, eliteStaggerMs: 1500 }, '보스 2마리 · 50% 강화 · 한 마리 처치 시 최종 광폭화'],
  // 21~30 천공 균열 지대(기획팀 21~30 기획서 v0.3 4-2·4-4, 1.0.7 제작자 12/3 "어려움·매우 어려움도"): 권장 = 쉬움 기준값 × 2.0 × 1.2,
  // 적 체력 +0.01·공격력 +0.005/단계. 기획서의 새 환경 기믹(바람·밀물·모래 침식 등)은 다음 — 지금은 1~20에서 만든 기믹을 겹쳐 씀. 보스 2마리 = 23·26·28
  ['폭풍의 해안', 2.0, 0.7, 1.31, 1.455, [2, 2], 1, 1, { bossPhaseHaste: 0.1, eliteStaggerMs: 1500 }, '보스 HP 50% 이하 공격 간격 −10%'],
  ['소용돌이 협공', 2.0, 0.7, 1.32, 1.46, [2, 2], 1, 1, { bossAreaMult: 1.1, eliteStaggerMs: 1500 }, '보스 공격 범위 +10%(예고 시간 그대로)'],
  ['심해의 쌍왕', 2.0, 0.7, 1.33, 1.465, [2, 2], 2, 0.65, { bossRoleSplit: true, bossKillHaste: 0.1, eliteStaggerMs: 1500 }, '보스 2마리: 근거리·원거리 · 한 마리 처치 시 +10%'],
  ['번개의 공명', 2.0, 0.7, 1.34, 1.47, [2, 2], 1, 1, { eliteEnrage: { at: 0.5, haste: 0.1 }, eliteStaggerMs: 1500 }, '엘리트 HP 50% 이하 공격 주기 −10%(붉은 오라)'],
  ['유리 관문', 2.0, 0.7, 1.35, 1.475, [2, 2], 1, 1, { bossThresholdAoe: [0.7, 0.4], eliteStaggerMs: 1500 }, '보스 HP 70%·40%에서 범위 공격(안전지대 있음)'],
  ['신기루 쌍왕', 2.0, 0.7, 1.36, 1.48, [2, 2], 2, 0.65, { bossKillHaste: 0.1, eliteStaggerMs: 1500 }, '보스 2마리 · 한 마리 처치 시 남은 보스 공격속도 +10%'],
  ['정오의 가속', 2.0, 0.7, 1.37, 1.485, [2, 2], 1, 1, { bossEnrage: { at: 0.4, haste: 0.15 }, eliteStaggerMs: 1500 }, '보스 HP 40% 이하 광폭화(공격속도 +15%)'],
  ['왕릉의 쌍둥이', 2.0, 0.7, 1.38, 1.49, [2, 2], 2, 0.6, { bossRoleSplit: true, bossKillHaste: 0.15, eliteStaggerMs: 1500 }, '보스 2마리 서로 다른 패턴 · 한 마리 처치 시 +15%'],
  ['뒤집힌 탄막', 2.0, 0.7, 1.39, 1.495, [2, 2], 1, 1, { fanShots: 2, eliteStaggerMs: 1500 }, '보스 원거리 공격이 부채꼴로(+2발)'],
  ['꿈의 종언', 2.0, 0.7, 1.4, 1.5, [2, 2], 1, 1, { eliteEcho: true, bossPhaseHaste: 0.15, finale: true, eliteStaggerMs: 1500 }, '3페이즈 최종보스 · 엘리트 지연 2차 공격'],
  // 31~35 태엽 성채(1.0.9, 31-35 기획서 v1.0 3-3): 기존 기믹 조합, 체력 +0.01·공격력 +0.005/단계. 보스 2마리 = 33
  ['녹슨 톱니의 시련', 2.0, 0.7, 1.41, 1.505, [2, 2], 1, 1, { bossPhaseHaste: 0.1, eliteStaggerMs: 1500 }, '보스 HP 50% 이하 공격 간격 −10%'],
  ['꺼지지 않는 용광로', 2.0, 0.7, 1.42, 1.51, [2, 2], 1, 1, { lingeringZones: true, eliteStaggerMs: 1500 }, '보스 공격 뒤 잠시 남는 위험 지대'],
  ['병기고의 쌍왕', 2.0, 0.7, 1.43, 1.515, [2, 2], 2, 0.65, { eliteEnrage: { at: 0.5, haste: 0.1 }, bossKillHaste: 0.1, eliteStaggerMs: 1500 }, '보스 2마리 · 엘리트 HP 50% 이하 공격 주기 −10%'],
  ['시계탑 탄막', 2.0, 0.7, 1.44, 1.52, [2, 2], 1, 1, { fanShots: 2, eliteStaggerMs: 1500 }, '보스 원거리 공격이 부채꼴로(+2발)'],
  ['성채의 심장', 2.0, 0.7, 1.45, 1.525, [2, 2], 1, 1, { bossEnrage: { at: 0.4, haste: 0.15 }, finale: true, eliteStaggerMs: 1500 }, '보스 HP 40% 이하 광폭화(공격속도 +15%)'],
  // 36~40 봉인의 심연(1.1.3 기획서 1-5): 기존 기믹 조합, 체력 +0.01·공격력 +0.005/단계. 보스 2마리 = 38
  ['풀려난 사슬', 2.0, 0.7, 1.46, 1.53, [2, 2], 1, 1, { eliteEcho: true, eliteStaggerMs: 1500 }, '엘리트 지연 2차 공격'],
  ['울리는 동굴', 2.0, 0.7, 1.47, 1.535, [2, 2], 1, 1, { fanShots: 2, eliteStaggerMs: 1500 }, '보스 원거리 공격이 부채꼴로(+2발)'],
  ['두 여왕의 납골당', 2.0, 0.7, 1.48, 1.54, [2, 2], 2, 0.65, { bossRoleSplit: true, bossKillHaste: 0.1, eliteStaggerMs: 1500 }, '보스 2마리 서로 다른 패턴 · 한 마리 처치 시 +10%'],
  ['망각의 물살', 2.0, 0.7, 1.49, 1.545, [2, 2], 1, 1, { lingeringZones: true, eliteStaggerMs: 1500 }, '보스 공격 뒤 잠시 남는 위험 지대'],
  ['마지막 봉인', 2.0, 0.7, 1.5, 1.55, [2, 2], 1, 1, { bossEnrage: { at: 0.4, haste: 0.15 }, finale: true, eliteStaggerMs: 1500 }, '보스 HP 40% 이하 광폭화(공격속도 +15%)'],
];

/**
 * 어려움 전투 길이 보정(AI 1차안, 자동 측정 2026-11-21): 시작 스킬 3장 덕분에 쉬움 진행표 그대로면 목표(4~10분)보다 1~3분 빨랐다.
 * 웨이브 처치 목표 ×1.3, "단독 어려움 보스" 체력 = 쉬움 보스 × 적 체력 배율 × 1.25, 엘리트 × 1.15. 늦은 등장 시각·제한시간은 쉬움과 같다.
 */
export const HARD_PACE = { waveKills: 1.3, bossHp: 1.25, eliteHp: 1.15 };

/**
 * 21~30 어려움·매우 어려움 보정(1.0.7 봇 측정): 표 값만으로는 권장 전투력 영웅이 보스를 약 100초에 잡고 14/14 클리어(너무 쉬움).
 * 보스 체력(진행 보정 bossHp에 곱함)·엘리트 체력 ×1.8·적 피해 ×1.4. 25단계는 챕터 보스(×1.8)라 낮게, 30단계는 3페이즈라 높게.
 */
export const S2_HARD_BOSS: Record<number, number> = { 21: 2.34, 22: 2.25, 23: 2.34, 24: 2.43, 25: 2.16, 26: 2.88, 27: 2.70, 28: 2.25, 29: 2.43, 30: 2.07, 31: 2.07, 32: 2.07, 33: 2.07, 34: 2.07, 35: 2.16, 36: 2.07, 37: 2.07, 38: 2.07, 39: 2.07, 40: 2.07 }; // 31~34 = 30 · 35 = 25(31-35 기획서 3-2) · 1.0.9 완화(제작자 "궁 3번 써도 보스가 안 죽는다" → 기획팀 21-40 완화안, 어려움 55~60% 목표) · 이전 12/4: 21 3.1·22 2.5·23 2.91·24 3.38·25 2.6·26 5.0·27 3.85·28 2.6·29 3.12·30 2.45 — 12/4 오후: 목표 40~50%(제작자 정정) — 보스전 잡몹·패턴을 넣은 뒤 82% → 보스 체력 ×1.15~1.3(쉬움 MID_EASE 변경분은 나눠서 상쇄) → 2차(56%): 21·25·26↑ 22·28·30↓(30은 매우 어려움 전투력 ×1.6에서도 0/2라 막힘 방지) → 3차: 30 2.9→2.45(어려움 0/5, 보스 4~20% 남김), 25↑ → 4차: 21·25·26↑(80~100%) → 5차: 21·26 또 5/5라 크게↑ → 최종: 21 2/4·25 1/3·26 0/4(5.8) → 21 3.1·26 5.0
export const S2_HARD_ELITE = 1.6; // 1.0.9 완화 1.8 → 1.6
/** 매우 어려움 21~30 보스 체력 배율 상한 — 전투력 ×1.5~2면 깰 수 있게(봇 12/4: 21단계 3.4에서 ×1.6 전투력 0/1, 보스 16% 남김) */
export const S2_VH_BOSS_CAP = 2.6; // 1.0.9 완화 2.9 → 2.6
/**
 * 21~30 어려움·매우 어려움 보스전 완화 손잡이(1.0.9 관리자팀 승인, 아직 1 = 끔). 15.2배 급증의 주원인은 쉬움 MID_EASE 중복(StageDirector.midEase 수정)이었음 — 값은 수정 뒤 측정으로 정한다.
 * atk = 보스가 맞혔을 때 피해 배율(체력·패턴·예고는 그대로), adds = 보스전 잡몹(자연 생성 S2_BOSS_SPAWN_RATE·패턴 몹 간격) 배율.
 */
export const S2_BOSS_EASE = { atk: 0.5, adds: 1, shotEvery: 1 };
/** 보스 공격 완화 단계별(1.1.0 절반 되돌리기, 관리자팀 12/10 승인): 22~29는 0.5 → 0.75. 나머지(21·30·31~35)는 S2_BOSS_EASE.atk 그대로 */
export const S2_BOSS_ATK: Record<number, number> = { 22: 0.75, 23: 0.75, 24: 0.75, 25: 0.75, 26: 0.75, 27: 0.75, 28: 0.75, 29: 0.75 };
export const s2BossAtk = (id: number) => S2_BOSS_ATK[id] ?? S2_BOSS_EASE.atk; // shotEvery = 보스전 중 원거리 일반 몹(작살 해적 등) 발사 간격 배율
/** 21~30 어려움·매우 어려움 일반 몹 피해 단계별 배율(1.0.9 관리자팀 1안: 일반 몹이 큰 출처인 단계만 0.6~0.8). 몸박치기·투사체·잡몹 패턴 모두. 움직임·수는 그대로 */
export const S2_HARD_NORMAL_DMG: Record<number, number> = { 22: 0.9, 24: 0.8, 25: 0.8, 26: 0.825, 27: 0.8, 28: 0.8, 29: 0.8, 30: 0.7, 31: 0.55, 32: 0.55, 33: 0.55, 34: 0.55, 35: 0.55, 36: 0.55, 37: 0.55, 38: 0.55, 39: 0.55, 40: 0.7 }; // 31~35 0.7 → 0.55(1.0.9 봇)
/**
 * 21~30 보스 체력 완화(1.0.9 관리자팀 A안·1안, 봇 H=3 단계별 20판): S2_HARD_BOSS(기획팀 표)에 곱한다. 표 자체는 기록용으로 그대로 둠.
 * 어려움 = S2_HARD_BOSS_EASE, 매우 어려움 = S2_VH_BOSS_EASE(min(S2_HARD_BOSS, S2_VH_BOSS_CAP)에 곱함).
 */
export const S2_HARD_BOSS_EASE: Record<number, number> = { 21: 0.64, 22: 0.85, 23: 0.775, 24: 0.8, 25: 0.725, 26: 0.775, 27: 0.725, 28: 0.8, 29: 0.725, 30: 0.6, 31: 0.62, 32: 0.55, 33: 0.75, 34: 0.6, 35: 0.4, 36: 0.62, 37: 0.55, 38: 0.75, 39: 0.6, 40: 0.6 }; // 31~35 1.0.9 봇(30단계와 같은 받은 피해 기준으로 40~45%)
export const S2_VH_BOSS_EASE: Record<number, number> = { 21: 0.55, 22: 0.8, 23: 0.725, 24: 0.8, 25: 0.725, 26: 0.775, 27: 0.725, 28: 0.71, 29: 0.7, 30: 0.42, 31: 0.65, 32: 0.6, 33: 0.75, 34: 0.75, 35: 0.55, 36: 0.55, 37: 0.6, 38: 0.6, 39: 0.75, 40: 0.42 }; // 31~35 1.0.9 봇(어려움보다 10%p 낮게) · 36 0.65→0.55, 38 0.75→0.6(1.1.3 봇: 35보다 보스전이 2배 넘게 길었음)
/** 21~30 엘리트 체력 단계별 배율(S2_HARD_ELITE에 곱함, 어려움·매우 어려움 공통) — 엘리트가 막는 단계만 */
export const S2_ELITE_EASE: Record<number, number> = { 24: 0.75, 25: 0.75, 27: 0.75, 28: 0.75, 30: 0.5, 31: 0.6, 32: 0.6, 33: 0.6, 34: 0.6, 35: 0.3, 36: 0.6, 37: 0.6, 38: 0.6, 39: 0.6, 40: 0.3 }; // 31~35 1.0.9 봇(엘리트 체력 ×0.6) · 36~40(1.1.3) = 31~35 값
/** 21~30 어려움 전용 엘리트 피해 배율(1.0.9 관리자팀: 27·28만 ×0.7까지, 목표 25~35%) — 매우 어려움은 그대로. 슬롯 엘리트·보스 호위 엘리트 모두 */
export const S2_HARD_ELITE_DMG: Record<number, number> = { 27: 0.85, 28: 0.85 }; // 1.1.0 22~29 절반 되돌리기: 0.7 → 0.85(이 위 넷도 같은 규칙 — 1.0.9 완화폭의 절반만 되돌림, 21·30·31~35 그대로)
export const S2_HARD_DMG = 1.0; // 1.0.9 완화 1.4 → 1.3 → 1.0(관리자팀 1안: 봇 체력 ×30에서도 21+ 한 판 5~24번 쓰러짐 — 막히는 건 받는 피해)
/** 21~30 어려움·매우 어려움 경험치 배율(12/4 제작자 "고정 빌드 말고 조합으로, 부족하면 보강·경험치로") */
export const S2_HARD_XP = 1.2;
/** 단계별 예외(12/4 봇: 메테오·번개 없이 25단계 2/6·30단계 1/6 — 25 버로우 보스·30 3페이즈 최종보스는 성장이 더 필요) */
export const S2_HARD_XP_STAGE: Record<number, number> = { 25: 1.5, 30: 1.5, 35: 1.5, 40: 1.5 };
export const s2Xp = (stageId: number) => S2_HARD_XP_STAGE[stageId] ?? S2_HARD_XP;

export const HARD_STAGES: HardStageDef[] = ROWS.map(([title, rec, arena, hp, dmg, elites, bosses, bossHp, mech, text], i) => ({
  stageId: i + 1,
  title,
  recommendedPowerMultiplier: rec,
  arenaSizeMultiplier: arena,
  enemyHpMultiplier: hp,
  enemyDamageMultiplier: dmg,
  startingSkillChoices: 3,
  eliteSpawnCount: elites,
  bossSpawnCount: bosses,
  bossHpMultiplier: bossHp,
  eliteHpEachMultiplier: ELITE_EACH,
  specialMechanic: mech,
  mechanicText: text,
  clearReward: { rubies: RUBY + (MILESTONE[i + 1] ?? 0), milestone: !!MILESTONE[i + 1] },
  ...(i >= 20 ? { xpMult: s2Xp(i + 1), enemyDamageMultiplier: +(dmg * S2_HARD_DMG).toFixed(3), pace: { waveKills: HARD_PACE.waveKills, bossHp: HARD_PACE.bossHp * S2_HARD_BOSS[i + 1] * (S2_HARD_BOSS_EASE[i + 1] ?? 1), eliteHp: HARD_PACE.eliteHp * S2_HARD_ELITE * (S2_ELITE_EASE[i + 1] ?? 1), ...(S2_HARD_ELITE_DMG[i + 1] ? { eliteDmg: S2_HARD_ELITE_DMG[i + 1] } : {}) } } : {}),
}));

/**
 * 권장 전투력 상향(2026-11-27 제작자): 모든 드래곤 기본 공격력 ×1.3으로 같은 육성의 전투력이 약 22% 올라서
 * 쉬움 6~20단계·어려움 1~20단계 권장 전투력 ×1.2(쉬움 1~5단계는 쉽게 깰 수 있게 그대로). 표의 배율은 그대로 두고 recommendedCp에서 곱한다.
 */
export const REC_UP = { mult: 1.2, easyFrom: 6 };

export const hardStage = (stageId: number): HardStageDef => HARD_STAGES[Math.max(1, Math.min(HARD_STAGES.length, stageId)) - 1];


/** 어려움 반복 클리어 골드 배율(원문 "일반 대비 약 1.5배") — 최초 클리어 보상은 따로 */
export const HARD_GOLD_MULT = 1.8; // = DIFFICULTY_REWARD.hard.gold(economy.ts), 1.0.9 1.5 → 1.8
/** 같은 그룹(엘리트끼리·보스끼리) 두 마리가 연달아 공격을 시작하는 최소 간격(ms) — 예고가 겹쳐 안전지대가 사라지지 않게(AI 1차안) */
export const HARD_ATTACK_GAP_MS = 1600;
