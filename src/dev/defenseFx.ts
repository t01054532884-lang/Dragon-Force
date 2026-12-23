import Phaser from 'phaser';
import type { Enemy } from '../objects/Enemy';
import { DRAGONS, type DragonId } from '../data/dragons';
import { M } from '../data/stats';
import { text as ktext } from '../ui/kit';
import { COLOR, TYPE } from '../ui/theme';
import { playSfx } from '../systems/Sfx';

type Any = any; // eslint-disable-line @typescript-eslint/no-explicit-any

/**
 * 챕터 2 디펜스 타격감 2단계(관리자팀·제작자 12/20, 기획 competitor-merc-merge-defense.md 2절 "넣음", 기획 v0.4 13절 변경 5).
 * 모두 그림(2팀 public/art/fx a53396c)만 쓰고 도형 잔상은 없음. 화면을 덮는 연출은 필살기 물들임 0.6초 하나뿐.
 * - 필살기 카드: 메인 드래곤 색으로 화면 0.6초 물들임(fx-ult-veil 한 장, ADD로 옅게 — 적 외곽선이 읽히게)
 * - 연속 처치: 1.5초 안에 처치가 이어지면 "연속 ×n"(5부터 보임), 10·30·50에서 크게 튐(ui-combo-badge + fx-impact-star)
 * - 큰 피해 숫자: 줄임 표기(1.2만 / 12.3K)는 DamageNumbers.abbrev, 큰 수 뒤 ui-dmg-burst는 DamageNumbers.burstKey
 * - 보스 등장: 초상 컷 1초(그 적 그림을 크게 + 이름)
 * - 대규모·엘리트·보스 웨이브 시작: 경고 띠(줄무늬 그림)
 * - 배속 1× → 1.5× → 2× 무료 버튼(마지막 선택 기억, 게임 시간으로)
 * - 각성(웨이브 5·10 뒤): 공격력 +30%, 3번째 공격마다 드래곤별 그림 베기(초승달·소용돌이·별 섬광) 범위 피해, 드래곤마다 화면에 최대 6개
 */
export const FX2 = {
  veilMs: 600,
  veilAlpha: 0.42,
  comboGapMs: 1500,
  comboShowAt: 5,
  /** 관리자팀 12/21: 콤보 표시는 평소 작게(오른쪽 위 구석), 10·30·50에서만 잠깐 크게 */
  comboSize: 78,
  comboPopSize: 150,
  comboPops: [10, 30, 50] as number[],
  speeds: [1, 1.5, 2] as number[],
  speedKey: 'df:ch2:speed',
  portraitMs: 1000,
  /** 각성 */
  awakenAtk: 1.3,
  awakenSize: 1.6,
  awakenEvery: 3,
  awakenMax: 6,
  awakenR: 1.8 * M,
  awakenCoef: 1.2,
  /** 각성 웨이브(이 웨이브를 끝낸 뒤 = 다음 웨이브 시작에) */
  awakenWaves: [5, 10] as number[],
};

export const FX2_ART: Record<string, string> = {
  'fx-crescent-slash': 'art/fx/fx-crescent-slash.webp',
  'fx-vortex': 'art/fx/fx-vortex.webp',
  'fx-ult-veil': 'art/fx/fx-ult-veil.webp',
  'fx-impact-star': 'art/fx/fx-impact-star.webp',
  'ui-combo-badge': 'art/fx/ui-combo-badge.webp',
  'ui-dmg-burst': 'art/fx/ui-dmg-burst.webp',
};

