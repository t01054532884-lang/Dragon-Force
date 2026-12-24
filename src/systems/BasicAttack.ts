import Phaser from 'phaser';
import { CH2_SOUND_RING } from '../dev/ch2NewArt';
import { ensureCh2Art } from '../ui/lazyArt';
import type { Enemy } from '../objects/Enemy';
import { RED_BASIC } from '../data/basicAttack';
import { FOCUS_MAX_STACKS, NO_TRAITS, type BasicLevel, type BasicSpec, type BasicTraits } from '../data/dragons';
export { NO_TRAITS, type BasicTraits };
import type { CombatHost } from './CombatHost';
import type { HitSpec } from './Damage';
import { applyPerm, PERM_RULES, ZERO_PERM, type PermState } from '../data/permGrowth';
import { playSfx } from './Sfx';
import { M } from '../data/stats';
import { PALETTE } from '../fx/BattleFx';

/** 처형 기준 체력 비율(GameScene.damageBonus · ch2SubTraits와 같은 30%) */
const EXECUTE_HP = 0.3;
/** 챕터 2 보이드 ② 당기기 최고 속도(px/초) */
const PULL_MAX_SPEED = 520;
/** 크로노 멈춘 화살 옆 간격 기본값(px) — 챕터 2 화살 그림(83px 틀, 톱니 지름 약 35px)이 겹치지 않게 */
export const HOLD_GAP = 52;
/** 크로노 시계 폭탄 색(크로노 드래곤 색) */
const DRAGONS_COLOR_CLOCK = 0x9c5b2e;

interface Volley {
  hitUids: Set<number>; // 이 묶음이 이미 맞힌 적(두 번째부터 50%, 화상·중독도 1중첩만)
  index: number; // 몇 번째 공격 주기인지(독구름 등)
}

interface Bullet {
  img: Phaser.GameObjects.Image;
  target: Enemy | null;
  angle: number;
  speed: number;
  homing: number;
  life: number;
  volley: Volley;
  explode: boolean; // 이 탄이 맞으면 폭발
  blast: boolean; // 영구 Lv.40 최종 고유 공격 폭발
  bounceLeft: number;
  pierceLeft: number;
  hitSet: Set<number>; // 이 탄이 이미 꿰뚫은 적
  coef: number;
  child: boolean; // 분열·파편으로 생긴 탄(다시 분열하지 않음)
  tag: string;
  first: boolean; // 묶음의 첫 발(독구름 위치)
  fieldBoom?: boolean; // 챕터 2 전장 포탑 포탄: 맞은 자리 작은 폭발
  stopTrail?: () => void; // 화염탄 꼬리(연출) 끄기
  /** 스틸 강철 원반: 날아간 거리·되돌아오는 중인지 */
  ret?: { dist: number; traveled: number; back: boolean; mult: number };
  grow?: number; // 챕터 2 미러 ② 증폭 거울: 튕긴 만큼 커진 배율
  /** 챕터 2 크로노 멈춘 초침: 남은 멈춤 시간 · 드래곤 기준 자리(드래곤이 움직이면 따라감) · 멈춤 연출 끄기 */
  hold?: { left: number; ox: number; oy: number; fresh: boolean; unfx?: () => void };
}

/** 챕터 2 크로노 ① 시계 폭탄: 적에 박혀 따라다니다 delay 뒤 폭발(적이 먼저 쓰러지면 그 자리에서) */
interface TimeBomb {
  e: Enemy;
  x: number;
  y: number;
  left: number;
  g: Phaser.GameObjects.Image;
}

/** 블룸 씨앗: 심은 자리에서 delay 뒤 터짐 */
interface Seed {
  x: number;
  y: number;
  left: number;
  volley: Volley;
  g: Phaser.GameObjects.Image;
  warn?: Phaser.GameObjects.Arc;
}

/** 하울 음파 고리: 드래곤 둘레로 퍼지며 닿는 적마다 한 번 */
interface Ring {
  r: number;
  max: number;
  delay: number;
  hit: Set<number>;
  n: number; // 이 고리가 맞힌 적 수(하울 특성)
  stun: boolean;
  g: Phaser.GameObjects.Arc | Phaser.GameObjects.Image | null;
}

/** 블룸 Lv.7 꽃: 드래곤이 닿으면 회복 */
interface Flower {
  x: number;
  y: number;
  left: number;
  g: Phaser.GameObjects.Image;
}

/** 기어스 소형 포탑: 설치한 자리에서 life 동안 가까운 적에게 포탄 */
/** 챕터 2 전장 포탑 그림 크기(turret-gear 원본 기준) — 작거나 어색하면 관리자팀이 그림을 새로 만듦 */
export const TURRET_FIELD_SCALE = 1.1;

interface Turret {
  x: number;
  y: number;
  left: number;
  cd: number;
  img: Phaser.GameObjects.Image;
  /** 챕터 2 전장 포탑: 맡은 세로 칸(x0 ~ x1) */
  x0?: number;
  x1?: number;
}

/** 챕터 2 기어스 전장 포탑(기획 드래곤개성 3절): 디펜스가 넣는 자리 · 작은 폭발. 없으면 챕터 1 방식(발밑 설치) */
export interface TurretField {
  /** n대일 때 자리(가로로 고르게)와 맡은 칸 */
  spots: (n: number) => { x: number; y: number; x0: number; x1: number }[];
  /** 포탄이 맞은 자리 작은 폭발(반경 px · 계수) — turret.boom 배율을 곱함 */
  explosion: { radius: number; coef: number; color: number };
  /** 포탑 · 포탄 그리는 깊이(적보다 아래) */
  depth: number;
  bulletDepth: number;
  /** 화면에서 포탑 크기(px, 긴 변). 가운데 기어스 80 · 옆 칸 70(관리자팀 12/23) */
  size?: number;
  /** 포탑 그림 키(쌍포 = 진화 2발이면 evo). 없으면 turret-gear / turret-gear-2 */
  art?: (evo: boolean) => string;
}

/** 실바 식물: 드래곤 둘레(ang)를 따라다니며 cd마다 잎 */
interface Plant {
  ang: number;
  cd: number;
  img: Phaser.GameObjects.Image;
  x: number;
  y: number;
}

interface Cloud {
  x: number;
  y: number;
  r: number;
  left: number;
  tick: number;
  g: Phaser.GameObjects.Arc | Phaser.GameObjects.Image;
}

/**
 * 드래곤 10종이 함께 쓰는 기본 공격 엔진(6단계). 드래곤마다 다른 것은 `BasicSpec` 데이터뿐이다.
 * 레드 드래곤은 기존 "추적 화염탄" 구현(기획서 v0.2 의사 코드)과 계산·순서가 똑같다:
 * 쿨다운 → 서로 다른 적 우선 대상 선정 → 대상이 없으면 '준비됨'으로 대기 → 발사 묶음 → 타이머 재설정.
 */
/** 챕터 2 디펜스 공격 연출(dev/defenseAttackFx). 보기만 바꾸고 판정·피해는 그대로. 챕터 1은 null */
export interface AttackStyle {
  /** meta: 같은 묶음에서 이 탄의 옆 칸(lane, 0 = 가운데) · 묶음 발 수 — 챕터 2가 그림만 벌리고 빛 밝기를 나눔 */
  bullet(h: CombatHost, img: Phaser.GameObjects.Image, tex: string, big: boolean, meta?: { lane: number; total: number }): (() => void) | void;
  impact(h: CombatHost, x: number, y: number, tex: string, angle: number, big: boolean, e?: Enemy): void;
  melee(h: CombatHost, x: number, y: number, angle: number, range: number, arc: number, tex: string, spin: boolean): void;
  pulse(h: CombatHost, x: number, y: number, max: number, tex: string): void;
  /** 챕터 2 이펙트 줄이기(기획 개성 4-1절): 하울 고리 불투명도 배율, 블룸 꽃 폭발 · 꽃잎 남는 시간 배율 */
  trim?: { ringAlpha: number; ringFlash?: number; bloomMs: number; bloomWarn: number };
  /** 챕터 2 전설 시작 모양(기획 개성 2-1절): 분열 순간(아케인 작은 마법진) · 연속 적중 표식(크로노 시계) */
  splitFx?(x: number, y: number, tex: string): void;
  /** 크로노 멈춘 초침: 멈춘 화살 연출(떨림 · 금빛 · 시계 표식 · 째깍). 돌려준 함수로 끔 */
  hold?(h: CombatHost, imgs: Phaser.GameObjects.Image[]): (() => void) | void;
  mark?(e: Enemy, stacks: number, max: number): void;
  /**
   * 챕터 2 크림슨 베기(관리자팀 12/24): 베기 그림을 맞은 적들을 가로지르게 크고 또렷하게. 그렸으면 true(기본 그림은 건너뜀).
   * hits = 이 방향 베기에 맞은 적 자리(판정이 끝난 뒤 넘김 — 보기만, 판정 · 범위는 그대로)
   */
  slash?(key: string, x: number, y: number, angle: number, range: number, hRatio: number, hits: readonly { x: number; y: number }[]): boolean;
}

/**
 * 챕터 2 탄 선분 판정(12/24): 선분 A → B를 지나며 (적 반지름 + 탄 반지름) 안에 든 적 중 가장 먼저 닿는 적과 그 자리(t, 0~1). 맞힌 적은 뺌.
 * 선분 상자로 먼저 걸러 적 140마리에서도 예전 끝점 판정과 비슷한 일. 걸음 0이면 점 판정
 */
export function sweepHit(ax: number, ay: number, bx: number, by: number, r: number, enemies: readonly Enemy[], skip: Set<number>): { e: Enemy; t: number } | undefined {
  const dx = bx - ax;
  const dy = by - ay;
  const len2 = dx * dx + dy * dy;
  const minX = Math.min(ax, bx) - r;
  const maxX = Math.max(ax, bx) + r;
  const minY = Math.min(ay, by) - r;
  const maxY = Math.max(ay, by) + r;
  let best: Enemy | undefined;
  let bestT = Infinity;
  for (const e of enemies) {
    if (!e.active) continue;
    const er = e.def.radius;
    if (e.x + er < minX || e.x - er > maxX || e.y + er < minY || e.y - er > maxY) continue;
    if (skip.has(e.uid)) continue;
    const rr = er + r;
    // 선분과 원(적 중심, rr)이 처음 만나는 t: 이미 안에 있으면 0, 아니면 이차방정식의 작은 근
    const fx = ax - e.x;
    const fy = ay - e.y;
    const c = fx * fx + fy * fy - rr * rr;
    let t: number;
    if (c < 0) t = 0;
    else if (len2 === 0) continue;
    else {
      const bq = fx * dx + fy * dy;
      const disc = bq * bq - len2 * c;
      if (disc < 0) continue;
      t = (-bq - Math.sqrt(disc)) / len2;
      if (t < 0 || t > 1) continue;
    }
    if (t < bestT) {
      bestT = t;
      best = e;
    }
  }
  return best ? { e: best, t: bestT } : undefined;
}

export class BasicAttack {
  /** 챕터 2 디펜스가 판 시작 때 넣고 끝날 때 null로 */
  static style: AttackStyle | null = null;
  /** 챕터 2 집중 공격: 사거리 안이면 이 적을 먼저 노림(챕터 1은 null) */
  static focus: Enemy | null = null;
  /** 먼저 노릴 적(챕터 2 옆 칸 엄호 사격: 원거리·엘리트). 사거리 안에 있으면 가까운 적보다 앞에, 집중 공격 대상은 그보다 앞 */
  prefer?: (e: Enemy) => boolean;
  private timer = 0;
  private volleyCount = 0;
  private bullets: Bullet[] = [];
  private queued: Bullet[] = []; // 적중 처리 중에 생긴 탄(분열·파편)은 다음 프레임에 합친다
  private clouds: Cloud[] = [];
  private spinImgs: Phaser.GameObjects.Image[] = [];
  private spinAngle = 0;
  private spinHitAt = new Map<number, number>();
  private waveTimer = 0;
  private now = 0;
  private seeds: Seed[] = [];
  private bombs: TimeBomb[] = [];
  private flowers: Flower[] = [];
  private flowerHeals = 0; // 판당 회복 횟수(상한 FLOWER.maxHeals)
  private rings: Ring[] = [];
  private turrets: Turret[] = [];
  private plants: Plant[] = [];
  private plantSpin = 0;
  /**
   * 챕터 2만(관리자팀 12/23 타격감): 실바 식물 · 기어스 포탑이 쏠 때 = 공격 1회(3타 세기 · 발사음 · 반동은 디펜스가 정함).
   * 챕터 1은 비워 둬서 지금과 같다(식물은 onFire 없음, 포탑은 설치 때만 onFire).
   */
  chapterFire?: (angle: number, kind: 'plant' | 'turret') => void;
  /** 챕터 2 기어스: 포탑을 방어선 앞 줄에 판 끝까지 세움(설치 주기 · 수명 없음) */
  field?: TurretField;
  /** 같은 적 연속 적중(실바·바하무트): 적 uid → 마지막으로 맞힌 공격 주기·연속 횟수 */
  private focusMap = new Map<number, { volley: number; stacks: number }>();
  private drainUsed = 0; // 크림슨 흡수: 이번 1초 동안 회복한 양(최대 HP 비율)
  private drainClock = 0;

