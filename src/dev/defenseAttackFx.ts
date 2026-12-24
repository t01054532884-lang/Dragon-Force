/**
 * 챕터 2 기본 공격 리뉴얼 1단계(관리자팀 12/21, 제작자 결정 · 영상 평가 3절):
 * "작은 포탑이 총알 쏘는 느낌" → 드래곤이 쏘는 느낌.
 * - 발사체: 그림 ×1.8 + 속성색 빛(ADD) + 속성 잔상(입자)
 * - 공격 준비: 다음 공격 0.22초 전부터 입 앞에 마력이 모임
 * - 반동: 쏜 반대 방향으로 몸이 살짝 밀렸다 돌아옴
 * - 적중: 드래곤별 그림 폭발 + 파편(맞은 자리)
 * - 브레스·베기·음파: 줄기 입자·충격파 그림을 더함
 * 판정·피해·사거리는 그대로(보기만). 챕터 1은 BasicAttack.style이 null이라 아무것도 바뀌지 않는다.
 */
import Phaser from 'phaser';
import { DRAGONS, type DragonId } from '../data/dragons';
import { PALETTE, type BattleFx } from '../fx/BattleFx';
import type { AttackStyle } from '../systems/BasicAttack';
import type { CombatHost } from '../systems/CombatHost';
import type { Enemy } from '../objects/Enemy';
import { playSfx } from '../systems/Sfx';
import { text as ktext } from '../ui/kit';
import { BAND_ART } from './defenseLegend';
import { pickArt } from './ch2NewArt';
import { PROJECTILE_ART } from '../dragonArt';
import { SHAPE_ART } from '../battleArt';

/**
 * 챕터 2 탄 원본 그림(관리자팀 12/23): 챕터 1은 32~46px로 줄인 bolt-* 캔버스를 쓰는데, 챕터 2는 1.8배 이상 키워 흐리고 계단져 보임.
 * → 원본(proj-* · b110-bolt-*)으로 바꾸고 화면 크기만 그대로. 원본은 챕터 1 캔버스를 만들 때 이미 읽혀 있어 메모리가 늘지 않음.
 * stretch: proj-*는 캔버스에 늘려 그렸으므로 같은 화면 크기로 / fit: b110-*는 비율을 지켜 가운데 맞춤
 */
const BOLT_HIRES: Record<string, { key: string; fit: boolean }> = {
  ...Object.fromEntries(PROJECTILE_ART.map(([bolt, art]) => [bolt, { key: art, fit: false }])),
  ...Object.fromEntries(SHAPE_ART.filter(([k]) => k.startsWith('bolt-')).map(([k]) => [k, { key: `b110-${k}`, fit: true }])),
};

/** 챕터 2 크림슨 베기 보이기(관리자팀 12/24): 범위 대비 그림 크기 · 시간 · 휘두르는 각 · 끝까지 진하게 있는 비율 · ADD 겹침 밝기 · 모아 둘 장수 */
export const SLASH = { size: 0.85, min: 150, pad: 70, ms: 240, sweep: 0.3, hold: 0.4, glow: 0.55, depth: 8.15, pool: 8 };

