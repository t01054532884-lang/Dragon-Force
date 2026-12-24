import Phaser from 'phaser';
import { CH2_ENEMY_SHOT } from '../dev/ch2NewArt';
import { makeTextures } from '../textures';
import { applyShapeArt } from '../battleArt';
import { ENEMIES, HIT_CAP, HIT_CAP_S2_NORMAL, type EnemyKind } from '../data/enemies';
import { BASE_STATS, M, xpToNext, type RunStats } from '../data/stats';
import { BOSS_ESCORT, MID_EASE, REWARD, STAGES, type StageData, S2_EXTRA_GEM_CHANCE } from '../data/stages';
import { BASIC_TAGS, evoBonusOffer, evoMaterialFor, rollOffer, synergyWith, UPGRADES, type Upgrade } from '../data/upgrades';
import { evoOf, EVOLUTIONS } from '../data/skills10';
import { Enemy, type EnemyAction } from '../objects/Enemy';
import { Skills } from '../systems/Skills';
import { NewSkills } from '../systems/NewSkills';
import { BasicAttack, NO_TRAITS } from '../systems/BasicAttack';
import { BASIC_VS_NORMAL_MULT } from '../data/basicAttack';
import { BattleFx, FX, PALETTE } from '../fx/BattleFx';
import { DamageNumbers } from '../fx/DamageNumbers';
import { HitBars } from '../fx/HitBars';
import { BASIC_FIRE_SFX, BATTLE_SFX_FILES, playSfx, preloadSfx, SIGNATURE_SFX, SKILL10_SFX } from '../systems/Sfx';
import { playMusic, preloadMusic, refreshMusic, stopMusic } from '../systems/Music';
import { ART_FILES, preloadStageArt } from '../ui/art';
import { preloadBattleArt, releaseLobbyArt } from '../ui/artMemory';
import { badge, button as kitButton, glyph as kglyph, ribbon, text as ktext } from '../ui/kit';
import { plate } from '../ui/kit2';
import { matPlate } from '../ui/material';
import { TUT_ITEM_FALLBACK_MS, TUT_STEPS, TUT_TEXT, tutorialDue, type TutStep } from '../data/tutorial';
import { ads } from '../systems/Ads';
import { adRewardReady, hasAdSkip } from '../systems/AdSkip';
import { RerollCounter, rerollFree, rerollFresh, rerollRequest, rerollTrack } from '../systems/skillReroll';
import { COLOR, TYPE } from '../ui/theme';
import { toast } from '../ui/screen';
import { resolveDamage, type HitSpec } from '../systems/Damage';
import type { CombatHost } from '../systems/CombatHost';
import type { DefenseMode } from '../systems/defenseHook';
import { lineWarnArt, pullChain, slowZoneArt, syncPullChain } from '../fx/ch1ShapeArt';
import { StageDirector } from '../systems/StageDirector';
import { shouldPile } from '../systems/revive';
import { shouldShowPart1Ending, showPart1Ending } from '../ui/part1Ending';
import { computeRunGold, getUpgradeCost, PERMANENT_UPGRADES, UPGRADE_TYPES, type GoldBreakdown, type RunOutcome } from '../data/progression';
import { cpVerdict, recommendedCp } from '../data/power';
import { GROWTH } from '../data/dragons';
import { applySound, loadSettings, markTip, saveSettings, tipSeen } from '../systems/Settings';
import { DRAGONS, type DragonDef, type DragonId } from '../data/dragons';
import { setBasicCard } from '../data/upgrades';
import { eventActive, eventState, Progress, spinsAvailable, type Reward } from '../systems/Progress';
import { WINTER_2026 } from '../data/events';
import { gameNow } from '../ui/widgets';
import { loadout } from '../systems/Loadout';
import { Signature } from '../systems/Signature';
import { sigTier, ultBossPct } from '../data/signature';
import type { RuneEffects } from '../data/runes';
import { DIFFICULTY_LABEL, DIFFICULTY_MULT, DIFFICULTY_REWARD, maxStage, type Difficulty } from '../data/economy';
import { decideDrop, ITEM_RULES, ITEMS, newDropState, type DropState, type ItemId } from '../data/items';
import { GEM_MERGE, gemTier, mergeGroups } from '../systems/GemMerge';
import { chapterOf, SEASON1_FINALE } from '../data/season1';
import { ARENA_LAYOUTS, arenaLayout, clampToArena, hitsObstacle, makeArena, outsideArena, type ArenaGeom, type Obstacle } from '../data/arenas';
import { AURA_EVERY_MS, AURA_PAD, HAZARD_FROM_STAGE, HAZARD_RANGE, HAZARD_WARN_MS, obstacleTheme, type ObstacleHazard } from '../data/obstacleThemes';
import { enterBattle } from '../ui/entry';
import { createEntryGate, nextStageData, retryData, type BattleRun } from '../systems/battleEntry';
import { attackTheme, BURST_CAP } from '../data/attackThemes';
import { S2_BOSS_EASE, type HardStageDef } from '../data/hardStages';
import { DEATH_BURST, stageRule } from '../data/veryHardStages';
import { fullH, offY } from '../ui/layout';
import { playUltCutscene, playUltSweep, preloadUlt, prewarmUltVideo } from '../ui/UltCutscene';
import { warmUltArt } from '../ui/ultFx14';
import { S2Swarms } from '../systems/S2Swarms';
/** 필살기 영상이 걷힌 뒤 피해·전장 연출까지 텀(ms) */
const ULT_FX_GAP_MS = 350;
/** 큰 알림 사이 간격(관리자팀 12/21: 0.6~0.8초 줄 세우기) */
const BANNER_GAP_MS = 700;
import { getLang } from '../i18n';
import { capeKey, makeSkinTextures, trailKey } from '../ui/skinArt';
import { skinDef } from '../data/skins';
import { setBattleActive } from '../systems/Cloud';
import { shownCeil, shownPower } from '../data/shown';
import { HIT_FEEL } from '../fx/hitFeel';
import { cardEffectIcon, ch1LevelEffect } from '../ui/cardEffect';
import { HoldWalk } from '../systems/holdWalk';

/** 적 투사체(직선탄·추적 구체) */
interface EnemyShot {
  img: Phaser.GameObjects.Image;
  /** 사방 탄막(궤도·방사) 탄 — 챕터 2 디펜스 방어선 피해 배율용 */
  barrage?: boolean;
  vx: number;
  vy: number;
  speed: number;
  life: number;
  damage: number;
  r: number;
  /** 쏜 적. 장애물 기믹(동상·토템)이 쏜 탄은 null */
  src: Enemy | null;
  homing: boolean;
  /** 맞으면 이동 둔화(장애물 고드름 등) */
  slow?: number;
}

const WORLD_SIZE = 2800; // 투기장을 담는 정사각형 세계
const ARENA_R = 22 * M; // 원형 투기장 반지름 22m = 1100px (사용자 결정 2026-11-17)
const UI_DEPTH = 200;
/** 드래곤이 벽·장애물에 막히는 반지름(그림 64px — 예전 20은 그림이 장애물 위로 많이 겹쳐 "뚫고 지나가는" 것처럼 보였음, 2026-11-25) */
const PLAYER_BLOCK_R = 28;

/** 레벨업 카드·머리줄의 스킬 그림 키(기획자 그림 15장). 없는 것은 기존 이모지로 */
function upgradeIcon(u: Upgrade, dragonId: string): string | null {
  if (u.kind === 'basic') return dragonId === 'red' ? 'skill-basic' : `basic-${dragonId}`; // 15차분: 14종 기본 공격 아이콘(미러·전설 3종은 아직 없음 → 그림이 없으면 이모지)
  if (u.kind === 'active') return `skill-${u.id}`;
  if (u.kind === 'evolve') { const e = EVOLUTIONS.find((x) => x.id === u.id); return e ? `skill-${e.base}` : null; } // 진화: 바탕 스킬 그림 + 금테(카드)
  if (u.kind === 'passive') return `passive-${u.id}`;
  if (u.id === 'gold') return 'ui-gold';
  return null;
}
/** 카드 종류 색(그림 요청서 3: 기본공격 주황 · 액티브 남보라 · 패시브 청록) */
const KIND_COLOR = { basic: 0xff8a3d, active: 0x6d5bd0, passive: 0x22b8a8, filler: 0x8a8f9e, evolve: 0xffc83d } as const;
const KIND_LABEL = { basic: '기본 공격', active: '액티브', passive: '패시브', filler: '보급', evolve: '진화' } as const;
type Mode = 'play' | 'choose' | 'paused' | 'clearing' | 'result' | 'ult' | 'revive' | 'tut'; // tut = 첫 전투 튜토리얼 안내(게임 멈춤) // ult = 필살기 컷신 3초(게임 멈춤), revive = 쓰러짐 → 광고 부활 선택 창

interface Hazard {
  left: number;
  run: () => void;
  objs: Phaser.GameObjects.GameObject[]; // 예고 그림(클리어 때 함께 지운다)
  /** 이 예고를 낸 적(1.0.8: 그 적이 죽거나 사라지면 예고·판정을 함께 지운다). 맵 기믹은 없음 */
  src?: Enemy;
  /** 패턴 묶음 번호(14-15 디펜스: 보스가 남는 패턴을 새로 깔면 이전 묶음 예고를 지움) */
  grp?: number;
}

/** 전투 드래곤 그림 크기(화면 80~100px — 그림 요청서 3). 충돌 범위(반지름 18)는 그대로 */
const SKIN_SIZE = 96;

/** 원형 예고 균열 방향 n개(고르게 + 조금 흔들림) */
const crackDirs = (n: number): number[] => Array.from({ length: n }, (_, k) => (k / n) * Math.PI * 2 + Math.random() * 0.6);

export class GameScene extends Phaser.Scene {
  private player!: Phaser.Types.Physics.Arcade.ImageWithDynamicBody;
  private keys!: Record<'up' | 'down' | 'left' | 'right' | 'w' | 'a' | 's' | 'd', Phaser.Input.Keyboard.Key>;
  private enemies!: Phaser.Physics.Arcade.Group;
  private gems!: Phaser.Physics.Arcade.Group;
  private arena: ArenaGeom = { x: WORLD_SIZE / 2, y: WORLD_SIZE / 2, r: ARENA_R };

  private stage!: StageData;
  private seed = 0;
  private rng!: Phaser.Math.RandomDataGenerator;
  private director!: StageDirector;
  private stats: RunStats = { ...BASE_STATS };
  private hp = BASE_STATS.maxHp;
  private level = 1;
  private xp = 0;
  private pendingLevelUps = 0;
  /** 선택창 대기열: 레벨업 카드와 스킬 강화 상자가 겹치지 않게 들어온 순서대로 연다(v1.2) */
  private choiceQueue: ('level' | 'box' | 'start' | 'evoBonus')[] = [];
  /** 어려움 단계 설정(쉬움이면 null) */
  private hard: HardStageDef | null = null;
  /** 21~30 잡몹 새 움직임 패턴(1.0.7) — 1~20은 비활성 */
  private swarms: S2Swarms | null = null;
  /** 어려움 8단계: 보스 공격 뒤 남는 위험 지대 */
  private dangerZones: { x: number; y: number; r: number; left: number; dmg: number; src: Enemy; g: Phaser.GameObjects.Arc | Phaser.GameObjects.Image }[] = [];
  /**
   * 매우 어려움 전용 "처치 시 폭발"(2026-11-27): 원 하나를 미리 만들어 두고 다시 쓰는 풀(새로 만들고 지우지 않음).
   * 동시에 떠 있는 폭발은 DEATH_BURST.maxActive개까지 — 넘으면 그 처치는 폭발 없음(렉·화면 뒤덮임 방지). 트윈·흔들림·파티클 없음.
   */
  private bursts: { warn: Phaser.GameObjects.Image | Phaser.GameObjects.Arc; blast: Phaser.GameObjects.Image | Phaser.GameObjects.Arc; on: boolean; x: number; y: number; r: number; left: number; total: number; flash: number; dmg: number; src: Enemy }[] = [];
  /** 성능 측정용: 만든 폭발·상한 때문에 건너뛴 수·동시 최대 */
  burstStats = { spawned: 0, skipped: 0, maxActive: 0 };
  private bossTexts: Phaser.GameObjects.Text[] = [];
  /** 엘리트 2·3번째 이름(1번째는 eliteText) — 이름마다 자기 체력바 바로 위 */
  private eliteNames: Phaser.GameObjects.Text[] = [];
  /** 보스 2마리 체력 막대 틀 그림(ui-boss-bar, 어려움 요청서 6 ⑤) — 그림이 있을 때만 */
  private bossFrames: Phaser.GameObjects.Image[] = [];
  /** HUD 엘리트 칸 아이콘(그 단계 엘리트 그림 축소, 상태는 tint) — 경쟁작 2 비교표 ① */
  private eliteIcons: Phaser.GameObjects.Image[] = [];
  /** 보스가 처음 HUD에 잡힌 시각(체력 막대 0 → 가득 0.6초 차오름, 표시만) — 비교표 ② */
  private bossBarBorn = new WeakMap<object, number>();
  /** 레벨업 화면 "내 스킬" 판(카드 선택 위에 겹침) — 비교표 ③ */
  private ownedLayer: Phaser.GameObjects.GameObject[] = [];
  private items!: Phaser.Physics.Arcade.Group;
  /** 아이템 전용 난수: 적 생성 난수와 분리해 기존 시드의 적 등장이 그대로 재현되게 함 */
  private itemRng!: Phaser.Math.RandomDataGenerator;
  private shieldUntil = 0; // 용의 수호막 끝나는 시각(elapsed 기준). 0 = 없음
  /** 드롭 천장(물약·자석이 오래 안 나오는 상황 방지) */
  private dropState: DropState = newDropState();
  /** 전투 중 주운 골드(단계 배율 전) */
  private coinGold = 0;
  /** 첫 판 자석 확정(기능 배우기)을 아직 줘야 하는지 */
  private firstMagnetPending = false;
  private gemMergeAt = 0;
  private sigWasReady = true;
  private sigGlow!: Phaser.GameObjects.Arc;
  private waveText!: Phaser.GameObjects.Text;
  private shieldFx!: Phaser.GameObjects.Arc;
  /** 아이템 기록(밸런스 확인용): 드롭·획득 개수 */
  itemLog = { drop: {} as Record<string, number>, pick: {} as Record<string, number>, shieldBlocks: 0 };
  private upgradeLevels = new Map<string, number>();
  private basicEverOffered = false;
  private invincibleUntil = 0;
  /** 광고 부활(2026-11-26): 판당 1회 */
  private revived = false;
  private reviveBusy = false;
  private invulnerable = false; // 클리어 연출 중 무적
  private elapsed = 0; // 판 시작 후 지난 시간(ms). 카드 고르는 동안은 멈춘다.
  private timeScale = 1; // 보스 처치 순간 0.35배 슬로모션
  private kills = 0;
  private normalKills = 0;
  private eliteKills = 0;
  /** 보물 더미 카드 골드: 전투 중 임시 기록, 끝날 때 정산(v1.1) */
  private treasureGold = 0;
  /** 이번 판 고유 번호: 같은 판 보상을 두 번 주지 않기 위함 */
  private runId = '';
  private settled = false;
  /** 연구소 생명력 강화로 늘어난 최대 HP. 35% 피해 상한 계산에서는 뺀다(v1.1 3번) */
  private permHpBonus = 0;
  /** 이번 판에 출격한 드래곤(전투 중에는 바뀌지 않음) */
  dragon: DragonDef = DRAGONS.red;
  private traitMult = 1;
  /** 영웅·전설 장비 추가 능력: 흡혈(기본 공격 피해 비율)·가시(받은 피해 되돌림) */
  private gear = { lifesteal: 0, thorns: 0, giant: 0, guardSec: 0, extraCards: 0 };
  /** 신화 갑주(gear.guardSec): 다음 피해를 막을 수 있는 시각(elapsed). 막은 뒤부터 다시 셈 */
  guardReadyAt = 0;
  private gearHealUsed = 0; // 흡혈: 이번 1초 동안 회복한 양(최대 HP 비율, 상한 1%)
  private gearHealAt = 0;
  private runRewards: Reward[] = [];
  private difficulty: Difficulty = 'easy';
  /** 드래곤 전용 액티브(v1.2 3장) */
  private signature!: Signature;
  private sigBtn!: Phaser.GameObjects.Arc;
  private sigIcon!: Phaser.GameObjects.Image | Phaser.GameObjects.Text;
  private sigText!: Phaser.GameObjects.Text;
  /** 장착형 특수 스킬(v1.2 9장) — 시간형 효과 상태 */
  /** 룬 효과(v1.2: 옛 장착형 특수 스킬 → 항상 적용되는 능력치형). 전투 중 조건형만 여기서 씀 */
  private runes!: RuneEffects;
  private specialText!: Phaser.GameObjects.Text;
  private pauseLayer: Phaser.GameObjects.GameObject[] = [];
  private mode: Mode = 'play';
  private facing = new Phaser.Math.Vector2(0, -1);
  private skills!: Skills;
  private newSkills!: NewSkills;
  private basic!: BasicAttack;
  private hudIcons: Phaser.GameObjects.GameObject[] = [];
  private hudIconSig = '';
  /** 연출(보이기만): 드래곤 그림 층·발사·적중·처치·레벨업 */
  private fx!: BattleFx;
  /** 드래곤 그림 층: 물리 몸체(this.player)를 따라다니는 탑다운 그림. 반동·피격 색은 여기에만 → 판정·좌표는 그대로 */
  private skin!: Phaser.GameObjects.Image;
  private skinScale = 1;
  /** 그림 층 방향(표시만, 관리자팀 12/21): 이동 방향을 0.13초 동안 부드럽게 따라감 + 꺾을 때 기울기. player.rotation(판정·발사 기준)은 그대로 */
  private skinRot = 0;
  private skinBank = 0;
  /** 드래곤 그림자(같은 그림을 검게, 진행 반대쪽 6px) — 챕터 1만 */
  private skinShadow: Phaser.GameObjects.Image | null = null;
  /** 1.0.8 공격 모션(그림 층만): 발사 뒤 앞으로 튀어나감 남은 시간·방향 */
  private lungeLeft = 0;
  private fireAng = -Math.PI / 2;
  /** 적 예고 중 뒤에서 커지는 빛(적마다 하나, 끝나면 숨김·죽으면 지움) */
  private windGlow = new Map<Enemy, Phaser.GameObjects.Image>();
  /** 스킨(2026-11-23 밤): 망토(드래곤 아래층, 함께 회전) · 발자국(움직인 거리마다 흔적) — 꾸미기 전용, 판정·능력치 없음 */
  private cape: Phaser.GameObjects.Image | null = null;
  private capeGlow: Phaser.GameObjects.Image | null = null;
  private capeScale = 1;
  private trailColors: [number, number] = [0xffffff, 0xffffff];
  private trailTex: string | null = null;
  private trailLast = { x: 0, y: 0 };
  private emberAt = 0;
  /** 첫 전투 안내(이동·자동 공격). 움직이거나 7초가 지나면 사라지고 다시 안 나옴 */
  private moveTip: Phaser.GameObjects.GameObject[] = [];
  /** 첫 전투 튜토리얼(1.0.5): 아직 안 보여 준 단계 · 띄울 대기열 · 화면 물체. 꺼져 있으면 null */
  private tut: { left: TutStep[]; queue: { step: TutStep; at?: { x: number; y: number } }[]; layer: Phaser.GameObjects.GameObject[] } | null = null;
  private basicTraits = NO_TRAITS;
  private hazards: Hazard[] = [];
  // ── 7단계 공통 패턴 ──
  private enemyShots: EnemyShot[] = [];
  private slowZones: { x: number; y: number; r: number; left: number; slow: number; g: Phaser.GameObjects.Arc | Phaser.GameObjects.Image | Phaser.GameObjects.Container; src?: Enemy }[] = [];
  private followFx: { obj: Phaser.GameObjects.Arc | Phaser.GameObjects.Image; target: Enemy; left: number }[] = [];
  private playerSlow = { until: 0, ratio: 0 };
  /** 21~30 끌어당김(닻·소용돌이)과 낙인(1.0.7) */
  /** g: 사슬 그림(ch1ShapeArt) 또는 예전 선 · 고리 */
  private pulls: { x: number; y: number; left: number; speed: number; g: Phaser.GameObjects.Graphics | Phaser.GameObjects.Image; src?: Enemy }[] = [];
  /** 1.0.8: 예고·장판을 낸 적(사라질 때 정리를 한 번만 걸려고) */
  private fxOwners = new WeakSet<Enemy>();
  private marks: { e: Enemy; left: number; r: number; damage: number; ring: Phaser.GameObjects.Arc }[] = [];
  /** 패턴 위치 전용 난수(적 생성 난수와 분리 — 1단계 시드 재현 보존) */
  private patternRng!: Phaser.Math.RandomDataGenerator;
  private currentChoices: Upgrade[] = [];
  /** 전투 로그: 공격 원천별 누적 피해(밸런스 검증용) */
  dmgLog: Record<string, number> = {};
  /** 챕터 2: 초과 피해까지 넣은 원래 피해(dmgLog는 실제로 깎은 체력만) */
  dmgRaw: Record<string, number> = {};
  /** 챕터 2: 출처별 [일반, 엘리트, 보스] 실제 피해(결과 화면 상세) */
  dmgRank: Record<string, [number, number, number]> = {};

  private logRank(tag: string, e: Enemy, v: number): void {
    const r = e.def.rank === 'normal' ? 0 : e.def.rank === 'boss' ? 2 : 1;
    (this.dmgRank[tag] ??= [0, 0, 0])[r] += v;
  }
  /** 보스에게 준 피해(출처별) + 사슬 취약으로 늘어난 몫(chain-vuln) — 측정용(1.0.5 보스전 분석), 개발 빌드에서만 쌓음 */
  bossDmgLog: Record<string, number> = {};
  /** 스테이지 이벤트 기록(기획서 17장): 테스트·밸런스 확인용 */
  stageLog: { name: string; at: number; data?: unknown }[] = [];

  // 화면 고정 UI
  private hud!: Phaser.GameObjects.Graphics;
  private timeText!: Phaser.GameObjects.Text;
  private hpShownHp = NaN;
  private hpShownMax = NaN;
  private hudSlowAt = -1e9; // 토스: 처치·HP·웨이브 글자 마지막 갱신 시각(drawHud)
  private killText!: Phaser.GameObjects.Text;
  private levelText!: Phaser.GameObjects.Text;
  private skillText!: Phaser.GameObjects.Text;
  private hpText!: Phaser.GameObjects.Text;
  private bossText!: Phaser.GameObjects.Text;
  private shieldText!: Phaser.GameObjects.Text;
  private eliteText!: Phaser.GameObjects.Text;
  private choiceLayer: Phaser.GameObjects.GameObject[] = [];
  private edgeArrows: { x: number; y: number; until: number; color: number }[] = [];

  // 터치 조이스틱
  private stickBase!: Phaser.GameObjects.Arc;
  private stickKnob!: Phaser.GameObjects.Arc;
  /** 이동 방향 표시(2026-11-23 제보: 드래그해도 어디로 가는지 잘 모르겠음) — 드래곤 앞 화살표 + 지나간 자리 발자국 */
  private moveArrow: Phaser.GameObjects.Triangle | null = null;
  private trailAt = 0;
  private stickPointerId: number | null = null;
  private stickVec = new Phaser.Math.Vector2();

  private forcedDragon?: DragonId;

  constructor() {
    super('game');
  }

  preload(): void {
    // 전투에서 쓰는 그림 중 없는 것만(로비 전용 큰 그림은 건너뜀 — 다시 도전할 때 내린 그림을 또 읽지 않게, artMemory.ts)
    // 1.0.6: create()와 같은 규칙으로 출격 드래곤을 정함(예전엔 보유하지 않은 드래곤 id가 오면 그 그림을 읽고 실제로는 선택 드래곤으로 출격 → 도형 그림)
    const did = this.battleDragonId();
    preloadBattleArt(this, did);
    preloadStageArt(this, this.stage.id); // 이 단계 바닥·적 그림(받은 것만, 그림 요청서 10)
    preloadSfx(this, BATTLE_SFX_FILES); // 전투 효과음(실제 실행 경로에서만 읽음 — 기획 13.2)
    preloadMusic(this, ['bgm-battle', 'bgm-boss']);
    preloadUlt(this, did); // 필살기 영상(받은 드래곤만)·공통 배경
    if (!this.textures.exists('fx-fault-crack')) this.load.image('fx-fault-crack', 'art/fx/fx-fault-crack.webp'); // 몹 등장 예고 바닥 금(비교표 ④)
    this.defense?.preload(this);
  }

  /** 이번 판에 출격하는 드래곤: 지정한 드래곤이 있고 보유(또는 개발 측정)면 그것, 아니면 선택 드래곤 */
  private battleDragonId(prog = Progress.load()): DragonId {
    return this.forcedDragon && (prog.dragons[this.forcedDragon]?.unlocked || this.anyDragon) ? this.forcedDragon : prog.selectedDragonId;
  }

  /** 개발 전용(측정 봇): 보유하지 않은 드래곤도 그대로 출격(저장은 건드리지 않음). 배포본에서는 무시 */
  private anyDragon = false;
  /** 행동력을 쓰지 않는 판(개발용 잠긴 난이도 시험) — 재도전·다음 단계도 무료 */
  private free = false;
  /** 결과 화면에서 입장은 한 번만(재도전·다음 단계 두 번 눌림·R 키 겹침으로 행동력이 두 번 빠지지 않게) */
  private entryGate = createEntryGate();
  /** 챕터 2 디펜스(src/dev/defense.ts). 출시 빌드도 로비 챕터 2 → 출전 편대로 들어옴 */
  defense: DefenseMode | null = null;

  init(data: { stageId?: number; seed?: number; dragonId?: DragonId; difficulty?: Difficulty; anyDragon?: boolean; free?: boolean; defense?: DefenseMode }): void {
    this.forcedDragon = data?.dragonId;
    this.defense = data?.defense ?? null; // 12/21 챕터 2 출시 범위: 로비 → 출전 편대 → 전투로 출시 빌드에도 들어옴
    this.anyDragon = (import.meta.env.DEV || import.meta.env.VITE_PERF === '1' || !!this.defense) && !!data?.anyDragon; // 측정 빌드(VITE_PERF)도 — 출시 빌드는 상수 false
    this.free = !!data?.free;
    this.entryGate = createEntryGate();
    this.difficulty = data?.difficulty ?? Progress.load().selectedDifficulty;
    this.stage = STAGES.find((s) => s.id === (data?.stageId ?? 1)) ?? STAGES[0];
    // 시드: 주소에 ?seed=123 이 있으면 그 값, 아니면 무작위. 같은 시드면 적 생성·위치가 똑같이 재현된다.
    const urlSeed = Number(new URLSearchParams(location.search).get('seed'));
    this.seed = data?.seed ?? (Number.isFinite(urlSeed) && urlSeed > 0 ? urlSeed : Math.floor(Math.random() * 1e9));
    // 앱인토스: 전투 중 서버 저장 올리기를 미룸(결과 화면·장면 종료 때 다시 허용). 다른 빌드에서는 아무 일도 안 함
    setBattleActive(true);
    this.events.once('shutdown', () => setBattleActive(false));
  }

