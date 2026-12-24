import Phaser from 'phaser';
import { CC, ENEMIES, HARD_CC_BOSS, PATTERN, type EnemyDef, type EnemyKind, type PatternSpec } from '../data/enemies';
import { M } from '../data/stats';
import { BOSS_P2 } from '../data/bossPhase2';
import { clampToArena, randomPointIn, steerAround, touchingWall, type ArenaGeom } from '../data/arenas';
import { vulnValue } from '../data/skills10';
import { HIT_FEEL } from '../fx/hitFeel';

/** 7단계 공통 패턴 예고시간(ms) — 모든 난이도에서 같다(원문 6장) */
export const TELEGRAPH = { projectile: 800, charge: 1000, area: 1200, shockwave: 1300, breath: 1500, claw: 900, line: 1000 };

/** 적이 이번 프레임에 하겠다는 행동. 그리기·피해 판정은 장면이 한다(적은 화면·플레이어를 모른다). */
export type EnemyAction =
  | { kind: 'lineWarn'; x: number; y: number; angle: number; length: number; ms: number; width: number; curve?: number }
  | { kind: 'circleHit'; x: number; y: number; r: number; ms: number; damage: number; slowPlayer?: boolean; lob?: boolean } // 원형 예고 → 판정(lob = 일반 몹 곡사 포탄: 화면 흔들림 없음)
  | { kind: 'coneHit'; x: number; y: number; angle: number; half: number; r: number; ms: number; damage: number; slowPlayer?: boolean; breath?: boolean } // 부채꼴 예고 → 판정
  | { kind: 'summon'; enemy: EnemyKind; count: number; x: number; y: number }
  // ── 7단계 공통 패턴 ──
  | { kind: 'shot'; x: number; y: number; angle: number; speed: number; damage: number; size: number; barrage?: boolean } // 직선 투사체(예고선 뒤 발사). barrage = 사방 탄막(궤도·방사, 챕터 2 디펜스 방어선 피해 배율)
  | { kind: 'orb'; x: number; y: number; angle: number; speed: number; damage: number; lifeMs: number } // 느린 추적 구체
  | { kind: 'lineHit'; x: number; y: number; angle: number; length: number; width: number; ms: number; damage: number } // 직선 범위 예고 → 판정
  | { kind: 'ringHit'; x: number; y: number; inner: number; outer: number; ms: number; damage: number; band?: boolean } // 고리(안쪽 안전) 예고 → 판정. band = 2페이즈 연속 고리(그 띠만 위험)
  | { kind: 'slowZone'; x: number; y: number; r: number; ms: number; slow: number }
  | { kind: 'shield'; ms: number; front: boolean }
  // ── 21~30(1.0.7) ──
  | { kind: 'pull'; x: number; y: number; ms: number; speed: number } // 그 점으로 드래곤을 끌어당김(초당 px)
  | { kind: 'mark'; ms: number; r: number; damage: number }; // 낙인: 드래곤을 따라다니다 끝나면 그 자리 1초 예고 폭발

/**
 * 패턴의 한 동작. 적은 동작 대기열(queue)을 앞에서부터 하나씩 실행한다.
 * hold: 멈춤(예고 중) / dash: 정해진 속도로 돌진(curve면 휘어짐, untilWall이면 투기장 벽에서 멈춤) / stun: 기절(약점)
 */
interface Move {
  kind: 'hold' | 'dash' | 'stun';
  ms: number;
  angle?: number;
  speed?: number;
  curve?: number; // 초당 회전(라디안) — 초승달 돌진
  untilWall?: boolean;
  onEnd?: () => EnemyAction | EnemyAction[] | null; // 동작이 끝날 때 일어날 일(벽 충돌 충격파 등)
}

/** 적이 알아야 하는 바깥 정보: 투기장 중심·반지름·모양·장애물(src/data/arenas.ts) */
export type Arena = ArenaGeom;

/**
 * 떠돌이(테스터 피드백 2026-11-24 "몹이 캐릭터만 따라온다 — 20·30마리 넘으면 맵을 돌아다니는 애들도"):
 * 전장 일반 몬스터가 20마리 이상이면 25%, 30마리 이상이면 40%가 드래곤을 쫓지 않고 전장을 돌아다닌다(개체마다 정해진 주사위).
 * 드래곤이 aggro 거리 안으로 오거나 맞으면 그때부터는 끝까지 쫓는다. 엘리트·보스·원거리·소환 몬스터는 그대로.
 */
export const ROAM = { at20: 0.25, at30: 0.4, aggro: 4.5 * M, speed: 0.6, retargetMs: [2500, 5000] as [number, number] };

/** 그림 크기 = 반지름 × 3.6 (늑대 반지름 15 → 54px, 보스 52 → 187px — 기획 요청 5: 일반·엘리트·보스가 크기로 구별) */
const ART_SCALE = 3.6;

/** 부채꼴 탄 사이 최소 각도(rad) — 0.3rad(약 17°)면 6m 거리에서 탄 사이 약 90px(드래곤 판정 지름 약 50px) */
export const FAN_MIN_GAP = 0.3;

/** 전방위 탄막 패턴(궤도·방사·나선): 나선, 궤도 구체, n방향 직선, 방사형 투사체 */
export function isOmniPattern(s: PatternSpec): boolean {
  return s.t === 'spiral' || s.t === 'orbs' || s.t === 'lineRadial' || (s.t === 'projectile' && !!s.radial);
}

