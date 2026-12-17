/**
 * 챕터 2 디펜스 시험 맵(개발 1팀, 2026-12-18 · 기획팀 요청서 docs/plan/기획팀_챕터2_디펜스_시험맵_개발1팀요청서.md).
 * ?dev=1&defense=1 에서만 열림. main.ts가 import.meta.env.DEV || VITE_DEFENSE=1 일 때만 이 파일을 불러와 출시 빌드 묶음에는 없음.
 * 기존 전투 장면(GameScene)을 그대로 쓰고, defenseHook.ts의 DefenseMode로 몇 군데만 바꾼다:
 *   웨이브(StageDirector 대신) · 적 목표(바로 아래) · 메인 가로 이동 · 드래곤 무적 · 처치 즉시 경험치 · 결과 화면.
 * 스태미나·보상·저장 없음(정산 showResult를 부르지 않음).
 */
import Phaser from 'phaser';
import { DRAGONS, DRAGON_ORDER, DRAGON_RELEASED, type DragonId } from '../data/dragons';
import { ENEMIES, type EnemyKind } from '../data/enemies';
import { STAGES, pace, rankHpMult } from '../data/stages';
import { SWARM } from '../data/swarms';
import { M } from '../data/stats';
import { shownValue } from '../data/shown';
import { sigTier } from '../data/signature';
import { hitsObstacle, outsideArena } from '../data/arenas';
import { BasicAttack, NO_TRAITS } from '../systems/BasicAttack';
import { Signature } from '../systems/Signature';
import { loadout } from '../systems/Loadout';
import { Progress } from '../systems/Progress';
import { resolveDamage, type HitSpec } from '../systems/Damage';
import type { CombatHost } from '../systems/CombatHost';
import type { DefenseMode } from '../systems/defenseHook';
import type { Enemy } from '../objects/Enemy';
import { STAGE_ART_READY, preloadKeys, ART_FILES } from '../ui/art';
import { button as kbutton, text as ktext } from '../ui/kit';
import { COLOR, TYPE } from '../ui/theme';
import { PALETTE } from '../fx/BattleFx';
import { combatPower, recommendedCp } from '../data/power';
import { ALL_CARD_ART, CARD_RULES, CardBar, DEF_CARDS, type CardDef, type CardOwner } from './defenseCards';
import { DEPTH_ART, DEPTH_RULES, Depth, depthFromUrl } from './defenseDepth';
import { playSfx } from '../systems/Sfx';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;

/** 조정값(콘솔 __defenseTune으로 바꿔 보기) */
export const DEF_TUNE = {
  /** 적 체력 배율(요청서 defenseHpMult) */
  defenseHpMult: 1.0,
  /** 보조 드래곤 피해 = 보조 공격력 × 0.4 */
  subDmg: 0.4,
  /** 보조 필살기 쿨타임 ×2 */
  subUltCd: 2,
  /** 방어선 HP = 세 드래곤 최대 HP 합 × 2 */
  lineHpMult: 2,
  /** 광폭화: 공격 간격 × 0.5(공속 2배), 5초 */
  berserkMs: 5000,
  berserkHaste: 0.5,
  /** 회복의 수정: 방어선 최대 HP의 15% */
  healPct: 0.15,
  /** 엘리트가 붙어 있으면 2초마다 접촉 피해 */
  eliteTickMs: 2000,
  waveMs: 30_000,
  hourglassMs: 5000,
  hourglassSlow: 0.5,
  bombR: 3 * M,
  bombMult: 8,
  itemMax: 3,
};

const STAGE_IDS = [21, 22, 23, 24];
/** 장면은 24단계로 연다(쉬움 체력·피해 배율 = 범위 중 가장 높은 값) */
const SCENE_STAGE = 24;
const WAVES = [
  { n: 30 },
  { n: 45 },
  { n: 50, rush: 2 },
  { n: 80, burst: true },
  { n: 60, elite: true },
];
const LINE_Y = 0.8; // 화면 아래에서 20% 위
const SUB_X = [0.2, 0.8];