  create(): void {
    // scene.restart() 때 필드가 이전 판 값을 들고 있으므로 전부 다시 초기화한다(완료 기준: 재도전 시 정상 초기화).
    this.rng = new Phaser.Math.RandomDataGenerator([String(this.seed)]);
    this.popPool = []; // 떠오르는 글자 모음(이전 판 것은 장면이 끝날 때 이미 지워짐)
    this.popLive = 0;
    this.piles.clear(); // 1.1.3 뼈 더미(재도전 때 지난 판 것)
    // 출격 드래곤 확인 → 연구소·드래곤 레벨·승급을 판 시작 때 한 번만 적용해 고정(전투 중에는 바뀌지 않음)
    const prog = Progress.load();
    const did = this.battleDragonId(prog);
    this.dragon = DRAGONS[did] ?? DRAGONS.red;
    // 드래곤(종·영구 레벨·승급) + 연구소 + 장비 + 장착형 특수 스킬. 장비·특수 스킬이 없으면 5·6단계와 같은 값.
    const built = loadout(prog, this.dragon.id);
    this.stats = built.stats;
    this.permHpBonus = built.permHpBonus;
    this.traitMult = built.traitMult;
    this.basicTraits = built.traits;
    this.runes = built.runes;
    this.gear = built.gear;
    this.gearHealUsed = 0;
    this.gearHealAt = 0;
    Enemy.slowBoost = 1 + this.runes.slow;
    this.runRewards = [];
    setBasicCard(this.dragon.basic, BASIC_TAGS[this.dragon.id]);
    this.hp = this.stats.maxHp;
    this.level = 1;
    this.xp = 0;
    this.pendingLevelUps = 0;
    this.choiceQueue = [];
    // 어려움: 단계별 설정(전장 크기·적 배율·엘리트/보스 수·기믹). 쉬움은 기존 그대로
    this.hard = stageRule(this.difficulty, this.stage.id); // 어려움·매우 어려움(2026-11-26)은 단계 표, 쉬움은 null
    // 전장 모양(2026-11-24): 단계마다 원형/정사각형 + 장애물(src/data/arenas.ts)
    this.arena = this.defense
      ? makeArena(WORLD_SIZE / 2, WORLD_SIZE / 2, this.defense.arenaR(this), ARENA_LAYOUTS.square)
      : makeArena(WORLD_SIZE / 2, WORLD_SIZE / 2, ARENA_R * (this.hard?.arenaSizeMultiplier ?? 1), arenaLayout(this.stage.id));
    this.dangerZones = [];
    this.bursts = [];
    this.burstStats = { spawned: 0, skipped: 0, maxActive: 0 };
    this.bossTexts = [];
    this.eliteNames = [];
    this.bossFrames = [];
    this.eliteIcons = [];
    this.bossBarBorn = new WeakMap();
    this.ownedLayer = [];
    this.itemRng = new Phaser.Math.RandomDataGenerator([`${this.seed}:items`]);
    this.shieldUntil = 0;
    this.guardReadyAt = 0;
    this.itemLog = { drop: {}, pick: {}, shieldBlocks: 0 };
    this.dropState = newDropState();
    this.coinGold = 0;
    this.firstMagnetPending = !tipSeen('first-magnet');
    this.gemMergeAt = 0;
    this.sigWasReady = true;
    this.upgradeLevels = new Map([['basic', 1]]);
    this.basicEverOffered = false;
    this.invincibleUntil = 0;
    this.invulnerable = false;
    this.revived = false;
    this.reviveBusy = false;
    this.elapsed = 0;
    this.timeScale = 1;
    this.kills = 0;
    this.normalKills = 0;
    this.eliteKills = 0;
    this.treasureGold = 0;
    this.runId = `${this.stage.id}-${this.seed}-${Date.now()}`;
    this.settled = false;
    this.pauseLayer = [];
    this.mode = 'play';
    this.facing.set(0, -1);
    this.hazards = [];
    this.banners = [];
    // 씬 인스턴스는 다시 쓰이므로 알림 줄도 비움(지난 판 알림이 새 판에 뜨지 않게)
    this.bannerQ = [];
    this.bannerAt = -1e9;
    this.crackLive = 0; // 1.0.8: 장면을 다시 쓸 때 예고 균열 수·적 예고 빛·공격 모션 초기화
    this.windGlow = new Map();
    this.lungeLeft = 0;
    this.enemyShots = [];
    this.slowZones = [];
    this.followFx = [];
    this.pulls = [];
    this.marks = [];
    this.playerSlow = { until: 0, ratio: 0 };
    this.patternRng = new Phaser.Math.RandomDataGenerator([`${this.seed}:pattern`]);
    Enemy.rng = () => this.patternRng.frac();
    this.currentChoices = [];
    this.choiceLayer = [];
    this.edgeArrows = [];
    this.dmgLog = {};
    this.dmgRaw = {};
    this.dmgRank = {};
    this.bossDmgLog = {};
    this.stageLog = [];
    this.stickPointerId = null;
    this.stickVec.set(0, 0);
    this.physics.resume();
    this.physics.world.timeScale = 1;
    this.tweens.timeScale = 1;
    this.time.paused = false;
    if (!this.textures.exists('dragon-red')) makeTextures(this);
    if (!this.textures.exists('gem-large')) makeGemTextures(this);
    releaseLobbyArt(this, this.dragon.id); // 전투에서 안 쓰는 로비 그림을 GPU에서 내림(돌아가면 로비가 다시 읽음)
    warmUltArt(this, this.dragon.id); // 필살기 그림 미리 올림(1.0.7 블룸·6종 — 첫 사용 튐 방지)

    this.drawArena();
    this.mapHazardsOff = false;
    this.hurtLog = { total: 0, aura: 0, trap: 0 };
    this.burstLog = [];
    this.hitLog = [];
    this.burstCut = 0;
    this.setupObstacleHazards(); // 단계 테마 장애물 기믹(동상 고드름 등)
    this.physics.world.setBounds(0, 0, WORLD_SIZE, WORLD_SIZE);
    this.cameras.main.setBounds(0, 0, WORLD_SIZE, WORLD_SIZE);

    this.player = this.physics.add.image(this.arena.x, this.arena.y + ARENA_R * 0.4, `dragon-${this.dragon.id}`).setDepth(10);
    this.player.setCircle(18, 14, 18);
    // 8단계 D: 기획자 탑다운 그림(top-<id>)이 있으면 그 그림을 보이고 물리 몸체(충돌 범위 그대로)는 숨긴다
    this.fx = new BattleFx(this);
    this.dmgNums = new DamageNumbers(this); // 1.0.10 데미지 숫자(BitmapText 풀)
    this.hitBars = new HitBars(this); // 1.1.3 일반 몹 머리 위 체력바(풀 30개)
    BattleFx.quality = 1; // 판마다 보통 품질로 시작(아래 perfWatch가 필요하면 낮춤)
    this.perf = { last: 0, frames: 0, from: 0, slow: 0, fast: 0, drops: 0 };
    // 맵 테마 공격 효과(B안, src/data/attackThemes.ts): 그림이 있으면 바닥 효과·탄 그림, 없으면 색만
    this.atk = attackTheme(this.stage.id);
    const decal = `atk-s${((this.stage.id - 1) % 20) + 1}`;
    this.atkDecal = this.textures.exists(decal) ? decal : null;
    this.atkShot = this.textures.exists(`shot-${this.atk.shot}`) ? `shot-${this.atk.shot}` : null;
    this.atkStamps = 0;
    const topKey = `top-${this.dragon.id}`;
    if (this.textures.exists(topKey)) {
      this.player.setVisible(false);
      this.skin = this.add.image(this.player.x, this.player.y, topKey).setDepth(10).setDisplaySize(SKIN_SIZE, SKIN_SIZE);
    } else {
      this.skin = this.player; // 그림이 없으면 예전 도형 그림 그대로
      // 1.0.6(앱인토스 점검): 그림이 아직 안 읽혔으면(느린 망·읽기 실패·다른 드래곤으로 미리 읽음) 지금 읽어서 읽히는 즉시 바꿔 낀다
      const file = ART_FILES[topKey];
      if (file) {
        this.load.once(`filecomplete-image-${topKey}`, () => {
          if (!this.scene.isActive() || this.skin !== this.player || !this.textures.exists(topKey)) return;
          this.player.setVisible(false);
          this.skin = this.add.image(this.player.x, this.player.y, topKey).setDepth(10).setDisplaySize(SKIN_SIZE, SKIN_SIZE).setVisible(this.mode !== 'ult');
          this.skinScale = this.skin.scaleX;
        });
        this.load.image(topKey, `art/${file}`);
        this.load.start();
      }
    }
    this.skinScale = this.skin.scaleX;
    this.skinRot = 0;
    this.skinBank = 0;
    this.skinShadow = null;
    if (this.skin !== this.player && !this.defense) {
      this.skinShadow = this.add.image(this.skin.x, this.skin.y, this.skin.texture.key).setTint(0x000000).setAlpha(0.28).setDepth(9.8).setDisplaySize(SKIN_SIZE, SKIN_SIZE);
    }
    {
      const sk = Progress.load().skins;
      makeSkinTextures(this, false);
      this.cape = sk.cape ? this.add.image(this.player.x, this.player.y, capeKey(sk.cape)).setDepth(9.9).setDisplaySize(SKIN_SIZE * 0.92, SKIN_SIZE * 0.92) : null;
      this.capeGlow = null;
      if (this.cape) {
        // 유료 스킨답게(2026-11-25 제작자): 시작할 때 망토가 펼쳐지며 빛 고리, 전투 중 은은한 빛이 숨 쉬듯
        this.capeScale = this.cape.scaleX;
        this.capeGlow = this.add.image(this.cape.x, this.cape.y, this.cape.texture.key).setDepth(9.89).setScale(this.capeScale * 1.12).setBlendMode(Phaser.BlendModes.ADD).setAlpha(0.3);
        this.cape.setScale(this.capeScale, this.capeScale * 0.15);
        this.tweens.add({ targets: this.cape, scaleY: this.capeScale, duration: 650, delay: 150, ease: 'Back.Out' });
        this.time.delayedCall(150, () => playSfx(this, 'sfx-cape-unfurl'));
        const [c1, c2] = skinDef(sk.cape)?.colors ?? [0xffffff, 0xffffff];
        const ring = this.add.circle(this.player.x, this.player.y, 30, c2, 0).setStrokeStyle(5, c2, 1).setDepth(11).setBlendMode(Phaser.BlendModes.ADD);
        this.tweens.add({ targets: ring, scale: 3.4, alpha: 0, duration: 700, delay: 200, ease: 'Quad.Out', onComplete: () => ring.destroy() });
        for (let i = 0; i < 14; i++) {
          const a = (i / 14) * Math.PI * 2;
          const sp = this.add.circle(this.player.x, this.player.y, 4, i % 2 ? c1 : c2, 1).setDepth(11).setBlendMode(Phaser.BlendModes.ADD);
          this.tweens.add({ targets: sp, x: this.player.x + Math.cos(a) * 90, y: this.player.y + Math.sin(a) * 90, alpha: 0, duration: 700, delay: 200, ease: 'Quad.Out', onComplete: () => sp.destroy() });
        }
      }
      this.trailTex = sk.trail ? trailKey(sk.trail) : null;
      this.trailColors = skinDef(sk.trail)?.colors ?? [0xffffff, 0xffffff];
      this.trailLast = { x: this.player.x, y: this.player.y };
    }
    this.cameras.main.startFollow(this.player, true, 0.15, 0.15);

    this.enemies = this.physics.add.group();
    this.gems = this.physics.add.group();
    this.physics.add.collider(this.enemies, this.enemies);
    this.holdWalk();
    this.physics.add.overlap(this.player, this.enemies, (_p, en) => {
      const e = en as Enemy;
      if (e.pileLeft > 0) return; // 1.1.3 뼈 더미는 몸박치기 없음
      const hp0 = this.hp;
      this.damagePlayer(e.def.contactDamage * (e.dashing ? 1.5 : 1) * e.damageMult, e);
      // 1.0.8: 부딪혀 피해가 들어간 순간 적이 앞으로 무는 모션 + 맞은 자리 파편(보기만)
      if (this.hp < hp0 && e.active) {
        const a = Math.atan2(this.player.y - e.y, this.player.x - e.x);
        e.kick = { ang: a, dist: 9, left: 140, ms: 140 };
        const mx = this.player.x - Math.cos(a) * 20;
        const my = this.player.y - Math.sin(a) * 20;
        this.fx.burst(mx, my, this.atk.fx, 6, 26, 12);
      }
    });
    this.physics.add.overlap(this.player, this.gems, (_p, g) => this.collectGem(g as Phaser.Physics.Arcade.Image));
    this.items = this.physics.add.group();
    this.physics.add.overlap(this.player, this.items, (_p, it) => this.pickItem(it as Phaser.Physics.Arcade.Image));
    this.shieldFx = this.add.circle(0, 0, 44, 0x9be7ff, 0.15).setStrokeStyle(4, 0x9be7ff, 0.9).setDepth(11).setVisible(false);

    const kb = this.input.keyboard!;
    this.keys = kb.addKeys('up,down,left,right,w,a,s,d') as typeof this.keys;
    kb.on('keydown', (ev: KeyboardEvent) => {
      const n = Number(ev.key);
      if (this.mode === 'choose' && n >= 1 && n <= 3) this.pickChoice(n - 1);
      if (this.mode === 'result' && (ev.key === 'r' || ev.key === 'R')) this.retry();
      if (ev.key === 'Escape' || ev.key === 'p' || ev.key === 'P') {
        if (this.mode === 'play') this.openPause();
        else if (this.mode === 'paused') this.closePause();
      }
    });

    const host: CombatHost = {
      pierceStop: (e) => !!this.defense?.pierceStop?.(e, this.player.x, this.player.y),
      sweep: () => !!this.defense, // 챕터 2 판에서만 선분 판정(12/24)
      scene: this,
      player: this.player,
      facing: this.facing,
      stats: this.stats,
      enemies: () => this.enemies.getChildren() as Enemy[],
      level: (id) => this.upgradeLevels.get(id) ?? 0,
      hit: (e, spec) => this.hitEnemy(e, spec),
      kill: (e, tag) => {
        if (!e.active || this.mode !== 'play') return;
        this.dmgLog[tag] = (this.dmgLog[tag] ?? 0) + Math.max(0, e.hp);
        if (this.defense) this.logRank(tag, e, Math.max(0, e.hp));
        const colors = PALETTE[this.dragon.id];
        this.fx.hit(e.x, e.y, false, colors);
        e.lastHitColors = colors;
        if (e.hurt(e.hp + 1, colors?.[colors.length - 1])) this.killEnemy(e, tag);
      },
      fx: this.fx,
      onFire: (angle) => this.onFire(angle),
      onSkill: () => this.onSkillCast(),
      blocked: (x, y) => outsideArena(this.arena, x, y, 0) || hitsObstacle(this.arena, x, y, 0),
      arena: this.arena,
      outside: (x, y, margin) => outsideArena(this.arena, x, y, margin),
      invuln: (ms) => (this.invincibleUntil = Math.max(this.invincibleUntil, this.time.now + ms)),
      element: this.dragon.element,
      eraseShot: (x, y, r) => {
        const i = this.enemyShots.findIndex((s) => Math.hypot(s.img.x - x, s.img.y - y) < r + s.r);
        if (i < 0) return false;
        this.enemyShots[i].img.destroy();
        this.enemyShots.splice(i, 1);
        return true;
      },
      heal: (pct) => {
        // 챕터 2: 메인 드래곤 회복도 성벽으로(12/22 B안 — 회복 연결이 비어 있던 오류)
        if (this.defense?.healWall) return this.defense.healWall(pct);
        const amount = Math.min(this.stats.maxHp - this.hp, this.stats.maxHp * pct);
        if (amount <= 0) return 0;
        this.hp += amount;
        this.popText(this.player.x, this.player.y - 50, `+${shownPower(amount)}`, '#fff3c4');
        return amount;
      },
    };
    this.basic = new BasicAttack(host, this.dragon.basic, this.basicTraits, built.perm);
    this.skills = new Skills(host);
    this.newSkills = new NewSkills(host);
    if (this.runes.echo > 0) this.skills.echo = this.runes.echo;
    // 전용 스킬 성장 단계: 드래곤 영구 레벨 10·20·30(2026-11-21)
    this.signature = new Signature(host, this.dragon.id, built.signatureCdMult, () => this.basic.singleTargetDps(), (pct) => host.heal?.(pct), sigTier(built.own.level));
    this.signature.ultBossPct = ultBossPct(this.stage.id); // 1.0.9 필살기 보스 1회 약 10%

    this.createHud();
    this.createJoystick();
    prewarmUltVideo(this, this.dragon.id); // 앱인토스만: 필살기 영상을 미리 열어 첫 컷신 튐을 없앰(다른 빌드는 아무 일도 안 함)

    this.director = new StageDirector(
      {
        rng: this.rng,
        playerPos: () => new Phaser.Math.Vector2(this.player.x, this.player.y),
        arena: this.arena,
        spawn: (kind, x, y, hpMult) => this.spawnEnemy(kind, x, y, hpMult),
        enemyCount: () => this.enemies.countActive(),
        warnSpawn: (x, y, ms, color) => this.warnSpawn(x, y, ms, color),
        banner: (t, c) => this.banner(t, c),
        alert: (kind) => this.arrivalAlert(kind),
        darken: (ms) => this.darken(ms),
        emit: (name, data) => {
          this.stageLog.push({ name, at: Math.round(this.elapsed), data });
          if (name === 'boss:warning') playMusic(this, 'bgm-boss'); // 보스 경고부터 보스전 곡
          // 없던 순간 소리(2026-11-26): 엘리트·보스 경고 뿔피리, 보스 등장 포효, 출격
          if (name === 'elite:warning' || name === 'boss:warning') {
            playSfx(this, 'sfx-warn');
            this.tutAsk('warn');
          }
          else if (name === 'boss:spawn') playSfx(this, 'sfx-boss-appear');
          else if (name === 'stage:start') this.time.delayedCall(300, () => playSfx(this, 'sfx-battle-start'));
        },
        fail: (reason) => this.fail(reason),
        enemyAction: (e, act) => this.doEnemyAction(e, act),
        sfx: (key) => playSfx(this, key),
        aura: (e, color) => {
          // 강화·광폭화 오라: 적을 따라다니며 숨 쉬는 붉은 고리(공격 예고와 다른 모양 — 채움 없이 테두리만)
          // 그림(요청서 6 ⑤): 보스 광폭화 = aura-enrage(불꽃 고리), 엘리트 강화 = aura-elite(얇은 붉은 고리). 없으면 도형
          const key = color === 0xff1744 ? 'aura-enrage' : 'aura-elite';
          const ring = this.textures.exists(key)
            ? this.add.image(e.x, e.y, key).setDisplaySize((e.def.radius + 18) * 2.5, (e.def.radius + 18) * 2.5).setDepth(7)
            : this.add.circle(e.x, e.y, e.def.radius + 18).setStrokeStyle(6, color, 0.85).setDepth(7);
          this.tweens.add({ targets: ring, scale: ring.scale * 1.15, alpha: 0.4, duration: 450, yoyo: true, repeat: -1 });
          this.followFx.push({ obj: ring, target: e, left: Infinity });
        },
      },
      this.stage,
      this.hard ? { hp: this.hard.enemyHpMultiplier, damage: this.hard.enemyDamageMultiplier } : DIFFICULTY_MULT[this.difficulty],
      this.hard,
      BOSS_ESCORT.count[this.difficulty] ?? 0, // 보스 호위 엘리트(2026-11-25): 쉬움 1 · 어려움 2 · 매우 어려움 3
    );
    // 21~30 잡몹 새 움직임 패턴(1.0.7): 시드 고정 따로(1~20 생성 순서에 영향 없게)
    const swarmRng = new Phaser.Math.RandomDataGenerator([`${this.seed}-swarm`]);
    this.swarms = this.stage.id > 20 ? new S2Swarms({
      scene: this,
      stageId: this.stage.id,
      player: () => this.player,
      enemyCount: () => this.enemies.countActive(),
      bossActive: () => !!this.director.boss,
      bossAdds: () => (this.hard ? S2_BOSS_EASE.adds : 1),
      spawn: (kind, x, y, hpMult) => this.spawnEnemy(kind, x, y, hpMult),
      hpMult: () => this.director.hpMult,
      dmgMult: () => this.director.normalDmg,
      normalKinds: () => (this.stage.spawnTable ?? []).filter((t) => this.elapsed >= t.fromMs).map((t) => t.kind),
      rng: () => swarmRng.frac(),
      view: () => this.cameras.main.worldView,
    }) : null;
    this.events.on(Phaser.Scenes.Events.POST_UPDATE, this.clampAfterPhysics);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.events.off(Phaser.Scenes.Events.POST_UPDATE, this.clampAfterPhysics));
    playMusic(this, 'bgm-battle');
    this.moveTip = [];
    this.tut = null;
    if (!this.hard && tutorialDue(Progress.load(), this.difficulty, this.stage.id)) {
      this.tut = { left: [...TUT_STEPS], queue: [{ step: 'move' }, { step: 'attack' }], layer: [] };
    } else if (!tipSeen('battle-move')) this.showMoveTip();
    // 맵 기믹은 안내하지 않는다(제작자 2026-11-25: "말 안 해야 더 재밌어")
    // 어려움 기믹 설명 줄은 뺌(제작자 2026-11-25: 큰 글씨로 알려줄 필요 없음 — 맵 기믹 안내를 뺀 것과 같은 이유)
    this.banner(this.hard ? (this.difficulty === 'extreme' ? `매우 어려움 ${this.stage.id}단계 — ${this.hard.title}` : `어려움 ${this.stage.id}단계 — ${this.hard.title}`) : `${this.stage.id}단계 — ${this.stage.name}${this.difficulty === 'easy' ? '' : ` (${DIFFICULTY_LABEL[this.difficulty]})`}`, this.hard ? (this.difficulty === 'extreme' ? '#d59bff' : '#ff8a80') : '#e0e0e0');
    // 매우 어려움 전용 규칙 안내(2026-11-27): 처치 시 작은 폭발
    if (this.hard?.specialMechanic.deathBurst) this.time.delayedCall(2200, () => this.banner('쓰러진 적이 작게 폭발해요!\n빨간 원을 피하세요', '#ff8fb0'));
    // 어려움: 전투 시작 직후 스킬 카드 3번 고르기(시간 정지, 경험치 추가 없음)
    if (this.hard) {
      for (let k = 0; k < this.hard.startingSkillChoices; k++) this.choiceQueue.push('start');
      this.openNext();
    }
    this.defense?.setup(this);
  }

  /** 투기장: 단계마다 원형/정사각형 + 장애물(src/data/arenas.ts). 챕터마다 바닥·벽 색(7단계 5개 챕터 테마). 1단계 잿빛 숲은 기존 그대로 */
  private drawArena(): void {
    const first = this.children.list.length;
    this.drawArenaShapes();
    if (import.meta.env.VITE_PLATFORM !== 'toss') return;
    // 2026-12-06(토스 안드로이드 렉): 전장 바깥 어둠·가장자리(또는 벽)는 움직이지 않는데 Graphics라 매 프레임 다시 그렸음
    // (25단계 측정: 명령 3,107개, 전투 CPU의 Graphics 그리기 24% 중 대부분) → 두 Graphics를 합쳐 그림 한 장으로 굳힘(0.35배 해상도, 약 3.8MB)
    const made = this.children.list.slice(first).filter((o): o is Phaser.GameObjects.Graphics => o instanceof Phaser.GameObjects.Graphics);
    const [dark, edge] = made;
    if (!dark || !edge) return;
    dark.commandBuffer.push(...edge.commandBuffer);
    edge.destroy();
    this.bakeStatic(dark, 0, 0, WORLD_SIZE, WORLD_SIZE, this.textures.exists(`floor-s${this.stage.id}`) ? 0.35 : 0.5);
  }

  /** 토스: 움직이지 않는 Graphics를 그림 한 장으로 굳혀 같은 자리·같은 순서에 둔다(전투가 끝나면 그림도 지움) */
  private bakeStatic(g: Phaser.GameObjects.Graphics, x0: number, y0: number, w: number, h: number, scale = 1): void {
    const key = `baked-${++GameScene.bakeSeq}`;
    const depth = g.depth;
    g.setScale(scale).setPosition(-x0 * scale, -y0 * scale);
    g.generateTexture(key, Math.ceil(w * scale), Math.ceil(h * scale));
    const img = this.add.image(x0, y0, key).setOrigin(0).setDisplaySize(w, h).setDepth(depth);
    this.children.remove(img);
    this.children.replace(g, img);
    g.destroy();
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.textures.exists(key) && this.textures.remove(key));
  }
  private static bakeSeq = 0;

  private drawArenaShapes(): void {
    const { x, y, r } = this.arena;
    const ch = chapterOf(this.stage.id);
    const square = this.arena.shape === 'square';
    this.add.rectangle(0, 0, WORLD_SIZE, WORLD_SIZE, 0x0d0f14).setOrigin(0);
    // 1단계 챕터(잿빛 숲)는 기획자 바닥 그림(이음새 없는 512 무늬)이 있으면 그것으로
    // 단계별 바닥(그림 요청서 10 ②)이 있으면 그것, 없으면 챕터 바닥
    const stageFloor = `floor-s${this.stage.id}`;
    const floorKey = this.textures.exists(stageFloor) ? stageFloor : ch.id === 1 ? (this.textures.exists('floor-ash') ? 'floor-ash' : 'ground') : `ground-${ch.id}`;
    const floor = this.add.tileSprite(0, 0, WORLD_SIZE, WORLD_SIZE, floorKey).setOrigin(0);
    if (floorKey === 'floor-ash' || floorKey === stageFloor) floor.setTileScale(0.5).setTint(0x9a9aa8); // 캐릭터가 잘 보이게 조금 어둡게
    // 1.1.3: 바닥 setMask 지움 — Phaser 4 WebGL은 지원 안 해 매 판 경고만 내고 마스크용 Graphics가 장면에 안 붙어 판마다 남았음(바깥은 아래 어둠이 덮음)
    // 벽 바깥은 어둠으로 덮는다(위 마스크가 Phaser 4에서 바닥을 자르지 못해 바깥에도 바닥이 보였음 — 2026-11-24, 전장 모양이 또렷하게)
    const dark = this.add.graphics().fillStyle(0x0d0f14, 1);
    if (square) {
      const W = WORLD_SIZE;
      dark.fillRect(0, 0, W, y - r).fillRect(0, y + r, W, W - y - r).fillRect(0, y - r, x - r, r * 2).fillRect(x + r, y - r, W - x - r, r * 2);
    } else dark.lineStyle(WORLD_SIZE * 1.5, 0x0d0f14, 1).strokeCircle(x, y, r + WORLD_SIZE * 0.75);
    const g = this.add.graphics();
    // 단계 바닥 그림이 있으면 도형 테두리·바닥 문양 대신 부드러운 가장자리(제작자 2026-11-25: 보라·파란 선, 도형 같은 테두리 없애기)
    if (floorKey === stageFloor) {
      this.drawSoftEdge(g, square);
      this.drawObstacles(ch);
      return;
    }
    if (square) {
      this.drawSquareWalls(g, ch);
      this.drawObstacles(ch);
      return;
    }
    g.lineStyle(4, ch.line, 0.35).strokeCircle(x, y, r * 0.35).strokeCircle(x, y, r * 0.7); // 바닥 문양
    g.lineStyle(40, ch.wall).strokeCircle(x, y, r + 20); // 벽
    g.lineStyle(6, 0x6d6e78).strokeCircle(x, y, r);
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      g.fillStyle(ch.stone).fillRect(x + Math.cos(a) * (r + 22) - 14, y + Math.sin(a) * (r + 22) - 14, 28, 28); // 벽 돌기둥
    }
    this.drawObstacles(ch);
  }

  /**
   * 부드러운 가장자리: 선·돌기둥 없이 전장 끝에서 안쪽으로 서서히 어두워짐(어디까지 갈 수 있는지만 보이게).
   * 이동 범위(판정)는 그대로 — clampToArena가 막는다.
   */
  private drawSoftEdge(g: Phaser.GameObjects.Graphics, square: boolean): void {
    const { x, y, r } = this.arena;
    const steps = 9;
    const band = 90;
    for (let i = 0; i < steps; i++) {
      const w = band / steps;
      const rr = r - w * (i + 0.5);
      const a = 0.55 * Math.pow(1 - i / steps, 1.6);
      g.lineStyle(w + 1, 0x05060a, a);
      if (square) g.strokeRect(x - rr, y - rr, rr * 2, rr * 2);
      else g.strokeCircle(x, y, rr);
    }
  }

  /** 정사각형 전장: 바닥 문양(사각 두 겹 + 대각선) · 두꺼운 돌벽 · 변마다 돌기둥 */
  private drawSquareWalls(g: Phaser.GameObjects.Graphics, ch: ReturnType<typeof chapterOf>): void {
    const { x, y, r } = this.arena;
    g.lineStyle(4, ch.line, 0.35).strokeRect(x - r * 0.35, y - r * 0.35, r * 0.7, r * 0.7).strokeRect(x - r * 0.7, y - r * 0.7, r * 1.4, r * 1.4);
    g.lineStyle(3, ch.line, 0.18).lineBetween(x - r * 0.7, y - r * 0.7, x + r * 0.7, y + r * 0.7).lineBetween(x + r * 0.7, y - r * 0.7, x - r * 0.7, y + r * 0.7);
    g.lineStyle(40, ch.wall).strokeRect(x - r - 20, y - r - 20, r * 2 + 40, r * 2 + 40); // 벽
    g.lineStyle(6, 0x6d6e78).strokeRect(x - r, y - r, r * 2, r * 2);
    const n = 6;
    for (let i = 0; i <= n; i++) {
      const t = -r - 22 + ((r + 22) * 2 * i) / n;
      for (const [px, py] of [[x + t, y - r - 22], [x + t, y + r + 22], [x - r - 22, y + t], [x + r + 22, y + t]]) g.fillStyle(ch.stone).fillRect(px - 14, py - 14, 28, 28); // 벽 돌기둥
    }
  }

  /**
   * 장애물: 기획자 그림(obstacle-pillar-챕터·obstacle-rock-챕터, docs/ART_REQUEST_9.md)이 있으면 그 그림, 없으면 챕터 색 돌 도형.
   * 그림은 장애물 판정 크기에 맞춰 늘린다(판정은 도형 그대로).
   */
  private drawObstacles(ch: ReturnType<typeof chapterOf>): void {
    for (const o of this.arena.obstacles ?? []) {
      // 단계 테마 그림(얼음 동상 등, obstacleThemes.ts)이 먼저, 없으면 챕터 그림, 그것도 없으면 도형
      const stageKey = `obstacle-${o.kind}-s${this.stage.id}`;
      const key = this.textures.exists(stageKey) ? stageKey : `obstacle-${o.kind}-${ch.id}`;
      if (o.kind === 'pillar') {
        if (this.textures.exists(key)) {
          // 그림 크기 = 판정 크기에 가깝게(예전 2.3배·위로 0.25 밀림 → 그림 윗부분을 캐릭터가 밟고 지나가는 것처럼 보임)
          this.add.image(o.x, o.y - o.r * 0.08, key).setDisplaySize(o.r * 2.1, o.r * 2.1);
          continue;
        }
        const g = this.add.graphics();
        g.fillStyle(0x000000, 0.35).fillEllipse(o.x + 10, o.y + 14, o.r * 2.2, o.r * 1.6); // 그림자
        g.fillStyle(COLOR.outline, 1).fillCircle(o.x, o.y, o.r + 4);
        g.fillStyle(ch.wall, 1).fillCircle(o.x, o.y, o.r);
        g.fillStyle(ch.stone, 1).fillCircle(o.x, o.y - o.r * 0.18, o.r * 0.82); // 윗면
        g.fillStyle(0xffffff, 0.12).fillCircle(o.x - o.r * 0.25, o.y - o.r * 0.4, o.r * 0.35);
        g.lineStyle(4, ch.line, 0.55).strokeCircle(o.x, o.y - o.r * 0.18, o.r * 0.55); // 문양
        const pad = o.r * 1.2 + 18; // 그림자(오른쪽 아래로 10·14 밀림)까지
        if (import.meta.env.VITE_PLATFORM === 'toss') this.bakeStatic(g, o.x - pad, o.y - pad, pad * 2, pad * 2);
      } else {
        if (this.textures.exists(key)) {
          // 그림은 가로로 긴 바위 한 장 — 세로 바위는 90° 돌려 쓴다
          const tall = o.h > o.w;
          this.add.image(o.x, o.y, key).setRotation(tall ? Math.PI / 2 : 0).setDisplaySize((tall ? o.h : o.w) + 8, (tall ? o.w : o.h) + 8);
          continue;
        }
        const g = this.add.graphics();
        const [l, t, w, h] = [o.x - o.w / 2, o.y - o.h / 2, o.w, o.h];
        g.fillStyle(0x000000, 0.35).fillRoundedRect(l + 10, t + 14, w, h, 18); // 그림자
        g.fillStyle(COLOR.outline, 1).fillRoundedRect(l - 4, t - 4, w + 8, h + 8, 20);
        g.fillStyle(ch.wall, 1).fillRoundedRect(l, t, w, h, 16);
        g.fillStyle(ch.stone, 1).fillRoundedRect(l + 6, t + 4, w - 12, h - 16, 12); // 윗면
        g.fillStyle(0xffffff, 0.1).fillRoundedRect(l + 12, t + 10, (w - 24) * 0.5, Math.min(18, h * 0.2), 8);
        g.lineStyle(3, ch.line, 0.45);
        if (w > h) g.lineBetween(l + w * 0.3, t + h * 0.25, l + w * 0.45, t + h * 0.7).lineBetween(l + w * 0.65, t + h * 0.2, l + w * 0.75, t + h * 0.6); // 금
        else g.lineBetween(l + w * 0.25, t + h * 0.3, l + w * 0.7, t + h * 0.45).lineBetween(l + w * 0.2, t + h * 0.65, l + w * 0.6, t + h * 0.75);
        if (import.meta.env.VITE_PLATFORM === 'toss') this.bakeStatic(g, l - 8, t - 8, w + 26, h + 30);
      }
    }
  }

  private spawnEnemy(kind: EnemyKind, x: number, y: number, hpMult: number): Enemy {
    ({ x, y } = clampToArena(this.arena, x, y, ENEMIES[kind]?.radius ?? 20)); // 장애물·벽 안에서 나오지 않게
    const e = new Enemy(this, x, y, kind, hpMult);
    this.enemies.add(e);
    return e;
  }

  // ───────────────────────── UI ─────────────────────────

  private createHud(): void {
    this.hud = this.add.graphics().setScrollFactor(0).setDepth(UI_DEPTH);
    const style = { fontFamily: 'sans-serif', fontSize: '34px', color: '#ffffff', stroke: '#000000', strokeThickness: 5 };
    // 8단계 UI: 로비와 같은 글꼴·외곽선. 시간은 가운데 알약, HP는 하트 아이콘 + 굵은 테두리 막대
    this.hudIcons = [];
    this.hudIconSig = '';
    this.timeText = ktext(this, 360, 104, '00:00', 30, COLOR.text, true, true).setOrigin(0.5).setScrollFactor(0).setDepth(UI_DEPTH + 1);
    this.killText = ktext(this, 690, 40, '처치 0', TYPE.caption, COLOR.text, true, true).setOrigin(1, 0.5).setScrollFactor(0).setDepth(UI_DEPTH);
    this.levelText = ktext(this, 34, 105, 'Lv.1', TYPE.caption, COLOR.gold, true, true).setOrigin(0, 0.5).setScrollFactor(0).setDepth(UI_DEPTH);
    this.hpText = ktext(this, 222, 41, '', 18, COLOR.text, true, true).setOrigin(0.5).setScrollFactor(0).setDepth(UI_DEPTH + 1);
    this.hpShownHp = NaN; // 다시 시작하면 글자도 새로
    if (this.textures.exists('ic-heart')) this.heartIcon = this.add.image(40, 41, 'ic-heart').setDisplaySize(46, 46).setScrollFactor(0).setDepth(UI_DEPTH + 1);
    this.skillText = this.add.text(110, 62, '', { ...style, fontSize: '22px', lineSpacing: 6 }).setScrollFactor(0).setDepth(UI_DEPTH).setVisible(false);
    this.bossText = this.add.text(360, 234, '', { ...style, fontSize: '24px', align: 'center' }).setOrigin(0.5, 1).setScrollFactor(0).setDepth(UI_DEPTH + 1);
    this.eliteText = this.add.text(360, 280, '', { ...style, fontSize: '20px', align: 'center' }).setOrigin(0.5, 1).setScrollFactor(0).setDepth(UI_DEPTH + 1);
    this.shieldText = this.add.text(360, 176, '', { ...style, fontSize: '22px', color: '#9be7ff' }).setOrigin(0.5, 0).setScrollFactor(0).setDepth(UI_DEPTH);
    // 웨이브 진행(2026-11-20): 목표를 채우면 다음 단계가 앞당겨진다
    this.waveText = ktext(this, 360, 150, '', TYPE.tiny, COLOR.gold, true, true).setOrigin(0.5).setScrollFactor(0).setDepth(UI_DEPTH + 1);
    // 일시정지 버튼(휴대폰용). PC는 ESC·P 키.
    const pause = this.add.circle(670, 140, 32, 0x2b2442, 0.92).setStrokeStyle(5, COLOR.outline, 1).setScrollFactor(0).setDepth(UI_DEPTH + 2);
    this.add.circle(670, 140, 27).setStrokeStyle(3, 0x4b4170, 1).setScrollFactor(0).setDepth(UI_DEPTH + 2);
    ktext(this, 670, 140, 'II', 26, COLOR.text, true, true).setOrigin(0.5).setScrollFactor(0).setDepth(UI_DEPTH + 3);
    pause.setInteractive({ useHandCursor: true }).on('pointerdown', () => this.openPause());
    // 드래곤 전용 액티브 버튼(화면 위쪽, 일반 액티브 6슬롯과 별개). PC는 스페이스·Q.
    const sx = 560;
    const sy = 140;
    // 준비 완료 빛(2026-11-20): 쓸 수 있을 때 버튼 둘레가 숨 쉬듯 빛난다
    this.sigGlow = this.add.circle(sx, sy, 46).setStrokeStyle(8, this.signature.def.color, 0.85).setScrollFactor(0).setDepth(UI_DEPTH + 1);
    this.tweens.add({ targets: this.sigGlow, scale: 1.22, alpha: 0.25, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    this.sigBtn = this.add.circle(sx, sy, 40, 0x000000, 0.6).setStrokeStyle(4, this.signature.def.color, 1).setScrollFactor(0).setDepth(UI_DEPTH + 2);
    // 전용 스킬 아이콘 그림(요청서 6 ①)이 있으면 그림, 없으면 이모지
    const sigKey = `sig-${this.dragon.id}`;
    this.sigIcon = (this.textures.exists(sigKey)
      ? this.add.image(sx, sy, sigKey).setDisplaySize(66, 66)
      : this.add.text(sx, sy - 4, this.signature.def.icon, { fontFamily: 'sans-serif', fontSize: '34px' }).setOrigin(0.5)
    ).setScrollFactor(0).setDepth(UI_DEPTH + 3);
    this.sigText = this.add.text(sx, sy + 52, '', { ...style, fontSize: '18px', strokeThickness: 4 }).setOrigin(0.5, 0).setScrollFactor(0).setDepth(UI_DEPTH + 3);
    this.sigBtn.setInteractive({ useHandCursor: true }).on('pointerdown', (_p: Phaser.Input.Pointer, _x: number, _y: number, ev: Phaser.Types.Input.EventData) => {
      ev.stopPropagation();
      this.castSignature();
    });
    this.input.keyboard?.on('keydown-SPACE', () => this.castSignature());
    this.input.keyboard?.on('keydown-Q', () => this.castSignature());
    this.specialText = this.add.text(30, 222, '', { ...style, fontSize: '20px', color: '#e1bee7', strokeThickness: 4 }).setScrollFactor(0).setDepth(UI_DEPTH);
  }

  /**
   * 필살기(2026-11-25, docs/ULTIMATE.md): 게임을 멈추고 3초 컷신 → 섬광 순간 다시 움직이며 피해·효과(signature.cast).
   * 컷신 동안은 물리·게임 시계·쿨타임이 모두 멈춘다(맞지 않음).
   */
  private castSignature(): void {
    if (this.mode !== 'play' || !this.signature.ready) return;
    this.mode = 'ult';
    this.physics.pause();
    this.time.paused = true;
    const cam = this.cameras.main;
    const from = { x: (this.player.x - cam.worldView.x) * cam.zoom, y: (this.player.y - cam.worldView.y) * cam.zoom };
    const wasVisible = this.skin.visible;
    this.skin.setVisible(false);
    const topKey = `top-${this.dragon.id}`;
    playUltCutscene(this, {
      chapter2: !!this.defense, // 설정을 안 골랐을 때 기본: 챕터 1 매번 · 챕터 2 처음만
      dragonId: this.dragon.id,
      name: this.signature.ultName,
      color: this.signature.def.color,
      dragonKey: this.textures.exists(topKey) ? topKey : `dragon-${this.dragon.id}`,
      from,
      onHit: () => {
        if (this.mode !== 'ult') return; // 컷신 중 판이 끝난 경우 등
        // 2026-11-28 제작자: "영상 끝나고 텀을 두고 써야" — 섬광 뒤 영상이 걷히는 0.35초 동안 게임은 멈춘 채로 두고, 그다음 피해·전장 연출
        // (게임 시계는 멈춰 있으므로 트윈 카운터로 잰다)
        this.tweens.addCounter({ from: 0, to: 1, duration: ULT_FX_GAP_MS, onComplete: () => this.ultLand(wasVisible) });
      },
      onDone: () => {},
    });
  }

  /** 필살기 착지: 게임 재개 + 피해 + 전장 연출 */
  private ultLand(wasVisible: boolean): void {
    if (this.mode !== 'ult') return;
    this.mode = 'play';
    this.physics.resume();
    this.time.paused = false;
    this.skin.setVisible(wasVisible);
    if (this.signature.cast()) {
      // 필살기 피해는 화면 전체 → 효과도 화면 전체(레드: Higgsfield 불의 파도 그림이 위→아래로 쓸고 지나감)
      // 신규 5종 중 드래곤 자리에서 퍼지는 연출(크리스탈·실바·포지)을 위해 화면 위 드래곤 위치를 넘김
      const cam = this.cameras.main;
      playUltSweep(this, this.dragon.id, this.signature.def.color, UI_DEPTH - 1, { x: (this.player.x - cam.worldView.x) * cam.zoom, y: (this.player.y - cam.worldView.y) * cam.zoom });
      const ss = SIGNATURE_SFX[this.dragon.id];
      if (ss) playSfx(this, ss);
      this.cameras.main.shake(260, 0.006);
      this.stageLog.push({ name: 'signature:cast', at: Math.round(this.elapsed) });
    }
  }

  /** 전투 중 공격력 배율: 암흑의 계약 룬(HP 50% 이하) */
  private attackMult(): number {
    let m = 1;
    if (this.runes.lowHpDamage > 0 && this.hp <= this.stats.maxHp * 0.5) m += this.runes.lowHpDamage; // 암흑의 계약 룬
    return m;
  }

  /** 챕터 2 디펜스: 드래곤 HP 대신 방어선 HP만 씀 → 위쪽 HP 막대·하트·숫자 숨김(관리자팀 12/21) */
  hudNoHp = false;
  heartIcon?: Phaser.GameObjects.Image;

  private drawHud(): void {
    const d = this.director;
    const hpRatio = Phaser.Math.Clamp(this.hp / this.stats.maxHp, 0, 1);
    const xpRatio = Phaser.Math.Clamp(this.xp / xpToNext(this.level), 0, 1);
    const g = this.hud.clear();
    // HP 막대(굵은 외곽선 + 윗면 광택) · 경험치 막대(맨 위) · 시간 알약
    if (!this.hudNoHp) g.fillStyle(COLOR.outline, 1).fillRoundedRect(54, 25, 340, 32, 16);
    if (!this.hudNoHp) g.fillStyle(0x221d36, 1).fillRoundedRect(57, 28, 334, 26, 13);
    if (hpRatio > 0 && !this.hudNoHp) {
      g.fillStyle(hpRatio > 0.3 ? 0x3ddc84 : 0xff5252, 1).fillRoundedRect(57, 28, Math.max(26, 334 * hpRatio), 26, 13);
      g.fillStyle(0xffffff, 0.28).fillRoundedRect(63, 31, Math.max(14, 322 * hpRatio), 8, 4);
    }
    g.fillStyle(COLOR.outline, 0.85).fillRect(0, 0, 720, 14);
    g.fillStyle(0x4fc3f7).fillRect(0, 2, 720 * xpRatio, 10);
    g.fillStyle(COLOR.outline, 1).fillRoundedRect(262, 84, 196, 42, 21);
    g.fillStyle(d.enraged ? 0x5a1020 : 0x221d36, 0.95).fillRoundedRect(265, 87, 190, 36, 18);

    // 엘리트 슬롯(마름모 2개): 회색 대기 · 주황 등장 · 녹색 처치 · 붉은색 흡수
    const slotColor = { pending: 0x555555, warning: 0xffb74d, alive: 0xffb74d, killed: 0x3ddc84, absorbed: 0xff1744 };
    // 비교표 ①: 칸마다 그 단계 엘리트 그림을 작게(상태 색은 tint). 그림이 없을 때만 예전 마름모
    // 2팀 12/22: 챕터 2(디펜스)는 엘리트를 따로 다룸 → 1장 엘리트 칸(회색 그림 2개)이 '처치' 아래 글자 자국처럼 남던 것 숨김
    if (!this.defense) d.eliteSlots.forEach((st, i) => {
      const cx = 600 + i * 40;
      const cy = 80;
      const kind = d.stage.eliteSpawns[i]?.eliteId;
      const tex = kind ? ENEMIES[kind]?.texture : undefined;
      if (tex && this.textures.exists(tex)) {
        if (!this.eliteIcons[i]) this.eliteIcons[i] = this.add.image(cx, cy, tex).setScrollFactor(0).setDepth(UI_DEPTH + 0.5);
        const ic = this.eliteIcons[i];
        ic.setScale(34 / Math.max(ic.width, ic.height)).setTint(st === 'pending' ? 0x555555 : slotColor[st]).setAlpha(st === 'pending' ? 0.75 : 1);
        return;
      }
      g.fillStyle(slotColor[st]).fillTriangle(cx, cy - 14, cx + 12, cy, cx - 12, cy).fillTriangle(cx, cy + 14, cx + 12, cy, cx - 12, cy);
    });

    const bossList = d.bosses.filter((b) => b.active);
    const boss = bossList[0] ?? null;
    // 보스 이름표: 예전엔 매 프레임 ''로 지웠다가 다시 써서 보스 2마리 동안 글자를 프레임마다 4번 다시 그렸음 → 안 쓰는 칸만 지움(아래)
    let bossTextUsed = 0;
    this.bossFrames.forEach((f) => f.setVisible(false));
    if (boss) {
      // 보스: 화면 전체 너비 체력바 + 패턴 변화 지점 표시. 어려움 2마리면 반폭 막대 두 개(보스별 구분)
      const two = d.bosses.length > 1;
      // 틀 그림(768×167, 빈 자리 x 118~674 · y 77~129 — scripts/process_art_batch13.py 출력)을 폭 340으로 두 개, 막대는 빈 자리 안에
      const framed = two && this.textures.exists('ui-boss-bar');
      const fk = 340 / 768;
      d.bosses.forEach((b, k) => {
        const fcx = 182 + k * 356;
        const w = framed ? 556 * fk : two ? 330 : 680;
        const x0 = framed ? fcx - 384 * fk + (k === 1 ? 768 - 674 : 118) * fk : two ? 20 + k * 350 : 20; // 오른쪽 틀은 좌우 반전 → 빈 자리도 반전
        const by = framed ? 253 - 83.5 * fk + 77 * fk : 240; // 막대 윗변
        const bh = framed ? 52 * fk : 26;
        // 비교표 ②: 처음 나올 때 0.6초[임시] 동안 0 → 지금 체력까지 차오름(표시만, 체력 값은 그대로)
        if (b.active && !this.bossBarBorn.has(b)) this.bossBarBorn.set(b, this.elapsed);
        const fill = Phaser.Math.Clamp((this.elapsed - (this.bossBarBorn.get(b) ?? -1e9)) / 600, 0, 1);
        const r = b.active ? Phaser.Math.Clamp(b.hp / b.maxHp, 0, 1) * Phaser.Math.Easing.Quadratic.Out(fill) : 0;
        g.fillStyle(COLOR.outline, 0.9).fillRoundedRect(x0, by, w, bh, framed ? 4 : 8);
        if (r > 0) g.fillStyle(d.enraged || b.patternSpeed > 1.05 ? 0xff1744 : 0xc62828).fillRoundedRect(x0 + 3, by + 3, Math.max(8, (w - 6) * r), bh - 6, framed ? 3 : 6);
        g.fillStyle(0xffffff).fillRect(x0 + 3 + (w - 6) * (b.def.phaseAt ?? 0.6) - 2, by - 2, 4, bh + 4);
        if (b.def.phase3At) g.fillStyle(0xea80fc).fillRect(x0 + 3 + (w - 6) * b.def.phase3At - 2, by - 2, 4, bh + 4); // 3페이즈 표시
        if (framed) {
          if (!this.bossFrames[k]) this.bossFrames[k] = this.add.image(fcx, 253, 'ui-boss-bar').setScale(fk).setScrollFactor(0).setDepth(UI_DEPTH + 0.5);
          this.bossFrames[k].setVisible(true).setFlipX(k === 1); // 오른쪽 틀은 뿔 장식이 바깥(오른쪽)으로
        }
        if (two) {
          if (!this.bossTexts[k]) this.bossTexts[k] = this.add.text(0, 0, '', { fontFamily: 'sans-serif', fontSize: '20px', color: '#ffffff', stroke: '#000000', strokeThickness: 5 }).setOrigin(0.5, 1).setScrollFactor(0).setDepth(UI_DEPTH + 1);
          this.bossTexts[k].setPosition(x0 + w / 2, framed ? 253 - 83.5 * fk - 2 : 236).setText(b.active ? `${k === 0 ? '◀' : ''}${b.def.name}${b.phase === 2 ? ' 분노' : ''}${k === 1 ? '▶' : ''}` : '처치!');
          bossTextUsed = Math.max(bossTextUsed, k + 1);
        }
      });
      this.bossText.setText(two ? '' : `${boss.def.name}${d.enraged ? ' — 격노!' : boss.phase === 2 ? ' — 분노' : ''}`);
      // 1.0.5: 보스 이름이 길면(영어 "Eirgon, Seal Guardian Dragon — Rage") 필살기 버튼 아래 이름표와 겹침 →
      // 가운데 정렬로 겹치면 왼쪽 정렬(보스 막대 왼쪽 끝 위)로 옮긴다
      this.bossText.setOrigin(0.5, 1).setX(360);
      if (this.bossText.text && this.sigText.text) {
        const bb = this.bossText.getBounds();
        const sb = this.sigText.getBounds();
        if (bb.right > sb.x - 6 && bb.bottom > sb.y && bb.y < sb.bottom) this.bossText.setOrigin(0, 1).setX(24);
      }
      this.eliteText.setText(d.bossBuffs.length ? `잔존 엘리트: ${d.bossBuffs.join(' · ')}` : '');
      this.eliteText.setY(292);
      this.eliteNames.forEach((t) => t.setText(''));
    } else {
      this.bossText.setText('');
      // 엘리트: 보스바보다 작은 전용 체력바(살아 있는 엘리트마다)
      const alive = d.elites.filter((e): e is Enemy => !!e?.active);
      // 1.0.5: 이름을 한 덩어리(아래 맞춤)로 쓰니 2마리일 때 1번 이름이 위로 붙고 2번 이름이 1번 막대 위에 앉던 것 →
      // 이름마다 자기 막대 바로 위, 막대 간격 40 → 52
      const ELITE_GAP = 52;
      alive.slice(0, 3).forEach((e, i) => {
        const y = 244 + i * ELITE_GAP;
        const r = Phaser.Math.Clamp(e.hp / e.maxHp, 0, 1);
        g.fillStyle(0x000000, 0.7).fillRect(160, y, 400, 14);
        g.fillStyle(0xff9800).fillRect(162, y + 2, 396 * r, 10);
      });
      // 엘리트 여러 마리: 막대는 마리마다, 이름 줄은 너무 길어지지 않게 3줄까지
      const name = (e: Enemy | undefined) => (e ? `엘리트 ${e.eliteSlot} · ${e.def.name}` : '');
      if (this.eliteText.lineSpacing !== 0) this.eliteText.setLineSpacing(0);
      this.eliteText.setY(240).setText(name(alive[0]));
      for (let i = 1; i < 3; i++) {
        let t = this.eliteNames[i - 1];
        if (!t && alive[i]) {
          t = this.eliteNames[i - 1] = this.add
            .text(360, 0, '', { fontFamily: 'sans-serif', fontSize: '20px', color: '#ffffff', stroke: '#000000', strokeThickness: 5, align: 'center' })
            .setOrigin(0.5, 1).setScrollFactor(0).setDepth(UI_DEPTH + 1);
        }
        t?.setY(240 + i * ELITE_GAP).setText(name(alive[i]));
      }
    }
    for (let k = bossTextUsed; k < this.bossTexts.length; k++) this.bossTexts[k]?.setText('');

    // 화면 밖 등장 위치를 가리키는 가장자리 화살표
    const cam = this.cameras.main;
    this.edgeArrows = this.edgeArrows.filter((a) => a.until > this.elapsed);
    for (const a of this.edgeArrows) {
      const sx = a.x - cam.worldView.x;
      const sy = a.y - cam.worldView.y;
      if (sx > 0 && sx < 720 && sy > 0 && sy < 1280) continue;
      const ang = Math.atan2(sy - 640, sx - 360);
      const ex = Phaser.Math.Clamp(360 + Math.cos(ang) * 1000, 40, 680);
      const ey = Phaser.Math.Clamp(640 + Math.sin(ang) * 1000, 260, 1240);
      const blink = Math.floor(this.elapsed / 250) % 2 === 0 ? 1 : 0.5;
      g.fillStyle(a.color, blink).fillTriangle(
        ex + Math.cos(ang) * 26, ey + Math.sin(ang) * 26,
        ex + Math.cos(ang + 2.4) * 22, ey + Math.sin(ang + 2.4) * 22,
        ex + Math.cos(ang - 2.4) * 22, ey + Math.sin(ang - 2.4) * 22,
      );
    }

    const sec = Math.floor(this.elapsed / 1000);
    const fmt = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
    this.timeText.setText(`${fmt(sec)} / ${fmt(this.stage.durationMs / 1000)}`);
    // 2026-12-03(토스 잡렉): setColor·setLineSpacing은 값이 같아도 글자를 다시 그려 GPU에 올림(매 프레임 2번) → 바뀔 때만
    const timeColor = d.enraged ? '#ff8a8a' : '#ffffff';
    if (this.timeText.style.color !== timeColor) this.timeText.setColor(timeColor);
    // 2026-12-06(토스 안드로이드 렉): 처치 수·웨이브 처치·HP 글자는 잡몹이 많으면 매 프레임 바뀌어 글자를 다시 그려 GPU에 올림 → 토스는 0.2초마다만
    const hudSlow = import.meta.env.VITE_PLATFORM !== 'toss' || this.time.now - this.hudSlowAt >= 200;
    if (hudSlow) this.hudSlowAt = this.time.now;
    if (hudSlow) this.killText.setText(`처치 ${this.kills}`);
    this.levelText.setText(`Lv.${this.level}`);
    const sh = this.shieldUntil - this.elapsed;
    this.shieldText.setText(sh > 0 ? `수호막 ${Math.ceil(sh / 1000)}초` : '');
    // 2팀 12/22: HP가 바뀔 때만 글자를 다시 만듦(매 프레임 숫자 → 글자 변환 비용)
    if (hudSlow && (this.hp !== this.hpShownHp || this.stats.maxHp !== this.hpShownMax)) {
      this.hpShownHp = this.hp;
      this.hpShownMax = this.stats.maxHp;
      this.hpText.setText(`${shownCeil(this.hp)} / ${shownCeil(this.stats.maxHp)}`); // 1.1.3 표기 ×10
    }
    const icons = (kinds: string[]) =>
      UPGRADES.filter((u) => kinds.includes(u.kind) && (this.upgradeLevels.get(u.id) ?? 0) > 0)
        .map((u) => `${u.icon}${this.upgradeLevels.get(u.id)}`)
        .join(' ');
    this.skillText.setText(`${icons(['basic', 'active'])}\n${icons(['passive'])}`);
    // 보유 스킬은 일시정지 화면에서 크게 보여 준다(제작자 요청 2026-11-20: 전투 화면 왼쪽 위 작은 아이콘은 없앰)
    const w = d.waveInfo;
    if (hudSlow) this.waveText.setText(
      w ? `웨이브 ${w.index + 1}/3 · 처치 ${Math.min(w.kills, w.goal)}/${w.goal}` :
      d.phase === 'BOSS_WARNING' ? '보스 접근 중' :
      d.phase === 'BOSS' ? '' :
      d.eliteSlots.some((s) => s === 'warning' || s === 'alive') ? '엘리트를 쓰러뜨리면 다음 웨이브' : '',
    );
    // 전용 액티브 버튼: 준비되면 밝게, 쿨타임 중엔 남은 초와 테두리 진행
    const sg = this.signature;
    if (sg.counter) {
      // 크로노·보이드·오로라: 버튼 자리에 기본 공격 횟수(예 3/5)와 테두리 진행 — 다 차면 자동으로 나가고 1부터 다시
      this.sigBtn.setFillStyle(0x000000, 0.6);
      this.sigGlow.setVisible(sg.count === sg.def.every! - 1);
      this.sigIcon.setAlpha(0.6 + 0.4 * sg.charge);
      this.sigText.setText(`${sg.count}/${sg.def.every}`);
      // 챕터 2 디펜스는 필살기 버튼을 숨김 → 충전 고리도 그리지 않음(제작자 12/21: 일시정지 옆 빨간 원이 뭔지 모름)
      if (this.sigBtn.visible) g.lineStyle(6, sg.def.color, 1).beginPath().arc(560, 140, 44, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * sg.charge).strokePath();
      this.specialText.setText('');
      return;
    }
    const ready = sg.ready;
    this.sigBtn.setFillStyle(ready ? sg.def.color : 0x000000, ready ? 0.85 : 0.6);
    this.sigGlow.setVisible(ready);
    if (ready && !this.sigWasReady) {
      playSfx(this, 'sfx-sig-ready');
      this.tweens.add({ targets: this.sigBtn, scale: 1.25, duration: 140, yoyo: true, ease: 'Quad.Out' });
      this.tweens.add({ targets: this.sigIcon, scale: this.sigIcon.scale * 1.25, duration: 140, yoyo: true, ease: 'Quad.Out' });
    }
    this.sigWasReady = ready;
    this.sigIcon.setAlpha(ready ? 1 : 0.45);
    const left = Math.ceil(sg.cooldownLeft / 1000);
    this.sigText.setText(ready ? sg.ultName : left >= 60 ? `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}` : `${left}초`);
    if (!ready && this.sigBtn.visible) g.lineStyle(6, sg.def.color, 1).beginPath().arc(560, 140, 44, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * sg.charge).strokePath();
    this.specialText.setText(sg.reduce > 0 ? sg.def.name : '');
  }

  // ───────── 첫 전투 튜토리얼(1.0.5, src/data/tutorial.ts) ─────────
  /** 단계 요청: 아직 안 보여 준 단계면 대기열에(전투 중일 때 update가 띄움) */
  private tutAsk(step: TutStep, at?: { x: number; y: number }): void {
    if (!this.tut || !this.tut.left.includes(step) || this.tut.queue.some((q) => q.step === step)) return;
    this.tut.queue.push({ step, at });
  }

  /** 대기열 맨 앞 단계를 띄운다: 전투 멈춤 + 반투명 판 + 한 줄 문구 + 강조 원/손가락 + 다음·건너뛰기 */
  private tutNext(): void {
    const t = this.tut;
    if (!t || this.mode !== 'play' || !t.queue.length) return;
    const { step, at } = t.queue.shift()!;
    if (!t.left.includes(step)) return;
    t.left = t.left.filter((s) => s !== step);
    this.mode = 'tut';
    this.physics.pause();
    this.time.paused = true;
    this.releaseStick();
    this.player.setVelocity(0, 0);
    const ui = <T extends Phaser.GameObjects.GameObject>(o: T, world = false): T => {
      const g = o as unknown as { setScrollFactor: (n: number) => void; setDepth: (n: number) => void };
      if (!world) g.setScrollFactor(0);
      g.setDepth(UI_DEPTH + 20);
      t.layer.push(o);
      return o;
    };
    const oy = offY(this);
    ui(this.add.rectangle(360, 640 + oy, 720, fullH(this), 0x10131f, 0.35));
    // 강조: 이동·공격은 드래곤, 보석·아이템은 그 자리(월드 좌표), 경고는 화면 위쪽
    const focus = step === 'move' || step === 'attack' ? { x: this.player.x, y: this.player.y } : at;
    if (focus) {
      const ring = ui(this.add.circle(focus.x, focus.y, step === 'attack' ? 150 : 46).setStrokeStyle(6, 0xffd34d, 1), true);
      this.tweens.add({ targets: ring, scale: 1.15, duration: 500, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    }
    if (step === 'move') {
      const hand = ui(this.add.text(300, 1060 + oy, '\u{1F446}', { fontSize: '64px' }).setOrigin(0.5));
      this.tweens.add({ targets: hand, x: 420, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    }
    if (step === 'warn') {
      const bar = ui(this.add.rectangle(360, 230, 680, 70).setStrokeStyle(5, 0xff5a4a, 1));
      this.tweens.add({ targets: bar, alpha: 0.4, duration: 400, yoyo: true, repeat: -1 });
    }
    const n = TUT_STEPS.indexOf(step) + 1;
    ui(plate(this, 360, 880 + oy, 640, 190, { r: 24, fill: 0x1d3a52 }));
    ui(ktext(this, 360, 818 + oy, `안내 ${n}/${TUT_STEPS.length}`, 18, COLOR.textSub, true, true).setOrigin(0.5));
    ui(ktext(this, 360, 862 + oy, TUT_TEXT[step], TYPE.caption, COLOR.text, true, true).setOrigin(0.5).setWordWrapWidth(600).setAlign('center'));
    ui(kitButton(this, 470, 932 + oy, 200, 60, '다음', () => this.tutClose(), { kind: 'cta', size: TYPE.caption }).root);
    ui(kitButton(this, 250, 932 + oy, 200, 60, '건너뛰기', () => this.tutDone(), { kind: 'secondary', size: TYPE.caption }).root);
  }

  /** 지금 안내를 닫고 전투로(다음 안내가 대기 중이면 update가 이어서 띄움) */
  private tutClose(): void {
    const t = this.tut;
    if (!t) return;
    t.layer.forEach((o) => o.destroy());
    t.layer = [];
    if (this.mode === 'tut') {
      this.mode = 'play';
      this.physics.resume();
      this.time.paused = false;
    }
    if (!t.left.length) this.tutDone();
    else this.openNext();
  }

  /** 튜토리얼 끝(건너뛰기·모두 봄·판 끝): 계정 저장에 완료 기록, 다시 안 뜸 */
  private tutDone(): void {
    const t = this.tut;
    if (!t) return;
    this.tut = null;
    t.layer.forEach((o) => o.destroy());
    if (this.mode === 'tut') {
      this.mode = 'play';
      this.physics.resume();
      this.time.paused = false;
      this.openNext();
    }
    markTip('battle-move');
    Progress.markTutorialDone();
  }

  /** 첫 전투 안내: 화면 아래 손가락 + "드래그해서 이동 · 공격은 자동" (기획자 요청 6) */
  private showMoveTip(): void {
    const ui = <T extends Phaser.GameObjects.GameObject>(o: T): T => {
      (o as unknown as { setScrollFactor: (n: number) => void; setDepth: (n: number) => void }).setScrollFactor(0);
      (o as unknown as { setDepth: (n: number) => void }).setDepth(UI_DEPTH + 6);
      this.moveTip.push(o);
      return o;
    };
    ui(plate(this, 360, 980, 560, 150, { r: 26 }));
    ui(ktext(this, 360, 950, '화면을 드래그해서 이동해요', TYPE.heading, COLOR.text, true, true).setOrigin(0.5));
    ui(ktext(this, 360, 1002, '공격은 가까운 적에게 자동으로 나가요', TYPE.caption, COLOR.gold, true, true).setOrigin(0.5));
    const hand = ui(kglyph(this, 300, 1100, 'ic-arrow', 72, '↔').setAngle(-90)); // 1.1.0: 손가락 이모지 대신 화살표 그림(위를 가리킴)
    this.tweens.add({ targets: hand, x: 420, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    this.time.delayedCall(7000, () => this.hideMoveTip());
  }

  private hideMoveTip(): void {
    if (!this.moveTip.length) return;
    markTip('battle-move');
    const objs = this.moveTip;
    this.moveTip = [];
    this.tweens.add({ targets: objs, alpha: 0, duration: 250, onComplete: () => objs.forEach((o) => o.destroy()) });
  }

  /** 머리줄 아래 보유 스킬 그림 줄: 기본·액티브 한 줄, 패시브 한 줄. 레벨이 바뀔 때만 다시 그린다 */
  private drawSkillIcons(): void {
    const owned = UPGRADES.filter((u) => u.kind !== 'filler' && (this.upgradeLevels.get(u.id) ?? 0) > 0);
    const sig = owned.map((u) => `${u.id}${this.upgradeLevels.get(u.id)}`).join(',') + EVOLUTIONS.map((e) => this.upgradeLevels.get(e.id) ?? 0).join('');
    if (sig === this.hudIconSig) return;
    this.hudIconSig = sig;
    this.hudIcons.forEach((o) => o.destroy());
    this.hudIcons = [];
    const rows = [owned.filter((u) => u.kind !== 'passive'), owned.filter((u) => u.kind === 'passive')];
    rows.forEach((row, r) => {
      row.forEach((u, i) => {
        const x = 50 + i * 42;
        const y = 156 + r * 42;
        const key = upgradeIcon(u, this.dragon.id);
        const o: Phaser.GameObjects.GameObject[] = [];
        if (key && this.textures.exists(key)) o.push(this.add.image(x, y, key).setDisplaySize(36, 36));
        else o.push(this.add.text(x, y, u.icon, { fontFamily: 'sans-serif', fontSize: '26px' }).setOrigin(0.5));
        o.push(ktext(this, x + 15, y + 13, `${this.upgradeLevels.get(u.id)}`, 14, COLOR.text, true, true).setOrigin(0.5));
        const ev = evoOf(u.id);
        if (ev && (this.upgradeLevels.get(ev.id) ?? 0) > 0) o.push(this.add.circle(x, y, 20).setStrokeStyle(3, 0xffd34d, 1)); // 진화한 스킬: 금테
        for (const g of o) (g as Phaser.GameObjects.Image).setScrollFactor(0).setDepth(UI_DEPTH + 1);
        this.hudIcons.push(...o);
      });
    });
  }

  /** 1.0.8: 지금 떠 있는 가운데 문구(단계 제목·웨이브 돌파·엘리트 등장…) — 겹치지 않게 아래로 쌓는다 */
  private banners: Phaser.GameObjects.Text[] = [];
  /** 큰 알림 줄 세우기(관리자팀 12/21: 웨이브 배너 · 각성 · 필살기 띠가 한꺼번에 겹쳐 뒤섞임) — 0.7초 간격, 필살기 컷신 중에는 끝날 때까지 기다림.
   * 매 프레임 update에서 돌림(트윈으로 기다리면 판 정리·일시정지 때 줄이 멈췄음). 게임 루프 시각이라 일시정지와 상관없이 흐름 */
  private bannerQ: [string, string][] = [];
  private bannerAt = -1e9;
  /** 알림 간격용 시계: 매 프레임 rawDelta를 더함(봇 빨리 감기처럼 게임 루프 시각이 안 흐를 때도 맞게) */
  private bannerClock = 0;

  private banner(text: string, color: string): void {
    // 2팀 12/24(관리자팀 2-12 캡처): 같은 문구가 떠 있거나 줄에 있으면 한 줄만(카드 두 장을 연달아 써 "비늘 장벽!"이 두 줄로 겹침)
    if (this.bannerQ.some(([t]) => t === text) || this.banners.some((b) => b.active && b.text === text)) return;
    this.bannerQ.push([text, color]);
    this.pumpBanner();
  }

  private pumpBanner(): void {
    if (!this.bannerQ.length || this.mode === 'ult' || !this.sys.isActive()) return;
    if (this.bannerClock - this.bannerAt < BANNER_GAP_MS) return;
    const [text, color] = this.bannerQ.shift()!;
    this.bannerAt = this.bannerClock;
    this.showBanner(text, color);
  }

  private showBanner(text: string, color: string): void {
    // 1.0.8 제작자 제보: 같은 자리(y 420)에 문구가 겹쳐 "18웨이브 1돌파!랑"처럼 깨져 보임 → 떠 있는 문구 아래 빈자리에, 최대 3줄
    this.banners = this.banners.filter((b) => b.active);
    // 2팀 12/24: 챕터 2(디펜스)는 한 번에 최대 2줄 — 전장 가운데를 덜 가리게. 챕터 1은 3줄 그대로
    if (this.banners.length >= (this.defense ? 2 : 3)) {
      const old = this.banners.shift()!;
      this.tweens.killTweensOf(old);
      old.destroy();
    }
    const t = this.add
      .text(360, 420, text, { fontFamily: 'sans-serif', fontSize: '44px', fontStyle: 'bold', color, stroke: '#000', strokeThickness: 8, align: 'center' })
      .setOrigin(0.5).setScrollFactor(0).setDepth(UI_DEPTH + 5);
    this.banners.push(t);
    this.layoutBanners(t);
    this.tweens.add({
      targets: t, alpha: 0, delay: 1800, duration: 600,
      onComplete: () => {
        t.destroy();
        this.banners = this.banners.filter((b) => b !== t);
      },
    });
  }

  /**
   * 2팀 12/24: 떠 있는 문구를 y 420부터 다시 쌓음. 예전에는 새 문구를 '마지막 문구 아래'에만 붙여서, 앞 문구가 사라져도 줄이 계속 내려가
   * 챕터 2에서 "레드 각성!"이 방어선 체력 막대 뒤 · "대량 습격!"이 카드 칸 위까지 내려갔다. 새 문구는 바로 그 자리, 남은 문구는 0.12초에 걸쳐 올라감
   */
  private layoutBanners(fresh?: Phaser.GameObjects.Text): void {
    let y = 420;
    let prevH = 0;
    this.banners.forEach((b, i) => {
      if (i > 0) y += prevH / 2 + 10 + b.displayHeight / 2;
      prevH = b.displayHeight;
      if (b === fresh || Math.abs(b.y - y) < 1) b.setY(y);
      else this.tweens.add({ targets: b, y, duration: 120, ease: 'Quad.Out' });
    });
  }

  /**
   * 1.1.3 보스·엘리트 등장 연출(제작자 2026-12-18): 이름 나열 글자 대신 짧은 한 줄 + 화면 가장자리 깜빡임 + 흐르는 경고 띠.
   * 도형 오브젝트 대신 처음 한 번 만든 그림(캔버스 텍스처: 가장자리만 밝은 원형 그라데이션, 사선 줄무늬)을 색만 입혀 쓰고, 끝나면 지운다.
   * 보스 = 붉은색 3번 깜빡임, 엘리트 = 주황 2번(같은 톤, 더 짧게). 뿔피리 소리는 elite:warning·boss:warning에서 이미 남.
   */
  private arrivalAlert(kind: 'boss' | 'elite'): void {
    const boss = kind === 'boss';
    const tint = boss ? 0xff1f1f : 0xff9800;
    const H = fullH(this);
    if (!this.textures.exists('fx-edge-glow')) {
      const t = this.textures.createCanvas('fx-edge-glow', 180, 320);
      if (t) {
        const ctx = t.getContext();
        const gr = ctx.createRadialGradient(90, 160, 60, 90, 160, 190);
        gr.addColorStop(0, 'rgba(255,255,255,0)');
        gr.addColorStop(0.55, 'rgba(255,255,255,0.15)');
        gr.addColorStop(1, 'rgba(255,255,255,0.95)');
        ctx.fillStyle = gr;
        ctx.fillRect(0, 0, 180, 320);
        t.refresh();
      }
    }
    if (!this.textures.exists('fx-warn-stripe')) {
      const t = this.textures.createCanvas('fx-warn-stripe', 48, 24);
      if (t) {
        const ctx = t.getContext();
        ctx.fillStyle = '#141414';
        ctx.fillRect(0, 0, 48, 24);
        ctx.fillStyle = '#ffffff';
        for (let x = -24; x < 72; x += 24) {
          ctx.beginPath();
          ctx.moveTo(x, 24);
          ctx.lineTo(x + 12, 24);
          ctx.lineTo(x + 24, 0);
          ctx.lineTo(x + 12, 0);
          ctx.closePath();
          ctx.fill();
        }
        t.refresh();
      }
    }
    const glow = this.add.image(360, H / 2, 'fx-edge-glow').setDisplaySize(720, H).setTint(tint).setAlpha(0).setScrollFactor(0).setDepth(UI_DEPTH + 4);
    const blinks = boss ? 3 : 2;
    this.tweens.add({ targets: glow, alpha: boss ? 0.9 : 0.7, duration: 260, yoyo: true, repeat: blinks - 1, onComplete: () => glow.destroy() });
    // 가운데 문구를 먼저 놓고(다른 문구가 떠 있으면 그 아래로 쌓임) 경고 띠를 그 위아래에 붙인다
    this.banner(boss ? '보스가 등장합니다!' : '강한 적이 나타났어요', boss ? '#ff5252' : '#ffb74d');
    const y = this.banners[this.banners.length - 1]?.y ?? 420;
    const bands = [y - 44, y + 44].map((by, i) =>
      this.add.tileSprite(360, by, 720, 20, 'fx-warn-stripe').setTint(tint).setAlpha(0).setScrollFactor(0).setDepth(UI_DEPTH + 4).setTilePosition(i * 12, 0),
    );
    const hold = boss ? 1900 : 1300;
    this.tweens.add({ targets: bands, alpha: 0.95, duration: 160 });
    this.tweens.add({ targets: bands, tilePositionX: '+=240', duration: hold + 300 });
    this.tweens.add({ targets: bands, alpha: 0, delay: hold, duration: 300, onComplete: () => bands.forEach((b) => b.destroy()) });
    if (boss) this.cameras.main.shake(300, 0.003);
  }

  /** 등장 위치 경고: 바닥 금 그림이 깜박임(비교표 ④, 색은 tint) + 화면 밖이면 가장자리 화살표. 그림이 없을 때만 예전 원 */
  private warnSpawn(x: number, y: number, ms: number, color: number): void {
    const c = this.textures.exists('fx-fault-crack')
      ? this.add.image(x, y, 'fx-fault-crack').setDisplaySize(160, 160).setTint(color).setAlpha(0.85).setDepth(3)
      : this.add.circle(x, y, 70, color, 0.2).setStrokeStyle(6, color, 0.9).setDepth(3);
    this.tweens.add({ targets: c, scaleX: c.scaleX * 1.2, scaleY: c.scaleY * 1.2, alpha: 0.45, yoyo: true, repeat: -1, duration: 400 });
    this.hazards.push({ left: ms, run: () => c.destroy(), objs: [c] });
    this.edgeArrows.push({ x, y, until: this.elapsed + ms, color });
  }

  /** 보스 경고: 화면이 어두워졌다가 돌아온다 */
  private darken(ms: number): void {
    const o = this.add.rectangle(360, fullH(this) / 2, 720, fullH(this), 0x000000, 0).setScrollFactor(0).setDepth(UI_DEPTH - 1);
    this.tweens.add({ targets: o, fillAlpha: 0.45, duration: 800, hold: ms - 1600, yoyo: true, onComplete: () => o.destroy() });
    this.cameras.main.shake(400, 0.004);
  }

  private createJoystick(): void {
    // 조이스틱을 또렷하게: 어두운 바탕 + 흰 테두리, 손잡이는 밝게(예전 흰색 12%·35%는 밝은 바닥에서 거의 안 보였음)
    this.stickBase = this.add.circle(0, 0, 90, 0x000000, 0.28).setStrokeStyle(5, 0xffffff, 0.6).setScrollFactor(0).setDepth(100).setVisible(false);
    this.stickKnob = this.add.circle(0, 0, 40, 0xffffff, 0.75).setStrokeStyle(4, 0xffd34d, 0.9).setScrollFactor(0).setDepth(101).setVisible(false);
    // 드래곤 앞 방향 화살표(움직일 때만)
    this.moveArrow = this.add.triangle(0, 0, 0, -24, 19, 15, -19, 15, 0xffd34d, 0.95).setStrokeStyle(3, 0x2a1a00, 0.9).setDepth(11).setVisible(false);
    this.input.on('pointerdown', (p: Phaser.Input.Pointer, over: Phaser.GameObjects.GameObject[]) => {
      if (this.mode !== 'play' || this.stickPointerId !== null || over.length > 0) return; // 버튼 위면 조이스틱 X
      this.stickPointerId = p.id;
      this.stickBase.setPosition(p.x, p.y).setVisible(true);
      this.stickKnob.setPosition(p.x, p.y).setVisible(true);
    });
    this.input.on('pointermove', (p: Phaser.Input.Pointer) => {
      if (p.id !== this.stickPointerId) return;
      this.stickVec.set(p.x - this.stickBase.x, p.y - this.stickBase.y);
      const len = Math.min(this.stickVec.length(), 90);
      this.stickVec.normalize();
      this.stickKnob.setPosition(this.stickBase.x + this.stickVec.x * len, this.stickBase.y + this.stickVec.y * len);
      this.stickVec.scale(len / 90);
    });
    this.input.on('pointerup', (p: Phaser.Input.Pointer) => this.releaseStick(p.id));
    this.input.on('pointerupoutside', (p: Phaser.Input.Pointer) => this.releaseStick(p.id));
  }

  private releaseStick(id?: number): void {
    if (id !== undefined && id !== this.stickPointerId) return;
    this.stickPointerId = null;
    this.stickVec.set(0, 0);
    this.stickBase.setVisible(false);
    this.stickKnob.setVisible(false);
  }

  // ───────────────────────── 매 프레임 ─────────────────────────

  /** 망토는 등 쪽(진행 방향 반대)으로 살짝 밀어 붙이고 펄럭임, 발자국은 26px 움직일 때마다 하나씩 남기고 0.7초에 사라짐 */
  private updateSkinFx(time: number): void {
    const r = this.skin && this.skin !== this.player ? this.skin.rotation : this.player.rotation; // 그림 층 방향(부드럽게 도는 값)
    if (this.cape) {
      const back = SKIN_SIZE * 0.23;
      const moving = this.player.body ? (this.player.body as Phaser.Physics.Arcade.Body).speed > 10 : false;
      const flap = moving ? 0.1 : 0.04; // 움직일 때 더 크게 펄럭임
      this.cape.setPosition(this.player.x - Math.sin(r) * back, this.player.y + Math.cos(r) * back).setRotation(r + Math.sin(time / 110) * flap * 0.6);
      if (!this.tweens.isTweening(this.cape)) this.cape.setScale(this.capeScale * (1 - Math.sin(time / 95) * flap * 0.25), this.capeScale * (1 + Math.sin(time / 130) * flap));
      this.cape.setVisible(this.skin.visible);
      if (this.capeGlow) {
        this.capeGlow.setPosition(this.cape.x, this.cape.y).setRotation(this.cape.rotation).setAlpha(0.18 + 0.14 * Math.sin(time / 320)).setVisible(this.skin.visible);
        this.capeGlow.setScale(this.cape.scaleX * 1.12, this.cape.scaleY * 1.12);
      }
    }
    if (!this.trailTex || this.mode !== 'play') return;
    const dx = this.player.x - this.trailLast.x;
    const dy = this.player.y - this.trailLast.y;
    if (dx * dx + dy * dy < 26 * 26) return;
    this.trailLast = { x: this.player.x, y: this.player.y };
    const back = SKIN_SIZE * 0.4;
    const x = this.player.x - Math.sin(r) * back;
    const y = this.player.y + Math.cos(r) * back;
    const [c1, c2] = this.trailColors;
    // 바닥에 번지는 빛 → 흔적 그림이 톡 튀어나왔다 작아지며 사라짐 → 작은 반짝이가 위로 떠오름
    const glow = this.add.circle(x, y, 14, c1, 0.5).setDepth(1.9).setBlendMode(Phaser.BlendModes.ADD);
    this.tweens.add({ targets: glow, scale: 2, alpha: 0, duration: 600, ease: 'Quad.Out', onComplete: () => glow.destroy() });
    const fx = this.add.image(x, y, this.trailTex).setDepth(2).setDisplaySize(34, 34).setRotation(r + Phaser.Math.FloatBetween(-0.4, 0.4));
    const s0 = fx.scale;
    fx.setScale(s0 * 0.4);
    this.tweens.add({ targets: fx, scale: s0, duration: 120, ease: 'Back.Out' });
    this.tweens.add({ targets: fx, alpha: 0, scale: s0 * 0.45, delay: 200, duration: 650, onComplete: () => fx.destroy() });
    const sp = this.add.circle(x + Phaser.Math.Between(-10, 10), y, 3, c2, 1).setDepth(2.1).setBlendMode(Phaser.BlendModes.ADD);
    this.tweens.add({ targets: sp, y: y - Phaser.Math.Between(24, 44), alpha: 0, duration: 650, ease: 'Quad.Out', onComplete: () => sp.destroy() });
  }

  /** 실제 프레임 감시(2026-11-26 최적화): 2초 평균 45fps 미만이 두 번 이어지면 연출을 가볍게, 57fps 이상이 다섯 번 이어지면 되돌림 */
  private perf = { last: 0, frames: 0, from: 0, slow: 0, fast: 0, drops: 0 };
  private perfWatch(): void {
    const now = performance.now();
    const p = this.perf;
    // 일시정지·선택 화면·탭 숨김 뒤 첫 프레임처럼 0.5초 넘게 비면 그 구간은 세지 않음
    if (!p.from || now - p.last > 500) {
      p.from = now;
      p.frames = 0;
    }
    p.last = now;
    p.frames++;
    if (now - p.from < 2000) return;
    const fps = (p.frames * 1000) / (now - p.from);
    p.from = now;
    p.frames = 0;
    if (fps < 45) {
      p.fast = 0;
      if (++p.slow >= 2 && BattleFx.quality > 0.4) {
        BattleFx.quality = 0.4;
        p.drops++;
      }
    } else if (fps >= 57) {
      p.slow = 0;
      // 앱인토스(2026-12-03 잡렉): 가벼운 연출 ↔ 보통을 오가면 바뀔 때마다 다시 느려져 튐 → 한 판에 두 번 내려가면 그 판은 가볍게 유지
      if (++p.fast >= 5 && BattleFx.quality < 1 && !(import.meta.env.VITE_PLATFORM === 'toss' && p.drops >= 2)) BattleFx.quality = 1;
    }
  }

  /** 12/28 챕터 2: 30fps에서 적 무리가 늦게 내려오지 않게(systems/holdWalk.ts). 챕터 1은 그대로 */
  private holdWalk(): void {
    const hold = new HoldWalk();
    const enemyBodies = () => this.enemies.getChildren().map((o) => (o as Enemy).body as Phaser.Physics.Arcade.Body | null);
    const record = () => (this.defense ? hold.record(enemyBodies()) : hold.clear());
    const restore = () => {
      if (this.defense) hold.restore();
    };
    this.events.on(Phaser.Scenes.Events.POST_UPDATE, record);
    this.physics.world.on(Phaser.Physics.Arcade.Events.WORLD_STEP, restore);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.events.off(Phaser.Scenes.Events.POST_UPDATE, record);
      this.physics.world?.off(Phaser.Physics.Arcade.Events.WORLD_STEP, restore);
      hold.clear();
    });
  }

  update(_time: number, rawDelta: number): void {
    this.bannerClock += rawDelta;
    if (this.bannerQ.length) this.pumpBanner();
    if (this.mode === 'play') this.perfWatch();
    if (this.skin && this.skin !== this.player) {
      // 1.0.8 공격 모션: 다음 기본 공격 0.11초 전부터 바라보는 반대쪽으로 살짝 당김 → 쏘는 순간 공격 방향으로 7px 튀어나갔다 돌아옴(그림 층만 — 발사 시점·판정 그대로)
      let off = 0;
      let ang = this.fireAng;
      if (this.mode === 'play') {
        if (this.lungeLeft > 0) {
          this.lungeLeft = Math.max(0, this.lungeLeft - rawDelta);
          off = 7 * Math.sin((this.lungeLeft / 140) * Math.PI);
        } else if (this.basic) {
          const r = this.basic.readyIn;
          if (r > 0 && r <= 110) {
            off = -4 * (1 - r / 110);
            ang = Math.atan2(this.facing.y, this.facing.x);
          }
        }
      }
      // 방향(표시만): 챕터 1 = 이동 방향으로 0.13초 동안 짧은 쪽으로 돌고, 꺾는 동안 ±10° 기울며 폭 0.92
      // 챕터 2 = 메인은 늘 위를 보고 가로 속도만큼 ±12° 기울기(예전엔 옆으로 90° 돌아간 채 멈춰 있었음)
      const wrap = Phaser.Math.Angle.Wrap;
      const body = this.player.body as Phaser.Physics.Arcade.Body | null;
      let bankMax: number;
      let bankT: number;
      if (this.defense) {
        bankMax = Phaser.Math.DegToRad(12);
        this.skinRot = 0;
        bankT = Phaser.Math.Clamp((body?.velocity.x ?? 0) / Math.max(1, this.stats.speed), -1, 1) * bankMax;
      } else {
        bankMax = Phaser.Math.DegToRad(10);
        const diff = wrap(this.player.rotation - this.skinRot);
        this.skinRot = wrap(this.skinRot + diff * (1 - Math.exp(-rawDelta / 45)));
        bankT = Phaser.Math.Clamp(diff / (Math.PI / 2), -1, 1) * bankMax;
      }
      this.skinBank += (bankT - this.skinBank) * (1 - Math.exp(-rawDelta / 70));
      const shown = this.skinRot + this.skinBank;
      this.skin.setPosition(this.player.x + Math.cos(ang) * off, this.player.y + Math.sin(ang) * off).setRotation(shown);
      if (!this.tweens.isTweening(this.skin)) this.skin.setScale(this.skinScale * (1 - 0.08 * Math.min(1, Math.abs(this.skinBank) / bankMax)), this.skinScale);
      if (this.skinShadow) {
        // 머리 반대쪽(진행 반대)으로 6px + 살짝 아래 — 앞뒤가 읽히게
        const back = shown - Math.PI / 2;
        this.skinShadow.setPosition(this.skin.x - Math.cos(back) * 6, this.skin.y - Math.sin(back) * 6 + 4).setRotation(shown).setScale(this.skin.scaleX, this.skin.scaleY).setVisible(this.skin.visible).setDepth(this.skin.depth - 0.01);
      }
    }
    this.updateSkinFx(_time);
    this.dmgNums?.update(rawDelta);
    this.defense?.realTick?.(rawDelta);
    if (this.mode === 'play' || this.mode === 'clearing') this.hitBars?.update(rawDelta); // 카드 고르기·일시정지 중에는 몹 체력바 시간도 멈춤(개발 1팀 제보 2026-12-18)
    if (this.tut && this.mode === 'play') {
      // 아이템이 안 나오면 90초에(경고 안내 뒤) 아이템 안내만
      if (this.tut.left.includes('item') && !this.tut.left.includes('warn') && this.elapsed >= TUT_ITEM_FALLBACK_MS) this.tutAsk('item');
      if (this.tut.queue.length) this.tutNext();
    }
    if (this.moveTip.length && this.mode === 'play' && this.player.body && (this.player.body as Phaser.Physics.Arcade.Body).speed > 10) this.hideMoveTip();
    if (this.mode !== 'play' && this.mode !== 'clearing') return;
    const delta = rawDelta * this.timeScale;
    if (this.mode === 'clearing') {
      this.movePlayer();
      this.pullGems(true);
      return;
    }
    this.elapsed += delta;

    this.movePlayer();
    if (this.defense) this.defense.update(delta);
    else this.director.update(this.elapsed, delta);
    if (this.mode !== 'play') return; // 시간 초과 실패 등
    if (!this.defense) this.swarms?.update(this.elapsed);
    // 1.0.8 버그 수정: run()이 새 예고를 만들면(어려움 16·18 2차 공격 echo) filter 도중 옛 배열에 들어가 사라졌다 —
    // 예고 도형이 화면에 영영 남고 2차 공격은 판정이 없었음. 끝난 것을 모았다가 filter 뒤에 실행한다
    const due: typeof this.hazards = [];
    this.hazards = this.hazards.filter((t) => {
      t.left -= delta;
      if (t.left > 0) return true;
      due.push(t);
      return false;
    });
    for (const t of due) t.run();
    this.updateEnemies(delta);
    this.updateObstacleHazards(delta);
    this.signature.update(delta);
    this.basic.update(delta);
    this.skills.update(delta);
    this.newSkills.update(delta);
    this.pullGems(false);
    this.mergeGems();
    this.updateItems();
    this.drawHud();
  }

  private movePlayer(): void {
    const k = this.keys;
    const dir = new Phaser.Math.Vector2(
      (k.right.isDown || k.d.isDown ? 1 : 0) - (k.left.isDown || k.a.isDown ? 1 : 0),
      (k.down.isDown || k.s.isDown ? 1 : 0) - (k.up.isDown || k.w.isDown ? 1 : 0),
    );
    if (dir.lengthSq() > 0) dir.normalize();
    else dir.copy(this.stickVec);
    if (this.defense) dir.y = 0; // 디펜스: 메인은 가로로만(조이스틱 가로 성분)
    const slow = this.playerSlow.until > this.elapsed ? this.playerSlow.ratio : 0;
    const speed = this.stats.speed * (1 + (this.signature?.moveBoost ?? 0)) * (1 - slow);
    this.player.setVelocity(dir.x * speed, dir.y * speed);
    // 21~30 끌어당김: 그 점 쪽으로 일정 속도를 더함(거슬러 움직이면 느리게라도 벗어남)
    for (const p of this.pulls) {
      const dx = p.x - this.player.x;
      const dy = p.y - this.player.y;
      const d = Math.hypot(dx, dy);
      if (d > 12) {
        const b = this.player.body as Phaser.Physics.Arcade.Body;
        b.velocity.x += (dx / d) * p.speed;
        b.velocity.y += (dy / d) * p.speed;
      }
    }
    if (dir.lengthSq() > 0.01) {
      this.player.setRotation(dir.angle() + Math.PI / 2);
      this.facing.copy(dir).normalize();
    }
    this.keepInArena(this.player, PLAYER_BLOCK_R);
    this.showMoveDir(dir);
  }

  /** 움직이는 동안: 드래곤 앞 70px에 방향 화살표, 0.12초마다 뒤에 옅은 발자국(바닥이 따라 움직여 이동이 잘 안 느껴지던 문제) */
  private showMoveDir(dir: Phaser.Math.Vector2): void {
    if (!this.moveArrow) return;
    const moving = dir.lengthSq() > 0.01 && this.mode === 'play';
    this.moveArrow.setVisible(moving);
    if (!moving) return;
    const a = dir.angle();
    this.moveArrow.setPosition(this.player.x + Math.cos(a) * 78, this.player.y + Math.sin(a) * 78).setRotation(a + Math.PI / 2);
    if (this.elapsed - this.trailAt >= 120) {
      this.trailAt = this.elapsed;
      const t = this.add.circle(this.player.x - Math.cos(a) * 26, this.player.y - Math.sin(a) * 26, 10, 0xffffff, 0.35).setDepth(9);
      this.tweens.add({ targets: t, scale: 0.3, alpha: 0, duration: 420, onComplete: () => t.destroy() });
    }
  }

  /**
   * 물리 이동이 끝난 뒤 한 번 더 벽·장애물 밖으로(제작자 2026-11-25 "장애물을 뚫고 지나감").
   * update()의 되돌리기는 물리 엔진이 그 뒤에 속도만큼 또 움직여, 매 프레임 장애물 안으로 몇 px 들어간 채 그려졌다.
   */
  private clampAfterPhysics = (): void => {
    if (!this.player?.active || !this.arena) return;
    this.keepInArena(this.player, PLAYER_BLOCK_R);
    for (const obj of this.enemies.getChildren()) {
      const e = obj as Enemy;
      if (!e.active) continue;
      this.keepInArena(e, e.def.radius);
      e.syncSkin();
    }
  };

  /** 벽 밖·장애물 안으로 들어가지 못하게 되돌린다(장애물은 옆으로 미끄러지게 밀어냄) */
  private keepInArena(o: Phaser.GameObjects.Image, radius: number): void {
    const p = clampToArena(this.arena, o.x, o.y, radius);
    if (p.x !== o.x || p.y !== o.y) o.setPosition(p.x, p.y);
  }

  private updateEnemies(delta: number): void {
    if (this.piles.size) this.tickPiles(delta);
    const target = new Phaser.Math.Vector2(this.player.x, this.player.y);
    // 떠돌이 판단용: 지금 전장의 일반 몬스터 수(src/objects/Enemy.ts ROAM)
    Enemy.crowd = this.enemies.getChildren().reduce((n, o) => n + ((o as Enemy).active && (o as Enemy).rank === 'normal' ? 1 : 0), 0);
    for (const obj of [...this.enemies.getChildren()]) {
      const e = obj as Enemy;
      if (!e.active) continue;
      if (e.expired) {
        // 분신·기병: 시간이 다 되면 보상 없이 사라짐
        const puff = this.add.circle(e.x, e.y, e.def.radius, 0xffffff, 0.4).setDepth(8);
        this.tweens.add({ targets: puff, alpha: 0, scale: 1.4, duration: 250, onComplete: () => puff.destroy() });
        e.destroy();
        continue;
      }
      for (const act of e.step(this.defense ? this.defense.target(e, target) : target, delta, this.arena)) this.doEnemyAction(e, act);
      if (e.pileLeft > 0) continue; // 1.1.3 뼈 더미: 제자리에 누워 있음
      if (this.swarms?.steer(e, delta, e.held)) {
        e.destroy(); // 화면 밖으로 지나간 돌진 떼: 보상 없이 정리
        continue;
      }
      this.keepInArena(e, e.def.radius);
      // 1.0.8 공격 모션: 예고 빛, 박치기 몹은 드래곤 바로 앞에서 물기 직전 당김
      const w = e.windup;
      if (w >= 0 && BattleFx.quality >= 1) this.windGlowFor(e, w);
      if (e.rank === 'normal' && !e.def.shot) {
        const d = Math.hypot(this.player.x - e.x, this.player.y - e.y);
        e.nearAng = d < e.def.radius + PLAYER_BLOCK_R + 26 ? Math.atan2(this.player.y - e.y, this.player.x - e.x) : null;
      }
      e.syncSkin();
      if (e.burnCount > 0 && this.elapsed >= this.emberAt) this.fx.ember(e.x, e.y, e.def.radius);
      const burnCoef = e.tickBurn(delta);
      if (burnCoef > 0) this.hitEnemy(e, { source: 'dot', coef: burnCoef, tag: 'burn' });
      if (!e.active) continue;
      const poisonCoef = e.tickPoison(delta);
      if (poisonCoef > 0) this.hitEnemy(e, { source: 'dot', coef: poisonCoef, tag: 'poison' });
    }
    if (this.windGlow.size) this.updateWindGlow();
    if (this.elapsed >= this.emberAt) this.emberAt = this.elapsed + FX.emberEveryMs;
    this.updateEnemyShots(delta);
  }

  /** 적 투사체·둔화 지대·보호막 표시 */
  private updateEnemyShots(delta: number): void {
    const dt = delta / 1000;
    const px = this.player.x;
    const py = this.player.y;
    this.enemyShots = this.enemyShots.filter((s) => {
      s.life -= delta;
      if (s.homing && s.life > 600) {
        // 느린 추적 구체: 초당 90°까지만 꺾인다(피할 수 있게)
        const want = Math.atan2(py - s.img.y, px - s.img.x);
        const cur = Math.atan2(s.vy, s.vx);
        const a = Phaser.Math.Angle.RotateTo(cur, want, (Math.PI / 2) * dt);
        s.vx = Math.cos(a) * s.speed;
        s.vy = Math.sin(a) * s.speed;
      }
      s.img.x += s.vx * dt;
      s.img.y += s.vy * dt;
      s.img.setRotation(Math.atan2(s.vy, s.vx));
      if (Phaser.Math.Distance.Between(s.img.x, s.img.y, px, py) < s.r + 16) {
        this.damagePlayer(s.damage * (s.src ? s.src.damageMult : 1), s.src ?? undefined, false, s.src ? undefined : 'trap');
        if (s.slow) this.slowPlayerFor(1500, s.slow);
        s.img.destroy();
        return false;
      }
      // 벽 밖으로 나가거나 장애물에 닿으면 사라진다(제작자 2026-11-26: 적·드래곤 탄 모두 장애물을 통과하지 않음 — 11/25의 "통과"를 되돌림)
      const out = outsideArena(this.arena, s.img.x, s.img.y, 10);
      const wall = !out && hitsObstacle(this.arena, s.img.x, s.img.y, 0);
      if (wall) this.fx.burst(s.img.x, s.img.y, [0xffffff, 0xd7ccc8, 0xbcaaa4], 4, 22, 10);
      if (s.life <= 0 || out || wall) {
        s.img.destroy();
        return false;
      }
      return true;
    });
    this.pulls = this.pulls.filter((p) => {
      p.left -= delta;
      if (p.left <= 0) {
        p.g.destroy();
        return false;
      }
      // 끌리는 줄 — 프레임마다 다시 그림(사슬 그림이면 길이 · 방향만 맞춤)
      if (p.g instanceof Phaser.GameObjects.Image) {
        syncPullChain(p.g, p.x, p.y, px, py);
        return true;
      }
      p.g.clear().lineStyle(4, 0x80deea, 0.55).lineBetween(p.x, p.y, px, py).lineStyle(5, 0x80deea, 0.9).strokeCircle(p.x, p.y, 26 + 6 * Math.sin(p.left / 90));
      return true;
    });
    this.marks = this.marks.filter((m) => {
      m.left -= delta;
      m.ring.setPosition(px, py).setScale(0.6 + 0.4 * Math.max(0, m.left) / 3000);
      if (m.left > 0) return true;
      m.ring.destroy();
      if (m.e.active && this.mode === 'play') this.doEnemyAction(m.e, { kind: 'circleHit', x: px, y: py, r: m.r, ms: 1000, damage: m.damage });
      return false;
    });
    this.slowZones = this.slowZones.filter((z) => {
      z.left -= delta;
      if (Phaser.Math.Distance.Between(z.x, z.y, px, py) < z.r) this.slowPlayerFor(300, z.slow);
      if (z.left <= 0) {
        z.g.destroy();
        return false;
      }
      z.g.setAlpha(Math.min(1, z.left / 500));
      return true;
    });
    this.updateDeathBursts(delta);
    // 어려움 8단계 위험 지대: 안에 있으면 피해(일반 무적 시간 적용), 시간이 지나면 사라짐
    this.dangerZones = this.dangerZones.filter((z) => {
      z.left -= delta;
      if (Phaser.Math.Distance.Between(z.x, z.y, px, py) < z.r + 12) this.damagePlayer(z.dmg, z.src);
      if (z.left <= 0) {
        z.g.destroy();
        return false;
      }
      z.g.setAlpha(Math.min(1, z.left / 400));
      return true;
    });
    this.followFx = this.followFx.filter((f) => {
      f.left -= delta;
      if (f.left <= 0 || !f.target.active) {
        f.obj.destroy();
        return false;
      }
      f.obj.setPosition(f.target.x, f.target.y);
      return true;
    });
  }

  /**
   * 매우 어려움 "처치 시 폭발"(2026-11-27): 풀에서 한 칸을 꺼내 쓴다(새로 만들고 지우지 않음, 동시 DEATH_BURST.maxActive개).
   * 예고(ms): 가시 고리 그림(fx-death-warn)이 조여 들며 진해지고 천천히 돈다 → 판정 → 폭발 그림(fx-death-burst)이 커지며 사라짐(flashMs).
   * 그림이 없으면 예전처럼 원. 트윈·파티클·흔들림 없이 프레임마다 크기·투명도만 바꾼다(렉 방지).
   */
  private spawnDeathBurst(enemy: Enemy, b: { r: number; ms: number; dmgMult: number }): void {
    const active = this.bursts.filter((x) => x.on).length;
    if (active >= DEATH_BURST.maxActive) {
      this.burstStats.skipped++;
      return;
    }
    let slot = this.bursts.find((x) => !x.on);
    if (!slot) {
      const warn: Phaser.GameObjects.Image | Phaser.GameObjects.Arc = this.textures.exists('fx-death-warn')
        ? this.add.image(0, 0, 'fx-death-warn').setDepth(4)
        : this.add.circle(0, 0, b.r, DEATH_BURST.color, 0.12).setStrokeStyle(3, DEATH_BURST.color, 0.9).setDepth(4);
      const blast: Phaser.GameObjects.Image | Phaser.GameObjects.Arc = this.textures.exists('fx-death-burst')
        ? this.add.image(0, 0, 'fx-death-burst').setDepth(6).setBlendMode(Phaser.BlendModes.ADD)
        : this.add.circle(0, 0, b.r, 0xffffff, 0.55).setDepth(6);
      warn.setVisible(false);
      blast.setVisible(false);
      slot = { warn, blast, on: false, x: 0, y: 0, r: b.r, left: 0, total: 0, flash: 0, dmg: 0, src: enemy };
      this.bursts.push(slot);
    }
    Object.assign(slot, { on: true, x: enemy.x, y: enemy.y, r: b.r, left: b.ms, total: b.ms, flash: 0, dmg: enemy.def.contactDamage * b.dmgMult * enemy.damageMult, src: enemy });
    slot.warn.setPosition(enemy.x, enemy.y).setRotation(Math.random() * Math.PI).setAlpha(0.3).setVisible(true);
    slot.warn.setDisplaySize(b.r * 2 * 1.5, b.r * 2 * 1.5);
    slot.blast.setVisible(false);
    this.burstStats.spawned++;
    this.burstStats.maxActive = Math.max(this.burstStats.maxActive, active + 1);
  }

  private updateDeathBursts(delta: number): void {
    for (const s of this.bursts) {
      if (!s.on) continue;
      if (s.flash > 0) {
        // 폭발: 판정 반지름의 1.1배 → 2.6배로 커지며 사라짐(밝은 덧셈 합성)
        s.flash -= delta;
        const q = 1 - Math.max(0, s.flash) / DEATH_BURST.flashMs;
        const d = s.r * 2 * (1.1 + 1.5 * q);
        s.blast.setDisplaySize(d, d).setAlpha(1 - q * q).setRotation(s.blast.rotation + delta * 0.002);
        if (s.flash <= 0) {
          s.on = false;
          s.blast.setVisible(false);
        }
        continue;
      }
      s.left -= delta;
      // 예고: 1.5배 크기에서 판정 크기(1.15배 — 가시 끝까지)로 조여 들고, 점점 진해지며 천천히 돈다. 마지막 0.15초는 깜박임
      const p = 1 - Math.max(0, s.left) / s.total;
      const d = s.r * 2 * (1.5 - 0.35 * p);
      const blink = s.left < 150 ? (Math.floor(s.left / 50) % 2 ? 0.55 : 1) : 1;
      s.warn.setDisplaySize(d, d).setAlpha((0.3 + 0.65 * p) * blink).setRotation(s.warn.rotation + delta * 0.0015);
      if (s.left > 0) continue;
      if (Phaser.Math.Distance.Between(s.x, s.y, this.player.x, this.player.y) < s.r + 14) this.damagePlayer(s.dmg, s.src, true);
      s.flash = DEATH_BURST.flashMs;
      s.warn.setVisible(false);
      s.blast.setPosition(s.x, s.y).setRotation(Math.random() * Math.PI).setAlpha(1).setVisible(true);
      s.blast.setDisplaySize(s.r * 2.2, s.r * 2.2);
    }
  }

  /** 드래곤 둔화(서리 발톱·눈보라): 가장 센 값 하나, 시간은 갱신 */
  private slowPlayerFor(ms: number, ratio: number): void {
    const until = this.elapsed + ms;
    this.playerSlow = { until: Math.max(this.playerSlow.until, until), ratio: this.playerSlow.until > this.elapsed ? Math.max(this.playerSlow.ratio, ratio) : ratio };
  }

  // ───────── 장애물 기믹(2026-11-25, src/data/obstacleThemes.ts) ─────────
  // 11~20단계: ① 장애물에 가까이 있으면 1초마다 피해(장애물 둘레 테마 색 빛) ② 맵마다 다른 방해 요소(탄·파동·직선·랜덤 장판)
  // 1~10단계는 장애물만(기믹 없음). 방해 요소는 차례마다 드래곤에게 가장 가까운 둥근 장애물 하나만 쓴다
  // (자동 측정 2026-11-25: 장애물마다 따로 쏘면 15단계 흑기사 석상 4개가 6초에 창 4번 → 봇 피해 732·실패. 한 번에 하나로).
  // 근접 피해도 둥근 장애물(동상·토템)만 — 벽은 막기만(17단계 벽을 따라 움직이면 피해 267이 쌓였음).
  private obstacleTimers: { o: Extract<Obstacle, { kind: 'pillar' }>; left: number; warn: Phaser.GameObjects.GameObject | null }[] = [];
  private auraTick = 0;
  private auraFx: (Phaser.GameObjects.Shape | Phaser.GameObjects.Image)[] = [];

  private setupObstacleHazards(): void {
    this.obstacleTimers = [];
    this.auraFx.forEach((g) => g.destroy());
    this.auraFx = [];
    this.auraTick = 0;
    const th = obstacleTheme(this.stage.id);
    if (this.stage.id < HAZARD_FROM_STAGE) return;
    // 가까이 가면 피해: 장애물 둘레에 숨 쉬는 테마 색 빛(피해 범위 표시)
    if (th.aura) {
      for (const o of this.arena.obstacles ?? []) {
        if (o.kind !== 'pillar') continue;
        // 1.1.0 렉(31~35 측정: 원 도형 Arc 그리기가 바쁜 시간 10.9%): 원은 매 프레임 다각형으로 다시 그려진다 → 같은 모양을 그림 한 장으로 굳혀 씀(모양·숨 쉬는 효과 그대로)
        const g = this.add.image(o.x, o.y, this.auraTexture(o.r + AURA_PAD - PLAYER_BLOCK_R, th.aura.color));
        g.setDepth(3);
        this.tweens.add({ targets: g, alpha: 0.45, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
        this.auraFx.push(g);
      }
    }
    const h = th.hazard;
    if (!h) return;
    const pillars = (this.arena.obstacles ?? []).filter((o): o is Extract<Obstacle, { kind: 'pillar' }> => o.kind === 'pillar');
    if (!pillars.length) return;
    this.obstacleTimers.push({ o: pillars[0], left: h.every * 0.8, warn: null });
  }

  /** 장애물 둘레 빛 고리 그림(바탕 10% + 테두리 3px 55%) — 반지름·색마다 한 번만 만들고 장면이 끝나면 지움 */
  private auraTexture(r: number, color: number): string {
    const key = `aura-${Math.round(r)}-${color.toString(16)}`;
    if (this.textures.exists(key)) return key;
    const size = Math.ceil(r * 2 + 6);
    const g = this.make.graphics({ x: 0, y: 0 }, false);
    g.fillStyle(color, 0.1).fillCircle(size / 2, size / 2, r);
    g.lineStyle(3, color, 0.55).strokeCircle(size / 2, size / 2, r);
    g.generateTexture(key, size, size);
    g.destroy();
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.textures.exists(key) && this.textures.remove(key));
    return key;
  }

  /** 개발용(봇 비교 측정): true면 맵 기믹(근접 피해·방해 요소)을 끈다 */
  mapHazardsOff = false;
  /** 받은 피해 기록(봇 측정용): 전체 · 장애물 근접 · 맵 방해 요소 */
  hurtLog = { total: 0, aura: 0, trap: 0 };
  /** 연속 피해 상한용(엘리트·보스에게 받은 최근 피해) */
  private burstLog: { at: number; dmg: number }[] = [];
  /** 봇 측정용: 적에게 받은 피해 한 번씩(시각·피해·등급·패턴 여부) */
  hitLog: { at: number; dmg: number; rank: string; pattern: boolean; who?: string }[] = [];
  burstCut = 0;

  private updateObstacleHazards(delta: number): void {
    if (this.mapHazardsOff) return;
    if (this.stage.id < HAZARD_FROM_STAGE) return;
    const th = obstacleTheme(this.stage.id);
    // ① 가까이 가면 피해
    if (th.aura) {
      this.auraTick -= delta;
      const nearPillar = (this.arena.obstacles ?? []).some((o) => o.kind === 'pillar' && Phaser.Math.Distance.Between(o.x, o.y, this.player.x, this.player.y) < o.r + AURA_PAD);
      if (this.auraTick <= 0 && nearPillar) {
        this.auraTick = AURA_EVERY_MS;
        this.damagePlayer(th.aura.damage * this.director.damageMult, undefined, false, 'aura');
        const spark = this.add.circle(this.player.x, this.player.y, 30, th.aura.color, 0.5).setDepth(11);
        this.tweens.add({ targets: spark, scale: 1.8, alpha: 0, duration: 300, onComplete: () => spark.destroy() });
      }
    }
    // ② 방해 요소
    const h = th.hazard;
    if (!h) return;
    const px = this.player.x;
    const py = this.player.y;
    for (const t of this.obstacleTimers) {
      t.left -= delta;
      // 차례마다 드래곤에게 가장 가까운 둥근 장애물이 쏜다
      if (!t.warn) {
        let best = t.o;
        for (const o of this.arena.obstacles ?? []) if (o.kind === 'pillar' && Phaser.Math.Distance.Between(o.x, o.y, px, py) < Phaser.Math.Distance.Between(best.x, best.y, px, py)) best = o;
        t.o = best;
      }
      const o = t.o;
      const near = Phaser.Math.Distance.Between(o.x, o.y, px, py) < HAZARD_RANGE + o.r;
      if (!t.warn && t.left <= HAZARD_WARN_MS) {
        if (!near) {
          t.left += h.every; // 드래곤이 멀면 이번 차례는 건너뜀
          continue;
        }
        t.warn = this.hazardWarn(o, h);
      }
      if (t.left > 0) continue;
      // 직선은 예고 때 정한 방향으로 발동(1.0.6 버그 수정: 발동 순간 드래곤 쪽으로 다시 조준해 예고 줄 밖에서도 맞던 것)
      const warnAngle = t.warn?.getData('angle') as number | undefined;
      t.warn?.destroy();
      t.warn = null;
      t.left += h.every;
      this.fireHazard(o, h, warnAngle);
    }
  }

  /** 예고: 장애물이 테마 색으로 깜빡임(파동은 닿는 범위, 직선은 찌르는 줄까지 표시) */
  private hazardWarn(o: Extract<Obstacle, { kind: 'pillar' }>, h: ObstacleHazard): Phaser.GameObjects.GameObject {
    let g: Phaser.GameObjects.Shape;
    if (h.kind === 'pulse') g = this.add.circle(o.x, o.y, o.r + h.r, h.color, 0.12).setStrokeStyle(5, h.color, 0.85);
    else if (h.kind === 'line') {
      const a = Phaser.Math.Angle.Between(o.x, o.y, this.player.x, this.player.y);
      const cx = o.x + Math.cos(a) * (o.r + h.length / 2);
      const cy = o.y + Math.sin(a) * (o.r + h.length / 2);
      g = this.add.rectangle(cx, cy, h.length, h.width, h.color, 0.14).setStrokeStyle(4, h.color, 0.85).setRotation(a);
      g.setData('angle', a);
    } else g = this.add.circle(o.x, o.y, o.r + 14).setStrokeStyle(8, h.color, 0.9);
    g.setDepth(4);
    this.tweens.add({ targets: g, alpha: 0.35, duration: 200, yoyo: true, repeat: -1 });
    return g;
  }

  private fireHazard(o: Extract<Obstacle, { kind: 'pillar' }>, h: ObstacleHazard, warnAngle?: number): void {
    const mult = this.director.damageMult;
    const px = this.player.x;
    const py = this.player.y;
    if (h.kind === 'pulse') {
      const R = o.r + h.r;
      const boom = this.add.circle(o.x, o.y, o.r, h.color, 0.45).setDepth(8);
      this.tweens.add({ targets: boom, radius: R, alpha: 0, duration: 350, onComplete: () => boom.destroy() });
      if (Phaser.Math.Distance.Between(o.x, o.y, px, py) < R + 18) {
        this.damagePlayer(h.damage * mult, undefined, false, 'trap');
        if (h.slow) this.slowPlayerFor(1500, h.slow);
      }
      return;
    }
    if (h.kind === 'line') {
      // 예고 때 정한 방향 그대로(예고와 판정이 같은 자리) — 예고 없이 불리면 지금 방향
      const a = warnAngle ?? Phaser.Math.Angle.Between(o.x, o.y, px, py);
      const sx = o.x + Math.cos(a) * o.r;
      const sy = o.y + Math.sin(a) * o.r;
      const fx = this.add.rectangle(sx + (Math.cos(a) * h.length) / 2, sy + (Math.sin(a) * h.length) / 2, h.length, h.width, h.color, 0.7).setRotation(a).setDepth(8);
      this.tweens.add({ targets: fx, alpha: 0, scaleY: 0.3, duration: 280, onComplete: () => fx.destroy() });
      const dx = px - sx;
      const dy = py - sy;
      const along = dx * Math.cos(a) + dy * Math.sin(a);
      const side = Math.abs(-dx * Math.sin(a) + dy * Math.cos(a));
      if (along > -18 && along < h.length + 18 && side < h.width / 2 + 18) this.damagePlayer(h.damage * mult, undefined, false, 'trap');
      return;
    }
    if (h.kind === 'zones') {
      // 드래곤 둘레 랜덤 위치(첫 장판은 거의 발밑)에 덩어리가 날아가 장판이 됨: 둔화 장판(거미줄·눈더미)은 남고, 폭발은 예고 뒤 터짐
      for (let i = 0; i < h.count; i++) {
        const ang = this.itemRng.frac() * Math.PI * 2;
        const dist = i === 0 ? this.itemRng.frac() * 0.6 * M : (0.4 + this.itemRng.frac() * 0.6) * h.scatter;
        const p = clampToArena(this.arena, px + Math.cos(ang) * dist, py + Math.sin(ang) * dist, h.r * 0.5);
        const blob = this.add.circle(o.x, o.y, 12, h.color, 0.9).setDepth(9);
        const warn = this.add.circle(p.x, p.y, h.r, h.color, 0.1).setStrokeStyle(4, h.color, 0.8).setDepth(4);
        this.tweens.add({ targets: blob, x: p.x, y: p.y, duration: 450, ease: 'Quad.Out', onComplete: () => blob.destroy() });
        const delay = h.effect === 'burst' ? 1200 : 450;
        this.hazards.push({
          left: delay,
          objs: [warn, blob],
          run: () => {
            warn.destroy();
            if (h.effect === 'burst') {
              const boom = this.add.circle(p.x, p.y, h.r, h.color, 0.6).setDepth(8);
              this.tweens.add({ targets: boom, scale: 1.25, alpha: 0, duration: 320, onComplete: () => boom.destroy() });
              if (Phaser.Math.Distance.Between(p.x, p.y, this.player.x, this.player.y) < h.r + 18) this.damagePlayer((h.damage ?? 10) * mult, undefined, false, 'trap');
              return;
            }
            // 둔화 장판: 기존 둔화 지대(적 장판과 같은 규칙)로. 단계 그림(zone-s14 거미줄·zone-s11 눈더미)이 있으면 그림, 없으면 원
            const zKey = `zone-s${this.stage.id}`;
            const g = this.textures.exists(zKey)
              ? this.add.image(p.x, p.y, zKey).setDisplaySize(h.r * 2.3, h.r * 2.3).setDepth(3)
              : this.add.circle(p.x, p.y, h.r, h.color, 0.22).setStrokeStyle(3, h.color, 0.9).setDepth(3);
            this.slowZones.push({ x: p.x, y: p.y, r: h.r, left: h.lastMs ?? 3500, slow: h.slow ?? 0.4, g });
          },
        });
      }
      return;
    }
    // shot: 조준 탄 · 부채꼴 · 사방(radial) · 따라오는 구슬(homing)
    const aim = Phaser.Math.Angle.Between(o.x, o.y, px, py);
    for (let i = 0; i < h.count; i++) {
      const a = h.radial ? aim + (i / h.count) * Math.PI * 2 : aim + (h.count > 1 ? (i / (h.count - 1) - 0.5) * h.spread * 2 : 0);
      const sx = o.x + Math.cos(a) * (o.r + 12);
      const sy = o.y + Math.sin(a) * (o.r + 12);
      const img = this.add.image(sx, sy, h.homing ? 'e-orb' : this.textures.exists('e-shot-w') ? 'e-shot-w' : 'e-shot').setDepth(9).setScale(h.size).setTint(h.color);
      this.enemyShots.push({ img, homing: !!h.homing, speed: h.speed, vx: Math.cos(a) * h.speed, vy: Math.sin(a) * h.speed, life: h.homing ? 5500 : 4000, damage: h.damage * this.director.damageMult, r: (h.homing ? 14 : 8) * h.size, src: null, slow: h.slow });
    }
  }

  private clearEnemyShots(): void {
    this.obstacleTimers.forEach((t) => t.warn?.destroy());
    this.obstacleTimers = [];
    this.auraFx.forEach((g) => g.destroy());
    this.auraFx = [];
    this.dangerZones.forEach((z) => z.g.destroy());
    this.dangerZones = [];
    this.enemyShots.forEach((s) => s.img.destroy());
    this.slowZones.forEach((z) => z.g.destroy());
    this.followFx.forEach((f) => f.obj.destroy());
    this.pulls.forEach((p) => p.g.destroy());
    this.marks.forEach((m) => m.ring.destroy());
    this.enemyShots = [];
    this.slowZones = [];
    this.followFx = [];
    this.pulls = [];
    this.marks = [];
  }

  /** 적의 행동을 그림과 판정으로 바꾼다. 위험 공격은 붉은 바닥 예고 → 시간이 지나면 판정. */
  private doEnemyAction(e: Enemy, actIn: EnemyAction): void {
    // 챕터 2 디펜스(변경 6): 패턴 목표를 방어선으로 바꿈(개발·디펜스 빌드에서만 defense가 있음)
    const act0 = this.defense?.adaptAction ? this.defense.adaptAction(e, actIn) : actIn;
    if (!act0) return;
    const h0 = this.hazards.length;
    const z0 = this.slowZones.length;
    const p0 = this.pulls.length;
    this.doEnemyActionInner(e, act0);
    // 1.0.8: 이번에 생긴 예고·장판·끌림에 주인을 적어 두고, 주인이 사라지면 한꺼번에 지운다(엘리트·보스가 죽은 뒤 범위 도형이 남던 문제)
    let owned = false;
    const grp = (act0 as { grp?: number }).grp;
    for (let i = h0; i < this.hazards.length; i++) if (!this.hazards[i].src) { this.hazards[i].src = e; this.hazards[i].grp = grp; owned = true; }
    for (let i = z0; i < this.slowZones.length; i++) { this.slowZones[i].src = e; owned = true; }
    for (let i = p0; i < this.pulls.length; i++) { this.pulls[i].src = e; owned = true; }
    if ((owned || act0.kind === 'mark' || act0.kind === 'circleHit') && !this.fxOwners.has(e)) {
      this.fxOwners.add(e);
      e.once(Phaser.GameObjects.Events.DESTROY, (_o: unknown, fromScene?: boolean) => { if (!fromScene) this.clearEnemyFx(e); });
    }
  }

  /** 1.0.8: 적이 죽거나 사라질 때 그 적이 낸 예고·판정·장판·끌림·낙인·위험 지대를 모두 지운다(그림은 짧게 흐려지며) */
  private clearEnemyFx(e: Enemy): void {
    if (!this.sys?.isActive()) return;
    const fade = (o: Phaser.GameObjects.GameObject) => {
      if (!o.active) return;
      const a = o as Phaser.GameObjects.GameObject & { alpha?: number };
      if (typeof a.alpha === 'number') {
        this.tweens.killTweensOf(o);
        this.tweens.add({ targets: o, alpha: 0, duration: 160, onComplete: () => o.destroy() });
      } else o.destroy();
    };
    this.hazards = this.hazards.filter((h) => {
      if (h.src !== e) return true;
      h.objs.forEach(fade);
      return false;
    });
    this.slowZones = this.slowZones.filter((z) => (z.src === e ? (fade(z.g), false) : true));
    this.pulls = this.pulls.filter((p) => (p.src === e ? (p.g.destroy(), false) : true));
    this.marks = this.marks.filter((m) => (m.e === e ? (fade(m.ring), false) : true));
    this.dangerZones = this.dangerZones.filter((z) => (z.src === e ? (fade(z.g), false) : true));
  }

  private doEnemyActionInner(e: Enemy, act0: EnemyAction): void {
    // 어려움 3단계: 보스 공격 범위 배율(예고와 판정이 같은 값을 쓴다, 예고 시간은 그대로)
    const act = e.areaMult !== 1 ? scaleAction(act0, e.areaMult) : act0;
    // 어려움 공격 순서 조정: 엘리트·보스가 예고 중인 시각을 기록(다른 개체는 그동안 큰 공격을 시작하지 않음)
    if (e.def.rank !== 'normal' && 'ms' in act && typeof act.ms === 'number') e.telegraphUntil = Math.max(e.telegraphUntil, this.elapsed + act.ms);
    // 어려움 16·18단계: 원형·직선·부채꼴 공격 뒤 짧은 지연 2차 공격(새 예고와 함께 — 피할 수 있게)
    const echoed = (act0 as { echoed?: boolean }).echoed;
    if (e.echo && !echoed && (act.kind === 'circleHit' || act.kind === 'lineHit' || act.kind === 'coneHit')) {
      this.hazards.push({ left: act.ms + 450, objs: [], run: () => e.active && this.doEnemyAction(e, { ...act0, echoed: true } as unknown as EnemyAction) });
    }
    switch (act.kind) {
      case 'lineWarn': {
        // 2팀 12/24: 챕터 2는 탄 길 예고도 단색 선 대신 빛줄기 그림(곧은 선만, 휘는 돌진은 아래 기존)
        const ownAim = this.defense?.aimWarn?.(act);
        if (ownAim) {
          this.hazards.push({ left: act.ms, run: () => ownAim.forEach((o) => o.destroy()), objs: ownAim });
          break;
        }
        // 챕터 1 곧은 선: 단색 굵은 선 대신 빛줄기 그림(ch1ShapeArt, 판정 그대로)
        const beam = !act.curve ? lineWarnArt(this, act.x, act.y, act.angle, act.length, act.width, act.ms, this.atk.warn) : null;
        if (beam) {
          this.hazards.push({ left: act.ms, run: () => beam.destroy(), objs: [beam] });
          break;
        }
        const g = this.add.graphics().setDepth(4);
        g.lineStyle(act.width, this.atk.warn, 0.35);
        if (act.curve) {
          // 초승달 돌진: 휘는 경로를 점으로 이어 그린다
          const steps = 16;
          const sp = act.length / (act.length / 720 || 1);
          let ang = act.angle;
          let x = act.x;
          let y = act.y;
          g.beginPath().moveTo(x, y);
          const dt = act.length / sp / steps;
          for (let i = 0; i < steps; i++) {
            ang += act.curve * dt;
            x += Math.cos(ang) * sp * dt;
            y += Math.sin(ang) * sp * dt;
            g.lineTo(x, y);
          }
          g.strokePath();
        } else {
          g.lineBetween(act.x, act.y, act.x + Math.cos(act.angle) * act.length, act.y + Math.sin(act.angle) * act.length);
        }
        this.hazards.push({ left: act.ms, run: () => g.destroy(), objs: [g] });
        break;
      }
      case 'circleHit': {
        const W = this.atk.warn;
        // 2팀 12/22: 챕터 2는 원 도형 대신 빛 그림(성벽 윗선 아래는 안 그림) — defenseWarnFx. 판정·시간은 아래 그대로
        const own = this.defense?.circleWarn?.(act);
        if (own) {
          const dmg = act.damage * e.damageMult;
          this.hazards.push({
            left: act.ms,
            objs: own,
            run: () => {
              own.forEach((o) => o.destroy());
              this.stampFx(act.x, act.y, act.r, 520, 7);
              if (!act.lob) this.cameras.main.shake(150, 0.008);
              this.defense!.patternHit!(act, e, dmg);
              // 어려움 위험 지대(1팀): 이 갈래에서도 성벽 지속 피해가 들어가야 함
              if (e.lingers && e.active) this.defense!.lingerHit?.(act.x, dmg, e);
            },
          });
          break;
        }
        const warn = this.add.circle(act.x, act.y, act.r, W, 0.12).setStrokeStyle(5, W, 0.95).setDepth(4);
        // 예고 안에서 맵 바닥 효과가 차오름(그림이 없으면 예전처럼 색 원)
        const fill: Phaser.GameObjects.Image | Phaser.GameObjects.Arc = this.atkDecal
          ? this.add.image(act.x, act.y, this.atkDecal).setDisplaySize(act.r * 0.6, act.r * 0.6).setAlpha(0.25).setDepth(4)
          : this.add.circle(act.x, act.y, 1, W, 0.25).setDepth(4);
        if (fill instanceof Phaser.GameObjects.Image) this.tweens.add({ targets: fill, displayWidth: act.r * 2, displayHeight: act.r * 2, alpha: 0.5, duration: act.ms });
        else this.tweens.add({ targets: fill, radius: act.r, duration: act.ms });
        const extra = [
          this.pulseHalo(this.add.circle(act.x, act.y, act.r + 4).setStrokeStyle(12, W, 1)),
          ...this.telegraphCracks(act.x, act.y, crackDirs(act.r > 90 ? 5 : 3), act.r * 0.95, act.ms),
        ];
        const dmg = act.damage * e.damageMult;
        this.hazards.push({
          left: act.ms,
          objs: [warn, fill, ...extra],
          run: () => {
            warn.destroy();
            fill.destroy();
            extra.forEach((o) => o.destroy());
            this.stampFx(act.x, act.y, act.r, 520, 7);
            if (!act.lob) this.cameras.main.shake(150, 0.008); // 31~35 곡사 포탄은 자주 떨어져 흔들지 않음
            if (this.defense?.patternHit) this.defense.patternHit(act, e, dmg);
            else if (Phaser.Math.Distance.Between(act.x, act.y, this.player.x, this.player.y) < act.r + 18) {
              this.damagePlayer(dmg, e, true);
              if (act.slowPlayer) this.slowPlayerFor(1500, 0.35);
            }
            // 어려움 8단계: 보스 원형 공격 자리에 위험 지대가 잠시 남음(최대 3개 — 맵 전체를 덮지 않게)
            if (e.lingers && e.active && this.defense?.lingerHit) this.defense.lingerHit(act.x, dmg, e);
            else if (e.lingers && e.active) {
              if (this.dangerZones.length >= 3) this.dangerZones.shift()!.g.destroy();
              const zr = act.r * 0.7;
              // 그림(zone-danger, 용암 균열)이 있으면 그림 — 가장자리가 부드러워 판정 반지름보다 조금 크게
              const g = this.textures.exists('zone-danger')
                ? this.add.image(act.x, act.y, 'zone-danger').setDisplaySize(zr * 2.3, zr * 2.3).setDepth(3)
                : this.add.circle(act.x, act.y, zr, 0xff6d00, 0.22).setStrokeStyle(3, 0xff9100, 0.8).setDepth(3);
              this.dangerZones.push({ x: act.x, y: act.y, r: zr, left: 2500, dmg: dmg * 0.25, src: e, g });
              playSfx(this, 'sfx-danger-zone');
            }
          },
        });
        break;
      }
      case 'coneHit': {
        // 2팀 12/23: 챕터 2는 부채꼴 도형 대신 성벽 윗선 띠(닿을 때만) — 판정은 아래 run과 같음
        const ownCone = this.defense?.sweepWarn?.(act);
        if (ownCone) {
          const dmg = act.damage * e.damageMult;
          this.hazards.push({ left: act.ms, objs: ownCone, run: () => { ownCone.forEach((o) => o.destroy()); this.defense!.patternHit!(act, e, dmg); } });
          break;
        }
        const g = this.add.graphics({ x: act.x, y: act.y }).setDepth(4);
        if (act.breath) g.fillStyle(this.atk.fx[0], 0.2).slice(0, 0, act.r, act.angle - act.half, act.angle + act.half).fillPath();
        g.fillStyle(this.atk.warn, 0.18).slice(0, 0, act.r, act.angle - act.half, act.angle + act.half).fillPath();
        g.lineStyle(4, this.atk.warn, 0.95).slice(0, 0, act.r, act.angle - act.half, act.angle + act.half).strokePath();
        const halo = this.add.graphics({ x: act.x, y: act.y });
        halo.lineStyle(12, this.atk.warn, 1).slice(0, 0, act.r + 4, act.angle - act.half, act.angle + act.half).strokePath();
        const extra = [this.pulseHalo(halo), ...this.telegraphCracks(act.x, act.y, [act.angle - act.half * 0.6, act.angle, act.angle + act.half * 0.6], act.r * 0.95, act.ms)];
        const dmg = act.damage * e.damageMult;
        this.hazards.push({
          left: act.ms,
          objs: [g, ...extra],
          run: () => {
            g.destroy();
            extra.forEach((o) => o.destroy());
            // 1.0.8: 단색 부채꼴(0.5) 없앰 — 맵 바닥 효과를 세 줄로 찍는다(가운데 → 바깥)
            const fan = Math.max(1, Math.round(act.half * 2.2));
            for (const k of [0.25, 0.5, 0.8]) {
              for (let i = 0; i <= fan; i++) {
                const a = act.angle - act.half + (2 * act.half * i) / fan;
                this.stampFx(act.x + Math.cos(a) * act.r * k, act.y + Math.sin(a) * act.r * k, act.r * 0.22, 420, 2);
              }
            }
            const d = Phaser.Math.Distance.Between(act.x, act.y, this.player.x, this.player.y);
            const a = Phaser.Math.Angle.Between(act.x, act.y, this.player.x, this.player.y);
            if (this.defense?.patternHit) this.defense.patternHit(act, e, dmg);
            else if (d < act.r + 18 && Math.abs(Phaser.Math.Angle.Wrap(a - act.angle)) <= act.half) {
              this.damagePlayer(dmg, e, true);
              if (act.slowPlayer) this.slowPlayerFor(1500, 0.35);
            }
          },
        });
        break;
      }
      case 'summon': {
        // 1단계 회색갈기는 기존처럼 체력 배율 1, 2~20단계 소환수는 스테이지 체력 배율을 따른다
        const hpMult = e.def.behavior === 'graymane' ? 1 : this.director.hpMult;
        // 2~20단계: 전장 적이 200 이상이면 소환하지 않음(성능·폭증 방지). 1단계는 기존 그대로
        if (e.def.behavior !== 'graymane' && this.enemies.countActive() >= 200) break;
        // 보스전에는 일반 적 생성이 멈추므로(기존 규칙) 일반 소환형의 졸개 소환도 멈춘다. 보스·엘리트 소환은 그대로
        if (e.rank === 'normal' && this.director.boss && this.stage.id <= 20) break; // 21+: 보스전에도 잡몹이 나오므로 졸개 소환도 살림(1.0.7)
        for (let i = 0; i < act.count; i++) {
          const a = (i / act.count) * Math.PI * 2;
          const w = this.spawnEnemy(act.enemy, act.x + Math.cos(a) * 90, act.y + Math.sin(a) * 90, hpMult);
          w.damageMult = e.damageMult;
          e.minions.push(w);
        }
        this.cameras.main.shake(200, 0.004);
        break;
      }
      case 'shot':
      case 'orb': {
        const homing = act.kind === 'orb';
        const size = act.kind === 'shot' ? act.size : 1;
        // 맵 테마 탄(가시·초승달·화염구·얼음 조각·유령불·별빛). 추적 구체는 맵 색으로 물들임. 판정 반지름은 그대로
        // 챕터 2: 원거리 적마다 속성 탄 그림(CH2_ENEMY_SHOT, 12/24)이 있으면 그것. 크기·판정은 테마 탄과 같음
        const own = !homing && this.defense ? CH2_ENEMY_SHOT[e.kind] : undefined;
        const shotKey = own && this.textures.exists(own) ? own : this.atkShot;
        const img = !homing && shotKey
          ? this.add.image(act.x, act.y, shotKey).setDepth(9)
          : this.add.image(act.x, act.y, homing ? 'e-orb' : 'e-shot').setDepth(9).setScale(homing ? 1 : size);
        if (!homing && shotKey) img.setDisplaySize(46 * size, (46 * size * img.height) / img.width);
        if (homing) img.setTint(this.atk.warn);
        // 1.0.8: 쏘는 순간 적이 뒤로 반동 + 발사점 섬광(한 프레임에 여러 발이어도 한 번)
        if (e.active && e.muzzleAt !== this.elapsed) {
          e.muzzleAt = this.elapsed;
          e.kick = { ang: act.angle + Math.PI, dist: 6, left: 120, ms: 120 };
          const r0 = e.def.radius * 0.9;
          this.fx.burst(act.x + Math.cos(act.angle) * r0, act.y + Math.sin(act.angle) * r0, this.atk.fx, 5, 22, 14);
        }
        this.enemyShots.push({
          img, homing, speed: act.speed, vx: Math.cos(act.angle) * act.speed, vy: Math.sin(act.angle) * act.speed,
          life: act.kind === 'orb' ? act.lifeMs : 4000, damage: act.damage, r: homing ? 14 : 8 * (act.kind === 'shot' ? act.size : 1), src: e,
          barrage: act.kind === 'shot' && act.barrage,
        });
        break;
      }
      case 'lineHit': {
        // 2팀 12/23: 챕터 2는 직사각형 대신 빛줄기 + 성벽 윗선 띠(닿을 때만)
        const ownLine = this.defense?.sweepWarn?.(act);
        if (ownLine) {
          const dmg = act.damage * e.damageMult;
          this.hazards.push({ left: act.ms, objs: ownLine, run: () => { ownLine.forEach((o) => o.destroy()); this.defense!.patternHit!(act, e, dmg); } });
          break;
        }
        // 직선 범위(검기·뿌리·가시): 예고 직사각형 → 시간이 지나면 판정. 예고와 판정 위치가 같다.
        const cx = act.x + (Math.cos(act.angle) * act.length) / 2;
        const cy = act.y + (Math.sin(act.angle) * act.length) / 2;
        const warn = this.add.rectangle(cx, cy, act.length, act.width, this.atk.warn, 0.16).setStrokeStyle(4, this.atk.warn, 0.95).setRotation(act.angle).setDepth(4);
        const extra = [
          this.pulseHalo(this.add.rectangle(cx, cy, act.length + 8, act.width + 8).setStrokeStyle(12, this.atk.warn, 1).setRotation(act.angle)),
          ...this.telegraphCracks(act.x, act.y, [act.angle], act.length, act.ms, Math.max(18, Math.min(60, act.width * 0.7))),
        ];
        const dmg = act.damage * e.damageMult;
        this.hazards.push({
          left: act.ms,
          objs: [warn, ...extra],
          run: () => {
            warn.destroy();
            extra.forEach((o) => o.destroy());
            // 1.0.8: 단색 직사각형(0.5) 없앰 — 아래 맵 바닥 효과가 줄지어 터짐
            // 직선을 따라 맵 바닥 효과가 줄지어 터짐(얼음 가시 줄·불길 줄…)
            const n = Math.min(8, Math.max(2, Math.round(act.length / Math.max(act.width * 1.3, 70))));
            for (let i = 0; i < n; i++) {
              const d = ((i + 0.5) / n) * act.length;
              this.stampFx(act.x + Math.cos(act.angle) * d, act.y + Math.sin(act.angle) * d, act.width * 0.75, 420, 2);
            }
            const dx = this.player.x - act.x;
            const dy = this.player.y - act.y;
            const along = dx * Math.cos(act.angle) + dy * Math.sin(act.angle);
            const side = Math.abs(-dx * Math.sin(act.angle) + dy * Math.cos(act.angle));
            if (this.defense?.patternHit) this.defense.patternHit(act, e, dmg);
            else if (along > -18 && along < act.length + 18 && side < act.width / 2 + 18) this.damagePlayer(dmg, e, true);
          },
        });
        break;
      }
      case 'ringHit': {
        // 2팀 12/22: 챕터 2는 고리도 성벽 윗선 빛 띠(바깥 반지름) — 판정은 항상 성벽(1팀 확인). 챕터 1은 아래 기존 고리
        const ownRing = this.defense?.circleWarn?.({ x: act.x, r: act.outer, ms: act.ms });
        if (ownRing) {
          const dmg = act.damage * e.damageMult;
          this.hazards.push({
            left: act.ms,
            objs: ownRing,
            run: () => {
              ownRing.forEach((o) => o.destroy());
              this.defense!.patternHit!(act, e, dmg);
            },
          });
          break;
        }
        // 바깥으로 퍼지는 충격파: 안쪽 원은 안전(보스 가까이로 피함)
        const g = this.add.graphics({ x: act.x, y: act.y }).setDepth(4);
        if (act.band) {
          // 2페이즈 연속 고리: 그 띠만 빨갛게(안쪽 초록 안전 원 없음 — 여러 겹이 겹쳐 헷갈리지 않게)
          g.lineStyle(act.outer - act.inner, this.atk.warn, 0.16).strokeCircle(0, 0, (act.inner + act.outer) / 2);
        } else g.fillStyle(this.atk.warn, 0.14).fillCircle(0, 0, act.outer);
        g.fillStyle(0x0d0f14, 0.0).lineStyle(4, this.atk.warn, 0.95).strokeCircle(0, 0, act.outer).strokeCircle(0, 0, act.inner);
        const safe = this.add.circle(act.x, act.y, act.inner, 0x69f0ae, act.band ? 0 : 0.15).setDepth(4);
        const halo = this.add.graphics({ x: act.x, y: act.y });
        halo.lineStyle(12, this.atk.warn, 1).strokeCircle(0, 0, act.outer + 4);
        const extra = [this.pulseHalo(halo)];
        const dmg = act.damage * e.damageMult;
        this.hazards.push({
          left: act.ms,
          objs: [g, safe, ...extra],
          run: () => {
            g.destroy();
            safe.destroy();
            extra.forEach((o) => o.destroy());
            const wave = this.add.circle(act.x, act.y, act.inner).setStrokeStyle(8, this.atk.fx[0], 0.45).setDepth(8); // 1.0.8: 고리는 옅게(바닥 효과가 주인공)
            this.tweens.add({ targets: wave, radius: act.outer, alpha: 0.1, duration: 300, onComplete: () => wave.destroy() });
            // 고리를 따라 맵 바닥 효과를 둘러 찍는다
            const mid = (act.inner + act.outer) / 2;
            const band = Math.min(act.outer - act.inner, 2.2 * M);
            const n = Math.min(14, Math.max(6, Math.round((Math.PI * 2 * mid) / (band * 1.8))));
            const a0 = Math.random() * Math.PI;
            for (let i = 0; i < n; i++) {
              const a = a0 + (i / n) * Math.PI * 2;
              this.stampFx(act.x + Math.cos(a) * mid, act.y + Math.sin(a) * mid, band * 0.55, 420, 1);
            }
            const d = Phaser.Math.Distance.Between(act.x, act.y, this.player.x, this.player.y);
            if (this.defense?.patternHit) this.defense.patternHit(act, e, dmg);
            else if (d > act.inner - 18 && d < act.outer + 18) this.damagePlayer(dmg, e, true);
          },
        });
        break;
      }
      case 'slowZone': {
        const g = (slowZoneArt(this, act.x, act.y, act.r, this.atkDecal) as Phaser.GameObjects.Container | null) ?? this.add.circle(act.x, act.y, act.r, 0xb3e5fc, 0.22).setStrokeStyle(3, 0xe1f5fe, 0.8).setDepth(3);
        this.slowZones.push({ x: act.x, y: act.y, r: act.r, left: act.ms, slow: act.slow, g });
        break;
      }
      case 'pull': {
        this.pulls.push({ x: act.x, y: act.y, left: act.ms, speed: act.speed, g: pullChain(this) ?? this.add.graphics().setDepth(4) });
        break;
      }
      case 'mark': {
        // 낙인 표식: 드래곤 둘레 보라 고리가 조여 듦 → 끝나면 그 자리 1초 예고 폭발(update)
        const ring = this.add.circle(this.player.x, this.player.y, act.r).setStrokeStyle(6, 0xea80fc, 0.95).setFillStyle(0xea80fc, 0.12).setDepth(5);
        this.marks.push({ e, left: act.ms, r: act.r, damage: act.damage, ring });
        break;
      }
      case 'shield': {
        const ring = this.add.circle(e.x, e.y, e.def.radius + 12).setStrokeStyle(act.front ? 6 : 8, act.front ? 0xffd54f : 0x80d8ff, 0.9).setDepth(7);
        this.followFx.push({ obj: ring, target: e, left: act.ms });
        break;
      }
    }
  }

  /** 모든 공격(기본공격·스킬·화상)이 적에게 피해를 줄 때 거치는 한 곳 */
  private hitEnemy(enemy: Enemy, spec: HitSpec): boolean {
    if (!enemy.active || this.mode !== 'play') return false;
    // 전용 액티브 고정 피해(flat)는 DPS에 이미 공격력·보너스가 들어 있어 특성·감전·분노를 다시 곱하지 않는다(v1.3)
    const res = resolveDamage(this.stats, { ...spec, bonus: spec.flat != null ? 1 : this.damageBonus(enemy, spec) });
    // 7단계 방어형·보호막: 정면(또는 전체) 피해 감소. 1단계 적은 해당 없음(배율 1)
    const guard = this.defense?.ignoreGuard?.(spec.tag ?? spec.source) ? 1 : enemy.guardFactor(this.player.x, this.player.y);
    const dk = this.defense?.evoDmg?.(enemy, spec.tag ?? spec.source) ?? 1;
    const amount = guard === 1 && dk === 1 ? res.amount : Math.round(res.amount * guard * dk * 10) / 10;
    const crit = res.crit;
    const tag = spec.tag ?? spec.source;
    // 챕터 2: 드래곤별 피해 비중은 실제로 깎은 체력만(초과 피해 빼기, 12/21 외부 피드백). 원래 값은 dmgRaw
    if (this.defense) {
      this.dmgRaw[tag] = (this.dmgRaw[tag] ?? 0) + amount;
      this.logRank(tag, enemy, Math.min(amount, Math.max(0, enemy.hp)));
    }
    this.dmgLog[tag] = (this.dmgLog[tag] ?? 0) + (this.defense ? Math.min(amount, Math.max(0, enemy.hp)) : amount);
    if (import.meta.env.DEV && enemy.def.rank === 'boss') {
      this.bossDmgLog[tag] = (this.bossDmgLog[tag] ?? 0) + amount;
      const cv = enemy.exposeFrom('chain');
      if (cv > 0) this.bossDmgLog['chain-vuln'] = (this.bossDmgLog['chain-vuln'] ?? 0) + (amount * cv) / (1 + cv);
    }
    const colors = spec.colors ?? PALETTE[this.dragon.id];
    if (spec.source !== 'dot') {
      this.fx.hit(enemy.x, enemy.y, crit, colors);
      playSfx(this, crit ? 'sfx-crit' : 'sfx-hit', { pitch: 0.9 + Math.random() * 0.2 });
      // 타격감 P0: 그림만 살짝 밀림(필살기는 크게 + 그 적만 히트스톱)
      const ult = tag === 'signature';
      enemy.nudge(Math.atan2(enemy.y - this.player.y, enemy.x - this.player.x), ult ? HIT_FEEL.nudgeUltPx : HIT_FEEL.nudgePx, ult ? HIT_FEEL.nudgeUltMs : HIT_FEEL.nudgeMs);
      if (ult) enemy.freeze(HIT_FEEL.stopUltMs);
      this.defense?.hitFx?.(enemy, amount, crit, tag);
    }
    enemy.lastHitColors = colors;
    if (spec.source !== 'dot') this.dmgNums.add(enemy.x, enemy.y - 20, amount, crit, enemy); // 1.0.10: 일반·치명타 모두(치명타는 ★·주황·크게)
    if (spec.source === 'basic' && this.gear.lifesteal > 0) this.gearLifesteal(amount);
    if (enemy.hurt(amount, spec.source === 'dot' ? undefined : colors?.[colors.length - 1])) {
      this.killEnemy(enemy, tag);
      return true;
    }
    if (enemy.def.rank === 'normal') this.hitBars.show(enemy); // 1.1.3: 맞은 일반 몹만 잠깐(엘리트·보스는 위쪽 막대)
    return false;
  }

  /** 장비 흡혈: 기본 공격 피해의 x%를 회복, 1초에 최대 HP 1%까지 */
  private gearLifesteal(amount: number): void {
    if (this.elapsed - this.gearHealAt >= 1000) {
      this.gearHealAt = this.elapsed;
      this.gearHealUsed = 0;
    }
    const cap = this.stats.maxHp * 0.01;
    const heal = Math.min(amount * this.gear.lifesteal, cap - this.gearHealUsed);
    if (heal <= 0) return;
    this.gearHealUsed += heal;
    // 챕터 2: 목걸이 흡혈도 성벽으로(다른 회복과 같은 10초 5% 상한 안, 12/22)
    if (this.defense?.healWall) return void this.defense.healWall(heal / this.stats.maxHp, true);
    this.hp = Math.min(this.stats.maxHp, this.hp + heal);
  }

  /**
   * 대상에 따라 붙는 추가 배율: 드래곤 고유 특성(별 등급 강화 반영) × 감전.
   * 특성은 지속 피해(화상·중독 틱)에는 붙지 않는다.
   */
  private damageBonus(e: Enemy, spec: HitSpec): number {
    const t = this.dragon.trait;
    const v = t.value * this.traitMult;
    let add = 0;
    if (spec.source !== 'dot') {
      if (t.id === 'burnBonus' && e.burnCount > 0) add += v; // 레드: 5성부터 화상 상태 적 +20%(1~4성은 traitMult 0)
      if (t.id === 'slowBonus' && e.slowed) add += v; // 블루: 둔화된 적 +20%
      if (t.id === 'rootBonus' && e.rooted) add += v; // 블룸: 속박된 적 +20%
      if (t.id === 'returnBonus' && spec.tag === 'basic-return') add += v; // 스틸: 되돌아오는 원반 +20%
      if (t.id === 'bounceBonus' && spec.tag === 'basic-bounce') add += v; // 미러: 튕긴 탄 +15%
      if (t.id === 'eliteHunter' && e.rank !== 'normal') add += v; // 크로노: 엘리트·보스 +15%
      if (e.rank !== 'normal' && !this.defense) add += this.gear.giant; // 신화 발톱(12/21): 엘리트·보스 피해 +15%, 다른 보너스와 더하기(챕터 2는 defense.ts에서 거인 사냥과 더함)
      if (t.id === 'fullHp' && e.hp >= e.maxHp * 0.7) add += v; // 보이드: HP 70% 이상 +20%
      if (t.id === 'allBonus') add += v; // 오로라: 모든 피해 +10%
      if (spec.source === 'basic' && e.hp <= e.maxHp * 0.3) add += this.basicTraits.executeBonus; // 블랙: HP 30% 이하(특성 + 영구 성장)
    }
    let m = (1 + add) * e.vulnMult * e.exposeMult * this.attackMult(); // exposeMult = 1.0.5 취약(가장 큰 값 하나)
    if (spec.source === 'basic' && e.rank === 'normal') m *= BASIC_VS_NORMAL_MULT; // 평타 체감(2026-11-24)
    if (spec.tag === 'burn' && this.runes.burn > 0) m *= 1 + this.runes.burn; // 화염의 인장 룬
    return m;
  }

  /**
   * 떠오르는 글자(치명타 숫자·회복·알림). 최적화(2026-11-25): 글자 하나마다 새 Text를 만들고 지우면
   * 매번 캔버스·GPU 텍스처가 새로 생겨 후반 치명타가 몰릴 때 휴대폰에서 끊김 → 다 쓴 글자를 모아 두고 다시 쓴다(최대 24개).
   * 치명타 숫자는 동시에 12개까지만(넘으면 건너뜀 — 숫자가 너무 겹치면 어차피 읽을 수 없음).
   */
  private dmgNums!: DamageNumbers;
  private hitBars!: HitBars;
  private popPool: Phaser.GameObjects.Text[] = [];
  private popLive = 0;
  private popText(x: number, y: number, text: string, color: string, size = 26, optional = false): void {
    if (optional && this.popLive >= 12) return;
    const style = { fontFamily: 'sans-serif', fontSize: `${size}px`, fontStyle: 'bold', color, stroke: '#000', strokeThickness: 4 };
    const t = this.popPool.pop() ?? this.add.text(0, 0, '', style).setOrigin(0.5).setDepth(50);
    // 2026-12-03(토스 잡렉): 예전엔 setStyle·setText가 글자 캔버스를 두 번 그리고 GPU에 두 번 올렸음 → 스타일은 그리지 않고 바꾼 뒤 한 번만 그림(화면은 같음)
    t.style.setStyle(style, false);
    if (t.text !== text) t.setText(text);
    else t.updateText();
    t.setPosition(x, y).setAlpha(1).setVisible(true).setActive(true);
    this.popLive++;
    // 떠오름 18~28px · 450~650ms(기획 7.3)
    this.tweens.add({
      targets: t,
      y: y - 26,
      alpha: 0,
      duration: 560,
      ease: 'Quad.Out',
      onComplete: () => {
        this.popLive--;
        if (this.popPool.length < 24) this.popPool.push(t.setVisible(false).setActive(false));
        else t.destroy();
      },
    });
  }

  /** 기본 공격 한 묶음 발사: 발사점 섬광 + 그림 층 반동(좌표·충돌체는 그대로) + 발사음 1번 */
  private onFire(angle: number): void {
    this.signature.onVolley(); // 크로노·보이드·오로라: 기본 공격 N회마다 자동 고유 공격
    this.fx.muzzle(this.player.x, this.player.y, angle, 34, PALETTE[this.dragon.id]); // 1.0.8: 섬광 색 = 드래곤 속성(예전엔 모두 주황)
    this.fireAng = angle;
    this.lungeLeft = 140;
    const s = this.skin;
    this.tweens.killTweensOf(s);
    s.setScale(this.skinScale);
    this.tweens.add({ targets: s, scaleX: this.skinScale * 0.88, scaleY: this.skinScale * 1.1, duration: FX.recoilMs / 2, yoyo: true, ease: 'Quad.Out' });
    // 드래곤별 발사음 — 가장 잦은 소리라 앞 0.3초만·음량 60%(화염탄과 같은 기준)
    const fs = BASIC_FIRE_SFX[this.dragon.id];
    if (fs) playSfx(this, fs, { pitch: 0.95 + Math.random() * 0.1, vol: 0.6, maxMs: 300 });
  }

  /** 1.0.8: 액티브 스킬 발동 순간 드래곤 몸이 속성색으로 번쩍 + 둘레 입자(보기만) */
  private onSkillCast(): void {
    if (this.mode !== 'play') return;
    const col = PALETTE[this.dragon.id] ?? PALETTE.red;
    this.fx.burst(this.player.x, this.player.y, col, 8, 46, 14);
    const s = this.skin;
    if (!s || s === this.player) return;
    // 몸 그림 위에 같은 모양 속성색 실루엣을 겹쳐 번쩍(몸 색·스킨 색은 건드리지 않음)
    const f = this.add.image(s.x, s.y, s.texture.key, s.frame.name).setRotation(s.rotation).setScale(s.scaleX, s.scaleY).setFlipX(s.flipX).setDepth(s.depth + 0.01)
      .setTint(col[0]).setTintMode(Phaser.TintModes.FILL).setBlendMode(Phaser.BlendModes.ADD).setAlpha(0.7);
    this.tweens.add({ targets: f, alpha: 0, duration: 160, onUpdate: () => f.setPosition(s.x, s.y), onComplete: () => f.destroy() });
  }

  /** 1.0.8: 적 예고(hold) 동안 몸 뒤 빛이 커지고 진해짐, 예고가 끝난 적은 숨김 */
  private updateWindGlow(): void {
    for (const [e, g] of this.windGlow) {
      if (!e.active) {
        g.destroy();
        this.windGlow.delete(e);
      } else if (e.windup < 0) g.setVisible(false);
    }
  }

  private windGlowFor(e: Enemy, w: number): void {
    let g = this.windGlow.get(e);
    if (!g) {
      g = this.add.image(e.x, e.y, 'fx-dot').setBlendMode(Phaser.BlendModes.ADD).setDepth(e.depth - 0.05);
      this.windGlow.set(e, g);
    }
    const size = e.def.radius * (2.6 + 1.8 * w);
    g.setTint(this.atk.warn).setVisible(true).setPosition(e.x, e.y).setDisplaySize(size, size).setAlpha(0.35 + 0.5 * w);
  }

  /** 1.1.3 뼈 병사: 지금 누운 뼈 더미 */
  private piles = new Set<Enemy>();
  /** 뼈 더미 시간 줄이기 → 안 맞고 끝나면 다시 일어남 */
  private tickPiles(delta: number): void {
    for (const e of this.piles) {
      if (!e.active || e.pileLeft <= 0) {
        this.piles.delete(e);
        continue;
      }
      e.pileLeft -= delta;
      if (e.pileLeft > 0) continue;
      this.piles.delete(e);
      e.rise(e.def.revive?.hp ?? 0.3);
      this.fx.burst(e.x, e.y, [0x8ef07a, 0xe8e0c8], 8, e.def.radius * 2, 12);
    }
  }

  private killEnemy(enemy: Enemy, tag = ''): void {
    this.hitBars.release(enemy);
    // 1.1.3 뼈 병사: 처음 쓰러지면 보상 없이 뼈 더미로(다시 맞으면 여기로 다시 와서 진짜 처치)
    if (shouldPile({ rank: enemy.rank, revive: enemy.def.revive, revived: enemy.revived, pileLeft: enemy.pileLeft }, this.piles.size)) {
      enemy.toPile(enemy.def.revive!.ms);
      this.piles.add(enemy);
      return;
    }
    this.piles.delete(enemy);
    this.defense?.onKill(enemy);
    this.kills++;
    this.swarms?.onKill(enemy); // 21~30 분열 몹 → 작은 2마리
    const mini = !!this.swarms?.isMini(enemy);
    this.basic.onKill(enemy, tag.startsWith('basic'));
    this.defense?.subKill?.(enemy, tag); // 챕터 2 옆 칸: 그 드래곤의 처치 효과(화이트 처치 회복 · 블랙 파편 등)
    if (this.runes.killHealChance > 0 && Math.random() < this.runes.killHealChance) {
      // 챕터 2: 성벽을 채움(다른 회복과 같은 10초 5% 상한, 12/22)
      if (this.defense?.healWall) this.defense.healWall(0.02, true);
      else {
        const amount = Math.min(this.stats.maxHp - this.hp, this.stats.maxHp * 0.02); // 신성한 빛 룬
        if (amount > 0) this.hp += amount;
      }
    }
    if (enemy.rank === 'normal' && !enemy.def.noReward && !mini) {
      this.normalKills++; // 소환수·분신은 처치 수·웨이브 목표에 넣지 않음
      this.director.onNormalKill();
    }
    const d = this.director;
    if (d.isBoss(enemy)) {
      this.fx.bossDie(enemy.x, enemy.y, enemy.def.radius);
      playSfx(this, 'sfx-boss-die');
      const all = d.onBossKilled(enemy, this.elapsed); // 어려움 보스 2마리: 모두 잡아야 클리어
      enemy.destroy();
      if (all) this.clearSequence();
      return;
    }
    const eliteRes = enemy.rank === 'elite' && !d.isEscort(enemy) ? d.onEliteKilled(enemy, this.elapsed) : false;
    if (d.isEscort(enemy)) {
      // 보스 호위 엘리트: 경험치 + 엘리트 처치 수(미션)만. 상자·회복은 웨이브 엘리트에서만
      this.eliteKills++;
      this.dropGem(enemy.x, enemy.y, enemy.def.xp);
    } else if (eliteRes === 'member') {
      this.dropGem(enemy.x, enemy.y, enemy.def.xp); // 무리 중 한 마리: 경험치만(상자·회복은 무리를 다 잡았을 때 한 번)
    } else if (eliteRes === 'slot') {
      this.eliteKills++; // onEliteKilled가 슬롯마다 한 번만 true → 엘리트 보상도 한 번만
      this.spawnItem('box', enemy.x, enemy.y, true); // 엘리트: 스킬 강화 상자 확정(획득 전까지 유지)
      // 엘리트 처치 보상(한 번만): 대형 경험치 결정 + 최대 HP 12% 회복
      this.dropGem(enemy.x, enemy.y, enemy.def.xp);
      this.hp = Math.min(this.stats.maxHp, this.hp + this.stats.maxHp * REWARD.eliteHeal);
      this.popText(this.player.x, this.player.y - 50, `+${shownPower(this.stats.maxHp * REWARD.eliteHeal)} HP`, '#3ddc84');
      playSfx(this, 'sfx-heal');
    } else if (enemy.rank === 'normal' && !enemy.def.noReward && !mini) {
      // 21+: 보스전 잡몹·잡몹 패턴 몹은 보석을 일부만(S2_EXTRA_GEM_CHANCE) — 압박은 늘리고 성장은 그대로
      const extra = this.stage.id > 20 && (!!this.director.boss || !!this.swarms?.tagged(enemy));
      if (!extra || this.itemRng.frac() < S2_EXTRA_GEM_CHANCE) this.dropGem(enemy.x, enemy.y, enemy.def.xp);
      // 처치마다 한 번, 최대 1종. 오래 안 나오면 천장, 체력이 낮으면 물약 확률 ×2, 물약은 판당 상한
      let drop = decideDrop(this.dropState, this.itemRng.frac(), this.hp / this.stats.maxHp, this.hard ? 1 : (MID_EASE.potion[this.stage.id] ?? 1));
      // 매우 어려움 후보: 한 판 물약 상한을 낮춤(기본 6, 설정 없으면 그대로)
      if (drop === 'potion' && this.hard?.potionCap !== undefined && this.dropState.potions > this.hard.potionCap) drop = null;
      // 매우 어려움 후보 수식어: 일반 적 처치 시 확률로 예고 뒤 작은 폭발(설정 없으면 꺼짐)
      const burst = this.hard?.specialMechanic.deathBurst;
      if (burst && this.itemRng.frac() < burst.chance) this.spawnDeathBurst(enemy, burst);
      if (this.firstMagnetPending && this.elapsed >= ITEM_RULES.firstMagnetAtMs && drop !== 'magnet') {
        drop = 'magnet'; // 첫 판: 자석 확정 1번(주우면 다시 안 나옴)
        this.firstMagnetPending = false;
        this.dropState.sinceMagnet = 0;
        this.popText(enemy.x, enemy.y - 40, '경험치 자석! 주우면 보석이 모두 날아와요', '#4fc3f7', 22);
      }
      if (this.defense) drop = null; // 디펜스: 줍는 아이템 없음(방어선 위 줄에서 못 주움)
      if (drop === 'coin') this.dropCoin(enemy.x, enemy.y);
      else if (drop) this.spawnItem(drop, enemy.x, enemy.y, false);
    }
    // 타격감 P0: 속성색 파편, 같은 프레임 동시 처치는 한 번의 큰 연출 + 대량 처치 소리
    const colors = enemy.lastHitColors ?? PALETTE[this.dragon.id];
    if (this.fx.die(enemy.skin ?? enemy, colors?.[0], colors) === 'mass') playSfx(this, 'sfx-explode', { pitch: 0.8 });
    else playSfx(this, 'sfx-enemy-die', { pitch: 0.9 + Math.random() * 0.25 });
    enemy.destroy();
  }

  // ───────────────────────── 경험치·레벨업 ─────────────────────────

  /**
   * 경험치 보석: 양에 따라 색·크기·빛이 다르다(소량 파랑 · 중량 보라 · 대량 금빛 + 빛).
   * 공격 예고(깊이 3~4)보다 아래(깊이 2)에 그려 예고를 가리지 않는다.
   */
  private dropGem(x: number, y: number, value: number): Phaser.Physics.Arcade.Image | null {
    if (this.defense) {
      this.gainXp(value); // 디펜스: 보석 줍기 없이 처치 순간 경험치
      return null;
    }
    const tier = gemTier(value);
    const gem = this.physics.add.image(x, y, `gem-${tier}`).setDepth(2);
    this.gems.add(gem);
    if (this.tut?.left.includes('gem')) this.tutAsk('gem', { x, y });
    gem.setData({ value, kind: 'xp', tier });
    if (tier === 'large') this.tweens.add({ targets: gem, scale: 1.15, duration: 520, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    return gem;
  }

  /** 골드: 보석처럼 끌려와 줍는다(자석·클리어 회수 포함). 결과 정산의 "주운 골드" */
  private dropCoin(x: number, y: number): void {
    const c = this.physics.add.image(x, y, 'coin').setDepth(2);
    this.gems.add(c);
    c.setData({ value: ITEM_RULES.coinGold, kind: 'coin' });
    this.itemLog.drop.coin = (this.itemLog.drop.coin ?? 0) + 1;
  }

  /** 화면에 보석이 많이 쌓이면 가까운 경험치 보석끼리 합친다(총량은 그대로, 골드는 합치지 않음) */
  private mergeGems(): void {
    if (this.elapsed < this.gemMergeAt) return;
    this.gemMergeAt = this.elapsed + GEM_MERGE.everyMs;
    const list = (this.gems.getChildren() as Phaser.Physics.Arcade.Image[]).filter((g) => g.active && g.getData('kind') === 'xp' && !g.getData('pulled'));
    if (list.length <= GEM_MERGE.above) return;
    const groups = mergeGroups(list.map((g) => ({ x: g.x, y: g.y, value: g.getData('value') as number })), GEM_MERGE.radius);
    for (const grp of groups) {
      const head = list[grp[0]];
      let total = 0;
      for (const i of grp) total += list[i].getData('value') as number;
      const x = head.x;
      const y = head.y;
      for (const i of grp) list[i].destroy();
      this.dropGem(x, y, total);
    }
  }

  private pullGems(all: boolean): void {
    for (const obj of this.gems.getChildren()) {
      const gem = obj as Phaser.Types.Physics.Arcade.ImageWithDynamicBody;
      const d = Phaser.Math.Distance.Between(gem.x, gem.y, this.player.x, this.player.y);
      if (all || gem.getData('pulled') || d < this.stats.magnet) {
        gem.setData('pulled', true);
        this.physics.moveToObject(gem, this.player, all || gem.getData('magnet') ? 1400 : 600);
      }
    }
  }

  private collectGem(gem: Phaser.Physics.Arcade.Image): void {
    if (!gem.active) return;
    if (gem.getData('kind') === 'coin') {
      this.coinGold += gem.getData('value') as number;
      this.itemLog.pick.coin = (this.itemLog.pick.coin ?? 0) + 1;
      gem.destroy();
      playSfx(this, 'sfx-coin-pickup', { pitch: 0.95 + Math.random() * 0.1 });
      return;
    }
    const big = gem.getData('tier') === 'large';
    const value = gem.getData('value') as number;
    gem.destroy();
    this.fx.pickup(this.player.x, this.player.y);
    playSfx(this, big ? 'sfx-gem-big' : 'sfx-gem');
    if (big) this.popText(this.player.x, this.player.y - 46, '큰 경험치!', '#ffd54f', 22);
    this.gainXp(value);
  }

  /** 경험치 더하기 → 레벨업 카드(보석 줍기·디펜스 처치 공용) */
  private gainXp(value: number): void {
    this.xp += value * this.stats.xpMult * (this.hard?.xpMult ?? 1) * (this.defense?.xpK ?? 1);
    if (this.mode === 'clearing') return; // 클리어 중 회수한 경험치는 레벨업 카드를 띄우지 않는다
    const before = this.level;
    while (this.xp >= xpToNext(this.level)) {
      this.xp -= xpToNext(this.level);
      this.level++;
      this.pendingLevelUps++;
      this.choiceQueue.push('level');
    }
    if (this.level > before) {
      this.fx.levelUp(this.player.x, this.player.y);
      playSfx(this, 'sfx-levelup');
    }
    this.openNext();
  }

  /** 대기열 맨 앞의 선택창을 연다(전투 중일 때만). 레벨업이 여러 번이면 하나씩 차례로. */
  private openNext(): void {
    if (this.mode !== 'play' || this.choiceQueue.length === 0) return;
    if (this.choiceQueue[0] === 'start') this.openStartChoice();
    else if (this.choiceQueue[0] === 'level') this.openChoice();
    else if (this.choiceQueue[0] === 'evoBonus') this.openEvoBonus();
    else this.openBox();
  }

  private openChoice(): void {
    const reached = this.level - this.pendingLevelUps + 1;
    if (this.defense?.levelUp?.(reached)) return; // 챕터 2 디펜스 시험: 세 마리 기본 공격 강화 카드(개발 빌드만)
    const choices = rollOffer({ levels: this.upgradeLevels, playerLevel: reached, basicEverOffered: this.basicEverOffered, count: 3 + this.gear.extraCards }, () => this.rng.frac());
    if (choices.some((u) => u.kind === 'basic')) this.basicEverOffered = true;
    this.reroll.newScreen();
    this.rerollLevel = reached;
    this.showCards(`레벨 업! Lv.${reached}`, '', choices, false, true);
  }

  // ───── 광고 보고 새로고침(제작자 결정 2026-12-21, 규칙·광고·기록은 systems/skillReroll 공통) ─────
  private readonly reroll = new RerollCounter();
  private rerollBusy = false;
  private rerollLevel = 0;

  private drawReroll<T extends Phaser.GameObjects.GameObject>(add: (o: T) => T, y = 1110): void {
    const free = rerollFree();
    const msg = add(ktext(this, 360, y + 58, '', TYPE.tiny, COLOR.textSub, true, true).setOrigin(0.5).setDepth(UI_DEPTH + 12) as unknown as T);
    const btn = kitButton(this, 360, y, 420, 76, free ? '새로고침' : '▶ 광고 보고 새로고침', () => this.doReroll((t) => (msg as unknown as Phaser.GameObjects.Text).setText(t)), { kind: 'secondary', size: TYPE.body });
    add(btn.root.setDepth(UI_DEPTH + 12) as unknown as T);
    rerollTrack('reroll_shown', { where: 'ch1-levelup' });
  }

  /** 끝까지 본 경우(또는 영구 광고 생략권)에만 같은 레벨의 선택지를 새로 뽑음(방금 나온 카드는 되도록 뺌, 보장 규칙은 rollOffer 그대로) */
  private doReroll(note: (t: string) => void): void {
    if (this.rerollBusy || this.mode !== 'choose' || !this.reroll.canShow()) return;
    this.rerollBusy = true;
    void rerollRequest('ch1-levelup').then((r) => {
      this.rerollBusy = false;
      if (!this.sys.isActive() || this.mode !== 'choose') return;
      if (r !== 'ok') return note(r === 'cancelled' ? '광고를 끝까지 봐야 새로고침돼요' : '지금 볼 수 있는 광고가 없어요. 잠시 뒤 다시 눌러 주세요');
      const reached = this.rerollLevel;
      const prev = this.currentChoices;
      const choices = rerollFresh(() => rollOffer({ levels: this.upgradeLevels, playerLevel: reached, basicEverOffered: this.basicEverOffered }, () => this.rng.frac()), prev, (u) => u.id);
      if (choices.some((u) => u.kind === 'basic')) this.basicEverOffered = true;
      this.reroll.used();
      this.choiceLayer.forEach((o) => o.destroy());
      this.choiceLayer = [];
      this.showCards(`레벨 업! Lv.${reached}`, '', choices, false, true);
    });
  }

  /**
   * 어려움 시작 스킬 3장(기획서 3장): 첫 장은 공격 스킬을 반드시 포함, 둘째 장은 공격·범위 강화 포함(초반 새 액티브 보장 규칙과 같음),
   * 셋째 장은 자유. 레벨·경험치는 그대로(무료 제공), 카드에는 전후 수치·조합 태그가 그대로 보인다.
   */
  private openStartChoice(): void {
    const total = this.hard?.startingSkillChoices ?? 3;
    const k = total - this.choiceQueue.filter((c) => c === 'start').length + 1;
    const choices = rollOffer({ levels: this.upgradeLevels, playerLevel: k + 1, basicEverOffered: this.basicEverOffered, start: true }, () => this.rng.frac());
    if (k === 2 && !choices.some((u) => u.kind === 'active' || u.id === 'reach' || u.id === 'amp')) {
      // 둘째 장 보장: 공격 또는 범위 강화가 없으면 마지막 장을 액티브 강화(또는 마력 확장)로
      const alt = UPGRADES.find((u) => u.kind === 'active' && (this.upgradeLevels.get(u.id) ?? 0) > 0 && (this.upgradeLevels.get(u.id) ?? 0) < u.maxLevel)
        ?? UPGRADES.find((u) => u.id === 'reach' && (this.upgradeLevels.get(u.id) ?? 0) < u.maxLevel);
      if (alt && !choices.includes(alt)) choices[choices.length - 1] = alt;
    }
    if (choices.some((u) => u.kind === 'basic')) this.basicEverOffered = true;
    if (k === 1) playSfx(this, 'sfx-hard-start');
    this.showCards(`시작 스킬 ${k}/${total}`, this.difficulty === 'extreme' ? '매우 어려움: 전투 전에 스킬을 하나씩 골라요' : '어려움: 전투 전에 스킬을 하나씩 골라요', choices, false);
  }

  /** 1.0.5 진화 보너스: 진화 직후 한 번, 아직 없는 액티브 중 하나(칸이 다 찼으면 가진 액티브 강화, 그것도 없으면 골드) */
  private openEvoBonus(): void {
    const { kind, cards } = evoBonusOffer(this.upgradeLevels, () => this.rng.frac());
    const sub = kind === 'new' ? '진화 보너스: 새 스킬 선택' : kind === 'up' ? '진화 보너스: 액티브 칸이 다 차서 스킬 강화' : '진화 보너스: 보물';
    this.showCards('진화 보너스', sub, cards, false);
  }

  /** 스킬 강화 상자: 이미 가진 기본공격·액티브 중 더 올릴 수 있는 것 최대 3개 (새 스킬 없음) */
  private boxCandidates(): Upgrade[] {
    return UPGRADES.filter((u) => (u.kind === 'basic' || u.kind === 'active') && (this.upgradeLevels.get(u.id) ?? 0) > 0 && (this.upgradeLevels.get(u.id) ?? 0) < u.maxLevel);
  }

  private openBox(): void {
    const pool = this.boxCandidates();
    if (pool.length === 0) {
      // 그사이 모두 최대 레벨이 됐으면 회복 물약으로 대체
      this.choiceQueue.shift();
      this.applyItem('potion');
      this.openNext();
      return;
    }
    const choices = this.itemRng.shuffle([...pool]).slice(0, ITEM_RULES.boxChoices);
    this.showCards('스킬 강화 상자', '보유 스킬 중 하나를 골라 레벨을 올리세요', choices, true);
  }

  private showCards(title: string, subtitle: string, choices: Upgrade[], isBox: boolean, rerollable = false): void {
    this.mode = 'choose';
    this.physics.pause();
    this.time.paused = true;
    this.releaseStick();
    this.player.setVelocity(0, 0);
    this.drawHud();

    const oy = offY(this); // 세로가 긴 화면: 창을 실제 화면 가운데로
    const add = <T extends Phaser.GameObjects.GameObject>(o: T): T => {
      this.choiceLayer.push(o);
      (o as unknown as { setScrollFactor: (n: number) => void }).setScrollFactor(0);
      (o as unknown as { y: number }).y += oy;
      return o;
    };
    add(this.add.rectangle(360, 640, 720, fullH(this), 0x10131f, 0.7).setDepth(UI_DEPTH + 10));
    // 제목 리본(150~220ms 등장 — 기획 7.4)
    const rb = add(ribbon(this, 360, 300, 420, title, isBox ? 0xe0a032 : COLOR.ember, 78).setDepth(UI_DEPTH + 11));
    rb.setScale(0.6).setAlpha(0);
    this.tweens.add({ targets: rb, scale: 1, alpha: 1, duration: 190, ease: 'Back.Out' });
    const four = choices.length > 3; // 신화 반지 4장: 아래 안내 칸·"내 스킬" 버튼을 조금 아래로(4번째 카드 1056까지)
    const tipDy = four ? 50 : 0;
    if (subtitle) add(ktext(this, 360, 372, subtitle, TYPE.caption, COLOR.text, true, true).setOrigin(0.5).setDepth(UI_DEPTH + 11));
    // 첫 레벨업 안내(기획자 요청 6): 카드 종류 설명 — 고르면 다시 안 나옴
    const tip = !isBox && (!!this.tut?.left.includes('card') || !tipSeen('first-card')); // 안내가 뜨는 첫 화면은 새로고침 버튼 없음(같은 자리)
    if (!isBox && this.tut?.left.includes('card')) {
      // 첫 전투 튜토리얼: 카드 고르기 안내(기존 첫 카드 안내 대신, 카드 창이 이미 멈춰 있음)
      this.tut.left = this.tut.left.filter((s) => s !== 'card');
      add(plate(this, 360, 1150 + tipDy, 640, 150, { r: 22, fill: 0x1d3a52 }).setDepth(UI_DEPTH + 11));
      add(ktext(this, 360, 1124 + tipDy, TUT_TEXT.card, TYPE.caption, COLOR.gold, true, true).setOrigin(0.5).setDepth(UI_DEPTH + 12).setWordWrapWidth(600).setAlign('center'));
      add(ktext(this, 360, 1186 + tipDy, '액티브 = 자동 공격 기술 · 패시브 = 능력치', 18, COLOR.textSub, true, true).setOrigin(0.5).setDepth(UI_DEPTH + 12));
      markTip('first-card');
    } else if (!isBox && !tipSeen('first-card')) {
      add(plate(this, 360, 1150 + tipDy, 640, 150, { r: 22, fill: 0x1d3a52 }).setDepth(UI_DEPTH + 11));
      add(ktext(this, 360, 1112 + tipDy, '카드 하나를 골라 이번 판의 스킬을 키워요', TYPE.caption, COLOR.text, true, true).setOrigin(0.5).setDepth(UI_DEPTH + 12));
      add(ktext(this, 360, 1150 + tipDy, '액티브: 자동으로 나가는 공격 기술 · 패시브: 능력치 상승', 18, COLOR.textSub, true, true).setOrigin(0.5).setDepth(UI_DEPTH + 12));
      add(ktext(this, 360, 1184 + tipDy, '기본 공격: 드래곤의 기본 공격이 강해져요', 18, COLOR.textSub, true, true).setOrigin(0.5).setDepth(UI_DEPTH + 12));
    }
    choices.forEach((u, i) => {
      const y = four ? 460 + i * 172 : 500 + i * 204;
      const next = (this.upgradeLevels.get(u.id) ?? 0) + 1;
      const tag =
        isBox ? `Lv.${next - 1} → Lv.${next}${next === u.maxLevel ? (u.kind === 'basic' ? ' 진화!' : ' (최대)') : ''}` :
        u.kind === 'filler' ? '' :
        u.kind === 'evolve' ? '진화!' :
        u.kind === 'basic' ? `Lv.${next}${next === u.maxLevel ? ' 진화!' : ''}` :
        next === 1 ? (u.kind === 'active' ? '새 스킬!' : '새 패시브!') :
        `Lv.${next}${next === u.maxLevel ? ' (최대)' : ''}`;
      const kc = KIND_COLOR[u.kind];
      const card = add(plate(this, 360, y, 640, 182, { r: 24, gold: isBox || u.kind === 'evolve', fill: u.kind === 'evolve' ? 0x3a2f14 : 0x2b2442 }).setDepth(UI_DEPTH + 11));
      if (four) card.setScale(1, 160 / 182);
      const side = this.add.graphics();
      side.fillStyle(kc, 0.35).fillRoundedRect(-315, -83, 150, 166, { tl: 20, bl: 20, tr: 0, br: 0 });
      card.add(side);
      const key = upgradeIcon(u, this.dragon.id);
      // 기본 공격 카드: 이번 레벨 효과(발사 +1·주기 −%·피해 +%·진화)
      const lv = this.dragon.basic.levels;
      const fx = u.kind === 'basic' && lv[next - 1] ? ch1LevelEffect(lv[next - 2], lv[next - 1], next === u.maxLevel) : null;
      // 12/23 제작자: 챕터 1은 원래의 기본 공격 그림을 그대로 크게 보여 주고, 이번 레벨 효과는 오른쪽 아래 숫자로만(진화 카드만 빛줄기·금테)
      const drew = fx?.effect === 'evolve' && cardEffectIcon(this, card, -240, 0, 124, { effect: fx.effect, dragonId: this.dragon.id, label: fx.label, dragonKey: key ?? undefined });
      if (!drew && key && this.textures.exists(key)) {
        card.add(this.add.image(-240, 0, key).setDisplaySize(124, 124));
        if (fx?.label) card.add(ktext(this, -180, 48, fx.label, 30, fx.label.startsWith('−') ? COLOR.ok : COLOR.gold, true, true).setOrigin(1, 0.5));
      } else if (!drew) card.add(this.add.text(-240, 0, u.icon, { fontFamily: 'sans-serif', fontSize: '64px' }).setOrigin(0.5));
      card.add(badge(this, -100, -52, KIND_LABEL[u.kind], kc));
      if (tag) card.add(ktext(this, -20, -52, tag, TYPE.tiny, next === 1 || tag.includes('진화') ? COLOR.gold : COLOR.textSub, true, true).setOrigin(0, 0.5));
      // 조합 태그(화염·빙결·연쇄·범위 …) — 카드 오른쪽 위
      if (u.tags?.length) card.add(ktext(this, 300, -56, u.tags.map((t) => `#${t}`).join(' '), 17, 0xffd9a8, true, true).setOrigin(1, 0.5));
      card.add(ktext(this, -140, -16, `${i + 1}. ${u.name}`, TYPE.heading, COLOR.text, true, true).setOrigin(0, 0.5));
      // 설명은 회색 한 줄만(제작자 2026-11-25: 범위·각도 같은 노란 숫자 줄은 없앰, "피해 +15%" → "피해 15% 증가")
      const desc = getLang() === 'ko' ? plainPct(u.describe(next)) : u.describe(next);
      const dt = ktext(this, -140, 30, desc, 20, COLOR.textSub, true, false, { wordWrap: { width: 450 }, align: 'left' }).setOrigin(0, 0.5); // 줄바꿈 폭·정렬을 만들 때 넣어 한 번만 그림
      // 긴 설명(영어 새 스킬 등 3줄)이 이름과 겹치지 않게: 이름 아래에서 시작해 아래로, 글씨 조금 작게(11/30 점검)
      if (dt.height > 52) dt.setFontSize(18).setOrigin(0, 0).setY(10);
      card.add(dt);
      // 지금 보유한 스킬과 어울리는 카드
      const syn = synergyWith(u, this.upgradeLevels);
      const mat = evoMaterialFor(u, this.upgradeLevels); // 1.0.5: 진화가 가까운 스킬의 짝 패시브
      if (mat) card.add(badge(this, 196, -94, `진화 재료 · ${mat}`, 0xb8860b));
      else if (syn) {
        const sb = badge(this, 196, -94, `보유 스킬과 연계 · ${syn}`, 0x2e9d6a);
        card.add(sb);
      }
      card.setInteractive({ useHandCursor: true });
      card.on('pointerover', () => card.setScale(1.02));
      card.on('pointerout', () => card.setScale(1));
      card.on('pointerdown', () => this.pickChoice(i));
      // 카드가 차례로 들어오기(짧게)
      card.setAlpha(0).setX(360 + 40);
      this.tweens.add({ targets: card, alpha: 1, x: 360, duration: 160, delay: 60 + i * 60, ease: 'Quad.Out' });
    });
    // 비교표 ③: 카드 아래 작은 "내 스킬" 버튼(첫 카드 안내 판 1075~ 위, 카드 3장 배치는 그대로) → 보유 스킬 판을 겹쳐 띄움
    add(kitButton(this, 360, four ? 1094 : 1036, 200, 56, '내 스킬', () => this.openOwnedSkills(), { kind: 'secondary', size: TYPE.caption }).root.setDepth(UI_DEPTH + 12));
    // 광고 보고 새로고침(dev-1.1.5): "내 스킬" 아래 — 3장이면 1110, 4장이면 "내 스킬"(1094)과 안 겹치게 1166(merge-115)
    if (rerollable && !tip && this.reroll.canShow()) this.drawReroll(add, four ? 1166 : 1110);
    this.currentChoices = choices;
  }

  /** 레벨업 화면의 "내 스킬" 판 — 카드 선택은 멈춘 채 위에 겹치고, 닫으면 그대로 카드 선택 */
  private openOwnedSkills(): void {
    if (this.mode !== 'choose' || this.ownedLayer.length) return;
    const oy = offY(this);
    const add = <T extends Phaser.GameObjects.GameObject & { setScrollFactor: (n: number) => T; setDepth: (n: number) => T }>(o: T): T => {
      this.ownedLayer.push(o);
      (o as unknown as { y: number }).y += oy;
      return o.setScrollFactor(0).setDepth(UI_DEPTH + 40);
    };
    const close = () => {
      this.ownedLayer.forEach((o) => o.destroy());
      this.ownedLayer = [];
    };
    add(this.add.rectangle(360, 640, 720, fullH(this), 0x10131f, 0.75)).setInteractive().on('pointerdown', close);
    add(plate(this, 360, 640, 668, 860, { r: 28 })).setInteractive(); // 판 안을 눌러도 닫히지 않게
    this.drawOwnedSkills(add, 270);
    add(kitButton(this, 360, 1010, 260, 80, '닫기', close, { kind: 'cta', size: TYPE.heading }).root);
  }

  private pickChoice(index: number): void {
    const u = this.currentChoices[index];
    if (this.mode !== 'choose' || !u) return;
    markTip('first-card');
    if (u.id === 'heal') {
      this.hp = Math.min(this.stats.maxHp, this.hp + this.stats.maxHp * 0.3);
      playSfx(this, 'sfx-heal');
    } else if (u.id === 'gold') {
      this.treasureGold += 20;
      playSfx(this, 'sfx-coin-pickup');
    }
    else {
      const next = (this.upgradeLevels.get(u.id) ?? 0) + 1;
      const beforeMax = this.stats.maxHp;
      u.apply?.(this.stats, next);
      this.hp += this.stats.maxHp - beforeMax;
      this.upgradeLevels.set(u.id, next);
      if (u.kind === 'evolve') {
        // 1.0.5 진화: 금빛 번쩍임 + 소리 + 글씨
        playSfx(this, SKILL10_SFX.evolve);
        this.cameras.main.flash(220, 255, 214, 110);
        this.popText(this.player.x, this.player.y - 70, u.name, '#ffd34d', 36);
        this.choiceQueue.splice(1, 0, 'evoBonus'); // 진화 보너스 창을 바로 다음에(한 번)
      }
    }
    this.ownedLayer.forEach((o) => o.destroy());
    this.ownedLayer = [];
    this.choiceLayer.forEach((o) => o.destroy());
    this.choiceLayer = [];
    this.currentChoices = [];
    if (this.choiceQueue.shift() === 'level') this.pendingLevelUps--;
    this.mode = 'play';
    this.physics.resume();
    this.time.paused = false;
    this.openNext();
  }

  // ───────────────────────── 전투 아이템 (v1.2) ─────────────────────────

  /** 몬스터가 죽은 자리에 아이템 생성. 투기장 밖이면 안쪽으로 당긴다. persistent = 엘리트 확정 상자 */
  private spawnItem(id: ItemId, x: number, y: number, persistent: boolean): void {
    if (id === 'box' && this.boxCandidates().length === 0) id = 'potion'; // 모든 스킬 만렙이면 물약으로
    ({ x, y } = clampToArena(this.arena, x, y, 50)); // 벽·장애물 안이면 밖으로
    const it = this.physics.add.image(x, y, `item-${id}`).setDepth(2.5); // 공격 예고보다 아래
    if (id !== 'coin' && id !== 'box' && this.tut?.left.includes('item') && !this.tut.left.includes('warn')) this.tutAsk('item', { x, y });
    this.items.add(it);
    it.setData({ id, expireAt: persistent ? Infinity : this.elapsed + ITEM_RULES.lifetimeMs });
    this.tweens.add({ targets: it, scale: 1.15, duration: 500, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    this.itemLog.drop[id] = (this.itemLog.drop[id] ?? 0) + 1;
    this.stageLog.push({ name: 'item:drop', at: Math.round(this.elapsed), data: { id, persistent } });
  }

  private updateItems(): void {
    for (const obj of [...this.items.getChildren()]) {
      const it = obj as Phaser.Physics.Arcade.Image;
      const left = (it.getData('expireAt') as number) - this.elapsed;
      if (left <= 0) it.destroy();
      else if (left < ITEM_RULES.blinkMs) it.setAlpha(Math.floor(left / 200) % 2 ? 0.35 : 1);
    }
    const shield = this.shieldUntil > this.elapsed;
    this.shieldFx.setVisible(shield).setPosition(this.player.x, this.player.y);
    if (shield && this.shieldUntil - this.elapsed < 5000) this.shieldFx.setAlpha(Math.floor(this.elapsed / 200) % 2 ? 0.4 : 1);
    else this.shieldFx.setAlpha(1);
  }

  private pickItem(it: Phaser.Physics.Arcade.Image): void {
    if (!it.active || this.mode !== 'play') return;
    const id = it.getData('id') as ItemId;
    it.destroy();
    this.itemLog.pick[id] = (this.itemLog.pick[id] ?? 0) + 1;
    this.stageLog.push({ name: 'item:pickup', at: Math.round(this.elapsed), data: { id } });
    if (id === 'box') {
      if (this.boxCandidates().length === 0) return this.applyItem('potion');
      this.popText(this.player.x, this.player.y - 60, ITEMS.box.name, ITEMS.box.color);
      this.choiceQueue.push('box');
      this.openNext();
      return;
    }
    this.applyItem(id);
  }

  /** 즉시 발동 아이템(물약·자석·수호막) */
  private applyItem(id: ItemId): void {
    const at = (t: string) => this.popText(this.player.x, this.player.y - 60, t, ITEMS[id].color);
    if (id === 'potion') {
      // 연구소·용의 심장이 반영된 실제 최대 HP의 25%, 최대 HP는 넘지 않음
      const heal = Math.min(this.stats.maxHp - this.hp, this.stats.maxHp * ITEM_RULES.potionHeal);
      this.hp += heal;
      at(`회복 +${shownPower(heal)}`);
      playSfx(this, 'sfx-heal');
    } else if (id === 'magnet') {
      for (const g of this.gems.getChildren()) g.setData({ pulled: true, magnet: true });
      at('경험치 자석!');
      playSfx(this, 'sfx-gem-big');
      if (this.firstMagnetPending || !tipSeen('first-magnet')) {
        markTip('first-magnet');
        this.firstMagnetPending = false;
      }
    } else if (id === 'shield') {
      this.shieldUntil = this.elapsed + ITEM_RULES.shieldMs; // 최대 1개, 다시 얻으면 60초로 갱신
      at('용의 수호막!');
      playSfx(this, 'sfx-shield');
    }
  }

  // ───────────────────────── 피해 ─────────────────────────

  /**
   * 드래곤이 받는 피해. 엘리트·보스의 한 방은 최대 HP의 35%를 넘지 않는다(기획서 5장).
   * pattern=true면 무적 시간과 상관없이 들어간다(예고된 큰 공격).
   */
  // ───────── 맵 테마 공격 효과(B안 2026-11-25) ─────────
  private atk = attackTheme(1);
  private atkDecal: string | null = null;
  private atkShot: string | null = null;
  private atkStamps = 0;

  /** 맵 바닥 효과를 한 번 찍고(크게 → 사라짐) 테마 입자를 튀긴다. 동시에 40개 넘으면 그림은 생략(판정과 무관) */
  /**
   * 1.0.8 적 공격 예고 보강(제작자: 단색 면만 있으면 밋밋함, 회피 정보는 지금 이상으로 선명하게):
   * 기존 진한 테두리·옅은 면은 그대로 두고, 바깥에 맥동하는 빛 테두리를 한 겹 더한다(두께 12, 알파 0.15 ↔ 0.55).
   */
  private pulseHalo(g: Phaser.GameObjects.Shape | Phaser.GameObjects.Graphics): Phaser.GameObjects.GameObject {
    g.setDepth(3.95).setAlpha(0.15);
    const tw = this.tweens.add({ targets: g, alpha: 0.55, duration: 220, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    g.once(Phaser.GameObjects.Events.DESTROY, () => tw.remove()); // 무한 반복 트윈이 지운 물체에 남아 쌓이지 않게
    return g;
  }

  /** 예고 동안 바닥 균열(fx-fault-crack)이 (x, y)에서 angles 방향으로 len까지 번져 나감(ms에 끝까지). 그림이 없으면 빈 배열 */
  private crackLive = 0;
  private telegraphCracks(x: number, y: number, angles: number[], len: number, ms: number, thick = Math.max(18, Math.min(46, len * 0.22))): Phaser.GameObjects.GameObject[] {
    if (!this.textures.exists('fx-fault-crack') || BattleFx.quality < 1 || this.crackLive >= 24) return []; // 동시 24장까지(보스 원형 연타 때 수백 장 방지)
    return angles.map((a) => {
      this.crackLive++;
      const c = this.add.image(x, y, 'fx-fault-crack').setOrigin(0, 0.5).setRotation(a).setDepth(3.97).setAlpha(0.55).setDisplaySize(len * 0.12, thick)
        .setTint(this.atk.warn).setTintMode(Phaser.TintModes.FILL); // 맵 예고색으로 채움(용암색 그대로면 얼음 맵 등에서 어색)
      this.tweens.add({ targets: c, displayWidth: len, alpha: 0.9, duration: ms * 0.9, ease: 'Quad.Out' });
      c.once(Phaser.GameObjects.Events.DESTROY, () => this.crackLive--);
      return c;
    });
  }

  private stampFx(x: number, y: number, r: number, ms = 520, sparks = 5): void {
    if (this.atkDecal && this.atkStamps < 40 * BattleFx.quality) {
      this.atkStamps++;
      const img = this.add.image(x, y, this.atkDecal).setDisplaySize(r * 2.2, r * 2.2).setDepth(8).setRotation(Math.random() * Math.PI * 2).setAlpha(0.95);
      this.tweens.add({
        targets: img, alpha: 0, scaleX: img.scaleX * 1.12, scaleY: img.scaleY * 1.12, duration: ms, ease: 'Quad.In',
        onComplete: () => {
          img.destroy();
          this.atkStamps--;
        },
      });
    }
    if (sparks > 0 && BattleFx.quality >= 1) this.fx.burst(x, y, this.atk.fx, sparks, r * 0.9, Math.max(10, Math.min(22, r * 0.25)));
  }

  private damagePlayer(amount: number, src?: Enemy, pattern = false, mapKind?: 'aura' | 'trap'): void {
    if (this.mode !== 'play' || this.invulnerable || this.defense) return; // 디펜스: 드래곤은 맞지 않음(방어선이 맞음)
    if (!pattern && this.time.now < this.invincibleUntil) return;
    // 용의 수호막: 피해 계산보다 먼저. 한 번 막고 사라지며, 막은 뒤에도 평소처럼 0.5초 무적
    if (this.shieldUntil > this.elapsed) {
      this.shieldUntil = 0;
      this.itemLog.shieldBlocks++;
      this.invincibleUntil = this.time.now + 500;
      this.stageLog.push({ name: 'shield:block', at: Math.round(this.elapsed), data: { amount } });
      const burst = this.add.circle(this.player.x, this.player.y, 44).setStrokeStyle(6, 0x9be7ff).setDepth(12);
      this.tweens.add({ targets: burst, scale: 2, alpha: 0, duration: 350, onComplete: () => burst.destroy() });
      this.popText(this.player.x, this.player.y - 60, '방어!', '#9be7ff');
      playSfx(this, 'sfx-shield');
      return;
    }
    // 신화 갑주(12/21): 수호막이 없을 때 피해 한 번을 막음(보스 공격 포함), 막은 뒤 guardSec초 다시 셈
    if (this.gear.guardSec > 0 && this.elapsed >= this.guardReadyAt) {
      this.guardReadyAt = this.elapsed + this.gear.guardSec * 1000;
      this.invincibleUntil = this.time.now + 500;
      this.stageLog.push({ name: 'guard:block', at: Math.round(this.elapsed), data: { amount } });
      const burst = this.add.circle(this.player.x, this.player.y, 44).setStrokeStyle(6, 0x9be7ff).setDepth(12); // 수호막 연출 재사용(기획팀)
      this.tweens.add({ targets: burst, scale: 2, alpha: 0, duration: 350, onComplete: () => burst.destroy() });
      this.popText(this.player.x, this.player.y - 60, '방어!', '#9be7ff');
      playSfx(this, 'sfx-shield');
      return;
    }
    // 상한 기준 = 연구소 강화 전 최대 HP(기본 + 전투 중 패시브). 연구소 Lv.0이면 4단계와 똑같다.
    // 맵 기믹(근접 피해·방해 요소)도 한 번에 최대 HP의 20%까지(봇 측정 2026-11-25: 상한이 없어 0.5초 만에 HP가 다 닳는 구간이 있었음)
    const cap = src ? (src.rank === 'normal' && this.stage.id > 20 ? HIT_CAP_S2_NORMAL : HIT_CAP[src.rank]) * (this.stats.maxHp - this.permHpBonus) : mapKind ? BURST_CAP.mapHit * (this.stats.maxHp - this.permHpBonus) : Infinity;
    // 받는 피해 감소: 드래곤 특성·장비(damageTaken) × 전용 액티브(신성한 가호·대지의 수호) × 고대의 보호막
    const aegis = 1; // 고대의 보호막은 룬(받는 피해 감소)으로 바뀌어 능력치에 이미 들어감
    // 약화된 적(샌드 모래 산탄)은 주는 피해가 줄고, 샌드 특성은 약화된 적에게 받는 피해를 한 번 더 줄인다
    let weak = src ? src.weakMult : 1;
    if (src?.weakened && this.dragon.trait.id === 'weakGuard') weak *= 1 - this.dragon.trait.value * this.traitMult;
    // 첫 전투 보호(2026-11-23 제보: 쉬움 1단계 13초 만에 사망 — 조작이 익숙하지 않아 무리 속으로 들어감):
    // 쉬움 1단계 처음 60초만 몸 부딪힘 피해 ×0.75. 보스·패턴 공격은 그대로
    const rookie = src && !pattern && this.difficulty === 'easy' && this.stage.id === 1 && this.elapsed < 60_000 ? 0.75 : 1;
    let dmg = Math.min(amount * rookie * weak * this.stats.damageTaken * (1 - this.signature.reduce) * aegis, cap);
    // 연속 피해 상한(src/data/attackThemes.ts BURST_CAP): 엘리트·보스·맵 기믹에게 1초 안에 받는 피해 합계는 최대 HP의 50%까지
    if (src ? src.rank !== 'normal' : !!mapKind) {
      this.burstLog = this.burstLog.filter((b) => this.elapsed - b.at < BURST_CAP.windowMs);
      const used = this.burstLog.reduce((s, b) => s + b.dmg, 0);
      const room = BURST_CAP.ratio * (this.stats.maxHp - this.permHpBonus) - used;
      if (dmg > room) this.burstCut += dmg - Math.max(0, room); // 봇 측정: 상한이 막은 피해
      dmg = Math.max(0, Math.min(dmg, room));
      this.burstLog.push({ at: this.elapsed, dmg });
    }
    this.hitLog.push({ at: Math.round(this.elapsed), dmg: Math.round(dmg), rank: src ? src.rank : mapKind ?? 'map', pattern, who: src ? src.kind : mapKind ?? 'map' });
    dmg = this.newSkills.absorb(dmg); // 1.0.5 비늘 방벽: 상한 계산 뒤 보호막이 먼저 받음
    this.hp -= dmg;
    this.hurtLog.total += dmg;
    if (mapKind) this.hurtLog[mapKind] += dmg;
    this.invincibleUntil = this.time.now + 500;
    // 장비 가시: 나를 때린 적에게 받은 피해의 x% 되돌림(엘리트·보스에게도, 고정 피해)
    if (src?.active && this.gear.thorns > 0) this.hitEnemy(src, { source: 'active', coef: 0, flat: dmg * this.gear.thorns, tag: 'thorns' });
    // 연출(기획 7.4): 그림 층만 붉게 80~120ms, 화면 흔들림은 큰 피해(최대 HP 15% 이상)만·300ms 간격
    this.fx.playerHit(this.skin, dmg >= this.stats.maxHp * 0.15);
    playSfx(this, 'sfx-player-hit');
    if (this.hp <= 0) this.onDown();
  }

  // ───────────────────────── 광고 보고 부활 (2026-11-26 제작자 요청) ─────────────────────────

  /**
   * 체력이 0: 광고를 쓸 수 있고 이번 판에 아직 부활하지 않았으면 부활 창, 아니면 실패.
   * 1.0.5(제작자 2026-11-29 "죽었는데 HP 20이 남아 보여 죽은 줄 모름"): 몸 부딪힘(물리 겹침)으로 죽으면 update가 바로 멈춰
   * HUD가 마지막 값 그대로였음 → 쓰러진 순간 HP 0으로 다시 그리고, 짧은 쓰러짐 연출(약 0.9초) 뒤에 창·결과.
   * 연출 중에도 mode가 'revive'라 남은 투사체·적 피해는 들어오지 않는다(damagePlayer가 play일 때만).
   */
  private onDown(): void {
    if (this.mode !== 'play') return this.fail('dead');
    this.hp = 0;
    this.mode = 'revive';
    this.physics.pause();
    this.releaseStick();
    this.player.setVelocity(0, 0);
    this.drawHud();
    this.stageLog.push({ name: 'player:down', at: Math.round(this.elapsed), data: {} });
    this.deathFx(() => {
      if (!this.sys.isActive() || this.mode !== 'revive') return;
      // 광고를 지금 바로 보여 줄 수 있을 때만 창을 띄운다(AdMob 승인 전·광고 재고 없음이면 바로 결과로)
      // 영구 광고 생략권(2026-12-20)이 있으면 광고 준비와 상관없이 창을 띄운다(한 판 1번은 그대로)
      if (this.revived || !adRewardReady(Progress.load(), 'revive')) return this.fail('dead');
      this.time.paused = true;
      this.drawRevive();
    });
  }

  private deathLayer: Phaser.GameObjects.GameObject[] = [];

  /** 쓰러짐 연출: 붉은 번쩍임·화면 붉어짐 → 드래곤이 기울며 흐려짐 → "쓰러졌어요!" → done(약 0.9초) */
  private deathFx(done: () => void): void {
    const cam = this.cameras.main;
    cam.flash(220, 200, 20, 20);
    cam.shake(260, 0.006); // 패배 소리는 결과 화면에서 한 번만
    const oy = offY(this);
    const veil = this.add.rectangle(360, 640 + oy, 720, fullH(this) + 200, 0x7a0010, 0).setScrollFactor(0).setDepth(UI_DEPTH + 40);
    this.deathLayer.push(veil);
    this.tweens.add({ targets: veil, fillAlpha: 0.38, duration: 600, ease: 'Quad.Out' });
    const who = [this.player, ...(this.skin && this.skin !== this.player ? [this.skin] : [])] as (Phaser.GameObjects.GameObject & { setTint?: (c: number) => unknown })[];
    for (const o of who) o.setTint?.(0xff8080);
    this.tweens.add({ targets: this.player, rotation: 1.35, alpha: 0.45, duration: 700, ease: 'Quad.In' });
    if (this.skin && this.skin !== this.player) this.tweens.add({ targets: this.skin, alpha: 0.45, duration: 700, ease: 'Quad.In' });
    const label = ktext(this, 360, 560 + oy, '쓰러졌어요!', 64, COLOR.danger, true, true).setOrigin(0.5).setScrollFactor(0).setDepth(UI_DEPTH + 41).setAlpha(0).setScale(0.6);
    this.deathLayer.push(label);
    this.tweens.add({ targets: label, alpha: 1, scale: 1, duration: 260, delay: 380, ease: 'Back.Out' });
    this.tweens.add({ targets: veil, fillAlpha: 0.38, duration: 900, onComplete: () => {
      this.deathLayer.forEach((o) => o.destroy());
      this.deathLayer = [];
      done();
    } });
  }

  /** 부활: 쓰러짐 연출로 바꾼 모습 되돌리기 */
  private standUp(): void {
    this.tweens.killTweensOf(this.player);
    this.player.setRotation(0).setAlpha(1).clearTint();
    if (this.skin && this.skin !== this.player) {
      this.tweens.killTweensOf(this.skin);
      const sk = this.skin as unknown as { setAlpha: (n: number) => unknown; clearTint?: () => unknown };
      sk.setAlpha(1);
      sk.clearTint?.();
    }
  }

  private drawRevive(note = ''): void {
    this.pauseLayer.forEach((o) => o.destroy());
    this.pauseLayer = [];
    const oy = offY(this);
    const add = <T extends Phaser.GameObjects.GameObject & { setScrollFactor: (n: number) => T; setDepth: (n: number) => T }>(o: T): T => {
      this.pauseLayer.push(o);
      (o as unknown as { y: number }).y += oy;
      return o.setScrollFactor(0).setDepth(UI_DEPTH + 50);
    };
    add(this.add.rectangle(360, 640, 720, fullH(this), 0x10131f, 0.72));
    add(plate(this, 360, 680, 620, 560, { r: 28 }));
    add(ribbon(this, 360, 420, 420, '쓰러졌어요!', COLOR.danger, 74));
    const skip = hasAdSkip(Progress.load());
    add(ktext(this, 360, 540, skip ? '광고 없이 체력을 가득 채워\n이 자리에서 다시 싸울 수 있어요' : '광고를 보면 체력을 가득 채워\n이 자리에서 다시 싸울 수 있어요', TYPE.body, COLOR.text, true, true).setOrigin(0.5).setAlign('center').setLineSpacing(10));
    add(ktext(this, 360, 618, '한 판에 한 번', TYPE.caption, COLOR.gold, true, true).setOrigin(0.5));
    if (note) add(ktext(this, 360, 660, note, TYPE.tiny, COLOR.textSub, true, true).setOrigin(0.5));
    add(kitButton(this, 360, 740, 460, 96, skip ? '바로 부활' : '▶ 광고 보고 부활', () => this.doRevive(), { kind: 'cta', size: TYPE.heading }).root);
    add(kitButton(this, 360, 860, 460, 80, '결과 보기', () => this.giveUpRevive(), { kind: 'secondary', size: TYPE.body }).root);
  }

  private doRevive(): void {
    if (this.reviveBusy || this.mode !== 'revive') return;
    if (hasAdSkip(Progress.load())) return this.reviveNow(true); // 영구 광고 생략권: 광고 없이 바로
    if (!ads.ready('revive')) return this.drawRevive('지금 볼 수 있는 광고가 없어요. 잠시 뒤 다시 눌러 주세요');
    this.reviveBusy = true;
    void ads.show('revive').then((r) => {
      this.reviveBusy = false;
      if (!this.sys.isActive() || this.mode !== 'revive') return;
      if (r !== 'rewarded') return this.drawRevive(r === 'cancelled' ? '광고를 끝까지 봐야 부활해요' : '광고를 불러오지 못했어요. 잠시 뒤 다시 눌러 주세요');
      this.reviveNow(false);
    });
  }

  /** 부활 처리(광고 보상 또는 영구 광고 생략권) */
  private reviveNow(skipped: boolean): void {
    this.pauseLayer.forEach((o) => o.destroy());
    this.pauseLayer = [];
    this.revived = true;
    this.standUp();
    this.hp = this.stats.maxHp; // 1.0.5(제작자 2026-11-29): 부활은 최대 HP 100%(예전 50%)
    this.mode = 'play';
    this.physics.resume();
    this.time.paused = false;
    this.invincibleUntil = this.time.now + 3000; // 다시 일어난 뒤 3초 무적(바로 또 쓰러지지 않게)
    this.stageLog.push({ name: 'stage:revive', at: Math.round(this.elapsed), data: skipped ? { adSkip: 1 } : {} });
    this.popText(this.player.x, this.player.y - 60, '부활!', '#ffd34d', 40);
    this.cameras.main.flash(250, 255, 230, 150);
    this.drawHud(); // 부활 HP가 바로 보이게
  }

  private giveUpRevive(): void {
    if (this.reviveBusy) return;
    this.pauseLayer.forEach((o) => o.destroy());
    this.pauseLayer = [];
    this.fail('dead');
  }

  // ───────────────────────── 클리어·실패 ─────────────────────────

  /** 보스 처치 연출 (기획서 6장 순서) */
  private clearSequence(): void {
    this.mode = 'clearing';
    // 2) 0.35배 슬로모션 0.4초
    this.timeScale = 0.35;
    this.physics.world.timeScale = 1 / 0.35;
    this.tweens.timeScale = 0.35;
    this.time.delayedCall(400, () => {
      this.timeScale = 1;
      this.physics.world.timeScale = 1;
      this.tweens.timeScale = 1;
    });
    // 3) 적 위험 지역 제거
    this.hazards.forEach((h) => h.objs.forEach((o) => o.destroy()));
    this.hazards = [];
    this.clearEnemyShots();
    this.edgeArrows = [];
    this.items.clear(true, true); // 남은 아이템은 사라짐(보스 보상은 결과 화면에서)
    this.shieldUntil = 0;
    this.shieldFx.setVisible(false);
    // 4) 남은 적은 빛으로 소멸(보상 없음)
    for (const obj of [...this.enemies.getChildren()]) {
      const e = obj as Enemy;
      e.body.setVelocity(0, 0);
      e.body.enable = false;
      e.setTint(0xfff3c4);
      e.skin?.setTint(0xfff3c4);
      this.tweens.add({ targets: e.skin ? [e, e.skin] : e, alpha: 0, scaleX: '*=1.4', scaleY: '*=1.4', duration: 600, onComplete: () => e.destroy() });
    }
    // 6) 무적
    this.invulnerable = true;
    // 5) 남은 경험치 자동 회수는 update의 pullGems(true)
    // 7) 2.5초 클리어 연출 + 8) 황금 탈출 포털
    this.banner(`${this.director.boss?.def.name ?? '보스'}${this.director.bosses.length > 1 ? ' 둘 다' : ''} 처치!`, '#ffd34d');
    if (this.hard?.specialMechanic.finale || this.stage.id === 40) this.finaleFx(); // 어려움 20단계 전용 클리어 연출 · 1.1.3: 40단계(1부 마지막)는 쉬움도
    this.cameras.main.flash(500, 255, 220, 120);
    const px = this.player.x;
    const py = this.player.y - 200;
    const portal = this.add.circle(px, py, 10, 0xffd34d, 0.85).setDepth(7);
    const ring = this.add.circle(px, py, 10).setStrokeStyle(8, 0xfff3c4, 1).setDepth(7);
    this.tweens.add({ targets: portal, radius: 70, duration: 1200, ease: 'Back.Out' });
    this.tweens.add({ targets: ring, radius: 95, alpha: 0.4, duration: 900, yoyo: true, repeat: -1 });
    // 1.1.3 1부 엔딩: 40단계를 이 난이도에서 처음 깼으면 피날레 → 엔딩 → 결과(보상). 판정은 정산 전(결과 화면이 정산함)
    const ending = shouldShowPart1Ending(this.stage.id, Progress.load().difficulty[this.difficulty]?.cleared ?? []);
    this.time.delayedCall(2500, () => (ending ? showPart1Ending(this, UI_DEPTH + 120, offY(this), () => this.showResult(true)) : this.showResult(true)));
  }

  /** 어려움 20단계 전용 클리어 연출: 금빛 폭죽 고리 여러 번 + 큰 문구 */
  private finaleFx(): void {
    const colors = [0xffd34d, 0xff8a65, 0x9be7ff, 0xb693ff];
    for (let i = 0; i < 6; i++) {
      this.time.delayedCall(250 + i * 260, () => {
        const x = this.player.x + (Math.random() - 0.5) * 420;
        const y = this.player.y - 120 + (Math.random() - 0.5) * 300;
        const c = this.add.circle(x, y, 10).setStrokeStyle(8, colors[i % colors.length], 1).setDepth(UI_DEPTH - 2);
        this.tweens.add({ targets: c, radius: 120, alpha: 0, duration: 700, onComplete: () => c.destroy() });
      });
    }
    // 그림(요청서 6 ⑤): 화면 가운데 날개 왕관이 튀어나오고, 폭죽 조각이 위에서 흩날린다(없으면 고리만)
    if (this.textures.exists('hard-clear-crown')) {
      const crown = this.add.image(360, 470 + offY(this), 'hard-clear-crown').setScrollFactor(0).setDepth(UI_DEPTH - 1).setDisplaySize(300, 300).setAlpha(0);
      const s0 = crown.scale;
      crown.setScale(s0 * 0.3);
      this.tweens.add({ targets: crown, alpha: 1, scale: s0, duration: 520, delay: 300, ease: 'Back.Out' });
      this.tweens.add({ targets: crown, alpha: 0, duration: 500, delay: 2600, onComplete: () => crown.destroy() });
    }
    if (this.textures.exists('fx-confetti')) {
      for (let i = 0; i < 4; i++) {
        const piece = this.add.image(150 + i * 140, 120 + offY(this), 'fx-confetti').setScrollFactor(0).setDepth(UI_DEPTH - 2).setDisplaySize(260, 260).setAlpha(0).setAngle(i * 70);
        this.tweens.add({ targets: piece, alpha: 1, duration: 200, delay: 400 + i * 120 });
        this.tweens.add({ targets: piece, y: 760 + i * 30 + offY(this), angle: piece.angle + 120, duration: 2600, delay: 400 + i * 120, ease: 'Sine.In' });
        this.tweens.add({ targets: piece, alpha: 0, duration: 500, delay: 2500 + i * 120, onComplete: () => piece.destroy() });
      }
    }
    this.time.delayedCall(600, () => this.banner(this.difficulty === 'extreme' ? '용의 종말 정복! 매우 어려움 완주!' : '드래곤의 최종 시련 정복!', '#ffd34d'));
    playSfx(this, 'sfx-hard-clear');
  }

  private fail(reason: 'dead' | 'timeout' | 'quit'): void {
    if (this.mode === 'result' || this.mode === 'clearing') return;
    if (this.defense) return this.defense.end(false, reason); // 디펜스 시험: 정산·저장 없이
    this.hp = Math.max(0, this.hp);
    this.stageLog.push({ name: 'stage:fail', at: Math.round(this.elapsed), data: { reason } });
    this.director.phase = 'FAIL';
    this.showResult(false, reason);
  }

  // ───────────────────────── 일시정지·포기 (v1.1 5번) ─────────────────────────

  /** 뒤로가기: 전투 중엔 일시정지 창, 일시정지 중엔 닫기. 다른 창(카드·결과)에서는 무시(실수로 나가지 않게) */
  onPlatformBack(): boolean {
    if (this.mode === 'tut') {
      this.tutClose(); // 튜토리얼 안내 중 뒤로 = 다음
      return true;
    }
    if (this.mode === 'play') this.openPause();
    else if (this.mode === 'paused') this.closePause();
    return true;
  }

  /** 앱이 백그라운드로 가면 전투를 멈춘다(돌아왔을 때 이미 죽어 있지 않게) */
  onPlatformPause(): void {
    if (this.mode === 'play') this.openPause();
  }


  private openPause(): void {
    if (this.mode !== 'play') return;
    this.mode = 'paused';
    this.physics.pause();
    this.time.paused = true;
    this.releaseStick();
    this.player.setVelocity(0, 0);
    this.drawPause(false);
  }

  private closePause(): void {
    this.pauseLayer.forEach((o) => o.destroy());
    this.pauseLayer = [];
    this.mode = 'play';
    this.physics.resume();
    this.time.paused = false;
  }

  /** confirm=false: 계속하기/포기하기 · confirm=true: 포기 확인 팝업 */
  private drawPause(confirm: boolean): void {
    this.pauseLayer.forEach((o) => o.destroy());
    this.pauseLayer = [];
    const oy = offY(this); // 세로가 긴 화면: 창을 실제 화면 가운데로
    const add = <T extends Phaser.GameObjects.GameObject & { setScrollFactor: (n: number) => T; setDepth: (n: number) => T }>(o: T): T => {
      this.pauseLayer.push(o);
      (o as unknown as { y: number }).y += oy;
      return o.setScrollFactor(0).setDepth(UI_DEPTH + 1300); // 챕터 2 디펜스 화면 막대(900)보다 위
    };
    add(this.add.rectangle(360, 640, 720, fullH(this), 0x10131f, 0.7));
    // 시안 형식: 판 + 리본 제목 + 두께 있는 버튼
    const button = (y: number, label: string, kind: 'cta' | 'danger' | 'secondary', onClick: () => void) => add(kitButton(this, 360, y, 440, 92, label, onClick, { kind, size: TYPE.heading }).root);
    if (!confirm) {
      this.drawPauseMain(add);
      return;
    }
    // 챕터 2(2팀 12/22, 관리자팀 결정): 같은 규칙(30초 전 0, 그 뒤 50%)을 챕터 2 정산값으로 — 디펜스가 금액을 줌
    const dq = this.defense?.quitInfo?.();
    const early = dq ? dq.early : this.elapsed < 30_000;
    const total = dq ? dq.gold : computeRunGold(this.runSummary('quit')).total;
    const note = early ? '30초가 지나기 전에 포기하면 보상이 없어요' : '지금까지 모은 골드의 50%만 받아요';
    add(plate(this, 360, 680, 600, 480, { r: 28 }));
    add(ribbon(this, 360, 440, 400, '정말 포기할까요?', COLOR.danger, 74));
    add(ktext(this, 360, 560, `${note}\n받는 골드 ${total}G`, TYPE.body, COLOR.gold, true, true).setOrigin(0.5).setAlign('center').setLineSpacing(10));
    button(700, '포기 확정', 'danger', () => {
      this.pauseLayer.forEach((o) => o.destroy());
      this.pauseLayer = [];
      this.fail('quit');
    });
    button(830, '취소', 'secondary', () => this.drawPause(false));
  }

  /**
   * 일시정지 화면(제작자 요청 2026-11-20): 위 = 계속하기 / 포기하기, 가운데 = 이번 판에 얻은 스킬(크게),
   * 맨 아래 = 효과음 켜기/끄기 · 배경 음악 켜기/끄기.
   */
  private drawPauseMain(add: <T extends Phaser.GameObjects.GameObject & { setScrollFactor: (n: number) => T; setDepth: (n: number) => T }>(o: T) => T): void {
    add(plate(this, 360, 660, 668, 1060, { r: 28 }));
    add(ribbon(this, 360, 150, 360, '일시정지', COLOR.violet, 74));
    const sec = Math.floor(this.elapsed / 1000);
    const clock = `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
    add(ktext(this, 360, 222, this.defense?.pauseLine?.() ?? `${this.stage.id}단계 · ${clock} · Lv.${this.level} · 처치 ${this.kills}`, TYPE.caption, COLOR.textSub, true, true).setOrigin(0.5)); // 챕터 2: 디펜스가 "어려움 2-1 · 웨이브 …"
    add(kitButton(this, 210, 302, 290, 88, '계속하기', () => this.closePause(), { kind: 'cta', size: TYPE.heading }).root);
    add(kitButton(this, 510, 302, 290, 88, '포기하기', () => this.drawPause(true), { kind: 'danger', size: TYPE.heading }).root);

    this.drawOwnedSkills(add, 392);

    // 맨 아래: 효과음·배경 음악 따로 켜기/끄기(설정 저장은 진행 저장과 따로)
    const st = loadSettings();
    const toggleRow = (y: number, label: string, on: boolean, flip: () => void) => {
      add(ktext(this, 90, y, label, TYPE.body, COLOR.text, true, true).setOrigin(0, 0.5));
      add(kitButton(this, 540, y, 200, 72, on ? '켜짐' : '꺼짐', flip, { kind: on ? 'growth' : 'secondary', size: TYPE.body }).root);
    };
    const line = add(this.add.graphics());
    line.fillStyle(COLOR.line, 1).fillRect(80, 905, 560, 3);
    toggleRow(960, '효과음', st.sound, () => {
      saveSettings({ ...loadSettings(), sound: !st.sound });
      applySound(this.game);
      if (!st.sound) playSfx(this, 'sfx-ui-tap');
      this.drawPause(false);
    });
    toggleRow(1040, '배경 음악', st.music, () => {
      saveSettings({ ...loadSettings(), music: !st.music });
      applySound(this.game);
      refreshMusic(this);
      this.drawPause(false);
    });
    const shake = st.shake !== false;
    toggleRow(1120, '화면 흔들림', shake, () => {
      saveSettings({ ...loadSettings(), shake: !shake });
      this.drawPause(false);
    });
  }

  /** 이번 판에 얻은 스킬 판(일시정지 화면 가운데 · 레벨업 "내 스킬"이 같이 씀). y0 = 제목 줄 */
  private drawOwnedSkills(add: <T extends Phaser.GameObjects.GameObject & { setScrollFactor: (n: number) => T; setDepth: (n: number) => T }>(o: T) => T, y0: number): void {
    // 얻은 스킬: 기본 공격·액티브 먼저, 그다음 패시브. 두 줄 배치, 그림 + 이름 + 레벨
    add(ktext(this, 360, y0, '이번 판에 얻은 스킬', TYPE.body, COLOR.gold, true, true).setOrigin(0.5));
    // 챕터 2(2팀 12/22): 챕터 1 스킬(추적 화염탄 Lv.1 등) 대신 디펜스 강화 카드 목록
    const dl = this.defense?.pauseSkills?.();
    if (dl) {
      if (dl.length === 0) add(ktext(this, 360, y0 + 78, '아직 얻은 스킬이 없어요', TYPE.caption, COLOR.textSub, true).setOrigin(0.5));
      dl.slice(0, 12).forEach((it, i) => {
        const cx = i % 2 === 0 ? 205 : 515;
        const cy = y0 + 72 + Math.floor(i / 2) * 80;
        const g = add(this.add.graphics());
        g.fillStyle(0x221d36, 1).fillRoundedRect(cx - 148, cy - 36, 296, 72, 16);
        g.lineStyle(3, it.color, 0.9).strokeRoundedRect(cx - 148, cy - 36, 296, 72, 16);
        if (it.icon && this.textures.exists(it.icon)) { const im = add(this.add.image(cx - 110, cy, it.icon)); im.setScale(58 / Math.max(im.width, im.height)); }
        else add(this.add.text(cx - 110, cy, it.glyph, { fontFamily: 'sans-serif', fontSize: '40px' }).setOrigin(0.5));
        const nm = add(ktext(this, cx - 70, cy - 13, it.name, 21, COLOR.text, true, true).setOrigin(0, 0.5));
        if (nm.width > 210) nm.setScale(210 / nm.width);
        add(ktext(this, cx - 70, cy + 17, it.sub, 16, COLOR.textSub, true).setOrigin(0, 0.5));
      });
      return;
    }
    const owned = UPGRADES.filter((u) => u.kind !== 'filler' && (this.upgradeLevels.get(u.id) ?? 0) > 0)
      .sort((a, b) => (a.kind === 'passive' ? 1 : 0) - (b.kind === 'passive' ? 1 : 0));
    if (owned.length === 0) add(ktext(this, 360, y0 + 78, '아직 얻은 스킬이 없어요', TYPE.caption, COLOR.textSub, true).setOrigin(0.5));
    owned.forEach((u, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const cx = col === 0 ? 205 : 515;
      const cy = y0 + 72 + row * 80;
      const lv = this.upgradeLevels.get(u.id) ?? 0;
      const kc = KIND_COLOR[u.kind];
      const g = add(this.add.graphics());
      g.fillStyle(0x221d36, 1).fillRoundedRect(cx - 148, cy - 36, 296, 72, 16);
      g.lineStyle(3, kc, 0.9).strokeRoundedRect(cx - 148, cy - 36, 296, 72, 16);
      const key = upgradeIcon(u, this.dragon.id);
      if (key && this.textures.exists(key)) add(this.add.image(cx - 110, cy, key).setDisplaySize(58, 58));
      else add(this.add.text(cx - 110, cy, u.icon, { fontFamily: 'sans-serif', fontSize: '40px' }).setOrigin(0.5));
      const evo = u.kind === 'active' ? evoOf(u.id) : undefined;
      const evolved = !!evo && (this.upgradeLevels.get(evo.id) ?? 0) > 0;
      add(ktext(this, cx - 70, cy - 13, evolved ? evo!.name : u.name, 21, evolved ? COLOR.gold : COLOR.text, true, true).setOrigin(0, 0.5));
      add(ktext(this, cx - 70, cy + 17, `${KIND_LABEL[u.kind]} · Lv.${lv}${lv >= u.maxLevel ? ' (최대)' : `/${u.maxLevel}`}`, 16, COLOR.textSub, true).setOrigin(0, 0.5));
    });
  }

  private runSummary(outcome: RunOutcome) {
    return {
      stageId: this.stage.id,
      durationMs: this.stage.durationMs,
      outcome,
      elapsedMs: this.elapsed,
      normalKills: this.normalKills,
      eliteKills: this.eliteKills,
      bossKilled: this.director.record.bossKillMs != null,
      treasureGold: this.treasureGold,
      goldMult: DIFFICULTY_REWARD[this.difficulty].gold, // 어려울수록 더(쉬움 1 · 어려움 1.5 · 매우 어려움 2)
      coinGold: this.coinGold,
    };
  }

  /** 결과 화면: 골드 정산 + 전투 기록 + 다음 단계/재도전/연구소/로비 */
  private showResult(clear: boolean, reason?: 'dead' | 'timeout' | 'quit'): void {
    if (this.mode === 'result') return;
    if (this.tut) this.tutDone(); // 첫 판이 끝나면(클리어·실패·포기) 튜토리얼 완료
    this.mode = 'result';
    setBattleActive(false);
    stopMusic(this);
    if (clear) playSfx(this, 'sfx-victory');
    else if (reason !== 'quit') playSfx(this, 'sfx-defeat');
    this.drawHud();
    this.physics.pause();
    const d = this.director;
    const outcome: RunOutcome = clear ? 'clear' : (reason ?? 'dead');
    const gold = computeRunGold(this.runSummary(outcome), this.runes.gold); // 용의 보물 룬
    // 정산은 판마다 한 번만(같은 runId는 저장소에서도 다시 지급하지 않음)
    let paid = false;
    if (!this.settled) {
      this.settled = true;
      // 앱인토스(toss-growth): 이번 판 전에 이 난이도·단계를 깬 적이 없는지(리뷰·프로모션 1회 조건) — 정산 전에 확인
      const firstClear = clear && !(Progress.load().difficulty[this.difficulty]?.cleared ?? []).includes(this.stage.id);
      const next = clear ? this.stage.id + 1 : undefined;
      const r = Progress.settle(this.runId, gold.total, next, {
        stageId: this.stage.id, cleared: clear, elapsedMs: this.elapsed, normalKills: this.normalKills, eliteKills: this.eliteKills,
        difficulty: this.difficulty, dragonId: this.dragon.id, outcome,
      }, gameNow());
      paid = r.paid;
      this.runRewards = r.rewards;
      // 앱인토스: 리더보드 점수(최고점일 때만) · 쉬움 3단계 첫 클리어 리뷰 요청 · 튜토리얼 완료 프로모션(코드 승인 전엔 없음)
      if (import.meta.env.VITE_PLATFORM === 'toss' && clear) {
        const info = { difficulty: this.difficulty, stageId: this.stage.id, remainingMs: this.stage.durationMs - this.elapsed, firstClear };
        void import('../systems/tossGrowth').then((m) => m.onStageClear(info, (msg) => this.sys.isActive() && toast(this, msg, COLOR.ok, 300)));
      }
      // iOS 게임센터 리더보드(1.1.0): 같은 점수식
      if (import.meta.env.VITE_PLATFORM === 'ios' && clear) void import('../systems/gameCenter').then((m) => m.onStageClear({ difficulty: this.difficulty, stageId: this.stage.id, remainingMs: this.stage.durationMs - this.elapsed }));
      // 안드로이드 Play 게임즈 랭킹(2026-12-22, 개발 2팀): 같은 점수식
      if (import.meta.env.VITE_PLATFORM === 'android' && clear) void import('../systems/playGames').then((m) => m.onStageClear({ difficulty: this.difficulty, stageId: this.stage.id, remainingMs: this.stage.durationMs - this.elapsed }));
      // 겨울 축제 기간이면 룰렛 진행(정상 종료 + 60초 이상만 1판)
      if (eventActive(gameNow())) {
        const st = eventState(r.progress);
        const counted = outcome !== 'quit' && this.elapsed >= WINTER_2026.minBattleMs;
        const left = WINTER_2026.battlesPerSpin - (st.battles % WINTER_2026.battlesPerSpin);
        this.runRewards.push({
          id: 'event', text: counted ? `겨울 축제 룰렛 — 남은 기회 ${spinsAvailable(st)}회, 다음까지 ${left}판` : '겨울 축제: 포기했거나 60초 미만인 전투는 룰렛 횟수에 들어가지 않아요',
          gold: 0,
        });
      }
    }
    if (clear) this.stageLog.push({ name: 'stage:clear', at: Math.round(this.elapsed), data: { gold: gold.total } });
    this.stageLog.push({ name: 'run:settled', at: Math.round(this.elapsed), data: { ...gold, paid } });
    const bank = Progress.load().gold;

    // (2026-11-24 제작자 요청) 결과 화면 위에 잠깐 뜨던 보라색 보상 내역 글자는 뺌 — 보상은 그대로 지급, 카드·루비 합계는 결과 화면에 표시
    // ── 결과 화면(종합 개선 기획서 v1.1 3장): 정보 한 판 → 성장 목표 한 줄 → 피해 상위 3 → 작은 골드 정산 ──
    const mmss = (ms: number) => `${String(Math.floor(ms / 60000)).padStart(2, '0')}:${String(Math.floor(ms / 1000) % 60).padStart(2, '0')}`;
    const secTxt = (ms: number | null | undefined) => (ms == null ? '—' : `${Math.round(ms / 1000)}초`);
    const stageLabel = this.hard ? (this.difficulty === 'extreme' ? `매우 어려움 ${this.stage.id}단계 ${this.hard.title}` : `어려움 ${this.stage.id}단계 ${this.hard.title}`) : `${this.stage.id}단계 ${this.stage.name}`;
    const head = clear ? `클리어 ${mmss(this.elapsed)}` : reason === 'timeout' ? '시간 초과' : reason === 'quit' ? `포기 ${mmss(this.elapsed)}` : `생존 ${mmss(this.elapsed)}`;
    const cards = this.runRewards.reduce((a, r) => a + (r.cards?.count ?? 0), 0);
    const rubies = this.runRewards.reduce((a, r) => a + (r.rubies ?? 0), 0);

    const oy = offY(this); // 세로가 긴 화면: 결과 화면을 실제 화면 가운데로
    const add = <T extends Phaser.GameObjects.GameObject & { setScrollFactor: (n: number) => unknown; setDepth: (n: number) => unknown }>(o: T): T => {
      o.setScrollFactor(0);
      o.setDepth(UI_DEPTH + 101);
      (o as unknown as { y: number }).y += oy;
      return o;
    };
    const T = (x: number, y: number, str: string, size: number, color: number = COLOR.text, ox = 0.5) => add(ktext(this, x, y, str, size, color, true, true).setOrigin(ox, 0.5));
    add(this.add.rectangle(360, 640, 720, fullH(this), 0x10131f, 0.82));
    const titleTxt = clear ? '성지 탈환!' : reason === 'timeout' ? '시간 초과' : reason === 'quit' ? '전투 포기' : '드래곤이 쓰러졌다';
    // 승리·패배 배너 그림(2026-11-26 Higgsfield) 위에 제목 글자. 그림이 없으면 예전 리본
    const resKey = clear ? 'res-victory' : 'res-defeat';
    let rb: Phaser.GameObjects.Container;
    if (this.textures.exists(resKey)) {
      const im = this.add.image(0, 0, resKey);
      // 12/24 관리자팀: 배너 아래 장식이 단계 이름 줄을 덮음(승리 최대 22px · 패배 15px) → 470 → 430으로 줄이고 위로 8px, 이름 줄은 그 아래로
      im.setScale(430 / im.width);
      rb = this.add.container(360, 116, [im, ktext(this, 0, clear ? 26 : 10, titleTxt, 30, clear ? 0x4a2a00 : 0xffe0d0, true, true).setOrigin(0.5)]);
    } else rb = ribbon(this, 360, 160, 440, titleTxt, clear ? 0xe0a032 : COLOR.danger, 84);
    add(rb);
    rb.setScale(0.6).setAlpha(0);
    this.tweens.add({ targets: rb, scale: 1, alpha: 1, duration: 220, ease: 'Back.Out' });

    // 2팀 디자인 가이드 ④(기획팀 12/21): 판은 모두 돌 판, 금테는 승패 그림 한 곳, 글자 32·22·18, 가운뎃점 대신 두 칸, 줄마다 아이콘
    const stone = (x: number, y: number, w: number, h: number) => add(matPlate(this, x, y, w, h, 'stone'));
    const icon = (x: number, y: number, key: string, glyph: string, size = 40) => {
      if (this.textures.exists(key)) {
        const im = add(this.add.image(x, y, key));
        im.setScale(size / Math.max(im.width, im.height));
      } else T(x, y, glyph, 26);
    };
    // 판 테두리(그림 두께 약 28px) 안쪽에만 글자를 둔다(관리자팀 12/23: 글자가 테두리에 걸림) — 판 위아래 여백 PAD, 좌우 글자 X0~X1
    const PAD = 28;
    const X0 = 74;
    const X1 = 646;
    const fit = (t: Phaser.GameObjects.Text, w: number) => (t.width > w ? t.setScale(w / t.width) : t);
    // 가운뎃점 대신 조각마다 글자를 따로 놓고 사이를 GAP만큼 띄움(12/24 관리자팀: 두 칸 띄우기는 붙어 보여 "·"가 빠진 것처럼 읽힘).
    // x = 가운데(ox 0.5) 또는 왼쪽 끝(ox 0). 다 합쳐 w보다 길면 같은 비율로 줄임
    const GAP = 26;
    const row = (x: number, y: number, parts: [string, number][], size: number, w: number, ox = 0.5) => {
      const ts = parts.map(([s, c]) => T(0, y, s, size, c, 0));
      const total = ts.reduce((a, t) => a + t.width, 0) + GAP * (ts.length - 1);
      const k = total > w ? w / total : 1;
      let cx = x - total * k * ox;
      for (const t of ts) {
        t.setScale(k).setX(cx);
        cx += (t.width + GAP) * k;
      }
    };
    // 1) 정보: 단계 이름 한 줄 + 통계 3칸(아이콘 + 큰 숫자 + 작은 이름)
    row(360, 235, [[stageLabel, COLOR.text], [this.dragon.name, COLOR.gold]], 22, 640);
    const cells: { key: string; glyph: string; label: string; value: string; color: number }[] = [
      { key: '', glyph: '⏱', label: clear ? '클리어' : reason === 'timeout' ? '시간' : '생존', value: mmss(this.elapsed), color: COLOR.text },
      { key: '', glyph: '★', label: '레벨', value: `Lv.${this.level}`, color: COLOR.text },
      { key: 'ic-swords', glyph: '⚔', label: '처치', value: this.kills.toLocaleString(), color: COLOR.gold },
    ];
    cells.forEach((c, i) => {
      const x = 140 + i * 220;
      stone(x, 314, 208, 128);
      icon(x - 56, 290, c.key, c.glyph, 34);
      fit(T(x + 18, 290, c.label, 18, COLOR.textSub), 104);
      fit(T(x, 336, c.value, 32, c.color), 150);
    });

    // 어려움 최초 클리어 루비: 오른쪽 위에 어려움 전용 테두리 카드(frame-hard, 요청서 6 ⑤ — 그림이 있을 때만)
    const hardFirst = this.runRewards.find((r) => r.id.startsWith('hard-first:') && r.rubies);
    if (hardFirst && this.textures.exists('frame-hard')) {
      const card = add(this.add.container(640, 214).setScrollFactor(0).setDepth(UI_DEPTH + 112));
      card.add(this.add.image(0, 0, 'frame-hard').setDisplaySize(102, 136));
      if (this.textures.exists('ui-ruby')) card.add(this.add.image(0, -14, 'ui-ruby').setDisplaySize(52, 52));
      card.add(ktext(this, 0, 32, `+${hardFirst.rubies}`, 20, COLOR.gold, true, true).setOrigin(0.5));
      card.setScale(0.3).setAlpha(0);
      this.tweens.add({ targets: card, scale: 1, alpha: 1, duration: 320, delay: 250, ease: 'Back.Out' });
    }

    // 2) 다음 성장 목표(실패) / 전투 기록(클리어) — 두 줄
    stone(360, 436, 660, 112);
    if (!clear) {
      const lo = loadout(Progress.load(), this.dragon.id);
      const rec = recommendedCp(this.stage.id, this.difficulty);
      const short = lo.cp < rec;
      fit(T(360, 420, short ? '전투력 부족 → 강화 필요' : '도전 가능', 22, short ? COLOR.danger : COLOR.ok), X1 - X0);
      row(360, 452, [[`권장 ${shownPower(rec)}`, COLOR.textSub], [`현재 ${shownPower(lo.cp)}`, short ? COLOR.danger : COLOR.ok]], 18, X1 - X0);
    } else {
      const el = d.eliteSlots.map((st, i) => (st === 'killed' ? secTxt(d.record.eliteKillMs[i]) : st === 'absorbed' ? '흡수' : '—')).join('  ');
      const done = this.stage.id === 20 && !this.hard ? '시즌 1 완료!' : this.stage.id === 30 && !this.hard ? '천공 균열 지대 완료!' : this.stage.id === 35 && !this.hard ? '태엽 성채 완료!' : this.stage.id === 40 && !this.hard ? '1부 완결!' : '';
      fit(T(360, 420, done || '전투 기록', 22, COLOR.gold), X1 - X0);
      row(360, 452, [[`엘리트 ${el}`, COLOR.textSub], [`보스 ${secTxt(d.record.bossKillMs)}`, COLOR.textSub]], 18, X1 - X0);
    }

    // 3) 피해 비중 상위 3(이름 + 막대 + 비율)
    const total = Object.values(this.dmgLog).reduce((a, b) => a + b, 0) || 1;
    const top = Object.entries(this.dmgLog).sort((a, b) => b[1] - a[1]).slice(0, 3);
    stone(360, 590, 660, 180);
    row(X0, 500 + PAD + 10, [['피해 비중', COLOR.textSub], ['상위 3', COLOR.gold]], 18, X1 - X0, 0);
    const gbar = add(this.add.graphics());
    top.forEach(([k, v], i) => {
      const y = 570 + i * 34;
      const pct = v / total;
      const name = k === 'basic' ? this.dragon.basic.name : k === 'signature' ? this.signature.def.name : sourceName(k) || (k.startsWith('basic') ? this.dragon.basic.name : '전투 스킬');
      gbar.fillStyle(0x0b0d17, 0.8).fillRoundedRect(250, y - 9, 330, 18, 9);
      gbar.fillStyle(i === 0 ? COLOR.ember : 0x8a63ff, 1).fillRoundedRect(250, y - 9, Math.max(10, 330 * pct), 18, 9);
      fit(T(X0, y, name, 18, COLOR.text, 0), 250 - X0 - 10);
      T(X1, y, `${Math.round(pct * 100)}%`, 22, i === 0 ? COLOR.gold : COLOR.text, 1);
    });
    if (!top.length) T(360, 590, '—', 22, COLOR.textSub);

    // 4) 골드 정산: 기본+생존 한 줄, 처치 골드 따로, 나머지 보너스 한 줄, 합계 강조
    const L = gold.lines.map((l) => l.gold);
    const rows: [string, number][] = [
      ['기본 + 생존 보상', L[0] + L[1]],
      ['처치 골드', L[2]],
      ['엘리트, 보스, 클리어', L[3] + L[4] + L[5]],
      ['보물 더미, 용의 보물', (L[6] ?? 0) + (L[7] ?? 0)],
    ];
    const shown = rows.filter(([label, g], i) => i < 2 || g > 0 || label === '');
    const notes = [
      gold.stageMult !== 1 ? `단계 ×${gold.stageMult}` : '',
      DIFFICULTY_REWARD[this.difficulty].gold !== 1 ? `${DIFFICULTY_LABEL[this.difficulty]} ×${DIFFICULTY_REWARD[this.difficulty].gold}` : '',
      gold.resultMult === 1 ? '' : gold.resultMult === 0 ? '30초 전 포기 0%' : '실패 50%',
    ].filter(Boolean);
    const g0 = 688;
    const step = shown.length > 3 ? 26 : 28;
    const ty = g0 + 76 + shown.length * step + 18; // 총 획득 줄
    const gh = ty + 16 + PAD - g0;
    const gy = g0 + gh / 2;
    stone(360, gy, 660, gh);
    icon(X0 + 12, g0 + 46, 'ui-gold', 'G', 32);
    T(X0 + 36, g0 + 46, '골드 정산', 22, COLOR.text, 0);
    shown.forEach(([label, g], i) => {
      fit(T(X0, g0 + 76 + i * step, label, 18, COLOR.textSub, 0), 420);
      T(X1, g0 + 76 + i * step, `${g}G`, 18, COLOR.text, 1);
    });
    add(this.add.rectangle(360, ty - 24, X1 - X0, 2, COLOR.line));
    const sum = T(X1, ty, `${paid ? '+' : ''}${gold.total.toLocaleString()}G`, 32, COLOR.gold, 1);
    fit(T(X0, ty, `총 획득${notes.length ? `(${notes.join('  ')})` : ''}`, 18, COLOR.textSub, 0), X1 - X0 - sum.width - 16);
    // 카드·루비·보유 골드: 아이콘 + 숫자(글자만 있는 줄 금지)
    const ey = gy + gh / 2 + 28;
    const chips: { key: string; glyph: string; str: string }[] = [
      ...(cards ? [{ key: 'ui-card', glyph: '🃏', str: `+${cards}` }] : []),
      ...(rubies ? [{ key: 'ui-ruby', glyph: '◆', str: `+${rubies}` }] : []),
      { key: 'ui-gold', glyph: 'G', str: `보유 ${bank.toLocaleString()}G` },
    ];
    const cw = chips.map((c) => 44 + c.str.length * 11 + 24);
    let cx = 360 - cw.reduce((a, b) => a + b, 0) / 2;
    chips.forEach((c, i) => {
      icon(cx + 16, ey, c.key, c.glyph, 30);
      T(cx + 38, ey, c.str, 18, COLOR.text, 0);
      cx += cw[i];
    });
    // 앱인토스: 클리어하면 시드 글자 자리에 '자랑하기'(친구 초대 공유, 보상 없음)
    if (import.meta.env.VITE_PLATFORM === 'toss' && clear) {
      const msg = `드래곤 특공대 ${this.difficulty === 'extreme' ? '매우 어려움 ' : this.difficulty === 'hard' ? '어려움 ' : '쉬움 '}${this.stage.id}단계를 깼어요! 같이 해요`;
      add(kitButton(this, 360, ey + 42, 220, 48, '자랑하기', () => void import('../systems/tossGrowth').then((m) => m.shareInvite(msg)), { kind: 'secondary', size: TYPE.tiny }).root);
    } else T(360, ey + 32, `시드 ${this.seed}`, 18, COLOR.textDim);

    // 다음 단계는 그 난이도에서 열린 범위까지(쉬움 30, 어려움·매우 어려움 20 — 1.0.7)
    const next = this.stage.id < maxStage(this.difficulty) ? STAGES.find((s) => s.id === this.stage.id + 1) : undefined;
    type K = 'cta' | 'primary' | 'secondary' | 'growth' | 'magic';
    const button = (x: number, y: number, w: number, label: string, enabled: boolean, onClick: () => void, kind: K = 'cta') => {
      const b = kitButton(this, x, y, w, 84, label, onClick, { kind, size: w > 300 ? TYPE.heading : TYPE.caption });
      b.setEnabled(enabled);
      add(b.root);
    };
    const toLab = () => this.scene.start('lab', { from: 'result' });
    const toLobby = () => this.scene.start('lobby');
    if (clear) {
      // 마지막 단계(20)를 깨면 "21단계 해금(준비 중)" 대신 로비로(예전엔 없는 단계를 비활성 버튼으로 보여 줌)
      const last = this.stage.id >= Math.min(maxStage(this.difficulty), STAGES[STAGES.length - 1].id);
      if (!next && last) button(360, 1065, 600, '모든 단계 클리어! 로비로', true, toLobby);
      else button(360, 1065, 600, next ? `다음 단계 — ${next.name}` : `${this.stage.id + 1}단계 해금 (준비 중)`, !!next, () => this.entryGate.tryEnter(() => enterBattle(this, nextStageData(this.currentRun(), next!.id), { restart: true, free: this.free })));
      button(160, 1180, 196, '재도전', true, () => this.retry(), 'secondary'); // 큰 주 버튼은 [다음 단계] 하나
      button(360, 1180, 196, '성장 연구소', true, toLab, 'secondary');
      button(560, 1180, 196, '로비', true, toLobby, 'secondary');
      this.labTip(360, 1180 + oy);
    } else {
      button(360, 1065, 600, '재도전', true, () => this.retry(), 'cta'); // 실패: 큰 주 버튼은 [재도전] 하나
      button(205, 1180, 290, '성장 연구소', true, toLab, 'secondary');
      button(515, 1180, 290, '로비', true, toLobby, 'secondary');
      this.labTip(205, 1180 + oy);
    }
  }

  /**
   * 실패 후 다음 성장 목표(기획자 요청 7): 지금 가진 골드·카드로 할 수 있는 것 또는 얼마나 남았는지.
   * 표시만 한다(수치·규칙 변경 없음).
   */
  private growthHints(): string[] {
    const p = Progress.load();
    const out: string[] = ['▶ 다음 성장 목표'];
    // 연구소: 가장 싼 강화
    const lab = UPGRADE_TYPES.map((t) => ({ t, lv: p.upgrades[t], def: PERMANENT_UPGRADES[t] }))
      .filter((o) => o.lv < o.def.maxLevel)
      .map((o) => ({ ...o, cost: getUpgradeCost(o.lv) }))
      .sort((a, b) => a.cost - b.cost)[0];
    if (lab) {
      out.push(p.gold >= lab.cost
        ? `연구소 ${lab.def.name} Lv.${lab.lv + 1} 바로 가능 (${lab.cost}G)`
        : `연구소 ${lab.def.name}까지 ${(lab.cost - p.gold).toLocaleString()}G 더 모으기`);
    }
    // 출격 드래곤 레벨업
    const d = p.dragons[this.dragon.id];
    if (d.unlocked && d.level < GROWTH.maxLevel) {
      const cards = GROWTH.cardCost(d.level);
      const gold = GROWTH.levelCost(d.level);
      if (d.cards >= cards && p.gold >= gold) out.push(`${this.dragon.short} 레벨업 가능 (카드 ${cards} · ${gold}G)`);
    }
    // 이 단계 권장 전투력
    const cp = loadout(p, this.dragon.id).cp;
    const rec = recommendedCp(this.stage.id, this.difficulty);
    out.push(`권장 전투력 ${shownPower(rec)} · 현재 ${shownPower(cp)} — ${cpVerdict(cp, rec).text}`);
    return out;
  }

  /** 첫 판이 끝나면 한 번: 연구소 버튼 위 말풍선 "골드로 영구 강화"(기획자 요청 6) */
  private labTip(x: number, y: number): void {
    if (tipSeen('lab')) return;
    markTip('lab');
    // 연구소 버튼 오른쪽 위에 "골드로 강화!" 배지가 통통 튐(다른 버튼을 가리지 않게)
    const tip = badge(this, x + 70, y - 46, '골드로 강화!', COLOR.ruby).setScrollFactor(0).setDepth(UI_DEPTH + 130);
    this.tweens.add({ targets: tip, y: y - 54, scale: 1.08, duration: 500, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
  }

  /** 이번 판(재도전·다음 단계의 기준): 실제로 싸운 드래곤·단계·난이도 */
  private currentRun(): BattleRun {
    return { stageId: this.stage.id, difficulty: this.difficulty, dragonId: this.dragon.id, anyDragon: this.anyDragon, free: this.free };
  }

  /**
   * 재도전(2026-11-28 제작자 제보 수정): 예전에는 단계·난이도만 넘겨 "저장된 출격 드래곤"으로 다시 시작했다 —
   * 이번 판 드래곤이 출격 드래곤과 다르면(시험 출격 등) 다른 드래곤이 나옴. 이제 이번 판 드래곤 그대로. 행동력은 입장과 같이 5(한 번만).
   */
  private retry(): void {
    this.entryGate.tryEnter(() => enterBattle(this, retryData(this.currentRun()), { restart: true, free: this.free }));
  }
}

function sourceName(tag: string): string {
  const map: Record<string, string> = {
    basic: '화염탄', 'basic-explosion': '폭발', burn: '화상', breath: '브레스', ice: '얼음', lightning: '번개',
    meteor: '메테오', orb: '오브', wind: '날개 폭풍', poison: '중독', 'basic-chain': '연쇄', 'basic-splash': '충격파',
    'basic-split': '분열', 'basic-shard': '파편', 'basic-spin': '회전 칼날', 'basic-wave': '파도', 'basic-freeze': '빙결 폭발',
    'basic-poison-burst': '독 폭발',
  };
  if (map[tag]) return map[tag];
  // 전투 스킬(1.0.5 새 스킬 10종 포함)·진화 갈래(venom-pool·chain-line·meteor-shard 등)는 카드 이름으로
  // (예전엔 표에 없는 스킬이 영어 id 그대로 나왔음 — 'reverse' 등, 제작자 제보 12/3)
  const id = UPGRADES.some((u) => u.id === tag) ? tag : tag.split('-')[0];
  const evo = EVOLUTIONS.find((e) => e.id === tag);
  return evo?.name ?? UPGRADES.find((u) => u.id === id)?.name ?? '';
}

/** 경험치 보석 3등급 + 골드 그림(도형). 소량 파랑 · 중량 보라 · 대량 금빛(약한 빛 테두리를 그림에 넣어 개체를 늘리지 않음) */
function makeGemTextures(scene: Phaser.Scene): void {
  const g = scene.make.graphics({}, false);
  const diamond = (cx: number, cy: number, w: number, h: number, body: number, hi: number) => {
    g.fillStyle(0x0b0d17, 0.9).fillTriangle(cx, cy - h / 2 - 2, cx + w / 2 + 2, cy - h / 2 + h * 0.45, cx - w / 2 - 2, cy - h / 2 + h * 0.45)
      .fillTriangle(cx - w / 2 - 2, cy - h / 2 + h * 0.45, cx + w / 2 + 2, cy - h / 2 + h * 0.45, cx, cy + h / 2 + 2);
    g.fillStyle(body).fillTriangle(cx, cy - h / 2, cx + w / 2, cy - h / 2 + h * 0.45, cx - w / 2, cy - h / 2 + h * 0.45)
      .fillTriangle(cx - w / 2, cy - h / 2 + h * 0.45, cx + w / 2, cy - h / 2 + h * 0.45, cx, cy + h / 2);
    g.fillStyle(hi).fillTriangle(cx, cy - h / 2 + 3, cx + w / 4, cy - h / 2 + h * 0.45, cx - w / 4, cy - h / 2 + h * 0.45);
  };
  diamond(10, 12, 16, 20, 0x4fc3f7, 0xb3e5fc);
  g.generateTexture('gem-small', 20, 24);
  g.clear();
  diamond(14, 17, 22, 28, 0xa855f7, 0xe9d5ff);
  g.generateTexture('gem-medium', 28, 34);
  g.clear();
  g.fillStyle(0xffd54f, 0.16).fillCircle(26, 26, 26);
  g.fillStyle(0xffd54f, 0.28).fillCircle(26, 26, 19);
  diamond(26, 26, 26, 34, 0xffc107, 0xfff3c4);
  g.generateTexture('gem-large', 52, 52);
  g.clear();
  g.fillStyle(0x0b0d17, 1).fillCircle(11, 11, 11);
  g.fillStyle(0xf9a825, 1).fillCircle(11, 11, 9);
  g.fillStyle(0xffe082, 1).fillCircle(11, 11, 6);
  g.fillStyle(0xfff8e1, 1).fillRect(9, 6, 2, 10);
  g.generateTexture('coin', 22, 22);
  g.destroy();
  applyShapeArt(scene, ['gem-small', 'gem-medium', 'gem-large', 'coin']); // 1.1.0 그림이 있으면 같은 키로 바꿈(battleArt.ts)
}

/** 어려움 공격 범위 배율: 원형 반지름·부채꼴 길이·충격파 안팎·직선 폭에 같은 배율(예고·판정 모두 이 값을 씀) */
function scaleAction(a: EnemyAction, m: number): EnemyAction {
  switch (a.kind) {
    case 'circleHit': return { ...a, r: a.r * m };
    case 'coneHit': return { ...a, r: a.r * m };
    case 'ringHit': return { ...a, inner: a.inner, outer: a.outer * m };
    case 'lineHit': return { ...a, width: a.width * m };
    default: return a;
  }
}

/** 카드 설명의 "피해 +15%" → "피해 15% 증가", "간격 −10%" → "간격 10% 감소"(한국어 화면만) */
function plainPct(s: string): string {
  return s.replace(/([가-힣A-Za-z·]+) \+(\d+(?:\.\d+)?%)/g, '$1 $2 증가').replace(/([가-힣A-Za-z·]+) [−-](\d+(?:\.\d+)?%)/g, '$1 $2 감소');
}
