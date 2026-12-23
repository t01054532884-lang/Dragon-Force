import Phaser from 'phaser';
import { MOTION14, playMotion14, type Motion14, ultArtKeys } from './ultFx14';
import type { DragonId } from '../data/dragons';
import { ULT_RULES } from '../data/signature';
import { soundOn, ultCutMode, voiceLang } from '../systems/Settings';
import { text } from './kit';
import { COLOR } from './theme';
import { preloadNdArt } from '../systems/NdAttacks';
import { ndArtReady } from './art';

/**
 * 필살기 컷신(2026-11-25, docs/ULTIMATE.md): 영상 없으면 3초, 영상이 있으면 영상 구간만큼(레드 약 4.25초). 화면을 누르면 바로 섬광(넘기기).
 *   0~0.5초  드래곤이 위로 날아올라 화면 밖으로, 화면이 어두워짐(코드)
 *   0.5~2.5초 공통 하늘 배경에서 필살기 장면 — Higgsfield 영상이 있으면 영상, 없으면 대체 연출(배경 + 드래곤 그림 + 색 효과)
 *   마지막 0.5초 하얀 섬광 → onHit(피해·효과) → 걷히며 onDone
 * 시간은 장면 tween으로만 흐른다(게임 시계·물리는 게임 장면이 멈춰 둠). 화면 고정(scrollFactor 0), 가장 위 깊이.
 */

/**
 * Higgsfield 영상이 들어온 드래곤(public/art/ult/ult-<id>.mp4, scripts/process_art_ult.py)과 쓸 구간(초).
 * 영상 소리(날갯짓·포효·불·폭발 — 언어 상관없음)가 효과음이다. 영상 구간 길이에 따라 컷신이 길어진다(레드 약 4초).
 * 레드(2026-11-25): Seedance 2.5 4초 — 0.6초(화면에 다 들어온 뒤)부터 3.9초(불의 파도가 화면을 덮음)까지.
 * 나머지 18종(2026-11-25 밤): 같은 배경·같은 흐름(왼쪽 위에서 날아듦 → 필살기가 화면을 덮음), 영상마다 장면을 보고 구간을 맞춤.
 */
export const ULT_VIDEO: Partial<Record<DragonId, { from: number; to: number }>> = {
  red: { from: 0.6, to: 3.9 },
  blue: { from: 0.6, to: 3.9 },
  yellow: { from: 0.6, to: 3.9 },
  green: { from: 0.6, to: 3.9 },
  sand: { from: 0.6, to: 3.9 },
  steel: { from: 0.6, to: 3.9 },
  white: { from: 0.6, to: 3.9 },
  black: { from: 0.6, to: 3.9 },
  stone: { from: 0.6, to: 3.9 },
  bloom: { from: 0.6, to: 3.9 },
  howl: { from: 0.6, to: 3.9 },
  wind: { from: 0.6, to: 3.9 },
  water: { from: 0.6, to: 3.9 },
  crimson: { from: 0.6, to: 3.9 },
  mirror: { from: 0.9, to: 3.9 }, // 0.6초엔 드래곤이 아직 반쯤 화면 밖
  chrono: { from: 0.6, to: 3.9 },
  void: { from: 0.6, to: 3.9 },
  aurora: { from: 0.6, to: 3.9 },
  arcane: { from: 0.6, to: 3.9 },
  // 신규 5종(2026-11-28, 같은 배경·같은 흐름)
  gears: { from: 0.6, to: 3.9 },
  silva: { from: 0.6, to: 3.9 },
  forge: { from: 0.6, to: 3.9 },
  crystal: { from: 0.6, to: 3.9 },
  bahamut: { from: 0.6, to: 3.9 },
};
export const ULT_VIDEO_READY = Object.keys(ULT_VIDEO) as DragonId[];
/** 필살기 외침 목소리(public/sfx/ult/ult-<id>-ko.mp3 · -en.mp3)가 들어온 드래곤. 효과음은 영상 소리, 이 파일은 언어별 외침 */
export const ULT_AUDIO_READY: DragonId[] = [];
const ultAudioKey = (id: DragonId, lang: 'ko' | 'en') => `ult-${id}-${lang}`;
/** 공통 하늘 배경(public/art/ult/ult-bg.webp, 2026-11-25 Higgsfield) — 대체 연출의 바탕 */
export const ULT_BG_READY = true;

export const ultVideoKey = (id: DragonId) => `ult-${id}`;
/** 영상 소리: 같은 mp4를 소리로 한 번 더 읽는다(Web Audio — 첫 터치로 풀린 소리 장치라 아이폰에서도 확실히 남). 영상 자체는 무음 재생 */
const ultSfxKey = (id: DragonId) => `ult-${id}-sfx`;

/**
 * 섬광 뒤 전장 효과 그림(public/art/ult/ult-fx-<id>.webp, Higgsfield) — 화면 전체를 위→아래로 쓸고 지나감. 레드: 불의 파도.
 * add: 밝은 빛 계열은 더하기(빛나 보임), 어두운 색이 중요한 것(그림자·블랙홀·바위·덩굴·모래)은 보통 섞기 — 더하기면 어두운 부분이 사라진다.
 */
/**
 * motion(2026-11-25 제작자 결정 — 비슷한 4쌍을 움직임부터 다르게): 없으면 위→아래 쓸기(sweep).
 * vortex 가운데 소용돌이(워터) · rift 가운데서 바깥으로 갈라짐(샌드) · circle 마법진 + 빛기둥(아케인) · enclose 양옆에서 조여 옴(블랙)
 */
type FxMotion = 'river' | 'tether' | 'flock' | 'sweep' | 'vortex' | 'rift' | 'circle' | 'enclose' | 'flame' | 'erupt' | 'barrage' | 'grow' | 'quake' | 'beam' | Motion14;
const ULT_FX: Partial<Record<DragonId, { add: boolean; motion?: FxMotion }>> = {
  // 1.0.5(2026-11-28 제작자 승인, docs/ULT_FX_PLAN.md): 예전엔 14종이 모두 위→아래 띠(sweep) — 드래곤마다 다른 움직임으로(src/ui/ultFx14.ts)
  red: { add: true, motion: 'flame' }, blue: { add: true, motion: 'freeze' }, yellow: { add: true, motion: 'net' }, green: { add: false, motion: 'rain' }, sand: { add: true, motion: 'rift' }, steel: { add: false, motion: 'swords' },
  white: { add: true, motion: 'cross' }, black: { add: false, motion: 'enclose' }, stone: { add: false, motion: 'meteor' }, bloom: { add: false, motion: 'bloom' }, howl: { add: true, motion: 'pulse' }, wind: { add: true, motion: 'tornado' },
  water: { add: false, motion: 'vortex' }, crimson: { add: true, motion: 'xslash' }, mirror: { add: true, motion: 'mirror' }, chrono: { add: true, motion: 'timestop' }, void: { add: false, motion: 'collapse' }, aurora: { add: true, motion: 'curtain' }, arcane: { add: true, motion: 'circle' },
  // 신규 5종: 포격·충격파·다이아몬드는 빛(더하기), 나무뿌리·흑요석은 어두운 색이 중요(보통 섞기)
  // 2026-11-28 제작자: "신규도 기존과 달리 개성 있게, 모두 광역" — 크리스탈은 노틸러스 E처럼 드래곤에서 바깥으로 수정이 줄지어 솟음
  // 챕터 2 신규 시제품(기획 v1.0 7절): B tether 네 구석 사슬 → 한 점 충돌 · C flock 떼가 8자로 화면을 휩쓸고 곳곳에서 터짐. 그림이 있을 때만(없으면 기본 띠)
  ...(ndArtReady('ult/ult-fx-nd2a.webp') ? { nd2a: { add: false, motion: 'river' as const } } : {}), // A 용암 강(기획 v1.0 7절): S자 강이 번지고 강을 따라 차례로 분화
  ...(ndArtReady('ult/ult-fx-nd2b.webp') ? { nd2b: { add: false, motion: 'tether' as const } } : {}),
  ...(ndArtReady('ult/ult-fx-nd2c.webp') ? { nd2c: { add: false, motion: 'flock' as const } } : {}),
  gears: { add: true, motion: 'barrage' }, silva: { add: false, motion: 'grow' }, forge: { add: true, motion: 'quake' }, crystal: { add: true, motion: 'erupt' }, bahamut: { add: false, motion: 'beam' },
};
export const ULT_FX_READY = Object.keys(ULT_FX) as DragonId[];
const ultFxKey = (id: DragonId) => `ult-fx-${id}`;

/**
 * 필살기 전장 효과(섬광이 걷히는 순간 게임 장면이 부른다): 필살기 피해가 화면 전체라 효과도 화면 전체.
 * 그림이 있으면 거대한 파도가 위에서 아래로 화면을 덮으며 지나가고, 지나간 자리에 색 빛이 남았다 사라지며 불씨가 흩날린다.
 * 그림이 없으면 같은 흐름을 색 띠로. 화면 고정(카메라 기준), 깊이는 전투 화면 위·UI 아래.
 */