  private cache = new Map<number, BasicLevel>();
  /** 전용 액티브(아케인 마력 폭주)가 잠시 바꾸는 공격 주기 배율 */
  hasteMult = 1;
  /** 챕터 2 디펜스 시험: 레벨업 강화를 쌓아 만든 레벨 데이터(있으면 Lv.1~7 표 대신 이것). 챕터 1은 안 씀 */
  override: BasicLevel | null = null;
  /** 챕터 2 디펜스 짧은 사거리 2단계(기획 14-12): 사거리 안 엘리트·보스를 먼저 겨눔 */
  preferRanked = false;
  /** 측정용(봇): 근접 베기 횟수 · 엘리트 · 보스를 겨눈 횟수 · 맞은 적 수 */
  readonly meleeStat = { slashes: 0, ranked: 0, hits: 0 };
  /** 같은 규칙: 엘리트·보스에게 주는 근접·음파 기본 공격 피해 배율 */
  rankedMult = 1;

  constructor(
    private h: CombatHost,
    readonly spec: BasicSpec,
    private traits: BasicTraits = NO_TRAITS,
    /** 영구 레벨 5레벨 단위 고유 성장(v1.2). 영구 Lv.1~4면 ZERO_PERM → 기존과 똑같이 동작 */
    private perm: PermState = ZERO_PERM,
  ) {}

  /** 1.0.8: 다음 기본 공격까지 남은 시간(ms, 0 이하 = 준비됨·대상 기다림). 예비 동작 연출만 읽음 — 타이머는 그대로 */
  get readyIn(): number {
    return this.timer;
  }

  private get lv(): number {
    return Math.max(1, Math.min(this.spec.levels.length, this.h.level('basic')));
  }

  /** 전투 중 레벨(Lv.1~7) 데이터 + 영구 성장 */
  private get L(): BasicLevel {
    if (this.override) return this.override;
    const lv = this.lv;
    let L = this.cache.get(lv);
    if (!L) {
      L = applyPerm(this.spec.levels[lv - 1], this.perm);
      this.cache.set(lv, L);
    }
    return L;
  }

  /**
   * 현재 기본 공격 DPS(단일 대상, 전용 액티브 피해 기준 — v1.3):
   * 공격력 × 한 발 계수 × 레벨 배율 × (1 + 추가 탄 × 같은 묶음 배율) ÷ 공격 주기. 화상·폭발·연쇄 등 부가 효과는 넣지 않는다.
   */
  singleTargetDps(): number {
    const L = this.L;
    if (L.plant) {
      // 실바: 식물 수 × 잎 × 계수 ÷ 잎 간격
      return (this.h.stats.attack * L.coef * L.levelMod * L.shots * L.plant.count) / ((L.plant.fire * this.hasteMult) / 1000);
    }
    if (L.turret) {
      // 기어스: 포탑(최대 2대가 같은 적을 쏜다고 보고) × 발 수 × 계수 ÷ 사격 간격(포탑 공격 속도 특성 포함)
      const perShot = L.coef * L.levelMod * L.shots * Math.min(2, L.turret.max);
      return (this.h.stats.attack * perShot) / ((L.turret.fire / (1 + (this.traits.turretHaste ?? 0))) * this.hasteMult / 1000);
    }
    const perVolley = L.coef * L.levelMod * (1 + (L.shots - 1) * this.spec.sameVolley) * (L.returning ? 1 + L.returning.mult : 1) * (L.pulse ? L.pulse.layers : 1);
    const sec = (L.interval * this.traits.intervalMult * this.hasteMult) / 1000;
    return (this.h.stats.attack * perVolley) / sec;
  }

  /** 범위형 효과 반경: 마력 확장(전투 중) × 영구 범위 보너스 */
  private area(r: number): number {
    return r * this.h.stats.areaMult * (1 + (this.L.areaBonus ?? 0));
  }

  update(delta: number): void {
    this.now += delta;
    const L = this.L;

    this.timer -= delta;
    if (L.plant) {
      this.timer = 0; // 실바: 드래곤은 쏘지 않고 식물이 쏜다(updatePlants)
    } else if (L.turret && this.field) {
      this.syncField(L, this.field); // 챕터 2 전장 포탑: 대수 · 자리만 맞춤(설치 주기 없음)
    } else if (this.timer <= 0 && L.turret) {
      // 기어스: 사거리 안에 적이 있으면 발밑에 포탑 설치(최대 수를 넘으면 가장 오래된 포탑을 걷어 냄)
      if (this.selectDistinctFirst(this.spec.range, 1).length === 0) this.timer = 0;
      else {
        this.placeTurret(L);
        this.timer += L.interval * this.traits.intervalMult * this.hasteMult;
      }
    } else if (this.timer <= 0 && (L.pulse || L.melee)) {
      // 하울 음파 고리 · 크림슨 근접 베기: 투사체 없이 드래곤 자리에서. 범위 안에 적이 없으면 준비된 채로 기다린다
      const fired = L.pulse ? this.firePulse(L) : this.fireMelee(L);
      if (!fired) this.timer = 0;
      else this.timer += L.interval * this.traits.intervalMult * this.hasteMult;
    } else if (this.timer <= 0) {
      // 부채꼴 산탄(샌드)은 가장 가까운 적 하나 쪽으로 모든 발을 고르게 벌린다
      const held = !!L.hold && !L.seed && (this.volleyCount + 1) % L.hold.every === 0; // 챕터 2 크로노 멈춘 초침 묶음
      const shots = held ? Math.max(L.shots, L.hold!.shots) : L.shots;
      const targets = L.spread ? this.selectDistinctFirst(this.spec.range, 1).flatMap((t) => Array.from({ length: shots }, () => t)) : this.selectDistinctFirst(this.spec.range, shots);
      if (targets.length === 0) {
        this.timer = 0; // 준비된 상태로 기다리다가 적이 사거리에 들어오면 바로 쏜다
      } else {
        this.volleyCount++;
        const volley: Volley = { hitUids: new Set(), index: this.volleyCount };
        const explode = !!L.explodeEvery && this.volleyCount % L.explodeEvery === 0;
        const blast = !!L.blast && this.volleyCount % L.blast.every === 0;
        if (L.seed) targets.forEach((t) => this.plantSeed(t, volley)); // 블룸: 투사체 대신 적 발밑에 씨앗
        else targets.forEach((t, i) => this.spawnBullet(t, volley, explode && i === 0, i, targets, blast && i === 0));
        // 연출: 묶음당 한 번(탄마다 소리를 내지 않음 — 기획 10.1). 멈춘 초침은 날아가는 순간에
        const { x: px, y: py } = this.h.player;
        if (held) this.holdVolley(this.bullets.slice(-targets.length), L.hold!);
        else this.h.onFire?.(Phaser.Math.Angle.Between(px, py, targets[0].x, targets[0].y));
        this.timer += L.interval * this.traits.intervalMult * this.hasteMult; // 넘친 시간을 버리지 않고 이어 간다
      }
    }
    this.updateBullets(delta);
    if (this.queued.length) {
      this.bullets.push(...this.queued);
      this.queued = [];
    }
    this.updateClouds(delta);
    this.updateSpin(delta);
    this.updateWave(delta);
    this.updateSeeds(delta);
    this.updateBombs(delta);
    this.updateFlowers(delta);
    this.updateRings(delta);
    this.updateTurrets(delta);
    this.updatePlants(delta);
    this.drainClock += delta;
    if (this.drainClock >= 1000) {
      this.drainClock -= 1000;
      this.drainUsed = 0;
    }
  }

  /** 거리 우선, 같은 거리면 먼저 나온 적. 서로 다른 적을 먼저 배정하고 모자라면 같은 적에 다시 배정. */
  /** 이 적이 기본 공격 사거리 안인지(챕터 2 집중 공격 "사거리 밖" 표시) */
  reaches(e: Enemy): boolean {
    const { x, y } = this.h.player;
    return Phaser.Math.Distance.Between(x, y, e.x, e.y) <= this.spec.range;
  }

  private selectDistinctFirst(range: number, count: number): Enemy[] {
    const { x, y } = this.h.player;
    const inRange = this.h
      .enemies()
      .filter((e) => e.active)
      .map((e) => ({ e, d: Phaser.Math.Distance.Between(x, y, e.x, e.y) }))
      .filter((o) => o.d <= range)
      .sort((a, b) => a.d - b.d || a.e.uid - b.e.uid)
      .map((o) => o.e);
    if (inRange.length === 0) return [];
    if (this.prefer) {
      const p = this.prefer;
      const a = inRange.filter((e) => p(e));
      if (a.length) inRange.splice(0, inRange.length, ...a, ...inRange.filter((e) => !p(e)));
    }
    const f = BasicAttack.focus;
    if (f && f.active) {
      const k = inRange.indexOf(f);
      if (k > 0) inRange.unshift(...inRange.splice(k, 1));
    }
    return Array.from({ length: count }, (_, i) => inRange[i % inRange.length]);
  }

  private spawnBullet(target: Enemy, volley: Volley, explode: boolean, index: number, all: Enemy[], blast = false, from?: { x: number; y: number }): void {
    const L = this.L;
    const { x, y } = from ?? this.h.player;
    const total = all.length;
    let spread: number;
    let lane = 0; // 챕터 2 보이는 간격(그림만, 판정 그대로)
    if (L.homing > 0) {
      lane = total > 1 ? index - (total - 1) / 2 : 0;
      // 추적탄: 여러 발이면 살짝 벌려서 쏘고 각자 대상에게 휘어 들어간다(레드 기존 방식)
      spread = total > 1 ? (index - (total - 1) / 2) * 0.35 : 0;
    } else {
      // 직선탄: 서로 다른 적이면 정조준, 같은 적에 여러 발이면 그 적의 몸 폭 안에서 살짝 벌린다(모두 맞을 수 있게)
      const same = all.filter((e) => e === target).length;
      const k = all.slice(0, index).filter((e) => e === target).length;
      const dist = Math.max(40, Phaser.Math.Distance.Between(x, y, target.x, target.y));
      const step = Math.min(0.22, Math.atan((target.def.radius * 0.6) / dist));
      spread = same > 1 ? (k - (same - 1) / 2) * step : 0;
      // 보이는 간격: 같은 적이거나 거의 같은 방향(0.12rad 안)의 적을 향한 탄끼리 한 줄로 겹치지 않게 칸을 나눔
      const aim = (e: Enemy) => Phaser.Math.Angle.Between(x, y, e.x, e.y);
      const mine = aim(target);
      const peers = all.map((e, i) => ({ i, a: aim(e) })).filter((p) => Math.abs(Phaser.Math.Angle.Wrap(p.a - mine)) < 0.12);
      peers.sort((p, q) => p.a - q.a || p.i - q.i);
      lane = peers.length > 1 ? peers.findIndex((p) => p.i === index) - (peers.length - 1) / 2 : 0;
    }
    if (L.spread && total > 1) {
      spread = (index - (total - 1) / 2) * (L.spread / (total - 1)); // 샌드: 부채꼴로 고르게
      lane = 0;
    }
    const angle = Phaser.Math.Angle.Between(x, y, target.x, target.y) + spread;
    const img = this.h.scene.add.image(x, y, this.spec.texture).setDepth(9).setRotation(angle).setScale((explode ? 1.6 : 1) * L.scale);
    const styled = BasicAttack.style?.bullet(this.h, img, this.spec.texture, explode || blast, { lane, total });
    this.bullets.push({
      img, target, angle, speed: L.speed, homing: L.homing, life: this.spec.life, volley, explode, blast, bounceLeft: L.bounce ?? 0,
      pierceLeft: L.pierce, hitSet: new Set(), coef: L.coef, child: false, tag: 'basic', first: index === 0,
      // 레드 화염탄: 밝은 중심 + 짧은 꼬리(기획 7.2). 다른 드래곤은 확장 단계에서 속성 색으로
      stopTrail: styled ?? (this.spec.texture === 'fireball' ? this.h.fx?.trail(img) : undefined),
      ret: L.returning ? { dist: L.returning.dist, traveled: 0, back: false, mult: L.returning.mult } : undefined,
    });
  }

