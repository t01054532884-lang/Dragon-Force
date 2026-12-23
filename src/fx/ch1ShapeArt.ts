import Phaser from 'phaser';

/**
 * 챕터 1 전투에 남은 도형 → 이미 있는 그림(관리자팀 12/23, 제작자 "출시 전 전반 검토").
 * 판정(위치 · 크기 · 시간)은 그대로, 보이는 것만 바뀐다. 항목마다 끌 수 있다(false면 예전 도형).
 * - meteor: 드래곤 메테오 착탄 섬광(연노랑 원) → 터짐 그림(fx-death-burst, 주황빛을 입힘 — 챕터 1 전투에 이미 읽혀 있음)
 *   + 떨어지는 운석의 꼬리 불똥(주황 원)·둘레 빛(원) → 작은 불덩이 그림(fx-fireball, 떨어지는 방향). 유성 파편은 이미 운석 조각 그림(1.0.8)
 * - slowZone: 적 '둔화 장판'(하늘색 원) → 그 단계 바닥 효과 그림(atk-s<단계>) + 범위 테두리 얇게
 * - pull: 적 '끌어당김' 선 + 고리 → 사슬 그림(fx-shadow-chain)을 적 → 드래곤으로 늘림
 * - lineWarn: 적 탄 길 예고(굵은 반투명 선, 38단계 보라 막대도 이것) → 판정과 같은 너비 · 길이의 예고 줄(양 끝 테두리 + 밝은 심)
 * - swarmRing: 21~40단계 '고리 포위' 예고(큰 고리 + 작은 원) → 나올 자리에 경고 그림(밝은 주황, 커지며 깜빡임) + 사이를 잇는 흐린 빛
 * - rush: 21~40단계 '돌진 무리' 경고 띠(붉은 사각형 + 선) → 같은 예고 줄 그림(너비 90 그대로)
 */
export const CH1_SHAPE_ART = { meteor: true, slowZone: true, pull: true, lineWarn: true, swarmRing: true, rush: true };

/** 운석 꼬리 불똥: 예전 원(지름 20 × 운석 배율)과 같은 크기 · 같은 260ms 동안 작아지며 사라짐. angle = 떨어지는 방향 */
export function meteorEmber(s: Phaser.Scene, x: number, y: number, scale: number, angle: number): boolean {
  if (!CH1_SHAPE_ART.meteor || !s.textures.exists('fx-fireball')) return false;
  const size = 26 * scale;
  const img = s.add.image(x, y, 'fx-fireball').setDepth(8.8).setRotation(angle).setDisplaySize(size, size).setAlpha(0.8).setBlendMode(Phaser.BlendModes.ADD);
  s.tweens.add({ targets: img, scale: img.scale * 0.2, alpha: 0, duration: 260, onComplete: () => img.destroy() });
  return true;
}

/** 운석 둘레 빛 원을 그릴지(그림 판에서는 운석 그림 자체의 불꽃으로 충분 → 원 없음) */
export const meteorGlowShape = (s: Phaser.Scene): boolean => !(CH1_SHAPE_ART.meteor && s.textures.exists('fx-meteor-rock'));

/** 메테오 착탄 섬광: 지름 = 예전 원이 가장 커졌을 때(반지름 × 0.6 × 2배)와 같게 */
export function meteorFlash(s: Phaser.Scene, x: number, y: number, radius: number): boolean {
  if (!CH1_SHAPE_ART.meteor || !s.textures.exists('fx-death-burst')) return false;
  const size = radius * 0.6 * 2 * 2;
  const img = s.add.image(x, y, 'fx-death-burst').setTint(0xffd27a, 0xffd27a, 0xff8a3c, 0xff8a3c).setBlendMode(Phaser.BlendModes.ADD)
    .setDepth(9).setRotation(Math.random() * Math.PI).setDisplaySize(size * 0.5, size * 0.5).setAlpha(0.95);
  s.tweens.add({ targets: img, displayWidth: size, displayHeight: size, alpha: 0, duration: 220, onComplete: () => img.destroy() });
  return true;
}

/** 둔화 장판: 바닥 효과 그림(판정 반지름과 같은 크기로 꽉 차게) + 범위를 알리는 얇은 테두리 */
export function slowZoneArt(s: Phaser.Scene, x: number, y: number, r: number, decal: string | null): Phaser.GameObjects.GameObject | null {
  if (!CH1_SHAPE_ART.slowZone || !decal || !s.textures.exists(decal)) return null;
  const c = s.add.container(x, y).setDepth(3);
  const img = s.add.image(0, 0, decal).setDisplaySize(r * 2, r * 2).setAlpha(0.55).setTint(0xd6f2ff);
  const edge = s.add.circle(0, 0, r).setStrokeStyle(2, 0xe1f5fe, 0.6);
  c.add([img, edge]);
  return c;
}

/** 끌어당김 사슬: 매 프레임 적 → 드래곤 길이에 맞춰 늘림(그림 512×131, 오른쪽으로 긴 사슬) */
export function pullChain(s: Phaser.Scene): Phaser.GameObjects.Image | null {
  if (!CH1_SHAPE_ART.pull || !s.textures.exists('fx-shadow-chain')) return null;
  return s.add.image(0, 0, 'fx-shadow-chain').setOrigin(0, 0.5).setDepth(4).setAlpha(0.85); // 그림 색(보라) 그대로 — 하늘색을 입히면 탁해짐
}
export function syncPullChain(img: Phaser.GameObjects.Image, x: number, y: number, px: number, py: number): void {
  const d = Math.max(1, Math.hypot(px - x, py - y));
  img.setPosition(x, y).setRotation(Math.atan2(py - y, px - x)).setDisplaySize(d, 26);
}