export function playUltSweep(scene: Phaser.Scene, id: DragonId, color: number, depth: number, center?: { x: number; y: number }): void {
  const W = scene.scale.width;
  const H = scene.scale.height;
  const fix = <G extends Phaser.GameObjects.GameObject>(g: G): G => {
    (g as unknown as { setScrollFactor: (n: number) => void }).setScrollFactor(0);
    (g as unknown as { setDepth: (n: number) => void }).setDepth(depth);
    return g;
  };
  const motion = ULT_FX[id]?.motion ?? 'sweep';
  const key = ultFxKey(id);
  if (motion !== 'sweep' && scene.textures.exists(key)) {
    const add = !!ULT_FX[id]?.add;
    if (motion === 'river') fxRiver(scene, key, W, H, fix);
    else if (motion === 'tether') fxTether(scene, key, W, H, fix);
    else if (motion === 'flock') fxFlock(scene, key, W, H, fix, center);
    else if (motion === 'vortex') fxVortex(scene, key, color, add, W, H, fix);
    else if (motion === 'rift') fxRift(scene, key, color, add, W, H, fix);
    else if (motion === 'circle') fxCircle(scene, key, color, add, W, H, fix);
    else if (motion === 'flame') fxFlameWave(scene, key, color, add, W, H, fix);
    else if (motion === 'erupt') fxErupt(scene, id, key, color, add, W, H, fix, center);
    else if (motion === 'barrage') fxBarrage(scene, id, key, color, add, W, H, fix);
    else if (motion === 'grow') fxGrow(scene, id, key, color, add, W, H, fix, center);
    else if (motion === 'quake') fxQuake(scene, id, key, color, add, W, H, fix, center);
    else if (motion === 'beam') fxBeam(scene, key, color, add, W, H, fix);
    else if ((MOTION14 as string[]).includes(motion)) playMotion14(motion as Motion14, scene, key, color, add, W, H, fix, center);
    else fxEnclose(scene, key, color, add, W, H, fix);
    return;
  }
  const DUR = 750;
  // 지나간 자리의 빛: 위에서부터 차오르는 막(파도 바로 뒤를 따라감)
  const glow = fix(scene.add.rectangle(W / 2, 0, W, 1, color, 0.38).setOrigin(0.5, 0));
  scene.tweens.add({ targets: glow, displayHeight: H, duration: DUR, ease: 'Sine.In' });
  scene.tweens.add({ targets: glow, alpha: 0, delay: DUR, duration: 650, onComplete: () => glow.destroy() });
  // 파도
  let wave: Phaser.GameObjects.Image | Phaser.GameObjects.Rectangle;
  if (scene.textures.exists(key)) {
    const im = scene.add.image(W / 2, 0, key);
    im.setScale((W * 1.25) / im.width);
    if (ULT_FX[id]?.add) im.setBlendMode(Phaser.BlendModes.ADD);
    wave = im;
  } else {
    wave = scene.add.rectangle(W / 2, 0, W * 1.2, 260, color, 0.8);
  }
  fix(wave);
  const h = wave.displayHeight;
  wave.setY(-h / 2);
  scene.tweens.add({ targets: wave, y: H + h * 0.15, duration: DUR, ease: 'Sine.In' });
  scene.tweens.add({ targets: wave, alpha: 0, delay: DUR - 200, duration: 380, onComplete: () => wave.destroy() });
  // 불씨: 화면 곳곳에서 파도가 지나갈 때 튀어 올라 사라짐
  for (let i = 0; i < 36; i++) {
    const y = Phaser.Math.Between(80, H - 40);
    const ember = fix(scene.add.circle(Phaser.Math.Between(10, W - 10), y, Phaser.Math.Between(3, 7), i % 3 === 0 ? 0xfff1a8 : color, 0.95));
    ember.setAlpha(0).setBlendMode(Phaser.BlendModes.ADD);
    scene.tweens.add({
      targets: ember,
      alpha: { from: 1, to: 0 },
      y: y - Phaser.Math.Between(60, 160),
      delay: (y / H) * DUR,
      duration: Phaser.Math.Between(500, 900),
      ease: 'Quad.Out',
      onComplete: () => ember.destroy(),
    });
  }
}

type Fix = <G extends Phaser.GameObjects.GameObject>(g: G) => G;

/** 화면 전체를 한 번 물들였다 사라지는 색 막 */
function fxTint(scene: Phaser.Scene, color: number, alpha: number, W: number, H: number, fix: Fix, delay = 0, hold = 300): void {
  const r = fix(scene.add.rectangle(W / 2, H / 2, W, H, color, 1).setAlpha(0));
  scene.tweens.add({ targets: r, alpha, delay, duration: 220, yoyo: true, hold, onComplete: () => r.destroy() });
}

/**
 * 레드 불의 파도(제작자 2026-11-25: "너무 단면적, 모션이 있었으면"): 불의 파도 두 겹이 출렁이며(좌우 흔들림·높이 맥동) 내려오고,
 * 파도가 지나간 자리마다 불기둥이 솟았다 꺼지며, 화면이 붉게 달아오르고 흔들린다.
 */
function fxFlameWave(scene: Phaser.Scene, key: string, color: number, add: boolean, W: number, H: number, fix: Fix): void {
  const DUR = 900;
  fxTint(scene, 0xff5a1a, 0.3, W, H, fix, 0, DUR);
  scene.cameras.main.shake(DUR, 0.006);
  // 두 겹 파도: 뒤 겹은 작고 어둡게 조금 늦게, 앞 겹은 크게 — 각각 좌우로 흔들리고 높이가 맥동
  [{ s: 1.0, delay: 140, alpha: 0.55, sway: 26 }, { s: 1.3, delay: 0, alpha: 1, sway: 40 }].forEach((L, i) => {
    const im = fix(scene.add.image(W / 2, 0, key));
    if (add) im.setBlendMode(Phaser.BlendModes.ADD);
    const sc = (W * L.s) / im.width;
    im.setScale(sc).setAlpha(L.alpha);
    const h = im.displayHeight;
    im.setY(-h / 2);
    scene.tweens.add({ targets: im, y: H + h * 0.2, delay: L.delay, duration: DUR, ease: 'Sine.In' });
    scene.tweens.add({ targets: im, x: { from: W / 2 - L.sway, to: W / 2 + L.sway }, duration: 220 + i * 40, yoyo: true, repeat: 3, ease: 'Sine.InOut' });
    scene.tweens.add({ targets: im, scaleY: sc * 1.18, duration: 160 + i * 30, yoyo: true, repeat: 4, ease: 'Sine.InOut' });
    scene.tweens.add({ targets: im, alpha: 0, delay: L.delay + DUR - 220, duration: 380, onComplete: () => im.destroy() });
  });
  // 지나간 자리의 불길 막
  const glow = fix(scene.add.rectangle(W / 2, 0, W, 1, color, 0.32).setOrigin(0.5, 0).setBlendMode(Phaser.BlendModes.ADD));
  scene.tweens.add({ targets: glow, displayHeight: H, duration: DUR, ease: 'Sine.In' });
  scene.tweens.add({ targets: glow, alpha: 0, delay: DUR, duration: 700, onComplete: () => glow.destroy() });
  // 불기둥: 파도가 지나가는 순간 그 높이에서 솟구쳤다 꺼짐(바깥 주황 + 안쪽 노랑)
  for (let i = 0; i < 16; i++) {
    const x = Phaser.Math.Between(20, W - 20), y = Phaser.Math.Between(Math.round(H * 0.15), H - 30);
    // 파도(Sine.In)가 그 높이를 지나는 순간: 1 − cos(p·π/2) = y/H 를 p로 푼 값
    const delay = (Math.acos(1 - Math.min(1, y / H)) / (Math.PI / 2)) * DUR;
    const hgt = Phaser.Math.Between(110, 220);
    const outer = fix(scene.add.ellipse(x, y, 46, hgt, color, 0.85).setOrigin(0.5, 1).setBlendMode(Phaser.BlendModes.ADD));
    const inner = fix(scene.add.ellipse(x, y, 18, hgt * 0.7, 0xfff1a8, 0.95).setOrigin(0.5, 1).setBlendMode(Phaser.BlendModes.ADD));
    for (const o of [outer, inner]) {
      o.setScale(0.6, 0).setAlpha(0);
      scene.tweens.add({ targets: o, scaleY: 1, scaleX: 1, alpha: 1, delay, duration: 160, ease: 'Back.Out' });
      scene.tweens.add({ targets: o, scaleY: 0.2, scaleX: 0.3, alpha: 0, y: y - hgt * 0.4, delay: delay + 260, duration: 380, ease: 'Quad.In', onComplete: () => o.destroy() });
    }
  }
  // 불씨
  for (let i = 0; i < 40; i++) {
    const y = Phaser.Math.Between(80, H - 40);
    const e = fix(scene.add.circle(Phaser.Math.Between(10, W - 10), y, Phaser.Math.Between(3, 7), i % 3 === 0 ? 0xfff1a8 : color, 0.95));
    e.setAlpha(0).setBlendMode(Phaser.BlendModes.ADD);
    scene.tweens.add({ targets: e, alpha: { from: 1, to: 0 }, y: y - Phaser.Math.Between(80, 200), x: e.x + Phaser.Math.Between(-30, 30), delay: (y / H) * DUR, duration: Phaser.Math.Between(600, 1000), ease: 'Quad.Out', onComplete: () => e.destroy() });
  }
}

