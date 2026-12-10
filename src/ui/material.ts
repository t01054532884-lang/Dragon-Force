import Phaser from 'phaser';

/**
 * 1.1.0 "AI 티 줄이기"(기획팀 문서 3-4): 화면마다 다른 재질의 판 — 나무(가죽 끈)·돌(룬 새김)·양피지.
 * 9칸 늘이기(nineslice) 한 장으로 크기가 달라도 모서리가 찌그러지지 않는다.
 * - Higgsfield 그림 `ui-panel-<wood|stone|parchment>`(public/art/ui, 2026-12-10)이 읽혀 있으면 그것을 쓰고(원본 512px을 절반 크기로 그려 모서리를 작게),
 * - 없으면 처음 한 번 캔버스에 임시 재질을 그려 같은 키로 등록한다(매 프레임 다시 그리는 Graphics 아님 — 토스 렉 규칙).
 * 남색 둥근 네모(kit.ts panel)는 작은 칩·태그에만 남긴다.
 */
export type Material = 'wood' | 'stone' | 'parch';

/** 9칸 늘이기 모서리 폭(그림 원본 기준 px). 그림을 바꾸면 이 값만 맞춘다 */
export const MATERIAL_SLICE: Record<Material, number> = { wood: 44, stone: 40, parch: 48 };
/** 판 위 글자 색(재질 밝기에 맞춤) */
export const MATERIAL_INK: Record<Material, number> = { wood: 0xfff3dc, stone: 0xe9eef5, parch: 0x4a2f17 };

const SIZE = 192;
export const materialKey = (m: Material) => `mat-${m}`;

/** 그림이 없으면 임시 재질을 한 번만 만든다(텍스처 관리자에 남아 장면이 바뀌어도 다시 안 그림) */
export function ensureMaterial(scene: Phaser.Scene, m: Material): string {
  const key = materialKey(m);
  const tm = scene.textures;
  if (tm.exists(key) && tm.get(key).key !== '__MISSING') {
    // art.ts 자리표시(작은 네모)는 진짜 그림이 아님 → 다시 그림
    const src = tm.get(key).getSourceImage() as { width?: number };
    if ((src.width ?? 0) >= 64) return key;
    tm.remove(key);
  }
  const canvas = tm.createCanvas(key, SIZE, SIZE);
  if (!canvas) return key;
  const ctx = canvas.getContext();
  if (m === 'wood') drawWood(ctx);
  else if (m === 'stone') drawStone(ctx);
  else drawParch(ctx);
  canvas.refresh();
  return key;
}

/** 그림 판 키와 9칸 모서리 폭(그림 512px 기준, scripts/process_art_110.py로 잰 테두리 두께 + 여유) */
const ART_PANEL: Record<Material, { key: string; slice: number }> = {
  wood: { key: 'ui-panel-wood', slice: 90 },
  stone: { key: 'ui-panel-stone', slice: 84 },
  parch: { key: 'ui-panel-parchment', slice: 80 },
};
/** 그림 판을 화면에 그릴 배율(512px 그림의 모서리를 화면에서 절반으로) */
const ART_SCALE = 0.5;

/** 재질 판 하나(가운데 기준). 돌려주는 컨테이너에 글자·버튼을 add 하면 된다 */
export function matPanel(scene: Phaser.Scene, x: number, y: number, w: number, h: number, m: Material, opts: { shadow?: boolean } = {}) {
  const parts: Phaser.GameObjects.GameObject[] = [];
  if (opts.shadow !== false) parts.push(scene.add.rectangle(3, 8, w - 6, h - 4, 0x000000, 0.32));
  const art = ART_PANEL[m];
  if (scene.textures.exists(art.key)) {
    // 작은 판이면 배율을 더 줄여 모서리가 판의 절반을 넘지 않게
    const sc = Math.min(ART_SCALE, (Math.min(w, h) / 2 - 1) / art.slice);
    parts.push(scene.add.nineslice(0, 0, art.key, undefined, w / sc, h / sc, art.slice, art.slice, art.slice, art.slice).setScale(sc));
  } else {
    const key = ensureMaterial(scene, m);
    const s = Math.min(MATERIAL_SLICE[m], Math.floor(Math.min(w, h) / 2) - 1);
    parts.push(scene.add.nineslice(0, 0, key, undefined, w, h, s, s, s, s));
  }
  return scene.add.container(x, y, parts).setSize(w, h);
}

