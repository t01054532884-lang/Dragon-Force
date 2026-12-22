/**
 * 신화 장비 칸(제작자 12/22 "1안 무지개 다이아" 확정 — 그림 public/art/frame/frame-mythic·slot-mythic, 장비 그림 equip-*-mythic).
 * 칸 컨테이너(kit.slot) 안에서 등급 색 바탕 바로 위, 아이콘 **뒤**에 칸 바탕(slot-mythic)과 테두리(frame-mythic)를 깔고,
 * 반짝임 3개는 아이콘 위에 얹는다. 그 뒤에 화면이 넣는 Lv.·장착·잠금 표시는 모두 이것들보다 위에 온다.
 * 보라 단색만 칠하면 영웅과 헷갈려서 칸 바탕은 꼭 그림을 쓴다(관리자팀 12/22).
 * 그림이 아직 안 읽혔으면(다른 화면에서 preload 전) 코드로 그린 테두리로 대신한다. 반짝임은 항상 코드 그림(그림 파일 없음).
 */
import Phaser from 'phaser';
import { MYTHIC_COLOR } from '../data/equipment';

export const MYTHIC_FRAME_KEY = 'frame-mythic';
export const MYTHIC_SLOT_KEY = 'slot-mythic';
const CODE_FRAME = 'mythic-frame-code';
const CODE_SPARK = 'mythic-spark-code';
const hex = (c: number) => `#${c.toString(16).padStart(6, '0')}`;

/** 코드 테두리(그림이 없을 때만 씀) */
function ensureCodeFrame(scene: Phaser.Scene): void {
  if (scene.textures.exists(CODE_FRAME)) return;
  const S = 256;
  const t = scene.textures.createCanvas(CODE_FRAME, S, S);
  if (!t) return;
  const ctx = t.getContext();
  const g = ctx.createLinearGradient(0, 0, S, S);
  g.addColorStop(0, hex(MYTHIC_COLOR.from));
  g.addColorStop(0.5, '#b8a4ff');
  g.addColorStop(1, hex(MYTHIC_COLOR.to));
  const rr = (x: number, y: number, w: number, h: number, r: number) => {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  };
  ctx.shadowColor = hex(MYTHIC_COLOR.to);
  ctx.shadowBlur = 14;
  ctx.lineWidth = 16;
  ctx.strokeStyle = g;
  rr(14, 14, S - 28, S - 28, 34);
  ctx.stroke();
  t.refresh();
}

/** 반짝임(네 갈래 별, 하늘빛 → 보라). 그림 파일이 없어서 테두리 그림이 있어도 항상 만든다 */
function ensureSpark(scene: Phaser.Scene): void {
  if (scene.textures.exists(CODE_SPARK)) return;
  const S = 48;
  const t = scene.textures.createCanvas(CODE_SPARK, S, S);
  if (!t) return;
  const ctx = t.getContext();
  const c = S / 2;
  const rg = ctx.createRadialGradient(c, c, 0, c, c, c);
  rg.addColorStop(0, 'rgba(255,255,255,1)');
  rg.addColorStop(0.35, 'rgba(190,235,255,0.9)');
  rg.addColorStop(1, 'rgba(150,120,255,0)');
  ctx.fillStyle = rg;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (Math.PI / 4) * i - Math.PI / 2;
    const r = i % 2 === 0 ? c : c * 0.28;
    const x = c + Math.cos(a) * r;
    const y = c + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
  t.refresh();
}

/** 반짝임 자리(테두리 위, 정해진 자리 — 추첨 난수를 쓰지 않음) */
const SPARK_AT: [number, number, number][] = [
  [-0.46, -0.46, 0],
  [0.48, -0.1, 700],
  [0.05, 0.48, 1300],
];

/**
 * kit.slot이 만든 칸 컨테이너(box)를 신화 칸으로 꾸민다. size는 slot을 만들 때 준 크기.
 * 순서: [등급 색 바탕(graphics)] → 칸 바탕 → 테두리 → [아이콘] → 반짝임 → (이후 화면이 넣는 Lv.·장착 표시)
 */
export function mythicSlot(scene: Phaser.Scene, box: Phaser.GameObjects.Container, size: number): void {
  ensureSpark(scene);
  const hasFrame = scene.textures.exists(MYTHIC_FRAME_KEY);
  if (!hasFrame) ensureCodeFrame(scene);
  const iconAt = Math.min(1, box.list.length); // kit.slot: 0 = 바탕 graphics, 1 = 아이콘
  const under: Phaser.GameObjects.Image[] = [];
  if (scene.textures.exists(MYTHIC_SLOT_KEY)) under.push(scene.add.image(0, -1, MYTHIC_SLOT_KEY).setDisplaySize(size, size));
  const frame = scene.add.image(0, 0, hasFrame ? MYTHIC_FRAME_KEY : CODE_FRAME).setDisplaySize(size * 1.1, size * 1.1);
  under.push(frame);
  under.forEach((o, i) => box.addAt(o, iconAt + i));
  scene.tweens.add({ targets: frame, alpha: 0.8, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
  const k = (size / 120) * 0.9;
  for (const [fx, fy, delay] of SPARK_AT) {
    const sp = scene.add.image(fx * size, fy * size, CODE_SPARK).setBlendMode(Phaser.BlendModes.ADD).setScale(0).setAlpha(0);
    scene.tweens.add({ targets: sp, scale: k, alpha: 1, angle: 90, duration: 420, delay, yoyo: true, repeat: -1, repeatDelay: 1400, ease: 'Sine.Out' });
    box.add(sp);
  }
}