/** 워터 심해의 격류: 가운데에 소용돌이가 돌며 커졌다가 안쪽으로 빨려 들어가 사라짐 + 물방울이 가운데로 끌려감 */
function fxVortex(scene: Phaser.Scene, key: string, color: number, add: boolean, W: number, H: number, fix: Fix): void {
  const cx = W / 2, cy = H / 2;
  const im = fix(scene.add.image(cx, cy, key));
  if (add) im.setBlendMode(Phaser.BlendModes.ADD);
  const full = (Math.hypot(W, H) * 1.05) / im.width;
  im.setScale(full * 0.25).setAlpha(0);
  fxTint(scene, color, 0.28, W, H, fix, 0, 600);
  scene.tweens.add({ targets: im, scale: full, alpha: 0.95, angle: 220, duration: 650, ease: 'Sine.Out' });
  scene.tweens.add({ targets: im, scale: full * 0.08, alpha: 0, angle: 560, delay: 700, duration: 650, ease: 'Sine.In', onComplete: () => im.destroy() });
  for (let i = 0; i < 32; i++) {
    const a = Math.random() * Math.PI * 2, d = Phaser.Math.Between(Math.min(W, H) * 0.3, Math.hypot(W, H) * 0.5);
    const p = fix(scene.add.circle(cx + Math.cos(a) * d, cy + Math.sin(a) * d, Phaser.Math.Between(3, 7), i % 3 === 0 ? 0xffffff : color, 0.95));
    p.setAlpha(0).setBlendMode(Phaser.BlendModes.ADD);
    scene.tweens.add({ targets: p, alpha: { from: 1, to: 0 }, x: cx, y: cy, delay: 300 + Math.random() * 500, duration: 700, ease: 'Quad.In', onComplete: () => p.destroy() });
  }
}

/** 샌드 사막의 균열: 가운데서 금빛 균열이 화면 끝까지 퍼지고(흔들림) 땅이 꺼지듯 어두워졌다 걷힘 + 모래 먼지가 솟음 */
function fxRift(scene: Phaser.Scene, key: string, color: number, add: boolean, W: number, H: number, fix: Fix): void {
  const cx = W / 2, cy = H / 2;
  const im = fix(scene.add.image(cx, cy, key));
  if (add) im.setBlendMode(Phaser.BlendModes.ADD);
  const full = (Math.hypot(W, H) * 1.1) / im.width;
  im.setScale(full * 0.05).setAlpha(1).setAngle(Phaser.Math.Between(0, 359));
  scene.tweens.add({ targets: im, scale: full, duration: 420, ease: 'Expo.Out' });
  scene.tweens.add({ targets: im, alpha: 0, delay: 900, duration: 600, onComplete: () => im.destroy() });
  scene.cameras.main.shake(320, 0.01);
  fxTint(scene, 0x3a2408, 0.32, W, H, fix, 250, 400);
  for (let i = 0; i < 30; i++) {
    const x = Phaser.Math.Between(10, W - 10), y = Phaser.Math.Between(60, H - 30);
    const d = Math.hypot(x - cx, y - cy) / Math.hypot(W, H);
    const p = fix(scene.add.circle(x, y, Phaser.Math.Between(4, 9), i % 2 ? color : 0xffe08a, 0.85));
    p.setAlpha(0);
    scene.tweens.add({ targets: p, alpha: { from: 0.9, to: 0 }, y: y - Phaser.Math.Between(50, 130), scale: { from: 0.6, to: 1.6 }, delay: d * 800, duration: Phaser.Math.Between(600, 900), ease: 'Quad.Out', onComplete: () => p.destroy() });
  }
}

/** 아케인 마력 강림: 화면 전체에 마법진이 돌며 펼쳐지고, 여러 곳에 빛기둥이 차례로 내리꽂힘 */
function fxCircle(scene: Phaser.Scene, key: string, color: number, add: boolean, W: number, H: number, fix: Fix): void {
  const cx = W / 2, cy = H / 2;
  const im = fix(scene.add.image(cx, cy, key));
  if (add) im.setBlendMode(Phaser.BlendModes.ADD);
  const full = (Math.max(W, H) * 1.05) / im.width;
  im.setScale(0).setAngle(-120).setAlpha(0.95);
  scene.tweens.add({ targets: im, scale: full, angle: 0, duration: 520, ease: 'Back.Out' });
  scene.tweens.add({ targets: im, angle: 60, duration: 1500, delay: 520 });
  scene.tweens.add({ targets: im, alpha: 0, delay: 1300, duration: 700, onComplete: () => im.destroy() });
  fxTint(scene, color, 0.22, W, H, fix, 200, 700);
  for (let i = 0; i < 14; i++) {
    const x = Phaser.Math.Between(30, W - 30), y = Phaser.Math.Between(Math.round(H * 0.2), H - 40);
    const delay = 380 + i * 60;
    const beam = fix(scene.add.rectangle(x, y, 34, y + 20, color, 0.85).setOrigin(0.5, 1).setBlendMode(Phaser.BlendModes.ADD));
    const core = fix(scene.add.rectangle(x, y, 10, y + 20, 0xffffff, 0.95).setOrigin(0.5, 1).setBlendMode(Phaser.BlendModes.ADD));
    beam.setScale(0, 1); core.setScale(0, 1);
    scene.tweens.add({ targets: [beam, core], scaleX: 1, delay, duration: 90, yoyo: true, hold: 160, onComplete: () => { beam.destroy(); core.destroy(); } });
    const ring = fix(scene.add.circle(x, y, 18, 0xffffff, 0).setStrokeStyle(4, color, 1).setBlendMode(Phaser.BlendModes.ADD));
    ring.setAlpha(0);
    scene.tweens.add({ targets: ring, alpha: { from: 1, to: 0 }, scale: 3.2, delay: delay + 80, duration: 420, ease: 'Quad.Out', onComplete: () => ring.destroy() });
  }
}

/** 블랙 그림자 포식: 양옆에서 그림자 날개·손아귀가 턱처럼 조여 와 가운데서 맞물리고, 보랏빛이 터지며 흩어짐 */
function fxEnclose(scene: Phaser.Scene, key: string, color: number, add: boolean, W: number, H: number, fix: Fix): void {
  const cx = W / 2, cy = H / 2;
  const mk = (flip: boolean) => {
    const im = fix(scene.add.image(flip ? W : 0, cy, key)).setFlipX(flip).setOrigin(flip ? 0 : 1, 0.5);
    if (add) im.setBlendMode(Phaser.BlendModes.ADD);
    im.setScale((H * 1.1) / im.height);
    return im;
  };
  const L = mk(false), R = mk(true);
  const reach = Math.min(L.displayWidth * 0.12, 60);
  fxTint(scene, 0x12051f, 0.4, W, H, fix, 0, 500);
  scene.tweens.add({ targets: L, x: cx + reach, duration: 480, ease: 'Cubic.In' });
  scene.tweens.add({ targets: R, x: cx - reach, duration: 480, ease: 'Cubic.In' });
  scene.tweens.add({ targets: [L, R], alpha: 0, delay: 650, duration: 550, onComplete: () => { L.destroy(); R.destroy(); } });
  const burst = fix(scene.add.circle(cx, cy, 40, color, 0.9).setBlendMode(Phaser.BlendModes.ADD));
  burst.setAlpha(0);
  scene.tweens.add({ targets: burst, alpha: { from: 1, to: 0 }, scale: 9, delay: 470, duration: 600, ease: 'Quad.Out', onComplete: () => burst.destroy() });
  scene.time.delayedCall(470, () => scene.cameras.main.shake(220, 0.008));
  for (let i = 0; i < 30; i++) {
    const a = Math.random() * Math.PI * 2, d = Phaser.Math.Between(120, Math.round(Math.hypot(W, H) * 0.5));
    const p = fix(scene.add.circle(cx, cy, Phaser.Math.Between(3, 7), i % 3 === 0 ? 0xe6d4ff : color, 0.95));
    p.setAlpha(0).setBlendMode(Phaser.BlendModes.ADD);
    scene.tweens.add({ targets: p, alpha: { from: 1, to: 0 }, x: cx + Math.cos(a) * d, y: cy + Math.sin(a) * d, delay: 480, duration: Phaser.Math.Between(500, 800), ease: 'Quad.Out', onComplete: () => p.destroy() });
  }
}

// ───────── 챕터 2 신규 시제품 전장 연출(12/24, 기획 v1.0 7절) — 준비된 그림만(도형 · 부채꼴 없음) ─────────
const ndImg = (scene: Phaser.Scene, fix: Fix, x: number, y: number, key: string) => fix(scene.add.image(x, y, key));

/**
 * A river(1.8초): 0~0.5 S자 용암 강(ult-fx-nd2a)이 왼쪽에서 오른쪽으로 번짐 → 0.45~1.0 강을 따라 9곳이 차례로 분화(fx-nd2a-erupt)
 * → 1.3 강이 식으며 사라지고 분화 자리에 굳은 자국(fx-nd2a-scorch). B tether(직선 4줄) · C flock(8자 떼)와 다르게 S자 한 줄기.
 */
function fxRiver(scene: Phaser.Scene, key: string, W: number, H: number, fix: Fix): void {
  const cy = H * 0.42;
  const river = ndImg(scene, fix, 0, cy, key).setOrigin(0, 0.5);
  const sc = (W * 1.12) / river.width;
  river.setX(-W * 0.06).setScale(0.001, sc).setAlpha(0.95);
  scene.tweens.add({ targets: river, scaleX: sc, duration: 500, ease: 'Sine.Out' });
  const hh = river.height * sc;
  const N = 9;
  for (let i = 0; i < N; i++) {
    const t = (i + 0.5) / N;
    const x = W * (0.04 + 0.92 * t);
    const y = cy - Math.sin(t * Math.PI * 2) * hh * 0.26; // 그림의 S자 굽이를 따라
    scene.time.delayedCall(450 + i * 60, () => {
      if (scene.textures.exists('fx-nd2a-erupt')) {
        const e = ndImg(scene, fix, x, y - W * 0.08, 'fx-nd2a-erupt').setDisplaySize(W * 0.22, W * 0.22).setAlpha(0);
        scene.tweens.add({ targets: e, alpha: 1, y: y - W * 0.12, scaleX: e.scaleX * 1.25, scaleY: e.scaleY * 1.25, duration: 160, ease: 'Quad.Out', yoyo: true, hold: 140, onComplete: () => e.destroy() });
      }
      if (scene.textures.exists('fx-nd2a-scorch')) {
        const m = ndImg(scene, fix, x, y, 'fx-nd2a-scorch').setDisplaySize(W * 0.16, W * 0.12).setAlpha(0);
        scene.tweens.add({ targets: m, alpha: 0.8, duration: 200, delay: 700, yoyo: true, hold: 300, onComplete: () => m.destroy() });
      }
      if (i % 3 === 1) scene.cameras.main.shake(90, 0.004);
    });
  }
  scene.tweens.add({ targets: river, alpha: 0, delay: 1300, duration: 500, onComplete: () => river.destroy() });
}