  private updateBullets(delta: number): void {
    const dt = delta / 1000;
    const enemies = this.h.enemies().filter((e) => e.active);
    // 챕터 2만 선분 판정(12/24 관리자팀): 챕터 1은 예전 끝점 판정 그대로(결과가 바뀌지 않게, 다음 버전에서 따로)
    const sweep = !!this.h.sweep?.();

    this.bullets = this.bullets.filter((b) => {
      if (b.hold && this.holding(b, delta, enemies)) return true;
      b.life -= delta;
      if (b.homing > 0) {
        // 대상이 죽었으면 반경 3m 안에서 새 대상을 찾고, 없으면 사라진다(추적탄)
        if (!b.target || !b.target.active || b.hitSet.has(b.target.uid)) {
          b.target = this.nearestTo(b.img.x, b.img.y, this.spec.retarget, enemies, b.hitSet);
          if (!b.target) return this.kill(b);
        }
        const want = Phaser.Math.Angle.Between(b.img.x, b.img.y, b.target.x, b.target.y);
        b.angle = Phaser.Math.Angle.RotateTo(b.angle, want, b.homing * dt);
        b.img.setRotation(b.angle);
      }
      if (b.ret) {
        // 강철 원반: dist만큼 날아가면 돌아서서 드래곤을 쫓아온다. 돌아올 때는 같은 적을 다시 맞힐 수 있다(새 묶음, ×mult)
        b.ret.traveled += b.speed * dt;
        if (!b.ret.back && b.ret.traveled >= b.ret.dist) {
          b.ret.back = true;
          b.hitSet.clear();
          b.volley = { hitUids: new Set(), index: b.volley.index };
          b.coef *= b.ret.mult;
          b.tag = 'basic-return';
        }
        if (b.ret.back) {
          const { x: px, y: py } = this.h.player;
          b.angle = Phaser.Math.Angle.Between(b.img.x, b.img.y, px, py);
          if (Phaser.Math.Distance.Between(b.img.x, b.img.y, px, py) < 26) return this.kill(b);
        }
        b.img.rotation += 14 * dt; // 회전하는 원반
      }
      // 이번 걸음의 시작점: 움직이기 바로 전 자리라 새 탄은 발사 자리부터, 순간 이동하거나 다시 쓴 탄도 그 자리부터(화면을 가로지르는 선분 없음)
      const x0 = b.img.x;
      const y0 = b.img.y;
      b.img.x += Math.cos(b.angle) * b.speed * dt;
      b.img.y += Math.sin(b.angle) * b.speed * dt;
      // 벽·장애물에 닿으면 사라진다(제작자 2026-11-26) — 부딪힌 자리에 작은 먼지
      if (this.h.blocked?.(b.img.x, b.img.y)) {
        this.h.fx?.burst(b.img.x, b.img.y, [0xffffff, 0xd7ccc8, 0xbcaaa4], 4, 22, 10);
        return this.kill(b);
      }

      const r = 9 * (b.child ? 0.8 : this.L.scale) * (b.grow ?? 1);
      const x1 = b.img.x;
      const y1 = b.img.y;
      // 챕터 2: 지난 자리 → 새 자리 선분에서 먼저 닿는 적부터, 남은 관통 수만큼(같은 적은 hitSet으로 한 번). 맞는 순간은 닿은 자리로 옮겨
      // 튕김 방향 · 연출이 촘촘한 걸음과 같은 자리에서 나게, 관통해 계속 가면 끝 자리로 되돌림
      const next = (): Enemy | undefined => {
        if (!sweep) return enemies.find((e) => e.active && !b.hitSet.has(e.uid) && Phaser.Math.Distance.Between(b.img.x, b.img.y, e.x, e.y) < e.def.radius + r);
        const h = sweepHit(x0, y0, x1, y1, r, enemies, b.hitSet);
        if (h) b.img.setPosition(x0 + (x1 - x0) * h.t, y0 + (y1 - y0) * h.t);
        else b.img.setPosition(x1, y1);
        return h?.e;
      };
      for (let hit = next(); hit; hit = next()) {
        b.hitSet.add(hit.uid);
        this.onHit(b, hit, enemies);
        // 챕터 2 방패병(12/22): 정면 방패에 닿으면 관통 · 튕김 없이 멈춤
        if (b.pierceLeft > 0 && this.h.pierceStop?.(hit)) { b.pierceLeft = 0; b.bounceLeft = 0; }
        if (b.pierceLeft-- > 0) {
          if (!sweep) return true; // 관통: 계속 날아간다(챕터 1: 예전 그대로)
          continue; // 챕터 2: 같은 걸음에 지난 다음 적도
        }
        if (b.bounceLeft > 0) {
          // 튕김(영구 성장): 맞힌 자리에서 3.5m 안의 맞히지 않은 적에게 방향을 바꾼다. 관통 다음, 연쇄(적중 처리 안)보다 뒤.
          const next = this.nearestTo(b.img.x, b.img.y, PERM_RULES.bounceRange, enemies, b.hitSet);
          if (next) {
            b.bounceLeft--;
            if (this.L.bounceFalloff !== undefined) {
              b.coef *= 1 - this.L.bounceFalloff; // 미러: 튕길 때마다 −15%(Lv.7 0)
              b.tag = 'basic-bounce';
            }
            if (this.L.bounceGrow) {
              // 챕터 2 미러 ② 증폭 거울: 튕길 때마다 탄이 조금 커짐(판정 반경도 같이)
              const k = 1 + this.L.bounceGrow;
              b.grow = (b.grow ?? 1) * k;
              b.img.setScale(b.img.scaleX * k, b.img.scaleY * k);
            }
            b.target = next;
            b.angle = Phaser.Math.Angle.Between(b.img.x, b.img.y, next.x, next.y);
            b.img.setRotation(b.angle);
            b.life = Math.max(b.life, 600);
            if (this.spec.texture === 'bolt-prism') {
              this.flashArt('fx-mirror-bounce', b.img.x, b.img.y, 56);
              playSfx(this.h.scene, 'sfx-mirror-ping', { pitch: 1.15, vol: 0.6 });
            }
            return true;
          }
        }
        return this.kill(b);
      }
      if (b.life <= 0) return this.kill(b);
      return true;
    });
  }

  /** 투사체 적중: 상태이상 → 피해 → 폭발·충격파 → 연쇄 → 분열 */
  private onHit(b: Bullet, e: Enemy, enemies: Enemy[]): void {
    const L = this.L;
    const repeat = b.volley.hitUids.has(e.uid);
    const same = repeat ? this.spec.sameVolley : 1;
    b.volley.hitUids.add(e.uid);
    if (!b.child) {
      if (L.burn && !repeat) e.burn(RED_BASIC.burn.perSec * (L.burnMult ?? 1), RED_BASIC.burn.ms, RED_BASIC.burn.maxStacks);
      this.applyStatus(e, L, repeat, b.angle);
    }
    const ex = e.x;
    const ey = e.y;
    // 크리스탈: 관통할 때마다(두 번째 적부터) 피해 +x
    const ramp = this.traits.pierceRamp ? 1 + this.traits.pierceRamp * Math.max(0, b.hitSet.size - 1) : 1;
    const focus = b.child ? 1 : this.focusHit(e, b.volley.index, L, enemies);
    this.hitE(e, { source: 'basic', coef: b.coef * ramp * focus, levelMod: L.levelMod, sameVolley: same, tag: b.tag });
    if (!b.child) BasicAttack.style?.impact(this.h, ex, ey, this.spec.texture, b.angle, b.explode || b.blast, e);
    if (L.turret && !this.field) this.h.fx?.burst(ex, ey, [0xffcc80, 0xffffff, 0x80cbc4], L.shots > 1 ? 6 : 4, 26, 11); // 기어스 포탄 착탄 불꽃(챕터 2 전장 포탑은 아래 층 착탄만)
    else if (L.plant) this.h.fx?.burst(ex, ey, [0xc5e1a5, 0x9ccc65, 0xffffff], 3, 18, 9); // 실바 잎 적중
    if (b.explode && L.explosion) this.explode(ex, ey, L.explosion.radius, L.explosion.coef, L.explosion.color, enemies, undefined, undefined, undefined, false, L.explosion.core, L.explosion.pull);
    if (L.timeBomb && b.first && !b.child && !repeat && b.volley.index % L.timeBomb.every === 0 && e.active) this.plantBomb(e);
    if (b.fieldBoom && this.field) {
      const fe = this.field.explosion;
      this.explode(ex, ey, fe.radius * (L.turret?.boom ?? 1), fe.coef, fe.color, enemies, 'basic-turret-boom', undefined, undefined, true);
    }
    if (b.blast && L.blast) {
      b.blast = false;
      this.explode(ex, ey, L.blast.radius, L.blast.coef, L.blast.color, enemies, 'basic-blast', undefined, L.blast.status ? L : undefined);
    }
    if (b.child) return;
    if (L.splash) this.splash(ex, ey, e, L, enemies);
    if (L.chain > 0) this.chain(e, L, enemies);
    if (L.split) this.split(b, ex, ey, e, L, enemies);
    if (L.cloud && b.first && b.volley.index % L.cloud.every === 0 && !repeat) this.addCloud(ex, ey, L.cloud.radius, L.cloud.ms);
  }

  private applyStatus(e: Enemy, L: BasicLevel, repeat: boolean, angle: number): void {
    if (L.slow) e.slow(L.slow.ratio, L.slow.ms * this.traits.slowDurMult);
    if (L.weaken) e.weaken(L.weaken.ratio, L.weaken.ms);
    if (L.root) {
      if (L.rootElite && e.rank === 'elite') e.rootElite(L.rootElite); // 챕터 2 블룸 ② 뿌리 감옥: 엘리트도 짧게 멈춤
      else e.root(L.root);
    }
    if (L.poison && !repeat) e.poison(L.poison.perSec, L.poison.ms * this.traits.poisonDurMult, L.poison.maxStacks);
    if (L.shock) e.shock(L.shock.mult, L.shock.ms);
    if (L.knock) e.knock(Math.cos(angle), Math.sin(angle), L.knock.speed, L.knock.ms);
    if (L.stun && Math.random() < L.stun.chance) e.hardCc('stun', L.stun.ms);
    if (L.freeze && Math.random() < L.freeze.chance) {
      const froze = e.hardCc('freeze', L.freeze.ms);
      if (L.freeze.burst && (froze || e.rank !== 'normal')) {
        const all = this.h.enemies().filter((o) => o.active);
        this.explode(e.x, e.y, L.freeze.burst.radius, L.freeze.burst.coef, 0x9be7ff, all, 'basic-freeze', L.slow);
      }
      if (L.freezeShards && (froze || e.rank !== 'normal')) this.shards(e, L.freezeShards.count, L.freezeShards.coef, 'basic-freeze-shard');
    }
  }

