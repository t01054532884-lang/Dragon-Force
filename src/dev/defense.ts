/**
 * 챕터 2 디펜스 시험 맵(개발 1팀, 2026-12-18 · 기획팀 요청서 docs/plan/기획팀_챕터2_디펜스_시험맵_개발1팀요청서.md).
 * 시험 도구(고르기 장면·봇)는 ?dev=1&defense=1 에서만(installDefense). 12/21부터 출시 빌드도 registerChapter2로 로비 챕터 2 → 출전 편대 → 전투 연결.
 * 기존 전투 장면(GameScene)을 그대로 쓰고, defenseHook.ts의 DefenseMode로 몇 군데만 바꾼다:
 *   웨이브(StageDirector 대신) · 적 목표(바로 아래) · 메인 가로 이동 · 드래곤 무적 · 처치 즉시 경험치 · 결과 화면.
 * 스태미나·보상·저장 없음(정산 showResult를 부르지 않음).
 */
import Phaser from 'phaser';
import { DRAGONS, DRAGON_ORDER, DRAGON_RELEASED, dragonShown, type BasicTraits, type DragonId } from '../data/dragons';
import { ENEMIES, PATTERN, type EnemyKind } from '../data/enemies';
import { STAGES, pace, rankHpMult } from '../data/stages';
import { SWARM } from '../data/swarms';
import { M } from '../data/stats';
import { shownValue } from '../data/shown';
import { sigTier } from '../data/signature';
import { hitsObstacle, outsideArena } from '../data/arenas';
import { BasicAttack, NO_TRAITS } from '../systems/BasicAttack';
import { Signature } from '../systems/Signature';
import { preloadNdArt } from '../systems/NdAttacks';
import { loadout } from '../systems/Loadout';
import { Progress } from '../systems/Progress';
import { resolveDamage, type HitSpec } from '../systems/Damage';
import type { CombatHost } from '../systems/CombatHost';
import type { DefenseMode } from '../systems/defenseHook';
import { Enemy, isOmniPattern, type EnemyAction } from '../objects/Enemy';
import { HIT_FEEL } from '../fx/hitFeel';
import { DefenseStrike } from './defenseStrike';
import { DefenseControl } from './defenseControl';
import { DefenseSynergy, FAMILY, pairSyn } from './defenseSynergy';
import { STAGE_ART_READY, preloadKeys, ART_FILES } from '../ui/art';
import { releaseOtherUlt } from '../ui/artMemory';
import { basicArtKey } from '../ui/cardEffect';
import { ART3D, Art3d, art3dFromUrl } from './defense3d';
import { button as kbutton, text as ktext } from '../ui/kit';
import { COLOR, TYPE } from '../ui/theme';
import { BattleFx, PALETTE } from '../fx/BattleFx';
import { DefenseFx, FX2 } from './defenseFx';
import { SCALE_FX_ART, SCALE_FX_SFX, ScaleFx } from './defenseScaleFx';
import { DamageNumbers } from '../fx/DamageNumbers';
import { combatPower, recommendedCp } from '../data/power';
import { shownPower } from '../data/shown';
import { subTraitBonus, subTraits } from '../systems/ch2SubTraits';
import { GuardMarks } from './defenseGuardMark';
import { guardStopsPierce } from '../systems/ch2Wall';
import { CH2_WALL, wallAlwaysMult, wallDamageMult, wallHealAmount, wallShare, type WallMember } from '../systems/ch2Wall';
import { ALL_CARD_ART, CARD_RULES, CardBar, DEF_CARDS, type CardDef, type CardOwner } from './defenseCards';
import { DEPTH_ART, DEPTH_RULES, Depth, depthFromUrl } from './defenseDepth';
import { ch2BattleBgFiles, ch2BattleBgKey } from '../ui/ch2StageBg';
import { drawCh2HudBand } from '../ui/ch2HudBand';
import { CH2_MOB_ART_RULES, ch2MobArtKeys } from '../ui/ch2MobArt';
import { UPGRADES } from '../data/upgrades';
import { CARD_RULES2, DEFENSE_PASSIVES, LEVEL_RULES, LevelUps, UNIQUE_ONE, UPS, shapeTable } from './defenseLevelUp';
import { ATK_RULES, DefenseAttackFx, type AtkDragon } from './defenseAttackFx';
import { playSfx, preloadSfx } from '../systems/Sfx';
import { CH2_COUNT_CURVE, CH2_DIFF, CH2_EASY_CNT, CH2_EASY_BHP, CH2_EASY_MIDHP, CH2_EASY_ELHP, CH2_EASY_DMG, CH2_EASY_HASTE, CH2_HARD, CH2_HP_CURVE, CH2_RULES, CH2_WAVE_SEC, CH2_STAGE_COUNT, DEFENSE_STAGE_TUNE, DEFENSE_STAGE_TUNE_EASY, DEFENSE_STAGE_TUNE_HARD, MOB_RULES, ch2Stage, type Ch2Boss, type Ch2Diff, type Ch2Role, type Ch2Wave } from '../data/chapter2';
import { DefenseMobs, type MobQ } from './defenseMobs';
import { DefenseEvo, EVO_ART } from './defenseEvo';
import { DefenseBoss, BOSS_ART } from './defenseBoss';
import { setFormationLaunch } from '../scenes/FormationScene';
import { ch2ChestState, ch2QuitGold, settleCh2, type Ch2RewardLine } from '../systems/chapter2Reward';
import { reportCh2Clear } from '../systems/ch2Leaderboard';
import { GOLD, PERMANENT_UPGRADES, computeRunGold } from '../data/progression';
import { FORT_CARD_TIER, FORT_FULL, fortCheapest, fortRecommended, fortEffects, fortSum, type FortEffects, type FortLevels } from '../data/fortress';
import { fortLevels } from '../systems/fortress';
import { showDefenseResult } from '../ui/defenseResult';
import { fireMainCh2, playCh2Fire } from '../systems/ch2Sfx';
import { GEARS_SIZE, gearsField } from './defenseGears';
import { preloadNewArt } from './ch2NewArt';
import { AuroraBands } from './defenseLegend';
/** 양옆 드래곤 발사음 = 가운데의 60%, 포탑 사격음은 그 위에 × 0.7(포탑 여러 대가 쏴도 시끄럽지 않게) — 2팀 12/23 */
const SIDE_FIRE_VOL = 0.6;
const TURRET_FIRE_VOL = 0.7;
import { aimWarn, bandFlash, circleWarn, lingerMark, reachWall, sweepWarn } from './defenseWarnFx';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
/** 고유 ① 보장 기본값(봇 판이 바꿔도 다음 판에 되돌림) */
const UNIQUE_ON0 = CARD_RULES2.unique.on;

/** 조정값(콘솔 __defenseTune으로 바꿔 보기) */
/** 14-15: 자리에 남는 패턴 종류(well=pull, tide=slowZone, 장판·pillars=area, geyser=march, pylon=lineRadial, brand) */
const LINGER = new Set<string>(['pull', 'slowZone', 'area', 'march', 'lineRadial', 'brand']);

export const DEF_TUNE = {
  /** [보충] 난이도 손잡이 3개: 적 체력 배율(defenseHpMult) */
  defenseHpMult: 1.24, // 12/21 10차: 옆 칸 0.4 → 0.6으로 편대 화력 약 +24% → 적 체력 같이(관리자팀 결정, 9차 측정)
  /** [보충] 적 수 배율(defenseCountMult): 웨이브 표의 수에 곱함(엘리트 제외) */
  defenseCountMult: 1.5,
  /**
   * [보충] 방어선 피해 배율(defenseWallDmgMult): 접촉·원거리 탄 모두.
   * 12/20 변경 6(기획 v0.4 14절): 2.0이면 권장 전투력으로 1웨이브 20초에 짐(지지 않게 두면 피해 합 = 방어선 40~106배) →
   * 봇(권장 편대, 단계 1·5·10·15·20 × 3판): 0.03 클리어 13/15(남은 방어선 약 75%) · 0.05 11/15 · 0.07 8/15 → 0.06
   * 14-5~14-7 반영 뒤(단계마다 10판, 보스 체력 0.6, 2-10 제외): 0.07 31/40(78%) · 0.09 25/40(63%, 남은 방어선 22~73%) → 0.09
   * 14-9·14-10(MID_EASE 뺌·사방 탄막 ×0.4·짧은 사거리 ×1.5, 20단계 × 10판): 0.10 135/200(68%) · 0.12 118/200(59%) → 0.12 기준 [임시](14-11)
   */
  defenseWallDmgMult: 0.13,
  /** [변경 4] 필살기 버튼(대표님 12/18 확정: 없음 → 전술 카드로만, 보조 자동 필살기도 없음) */
  ultButton: false,
  /** 봇 측정 전용(12/22 나눠 보기): 성벽 회복 끔 · 상시 감소(장비 · 룬 · 특성) 끔 · 보조 특성 끔 */
  noWallHeal: false,
  noWallCut: false,
  noSubTraits: false,
  /** 옆 칸 피해 = 공격력 × 0.6 */
  subDmg: 0.6, // 12/21 0.4 → 0.6(옆칸역할 검토안 C안, 제작자 12/18 범위 0.4~0.6 안)
  /** 옆 칸 엄호 사격(기획 옆칸역할 검토안 C안, 9차 측정): 옆 칸 기본 공격은 원거리 적·엘리트를 먼저 노림 */
  cover: true,
  /** 보조 필살기 쿨타임 ×2 */
  subUltCd: 2,
  /** [보충] 방어선 HP = 세 드래곤 최대 HP 합 × 1(대표님 12/18 확정) */
  lineHpMult: 1,
  /** 광폭화: 공격 간격 × 0.5(공속 2배), 5초 */
  berserkMs: 5000,
  berserkHaste: 0.5,
  /** 회복의 수정: 방어선 최대 HP의 15% */
  healPct: 0.1, // 요청서 10절(12/20): 15% → 10%
  /** 비늘 장벽 카드: 방어선 피해 0 시간 */
  barrierMs: 3000,
  /** 자동 최후의 비늘: 방어선이 처음 이 비율 아래로 떨어지면 보호막 lastScaleMs 한 번 */
  lastScaleAt: 0.2,
  lastScaleMs: 2000,
  /** 디펜스 패시브 교체(요청서 10절 5): 용의 성벽 방어선 최대 +5%/레벨, 비늘 방벽 방어선 피해 −4%/레벨, 거인 사냥 엘리트·보스 피해 +10%/레벨 */
  wallPerLv: 0.05,
  scalePerLv: 0.04,
  giantPerLv: 0.1,
  /** 엘리트가 붙어 있으면 2초마다 접촉 피해 */
  eliteTickMs: 2000,
  waveMs: 30_000,
  hourglassMs: 5000,
  hourglassSlow: 0.5,
  bombR: 3 * M,
  bombMult: 8,
  itemMax: 3,
  /** 봇 측정용: 방어선이 0이 돼도 지지 않고 웨이브별 받은 피해만 기록(waveWall) */
  noFail: false,
  /** 봇 측정 전용(12/23 드래곤 24종): 첫 드래곤을 가운데에 고정(자리 바꾸기 안 함) */
  fixSeat: false,
  /** 변경 6(기획 v0.4 14절) 안전장치: 챕터 1 상한(35·45·50%)을 방어선 기준 ÷3 — 한 방 12%(최종 보스 15%), 1초 합 17% */
  hitCap: 0.12,
  bossHitCap: 0.15,
  secCap: 0.17,
  /**
   * 변경 6(14-5, 기획 12/20): 엘리트·보스는 방어선 위 4m 줄에서 멈추고 패턴으로만 때림(붙어서 계속 접촉 피해 없음).
   * 돌진이 방어선에 닿으면 접촉 피해 한 번(dashGapMs 안에 다시 안 줌)
   */
  bossKeep: 4 * M,
  /** 큰 보스 멈춤: 드래곤 머리와 띄울 간격 · 그림 높이 중 아래쪽 몸이 차지하는 비율(그림 여백 빼고) */
  bossGapPx: 16,
  bossBodyK: 0.48,
  /** 14-7: 거리 유지(keep) 엘리트·보스는 3m 줄(크림슨 3.6m·하울 3.8m도 닿게), 거리 유지 엘리트만 체력 ×0.7 */
  keepLine: 3 * M,
  /** 14-10: 사방 탄막(궤도·방사·나선) 탄이 방어선에 맞으면 피해 × 이 값. 그림·탄 수·겨눈 탄·범위 패턴은 그대로 */
  barrageWallMult: 0.4,
  keepEliteHp: 0.7,
  /** 14-11: 디펜스 엘리트 체력 × 0.8(거리 유지 엘리트는 × 0.7 × 0.8). 보스는 그대로 */
  defenseEliteHpMult: 0.65,
  dashGapMs: 1500,
  /** 끌어당기기·우물 → 그 자리 방어선 지속 피해 원: 초당 접촉 피해 × 이 값, 반지름 */
  zoneDps: 0.5,
  zoneR: 1.6 * M,
  /** 중간 보스는 페이즈 1 패턴 중 앞의 2개만 */
  midBossPatterns: 2,
  /** 각성(웨이브 5·10, 공격력 +30%·그림 베기). 측정에서 끄고 비교할 수 있게 */
  awaken: true,
  /** 14-12: 디펜스 소환 수 배율(올림) */
  summonMult: 0.5,
  /** 보스 체력 손잡이(마지막 웨이브 목표 60~90초). 14-14: 다 켠 상태에서 0.6은 28~53초라 1.0 [임시]. 14-15: 최종 보스만 */
  defenseBossHpMult: 1.0,
  /** 14-15: 중간 보스 체력(단계 데이터의 페이즈 1 ×0.6과 곱함) [임시] */
  defenseMidHpMult: 0.6,
  /** 14-15: 중간 보스가 이 시간 안에 안 죽으면 물러남(중간 상자 없음) */
  midLeaveMs: 45_000,
  /** 14-15: 남는 패턴(well·tide·area·geyser·pillars·pylon·brand)의 방어선 피해 배율, 보스당 동시 1묶음 */
  lingerWallMult: 0.5,
  /**
   * 전투 개선 P0-3(관리자팀 12/21, 제작자 결정): 크기·무리. [임시] 수치 측정은 전투 개선 뒤
   * 그림 크기만(판정 반지름 그대로): 일반 ×1.6, 엘리트 ×1.6, 보스 ×1.9(일반 몹의 약 4.4배)
   */
  mobScale: { normal: 1.6, elite: 1.6, boss: 1.9 } as Record<string, number>,
  /** 드래곤 그림 크기(px): 메인 96 × 1.3, 보조 96 × 0.85 × 1.2 */
  mainSize: 125,
  subSize: 98,
  /** 잡몹(chase) 수 배율과 무리 크기(8~20마리씩 줄 맞춰 함께 등장) */
  packCountMult: 1.8,
  packSize: [10, 16] as [number, number],
  packRowN: 6,
  packGapPx: 38,
  packRowMs: 320,
  /** 돌격 떼 수 배율(한쪽으로 몰려 옴) */
  rushCountMult: 1.5,
  /** 방어선 HP 막대(화면 좌표): 성벽 앞면 아래 띠(12/22 새 성벽 — 용 머리 장식·깃발 아래, 카드 칸 위 끝 1104 위), 폭·채움 높이(틀은 +10) */
  wallBarY: 1090,
  wallBarH: 14,
  /** 보스전 위쪽 고정 체력 막대(외부 피드백 12/21 P1-6): 웨이브 글자(y 104)·배속·일시정지 버튼(y 140) 아래, 가운데 440px */
  bossBarY: 200,
  bossBarW: 440,
  wallBarW: 420,
  /** 세 마리 조작·끌어서 자리 바꾸기·적 탭 집중 공격(false = 예전처럼 메인만) */
  control: true,
  /** 옆자리 시너지(측정 때 켬/끔 비교) */
  synergy: true,
  /** 녹화용: 봇이 아니어도 자리 바꾸기·집중 공격을 봇 규칙으로 */
  ctlBot: false,
  /** 성벽 피해 숫자 색(주황빛 빨강) */
  wallNumTint: 0xff6e5a,
  /** P0-2 강화 기본기 켬(false = 예전 각성 공통 베기) */
  strike: true,
  /** 14-14 단계 곡선: 방어선 피해 배율 = 기준값 × (base + step × (n − 1)), n은 2-n. 2-1 ×0.85 · 2-10 ×1.12 · 2-20 ×1.42 */
  wallCurveBase: 0.85,
  wallCurveStep: 0.03,
};

/** 그림을 읽을 단계(21~24 잡몹·앞을 막는 적·원거리 + 26 양탄자 주술사) */
const STAGE_IDS = [21, 22, 23, 24, 26];
/** 장면은 24단계로 연다(쉬움 체력·피해 배율 = 범위 중 가장 높은 값) */
const SCENE_STAGE = 24;
/** 챕터 2 동시 적 상한(챕터 1은 SWARM.maxEnemies 170 그대로). 소환물 · 분열은 이 줄을 거치지 않음 */
export const CH2_MAX_ENEMIES = 140;
/** 어려움만 동시 적 상한 120(관리자팀 12/23: 어려움 2-20 FPS) — 넘치면 똑같이 미룸(버리지 않음) */
export const CH2_MAX_ENEMIES_HARD = 120;
/**
 * [보충] 웨이브(요청서 3-3) — 새 적 없음, 21~26단계 기존 적 그대로(행동·수치·그림), 목표만 방어선.
 * n = 적 수 배율 곱하기 전. role: chase 잡몹 · rush 돌진 묶음 · tank 앞줄 · ranged 뒷줄 · charge 돌진형 · mage 마법
 */
type Role = Ch2Role;
type PackShape = 'rows' | 'column' | 'side' | 'wedge';
interface Group { role: Role; n: number; at?: number[]; burst?: boolean; side?: 'alt'; shape?: 'scatter' | 'v' | 'column' | 'diag'; behind?: number }
const ROLE_KINDS: Record<Role, EnemyKind[]> = {
  chase: ['drift_jelly', 'volt_eel', 'coral_lump', 'storm_gull'] as EnemyKind[],
  rush: ['drift_jelly', 'storm_gull'] as EnemyKind[], // 요청서 "돌진: 떠돌이 해파리·폭풍 갈매기" — 지금 행동은 chase라 돌진 떼(SWARM.rush 속도)로 보냄
  tank: ['barnacle_golem', 'rod_soldier'] as EnemyKind[],
  ranged: ['harpoon_pirate', 'spray_spirit'] as EnemyKind[],
  charge: ['lantern_angler'] as EnemyKind[],
  mage: ['carpet_shaman'] as EnemyKind[],
};
const WAVES: { groups: Group[]; elite?: boolean }[] = [
  { groups: [{ role: 'chase', n: 30 }] },
  { groups: [{ role: 'chase', n: 35 }, { role: 'rush', n: 10, at: [8000, 18000] }] },
  { groups: [{ role: 'tank', n: 6, at: [3000, 15000] }, { role: 'ranged', n: 6, at: [4500, 16500] }, { role: 'chase', n: 30 }] },
  { groups: [{ role: 'chase', n: 80, burst: true }, { role: 'charge', n: 6, at: [9000, 19000] }, { role: 'mage', n: 2, at: [5000, 17000] }] },
  { groups: [{ role: 'chase', n: 40 }, { role: 'tank', n: 4, at: [4000] }, { role: 'ranged', n: 4, at: [5500] }], elite: true },
];
const LINE_Y = 0.8; // 화면 아래에서 20% 위
const SUB_X = [0.2, 0.8];

interface Sub {
  id: DragonId;
  img: Phaser.GameObjects.Image;
  stats: Any;
  /** 성벽 몫(12/22): 장비 가시 · 샌드 약화 감소 */
  gear?: Any;
  traitMult?: number;
  traits?: BasicTraits;
  basic: BasicAttack;
  sig: Signature;
  facing: Phaser.Math.Vector2;
}

export interface DefenseOpts {
  ids: [DragonId, DragonId, DragonId];
  /** 결과를 받을 곳(봇) */
  onEnd?: (r: DefenseResult) => void;
  /** 세 드래곤 공격력·HP에 곱함(봇: 계정 값 흉내) */
  powerK?: number;
  /** 봇(12/23 관리자팀): 세 드래곤 화면 전투력(loadout cp) 합을 이 값으로(드래곤끼리 비율 유지). 'rec' = 단계 권장. cp('rec' = 메인 한 마리를 권장 ÷ 2로)와 따로 */
  teamCp?: number | 'rec';
  /** 메인 전투력을 이 값에 맞춤(같은 배율을 보조에도). 'rec' = 24단계 쉬움 권장 전투력 */
  cp?: number | 'rec';
  /** 측정 전용: cp 목표에 곱함(권장 1.2 · 1.4배 같은 성장 비교, 12/22) */
  cpMult?: number;
  /** 측정 전용(기획팀 12/21 레드 무강화 확인): 메인만 이 전투력으로 맞추고 보조는 저장값 그대로. 'ch1' = 쉬움 20 권장(챕터 2가 막 열린 사람) */
  mainCp?: number | 'ch1';
  /** 영상용(관리자팀 12/21): 전투력 맞춘 판(cp)도 보상 지급 → 결과 화면 보상 칸이 보임. 개발 지도에서만, 저장은 시험 계정(녹화 크롬 새 프로필) */
  payTest?: boolean;
  /** 요새 강화 단계(봇 측정용). 없으면: 실제 판은 저장값, 봇 · 전투력 맞춘 측정 판은 0단계(12차 난이도 그대로) */
  fort?: FortLevels;
  /** 2.5D 깊이감(기본: 주소 ?flat=1·?depth=0이 아니면 켬) */
  depth?: boolean;
  /** Tripo 3D 렌더 스프라이트(기본 켬, ?art3d=0 끄기) */
  art3d?: boolean;
  /** 챕터 2 단계(1~20, src/data/chapter2.ts). 없으면 시험 맵(5웨이브, 21~26단계 적) */
  stage?: number;
  /** 챕터 2 난이도(없으면 쉬움, 12/22 어려움 추가) */
  diff?: Ch2Diff;
  /** 봇 실행(배속 저장값을 안 읽음, 늘 1배속) */
  bot?: boolean;
}

export interface DefenseResult {
  clear: boolean;
  stage: string;
  chest: { elite: boolean; mid: boolean; clear: boolean };
  waveWall: number[];
  bossesLeft: string[];
  /** 봇 검사(변경 6): 마지막 웨이브 시작 뒤 120초 넘게 걸렸으면 그 초 */
  lastWaveSlow: number;
  /** 마지막 웨이브에 걸린 초(목표 60~90초) */
  lastWaveSec: number;
  /** 보스 범위 패턴·장판이 낸 방어선 피해(최대 HP 대비 %) */
  wallPattern: number;
  /** 방어선 피해를 낸 적 상위 6(최대 HP 대비 %) */
  wallBy: Record<string, number>;
  /** 14-15: "rank:kind/패턴" → 방어선 최대 대비 % (상위 10) */
  wallByPat: Record<string, number>;
  firstLevelMs?: number;
  firstCardMs?: number;
  /** 세마리조작: 시너지 켬/끔·발동 수, 조작 횟수 */
  synergy?: ReturnType<DefenseSynergy['summary']>;
  control?: DefenseControl['stat'];
  /** 14-15: 45초 안에 못 잡아 물러난 중간 보스 수 */
  midLeft: number;
  lingerCleared: number;
  reason?: string;
  wave: number;
  sec: number;
  kills: number;
  leaked: number;
  lineHp: number;
  lineMax: number;
  share: { id: DragonId; dmg: number; pct: number }[];
  /** 초과 피해까지 넣은 비중(측정 비교용) */
  shareRaw?: number[];
  /** 드래곤별 일반·엘리트·보스에게 준 실제 피해(share와 같은 순서, 결과 화면 상세) */
  shareRank?: { normal: number; elite: number; boss: number }[];
  /** MVP = share 1위(실제 깎은 체력 기준) 순서 번호, 피해가 없으면 -1 */
  mvp: number;
  /** 처치 수(일반·엘리트·보스) */
  killRank: { normal: number; elite: number; boss: number };
  /** 드래곤별 가운데 칸에 있던 시간 비율(%, ids 순서) — 봇·플레이어 자리 바꾸기 때문에 피해 비중이 메인 순서와 다를 수 있음 */
  centerPct?: number[];
  /** 이번 판 보상(챕터 2 정산 chapter2Reward, 봇·측정 판은 없음) */
  rewards?: Ch2RewardLine[];
  /** 이번 판에 새로 도달한 단계 상자 칸 수(2팀 12/22: 결과 화면 "상자가 열렸어요 — 로비에서 받기") */
  newChests?: number;
  /** 봇 기록(12/23): 이 판 정산 골드(반복 판 기준, 카드 골드 · 상자 · 처음 클리어 제외) */
  runGold?: number;
  bombDmg: number;
  level: number;
  powerK: number;
  /** 세 드래곤 화면 전투력(loadout cp × 배율^1.1)과 합, 단계 권장(봇 확인용 12/23) */
  team?: { ids: string[]; cps: number[]; sum: number; rec: number };
  depth: boolean;
  cards: CardBar['log'];
  /** 자동 최후의 비늘 발동 여부 */
  lastScale: boolean;
  defPassive: { wall: number; scale: number; giant: number };
  /** 남은 방어선 % */
  linePct: number;
  /** 방어선 피해 출처(원거리 비중 %) */
  wall: { contact: number; ranged: number; elite: number; rangedPct: number; bomber?: number; healPct?: number; healGearPct?: number; pierceBlocked?: number; capWaitSec?: number; tags?: Record<string, number> };
  ult: number;
  levelUps: LevelUps['log'];
  /** 측정 전용(12/23): 전설 시작 모양 기록 */
  legend?: Any;
  rerolls?: LevelUps['rerollLog'];
  /** 요새 단계 합(0~28) · 무료 새로고침 쓴 수 · 시작 카드 */
  fort?: { sum: number; freeUsed: number; startCard: string | null };
  /** 원거리형·자폭형·상황 웨이브 로그(defenseMobs.ts result) */
  mobs?: Record<string, unknown>;
  /** 진화: 횟수 · 첫 진화 웨이브 · 종류 · 준비됐는데 상자 못 받은 수 */
  evo?: Record<string, unknown>;
  build: ReturnType<LevelUps['summary']>;
  tune: Record<string, number | boolean>;
  minFps?: number;
}