/**
 * B tether(2.0초): 0~0.4 네 구석에서 사슬 4줄(갈고리 끝)이 가운데로 뻗음 → 0.4~1.2 가운데로 끌어모으며 조여 듦 → 1.2 한 점에서 큰 충돌 폭발 → 2.0 흙먼지.
 * 블랙 enclose(양옆) · 워터 vortex(소용돌이)와 다르게 직선 4줄이 한 점으로.
 */
function fxTether(scene: Phaser.Scene, key: string, W: number, H: number, fix: Fix): void {
  const cx = W / 2, cy = H * 0.45;
  const CH = Math.max(28, W * 0.06);
  const corners = [[0, 0], [W, 0], [0, H], [W, H]];
  const hasChain = scene.textures.exists('fx-nd2b-chain'), hasHook = scene.textures.exists('proj-nd2b');
  const parts: Phaser.GameObjects.GameObject[] = [];
  corners.forEach(([x0, y0], i) => {
    const a = Math.atan2(cy - y0, cx - x0);
    const full = Math.hypot(cx - x0, cy - y0);
    const chain = hasChain ? fix(scene.add.tileSprite(x0, y0, 1, CH, 'fx-nd2b-chain').setOrigin(0, 0.5).setRotation(a).setTileScale(CH / 128, CH / 128)) : null;
    const hook = hasHook ? ndImg(scene, fix, x0, y0, 'proj-nd2b').setRotation(a).setDisplaySize(CH * 2.4, CH * 2.4) : null;
    if (chain) parts.push(chain);
    if (hook) parts.push(hook);
    const st = { d: 0 };
    const put = () => {
      chain?.setSize(Math.max(1, st.d), CH);
      hook?.setPosition(x0 + Math.cos(a) * st.d, y0 + Math.sin(a) * st.d);
    };
    // 뻗기(0~0.4) → 조이기(0.4~1.2, 사슬이 가운데까지) — 구석마다 0.05초씩 엇갈림
    scene.tweens.add({ targets: st, d: full * 0.62, duration: 380, delay: i * 50, ease: 'Cubic.Out', onUpdate: put });
    scene.tweens.add({ targets: st, d: full * 0.97, duration: 760, delay: 420 + i * 20, ease: 'Quad.In', onUpdate: put });
    if (chain) scene.tweens.add({ targets: chain, tilePositionX: -260, duration: 760, delay: 420 }); // 감기는 느낌: 사슬 고리가 가운데로 흐름
  });
  scene.time.delayedCall(420, () => scene.cameras.main.shake(700, 0.003));
  scene.time.delayedCall(1200, () => {
    parts.forEach((o) => scene.tweens.add({ targets: o, alpha: 0, duration: 220, onComplete: () => o.destroy() }));
    // 충돌: 전장 그림(네 사슬 + 충돌) 크게 튀어나왔다 사라짐 + 충돌 폭발 그림
    const big = ndImg(scene, fix, cx, cy, key);
    const s0 = (W * 1.15) / big.width;
    big.setScale(s0 * 0.6).setAlpha(0.95);
    scene.tweens.add({ targets: big, scale: s0, duration: 260, ease: 'Back.Out' });
    scene.tweens.add({ targets: big, alpha: 0, delay: 420, duration: 380, onComplete: () => big.destroy() });
    if (scene.textures.exists('fx-nd2b-impact')) {
      const im = ndImg(scene, fix, cx, cy, 'fx-nd2b-impact');
      const k = (W * 0.9) / im.width;
      im.setScale(k * 0.3);
      scene.tweens.add({ targets: im, scale: k * 1.3, alpha: 0, duration: 800, ease: 'Quad.Out', onComplete: () => im.destroy() });
      // 끝: 흙먼지(옅게 넓게 남았다 걷힘)
      const dust = ndImg(scene, fix, cx, cy + H * 0.05, 'fx-nd2b-impact').setAlpha(0);
      dust.setScale((W * 1.4) / dust.width).setTint(0xb39b7d);
      scene.tweens.add({ targets: dust, alpha: { from: 0.35, to: 0 }, delay: 500, duration: 700, onComplete: () => dust.destroy() });
    }
    scene.cameras.main.shake(320, 0.012);
  });
}

/**
 * C flock(2.0초): 0~0.4 드래곤 자리에서 새끼 용 떼가 쏟아져 나옴 → 0.4~1.2 화면을 8자로 두 번 휩쓺 → 1.2 흩어져 곳곳에서 함께 터짐 → 몇 마리 돌아옴.
 * 윈드 · 워터의 제자리 회전과 다르게 화면을 가로지르는 곡선.
 */
function fxFlock(scene: Phaser.Scene, key: string, W: number, H: number, fix: Fix, c?: { x: number; y: number }): void {
  const ox = c?.x ?? W / 2, oy = c?.y ?? H * 0.8;
  const cx = W / 2, cy = H * 0.42;
  const N = 22;
  const wing = scene.textures.exists('proj-nd2c') ? 'proj-nd2c' : null;
  if (!wing) return;
  const size = Math.max(44, W * 0.11);
  const flock = Array.from({ length: N }, () => ndImg(scene, fix, ox, oy, wing).setDisplaySize(size, size).setAlpha(0));
  // 떼처럼 보이게: 마리마다 길에서 옆으로 벗어난 정도 · 뒤처짐을 조금씩 다르게(한 줄로 늘어서지 않게)
  const jit = flock.map((_, i) => ({ side: (((i * 37) % 11) / 10 - 0.5) * size * 2.2, lag: (i % 8) * 0.07 + Math.floor(i / 8) * 0.05 }));
  const fig8 = (t: number) => ({ x: cx + Math.sin(t) * W * 0.4, y: cy + Math.sin(t) * Math.cos(t) * H * 0.32 }); // 8자(누운 8)
  const st = { t: 0 };
  flock.forEach((im, i) => {
    const lag = jit[i].lag;
    const p0 = fig8(-lag);
    scene.tweens.add({ targets: im, alpha: 1, x: p0.x, y: p0.y, duration: 380, delay: i * 14, ease: 'Quad.Out' });
  });
  scene.tweens.add({
    targets: st, t: Math.PI * 4, duration: 800, delay: 400, ease: 'Sine.InOut',
    onUpdate: () => flock.forEach((im, i) => {
      const lag = jit[i].lag;
      const p = fig8(st.t - lag), q = fig8(st.t - lag + 0.05);
      const a = Math.atan2(q.y - p.y, q.x - p.x);
      const sd = jit[i].side * (0.8 + 0.2 * Math.sin(st.t * 3 + i)); // 날갯짓처럼 옆으로 살짝 출렁임
      im.setPosition(p.x - Math.sin(a) * sd, p.y + Math.cos(a) * sd).setRotation(a); // 그림은 오른쪽을 봄 → 나는 방향으로
    }),
  });
  scene.time.delayedCall(1200, () => {
    // 흩어져 곳곳에서 터짐(8곳) + 전장 그림이 화면 가운데에서 번짐
    const spots = Array.from({ length: 8 }, (_, k) => ({ x: W * (0.15 + 0.7 * ((k * 0.618) % 1)), y: H * (0.15 + 0.6 * ((k * 0.382 + 0.2) % 1)) }));
    flock.forEach((im, i) => {
      const sp = spots[i % spots.length];
      scene.tweens.add({ targets: im, x: sp.x, y: sp.y, duration: 180, ease: 'Quad.In', onComplete: () => {
        if (i >= 4) im.destroy();
        else scene.tweens.add({ targets: im, x: ox, y: oy, alpha: 0, delay: 350, duration: 450, onComplete: () => im.destroy() }); // 몇 마리는 돌아옴
      } });
    });
    if (scene.textures.exists('fx-nd2c-burst')) spots.forEach((sp, k) => scene.time.delayedCall(180 + k * 25, () => {
      const b = ndImg(scene, fix, sp.x, sp.y, 'fx-nd2c-burst');
      const k0 = (W * 0.34) / b.width;
      b.setScale(k0 * 0.4);
      scene.tweens.add({ targets: b, scale: k0, alpha: 0, duration: 520, ease: 'Quad.Out', onComplete: () => b.destroy() });
    }));
    const big = ndImg(scene, fix, cx, cy, key).setAlpha(0);
    big.setScale((W * 1.1) / big.width);
    scene.tweens.add({ targets: big, alpha: { from: 0.9, to: 0 }, delay: 180, duration: 700, onComplete: () => big.destroy() });
    scene.time.delayedCall(180, () => scene.cameras.main.shake(260, 0.009));
  });
}