interface Sub {
  id: DragonId;
  img: Phaser.GameObjects.Image;
  stats: Any;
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
  /** 메인 전투력을 이 값에 맞춤(같은 배율을 보조에도). 'rec' = 24단계 쉬움 권장 전투력 */
  cp?: number | 'rec';
  /** 2.5D 깊이감(기본: 주소 ?flat=1·?depth=0이 아니면 켬) */
  depth?: boolean;
}

export interface DefenseResult {
  clear: boolean;
  reason?: string;
  wave: number;
  sec: number;
  kills: number;
  leaked: number;
  lineHp: number;
  lineMax: number;
  share: { id: DragonId; dmg: number; pct: number }[];
  bombDmg: number;
  level: number;
  powerK: number;
  depth: boolean;
  cards: CardBar['log'];
  minFps?: number;
}

export class Defense implements DefenseMode, CardOwner {
  s!: Any;
  private subs: Sub[] = [];
  private laneY = 0;
  lineY = 0;
  readonly view = new Phaser.Geom.Rectangle();
  readonly depthOn: boolean;
  private depth: Depth | null = null;
  cards!: CardBar;
  private berserkLeft = 0;
  private wave = 0;
  private waveT = 0;
  private spawned = 0;
  private queue: { at: number; kind: EnemyKind; x: number; rush?: boolean; elite?: boolean }[] = [];
  private lineHp = 0;
  private lineMax = 0;
  private leaked = 0;
  private attached = new Map<Enemy, { x: number; y: number; t: number }>();
  private baseSpeed = new WeakMap<Enemy, number>();
  private elite: Enemy | null = null;
  private eliteSpawned = false;
  private slowLeft = 0;
  private ended = false;
  private extraArt: string[] = [];
  private ui: Any = {};
  private kinds: EnemyKind[] = [];
  private t = 0;
  private hpMult = 1;
  powerK = 1;
  private dmgMult = 1;
  private readonly tgt = new Phaser.Math.Vector2();

  constructor(readonly opts: DefenseOpts) {
    this.depthOn = opts.depth ?? depthFromUrl();
  }

  arenaR(): number {
    return 1300;
  }