  private explode(
    x: number, y: number, radius: number, coef: number, color: number, enemies: Enemy[],
    tag = 'basic-explosion', slow?: { ratio: number; ms: number }, status?: BasicLevel, quiet = false, core?: number, pull?: number,
  ): void {
    const r = this.area(radius); // 범위형 기본공격이라 마력 확장 적용
    for (const e of enemies) {
      if (e.active && Phaser.Math.Distance.Between(x, y, e.x, e.y) < r + e.def.radius) {
        if (slow) e.slow(slow.ratio, slow.ms * this.traits.slowDurMult);
        if (status) {
          // 최종 고유 공격: 드래곤 속성 상태이상을 함께(확률형 빙결·기절은 제외)
          if (status.burn) e.burn(RED_BASIC.burn.perSec * (status.burnMult ?? 1), RED_BASIC.burn.ms, RED_BASIC.burn.maxStacks);
          if (status.slow) e.slow(status.slow.ratio, status.slow.ms * this.traits.slowDurMult);
          if (status.poison) e.poison(status.poison.perSec, status.poison.ms * this.traits.poisonDurMult, status.poison.maxStacks);
          if (status.shock) e.shock(status.shock.mult, status.shock.ms);
          if (status.knock) e.knock(e.x - x || 1, e.y - y, status.knock.speed, status.knock.ms);
          if (status.weaken) e.weaken(status.weaken.ratio, status.weaken.ms);
          if (status.root) e.root(status.root);
        }
        if (pull && e.rank === 'normal') {
          // 챕터 2 보이드 ② 사건의 지평선: 일반 적을 가운데로(거리의 80%를 pull ms 동안, 너무 빠르지 않게)
          const d = Phaser.Math.Distance.Between(x, y, e.x, e.y);
          if (d > 8) e.knock(x - e.x, y - e.y, Math.min(PULL_MAX_SPEED, (d * 0.8 * 1000) / pull), pull);
        }
        this.hitE(e, { source: 'basic', coef, tag });
      }
    }
    this.h.fx?.explode(x, y, r, color, core); // 연출: 실제 반지름 r까지만
    if (quiet) return; // 챕터 2 포탑 작은 폭발: 소리 · 큰 그림 없이 착탄 불꽃 + 고리만(자주 터져서)
    playSfx(this.h.scene, 'sfx-explode');
    // 21차분 그림: 보이드 중력 폭발·샌드 모래 기둥(없으면 색 원만)
    const art = this.spec.texture === 'bolt-void' ? 'fx-void-burst' : this.spec.texture === 'bolt-sand' ? 'fx-sand-pillar' : this.spec.texture === 'bolt-hammer' ? 'fx-anvil' : null; // fx-anvil: 챕터 2 포지 모루(새 그림이 있을 때만)
    // 1.0.8: 진한 색 원(0.55) 대신 속성 그림(없는 속성은 빛 + 입자)
    // 챕터 2: 폭발 그림은 적 · 드래곤보다 아래 층(4.95, 그림자 위)에 판정 반경의 2배까지만 — 방어선 가까이 터져도 드래곤 · 성벽을 덮지 않게(관리자팀 12/23)
    if (art && this.h.scene.textures.exists(art)) this.flashArt(art, x, y, r * (BasicAttack.style ? 2.0 : 2.3), 380, false, BasicAttack.style ? 4.95 : 8.5);
    else this.h.fx?.elementBurst(this.spec.texture, x, y, r, color);
  }

  /** 적중 지점 주변의 다른 적에게 피해(물보라·바위 파편·충격파) */
  private splash(x: number, y: number, main: Enemy, L: BasicLevel, enemies: Enemy[]): void {
    const s = L.splash!;
    const r = this.area(s.radius);
    for (const e of enemies) {
      if (e === main || !e.active) continue;
      const d = Phaser.Math.Distance.Between(x, y, e.x, e.y);
      if (d >= r + e.def.radius) continue;
      if (L.slow) e.slow(L.slow.ratio, L.slow.ms * this.traits.slowDurMult);
      if (s.knock) e.knock(e.x - x || 1, e.y - y, s.knock, 150);
      this.hitE(e, { source: 'basic', coef: s.coef * (1 + (this.traits.splashBonus ?? 0)), tag: 'basic-splash' });
    }
    if (this.spec.texture === 'bolt-hammer') {
      this.forgeImpact(x, y, r);
      return;
    }
    // 1.0.8: 색 원 대신 물보라(워터)·바위 고리(스톤)·속성 폭발
    const fx = this.h.fx;
    if (this.spec.texture === 'bolt-water') {
      fx?.pop('fx-wave', x, y, r * 0.6, r * 1.8, 260, { depth: 8, alpha: 0.9 });
      fx?.burst(x, y, PALETTE.water, 8, r * 0.9, 12);
    } else if (this.spec.texture === 'bolt-rock') {
      fx?.pop('fx-rock-wave', x, y, r * 0.8, r * 2.5, 260, { depth: 8 });
      fx?.burst(x, y, PALETTE.stone, 7, r * 0.9, 13);
    } else fx?.elementBurst(this.spec.texture, x, y, r, this.tint());
  }

  /**
   * 포지 망치 착지 충격파(1.0.8 제작자: "흰 원뿔 범위가 잘 안 보임 → 터지는 이펙트로"). 보기만 — 판정은 splash 그대로 반지름 r.
   * 바닥 금(fx-fault-crack) 두 줄이 X자로 + 바위 파동 그림(fx-rock-wave, 주황빛)이 r까지 퍼짐 + 불꽃·쇳조각 파편 + 가운데 섬광.
   */
  private forgeImpact(x: number, y: number, r: number): void {
    const sc = this.h.scene;
    const has = (k: string) => sc.textures.exists(k);
    const rot = Math.random() * Math.PI;
    if (has('fx-fault-crack')) {
      {
        // 망치가 박힌 자리에 바닥 금 한 줄(X자로 겹치면 표창처럼 보여서 한 줄만)
        const c = sc.add.image(x, y, 'fx-fault-crack').setDepth(4.5).setRotation(rot).setAlpha(0.9);
        c.setDisplaySize(r * 1.5, r * 0.42);
        const sx = c.scaleX;
        c.setScale(sx * 0.3, c.scaleY);
        sc.tweens.add({ targets: c, scaleX: sx, duration: 110, ease: 'Quad.Out' });
        sc.tweens.add({ targets: c, alpha: 0, delay: 260, duration: 320, onComplete: () => c.destroy() });
      }
    }
    if (has('fx-rock-wave')) {
      // 바위 고리 그림의 고리 중심 ≈ 그림 반지름의 80% → 끝 크기 r × 2.5면 고리가 판정 반지름 r에 옴
      const w = sc.add.image(x, y, 'fx-rock-wave').setDepth(8).setRotation(rot).setDisplaySize(r * 0.8, r * 0.8);
      sc.tweens.add({ targets: w, displayWidth: r * 2.5, displayHeight: r * 2.5, duration: 240, ease: 'Cubic.Out' });
      sc.tweens.add({ targets: w, alpha: 0, delay: 200, duration: 200, onComplete: () => w.destroy() });
    }
    const flash = sc.add.image(x, y, 'fx-dot').setDepth(8.4).setTint(0xffe0a0).setBlendMode(Phaser.BlendModes.ADD).setDisplaySize(r * 1.1, r * 1.1);
    sc.tweens.add({ targets: flash, alpha: 0, scale: flash.scale * 1.5, duration: 160, onComplete: () => flash.destroy() });
    this.h.fx?.burst(x, y, [0xffb347, 0xff7043, 0xfff3c4], 10, r * 0.95, 14); // 불꽃
    if (has('fx-meteor-rock')) {
      // 쇳조각·돌조각 4개가 튀어 오르며 떨어짐
      for (let i = 0; i < 4; i++) {
        const a = rot + (i / 4) * Math.PI * 2 + Math.random() * 0.6;
        const d = r * (0.6 + Math.random() * 0.4);
        const ch = sc.add.image(x, y, 'fx-meteor-rock').setDepth(8.2).setDisplaySize(16, 16).setRotation(Math.random() * 6);
        sc.tweens.add({ targets: ch, x: x + Math.cos(a) * d, y: y + Math.sin(a) * d * 0.8, angle: ch.angle + 240, duration: 340, ease: 'Quad.Out' });
        sc.tweens.add({ targets: ch, alpha: 0, delay: 220, duration: 160, onComplete: () => ch.destroy() });
      }
    }
  }

  /** 번개 그림 한 줄(두 점 사이에 늘여 붙임) + 끝점 불꽃 */
  private boltBetween(x0: number, y0: number, x1: number, y1: number): void {
    const sc = this.h.scene;
    const len = Math.hypot(x1 - x0, y1 - y0);
    // 1.0.8 리뷰: 적에 묻혀 잘 안 보임 → 두 겹(굵은 노란 빛 + 가는 흰 심), 더 오래, 끝점 섬광·스파크 크게
    const rot = Math.atan2(y1 - y0, x1 - x0);
    const h = Math.max(36, Math.min(64, len * 0.4));
    const flip = Math.random() < 0.5;
    const glow = sc.add.image((x0 + x1) / 2, (y0 + y1) / 2, 'fx-lightning-arc').setDepth(9).setRotation(rot).setBlendMode(Phaser.BlendModes.ADD).setTint(0xfff176);
    glow.setDisplaySize(len * 1.12, h * 1.5).setFlipY(flip);
    const core = sc.add.image((x0 + x1) / 2, (y0 + y1) / 2, 'fx-lightning-arc').setDepth(9.05).setRotation(rot).setBlendMode(Phaser.BlendModes.ADD).setTint(0xffffff);
    core.setDisplaySize(len * 1.08, h * 0.7).setFlipY(flip);
    sc.tweens.add({ targets: [glow, core], alpha: 0, delay: 140, duration: 200, onComplete: () => (glow.destroy(), core.destroy()) });
    const flash = sc.add.image(x1, y1, 'fx-dot').setDepth(9.1).setTint(0xfffde7).setBlendMode(Phaser.BlendModes.ADD).setDisplaySize(56, 56);
    sc.tweens.add({ targets: flash, alpha: 0, scale: flash.scale * 1.6, duration: 200, onComplete: () => flash.destroy() });
    this.h.fx?.burst(x1, y1, [0xffffff, ...PALETTE.yellow], 8, 38, 16);
  }

  /** 번개 연쇄: 가까운 다른 적으로 튄다. 튈 때마다 피해 감소(옐로 특성이 감소율을 줄임) */
  private chain(from: Enemy, L: BasicLevel, enemies: Enemy[]): void {
    const hit = new Set<number>([from.uid]);
    const falloff = this.spec.chainFalloff * Math.max(0, 1 - this.traits.chainRelief);
    const range = this.spec.chainRange * (1 + (L.areaBonus ?? 0));
    let cur = { x: from.x, y: from.y };
    const g = this.h.scene.add.graphics().setDepth(9);
    g.lineStyle(3, 0xfff59d, 0.9);
    const arc = this.h.scene.textures.exists('fx-lightning-arc');
    const times = L.chain + this.traits.extraChain;
    for (let k = 1; k <= times; k++) {
      const next = this.nearestTo(cur.x, cur.y, range, enemies.filter((e) => e.active), hit);
      if (!next) break;
      hit.add(next.uid);
      // 1.0.8: 노란 직선 대신 번개 그림을 두 적 사이에 늘여 붙임 + 끝점 불꽃(그림이 없으면 예전 선)
      if (arc) this.boltBetween(cur.x, cur.y, next.x, next.y);
      else g.lineBetween(cur.x, cur.y, next.x, next.y);
      cur = { x: next.x, y: next.y };
      if (L.shock) next.shock(L.shock.mult, L.shock.ms);
      this.hitE(next, { source: 'basic', coef: L.coef * Math.pow(1 - falloff, k), levelMod: L.levelMod, tag: 'basic-chain' });
    }
    this.h.scene.tweens.add({ targets: g, alpha: 0, duration: 200, onComplete: () => g.destroy() });
  }

  /** 분열: 적중 지점에서 작은 탄이 갈라져 나간다(같은 묶음이라 같은 적을 다시 맞히면 50%) */
  private split(b: Bullet, x: number, y: number, main: Enemy, L: BasicLevel, enemies: Enemy[]): void {
    const s = L.split!;
    if (this.spec.texture === 'bolt-aurora') this.flashArt('fx-aurora-split', x, y, 72);
    BasicAttack.style?.splitFx?.(x, y, this.spec.texture);
    const count = s.count * (L.splitBoostEvery && b.volley.index % L.splitBoostEvery === 0 ? 2 : 1); // 챕터 2 아케인 마력 범람
    for (let i = 0; i < count; i++) {
      const angle = b.angle + (i - (count - 1) / 2) * (count > 4 ? 0.6 : 1.0);
      const others = enemies.filter((e) => e.active && e !== main);
      const target = s.homing > 0 ? this.nearestTo(x, y, this.spec.range, others, new Set([main.uid])) : null;
      const img = this.h.scene.add.image(x, y, this.spec.texture).setDepth(9).setScale(0.6).setRotation(angle);
      this.queued.push({
        img, target, angle, speed: L.speed * 0.9, homing: s.homing, life: 900, volley: b.volley, explode: false, blast: false, bounceLeft: 0,
        pierceLeft: 0, hitSet: new Set([main.uid]), coef: s.coef, child: true, tag: 'basic-split', first: false,
      });
    }
  }