export const ATK_RULES = {
  /** 발사체 그림 크기 배율(판정 반지름은 그대로) */
  bulletScale: 1.8,
  /**
   * 발사체 둘레 빛(관리자팀 12/23: 큰 원판처럼 보여 줄임): 탄 긴 쪽의 1.5배 이하, 불투명도 35% 이하,
   * 한 묶음에 여러 발이면 발 수로 나눠 겹쳐도 한 발일 때 밝기. 그림은 가장자리 없이 사라지는 GLOW_TEX(챕터 2 전용).
   */
  glowSize: 1.5,
  glowAlpha: 0.35,
  /** 한 묶음 여러 발이 한 덩어리로 보이지 않게: 보이는 간격 = 탄 너비 × lane(그림만 옮김, 판정 위치 그대로) */
  lane: 0.85,
  /** 둘레 빛 최대 크기(px): 큰 탄(거대 수정 창 · 거대 원반 등 고유 카드)이 화면 세로줄을 덮지 않게 */
  glowMax: 120,
  /** 동시에 그리는 빛·잔상 상한(몹이 많을 때 성능) */
  maxGlows: 48,
  maxTrails: 36,
  /** 공격 준비 표시 시작(다음 공격까지 남은 ms) */
  chargeMs: 220,
  /** 반동 거리(px)·시간 */
  recoilPx: 7,
  recoilMs: 110,
  /** 적중 그림 크기(px, 큰 탄은 ×1.5) */
  impactPx: 74,
  /** 일반 몹 넉백(실제로 위로 밀림, px) — 전투 개선 P0-4 */
  knockPx: 5,
  /** 처치 연기·파편: 0.1초에 최대 몇 마리분(몹이 많을 때 성능) */
  killFxPer100ms: 6,
  /** 묶음 처치: 0.25초 안에 이만큼 쓰러지면 큰 충격파 한 번 */
  /** 3차 평가(12/21) 세 드래곤 기본 공격 차별화 [임시]: 레드 불덩이 크기, 옐로 번개 전이, 바하무트 암흑 구체 */
  redBall: 1.35,
  redFloorMs: 900,
  yellowArc: { r: 2.5 * 48, coef: 0.3, gapMs: 120 },
  bahaPull: { every: 3, r: 2.2 * 48, px: 38 },
  massKill: 10,
  /** 3타 한 번으로 이만큼 처치하면 "묶음 처치!"(기획 초반 60초) */
  strikePack: 3,
  massMs: 500,
  /** 타격감 2차(관리자팀 조사 12/21): 국소 히트스톱(ms) 일반·강화 공격 막타, 엘리트·보스는 절반 */
  stopMs: 35,
  stopStrikeMs: 70,
  /** 트라우마 흔들림: 적중마다 쌓이고 초당 decay만큼 줄어듦, 흔들림 = maxPx × 트라우마² */
  /** 12/21 제작자 피드백: 일반 피격·처치는 흔들림 0, 강화(3타)·치명타·대량 처치만 */
  trauma: { hit: 0, crit: 0.1, strike: 0.14, kill: 0, mass: 0.55, decay: 1.4, maxPx: 10 },
  /**
   * 외부 피드백 12/21 연출 강약 순서: 기본은 작고 빠르게 < 3타 강화는 조금 크게 < 치명타는 짧은 금색 섬광, 화면 전체는 필살기만.
   * basicNova: 바하무트 기본 브레스 그림(사거리 대비 최대 크기, ms) · darkPop: 암흑 구체 폭발(사거리 대비, 끌어모으기 때)
   */
  tier: { basicNova: 0.5, basicNovaMs: 160, darkPop: 0.45, darkPopPull: 0.8, critFrom: 28, critTo: 84, critMs: 150 },
  /** 같은 몹 히트스톱 최소 간격(ms, 연달아 멈춤 방지) */
  stopGapMs: 300,
  /**
   * 이펙트 줄이기(기획 드래곤 개성 4-1절, 적과 예고를 가리지 않게) [임시].
   * glow: 발사체 둘레 빛 크기 배율 · trail: 잔상 길이(남는 시간) 배율 · dot: 잔상 입자 크기 배율 · impact: 적중 그림 크기 배율 · impactMs: 적중 그림 시간 배율
   * alpha: 적중 그림 불투명도(적 위에 그려지므로 50% 이하 — 4-1절)
   */
  trim: {
    sand: { glow: 0.4, trail: 0.55, dot: 0.6, impact: 0.55, impactMs: 0.7, alpha: 0.5 },
    steel: { glow: 0.5, trail: 0.5, dot: 1, impact: 1, impactMs: 1, alpha: 0.5 },
    // 전설 시작 모양(2-1절 ②) 면적 목표: 오로라 빛살 꼬리 · 크로노 화살 꼬리(길게), 보이드 구슬 둘레 일그러짐 고리
    // 탄 둘레 둥근 빛이 원판 도형처럼 보임(관리자팀 12/23): 오로라 · 크로노 · 옐로 크기 60% · 불투명도 절반(보이는 빛만, 판정 그대로)
    aurora: { trail: 2.2, dot: 0.85, glow: 0.6, glowAlpha: 0.275 },
    arcane: { trail: 1.8, glow: 1.25 },
    chrono: { trail: 2, dot: 0.75, glow: 0.6, glowAlpha: 0.275 },
    yellow: { glow: 0.6, glowAlpha: 0.275 },
    // 기어스 포탄 착탄: 적보다 아래 층 · 절반 불투명(적 · 예고를 가리지 않게, 관리자팀 12/23). fx-turret-blast 그림이 오면 그것
    gears: { impactDepth: 3.95, alpha: 0.5, impactArt: 'fx-turret-blast' },
    void: { glowArt: 'fx-void-burst', glow: 0.42, glowAlpha: 0.4 },
  } as Partial<Record<DragonId, { glow?: number; trail?: number; dot?: number; impact?: number; impactMs?: number; alpha?: number; glowArt?: string; glowAlpha?: number; impactDepth?: number; impactArt?: string }>>,
  /** 하울: 고리 불투명도 30%, 바닥 큰 파도 그림 대신 고리 가장자리 음파 입자 · 블룸: 꽃 폭발 · 꽃잎 시간 60% */
  ringAlpha: 0.3,
  /** 고리가 퍼지기 시작한 0.1초(고리 0.4초 중 앞 25%)는 앞 테두리를 밝게(관리자팀 12/23) */
  ringFlash: 0.25,
  /** 고리를 따라 퍼지는 휘어진 파동 결(호 조각) 수 — 동그란 점은 비눗방울처럼 보여서 바꿈 */
  ringDots: 12,
  /** 파동 결 그림(휘어진 결) · 화면 크기(px) */
  ringArc: { art: 'fx-crescent-slash', w: 46, h: 20 },
  bloomMs: 0.6,
  /** 블룸 씨앗 범위 테두리: 터지기 직전 이 비율 동안만 */
  bloomWarn: 0.5,
};

/** 기본 공격 탄 그림 → 드래곤 */
const TEX_TO_ID: Record<string, DragonId> = Object.fromEntries(
  (Object.keys(DRAGONS) as DragonId[]).map((id) => [(DRAGONS[id].basic as { texture: string }).texture, id]),
);

/** 드래곤별 적중 그림(겹치는 속성도 모양이 다르게) */
export const IMPACT: Partial<Record<DragonId, string>> = {
  red: 'fx-fire-ground', blue: 'fx-ice-crystal', yellow: 'fx-lightning-arc', green: 'fx-poison-cloud', white: 'fx-light-shield',
  black: 'fx-shadow-orb', stone: 'fx-rock-wave', wind: 'fx-cyclone', water: 'fx-wave', arcane: 'fx-arcane-orb',
  sand: 'fx-sand-pillar', steel: 'fx-impact-star', bloom: 'fx-bloom-burst', howl: 'fx-wave', crimson: 'fx-crescent-slash',
  mirror: 'fx-mirror-bounce', chrono: 'fx-reverse-ring', void: 'fx-void-burst', aurora: 'fx-aurora-split', gears: 'fx-impact-star',
  silva: 'shot-thorn', forge: 'fx-rock-wave', crystal: 'fx-ice-shard', bahamut: 'fx-breath-nova',
};
/** 탄 그림을 더 또렷한 그림으로 바꾸는 드래곤(윈드: 관통 바람 칼날) */
export const BULLET_ART: Partial<Record<DragonId, string>> = { wind: 'fx-wind-blade' };

export const ATK_ART: Record<string, string> = {
  ...Object.fromEntries(
    [...new Set([...Object.values(IMPACT), ...Object.values(BULLET_ART), 'fx-debris-1', 'fx-debris-2', 'fx-debris-3', 'fx-void-burst'])].map((k) => [k, `art/fx/${k}.webp`]),
  ),
  // 전설 시작 모양(기획 개성 2-1절 ②): 극광 띠 · 아케인 분열 마법진 · 크로노 시계 표식(있는 그림 재사용)
  [BAND_ART]: 'art/sigfx/sigart-aurora.webp',
  'ch2-arcane-sigil': 'art/sigil/sigil-arcane.webp',
  'ch2-clock-mark': 'art/sigil/sigil-chrono.webp',
};
/** 크로노 시계 표식 크기(px): 기본 + 중첩마다 */
/** 크로노 시계 표식(캡처에서 안 보여 키움, 관리자팀 12/23): 크기 · 중첩당 + · 안 맞히면 사라지는 시간 */
const MARK = { px: 44, per: 8, ms: 1800 };
/** 챕터 2 탄 둘레 빛 그림(가장자리 없이 사라지는 원형 그라데이션) */
export const GLOW_TEX = 'ch2-glow';
/** 아케인 분열 마법진(적 위 층 · 더 크고 길게) */
const SIGIL = { from: 64, to: 128, ms: 460, depth: 6.2 };