  preload(scene: Phaser.Scene): void {
    const keys = new Set<string>();
    for (const id of STAGE_IDS) for (const e of STAGE_ART_READY.enemy[id] ?? []) keys.add(`art-e-${e}`);
    for (const id of this.opts.ids) keys.add(`top-${id}`);
    for (const k of ['passive-clock', 'skill-meteor', 'fx-fire-ground', 'ui-bar-frame', 'ui-bar-fill']) keys.add(k);
    this.extraArt = [...keys].filter((k) => ART_FILES[k] && !scene.textures.exists(k));
    preloadKeys(scene, [...keys]);
    // 2팀 챕터 2 그림(public/art/ch2): 카드 칸·아이콘·정보 창·조준 + 깊이감(배경·성벽·그림자)
    const ch2: Record<string, string> = Object.fromEntries(ALL_CARD_ART.map((k) => [k, `art/ch2/${k}.webp`]));
    if (this.depthOn) Object.assign(ch2, DEPTH_ART);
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
    // 이 판 적: 21~24단계 일반 몹
    const kinds = new Set<EnemyKind>();
    for (const id of STAGE_IDS) for (const t of STAGES.find((x) => x.id === id)!.spawnTable ?? []) kinds.add(t.kind);
    this.kinds = [...kinds];
    this.hpMult = s.director.hpMult * DEF_TUNE.defenseHpMult;
    this.dmgMult = s.director.normalDmg;
    let k = this.opts.powerK ?? 1;
    if (this.opts.cp) {
      const cp = this.opts.cp === 'rec' ? recommendedCp(SCENE_STAGE, 'easy') : this.opts.cp;
      k = Math.pow(cp / combatPower(s.stats.attack, s.stats.maxHp, s.stats.speed, 0), 1 / 1.1);
    }
    this.powerK = k;
    if (k !== 1) {
      s.stats.attack *= k;
      s.stats.maxHp *= k;
      s.hp = s.stats.maxHp;
    }
    this.makeSubs(k);
    // 보조 드래곤 그림: GameScene.create의 releaseLobbyArt가 출격 드래곤 말고는 내리므로 여기서 다시 읽어 바꿔 낌
    const miss = this.subs.filter((b) => !s.textures.exists(`top-${b.id}`)).map((b) => `top-${b.id}`);
    if (miss.length && (DEF_TUNE as Any).reloadSubArt !== false) {
      preloadKeys(s, miss);
      s.load.once('complete', () => {
        for (const b of this.subs) if (b.img.active && s.textures.exists(`top-${b.id}`)) b.img.setTexture(`top-${b.id}`).setDisplaySize(96 * 0.85, 96 * 0.85);
      });
      s.load.start();
    }
    this.lineMax = (s.stats.maxHp + this.subs.reduce((t, b) => t + b.stats.maxHp, 0)) * DEF_TUNE.lineHpMult;
    this.lineHp = this.lineMax;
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
      this.depth.setup(this.view.x);
    }
    this.makeUi();
    this.startWave(0);
    // 모래시계 얼음빛: 적이 자기 갱신(맞은 빛 등)에서 색을 되돌리므로 그 뒤(postupdate)에 칠함 + 2.5D 원근·그림자·정렬·탄 높이
    const post = () => {
      if (this.slowLeft > 0) for (const e of s.enemies.getChildren() as Enemy[]) if (e.active) e.setTint(0x9be7ff);
      this.depth?.post([s.skin, ...this.subs.map((b) => b.img)], [s.basic, ...this.subs.map((b) => b.basic)]);
    };
    const pre = () => this.depth?.pre();
    scene.events.on('postupdate', post);
    scene.events.on('preupdate', pre);
    scene.events.once('shutdown', () => {
      scene.events.off('postupdate', post);
      scene.events.off('preupdate', pre);
      this.release();
    });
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
      const img = s.add.image(x, this.laneY + 20, key).setDepth(10).setDisplaySize(96 * 0.85, 96 * 0.85);
      img.setRotation(0);
      const facing = new Phaser.Math.Vector2(0, -1);
      const tag = `sub${i}:`;
      const sub = { id, img, stats, facing } as Sub;
      const hit = (e: Enemy, spec: HitSpec): boolean => {
        const amt = spec.flat != null ? spec.flat : resolveDamage(stats, { ...spec, bonus: 1 }).amount * DEF_TUNE.subDmg;
        return s.hitEnemy(e, { ...spec, flat: amt, tag: tag + (spec.tag ?? spec.source) });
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
          if (e.hurt(e.hp + 1)) s.killEnemy(e, tag + t);
        },
        fx: s.fx,
        onFire: (angle: number) => {
          img.setRotation(angle + Math.PI / 2);
          s.fx.muzzle(img.x, img.y, angle, 30, PALETTE[id]);
          facing.set(Math.cos(angle), Math.sin(angle));
        },
        onSkill: () => {},
        blocked: (x: number, y: number) => outsideArena(s.arena, x, y, 0) || hitsObstacle(s.arena, x, y, 0),
        arena: s.arena,
        outside: (x: number, y: number, m: number) => outsideArena(s.arena, x, y, m),
        invuln: () => {},
        element: DRAGONS[id].element,
        eraseShot: () => false,
        heal: () => {},
      } as CombatHost;
      sub.basic = new BasicAttack(host, DRAGONS[id].basic, NO_TRAITS, built.perm);
      sub.sig = new Signature(host, id, built.signatureCdMult * DEF_TUNE.subUltCd, () => sub.basic.singleTargetDps() * DEF_TUNE.subDmg, () => {}, sigTier(built.own?.level ?? 1));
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
    // 위쪽 방어선 HP 막대 + 숫자(×10 표기)
    const by = 196;
    if (s.textures.exists('ui-bar-frame') && s.textures.exists('ui-bar-fill')) {
      this.ui.hpFill = s.add.image(150, by, 'ui-bar-fill').setOrigin(0, 0.5).setDisplaySize(310, 22).setScrollFactor(0).setDepth(D).setTint(0xff7043);
      this.ui.hpFrame = s.add.image(305, by, 'ui-bar-frame').setDisplaySize(330, 34).setScrollFactor(0).setDepth(D + 1);
    } else {
      this.ui.hpG = s.add.graphics().setScrollFactor(0).setDepth(D);
    }
    this.ui.hpText = ktext(s, 305, by, '', 18, COLOR.text, true, true).setOrigin(0.5).setScrollFactor(0).setDepth(D + 2);
    this.ui.hpLabel = ktext(s, 140, by, '방어선', TYPE.tiny, COLOR.gold, true, true).setOrigin(1, 0.5).setScrollFactor(0).setDepth(D + 2);
    // 웨이브 글자는 위쪽 가운데 시간 알약 자리(원래 시간 글자는 숨김)
    this.ui.wave = ktext(s, 360, 104, '', TYPE.caption, COLOR.gold, true, true).setOrigin(0.5).setScrollFactor(0).setDepth(D + 2);
    // 전술 카드 칸 4개 + 대기 칸(요청서 3-4·3-4-1)
    this.cards = new CardBar(this);
    this.drawUi();
  }

  private drawUi(): void {
    const r = Math.max(0, this.lineHp / this.lineMax);
    if (this.ui.hpFill) this.ui.hpFill.setDisplaySize(Math.max(1, 310 * r), 22);
    else {
      const g = this.ui.hpG as Phaser.GameObjects.Graphics;
      g.clear().fillStyle(0x000000, 0.6).fillRoundedRect(150, 185, 310, 22, 8).fillStyle(0xff7043, 1).fillRoundedRect(150, 185, Math.max(1, 310 * r), 22, 8);
    }
    this.ui.hpText.setText(`${shownValue(Math.max(0, this.lineHp)).toLocaleString()} / ${shownValue(this.lineMax).toLocaleString()}`);
    const left = Math.max(0, Math.ceil((DEF_TUNE.waveMs - this.waveT) / 1000));
    this.ui.wave.setText(this.wave >= 4 ? (this.elite?.active ? '5웨이브 엘리트' : '5웨이브') : `${this.wave + 1}웨이브  ${left}초`);
    this.depth?.wallState(r);
  }

  // ───────── 웨이브 ─────────
  private startWave(i: number): void {
    const s = this.s;
    this.wave = i;
    this.waveT = 0;
    this.spawned = 0;
    const w = WAVES[i];
    const rnd = () => s.rng.frac() as number;
    const x = () => this.view.x + 40 + rnd() * (this.view.width - 80);
    const kind = () => this.kinds[Math.floor(rnd() * this.kinds.length)];
    const q: typeof this.queue = [];
    if (w.burst) {
      s.banner('대량 습격!', '#ff8a65');
      playSfx(s, 'sfx-warn');
      for (let k = 0; k < w.n; k++) q.push({ at: 1500 + (k / w.n) * 1500, kind: kind(), x: x() });
    } else {
      s.banner(`${i + 1}웨이브`, '#ffd54f');
      const span = DEF_TUNE.waveMs * 0.85;
      for (let k = 0; k < w.n; k++) q.push({ at: (k / w.n) * span + rnd() * 300, kind: kind(), x: x() });
    }
    for (let r = 0; r < (w.rush ?? 0); r++) {
      const at = 8000 + r * 10000;
      const fast = this.kinds.slice().sort((a, b) => (ENEMIES[b]?.speed ?? 0) - (ENEMIES[a]?.speed ?? 0))[0];
      const cx = x();
      q.push({ at: at - SWARM.rush.warnMs, kind: '__warn__', x: cx });
      const n = 5 + Math.floor(rnd() * 4);
      for (let k = 0; k < n; k++) q.push({ at, kind: fast, x: cx + (k - (n - 1) / 2) * 34, rush: true });
    }
    if (w.elite) q.push({ at: 2000, kind: STAGES.find((x2) => x2.id === SCENE_STAGE)!.eliteSpawns[1].eliteId, x: this.view.centerX, elite: true });
    q.sort((a, b) => a.at - b.at);
    this.queue = q;
  }

  update(delta: number): void {
    const s = this.s;
    if (this.ended) return;
    this.t += delta;
    this.waveT += delta;
    // 메인: 방어선 바로 위 줄, 화면 양 끝까지
    const p = s.player;
    p.y = this.laneY;
    p.x = Phaser.Math.Clamp(p.x, this.view.x + 36, this.view.right - 36);
    // 생성
    while (this.queue.length && this.queue[0].at <= this.waveT) {
      if (s.enemies.countActive() >= SWARM.maxEnemies && !this.queue[0].elite) break; // 170 넘으면 다음 프레임으로 미룸
      const q = this.queue.shift()!;
      if (q.kind === '__warn__') {
        this.rushWarn(q.x);
        continue;
      }
      this.spawn(q);
    }
    // 웨이브 넘기기(약 30초마다 이어서)
    if (this.wave < 4 && this.waveT >= DEF_TUNE.waveMs) {
      this.startWave(this.wave + 1);
    }
    // 모래시계·광폭화·카드(대기 타이머·조준 자동)
    if (this.slowLeft > 0 && (this.slowLeft -= delta) <= 0) for (const e of s.enemies.getChildren() as Enemy[]) e.clearTint();
    if (this.berserkLeft > 0 && (this.berserkLeft -= delta) <= 0) this.setHaste(1);
    this.cards.update(delta, delta / (s.timeScale || 1));
    if (this.ended || s.mode !== 'play') return;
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
        this.damageLine(e);
        this.leaked++;
        s.fx.burst(e.x, hitY, [0xffd08a, 0xff8a65, 0xffffff], 6, 30, 10);
        s.hitBars?.release?.(e);
        e.destroy();
      } else {
        this.attached.set(e, { x: e.x, y: hitY - e.def.radius * 0.5, t: 0 });
      }
      if (this.ended) return;
    }
    // 보조 드래곤
    for (const b of this.subs) {
      b.basic.update(delta);
      b.sig.update(delta);
      if (b.sig.ready && this.visible() >= 15) b.sig.cast();
    }
    this.drawUi();
  }

  visible(): number {
    let n = 0;
    for (const e of this.s.enemies.getChildren() as Enemy[]) if (e.active && this.view.contains(e.x, e.y)) n++;
    return n;
  }

  private spawn(q: { kind: EnemyKind; x: number; rush?: boolean; elite?: boolean }): void {
    const s = this.s;
    const y = this.view.y - 30;
    let hp = this.hpMult * (q.rush ? SWARM.rush.hp : 1);
    if (q.elite) {
      const st = STAGES.find((x) => x.id === SCENE_STAGE)!;
      hp = this.hpMult * rankHpMult(st, 'elite2') * pace(st.id).eliteHp;
      s.banner('엘리트 등장!', '#ff5252');
      playSfx(s, 'sfx-warn');
    }
    const e = s.spawnEnemy(q.kind, q.x, y, hp) as Enemy;
    e.damageMult = q.elite ? s.director.eliteDmg : this.dmgMult;
    const base = q.rush ? SWARM.rush.speed : 1;
    this.baseSpeed.set(e, base);
    e.speedMult = base * (this.slowLeft > 0 ? DEF_TUNE.hourglassSlow : 1) * (this.depth ? this.depth.k(y) : 1);
    if (q.elite) {
      this.elite = e;
      this.eliteSpawned = true;
    }
    this.spawned++;
  }

  private rushWarn(x: number): void {
    const s = this.s;
    // 돌진 떼 경고: 지금 판과 같은 붉은 띠(세로)
    const warn = s.add.rectangle(x, this.view.centerY, 120, this.view.height, 0xff3d3d, 0.16).setDepth(3);
    s.tweens.add({ targets: warn, alpha: { from: 0.2, to: 1 }, duration: 150, yoyo: true, repeat: 1, onComplete: () => warn.destroy() });
  }

  target(e: Enemy, _def: Phaser.Math.Vector2): Phaser.Math.Vector2 {
    // 바로 아래로(멀리 둬서 원거리 몹도 거리 유지 없이 내려옴)
    return this.tgt.set(e.x, e.y + 2000);
  }

  private damageLine(e: Enemy): void {
    const s = this.s;
    const dmg = (e.def.contactDamage ?? 8) * (e.damageMult ?? 1);
    this.lineHp -= dmg;
    s.dmgNums?.add?.(e.x, this.lineY - 16, dmg, false);
    this.depth?.debris(e.x, this.lineY - 10);
    s.cameras.main.shake(80, 0.002);
    if (this.lineHp <= 0) this.end(false, 'line');
  }

  onKill(e: Enemy): void {
    this.attached.delete(e);
    if (!this.ended) this.cards.onKill(e.def.rank, e.x, e.y);
    if (e === this.elite && !this.ended) this.s.time.delayedCall(400, () => this.end(true));
  }

  // ───────── 전술 카드 효과 ─────────
  applyCard(c: CardDef, x?: number, y?: number): void {
    const s = this.s as Phaser.Scene & Any;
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
    this.s.basic.hasteMult = m;
    for (const b of this.subs) b.basic.hasteMult = m;
  }

  /** 조준 중 게임 30% 속도 */
  setAimSlow(on: boolean): void {
    const s = this.s;
    const k = on ? CARD_RULES.aimSlow : 1;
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

  // ───────── 끝 ─────────
  result(clear: boolean, reason?: string): DefenseResult {
    const s = this.s;
    const log = s.dmgLog as Record<string, number>;
    const per = [0, 0, 0];
    let bomb = 0;
    for (const [k, v] of Object.entries(log)) {
      if (k === 'bomb') bomb += v;
      else if (k.startsWith('sub0:')) per[1] += v;
      else if (k.startsWith('sub1:')) per[2] += v;
      else per[0] += v;
    }
    const tot = per.reduce((a, b) => a + b, 0) || 1;
    return {
      clear,
      reason,
      wave: this.wave + 1,
      sec: Math.round(this.t / 1000),
      kills: s.kills,
      leaked: this.leaked,
      lineHp: Math.max(0, Math.round(this.lineHp)),
      lineMax: Math.round(this.lineMax),
      share: this.opts.ids.map((id, i) => ({ id, dmg: Math.round(per[i]), pct: Math.round((per[i] / tot) * 1000) / 10 })),
      bombDmg: Math.round(bomb),
      level: s.level,
      powerK: +this.powerK.toFixed(3),
      depth: this.depthOn,
      cards: this.cards.log,
    };
  }

  end(clear: boolean, reason?: string): void {
    if (this.ended) return;
    this.ended = true;
    const s = this.s;
    const r = this.result(clear, reason);
    this.cards.destroy();
    if (s.timeScale !== 1) this.setAimSlow(false);
    s.mode = 'result';
    s.physics.pause();
    this.opts.onEnd?.(r);
    this.showResult(r);
  }

  private showResult(r: DefenseResult): void {
    const s = this.s;
    const H = s.scale.height;
    const D = 2000;
    const add = <T extends Phaser.GameObjects.GameObject>(o: T): T => (o as Any).setScrollFactor(0).setDepth(D) as T;
    add(s.add.rectangle(360, H / 2, 720, H, 0x000000, 0.72));
    const top = H / 2 - 360;
    add(ktext(s, 360, top, r.clear ? '방어 성공!' : '방어선이 무너졌어요', 46, r.clear ? COLOR.gold : 0xff8a80, true, true).setOrigin(0.5));
    add(ktext(s, 360, top + 70, `${r.wave}웨이브  ${r.sec}초  처치 ${r.kills}`, TYPE.body, COLOR.text, true, true).setOrigin(0.5));
    add(ktext(s, 360, top + 112, `방어선 ${shownValue(Math.max(0, this.lineHp)).toLocaleString()} / ${shownValue(this.lineMax).toLocaleString()}`, TYPE.caption, COLOR.text, true, true).setOrigin(0.5));
    add(ktext(s, 360, top + 170, '드래곤별 피해 비중', TYPE.caption, COLOR.gold, true, true).setOrigin(0.5));
    r.share.forEach((d, i) => {
      const y = top + 230 + i * 74;
      const key = `top-${d.id}`;
      if (s.textures.exists(key)) add(s.add.image(110, y, key).setDisplaySize(64, 64));
      const w = Math.max(4, 380 * (d.pct / 100));
      if (s.textures.exists('ui-bar-fill')) add(s.add.image(160, y, 'ui-bar-fill').setOrigin(0, 0.5).setDisplaySize(w, 26).setTint(PALETTE[d.id]?.[0] ?? 0xffb74d));
      else add(s.add.rectangle(160, y, w, 26, PALETTE[d.id]?.[0] ?? 0xffb74d).setOrigin(0, 0.5));
      add(ktext(s, 560, y, `${d.pct}%`, TYPE.caption, COLOR.text, true, true).setOrigin(0, 0.5));
      add(ktext(s, 160, y - 28, `${DRAGONS[d.id].name}${i === 0 ? ' (메인)' : ''}`, TYPE.tiny, COLOR.text, true, true).setOrigin(0, 0.5));
    });
    add(ktext(s, 360, top + 470, `화염 폭격 피해 ${shownValue(r.bombDmg).toLocaleString()}  새는 적 ${r.leaked}  카드 ${Object.values(r.cards.used).reduce((a, b) => a + b, 0)}장 사용`, TYPE.tiny, COLOR.text, true, true).setOrigin(0.5));
    const again = kbutton(s, 220, top + 580, 240, 84, '다시', () => startDefense(s.game, this.opts.ids));
    const pick = kbutton(s, 500, top + 580, 240, 84, '드래곤 고르기', () => s.scene.start('defense-pick'));
    for (const b of [again, pick]) b.root.setScrollFactor(0).setDepth(D + 1);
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
  game.scene.start('game', { stageId: SCENE_STAGE, dragonId: ids[0], seed: Math.floor(Math.random() * 1e6), difficulty: 'easy', anyDragon: true, defense: d });
  return d;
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
    const ids = DRAGON_ORDER.filter((id) => DRAGON_RELEASED[id]); // 출시된 드래곤만(개발 서버의 신규 미리 보기 제외)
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

function botRun(game: Phaser.Game, o: { ids: [DragonId, DragonId, DragonId]; powerK?: number; cp?: number | 'rec'; items?: boolean; maxSec?: number; depth?: boolean }): Promise<DefenseResult> {
  return new Promise((resolve) => {
    let res: DefenseResult | null = null;
    const d = startDefense(game, o.ids, { powerK: o.powerK, cp: o.cp, depth: o.depth, onEnd: (r) => (res = r) });
    const g = game as Any;
    g.loop.wake();
    const wait = () => {
      const s = game.scene.getScene('game') as Any;
      if (s?.sys.settings.status === 5 && s.player && s.defense === d) play(s);
      else {
        if (g.loop.frame === 0 || document.hidden) g.headlessStep(performance.now(), 16.667);
        setTimeout(wait, 20);
      }
    };
    const play = (s: Any) => {
      g.loop.sleep();
      let t = performance.now();
      const frames: number[] = [];
      const chunk = () => {
        for (let i = 0; i < 600 && !res; i++) {
          if (s.mode === 'choose') {
            const ch = s.currentChoices as Any[];
            const sc = (u: Any) => (u.kind === 'evolve' ? 6 : u.kind === 'basic' ? 5 : u.kind === 'active' ? 4 : u.kind === 'passive' ? 1.5 : 0);
            const best = Math.max(...ch.map(sc));
            s.pickChoice(ch.findIndex((u) => sc(u) === best));
          }
          if (s.mode === 'paused') s.closePause();
          if (s.mode === 'tut') s.tutDone();
          if (s.mode === 'play') {
            // 메인: 가장 아래(방어선에 가까운) 적 쪽으로
            let low: Enemy | null = null;
            for (const e of s.enemies.getChildren() as Enemy[]) if (e.active && (!low || e.y > low.y)) low = e;
            const dx = low ? low.x - s.player.x : 0;
            s.stickVec.set(Math.abs(dx) < 20 ? 0 : Math.sign(dx), 0);
            if (o.items !== false) botCards(d);
            if (s.signature?.ready && d.visible() >= 12) s.castSignature?.();
          }
          if (res) break;
          const t0 = performance.now();
          t += 16.667;
          g.headlessStep(t, 16.667);
          s.cameras.main.preRender();
          frames.push(performance.now() - t0);
          if (s.elapsed > (o.maxSec ?? 400) * 1000) {
            d.end(false, 'timeout');
            break;
          }
        }
        if (res) {
          g.loop.wake();
          resolve({ ...(res as DefenseResult) });
        } else setTimeout(chunk, 0);
      };
      chunk();
    };
    setTimeout(wait, 30);
  });
}

export function installDefense(game: Phaser.Game): void {
  game.scene.add('defense-pick', DefensePickScene, false);
  const w = window as Any;
  w.__defenseTune = DEF_TUNE;
  w.__defenseCards = DEF_CARDS;
  w.__cardRules = CARD_RULES;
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