// ───────── 신규 5종 전장 연출(2026-11-28) — 기존 19종과 겹치지 않는 움직임, 모두 화면 전체(광역) ─────────
const sigartKey = (id: DragonId) => `sigart-${id}`;
const centerOf = (W: number, H: number, c?: { x: number; y: number }) => ({ cx: c?.x ?? W / 2, cy: c?.y ?? H / 2 });

/**
 * 크리스탈 수정의 폭발(노틸러스 E처럼): 드래곤 자리에서 바깥으로 수정 기둥이 고리 모양으로 줄지어 솟는다 — 3겹이 차례로 더 멀리.
 * 기둥 = 전장 효과 그림(수정 기둥 줄)을 작게 잘라 바깥을 향해 세운 것. 가운데는 전용 스킬 그림이 터짐.
 */
function fxErupt(scene: Phaser.Scene, id: DragonId, key: string, color: number, add: boolean, W: number, H: number, fix: Fix, c?: { x: number; y: number }): void {
  const { cx, cy } = centerOf(W, H, c);
  const far = Math.hypot(Math.max(cx, W - cx), Math.max(cy, H - cy));
  fxTint(scene, 0xe8f4ff, 0.18, W, H, fix, 0, 500);
  if (scene.textures.exists(sigartKey(id))) {
    const core = fix(scene.add.image(cx, cy, sigartKey(id)).setBlendMode(Phaser.BlendModes.ADD));
    core.setScale(0.1).setAlpha(1);
    scene.tweens.add({ targets: core, scale: 0.9, alpha: 0, duration: 650, ease: 'Expo.Out', onComplete: () => core.destroy() });
  }
  const rings = [
    { r: far * 0.22, n: 8, delay: 0, s: 0.16 },
    { r: far * 0.5, n: 12, delay: 200, s: 0.2 },
    { r: far * 0.8, n: 16, delay: 400, s: 0.24 },
  ];
  rings.forEach((g, gi) => {
    // 고리 하나: 하얀 충격 고리가 퍼지고, 그 자리에서 수정 기둥이 바깥을 향해 솟았다 부서짐
    const ring = fix(scene.add.circle(cx, cy, 20, 0xffffff, 0).setStrokeStyle(6, color, 1).setBlendMode(Phaser.BlendModes.ADD));
    ring.setAlpha(0);
    scene.tweens.add({ targets: ring, alpha: { from: 0.9, to: 0 }, scale: g.r / 20, delay: Math.max(0, g.delay - 120), duration: 380, ease: 'Quad.Out', onComplete: () => ring.destroy() });
    for (let k = 0; k < g.n; k++) {
      const a = (k / g.n) * Math.PI * 2 + gi * 0.3;
      const x = cx + Math.cos(a) * g.r, y = cy + Math.sin(a) * g.r;
      const sp = fix(scene.add.image(x, y, key).setOrigin(0.5, 1));
      if (add) sp.setBlendMode(Phaser.BlendModes.ADD);
      const sc = (W * g.s) / sp.width;
      sp.setRotation(a + Math.PI / 2).setScale(sc, 0).setAlpha(1);
      scene.tweens.add({ targets: sp, scaleY: sc * 1.6, delay: g.delay + k * 8, duration: 170, ease: 'Back.Out' });
      scene.tweens.add({ targets: sp, alpha: 0, scaleX: sc * 0.6, delay: g.delay + 420, duration: 360, onComplete: () => sp.destroy() });
    }
    scene.time.delayedCall(g.delay, () => scene.cameras.main.shake(140, 0.004 + gi * 0.002));
  });
  // 반짝이는 파편이 바깥으로
  for (let i = 0; i < 30; i++) {
    const a = Math.random() * Math.PI * 2, d = Phaser.Math.Between(80, Math.round(far));
    const p = fix(scene.add.rectangle(cx, cy, 6, 12, i % 3 ? 0xffffff : color, 1).setBlendMode(Phaser.BlendModes.ADD).setRotation(a));
    p.setAlpha(0);
    scene.tweens.add({ targets: p, alpha: { from: 1, to: 0 }, x: cx + Math.cos(a) * d, y: cy + Math.sin(a) * d, delay: (d / far) * 400, duration: 520, ease: 'Quad.Out', onComplete: () => p.destroy() });
  }
}

/** 기어스 전술 포대: 하늘에서 포탄이 비처럼 꽂히고, 꽂힌 자리마다 차례로 폭발(화면 곳곳 + 잦은 작은 흔들림) */
function fxBarrage(scene: Phaser.Scene, id: DragonId, key: string, color: number, add: boolean, W: number, H: number, fix: Fix): void {
  const DUR = 1000;
  const boom = scene.textures.exists(sigartKey(id)) ? sigartKey(id) : key;
  fxTint(scene, 0x1a2a28, 0.25, W, H, fix, 0, DUR);
  for (let i = 0; i < 22; i++) {
    const x = Phaser.Math.Between(30, W - 30), y = Phaser.Math.Between(Math.round(H * 0.12), H - 40);
    const delay = (i / 22) * DUR + Phaser.Math.Between(0, 60);
    // 떨어지는 포탄 줄기(위에서 비스듬히)
    const trail = fix(scene.add.rectangle(x - 60, y - 220, 6, 70, 0xfff3c4, 0.95).setBlendMode(Phaser.BlendModes.ADD).setAngle(-15));
    trail.setAlpha(0);
    scene.tweens.add({ targets: trail, x, y, alpha: { from: 1, to: 1 }, delay, duration: 150, ease: 'Quad.In', onComplete: () => trail.destroy() });
    // 폭발
    const ex = fix(scene.add.image(x, y, boom));
    if (add) ex.setBlendMode(Phaser.BlendModes.ADD);
    const s = (Phaser.Math.Between(150, 230)) / ex.width;
    ex.setScale(s * 0.2).setAlpha(0).setAngle(Phaser.Math.Between(0, 359));
    scene.tweens.add({ targets: ex, scale: s, alpha: { from: 1, to: 1 }, delay: delay + 150, duration: 160, ease: 'Back.Out' });
    scene.tweens.add({ targets: ex, alpha: 0, delay: delay + 360, duration: 320, onComplete: () => ex.destroy() });
    const ring = fix(scene.add.circle(x, y, 14, 0xffffff, 0).setStrokeStyle(4, color, 1).setBlendMode(Phaser.BlendModes.ADD));
    ring.setAlpha(0);
    scene.tweens.add({ targets: ring, alpha: { from: 1, to: 0 }, scale: 5, delay: delay + 150, duration: 380, ease: 'Quad.Out', onComplete: () => ring.destroy() });
    if (i % 4 === 0) scene.time.delayedCall(delay + 150, () => scene.cameras.main.shake(90, 0.005));
  }
}

/** 실바 세계수의 각성: 드래곤 자리에서 거대한 뿌리·가지가 사방으로 뻗어 나가고(자라나는 선), 화면에 잎이 흩날려 떨어짐 */
function fxGrow(scene: Phaser.Scene, id: DragonId, key: string, color: number, add: boolean, W: number, H: number, fix: Fix, c?: { x: number; y: number }): void {
  const { cx, cy } = centerOf(W, H, c);
  const far = Math.hypot(Math.max(cx, W - cx), Math.max(cy, H - cy));
  fxTint(scene, 0x1f4d12, 0.22, W, H, fix, 0, 800);
  // 뿌리 6갈래: 전장 효과 그림(뿌리·가지 띠)을 왼쪽 끝을 드래곤에 붙여 바깥으로 자라게
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2 + Math.random() * 0.4;
    const im = fix(scene.add.image(cx, cy, key).setOrigin(0, 0.5).setRotation(a));
    if (add) im.setBlendMode(Phaser.BlendModes.ADD);
    const sx = (far * 1.05) / im.width;
    const sy = sx * 0.55;
    im.setScale(0, sy).setAlpha(1);
    scene.tweens.add({ targets: im, scaleX: sx, delay: k * 40, duration: 520, ease: 'Cubic.Out' });
    scene.tweens.add({ targets: im, scaleY: sy * 1.25, delay: 400, duration: 300, yoyo: true });
    scene.tweens.add({ targets: im, alpha: 0, delay: 1000, duration: 500, onComplete: () => im.destroy() });
  }
  if (scene.textures.exists(sigartKey(id))) {
    const core = fix(scene.add.image(cx, cy, sigartKey(id)));
    core.setScale(0).setAlpha(1);
    scene.tweens.add({ targets: core, scale: (far * 0.9) / core.width, angle: 40, duration: 700, ease: 'Back.Out' });
    scene.tweens.add({ targets: core, alpha: 0, delay: 900, duration: 500, onComplete: () => core.destroy() });
  }
  scene.cameras.main.shake(500, 0.004);
  // 잎비: 위에서 흔들리며 떨어짐
  for (let i = 0; i < 34; i++) {
    const x = Phaser.Math.Between(0, W), y0 = Phaser.Math.Between(-80, Math.round(H * 0.4));
    const leaf = fix(scene.add.ellipse(x, y0, 16, 8, i % 3 ? color : 0xc5e1a5, 0.95).setAngle(Phaser.Math.Between(0, 359)));
    leaf.setAlpha(0);
    scene.tweens.add({ targets: leaf, alpha: { from: 1, to: 0 }, y: y0 + Phaser.Math.Between(260, 520), x: x + Phaser.Math.Between(-80, 80), angle: leaf.angle + 300, delay: 200 + Math.random() * 600, duration: 1100, ease: 'Sine.InOut', onComplete: () => leaf.destroy() });
  }
}