type AwakenArt = 'fx-crescent-slash' | 'fx-vortex' | 'fx-impact-star';
/** 각성 베기 움직임 8종(기획 14-13: 드래곤마다 움직임이 달라야 함) */
export type AwakenMotion = 'sweep' | 'cross' | 'drop' | 'spin' | 'rise' | 'burst' | 'trio' | 'dash';
const C: AwakenArt = 'fx-crescent-slash';
const V: AwakenArt = 'fx-vortex';
const S: AwakenArt = 'fx-impact-star';
/** 24마리에 (그림, 움직임) 24쌍을 하나씩, 겹치지 않게 */
export const AWAKEN_STYLE: Record<DragonId, { art: AwakenArt; motion: AwakenMotion }> = {
  red: { art: C, motion: 'sweep' }, crimson: { art: C, motion: 'cross' }, steel: { art: C, motion: 'dash' }, sand: { art: C, motion: 'drop' },
  howl: { art: C, motion: 'trio' }, black: { art: C, motion: 'spin' }, white: { art: C, motion: 'rise' }, gears: { art: C, motion: 'burst' },
  yellow: { art: V, motion: 'spin' }, wind: { art: V, motion: 'sweep' }, water: { art: V, motion: 'rise' }, blue: { art: V, motion: 'drop' },
  void: { art: V, motion: 'burst' }, chrono: { art: V, motion: 'trio' }, mirror: { art: V, motion: 'dash' }, bloom: { art: V, motion: 'cross' },
  bahamut: { art: S, motion: 'burst' }, arcane: { art: S, motion: 'trio' }, stone: { art: S, motion: 'drop' }, forge: { art: S, motion: 'rise' },
  crystal: { art: S, motion: 'cross' }, aurora: { art: S, motion: 'sweep' }, silva: { art: S, motion: 'spin' }, green: { art: S, motion: 'dash' },
};

export function awakenArt(id: DragonId): AwakenArt {
  return AWAKEN_STYLE[id]?.art ?? S;
}

interface AwakenSlot {
  id: DragonId;
  fires: number;
  live: number;
  /** 각성 그림 피해(드래곤 공격력 × 계수) */
  hit: (e: Enemy, amount: number) => void;
  attack: () => number;
}

export class DefenseFx {
  speed = 1;
  private combo = 0;
  private comboLeft = 0;
  private comboUi?: { badge: Phaser.GameObjects.Image; label: Phaser.GameObjects.Text; num: Phaser.GameObjects.Text };
  private speedUi?: { bg: Phaser.GameObjects.Image; label: Phaser.GameObjects.Text };
  private veil?: Phaser.GameObjects.Image;
  /** 물들임 남은 시간(실제 시간: 필살기 조준 중 트윈이 느려져도 0.6초) */
  private veilT = 0;
  private awakened = new Map<number, AwakenSlot>();
  /** 측정용 */
  readonly stat = { veils: 0, comboMax: 0, portraits: 0, bands: 0, awaken: 0, awakenFx: 0 };

  constructor(private s: Any, private bot: boolean) {}

  static preload(scene: Phaser.Scene, extra: string[]): void {
    for (const [k, file] of Object.entries(FX2_ART)) {
      if (scene.textures.exists(k)) continue;
      scene.load.image(k, file);
      extra.push(k);
    }
  }

  setup(onSpeed: (k: number) => void): void {
    const s = this.s as Phaser.Scene;
    const D = 40;
    // 콤보: 오른쪽 위(방어선·웨이브 표시와 안 겹침), 처음엔 숨김
    const cx = 640;
    const cy = 214;
    const badge = s.add.image(cx, cy, s.textures.exists('ui-combo-badge') ? 'ui-combo-badge' : '__WHITE').setScrollFactor(0).setDepth(D).setDisplaySize(FX2.comboSize, FX2.comboSize).setVisible(false);
    const label = ktext(s, cx, cy - 14, '연속', 15, COLOR.gold, true, true).setOrigin(0.5).setScrollFactor(0).setDepth(D + 1).setVisible(false);
    const num = ktext(s, cx, cy + 6, '', 24, 0xffffff, true, true).setOrigin(0.5).setScrollFactor(0).setDepth(D + 1).setVisible(false);
    this.comboUi = { badge, label, num };
    // 배속 버튼: 일시정지 옆(12/21 제작자 피드백)
    if (!this.bot) {
      try {
        const v = Number(localStorage.getItem(FX2.speedKey));
        if (FX2.speeds.includes(v)) this.speed = v;
      } catch {
        /* 저장소 없음 */
      }
    }
    const bx = 578;
    const by = 140;
    const bg = s.add.image(bx, by, s.textures.exists('ui-bar-frame') ? 'ui-bar-frame' : '__WHITE').setDisplaySize(104, 52).setScrollFactor(0).setDepth(D).setTint(0xffd08a).setInteractive({ useHandCursor: true });
    const lab = ktext(s, bx, by, '', 26, COLOR.text, true, true).setOrigin(0.5).setScrollFactor(0).setDepth(D + 1);
    this.speedUi = { bg, label: lab };
    const show = () => lab.setText(`×${this.speed}`);
    show();
    bg.on('pointerdown', (_p: unknown, _x: number, _y: number, ev?: { stopPropagation?: () => void }) => {
      ev?.stopPropagation?.();
      const i = FX2.speeds.indexOf(this.speed);
      this.speed = FX2.speeds[(i + 1) % FX2.speeds.length];
      try {
        localStorage.setItem(FX2.speedKey, String(this.speed));
      } catch {
        /* 저장소 없음 */
      }
      show();
      s.tweens.add({ targets: lab, scale: { from: 1.3, to: 1 }, duration: 160 });
      onSpeed(this.speed);
    });
    onSpeed(this.speed);
  }