interface Glow { img: Phaser.GameObjects.Image; glow: Phaser.GameObjects.Image; spin?: boolean }
export interface AtkDragon { img: Phaser.GameObjects.Image; basic: { readyIn: number }; id: DragonId; angle: () => number; recoil?: { x: number; y: number } }

export class DefenseAttackFx implements AttackStyle {
  private glows: Glow[] = [];
  private trails = 0;
  private charge = new Map<Phaser.GameObjects.Image, Phaser.GameObjects.Image>();
  /** 측정용: 발사체 꾸밈·적중 연출 수 */
  readonly stat: { bullets: number; impacts: number; breath: number; slashBig?: number } = { bullets: 0, impacts: 0, breath: 0 };
  readonly trim = { ringAlpha: ATK_RULES.ringAlpha, ringFlash: ATK_RULES.ringFlash, bloomMs: ATK_RULES.bloomMs, bloomWarn: ATK_RULES.bloomWarn };

  constructor(private s: Phaser.Scene) {
    DefenseAttackFx.glowTexture(s);
  }

  /** 가장자리가 보이지 않는 부드러운 빛(원형 그라데이션) — fx-dot은 계단진 고리라 크게 키우면 원판 테두리가 보임 */
  static glowTexture(scene: Phaser.Scene): void {
    if (scene.textures.exists(GLOW_TEX)) return;
    const tex = scene.textures.createCanvas(GLOW_TEX, 64, 64);
    if (!tex) return;
    const ctx = tex.getContext();
    const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.3, 'rgba(255,255,255,0.6)');
    g.addColorStop(0.6, 'rgba(255,255,255,0.18)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    tex.refresh();
  }

  /** skip: 이번 판에 안 읽는 드래곤 전용 그림(2팀 로딩 줄이기 12/24, ch2ArtNeed) */
  static preload(scene: Phaser.Scene, extra: string[], skip: ReadonlySet<string> = new Set()): void {
    for (const [k, file] of Object.entries(ATK_ART)) {
      if (skip.has(k) || scene.textures.exists(k)) continue;
      scene.load.image(k, file);
      extra.push(k);
    }
  }

  private colors(tex: string): readonly number[] {
    return PALETTE[TEX_TO_ID[tex] ?? 'red'] ?? PALETTE.red;
  }

  // ───────── AttackStyle(BasicAttack이 부름) ─────────
  bullet(_h: CombatHost, img: Phaser.GameObjects.Image, tex: string, big: boolean, meta?: { lane: number; total: number }): (() => void) | void {
    const s = this.s;
    const id = TEX_TO_ID[tex];
    const col = this.colors(tex);
    const art = id ? BULLET_ART[id] : undefined;
    if (art && s.textures.exists(art)) img.setTexture(art).setDisplaySize(46, 46);
    img.setScale(img.scale * ATK_RULES.bulletScale * (big ? 1.2 : 1) * (id === 'red' ? ATK_RULES.redBall : 1));
    const hi = BOLT_HIRES[tex];
    if (hi && img.texture.key === tex && s.textures.exists(hi.key)) {
      const w = img.displayWidth, h = img.displayHeight, fw = img.width, fh = img.height;
      img.setTexture(hi.key);
      const k = hi.fit ? Math.min(fw / img.width, fh / img.height) : 0;
      img.setDisplaySize(hi.fit ? (w * img.width * k) / fw : w, hi.fit ? (h * img.height * k) / fh : h);
    }
    const tr = id ? ATK_RULES.trim[id] : undefined;
    this.stat.bullets++;
    // 같은 묶음 여러 발: 그림만 옆으로 벌림(원점 이동 — 회전해도 진행 방향의 옆, 판정은 img.x · y 그대로)
    const n = Math.max(1, meta?.total ?? 1);
    if (meta?.lane) img.setOrigin(0.5, 0.5 - meta.lane * ATK_RULES.lane);
    const c = img.getCenter();
    // 둘레 빛: 긴 쪽 1.5배 이하 · 불투명도 35% 이하를 발 수로 나눔(겹쳐도 한 발 밝기)
    const long = Math.max(img.displayWidth, img.displayHeight);
    const sz = Math.min(ATK_RULES.glowMax, long * ATK_RULES.glowSize * Math.min(1, tr?.glow ?? 1));
    const alpha = Math.min(ATK_RULES.glowAlpha, tr?.glowAlpha ?? ATK_RULES.glowAlpha) / n;
    let glow: Phaser.GameObjects.Image | null = null;
    if (tr?.glowArt && s.textures.exists(tr.glowArt) && this.glows.length < ATK_RULES.maxGlows) {
      // 보이드: 구슬 둘레를 도는 일그러짐 고리(그림)
      glow = s.add.image(c.x, c.y, tr.glowArt).setAlpha(alpha).setDisplaySize(sz, sz).setDepth(img.depth - 0.01);
      this.glows.push({ img, glow, spin: true });
    } else if (this.glows.length < ATK_RULES.maxGlows && s.textures.exists(GLOW_TEX)) {
      glow = s.add.image(c.x, c.y, GLOW_TEX).setTint(col[1] ?? col[0]).setBlendMode(Phaser.BlendModes.ADD).setAlpha(alpha).setDisplaySize(sz, sz).setDepth(img.depth - 0.01);
      this.glows.push({ img, glow });
    }
    let em: Phaser.GameObjects.Particles.ParticleEmitter | null = null;
    if (this.trails < ATK_RULES.maxTrails && s.textures.exists('fx-dot')) {
      this.trails++;
      em = s.add.particles(0, 0, 'fx-dot', {
        follow: img, followOffset: { x: c.x - img.x, y: c.y - img.y }, lifespan: 240 * (tr?.trail ?? 1), frequency: 18, quantity: 1, maxAliveParticles: 12,
        scale: { start: 0.95 * (big ? 1.3 : 1) * (tr?.dot ?? 1), end: 0 }, alpha: { start: 0.85 / Math.sqrt(n), end: 0 }, tint: [...col], blendMode: 'ADD',
      }).setDepth(img.depth - 0.02);
    }
    let done = false;
    return () => {
      if (done) return;
      done = true;
      if (glow) {
        const g = glow;
        this.glows = this.glows.filter((x) => x.glow !== g);
        g.destroy();
      }
      if (em) {
        const e = em;
        this.trails--;
        e.stop();
        s.time.delayedCall(260, () => e.destroy());
      }
    };
  }