/** 결과 화면 보상 칸(2팀 bebeffb: 한 줄 4칸 · 최대 두 줄). 골드 · 루비 · 드래곤 카드 · 조각 · 선물함으로 가는 것(mail). 전체 목록은 r.rewards */
function resultRewards(list?: Ch2RewardLine[]): { icon: string; amount: number; label?: string; mail?: boolean }[] | undefined {
  if (!list) return undefined;
  const order = (x: Ch2RewardLine) => ['gold', 'rubies', 'cards', 'fragments', 'gift'].indexOf(x.kind);
  return [...list].sort((a, b) => order(a) - order(b)).slice(0, 8).map((x) => ({ icon: x.icon, amount: x.amount, label: x.label, ...(x.kind === 'gift' ? { mail: true } : {}) }));
}

/** 결과 화면 방어선 %(소수 첫째 자리, 0 아래는 0). 무너져서 진 판(lineHp ≤ 0)은 늘 0 — tests/ch2WallPct.test.ts */
export const wallPct = (hp: number, max: number): number => Math.max(0, Math.round((hp / max) * 1000) / 10);

export class Defense implements DefenseMode, CardOwner {
  s!: Any;
  private subs: Sub[] = [];
  private laneY = 0;
  lineY = 0;
  readonly view = new Phaser.Geom.Rectangle();
  readonly depthOn: boolean;
  readonly art3dOn: boolean;
  private art3d: Art3d | null = null;
  /** 기획 10절 ④ 대량 몬스터 성능 시험 A~F: 동시 적 수를 이 값으로 유지(0 = 보통 웨이브), 보조 2마리 공격 켬/끔 */
  stress = { n: 0, subs: true };
  private depth: Depth | null = null;
  cards!: CardBar;
  private berserkLeft = 0;
  /** 비늘 장벽·최후의 비늘 남은 시간(게임 시간) */
  private barrierLeft = 0;
  private lastScaleLeft = 0;
  private lastScaleUsed = false;
  /** 디펜스 전용 패시브 레벨(용의 성벽·비늘 방벽·거인 사냥) */
  readonly defPassive = { wall: 0, scale: 0, giant: 0 };
  /** 요새 강화 효과(판 시작 때 정함) */
  fort: FortEffects = fortEffects({});
  private fortLv: FortLevels = {};
  private startCard: string | null = null;
  /** 전술 카드 칸 수(CardBar가 읽음) */
  get cardSlots(): number {
    return this.fort.cardSlots;
  }
  private lineBase = 0;
  private ultUsed = 0;
  private wave = 0;
  private waveT = 0;
  private spawned = 0;
  private queue: MobQ[] = [];
  /** 원거리형·자폭형·상황 웨이브(defenseMobs.ts) */
  mobs?: DefenseMobs;
  /** 방어선이 받은 피해(출처별, 배율 곱한 뒤) */
  readonly wallLog = { contact: 0, ranged: 0, elite: 0, pattern: 0, bomber: 0 };
  /** 방어선 지속 피해 원(끌어당기기·우물 대신) */
  private zones: { x: number; r: number; left: number; dps: number; tick: number; src: Enemy; img: Phaser.GameObjects.Image | Phaser.GameObjects.Ellipse }[] = [];
  private dashHitAt = new WeakMap<Enemy, number>();
  /** 웨이브별 방어선 피해(최대 HP 대비 %, noFail 측정) */
  readonly waveWall: number[] = [];
  /** 1초 합 상한용: 최근 1초 피해 기록 */
  private recent: { t: number; dmg: number }[] = [];
  private healRecent: { t: number; hp: number; gear?: boolean }[] = [];
  private wallHealedGear = 0;
  private wallHealed = 0;
  private bornAt = new WeakMap<Enemy, number>();
  /** 방어선 피해를 낸 적(봇 분석) */
  readonly wallBy = new Map<string, number>();
  /** 14-15: 보스·패턴 이름별 방어선 피해(봇 출력) */
  readonly wallByPat = new Map<string, number>();
  private lingerGrp = new Map<Enemy, number>();
  private midLeft = 0;
  private lingerCleared = 0;
  lv!: LevelUps;
  /** 진화 상자(기획 진화상자 카드구조 1~2절) */
  evo?: DefenseEvo;
  private lineHp = 0;
  private lineMax = 0;
  private leaked = 0;
  private attached = new Map<Enemy, { x: number; y: number; t: number }>();
  private baseSpeed = new WeakMap<Enemy, number>();
  private elite: Enemy | null = null;
  private eliteSpawned = false;
  /** 이 판 웨이브·역할별 적(챕터 2 단계표 또는 시험 맵) */
  /** 지금 떠 있는 'n웨이브' 가운데 글자(다음 웨이브 시작 때 지움) */
  private waveBanner: Phaser.GameObjects.Text | null = null;
  private boss: DefenseBoss | null = null;
  readonly plan: { waves: Ch2Wave[]; kinds: Record<Role, EnemyKind[]>; sceneStage: number; label: string; stageIds: number[] };
  /** 엘리트·보스(웨이브 표의 bosses) — 머리 위 체력 막대·페이즈 관리 */
  readonly bosses: { e: Enemy; b: Ch2Boss; wave: number; at: number; bar?: { bg: Phaser.GameObjects.Image; fill: Phaser.GameObjects.Image; pct: Phaser.GameObjects.Text } }[] = [];
  /** 최종 보스(잡으면 클리어). 시험 맵은 웨이브 5 엘리트 */
  private finalBoss: Enemy | null = null;
  /** 단계 상자 칸(25·50·100%)을 연 웨이브 */
  readonly chest = { elite: false, mid: false, clear: false };
  private slowLeft = 0;
  private ended = false;
  private extraArt: string[] = [];
  private ui: Any = {};
  private kinds: EnemyKind[] = [];
  private t = 0;
  private fx2?: DefenseFx;
  /** 기본 공격 리뉴얼 1단계(관리자팀 12/21): 발사체·준비·반동·적중 연출 */
  private atk?: DefenseAttackFx;
  private atkDragons: AtkDragon[] = [];
  /** P0-2 강화 기본기: 3번째 기본 공격마다 드래곤별 고유 공격(예전 각성 공통 베기 대신) */
  strike?: DefenseStrike;
  /** 오로라 극광 띠(전설 시작 모양, 기획 개성 2-1절 ②) */
  bands?: AuroraBands;
  /** 세 마리 조작·자리 바꾸기·집중 공격 */
  ctl?: DefenseControl;
  syn?: DefenseSynergy;
  /** 메인 공격력에 지금 곱해 둔 자리 배율(가운데 1, 옆 subDmg) */
  private mainSlotK = 1;
  private hasteBase = 1;
  private scaleFx?: ScaleFx;
  /** 이 단계 웨이브 길이(ms, chapter2 CH2_WAVE_SEC). 시험 맵(단계 없음)은 DEF_TUNE.waveMs */
  private get waveMs(): number {
    const sec = this.opts.stage ? CH2_WAVE_SEC[this.opts.stage - 1] : undefined;
    return sec ? sec * 1000 : DEF_TUNE.waveMs;
  }

  /** 웨이브가 짧은 단계의 경험치 보정: 적 수가 √비율로 줄어든 만큼 되돌리고 10% 더(판당 카드 수·진화 유지, 12/21 3차 측정 진화 0회 50%) */
  get xpK(): number {
    return this.opts.stage ? 1.1 / Math.sqrt(this.waveMs / DEF_TUNE.waveMs) : 1;
  }

  /** 단계별 보정(chapter2 DEFENSE_STAGE_TUNE) */
  private get stageTune() {
    if (!this.opts.stage) return undefined;
    const t = DEFENSE_STAGE_TUNE[this.opts.stage];
    const e = (this.opts.diff === 'hard' ? DEFENSE_STAGE_TUNE_HARD : DEFENSE_STAGE_TUNE_EASY)[this.opts.stage];
    if (!e) return t;
    // 난이도 전용 몹별 배율을 같이 쓰는 표 위에 곱함
    const mul = (a?: Partial<Record<EnemyKind, number>>, b?: Partial<Record<EnemyKind, number>>) => {
      const o: Partial<Record<EnemyKind, number>> = { ...a };
      for (const [k, v] of Object.entries(b ?? {})) o[k as EnemyKind] = (o[k as EnemyKind] ?? 1) * v!;
      return o;
    };
    return { ...t, hp: mul(t?.hp, e.hp), dmg: mul(t?.dmg, e.dmg) };
  }
  /** 방어선 피해 배율(기준값 × 단계 곡선). 시험 판(단계 없음)은 기준값 그대로 */
  private get wallMult(): number {
    const n = this.opts.stage;
    return DEF_TUNE.defenseWallDmgMult * (n ? DEF_TUNE.wallCurveBase + DEF_TUNE.wallCurveStep * (n - 1) : 1);
  }
  /** 판 시작 뒤 ms(봇: 엘리트가 20초 넘게 살아 있는지) */
  get now(): number {
    return this.t;
  }
  private hpMult = 1;
  powerK = 1;
  private team?: DefenseResult['team'];
  private dmgMult = 1;
  private readonly tgt = new Phaser.Math.Vector2();

  constructor(readonly opts: DefenseOpts) {
    this.depthOn = opts.depth ?? depthFromUrl();
    this.art3dOn = opts.art3d ?? art3dFromUrl();
    if (opts.stage) {
      const st = ch2Stage(opts.stage, opts.diff);
      const used = new Set<string>([...Object.values(st.kinds).flat(), ...st.waves.flatMap((w) => w.bosses.map((b) => b.kind))]);
      const stageIds = Object.entries(STAGE_ART_READY.enemy).filter(([, list]) => list.some((k) => used.has(k))).map(([id]) => Number(id));
      // 어려움이면 위 단계 이름 · 일시정지 · 기록에 "어려움 2-n"(2팀 12/22)
      this.plan = { waves: st.waves, kinds: st.kinds, sceneStage: st.stageId, label: opts.diff === 'hard' ? `어려움 ${st.label}` : st.label, stageIds };
    } else {
      // 시험 맵(요청서 변경 4): 5웨이브, 웨이브 5 엘리트(24단계 엘리트 2)를 잡으면 끝
      const elite = STAGES.find((x) => x.id === SCENE_STAGE)!.eliteSpawns[1].eliteId as EnemyKind;
      const waves: Ch2Wave[] = WAVES.map((w) => ({ groups: w.groups, bosses: w.elite ? [{ kind: elite, rank: 'elite2', stageId: SCENE_STAGE, at: 2000 }] : [] }));
      this.plan = { waves, kinds: ROLE_KINDS, sceneStage: SCENE_STAGE, label: '시험 맵', stageIds: STAGE_IDS };
    }
  }

  get lastWave(): number {
    return this.plan.waves.length - 1;
  }

  arenaR(): number {
    return 1300;
  }

  preload(scene: Phaser.Scene): void {
    releaseOtherUlt(scene, this.opts.ids[0]); // 2팀 ch2-perf: 로비를 안 거친 연속 판에서 앞 출격 드래곤 필살기 영상 · 소리가 쌓이지 않게
    const keys = new Set<string>();
    // 2팀 12/22: 이 판에 실제로 나오는 몬스터 그림만(빌려 오는 단계 전체 → 역할·엘리트·보스·소환물)
    if (CH2_MOB_ART_RULES.onlyUsed && this.opts.stage) for (const k of ch2MobArtKeys(this.plan)) keys.add(k);
    else for (const id of this.plan.stageIds) for (const e of STAGE_ART_READY.enemy[id] ?? []) keys.add(`art-e-${e}`);
    for (const id of this.opts.ids) keys.add(`top-${id}`).add(basicArtKey(id));
    for (const id of this.opts.ids) if (/^nd2[a-e]$/.test(id)) (keys.add(`sig-${id}`), preloadNdArt(scene, id)); // 신규 시제품: 메뉴에서 미리 안 읽어서 판 그림으로(끝나면 내림) // basic: 레벨업 카드 큰 그림(출격 드래곤 것만 남기므로 옆 칸 것도 읽음)
    for (const k of ['passive-clock', 'skill-meteor', 'fx-fire-ground', 'ui-bar-frame', 'ui-bar-fill', ...DefenseMobs.preloadKeys(this.opts.stage ?? 1)]) keys.add(k);
    preloadSfx(scene, ['sfx-roulette-tick', 'sfx-explode']); // 자폭형 삐 소리·폭발
    this.extraArt = [...keys].filter((k) => ART_FILES[k] && !scene.textures.exists(k));
    preloadKeys(scene, [...keys]);
    DefenseFx.preload(scene, this.extraArt); // 타격감 2단계 그림(2팀 a53396c)
    DefenseAttackFx.preload(scene, this.extraArt);
    preloadNewArt(scene, this.extraArt); // 드래곤 개성 새 그림(넣은 것만, ch2NewArt.ts)
    DefenseStrike.preload(scene, this.extraArt);
    DefenseSynergy.preload(scene, this.extraArt);
    if (!scene.textures.exists('fx-fault-crack')) {
      scene.load.image('fx-fault-crack', 'art/fx/fx-fault-crack.webp');
      this.extraArt.push('fx-fault-crack');
    }
    // 2팀 챕터 2 그림(public/art/ch2): 카드 칸·아이콘·정보 창·조준 + 깊이감(배경·성벽·그림자)
    const ch2: Record<string, string> = { ...Object.fromEntries(ALL_CARD_ART.map((k) => [k, `art/ch2/${k}.webp`])), ...SCALE_FX_ART };
    // 2팀 진화 상자·새로고침·추천 그림(docs/CH2_EVO_ART.md)
    for (const k of ['ch2-card-lock', 'ch2-evo-spark-1', 'ch2-reroll-ad', 'ch2-reroll-skip', 'ch2-branch-pierce', 'ch2-branch-status', 'ch2-branch-volley']) ch2[k] = `art/ch2/evo/${k}.webp`;
    ch2['ch2-ribbon-recommend'] = 'art/ch2/ui/ch2-ribbon-recommend.webp';
    Object.assign(ch2, EVO_ART, BOSS_ART);
    preloadSfx(scene, SCALE_FX_SFX);
    if (this.depthOn) Object.assign(ch2, DEPTH_ART, ch2BattleBgFiles(this.opts.stage)); // 2팀 12/22: 단계 배경(제작자 확정)
    // 단계 배경이 있으면 옛 풀밭 ch2-bg는 읽지 않음(시험 맵처럼 단계가 없을 때만 대체 그림으로)
    if (ch2BattleBgKey(this.opts.stage)) delete ch2['ch2-bg'];
    if (this.art3dOn) Object.assign(ch2, ART3D);
    for (const [k, file] of Object.entries(ch2)) {
      if (scene.textures.exists(k)) continue;
      scene.load.image(k, file);
      this.extraArt.push(k);
    }
  }