  /** 게임 장면이 알려 주는 적의 죽음(처치 회복·파편·독 폭발) */
  onKill(e: Enemy, byBasic: boolean): void {
    const L = this.L;
    if (byBasic && this.traits.killHealChance > 0) {
      // 기본 2%(Lv.5부터 4%) × 별 등급 특성 강화 배율
      const chance = (L.healChance ?? BASE_HEAL) * (this.traits.killHealChance / BASE_HEAL) + this.traits.healAdd;
      if (Math.random() < chance) this.h.heal?.(this.traits.killHealPct);
    }
    // 챕터 2 화이트 ② 성광: 특성 처치 회복과 따로 한 번 더 굴림(챕터 2는 heal이 방어선 회복)
    const wh = this.traits.wallHeal;
    if (byBasic && wh && Math.random() < wh.chance) this.h.heal?.(wh.pct);
    if (byBasic && L.shardsOnKill) this.shards(e, L.shardsOnKill.count, L.shardsOnKill.coef, 'basic-shard');
    if (L.poisonBurst && e.poisonCount > 0 && L.poison) {
      const r = this.area(L.poisonBurst.radius);
      const p = L.poison;
      // 독 폭발: 죽는 적 주변에 피해 + 중독 전염(연쇄 폭발이 무한히 이어지지 않도록 다음 프레임에 처리)
      this.h.scene.time.delayedCall(0, () => {
        for (const o of this.h.enemies()) {
          if (!o.active || Phaser.Math.Distance.Between(e.x, e.y, o.x, o.y) >= r + o.def.radius) continue;
          o.poison(p.perSec, p.ms * this.traits.poisonDurMult, p.maxStacks);
          this.hitE(o, { source: 'basic', coef: L.poisonBurst!.coef, tag: 'basic-poison-burst' });
        }
      });
      // 1.0.8: 보라 원 대신 독구름 그림이 터지며 퍼짐 + 거품
      if (!this.h.fx?.pop('fx-poison-cloud', e.x, e.y, r * 0.6, r * 2.3, 320, { depth: 8 })) this.h.fx?.elementBurst('bolt-poison', e.x, e.y, r, 0x9c27b0);
      this.h.fx?.burst(e.x, e.y, PALETTE.green, 6, r * 0.8, 12);
    }
  }