  impact(h: CombatHost, x: number, y: number, tex: string, angle: number, big: boolean, e?: Enemy): void {
    // 넉백: 일반 몹만 맞은 방향으로 실제로 조금 밀림(엘리트·보스는 그림만 — GameScene nudge)
    if (e && e.active && e.def.rank === 'normal') {
      e.x += Math.cos(angle) * ATK_RULES.knockPx;
      e.y += Math.sin(angle) * ATK_RULES.knockPx;
    }
    const id = TEX_TO_ID[tex];
    const col = this.colors(tex);
    const tr = id ? ATK_RULES.trim[id] : undefined;
    const key = tr?.impactArt && this.s.textures.exists(tr.impactArt) ? tr.impactArt : id ? IMPACT[id] : undefined;
    const px = ATK_RULES.impactPx * (big ? 1.5 : 1) * (tr?.impact ?? 1);
    this.stat.impacts++;
    if (id === 'red' && big) this.floorFire(h, x, y, col);
    if (key && id === 'silva') this.vines(x, y, key, col);
    if (id === 'silva' && e && this.s.textures.exists('fx-vine-bind') && (e as unknown as { rootLeft: number }).rootLeft > 0) this.vineBind(e);
    else if (key) h.fx?.pop(key, x, y, px * 0.35, px, 260 * (tr?.impactMs ?? 1), { depth: tr?.impactDepth ?? 8, tint: col[0], spin: 0.8, alpha: tr?.alpha });
    if (tr?.impactDepth !== undefined) return; // 아래 층 착탄(기어스 포탄): 적 위로 튀는 파편은 없음
    // 맞은 방향으로 튀는 파편(속성색) + 흰 섬광
    h.fx?.burst(x + Math.cos(angle) * 6, y + Math.sin(angle) * 6, [0xffffff, ...col], big ? 9 : 6, big ? 44 : 30, big ? 15 : 12);
    if (big) this.debris(x, y, col);
  }

  /** 실바 덩굴 속박 그림(fx-vine-bind가 있을 때만): 묶인 적 발밑, 같은 적은 0.6초에 한 번 */
  private vineAt = new WeakMap<Enemy, number>();
  private vineBind(e: Enemy): void {
    const now = this.s.time.now;
    if (now - (this.vineAt.get(e) ?? -1e9) < 600) return;
    this.vineAt.set(e, now);
    const sz = e.def.radius * 2.6;
    const im = this.s.add.image(e.x, e.y + e.def.radius * 0.3, 'fx-vine-bind').setDepth(4.95).setDisplaySize(sz * 0.6, sz * 0.6);
    this.s.tweens.add({ targets: im, displayWidth: sz, displayHeight: sz, alpha: { from: 1, to: 0 }, duration: 600, ease: 'Quad.Out', onComplete: () => im.destroy() });
  }

  melee(h: CombatHost, x: number, y: number, angle: number, range: number, arc: number, tex: string, spin: boolean): void {
    const col = this.colors(tex);
    if (spin && tex === 'bolt-crescent' && this.s.textures.exists('fx-blood-spin')) h.fx?.pop('fx-blood-spin', x, y, range * 0.5, range * 2, 320, { depth: 8.1, spin: 1.2 }); // 크림슨 피의 회전(새 그림이 있을 때)
    const breath = tex === 'bolt-breath';
    this.stat.breath++;
    // 브레스·베기 줄기: 드래곤 입에서 부채꼴 끝까지 빛 입자가 흘러감
    const n = spin ? 10 : breath ? 9 : 6;
    for (let i = 0; i < n; i++) {
      const a = spin ? (i / n) * Math.PI * 2 : angle + (Math.random() - 0.5) * arc;
      const d = range * (0.75 + Math.random() * 0.3);
      const p = this.s.add.image(x + Math.cos(a) * 20, y + Math.sin(a) * 20, 'fx-dot').setTint(col[i % col.length]).setBlendMode(Phaser.BlendModes.ADD).setDepth(8.2).setScale(breath ? 1.6 : 1.1);
      this.s.tweens.add({ targets: p, x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, scale: breath ? 2.6 : 1.6, alpha: 0, duration: 230 + i * 12, ease: 'Quad.Out', onComplete: () => p.destroy() });
    }
    if (breath) this.darkOrb(h, x + Math.cos(angle) * range * 0.7, y + Math.sin(angle) * range * 0.7, range, spin);
    if (breath && !spin) h.fx?.pop('fx-breath-nova', x + Math.cos(angle) * range * 0.6, y + Math.sin(angle) * range * 0.6, range * 0.3, range * ATK_RULES.tier.basicNova, ATK_RULES.tier.basicNovaMs, { depth: 8.1, tint: col[0], alpha: 0.6, rot: angle });
  }