  setup(scene: Phaser.Scene): void {
    const s = (this.s = scene as Any);
    const H = scene.scale.height;
    const cam = scene.cameras.main;
    cam.stopFollow();
    const a = s.arena;
    cam.setScroll(a.x - 360, a.y - H / 2);
    this.view.setTo(cam.scrollX, cam.scrollY, 720, H);
    this.lineY = cam.scrollY + H * LINE_Y;
    this.laneY = this.lineY - 70;
    s.player.setPosition(a.x, this.laneY);
    s.player.body?.reset(a.x, this.laneY);
    // 이 판 적(역할별 목록 합)
    this.kinds = [...new Set(Object.values(this.plan.kinds).flat())];
    // 어려움(12/22): 적 체력 · 공격 기본 배율 CH2_DIFF.hard [임시]. 쉬움은 1 그대로
    const dv = this.opts.stage ? CH2_DIFF[this.opts.diff ?? 'easy'] : CH2_DIFF.easy;
    // 어려움 단계 배율(CH2_HARD.hp · dmg, 12/23) · 쉬움 단계 피해(CH2_EASY_DMG)
    const band = this.opts.stage && this.opts.diff === 'hard' ? Math.floor((this.opts.stage - 1) / 5) : -1;
    this.hpMult = s.director.hpMult * DEF_TUNE.defenseHpMult * (this.opts.stage ? CH2_HP_CURVE[this.opts.stage - 1] ?? 1 : 1) * dv.enemyHp * (band >= 0 ? CH2_HARD.hp[this.opts.stage! - 1] : 1);
    // 14-9: 디펜스 적 피해 = 단계 기본 피해(difficulty) × 방어선 피해 배율. 챕터 1 MID_EASE 피해 보정(30단계 ×2.0 등)은 안 씀
    this.dmgMult = s.director.damageMult * dv.enemyDmg * (this.opts.stage && band < 0 ? CH2_EASY_DMG[this.opts.stage - 1] : 1) * (band >= 0 ? CH2_HARD.dmg[this.opts.stage! - 1] * (CH2_HARD.stage[this.opts.stage!]?.dmg ?? 1) : 1);
    let k = this.opts.powerK ?? 1;
    if (this.opts.cp) {
      const cp = this.opts.cp === 'rec' ? (this.opts.stage ? ch2Stage(this.opts.stage, this.opts.diff).recCp / CH2_RULES.formationMult : recommendedCp(SCENE_STAGE, 'easy')) : this.opts.cp;
      k = Math.pow((cp * (this.opts.cpMult ?? 1)) / combatPower(s.stats.attack, s.stats.maxHp, s.stats.speed, 0), 1 / 1.1);
    }
    if (this.opts.teamCp) {
      const prog = Progress.load();
      const base = this.opts.ids.reduce((t, id) => t + loadout(prog, id).cp, 0);
      const target = (this.opts.teamCp === 'rec' ? (this.opts.stage ? ch2Stage(this.opts.stage, this.opts.diff).recCp : recommendedCp(SCENE_STAGE, 'easy') * CH2_RULES.formationMult) : this.opts.teamCp) * (this.opts.cpMult ?? 1);
      k = Math.pow(target / base, 1 / 1.1);
    }
    if (this.opts.mainCp) {
      const cp = this.opts.mainCp === 'ch1' ? recommendedCp(20, 'easy') : this.opts.mainCp;
      k = Math.pow(cp / combatPower(s.stats.attack, s.stats.maxHp, s.stats.speed, 0), 1 / 1.1);
    }
    this.powerK = k;
    {
      const prog = Progress.load();
      const sk = this.opts.mainCp ? 1 : k;
      const cps = this.opts.ids.map((id, i) => Math.round(loadout(prog, id).cp * Math.pow(i === 0 ? k : sk, 1.1)));
      this.team = { ids: [...this.opts.ids], cps, sum: cps.reduce((a, b) => a + b, 0), rec: this.opts.stage ? ch2Stage(this.opts.stage, this.opts.diff).recCp : 0 };
    }
    if (k !== 1) {
      s.stats.attack *= k;
      s.stats.maxHp *= k;
      s.hp = s.stats.maxHp;
    }
    this.makeSubs(this.opts.mainCp ? 1 : k);
    s.basic.prefer = (e: Enemy) => this.coverTarget(0, e);
    // 보조 드래곤 그림: GameScene.create의 releaseLobbyArt가 출격 드래곤 말고는 내리므로 여기서 다시 읽어 바꿔 낌
    const miss = this.subs.flatMap((b) => [`top-${b.id}`, basicArtKey(b.id)]).filter((k) => !s.textures.exists(k));
    if (miss.length && (DEF_TUNE as Any).reloadSubArt !== false) {
      preloadKeys(s, miss);
      s.load.once('complete', () => {
        for (const b of this.subs) if (b.img.active && s.textures.exists(`top-${b.id}`)) b.img.setTexture(`top-${b.id}`).setDisplaySize(DEF_TUNE.subSize, DEF_TUNE.subSize);
      });
      s.load.start();
    }
    // 요새 강화(12/22): 실제 판만 저장값, 봇 · 측정 판은 opts.fort(없으면 0단계)
    const real = !this.opts.bot && this.opts.cp === undefined && this.opts.mainCp === undefined && this.opts.powerK === undefined && this.opts.teamCp === undefined;
    this.fortLv = this.opts.fort ?? (real ? fortLevels(Progress.load()) : {});
    this.fort = fortEffects(this.fortLv);
    this.lineBase = (s.stats.maxHp + this.subs.reduce((t, b) => t + b.stats.maxHp, 0)) * DEF_TUNE.lineHpMult;
    // 성벽 보강: 용의 성벽(레벨업 패시브)과 더하기
    this.lineMax = this.lineBase * (1 + this.fort.linePct);
    this.lineHp = this.lineMax;
    // 거인 사냥(디펜스 패시브): 엘리트·보스에게 주는 모든 피해 +10%/레벨. 메인 드래곤 신화 발톱(gear.giant +15%)과 더하기(기획팀 12/21 부록)
    const hitOrig = s.hitEnemy.bind(s);
    s.hitEnemy = (e: Enemy, spec: Any) => {
      const k = e.rank === 'normal' ? 1 : 1 + DEF_TUNE.giantPerLv * this.defPassive.giant + (s.gear?.giant ?? 0);
      if (k === 1) return hitOrig(e, spec);
      return hitOrig(e, spec.flat != null ? { ...spec, flat: spec.flat * k } : { ...spec, bonus: (spec.bonus ?? 1) * k });
    };
    // 첫 전투 안내·단계 HUD(웨이브 n/3·제한 시간)는 디펜스에 안 맞아 숨김
    // (tutDone은 튜토리얼 완료를 저장하므로 쓰지 않고 직접 닫음 — 디펜스는 저장 없음)
    if (s.tut) {
      for (const o of s.tut.layer) o.destroy();
      s.tut = null;
    }
    if (s.mode === 'tut') {
      s.mode = 'play';
      s.physics.resume();
      s.time.paused = false;
    }
    s.waveText?.setVisible(false);
    s.timeText?.setVisible(false);
    // 조작 안내(화면을 드래그해서 이동해요)가 성벽 위 드래곤을 가려서 디펜스에선 바로 닫음
    // (hideMoveTip은 안내 본 것으로 저장하므로 안 쓰고 직접 지움 — 디펜스는 저장 없음)
    if (s.moveTip?.length) {
      for (const o of s.moveTip) o.destroy();
      s.moveTip = [];
    }
    if (this.depthOn) {
      this.depth = new Depth(s, this.view.y, this.lineY, this.laneY);
      this.depth.setup(this.view.x, this.opts.stage);
    }
    this.makeUi();
    // 타격감 2단계(관리자팀 12/20): 물들임·연속 처치·초상 컷·경고 띠·배속·각성, 큰 수 줄임 표기
    this.fx2 = new DefenseFx(s, !!this.opts.bot);
    this.scaleFx = new ScaleFx(s, this.view, this.lineY);
    this.fx2.setup(() => this.applyTime());
    DamageNumbers.abbrev = true;
    BattleFx.massRing = true;
    DamageNumbers.mergeMs = 120;
    DamageNumbers.liveCap = 15;
    DamageNumbers.burstKey = 'ui-dmg-burst';
    scene.events.once('shutdown', () => {
      DamageNumbers.abbrev = false;
      BattleFx.massRing = false;
      DamageNumbers.mergeMs = 0;
      DamageNumbers.liveCap = 0;
      DamageNumbers.burstKey = null;
    });
    // 메인 기본 공격 발사(각성 그림 베기)
    // 메인 드래곤 1.3배(그림만)
    if (s.skin && s.skin !== s.player) {
      s.skin.setDisplaySize(DEF_TUNE.mainSize, DEF_TUNE.mainSize);
      s.skinScale = s.skin.scaleX;
    }
    if (this.depth) this.depth.rankScale = DEF_TUNE.mobScale;
    this.atk = new DefenseAttackFx(s);
    BasicAttack.style = this.atk;
    BasicAttack.huntRank = (e) => this.mobs?.huntRank(e) ?? 0; // 신규 C 사냥감 순서(사격 → 술사 → 자폭)
    // 전투 개선 P0-4: 흰 번쩍·더 큰 밀려남(챕터 2만, 끝나면 되돌림)
    const feel0 = { flashMs: HIT_FEEL.flashMs, nudgePx: HIT_FEEL.nudgePx, nudgeMs: HIT_FEEL.nudgeMs };
    Enemy.fillFlash = true;
    Object.assign(HIT_FEEL, { flashMs: 110, nudgePx: 12, nudgeMs: 120 });
    scene.events.once('shutdown', () => {
      BasicAttack.style = null;
      BasicAttack.huntRank = null;
      Enemy.fillFlash = false;
      Object.assign(HIT_FEEL, feel0);
      this.atk?.destroy();
    });
    const mainD: AtkDragon = { img: s.skin, basic: s.basic, id: this.opts.ids[0], angle: () => s.fireAng ?? -Math.PI / 2 };
    this.atkDragons = [mainD, ...this.subs.map((b) => ({ img: b.img, basic: b.basic, id: b.id, angle: () => Math.atan2(b.facing.y, b.facing.x) }))];
    if (DEF_TUNE.strike) {
      this.strike = new DefenseStrike(s);
      scene.events.once('shutdown', () => this.strike?.destroy());
      this.opts.ids.forEach((id, idx) => {
        const stats = idx === 0 ? s.stats : this.subs[idx - 1]?.stats;
        const img = idx === 0 ? null : this.subs[idx - 1]?.img;
        if (!stats) return;
        const tag = idx === 0 ? 'strike' : `sub${idx - 1}:strike`;
        this.strike!.add(idx, {
          id,
          attack: () => stats.attack * (idx === 0 ? 1 : this.slotK(idx)) * (this.syn?.runeStrike(idx) ?? 1),
          hit: (e, amount) => s.hitEnemy(e, { source: 'active', coef: 0, flat: amount, tag, colors: PALETTE[id] }),
          pos: () => (img ? { x: img.x, y: img.y } : { x: s.player.x, y: s.player.y }),
          awakened: () => !!this.fx2?.isAwakened(idx) || !!this.evo?.isEvolved(idx),
        });
      });
    }
    if (DEF_TUNE.control && s.skin && s.skin !== s.player) {
      s.input.dragDistanceThreshold = 8;
      this.ctl = new DefenseControl(
        s,
        [
          { obj: s.skin, getX: () => s.player.x, setX: (x: number) => { s.player.x = x; s.skin.x = x; }, size: DEF_TUNE.mainSize, stop: (ms: number) => this.stopAttack(s.basic, ms), reaches: (e: Enemy) => s.basic.reaches(e) },
          ...this.subs.map((b) => ({ obj: b.img, getX: () => b.img.x, setX: (x: number) => b.img.setX(x), size: DEF_TUNE.subSize, stop: (ms: number) => this.stopAttack(b.basic, ms), reaches: (e: Enemy) => b.basic.reaches(e) })),
        ],
        () => ({ x: this.view.x, w: this.view.width }),
        () => s.stats.speed,
        (i: number, j: number) => this.onSwap(i, j),
        !!this.opts.bot || DEF_TUNE.ctlBot,
      );
      scene.events.once('shutdown', () => this.ctl?.destroy());
    }
    this.mobs = new DefenseMobs({
      s,
      view: this.view,
      lineY: () => this.lineY,
      lineMax: () => this.lineMax,
      t: () => this.t,
      wave: () => this.wave,
      stage: this.opts.stage ?? 1,
      ids: this.opts.ids,
      ctl: () => this.ctl,
      depthK: (y: number) => (this.depth ? this.depth.k(y) : 1),
      basicAtk: () => s.stats.attack / this.mainSlotK,
      hurtWall: (dmg: number, x: number, src: Enemy) => this.hurtWall(dmg, 'bomber', x, src, 'bomb'),
      chaseKinds: () => this.plan.kinds.chase,
    });
    scene.events.once('shutdown', () => this.mobs?.destroy());
    // 2팀 12/22: 방패병 머리 위 방패 표시 · 깨짐 연출 · 첫 만남 안내(화면만)
    this.guardMarks = new GuardMarks(s, this.opts.stage ?? 0, !!this.opts.bot);
    scene.events.once('shutdown', () => this.guardMarks?.destroy());
    // 옆자리 시너지(기획 세마리조작 1절)
    this.syn = new DefenseSynergy(s, this.opts.ids.map((id, i) => ({
      id,
      x: () => (i === 0 ? s.player.x : this.subs[i - 1].img.x),
      y: () => (i === 0 ? (s.skin?.y ?? s.player.y) : this.subs[i - 1].img.y),
    })));
    this.syn.enabled = DEF_TUNE.synergy;
    this.syn.recompute(this.ctl?.seg ?? [1, 0, 2], false);
    this.applySlots();
    scene.events.once('shutdown', () => this.syn?.destroy());
    const mainFire = s.onFire.bind(s);
    s.onFire = (angle: number) => {
      fireMainCh2(s, this.opts.ids[0], () => mainFire(angle)); // 챕터 1 발사음이 없던 8종은 더하고, 아케인은 낮춘 음으로 바꿈 — 2팀 12/23
      this.atk?.fired(mainD, angle, false);
      this.evo?.onFire(0);
      if (this.strike) this.strike.onFire(0, angle);
      else this.fx2?.onFire(0, s.player.x, s.player.y, angle);
    };
    // 실바 식물 사격 = 기본 공격 1회(반동 · 소리 · 3타 세기), 기어스 포탑 사격 = 3타 세기 · 작은 소리(2팀 12/23 관리자팀 타격감 점검)
    s.basic.chapterFire = (a: number, kind: 'plant' | 'turret') => (kind === 'plant' ? s.onFire(a) : this.turretShot(0, a));
    // 기어스 전장 포탑(기획 개성 3절): 방어선 앞 줄에 판 끝까지(가운데 · 옆 칸 모두 같은 줄)
    s.basic.field = gearsField(() => this.view, () => this.lineY, GEARS_SIZE.main);
    // 측정 전용(12/23 관리자팀 전설 시작 모양): 가운데 드래곤 기본 공격의 태그별 적중 수 · 크로노 표식(연속 적중 배율) 기록, 값은 안 바꿈
    if (this.opts.bot) {
      const ba = s.basic as Any;
      const ls = this.legStat;
      const hitE0 = ba.hitE.bind(ba);
      ba.hitE = (e: Enemy, spec: HitSpec) => { const t = spec.tag ?? spec.source; ls.hits[t] = (ls.hits[t] ?? 0) + 1; ls.fireHit = true; return hitE0(e, spec); };
      // 12/24 측정 칸(신규 드래곤 기획 v1.0): 가운데 드래곤 공격 중 아무도 못 맞힌 비율 · 처치 시간(첫 피해 → 쓰러짐, 등급별 · 모든 공격)
      const of0 = s.onFire?.bind(s);
      if (of0) s.onFire = (a: number) => { ls.fires++; if (ls.fires > 1 && !ls.fireHit) ls.empty++; ls.fireHit = false; return of0(a); };
      const he0 = (s as Any).hitEnemy.bind(s);
      (s as Any).hitEnemy = (e: Enemy, spec: HitSpec) => {
        if (e.active && !ls.first.has(e.uid)) ls.first.set(e.uid, this.t);
        const k = he0(e, spec) as boolean;
        if (k) { const r = e.rank === 'normal' ? 'normal' : e.rank === 'boss' ? 'boss' : 'elite'; const b = ls.kill[r]; b.n++; b.ms += this.t - (ls.first.get(e.uid) ?? this.t); ls.first.delete(e.uid); }
        return k;
      };
      const fh0 = ba.focusHit.bind(ba);
      ba.focusHit = (e: Enemy, ...r: Any[]) => {
        const m = fh0(e, ...r) as number;
        ls.fHits++; ls.fMult += m;
        if (m > 1) { ls.marks++; const k = e.rank === 'normal' ? 'normal' : e.rank === 'boss' ? 'boss' : 'elite'; ls.markBy[k]++; }
        return m;
      };
    }
    const side = gearsField(() => this.view, () => this.lineY, GEARS_SIZE.side);
    for (const b of this.subs) b.basic.field = side;
    const ultCard = DEF_CARDS.find((c) => c.id === 'ult');
    if (ultCard) ultCard.icon = `sig-${this.opts.ids[0]}`;
    // [변경 4] 레벨업 카드 = 세 마리 기본 공격 강화
    this.lv = new LevelUps(s, [{ id: this.opts.ids[0], ba: s.basic }, ...this.subs.map((b) => ({ id: b.id, ba: b.basic }))]);
    this.lv.freeLeft = this.fort.freeRerolls;
    const lv = this.lv;
    this.bands = new AuroraBands(s, () => lv.ds, () => this.view);
    s.events.once('shutdown', () => this.bands?.destroy());
    this.evo = new DefenseEvo({
      s,
      lv: this.lv,
      t: () => this.t,
      wave: () => this.wave,
      instant: !!this.opts.bot,
      pos: (i: number) => (i === 0 ? { x: s.player.x, y: s.skin?.y ?? s.player.y } : { x: this.subs[i - 1]?.img.x ?? 360, y: this.subs[i - 1]?.img.y ?? this.lineY }),
      lineY: () => this.lineY,
      basicAtk: (i: number) => (i === 0 ? s.stats.attack : (this.subs[i - 1]?.stats.attack ?? 0) * this.slotK(i)),
    });
    scene.events.once('shutdown', () => this.evo?.destroy());
    // 보스 패턴 가볍게(외부 피드백 12/21 P1-7): 지면 강타 예고 + 부하 소환
    this.boss = new DefenseBoss({
      s,
      t: () => this.t,
      lineY: () => this.lineY,
      view: () => this.view,
      dragonX: (i: number) => (i === 0 ? s.player.x : this.subs[i - 1]?.img.x ?? -1e9),
      stop: (i: number, ms: number) => {
        const ba = i === 0 ? s.basic : this.subs[i - 1]?.basic;
        if (ba) this.stopAttack(ba, ms);
      },
      summon: (x: number, y: number, n: number) => {
        const kinds = this.plan.kinds.chase;
        const kind = kinds[Math.floor((s.rng.frac() as number) * kinds.length)];
        for (let k = 0; k < n; k++) {
          const e = this.spawn({ kind, x });
          e.setPosition(Phaser.Math.Clamp(x + (k - (n - 1) / 2) * 34, this.view.x + 30, this.view.right - 30), y + (k % 2) * 24);
        }
      },
    });
    scene.events.once('shutdown', () => this.boss?.destroy());
    if (!DEF_TUNE.ultButton) for (const o of [s.sigBtn, s.sigGlow, s.sigIcon, s.sigText]) o?.setVisible(false).disableInteractive?.();
    // 시작 문구: GameScene이 띄운 챕터 1 단계 이름("21단계 — 난파선 해안") 대신 챕터 2 단계(관리자팀 12/21 버그)
    if (this.opts.stage) {
      for (const b of (s.banners ?? []) as Phaser.GameObjects.Text[]) {
        s.tweens.killTweensOf(b);
        b.destroy();
      }
      s.banners = [];
      // 12/21 알림 줄 세우기 뒤로 챕터 1 이름 배너가 줄에 남아 늦게 떴음 → 줄도 비움. 문구는 "2-1  난파선 해안" 하나(관리자팀)
      if (Array.isArray(s.bannerQ)) s.bannerQ.length = 0;
      s.banner(`${this.plan.label}  ${s.stage.name}`, '#ffffff');
    }
    this.startWave(0);
    // 모래시계 얼음빛: 적이 자기 갱신(맞은 빛 등)에서 색을 되돌리므로 그 뒤(postupdate)에 칠함 + 2.5D 원근·그림자·정렬·탄 높이
    const post = () => {
      if (this.slowLeft > 0) for (const e of s.enemies.getChildren() as Enemy[]) if (e.active) e.setTint(0x9be7ff);
      this.art3d?.post([{ id: this.opts.ids[0], img: s.skin, size: DEF_TUNE.mainSize }, ...this.subs.map((b) => ({ id: b.id, img: b.img, size: DEF_TUNE.subSize }))]);
      this.depth?.post([s.skin, ...this.subs.map((b) => b.img)], [s.basic, ...this.subs.map((b) => b.basic)]);
    };
    // Tripo 3D 렌더 스프라이트(기본 켬, ?art3d=0 끄기)
    if (this.art3dOn) this.art3d = new Art3d(s);
    const pre = () => this.depth?.pre();
    scene.events.on('postupdate', post);
    scene.events.on('preupdate', pre);
    scene.events.once('shutdown', () => {
      scene.events.off('postupdate', post);
      scene.events.off('preupdate', pre);
      this.release();
    });
  }

  /** 기어스 포탑 한 발(챕터 2): 3타 세기 · 진화 효과 세기 + 작은 발사음. 드래곤 몸 반동은 없음(쏘는 것은 포탑) */
  private turretShot(idx: number, angle: number): void {
    const id = this.opts.ids[idx];
    if (!id) return;
    playCh2Fire(this.s, id, (idx === 0 ? 1 : SIDE_FIRE_VOL) * TURRET_FIRE_VOL);
    this.evo?.onFire(idx);
    if (this.strike) this.strike.onFire(idx, angle);
  }

  // ───────── 보조 드래곤 ─────────
  private makeSubs(k: number): void {
    const s = this.s;
    const prog = Progress.load();
    this.opts.ids.slice(1).forEach((id, i) => {
      const built = loadout(prog, id);
      const stats = { ...built.stats, attack: built.stats.attack * k, maxHp: built.stats.maxHp * k };
      const x = this.view.x + this.view.width * SUB_X[i];
      const key = s.textures.exists(`top-${id}`) ? `top-${id}` : `top-${s.dragon.id}`;
      const img = s.add.image(x, this.laneY + 20, key).setDepth(10).setDisplaySize(DEF_TUNE.subSize, DEF_TUNE.subSize);
      img.setRotation(0);
      const facing = new Phaser.Math.Vector2(0, -1);
      const tag = `sub${i}:`;
      const sub = { id, img, stats, facing, gear: built.gear, traitMult: built.traitMult } as Sub;
      const hit = (e: Enemy, spec: HitSpec): boolean => {
        const bonus = spec.flat != null || !sub.traits ? 1 : 1 + subTraitBonus(DRAGONS[id], built.traitMult, sub.traits, e, spec.source, spec.tag ?? spec.source);
        const amt = spec.flat != null ? spec.flat : resolveDamage(stats, { ...spec, bonus }).amount * this.slotK(i + 1);
        return s.hitEnemy(e, { ...spec, flat: amt, tag: tag + (spec.tag ?? spec.source), colors: PALETTE[id] });
      };
      const host: CombatHost = {
        scene: s,
        player: img,
        facing,
        stats,
        enemies: () => s.enemies.getChildren() as Enemy[],
        level: () => 0,
        hit,
        kill: (e: Enemy, t: string) => {
          if (!e.active || s.mode !== 'play') return;
          s.dmgLog[tag + t] = (s.dmgLog[tag + t] ?? 0) + Math.max(0, e.hp);
          s.fx.hit(e.x, e.y, false, PALETTE[id]);
          e.lastHitColors = PALETTE[id];
          if (e.hurt(e.hp + 1, PALETTE[id]?.[PALETTE[id].length - 1])) s.killEnemy(e, tag + t);
        },
        fx: s.fx,
        onFire: (angle: number) => {
          img.setRotation(angle + Math.PI / 2);
          s.fx.muzzle(img.x, img.y, angle, 30, PALETTE[id]);
          playCh2Fire(s, id, SIDE_FIRE_VOL); // 양옆 발사음: 가운데의 60%(2팀 12/23)
          facing.set(Math.cos(angle), Math.sin(angle));
          const d = this.atkDragons[i + 1];
          if (d) this.atk?.fired(d, angle);
          this.evo?.onFire(i + 1);
          if (this.strike) this.strike.onFire(i + 1, angle);
          else this.fx2?.onFire(i + 1, img.x, img.y, angle);
        },
        onSkill: () => {},
        blocked: (x: number, y: number) => outsideArena(s.arena, x, y, 0) || hitsObstacle(s.arena, x, y, 0),
        arena: s.arena,
        outside: (x: number, y: number, m: number) => outsideArena(s.arena, x, y, m),
        invuln: () => {},
        element: DRAGONS[id].element,
        eraseShot: () => false,
        heal: (pct: number) => this.healWall(pct),
        pierceStop: (e: Enemy) => this.pierceStop(e, img.x, img.y),
      } as CombatHost;
      // 관리자팀 12/22: 보조 특성 켬(처음 시험 맵부터 NO_TRAITS였음). 피해가 아닌 효과는 옆 칸 배율만큼
      sub.traits = DEF_TUNE.noSubTraits ? undefined : subTraits(built.traits, DEF_TUNE.subDmg);
      sub.basic = new BasicAttack(host, DRAGONS[id].basic, sub.traits ?? NO_TRAITS, built.perm);
      sub.basic.prefer = (e) => this.coverTarget(i + 1, e);
      sub.basic.chapterFire = (a, kind) => (kind === 'plant' ? host.onFire!(a) : this.turretShot(i + 1, a));
      sub.sig = new Signature(host, id, built.signatureCdMult * DEF_TUNE.subUltCd, () => sub.basic.singleTargetDps() * this.slotK(i + 1), (pct) => this.healWall(pct), sigTier(built.own?.level ?? 1));
      // 시작하자마자 쓰지 않게: 쿨타임 절반부터
      (sub.sig as Any).cd = (sub.sig as Any).cooldownMs * 0.5;
      this.subs.push(sub);
    });
  }

  // ───────── 화면(방어선·HP·아이템) ─────────
  private makeUi(): void {
    const s = this.s;
    const D = 900;
    // 방어선: 깊이감 켜면 2팀 성벽 그림, 끄면 기존 UI 막대 그림(ui-bar-frame)을 가로로 길게
    if (this.depth?.hasWall) {
      // 성벽이 방어선
    } else if (s.textures.exists('ui-bar-frame')) {
      this.ui.line = s.add.image(this.view.centerX, this.lineY, 'ui-bar-frame').setDisplaySize(740, 26).setDepth(3).setTint(0xffd08a);
    }
    // 방어선 HP 막대 + 숫자(×10 표기): 성벽 앞면 바로 위(관리자팀 12/21 — 위쪽 드래곤 HP는 숨김)
    const by = DEF_TUNE.wallBarY;
    const bx = 360 - DEF_TUNE.wallBarW / 2;
    this.ui.barX = bx;
    if (s.textures.exists('ui-bar-frame') && s.textures.exists('ui-bar-fill')) {
      this.ui.hpFill = s.add.image(bx, by, 'ui-bar-fill').setOrigin(0, 0.5).setDisplaySize(DEF_TUNE.wallBarW, DEF_TUNE.wallBarH).setScrollFactor(0).setDepth(D).setTint(0x4caf50);
      this.ui.hpFrame = s.add.image(360, by, 'ui-bar-frame').setDisplaySize(DEF_TUNE.wallBarW + 20, DEF_TUNE.wallBarH + 10).setScrollFactor(0).setDepth(D + 1);
    } else {
      this.ui.hpG = s.add.graphics().setScrollFactor(0).setDepth(D);
    }
    this.ui.hpText = ktext(s, 360, by, '', 15, COLOR.text, true, true).setOrigin(0.5).setScrollFactor(0).setDepth(D + 2);
    this.ui.hpLabel = ktext(s, bx - 14, by, '방어선', TYPE.tiny, COLOR.gold, true, true).setOrigin(1, 0.5).setScrollFactor(0).setDepth(D + 2);
    s.hudNoHp = true;
    s.hpText?.setVisible(false);
    s.heartIcon?.setVisible(false);
    // 웨이브 글자는 위쪽 가운데 시간 알약 자리(원래 시간 글자는 숨김)
    this.ui.wave = ktext(s, 360, 104, '', TYPE.caption, COLOR.gold, true, true).setOrigin(0.5).setScrollFactor(0).setDepth(D + 2);
    // 2팀 12/22: 위쪽 글자(단계 이름 · Lv · 웨이브 · 처치) 뒤에 옅은 어두운 띠. 깊이 150 = 몬스터·효과(10 안팎)보다 앞,
    // 게임 HUD(Lv · 처치 · 일시정지 200~)와 디펜스 글자(900~)보다 뒤 — 글자는 늘 몬스터 앞
    drawCh2HudBand(s, 150);
    // 화면배치안 1: 웨이브 글자 위에 단계 이름(작게)
    if (this.opts.stage) {
      const st = STAGES.find((x) => x.id === this.plan.sceneStage);
      const a = ktext(s, 0, 74, this.plan.label, TYPE.tiny, COLOR.textSub, true, true).setOrigin(0, 0.5).setScrollFactor(0).setDepth(D + 2);
      const b = ktext(s, 0, 74, st?.name ?? '', TYPE.tiny, COLOR.textSub, true, true).setOrigin(0, 0.5).setScrollFactor(0).setDepth(D + 2);
      const w = a.width + 10 + b.width;
      a.x = 360 - w / 2;
      b.x = a.x + a.width + 10;
      this.ui.stage = [a, b];
    }
    // 외부 피드백 12/21 P1-6: 보스전 위쪽 고정 체력 막대(이름·페이즈·%), 일반 웨이브 HUD 아래
    {
      const y = DEF_TUNE.bossBarY;
      const W = DEF_TUNE.bossBarW;
      const bg = s.add.image(360, y, 'ui-bar-frame').setDisplaySize(W + 16, 30).setScrollFactor(0).setDepth(D + 1);
      const fill = s.add.image(360 - W / 2, y, 'ui-bar-fill').setOrigin(0, 0.5).setDisplaySize(W, 18).setScrollFactor(0).setDepth(D + 2);
      const name = ktext(s, 360 - W / 2, y - 24, '', TYPE.caption, COLOR.text, true, true).setOrigin(0, 0.5).setScrollFactor(0).setDepth(D + 2);
      const phase = ktext(s, 360 + W / 2, y - 24, '', TYPE.tiny, COLOR.gold, true, true).setOrigin(1, 0.5).setScrollFactor(0).setDepth(D + 2);
      const pct = ktext(s, 360, y, '', TYPE.tiny, COLOR.text, true, true).setOrigin(0.5).setScrollFactor(0).setDepth(D + 3);
      this.ui.boss = { all: [bg, fill, name, phase, pct], fill, name, phase, pct, key: '' };
      for (const o of this.ui.boss.all) o.setVisible(false);
    }
    // 전술 카드 칸 4개 + 대기 칸(요청서 3-4·3-4-1)
    this.cards = new CardBar(this);
    // 요새 '전술 창고': 등급 상한 안의 지금 카드 중 무작위 1장 들고 시작(카드 수집 전이라 보유 = 지금 6장)
    if (this.fort.startCardTier > 0) {
      const pool = DEF_CARDS.filter((c) => (FORT_CARD_TIER[c.id] ?? 9) <= this.fort.startCardTier);
      const c = pool[Math.floor((s.rng.frac() as number) * pool.length)];
      if (c) {
        this.cards.gain(c);
        this.startCard = c.id;
      }
    }
    this.drawUi();
  }

  private drawUi(): void {
    const r = Math.max(0, this.lineHp / this.lineMax);
    const W = DEF_TUNE.wallBarW;
    if (this.ui.hpFill) this.ui.hpFill.setDisplaySize(Math.max(1, W * r), DEF_TUNE.wallBarH).setTint(r > 0.5 ? 0x4caf50 : r > 0.25 ? 0xffd54f : 0xe53935); // 12/21: 50% 이하 노랑, 25% 이하 빨강
    else {
      const g = this.ui.hpG as Phaser.GameObjects.Graphics;
      const H = DEF_TUNE.wallBarH;
      const y0 = DEF_TUNE.wallBarY - H / 2;
      g.clear().fillStyle(0x000000, 0.6).fillRoundedRect(this.ui.barX, y0, W, H, 6).fillStyle(0xff7043, 1).fillRoundedRect(this.ui.barX, y0, Math.max(1, W * r), H, 6);
    }
    const hk = `${shownValue(Math.max(0, this.lineHp))}/${shownValue(this.lineMax)}`;
    if (hk !== this.hpTextKey) {
      this.hpTextKey = hk;
      this.ui.hpText.setText(`${shownValue(Math.max(0, this.lineHp)).toLocaleString()} / ${shownValue(this.lineMax).toLocaleString()}`);
    }
    const left = Math.max(0, Math.ceil((this.waveMs - this.waveT) / 1000));
    const boss = this.bosses.find((x) => x.e.active);
    const head = `웨이브 ${this.wave + 1}/${this.plan.waves.length}`;
    // 외부 피드백 12/21: 중간 보스는 다음 웨이브로 넘어가도 계속 싸움(의도) → 위 HUD에 '중간 보스 생존'
    const midLeft = !!boss && !!boss.b.phase1Only && this.wave > boss.wave;
    this.drawBossBar();
    // 보스 이름·체력은 아래 고정 막대에 → 웨이브 HUD는 웨이브만
    this.ui.wave.setText(midLeft ? `${head}  중간 보스 생존` : boss ? head : this.wave >= this.lastWave ? head : `${head}  ${left}초`);
    this.depth?.wallState(r);
  }

  /** 가운데 글자를 띄우고 그 글자 오브젝트를 돌려줌(GameScene.banners 마지막) */
  private bannerOf(text: string, color: string): Phaser.GameObjects.Text | null {
    const s = this.s as Any;
    const before = ((s.banners ?? []) as Phaser.GameObjects.Text[]).at(-1);
    s.banner(text, color);
    // 알림 줄 세우기로 바로 안 뜨면(앞 알림 0.7초 안) 잡을 글자가 없음 → null(예전 배너를 잘못 지우지 않게)
    const last = ((s.banners ?? []) as Phaser.GameObjects.Text[]).at(-1) ?? null;
    return last && last !== before ? last : null;
  }

