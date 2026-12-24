import type Phaser from 'phaser';
import { C2_DECO_READY } from '../data/ch2Pass';
import { FORT_DECO_FILES, FORT_DECO_SKIN, fortLook, type FortDeco } from '../data/passDeco';
import type { PlayerProgress } from '../systems/Progress';

/**
 * 요새 꾸미기(신화 강림 패스 성벽 장식 · 요새 깃발, 12/28 후보 — 관리자팀 12/24).
 * - 그 빌드에서 C2_DECO_READY로 켠 것만 읽고 그린다(그림을 저장소에 넣는 커밋에서 같이 켬, 판매 중에는 바꾸지 않음).
 * - 성벽 장식: ch2-wall(720×309, 위쪽 가운데 기준)과 같은 자리 · 크기로 겹침. 성벽이 부서져(dmg1~3) 그림이 바뀌어도 장식은 그대로.
 * - 요새 깃발: 성벽 양 끝 위에 하나씩(⚠ 자리 · 크기는 12/25 화면 확인에서 맞춤).
 */
export const FORT_FLAG = { dx: 318, dy: 30, size: 104 };

/** 이 빌드에서 켠 요새 꾸미기 그림만(없으면 빈 목록) — 전투 · 요새 화면 preload가 씀. 경로는 'art/…' */
export function fortDecoArt(ready: Record<FortDeco, boolean> = C2_DECO_READY): Record<string, string> {
  const out: Record<string, string> = {};
  if (ready.wallDeco) for (const k of ['ch2-wall-deco-constellation', 'ch2-wall-deco-icon']) out[k] = `art/${FORT_DECO_FILES[k]}`;
  if (ready.fortFlag) out['ch2-fort-flag'] = `art/${FORT_DECO_FILES['ch2-fort-flag']}`;
  return out;
}

/** 성벽(위쪽 가운데 x · topY, 성벽 깊이 depth) 위에 켠 꾸미기를 그림. 만든 오브젝트를 돌려줌(없으면 빈 배열) */
export function drawFortDeco(scene: Phaser.Scene, p: PlayerProgress, x: number, topY: number, depth: number, scale = 1): Phaser.GameObjects.Image[] {
  const look = fortLook(p.skins, C2_DECO_READY, (k) => scene.textures.exists(k));
  const out: Phaser.GameObjects.Image[] = [];
  if (look.wallDeco) out.push(scene.add.image(x, topY, 'ch2-wall-deco-constellation').setOrigin(0.5, 0).setDisplaySize(720 * scale, 309 * scale).setDepth(depth + 0.01));
  if (look.fortFlag)
    for (const sx of [-1, 1]) {
      const f = scene.add.image(x + sx * FORT_FLAG.dx * scale, topY + FORT_FLAG.dy * scale, 'ch2-fort-flag').setOrigin(0.5, 1).setDisplaySize(FORT_FLAG.size * scale, FORT_FLAG.size * scale).setDepth(depth + 0.02);
      if (sx < 0) f.setFlipX(true); // 왼쪽 깃발은 바깥쪽으로 나부끼게
      out.push(f);
    }
  return out;
}

/** 요새 꾸미기 켜기 · 끄기(가진 것만) */
export function toggleFortDeco(p: PlayerProgress, w: FortDeco): PlayerProgress {
  const id = FORT_DECO_SKIN[w];
  if (!p.skins.owned.includes(id)) return p;
  return { ...p, skins: { ...p.skins, [w]: p.skins[w] === id ? null : id } };
}