  /**
   * 크림슨 베기(관리자팀 12/24 캡처: 4명을 한 번에 베어도 베기 그림이 거의 안 보임) — 챕터 2만.
   * 지금 있는 베기 그림을 맞은 적들 한가운데에 그 적들을 덮는 크기로 놓고 0.2초 동안 휘둘러 지나가게. 같은 그림을 ADD로 한 장 더 겹쳐 또렷하게.
   * 그림은 모아 두고 다시 씀(베기마다 새로 만들지 않음). 판정 · 범위는 BasicAttack 그대로(보기만)
   */
  slash(key: string, x: number, y: number, angle: number, range: number, hRatio: number, hits: readonly { x: number; y: number }[]): boolean {
    const s = this.s;
    if (!s.textures.exists(key)) return false;
    let cx = 0;
    let cy = 0;
    for (const p of hits) {
      cx += p.x;
      cy += p.y;
    }
    cx /= hits.length;
    cy /= hits.length;
    // 크기: 맞은 적들이 퍼진 폭을 덮을 만큼(최소 SLASH.min px, 최대 범위 × SLASH.size) — 화면을 덮어 몹 · 예고를 가리지 않게
    let spread = 0;
    for (const p of hits) spread = Math.max(spread, Math.hypot(p.x - cx, p.y - cy));
    const w = Math.min(range * SLASH.size, Math.max(SLASH.min, spread * 2 * 1.3 + SLASH.pad));
    const take = (add: boolean): Phaser.GameObjects.Image => {
      const pool = add ? this.slashGlow : this.slashPool;
      let im = pool.pop();
      while (im && !im.active) im = pool.pop();
      if (!im) im = s.add.image(0, 0, key).setDepth(add ? SLASH.depth + 0.01 : SLASH.depth);
      else s.children.bringToTop(im);
      if (im.texture.key !== key) im.setTexture(key);
      im.setBlendMode(add ? Phaser.BlendModes.ADD : Phaser.BlendModes.NORMAL).setVisible(true).setPosition(cx, cy).setDisplaySize(w, w * hRatio);
      return im;
    };
    const main = take(false);
    const glow = take(true);
    const sx = main.scaleX;
    const sy = main.scaleY;
    const st = { t: 0 };
    const draw = (): void => {
        const t = st.t;
        const sw = 1 - (1 - t) * (1 - t) * (1 - t); // Cubic.Out 휘두름
        const r = angle + SLASH.sweep * (sw - 0.5) * 2;
        const k = 0.9 + 0.2 * sw;
        const a = t < SLASH.hold ? 1 : 1 - (t - SLASH.hold) / (1 - SLASH.hold);
        main.setRotation(r).setScale(sx * k, sy * k).setAlpha(a);
        glow.setRotation(r).setScale(sx * k * 1.06, sy * k * 1.06).setAlpha(a * SLASH.glow);
    };
    draw(); // 첫 프레임부터 제자리 · 제 각도(다시 쓴 그림의 예전 각도가 한 프레임 보이지 않게)
    s.tweens.add({
      targets: st, t: 1, duration: SLASH.ms, ease: 'Linear',
      onUpdate: draw,
      onComplete: () => {
        for (const [im, pool] of [[main, this.slashPool], [glow, this.slashGlow]] as const) {
          if (!im.active) continue;
          im.setVisible(false);
          if (pool.length < SLASH.pool) pool.push(im);
          else im.destroy();
        }
      },
    });
    this.stat.slashBig = (this.stat.slashBig ?? 0) + 1;
    return true;
  }
  private slashPool: Phaser.GameObjects.Image[] = [];
  private slashGlow: Phaser.GameObjects.Image[] = [];

  pulse(h: CombatHost, x: number, y: number, max: number, tex: string): void {
    const col = this.colors(tex);
    // 하울 포효(기획 개성 4-1절): 바닥을 덮던 큰 파도 그림은 빼고, 고리 가장자리를 따라 퍼지는 음파 입자만(고리는 불투명도 30%)
    // 점 대신 고리를 따라 휘어진 짧은 파동 결(볼록한 쪽이 바깥), 가운데는 비워 둠
    const s = this.s;
    const A = ATK_RULES.ringArc;
    const art = s.textures.exists(A.art) ? A.art : s.textures.exists('fx-dot') ? 'fx-dot' : null;
    if (!art) return;
    const n = ATK_RULES.ringDots;
    const off = Math.random() * Math.PI * 2;
    for (let i = 0; i < n; i++) {
      const a = off + (i / n) * Math.PI * 2;
      const p = s.add.image(x + Math.cos(a) * 16, y + Math.sin(a) * 16, art).setTint(col[i % col.length]).setBlendMode(Phaser.BlendModes.ADD).setDepth(7.9).setAlpha(0.95);
      if (art === A.art) p.setDisplaySize(A.w * 0.6, A.h * 0.6).setRotation(a - Math.PI / 2); // 그림의 볼록한 쪽이 아래(+y)
      else p.setScale(1.2);
      const sx = art === A.art ? A.w / p.width : p.scaleX;
      const sy = art === A.art ? A.h / p.height : p.scaleY;
      s.tweens.add({ targets: p, x: x + Math.cos(a) * max, y: y + Math.sin(a) * max, scaleX: sx, scaleY: sy, alpha: { from: 0.95, to: 0.1 }, duration: 400, ease: 'Linear', onComplete: () => p.destroy() });
    }
  }

  // ───────── 공격 준비·반동(디펜스가 매 프레임·발사 때 부름) ─────────
  update(dragons: AtkDragon[]): void {
    this.shake();
    const s = this.s;
    for (const g of this.glows) {
      if (!g.img.active) continue;
      const c = g.img.getCenter(); // 옆으로 벌린 탄이면 그림 가운데를 따라감
      g.glow.setPosition(c.x, c.y);
      if (g.spin) g.glow.rotation -= 0.12;
    }
    // 크로노 시계 표식: 적을 따라다니고, 한동안 안 맞히면 사라짐
    const now = s.time.now;
    for (const [e, m] of this.marks) {
      if (!e.active || now - m.at > MARK.ms) {
        m.img.destroy();
        this.marks.delete(e);
        continue;
      }
      m.img.setPosition(e.x, e.y - e.def.radius - 18);
      m.img.rotation += 0.02;
    }
    for (const d of dragons) {
      if (!d.img.active) continue;
      const t = d.basic.readyIn;
      let c = this.charge.get(d.img);
      if (t > 0 && t < ATK_RULES.chargeMs) {
        const col = PALETTE[d.id] ?? PALETTE.red;
        if (!c) {
          c = s.add.image(d.img.x, d.img.y, 'fx-dot').setTint(col[0]).setBlendMode(Phaser.BlendModes.ADD).setDepth(d.img.depth + 0.02);
          this.charge.set(d.img, c);
        }
        const k = 1 - t / ATK_RULES.chargeMs;
        const a = d.angle();
        c.setVisible(true).setPosition(d.img.x + Math.cos(a) * 30, d.img.y + Math.sin(a) * 30).setScale(0.4 + k * 1.3).setAlpha(0.35 + k * 0.6);
      } else if (c) c.setVisible(false);
    }
  }

  fired(d: AtkDragon, angle: number, recoil = true): void {
    const s = this.s;
    const img = d.img;
    const c = this.charge.get(img);
    if (c) c.setVisible(false);
    if (!recoil) return; // 메인은 GameScene이 이미 눌림·돌진 연출을 함
    // 반동: 그림만 쏜 반대쪽으로 밀렸다 돌아옴(좌표 기준점 recoil에 더해 둠 — 다음 반동이 겹쳐도 제자리로)
    const r = d.recoil ?? (d.recoil = { x: 0, y: 0 });
    const dx = -Math.cos(angle) * ATK_RULES.recoilPx;
    const dy = -Math.sin(angle) * ATK_RULES.recoilPx;
    const o = { k: 0 };
    s.tweens.add({
      targets: o, k: 1, duration: ATK_RULES.recoilMs, yoyo: true, ease: 'Quad.Out',
      onUpdate: () => {
        img.x += dx * o.k - r.x;
        img.y += dy * o.k - r.y;
        r.x = dx * o.k;
        r.y = dy * o.k;
      },
      onComplete: () => {
        img.x -= r.x;
        img.y -= r.y;
        r.x = 0;
        r.y = 0;
      },
    });
  }

