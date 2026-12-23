import Phaser from 'phaser';

/**
 * 1.1.0 도형 → 그림(기획팀 요청서 `기획팀_1.1.0_도형교체_그림요청.md`, Higgsfield 본 생성, scripts/process_art_110b.py).
 * 그림(b110-*)이 읽혀 있으면 같은 키의 도형 그림을 그 그림으로 다시 그린다. 없으면 도형 그대로(대체).
 * 파일은 화면 크기의 약 2배로 두고, 여기서 원래 도형과 **같은 캔버스 크기**에 비율을 지켜 가운데 맞춰 그린다
 * → 물리 몸통·setScale·충돌 판정은 예전과 같다. 탄(bolt-)은 꼬리까지 들어 있어 조금 넓게 만든다(투사체 그림과 같은 방식).
 */
export const SHAPE_ART: [key: string, w: number, h: number][] = [
  // 전투 아이템 4종(textures.ts, 44×44)
  ['item-box', 44, 44],
  ['item-potion', 44, 44],
  ['item-magnet', 44, 44],
  ['item-shield', 44, 44],
  // 경험치 보석 3등급·동전(GameScene makeGemTextures)
  ['gem-small', 20, 24],
  ['gem-medium', 28, 34],
  ['gem-large', 52, 52],
  ['coin', 22, 22],
  // 기본 공격 탄 8종(dragonArt drawBolts, 오른쪽을 향한 그림)
  ['bolt-lightning', 36, 24],
  ['bolt-poison', 34, 20],
  ['bolt-light', 38, 16],
  ['bolt-dark', 48, 32],
  ['bolt-rock', 32, 18],
  ['bolt-wind', 34, 22],
  ['bolt-water', 34, 20],
  ['bolt-crescent', 34, 24],
  // 적 투사체 2종(enemyArt)
  ['e-shot', 20, 20],
  ['e-shot-w', 20, 20], // 색을 입혀 쓰는 곳(패턴 탄)용 흰·회색 한 장(e-shot 그림에서 채도만 뺌, 도형 없음 → 없으면 e-shot)
  ['e-orb', 32, 32],
];

/** 처리한 파일 목록(art.ts에 b110-<키>로 등록) */
export const SHAPE_ART_KEYS = SHAPE_ART.map(([k]) => k);

/** 그림이 있는 키만 다시 그린다. only를 주면 그 키들만(보석처럼 따로 만드는 도형) */
export function applyShapeArt(scene: Phaser.Scene, only?: readonly string[]): void {
  for (const [key, w, h] of SHAPE_ART) {
    if (only && !only.includes(key)) continue;
    const art = `b110-${key}`;
    if (!scene.textures.exists(art)) continue;
    const src = scene.textures.get(art).getSourceImage() as HTMLImageElement;
    const sw = src.width || w;
    const sh = src.height || h;
    if (scene.textures.exists(key)) scene.textures.remove(key);
    const tex = scene.textures.createCanvas(key, w, h);
    if (!tex) continue;
    const ctx = tex.getContext();
    ctx.imageSmoothingQuality = 'high';
    const s = Math.min(w / sw, h / sh);
    const dw = sw * s;
    const dh = sh * s;
    ctx.drawImage(src, (w - dw) / 2, (h - dh) / 2, dw, dh);
    tex.refresh();
  }
}
