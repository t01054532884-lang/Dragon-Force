/**
 * 챕터 2 기어스 전장 포탑(기획 docs/plan/챕터2_드래곤개성_고유강화.md v0.2 3절, 제작자 아이디어) [임시 수치].
 * - 방어선 앞 6m 줄에 가로로 고르게(2대 = 1/3 · 2/3), 판 끝까지 서 있음(다시 설치 없음), 처음 2대 → 고유 "포탑 증설"로 최대 4대
 * - 0.9초마다 사거리 9m 안 자기 세로 칸의 가장 앞선 적에게 포탄(20%, 기존) + 맞은 자리 0.8m 작은 폭발(20%)
 * - 적보다 아래 층(그림자 4.9 위 · 적 5 아래), 포탄 · 작은 폭발은 적 예고(4~6)보다 아래
 * - 공용 "발사 개수"는 기어스에게 안 나옴(대수는 고유 카드로만), "공격 속도" = 포탑 발사 주기, "폭발 탄환" = 작은 폭발 반경 +30%
 * - 옆 칸이어도 같은 줄(옆 칸 60% 피해 규칙은 그대로). 가운데 드래곤을 좌우로 옮겨도 포탑은 제자리
 */
import type Phaser from 'phaser';
import { M } from '../data/stats';
import type { TurretField } from '../systems/BasicAttack';

export const GEARS_FIELD = {
  /** 방어선에서 앞(위)으로 */
  ahead: 6 * M,
  range: 9 * M,
  boomRadius: 0.8 * M,
  boomCoef: 0.2,
  /** 폭발 탄환 카드 1장마다 작은 폭발 반경 + */
  boomPerCard: 0.3,
  maxTurrets: 4,
  depth: 4.95,
  bulletDepth: 3.95,
  color: 0x80cbc4,
};

/** n대 자리: 화면 폭을 n칸으로 나눠 칸마다 1대, 2대일 때만 1/3 · 2/3(기획 표) */
export function gearsSpots(n: number, view: { x: number; width: number }, lineY: number): { x: number; y: number; x0: number; x1: number }[] {
  const y = lineY - GEARS_FIELD.ahead;
  return Array.from({ length: n }, (_, i) => {
    const x0 = view.x + (view.width * i) / n;
    const x1 = view.x + (view.width * (i + 1)) / n;
    const x = n === 2 ? view.x + (view.width * (i + 1)) / 3 : (x0 + x1) / 2;
    return { x, y, x0: i === 0 ? -Infinity : x0, x1: i === n - 1 ? Infinity : x1 };
  });
}

/** 포탑 화면 크기(px): 가운데 기어스 · 옆 칸(관리자팀 12/23) */
export const GEARS_SIZE = { main: 80, side: 70 };
/** 챕터 2용 포탑 텍스처: 원본(256px)을 선명하게 160px로(챕터 1 turret-gear는 50px라 키우면 흐림) */
export const GEARS_ART = { one: 'ch2-turret-gear', two: 'ch2-turret-gear-2', px: 160 };

/** 포탑 그림을 챕터 2 크기로 한 번 등록(원본 proj-turret · proj-turret2가 없으면 아무것도 안 함 → turret-gear 사용) */
export function registerGearsArt(scene: Phaser.Scene): void {
  for (const [key, src] of [[GEARS_ART.one, 'proj-turret'], [GEARS_ART.two, 'proj-turret2']] as const) {
    if (scene.textures.exists(key) || !scene.textures.exists(src)) continue;
    const img = scene.textures.get(src).getSourceImage() as CanvasImageSource & { width: number; height: number };
    const k = GEARS_ART.px / Math.max(img.width, img.height);
    const tex = scene.textures.createCanvas(key, Math.round(img.width * k), Math.round(img.height * k));
    if (!tex) continue;
    const ctx = tex.getContext();
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, tex.width, tex.height);
    tex.refresh();
  }
}

export function gearsField(view: () => { x: number; width: number }, lineY: () => number, size = GEARS_SIZE.main): TurretField {
  return {
    size,
    art: (evo) => (evo ? GEARS_ART.two : GEARS_ART.one),
    spots: (n) => gearsSpots(Math.min(n, GEARS_FIELD.maxTurrets), view(), lineY()),
    explosion: { radius: GEARS_FIELD.boomRadius, coef: GEARS_FIELD.boomCoef, color: GEARS_FIELD.color },
    depth: GEARS_FIELD.depth,
    bulletDepth: GEARS_FIELD.bulletDepth,
  };
}