/**
 * 피해 예고 줄(탄 길 · 직선 공격) 그림 2장 — 한 번만 만듦(합 64×64 + 32×64, 약 24KB)
 * - band: 판정 너비 양 끝에 진한 테두리 2px + 안쪽 옅은 채움(너비가 어디까지인지 읽힘)
 * - core: 가운데 밝은 심(가우스 모양, 가장자리 없이 흐려짐)
 */
const WARN_BAND = 'ch1-warn-band';
const WARN_CORE = 'ch1-warn-core';
function warnTextures(s: Phaser.Scene): void {
  const make = (key: string, W: number, H: number, alpha: (d: number) => number) => {
    if (s.textures.exists(key)) return;
    const c = s.textures.createCanvas(key, W, H);
    if (!c) return;
    const ctx = c.getContext();
    const img = ctx.createImageData(W, H);
    for (let x = 0; x < W; x++) {
      const d = Math.abs(x - (W - 1) / 2) / (W / 2); // 0 가운데 → 1 판정 너비 끝
      const a = Math.round(255 * alpha(d));
      for (let y = 0; y < H; y++) {
        const i = (y * W + x) * 4;
        img.data[i] = img.data[i + 1] = img.data[i + 2] = 255;
        img.data[i + 3] = a;
      }
    }
    ctx.putImageData(img, 0, 0);
    c.refresh();
  };
  make(WARN_BAND, 64, 64, (d) => (d > 0.94 ? 0.95 : d > 0.9 ? 0.6 : 0.34));
  make(WARN_CORE, 32, 64, (d) => Math.exp(-d * d * 6));
}

/** 시작점(x, y)에서 angle 방향으로 길이 length · 너비 width(판정과 같음)인 예고 줄. 먼 끝까지 같은 밝기 */
export function warnLine(s: Phaser.Scene, x: number, y: number, angle: number, length: number, width: number, ms: number, color: number): Phaser.GameObjects.Container {
  warnTextures(s);
  const c = s.add.container(x, y).setRotation(angle).setDepth(4);
  // 텍스처는 가로 방향(x)이 너비라서 90° 돌려 길이 방향(container의 +x)으로 씀
  const band = s.add.image(0, 0, WARN_BAND).setTint(color).setOrigin(0.5, 1).setRotation(Math.PI / 2).setDisplaySize(width, length);
  const core = s.add.image(0, 0, WARN_CORE).setOrigin(0.5, 1).setRotation(Math.PI / 2).setDisplaySize(Math.max(6, width * 0.45), length)
    .setTint(0xfff1c2).setBlendMode(Phaser.BlendModes.ADD);
  c.add([band, core]);
  c.setAlpha(0.7);
  s.tweens.add({ targets: c, alpha: 1, duration: Math.max(120, ms), ease: 'Quad.In' });
  s.tweens.add({ targets: core, alpha: { from: 0.75, to: 1 }, duration: 160, yoyo: true, repeat: -1 });
  return c;
}

/** 탄 길 예고(곧은 선만): 판정과 같은 너비 · 길이의 예고 줄 */
export function lineWarnArt(s: Phaser.Scene, x: number, y: number, angle: number, length: number, width: number, ms: number, color: number): Phaser.GameObjects.Container | null {
  if (!CH1_SHAPE_ART.lineWarn) return null;
  return warnLine(s, x, y, angle, length, width, ms, color);
}

/** 고리 포위: 나올 자리 표시(경고 그림을 밝은 주황으로, 지름 68px, 나오기 직전까지 커지며 깜빡임) */
export const SWARM_MARK = { px: 68, tint: 0xffc46b, from: 0.75, to: 1.1, link: 0.45 };
export function swarmMark(s: Phaser.Scene, x: number, y: number, ms: number): Phaser.GameObjects.Image | null {
  if (!CH1_SHAPE_ART.swarmRing || !s.textures.exists('fx-death-warn')) return null;
  // 분홍 그림에 주황을 곱하면 붉어져 바닥에 묻힘 → 밝게 더하기(ADD)로 붉은 바닥 위에서 떠 보이게
  const img = s.add.image(x, y, 'fx-death-warn').setTint(SWARM_MARK.tint).setBlendMode(Phaser.BlendModes.ADD).setDepth(3.1);
  img.setDisplaySize(SWARM_MARK.px * SWARM_MARK.from, SWARM_MARK.px * SWARM_MARK.from);
  const end = img.scale * (SWARM_MARK.to / SWARM_MARK.from);
  s.tweens.add({ targets: img, scale: end, duration: ms, ease: 'Sine.In' });
  s.tweens.add({ targets: img, alpha: { from: 1, to: 0.45 }, duration: 160, yoyo: true, repeat: -1 });
  return img;
}
/** 표시 사이를 잇는 흐린 빛(예고 줄 심 그림을 얇게) — 포위되는 고리 느낌 */
export function swarmLink(s: Phaser.Scene, ax: number, ay: number, bx: number, by: number): Phaser.GameObjects.Image | null {
  if (!CH1_SHAPE_ART.swarmRing) return null;
  warnTextures(s);
  const gap = SWARM_MARK.px * 0.55; // 표시와 겹치지 않게 양 끝을 비움
  const d = Math.hypot(bx - ax, by - ay) - gap * 2;
  if (d <= 4) return null;
  const a = Math.atan2(by - ay, bx - ax);
  return s.add.image(ax + Math.cos(a) * gap, ay + Math.sin(a) * gap, WARN_CORE).setOrigin(0.5, 1).setRotation(a + Math.PI / 2)
    .setDisplaySize(14, d).setTint(SWARM_MARK.tint).setAlpha(SWARM_MARK.link).setBlendMode(Phaser.BlendModes.ADD).setDepth(3);
}
