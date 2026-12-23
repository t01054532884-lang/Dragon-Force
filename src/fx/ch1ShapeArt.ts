import Phaser from 'phaser';
import { aimWarn } from '../dev/defenseWarnFx';

/**
 * 챕터 1 전투에 남은 도형 → 이미 있는 그림(관리자팀 12/23, 제작자 "출시 전 전반 검토").
 * 판정(위치 · 크기 · 시간)은 그대로, 보이는 것만 바뀐다. 항목마다 끌 수 있다(false면 예전 도형).
 * - meteor: 드래곤 메테오 착탄 섬광(연노랑 원) → 터짐 그림(fx-death-burst, 주황빛을 입힘 — 챕터 1 전투에 이미 읽혀 있음)
 * - slowZone: 적 '둔화 장판'(하늘색 원) → 그 단계 바닥 효과 그림(atk-s<단계>) + 범위 테두리 얇게
 * - pull: 적 '끌어당김' 선 + 고리 → 사슬 그림(fx-shadow-chain)을 적 → 드래곤으로 늘림
 * - lineWarn: 적 탄 길 예고(굵은 반투명 선) → 챕터 2와 같은 빛줄기(가장자리 없이 흐려짐)
 * - swarmRing: 21~40단계 '고리 포위' 예고(큰 고리 + 작은 원) → 나올 자리에 경고 그림(fx-death-warn)만
 */
export const CH1_SHAPE_ART = { meteor: true, slowZone: true, pull: true, lineWarn: true, swarmRing: true };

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

/** 탄 길 예고(곧은 선만): 챕터 2 빛줄기. 굵기는 예전 선 굵기(width)가 빛줄기 가운데 진한 부분과 같게 */
export function lineWarnArt(s: Phaser.Scene, x: number, y: number, angle: number, length: number, width: number, ms: number, color: number): Phaser.GameObjects.Image | null {
  if (!CH1_SHAPE_ART.lineWarn) return null;
  return aimWarn(s, x, y, angle, length, width, ms, color);
}

/** 고리 포위: 나올 자리마다 경고 그림(없으면 null → 예전 도형) */
export function swarmMark(s: Phaser.Scene, x: number, y: number): Phaser.GameObjects.Image | null {
  if (!CH1_SHAPE_ART.swarmRing || !s.textures.exists('fx-death-warn')) return null;
  return s.add.image(x, y, 'fx-death-warn').setDisplaySize(52, 52).setDepth(3);
}