/** 포지 대지 강타: 드래곤 자리에 망치가 내려꽂히듯 구덩이가 패이고, 주황 충격파 3겹이 화면 끝까지 퍼지며 바위가 튀어 오름(강한 흔들림) */
function fxQuake(scene: Phaser.Scene, id: DragonId, key: string, color: number, add: boolean, W: number, H: number, fix: Fix, c?: { x: number; y: number }): void {
  const { cx, cy } = centerOf(W, H, c);
  const far = Math.hypot(Math.max(cx, W - cx), Math.max(cy, H - cy));
  const flash = fix(scene.add.circle(cx, cy, 60, 0xfff1a8, 1).setBlendMode(Phaser.BlendModes.ADD));
  scene.tweens.add({ targets: flash, alpha: 0, scale: 3, duration: 260, onComplete: () => flash.destroy() });
  scene.cameras.main.shake(600, 0.014);
  fxTint(scene, 0x3a1606, 0.3, W, H, fix, 80, 500);
  if (scene.textures.exists(sigartKey(id))) {
    const crater = fix(scene.add.image(cx, cy, sigartKey(id)));
    if (add) crater.setBlendMode(Phaser.BlendModes.ADD);
    crater.setScale(0.2);
    scene.tweens.add({ targets: crater, scale: 260 / crater.width * 2, duration: 220, ease: 'Expo.Out' });
    scene.tweens.add({ targets: crater, alpha: 0, delay: 900, duration: 500, onComplete: () => crater.destroy() });
  }
  // 충격파 3겹: 굵은 주황 고리 + 고리를 따라 갈라진 땅 띠(전장 효과 그림)가 둥글게 퍼짐
  [0, 180, 360].forEach((d, i) => {
    const ring = fix(scene.add.circle(cx, cy, 30, 0xffffff, 0).setStrokeStyle(16 - i * 4, color, 1).setBlendMode(Phaser.BlendModes.ADD));
    scene.tweens.add({ targets: ring, scale: far / 30, alpha: { from: 1, to: 0 }, delay: d, duration: 650, ease: 'Cubic.Out', onComplete: () => ring.destroy() });
    scene.time.delayedCall(d, () => scene.cameras.main.shake(160, 0.008));
  });
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2;
    const im = fix(scene.add.image(cx, cy, key).setOrigin(0, 0.5).setRotation(a));
    if (add) im.setBlendMode(Phaser.BlendModes.ADD);
    const sx = (far * 1.05) / im.width;
    im.setScale(0, sx * 0.35);
    scene.tweens.add({ targets: im, scaleX: sx, duration: 420, delay: 60, ease: 'Expo.Out' });
    scene.tweens.add({ targets: im, alpha: 0, delay: 800, duration: 500, onComplete: () => im.destroy() });
  }
  // 바위 조각이 튀어 올랐다 떨어짐
  for (let i = 0; i < 26; i++) {
    const a = Math.random() * Math.PI * 2, d = Phaser.Math.Between(60, Math.round(far * 0.8));
    const rock = fix(scene.add.rectangle(cx, cy, Phaser.Math.Between(8, 16), Phaser.Math.Between(8, 14), i % 3 ? 0x3e2723 : color, 1).setAngle(Phaser.Math.Between(0, 90)));
    const tx = cx + Math.cos(a) * d, ty = cy + Math.sin(a) * d;
    scene.tweens.add({ targets: rock, x: tx, y: ty - 60, angle: rock.angle + 200, duration: 360, delay: (d / far) * 300, ease: 'Quad.Out' });
    scene.tweens.add({ targets: rock, y: ty, alpha: 0, delay: (d / far) * 300 + 360, duration: 300, ease: 'Quad.In', onComplete: () => rock.destroy() });
  }
}

/** 바하무트 용왕의 숨결: 화면을 대각선으로 가로지르는 흑요석 브레스 빔 두 줄기가 뻗어 나가고(굵어졌다 얇아짐), 빔을 따라 금빛 불꽃이 터짐 */
function fxBeam(scene: Phaser.Scene, key: string, color: number, add: boolean, W: number, H: number, fix: Fix): void {
  const diag = Math.hypot(W, H) * 1.15;
  fxTint(scene, 0x0a0806, 0.38, W, H, fix, 0, 700);
  scene.cameras.main.shake(800, 0.007);
  const beams = [
    { x: -40, y: H * 0.18, a: Math.atan2(H * 0.75, W), w: 1, delay: 0 },
    { x: W + 40, y: H * 0.42, a: Math.atan2(H * 0.45, -W), w: 0.7, delay: 220 },
  ];
  beams.forEach((b) => {
    const im = fix(scene.add.image(b.x, b.y, key).setOrigin(0, 0.5).setRotation(b.a));
    if (add) im.setBlendMode(Phaser.BlendModes.ADD);
    const sx = diag / im.width;
    const sy = sx * 0.9 * b.w;
    im.setScale(0, sy * 0.5);
    scene.tweens.add({ targets: im, scaleX: sx, delay: b.delay, duration: 360, ease: 'Expo.Out' });
    scene.tweens.add({ targets: im, scaleY: sy, delay: b.delay + 200, duration: 260, yoyo: true, hold: 200 });
    scene.tweens.add({ targets: im, alpha: 0, delay: b.delay + 900, duration: 450, onComplete: () => im.destroy() });
    // 빔 가장자리 금빛 선
    const edge = fix(scene.add.rectangle(b.x, b.y, diag, 10, color, 1).setOrigin(0, 0.5).setRotation(b.a).setBlendMode(Phaser.BlendModes.ADD));
    edge.setScale(0, 1);
    scene.tweens.add({ targets: edge, scaleX: 1, delay: b.delay, duration: 360, ease: 'Expo.Out' });
    scene.tweens.add({ targets: edge, alpha: 0, scaleY: 4, delay: b.delay + 360, duration: 500, onComplete: () => edge.destroy() });
    // 빔을 따라 금빛 폭발
    for (let i = 0; i < 12; i++) {
      const t = (i + 0.5) / 12;
      const x = b.x + Math.cos(b.a) * diag * t, y = b.y + Math.sin(b.a) * diag * t;
      const p = fix(scene.add.circle(x, y, Phaser.Math.Between(16, 30), i % 2 ? color : 0xfff1a8, 0.9).setBlendMode(Phaser.BlendModes.ADD));
      p.setScale(0);
      scene.tweens.add({ targets: p, scale: 1.6, alpha: { from: 1, to: 0 }, delay: b.delay + t * 360, duration: 420, ease: 'Quad.Out', onComplete: () => p.destroy() });
    }
  });
}

/** 영상이 있으면 컷신 길이 = 날아오름 0.45초 + 영상 구간 + 섬광 0.5초, 없으면 3초 */
export function ultCutsceneMs(id: DragonId, hasVideo: boolean): number {
  const v = ULT_VIDEO[id];
  return hasVideo && v ? Math.round(450 + (v.to - v.from) * 1000 + 500) : ULT_RULES.cutsceneMs;
}

/** 전투 장면 preload에서: 출격한 드래곤 영상·배경만 읽는다(아이폰 메모리) */
export function preloadUlt(scene: Phaser.Scene, id: DragonId): void {
  preloadNdArt(scene, id); // 신규 시제품: 전투 · 전용 스킬 · 필살기 그림(파일이 있을 때만)
  if (ULT_BG_READY && !scene.textures.exists('ult-bg')) scene.load.image('ult-bg', 'art/ult/ult-bg.webp');
  if (ULT_VIDEO_READY.includes(id) && !scene.cache.video.exists(ultVideoKey(id))) scene.load.video(ultVideoKey(id), `art/ult/ult-${id}.mp4`, true);
  if (ULT_VIDEO_READY.includes(id) && !scene.cache.audio.exists(ultSfxKey(id))) scene.load.audio(ultSfxKey(id), [{ type: 'm4a', url: `art/ult/ult-${id}.mp4` }]);
  if (ULT_FX_READY.includes(id) && !scene.textures.exists(ultFxKey(id))) scene.load.image(ultFxKey(id), `art/ult/ult-fx-${id}.webp`);
  // 1.0.7 필살기 그림(블룸 7장·6종 2~3장): 출격한 드래곤 것만 읽고 로비에서 내림(artMemory)
  for (const k of ultArtKeys(id)) if (!scene.textures.exists(k)) scene.load.image(k, id === 'bloom' ? `art/ult/bloom/${k}.webp` : `art/ult/fx6/${k}.webp`);
  // 설정 언어 것만 읽는다(한국어/English)
  const lang = voiceLang();
  if (ULT_AUDIO_READY.includes(id) && !scene.cache.audio.exists(ultAudioKey(id, lang))) scene.load.audio(ultAudioKey(id, lang), `sfx/ult/ult-${id}-${lang}.mp3`);
}

/** 앱인토스: 장면별로 미리 열어 둔 필살기 영상(prewarmUltVideo) */
const warmVideo = new WeakMap<Phaser.Scene, Phaser.GameObjects.Video>();

/** Video 객체가 만드는(만들) 텍스처 키 — Phaser 4 Video._key(UUID). destroy 뒤에는 v.texture가 비어 있을 수 있어 만들 때 잡아 둔다 */
const videoTexKey = (v: Phaser.GameObjects.Video): string | null => ((v as unknown as { _key?: string })._key ?? null);
/** 1.0.9 메모리 누수 수정: 영상 텍스처(720×1280 약 3.7MB)가 컷신마다 TextureManager에 남던 것(1.0.3 필살기 영상부터) */
function dropVideoTex(scene: Phaser.Scene, key: string | null): void {
  if (key && key !== '__MISSING' && key !== '__DEFAULT' && scene.textures.exists(key)) scene.textures.remove(key);
}