  // ───────── 필살기 물들임 ─────────
  ultVeil(id: DragonId): void {
    const s = this.s as Phaser.Scene;
    if (!s.textures.exists('fx-ult-veil')) return;
    const H = s.scale.height;
    const color = DRAGONS[id].color;
    // 늘 한 장만(겹쳐 쓰면 이어서 다시 시작)
    if (!this.veil) this.veil = s.add.image(360, H / 2, 'fx-ult-veil').setScrollFactor(0).setDepth(30).setBlendMode(Phaser.BlendModes.ADD);
    this.veil.setDisplaySize(720, H).setTint(color).setAlpha(0).setVisible(true);
    this.veilT = FX2.veilMs;
    this.stat.veils++;
  }

  /** 보스 막대(y 176~215, 오른쪽 끝 "1페이즈")가 떠 있는 동안 연속 배지를 아래로(관리자팀 12/22: 배지가 페이즈 글자를 가림). 크게 튀어도(150px) 막대에 안 닿게 76px */
  setComboLow(low: boolean): void {
    const u = this.comboUi;
    if (!u || this.comboLow === low) return;
    this.comboLow = low;
    const cy = 214 + (low ? 76 : 0);
    u.badge.setY(cy);
    u.label.setY(cy - 14);
    u.num.setY(cy + 6);
  }
  private comboLow = false;

  // ───────── 연속 처치 ─────────
  private comboDirty = false;
  private flushCombo(): void {
    this.comboDirty = false;
    const u = this.comboUi;
    if (u?.num.active) u.num.setText(`×${this.combo}`);
  }
  onKill(): void {
    this.combo++;
    this.comboLeft = FX2.comboGapMs;
    this.stat.comboMax = Math.max(this.stat.comboMax, this.combo);
    const u = this.comboUi;
    if (!u || this.combo < FX2.comboShowAt) return;
    const s = this.s as Phaser.Scene;
    if (!u.badge.visible) for (const o of [u.badge, u.label, u.num]) o.setVisible(true).setAlpha(1);
    // ch2-perf2(12/24): 한 프레임에 여러 마리를 잡으면 마리마다 글자를 다시 그려 GPU에 올리던 것 → 그리기 직전에 한 번만(보이는 숫자는 같음)
    if (!this.comboDirty) {
      this.comboDirty = true;
      s.events.once(Phaser.Scenes.Events.PRE_RENDER, this.flushCombo, this);
    }
    if (FX2.comboPops.includes(this.combo)) {
      s.tweens.killTweensOf([u.badge, u.num]);
      u.badge.setDisplaySize(FX2.comboSize, FX2.comboSize);
      const k = u.badge.scale;
      const big = FX2.comboPopSize / FX2.comboSize;
      s.tweens.add({ targets: u.badge, scale: { from: k * big, to: k }, duration: 900, ease: 'Cubic.In' });
      s.tweens.add({ targets: u.num, scale: { from: big, to: 1 }, duration: 900, ease: 'Cubic.In' });
      if (s.textures.exists('fx-impact-star')) {
        const star = s.add.image(u.badge.x, u.badge.y, 'fx-impact-star').setScrollFactor(0).setDepth(39).setTint(0xffd34d).setBlendMode(Phaser.BlendModes.ADD).setDisplaySize(90, 90);
        const ks = star.scale;
        s.tweens.add({ targets: star, scale: ks * 2.4, alpha: 0, duration: 420, ease: 'Cubic.Out', onComplete: () => star.destroy() });
      }
      playSfx(s, 'sfx-crit', { pitch: 1 + FX2.comboPops.indexOf(this.combo) * 0.15 });
    }
  }