  // ───────── 웨이브 ─────────
  private startWave(i: number): void {
    const s = this.s;
    this.wave = i;
    this.waveT = 0;
    // 요새 '수리 도구': 웨이브 시작마다 최대 HP의 waveHealPct 회복(첫 웨이브는 가득이라 뺌)
    if (i > 0 && this.fort.waveHealPct > 0 && this.lineHp > 0) this.lineHp = Math.min(this.lineMax, this.lineHp + this.lineMax * this.fort.waveHealPct);
    this.spawned = 0;
    const w = this.plan.waves[i];
    const rnd = () => s.rng.frac() as number;
    const x = () => this.view.x + 40 + rnd() * (this.view.width - 80);
    const pick = (role: Role) => this.plan.kinds[role][Math.floor(rnd() * this.plan.kinds[role].length)];
    const curve = this.opts.stage ? CH2_COUNT_CURVE[this.opts.stage - 1] ?? 1 : 1;
    const wk = this.waveMs / DEF_TUNE.waveMs; // 웨이브가 짧은 단계: 고정 등장 시각도 같은 비율로 당기고, 적 수는 √만큼만 줄임
    const ec = this.stageTune?.earlyCount;
    const early = ec && i < ec.waves ? ec.mult : 1;
    const sk = this.opts.stage ? (this.opts.diff === 'hard' ? CH2_HARD.cnt : CH2_EASY_CNT)[this.opts.stage - 1] ?? 1 : 1;
    const cnt = (n: number) => Math.max(1, Math.round(n * DEF_TUNE.defenseCountMult * curve * sk * Math.sqrt(wk) * (this.stageTune?.countMult ?? 1) * early));
    const q: typeof this.queue = [];
    const span = this.waveMs * 0.85;
    for (const g of w.groups) {
      const n = cnt(g.n);
      if (g.role === 'chase') {
        const total = Math.round(n * DEF_TUNE.packCountMult);
        if (g.shape === 'scatter') {
          // 넓게 흩어진 무리: 웨이브 동안 화면 폭 전체에 고르게
          for (let k = 0; k < total; k++) q.push({ at: (k / total) * span + rnd() * 400, kind: pick('chase'), x: this.view.x + 40 + rnd() * (this.view.width - 80) });
        } else if (g.shape === 'column') {
          // 세로 줄 행군: 3줄로 줄지어(한 줄씩 차례로)
          const kind = pick('chase');
          const per3 = Math.ceil(total / 3);
          for (let c = 0; c < 3; c++) {
            const cx = this.view.x + this.view.width * (0.25 + c * 0.25);
            for (let k = 0; k < per3 && c * per3 + k < total; k++) q.push({ at: c * (span / 3) + k * 330, kind, x: cx + ((this.s.rng.frac() as number) - 0.5) * 8 });
          }
        } else if (g.burst) {
          s.banner('대량 습격!', '#ff8a65');
          playSfx(s, 'sfx-warn');
          // 대량 습격: 화면 폭을 가득 채운 여러 줄
          this.pushPack(q, total, 1500, this.view.centerX, pick, this.view.width - 80);
        } else {
          // 8~20마리 무리를 웨이브 동안 고르게(무리마다 한 종류 — 같은 몹이 줄 맞춰 몰려옴)
          const packs: number[] = [];
          for (let left = total; left > 0; ) {
            const m = Math.min(left, DEF_TUNE.packSize[0] + Math.floor(rnd() * (DEF_TUNE.packSize[1] - DEF_TUNE.packSize[0] + 1)));
            packs.push(left - m > 0 && left - m < 6 ? left : m);
            left -= packs[packs.length - 1];
          }
          // 무리 모양을 돌려 가며: 줄 맞춘 횡대 → 한 줄로 길게 → 한쪽 몰림 → 쐐기
          const shapes: PackShape[] = ['rows', 'column', 'side', 'wedge'];
          const s0 = Math.floor(rnd() * shapes.length);
          packs.forEach((m, pi) => {
            const kind = pick('chase');
            this.pushPack(q, m, (pi / packs.length) * span + rnd() * 600, x(), () => kind, undefined, shapes[(s0 + pi) % shapes.length]);
          });
        }
        continue;
      }
      const at = g.at ? g.at.map((t) => t * wk) : [span / 2];
      const per = Math.ceil(n / at.length);
      at.forEach((t, bi) => {
        const m = Math.min(per, n - bi * per);
        if (m <= 0) return;
        if (g.role === 'rush' && g.shape === 'diag') {
          // 양 끝에서 대각선으로(돌진형 단독)
          for (let k = 0; k < m; k++) q.push({ at: t + k * 400, kind: pick('rush'), x: k % 2 ? this.view.right - 30 : this.view.x + 30 });
        } else if (g.role === 'rush' && g.shape === 'v') {
          // V자 한 덩어리로 가운데 아래로: 선두 1마리, 뒤로 양옆 벌어짐
          const cx = this.view.centerX;
          const mm = Math.round(m * DEF_TUNE.rushCountMult);
          q.push({ at: t - SWARM.rush.warnMs, kind: '__warn__', x: cx });
          for (let k = 0; k < mm; k++) {
            const row = Math.ceil(k / 2);
            const side = k === 0 ? 0 : k % 2 ? -1 : 1;
            q.push({ at: t + row * 160, kind: pick('rush'), x: cx + side * row * 34, rush: true });
          }
        } else if (g.role === 'rush') {
          // 돌진 떼: 붉은 띠 경고 → 한쪽 방어선으로 몰려 옴(2~3줄). side 'alt' = 왼쪽·오른쪽 번갈아
          const cx = g.side === 'alt' ? this.view.x + this.view.width * (bi % 2 === 0 ? 0.25 : 0.75) : this.view.x + this.view.width * (rnd() < 0.5 ? 0.25 : 0.75);
          const mm = Math.round(m * DEF_TUNE.rushCountMult);
          q.push({ at: t - SWARM.rush.warnMs, kind: '__warn__', x: cx });
          const rowN = Math.ceil(mm / 3);
          for (let k = 0; k < mm; k++) q.push({ at: t + Math.floor(k / rowN) * 220, kind: pick('rush'), x: cx + ((k % rowN) - (rowN - 1) / 2) * 30, rush: true });
        } else if (g.role === 'tank' || g.role === 'ranged') {
          // 앞을 막는 적은 가로 한 줄(앞), 원거리는 1.5초 뒤 같은 자리 뒤에서
          for (let k = 0; k < m; k++) q.push({ at: t, kind: pick(g.role), x: this.view.x + 90 + (k + 0.5) * ((this.view.width - 180) / m) });
          // 중갑 군단: 탱커 줄 바로 뒤에 잡몹 무리(behind가 있으면 그 수만큼 — 방패벽 뒤에 숨어 따라옴)
          if (g.role === 'tank') {
            const kind = pick('chase');
            const nb = g.behind != null ? Math.round(cnt(g.behind) * DEF_TUNE.packCountMult / at.length) : Math.max(8, m * 2);
            if (nb > 0) this.pushPack(q, nb, t + 700, this.view.centerX, () => kind, this.view.width - 200);
          }
        } else {
          for (let k = 0; k < m; k++) q.push({ at: t + k * 250, kind: pick(g.role), x: x() });
        }
      });
    }
    // 타격감 2단계: 보스·중간 보스·엘리트·대규모 웨이브는 경고 띠(줄무늬 그림), 나머지는 웨이브 글자
    const big = this.bigWave(i);
    // 외부 피드백 12/21: 위 HUD는 9웨이브인데 가운데엔 지난 '8웨이브' 글자가 남아 있었음 → 새 웨이브가 시작되면 지난 웨이브 글자는 바로 지움
    if (this.waveBanner?.active) {
      s.tweens.killTweensOf(this.waveBanner);
      this.waveBanner.destroy();
    }
    this.waveBanner = null;
    // 화면배치안 3: 마지막 웨이브는 빨간 띠 "마지막 웨이브! 몬스터가 광폭해요" + 화면 가장자리 붉은 맥박(몹 강화는 측정 뒤)
    if (i === this.lastWave && this.opts.stage) {
      this.fx2?.warnBand('마지막 웨이브! 몬스터가 광폭해요', true);
      this.edgePulse();
    } else if (big) this.fx2?.warnBand(big.msg, big.boss);
    else if (i > 0 && !w.groups.some((g) => g.burst)) this.waveBanner = this.bannerOf(`${i + 1}웨이브`, '#ffd54f');
    else if (i === 0) this.waveBanner = this.bannerOf('1웨이브', '#ffd54f');
    this.awakenAt(i);
    if (this.bosses.some((x) => x.e.active && x.b.phase1Only)) this.waveBanner = this.bannerOf('중간 보스가 아직 살아 있어요!', '#ff8a65');
    w.bosses.forEach((b, bi) => {
      q.push({ at: b.at, kind: b.kind, x: this.view.centerX + (bi % 2 ? 160 : 0), elite: true, boss: b });
      // 보스 군단: 보스·엘리트와 함께 잡몹 무리(어려움 두 번째 엘리트는 무리 없이)
      if (b.twin) return;
      const kind = pick('chase');
      this.pushPack(q, 12, b.at + 400, this.view.centerX + (bi % 2 ? 160 : 0), () => kind, 360);
    });
    this.mobs?.shape(q, w, i, pick, rnd, span);
    q.sort((a2, b2) => a2.at - b2.at);
    this.queue = q;
  }

  /** P0-5 연쇄 폭발 카드: 그 드래곤이 쓰러뜨린 적 자리에서 폭발(0.1초에 최대 chainPer번 — 연쇄가 끝없이 번지지 않게) */
  private chainT = 0;
  private chainLeft = 0;
  private chainBoom(e: Enemy): void {
    const s = this.s;
    const idx = this.opts.ids.findIndex((id) => PALETTE[id] === e.lastHitColors);
    if (idx < 0) return;
    const ba = idx === 0 ? s.basic : this.subs[idx - 1]?.basic;
    const lv = ((ba as Any)?.traits?.chainBoom as number) ?? 0;
    const stats = idx === 0 ? s.stats : this.subs[idx - 1]?.stats;
    if (!lv || !stats) return;
    if (this.t - this.chainT > 100) {
      this.chainT = this.t;
      this.chainLeft = 4;
    }
    if (this.chainLeft-- <= 0) return;
    const id = this.opts.ids[idx];
    const x = e.x;
    const y = e.y;
    const r = 1.3 * M * (1 + 0.2 * (lv - 1));
    const amt = stats.attack * (0.35 + 0.2 * (lv - 1));
    const tag = idx === 0 ? 'chainBoom' : `sub${idx - 1}:chainBoom`;
    s.time.delayedCall(70, () => {
      if (this.ended) return;
      for (const t of s.enemies.getChildren() as Enemy[]) if (t.active && Math.hypot(t.x - x, t.y - y) <= r + t.def.radius) s.hitEnemy(t, { source: 'active', coef: 0, flat: amt, tag, colors: PALETTE[id] });
      if (s.textures.exists('fx-impact-star')) {
        const im = s.add.image(x, y, 'fx-impact-star').setTint((PALETTE[id] ?? PALETTE.red)[0]).setDepth(8.5).setDisplaySize(30, 30);
        s.tweens.add({ targets: im, displayWidth: r * 2.2, displayHeight: r * 2.2, alpha: 0, duration: 260, onComplete: () => im.destroy() });
      }
    });
  }

  /** 무리 한 묶음: 한 줄 packRowN마리, 줄 사이 packRowMs(뒤 줄이 조금 늦게 = 화면에서 여러 줄로 보임) */
  private pushPack(q: { at: number; kind: string; x: number }[], m: number, at: number, cx: number, pick: (r: Role) => string, width?: number, shape: PackShape = 'rows'): void {
    const G = DEF_TUNE.packGapPx;
    const lo0 = this.view.x + 30;
    const hi0 = this.view.right - 30;
    const jit = () => ((this.s.rng.frac() as number) - 0.5) * 10;
    if (shape === 'column') {
      // 한 줄(2열)로 길게 줄지어 옴
      const c = Phaser.Math.Clamp(cx, lo0 + G, hi0 - G);
      for (let k = 0; k < m; k++) q.push({ at: at + Math.floor(k / 2) * 260, kind: pick('chase'), x: c + (k % 2 ? G / 2 : -G / 2) + jit() });
      return;
    }
    if (shape === 'side') {
      // 한쪽 가장자리로 몰려 옴(3열)
      const left = (this.s.rng.frac() as number) < 0.5;
      const c = left ? lo0 + G * 1.2 : hi0 - G * 1.2;
      for (let k = 0; k < m; k++) q.push({ at: at + Math.floor(k / 3) * 240, kind: pick('chase'), x: c + ((k % 3) - 1) * G * 0.9 + jit() });
      return;
    }
    if (shape === 'wedge') {
      // 쐐기: 선두 1마리 뒤로 2, 3, 4…
      const c = Phaser.Math.Clamp(cx, lo0 + G * 3, hi0 - G * 3);
      let k = 0;
      for (let row = 0; k < m; row++) for (let i = 0; i <= row && k < m; i++, k++) q.push({ at: at + row * 300, kind: pick('chase'), x: c + (i - row / 2) * G + jit() });
      return;
    }
    const rowN = width ? Math.max(DEF_TUNE.packRowN, Math.floor(width / DEF_TUNE.packGapPx)) : DEF_TUNE.packRowN;
    const lo = this.view.x + 30;
    const hi = this.view.right - 30;
    const half = ((Math.min(rowN, m) - 1) / 2) * DEF_TUNE.packGapPx;
    const c = Phaser.Math.Clamp(cx, lo + half, hi - half);
    for (let k = 0; k < m; k++) {
      const row = Math.floor(k / rowN);
      const inRow = Math.min(rowN, m - row * rowN);
      const col = k % rowN;
      const jitter = ((this.s.rng.frac() as number) - 0.5) * 10;
      q.push({ at: at + row * DEF_TUNE.packRowMs, kind: pick('chase'), x: c + (col - (inRow - 1) / 2) * DEF_TUNE.packGapPx + (row % 2 ? DEF_TUNE.packGapPx / 2 : 0) + jitter });
    }
  }

  evoDmg(e: Enemy, tag: string): number {
    return (this.evo ? this.evo.dmgMult(this.attackerOf(tag), e, tag) : 1) * (this.boss?.dmgMult(e) ?? 1);
  }

  hitFx(e: Enemy, amount: number, crit: boolean, tag: string): void {
    if (this.ended) return;
    this.atk?.hit(e, crit, tag);
    const who = this.attackerOf(tag);
    this.syn?.onHit(who, e, amount, tag, e.lastHitColors);
    this.evo?.onHit(who, crit);
    if (who >= 0 && this.opts.ids[who] === 'yellow' && tag.endsWith('basic')) this.yellowArc(who, e, amount);
    if (e.noFillFlash) this.spotFlash(e, crit);
  }

  private spotAt = new WeakMap<Enemy, number>();
  /** 엘리트·보스 피격: 몸 전체 대신 맞은 자리(몸 가장자리 아무 데나) 작은 섬광, 0.09초에 한 번 */
  private spotFlash(e: Enemy, crit: boolean): void {
    const s = this.s;
    if (this.t - (this.spotAt.get(e) ?? -1e9) < 90 || !s.textures.exists('fx-impact-star')) return;
    this.spotAt.set(e, this.t);
    const a = Math.random() * Math.PI * 2;
    const r = e.def.radius * (0.3 + Math.random() * 0.5);
    const im = s.add.image(e.x + Math.cos(a) * r, e.y + Math.sin(a) * r * 0.7, 'fx-impact-star').setTint(crit ? 0xffd34d : 0xffffff).setBlendMode(Phaser.BlendModes.ADD).setDepth(8.7).setDisplaySize(18, 18).setAlpha(0.95);
    s.tweens.add({ targets: im, displayWidth: 52, displayHeight: 52, alpha: 0, angle: 30, duration: 120, ease: 'Quad.Out', onComplete: () => im.destroy() });
  }

  private yellowArcAt = [-1e9, -1e9, -1e9];
  /** 옐로 기본 공격: 맞은 적 주변 1마리에게 번개가 옮겨 감(30%, 드래곤마다 0.12초에 한 번) [임시] */
  private yellowArc(who: number, e: Enemy, amount: number): void {
    const R = ATK_RULES.yellowArc;
    if (this.t - this.yellowArcAt[who] < R.gapMs) return;
    let best: Enemy | null = null;
    let bd = R.r;
    for (const t of this.s.enemies.getChildren() as Enemy[]) {
      if (!t.active || t === e) continue;
      const d = Math.hypot(t.x - e.x, t.y - e.y);
      if (d < bd) {
        bd = d;
        best = t;
      }
    }
    if (!best) return;
    this.yellowArcAt[who] = this.t;
    this.atk?.arc(e.x, e.y, best.x, best.y);
    this.s.hitEnemy(best, { source: 'active', coef: 0, flat: amount * R.coef, tag: (who > 0 ? `sub${who - 1}:` : '') + 'syn:yellowArc', colors: PALETTE.yellow });
  }

  realTick(raw: number): void {
    this.fx2?.real(raw);
  }

  update(delta: number): void {
    const s = this.s;
    if (this.ended) return;
    this.t += delta;
    this.waveT += delta;
    // 메인: 방어선 바로 위 줄, 화면 양 끝까지
    const p = s.player;
    p.y = this.laneY;
    // 세 마리 모두 조작·자리 바꾸기(관리자팀 12/21): 방어선 세 칸, 각자 자기 칸 안에서만(겹침 없음)
    if (this.ctl) {
      this.ctl.update(delta, s.stickVec?.x ?? 0);
      if (DEF_TUNE.fixSeat) { if (this.ctl.seg[0] !== 1) this.ctl.swap(0, this.ctl.seg.indexOf(1)); } else if (this.opts.bot || DEF_TUNE.ctlBot) this.botSwap(delta);
      const ci = this.ctl.seg.indexOf(1);
      if (ci >= 0) this.centerMs[ci] += delta;
    } else {
      const gap = (DEF_TUNE.mainSize + DEF_TUNE.subSize) * 0.5;
      p.x = Phaser.Math.Clamp(p.x, this.view.x + this.view.width * SUB_X[0] + gap, this.view.x + this.view.width * SUB_X[1] - gap);
    }
    if (this.ctl && this.ctl.sel !== 0) p.body?.setVelocity?.(0, 0);
    // 성능 시험 A~F: 웨이브 대신 잡몹을 화면 위 전체에 계속 채워 동시 적 수 유지(프레임당 최대 6마리, 생성 분산)
    if (this.stress.n > 0) {
      this.queue.length = 0;
      this.waveT = 0;
      const kinds = this.plan.kinds.chase;
      for (let i = 0, need = this.stress.n - s.enemies.countActive(); i < Math.min(6, need); i++) {
        this.spawn({ kind: kinds[(this.spawned + i) % kinds.length], x: this.view.x + 30 + Math.random() * (this.view.width - 60) });
      }
    }
    // 생성
    while (this.queue.length && this.queue[0].at <= this.waveT) {
      // 동시 적 상한(관리자팀 12/22: 챕터 2는 170 → 140, 2-20 붐빌 때 느려짐). 넘치면 버리지 않고 다음 프레임으로 미룸(총 적 수 · 경험치 그대로). 엘리트 · 보스는 안 막힘
      if (s.enemies.countActive() >= (this.opts.diff === 'hard' ? CH2_MAX_ENEMIES_HARD : CH2_MAX_ENEMIES) && !this.queue[0].elite) {
        this.capWaitMs += delta;
        break;
      }
      const q = this.queue.shift()!;
      if (q.kind === '__warn__') {
        this.rushWarn(q.x);
        continue;
      }
      if (q.kind === '__sit__') {
        if (q.sit) this.mobs?.sitWarn(q.sit);
        continue;
      }
      // 원거리 8 · 자폭 6 동시 상한: 넘으면 0.7초 뒤로
      if (this.mobs && !this.mobs.allow(q)) {
        q.at = this.waveT + 700;
        const k = this.queue.findIndex((x) => x.at > q.at);
        this.queue.splice(k < 0 ? this.queue.length : k, 0, q);
        continue;
      }
      this.spawn(q as MobQ & { kind: EnemyKind });
    }
    // 웨이브 넘기기(약 30초마다 이어서)
    if (this.wave < this.lastWave && this.waveT >= this.waveMs) {
      this.startWave(this.wave + 1);
    }
    // 모래시계·광폭화·카드(대기 타이머·조준 자동)
    if (this.slowLeft > 0 && (this.slowLeft -= delta) <= 0) for (const e of s.enemies.getChildren() as Enemy[]) e.clearTint();
    if (this.berserkLeft > 0 && (this.berserkLeft -= delta) <= 0) this.setHaste(1);
    if (this.barrierLeft > 0) this.barrierLeft -= delta;
    if (this.lastScaleLeft > 0) this.lastScaleLeft -= delta;
    this.cards.update(delta, delta / (s.timeScale || 1));
    if (this.ended || s.mode !== 'play') return;
    this.shotsToWall();
    if (this.ended) return;
    // 필살기 버튼 없음: 카드로 쓴 순간 말고는 늘 쿨타임(버튼·스페이스·자동 모두 막음)
    if (!DEF_TUNE.ultButton && s.signature && (s.signature as Any).cd < 1e11) (s.signature as Any).cd = 1e12;
    // 방어선 닿음
    const hitY = this.lineY;
    for (const e of [...(s.enemies.getChildren() as Enemy[])]) {
      if (!e.active) continue;
      // 이동 속도 = 기본(돌진 2.5배) × 모래시계 × 2.5D 원근(화면상 속도 = 실제 × 크기 배율)
      e.speedMult = (this.baseSpeed.get(e) ?? 1) * (this.slowLeft > 0 ? DEF_TUNE.hourglassSlow : 1) * (this.depth ? this.depth.k(e.y) : 1);
      const at = this.attached.get(e);
      if (at) {
        e.setPosition(at.x, at.y);
        (e.body as Phaser.Physics.Arcade.Body).setVelocity(0, 0);
        at.t -= delta;
        if (at.t <= 0) {
          at.t += DEF_TUNE.eliteTickMs * (this.slowLeft > 0 ? 1 / DEF_TUNE.hourglassSlow : 1);
          this.damageLine(e);
        }
        continue;
      }
      if (e.y + e.def.radius * 0.5 < hitY) continue;
      if (e.def.rank === 'normal') {
        if (!this.mobs?.bomberHit(e)) this.damageLine(e);
        this.leaked++;
        s.fx.burst(e.x, hitY, [0xffd08a, 0xff8a65, 0xffffff], 6, 30, 10);
        s.hitBars?.release?.(e);
        e.destroy();
      } else {
        // 엘리트·보스: 붙지 않음. 돌진으로 방어선에 닿으면 접촉 피해 한 번 → 4m 줄로 밀려 돌아감
        const last = this.dashHitAt.get(e) ?? -1e9;
        if (this.t - last >= DEF_TUNE.dashGapMs) {
          this.dashHitAt.set(e, this.t);
          this.damageLine(e);
        }
        e.setPosition(e.x, this.bossStopY(e));
        (e.body as Phaser.Physics.Arcade.Body).setVelocity(0, 0);
      }
      if (this.ended) return;
    }
    // 보조 드래곤
    for (const [bi, b] of this.subs.entries()) {
      if (!this.stress.subs) continue;
      b.basic.update(delta);
      // 기획 7절: 가운데 칸 드래곤은 필살기 자동 발동이 없음 → 게이지를 멈춰 보관, 옆으로 나가면 그 비율에서 다시 참
      if (DEF_TUNE.ultButton && this.slotK(bi + 1) !== 1) {
        b.sig.update(delta);
        if (b.sig.ready && this.visible() >= 15) b.sig.cast();
      }
    }
    this.updateZones(delta);
    this.guardMarks?.update();
    this.mobs?.update(delta);
    this.evo?.update();
    this.boss?.update(this.bosses.filter((x) => x.e.active && x.b.rank === 'boss').map((x) => ({ e: x.e, mid: !!x.b.phase1Only })));
    this.tickLinger();
    this.fx2?.update(delta);
    this.atk?.update(this.atkDragons);
    this.strike?.update();
    this.bands?.update(delta);
    this.syn?.update();
    if (this.ended) return;
    this.updateBosses();
    this.drawUi();
  }

  // ───────── 변경 6(14-5): 패턴을 방어선용으로 ─────────
  adaptAction(e: Enemy, act: EnemyAction): EnemyAction | null {
    const ly = this.lineY;
    // 14-12: 디펜스 소환 수 절반(올림) — rift_apostle 3 → 2, somnir 2페이즈 4 → 2
    if (act.kind === 'summon') {
      const sm = this.stageTune?.summon?.[e.kind];
      const half = Math.ceil(act.count * DEF_TUNE.summonMult);
      return { ...act, count: sm != null ? Math.min(half, sm) : half };
    }
    // 14-15: 보스가 남는 패턴을 새로 깔면 이전 묶음(장판·아직 안 터진 예고)은 사라짐
    const tag = act as EnemyAction & { pat?: string; grp?: number };
    if (tag.pat && tag.grp && LINGER.has(tag.pat) && e.def.rank === 'boss') {
      const old = this.lingerGrp.get(e);
      if (old !== tag.grp) {
        this.lingerGrp.set(e, tag.grp);
        if (old != null) this.clearLinger(e, old);
      }
    }
    const clampX = (x: number) => Phaser.Math.Clamp(x, this.view.x + 40, this.view.right - 40);
    switch (act.kind) {
      case 'circleHit': return { ...act, x: clampX(act.x), y: ly };
      case 'ringHit': return { ...act, x: clampX(act.x), y: ly };
      case 'coneHit':
      case 'lineHit': {
        // 시작점(적)은 그대로, 방향은 원래 끝점의 x를 유지한 채 방어선 쪽으로
        const reach = act.kind === 'coneHit' ? act.r : act.length;
        const tx = act.x + Math.cos(act.angle) * reach;
        return { ...act, angle: Math.atan2(ly - act.y, tx - act.x) };
      }
      case 'mark': return { kind: 'circleHit', x: clampX(e.x), y: ly, r: act.r, ms: act.ms + 1000, damage: act.damage, pat: tag.pat, grp: tag.grp } as EnemyAction;
      case 'pull': {
        this.addZone(clampX(act.x), act.ms, e);
        return null;
      }
      case 'slowZone': return null; // 드래곤 둔화 장판: 디펜스에서는 의미 없음
      default: return act;
    }
  }