/**
 * 앱인토스 전용(2026-12-03 잡렉): 전투 장면이 만들어질 때 출격 드래곤의 필살기 영상을 한 번 열어 첫 장면까지 준비해 둔다
 * (영상 요소·디코더·GPU 텍스처). 숨긴 채 소리 없이 컷신 시작 구간으로 재생 → 첫 장면이 나오면 멈춤. 컷신은 이 객체를 다시 쓴다.
 * 다른 빌드(iOS·안드로이드·웹)에서는 아무 일도 하지 않는다.
 */
export function prewarmUltVideo(scene: Phaser.Scene, id: DragonId): void {
  if (import.meta.env.VITE_PLATFORM !== 'toss') return;
  const clip = ULT_VIDEO[id];
  const key = ultVideoKey(id);
  if (!clip || !scene.cache.video.exists(key)) return;
  try {
    const v = scene.add.video(scene.scale.width / 2, scene.scale.height / 2, key).setScrollFactor(0).setVisible(false);
    v.setMute(true);
    v.once('created', () => {
      if (!v.active) return;
      v.stop(false);
      v.setCurrentTime(clip.from);
    });
    v.play(false, clip.from, clip.to);
    warmVideo.set(scene, v);
    // 1.0.9 메모리: Phaser Video는 영상마다 UUID 키 텍스처를 따로 만들고 destroy 때 지우지 않음 → 장면이 끝나면 그 키를 직접 지움(키는 미리 잡아 둠)
    const tk = videoTexKey(v);
    scene.events.once('shutdown', () => {
      warmVideo.delete(scene);
      dropVideoTex(scene, tk);
    });
  } catch (e) {
    console.warn('ult video prewarm failed', e);
  }
}

export interface UltCutsceneOpts {
  /** 챕터 2 디펜스 판(설정을 안 골랐을 때 기본이 '처음만') */
  chapter2?: boolean;
  dragonId: DragonId;
  name: string;
  color: number;
  /** 드래곤 그림 키(탑다운 또는 도형) */
  dragonKey: string;
  /** 화면에서 드래곤 위치(화면 좌표) */
  from: { x: number; y: number };
  /** 섬광 순간: 피해·효과 */
  onHit: () => void;
  /** 끝: 게임 재개 */
  onDone: () => void;
}

const DEPTH = 5000;

/** 판(장면 한 번)마다 컷신을 본 드래곤 — 장면이 끝나면 지움 */
const ultSeen = new WeakMap<Phaser.Scene, Set<string>>();
function seenIn(scene: Phaser.Scene): Set<string> {
  let s = ultSeen.get(scene);
  if (!s) {
    s = new Set();
    ultSeen.set(scene, s);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => ultSeen.delete(scene));
  }
  return s;
}

/**
 * 필살기 컷신(기획팀 12/21 외부 피드백 5절): 설정 "처음만"(기본)이면 같은 판에서 같은 드래곤 두 번째부터,
 * "끄기"면 늘 전체 컷신 대신 0.6초 얼굴 띠(초상 · 필살기 이름)만 → 섬광 순간(onHit)은 그대로라 전장 연출(playUltSweep)은 똑같이 나온다.
 */
export function playUltCutscene(scene: Phaser.Scene, o: UltCutsceneOpts): void {
  const mode = ultCutMode(!!o.chapter2);
  const seen = seenIn(scene);
  if (mode === 'off' || (mode === 'first' && seen.has(o.dragonId))) return playUltBand(scene, o);
  seen.add(o.dragonId);
  playUltFull(scene, o);
}

/** 짧은 판: 화면 가로 띠에 초상 · 필살기 이름이 0.6초 지나감 */
export const ULT_BAND_MS = 600;
function playUltBand(scene: Phaser.Scene, o: UltCutsceneOpts): void {
  const W = scene.scale.width;
  const H = scene.scale.height;
  const y = Math.round(H * 0.42);
  const c = scene.add.container(-W, y).setScrollFactor(0).setDepth(DEPTH);
  const g = scene.add.graphics();
  g.fillStyle(0x000000, 0.72).fillRect(-W / 2, -78, W, 156);
  g.fillStyle(o.color, 1).fillRect(-W / 2, -78, W, 6).fillRect(-W / 2, 72, W, 6);
  c.add(g);
  const pk = scene.textures.exists(`portrait-${o.dragonId}`) ? `portrait-${o.dragonId}` : o.dragonKey;
  if (scene.textures.exists(pk)) {
    const img = scene.add.image(-W / 2 + 120, 0, pk);
    img.setScale(150 / Math.max(img.width, img.height));
    c.add(img);
  }
  c.add(text(scene, -W / 2 + 220, 0, o.name, 40, COLOR.gold, true, true).setOrigin(0, 0.5));
  let hit = false;
  const fire = () => {
    if (hit) return;
    hit = true;
    o.onHit();
  };
  // 들어오기 0.15초 → 머묾 → 나가기 0.15초, 나가기 시작할 때 섬광 순간
  scene.tweens.add({ targets: c, x: W / 2, duration: 150, ease: 'Cubic.easeOut' });
  scene.tweens.add({
    targets: c, x: W * 1.5, alpha: 0, delay: ULT_BAND_MS - 150, duration: 150, ease: 'Cubic.easeIn',
    onStart: fire,
    onComplete: () => {
      c.destroy();
      o.onDone();
    },
  });
}