/** 그림 리본(나무·돌 간판, 768px 그림): 판 가운데 글자 자리 비율 cy. 그림이 없으면 null(호출하는 쪽이 예전 리본) */
const ART_RIBBON: Record<'wood' | 'stone', { key: string; cy: number }> = {
  wood: { key: 'ui-ribbon-wood', cy: 0.53 },
  stone: { key: 'ui-ribbon-stone', cy: 0.53 },
};
export function matRibbon(scene: Phaser.Scene, x: number, y: number, w: number, title: string, m: 'wood' | 'stone' = 'wood'): Phaser.GameObjects.Container | null {
  const art = ART_RIBBON[m];
  if (!scene.textures.exists(art.key)) return null;
  const img = scene.add.image(0, 0, art.key);
  const sc = w / img.width;
  img.setScale(sc);
  const ty = (art.cy - 0.5) * img.height * sc;
  const t = scene.add.text(0, ty, title, { fontFamily: 'Pretendard, "Noto Sans KR", sans-serif', fontSize: `${Math.round(img.height * sc * 0.2)}px`, fontStyle: 'bold', color: '#fff6e0', stroke: '#3a2410', strokeThickness: 6 }).setOrigin(0.5);
  return scene.add.container(x, y, [img, t]);
}

/**
 * 화면 판(줄·카드)을 재질 그림으로: kit2.plate 자리에 쓴다. gold = 금테(받을 수 있음·선택됨), dim = 어둡게(받음·잠김).
 * 재질 그림이 없으면 matPanel이 임시 무늬로 그린다.
 */
export function matPlate(scene: Phaser.Scene, x: number, y: number, w: number, h: number, m: Material, opts: { gold?: boolean; dim?: boolean } = {}) {
  const c = matPanel(scene, x, y, w, h, m);
  if (opts.dim) c.add(scene.add.rectangle(0, 0, w - 12, h - 12, 0x05040a, 0.4));
  if (opts.gold) c.add(scene.add.rectangle(0, 0, w + 4, h + 4).setStrokeStyle(4, 0xffd54f, 1));
  return c;
}

// ---------- 임시 재질(그림이 오기 전) ----------
type Ctx = CanvasRenderingContext2D;