  /** 2팀 12/23: 부채꼴 · 직선 예고 — 성벽에 닿는 공격만 성벽 윗선 띠(직선은 빛줄기도), 못 닿으면 아무것도 안 그림. 판정은 patternHit와 같은 식(reachWall) */
  sweepWarn(act: EnemyAction): Phaser.GameObjects.GameObject[] | null {
    if (act.kind !== 'coneHit' && act.kind !== 'lineHit') return null;
    if (this.opts.bot) return [];
    return sweepWarn(this.s, act, this.lineY, ((this.s as Any).atk?.warn as number | undefined) ?? 0xff4f8b);
  }

  /** 2팀 12/24: 탄 길 예고(곧은 lineWarn)를 빛줄기 그림으로(2-12 보일락 사방 탄막이 단색 부채꼴처럼 보임). 휘는 돌진은 null → 기존 선 */
  aimWarn(act: EnemyAction): Phaser.GameObjects.GameObject[] | null {
    if (act.kind !== 'lineWarn' || act.curve) return null;
    if (this.opts.bot) return [];
    return [aimWarn(this.s, act.x, act.y, act.angle, act.length, act.width, act.ms, ((this.s as Any).atk?.warn as number | undefined) ?? 0xff4f8b)];
  }

  /** 2팀 12/22: 원 예고 빛 그림(defenseWarnFx). 봇은 빈 목록(아무것도 안 그림, 판정은 그대로) */
  circleWarn(act: { x: number; r: number; ms: number }): Phaser.GameObjects.GameObject[] | null {
    if (this.opts.bot) return [];
    return circleWarn(this.s, act.x, this.lineY, act.r, act.ms, ((this.s as Any).atk?.warn as number | undefined) ?? 0xff4f8b);
  }

  /** 어려움 원형 공격 뒤 위험 지대(12/23): 성벽에 3초 동안 약한 지속 피해(공격 피해의 25%를 6번에 나눠), 기록 이름 hardLinger */
  private lingerDots: { x: number; left: number; next: number; per: number; src: Enemy }[] = [];
  lingerHit(x: number, dmg: number, e: Enemy): void {
    if (this.ended) return;
    const n = 6;
    this.lingerDots.push({ x, left: n, next: this.t + 500, per: (dmg * 0.25 * this.wallMult) / n, src: e });
    if (!this.opts.bot) lingerMark(this.s, x, this.lineY, n * 500); // 2팀 12/23: 성벽 HP가 3초 줄어드는 이유가 보이게 맞은 자리에 불씨 그림
  }
  private tickLinger(): void {
    if (!this.lingerDots.length) return;
    for (const d of this.lingerDots) {
      while (d.left > 0 && this.t >= d.next) {
        d.left--;
        d.next += 500;
        this.hurtWall(d.per, 'pattern', d.x, d.src, 'hardLinger');
      }
    }
    this.lingerDots = this.lingerDots.filter((d) => d.left > 0);
  }

  patternHit(act: EnemyAction, e: Enemy, dmg: number): void {
    if (this.ended) return;
    const ly = this.lineY;
    let hit = false;
    let x = e.x;
    if (act.kind === 'circleHit') { hit = Math.abs(act.y - ly) < act.r; x = act.x; }
    else if (act.kind === 'ringHit') { hit = Math.abs(act.y - ly) < act.outer; x = act.x; }
    else if (act.kind === 'coneHit') { hit = ly - act.y <= act.r && Math.sin(act.angle) > 0; x = act.x + Math.cos(act.angle) * (ly - act.y) / Math.max(0.2, Math.sin(act.angle)); }
    else if (act.kind === 'lineHit') { hit = ly - act.y <= act.length && Math.sin(act.angle) > 0; x = act.x + Math.cos(act.angle) * (ly - act.y) / Math.max(0.2, Math.sin(act.angle)); }
    // 어려움 2번 연속(echo)으로 다시 떨어진 공격은 기록 이름 앞에 echo:
    const pat0 = (act as { pat?: string }).pat;
    const pat = (act as { echoed?: boolean }).echoed ? `echo:${pat0 ?? act.kind}` : pat0;
    const lm = pat && LINGER.has(pat) ? DEF_TUNE.lingerWallMult : 1;
    if (hit) this.hurtWall(dmg * this.wallMult * lm, e.def.rank === 'normal' ? 'ranged' : 'pattern', Phaser.Math.Clamp(x, this.view.x, this.view.right), e, pat ?? act.kind);
    // 2팀 12/22: 원·고리 예고 띠가 맞는 순간 한 번 번쩍임(화면만)
    if (hit && !this.opts.bot && (act.kind === 'coneHit' || act.kind === 'lineHit')) {
      const w = reachWall(act, ly);
      if (w) bandFlash(this.s, w.x, ly, w.half, ((this.s as Any).atk?.warn as number | undefined) ?? 0xff4f8b);
    }
    if (!this.opts.bot && (act.kind === 'circleHit' || act.kind === 'ringHit')) bandFlash(this.s, act.x, ly, act.kind === 'ringHit' ? act.outer : act.r, ((this.s as Any).atk?.warn as number | undefined) ?? 0xff4f8b);
  }

  /** 14-15: 한 보스의 이전 남는 패턴 묶음을 지움(끌어당김 장판 + 아직 안 터진 예고) */
  private clearLinger(e: Enemy, grp: number): void {
    const s = this.s as Phaser.Scene & Any;
    this.zones = this.zones.filter((z) => (z.src === e ? (z.img.destroy(), false) : true));
    if (!Array.isArray(s.hazards)) return;
    s.hazards = (s.hazards as { src?: Enemy; grp?: number; objs: Phaser.GameObjects.GameObject[] }[]).filter((h) => {
      if (h.src !== e || h.grp !== grp) return true;
      for (const o of h.objs) if (o.active) o.destroy();
      this.lingerCleared++;
      return false;
    });
  }

  private addZone(x: number, ms: number, src: Enemy): void {
    const s = this.s;
    const r = DEF_TUNE.zoneR;
    const img = s.textures.exists('zone-danger')
      ? s.add.image(x, this.lineY, 'zone-danger').setDisplaySize(r * 2.3, r * 1.2).setDepth(3.5).setAlpha(0.9)
      : s.add.ellipse(x, this.lineY, r * 2, r, 0xff6d00, 0.25).setDepth(3.5);
    this.zones.push({ x, r, left: ms, dps: (src.def.contactDamage ?? 10) * (src.damageMult ?? 1) * DEF_TUNE.zoneDps, tick: 500, src, img });
  }

  private updateZones(delta: number): void {
    this.zones = this.zones.filter((z) => {
      z.left -= delta;
      if (z.left <= 0 || !z.src.active) {
        z.img.destroy();
        return false;
      }
      // 0.5초마다 한 번(숫자가 매 프레임 뜨지 않게)
      if ((z.tick -= delta) <= 0) {
        z.tick += 500;
        this.hurtWall(z.dps * 0.5 * this.wallMult * DEF_TUNE.lingerWallMult, 'pattern', z.x, z.src, 'pull');
      }
      return !this.ended;
    });
  }

  /** 경고 띠를 띄울 웨이브: 최종 보스·중간 보스·엘리트, 또는 잡몹 수가 이 판 중앙값의 1.4배 이상 */
  private bigWave(i: number): { msg: string; boss: boolean } | null {
    const w = this.plan.waves[i];
    const b = w.bosses;
    if (b.some((x) => x.rank === 'boss' && !x.phase1Only)) return { msg: '보스 웨이브!', boss: true };
    if (b.some((x) => x.phase1Only)) return { msg: '중간 보스 웨이브!', boss: true };
    if (b.length) return { msg: '엘리트 웨이브!', boss: false };
    if (w.groups.some((g) => g.burst)) return null; // "대량 습격!" 글자가 이미 뜸
    const sum = (k: number) => this.plan.waves[k].groups.reduce((a, g) => a + g.n, 0);
    const all = this.plan.waves.map((_, k) => sum(k)).sort((a, c) => a - c);
    const med = all[Math.floor(all.length / 2)] || 1;
    return sum(i) >= med * 1.4 ? { msg: '대규모 웨이브!', boss: false } : null;
  }

  /** 각성(변경 5): 웨이브 5를 끝내면 메인, 10을 끝내면 보조 둘(시험 맵은 3웨이브 뒤 모두) */
  private awakenAt(i: number): void {
    if (!this.fx2 || !DEF_TUNE.awaken) return;
    const s = this.s;
    const test = !this.opts.stage;
    const who = test ? (i === 3 ? [0, 1, 2] : []) : i === FX2.awakenWaves[0] ? [0] : i === FX2.awakenWaves[1] ? [1, 2] : [];
    for (const idx of who) {
      if (this.fx2.isAwakened(idx)) continue;
      const id = this.opts.ids[idx];
      const stats = idx === 0 ? s.stats : this.subs[idx - 1]?.stats;
      if (!stats) continue;
      stats.attack *= FX2.awakenAtk;
      const tag = idx === 0 ? 'awaken' : `sub${idx - 1}:awaken`;
      this.fx2.awaken(idx, {
        id,
        attack: () => stats.attack,
        hit: (e, amount) => s.hitEnemy(e, { source: 'active', coef: 0, flat: amount, tag, colors: PALETTE[id] }),
      });
      s.banner(`${DRAGONS[id].short} 각성!`, '#ffd34d');
    }
    if (who.length) playSfx(s, 'sfx-boss-appear', { pitch: 1.4 });
  }

  /** 변경 5 13-4 d: 엘리트·보스 머리 위 체력 막대 + 남은 % (일반 적은 없음) */
  private makeBar(e: Enemy): { bg: Phaser.GameObjects.Image; fill: Phaser.GameObjects.Image; pct: Phaser.GameObjects.Text } {
    const s = this.s;
    const w = Math.max(70, e.def.radius * 2.4);
    // 타격감 2단계: 도형 대신 막대 그림(방어선 막대와 같은 ui-bar-frame·ui-bar-fill)
    const bg = s.add.image(e.x, e.y, 'ui-bar-frame').setDisplaySize(w + 10, 14).setDepth(60);
    const fill = s.add.image(e.x - w / 2, e.y, 'ui-bar-fill').setOrigin(0, 0.5).setDisplaySize(w, 8).setTint(e.rank === 'boss' ? 0xff3d3d : 0xffb300).setDepth(61);
    const pct = ktext(s, e.x, e.y, '100%', TYPE.caption, COLOR.text, true, true).setOrigin(0.5, 1).setDepth(61).setScale(0.8);
    fill.setData('w', w);
    return { bg, fill, pct };
  }

  /** 위쪽 고정 보스 체력 막대: 최종 보스 우선, 없으면 중간 보스. 엘리트는 머리 위 막대만 */
  private drawBossBar(): void {
    const ui = this.ui.boss;
    if (!ui) return;
    const live = this.bosses.filter((x) => x.e.active && x.b.rank === 'boss');
    const x = live.find((v) => !v.b.phase1Only) ?? live[0];
    if (!x) {
      if (ui.key) for (const o of ui.all) o.setVisible(false);
      ui.key = '';
      this.fx2?.setComboLow(false);
      return;
    }
    const e = x.e;
    const mid = !!x.b.phase1Only;
    // 경쟁작 2 비교표 ②(개발 2팀): 처음 보일 때 0.6초[임시] 동안 0 → 지금 체력까지 차오름(표시만)
    if (e.getData('barBorn') == null) e.setData('barBorn', this.t);
    const fill = Math.min(1, Math.max(0, (this.t - (e.getData('barBorn') as number)) / 600));
    const r = Math.max(0, e.hp / e.maxHp) * (1 - (1 - fill) * (1 - fill));
    const p = Math.ceil(r * 100);
    const ph = mid ? '중간 보스' : e.phase >= 3 ? '최종 페이즈' : `${e.phase}페이즈`;
    const key = `${e.kind}|${ph}`;
    if (ui.key !== key) {
      ui.key = key;
      for (const o of ui.all) o.setVisible(true);
      this.fx2?.setComboLow(true); // 2팀: 연속 배지가 페이즈 글자를 가리지 않게
      ui.name.setText(e.def.name);
      ui.phase.setText(ph);
      ui.fill.setTint(mid ? 0xff9100 : e.phase >= 2 ? 0xd500f9 : 0xff1744);
    }
    ui.fill.setDisplaySize(Math.max(1, DEF_TUNE.bossBarW * r), 18);
    if (ui.pct.getData('p') !== p) ui.pct.setData('p', p).setText(`${p}%`);
  }

  /** 보스 페이즈(감독 StageDirector를 안 돌리므로 여기서): 중간 보스는 페이즈 1만 */
  private updateBosses(): void {
    const s = this.s;
    // 14-15: 중간 보스가 45초 안에 안 죽으면 물러남(처치 아님 — 카드·상자 없음)
    const leave = this.bosses.filter((x) => x.b.phase1Only && x.e.active && this.t - x.at > DEF_TUNE.midLeaveMs);
    for (const x of leave) this.midRetreat(x.e);
    const placed: { x: number; y: number; w: number }[] = [];
    const now = this.t;
    for (const { e, b, bar } of this.bosses) {
      const ek = e as Any;
      if (!e.active) {
        if (ek.rageGlow) {
          (ek.rageGlow as Phaser.GameObjects.Image).destroy();
          ek.rageGlow = undefined;
        }
        continue;
      }
      if (bar) {
        // 2팀 12/22(관리자팀): 머리 위 막대는 몸에 붙어 있고, 머리가 위 HUD(단계 이름·웨이브 알약·배속 버튼, 보스 고정 막대) 밑으로 내려오기 전에는 숨겼다가 부드럽게 나타남. 표시만
        const hudBottom = this.view.y + (this.ui.boss?.key ? DEF_TUNE.bossBarY + 32 : 162) + 18; // 162: 배속 버튼 아래 끝
        let top = e.y - e.def.radius * 1.35 - 10;
        const w = bar.fill.getData('w') as number;
        // 엘리트 둘이 붙어 있으면 막대끼리 겹치지 않게 나중 것을 한 칸(24px) 위로
        for (const o of placed) if (Math.abs(o.x - e.x) < (o.w + w) / 2 + 6 && Math.abs(o.y - top) < 22) top = o.y - 24;
        placed.push({ x: e.x, y: top, w });
        const r = Math.max(0, e.hp / e.maxHp);
        bar.bg.setPosition(e.x, top);
        bar.fill.setPosition(e.x - w / 2, top).setDisplaySize(Math.max(1, w * r), 8);
        const p = Math.ceil(r * 100);
        if (bar.pct.getData('p') !== p) bar.pct.setData('p', p).setText(`${p}%`);
        bar.pct.setPosition(e.x, top - 8);
        const show = top - 16 >= hudBottom; // % 글자(top − 8, 높이 약 16)까지 HUD 밑
        const dt = Math.min(100, now - ((ek.barT as number | undefined) ?? now));
        ek.barT = now;
        const a = Phaser.Math.Clamp(((ek.barA as number | undefined) ?? 0) + (show ? 1 : -1) * (dt / 250), 0, 1); // 0.25초에 걸쳐 나타남·사라짐
        ek.barA = a;
        for (const o of [bar.bg, bar.fill, bar.pct]) o.setVisible(a > 0.01).setAlpha(a);
        ek.barAnchor = { x: e.x - w / 2 - 12, y: top, a }; // 엘리트 방패 표시 자리(defenseGuardMark)
      }
      // 2팀 12/22: 분노한 동안 몸에 옅은 붉은 빛(같은 그림을 붉게 칠해 조금 크게 뒤에) — 배너를 놓쳐도 알 수 있게
      const raging = !!(ek.hardEnraged || ek.hardLow);
      if (raging && !this.opts.bot) {
        const skin = (ek.skin ?? e) as Phaser.GameObjects.Image;
        if (!ek.rageGlow) ek.rageGlow = this.s.add.image(skin.x, skin.y, skin.texture.key).setTintMode(Phaser.TintModes.FILL).setTint(0xff2a1a).setBlendMode(Phaser.BlendModes.ADD).setDepth(skin.depth - 0.02);
        const g = ek.rageGlow as Phaser.GameObjects.Image;
        const pulse = 0.5 + 0.5 * Math.sin(now / 260);
        g.setPosition(skin.x, skin.y).setScale(skin.scaleX * 1.16, skin.scaleY * 1.16).setFlipX(skin.flipX).setAlpha((0.22 + 0.16 * pulse) * skin.alpha);
      }
      // 어려움(12/22): 엘리트 격노 · 최종 보스 체력 50% · 30% 아래 빨라짐
      const hm = b.hard;
      if (hm) {
        const r = e.hp / e.maxHp;
        const hk = e as Any;
        if (hm.enrage && !hk.hardEnraged && r <= hm.enrage.at) {
          hk.hardEnraged = true;
          e.patternSpeed *= hm.enrage.speed;
          s.fx?.burst(e.x, e.y, [0xff3b3b, 0xff8a65], 10, 60, 10);
        }
        if (hm.halfHaste && !hk.hardHalf && r <= 0.5) {
          hk.hardHalf = true;
          e.patternSpeed *= hm.halfHaste;
        }
        if (hm.lowHaste && !hk.hardLow && r <= hm.lowHaste.at) {
          hk.hardLow = true;
          e.patternSpeed *= hm.lowHaste.speed;
          s.banner(`${e.def.name} 분노!`, '#ff5252');
        }
      }
      if (b.rank !== 'boss' || (b.phase1Only && !hm?.midPhase2)) continue;
      if (e.phase === 1 && e.hp <= e.maxHp * (e.def.phaseAt ?? PATTERN.graymane.phaseAt)) {
        e.phase = 2;
        e.resetPattern(1000);
        e.enterPhase2();
        s.banner(`${e.def.name} — 보스 2페이즈!`, '#ff8a65');
      }
      if (e.phase === 2 && !b.phase1Only && e.def.phase3At && e.def.patterns3 && e.hp <= e.maxHp * e.def.phase3At) {
        e.phase = 3;
        e.resetPattern(1200);
        e.enterPhase3();
        s.banner(`${e.def.name} — 최종 페이즈!`, '#ea80fc');
      }
    }
  }

  visible(): number {
    let n = 0;
    for (const e of this.s.enemies.getChildren() as Enemy[]) if (e.active && this.view.contains(e.x, e.y)) n++;
    return n;
  }

  private spawn(q: { kind: EnemyKind; x: number; rush?: boolean; elite?: boolean; boss?: Ch2Boss; bomber?: boolean }): Enemy {
    const s = this.s;
    const y = this.view.y - 30;
    const mm = this.mobs?.mods(q as MobQ) ?? { hp: 1, speed: 1 };
    let hp = this.hpMult * (q.rush ? SWARM.rush.hp : 1) * mm.hp * (this.stageTune?.hp?.[q.kind] ?? 1); // 단계 보정 hp: 일반 몹도(보스는 아래에서 다시 계산)
    const b = q.boss;
    if (b) {
      const st = STAGES.find((x) => x.id === b.stageId)!;
      const keepElite = b.rank !== 'boss' && !!ENEMIES[b.kind]?.keep;
      hp = this.hpMult * rankHpMult(st, b.rank) * (b.rank === 'boss' ? pace(st.id).bossHp * (b.phase1Only ? DEF_TUNE.defenseMidHpMult : DEF_TUNE.defenseBossHpMult) : pace(st.id).eliteHp) * (b.hpMult ?? 1)
        * (b.rank !== 'boss' ? DEF_TUNE.defenseEliteHpMult : 1) * (keepElite ? DEF_TUNE.keepEliteHp : 1) * (this.stageTune?.hp?.[b.kind] ?? 1)
        * (this.opts.stage ? ch2RoleHp(this.opts.diff === 'hard', b.rank !== 'boss' ? 'elite' : b.phase1Only ? 'mid' : 'final')[this.opts.stage - 1] ?? 1 : 1); // 단계별 역할별 체력(12/23)
      s.banner(b.rank === 'boss' ? (b.phase1Only ? '중간 보스 등장!' : '보스 등장!') : '엘리트 등장!', '#ff5252');
      playSfx(s, b.rank === 'boss' ? 'sfx-boss-appear' : 'sfx-warn');
    }
    const e = s.spawnEnemy(q.kind, q.x, y, hp) as Enemy;
    e.damageMult = this.dmgMult * (this.stageTune?.dmg?.[q.kind] ?? 1); // 단계 보정 dmg(12/22). 14-9: 일반·엘리트·보스 모두 같은 기본 피해(MID_EASE eliteDmg·bossDmg 안 씀)
    const base = (q.rush ? SWARM.rush.speed : 1) * mm.speed;
    this.baseSpeed.set(e, base);
    this.mobs?.onSpawn(e, q as MobQ);
    this.guardMarks?.track(e);
    e.speedMult = base * (this.slowLeft > 0 ? DEF_TUNE.hourglassSlow : 1) * (this.depth ? this.depth.k(y) : 1);
    if (b) {
      this.elite = e;
      this.eliteSpawned = true;
      this.bosses.push({ e, b, wave: this.wave, at: this.t, bar: this.makeBar(e) });
      e.noFillFlash = true;
      if (b.rank === 'boss') this.fx2?.portrait(e, e.def.name);
      if (b.mini) {
        // 소형 엘리트: 크기 ×0.8, 돌진 패턴 하나만(돌진이 없으면 첫 패턴 하나)
        (e as Any).sizeMult = 0.8;
        e.patternDrop = (sp) => sp.t !== 'charge';
        e.patternMax = 1;
      }
      if (b.phase1Only) {
        e.patternMax = DEF_TUNE.midBossPatterns;
        // 14-12: 중간 보스는 전방위 탄막(궤도·방사·나선)을 안 씀 → 그다음 겨눈 패턴으로
        e.patternDrop = isOmniPattern;
      }
      const skip = this.stageTune?.dropPatterns?.[b.kind];
      if (skip) e.patternSkip = skip;
      // 어려움 보스 변형: 범위 · 연속 공격 · 남는 위험 지대 · 중간 보스 간격(예고 시간은 그대로)
      // 단계별 엘리트 · 보스 공격 간격 배율(12/23)
      if (this.opts.stage) e.patternSpeed *= (this.opts.diff === 'hard' ? CH2_HARD.haste : CH2_EASY_HASTE)[this.opts.stage - 1] ?? 1;
      const hm = b.hard;
      if (hm) {
        if (hm.echo) e.echo = true;
        if (hm.linger) e.lingers = true;
        if (hm.haste) e.patternSpeed *= hm.haste;
      }
      const final = this.opts.stage ? b.rank === 'boss' && !b.phase1Only : true;
      if (final) this.finalBoss = e;
    }
    this.spawned++;
    return e;
  }