export class Enemy extends Phaser.Physics.Arcade.Image {
  private static nextUid = 0;
  /** 패턴 묶음 번호(14-15, 한 번 낸 패턴의 행동들이 같은 번호) */
  static patSeq = 0;
  declare body: Phaser.Physics.Arcade.Body;
  readonly def: EnemyDef;
  /** 생성 순번. 거리가 같을 때 먼저 나온 적을 우선 노린다(기획서 v0.2 대상 선정 규칙). */
  readonly uid = Enemy.nextUid++;
  hp: number;
  maxHp: number;
  damageMult = 1; // 스테이지 피해 배율 × 엘리트 흡수 강화 × 격노
  speedMult = 1; // 격노
  // ── 어려움 모드 기믹(2026-11-21, src/data/hardStages.ts). 쉬움에서는 모두 기본값 → 기존과 같다 ──
  /** 공격 주기 배율(1.1 = 공격 간격 약 −10%). 이동속도와 따로 */
  patternSpeed = 1;
  /** 보스 공격 범위 배율(장면이 예고·판정에 곱함) */
  areaMult = 1;
  /** 투사체 패턴 +n발 부채꼴 */
  projBonus = 0;
  /** 보스 2마리 역할 분리: 근거리 패턴만 / 원거리 패턴만 */
  patternFilter: 'melee' | 'ranged' | null = null;
  /** 챕터 2 디펜스 중간 보스: 앞의 몇 개 패턴만 씀(0 = 전부) */
  patternMax = 0;
  /** 챕터 2 디펜스 단계 보정: 안 쓰는 패턴 종류 */
  patternSkip: string[] | null = null;
  /** 이 조건에 맞는 패턴은 목록에서 뺌(챕터 2 디펜스 중간 보스: 전방위 탄막) */
  patternDrop: ((s: PatternSpec) => boolean) | null = null;
  /** 원형·직선 공격 뒤 짧은 지연 2차 공격 */
  echo = false;
  /** 원형 공격 뒤 위험 지대가 남음 */
  lingers = false;
  /** 예고 중인 공격이 끝나는 시각(게임 시간 ms) — 어려움 공격 순서 조정용(장면이 기록) */
  telegraphUntil = 0;
  /** 연속 동작(돌진 묶음·연속 검기·투사체 반복 등)이 아직 남았는지 */
  get busy(): boolean {
    return this.queue.length > 0 || this.moveLeft > 0;
  }
  /** 같은 그룹 공격 순서 조정(장면이 정함). false면 이번엔 기다림 */
  static attackGate: ((e: Enemy) => boolean) | null = null;
  /** 순간이동 도착 자리 보정(12/28 챕터 2: 화면 밖 · 멈춤 줄 아래로 가지 않게, 장면이 정함). 없으면 전장 안 그대로(챕터 1) */
  static tpClamp: ((e: Enemy, x: number, y: number) => { x: number; y: number }) | null = null;
  /** 원거리 일반 몹 발사 간격 배율(1.0.9 어려움·매우 어려움 21+ 보스전만, StageDirector가 매 프레임 설정) */
  static rangedEveryMult = 1;
  /** 곡사 포탄(31~35 일반 몹, 기획서 v1.0 2-1): 드래곤 자리에 1.0초 원 예고(반지름 1.1m) → 폭발. 동시 예고 원 max개까지(넘으면 그 발사는 건너뜀) */
  static readonly LOB = { ms: 1000, r: 1.1 * M, max: 1 }; // 화면에 한 번에 1개(기획서 6 → 봇: 곡사 포병 한 종이 한 판 최대 체력 18~21배라 낮춤, 1.0.9)
  /** 지금 떠 있는 곡사 예고가 끝나는 시각(scene.time.now 기준) */
  static lobEnds: number[] = [];
  phase = 1; // 보스 페이즈(60%에서 2)
  /** 엘리트 1·2 구분(UI 슬롯·흡수 효과) */
  eliteSlot = 0;
  /** 1.1.3 뼈 병사 다시 일어남: 뼈 더미로 남은 시간(ms, 0이면 아님) · 이미 한 번 일어났는지 */
  pileLeft = 0;
  revived = false;
  /** 뼈 더미로 눕힘: 움직이지 않고 몸박치기 없음, 아무 공격 1번이면 진짜로 쓰러짐(체력 0.01) */
  toPile(ms: number): void {
    this.pileLeft = ms;
    this.hp = 0.01;
    this.queue = [];
    this.moveLeft = -1;
    (this.body as Phaser.Physics.Arcade.Body | null)?.setVelocity(0, 0);
    this.setAlpha(0.55);
    this.refreshTint();
  }
  /** 뼈 더미에서 체력 ratio로 다시 일어남(한 번만) */
  rise(ratio: number): void {
    this.pileLeft = 0;
    this.revived = true;
    this.hp = Math.max(1, this.maxHp * ratio);
    this.setAlpha(1);
    this.refreshTint();
  }
  spawnedAtMs = 0;
  private hitFlash = 0;
  /** 챕터 2 전투 개선 P0-4: 맞으면 그림 전체가 흰색으로 번쩍(채우기). 챕터 1은 false(색 곱하기 그대로) */
  static fillFlash = false;
  /** true면 fillFlash여도 몸 전체 흰 번쩍임 없음(디펜스 엘리트·보스: 계속 맞아 늘 하얗게 보임 → 맞은 자리 섬광으로 대신, 외부 피드백 12/21) */
  noFillFlash = false;
  private slowLeft = 0;
  private slowRatio = 0;
  private knockLeft = 0;
  private knockVel = new Phaser.Math.Vector2();
  private burnStacks: number[] = [];
  private burnPerStack = 0;
  private burnTick = 0;
  // 6단계 상태이상: 중독(중첩 지속 피해) · 행동 불가(빙결·기절) · 감전(받는 피해 증가)
  private poisonStacks: number[] = [];
  private poisonPerStack = 0;
  private poisonTick = 0;
  private ccLeft = 0;
  private ccKind: 'freeze' | 'stun' | null = null;
  private vulnLeft = 0;
  vulnMult = 1;
  // 신규 1묶음 상태이상(2026-11-22): 약화(적 공격 피해 감소 — 샌드) · 속박(이동 불가, 공격은 함 — 블룸)
  private weakLeft = 0;
  private weakRatio = 0;
  private rootLeft = 0;
  orbHitAt = -Infinity;
  private queue: Move[] = [];
  private moveLeft = -1;
  private patternCd = 1800;
  /** 다음 공격까지 남은 시간(챕터 2 원거리형 쏘기 전 빛남) */
  get patternLeft(): number {
    return this.patternCd;
  }
  private bossTurn = 0;
  // ── 7단계 공통 AI·패턴 상태 ──
  /** 패턴 위치를 고르는 난수(게임 장면이 시드로 만든 것으로 바꿔 끼운다 — 시드 재현) */
  static rng: () => number = Math.random;
  private patternIdx = 0;
  private lastTarget = new Phaser.Math.Vector2();
  private shieldLeft = 0;
  private shieldFront = false;
  private shieldReduce = 0;
  private lifeLeft = Infinity;
  /** 소환형이 부른 졸개(최대 수 확인용) */
  minions: Enemy[] = [];
  /** 지금 전장의 일반 몬스터 수(장면이 매 프레임 넣는다) — 떠돌이 판단용 */
  static crowd = 0;
  /** 떠돌이 주사위(0~1). 1이면 이미 드래곤을 알아챔(다시 떠돌지 않음) */
  private roamRoll = Enemy.rng();
  private roamTo: { x: number; y: number } | null = null;
  private roamLeft = 0;

  constructor(scene: Phaser.Scene, x: number, y: number, readonly kind: EnemyKind, hpMult = 1) {
    const def = ENEMIES[kind];
    super(scene, x, y, def.texture);
    this.def = def;
    this.maxHp = Math.round(def.hp * hpMult);
    this.hp = this.maxHp;
    scene.add.existing(this);
    scene.physics.add.existing(this);
    const r = def.radius;
    this.body.setCircle(r, this.width / 2 - r, this.height / 2 - r);
    if (def.rank !== 'normal') this.setDepth(6);
    // 기획자 그림(옆모습, 머리 오른쪽)이 있으면 그 그림을 위에 보이고 원래 도형은 숨긴다(충돌 범위는 그대로).
    // 옆모습이라 몸체를 돌리지 않고 이동 방향에 따라 좌우만 뒤집는다. 색(피격·상태)·투명도는 매 프레임 따라 함.
    const artKey = `art-${def.texture}`;
    if (scene.textures.exists(artKey)) {
      this.skin = scene.add.image(x, y, artKey).setDepth(this.depth);
      this.skin.setDisplaySize(def.radius * ART_SCALE, def.radius * ART_SCALE);
      this.skin.setData('bs', this.skin.scaleX);
      this.setVisible(false);
    }
    if (def.lifeMs) this.lifeLeft = def.lifeMs;
    // 원거리·소환형은 처음 공격 시각을 조금씩 어긋나게(한꺼번에 쏘지 않게, uid 기반이라 재현됨)
    if (def.shot || def.summon) this.patternCd = 1200 + (this.uid % 10) * 150;
  }

  /** 기획자 그림 층(없으면 원래 도형) */
  skin?: Phaser.GameObjects.Image;
  private faceLeft = false;

  // ── 1.0.8 공격 모션(그림 층만 움직임 — 몸체·충돌·판정·타이밍은 그대로) ──
  /** 반동(쏜 뒤 뒤로)·물기(앞으로) 한 번: ang 방향으로 dist px 나갔다 돌아옴 */
  kick?: { ang: number; dist: number; left: number; ms: number };
  /** 박치기 몹이 드래곤 바로 앞: 물기 직전 살짝 뒤로 당김(드래곤 반대쪽) */
  nearAng: number | null = null;
  private poseT = 0;
  private poseScaled = false;
  /** 챕터 2 디펜스 2.5D 원근 배율(그림 층만, 기본 1 — 챕터 1은 안 씀) */
  viewScale = 1;
  /** 패턴 예고(hold) 진행도 0~1 — 예고 중이 아니면 −1 */
  get windup(): number {
    const m = this.queue[0];
    if (!m || m.kind !== 'hold' || this.moveLeft < 0 || !m.ms || this.ccLeft > 0) return -1;
    return Math.min(1, Math.max(0, 1 - this.moveLeft / m.ms));
  }
  /** 같은 프레임에 여러 발을 쏴도 발사 연출은 한 번 */
  muzzleAt = -1;

  /** 그림 층을 몸체에 맞춤: 위치·좌우(가로 속도 기준, 돌진 방향 포함)·색·투명도 */
  syncSkin(): void {
    const s = this.skin;
    if (!s) return;
    const vx = this.body ? (this.body as Phaser.Physics.Arcade.Body).velocity.x : 0;
    if (vx < -8) this.faceLeft = true;
    else if (vx > 8) this.faceLeft = false;
    else if (Math.abs(vx) <= 8 && this.rotation !== 0) this.faceLeft = Math.cos(this.rotation) < 0;
    let dx = 0;
    let dy = 0;
    let k = 1;
    const w = this.windup;
    if (w >= 0) {
      // 예고 중: 점점 부풀고(최대 +10%) 떨림
      k = 1 + 0.1 * w;
      dx = Math.sin(this.poseT * 0.07) * 2.2 * w;
    }
    if (this.kick) {
      const d = this.kick.dist * Math.sin((1 - this.kick.left / this.kick.ms) * Math.PI);
      dx += Math.cos(this.kick.ang) * d;
      dy += Math.sin(this.kick.ang) * d;
    } else if (this.nearAng !== null) {
      dx -= Math.cos(this.nearAng) * 3;
      dy -= Math.sin(this.nearAng) * 3;
    }
    s.setPosition(this.x + dx, this.y + dy).setFlipX(this.faceLeft).setAlpha(this.alpha);
    const kv = k * this.viewScale;
    if (kv !== 1 || this.poseScaled) {
      const bs = s.getData('bs') as number | undefined;
      if (bs) s.setScale(bs * kv);
      this.poseScaled = kv !== 1;
    }
    s.setTint(this.tintTopLeft);
    if (Enemy.fillFlash && !this.noFillFlash) {
      const on = this.hitFlash > HIT_FEEL.flashMs * 0.45;
      if (on) s.setTint(0xffffff);
      s.setTintMode(on ? Phaser.TintModes.FILL : Phaser.TintModes.MULTIPLY);
    }
    this.aura?.setPosition(this.x, this.y + this.def.radius * 0.75);
  }