function rr(ctx: Ctx, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** 결정적 난수(매번 같은 무늬) */
function rng(seed: number) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

function drawWood(ctx: Ctx) {
  const r = rng(7);
  rr(ctx, 2, 2, SIZE - 4, SIZE - 4, 18);
  ctx.fillStyle = '#2a170b';
  ctx.fill();
  rr(ctx, 8, 8, SIZE - 16, SIZE - 16, 13);
  const g = ctx.createLinearGradient(0, 0, 0, SIZE);
  g.addColorStop(0, '#9a6236');
  g.addColorStop(1, '#6e3f1f');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.save();
  ctx.clip();
  // 판자 이음새 + 나뭇결
  for (let y = 8; y < SIZE; y += 46) {
    ctx.fillStyle = 'rgba(30,14,5,0.55)';
    ctx.fillRect(8, y, SIZE - 16, 3);
  }
  ctx.strokeStyle = 'rgba(40,20,8,0.28)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 26; i++) {
    const y = 10 + r() * (SIZE - 20);
    ctx.beginPath();
    ctx.moveTo(8, y);
    ctx.bezierCurveTo(60, y + (r() - 0.5) * 8, 130, y + (r() - 0.5) * 8, SIZE - 8, y + (r() - 0.5) * 4);
    ctx.stroke();
  }
  ctx.restore();
  // 가죽 끈 모서리 + 못
  ctx.fillStyle = '#3b2212';
  for (const [x, y] of [[8, 8], [SIZE - 38, 8], [8, SIZE - 38], [SIZE - 38, SIZE - 38]]) ctx.fillRect(x, y, 30, 30);
  ctx.fillStyle = '#c9a25a';
  for (const [x, y] of [[23, 23], [SIZE - 23, 23], [23, SIZE - 23], [SIZE - 23, SIZE - 23]]) {
    ctx.beginPath();
    ctx.arc(x, y, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(255,220,170,0.25)';
  ctx.lineWidth = 2;
  rr(ctx, 9, 9, SIZE - 18, SIZE - 18, 12);
  ctx.stroke();
}

function drawStone(ctx: Ctx) {
  const r = rng(11);
  rr(ctx, 2, 2, SIZE - 4, SIZE - 4, 10);
  ctx.fillStyle = '#15181f';
  ctx.fill();
  rr(ctx, 7, 7, SIZE - 14, SIZE - 14, 7);
  const g = ctx.createLinearGradient(0, 0, SIZE, SIZE);
  g.addColorStop(0, '#5b6270');
  g.addColorStop(1, '#3b414d');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.save();
  ctx.clip();
  // 얼룩·잔 금
  for (let i = 0; i < 90; i++) {
    ctx.fillStyle = `rgba(${r() < 0.5 ? '0,0,0' : '255,255,255'},${0.04 + r() * 0.06})`;
    ctx.beginPath();
    ctx.arc(r() * SIZE, r() * SIZE, 2 + r() * 9, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(15,17,22,0.45)';
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 5; i++) {
    let x = 20 + r() * (SIZE - 40);
    let y = 20 + r() * (SIZE - 40);
    ctx.beginPath();
    ctx.moveTo(x, y);
    for (let k = 0; k < 4; k++) ctx.lineTo((x += (r() - 0.5) * 30), (y += (r() - 0.5) * 30));
    ctx.stroke();
  }
  ctx.restore();
  // 안쪽 새김 테두리(룬 줄)
  ctx.strokeStyle = 'rgba(160,200,230,0.35)';
  ctx.lineWidth = 2;
  rr(ctx, 18, 18, SIZE - 36, SIZE - 36, 4);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.16)';
  ctx.beginPath();
  ctx.moveTo(10, 10);
  ctx.lineTo(SIZE - 10, 10);
  ctx.stroke();
}

function drawParch(ctx: Ctx) {
  const r = rng(5);
  // 살짝 울퉁불퉁한 가장자리
  ctx.beginPath();
  const pts: [number, number][] = [];
  const n = 40;
  for (let i = 0; i < n; i++) {
    const t = (i / n) * 4;
    const side = Math.floor(t);
    const f = t - side;
    const j = (r() - 0.5) * 3;
    const a = 6 + j;
    const b = SIZE - 6 + j;
    const p = 6 + f * (SIZE - 12);
    pts.push(side === 0 ? [p, a] : side === 1 ? [b, p] : side === 2 ? [SIZE - p, b] : [a, SIZE - p]);
  }
  ctx.moveTo(pts[0][0], pts[0][1]);
  pts.forEach(([x, y]) => ctx.lineTo(x, y));
  ctx.closePath();
  ctx.fillStyle = '#5a3a1c';
  ctx.fill();
  ctx.save();
  ctx.clip();
  const g = ctx.createRadialGradient(SIZE / 2, SIZE / 2, 20, SIZE / 2, SIZE / 2, SIZE * 0.72);
  g.addColorStop(0, '#f4e3bf');
  g.addColorStop(0.75, '#e2c48f');
  g.addColorStop(1, '#b98d55');
  ctx.fillStyle = g;
  ctx.fillRect(8, 8, SIZE - 16, SIZE - 16);
  for (let i = 0; i < 70; i++) {
    ctx.fillStyle = `rgba(120,80,30,${0.03 + r() * 0.05})`;
    ctx.beginPath();
    ctx.arc(r() * SIZE, r() * SIZE, 1 + r() * 7, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