  // ───────── 처치(디펜스 onKill이 부름) ─────────
  private killT = 0;
  private killN = 0;
  private mass: { t: number; xs: number[]; ys: number[] } = { t: 0, xs: [], ys: [] };

  kill(e: Enemy, now: number): void {
    const s = this.s;
    if (now - this.killT > 100) {
      this.killT = now;
      this.killN = 0;
    }
    const col = e.lastHitColors ?? PALETTE.red;
    if (this.killN++ < ATK_RULES.killFxPer100ms) {
      // 연기 한 줌(회색, 위로 퍼짐) + 파편 2조각
      const sz = e.def.radius * 2.4;
      for (let i = 0; i < 2; i++) {
        const x = e.x + (i - 0.5) * 10;
        // ch2-perf2: 트윈 대신 BattleFx의 다시 쓰는 그림(같은 움직임 · Quad.Out 420ms)
        const fx = (s as unknown as { fx?: BattleFx }).fx;
        if (fx) fx.drift('fx-dot', x, e.y, { depth: 6.4, tint: 0x8d8d8d, alpha: 0.55, w0: sz * 0.6, w1: sz * 1.5, tx: x, ty: e.y - 22, ms: 420 });
        else {
          const p = s.add.image(x, e.y, 'fx-dot').setTint(0x8d8d8d).setAlpha(0.55).setDepth(6.4).setDisplaySize(sz * 0.6, sz * 0.6);
          s.tweens.add({ targets: p, y: e.y - 22, displayWidth: sz * 1.5, displayHeight: sz * 1.5, alpha: 0, duration: 420, ease: 'Quad.Out', onComplete: () => p.destroy() });
        }
      }
      this.debris(e.x, e.y, col, 2);
    }
    // 3타 묶음 처치: 3타가 맞은 직후(150ms 안) 처치가 strikePack마리 넘으면 문구
    const st = this.s.time.now;
    if (st - this.strikeAt < 150) {
      if (st - this.pack.t > 400) this.pack = { t: st, n: 0 };
      if (++this.pack.n === ATK_RULES.strikePack) {
        // 2팀 12/24: 화면에 하나만(드래곤 셋의 3타가 겹쳐 3~4개가 흐리게 남음) — 앞 글자는 지우고 새 자리에
        if (this.packText?.active) {
          s.tweens.killTweensOf(this.packText);
          this.packText.destroy();
        }
        const t = ktext(s, e.x, e.y - 40, '묶음 처치!', 34, 0xffd34d, true, true).setOrigin(0.5).setDepth(12);
        this.packText = t;
        s.tweens.add({ targets: t, y: e.y - 100, scale: { from: 1.3, to: 1 }, alpha: { from: 1, to: 0 }, duration: 800, ease: 'Cubic.Out', onComplete: () => t.destroy() });
      }
    }
    // 묶음 처치
    if (now - this.mass.t > ATK_RULES.massMs) this.mass = { t: now, xs: [], ys: [] };
    this.mass.xs.push(e.x);
    this.mass.ys.push(e.y);
    if (this.mass.xs.length === ATK_RULES.massKill) {
      const cx = this.mass.xs.reduce((a, b) => a + b, 0) / this.mass.xs.length;
      const cy = this.mass.ys.reduce((a, b) => a + b, 0) / this.mass.ys.length;
      const im = s.textures.exists('fx-impact-star') ? s.add.image(cx, cy, 'fx-impact-star').setTint(col[0]).setDepth(8.6).setDisplaySize(60, 60) : null;
      if (im) s.tweens.add({ targets: im, displayWidth: 240, displayHeight: 240, alpha: 0, angle: 40, duration: 380, ease: 'Cubic.Out', onComplete: () => im.destroy() });
      this.addTrauma(ATK_RULES.trauma.mass);
      playSfx(s, 'sfx-explode', { pitch: 0.5, vol: 1 });
      this.massText = s.add.text(cx, cy - 30, '', { fontFamily: 'sans-serif', fontSize: '46px', fontStyle: 'bold', color: '#ffd34d', stroke: '#3a1500', strokeThickness: 8 }).setOrigin(0.5).setDepth(12);
      const mt = this.massText;
      s.tweens.add({ targets: mt, y: cy - 90, alpha: { from: 1, to: 0 }, delay: 500, duration: 500, onComplete: () => mt.destroy() });
    }
    if (this.mass.xs.length >= ATK_RULES.massKill && this.massText?.active) {
      this.massText.setText(`×${this.mass.xs.length}`).setScale(1 + Math.min(0.5, (this.mass.xs.length - ATK_RULES.massKill) * 0.04));
    }
    this.addTrauma(ATK_RULES.trauma.kill);
  }

  private massText?: Phaser.GameObjects.Text;
  private trauma = 0;
  private shakeT = 0;
  private stopAt = new WeakMap<Enemy, number>();
  private strikeAt = -1e9;
  private pack = { t: -1e9, n: 0 };
  /** 2팀 12/24: 떠 있는 "묶음 처치!" 글자(동시에 하나만) */
  private packText: Phaser.GameObjects.Text | null = null;
  addTrauma(v: number): void {
    this.trauma = Math.min(1, this.trauma + v);
  }

  /** 적중 순간(GameScene.hitEnemy → defense.hitFx) */
  hit(e: Enemy, crit: boolean, tag: string): void {
    const strike = tag.endsWith('strike');
    if (strike) this.strikeAt = this.s.time.now;
    const half = e.def.rank === 'normal' ? 1 : 0.5;
    const now = this.s.time.now;
    if (now - (this.stopAt.get(e) ?? -1e9) >= ATK_RULES.stopGapMs) {
      this.stopAt.set(e, now);
      e.freeze((strike ? ATK_RULES.stopStrikeMs : ATK_RULES.stopMs) * half);
    }
    this.addTrauma(crit ? ATK_RULES.trauma.crit : strike ? ATK_RULES.trauma.strike : ATK_RULES.trauma.hit);
    if (crit && this.s.textures.exists('fx-impact-star')) {
      // 치명타 강조: 짧은 금색 섬광(외부 피드백 12/21: 크게 터지지 않게)
      const T = ATK_RULES.tier;
      const st = this.s.add.image(e.x, e.y, 'fx-impact-star').setTint(0xffd34d).setBlendMode(Phaser.BlendModes.ADD).setDepth(8.8).setDisplaySize(T.critFrom, T.critFrom);
      this.s.tweens.add({ targets: st, displayWidth: T.critTo, displayHeight: T.critTo, angle: 45, alpha: 0, duration: T.critMs, ease: 'Cubic.Out', onComplete: () => st.destroy() });
    }
  }

