/**
 * 신화 장비 테두리(관리자팀 12/21): 신화 그림·테두리 그림(Higgsfield)은 12/25 뒤에 만든다.
 * 그 전에는 전설 그림 위에 코드 테두리(진홍 → 금 그라데이션 외곽선 + 반짝임)를 임시로 쓴다.
 * 그림 키 `frame-mythic`(테두리)·`frame-mythic-spark`(반짝임)가 들어오면 그 그림을 쓰고, 코드 그림은 쓰지 않는다.
 */
import Phaser from 'phaser';
import { MYTHIC_COLOR } from '../data/equipment';

/** 12/25 Higgsfield 그림 키(비워 둠 — 그림이 들어오면 art.ts에 파일만 등록) */
export const MYTHIC_FRAME_KEY = 'frame-mythic';
export const MYTHIC_SPARK_KEY = 'frame-mythic-spark';
const CODE_FRAME = 'mythic-frame-code';
const CODE_SPARK = 'mythic-spark-code';
const hex = (c: number) => `#${c.toString(16).padStart(6, '0')}`;

/** 코드 테두리·반짝임 그림을 한 번만 만든다(캔버스 그라데이션 → 텍스처) */
function ensureCodeArt(scene: Phaser.Scene): void {
  if (!scene.textures.exists(CODE_FRAME)) {
    const S = 256;
    const t = scene.textures.createCanvas(CODE_FRAME, S, S);
    if (t) {
      const ctx = t.getContext();
      const g = ctx.createLinearGradient(0, 0, S, S);
      g.addColorStop(0, hex(MYTHIC_COLOR.from));
      g.addColorStop(0.5, '#ff6a3d');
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
      ctx.shadowColor = hex(MYTHIC_COLOR.from);
      ctx.shadowBlur = 14;
      ctx.lineWidth = 16;
      ctx.strokeStyle = g;
      rr(14, 14, S - 28, S - 28, 34);
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(255,240,200,0.9)';
      rr(26, 26, S - 52, S - 52, 26);
      ctx.stroke();
      t.refresh();
    }
  }
  if (!scene.textures.exists(CODE_SPARK)) {
    const S = 48;
    const t = scene.textures.createCanvas(CODE_SPARK, S, S);
    if (t) {
      const ctx = t.getContext();
      const c = S / 2;
      const rg = ctx.createRadialGradient(c, c, 0, c, c, c);
      rg.addColorStop(0, 'rgba(255,255,255,1)');
      rg.addColorStop(0.35, 'rgba(255,214,120,0.9)');
      rg.addColorStop(1, 'rgba(255,120,60,0)');
      ctx.fillStyle = rg;
      ctx.beginPath();
      // 네 갈래 별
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
  }
}

/** 반짝임 자리(테두리 위, 정해진 자리 — 추첨 난수를 쓰지 않음) */
const SPARK_AT: [number, number, number][] = [
  [-0.46, -0.46, 0],
  [0.48, -0.1, 700],
  [0.05, 0.48, 1300],
];

/**
 * 신화 테두리 한 벌(테두리 + 반짝임 3개)을 x, y 가운데에 size 크기로 만든다. 만든 것들을 돌려주니 화면의 지울 목록에 넣는다.
 * container를 주면 그 안에(좌표는 container 기준) 넣는다.
 */
export function mythicFrame(scene: Phaser.Scene, x: number, y: number, size: number, container?: Phaser.GameObjects.Container): Phaser.GameObjects.GameObject[] {
  const art = scene.textures.exists(MYTHIC_FRAME_KEY);
  if (!art) ensureCodeArt(scene);
  const out: Phaser.GameObjects.GameObject[] = [];
  const frame = scene.add.image(x, y, art ? MYTHIC_FRAME_KEY : CODE_FRAME).setDisplaySize(size * 1.1, size * 1.1);
  out.push(frame);
  scene.tweens.add({ targets: frame, alpha: 0.75, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
  const sparkKey = scene.textures.exists(MYTHIC_SPARK_KEY) ? MYTHIC_SPARK_KEY : CODE_SPARK;
  for (const [fx, fy, delay] of SPARK_AT) {
    const sp = scene.add.image(x + fx * size, y + fy * size, sparkKey).setBlendMode(Phaser.BlendModes.ADD).setScale(0).setAlpha(0);
    const k = (size / 120) * 0.9;
    scene.tweens.add({ targets: sp, scale: k, alpha: 1, angle: 90, duration: 420, delay, yoyo: true, repeat: -1, repeatDelay: 1400, ease: 'Sine.Out' });
    out.push(sp);
  }
  if (container) container.add(out);
  return out;
}