  // ───────── 보스 초상 컷 ─────────
  portrait(e: Enemy, name: string): void {
    const s = this.s as Phaser.Scene;
    // 그림 스킨(art-e-*)이 있으면 그것, 없으면 몸 텍스처
    const key = ((e as Any).skin?.texture?.key as string | undefined) ?? e.texture?.key;
    if (!key || !s.textures.exists(key)) return;
    const H = s.scale.height;
    const y = H * 0.52; // 등장 문구(y 420) 아래
    const band = s.add.tileSprite(360, y, 720, 190, s.textures.exists('fx-warn-stripe') ? 'fx-warn-stripe' : '__WHITE').setScrollFactor(0).setDepth(45).setTint(0x5a0000).setAlpha(0);
    const veil = s.textures.exists('fx-ult-veil') ? s.add.image(360, y, 'fx-ult-veil').setDisplaySize(720, 210).setTint(0xff1f1f).setScrollFactor(0).setDepth(45).setAlpha(0) : null;
    const img = s.add.image(-200, y, key).setScrollFactor(0).setDepth(46);
    img.setDisplaySize(240, (240 * img.height) / img.width);
    const t = ktext(s, 760, y + 70, name, 34, 0xffffff, true, true).setOrigin(0.5).setScrollFactor(0).setDepth(47);
    const objs = [band, img, t, ...(veil ? [veil] : [])];
    s.tweens.add({ targets: [band, ...(veil ? [veil] : [])], alpha: 0.85, duration: 140 });
    s.tweens.add({ targets: img, x: 240, duration: 220, ease: 'Cubic.Out' });
    s.tweens.add({ targets: t, x: 470, duration: 260, ease: 'Cubic.Out' });
    s.time.delayedCall(FX2.portraitMs - 220, () => {
      s.tweens.add({ targets: objs, alpha: 0, duration: 220, onComplete: () => objs.forEach((o) => o.destroy()) });
    });
    this.stat.portraits++;
  }

  // ───────── 웨이브 경고 띠 ─────────
  warnBand(msg: string, boss: boolean): void {
    const s = this.s as Phaser.Scene & Any;
    if (!s.textures.exists('fx-warn-stripe')) {
      const t = s.textures.createCanvas('fx-warn-stripe', 48, 24);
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
    // 12/22 관리자팀(도형 정리): 딱딱한 18px 줄무늬 → 위아래가 흐린 빛 띠 + 그 안의 흐린 빗금(ch2-warn-band)
    if (!s.textures.exists('ch2-warn-band')) {
      const t = s.textures.createCanvas('ch2-warn-band', 48, 40);
      if (t) {
        const ctx = t.getContext();
        const glow = ctx.createLinearGradient(0, 0, 0, 40);
        glow.addColorStop(0, 'rgba(255,255,255,0)');
        glow.addColorStop(0.5, 'rgba(255,255,255,0.35)');
        glow.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, 48, 40);
        ctx.fillStyle = 'rgba(255,255,255,0.9)';
        for (let x = -24; x < 72; x += 24) {
          ctx.beginPath();
          ctx.moveTo(x, 30);
          ctx.lineTo(x + 10, 30);
          ctx.lineTo(x + 20, 10);
          ctx.lineTo(x + 10, 10);
          ctx.closePath();
          ctx.fill();
        }
        // 빗금 위아래 끝도 흐리게
        ctx.globalCompositeOperation = 'destination-in';
        const fade = ctx.createLinearGradient(0, 0, 0, 40);
        fade.addColorStop(0, 'rgba(0,0,0,0)');
        fade.addColorStop(0.3, 'rgba(0,0,0,1)');
        fade.addColorStop(0.7, 'rgba(0,0,0,1)');
        fade.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = fade;
        ctx.fillRect(0, 0, 48, 40);
        t.refresh();
      }
    }
    const tint = boss ? 0xff1f1f : 0xff9800;
    const y = 300;
    const bands = [y - 44, y + 44].map((by, i) => s.add.tileSprite(360, by, 720, 40, 'ch2-warn-band').setTint(tint).setAlpha(0).setScrollFactor(0).setDepth(44).setTilePosition(i * 12, 0).setBlendMode(Phaser.BlendModes.ADD));
    const t = ktext(s, 360, y, msg, 40, boss ? 0xff5252 : 0xffb74d, true, true).setOrigin(0.5).setScrollFactor(0).setDepth(44).setAlpha(0);
    const all = [...bands, t];
    s.tweens.add({ targets: all, alpha: 1, duration: 160 });
    s.tweens.add({ targets: bands, tilePositionX: '+=96', duration: 1600 });
    s.time.delayedCall(1500, () => s.tweens.add({ targets: all, alpha: 0, duration: 300, onComplete: () => all.forEach((o) => o.destroy()) }));
    playSfx(s, 'sfx-warn');
    this.stat.bands++;
  }