  private shake(): void {
    const dt = this.s.game.loop.delta / 1000;
    if (this.trauma <= 0) return;
    this.trauma = Math.max(0, this.trauma - ATK_RULES.trauma.decay * dt);
    this.shakeT -= dt * 1000;
    if (this.shakeT > 0 || this.trauma < 0.05) return;
    this.shakeT = 50;
    const px = ATK_RULES.trauma.maxPx * this.trauma * this.trauma;
    this.s.cameras.main.shake(60, px / this.s.scale.width, true);
  }

  // ───────── 드래곤별 모양 ─────────
  /** 레드 강화(폭발탄): 맞은 자리 바닥 불길이 잠깐 남음 + 짧은 화염 줄기 */
  private floorFire(h: CombatHost, x: number, y: number, col: readonly number[]): void {
    const s = this.s;
    if (!s.textures.exists('fx-fire-ground')) return;
    const f = s.add.image(x, y + 8, 'fx-fire-ground').setDepth(5.8).setDisplaySize(30, 16).setAlpha(0.95);
    s.tweens.add({ targets: f, displayWidth: 120, displayHeight: 54, duration: 160, ease: 'Back.Out' });
    s.tweens.add({ targets: f, alpha: { from: 0.95, to: 0.55 }, duration: 120, yoyo: true, repeat: Math.floor(ATK_RULES.redFloorMs / 240) });
    s.time.delayedCall(ATK_RULES.redFloorMs, () => s.tweens.add({ targets: f, alpha: 0, duration: 200, onComplete: () => f.destroy() }));
    h.fx?.burst(x, y, [0xffffff, ...col], 10, 52, 14);
  }

  private bahaN = 0;
  /** 바하무트: 브레스 끝에 무거운 암흑 구체가 맺혀 터짐. 3번째마다(또는 360° 브레스) 주변 잡몹을 끌어모은 뒤 폭발 */
  private darkOrb(h: CombatHost, x: number, y: number, range: number, spin: boolean): void {
    const s = this.s;
    const key = s.textures.exists('fx-shadow-orb') ? 'fx-shadow-orb' : 'fx-void-burst';
    if (!s.textures.exists(key)) return;
    const pull = spin || ++this.bahaN % ATK_RULES.bahaPull.every === 0;
    const o = s.add.image(x, y, key).setDepth(8.3).setDisplaySize(24, 24).setTint(0x7a4dff);
    s.tweens.add({
      targets: o, displayWidth: pull ? 110 : 70, displayHeight: pull ? 110 : 70, angle: 120, duration: pull ? 260 : 180, ease: 'Cubic.Out',
      onComplete: () => {
        if (s.textures.exists('fx-void-burst')) h.fx?.pop('fx-void-burst', x, y, 40, range * (pull ? ATK_RULES.tier.darkPopPull : ATK_RULES.tier.darkPop), 220, { depth: 8.2, tint: 0xb388ff, spin: 0.6 });
        o.destroy();
      },
    });
    if (!pull) return;
    // 끌어모음: 일반 몹만 구체 쪽으로 조금 당겨짐(피해는 그대로)
    const R = ATK_RULES.bahaPull;
    for (const e of h.enemies() as Enemy[]) {
      if (!e.active || e.def.rank !== 'normal') continue;
      const d = Math.hypot(e.x - x, e.y - y);
      if (d > R.r || d < 4) continue;
      const k = Math.min(R.px, d * 0.6) / d;
      s.tweens.add({ targets: e, x: e.x + (x - e.x) * k, y: e.y + (y - e.y) * k, duration: 220, ease: 'Quad.In' });
    }
  }

  /** 옐로 번개 전이 줄기(디펜스가 실제 피해와 같이 부름) */
  arc(x1: number, y1: number, x2: number, y2: number): void {
    const s = this.s;
    const key = s.textures.exists('fx-lightning-arc') ? 'fx-lightning-arc' : null;
    if (!key) return;
    const b = s.add.image((x1 + x2) / 2, (y1 + y2) / 2, key).setDepth(8.9).setBlendMode(Phaser.BlendModes.ADD)
      .setDisplaySize(Math.hypot(x2 - x1, y2 - y1), 26).setRotation(Math.atan2(y2 - y1, x2 - x1)).setTint(0xfff27a);
    s.tweens.add({ targets: b, alpha: 0, displayHeight: 8, duration: 200, onComplete: () => b.destroy() });
  }
  /** 실바: 맞은 적 발밑에서 가시덩굴 3갈래가 솟음 */
  private vines(x: number, y: number, key: string, col: readonly number[]): void {
    const s = this.s;
    if (!s.textures.exists(key)) return;
    for (let i = 0; i < 3; i++) {
      const a = -Math.PI / 2 + (i - 1) * 0.5;
      const v = s.add.image(x + (i - 1) * 10, y + 10, key).setOrigin(0.5, 1).setRotation(a + Math.PI / 2).setTint(col[i % col.length]).setDepth(8).setDisplaySize(16, 4);
      s.tweens.add({ targets: v, displayHeight: 46, displayWidth: 20, duration: 140, ease: 'Back.Out', yoyo: true, hold: 120, onComplete: () => v.destroy() });
    }
  }

  /** 큰 적중(폭발탄 등): 돌·파편 그림 3조각이 튐 */
  private debris(x: number, y: number, col: readonly number[], n = 3): void {
    const s = this.s;
    for (let i = 0; i < n; i++) {
      const key = pickArt(s, `ch2-debris-${i + 1}`, `fx-debris-${i + 1}`); // 챕터 2 새 파편 그림(12/24)이 있으면 그것
      if (!s.textures.exists(key)) continue;
      const a = Math.random() * Math.PI * 2;
      const fx = (s as unknown as { fx?: BattleFx }).fx;
      if (fx) fx.drift(key, x, y, { depth: 8, tint: col[i % col.length], alpha: 1, w0: 18, w1: 18, tx: x + Math.cos(a) * 44, ty: y + Math.sin(a) * 44 - 16, rot1: Math.PI * 2, ms: 380 });
      else {
        const p = s.add.image(x, y, key).setDisplaySize(18, 18).setTint(col[i % col.length]).setDepth(8);
        s.tweens.add({ targets: p, x: x + Math.cos(a) * 44, y: y + Math.sin(a) * 44 - 16, angle: 360, alpha: 0, duration: 380, ease: 'Quad.Out', onComplete: () => p.destroy() });
      }
    }
  }