function playUltFull(scene: Phaser.Scene, o: UltCutsceneOpts): void {
  const W = scene.scale.width;
  const H = scene.scale.height;
  const videoKey = ultVideoKey(o.dragonId);
  const clip = ULT_VIDEO[o.dragonId];
  const hasVideo = !!clip && scene.cache.video.exists(videoKey);
  const T = ultCutsceneMs(o.dragonId, hasVideo); // 영상 없으면 3000, 레드 영상 약 4250
  const objs: Phaser.GameObjects.GameObject[] = [];
  const add = <G extends Phaser.GameObjects.GameObject>(g: G): G => {
    (g as unknown as { setScrollFactor: (n: number) => void }).setScrollFactor(0);
    (g as unknown as { setDepth: (n: number) => void }).setDepth(DEPTH + objs.length * 0.01);
    objs.push(g);
    return g;
  };
  // 필살기 소리(효과음 + 외침): 3초 길이, 컷신 시작과 동시에. 파일이 없으면 조용히(전투 효과음은 섬광 때 따로)
  const aKey = ultAudioKey(o.dragonId, voiceLang());
  if (soundOn() && !scene.sound.locked && scene.cache.audio.exists(aKey)) {
    try {
      scene.sound.play(aKey, { volume: 0.9 });
    } catch {
      /* 소리 실패는 무시 */
    }
  }
  // 입력 막기(컷신 중 버튼이 눌리지 않게) + 누르면 넘기기(0.3초 뒤부터, 바로 섬광 → 피해는 똑같이)
  const blocker = add(scene.add.rectangle(W / 2, H / 2, W, H, 0x000000, 0.001).setInteractive());
  const t0 = Date.now(); // 게임 시계는 멈춰 있으므로 실제 시계
  let sfx: Phaser.Sound.BaseSound | null = null;

  // ── 0~0.45초: 어두워지며 드래곤이 위로 날아오름 ──
  const dim = add(scene.add.rectangle(W / 2, H / 2, W, H, 0x05060c, 0));
  scene.tweens.add({ targets: dim, fillAlpha: 0.75, duration: 450 });
  const fly = add(scene.add.image(o.from.x, o.from.y, o.dragonKey).setDisplaySize(110, 110));
  scene.tweens.add({ targets: fly, y: -160, scale: fly.scale * 1.8, duration: 500, ease: 'Quad.In' });

  // ── 0.45초~섬광: 장면(영상이 있으면 영상 구간, 없으면 대체 연출 2초) ──
  const scene2 = scene.add.container(0, 0);
  add(scene2);
  scene2.setAlpha(0);
  let video: Phaser.GameObjects.Video | null = null;
  let reused = false;
  let videoTex: string | null = null; // 새로 만든(다시 쓰지 않는) 영상의 텍스처 키 — 컷신이 끝나거나 장면이 끝나면 지움
  scene.tweens.add({
    targets: scene2,
    alpha: 1,
    delay: 450,
    duration: 150,
    onStart: () => {
      if (hasVideo && clip) {
        try {
          // 영상 뒤에 같은 하늘 배경: 영상이 시작 구간으로 넘어가기 전 첫 장면(드래곤이 반쯤 잘린)이 비치지 않게 영상은 숨겨 두고 배경부터
          if (scene.textures.exists('ult-bg')) {
            const bg = scene.add.image(W / 2, H / 2, 'ult-bg');
            bg.setScale(Math.max(W / bg.width, H / bg.height));
            scene2.add(bg);
          }
          // 앱인토스: 전투 시작 때 미리 열어 둔 영상(prewarmUltVideo)이 있으면 그것을 다시 씀 — 컷신마다 영상 요소를 새로 만들어
          // 파일을 다시 읽고 디코더·텍스처를 새로 만들던 튐을 없앰. 다른 빌드는 예전대로 새로 만든다
          const pre = warmVideo.get(scene);
          reused = !!pre && pre.active && pre.getVideoKey() === videoKey;
          video = reused && pre ? pre.setPosition(W / 2, H / 2) : scene.add.video(W / 2, H / 2, videoKey);
          scene2.add(video);
          if (!reused) {
            const tk = videoTexKey(video);
            videoTex = tk;
            scene.events.once('shutdown', () => dropVideoTex(scene, tk)); // 컷신 도중 장면이 끝나도
          }
          video.setMute(true).setVisible(false);
          video.play(false, clip.from, clip.to);
          const showWhenReady = () => {
            if (!video || !video.active) return scene.events.off('update', showWhenReady);
            // 다시 쓰는 영상은 텍스처에 지난 컷신 마지막 장면이 남아 있으므로 새 장면이 한 번 이상 올라온 뒤(한 장면 ≈ 0.042초) 보인다
            if (video.getCurrentTime() >= clip.from + (reused ? 0.05 : -0.05)) {
              video.setVisible(true);
              scene.events.off('update', showWhenReady);
            }
          };
          scene.events.on('update', showWhenReady);
          // 영상이 늦게 준비되면(느린 기기·느린 서버) 배경만 보이던 문제(2026-11-28 제작자 제보, 크리스탈):
          // 0.5초 안에 영상이 안 보이면 그 밑에 대체 연출(드래곤 + 색 효과)을 깔고, 영상이 준비되면 그 위로 덮는다
          scene.tweens.addCounter({
            from: 0, to: 1, duration: 500,
            onComplete: () => {
              if (!video || !video.active || video.visible) return;
              drawFallback(scene, scene2, o, W, H);
              scene2.bringToTop(video);
            },
          });
          // 화면을 덮게(세로 9:16 영상, 긴 화면이면 위아래 기준으로 키움)
          const fit = () => {
            const vw = video!.width || 720;
            const vh = video!.height || 1280;
            const s = Math.max(W / vw, H / vh);
            video!.setScale(s);
          };
          fit();
          video.once('created', fit);
          // 영상 소리(효과음): 같은 구간부터
          const sk = ultSfxKey(o.dragonId);
          if (soundOn() && !scene.sound.locked && scene.cache.audio.exists(sk)) {
            try {
              const so = scene.sound.add(sk, { volume: 0.9 });
              sfx = so;
              so.play({ seek: clip.from });
              // 컷신 도중 장면이 끝나도(포기·앱 종료 흐름) 소리 객체가 남지 않게
              scene.events.once('shutdown', () => { if (!so.pendingRemove) so.destroy(); });
            } catch {
              sfx = null;
            }
          }
          return;
        } catch {
          video = null;
        }
      }
      drawFallback(scene, scene2, o, W, H);
    },
  });

  // 필살기 이름 띠
  const banner = add(text(scene, W / 2, H * 0.78, o.name, 64, COLOR.text, true, true).setOrigin(0.5).setAlpha(0));
  scene.tweens.add({ targets: banner, alpha: 1, scale: { from: 1.4, to: 1 }, delay: 650, duration: 260, ease: 'Back.Out' });
  const bannerOut = scene.tweens.add({ targets: banner, alpha: 0, delay: T - 650, duration: 200 });

  // ── 마지막 0.5초: 섬광 → 피해 → 걷힘 ──
  const flash = add(scene.add.rectangle(W / 2, H / 2, W, H, 0xffffff, 0));
  let flashed = false;
  const doFlash = (skipped: boolean) => {
    if (flashed) return;
    flashed = true;
    if (skipped) {
      bannerOut.stop();
      banner.setAlpha(0);
      sfx?.stop(); // 넘기면 영상 소리도 끊고 섬광 때 전투 효과음만
    }
    // 자연스러운 복귀(제작자 11/25 "3D 컷신 유지, 자연스럽게"): 하얗게 다 덮지 않고 밝게 번쩍인 뒤,
    // 영상 마지막 장면이 멈춘 채 전장 위로 녹아 사라진다 — 그 아래에서 이미 전장 효과(같은 색 파도)가 쓸고 지나가는 중.
    scene.tweens.add({
      targets: flash,
      fillAlpha: 0.7,
      duration: 160,
      onComplete: () => {
        fly.setVisible(false);
        if (video) video.pause();
        o.onHit();
        scene.tweens.add({ targets: [scene2, banner], alpha: 0, duration: 480, ease: 'Sine.In' });
        scene.tweens.add({ targets: dim, fillAlpha: 0, duration: 380 });
        scene.tweens.add({
          targets: flash,
          fillAlpha: 0,
          duration: 480,
          onComplete: () => {
            if (video) video.stop();
            if (video && reused && video.active && clip) {
              // 다시 쓸 영상: 컨테이너와 같이 지워지지 않게 빼서 장면에 숨겨 두고, 다음 컷신 시작 장면으로 미리 감아 둠
              scene2.remove(video);
              scene.add.existing(video);
              video.setVisible(false);
              video.setCurrentTime(clip.from);
            }
            objs.forEach((g) => g.destroy());
            if (videoTex) dropVideoTex(scene, videoTex); // 다시 쓰는 영상(reused)은 빼고 — 다음 컷신이 그 텍스처를 씀
            // 영상 소리는 끝까지(폭발 꼬리) 울리고 스스로 정리
            // 1.0.6(앱인토스 메모리 점검): 'complete'가 안 오는 경우(멈춤·장면 바뀜)에 소리 객체가 판마다 1개씩 남던 것(디코딩된 소리 약 1MB씩) → 멈춤·8초 안전 타이머로도 정리
            const s = sfx;
            if (s?.isPlaying) {
              const done = () => { if (!s.pendingRemove) s.destroy(); };
              s.once('complete', done);
              s.once('stop', done);
              setTimeout(done, 8000);
            } else s?.destroy();
            o.onDone();
          },
        });
      },
    });
  };
  scene.tweens.addCounter({ from: 0, to: 1, duration: 1, delay: T - 500, onComplete: () => doFlash(false) });
  blocker.on('pointerdown', () => {
    if (Date.now() - t0 > 300) doFlash(true);
  });
}

/** 영상이 아직 없는 드래곤: 공통 배경(없으면 노을 하늘 그라데이션) + 드래곤이 위에서 내려다보며 색 효과를 쏟아붓는 장면 */
function drawFallback(scene: Phaser.Scene, c: Phaser.GameObjects.Container, o: UltCutsceneOpts, W: number, H: number): void {
  if (scene.textures.exists('ult-bg')) {
    const bg = scene.add.image(W / 2, H / 2, 'ult-bg');
    bg.setScale(Math.max(W / bg.width, H / bg.height));
    c.add(bg);
  } else {
    // 해 질 녘 구름 위 하늘(위 남색 → 아래 보라·주황) + 구름 띠
    const g = scene.add.graphics();
    const steps = 24;
    for (let i = 0; i < steps; i++) {
      const t = i / (steps - 1);
      const col = Phaser.Display.Color.Interpolate.ColorWithColor(
        Phaser.Display.Color.ValueToColor(t < 0.6 ? 0x141a3d : 0x4a2a6b),
        Phaser.Display.Color.ValueToColor(t < 0.6 ? 0x4a2a6b : 0xd9784a),
        100,
        Math.round(((t < 0.6 ? t / 0.6 : (t - 0.6) / 0.4)) * 100),
      );
      g.fillStyle(Phaser.Display.Color.GetColor(col.r, col.g, col.b), 1).fillRect(0, (H * i) / steps, W, H / steps + 1);
    }
    for (let k = 0; k < 9; k++) {
      g.fillStyle(0xf3d9e6, 0.12 + (k % 3) * 0.04).fillEllipse((W * (k % 5)) / 4, H * (0.62 + 0.05 * Math.floor(k / 3)), 420, 90);
    }
    c.add(g);
  }
  // 드래곤: 위에서 크게 내려오며 숨을 내쉼
  const d = scene.add.image(W / 2, -120, o.dragonKey).setDisplaySize(300, 300);
  c.add(d);
  scene.tweens.add({ targets: d, y: H * 0.24, duration: 420, ease: 'Back.Out' });
  scene.tweens.add({ targets: d, scale: d.scale * 1.08, delay: 420, duration: 600, yoyo: true, repeat: 1, ease: 'Sine.InOut' });
  // 색 효과: 드래곤 입에서 아래로 넓어지며 쏟아지는 줄기(화면 아래 전장 쪽으로)
  for (let i = 0; i < 26; i++) {
    const x = W / 2 + (Math.random() - 0.5) * 60;
    // 그 드래곤의 투사체 그림이 있으면 그림을 쏟아붓고(신규 시제품 — 도형 줄기 금지, 제작자 규칙), 없으면 예전 색 줄기
    const art = `proj-${o.dragonId}`;
    const streak = scene.textures.exists(art)
      ? scene.add.image(x, H * 0.3, art).setDisplaySize(44 + Math.random() * 30, 44 + Math.random() * 30)
      : scene.add.rectangle(x, H * 0.3, 18 + Math.random() * 26, 80 + Math.random() * 120, o.color, 0.85);
    streak.setAlpha(0);
    c.add(streak);
    const tx = W / 2 + (Math.random() - 0.5) * W * 1.2;
    scene.tweens.add({
      targets: streak,
      x: tx,
      y: H * (0.85 + Math.random() * 0.25),
      angle: Phaser.Math.RadToDeg(Math.atan2(H * 0.6, tx - x)) - 90,
      alpha: { from: 0.95, to: 0.2 },
      scaleY: streak instanceof Phaser.GameObjects.Image ? streak.scaleY * 1.3 : 2.2, // 그림은 원래 크기 기준
      delay: 450 + i * 45,
      duration: 520,
      ease: 'Quad.In',
    });
  }
  // 바닥 쪽에 번지는 빛
  const glow = scene.add.ellipse(W / 2, H * 0.92, W * 1.4, H * 0.35, o.color, 0);
  c.add(glow);
  scene.tweens.add({ targets: glow, fillAlpha: 0.55, delay: 900, duration: 700, ease: 'Sine.Out' });
}