  // ───────── 각성 ─────────
  awaken(idx: number, slot: Omit<AwakenSlot, 'fires' | 'live'>): void {
    if (this.awakened.has(idx)) return;
    this.awakened.set(idx, { ...slot, fires: 0, live: 0 });
    this.stat.awaken++;
  }

  isAwakened(idx: number): boolean {
    return this.awakened.has(idx);
  }

  /** 각성한 드래곤이 기본 공격을 쏠 때: 3번째마다 앞쪽 가장 가까운 적 자리에 그림 베기 + 범위 피해 */
  onFire(idx: number, x: number, y: number, angle: number): void {
    const a = this.awakened.get(idx);
    if (!a || ++a.fires % FX2.awakenEvery !== 0 || a.live >= FX2.awakenMax) return;
    const s = this.s as Phaser.Scene & Any;
    const key = awakenArt(a.id);
    if (!s.textures.exists(key)) return;
    // 목표: 쏜 방향으로 가장 가까운 적(없으면 앞 4m)
    let tgt: Enemy | null = null;
    let best = Infinity;
    for (const e of s.enemies.getChildren() as Enemy[]) {
      if (!e.active) continue;
      const d = Math.hypot(e.x - x, e.y - y);
      if (d < best) {
        best = d;
        tgt = e;
      }
    }
    const tx = tgt ? tgt.x : x + Math.cos(angle) * 4 * M;
    const ty = tgt ? tgt.y : y + Math.sin(angle) * 4 * M;
    const r = FX2.awakenR * FX2.awakenSize;
    a.live++;
    this.stat.awakenFx++;
    this.playAwaken(a.id, key, x, y, tx, ty, r, () => a.live--);
    const amt = a.attack() * FX2.awakenCoef;
    for (const e of [...(s.enemies.getChildren() as Enemy[])]) {
      if (e.active && Math.hypot(e.x - tx, e.y - ty) <= r + e.def.radius) a.hit(e, amt);
    }
  }