  /** 2페이즈 발밑 오라(보스 색, src/data/bossPhase2.ts) */
  private aura?: Phaser.GameObjects.Container;

  /**
   * 보스 2페이즈 진입(제작자 요청 2026-11-25): 더 어둡고 분노한 그림으로 바꾸고, 발밑에 보스 색 오라, 전환 순간 번쩍임.
   * 2페이즈 전용 공격은 patterns2 맨 앞(season1.ts) → resetPattern 직후 첫 공격.
   */
  enterPhase2(): void {
    const p2 = BOSS_P2[this.kind];
    const color = p2?.aura ?? 0xff5252;
    const sc = this.scene;
    const key = `art-${this.def.texture}-p2`;
    if (this.def.behavior === 'graymane') this.bossTurn = 3; // 전환 직후 첫 공격 = 2페이즈 전용 공격
    const size = this.def.radius * ART_SCALE;
    if (this.skin) {
      if (sc.textures.exists(key)) this.skin.setTexture(key).setDisplaySize(size, size).setData('bs', this.skin.scaleX);
      // 전환 순간: 크게 부풀었다가 돌아옴
      sc.tweens.add({ targets: this.skin, scaleX: this.skin.scaleX * 1.18, scaleY: this.skin.scaleY * 1.18, duration: 160, yoyo: true, ease: 'Quad.Out' });
    }
    // 발밑 오라: 바깥 흐린 타원 + 안쪽 진한 타원(숨 쉬듯) + 천천히 도는 점선 고리
    const r = this.def.radius;
    const outer = sc.add.ellipse(0, 0, r * 3.8, r * 1.5, color, 0.4).setBlendMode(Phaser.BlendModes.ADD);
    const inner = sc.add.ellipse(0, 0, r * 2.5, r * 0.95, color, 0.6).setBlendMode(Phaser.BlendModes.ADD);
    const ring = sc.add.graphics().setBlendMode(Phaser.BlendModes.ADD);
    ring.lineStyle(5, color, 1);
    for (let i = 0; i < 12; i++) {
      const a0 = (i / 12) * Math.PI * 2;
      ring.beginPath();
      ring.arc(0, 0, r * 1.75, a0, a0 + 0.32);
      ring.strokePath();
    }
    // 고리는 원 그대로 돌리고, 감싼 상자만 납작하게(바닥에 누운 모양)
    const flat = sc.add.container(0, 0, [ring]).setScale(1, 0.4);
    this.aura = sc.add.container(this.x, this.y + r * 0.75, [outer, inner, flat]).setDepth(this.depth - 0.5);
    sc.tweens.add({ targets: inner, scaleX: 1.15, scaleY: 1.15, alpha: 0.85, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    sc.tweens.add({ targets: outer, alpha: 0.6, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    sc.tweens.add({ targets: ring, rotation: Math.PI * 2, duration: 4000, repeat: -1 });
    // 전환 번쩍임: 보스 색 충격 고리 + 화면 살짝 번쩍
    const burst = sc.add.circle(this.x, this.y, r, color, 0.5).setDepth(8).setBlendMode(Phaser.BlendModes.ADD);
    sc.tweens.add({ targets: burst, scale: 4, alpha: 0, duration: 550, ease: 'Quad.Out', onComplete: () => burst.destroy() });
    const c = Phaser.Display.Color.IntegerToColor(color);
    sc.cameras.main.flash(220, c.red, c.green, c.blue);
    sc.cameras.main.shake(260, 0.01);
  }

  /** 3페이즈(30단계 최종보스): 오라가 커지고 더 강한 번쩍임 */
  enterPhase3(): void {
    const color = BOSS_P2[this.kind]?.aura ?? 0xff5252;
    const sc = this.scene;
    if (this.aura) sc.tweens.add({ targets: this.aura, scaleX: 1.35, scaleY: 1.35, duration: 400, ease: 'Back.Out' });
    if (this.skin) sc.tweens.add({ targets: this.skin, scaleX: this.skin.scaleX * 1.25, scaleY: this.skin.scaleY * 1.25, duration: 200, yoyo: true, ease: 'Quad.Out' });
    for (let k = 0; k < 2; k++) {
      const burst = sc.add.circle(this.x, this.y, this.def.radius, color, 0.55).setDepth(8).setBlendMode(Phaser.BlendModes.ADD);
      sc.tweens.add({ targets: burst, scale: 5 + k * 2, alpha: 0, duration: 600 + k * 250, delay: k * 150, ease: 'Quad.Out', onComplete: () => burst.destroy() });
    }
    const c = Phaser.Display.Color.IntegerToColor(color);
    sc.cameras.main.flash(320, c.red, c.green, c.blue);
    sc.cameras.main.shake(380, 0.014);
  }

  destroy(fromScene?: boolean): void {
    this.aura?.destroy();
    this.aura = undefined;
    this.skin?.destroy();
    this.skin = undefined;
    super.destroy(fromScene);
  }

  /** 분신·기병처럼 시간이 다 되면 보상 없이 사라지는 적 */
  get expired(): boolean {
    return this.lifeLeft <= 0;
  }

  get shielded(): boolean {
    return this.shieldLeft > 0;
  }

  /** 받는 피해 배율: 방어형 정면(±60°) 감소 · 보스 방어 패턴(정면만 또는 전체) */
  guardFactor(px: number, py: number): number {
    const toP = Math.atan2(py - this.y, px - this.x);
    const front = Math.abs(Phaser.Math.Angle.Wrap(toP - this.rotation)) < Math.PI / 3;
    let m = 1;
    if (this.def.guard && front) m *= 1 - this.def.guard;
    if (this.shieldLeft > 0 && (!this.shieldFront || front)) m *= 1 - this.shieldReduce;
    return m;
  }

  get rank() {
    return this.def.rank;
  }

  /** 돌진 중이면 몸통 피해가 더 크다 */
  get dashing(): boolean {
    return this.queue[0]?.kind === 'dash';
  }

  /** 밀려남·빙결·기절·속박 중(21~30 잡몹 패턴이 속도를 덮어쓰지 않게) */
  get held(): boolean {
    return this.knockLeft > 0 || this.ccLeft > 0 || this.rootLeft > 0;
  }
  get stunned(): boolean {
    return this.queue[0]?.kind === 'stun';
  }

  /** 매 프레임 이동·패턴. 행동이 있으면 돌려준다. */
  step(target: Phaser.Math.Vector2, delta: number, arena: Arena): EnemyAction[] {
    this.poseT += delta;
    if (this.pileLeft > 0) {
      (this.body as Phaser.Physics.Arcade.Body).setVelocity(0, 0);
      return [];
    }
    if (this.stopLeft > 0) {
      this.stopLeft -= delta;
      (this.body as Phaser.Physics.Arcade.Body).setVelocity(0, 0);
      return [];
    }
    if (this.kick && (this.kick.left -= delta) <= 0) this.kick = undefined;
    const out: EnemyAction[] = [];
    this.lastTarget.set(target.x, target.y);
    if (this.lifeLeft !== Infinity) this.lifeLeft -= delta;
    if (this.shieldLeft > 0) this.shieldLeft -= delta;
    if (this.hitFlash > 0) {
      this.hitFlash -= delta;
      if (this.hitFlash <= 0) this.refreshTint();
    }
    if (this.slowLeft > 0) {
      this.slowLeft -= delta;
      if (this.slowLeft <= 0) this.refreshTint();
    }
    if (this.vulnLeft > 0) {
      this.vulnLeft -= delta;
      if (this.vulnLeft <= 0) this.vulnMult = 1;
    }
    if (this.expo.size) {
      for (const [k, e] of this.expo) if ((e.left -= delta) <= 0) this.expo.delete(k);
      if (!this.expo.size && this.hitFlash <= 0) this.refreshTint();
    }
    if (this.weakLeft > 0) {
      this.weakLeft -= delta;
      if (this.weakLeft <= 0) this.refreshTint();
    }
    if (this.rootLeft > 0) {
      this.rootLeft -= delta;
      if (this.rootLeft <= 0) this.refreshTint();
    }
    if (this.knockLeft > 0) {
      this.knockLeft -= delta;
      this.body.setVelocity(this.knockVel.x, this.knockVel.y);
      return out;
    }
    if (this.ccLeft > 0) {
      // 빙결·기절: 제자리에 멈춘다(패턴 시간도 흐르지 않음)
      this.ccLeft -= delta;
      this.body.setVelocity(0, 0);
      if (this.ccLeft <= 0) {
        this.ccKind = null;
        this.refreshTint();
      }
      return out;
    }

    // 1) 패턴 동작 실행 중
    if (this.queue.length > 0) {
      const m = this.queue[0];
      if (this.moveLeft < 0) {
        this.moveLeft = m.ms;
        if (m.kind === 'stun') this.refreshTint();
        // 연속 돌진: 예고(hold)가 시작될 때 그 순간의 플레이어를 노리고 예고선을 그린다
        const dash = this.queue[1];
        if (m.kind === 'hold' && dash?.kind === 'dash' && dash.angle === undefined) {
          const toT = Math.atan2(target.y - this.y, target.x - this.x);
          const curve = dash.curve ?? 0;
          dash.angle = toT - (curve * (dash.ms / 1000)) / 2; // 휘어서 플레이어 쪽에 닿도록 시작 각을 반만큼 비튼다
          out.push(this.warnLine(dash.angle, ((dash.speed ?? 0) * dash.ms) / 1000, m.ms, this.def.radius * 1.4, curve || undefined));
        }
      }
      this.moveLeft -= delta * this.speedMult;
      if (m.kind === 'dash') {
        if (m.curve) m.angle = (m.angle ?? 0) + m.curve * (delta / 1000);
        const v = (m.speed ?? 0) * this.speedMult;
        this.body.setVelocity(Math.cos(m.angle!) * v, Math.sin(m.angle!) * v);
        this.setRotation(m.angle!);
        if (m.untilWall && touchingWall(arena, this.x, this.y, this.def.radius)) this.moveLeft = 0; // 벽·장애물에 부딪힘
      } else {
        this.body.setVelocity(0, 0);
      }
      if (this.moveLeft <= 0) {
        this.queue.shift();
        this.moveLeft = -1;
        const end = m.onEnd?.();
        if (end) out.push(...(Array.isArray(end) ? end : [end]));
        this.refreshTint();
      }
      return out;
    }

    // 2) 평소: 추적(늑대는 옆으로 돌아 포위)
    const dx = target.x - this.x;
    const dy = target.y - this.y;
    const dist = Math.hypot(dx, dy) || 1;
    if (this.roaming(dist)) {
      this.roam(delta, arena);
      return out;
    }
    let aim = Math.atan2(dy, dx);
    if (this.def.behavior === 'flank' && dist > PATTERN.wolf.flankDist) {
      // uid가 짝수면 왼쪽, 홀수면 오른쪽으로 돌아 들어간다 → 무리가 양옆을 감싼다
      const side = this.uid % 2 === 0 ? 1 : -1;
      const ox = target.x + Math.cos(aim + (Math.PI / 2) * side) * PATTERN.wolf.flankOffset;
      const oy = target.y + Math.sin(aim + (Math.PI / 2) * side) * PATTERN.wolf.flankOffset;
      aim = Math.atan2(oy - this.y, ox - this.x);
    }
    let speed = this.def.speed * this.speedMult;
    if (this.slowLeft > 0) speed *= 1 - this.slowRatio;
    if (this.rootLeft > 0) speed = 0; // 속박: 걸어서 다가오지 못함(예고·돌진 같은 공격 동작은 그대로)
    let vx = Math.cos(aim) * speed;
    let vy = Math.sin(aim) * speed;
    const keep = this.def.keep;
    if (keep && dist < keep + 80) {
      // 원거리·소환형: 너무 가까우면 물러나고, 알맞은 거리면 옆으로 돈다
      const side = this.uid % 2 === 0 ? 1 : -1;
      const back = dist < keep - 40;
      const a = back ? aim + Math.PI : aim + (side * Math.PI) / 2;
      const s = back ? speed : speed * 0.6;
      vx = Math.cos(a) * s;
      vy = Math.sin(a) * s;
    }
    ({ vx, vy } = steerAround(arena, this.x, this.y, vx, vy, this.def.radius, this.uid % 2 === 0 ? 1 : -1, dist)); // 장애물 뒤에서 멈추지 않게
    this.body.setVelocity(vx, vy);
    this.setRotation(aim);

    // 3) 패턴 고르기
    this.patternCd -= delta * this.speedMult * this.patternSpeed;
    if (this.patternCd <= 0) {
      // 어려움: 엘리트·보스 여러 마리가 동시에 큰 공격을 시작하지 않게(번갈아)
      if (this.def.rank !== 'normal' && Enemy.attackGate && !Enemy.attackGate(this)) this.patternCd = 300;
      else out.push(...this.choosePattern(target, dist, arena));
    }
    return out;
  }

  /** 떠돌이인가: 일반 근접 몬스터 · 전장이 붐빔 · 주사위 · 드래곤이 멀리 있음 · 맞은 적 없음 */
  private roaming(dist: number): boolean {
    if (this.roamRoll >= 1) return false;
    if (this.def.rank !== 'normal' || this.def.keep || this.lifeLeft !== Infinity) return false;
    if (dist < ROAM.aggro || this.hp < this.maxHp) {
      this.roamRoll = 1; // 알아챘으면 계속 쫓는다
      return false;
    }
    const share = Enemy.crowd >= 30 ? ROAM.at30 : Enemy.crowd >= 20 ? ROAM.at20 : 0;
    return this.roamRoll < share;
  }

  /** 전장 안 무작위 목적지로 천천히 걷고, 닿거나 시간이 지나면 새 목적지 */
  private roam(delta: number, arena: Arena): void {
    this.roamLeft -= delta;
    if (!this.roamTo || this.roamLeft <= 0 || Math.hypot(this.roamTo.x - this.x, this.roamTo.y - this.y) < 30) {
      this.roamTo = randomPointIn(arena, Enemy.rng, this.def.radius + 80);
      this.roamLeft = ROAM.retargetMs[0] + Enemy.rng() * (ROAM.retargetMs[1] - ROAM.retargetMs[0]);
    }
    const a = Math.atan2(this.roamTo.y - this.y, this.roamTo.x - this.x);
    let speed = this.def.speed * this.speedMult * ROAM.speed;
    if (this.slowLeft > 0) speed *= 1 - this.slowRatio;
    if (this.rootLeft > 0) speed = 0;
    const v = steerAround(arena, this.x, this.y, Math.cos(a) * speed, Math.sin(a) * speed, this.def.radius, this.uid % 2 === 0 ? 1 : -1, Math.hypot(this.roamTo.x - this.x, this.roamTo.y - this.y));
    this.body.setVelocity(v.vx, v.vy);
    this.setRotation(a);
  }

  private choosePattern(t: Phaser.Math.Vector2, dist: number, arena: Arena): EnemyAction[] {
    const toT = Math.atan2(t.y - this.y, t.x - this.x);
    switch (this.def.behavior) {
      case 'ranged': {
        const s = this.def.shot!;
        if (dist > 10 * M) {
          this.patternCd = 400;
          return [];
        }
        this.patternCd = s.every * (this.rank === 'normal' ? Enemy.rangedEveryMult : 1);
        if (s.lob) {
          const now = this.scene.time.now;
          Enemy.lobEnds = Enemy.lobEnds.filter((e) => e > now);
          if (Enemy.lobEnds.length >= Enemy.LOB.max) return [];
          Enemy.lobEnds.push(now + Enemy.LOB.ms);
          this.queue.push({ kind: 'hold', ms: 300 });
          return [{ kind: 'circleHit', x: t.x, y: t.y, r: Enemy.LOB.r, ms: Enemy.LOB.ms, damage: s.damage, lob: true }];
        }
        return this.fire(toT, s.count, s.spread, s.speed, s.damage, 1, false, 1);
      }
      case 'summoner': {
        const s = this.def.summon!;
        this.patternCd = s.every;
        this.minions = this.minions.filter((m) => m.active);
        if (this.minions.length >= s.max) return [];
        this.queue.push({ kind: 'hold', ms: 600 });
        return [{ kind: 'summon', enemy: s.kind, count: s.count, x: this.x, y: this.y }];
      }
      case 'module':
        return this.runModule(toT, dist, arena);
      case 'charger':
      case 'charge': {
        const p = PATTERN.boar;
        if (dist > p.trigger) return [];
        this.patternCd = p.cooldown;
        // 예고 → 직선 돌진 → 짧은 기절
        this.queue.push({ kind: 'hold', ms: p.windup }, { kind: 'dash', ms: p.dashMs, angle: toT, speed: p.dashSpeed }, { kind: 'stun', ms: p.stunMs });
        return [this.warnLine(toT, (p.dashSpeed * p.dashMs) / 1000, p.windup, 22)];
      }
      case 'moonfang': {
        const p = PATTERN.moonfang;
        if (dist > p.trigger) return [];
        this.patternCd = p.every;
        // 초승달 3연속 돌진: 매번 좌우를 바꿔 휘어진다. 각 돌진 방향·예고선은 그 예고가 시작될 때 정한다(step 참고).
        for (let i = 0; i < p.dashes; i++) {
          const curve = (i % 2 === 0 ? 1 : -1) * p.curve;
          this.queue.push({ kind: 'hold', ms: i === 0 ? p.windup : p.gap }, { kind: 'dash', ms: p.dashMs, speed: p.dashSpeed, curve });
        }
        this.queue.push({ kind: 'stun', ms: 700 });
        return [];
      }
      case 'matriarch': {
        const p = PATTERN.matriarch;
        this.patternCd = p.every;
        // 벽에 부딪힐 때까지 돌진 → 부딪힌 자리에서 충격파(0.8초 예고) → 기절(약점)
        const length = this.rayToWall(toT, arena);
        this.queue.push(
          { kind: 'hold', ms: p.windup },
          {
            kind: 'dash', ms: p.maxMs, angle: toT, speed: p.dashSpeed, untilWall: true,
            onEnd: () => ({ kind: 'circleHit', x: this.x, y: this.y, r: p.shockR, ms: p.shockWarn, damage: p.shockDamage }),
          },
          { kind: 'stun', ms: p.stunMs },
        );
        return [this.warnLine(toT, length, p.windup, 56)];
      }
      case 'graymane': {
        const p = PATTERN.graymane;
        this.patternCd = p.every * (this.phase === 2 ? 0.75 : 1);
        // 2페이즈(2026-11-25): 차례가 4개 — 넷째가 2페이즈 전용 "피의 울부짖음"(안쪽부터 퍼지는 고리 3겹)
        const turn = this.bossTurn++ % (this.phase === 2 ? 4 : 3);
        if (turn === 3) {
          this.queue.push({ kind: 'hold', ms: TELEGRAPH.shockwave });
          return [0, 1, 2].map((k) => {
            const inner = this.def.radius + 0.6 * M + k * 2.6 * M;
            return { kind: 'ringHit' as const, x: this.x, y: this.y, inner, outer: inner + 1.4 * M, ms: TELEGRAPH.shockwave + k * 420, damage: 18, band: true };
          });
        }
        if (turn === 0) {
          // 돌진: 2페이즈는 3연속
          const n = this.phase === 2 ? p.phase2Dashes : 1;
          for (let i = 0; i < n; i++) {
            this.queue.push({ kind: 'hold', ms: i === 0 ? p.dash.windup : p.dash.gap }, { kind: 'dash', ms: p.dash.ms, speed: p.dash.speed });
          }
          this.queue.push({ kind: 'stun', ms: 500 });
          return [];
        }
        if (turn === 1) {
          this.queue.push({ kind: 'hold', ms: 600 });
          return [{ kind: 'summon', enemy: 'shadow_wolf', count: p.howl.wolves, x: this.x, y: this.y }];
        }
        this.queue.push({ kind: 'hold', ms: p.claw.windup });
        return [{ kind: 'coneHit', x: this.x, y: this.y, angle: toT, half: p.claw.halfAngle, r: p.claw.r, ms: p.claw.windup, damage: p.claw.damage }];
      }
      default:
        this.patternCd = 99999;
        return [];
    }
  }

  // ───────── 7단계 보스·엘리트 패턴 모듈 ─────────

  /** 패턴을 차례로 사용(시드 재현). HP 50% 이하면 강화 목록, 25% 이하면 대기시간 15% 단축. 근접 패턴은 가까워질 때까지 기다린다. */
  private runModule(toT: number, dist: number, arena: Arena): EnemyAction[] {
    const full = this.phase === 3 && this.def.patterns3 ? this.def.patterns3 : this.phase >= 2 && this.def.patterns2 ? this.def.patterns2 : this.def.patterns ?? [];
    // 어려움 보스 역할 분리: 근거리(돌진·부채꼴·충격파·자기 주변) / 원거리(투사체·구체·직선·플레이어 위치). 해당 패턴이 없으면 전체
    const f = this.patternFilter;
    const melee = (s: PatternSpec) => s.t === 'charge' || s.t === 'cone' || s.t === 'shockwave' || s.t === 'ring' || s.t === 'teleport' || s.t === 'shield' || s.t === 'lineRadial' || s.t === 'ringWaves' || (s.t === 'area' && s.at === 'self');
    const picked = f ? full.filter((s) => s.t === 'summon' || (f === 'melee' ? melee(s) : !melee(s))) : full;
    const list0 = picked.length ? picked : full;
    const list1a = this.patternSkip ? list0.filter((sp) => !this.patternSkip!.includes(sp.t)) : list0;
    // 뺄 패턴 자리는 그 뒤의 다음 패턴으로(이미 들어간 것·slowZone 제외: 디펜스에서 slowZone은 공격이 없음)
    let list1 = list1a;
    const drop = this.patternDrop;
    if (drop) {
      const out: PatternSpec[] = [];
      list1a.forEach((sp, i) => {
        if (!drop(sp)) {
          if (!out.includes(sp)) out.push(sp);
          return;
        }
        const r = list1a.slice(i + 1).find((x) => !drop(x) && x.t !== 'slowZone' && !out.includes(x));
        if (r) out.push(r);
      });
      if (out.length) list1 = out;
    }
    const list = this.patternMax > 0 ? list1.slice(0, this.patternMax) : list1;
    if (list.length === 0) {
      this.patternCd = 99999;
      return [];
    }
    const spec = list[this.patternIdx % list.length];
    if (spec.t === 'cone' && dist > spec.r + M) return this.wait();
    if (spec.t === 'charge' && dist > 11 * M) return this.wait();
    this.patternIdx++;
    this.patternCd = (this.def.patternGap ?? 3000) * (this.hp <= this.maxHp * 0.25 ? 0.85 : 1);
    // 14-15: 행동마다 패턴 종류(pat)와 묶음 번호(grp)를 적어 둠 — 디펜스가 남는 패턴을 패턴 종류로 다룸
    const q0 = this.queue.length;
    const acts = this.runSpec(spec, toT, arena);
    const grp = ++Enemy.patSeq;
    const tag = { pat: spec.t, grp };
    for (const a of acts) Object.assign(a, tag);
    // 예고 뒤에 나오는 행동(onEnd)도 같은 꼬리표
    for (let i = q0; i < this.queue.length; i++) {
      const m = this.queue[i];
      const f = m.onEnd;
      if (!f) continue;
      m.onEnd = () => {
        const r = f();
        if (r) for (const a of Array.isArray(r) ? r : [r]) if (!(a as { pat?: string }).pat) Object.assign(a, tag);
        return r;
      };
    }
    return acts;
  }

  private wait(): EnemyAction[] {
    this.patternCd = 300;
    return [];
  }

  private runSpec(spec: PatternSpec, toT: number, arena: Arena): EnemyAction[] {
    const T = TELEGRAPH;
    switch (spec.t) {
      case 'projectile': {
        // 어려움 11단계: 보스 원거리 공격이 부채꼴로 +n발(방사형은 그대로)
        const extra = spec.radial ? 0 : this.projBonus;
        return this.fire(toT, spec.count + extra, spec.spread + extra * 0.25, spec.speed, spec.damage, spec.size ?? 1, !!spec.radial, spec.repeat ?? 1);
      }
      case 'charge': {
        for (let i = 0; i < spec.count; i++) {
          this.queue.push({ kind: 'hold', ms: i === 0 ? T.charge : 700 }, { kind: 'dash', ms: spec.ms, speed: spec.speed });
        }
        const then = spec.then;
        if (then) this.queue.push({ kind: 'hold', ms: 1, onEnd: () => this.runSpec(then, Math.atan2(this.lastTarget.y - this.y, this.lastTarget.x - this.x), arena) });
        else this.queue.push({ kind: 'stun', ms: 500 });
        return [];
      }
      case 'area': {
        const ms = spec.delayMs ?? T.area;
        const pts: [number, number][] = [];
        for (let i = 0; i < spec.count; i++) {
          if (spec.at === 'self') pts.push([this.x, this.y]);
          else if (spec.at === 'player' && i === 0) pts.push([this.lastTarget.x, this.lastTarget.y]);
          else {
            const a = Enemy.rng() * Math.PI * 2;
            const d = (spec.at === 'player' ? 1.5 : 1) * M + Enemy.rng() * 3 * M;
            pts.push([this.lastTarget.x + Math.cos(a) * d, this.lastTarget.y + Math.sin(a) * d]);
          }
        }
        this.queue.push({ kind: 'hold', ms: 600 });
        return pts.map(([x, y]) => ({ kind: 'circleHit' as const, x, y, r: spec.r, ms, damage: spec.damage, slowPlayer: spec.slowPlayer }));
      }
      case 'shockwave':
        this.queue.push({ kind: 'hold', ms: T.shockwave });
        return [{ kind: 'circleHit', x: this.x, y: this.y, r: spec.r, ms: T.shockwave, damage: spec.damage }];
      case 'ring':
        this.queue.push({ kind: 'hold', ms: T.shockwave });
        return [{ kind: 'ringHit', x: this.x, y: this.y, inner: spec.inner, outer: spec.outer, ms: T.shockwave, damage: spec.damage }];
      case 'cone': {
        const ms = spec.breath ? T.breath : T.claw;
        this.queue.push({ kind: 'hold', ms });
        return [{ kind: 'coneHit', x: this.x, y: this.y, angle: toT, half: spec.half, r: spec.r, ms, damage: spec.damage, slowPlayer: spec.slowPlayer, breath: spec.breath }];
      }
      case 'line': {
        const hit = (angle: number): EnemyAction => ({ kind: 'lineHit', x: this.x, y: this.y, angle, length: spec.length, width: spec.width, ms: T.line, damage: spec.damage });
        if (spec.cross) {
          this.queue.push({ kind: 'hold', ms: T.line });
          return [0, 1, 2, 3].map((k) => hit(toT + (k * Math.PI) / 2));
        }
        if (spec.sequential && spec.count > 1) {
          // 서로 다른 순간에 다시 조준하는 연속 검기(0.55초 간격, 각자 1초 예고)
          for (let i = 1; i < spec.count; i++) {
            this.queue.push({ kind: 'hold', ms: 550, onEnd: () => hit(Math.atan2(this.lastTarget.y - this.y, this.lastTarget.x - this.x)) });
          }
          this.queue.push({ kind: 'hold', ms: T.line });
          return [hit(toT)];
        }
        this.queue.push({ kind: 'hold', ms: T.line });
        const n = spec.count;
        return Array.from({ length: n }, (_, i) => hit(n > 1 ? toT - 0.2 * (n - 1) + 0.4 * i : toT));
      }
      case 'summon':
        this.queue.push({ kind: 'hold', ms: 600 });
        return [{ kind: 'summon', enemy: spec.kind, count: spec.count, x: this.x, y: this.y }];
      case 'shield':
        this.shieldLeft = spec.ms;
        this.shieldFront = !!spec.front;
        this.shieldReduce = spec.reduce;
        this.queue.push({ kind: 'hold', ms: 400 });
        return [{ kind: 'shield', ms: spec.ms, front: !!spec.front }];
      case 'teleport':
        this.setAlpha(0.3);
        this.queue.push({
          kind: 'hold',
          ms: 500,
          onEnd: () => {
            const a = Enemy.rng() * Math.PI * 2;
            const p0 = clampToArena(arena, this.lastTarget.x + Math.cos(a) * 4.5 * M, this.lastTarget.y + Math.sin(a) * 4.5 * M, this.def.radius + 10);
            const p = Enemy.tpClamp ? Enemy.tpClamp(this, p0.x, p0.y) : p0;
            this.setPosition(p.x, p.y).setAlpha(1);
            return null;
          },
        }, { kind: 'hold', ms: 300 });
        return [];
      case 'orbs':
        this.queue.push({
          kind: 'hold',
          ms: 600,
          onEnd: () => Array.from({ length: spec.count }, (_, i) => ({
            kind: 'orb' as const, x: this.x, y: this.y, angle: toT + (i - (spec.count - 1) / 2) * 0.9, speed: spec.speed, damage: spec.damage, lifeMs: spec.lifeMs,
          })),
        });
        return [];
      case 'slowZone':
        this.queue.push({ kind: 'hold', ms: 500 });
        return [{ kind: 'slowZone', x: this.lastTarget.x, y: this.lastTarget.y, r: spec.r, ms: spec.ms, slow: spec.slow }];
      // ── 보스 2페이즈 전용(src/data/bossPhase2.ts) ──
      case 'lineRadial': {
        // n방향 직선: 한 줄은 드래곤을 겨누고 나머지는 고르게(줄 사이로 피함)
        this.queue.push({ kind: 'hold', ms: T.line + 200 });
        return Array.from({ length: spec.count }, (_, k) => ({
          kind: 'lineHit' as const, x: this.x, y: this.y, angle: toT + (k * Math.PI * 2) / spec.count, length: spec.length, width: spec.width, ms: T.line + 200, damage: spec.damage,
        }));
      }
      case 'spiral': {
        // 회전 탄막: 첫 번째 사방 탄은 예고선 뒤, 이후 0.38초마다 조금씩 돌려 다시
        const ring = (w: number): EnemyAction[] => Array.from({ length: spec.count }, (_, i) => ({
          kind: 'shot' as const, x: this.x, y: this.y, angle: toT + (i * Math.PI * 2) / spec.count + w * spec.turn, speed: spec.speed, damage: spec.damage, size: 1.2, barrage: true,
        }));
        this.queue.push({ kind: 'hold', ms: TELEGRAPH.projectile, onEnd: () => ring(0) });
        for (let w = 1; w < spec.waves; w++) this.queue.push({ kind: 'hold', ms: 380, onEnd: () => ring(w) });
        this.queue.push({ kind: 'hold', ms: 300 });
        return Array.from({ length: spec.count }, (_, i) => this.warnLine(toT + (i * Math.PI * 2) / spec.count, 3 * M, TELEGRAPH.projectile, 12));
      }
      case 'march': {
        // 보스 앞에서 드래곤 쪽으로 이어지며 차례로 터지는 원(옆으로 비켜서 피함)
        this.queue.push({ kind: 'hold', ms: 700 });
        const start = this.def.radius + spec.r;
        return Array.from({ length: spec.count }, (_, i) => {
          const d = start + i * spec.gap;
          return { kind: 'circleHit' as const, x: this.x + Math.cos(toT) * d, y: this.y + Math.sin(toT) * d, r: spec.r, ms: T.area + i * 170, damage: spec.damage, slowPlayer: spec.slowPlayer };
        });
      }
      // ── 21~30단계 새 패턴(1.0.7, src/data/season2.ts) ──
      case 'pull': {
        if (spec.at === 'self') {
          // 닻 끌어당김: 조준선 1초 → 끌림(보스 쪽) + 보스 주변 내려찍기 예고(끌림을 거슬러 원 밖으로)
          this.queue.push({
            kind: 'hold',
            ms: 1000,
            onEnd: () => [
              { kind: 'pull', x: this.x, y: this.y, ms: spec.ms, speed: spec.speed },
              { kind: 'circleHit', x: this.x, y: this.y, r: spec.r + this.def.radius, ms: spec.ms, damage: spec.damage },
            ],
          }, { kind: 'hold', ms: spec.ms });
          return [this.warnLine(toT, Math.hypot(this.lastTarget.x - this.x, this.lastTarget.y - this.y), 1000, 14)];
        }
        // 소용돌이: 드래곤 근처(2.5~4m)에 생겨 그쪽으로 끌림, 가운데 원 피해
        this.queue.push({ kind: 'hold', ms: 600 });
        const out: EnemyAction[] = [];
        for (let i = 0; i < spec.count; i++) {
          const a = Enemy.rng() * Math.PI * 2;
          const d = 2.5 * M + Enemy.rng() * 1.5 * M;
          const p = clampToArena(arena, this.lastTarget.x + Math.cos(a) * d, this.lastTarget.y + Math.sin(a) * d, 40);
          out.push({ kind: 'pull', x: p.x, y: p.y, ms: spec.ms, speed: spec.speed }, { kind: 'circleHit', x: p.x, y: p.y, r: spec.r, ms: spec.ms, damage: spec.damage });
        }
        return out;
      }
      case 'pendulum': {
        // 진자: 처음 조준한 방향 기준 왼쪽 → 오른쪽 → … 반원을 차례로(매번 1초 예고, 앞 판정 뒤 다음 예고)
        const swing = (k: number) => (): EnemyAction => ({
          kind: 'coneHit', x: this.x, y: this.y, angle: toT + (k % 2 === 0 ? -0.55 : 0.55), half: spec.half, r: spec.r, ms: 1000, damage: spec.damage,
        });
        for (let k = 1; k < spec.swings; k++) this.queue.push({ kind: 'hold', ms: 1000, onEnd: swing(k) });
        this.queue.push({ kind: 'hold', ms: 1000 });
        return [swing(0)()];
      }
      case 'boomerang': {
        // 회수 투척: 예고선 → 나감 → (사거리 끝에서) 같은 길로 돌아옴
        const n = spec.count;
        const angs = Array.from({ length: n }, (_, i) => (n > 1 ? toT - spec.spread / 2 + (spec.spread * i) / (n - 1) : toT));
        const ox = this.x;
        const oy = this.y;
        const reach = angs.map((a) => Math.max(2 * M, Math.min(spec.range, this.rayToWall(a, arena) - 30)));
        const back = (spec.range / spec.speed) * 1000;
        this.queue.push(
          { kind: 'hold', ms: TELEGRAPH.projectile, onEnd: () => angs.map((angle) => ({ kind: 'shot' as const, x: ox, y: oy, angle, speed: spec.speed, damage: spec.damage, size: 1.4 })) },
          { kind: 'hold', ms: back, onEnd: () => angs.map((a, i) => ({ kind: 'shot' as const, x: ox + Math.cos(a) * reach[i], y: oy + Math.sin(a) * reach[i], angle: a + Math.PI, speed: spec.speed, damage: spec.damage, size: 1.4 })) },
          { kind: 'hold', ms: 300 },
        );
        return angs.map((a, i) => this.warnLine(a, reach[i], TELEGRAPH.projectile, 14));
      }
      case 'brand':
        this.queue.push({ kind: 'hold', ms: 500 });
        return [{ kind: 'mark', ms: spec.ms, r: spec.r, damage: spec.damage }];
      case 'burrow': {
        // 모래 잠행: 땅속(받는 피해 −60%, 흐릿하게 — 12/4 봇: −85%면 메테오·번개 없는 조합이 25단계 보스를 1~2/8만 잡음) → 0.5초 뒤부터 1초마다 드래곤 발밑 솟구침(0.9초 예고) → 드래곤 옆으로 나옴
        const total = 500 + spec.strikes * 1000 + 400;
        this.shieldLeft = total;
        this.shieldFront = false;
        this.shieldReduce = 0.6;
        this.setAlpha(0.25);
        const strike = (): EnemyAction => ({ kind: 'circleHit', x: this.lastTarget.x, y: this.lastTarget.y, r: spec.r, ms: 900, damage: spec.damage });
        this.queue.push({ kind: 'hold', ms: 500, onEnd: strike });
        for (let i = 1; i < spec.strikes; i++) this.queue.push({ kind: 'hold', ms: 1000, onEnd: strike });
        this.queue.push({
          kind: 'hold',
          ms: 1000,
          onEnd: () => {
            const a = Enemy.rng() * Math.PI * 2;
            const p = clampToArena(arena, this.lastTarget.x + Math.cos(a) * 3.5 * M, this.lastTarget.y + Math.sin(a) * 3.5 * M, this.def.radius + 10);
            this.setPosition(p.x, p.y).setAlpha(1);
            return null;
          },
        }, { kind: 'hold', ms: 400 });
        return [];
      }
      case 'safeCircle': {
        // 균열 붕괴: 드래곤 가까이(1.5m 안) 안전 원 — 2초 안에 원 안으로
        const a = Enemy.rng() * Math.PI * 2;
        const d = Enemy.rng() * 1.5 * M;
        const p = clampToArena(arena, this.lastTarget.x + Math.cos(a) * d, this.lastTarget.y + Math.sin(a) * d, spec.safe);
        this.queue.push({ kind: 'hold', ms: 600 });
        return [{ kind: 'ringHit', x: p.x, y: p.y, inner: spec.safe, outer: spec.outer, ms: spec.ms, damage: spec.damage }];
      }
      case 'ringWaves': {
        // 안쪽부터 차례로 퍼지는 고리: 고리 사이 틈으로 들어가거나 보스에게 붙어서 피함
        this.queue.push({ kind: 'hold', ms: T.shockwave });
        return Array.from({ length: spec.count }, (_, k) => {
          const inner = this.def.radius + 0.6 * M + k * spec.step;
          return { kind: 'ringHit' as const, x: this.x, y: this.y, inner, outer: inner + spec.width, ms: T.shockwave + k * 420, damage: spec.damage, band: true };
        });
      }
    }
  }

  /** 투사체: 예고선(0.8초)을 먼저 그리고 그 방향 그대로 발사. 예고와 판정 방향이 같다. */
  private fire(toT: number, count: number, spread: number, speed: number, damage: number, size: number, radial: boolean, repeat: number): EnemyAction[] {
    const angles = radial
      ? Array.from({ length: count }, (_, i) => toT + (i * Math.PI * 2) / count)
      : (() => {
          // 부채꼴 탄 사이 최소 간격(테스터 피드백 2026-11-23: 2단계 5발 부채꼴이 촘촘해 빠져나갈 틈이 없음)
          const s = count > 1 ? Math.max(spread, FAN_MIN_GAP * (count - 1)) : 0;
          return Array.from({ length: count }, (_, i) => (count > 1 ? toT - s / 2 + (s * i) / (count - 1) : toT));
        })();
    const shots = (): EnemyAction[] => angles.map((angle) => ({ kind: 'shot', x: this.x, y: this.y, angle, speed, damage, size, barrage: radial || undefined }));
    this.queue.push({ kind: 'hold', ms: TELEGRAPH.projectile, onEnd: shots });
    for (let r = 1; r < repeat; r++) this.queue.push({ kind: 'hold', ms: 450, onEnd: shots });
    return angles.map((a) => this.warnLine(a, 4 * M, TELEGRAPH.projectile, 10 * size));
  }

  private warnLine(angle: number, length: number, ms: number, width: number, curve?: number): EnemyAction {
    return { kind: 'lineWarn', x: this.x, y: this.y, angle, length, ms, width, curve };
  }

  /** 지금 자리에서 angle 방향으로 투기장 벽까지 거리 */
  private rayToWall(angle: number, a: Arena): number {
    const ox = this.x - a.x;
    const oy = this.y - a.y;
    const dx = Math.cos(angle);
    const dy = Math.sin(angle);
    const b = ox * dx + oy * dy;
    const c = ox * ox + oy * oy - (a.r - this.def.radius) ** 2;
    return Math.max(0, -b + Math.sqrt(Math.max(0, b * b - c)));
  }

  /** 페이즈 전환 등에서 진행 중인 패턴을 끊는다 */
  resetPattern(cd = 1200): void {
    this.queue = [];
    this.moveLeft = -1;
    this.patternCd = cd;
    this.patternIdx = 0;
    this.setAlpha(1);
    this.refreshTint();
  }

  /** 피해를 받는다. 죽으면 true. flash = 번쩍임 색(타격감 P0: 공격한 드래곤 속성색, 없으면 기존 붉은색) */
  hurt(amount: number, flash?: number): boolean {
    this.hp -= amount;
    // noFillFlash(디펜스 엘리트·보스): 계속 맞아 몸 색이 공격한 드래곤 색으로 늘 물들어 보임(파란 우르반이 황록색) → 색도 안 입힘
    if (!this.noFillFlash) this.setTint(flash ?? 0xff6b6b);
    this.hitFlash = HIT_FEEL.flashMs;
    return this.hp <= 0;
  }

  /** 타격감 P0 히트스톱: 이 적만 ms 동안 멈춤(이동·패턴 진행 없음) */
  stopLeft = 0;
  freeze(ms: number): void {
    this.stopLeft = Math.max(this.stopLeft, ms);
  }

  /** 마지막으로 때린 드래곤의 색(사망 파편 색) */
  lastHitColors?: readonly number[];

  /** 타격감 P0 밀려남: 그림 층만 ang 방향으로 px 밀렸다 돌아옴(몸체·충돌·이동은 그대로). 공격 모션 중이면 건너뜀 */
  nudge(ang: number, px: number, ms: number): void {
    const k = HIT_FEEL.nudgeRank[this.def.rank] ?? 1;
    if (k <= 0 || px <= 0 || (this.kick && this.kick.dist > px * k)) return;
    this.kick = { ang, dist: px * k, left: ms, ms };
  }

  /** 얼음의 심장(장착형 특수 스킬): 드래곤이 거는 모든 둔화 세기 배율. 판 시작 때 게임 장면이 정한다. */
  static slowBoost = 1;

  /** 둔화. 엘리트·보스는 효과 60% 감소(군중제어 저항). */
  slow(ratio: number, ms: number): void {
    const r = Math.min(0.8, ratio * Enemy.slowBoost) * CC[this.def.rank].slowKeep;
    this.slowRatio = Math.max(this.slowLeft > 0 ? this.slowRatio : 0, r);
    this.slowLeft = Math.max(this.slowLeft, ms);
    if (this.hitFlash <= 0) this.refreshTint();
  }

  /** 밀치기. 엘리트는 거리 30%만, 보스는 밀리지 않음. 패턴 중에도 밀리지 않음. */
  knock(dirX: number, dirY: number, speed: number, ms: number): void {
    const keep = CC[this.def.rank].knockKeep;
    if (keep <= 0 || this.queue.length > 0) return;
    this.knockVel.set(dirX, dirY).normalize().scale(speed * keep);
    this.knockLeft = ms;
  }

  burn(perSecCoef: number, ms: number, maxStacks: number): void {
    this.burnPerStack = perSecCoef;
    if (this.burnStacks.length < maxStacks) this.burnStacks.push(ms);
    else {
      const oldest = this.burnStacks.indexOf(Math.min(...this.burnStacks));
      this.burnStacks[oldest] = ms;
    }
    if (this.hitFlash <= 0) this.refreshTint();
  }

  /** 중독: 중첩마다 남은 시간을 따로 들고, 최대치면 가장 오래된 것을 새로 고친다(화상과 같은 방식) */
  poison(perSecCoef: number, ms: number, maxStacks: number): void {
    this.poisonPerStack = perSecCoef;
    if (this.poisonStacks.length < maxStacks) this.poisonStacks.push(ms);
    else {
      const oldest = this.poisonStacks.indexOf(Math.min(...this.poisonStacks));
      this.poisonStacks[oldest] = ms;
    }
    if (this.hitFlash <= 0) this.refreshTint();
  }

  get poisonCount(): number {
    return this.poisonStacks.length;
  }

  tickPoison(delta: number): number {
    if (this.poisonStacks.length === 0) return 0;
    this.poisonTick += delta;
    let coef = 0;
    while (this.poisonTick >= 500) {
      this.poisonTick -= 500;
      coef += this.poisonStacks.length * this.poisonPerStack * 0.5;
    }
    this.poisonStacks = this.poisonStacks.map((t) => t - delta).filter((t) => t > 0);
    if (this.poisonStacks.length === 0) {
      this.poisonTick = 0;
      this.refreshTint();
    }
    return coef;
  }

  /**
   * 빙결·기절. 일반 적만 멈춘다. 엘리트·보스는 무한 정지하지 않도록 멈추지 않고
   * 이동속도 −15%·1초 둔화로 바꾼다(v1.2 QA: 저항을 다시 곱하지 않은 최종값 15%).
   * 둔화는 가장 센 값 하나만 남고, 다시 걸리면 시간만 갱신된다.
   */
  hardCc(kind: 'freeze' | 'stun', ms: number): boolean {
    if (this.def.rank !== 'normal') {
      this.slowRatio = Math.max(this.slowLeft > 0 ? this.slowRatio : 0, HARD_CC_BOSS.slow);
      this.slowLeft = Math.max(this.slowLeft, HARD_CC_BOSS.ms);
      if (this.hitFlash <= 0) this.refreshTint();
      return false;
    }
    this.ccLeft = Math.max(this.ccLeft, ms);
    this.ccKind = kind;
    this.refreshTint();
    return true;
  }

  get frozen(): boolean {
    return this.ccLeft > 0 && this.ccKind === 'freeze';
  }

  /** 화상·중독 상태(챕터 2 들불 시너지) */
  get burning(): boolean {
    return this.burnStacks.length > 0;
  }

  get poisoned(): boolean {
    return this.poisonStacks.length > 0;
  }

  get slowed(): boolean {
    return this.slowLeft > 0 || this.ccLeft > 0;
  }

  /** 1.0.5 취약(출처별): 사슬·이빨·석화. 실제 배율은 가장 큰 값 하나(exposeMult) */
  private expo = new Map<string, { v: number; left: number }>();
  expose(src: string, v: number, ms: number): void {
    if (v <= 0) return;
    const cur = this.expo.get(src);
    this.expo.set(src, { v: Math.max(cur ? cur.v : 0, v), left: Math.max(cur ? cur.left : 0, ms) });
  }
  /** 이 출처의 취약이 지금 적용 중인 값이면(가장 큰 값) 늘어난 배율 몫(exposeMult − 1), 아니면 0 — 측정용 */
  exposeFrom(src: string): number {
    const e = this.expo.get(src);
    if (!e) return 0;
    return e.v >= Math.max(...[...this.expo.values()].map((x) => x.v)) ? this.exposeMult - 1 : 0;
  }
  get exposeMult(): number {
    if (!this.expo.size) return 1;
    return 1 + vulnValue([...this.expo.values()].map((e) => e.v), this.def.rank);
  }

  /** 감전: ms 동안 모든 피해를 mult배 받는다(다시 걸리면 시간 갱신, 배율은 큰 쪽) */
  shock(mult: number, ms: number): void {
    this.vulnMult = Math.max(this.vulnLeft > 0 ? this.vulnMult : 1, mult);
    this.vulnLeft = Math.max(this.vulnLeft, ms);
  }

  /** 약화: ms 동안 이 적이 주는 피해 −ratio(가장 센 값, 시간 갱신). 엘리트·보스는 효과 60% 감소(둔화와 같은 저항) */
  weaken(ratio: number, ms: number): void {
    const r = Math.min(0.5, ratio) * CC[this.def.rank].slowKeep;
    this.weakRatio = Math.max(this.weakLeft > 0 ? this.weakRatio : 0, r);
    this.weakLeft = Math.max(this.weakLeft, ms);
    if (this.hitFlash <= 0) this.refreshTint();
  }

  get weakened(): boolean {
    return this.weakLeft > 0;
  }

  /** 이 적이 주는 피해 배율(약화 반영) */
  get weakMult(): number {
    return this.weakLeft > 0 ? 1 - this.weakRatio : 1;
  }

  /** 속박: 일반 적은 ms 동안 이동 불가. 엘리트·보스는 빙결·기절처럼 15% 둔화 1초로 바뀐다 */
  root(ms: number): boolean {
    if (this.def.rank !== 'normal') {
      this.slowRatio = Math.max(this.slowLeft > 0 ? this.slowRatio : 0, HARD_CC_BOSS.slow);
      this.slowLeft = Math.max(this.slowLeft, HARD_CC_BOSS.ms);
      if (this.hitFlash <= 0) this.refreshTint();
      return false;
    }
    this.rootLeft = Math.max(this.rootLeft, ms);
    if (this.hitFlash <= 0) this.refreshTint();
    return true;
  }

  /** 챕터 2 블룸 ② 뿌리 감옥: 엘리트도 짧게 멈춤(보스와 일반 적은 root 규칙 그대로) */
  rootElite(ms: number): boolean {
    if (this.def.rank !== 'elite') return this.root(ms);
    this.rootLeft = Math.max(this.rootLeft, ms);
    if (this.hitFlash <= 0) this.refreshTint();
    return true;
  }

  get rooted(): boolean {
    return this.rootLeft > 0;
  }

  get burnCount(): number {
    return this.burnStacks.length;
  }

  tickBurn(delta: number): number {
    if (this.burnStacks.length === 0) return 0;
    this.burnTick += delta;
    let coef = 0;
    while (this.burnTick >= 500) {
      this.burnTick -= 500;
      coef += this.burnStacks.length * this.burnPerStack * 0.5;
    }
    this.burnStacks = this.burnStacks.map((t) => t - delta).filter((t) => t > 0);
    if (this.burnStacks.length === 0) {
      this.burnTick = 0;
      this.refreshTint();
    }
    return coef;
  }

  /** 상태 색: 빙결(하늘색) > 기절(회색) > 속박(연두) > 얼음(푸른색) > 화상(주황색) > 중독(보라) > 약화(모래색) > 원래 색 */
  private refreshTint(): void {
    if (this.pileLeft > 0) return void this.setTint(0x8d8577); // 뼈 더미: 바랜 뼈색
    if (this.ccLeft > 0 && this.ccKind === 'freeze') this.setTint(0xc9f0ff);
    else if (this.stunned || this.ccLeft > 0) this.setTint(0x9e9e9e);
    else if (this.rootLeft > 0) this.setTint(0xb5e28a);
    else if (this.slowLeft > 0) this.setTint(0x8fd3ff);
    else if (this.burnStacks.length > 0) this.setTint(0xffa64d);
    else if (this.poisonStacks.length > 0) this.setTint(0xb388ff);
    else if (this.weakLeft > 0) this.setTint(0xe6cfa3);
    else this.clearTint();
  }
}
