import Phaser from 'phaser';
import { playSfx } from '../systems/Sfx';
import { matRibbon } from './material';
import { text } from './kit';
import { COLOR } from './theme';

/**
 * 강화 성공 연출(기획팀 UI 개선안 v2 1-3절, 관리자팀 결정 12/21 — 개발 2팀). 드래곤 레벨업 · 승급 · 해금 끝 배너, 장비 강화가 같이 쓴다.
 * 0~0.15초 어둡게 60% → 0.15~0.45초 대상이 가운데에서 0 → 1.15 → 1.0(받침대 · 장비는 등급 오라)
 * → 0.45초 번쩍(fx-impact-star, 80ms) + 빛줄기(fx-unlock-rays) 회전 → 불꽃 · 파편 그림 12~20조각
 * → 0.5~1.0초 숫자 롤업("120 ▶ 126", 다음 값 초록) → 0.7초 성공 배너. 도형 번쩍 없음(그림만).
 * - 탭하면 바로 끝. 같은 대상을 5초 안에 다시 하면 0.5초 짧은 판(번쩍 + 롤업 + 배너).
 * - 등급은 파편 수 · 빛줄기 색(tint)만 다름. 파티클 60개 이하, 끝나면 만든 것 모두 지움.
 */
export type FxRarity = 'starter' | 'common' | 'rare' | 'epic' | 'legendary' | 'mythic';
export interface FxRow {
  icon?: string;
  label: string;
  from: number;
  to: number;
  fmt?: (n: number) => string;
}
export interface UpgradeFxOpts {
  kind: 'level' | 'star' | 'unlock' | 'equip';
  /** 대상 그림(드래곤 초상 · 장비 아이콘) */
  art?: string;
  rarity: FxRarity;
  /** 배너 글자: "레벨 업!" · "승급! ★4" · "해금!" · "+3 강화 성공!" */
  title: string;
  rows?: FxRow[];
  /** 승급: 지금 별 수(새 별 하나가 날아와 박힘) */
  stars?: number;
  /** 같은 대상 판단(연속 강화 짧은 판) */
  key: string;
  onDone?: () => void;
  /** 강화 무대(반영안 4절): 무대 위 그림이 주인공 — 연출이 그 자리에서 터지고, 따로 그림을 띄우지 않으며, 무대 그림을 한 번 튕긴다 */
  stage?: { x: number; y: number; hero?: Phaser.GameObjects.GameObject | null };
}

/** 연출 · 새 설명 화면이 쓰는 그림(메뉴 장면 preload에서 preloadUi2) */
export const UI2_ART: Record<string, string> = {
  'fx-impact-star': 'art/fx/fx-impact-star.webp',
  'fx-unlock-rays': 'art/fx/fx-unlock-rays.webp',
  'shot-gold': 'art/fx/shot-gold.webp',
  ...Object.fromEntries([1, 2, 3, 4].map((i) => [`fx-debris-${i}`, `art/fx/fx-debris-${i}.webp`])),
  'ch2-evo-spark-1': 'art/ch2/evo/ch2-evo-spark-1.webp',
  'ch2-evo-spark-2': 'art/ch2/evo/ch2-evo-spark-2.webp',
  'ch2-card-lock': 'art/ch2/evo/ch2-card-lock.webp',
  'ch2-form-pedestal-main': 'art/ch2/form/ch2-form-pedestal-main.webp',
  'ch2-form-deploy': 'art/ch2/form/ch2-form-deploy.webp',
  ...Object.fromEntries(['aoe', 'single', 'break', 'control'].map((k) => [`ch2-role-${k}`, `art/ch2/form/ch2-role-${k}.webp`])),
  ...Object.fromEntries(['attack', 'hp', 'speed', 'crit', 'cooldown', 'skill'].map((k) => [`stat-${k}`, `art/ui2/stat-${k}.webp`])),
  'ui-fire-arrow': 'art/ui2/ui-fire-arrow.webp',
  'ui-row-plate': 'art/ui2/ui-row-plate.webp',
};
export function preloadUi2(scene: Phaser.Scene): void {
  for (const [k, f] of Object.entries(UI2_ART)) if (!scene.textures.exists(k)) scene.load.image(k, f);
}