  // ───────── 전설 시작 모양(기획 개성 2-1절 ②) ─────────
  private marks = new Map<Enemy, { img: Phaser.GameObjects.Image; at: number; stacks?: number }>();

  /** 아케인 분열: 갈라지는 자리 바닥에 작은 마법진(적보다 아래 층) */
  splitFx(x: number, y: number, tex: string): void {
    if (tex !== 'bolt-arcane' || !this.s.textures.exists('ch2-arcane-sigil')) return;
    // 적 그림에 가려 안 보였음 → 적 위 층(짧게 지나가서 예고를 오래 가리지 않음), ADD로 밝게
    const im = this.s.add.image(x, y, 'ch2-arcane-sigil').setDepth(SIGIL.depth).setDisplaySize(SIGIL.from, SIGIL.from).setAlpha(1).setBlendMode(Phaser.BlendModes.ADD);
    this.s.tweens.add({ targets: im, displayWidth: SIGIL.to, displayHeight: SIGIL.to, angle: 70, alpha: { from: 1, to: 0 }, duration: SIGIL.ms, ease: 'Quad.Out', onComplete: () => im.destroy() });
  }

  /** 크로노 시계 표식: 엘리트 · 보스 머리 위, 중첩마다 커짐(최대 max) */
  mark(e: Enemy, stacks: number, max: number): void {
    const s = this.s;
    const clock = pickArt(s, 'fx-clock-mark', 'ch2-clock-mark');
    if (!s.textures.exists(clock)) return;
    let m = this.marks.get(e);
    if (!m) {
      m = { img: s.add.image(e.x, e.y - e.def.radius - 18, clock).setDepth(6.15).setAlpha(0.95), at: 0 };
      this.marks.set(e, m);
    }
    m.at = s.time.now;
    const px = MARK.px + MARK.per * Math.min(stacks, max);
    const grew = (m.stacks ?? -1) < stacks;
    m.stacks = stacks;
    m.img.setDisplaySize(px, px).setTint(stacks >= max ? 0xffe082 : 0xffffff);
    if (grew) {
      // 중첩이 오를 때 한 번 톡 튀어 커졌다 돌아옴
      const sx = m.img.scaleX, sy = m.img.scaleY;
      s.tweens.killTweensOf(m.img);
      m.img.setScale(sx * 1.35, sy * 1.35);
      s.tweens.add({ targets: m.img, scaleX: sx, scaleY: sy, duration: 180, ease: 'Back.Out' });
    }
  }

  /**
   * 크로노 멈춘 초침(기획 개성 8-4절 안 A): 멈춘 화살은 살짝 떨리며 금빛(PALETTE 0xe0a14a)으로 반짝, 가운데 화살 밑에 시계 표식이 째깍 돎.
   * 있는 그림(화살 그림 · ch2-clock-mark/fx-clock-mark)과 소리(sfx-chrono-tick)만. 도형은 그리지 않음.
   * 시간 대신 프레임마다 따라가서, 일시정지 · 레벨업 창 동안에는 같이 멈춤. 돌려준 함수(풀릴 때 · 판 끝)로 모두 지움.
   */
  hold(_h: CombatHost, imgs: Phaser.GameObjects.Image[]): () => void {
    const s = this.s;
    // 시계 표식은 가운데 화살에(12/24: 첫 화살이 가운데 칸으로 옮겨 감 → 순서가 아니라 자리로 고름)
    const cx = imgs.reduce((a, im) => a + im.x, 0) / imgs.length;
    const cy = imgs.reduce((a, im) => a + im.y, 0) / imgs.length;
    const mid = imgs.reduce((b, im) => (Math.hypot(im.x - cx, im.y - cy) < Math.hypot(b.x - cx, b.y - cy) ? im : b), imgs[0]);
    const clock = pickArt(s, 'fx-clock-mark', 'ch2-clock-mark');
    // 드래곤(깊이 10) 앞에 보이게: 멈춘 동안 화살 10.3 · 표식 10.2, 풀리면 원래 깊이로
    const mk = s.textures.exists(clock) ? s.add.image(mid.x, mid.y + 6, clock).setDepth(10.2).setDisplaySize(34, 34).setAlpha(0.95) : null;
    const base = imgs.map((im) => ({ im, sx: im.scaleX, sy: im.scaleY, d: im.depth }));
    // 여러 발 그림 벌림(원점 이동, bullet()의 lane)을 되돌림: 멈춘 화살은 실제 자리를 이미 옆으로 벌려 둠(BasicAttack HOLD_GAP).
    // 그대로 두면 원점이 0.075 · 0.925로 밀려 그림이 실제 자리에서 ±35px 어긋나 두 발이 겹쳐 보였음(12/24 관리자팀). 풀린 뒤에도 가운데 원점 유지
    for (const { im } of base) im.setDepth(10.3).setOrigin(0.5, 0.5);
    let t = 0;
    const tick = (_: number, dt: number) => {
      t += dt;
      const k = 0.5 + 0.5 * Math.sin(t / 55);
      for (const { im, sx, sy } of base) {
        if (!im.active) continue;
        im.setTint(Phaser.Display.Color.GetColor(255, Math.round(255 - 95 * k), Math.round(255 - 181 * k))); // 흰색 ↔ 0xe0a14a 쪽 금빛
        im.setScale(sx * (1 + 0.06 * k), sy * (1 + 0.06 * k));
        im.x += (Math.random() - 0.5) * 2.4; // 떨림(다음 프레임에 제자리로 돌아감)
      }
      if (mk && mid.active) mk.setPosition(mid.x, mid.y + 6).setRotation(Math.floor(t / 150) * (Math.PI / 6)); // 째깍째깍 한 칸씩
    };
    s.events.on('postupdate', tick);
    playSfx(s, 'sfx-chrono-tick', { vol: 1 });
    return () => {
      s.events.off('postupdate', tick);
      mk?.destroy();
      for (const { im, sx, sy, d } of base) if (im.active) im.clearTint().setScale(sx, sy).setDepth(d);
    };
  }

  destroy(): void {
    for (const m of this.marks.values()) m.img.destroy();
    this.marks.clear();
    for (const g of this.glows) g.glow.destroy();
    this.glows = [];
    for (const c of this.charge.values()) c.destroy();
    this.charge.clear();
  }
}