  /** 각성 베기 그림 움직임(드래곤별 AWAKEN_STYLE). 흰 그림에 드래곤 밝은 색, 일반 블렌드. 끝나면 done 한 번 */
  private playAwaken(id: DragonId, key: AwakenArt, fx: number, fy: number, tx: number, ty: number, r: number, done: () => void): void {
    const s = this.s as Phaser.Scene;
    const tint = DRAGONS[id].accent;
    const ang = Math.atan2(ty - fy, tx - fx);
    const crescent = key === 'fx-crescent-slash';
    const mk = (x: number, y: number, size = 1): Phaser.GameObjects.Image => {
      const im = s.add.image(x, y, key).setDepth(8.5).setTint(tint);
      if (crescent) im.setDisplaySize(r * 2.2 * size, r * 1.1 * size);
      else im.setDisplaySize(r * 2 * size, r * 2 * size);
      return im;
    };
    let left = 0;
    const fin = (im: Phaser.GameObjects.Image) => {
      im.destroy();
      if (--left === 0) done();
    };
    const motion = AWAKEN_STYLE[id]?.motion ?? 'burst';
    if (motion === 'sweep') {
      // 크게 휘두름: 120°를 쓸고 지나감
      const im = mk(tx, ty).setRotation(ang + Math.PI / 2 - 1.05);
      left = 1;
      s.tweens.add({ targets: im, rotation: ang + Math.PI / 2 + 1.05, alpha: { from: 1, to: 0 }, duration: 320, ease: 'Quad.Out', onComplete: () => fin(im) });
    } else if (motion === 'cross') {
      // X자로 두 번 교차
      left = 2;
      [-0.8, 0.8].forEach((d, i) => {
        const im = mk(tx, ty, 0.9).setRotation(ang + Math.PI / 2 + d).setAlpha(0);
        const k = im.scaleX;
        s.tweens.add({ targets: im, alpha: { from: 1, to: 0 }, scaleX: { from: k * 0.4, to: k * 1.15 }, duration: 300, delay: i * 90, ease: 'Cubic.Out', onComplete: () => fin(im) });
      });
    } else if (motion === 'drop') {
      // 위에서 떨어져 내리찍고 납작해짐
      const im = mk(tx, ty - 3 * M).setRotation(crescent ? Math.PI : 0);
      const ky = im.scaleY;
      const kx = im.scaleX;
      left = 1;
      s.tweens.add({ targets: im, y: ty, duration: 160, ease: 'Quad.In', onComplete: () => s.tweens.add({ targets: im, scaleY: ky * 0.4, scaleX: kx * 1.3, alpha: 0, duration: 220, onComplete: () => fin(im) }) });
    } else if (motion === 'spin') {
      // 제자리에서 두 바퀴 돌며 안으로 빨려듦
      const im = mk(tx, ty, 1.1);
      const k = im.scale;
      left = 1;
      s.tweens.add({ targets: im, rotation: Math.PI * 4, scale: k * 0.3, alpha: { from: 1, to: 0.2 }, duration: 420, ease: 'Sine.In', onComplete: () => fin(im) });
    } else if (motion === 'rise') {
      // 아래에서 솟구쳐 위로 길게 늘어남
      const im = mk(tx, ty + 1.2 * M).setOrigin(0.5, 1).setRotation(crescent ? -Math.PI / 2 : 0);
      const ky = im.scaleY;
      im.setScale(im.scaleX, ky * 0.2);
      left = 1;
      s.tweens.add({ targets: im, scaleY: ky * 1.4, y: ty, alpha: { from: 1, to: 0 }, duration: 360, ease: 'Back.Out', onComplete: () => fin(im) });
    } else if (motion === 'trio') {
      // 세 갈래로 차례차례 작게 터짐
      left = 3;
      for (let i = 0; i < 3; i++) {
        const a2 = ang + (i * Math.PI * 2) / 3;
        const im = mk(tx + Math.cos(a2) * r * 0.55, ty + Math.sin(a2) * r * 0.55, 0.6).setRotation(a2 + Math.PI / 2).setAlpha(0);
        const k = im.scale;
        s.tweens.add({ targets: im, alpha: { from: 1, to: 0 }, scale: { from: k * 0.5, to: k * 1.2 }, duration: 260, delay: i * 80, ease: 'Cubic.Out', onComplete: () => fin(im) });
      }
    } else if (motion === 'dash') {
      // 드래곤 자리에서 목표까지 일직선으로 날아가 꽂힘
      const im = mk(fx, fy, 0.8).setRotation(crescent ? ang + Math.PI / 2 : ang);
      left = 1;
      s.tweens.add({ targets: im, x: tx, y: ty, duration: 150, ease: 'Quad.In', onComplete: () => s.tweens.add({ targets: im, scale: im.scale * 1.5, alpha: 0, duration: 180, onComplete: () => fin(im) }) });
    } else {
      // burst: 한순간 크게 번쩍 터짐
      const im = mk(tx, ty, 0.5);
      const k = im.scale;
      left = 1;
      s.tweens.add({ targets: im, scale: k * 2.6, alpha: { from: 1, to: 0 }, duration: 240, ease: 'Expo.Out', onComplete: () => fin(im) });
    }
  }

  /** 판이 끝나면 콤보·물들임·배속 버튼을 숨김(결과 화면 위에 남지 않게) */
  end(): void {
    this.combo = 0;
    this.comboLeft = 0;
    this.veilT = 0;
    this.veil?.setVisible(false);
    const u = this.comboUi;
    if (u) for (const o of [u.badge, u.label, u.num]) o.setVisible(false);
    if (this.speedUi) for (const o of [this.speedUi.bg, this.speedUi.label]) o.setVisible(false).disableInteractive();
  }

  /** 실제 시간(필살기 조준·카드 고르기 중에도) */
  real(dt: number): void {
    if (this.veilT > 0 && this.veil) {
      this.veilT -= dt;
      // 0.15초 들어오고 0.2초 머물고 0.25초 빠짐
      const t = FX2.veilMs - this.veilT;
      const a = t < 150 ? t / 150 : t < 350 ? 1 : Math.max(0, 1 - (t - 350) / 250);
      this.veil.setAlpha(FX2.veilAlpha * a);
      if (this.veilT <= 0) this.veil.setVisible(false);
    }
  }

  update(dt: number): void {
    if (this.comboLeft > 0 && (this.comboLeft -= dt) <= 0) {
      this.combo = 0;
      const u = this.comboUi;
      if (u?.badge.visible) {
        const s = this.s as Phaser.Scene;
        s.tweens.add({ targets: [u.badge, u.label, u.num], alpha: 0, duration: 220, onComplete: () => [u.badge, u.label, u.num].forEach((o) => o.setVisible(false)) });
      }
    }
  }
}