  /** 적 자리에서 사방으로 흩어지는 작은 탄(처치 파편·빙결 파편) */
  private shards(e: Enemy, count: number, coef: number, tag: string): void {
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + Math.random() * 0.6;
      const img = this.h.scene.add.image(e.x, e.y, this.spec.texture).setDepth(9).setScale(0.6).setRotation(angle);
      this.queued.push({
        img, target: null, angle, speed: 520, homing: 0, life: 600, volley: { hitUids: new Set(), index: 0 }, explode: false, blast: false, bounceLeft: 0,
        pierceLeft: 0, hitSet: new Set([e.uid]), coef, child: true, tag, first: false,
      });
    }
  }

  // ───────── 독구름 ─────────
  private addCloud(x: number, y: number, radius: number, ms: number): void {
    const r = this.area(radius);
    // 1.0.8: 연두 원 대신 독구름 그림(천천히 돌며 숨 쉼, updateClouds). 그림이 없으면 예전 원
    const sc = this.h.scene;
    const g = sc.textures.exists('fx-poison-cloud')
      ? sc.add.image(x, y, 'fx-poison-cloud').setDepth(3).setDisplaySize(r * 2.25, r * 2.25).setRotation(Math.random() * 6)
      : sc.add.circle(x, y, r, 0x7cb342, 0.28).setStrokeStyle(3, 0xa35cff, 0.5).setDepth(3);
    this.clouds.push({ x, y, r, left: ms, tick: 0, g });
  }

  private updateClouds(delta: number): void {
    const L = this.L;
    this.clouds = this.clouds.filter((c) => {
      c.left -= delta;
      c.tick += delta;
      if (c.tick >= 500 && L.poison) {
        c.tick -= 500;
        for (const e of this.h.enemies()) {
          if (e.active && Phaser.Math.Distance.Between(c.x, c.y, e.x, e.y) < c.r + e.def.radius) {
            e.poison(L.poison.perSec, L.poison.ms * this.traits.poisonDurMult, L.poison.maxStacks);
          }
        }
      }
      if (c.left <= 0) {
        c.g.destroy();
        return false;
      }
      c.g.setAlpha(Math.min(1, c.left / 400) * (c.g instanceof Phaser.GameObjects.Image ? 0.8 : 1));
      if (c.g instanceof Phaser.GameObjects.Image) c.g.rotation += delta * 0.0004;
      return true;
    });
  }

  // ───────── 회전 칼날(윈드 Lv.7) ─────────
  private updateSpin(delta: number): void {
    const s = this.L.spin;
    if (!s) return;
    while (this.spinImgs.length < s.count) this.spinImgs.push(this.h.scene.add.image(0, 0, this.spec.texture).setDepth(9).setScale(1.3));
    this.spinAngle += s.speed * (delta / 1000);
    const r = this.area(s.radius);
    const { x, y } = this.h.player;
    this.spinImgs.forEach((img, i) => {
      const a = this.spinAngle + (i / s.count) * Math.PI * 2;
      img.setPosition(x + Math.cos(a) * r, y + Math.sin(a) * r).setRotation(a + Math.PI / 2);
      for (const e of this.h.enemies()) {
        if (!e.active || Phaser.Math.Distance.Between(img.x, img.y, e.x, e.y) >= e.def.radius + 14) continue;
        const last = this.spinHitAt.get(e.uid) ?? -Infinity;
        if (this.now - last < 500) continue; // 같은 적은 0.5초에 한 번
        this.spinHitAt.set(e.uid, this.now);
        this.hitE(e, { source: 'basic', coef: s.coef, levelMod: this.L.levelMod, tag: 'basic-spin' });
      }
    });
  }

  // ───────── 파도(워터 Lv.7) ─────────
  private updateWave(delta: number): void {
    const L = this.L;
    const w = L.wave;
    if (!w) return;
    this.waveTimer -= delta;
    if (this.waveTimer > 0) return;
    const { x, y } = this.h.player;
    const r = this.area(w.radius);
    const near = this.h.enemies().filter((e) => e.active && Phaser.Math.Distance.Between(x, y, e.x, e.y) < r + e.def.radius);
    if (near.length === 0) {
      this.waveTimer = 0;
      return;
    }
    this.waveTimer += w.every * this.traits.intervalMult;
    for (const e of near) {
      if (L.slow) e.slow(L.slow.ratio, L.slow.ms * this.traits.slowDurMult);
      e.knock(e.x - x || 1, e.y - y, 420, 180);
      this.hitE(e, { source: 'basic', coef: w.coef, levelMod: L.levelMod, tag: 'basic-wave' });
    }
    // 1.0.8: 파란 고리 대신 파도 그림 6장이 사방으로 밀려나감 + 물보라
    const sc = this.h.scene;
    if (sc.textures.exists('fx-wave')) {
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * Math.PI * 2 + Math.random() * 0.3;
        const wv = sc.add.image(x + Math.cos(a) * 20, y + Math.sin(a) * 20, 'fx-wave').setDepth(8).setRotation(a).setFlipX(true).setDisplaySize(r * 0.55, r * 0.55);
        sc.tweens.add({ targets: wv, x: x + Math.cos(a) * r * 0.85, y: y + Math.sin(a) * r * 0.85, alpha: { from: 1, to: 0.1 }, duration: 350, ease: 'Quad.Out', onComplete: () => wv.destroy() });
      }
    } else {
      const ring = sc.add.circle(x, y, 20).setStrokeStyle(10, 0x4fc3f7, 0.8).setDepth(8);
      sc.tweens.add({ targets: ring, radius: r, alpha: 0.1, duration: 350, onComplete: () => ring.destroy() });
    }
    this.h.fx?.burst(x, y, PALETTE.water, 10, r * 0.9, 12);
  }

  // ───────── 음파 고리(하울) ─────────
  private firePulse(L: BasicLevel): boolean {
    const p = L.pulse!;
    const max = this.area(p.radius);
    const { x, y } = this.h.player;
    if (!this.h.enemies().some((e) => e.active && Phaser.Math.Distance.Between(x, y, e.x, e.y) < max + e.def.radius)) return false;
    this.volleyCount++;
    const stun = !!p.stunEvery && this.volleyCount % p.stunEvery === 0;
    for (let k = 0; k < p.layers; k++) this.rings.push({ r: 0, max, delay: k * 160, hit: new Set(), n: 0, stun, g: null });
    BasicAttack.style?.pulse(this.h, x, y, max, this.spec.texture);
    this.h.onFire?.(0);
    return true;
  }

  private updateRings(delta: number): void {
    if (!this.rings.length) return;
    const L = this.L;
    const { x, y } = this.h.player;
    const speed = 1 / 0.4; // 0.4초에 끝까지
    this.rings = this.rings.filter((rg) => {
      if (rg.delay > 0) {
        rg.delay -= delta;
        return true;
      }
      // 그림(fx-sound-ring, 19차분)이 있으면 그것을 고리 크기에 맞춰 키움. 그림의 고리 바깥 반지름 = 그림 크기의 43%(20차분 수정본)
      // 챕터 2 판에서만 읽는 새 고리(ch2-sound-ring, 12/24)가 있으면 그것 — 챕터 1은 그 그림을 읽지 않아 기존 그대로
      const ringKey = this.h.scene.textures.exists(CH2_SOUND_RING) ? CH2_SOUND_RING : 'fx-sound-ring';
      if (!rg.g) rg.g = this.h.scene.textures.exists(ringKey)
        ? this.h.scene.add.image(x, y, ringKey).setDepth(8).setBlendMode(Phaser.BlendModes.ADD)
        : this.h.scene.add.circle(x, y, 10).setStrokeStyle(6, 0x8fa8ff, 0.85).setDepth(8);
      rg.r = Math.min(rg.max, rg.r + rg.max * speed * (delta / 1000));
      const tr = BasicAttack.style?.trim;
      const flash = tr?.ringFlash !== undefined && rg.r / rg.max < tr.ringFlash; // 챕터 2: 퍼지기 시작한 순간 앞 테두리만 밝게
      rg.g.setPosition(x, y).setAlpha((1 - (rg.r / rg.max) * 0.6) * (flash ? 1 : (tr?.ringAlpha ?? 1)));
      if (rg.g instanceof Phaser.GameObjects.Image) rg.g.setDisplaySize(Math.max(8, rg.r) / 0.43, Math.max(8, rg.r) / 0.43);
      else rg.g.setRadius(rg.r);
      for (const e of this.h.enemies()) {
        if (!e.active || rg.hit.has(e.uid) || Phaser.Math.Distance.Between(x, y, e.x, e.y) > rg.r + e.def.radius) continue;
        rg.hit.add(e.uid);
        // 하울 특성(공명): 이 고리가 이미 맞힌 적 1마리당 +x(최대 10마리분)
        const bonus = 1 + Math.min(10, rg.n) * (this.traits.ringBonus ?? 0);
        rg.n++;
        if (rg.stun) e.hardCc('stun', L.pulse?.stunMs ?? 500);
        if (L.shock) e.shock(L.shock.mult, L.shock.ms); // 챕터 2 하울 공명: 고리에 맞은 적이 피해를 더 받음
        // 고리는 보스·엘리트를 한 번만 지나가므로 ×1.6(봇 측정 10단계: 보스를 못 잡고 시간 초과)
        this.hitE(e, { source: 'basic', coef: L.coef * bonus * (e.rank === 'normal' ? 1 : 1.6 * this.rankedMult), levelMod: L.levelMod, tag: 'basic-ring' });
      }
      if (rg.r >= rg.max) {
        rg.g.destroy();
        return false;
      }
      return true;
    });
  }

  // ───────── 근접 베기(크림슨) ─────────
  private fireMelee(L: BasicLevel): boolean {
    const m = L.melee!;
    const range = this.area(m.range);
    const target = (this.preferRanked && this.nearestRanked(range)) || this.selectDistinctFirst(range, 1)[0];
    if (!target) return false;
    this.volleyCount++;
    const { x, y } = this.h.player;
    const spin = !!m.spinEvery && this.volleyCount % m.spinEvery === 0;
    const ang = Phaser.Math.Angle.Between(x, y, target.x, target.y);
    const dirs = spin ? [] : m.back ? [ang, ang + Math.PI] : [ang];
    const g = this.h.scene.add.graphics().setDepth(8);
    // 그림(fx-crimson-slash, 19차분)이 있으면 베는 방향으로 초승달 그림, 부채꼴은 옅게 범위만. 바하무트 브레스는 금빛(그림 fx-breath가 오면 그것)
    const breath = this.spec.texture === 'bolt-breath';
    const artKey = breath ? 'fx-breath' : 'fx-crimson-slash';
    const art = this.h.scene.textures.exists(artKey);
    g.fillStyle(breath ? 0xffb300 : 0xc2185b, art ? 0.06 : breath ? 0.3 : 0.35).lineStyle(art ? 0 : 5, breath ? 0xfff176 : 0xff5c7a, 0.9);
    // 바하무트 진화 360° 브레스(1.0.6 제작자: 노란 원만 나가던 것) — 전용 그림 fx-breath-nova가 드래곤에서 바깥으로 터지며 돌고, 8방향 브레스 줄기
    const nova = spin && breath && this.h.scene.textures.exists('fx-breath-nova');
    // 1.0.8: 회전 베기(크림슨 진화)는 원 대신 초승달 그림 4장이 한 바퀴 돌며 퍼짐(그림이 없으면 예전 원)
    if (spin && !nova) {
      if (art && !breath) this.spinSlash(x, y, range, artKey);
      else g.strokeCircle(x, y, range).fillCircle(x, y, range);
    }
    if (nova) this.breathNova(x, y, range, art ? artKey : null);
    for (const a of dirs) {
      // 2팀 12/24(제작자 규칙 "드래곤 공격에 부채꼴·원뿔 도형 잔상 금지", 관리자팀 2-12 캡처): 그림이 있으면 부채꼴 면을 그리지 않고 그림만.
      // 예전엔 0.06 부채꼴을 그림 밑에 같이 깔았는데, 공격 속도가 빠른 후반(바하무트 브레스 · 크림슨 베기)에 0.2초짜리 면이 여러 장 겹쳐 진한 단색 부채꼴로 남았다. 판정(아래 arc)은 그대로
      if (!art) g.slice(x, y, range, a - m.arc / 2, a + m.arc / 2).fillPath().strokePath();
      else if (!breath && BasicAttack.style?.slash) continue; // 챕터 2: 판정 뒤에 맞은 적 자리로(아래)
      else {
        const s = this.h.scene.add.image(x + Math.cos(a) * range * 0.55, y + Math.sin(a) * range * 0.55, artKey).setDepth(8).setRotation(a).setDisplaySize(range * 1.1, range * 1.1 * (m.artArc ? m.arc / m.artArc : 1));
        this.h.scene.tweens.add({ targets: s, alpha: 0, scaleX: s.scaleX * 1.15, scaleY: s.scaleY * 1.15, duration: 220, onComplete: () => s.destroy() }); // 가로세로 따로(챕터 2 크림슨 그림 폭이 달라도 비율 유지)
      }
    }
    this.h.scene.tweens.add({ targets: g, alpha: 0, duration: 200, onComplete: () => g.destroy() });
    this.meleeStat.slashes++;
    if (target.rank !== 'normal') this.meleeStat.ranked++;
    BasicAttack.style?.melee(this.h, x, y, ang, range, m.arc, this.spec.texture, spin);
    const slashStyle = art && !breath && !spin ? BasicAttack.style?.slash : undefined;
    const hitAt: { x: number; y: number; a: number }[] | null = slashStyle ? [] : null;
    for (const e of this.h.enemies()) {
      if (!e.active) continue;
      const d = Phaser.Math.Distance.Between(x, y, e.x, e.y);
      if (d > range + e.def.radius) continue;
      const ea = Phaser.Math.Angle.Between(x, y, e.x, e.y);
      if (!spin && !dirs.some((a) => Math.abs(Phaser.Math.Angle.Wrap(ea - a)) <= m.arc / 2 + Math.atan2(e.def.radius, Math.max(1, d)))) continue;
      this.meleeStat.hits++;
      hitAt?.push({ x: e.x, y: e.y, a: ea });
      const coef = L.coef * (spin ? 1.5 : 1) * this.focusHit(e, this.volleyCount, L, null) * (e.rank === 'normal' ? 1 : this.rankedMult);
      if (L.burn) e.burn(RED_BASIC.burn.perSec * (L.burnMult ?? 1), RED_BASIC.burn.ms, RED_BASIC.burn.maxStacks);
      this.hitE(e, { source: 'basic', coef, levelMod: L.levelMod, tag: 'basic-melee' });
      this.drain(coef * L.levelMod);
    }
    if (slashStyle && hitAt) {
      const st = BasicAttack.style!;
      for (const a of dirs) {
        const sub = hitAt.filter((p) => Math.abs(Phaser.Math.Angle.Wrap(p.a - a)) <= m.arc / 2 + 0.35);
        if (!sub.length) sub.push(a === ang ? { x: target.x, y: target.y, a } : { x: x + Math.cos(a) * range * 0.55, y: y + Math.sin(a) * range * 0.55, a });
        st.slash!(artKey, x, y, a, range, m.artArc ? m.arc / m.artArc : 1, sub);
      }
    }
    this.h.onFire?.(ang);
    return true;
  }

  /** 크림슨 회전 베기 연출(보기만 — 판정은 fireMelee의 range 원) */
  private spinSlash(x: number, y: number, range: number, key: string): void {
    const sc = this.h.scene;
    for (let k = 0; k < 4; k++) {
      const a0 = (k / 4) * Math.PI * 2;
      const st = { t: 0 };
      const s = sc.add.image(x, y, key).setDepth(8.1).setDisplaySize(range * 0.9, range * 0.9);
      const s0 = s.scale;
      sc.tweens.add({
        targets: st, t: 1, duration: 260, ease: 'Quad.Out',
        onUpdate: () => {
          const a = a0 + st.t * Math.PI;
          const d = range * (0.3 + 0.35 * st.t);
          s.setPosition(x + Math.cos(a) * d, y + Math.sin(a) * d).setRotation(a + Math.PI / 2).setScale(s0 * (0.8 + 0.4 * st.t)).setAlpha(1 - st.t * 0.9);
        },
        onComplete: () => s.destroy(),
      });
    }
    this.h.fx?.burst(x, y, PALETTE.crimson, 10, range * 0.9, 12);
  }

  /** 바하무트 360° 브레스 연출(보기만 — 판정은 fireMelee 그대로 range 원) */
  private breathNova(x: number, y: number, range: number, jet: string | null): void {
    const sc = this.h.scene;
    // 그림의 불꽃 띠 바깥 끝 ≈ 그림 반쪽 너비 → 끝 크기 range × 2.1(판정 원보다 살짝 밖까지)
    const n = sc.add.image(x, y, 'fx-breath-nova').setDepth(8.2).setDisplaySize(range * 0.7, range * 0.7).setRotation(Math.random() * Math.PI);
    sc.tweens.add({ targets: n, displayWidth: range * 2.1, displayHeight: range * 2.1, rotation: n.rotation + 0.7, duration: 260, ease: 'Cubic.Out' });
    sc.tweens.add({ targets: n, alpha: 0, delay: 170, duration: 200, onComplete: () => n.destroy() });
    const core = sc.add.circle(x, y, range * 0.25, 0xfff8e1, 0.85).setDepth(8.3).setBlendMode(Phaser.BlendModes.ADD);
    sc.tweens.add({ targets: core, scale: 2.2, alpha: 0, duration: 200, onComplete: () => core.destroy() });
    if (jet) {
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2 + n.rotation;
        const j = sc.add.image(x + Math.cos(a) * range * 0.35, y + Math.sin(a) * range * 0.35, jet).setDepth(8.1).setRotation(a).setDisplaySize(range * 0.6, range * 0.6).setAlpha(0.9);
        sc.tweens.add({ targets: j, x: x + Math.cos(a) * range * 0.75, y: y + Math.sin(a) * range * 0.75, alpha: 0, duration: 260, ease: 'Quad.Out', onComplete: () => j.destroy() });
      }
    }
    sc.cameras.main.shake(120, 0.004);
  }

  /** 크림슨 흡수: 기본 공격 피해(공격력 × 계수, 치명타 제외 어림값)의 x만큼 회복, 1초에 최대 HP 1%까지 */
  private drain(coef: number): void {
    const k = this.traits.drain ?? 0;
    if (k <= 0 || this.drainUsed >= 0.01) return;
    const pct = Math.min(0.01 - this.drainUsed, (this.h.stats.attack * coef * k) / Math.max(1, this.h.stats.maxHp));
    this.drainUsed += pct;
    this.h.heal?.(pct);
  }

  // ───────── 시계 폭탄(챕터 2 크로노 ①) ─────────
  private plantBomb(e: Enemy): void {
    const tb = this.L.timeBomb!;
    // 박힌 자리 표식: 크로노 화살 그림을 적 위에 꽂고, 터질 때까지 시곗바늘처럼 돌며 커짐(도형 없음)
    const g = this.h.scene.add.image(e.x, e.y, this.spec.texture).setDepth(9.2).setScale(0.7);
    this.h.scene.tweens.add({ targets: g, angle: 360, scale: 1.1, duration: tb.delay, ease: 'Quad.In' });
    this.bombs.push({ e, x: e.x, y: e.y, left: tb.delay, g });
  }

  private updateBombs(delta: number): void {
    if (!this.bombs.length) return;
    const tb = this.L.timeBomb;
    this.bombs = this.bombs.filter((bm) => {
      if (bm.e.active) {
        bm.x = bm.e.x;
        bm.y = bm.e.y;
        bm.g.setPosition(bm.x, bm.y);
      }
      bm.left -= delta;
      if (bm.left > 0) return true;
      bm.g.destroy();
      if (tb) this.explode(bm.x, bm.y, tb.radius, tb.coef, DRAGONS_COLOR_CLOCK, this.h.enemies(), 'basic-timebomb');
      return false;
    });
  }

  // ───────── 씨앗 폭탄(블룸) ─────────
  private plantSeed(target: Enemy, volley: Volley): void {
    const delay = this.L.seed!.delay;
    const g = this.h.scene.add.image(target.x, target.y, this.spec.texture).setDepth(4).setScale(0.6);
    this.h.scene.tweens.add({ targets: g, scale: 1.4, angle: 180, duration: delay, ease: 'Quad.In' });
    // 터질 범위를 미리 보여 주는 분홍 테두리(자라면서 점점 진해짐)
    const r = this.area(this.L.seed!.radius);
    const warn = this.h.scene.add.circle(target.x, target.y, r).setStrokeStyle(3, 0xf48fb1, 0.25).setDepth(3.5);
    // 챕터 2(기획 개성 4-1절): 터지기 직전 bloomWarn 비율 동안만 보임(씨앗이 여럿이면 테두리가 길목을 덮음)
    const show = BasicAttack.style?.trim?.bloomWarn ?? 1;
    if (show < 1) warn.setAlpha(0);
    this.h.scene.tweens.add({ targets: warn, alpha: { from: 0.3, to: 1 }, duration: delay * show, delay: delay * (1 - show) });
    this.seeds.push({ x: target.x, y: target.y, left: delay, volley, g, warn });
  }

  /** 블룸 꽃 폭발 연출: 섬광 + 두 겹 고리 + 사방으로 흩날리는 꽃잎 */
  private bloomBurst(x: number, y: number, r: number): void {
    playSfx(this.h.scene, 'sfx-bloom-pop', { vol: 0.7 });
    const k = BasicAttack.style?.trim?.bloomMs ?? 1; // 챕터 2: 꽃 폭발 · 꽃잎이 남는 시간을 줄임(적을 덜 가리게)
    this.flashArt('fx-bloom-burst', x, y, r * 2.3, 420 * k, false);
    const sc = this.h.scene;
    if (k === 1) {
      // 챕터 1만: 흰 원 섬광(챕터 2는 도형 없이 꽃 폭발 그림만)
      const flash = sc.add.circle(x, y, r * 0.5, 0xfff0f6, 0.85).setDepth(8.5);
      sc.tweens.add({ targets: flash, scale: 2, alpha: 0, duration: 220, onComplete: () => flash.destroy() });
    }
    // 1.0.8: 연두 채운 원·흰 고리 없앰(꽃 폭발 그림이 주인공). 꽃잎은 필살기 꽃잎 그림(출격 블룸이면 읽혀 있음)
    const petalKey = sc.textures.exists('ult-bloom-petal') ? 'ult-bloom-petal' : null;
    const np = k === 1 ? 10 : 7; // 챕터 2는 꽃잎 7장
    for (let i = 0; i < np; i++) {
      const a = (i / np) * Math.PI * 2 + Math.random() * 0.4;
      const pet = petalKey
        ? sc.add.image(x, y, petalKey).setDisplaySize(18, 18).setRotation(a).setDepth(8.3)
        : sc.add.ellipse(x, y, 16, 9, i % 3 === 0 ? 0x9ccc65 : 0xf48fb1, 0.95).setRotation(a).setDepth(8.3);
      sc.tweens.add({ targets: pet, x: x + Math.cos(a) * r * 1.1, y: y + Math.sin(a) * r * 1.1, angle: pet.angle + 200, alpha: 0, scale: 0.6, duration: (420 + Math.random() * 120) * k, ease: 'Quad.Out', onComplete: () => pet.destroy() });
    }
  }

  private updateSeeds(delta: number): void {
    if (!this.seeds.length) return;
    const L = this.L;
    this.seeds = this.seeds.filter((sd) => {
      sd.left -= delta;
      if (sd.left > 0) return true;
      sd.g.destroy();
      sd.warn?.destroy();
      const r = this.area(L.seed?.radius ?? 1.3 * 50);
      for (const e of this.h.enemies()) {
        if (!e.active || Phaser.Math.Distance.Between(sd.x, sd.y, e.x, e.y) >= r + e.def.radius) continue;
        // 같은 묶음의 씨앗이 같은 적을 또 맞히면 50%(다른 드래곤의 여러 발과 같은 규칙)
        const repeat = sd.volley.hitUids.has(e.uid);
        sd.volley.hitUids.add(e.uid);
        this.applyStatus(e, L, repeat, 0);
        const rootedK = this.traits.rootedAdd && e.rooted ? 1 + this.traits.rootedAdd : 1; // 챕터 2 블룸 ② 뿌리 감옥
        this.hitE(e, { source: 'basic', coef: L.coef * rootedK, levelMod: L.levelMod, sameVolley: repeat ? this.spec.sameVolley : 1, tag: 'basic-seed' });
      }
      this.bloomBurst(sd.x, sd.y, r);
      if (L.seed?.flower && this.flowerHeals < FLOWER.maxHeals) {
        const f = this.h.scene.textures.exists('fx-heal-flower')
          ? this.h.scene.add.image(sd.x, sd.y, 'fx-heal-flower').setDepth(4).setDisplaySize(70, 70)
          : this.h.scene.add.image(sd.x, sd.y, 'bolt-seed').setDepth(4).setScale(1.4).setTint(0xf8bbd0);
        this.flowers.push({ x: sd.x, y: sd.y, left: FLOWER.ms, g: f });
      }
      return false;
    });
  }

  private updateFlowers(delta: number): void {
    if (!this.flowers.length) return;
    const { x, y } = this.h.player;
    this.flowers = this.flowers.filter((f) => {
      f.left -= delta;
      if (f.left > 0 && this.flowerHeals < FLOWER.maxHeals && Phaser.Math.Distance.Between(x, y, f.x, f.y) < FLOWER.touch) {
        this.flowerHeals++;
        this.h.heal?.(FLOWER.healPct);
        f.left = 0;
      }
      if (f.left <= 0) {
        f.g.destroy();
        return false;
      }
      return true;
    });
  }

  /** 적중·폭발 순간 그림(21차분 fx-*): 잠깐 커지며 사라짐. 그림이 없으면 아무것도 안 함 */
  private flashArt(key: string, x: number, y: number, size: number, ms = 260, add = true, depth = 8.5): void {
    const sc = this.h.scene;
    if (!ensureCh2Art(sc, key)) return; // 챕터 2에서 빼 둔 그림이면 그때 읽음(2팀 로딩 줄이기)
    const im = sc.add.image(x, y, key).setDepth(depth).setDisplaySize(size * 0.7, size * 0.7);
    if (add) im.setBlendMode(Phaser.BlendModes.ADD);
    sc.tweens.add({ targets: im, displayWidth: size, displayHeight: size, alpha: 0, duration: ms, ease: 'Quad.Out', onComplete: () => im.destroy() });
  }

  private tint(): number {
    return { 'bolt-water': 0x4fc3f7, 'bolt-rock': 0xb08d57 }[this.spec.texture] ?? 0xffffff;
  }

  /** 사거리 안 가장 가까운 엘리트·보스(없으면 null) */
  private nearestRanked(range: number): Enemy | null {
    const { x, y } = this.h.player;
    let best: Enemy | null = null;
    let bd = Infinity;
    for (const e of this.h.enemies()) {
      if (!e.active || e.rank === 'normal') continue;
      const d = Phaser.Math.Distance.Between(x, y, e.x, e.y) - e.def.radius;
      if (d <= range && d < bd) {
        bd = d;
        best = e;
      }
    }
    return best;
  }

  private nearestTo(x: number, y: number, maxD: number, enemies: Enemy[], skip?: Set<number>): Enemy | null {
    let best: Enemy | null = null;
    let bestD = maxD;
    for (const e of enemies) {
      if (skip?.has(e.uid)) continue;
      const d = Phaser.Math.Distance.Between(x, y, e.x, e.y);
      if (d < bestD || (d === bestD && best && e.uid < best.uid)) {
        best = e;
        bestD = d;
      }
    }
    return best;
  }

  // ───────── 같은 적 연속 적중(실바·바하무트, 2026-11-27) ─────────
  /**
   * 이 적을 바로 앞 공격 주기(또는 같은 주기)에도 맞혔으면 연속 횟수 +1, 아니면 1부터.
   * 돌려주는 값 = 특성 피해 배율(1 + focusBonus × (연속−1), 최대 FOCUS_MAX_STACKS번). 실바는 every번째 연속마다 굵은 가지 추가 공격.
   */
  /**
   * 모든 기본 공격 피해는 여기를 거쳐 장면(h.hit)으로 간다.
   * 챕터 2 블랙 ② 파편 처형(traits.executeAdd): 체력 30% 이하 적에게 처형 특성을 executeAdd만큼 더 올린 것과 같게 곱한다.
   * - 특성 처형(executeBonus, 장면의 더하기 보너스)은 레벨업 카드가 바꾼 traits를 읽지 않으므로 카드 몫은 여기서 곱하기로 붙인다.
   * - 배율 = (1 + 처형 + 카드) ÷ (1 + 처형) — 특성 20%면 1.3 ÷ 1.2 ≈ 1.083 → 처형만 있을 때 정확히 30%.
   * - 어긋남: 장면 쪽 같은 더하기 묶음에 다른 보너스(엘리트 사냥 · 거인 사냥 · 전체 피해 등) x가 함께 있으면 실제는
   *   (1 + 0.2 + x) × 1.083으로, 순수 더하기(1 + 0.3 + x)보다 x × 0.083만큼 큼(x = 0.15면 약 +1.2%p). 일반 적에는 대부분 x = 0.
   * - 가운데 · 옆 칸 모두 같은 BasicAttack이라 둘 다 붙음. 고정 피해(flat)와 기본 공격이 아닌 피해에는 안 붙음(장면 규칙과 같음).
   */
  private hitE(e: Enemy, spec: HitSpec): boolean | void {
    // 챕터 2 개성 보강(CH2_EDGE): 크림슨 엘리트 · 보스, 크로노 느려진 적. 챕터 1은 특성이 없어 그대로
    if (spec.source === 'basic' && spec.flat == null) {
      const edge = (e.rank !== 'normal' ? this.traits.ch2Ranked ?? 0 : 0) + (e.slowed ? this.traits.ch2Slowed ?? 0 : 0);
      if (edge) spec = { ...spec, coef: spec.coef * (1 + edge) };
    }
    const add = this.traits.executeAdd;
    if (add && spec.source === 'basic' && spec.flat == null && e.hp <= e.maxHp * EXECUTE_HP) {
      const base = this.traits.executeBonus ?? 0;
      spec = { ...spec, coef: spec.coef * ((1 + base + add) / (1 + base)) };
    }
    return this.h.hit(e, spec);
  }

  private focusHit(e: Enemy, volley: number, L: BasicLevel, enemies: Enemy[] | null): number {
    const bonus = this.traits.focusBonus ?? 0;
    if (!bonus && !L.focus) return 1;
    if (this.traits.focusRanked && e.rank === 'normal') return 1; // 챕터 2 크로노: 엘리트 · 보스만
    const cur = this.focusMap.get(e.uid);
    const stacks = cur && volley - cur.volley <= 1 ? (cur.volley === volley ? cur.stacks : cur.stacks + 1) : 1;
    this.focusMap.set(e.uid, { volley, stacks });
    if (this.focusMap.size > 400) this.focusMap.clear(); // 오래된 기록이 쌓이지 않게
    if (L.focus && cur?.volley !== volley && stacks % L.focus.every === 0 && enemies) this.branch(e, L, enemies);
    const max = this.traits.focusMax ?? FOCUS_MAX_STACKS;
    if (this.traits.focusRanked && bonus) BasicAttack.style?.mark?.(e, Math.min(max, stacks - 1), max);
    return 1 + bonus * Math.min(max, stacks - 1);
  }

  /** 실바 굵은 가지: 그 적에게 추가 피해(Lv.7은 주변까지) + 가지가 뻗는 연출 */
  private branch(e: Enemy, L: BasicLevel, enemies: Enemy[]): void {
    const f = L.focus!;
    const { x, y } = this.h.player;
    const g = this.h.scene.add.graphics().setDepth(8);
    g.lineStyle(7, 0x6d4c41, 1).lineBetween(x, y, e.x, e.y).lineStyle(3, 0x9ccc65, 1).lineBetween(x, y, e.x, e.y);
    this.h.scene.tweens.add({ targets: g, alpha: 0, duration: 260, onComplete: () => g.destroy() });
    const targets = f.radius ? enemies.filter((o) => o.active && Phaser.Math.Distance.Between(e.x, e.y, o.x, o.y) < this.area(f.radius!) + o.def.radius) : [e];
    for (const t of targets) this.hitE(t, { source: 'basic', coef: f.coef, levelMod: L.levelMod, tag: 'basic-branch' });
  }

  // ───────── 기어스 소형 포탑(2026-11-27) ─────────
  private placeTurret(L: BasicLevel): void {
    const t = L.turret!;
    while (this.turrets.length >= t.max) this.turrets.shift()!.img.destroy();
    const { x, y } = this.h.player;
    // 포탑 업그레이드 느낌: 레벨이 오르면 포탑이 커지고, 진화(2발)는 쌍포 그림(turret-gear-2, 없으면 금빛)
    const lv = this.lv;
    const evo = L.shots > 1;
    const key = evo && this.h.scene.textures.exists('turret-gear-2') ? 'turret-gear-2' : this.h.scene.textures.exists('turret-gear') ? 'turret-gear' : this.spec.texture;
    const size = lv >= 7 ? 1.25 : lv >= 6 ? 1.15 : lv >= 3 ? 1.05 : 0.9;
    const img = this.h.scene.add.image(x, y, key).setDepth(5).setScale(0.2);
    if (evo && key !== 'turret-gear-2') img.setTint(0xfff3c4);
    this.h.scene.tweens.add({ targets: img, scale: size, duration: 160, ease: 'Back.Out' });
    this.h.fx?.burst(x, y + 10, [0xcfd8dc, 0x80cbc4, 0xffffff], 6, 30, 10); // 설치 먼지
    this.turrets.push({ x, y, left: t.life, cd: 200, img });
    this.h.onFire?.(0);
  }

  /** 챕터 2 전장 포탑: max대를 자리에 맞춰 세움. 새로 늘어난 포탑만 "철컥" 설치 연출, 진화(2발)면 쌍포 그림 */
  private syncField(L: BasicLevel, f: TurretField): void {
    const t = L.turret!;
    const spots = f.spots(t.max);
    while (this.turrets.length > spots.length) this.turrets.pop()!.img.destroy();
    const sc = this.h.scene;
    const evo = L.shots > 1;
    const fk = f.art?.(evo);
    const key = fk && sc.textures.exists(fk) ? fk : evo && sc.textures.exists('turret-gear-2') ? 'turret-gear-2' : sc.textures.exists('turret-gear') ? 'turret-gear' : this.spec.texture;
    const fr = sc.textures.getFrame(key);
    const full = f.size && fr ? f.size / Math.max(fr.width, fr.height) : TURRET_FIELD_SCALE;
    spots.forEach((p, i) => {
      let tu = this.turrets[i];
      if (!tu) {
        const img = sc.add.image(p.x, p.y, key).setDepth(f.depth).setScale(full * 0.2);
        sc.tweens.add({ targets: img, scale: full, duration: 200, ease: 'Back.Out' });
        this.h.fx?.burst(p.x, p.y + 10, [0xcfd8dc, 0x80cbc4, 0xffffff], 8, 34, 11); // 설치 먼지
        playSfx(sc, 'sfx-steel-disc', { rate: 0.6, maxMs: 260, vol: 0.8, as: 'turret-install' });
        tu = { x: p.x, y: p.y, left: Infinity, cd: 300 + i * 150, img };
        this.turrets[i] = tu;
      }
      tu.x0 = p.x0;
      tu.x1 = p.x1;
      if (tu.x !== p.x || tu.y !== p.y) {
        // 자리가 바뀔 때만 옮김(매 프레임 옮기면 쏠 때 뒤로 밀리는 반동이 지워짐)
        tu.x = p.x;
        tu.y = p.y;
        sc.tweens.killTweensOf(tu.img);
        tu.img.setPosition(p.x, p.y).setScale(full);
      }
      if (tu.img.texture.key !== key) {
        // 쌍포를 고르면 쌍포 그림으로 바뀜 + 크기 맞춤 + 바뀌는 순간 반짝
        tu.img.setTexture(key).setScale(full);
        this.h.fx?.burst(p.x, p.y, [0xfff3c4, 0x80cbc4, 0xffffff], 10, 40, 12);
      }
      if (evo && key !== 'turret-gear-2' && !fk) tu.img.setTint(0xfff3c4);
    });
  }

  /** 전장 포탑 표적: 사거리 안 자기 칸에서 가장 앞선 적(방어선에 가까운 = y가 큰), 자기 칸에 없으면 사거리 안 다른 칸 */
  private fieldTarget(tu: Turret, range: number, enemies: Enemy[]): Enemy | null {
    let own: Enemy | null = null;
    let any: Enemy | null = null;
    for (const e of enemies) {
      if (Phaser.Math.Distance.Between(tu.x, tu.y, e.x, e.y) > range + e.def.radius) continue;
      if (!any || e.y > any.y) any = e;
      if (e.x >= (tu.x0 ?? -Infinity) && e.x < (tu.x1 ?? Infinity) && (!own || e.y > own.y)) own = e;
    }
    return own ?? any;
  }

  private updateTurrets(delta: number): void {
    if (!this.turrets.length) return;
    const L = this.L;
    const t = L.turret;
    const enemies = this.h.enemies().filter((e) => e.active);
    const f = this.field;
    this.turrets = this.turrets.filter((tu) => {
      if (f && t) return this.fieldShoot(tu, L, f, delta, enemies);
      tu.left -= delta;
      if (tu.left <= 0 || !t) {
        tu.img.destroy();
        return false;
      }
      if (tu.left < 1000) tu.img.setAlpha(Math.floor(tu.left / 120) % 2 ? 0.4 : 1); // 사라지기 1초 전 깜박임
      tu.cd -= delta;
      if (tu.cd > 0) return true;
      const target = this.nearestTo(tu.x, tu.y, t.range, enemies);
      if (!target) {
        tu.cd = 0;
        return true;
      }
      tu.cd += (t.fire / (1 + (this.traits.turretHaste ?? 0))) * this.hasteMult;
      this.volleyCount++;
      const volley: Volley = { hitUids: new Set(), index: this.volleyCount };
      const shots = Array.from({ length: L.shots }, () => target);
      shots.forEach((s, i) => this.spawnBullet(s, volley, false, i, shots, false, tu));
      const ang = Phaser.Math.Angle.Between(tu.x, tu.y, target.x, target.y);
      tu.img.setFlipX(Math.cos(ang) < 0); // 포탑 그림은 옆모습(포신이 오른쪽) — 돌리지 않고 좌우만 뒤집는다
      this.h.fx?.muzzle(tu.x, tu.y, ang, 18 * tu.img.scale); // 포구 섬광
      this.chapterFire?.(ang, 'turret');
      return true;
    });
  }

  /** 전장 포탑 한 대: 판 끝까지(수명 없음), 표적은 fieldTarget, 포탄은 적보다 아래 층 + 맞은 자리 작은 폭발 */
  private fieldShoot(tu: Turret, L: BasicLevel, f: TurretField, delta: number, enemies: Enemy[]): boolean {
    const t = L.turret!;
    tu.cd -= delta;
    if (tu.cd > 0) return true;
    const target = this.fieldTarget(tu, t.range, enemies);
    if (!target) {
      tu.cd = 0;
      return true;
    }
    tu.cd += (t.fire / (1 + (this.traits.turretHaste ?? 0))) * this.hasteMult;
    this.volleyCount++;
    const volley: Volley = { hitUids: new Set(), index: this.volleyCount };
    const shots = Array.from({ length: L.shots }, () => target);
    const from = this.bullets.length;
    shots.forEach((s, i) => this.spawnBullet(s, volley, false, i, shots, false, tu));
    // 빗나간 포탄이 성벽 아래 화면까지 날아가지 않게: 표적까지 거리 + 1.2m만 날아감
    const reach = ((Phaser.Math.Distance.Between(tu.x, tu.y, target.x, target.y) + 60) / Math.max(1, L.speed)) * 1000;
    for (let i = from; i < this.bullets.length; i++) {
      const b = this.bullets[i];
      b.fieldBoom = true;
      b.life = Math.min(b.life, reach);
      b.img.setDepth(f.bulletDepth);
    }
    const ang = Phaser.Math.Angle.Between(tu.x, tu.y, target.x, target.y);
    tu.img.setFlipX(Math.cos(ang) < 0);
    // 반동: 쏜 반대쪽으로 살짝 밀렸다 돌아옴 + 포구 섬광(관리자팀 12/23)
    const sc = this.h.scene;
    sc.tweens.killTweensOf(tu.img);
    tu.img.setPosition(tu.x, tu.y);
    sc.tweens.add({ targets: tu.img, x: tu.x - Math.cos(ang) * 6, y: tu.y - Math.sin(ang) * 6, duration: 60, yoyo: true, ease: 'Quad.Out' });
    const mz = tu.img.displayWidth * 0.45;
    this.h.fx?.muzzle(tu.x + Math.cos(ang) * mz, tu.y + Math.sin(ang) * mz, ang, 22);
    this.chapterFire?.(ang, 'turret');
    return true;
  }

  // ───────── 실바 식물(2026-11-27 제작자 결정: 자이라처럼 주변에 식물 소환) ─────────
  private updatePlants(delta: number): void {
    const p = this.L.plant;
    if (!p) {
      if (this.plants.length) {
        this.plants.forEach((pl) => pl.img.destroy());
        this.plants = [];
      }
      return;
    }
    const L = this.L;
    const sc = this.h.scene;
    // 강화로 식물 수가 늘면 새 식물이 돋아남(둘레에 고르게)
    while (this.plants.length < p.count) {
      const img = sc.add.image(this.h.player.x, this.h.player.y, sc.textures.exists('plant-silva') ? 'plant-silva' : 'plant-silva-shape').setDepth(9.5).setScale(0.1);
      sc.tweens.add({ targets: img, scale: 1, duration: 260, ease: 'Back.Out' });
      this.plants.push({ ang: 0, cd: 300 + this.plants.length * 250, img, x: this.h.player.x, y: this.h.player.y });
      this.h.fx?.burst(this.h.player.x, this.h.player.y, [0xc5e1a5, 0x9ccc65], 6, 34, 10);
    }
    this.plantSpin += delta * 0.0006; // 천천히 돈다
    const orbit = 1.25 * M;
    const enemies = this.h.enemies().filter((e) => e.active);
    this.plants.forEach((pl, i) => {
      pl.ang = this.plantSpin + (i / this.plants.length) * Math.PI * 2;
      pl.x = this.h.player.x + Math.cos(pl.ang) * orbit;
      pl.y = this.h.player.y + Math.sin(pl.ang) * orbit * 0.8;
      pl.img.setPosition(pl.x, pl.y);
      pl.cd -= delta;
      if (pl.cd > 0) return;
      const target = this.nearestTo(pl.x, pl.y, p.range, enemies);
      if (!target) {
        pl.cd = 0;
        return;
      }
      pl.cd += p.fire * this.hasteMult;
      this.volleyCount++;
      const volley: Volley = { hitUids: new Set(), index: this.volleyCount };
      const shots = Array.from({ length: L.shots }, () => target);
      shots.forEach((s, k) => this.spawnBullet(s, volley, false, k, shots, false, pl));
      this.chapterFire?.(Phaser.Math.Angle.Between(this.h.player.x, this.h.player.y, target.x, target.y), 'plant');
    });
  }

  /**
   * 챕터 2 크로노 멈춘 초침(기획 개성 8-4절 안 A): 방금 쏜 묶음을 드래곤 앞에 세움.
   * 멈춘 동안은 맞지 않고 수명도 줄지 않음. 일시정지 · 레벨업 창은 update가 안 불려서 그대로 멈춰 있음.
   */
  private holdVolley(bs: Bullet[], hd: NonNullable<BasicLevel['hold']>): void {
    const { x: px, y: py } = this.h.player;
    const a = bs[0].angle;
    const n = bs.length;
    bs.forEach((b, i) => {
      // 세 발이 옆으로 나란히(12/24 관리자팀: 22px는 화살 그림이 겹쳐 2발로 보임 → 기본 52px). 피해 · 관통 · 멈춤 값과 무관
      // 첫 화살(시계 폭탄 · 발사 소리 담당)은 가운데 칸: 간격을 벌려도 가운데가 먼저 닿아 같은 묶음 중복 금지로 폭탄이 빠지지 않게
      const slot = i === 0 ? (n - 1) / 2 : i <= (n - 1) / 2 ? i - 1 : i;
      const side = (slot - (n - 1) / 2) * (hd.gap ?? HOLD_GAP);
      b.hold = { left: hd.ms, fresh: true, ox: Math.cos(a) * hd.dist - Math.sin(a) * side, oy: Math.sin(a) * hd.dist + Math.cos(a) * side };
      b.coef = Math.max(b.coef, hd.coef);
      b.pierceLeft = Math.max(b.pierceLeft, hd.pierce);
      b.tag = 'basic-hold';
      b.img.setPosition(px + b.hold.ox, py + b.hold.oy).setRotation(a);
    });
    const off = BasicAttack.style?.hold?.(this.h, bs.map((b) => b.img));
    if (off) bs[0].hold!.unfx = off;
  }

  /** 멈춘 화살: 아직 멈춤이면 true. 풀리는 순간 지금 대상(쓰러졌으면 사거리 안 가장 가까운 적)으로 다시 겨누고 날아감 */
  private holding(b: Bullet, delta: number, enemies: Enemy[]): boolean {
    const hd = b.hold!;
    const { x: px, y: py } = this.h.player;
    if (hd.fresh) hd.fresh = false; // 쏜 프레임은 세지 않음(멈춤을 온전히 ms만큼)
    else hd.left -= delta;
    if (hd.left > 0) {
      b.img.setPosition(px + hd.ox, py + hd.oy);
      return true;
    }
    hd.unfx?.();
    b.hold = undefined;
    if (!b.target?.active) b.target = this.nearestTo(px, py, this.spec.range, enemies, b.hitSet);
    if (b.target) b.angle = Phaser.Math.Angle.Between(b.img.x, b.img.y, b.target.x, b.target.y);
    b.img.setRotation(b.angle);
    if (b.first) this.h.onFire?.(b.angle); // 발사 소리 · 반동 · 3타 세기는 묶음당 한 번
    return false;
  }

  private kill(b: Bullet): false {
    b.hold?.unfx?.();
    b.stopTrail?.();
    b.img.destroy();
    return false;
  }

  /** 판이 끝날 때 남은 그림 정리 */
  destroy(): void {
    [...this.bullets, ...this.queued].forEach((b) => (b.hold?.unfx?.(), b.stopTrail?.(), b.img.destroy()));
    this.clouds.forEach((c) => c.g.destroy());
    this.spinImgs.forEach((i) => i.destroy());
    this.seeds.forEach((sd) => (sd.g.destroy(), sd.warn?.destroy()));
    this.bombs.forEach((bm) => bm.g.destroy());
    this.bombs = [];
    this.rings.forEach((rg) => rg.g?.destroy());
    this.rings = [];
    this.turrets.forEach((tu) => tu.img.destroy());
    this.turrets = [];
    this.plants.forEach((pl) => pl.img.destroy());
    this.plants = [];
    this.flowers.forEach((f) => f.g.destroy());
    this.seeds = [];
    this.flowers = [];
    this.bullets = [];
    this.queued = [];
    this.clouds = [];
    this.spinImgs = [];
  }
}

const BASE_HEAL = 0.02;
/** 블룸 Lv.7 꽃(AI 1차안): 3초, 닿으면 최대 HP 1%, 판당 20회 */
const FLOWER = { ms: 3000, healPct: 0.01, maxHeals: 20, touch: 40 };
