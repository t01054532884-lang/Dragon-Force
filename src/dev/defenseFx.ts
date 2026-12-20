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

/** 드래곤별 각성 그림(필살기 개성 규칙처럼 모양이 다르게): 불·근접 = 초승달, 번개·바람·물 = 소용돌이, 나머지 = 별 섬광 */
export function awakenArt(id: DragonId): 'fx-crescent-slash' | 'fx-vortex' | 'fx-impact-star' {
  if (id === 'red' || id === 'crimson') return 'fx-crescent-slash';
  if (id === 'yellow') return 'fx-vortex';
  if (id === 'bahamut') return 'fx-impact-star';
  const el = DRAGONS[id].element as string;
  if (el === 'fire') return 'fx-crescent-slash';
  if (el === 'lightning' || el === 'wind' || el === 'water' || el === 'ice') return 'fx-vortex';
  return 'fx-impact-star';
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
    const cx = 626;
    const cy = 320;
    const badge = s.add.image(cx, cy, s.textures.exists('ui-combo-badge') ? 'ui-combo-badge' : '__WHITE').setScrollFactor(0).setDepth(D).setDisplaySize(150, 150).setVisible(false);
    const label = ktext(s, cx, cy - 26, '연속', TYPE.caption, COLOR.gold, true, true).setOrigin(0.5).setScrollFactor(0).setDepth(D + 1).setVisible(false);
    const num = ktext(s, cx, cy + 10, '', 44, 0xffffff, true, true).setOrigin(0.5).setScrollFactor(0).setDepth(D + 1).setVisible(false);
    this.comboUi = { badge, label, num };
    // 배속 버튼: 왼쪽 위
    if (!this.bot) {
      try {
        const v = Number(localStorage.getItem(FX2.speedKey));
        if (FX2.speeds.includes(v)) this.speed = v;
      } catch {
        /* 저장소 없음 */
      }
    }
    const bx = 66;
    const by = 236;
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

  // ───────── 연속 처치 ─────────
  onKill(): void {
    this.combo++;
    this.comboLeft = FX2.comboGapMs;
    this.stat.comboMax = Math.max(this.stat.comboMax, this.combo);
    const u = this.comboUi;
    if (!u || this.combo < FX2.comboShowAt) return;
    const s = this.s as Phaser.Scene;
    if (!u.badge.visible) for (const o of [u.badge, u.label, u.num]) o.setVisible(true).setAlpha(1);
    u.num.setText(`×${this.combo}`);
    if (FX2.comboPops.includes(this.combo)) {
      s.tweens.killTweensOf(u.badge);
      u.badge.setDisplaySize(150, 150);
      const k = u.badge.scale;
      s.tweens.add({ targets: u.badge, scale: { from: k * 1.5, to: k }, duration: 260, ease: 'Back.Out' });
      if (s.textures.exists('fx-impact-star')) {
        const star = s.add.image(u.badge.x, u.badge.y, 'fx-impact-star').setScrollFactor(0).setDepth(39).setTint(0xffd34d).setBlendMode(Phaser.BlendModes.ADD).setDisplaySize(120, 120);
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
    const tint = boss ? 0xff1f1f : 0xff9800;
    const y = 300;
    const bands = [y - 40, y + 40].map((by, i) => s.add.tileSprite(360, by, 720, 18, 'fx-warn-stripe').setTint(tint).setAlpha(0).setScrollFactor(0).setDepth(44).setTilePosition(i * 12, 0));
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
    // 흰 그림에 드래곤 밝은 색을 입혀 일반 블렌드로(불꽃 위에서도 모양이 보이게)
    const im = s.add.image(tx, ty, key).setDepth(8.5).setTint(DRAGONS[a.id].accent);
    const ang = Math.atan2(ty - y, tx - x);
    if (key === 'fx-crescent-slash') im.setRotation(ang + Math.PI / 2).setDisplaySize(r * 2.2, r * 1.1);
    else im.setDisplaySize(r * 2, r * 2);
    const k0 = im.scaleX;
    const k1 = im.scaleY;
    a.live++;
    this.stat.awakenFx++;
    const spin = key === 'fx-vortex' ? Math.PI : 0;
    s.tweens.add({
      targets: im,
      scaleX: { from: k0 * 0.55, to: k0 * 1.1 },
      scaleY: { from: k1 * 0.55, to: k1 * 1.1 },
      rotation: im.rotation + spin,
      alpha: { from: 1, to: 0 },
      duration: 380,
      ease: 'Cubic.Out',
      onComplete: () => {
        im.destroy();
        a.live--;
      },
    });
    const amt = a.attack() * FX2.awakenCoef;
    for (const e of [...(s.enemies.getChildren() as Enemy[])]) {
      if (e.active && Math.hypot(e.x - tx, e.y - ty) <= r + e.def.radius) a.hit(e, amt);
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