  /** 화면 가장자리 붉은 맥박(약하게, 3번) */
  private edgePulse(): void {
    const s = this.s;
    const key = 'ch2-edge-red';
    if (!s.textures.exists(key)) {
      const c = s.textures.createCanvas(key, 180, 320);
      if (c) {
        const ctx = c.getContext();
        const g = ctx.createRadialGradient(90, 160, 60, 90, 160, 190);
        g.addColorStop(0, 'rgba(255,0,0,0)');
        g.addColorStop(0.6, 'rgba(255,30,30,0.15)');
        g.addColorStop(1, 'rgba(255,30,30,0.85)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, 180, 320);
        c.refresh();
      }
    }
    const H = s.scale.height;
    const o = s.add.image(360, H / 2, key).setDisplaySize(720, H).setScrollFactor(0).setDepth(43).setAlpha(0);
    s.tweens.add({ targets: o, alpha: 0.55, duration: 450, yoyo: true, repeat: 2, ease: 'Sine.InOut', onComplete: () => o.destroy() });
  }

  private rushWarn(x: number): void {
    const s = this.s;
    // 돌진 떼 경고(12/22 관리자팀: 반투명 사각형 → 그림): 가장자리가 흐린 붉은 길 + 아래로 흐르는 화살표 + 방어선 앞 땅 균열(ch2-fx-crack).
    // 위치·시간(0.6초)은 예전 그대로
    rushArt(s);
    // 화면 위 끝 ~ 방어선까지만(성벽 아래 카드 칸은 덮지 않음)
    const h = this.lineY - this.view.y;
    const cy = this.view.y + h / 2;
    const lane = s.add.image(x, cy, 'ch2-rush-lane').setDisplaySize(170, h).setDepth(3).setBlendMode(Phaser.BlendModes.ADD);
    const arrows = s.add.tileSprite(x, cy, 128, h, 'ch2-rush-arrow').setDepth(3.05).setBlendMode(Phaser.BlendModes.ADD);
    const parts: Phaser.GameObjects.GameObject[] = [lane, arrows];
    s.tweens.add({ targets: arrows, tilePositionY: -256, duration: 600 });
    if (s.textures.exists('ch2-fx-crack')) {
      const cr = s.add.image(x, this.lineY - 150, 'ch2-fx-crack').setRotation(Math.PI / 2).setDisplaySize(300, 170).setDepth(3.1).setBlendMode(Phaser.BlendModes.ADD).setTint(0xff6a4a);
      const sx = cr.scaleX;
      const sy = cr.scaleY;
      cr.setScale(sx * 0.5, sy * 0.5);
      s.tweens.add({ targets: cr, scaleX: sx, scaleY: sy, duration: 220, ease: 'Back.Out' });
      parts.push(cr);
    }
    s.tweens.add({ targets: parts, alpha: { from: 0.2, to: 0.85 }, duration: 150, yoyo: true, repeat: 1, onComplete: () => parts.forEach((o) => o.destroy()) });
  }

  /**
   * [보충] 목표만 드래곤 → 방어선(공격 방식·수치는 그대로):
   * 원거리·마법(keep 거리 유지)은 바로 아래 방어선 점을 목표로 → keep(5m)에서 멈춰 방어선을 쏨.
   * 돌진형(charge)·엘리트는 방어선 점, 잡몹·앞을 막는 적은 바로 아래로 쭉.
   */
  /**
   * 엘리트·보스가 멈추는 줄: 기본 방어선 위 4m. 큰 보스는 그림 아래쪽이 드래곤 머리보다 위에 오게 더 위에서 멈춤
   * (12/21 외부 피드백: 솜니르가 성벽 가까이에서 우리 드래곤과 겹쳐 읽기 어려움)
   */
  private bossStopY(e: Enemy): number {
    const base = this.lineY - DEF_TUNE.bossKeep;
    if (e.def.rank !== 'boss') return base;
    const headY = this.laneY - DEF_TUNE.mainSize / 2 - DEF_TUNE.bossGapPx;
    const h = (e as unknown as { skin?: Phaser.GameObjects.Image }).skin?.displayHeight ?? e.displayHeight; // 보이는 그림(skin) 높이
    return Math.min(base, headY - h * DEF_TUNE.bossBodyK);
  }

  target(e: Enemy, _def: Phaser.Math.Vector2): Phaser.Math.Vector2 {
    const b = e.def.behavior as string;
    // 원거리는 목표와 거리가 keep + 80 안이면 멈춤(Enemy.step) → 목표를 방어선 80px 아래에 둬서 방어선 위 keep(5m)에서 멈추게
    const ry = this.mobs?.rangedTargetY(e);
    if (ry != null) return this.tgt.set(e.x, ry);
    if (b === 'ranged' || b === 'summoner') return this.tgt.set(e.x, this.lineY + 80);
    if (e.def.rank !== 'normal') {
      // 변경 6: keep(거리 유지) 엘리트·보스는 방어선 위 4m에서 멈추고, 40초가 지나면 방어선까지 내려와 붙음
      // 변경 6(14-5): 모두 4m 줄에서 멈춤. keep이 있으면 keep + 80 거리에서 멈추므로 그만큼 목표를 내려 4m에 서게
      const keep = e.def.keep ?? 0;
      return this.tgt.set(e.x, keep > 0 ? this.lineY - DEF_TUNE.keepLine + keep + 80 : this.bossStopY(e));
    }
    if (b === 'charger' || b === 'charge') return this.tgt.set(e.x, this.lineY + 200);
    return this.tgt.set(e.x, e.y + 2000);
  }

  /** 원거리 적 탄: 드래곤 줄을 지나 방어선에 닿으면 방어선 피해(탄 피해 × 방어선 피해 배율) */
  private shotsToWall(): void {
    const s = this.s;
    const ys = this.lineY - 6;
    if (!s.enemyShots?.length) return;
    s.enemyShots = (s.enemyShots as Any[]).filter((sh) => {
      if (sh.img.y < ys) return true;
      const dmg = sh.damage * (sh.src ? sh.src.damageMult : 1) * this.wallMult * (sh.barrage ? DEF_TUNE.barrageWallMult : 1) * (this.stageTune?.shotMult ?? 1);
      this.hurtWall(dmg, 'ranged', sh.img.x, sh.src, sh.barrage ? 'barrage' : 'shot');
      this.mobs?.onShotHit(sh.src);
      s.fx.burst(sh.img.x, this.lineY, [0xffffff, 0x9be7ff], 4, 20, 8);
      sh.img.destroy();
      return !this.ended && false;
    });
  }

  /** 성벽 몫(관리자팀 12/22: 맞을 때마다 배열을 만들지 않게 판 시작 뒤 한 번만 계산 — 판 중에는 드래곤 최대 체력 · 받는 피해 배율이 안 바뀜) */
  private wallKCache: { always: number; alwaysWeak: number; thorns: number } | null = null;
  private wallK(): { always: number; alwaysWeak: number; thorns: number } {
    if (!this.wallKCache) {
      const team = this.wallTeam();
      this.wallKCache = { always: wallAlwaysMult(team, false), alwaysWeak: wallAlwaysMult(team, true), thorns: wallShare(team, (m) => m.thorns) };
    }
    return this.wallKCache;
  }

  /** 성벽 몫 계산용 편대(메인 + 보조): 최대 체력 · 받는 피해 배율 · 가시 · 샌드 약화 감소 */
  private wallTeam(): WallMember[] {
    const s = this.s as Any;
    const weakCut = (id: DragonId, tm: number) => (DRAGONS[id].trait.id === 'weakGuard' ? DRAGONS[id].trait.value * tm : 0);
    return [
      { hp: s.stats.maxHp, taken: s.stats.damageTaken ?? 1, thorns: s.gear?.thorns ?? 0, weakCut: weakCut(this.opts.ids[0], s.traitMult ?? 1) },
      ...this.subs.map((b) => ({ hp: b.stats.maxHp, taken: b.stats.damageTaken ?? 1, thorns: b.gear?.thorns ?? 0, weakCut: weakCut(b.id, b.traitMult ?? 1) })),
    ];
  }

  /** B안(12/22): 드래곤 회복(최대 HP 비율) → 성벽 회복. 최근 10초 상한 안에서, 찬 만큼만 */
  healWall(pct: number, gear = false): number {
    if (!(pct > 0) || this.ended || this.lineHp <= 0 || DEF_TUNE.noWallHeal) return 0;
    this.healRecent = this.healRecent.filter((x) => this.t - x.t < CH2_WALL.healWinMs);
    const used = this.healRecent.reduce((a, x) => a + x.hp, 0);
    const gearUsed = this.healRecent.reduce((a, x) => a + (x.gear ? x.hp : 0), 0);
    const hp = wallHealAmount(this.lineMax, this.lineHp, pct, used, gearUsed, gear);
    if (hp <= 0) return 0;
    this.healRecent.push({ t: this.t, hp, gear });
    if (gear) this.wallHealedGear += hp;
    this.lineHp += hp;
    this.wallHealed += hp;
    if (!this.opts.bot) this.showWallHeal(hp);
    return hp;
  }

  /** 2팀 12/22: 성벽 회복 숫자는 성벽 HP 막대 오른쪽 위(화면 고정)에 — 가운데 드래곤 · 피해 숫자와 안 겹치게.
   *  0.6초 안의 회복은 한 숫자로 합치고, 성벽 최대치 0.5% 미만(흡혈 · 흡수 한 번)은 모았다가 넘으면 띄움 */
  private wallHealPop: { t: Phaser.GameObjects.Text; sum: number; at: number } | null = null;
  private wallHealAcc = 0;
  private showWallHeal(hp: number): void {
    const s = this.s;
    const live = this.wallHealPop && this.t - this.wallHealPop.at < 600 ? this.wallHealPop : null;
    if (!live) {
      this.wallHealAcc += hp;
      if (this.wallHealAcc < this.lineMax * 0.005) return;
      hp = this.wallHealAcc;
    }
    this.wallHealAcc = 0;
    const x = 360 + DEF_TUNE.wallBarW / 2 - 6;
    const y = DEF_TUNE.wallBarY - 30;
    if (live) {
      live.sum += hp;
      live.t.setText(`+${shownPower(live.sum)}`).setY(y).setAlpha(1);
      s.tweens.killTweensOf(live.t);
    } else {
      this.wallHealPop?.t.destroy();
      const t = ktext(s, x, y, `+${shownPower(hp)}`, 22, 0x8dff9a, true, true).setOrigin(1, 0.5).setScrollFactor(0).setDepth(903);
      this.wallHealPop = { t, sum: hp, at: this.t };
    }
    const pop = this.wallHealPop!;
    pop.at = this.t;
    s.tweens.add({ targets: pop.t, y: y - 18, alpha: 0, delay: 350, duration: 650, ease: 'Quad.Out', onComplete: () => { if (this.wallHealPop === pop) this.wallHealPop = null; pop.t.destroy(); } });
  }

  private hurtWall(dmg: number, kind: 'contact' | 'ranged' | 'elite' | 'pattern' | 'bomber', x: number, src?: Enemy | null, pat?: string): void {
    const s = this.s;
    // B안(12/22): 필살기 '받는 피해 감소'(화이트 · 스톤 등, 겹치면 큰 것 하나)를 성벽에, 스톤이 있으면 일반 몹 박치기 −15%, 합쳐서 40%까지
    // + 상시 감소(갑옷 · 장비 옵션 · 룬 · 스톤 특성 받는 피해 감소, 샌드 약화 감소)를 최대 체력 비율로 평균, 모두 합쳐 50%까지
    const guards = [((s as Any).signature?.reduce as number) ?? 0, ...this.subs.map((b) => ((b.sig as Any)?.reduce as number) ?? 0)];
    const wk = this.wallK();
    dmg *= wallDamageMult(guards, kind === 'contact' && src?.def.rank === 'normal' && this.opts.ids.includes('stone'), DEF_TUNE.noWallCut ? 1 : src?.weakened ? wk.alwaysWeak : wk.always);
    // 비늘 장벽 카드·최후의 비늘 보호막: 피해 0
    if (this.barrierLeft > 0 || this.lastScaleLeft > 0) {
      if (this.barrierLeft > 0) this.scaleFx?.block(x, this.lineY - 20, this.t);
      return;
    }
    // 신화 갑주 비늘막(관리자팀 12/21 확정): 방어선이 받는 엘리트·보스 패턴의 큰 공격 한 번을 막음(일반 몹 박치기는 안 막음), 막은 뒤 guardSec초 다시 셈.
    // 비늘 장벽·최후의 비늘이 켜져 있으면 위에서 먼저 막아 소모하지 않음
    const gs = s.gear?.guardSec ?? 0;
    if (gs > 0 && (kind === 'elite' || kind === 'pattern') && s.elapsed >= (s.guardReadyAt ?? 0)) {
      s.guardReadyAt = s.elapsed + gs * 1000;
      this.scaleFx?.block(x, this.lineY - 20, this.t);
      s.popText?.(x, this.lineY - 60, '막음!', '#9be7ff');
      playSfx(s, 'sfx-shield');
      return;
    }
    // 비늘 방벽(디펜스 패시브): 방어선 피해 −4%/레벨
    // 요새 비늘 갑판과 더하기
    dmg *= Math.max(0, 1 - DEF_TUNE.scalePerLv * this.defPassive.scale - this.fort.dmgCut);
    // 안전장치(변경 6): 한 방 12%(최종 보스 15%) · 최근 1초 합 17%
    dmg = Math.min(dmg, this.lineMax * (src && src === this.finalBoss ? DEF_TUNE.bossHitCap : DEF_TUNE.hitCap));
    this.recent = this.recent.filter((x) => this.t - x.t < 1000);
    const used = this.recent.reduce((a, x) => a + x.dmg, 0);
    dmg = Math.max(0, Math.min(dmg, this.lineMax * DEF_TUNE.secCap - used));
    if (dmg <= 0) return;
    this.recent.push({ t: this.t, dmg });
    const who = src ? `${src.def.rank === 'normal' ? 'n' : src.def.rank}:${src.kind}` : kind;
    this.wallBy.set(who, (this.wallBy.get(who) ?? 0) + dmg);
    const wp = `${who}/${pat ?? kind}`;
    this.wallByPat.set(wp, (this.wallByPat.get(wp) ?? 0) + dmg);
    this.lineHp -= dmg;
    this.wallLog[kind] += dmg;
    // 장비 가시(12/22): 성벽에 몸으로 부딪친 적에게 받은 피해 × 가시(최대 체력 비율 평균). 챕터 1처럼 엘리트 · 보스에게도, 상한 뒤 피해 기준
    if (kind === 'contact' && src?.active) {
      const th = this.wallK().thorns;
      if (th > 0) s.hitEnemy(src, { source: 'active', coef: 0, flat: dmg * th, tag: 'thorns' });
    }
    if (!this.lastScaleUsed && this.lineHp > 0 && this.lineHp < this.lineMax * DEF_TUNE.lastScaleAt) this.lastScale();
    this.waveWall[this.wave] = (this.waveWall[this.wave] ?? 0) + dmg;
    this.mobs?.onWall(dmg);
    s.dmgNums?.add?.(x, this.lineY - 16, dmg, false, undefined, DEF_TUNE.wallNumTint); // 성벽이 받는 피해: 몹 피해 숫자(흰색)와 다른 색
    this.depth?.debris(x, this.lineY - 10);
    // 12/21: 성벽 일반 피격 흔들림은 거의 0(성벽 테두리 흔들림·금은 wallHitFx가 보여 줌)
    this.wallHitFx(x);
    if (this.lineHp <= 0) {
      if (DEF_TUNE.noFail) this.lineHp = 1;
      else this.end(false, 'line');
    }
  }

  /** 방어선 맞음: 막대가 하얗게 번쩍·살짝 흔들림, 맞은 자리 성벽에 금(관리자팀 12/21) */
  private wallFlashAt = 0;
  private wallHitFx(x: number): void {
    const s = this.s;
    if (this.t - this.wallFlashAt < 120) return;
    this.wallFlashAt = this.t;
    const f = this.ui.hpFrame as Phaser.GameObjects.Image | undefined;
    if (f) {
      f.setTint(0xffffff).setTintMode(Phaser.TintModes.FILL);
      s.time.delayedCall(80, () => f.active && f.clearTint().setTintMode(Phaser.TintModes.MULTIPLY));
      s.tweens.killTweensOf(f);
      f.x = 360;
      s.tweens.add({ targets: f, x: { from: 364, to: 360 }, duration: 120, ease: 'Sine.Out' });
    }
    // 금: 맞은 자리에 갈라짐 그림(있으면 2팀 성벽 파편, 없으면 결정 파편)
    const key = s.textures.exists('fx-fault-crack') ? 'fx-fault-crack' : s.textures.exists('fx-rock-wave') ? 'fx-rock-wave' : null;
    if (key) {
      const c = s.add.image(x, this.lineY - 40, key).setDepth(4.8).setTint(0x2b1a10).setAlpha(0.85).setDisplaySize(70, 40).setRotation((Math.random() - 0.5) * 0.6);
      s.tweens.add({ targets: c, alpha: 0, delay: 900, duration: 600, onComplete: () => c.destroy() });
    }
  }

  private damageLine(e: Enemy): void {
    const dmg = (e.def.contactDamage ?? 8) * (e.damageMult ?? 1) * this.wallMult;
    this.hurtWall(dmg, e.def.rank === 'normal' ? 'contact' : 'elite', e.x, e, 'contact');
  }

  private midRetreat(e: Enemy): void {
    const i = this.bosses.findIndex((x) => x.e === e);
    if (i < 0) return;
    const { bar } = this.bosses[i];
    if (bar) for (const o of [bar.bg, bar.fill, bar.pct]) o.destroy();
    this.bosses.splice(i, 1);
    this.midLeft++;
    e.setActive(false);
    this.s.tweens.add({ targets: e, y: e.y - 120, alpha: 0, duration: 500, onComplete: () => e.destroy() });
  }

  /** 드래곤별 가운데 칸(100% 배율)에 있던 시간(ms, 피해 비중 해석용) */
  private readonly centerMs = [0, 0, 0];
  /** 처치 수(결과 화면·보상 골드) */
  private readonly killRank = { normal: 0, elite: 0, boss: 0 };
  /** 보상 중복 방지(같은 판을 두 번 정산하지 않게) */
  private readonly runId = `ch2-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

  /** 12/22 B 측정: 옆 칸 처치가 메인 BasicAttack.onKill만 불러서 옆 칸 화이트 처치 회복 · 블랙 파편이 안 나오던 것 */
  subKill(e: Enemy, tag: string): void {
    const m = /^sub(\d):(.*)$/.exec(tag);
    if (!m) return;
    this.subs[Number(m[1])]?.basic.onKill(e, m[2].startsWith('basic'));
  }

  onKill(e: Enemy): void {
    this.attached.delete(e);
    if (!this.ended) this.killRank[e.def.rank === 'normal' ? 'normal' : e.def.rank === 'boss' ? 'boss' : 'elite']++;
    if (!this.ended) this.mobs?.onKill(e);
    if (!this.ended) {
      this.atk?.kill(e, this.t);
      this.chainBoom(e);
      this.syn?.onKill(this.opts.ids.findIndex((id) => PALETTE[id] === e.lastHitColors), e);
    }
    if (!this.ended) this.fx2?.onKill();
    const i = this.bosses.findIndex((x) => x.e === e);
    // 진화 상자(확정 문서 2-1): 엘리트 1·중간 보스·엘리트 2·마지막 단계 14웨이브 엘리트, 진화 준비된 드래곤이 있을 때만(소형 엘리트는 카드만)
    const bw = i >= 0 && !this.bosses[i].b.mini ? this.bosses[i].wave + 1 : 0;
    const chestWave = bw === CH2_RULES.eliteWave[0] || bw === CH2_RULES.midBossWave || bw === CH2_RULES.eliteWave[1] || bw === 14;
    // 12/21 진화 빈도(판당 1~2번): 소형 엘리트(2웨이브·몰림 상황)도 상자를 줌 → 카드를 맞춰 일찍 준비하면 더 빨리 진화
    const mini = i >= 0 && !!this.bosses[i].b.mini;
    const gotChest = !this.ended && (chestWave || mini) && !!this.evo?.tryChest(e.x, e.y);
    if (!this.ended && !gotChest) {
      this.cards.onKill(e.def.rank, e.x, e.y);
      // 진화 준비 없이 중간 보스: 전술 카드 + 다음 레벨업 4장 중 고르기
      if (bw === CH2_RULES.midBossWave) {
        if (e.def.rank === 'boss') this.cards.onKill('elite', e.x, e.y);
        this.lv.bonus4 = true;
      }
    }
    if (i >= 0) {
      const { wave, bar } = this.bosses[i];
      if (bar) for (const o of [bar.bg, bar.fill, bar.pct]) o.destroy();
      this.bosses.splice(i, 1);
      if (wave + 1 === CH2_RULES.eliteWave[0]) this.chest.elite = true;
      if (wave + 1 === CH2_RULES.midBossWave) this.chest.mid = true;
    }
    if (e === this.finalBoss && !this.ended) {
      this.chest.clear = true;
      this.s.time.delayedCall(400, () => this.end(true));
    }
  }

  /** 첫 레벨업 시각(ms, 기획 초반 60초: 20~30초 목표) */
  private firstLevelMs = -1;
  levelUp(reached: number): boolean {
    if (this.ended) return false;
    if (this.firstLevelMs < 0) this.firstLevelMs = Math.round(this.t);
    this.lv.open(reached);
    return true;
  }

  // ───────── 전술 카드 효과 ─────────
  applyCard(c: CardDef, x?: number, y?: number): void {
    const s = this.s as Phaser.Scene & Any;
    if (c.id === 'ult') {
      // [변경 4] 메인 드래곤의 지금 필살기 1번(컷신 포함, 버튼과 같은 길)
      (s.signature as Any).cd = 0;
      this.fx2?.ultVeil(this.opts.ids[0]);
      s.castSignature();
      this.ultUsed++;
      return;
    }
    this.cardPop(c.icon);
    if (c.id === 'berserk') {
      this.berserkLeft = DEF_TUNE.berserkMs;
      this.setHaste(DEF_TUNE.berserkHaste);
      s.banner('광폭화! 공격 속도 2배', '#ff8a65');
    } else if (c.id === 'firestrike') {
      const d = x == null || y == null ? this.densest() : { x, y };
      this.dropBomb(d.x, d.y);
    } else if (c.id === 'hourglass') {
      this.slowLeft = DEF_TUNE.hourglassMs;
      playSfx(s, 'sfx-warn', { pitch: 1.6 });
    } else if (c.id === 'barrier') {
      this.barrierLeft = DEF_TUNE.barrierMs;
      s.banner('비늘 장벽! 3초 동안 방어선 보호', '#9be7ff');
      this.scaleFx?.wallUp(DEF_TUNE.barrierMs);
    } else if (c.id === 'healcrystal') {
      const add = Math.min(this.lineMax - this.lineHp, this.lineMax * DEF_TUNE.healPct);
      this.lineHp += add;
      s.popText?.(this.view.centerX, this.lineY - 60, `방어선 +${shownValue(add).toLocaleString()}`, '#9be7ff', 28);
    }
  }

  /** 카드 그림이 화면 가운데서 크게 퍼지며 사라짐(효과 예산과 상관없이 한 장) */
  private cardPop(key: string): void {
    const sc = this.s as Phaser.Scene;
    if (!sc.textures.exists(key)) return;
    const im = sc.add.image(360, sc.scale.height / 2 - 80, key).setScrollFactor(0).setDepth(60).setAlpha(0.85).setDisplaySize(160, 160);
    const k = im.scale;
    sc.tweens.add({ targets: im, scale: k * 2.4, alpha: 0, duration: 1100, ease: 'Cubic.Out', onComplete: () => im.destroy() });
  }

  /** 세 드래곤 공격 간격 배율(광폭화 0.5 = 공속 2배) */
  private setHaste(m: number): void {
    this.hasteBase = m;
    this.applyHaste();
  }

  private applyHaste(): void {
    const m = this.hasteBase;
    this.s.basic.hasteMult = m * (this.syn?.haste(0) ?? 1);
    this.subs.forEach((b, i) => (b.basic.hasteMult = m * (this.syn?.haste(i + 1) ?? 1)));
  }

  /** 엄호 사격 대상: 옆 칸(배율 1 아님)에 있을 때 원거리 일반 몹 · 엘리트 */
  private coverTarget(i: number, e: Enemy): boolean {
    if (!DEF_TUNE.cover || this.slotK(i) === 1) return false;
    return e.def.rank === 'normal' ? e.def.behavior === 'ranged' : e.def.rank !== 'boss';
  }
  /** 자리 배율(기획 세마리조작 0절): 가운데 칸 100%, 옆 칸 subDmg. 배율은 드래곤이 아니라 자리에 붙음 */
  slotK(i: number): number {
    const seg = this.ctl?.seg ?? [1, 0, 2];
    return seg[i] === 1 ? 1 : DEF_TUNE.subDmg;
  }

  /** 착지 순간: 메인 공격력 자리 배율, 보조 필살기 주기(게이지 비율 유지), 공속(공명) 다시 맞춤 */
  private applySlots(): void {
    const s = this.s;
    const k = this.slotK(0);
    if (k !== this.mainSlotK) {
      s.stats.attack *= k / this.mainSlotK;
      this.mainSlotK = k;
    }
    this.subs.forEach((b, i) => {
      const sig = b.sig as Any;
      if (!sig) return;
      sig.baseMs ??= sig.cooldownMs / DEF_TUNE.subUltCd;
      const target = sig.baseMs * DEF_TUNE.subUltCd * (this.slotK(i + 1) === 1 ? 1 : (this.syn?.ultCd(i + 1) ?? 1));
      const frac = sig.cooldownMs > 0 ? Math.max(0, sig.cd) / sig.cooldownMs : 0;
      sig.cooldownMs = target;
      sig.cd = frac * target;
    });
    this.applyHaste();
  }

  private onSwap(_i: number, _j: number): void {
    this.syn?.recompute(this.ctl?.seg ?? [1, 0, 2]);
    this.applySlots();
  }

  private botSwapT = 0;
  private legStat = {
    hits: {} as Record<string, number>, fHits: 0, fMult: 0, marks: 0, markBy: { normal: 0, elite: 0, boss: 0 },
    fires: 0, empty: 0, fireHit: false, first: new Map<number, number>(),
    kill: { normal: { n: 0, ms: 0 }, elite: { n: 0, ms: 0 }, boss: { n: 0, ms: 0 } },
  };
  /**
   * 봇 자리 바꾸기(관리자팀 12/21: 상황에 맞게): 1초마다 세 가지 맞바꿈을 점수로 비교.
   * 점수 = Σ 자리 배율 × 드래곤 원래 화력 × (1 + 그 칸 방어선 가까이 몹 체력 비중) + 시너지 수 × 0.15. 지금보다 10% 넘게 좋을 때만
   */
  private botSwap(dt: number): void {
    const c = this.ctl!;
    this.botSwapT -= dt;
    if (this.botSwapT > 0) return;
    this.botSwapT = 1000;
    // 상황 예고 뒤 10초: 태그가 맞는 드래곤을 그 칸으로(기획 상황웨이브 1-3 로그), 그동안 점수 맞바꿈은 쉼
    const wants = this.mobs?.botWants() ?? [];
    if (wants.length) {
      const ids = this.opts.ids;
      for (const w of wants) {
        const i = c.seg.indexOf(w.slot);
        if (i < 0 || DefenseMobs.hasTag(ids[i], w.tags)) continue;
        const busy = new Set(wants.filter((x) => x !== w && DefenseMobs.hasTag(ids[c.seg.indexOf(x.slot)] ?? '', x.tags)).map((x) => x.slot));
        const j = ids.findIndex((id, k) => k !== i && !busy.has(c.seg[k]) && DefenseMobs.hasTag(id, w.tags));
        if (j >= 0 && c.swap(i, j)) break;
      }
      return;
    }
    const L = { x: this.view.x, w: this.view.width };
    const near = [0, 0, 0];
    let tot = 0;
    for (const e of this.s.enemies.getChildren() as Enemy[]) {
      if (!e.active || e.y < this.lineY - 420) continue;
      const slot = Phaser.Math.Clamp(Math.floor(((e.x - L.x) / L.w) * 3), 0, 2);
      near[slot] += e.hp;
      tot += e.hp;
    }
    if (tot <= 0) return;
    const raw = [this.s.basic.singleTargetDps() / this.mainSlotK, ...this.subs.map((b) => b.basic.singleTargetDps())];
    const score = (seg: number[]) => {
      let v = 0;
      seg.forEach((slot, i) => (v += (slot === 1 ? 1 : DEF_TUNE.subDmg) * (raw[i] ?? 0) * (1 + near[slot] / tot)));
      const at = [0, 1, 2].map((sl) => seg.indexOf(sl));
      let syn = 0;
      if (DEF_TUNE.synergy) for (const [a, b] of [[at[0], at[1]], [at[1], at[2]]]) if (a >= 0 && b >= 0 && pairSyn(FAMILY[this.opts.ids[a]], FAMILY[this.opts.ids[b]])) syn++;
      const base = raw.reduce((p, q) => p + q, 0) / raw.length;
      return v + syn * 0.15 * base;
    };
    const cur = score(c.seg);
    let best: [number, number] | null = null;
    let bv = cur * 1.1;
    for (const [i, j] of [[0, 1], [0, 2], [1, 2]]) {
      const seg = [...c.seg];
      [seg[i], seg[j]] = [seg[j], seg[i]];
      const v = score(seg);
      if (v > bv) {
        bv = v;
        best = [i, j];
      }
    }
    if (best) c.swap(best[0], best[1]);
  }

  /** 자리 바꾸기 중 공격 멈춤 */
  private stopAttack(ba: BasicAttack, ms: number): void {
    const b = ba as Any;
    b.timer = Math.max(b.timer ?? 0, ms);
  }

  /** 태그로 때린 드래곤 찾기(0 메인, 1·2 보조, -1 시너지 자체 피해) */
  private attackerOf(tag: string): number {
    if (tag.includes('syn:')) return -1; // 시너지 피해(보조 몫 sub n:syn: 포함)는 다시 시너지를 일으키지 않음
    if (tag.startsWith('sub0:')) return 1;
    if (tag.startsWith('sub1:')) return 2;
    return 0;
  }

  /** 방패병이 관통을 막음(관리자팀 12/22). 막힌 순간 방패가 빛남(있는 연출: 하늘색 조각, 적마다 0.3초에 한 번) */
  private guardFlashAt = new WeakMap<Enemy, number>();
  pierceStop(e: Enemy, fromX: number, fromY: number): boolean {
    const g = e.def.guard ?? 0;
    if (g <= 0) return false;
    const toP = Math.atan2(fromY - e.y, fromX - e.x);
    const front = Math.abs(Phaser.Math.Angle.Wrap(toP - e.rotation)) < Math.PI / 3;
    if (!guardStopsPierce(g, front, e.hp, e.maxHp)) return false;
    this.pierceBlocked++;
    if (!this.opts.bot && this.t - (this.guardFlashAt.get(e) ?? -1e9) > 300) {
      this.guardFlashAt.set(e, this.t);
      (this.s as Any).fx?.burst?.(e.x, e.y, [0x9be7ff, 0xe1f5fe, 0xffffff], 6, 28, 12);
    }
    return true;
  }
  private pierceBlocked = 0;
  private guardMarks?: GuardMarks;
  /** 상한 때문에 생성이 밀린 시간 합(ms, 측정용) */
  private capWaitMs = 0;
  /** 성벽 HP 글자: 값이 바뀔 때만 다시 만듦(2팀 12/22: 매 프레임 toLocaleString) */
  private hpTextKey = '';

  /** 방패(정면 피해 감소)를 무시하는 공격: 3타·폭발·연쇄 폭발·화상(기획 세마리조작 4절 제안) */
  ignoreGuard(tag: string): boolean {
    return /strike|explosion|blast|chainBoom|burn/.test(tag);
  }

  /** 조준 중 게임 30% 속도(배속 버튼 값과 곱함) */
  setAimSlow(on: boolean): void {
    this.aiming = on;
    this.applyTime();
  }

  private aiming = false;
  private applyTime(): void {
    const s = this.s;
    if (!s?.physics) return;
    const k = (this.aiming ? CARD_RULES.aimSlow : 1) * (this.fx2?.speed ?? 1);
    s.timeScale = k;
    s.physics.world.timeScale = 1 / k;
    s.tweens.timeScale = k;
    s.time.timeScale = k;
  }

  dropBomb(x: number, y: number): void {
    const s = this.s;
    const r = DEF_TUNE.bombR;
    const v = this.depth ? this.depth.k(y) : 1; // 2.5D: 폭발 그림도 원근 배율
    // 메테오 착탄 그림 재사용: 불바닥 + 폭발 고리
    s.fx.pop('fx-fire-ground', x, y, r * 0.5 * v, r * 2 * v, 520, { depth: 4.95, alpha: 0.95 });
    s.fx.explode(x, y, r * v, 0xff7a1a);
    playSfx(s, 'sfx-explode');
    const amt = s.stats.attack * DEF_TUNE.bombMult;
    for (const e of [...(s.enemies.getChildren() as Enemy[])]) {
      if (!e.active) continue;
      if (Math.hypot(e.x - x, e.y - y) <= r + e.def.radius) s.hitEnemy(e, { source: 'active', coef: 0, flat: amt, tag: 'bomb' });
    }
  }

  /** 봇: 가장 빽빽한 곳 */
  linePct(): number {
    return this.lineMax > 0 ? Math.max(0, this.lineHp / this.lineMax) : 1;
  }

  /** 디펜스 전용 패시브 한 단계(용의 성벽은 늘어난 만큼 지금 HP도 채움) */
  addDefPassive(k: 'wall' | 'scale' | 'giant'): void {
    this.defPassive[k]++;
    if (k === 'wall') {
      const before = this.lineMax;
      this.lineMax = this.lineBase * (1 + DEF_TUNE.wallPerLv * this.defPassive.wall + this.fort.linePct);
      this.lineHp += this.lineMax - before;
    }
  }

  /** 자동 최후의 비늘(요청서 10절 4): 방어선이 처음 20% 아래로 → 2초 보호막 한 번 + 금 가는 연출·경고음 */
  private lastScale(): void {
    const s = this.s;
    this.lastScaleUsed = true;
    // 요새 '최후의 비늘' 강화: 단계당 +0.5초
    const ms = DEF_TUNE.lastScaleMs + this.fort.lastScaleMs;
    this.lastScaleLeft = ms;
    s.banner(`최후의 비늘! ${ms / 1000}초 보호`, '#ff8a80');
    for (let k = 0; k < 8; k++) this.depth?.debris(this.view.x + 40 + (k / 7) * (this.view.width - 80), this.lineY - 10);
    this.scaleFx?.lastScale(ms);
  }

  densest(): { x: number; y: number; n: number } {
    const es = (this.s.enemies.getChildren() as Enemy[]).filter((e) => e.active && this.view.contains(e.x, e.y));
    let best = { x: this.view.centerX, y: this.view.centerY, n: 0 };
    for (const a of es) {
      let n = 0;
      for (const b of es) if (Math.hypot(a.x - b.x, a.y - b.y) <= DEF_TUNE.bombR) n++;
      if (n > best.n) best = { x: a.x, y: a.y, n };
    }
    return best;
  }

  /** 측정 전용(12/22): 피해 태그별 비율(%) — 앞자리(sub0:)는 그대로, 상위 10개 */
  private tagShare(log: Record<string, number>): Record<string, number> {
    const e = Object.entries(log).filter(([k]) => k !== 'bomb' && k !== 'syn:bomberBlast');
    const tot = e.reduce((a, [, v]) => a + v, 0) || 1;
    return Object.fromEntries(e.sort((a, b) => b[1] - a[1]).slice(0, 10).map(([k, v]) => [k, Math.round((v / tot) * 1000) / 10]));
  }

  // ───────── 끝 ─────────
  result(clear: boolean, reason?: string): DefenseResult {
    const s = this.s;
    const log = s.dmgLog as Record<string, number>;
    const per = [0, 0, 0];
    let bomb = 0;
    for (const [k, v] of Object.entries(log)) {
      if (k === 'bomb') bomb += v;
      else if (k === 'syn:bomberBlast') continue; // 자폭형 적 폭발(드래곤 피해 아님)
      else if (k.startsWith('sub0:')) per[1] += v;
      else if (k.startsWith('sub1:')) per[2] += v;
      else per[0] += v;
    }
    const tot = per.reduce((a, b) => a + b, 0) || 1;
    const raw = [0, 0, 0];
    for (const [k, v] of Object.entries((s.dmgRaw ?? {}) as Record<string, number>)) if (k !== 'bomb' && k !== 'syn:bomberBlast') raw[k.startsWith('sub0:') ? 1 : k.startsWith('sub1:') ? 2 : 0] += v;
    const rawTot = raw.reduce((a, b) => a + b, 0) || 1;
    return {
      shareRaw: raw.map((v) => Math.round((v / rawTot) * 1000) / 10),
      shareRank: (() => {
        const rk = [0, 1, 2].map(() => ({ normal: 0, elite: 0, boss: 0 }));
        for (const [k, v] of Object.entries((s.dmgRank ?? {}) as Record<string, [number, number, number]>)) {
          if (k === 'bomb' || k === 'syn:bomberBlast') continue;
          const o = rk[k.startsWith('sub0:') ? 1 : k.startsWith('sub1:') ? 2 : 0];
          o.normal += Math.round(v[0]);
          o.elite += Math.round(v[1]);
          o.boss += Math.round(v[2]);
        }
        return rk;
      })(),
      clear,
      reason,
      wave: this.wave + 1,
      stage: this.plan.label,
      waveWall: this.waveWall.map((v) => Math.round(((v ?? 0) / this.lineMax) * 1000) / 10),
      chest: { ...this.chest },
      killRank: { ...this.killRank },
      centerPct: (() => { const t = this.centerMs.reduce((a, b) => a + b, 0) || 1; return this.centerMs.map((v) => Math.round((v / t) * 1000) / 10); })(),
      wallByPat: Object.fromEntries([...this.wallByPat].sort((a, b) => b[1] - a[1]).slice(0, 10).map(([k, v]) => [k, Math.round((v / this.lineMax) * 100)])),
      midLeft: this.midLeft,
      lingerCleared: this.lingerCleared,
      firstLevelMs: this.firstLevelMs,
      firstCardMs: this.cards.firstAt,
      synergy: this.syn?.summary(),
      control: this.ctl ? { ...this.ctl.stat } : undefined,
      wallBy: Object.fromEntries([...this.wallBy].sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, v]) => [k, Math.round((v / this.lineMax) * 100)])),
      lastWaveSec: this.wave >= this.lastWave ? Math.round(this.waveT / 1000) : 0,
      wallPattern: Math.round((this.wallLog.pattern / this.lineMax) * 100),
      lastWaveSlow: this.wave >= this.lastWave && this.waveT > 120_000 ? Math.round(this.waveT / 1000) : 0,
      bossesLeft: this.bosses.filter((x) => x.e.active).map((x) => `${x.e.kind}@w${x.wave + 1} ${Math.round((x.e.hp / x.e.maxHp) * 100)}%`),
      sec: Math.round(this.t / 1000),
      kills: s.kills,
      leaked: this.leaked,
      lineHp: Math.max(0, Math.round(this.lineHp)),
      lineMax: Math.round(this.lineMax),
      share: this.opts.ids.map((id, i) => ({ id, dmg: Math.round(per[i]), pct: Math.round((per[i] / tot) * 1000) / 10 })),
      mvp: per.some((v) => v > 0) ? per.reduce((b, v, i) => (v > per[b] ? i : b), 0) : -1,
      bombDmg: Math.round(bomb),
      level: s.level,
      powerK: +this.powerK.toFixed(3),
      team: this.team,
      depth: this.depthOn,
      cards: this.cards.log,
      lastScale: this.lastScaleUsed,
      defPassive: { ...this.defPassive },
      linePct: wallPct(this.lineHp, this.lineMax),
      wall: { contact: Math.round(this.wallLog.contact), ranged: Math.round(this.wallLog.ranged), elite: Math.round(this.wallLog.elite), bomber: Math.round(this.wallLog.bomber), rangedPct: Math.round((this.wallLog.ranged / Math.max(1, this.wallLog.contact + this.wallLog.ranged + this.wallLog.elite)) * 1000) / 10, healPct: Math.round((this.wallHealed / Math.max(1, this.lineMax)) * 1000) / 10, healGearPct: Math.round((this.wallHealedGear / Math.max(1, this.lineMax)) * 1000) / 10, pierceBlocked: this.pierceBlocked, capWaitSec: Math.round(this.capWaitMs / 100) / 10, tags: this.tagShare(log) },
      ult: this.ultUsed,
      levelUps: this.lv.log,
      legend: this.opts.bot ? (() => {
        const L = this.s.dmgLog as Record<string, number>;
        const tot = Object.entries(L).filter(([k]) => k !== 'bomb' && k !== 'syn:bomberBlast').reduce((x, [, v]) => x + v, 0) || 1;
        const main = Object.entries(L).filter(([k]) => !k.startsWith('sub') && k !== 'bomb' && !k.startsWith('syn:')).reduce((x, [, v]) => x + v, 0) || 1;
        const sh = (t: string) => ({ team: Math.round(((L[t] ?? 0) / tot) * 1000) / 10, main: Math.round(((L[t] ?? 0) / main) * 1000) / 10 });
        const f = this.legStat;
        return { mainPct: Math.round((main / tot) * 1000) / 10, hits: f.hits, explosion: sh('basic-explosion'), split: sh('basic-split'), band: sh('basic-aurora-band'), hold: sh('basic-hold'), bands: this.bands ? { ...this.bands.stat } : null,
          focus: { hits: f.fHits, marks: f.marks, by: f.markBy, bonusPct: f.fHits ? Math.round((1 - f.fHits / f.fMult) * 1000) / 10 : 0 },
          // 낭비: 빈 공격(맞힌 적 없는 공격 비율) · 초과 피해(가운데 드래곤 피해 중 남은 체력을 넘긴 몫) · 처치 시간(초, 첫 피해 → 쓰러짐)
          waste: (() => {
            const R = (this.s.dmgRaw ?? {}) as Record<string, number>;
            const mk = (o: Record<string, number>) => Object.entries(o).filter(([k]) => !k.startsWith('sub') && k !== 'bomb' && !k.startsWith('syn:')).reduce((x, [, v]) => x + v, 0);
            const raw = mk(R), got = mk(L);
            const kt = (b: { n: number; ms: number }) => ({ n: b.n, sec: b.n ? Math.round(b.ms / b.n / 100) / 10 : 0 });
            return { fires: f.fires, emptyPct: f.fires ? Math.round((f.empty / f.fires) * 1000) / 10 : 0, hitPct: f.fires ? Math.round((1 - f.empty / f.fires) * 1000) / 10 : 0, overPct: raw ? Math.round((1 - got / raw) * 1000) / 10 : 0, kill: { normal: kt(f.kill.normal), elite: kt(f.kill.elite), boss: kt(f.kill.boss) } };
          })(),
          nd: (this.s.basic as Any).ndStat ?? undefined,
          // 크림슨 2단계 측정: 베기 중 엘리트 · 보스를 겨눈 비율, 베기 1번당 맞은 적 수
          melee: (() => { const m = (this.s.basic as Any).meleeStat as { slashes: number; ranked: number; hits: number }; return m?.slashes ? { slashes: m.slashes, rankedPct: Math.round((m.ranked / m.slashes) * 1000) / 10, perSlash: Math.round((m.hits / m.slashes) * 100) / 100 } : undefined; })() };
      })() : undefined,
      rerolls: this.lv.rerollLog,
      fort: { sum: fortSum(this.fortLv), freeUsed: this.lv.freeUsed, startCard: this.startCard },
      mobs: this.mobs?.result(),
      evo: this.evo?.result(),
      build: this.lv.summary(),
      tune: { count: DEF_TUNE.defenseCountMult, wallDmg: DEF_TUNE.defenseWallDmgMult, wallCurve: this.wallMult / DEF_TUNE.defenseWallDmgMult, hp: DEF_TUNE.defenseHpMult, line: DEF_TUNE.lineHpMult, shotCap: LEVEL_RULES.shotCap, ultButton: DEF_TUNE.ultButton },
    };
  }

  /** 포기 확인 창: 지금 포기하면 받을 골드(정산과 같은 계산, 관리자팀 12/22) */
  quitInfo(): { gold: number; early: boolean } {
    const early = this.t < GOLD.quitGraceMs;
    if (!this.opts.stage) return { gold: 0, early };
    const gold = ch2QuitGold(Progress.load(), {
      stage: this.opts.stage, diff: this.opts.diff, ids: this.opts.ids, sec: Math.round(this.t / 1000), ms: this.t,
      normalKills: this.killRank.normal, eliteKills: this.killRank.elite, bossKilled: false, chest: { ...this.chest },
    });
    return { gold, early };
  }

  /** 일시정지 머리 줄(2팀 12/22) */
  pauseLine(): string {
    const total = this.plan.waves.length;
    const k = this.killRank.normal + this.killRank.elite + this.killRank.boss;
    return `${this.plan.label || '시험 맵'} · 웨이브 ${Math.min(this.wave + 1, total)}/${total} · Lv.${this.s.level} · 처치 ${k}`;
  }

  /** 일시정지 "이번 판에 얻은 스킬": 드래곤별 기본 공격 강화 + 디펜스 패시브(2팀 12/22, 챕터 1 추적 화염탄 목록 대신) */
  pauseSkills(): { icon?: string; glyph: string; name: string; sub: string; color: number }[] {
    const out: { icon?: string; glyph: string; name: string; sub: string; color: number }[] = [];
    for (const d of this.lv?.ds ?? []) {
      for (const up of UPS) {
        const n = d.n[up.id] ?? 0;
        if (n > 0) out.push({ icon: `top-${d.id}`, glyph: '⚔', name: `${DRAGONS[d.id].short} ${up.name}`, sub: `${'기본 공격'} · Lv.${n}${n >= up.max ? ' (최대)' : `/${up.max}`}`, color: 0xffb74d });
      }
    }
    for (const u of UPGRADES) {
      const n = this.s.upgradeLevels.get(u.id) ?? 0;
      if (u.kind !== 'passive' || n <= 0) continue;
      out.push({ glyph: u.icon, name: DEFENSE_PASSIVES[u.id]?.name ?? u.name, sub: `${'패시브'} · Lv.${n}${n >= u.maxLevel ? ' (최대)' : `/${u.maxLevel}`}`, color: 0x7ee2a8 });
    }
    return out;
  }

  end(clear: boolean, reason?: string): void {
    if (this.ended) return;
    this.ended = true;
    this.fx2?.end();
    const s = this.s;
    // 14-6: 최종 보스를 잡으면 남은 적(엘리트 포함)은 처치 연출과 함께 사라짐. 보상(전술 카드·경험치)은 없음
    const r = this.result(clear, reason);
    if (clear) this.sweep();
    this.cards.destroy();
    this.lv?.destroy();
    if (s.timeScale !== 1) this.setAimSlow(false);
    s.mode = 'result';
    s.physics.pause();
    if (this.opts.stage) {
      const g = computeRunGold({
        stageId: 20 + this.opts.stage, durationMs: 0, outcome: clear ? 'clear' : reason === 'quit' ? 'quit' : 'dead', elapsedMs: this.t,
        normalKills: this.killRank.normal, eliteKills: this.killRank.elite, bossKilled: clear, treasureGold: 0, coinGold: Math.floor(this.killRank.normal / 100) * 5,
      });
      r.runGold = Math.round(g.total * CH2_DIFF[this.opts.diff ?? 'easy'].goldMult);
    }
    this.opts.onEnd?.(r);
    // 챕터 2 진행 기록(봇·측정 판은 저장 안 함): 깬 단계 → 다음 단계 열림
    // 챕터 2 정산(봇·측정 판은 지급·저장 안 함): 골드·출전 3마리 카드·단계 상자 칸·최초 클리어 선물, 깬 단계 → 다음 단계 열림
    if (this.opts.stage && !this.opts.bot && ((this.opts.cp === undefined && this.opts.mainCp === undefined && this.opts.powerK === undefined) || this.opts.payTest)) {
      const before = ch2ChestState(Progress.load(), this.opts.stage, this.opts.diff).reached;
      const res = settleCh2(Progress.load(), {
        runId: this.runId, stage: this.opts.stage, diff: this.opts.diff, clear, ids: this.opts.ids, sec: r.sec,
        normalKills: this.killRank.normal, eliteKills: this.killRank.elite, bossKilled: clear, chest: r.chest,
        quit: !clear && reason === 'quit', ms: this.t,
      });
      if (res.paid) Progress.save(res.progress);
      r.rewards = res.rewards;
      r.newChests = res.paid ? ch2ChestState(res.progress, this.opts.stage, this.opts.diff).reached.filter((x, i) => x && !before[i]).length : 0;
      // 2팀 12/23: 챕터 2 클리어 기록을 랭킹에(토스 · iOS · 안드로이드, 시험 결제 판 제외). 기다리지 않음 — 실패해도 결과 화면 그대로
      if (clear && !this.opts.payTest) void reportCh2Clear({ diff: this.opts.diff ?? 'easy', stage: this.opts.stage, wallLeft: this.lineHp, wallMax: this.lineMax });
    }
    if (!clear || this.opts.bot) return void this.showResult(r);
    // 승리 순간 0.5초 느리게(게임 속도 30%, 12/21 외부 피드백 결과 연출 0~0.5초): 마지막 처치 연출이 천천히 → 결과 화면
    s.tweens.timeScale = 0.3;
    s.time.timeScale = 0.3;
    window.setTimeout(() => {
      if (!s.sys.isActive() || s.defense !== this) return;
      s.tweens.timeScale = 1;
      s.time.timeScale = 1;
      this.showResult(r);
    }, 500);
  }

  /** 클리어 순간 남은 적을 모두 터뜨려 지움(보상 없이) */
  private sweep(): void {
    const s = this.s;
    for (const e of [...(s.enemies.getChildren() as Enemy[])]) {
      if (!e.active) continue;
      s.fx.burst(e.x, e.y, [0xffffff, 0xffd08a, 0xff8a65], e.def.rank === 'normal' ? 6 : 14, e.def.rank === 'normal' ? 30 : 60, 10);
      const i = this.bosses.findIndex((x) => x.e === e);
      if (i >= 0) {
        const bar = this.bosses[i].bar;
        if (bar) for (const o of [bar.bg, bar.fill, bar.pct]) o.destroy();
        this.bosses.splice(i, 1);
      }
      s.hitBars?.release?.(e);
      e.destroy();
    }
    for (const sh of (s.enemyShots ?? []) as Any[]) sh.img.destroy();
    s.enemyShots = [];
    for (const z of this.zones) z.img.destroy();
    this.zones = [];
  }

  /** 결과 화면(2팀 src/ui/defenseResult.ts, 12/21 외부 피드백 개편) */
  private showResult(r: DefenseResult): void {
    const s = this.s;
    const st = this.opts.stage;
    const dev = !!s.scene.manager.keys['defense-pick'] && !st;
    const diff = this.opts.diff ?? 'easy';
    showDefenseResult(s, r, {
      stage: st,
      diff,
      rewards: resultRewards(r.rewards),
      newChests: r.newChests,
      onRetry: () => startDefense(s.game, this.opts.ids, st ? { stage: st, diff } : {}),
      onNext: r.clear && st && st < CH2_STAGE_COUNT ? () => s.scene.start('formation', { stage: st + 1, diff }) : undefined,
      onFormation: st ? () => s.scene.start('formation', { stage: st, diff }) : undefined,
      onExit: () => s.scene.start('lobby'),
      onPick: dev ? () => s.scene.start('defense-pick') : undefined, // 시험 맵만 드래곤 고르기
    });
  }

  /** 장면을 떠날 때: 이 판에만 읽은 그림(보조 드래곤·22~24단계 적) 내리기 */
  private release(): void {
    const s = this.s;
    for (const k of this.extraArt) {
      if (k === `top-${s.dragon?.id}`) continue;
      if (s.textures.exists(k)) s.textures.remove(k);
    }
    this.depth?.destroy();
    this.subs = [];
    this.attached.clear();
  }
}

/** 디펜스 시작(드래곤 셋 [메인, 보조A, 보조B]) */
export function startDefense(game: Phaser.Game, ids: [DragonId, DragonId, DragonId], extra: Partial<DefenseOpts> = {}): Defense {
  const d = new Defense({ ids, ...extra });
  // 아직 읽는 중인 장면(느린 기기의 첫 화면 등)도 멈춤 — 늦게 만들어진 장면이 전투가 내린 그림을 그리다 멈추는 것 방지
  for (const sc of game.scene.scenes) if (sc.scene.key !== 'game' && sc.sys.settings.status > Phaser.Scenes.PENDING) game.scene.stop(sc.scene.key);
  if (game.scene.isActive('game')) game.scene.stop('game');
  game.scene.start('game', { stageId: d.plan.sceneStage, dragonId: ids[0], seed: Math.floor(Math.random() * 1e6), difficulty: 'easy', anyDragon: true, defense: d });
  return d;
}

/**
 * 돌진 경고 그림 2장(한 번만 만듦): 캔버스 그라데이션이라 가장자리가 흐림(도형 테두리 없음).
 * - ch2-rush-lane 128×512: 가운데 붉고 양옆·위아래로 사라지는 길
 * - ch2-rush-arrow 128×128 반복: 흐린 아래쪽 화살표(갈매기 모양) — 타일로 흘려 내림
 */
function rushArt(s: Phaser.Scene): void {
  if (!s.textures.exists('ch2-rush-lane')) {
    const c = s.textures.createCanvas('ch2-rush-lane', 128, 512);
    if (c) {
      const ctx = c.getContext();
      const gx = ctx.createLinearGradient(0, 0, 128, 0);
      gx.addColorStop(0, 'rgba(255,40,20,0)');
      gx.addColorStop(0.3, 'rgba(255,50,25,0.32)');
      gx.addColorStop(0.5, 'rgba(255,80,40,0.5)');
      gx.addColorStop(0.7, 'rgba(255,50,25,0.32)');
      gx.addColorStop(1, 'rgba(255,40,20,0)');
      ctx.fillStyle = gx;
      ctx.fillRect(0, 0, 128, 512);
      // 위아래 끝도 흐리게(destination-in)
      ctx.globalCompositeOperation = 'destination-in';
      const gy = ctx.createLinearGradient(0, 0, 0, 512);
      gy.addColorStop(0, 'rgba(0,0,0,0)');
      gy.addColorStop(0.18, 'rgba(0,0,0,1)');
      gy.addColorStop(0.85, 'rgba(0,0,0,1)');
      gy.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = gy;
      ctx.fillRect(0, 0, 128, 512);
      c.refresh();
    }
  }
  if (!s.textures.exists('ch2-rush-arrow')) {
    const c = s.textures.createCanvas('ch2-rush-arrow', 128, 128);
    if (c) {
      const ctx = c.getContext();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.shadowColor = 'rgba(255,90,40,0.9)';
      ctx.shadowBlur = 14;
      ctx.strokeStyle = 'rgba(255,170,120,0.75)';
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.moveTo(34, 44);
      ctx.lineTo(64, 74);
      ctx.lineTo(94, 44);
      ctx.stroke();
      c.refresh();
    }
  }
}

// ───────── 고르기 장면 ─────────
const pickArt = new Set<string>();
class DefensePickScene extends Phaser.Scene {
  private picked: DragonId[] = [];
  private leaving = false;
  constructor() {
    super('defense-pick');
  }
  create(): void {
    this.picked = [];
    const H = this.scale.height;
    this.add.rectangle(360, H / 2, 720, H, 0x15122a, 1);
    ktext(this, 360, 70, '디펜스 시험 맵', 40, COLOR.gold, true, true).setOrigin(0.5);
    const info = ktext(this, 360, 120, '드래곤 셋을 골라요 (처음 고른 드래곤이 메인)', TYPE.caption, COLOR.text, true, true).setOrigin(0.5);
    const prog = Progress.load();
    const ids = DRAGON_ORDER.filter((id) => dragonShown(id)); // 출시된 드래곤만(개발 서버의 신규 미리 보기 제외)
    const marks = new Map<DragonId, Phaser.GameObjects.Text>();
    ids.forEach((id, i) => {
      const col = i % 4, row = Math.floor(i / 4);
      const x = 105 + col * 170, y = 220 + row * 150;
      const key = `top-${id}`;
      const lv = prog.dragons[id]?.level ?? 1;
      const btn = kbutton(this, x, y, 150, 120, '', () => toggle(id), { kind: 'secondary' });
      if (this.textures.exists(key)) btn.root.add(this.add.image(0, -14, key).setDisplaySize(70, 70));
      btn.root.add(ktext(this, 0, 38, `${DRAGONS[id].name} Lv.${lv}`, 16, COLOR.text, true, true).setOrigin(0.5));
      const m = ktext(this, 56, -44, '', 26, COLOR.gold, true, true).setOrigin(0.5);
      btn.root.add(m);
      marks.set(id, m);
    });
    const toggle = (id: DragonId) => {
      const i = this.picked.indexOf(id);
      if (i >= 0) this.picked.splice(i, 1);
      else if (this.picked.length < 3) this.picked.push(id);
      marks.forEach((m, k) => {
        const j = this.picked.indexOf(k);
        m.setText(j < 0 ? '' : j === 0 ? '메인' : `${j}`);
      });
      info.setText(this.picked.length < 3 ? `${this.picked.length}/3 골랐어요` : '시작을 눌러요');
      go.setEnabled(this.picked.length === 3);
    };
    const go = kbutton(this, 250, H - 110, 280, 96, '시작', () => {
      if (this.picked.length !== 3) return;
      this.leaving = true;
      startDefense(this.game, this.picked as [DragonId, DragonId, DragonId]);
    }, { kind: 'cta' });
    go.setEnabled(false);
    kbutton(this, 540, H - 110, 220, 96, '로비', () => {
      this.leaving = true;
      this.scene.start('lobby');
    }, { kind: 'secondary' });
    // 나갈 때 이 화면에서 읽은 드래곤 그림을 내림(전투는 필요한 셋만 다시 읽음)
    this.leaving = false;
    this.events.once('shutdown', () => {
      if (!this.leaving) return;
      for (const k of pickArt) if (this.textures.exists(k)) this.textures.remove(k);
      pickArt.clear();
    });
    // 그림: 로비에 없는 드래곤 탑다운 그림은 여기서 읽음(나갈 때 그대로 — 전투가 이어서 씀)
    const need = ids.map((id) => `top-${id}`).filter((k) => ART_FILES[k] && !this.textures.exists(k));
    if (need.length) {
      need.forEach((k) => pickArt.add(k));
      preloadKeys(this, need);
      this.load.once('complete', () => this.scene.restart());
      this.load.start();
    }
  }
}

// ───────── 봇(자동 플레이) ─────────
/** 봇의 카드 쓰기: 칸 왼쪽부터 보고 쓸 때가 된 카드 하나 */
function botCards(d: Defense): void {
  const c = d.cards;
  const s = (d as Any).s;
  if (c.aiming) {
    const t = d.densest();
    if (t.n >= 6) c.fire(t.x, t.y); // 아니면 3초 자동에 맡김
    return;
  }
  const want = (id: string): boolean => {
    if (id === 'hourglass') return s.enemies.countActive() > 50 || ((d as Any).elite?.active ?? false);
    if (id === 'firestrike') return d.densest().n >= 10;
    if (id === 'berserk') return d.visible() >= 25 || ((d as Any).elite?.active ?? false);
    if (id === 'healcrystal') return (d as Any).lineHp < (d as Any).lineMax * 0.7;
    // 비늘 장벽: 방어선이 절반 아래이거나 엘리트·보스가 살아 있고 적이 많을 때
    if (id === 'barrier') return d.linePct() < 0.5 || (((d as Any).elite?.active ?? false) && d.visible() >= 15);
    if (id === 'ult') return d.visible() >= 20 || ((d as Any).elite?.active ?? false);
    return false;
  };
  const all: (number | 'wait')[] = [...c.hand.map((_, i) => i), ...(c.wait ? ['wait' as const] : [])];
  for (const w of all) {
    const card = w === 'wait' ? c.wait!.card : c.hand[w];
    if (want(card.id) || (w === 'wait' && c.wait!.left < 800)) {
      c.tap(w);
      return;
    }
  }
}

const HARD_DMG0 = [...CH2_HARD.dmg];
const EASY_DMG0 = [...CH2_EASY_DMG];
const HARD_CNT0 = [...CH2_HARD.cnt];
const EASY_CNT0 = [...CH2_EASY_CNT];
const HARD_HASTE0 = [...CH2_HARD.haste];
const EASY_HASTE0 = [...CH2_EASY_HASTE];
/** 단계별 체력 배율 표(역할별, 12/23) */
function ch2RoleHp(hard: boolean, role: 'final' | 'mid' | 'elite'): number[] {
  if (hard) return role === 'final' ? CH2_HARD.bossHp : role === 'mid' ? CH2_HARD.midHp : CH2_HARD.eliteHp;
  return role === 'final' ? CH2_EASY_BHP : role === 'mid' ? CH2_EASY_MIDHP : CH2_EASY_ELHP;
}
const ETUNE0: Record<number, (typeof DEFENSE_STAGE_TUNE_EASY)[number]> = {};
const ROLE_HP0 = { e: { final: [...CH2_EASY_BHP], mid: [...CH2_EASY_MIDHP], elite: [...CH2_EASY_ELHP] }, h: { final: [...CH2_HARD.bossHp], mid: [...CH2_HARD.midHp], elite: [...CH2_HARD.eliteHp] } };
function botRun(game: Phaser.Game, o: { ids: [DragonId, DragonId, DragonId]; powerK?: number; cp?: number | 'rec'; teamCp?: number | 'rec'; mythic?: boolean; labMax?: number; sdmg?: number; scnt?: number; shaste?: number; sbhp?: number; smid?: number; sel?: number; fixSeat?: number | boolean; uniq?: number | boolean; uniqFirst?: number | boolean; etune?: { hp?: Partial<Record<EnemyKind, number>>; dmg?: Partial<Record<EnemyKind, number>> }; cpMult?: number; diff?: Ch2Diff; seed?: number; stepMs?: number; mainCp?: number | 'ch1'; items?: boolean; maxSec?: number; depth?: boolean; stage?: number; noFail?: boolean; tune?: Partial<typeof DEF_TUNE>; pick?: 'pri' | 'rec'; mob?: Partial<typeof MOB_RULES>; fort?: FortLevels | 'max' | 'rec'; gear?: ('necklace' | 'ring')[]; gearRarity?: 'legendary' | 'mythic'; prog?: { upgrades?: Partial<Record<'attack' | 'hp' | 'speed' | 'pickup', number>>; dragons?: Partial<Record<DragonId, { level: number; stars: number }>>; equip?: [string, 'common' | 'rare' | 'epic' | 'legendary', number][]; /** 룬 레벨(숫자 하나면 모든 룬) */ runes?: number | Partial<Record<string, number>> } }): Promise<DefenseResult> {
  DEF_TUNE.noFail = !!o.noFail;
  DEF_TUNE.fixSeat = !!o.fixSeat;
  // 측정 전용(12/23 드래곤 24종): 고유 ① 보장 스위치를 이 판만 바꿈(uniq 0이면 끔), 안 주면 기본값
  CARD_RULES2.unique.on = o.uniq === undefined ? UNIQUE_ON0 : !!o.uniq;
  // 봇 측정(12/22 관리자팀): 신화 목걸이 · 반지 끼우기. 주면 장비를 이 목록으로 바꿔 저장(빈 목록 = 모두 뺌), 판 시작 때 그대로 읽힘
  // 봇 측정(12/22 관리자팀): 실제 육성 상태로 재기. 연구소 · 드래곤 레벨과 별 · 장비(부위 순서 무기 · 갑옷 · 목걸이 · 반지)를 저장에 넣음. cp를 안 주면 이 능력치 그대로 싸움
  // 측정 전용(12/23 관리자팀): 연구소 최대를 이 판에서만 늘림(레벨당 증가는 지금 그대로 이어서). 게임 최대 레벨 · 비용은 그대로
  if (o.labMax) for (const t of ['attack', 'hp', 'speed'] as const) PERMANENT_UPGRADES[t].maxLevel = Math.max(PERMANENT_UPGRADES[t].maxLevel, o.labMax);
  // 측정 전용(12/23 난이도 맞추기): 그 단계 적 피해 배율을 이 판에서만 바꿈(안 주면 코드 값으로 되돌림)
  if (o.stage) {
    const arr = (o.diff === 'hard' ? CH2_HARD.dmg : CH2_EASY_DMG) as number[];
    const orig = (o.diff === 'hard' ? HARD_DMG0 : EASY_DMG0);
    arr[o.stage - 1] = o.sdmg ?? orig[o.stage - 1];
    const h = o.diff === 'hard';
    (h ? CH2_HARD.cnt : (CH2_EASY_CNT as number[]))[o.stage - 1] = o.scnt ?? (h ? HARD_CNT0 : EASY_CNT0)[o.stage - 1];
    (h ? CH2_HARD.haste : (CH2_EASY_HASTE as number[]))[o.stage - 1] = o.shaste ?? (h ? HARD_HASTE0 : EASY_HASTE0)[o.stage - 1];
    const r0 = h ? ROLE_HP0.h : ROLE_HP0.e;
    ch2RoleHp(h, 'final')[o.stage - 1] = o.sbhp ?? r0.final[o.stage - 1];
    ch2RoleHp(h, 'mid')[o.stage - 1] = o.smid ?? r0.mid[o.stage - 1];
    ch2RoleHp(h, 'elite')[o.stage - 1] = o.sel ?? r0.elite[o.stage - 1];
    // 측정 전용: 난이도 전용 몹 보정을 이 판에서만(안 주면 코드 값, 어려움 판이면 어려움 표)
    { const tb = h ? DEFENSE_STAGE_TUNE_HARD : DEFENSE_STAGE_TUNE_EASY; const k = (h ? 100 : 0) + o.stage; if (!(k in ETUNE0)) ETUNE0[k] = tb[o.stage]; const v = o.etune ?? ETUNE0[k]; if (v) tb[o.stage] = v; else delete tb[o.stage]; }
  }
  if (o.prog) {
    const p = Progress.load();
    const dragons = { ...p.dragons };
    for (const [id, v] of Object.entries(o.prog.dragons ?? {})) dragons[id as DragonId] = { ...dragons[id as DragonId], unlocked: true, level: v!.level, stars: v!.stars };
    const slots = ['weapon', 'armor', 'necklace', 'ring'] as const;
    // mythic: 신화 = uid 앞 m + rarity legendary(equipment.ts isMythic)
    const items = (o.prog.equip ?? []).map(([itemId, rarity, level], i) => ({ uid: `${o.mythic ? 'm' : 'e'}${800000 + i}`, itemId, rarity, level, locked: false }));
    const equipped = { weapon: null, armor: null, necklace: null, ring: null } as Record<string, string | null>;
    items.forEach((it, i) => (equipped[slots[i]] = it.uid));
    const rn = o.prog.runes;
    const specials = rn === undefined ? p.specials : (Object.fromEntries(Object.entries(p.specials).map(([id, v]) => { const lv = typeof rn === 'number' ? rn : rn[id]; return [id, lv === undefined ? v : { ...v, unlocked: lv > 0, level: lv }]; })) as typeof p.specials);
    Progress.save({ ...p, upgrades: { ...p.upgrades, ...o.prog.upgrades }, dragons, specials, equipment: { ...p.equipment, items, equipped: equipped as typeof p.equipment.equipped } });
  }
  if (o.gear) {
    const p = Progress.load();
    const pick = { necklace: 'fang', ring: 'ember' } as const;
    const pre = o.gearRarity === 'legendary' ? 'e' : 'm'; // 신화 = uid 앞 m + rarity legendary(equipment.ts isMythic)
    const items = o.gear.map((slot, i) => ({ uid: `${pre}${900000 + i}`, itemId: pick[slot], rarity: 'legendary' as const, level: 1, locked: false }));
    const equipped = { weapon: null, armor: null, necklace: null, ring: null } as Record<string, string | null>;
    o.gear.forEach((slot, i) => (equipped[slot] = items[i].uid));
    Progress.save({ ...p, equipment: { ...p.equipment, items: [...p.equipment.items.filter((x) => !/^[me]9\d{5}$/.test(x.uid)), ...items], equipped: equipped as typeof p.equipment.equipped } });
  }
  if (o.tune) Object.assign(DEF_TUNE, o.tune);
  if (o.mob) Object.assign(MOB_RULES, o.mob);
  return new Promise((resolve) => {
    let res: DefenseResult | null = null;
    const d = startDefense(game, o.ids, { powerK: o.powerK, cp: o.cp, teamCp: o.teamCp, cpMult: o.cpMult, diff: o.diff, mainCp: o.mainCp, depth: o.depth, stage: o.stage, bot: true, fort: o.fort === 'max' ? FORT_FULL : o.fort === 'rec' ? fortCheapest(fortRecommended(o.stage ?? 1)) : o.fort, onEnd: (r) => (res = r) });
    const g = game as Any;
    // 측정 전용(seed를 주면): 판이 열리기 전에도 실제 프레임 대신 같은 간격으로만 진행(같은 시드 = 같은 결과, 12/22)
    const fixed = o.seed !== undefined;
    let tw = performance.now();
    if (fixed) g.loop.sleep();
    else g.loop.wake();
    const wait = () => {
      const s = game.scene.getScene('game') as Any;
      if (s?.sys.settings.status === 5 && s.player && s.defense === d) play(s);
      else {
        // 그림을 읽는 동안은 멈춤: 읽기가 끝나는 걸음이 컴퓨터 속도에 따라 달라지지 않게
        const loading = (game.scene.getScenes(true) as Any[]).some((sc) => sc.load?.isLoading());
        if (fixed) { if (!loading) g.headlessStep((tw += 16.667), 16.667); }
        else if (g.loop.frame === 0 || document.hidden) g.headlessStep(performance.now(), 16.667);
        setTimeout(wait, 20);
      }
    };
    const mainBasic = DRAGONS[o.ids[0]].basic;
    const shortMain = mainBasic.range < 5 * M;
    const play = (s: Any) => {
      g.loop.sleep();
      // 측정 전용(12/22): 그림 읽기 시간에 따라 앞에서 쓴 Math.random 수가 달라져 같은 시드도 흔들림 → 판이 시작되는 순간 다시 고정
      if (o.seed !== undefined) {
        let st = o.seed >>> 0;
        Math.random = () => { st = (st + 0x6d2b79f5) >>> 0; let r = Math.imul(st ^ (st >>> 15), 1 | st); r ^= r + Math.imul(r ^ (r >>> 7), 61 | r); return ((r ^ (r >>> 14)) >>> 0) / 4294967296; };
        // 실제 프레임으로 돈 앞부분의 물리 누적 시간을 비움(남은 몇 ms 때문에 한 걸음씩 어긋남)
        if (s.physics?.world) s.physics.world._elapsed = 0;
      }
      const step = o.stepMs ?? 16.667;
      let t = performance.now();
      const frames: number[] = [];
      const nAt: [number, number][] = []; // 측정 전용(12/22): 8걸음마다 [한 걸음 계산 ms, 살아 있는 적 수]
      const chunk = () => {
        for (let i = 0; i < 600 && !res; i++) {
          if (s.mode === 'choose' && d.lv?.current) {
            // 레벨업(디펜스): 발사 수 > 고유 > 공속 > 피해 > 나머지, 패시브는 마지막
            const pr: Record<string, number> = { shots: 9, 'red-blast': 8, 'yellow-chain': 8, 'bahamut-breath': 8, interval: 7, damage: 6, split: 5, pierce: 5, range: 4 };
            // 14-9(봇만): 메인 기본 공격이 5m에 못 미치면(크림슨 3.6m·하울 3.8m) 사거리를 먼저(사람이 고르듯)
            if (shortMain) pr.range = 10;
            // 측정 전용(12/23): 가운데 드래곤 고유 ①을 가장 먼저(사람은 대부분 고름)
            const u1 = o.uniqFirst ? UNIQUE_ONE[o.ids[0] as keyof typeof UNIQUE_ONE] : undefined;
            if (u1) pr[u1] = 11;
            const sc = (o: Any) => (o.kind === 'basic' ? pr[o.up.id] ?? 3 : 1);
            let ch = d.lv.current;
            let best = Math.max(...ch.map(sc));
            // 요새 무료 새로고침(봇): 발사 수 · 고유 기본기가 없고 추천도 없으면 한 번 다시 뽑음
            if (best < 8 && d.lv.freeLeft > 0 && (o.pick !== 'rec' || d.lv.recommend(ch) < 0) && d.lv.freeReroll()) {
              ch = d.lv.current;
              best = Math.max(...ch.map(sc));
            }
            // pick 'rec'(12/21 측정·영상): 사람처럼 '추천' 카드가 있으면 그것(진화 재료 포함), 없으면 위 우선순위
            const u1i = u1 ? ch.findIndex((x: Any) => x.kind === 'basic' && x.d === d.lv.ds[0] && x.up.id === u1) : -1;
            const rec = u1i >= 0 ? u1i : o.pick === 'rec' ? d.lv.recommend(ch) : -1;
            d.lv.pick(rec >= 0 ? rec : ch.findIndex((o) => sc(o) === best));
          }
          if (s.mode === 'choose' && !d.lv?.current) {
            const ch = s.currentChoices as Any[];
            const sc = (u: Any) => (u.kind === 'evolve' ? 6 : u.kind === 'basic' ? 5 : u.kind === 'active' ? 4 : u.kind === 'passive' ? 1.5 : 0);
            const best = Math.max(...ch.map(sc));
            s.pickChoice(ch.findIndex((u) => sc(u) === best));
          }
          if (s.mode === 'paused') s.closePause();
          if (s.mode === 'tut') s.tutDone();
          if (s.mode === 'play') {
            // 메인: 가장 아래(방어선에 가까운) 적 쪽으로. 14-6(봇만): 엘리트·보스가 20초 넘게 살아 있으면 그 아래로(사람이 옮기듯)
            let low: Enemy | null = null;
            const old = d.bosses.find((x) => x.e.active && d.now - x.at > 20_000);
            if (old) low = old.e;
            else for (const e of s.enemies.getChildren() as Enemy[]) if (e.active && (!low || e.y > low.y)) low = e;
            const dx = low ? low.x - s.player.x : 0;
            s.stickVec.set(Math.abs(dx) < 20 ? 0 : Math.sign(dx), 0);
            if (o.items !== false) botCards(d);

          }
          if (res) break;
          if (fixed && s.load.isLoading()) break;
          const t0 = performance.now();
          t += step;
          g.headlessStep(t, step);
          s.cameras.main.preRender();
          frames.push(performance.now() - t0);
          if ((frames.length & 7) === 0) nAt.push([frames[frames.length - 1], s.enemies.countActive(true)]);
          if (s.elapsed > (o.maxSec ?? (o.stage ? 900 : 400)) * 1000) {
            d.end(false, 'timeout');
            break;
          }
        }
        if (res) {
          g.loop.wake();
          // 측정 전용: 같은 시드 비교용 상태 지문(12/22)
          const es = (s.enemies.getChildren() as Enemy[]).filter((e) => e.active);
          const fp = { el: Math.round(s.elapsed), n: es.length, pos: Math.round(es.reduce((a2, e) => a2 + e.x + e.y, 0)), rng: String(s.rng.state()).slice(0, 24), lv: s.level, px: Math.round(s.player.x) };
          const sorted = [...frames].sort((a2, b2) => a2 - b2);
          const peak = Math.max(1, ...nAt.map((x) => x[1]));
          const atPeak = nAt.filter((x) => x[1] >= peak * 0.8).map((x) => x[0]);
          const r2 = (v: number) => Math.round(v * 100) / 100;
          const step = { avg: r2(frames.reduce((a2, b2) => a2 + b2, 0) / Math.max(1, frames.length)), p95: r2(sorted[Math.floor(sorted.length * 0.95)] ?? 0), max: r2(sorted[sorted.length - 1] ?? 0), peakN: peak, atPeak: r2(atPeak.reduce((a2, b2) => a2 + b2, 0) / Math.max(1, atPeak.length)) };
          resolve({ ...(res as DefenseResult), fp, step } as DefenseResult);
        } else setTimeout(chunk, fixed && s.load.isLoading() ? 5 : 0);
      };
      chunk();
    };
    setTimeout(wait, 30);
  });
}

/** 출시 빌드에도(main.ts): 출전 편대 화면 → 챕터 2 전투 연결. 2팀 편대 화면(d129f5e): ids = [주력, 왼쪽, 오른쪽] → startDefense ids[0] 메인 · 보조 SUB_X 0.2·0.8 순서 */
export function registerChapter2(_game: Phaser.Game): void {
  setFormationLaunch((g, ids, stage, diff) => startDefense(g, ids, { stage, diff }));
}

export function installDefense(game: Phaser.Game): void {
  game.scene.add('defense-pick', DefensePickScene, false);
  registerChapter2(game);
  const w = window as Any;
  w.__defenseTune = DEF_TUNE;
  w.__mobRules = MOB_RULES;
  w.__defenseCards = DEF_CARDS;
  w.__cardRules = CARD_RULES;
  w.__levelRules = LEVEL_RULES;
  w.__shapeTable = shapeTable;
  w.defenseRun = (o: Parameters<typeof botRun>[1]) => botRun(game, o);
  w.defenseStart = (ids: [DragonId, DragonId, DragonId], extra: Partial<DefenseOpts> = {}) => startDefense(game, ids, extra);
  w.__defense = () => (game.scene.getScene('game') as Any)?.defense ?? null;
  // ?defense=1 이면 로비가 뜨는 순간 고르기 화면으로
  if (new URLSearchParams(location.search).get('defense') === '1') {
    const go = () => {
      if (game.scene.isActive('lobby')) {
        game.scene.stop('lobby');
        game.scene.start('defense-pick');
      } else setTimeout(go, 200);
    };
    setTimeout(go, 200);
  }
}