const RARITY_TINT: Record<FxRarity, number> = { starter: 0xfff1c2, common: 0xfff1c2, rare: 0x6ec8ff, epic: 0xc68cff, legendary: 0xffc93c, mythic: 0x7fe3ff }; // 신화 = MYTHIC_COLOR.to(하늘빛 다이아)
const PARTS: Record<FxRarity, number> = { starter: 12, common: 12, rare: 14, epic: 17, legendary: 20, mythic: 24 };
export const UPGRADE_FX = { dim: 0.6, popMs: 300, flashAt: 450, flashMs: 80, rollAt: 500, rollMs: 500, bannerAt: 700, holdMs: 1700, shortMs: 500, repeatWindowMs: 5000, maxParticles: 60 };

let last: { key: string; at: number } | null = null;

/** 강화 성공 연출 하나. 반환 = 바로 끝내기 */
export function upgradeFx(scene: Phaser.Scene, o: UpgradeFxOpts): () => void {
  const now = performance.now();
  const short = !!last && last.key === o.key && now - last.at < UPGRADE_FX.repeatWindowMs;
  last = { key: o.key, at: now };
  const cam = scene.cameras.main;
  const cx = o.stage?.x ?? cam.width / 2;
  const cy = o.stage?.y ?? cam.height / 2 - 90;
  const D = 2000;
  const objs: Phaser.GameObjects.GameObject[] = [];
  const timers: Phaser.Time.TimerEvent[] = [];
  let parts = 0;
  let ended = false;
  const add = <T extends Phaser.GameObjects.GameObject>(g: T, depth = 0): T => {
    const a = g as unknown as Phaser.GameObjects.Components.ScrollFactor & Phaser.GameObjects.Components.Depth;
    a.setScrollFactor?.(0);
    a.setDepth?.(D + depth);
    objs.push(g);
    return g;
  };
  const at = (ms: number, fn: () => void) => timers.push(scene.time.delayedCall(ms, () => !ended && fn()));
  const has = (k: string) => scene.textures.exists(k);
  const tint = RARITY_TINT[o.rarity];

  const rolls: Phaser.Tweens.Tween[] = []; // 숫자 롤업(게임 오브젝트가 아닌 값을 움직임) — 끝낼 때 따로 멈춤
  const end = () => {
    if (ended) return;
    ended = true;
    timers.forEach((t) => t.remove(false));
    rolls.forEach((t) => t.remove());
    for (const g of objs) {
      scene.tweens.killTweensOf(g);
      g.destroy();
    }
    objs.length = 0;
    scene.events.off('shutdown', end);
    o.onDone?.();
  };
  scene.events.once('shutdown', end);

  // 어둡게 + 탭하면 건너뜀
  const dim = add(scene.add.rectangle(cam.width / 2, cam.height / 2, cam.width * 2, cam.height * 2, 0x05030a, 0).setInteractive(), 0);
  dim.on('pointerdown', end);
  const dimA = (short ? UPGRADE_FX.dim * 0.5 : UPGRADE_FX.dim) * (o.stage ? 0.45 : 1); // 무대: 무대 그림이 보이게 옅게
  scene.tweens.add({ targets: dim, fillAlpha: dimA, duration: short ? 80 : 150 });

  // 소리
  playSfx(scene, o.kind === 'level' ? 'sfx-levelup' : o.kind === 'unlock' ? 'sfx-dragon-unlock' : 'sfx-upgrade');
  if (o.kind === 'level') playSfx(scene, 'sfx-upgrade', { vol: 0.6 });

  const T = short ? UPGRADE_FX.shortMs / UPGRADE_FX.holdMs : 1; // 짧은 판은 시간을 줄임
  const flashAt = short ? 0 : UPGRADE_FX.flashAt;

  // 대상 + 받침대(짧은 판은 대상 없이)
  let target: Phaser.GameObjects.Image | null = null;
  if (!short && o.art && has(o.art) && !o.stage) {
    if (o.kind === 'equip') {
      const aura = o.rarity === 'common' || o.rarity === 'starter' ? null : `aura-equip-${o.rarity}`;
      if (aura && has(aura)) {
        const a = add(scene.add.image(cx, cy, aura).setDisplaySize(340, 340).setAlpha(0), 1);
        scene.tweens.add({ targets: a, alpha: 0.9, duration: 300, delay: 150 });
        scene.tweens.add({ targets: a, angle: 120, duration: 2400 });
      }
    } else if (has('ch2-form-pedestal-main')) {
      const ped = add(scene.add.image(cx, cy + 112, 'ch2-form-pedestal-main').setAlpha(0), 1);
      ped.setScale(240 / ped.width);
      scene.tweens.add({ targets: ped, alpha: 1, duration: 200, delay: 150 });
    }
    target = add(scene.add.image(cx, cy, o.art), 3);
    const size = o.kind === 'equip' ? 170 : 210;
    const base = size / Math.max(target.width, target.height);
    target.setScale(0);
    scene.tweens.chain({
      targets: target,
      tweens: [
        { scale: base * 1.15, duration: UPGRADE_FX.popMs * 0.65, delay: 150, ease: 'Back.Out' },
        { scale: base, duration: UPGRADE_FX.popMs * 0.35, ease: 'Quad.Out' },
      ],
    });
  }

  // 무대 그림이 대상 자리를 차지(글자·배너 간격은 그림이 있을 때와 같게)
  const hasTarget = !!target || !!o.stage;
  // 번쩍 + 빛줄기
  at(flashAt, () => {
    const hero = o.stage?.hero as (Phaser.GameObjects.Image & { active: boolean }) | null | undefined;
    if (hero?.active) scene.tweens.add({ targets: hero, scaleX: hero.scaleX * 1.18, scaleY: hero.scaleY * 1.18, duration: 120, yoyo: true, ease: 'Quad.Out' });
    if (has('fx-unlock-rays')) {
      const rays = add(scene.add.image(cx, cy, 'fx-unlock-rays').setTint(tint).setBlendMode(Phaser.BlendModes.ADD).setAlpha(0), 2);
      rays.setDisplaySize(short ? 300 : 440, short ? 300 : 440);
      scene.tweens.add({ targets: rays, alpha: o.rarity === 'common' || o.rarity === 'starter' ? 0.45 : 0.75, duration: 120 });
      scene.tweens.add({ targets: rays, angle: 90, duration: 1800 * T + 400 });
    }
    if (has('fx-impact-star')) {
      const fl = add(scene.add.image(cx, cy, 'fx-impact-star').setBlendMode(Phaser.BlendModes.ADD).setDisplaySize(120, 120), 4);
      scene.tweens.add({ targets: fl, displayWidth: 380, displayHeight: 380, alpha: 0, duration: UPGRADE_FX.flashMs + 60, ease: 'Quad.Out' });
    }
    if (short) return;
    // 불꽃 · 파편 그림
    const keys = ['ch2-evo-spark-1', 'ch2-evo-spark-2', 'fx-debris-1', 'fx-debris-2', 'fx-debris-3', 'fx-debris-4', 'shot-gold'].filter(has);
    if (!keys.length) return;
    const n = Math.min(PARTS[o.rarity], UPGRADE_FX.maxParticles);
    for (let i = 0; i < n && parts < UPGRADE_FX.maxParticles; i++, parts++) {
      const k = keys[i % keys.length];
      const spark = k.startsWith('ch2-evo-spark') || k === 'shot-gold';
      const p = add(scene.add.image(cx, cy, k), 5);
      p.setDisplaySize(spark ? 34 : 22, spark ? 34 : 22);
      if (spark) p.setBlendMode(Phaser.BlendModes.ADD);
      if (k.startsWith('fx-debris')) p.setTint(tint);
      const a = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.5;
      const r = 140 + Math.random() * 140;
      scene.tweens.add({ targets: p, x: cx + Math.cos(a) * r, duration: 650, ease: 'Quad.Out' });
      scene.tweens.add({ targets: p, y: cy + Math.sin(a) * r * 0.8 + 60, duration: 650, ease: 'Sine.In' });
      scene.tweens.add({ targets: p, alpha: 0, angle: (Math.random() - 0.5) * 540, delay: 300, duration: 350, onComplete: () => p.setVisible(false) });
    }
  });

  // 승급: 별 하나가 날아와 박힘
  if (o.kind === 'star' && o.stars != null && has('ic-star')) {
    const n = o.stars + 1;
    const y = cy + (hasTarget ? 128 : 60);
    for (let i = 0; i < n; i++) {
      const x = cx + (i - (n - 1) / 2) * 40;
      const s = add(scene.add.image(x, y, 'ic-star').setDisplaySize(36, 36), 6);
      if (i < n - 1) continue;
      s.setPosition(cx + 260, cy - 260).setScale(s.scaleX * 2).setAlpha(0);
      const sc = 36 / s.width;
      scene.tweens.add({ targets: s, x, y, scale: sc, alpha: 1, angle: 360, duration: 380 * T + 120, delay: short ? 0 : 520, ease: 'Cubic.In' });
    }
  }

  // 숫자 롤업
  const rows = o.rows ?? [];
  rows.slice(0, 3).forEach((row, i) => {
    const y = cy + (hasTarget ? 170 : 90) + (o.kind === 'star' ? 30 : 0) + i * 40;
    const fmt = row.fmt ?? ((v: number) => Math.round(v).toLocaleString('en-US'));
    const label = add(text(scene, cx - 30, y, `${row.label}  ${fmt(row.from)}`, 24, COLOR.text, true, true).setOrigin(1, 0.5), 6);
    const icon = row.icon && has(row.icon) ? add(scene.add.image(label.x - label.width - 22, y, row.icon).setDisplaySize(32, 32), 6) : null;
    void icon;
    const arrow = has('ui-fire-arrow') ? add(scene.add.image(cx, y, 'ui-fire-arrow').setDisplaySize(36, 26), 6) : add(text(scene, cx, y, '▶', 22, COLOR.ember, true, true).setOrigin(0.5), 6);
    void arrow;
    const val = add(text(scene, cx + 30, y, fmt(row.from), 26, COLOR.ok, true, true).setOrigin(0, 0.5), 6);
    const box = { v: row.from };
    at(short ? 60 : UPGRADE_FX.rollAt, () => {
      rolls.push(scene.tweens.add({
        targets: box, v: row.to, duration: short ? 260 : UPGRADE_FX.rollMs, ease: 'Quad.Out',
        onUpdate: () => !ended && val.active && val.setText(fmt(box.v)),
        onComplete: () => {
          if (ended || !val.active) return;
          val.setText(fmt(row.to));
          scene.tweens.add({ targets: val, scale: 1.25, duration: 110, yoyo: true });
        },
      }));
    });
  });

  // 성공 배너
  at(short ? 120 : UPGRADE_FX.bannerAt, () => {
    const by = cy - (hasTarget ? 190 : 110);
    const rb = matRibbon(scene, cx, by, 430, o.title, o.kind === 'equip' ? 'stone' : 'wood');
    const banner = rb ? add(rb, 7) : add(text(scene, cx, by, o.title, 46, COLOR.gold, true, true).setOrigin(0.5), 7);
    banner.setScale(0.4).setAlpha(0);
    scene.tweens.add({ targets: banner, scale: 1, alpha: 1, duration: 220, ease: 'Back.Out' });
  });

  // 끝: 잠깐 보여 준 뒤 흐려지며 정리
  const hold = short ? UPGRADE_FX.shortMs + 500 : UPGRADE_FX.holdMs;
  at(hold, () => {
    for (const g of objs) scene.tweens.add({ targets: g, alpha: 0, duration: 200 });
  });
  timers.push(scene.time.delayedCall(hold + 220, end));
  return end;
}

/** 시험용: 연속 강화 기억 지우기 */
export const resetUpgradeFx = (): void => void (last = null);
