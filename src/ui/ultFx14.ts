import Phaser from 'phaser';
import { BattleFx } from '../fx/BattleFx';

/**
 * 필살기 전장 연출 14종(2026-11-28 제작자 승인, docs/ULT_FX_PLAN.md) — 예전엔 모두 "위→아래 띠 쓸기" 한 틀이었다.
 * 규칙: 드래곤마다 움직임의 형태가 다르다(색·무기만 바꾼 같은 틀 금지). 모두 화면 전체(광역).
 * 새 그림 없이 그 드래곤의 전장 효과 그림(key)을 잘라 쓰거나 도형·입자·카메라로.
 * 화면 고정(fix가 scrollFactor 0 + 깊이), 1~1.6초 안에 모두 정리된다.
 */
export type Fix = <G extends Phaser.GameObjects.GameObject>(g: G) => G;
export type Motion14 = 'freeze' | 'net' | 'rain' | 'cross' | 'meteor' | 'tornado' | 'swords' | 'bloom' | 'pulse' | 'xslash' | 'mirror' | 'timestop' | 'collapse' | 'curtain';
interface Ctx { scene: Phaser.Scene; key: string; color: number; add: boolean; W: number; H: number; fix: Fix; cx: number; cy: number }

const R = Phaser.Math.Between;
/** 저사양(전투 중 프레임이 계속 낮아 BattleFx.quality가 내려가면) 입자 수를 60%로 */
const N = (n: number): number => Math.max(1, Math.round(n * (BattleFx.quality < 1 ? 0.6 : 1)));
const ADD = Phaser.BlendModes.ADD;
function tint(c: Ctx, color: number, alpha: number, delay = 0, hold = 300): void {
  const r = c.fix(c.scene.add.rectangle(c.W / 2, c.H / 2, c.W, c.H, color, 1).setAlpha(0));
  c.scene.tweens.add({ targets: r, alpha, delay, duration: 200, yoyo: true, hold, onComplete: () => r.destroy() });
}
function later(c: Ctx, ms: number, fn: () => void): void {
  c.scene.tweens.addCounter({ from: 0, to: 1, duration: Math.max(1, ms), onComplete: fn });
}
function dot(c: Ctx, x: number, y: number, r: number, color: number, a = 0.95): Phaser.GameObjects.Arc {
  return c.fix(c.scene.add.circle(x, y, r, color, a).setBlendMode(ADD));
}
/** 들쭉날쭉한 선(번개·금) */
function jag(g: Phaser.GameObjects.Graphics, x1: number, y1: number, x2: number, y2: number, seg: number, amp: number): void {
  g.beginPath();
  g.moveTo(x1, y1);
  for (let i = 1; i < seg; i++) {
    const t = i / seg;
    g.lineTo(x1 + (x2 - x1) * t + R(-amp, amp), y1 + (y2 - y1) * t + R(-amp, amp));
  }
  g.lineTo(x2, y2);
  g.strokePath();
}
function burst(c: Ctx, x: number, y: number, n: number, dist: number, colors: number[], ms = 600, size = 6): void {
  n = N(n);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + Math.random() * 0.5, d = dist * (0.5 + Math.random() * 0.7);
    const p = dot(c, x, y, R(Math.max(2, size - 3), size + 2), colors[i % colors.length]);
    c.scene.tweens.add({ targets: p, x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, alpha: 0, scale: 0.4, duration: ms * (0.7 + Math.random() * 0.5), ease: 'Quad.Out', onComplete: () => p.destroy() });
  }
}
/** 1.0.8: 가장자리가 부드럽게 사라지는 빛줄기 텍스처(가로 그라데이션) — 단색 직사각형 대신 */
function softBeam(c: Ctx, w: number, len: number, color: number, alpha: number, angle = 0): Phaser.GameObjects.Image {
  const tm = c.scene.textures;
  if (!tm.exists('fx-beam-soft')) {
    const cv = tm.createCanvas('fx-beam-soft', 64, 4);
    const ctx = cv!.getContext();
    const gr = ctx.createLinearGradient(0, 0, 64, 0);
    gr.addColorStop(0, 'rgba(255,255,255,0)');
    gr.addColorStop(0.35, 'rgba(255,255,255,0.55)');
    gr.addColorStop(0.5, 'rgba(255,255,255,1)');
    gr.addColorStop(0.65, 'rgba(255,255,255,0.55)');
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = gr;
    ctx.fillRect(0, 0, 64, 4);
    cv!.refresh();
  }
  // 텍스처 가로 = 빛줄기 폭, 세로 = 길이(세로 빔 기준) → angle로 돌림
  return c.scene.add.image(0, 0, 'fx-beam-soft').setDisplaySize(w, len).setTint(color).setAlpha(alpha).setAngle(angle).setBlendMode(ADD);
}
/** 전장 효과 그림을 조각처럼 하나 */
function piece(c: Ctx, x: number, y: number, w: number): Phaser.GameObjects.Image {
  const im = c.fix(c.scene.add.image(x, y, c.key));
  if (c.add) im.setBlendMode(ADD);
  im.setScale(w / im.width);
  return im;
}
/** 화면 안 적 위치(화면 좌표) */
function enemiesOnScreen(c: Ctx, max: number): { x: number; y: number }[] {
  const s = c.scene as unknown as { enemies?: Phaser.GameObjects.Group };
  const cam = c.scene.cameras.main;
  const out: { x: number; y: number }[] = [];
  for (const o of (s.enemies?.getChildren() ?? []) as Phaser.GameObjects.Image[]) {
    if (!o.active) continue;
    const x = (o.x - cam.worldView.x) * cam.zoom, y = (o.y - cam.worldView.y) * cam.zoom;
    if (x > 0 && x < c.W && y > 80 && y < c.H) out.push({ x, y });
    if (out.length >= max) break;
  }
  return out;
}

// ── 빙하 절대영도: 가장자리 → 안쪽 결빙, 가운데부터 금 → 산산조각 ──
function freeze(c: Ctx): void {
  const { scene, W, H, fix, color } = c;
  const edges = [
    fix(scene.add.rectangle(W / 2, 0, W, 1, 0xdff6ff, 0.55).setOrigin(0.5, 0)),
    fix(scene.add.rectangle(W / 2, H, W, 1, 0xdff6ff, 0.55).setOrigin(0.5, 1)),
    fix(scene.add.rectangle(0, H / 2, 1, H, 0xdff6ff, 0.55).setOrigin(0, 0.5)),
    fix(scene.add.rectangle(W, H / 2, 1, H, 0xdff6ff, 0.55).setOrigin(1, 0.5)),
  ];
  scene.tweens.add({ targets: [edges[0], edges[1]], displayHeight: H * 0.55, duration: 520, ease: 'Cubic.Out' });
  scene.tweens.add({ targets: [edges[2], edges[3]], displayWidth: W * 0.55, duration: 520, ease: 'Cubic.Out' });
  const frost = piece(c, W / 2, H / 2, W * 1.3).setAlpha(0);
  scene.tweens.add({ targets: frost, alpha: 0.6, duration: 520 });
  later(c, 560, () => {
    const g = fix(scene.add.graphics().setBlendMode(ADD));
    g.lineStyle(4, 0xffffff, 1);
    for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 2 + Math.random() * 0.3; jag(g, c.cx, c.cy, c.cx + Math.cos(a) * W, c.cy + Math.sin(a) * W, 7, 18); }
    scene.cameras.main.shake(260, 0.01);
    later(c, 220, () => {
      g.destroy();
      [...edges, frost].forEach((o) => scene.tweens.add({ targets: o, alpha: 0, duration: 300, onComplete: () => o.destroy() }));
      for (let i = 0; i < N(34); i++) {
        const sh = fix(scene.add.triangle(R(0, W), R(0, H), 0, 0, R(14, 30), R(4, 12), R(4, 14), R(18, 34), i % 3 ? 0xe8f8ff : color, 0.9).setBlendMode(ADD));
        const a = Math.atan2(sh.y - c.cy, sh.x - c.cx);
        scene.tweens.add({ targets: sh, x: sh.x + Math.cos(a) * R(80, 200), y: sh.y + Math.sin(a) * R(80, 200) + 60, angle: R(-200, 200), alpha: 0, duration: R(500, 800), ease: 'Quad.Out', onComplete: () => sh.destroy() });
      }
    });
  });
}

// ── 옐로 천둥 그물: 점마다 낙뢰 → 점끼리 번개 줄 → 그물 전체가 번쩍 ──
// 1.0.7: 낙뢰는 번개 줄기 그림, 꽂힌 점엔 전기 구, 마지막 번쩍에 구가 한꺼번에 터짐
function net(c: Ctx): void {
  const { scene, W, H, fix, color } = c;
  if (!has(c, 'yellow')) return netOld(c);
  const pts = Array.from({ length: 9 }, (_, i) => ({ x: (W * ((i % 3) + 0.5)) / 3 + R(-60, 60), y: H * (0.2 + Math.floor(i / 3) * 0.27) + R(-50, 50) }));
  pts.sort(() => Math.random() - 0.5);
  const orbs: Phaser.GameObjects.Image[] = [];
  pts.forEach((p, i) => later(c, i * 60, () => {
    const bolt = X(c, 'yellow', 'bolt', p.x + R(-20, 20), p.y).setOrigin(0.5, 1).setBlendMode(ADD);
    const bs = (p.y + 60) / bolt.height;
    bolt.setScale(bs * 0.8, bs).setAlpha(1);
    scene.tweens.add({ targets: bolt, alpha: 0, scaleX: bs * 0.5, delay: 90, duration: 200, onComplete: () => bolt.destroy() });
    const orb = X(c, 'yellow', 'orb', p.x, p.y).setBlendMode(ADD).setScale(0);
    orbs.push(orb);
    scene.tweens.add({ targets: orb, scale: 110 / orb.width, angle: 180, duration: 220, ease: 'Back.Out' });
    scene.tweens.add({ targets: orb, angle: '+=360', duration: 900, repeat: 1 });
    burst(c, p.x, p.y, 6, 70, [0xffffff, color], 300, 5);
    scene.cameras.main.shake(60, 0.004);
  }));
  later(c, 9 * 60 + 60, () => {
    const g = fix(scene.add.graphics().setBlendMode(ADD));
    pts.forEach((p) => {
      const near = pts.filter((q) => q !== p).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y)).slice(0, 2);
      near.forEach((q) => { g.lineStyle(10, color, 0.55); jag(g, p.x, p.y, q.x, q.y, 7, 16); g.lineStyle(3, 0xffffff, 1); jag(g, p.x, p.y, q.x, q.y, 7, 10); });
    });
    tint(c, color, 0.28, 0, 140);
    scene.cameras.main.shake(220, 0.01);
    scene.tweens.add({ targets: g, alpha: { from: 1, to: 0 }, duration: 480, delay: 180, onComplete: () => g.destroy() });
    later(c, 220, () => orbs.forEach((o) => {
      scene.tweens.killTweensOf(o);
      scene.tweens.add({ targets: o, scale: o.scale * 2.4, alpha: 0, duration: 320, ease: 'Quad.Out', onComplete: () => o.destroy() });
      burst(c, o.x, o.y, 8, 110, [0xffffff, color, 0xfff59d], 420, 6);
    }));
  });
}

// (예전 연출 — 그림이 없을 때만)
function netOld(c: Ctx): void {
  const { scene, W, H, fix, color } = c;
  const pts = Array.from({ length: 9 }, (_, i) => ({ x: (W * ((i % 3) + 0.5)) / 3 + R(-60, 60), y: H * (0.2 + Math.floor(i / 3) * 0.27) + R(-50, 50) }));
  pts.sort(() => Math.random() - 0.5);
  pts.forEach((p, i) => later(c, i * 60, () => {
    const g = fix(scene.add.graphics().setBlendMode(ADD));
    g.lineStyle(6, color, 1); jag(g, p.x + R(-40, 40), -20, p.x, p.y, 8, 22);
    g.lineStyle(2, 0xffffff, 1); jag(g, p.x + R(-20, 20), -20, p.x, p.y, 8, 10);
    const f = dot(c, p.x, p.y, 34, 0xffffff, 0.9);
    scene.tweens.add({ targets: [g, f], alpha: 0, duration: 260, onComplete: () => { g.destroy(); f.destroy(); } });
  }));
  later(c, 9 * 60 + 60, () => {
    const g = fix(scene.add.graphics().setBlendMode(ADD));
    g.lineStyle(5, color, 1);
    pts.forEach((p) => {
      const near = pts.filter((q) => q !== p).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y)).slice(0, 2);
      near.forEach((q) => jag(g, p.x, p.y, q.x, q.y, 6, 14));
    });
    g.lineStyle(2, 0xffffff, 1);
    pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; jag(g, p.x, p.y, q.x, q.y, 6, 8); });
    tint(c, color, 0.25, 0, 120);
    scene.cameras.main.shake(200, 0.008);
    scene.tweens.add({ targets: g, alpha: { from: 1, to: 0 }, duration: 500, delay: 160, onComplete: () => g.destroy() });
    pts.forEach((p) => burst(c, p.x, p.y, 6, 60, [0xffffff, color], 400, 5));
  });
}

// ── 그린 독의 폭우: 비스듬한 독비 → 떨어진 자리마다 웅덩이가 퍼졌다 거품으로 터짐 ──
function rain(c: Ctx): void {
  const { scene, W, H, fix, color } = c;
  tint(c, 0x1d3b0a, 0.3, 0, 800);
  for (let i = 0; i < N(70); i++) {
    const x = R(-100, W), y = R(-200, H - 100);
    const d = fix(scene.add.rectangle(x, y, 4, 34, i % 3 ? color : 0xd4ff8a, 0.85).setAngle(-20).setBlendMode(ADD));
    d.setAlpha(0);
    scene.tweens.add({ targets: d, x: x + 90, y: y + 260, alpha: { from: 0.9, to: 0.2 }, delay: R(0, 600), duration: 320, onComplete: () => d.destroy() });
  }
  for (let i = 0; i < 14; i++) {
    const x = R(40, W - 40), y = R(Math.round(H * 0.25), H - 60);
    // 1.0.8: 타원 대신 독 웅덩이 그림(맹독 궤적 그림, 없으면 예전 타원)
    const pd: Phaser.GameObjects.Ellipse | Phaser.GameObjects.Image = scene.textures.exists('fx-venom-trail')
      ? fix(scene.add.image(x, y, 'fx-venom-trail')).setDisplaySize(150, 56).setAlpha(0.9)
      : fix(scene.add.ellipse(x, y, 120, 50, color, 0.55));
    const sx = pd.scaleX, sy = pd.scaleY, k = R(8, 14) / 10;
    pd.setScale(0);
    scene.tweens.add({ targets: pd, scaleX: sx * k, scaleY: sy * k, delay: 200 + i * 40, duration: 380, ease: 'Back.Out' });
    later(c, 700 + i * 30, () => {
      for (let b = 0; b < 4; b++) {
        const bb = fix(scene.add.image(x + R(-40, 40), y + R(-12, 12), 'fx-dot').setTint(b % 2 ? 0xd4ff8a : color).setBlendMode(ADD).setDisplaySize(R(14, 24), R(14, 24))); // 1.0.8: 거품은 빛 입자
        scene.tweens.add({ targets: bb, y: bb.y - R(30, 70), scale: 1.6, alpha: 0, duration: R(350, 550), onComplete: () => bb.destroy() });
      }
      scene.tweens.add({ targets: pd, alpha: 0, scaleX: pd.scaleX * 1.3, duration: 350, onComplete: () => pd.destroy() });
    });
  }
}

// ── 화이트 성광의 기둥: 드래곤 자리 빛의 십자가가 펼쳐져 천천히 돌며 화면을 훑음 ──
function cross(c: Ctx): void {
  const { scene, W, H, fix, color } = c;
  const L = Math.hypot(W, H) * 1.2;
  const box = fix(scene.add.container(c.cx, c.cy));
  // 1.0.8: 단색 직사각형 대신 가장자리가 부드러운 빛줄기 + 가운데 방사광 그림(fx-unlock-rays)이 함께 돎
  const beams: Phaser.GameObjects.Image[] = [
    softBeam(c, 12, L, color, 0.8), softBeam(c, 12, L, color, 0.8, 90), // 예전 직사각형(폭 10)과 비슷하게
    softBeam(c, 6, L, 0xffffff, 0.95), softBeam(c, 6, L, 0xffffff, 0.95, 90),
  ];
  for (let k = 0; k < 8; k++) beams.push(softBeam(c, 8, L, 0xfff8d0, 0.45, 22.5 + k * 45));
  box.add(beams);
  if (scene.textures.exists('fx-unlock-rays')) {
    const rays = scene.add.image(0, 0, 'fx-unlock-rays').setBlendMode(ADD).setDisplaySize(W * 0.7, W * 0.7).setAlpha(0.45);
    box.add(rays);
    scene.tweens.add({ targets: rays, angle: -60, duration: 1300 });
  }
  box.setScale(0.1, 1);
  scene.tweens.add({ targets: box, scaleX: 1, duration: 260, ease: 'Expo.Out' });
  for (const b of [beams[0], beams[1]]) scene.tweens.add({ targets: b, scaleX: { from: b.scaleX, to: b.scaleX * 9 }, duration: 500, ease: 'Cubic.Out' }); // 그림 빔은 scaleX 1 = 원본 64px라 제 크기 기준으로 ×9
  scene.tweens.add({ targets: box, angle: 45, duration: 1100, ease: 'Sine.InOut' });
  scene.tweens.add({ targets: box, alpha: 0, delay: 900, duration: 450, onComplete: () => box.destroy() });
  const core = dot(c, c.cx, c.cy, 60, 0xffffff, 1);
  scene.tweens.add({ targets: core, scale: 3, alpha: 0, duration: 600, onComplete: () => core.destroy() });
  tint(c, 0xfff6d8, 0.25, 0, 500);
}

// ── 스톤 운석 낙하: 그림자 예고 → 큰 운석 3개가 비스듬히 차례로 충돌 ──
function meteor(c: Ctx): void {
  const { scene, W, H, fix, color } = c;
  const tg = [{ x: W * 0.28, y: H * 0.38 }, { x: W * 0.72, y: H * 0.55 }, { x: W * 0.4, y: H * 0.78 }];
  tg.forEach((t, i) => {
    const sh = fix(scene.add.ellipse(t.x, t.y, 200, 80, 0x000000, 0.35));
    sh.setScale(0.3);
    scene.tweens.add({ targets: sh, scale: 1, duration: 300 + i * 220 });
    // 1.0.8: 갈색 원·직사각형 꼬리 대신 불타는 운석 그림(꼬리 포함, 오른쪽 위 → 왼쪽 아래로 떨어지게 좌우 뒤집음) + 빛
    const hasRock = scene.textures.exists('fx-meteor-rock');
    const rock: Phaser.GameObjects.Image | Phaser.GameObjects.Arc = hasRock
      ? fix(scene.add.image(t.x + 420, t.y - 700, 'fx-meteor-rock')).setFlipX(true).setDisplaySize(300, 300).setRotation(-0.35)
      : fix(scene.add.circle(t.x + 420, t.y - 700, 78, 0x4e342e, 1).setStrokeStyle(16, 0xff8a3d, 1));
    const glow = fix(scene.add.image(rock.x, rock.y, 'fx-dot').setTint(0xff7a1a).setDisplaySize(260, 260).setAlpha(0.7).setBlendMode(ADD));
    const trail = hasRock ? glow : fix(scene.add.rectangle(rock.x, rock.y, 90, 420, 0xff7a1a, 0.75).setOrigin(0.5, 0).setAngle(-31 + 180).setBlendMode(ADD));
    scene.tweens.add({ targets: [rock, glow, trail], x: t.x, y: t.y, delay: i * 260, duration: 420, ease: 'Quad.In', onComplete: () => {
      rock.destroy(); glow.destroy(); trail.destroy(); sh.destroy();
      scene.cameras.main.shake(220, 0.016);
      // 1.0.8 리뷰: 흰 원판·넓은 동심원 고리 대신 — 가장자리가 부드러운 짧은 착탄 섬광 + 흙먼지 폭발 + 바닥 균열 + 바위 파편
      const fl = fix(scene.add.image(t.x, t.y, 'fx-dot').setTint(0xffe0a0).setBlendMode(ADD).setDisplaySize(160, 160));
      scene.tweens.add({ targets: fl, displayWidth: 300, displayHeight: 300, alpha: 0, duration: 220, onComplete: () => fl.destroy() });
      const cr = piece(c, t.x, t.y, 520);
      cr.setScale(cr.scale * 0.3);
      scene.tweens.add({ targets: cr, scale: cr.scale * 3.3, alpha: 0, duration: 800, ease: 'Quad.Out', onComplete: () => cr.destroy() });
      if (scene.textures.exists('fx-fault-crack')) {
        for (let k = 0; k < 4; k++) {
          const a = (k / 4) * Math.PI * 2 + R(-30, 30) / 100;
          const ck = fix(scene.add.image(t.x, t.y, 'fx-fault-crack').setOrigin(0, 0.5).setRotation(a).setDisplaySize(30, 40));
          scene.tweens.add({ targets: ck, displayWidth: R(170, 230), duration: 180, ease: 'Quad.Out' });
          scene.tweens.add({ targets: ck, alpha: 0, delay: 500, duration: 400, onComplete: () => ck.destroy() });
        }
      }
      if (scene.textures.exists('fx-rock-wave')) {
        const rw = fix(scene.add.image(t.x, t.y, 'fx-rock-wave').setDisplaySize(120, 120).setRotation(R(0, 314) / 100));
        scene.tweens.add({ targets: rw, displayWidth: 380, displayHeight: 380, alpha: 0, duration: 520, ease: 'Cubic.Out', onComplete: () => rw.destroy() });
      }
      // 흙먼지: 갈색·회색 빛 입자가 느리게 퍼지며 가라앉음
      for (let k = 0; k < N(10); k++) {
        const a = (k / 10) * Math.PI * 2 + Math.random() * 0.5;
        const d = R(90, 170);
        const du = fix(scene.add.image(t.x, t.y, 'fx-dot').setTint(k % 2 ? 0x8d6e63 : 0xbcaaa4).setDisplaySize(70, 70).setAlpha(0.8));
        scene.tweens.add({ targets: du, x: t.x + Math.cos(a) * d, y: t.y + Math.sin(a) * d * 0.7, displayWidth: 130, displayHeight: 130, alpha: 0, duration: R(600, 850), ease: 'Quad.Out', onComplete: () => du.destroy() });
      }
      // 바위 파편: 운석 조각 그림이 튀어 오름
      if (scene.textures.exists('fx-meteor-rock')) {
        for (let k = 0; k < N(6); k++) {
          const a = (k / 6) * Math.PI * 2 + Math.random() * 0.6;
          const d = R(120, 220);
          const pc = fix(scene.add.image(t.x, t.y, 'fx-meteor-rock').setDisplaySize(36, 36).setRotation(Math.random() * 6));
          scene.tweens.add({ targets: pc, x: t.x + Math.cos(a) * d, y: t.y + Math.sin(a) * d - 30, angle: pc.angle + 300, duration: 520, ease: 'Quad.Out' });
          scene.tweens.add({ targets: pc, alpha: 0, delay: 380, duration: 200, onComplete: () => pc.destroy() });
        }
      }
      burst(c, t.x, t.y, 14, 260, [0x8d6e63, 0xff8a3d, 0xffcc80], 650, 10);
    } });
  });
}

// ── 윈드 대폭풍: 회오리 2개가 화면을 S자로 가로지르며 잎·먼지를 휘감아 올림 ──
// 1.0.7: 회오리 그림이 휘청이며 지나가고, 둘레로 잎 그림이 빙글빙글 감겨 올라감
function tornado(c: Ctx): void {
  const { scene, W, H, color } = c;
  if (!has(c, 'wind')) return tornadoOld(c);
  [{ y0: H * 0.36, dir: 1, delay: 0 }, { y0: H * 0.74, dir: -1, delay: 160 }].forEach((t) => {
    const tw = X(c, 'wind', 'tornado', t.dir > 0 ? -140 : W + 140, t.y0).setOrigin(0.5, 0.92);
    const s = (H * 0.56) / tw.height;
    tw.setScale(s).setAlpha(0.95);
    const glow = X(c, 'wind', 'tornado', tw.x, tw.y).setOrigin(0.5, 0.92).setScale(s * 1.15).setAlpha(0.35).setBlendMode(ADD);
    const both = [tw, glow];
    scene.tweens.add({ targets: both, x: t.dir > 0 ? W + 160 : -160, delay: t.delay, duration: 1150, ease: 'Sine.InOut' });
    scene.tweens.add({ targets: both, y: t.y0 + 130, delay: t.delay, duration: 290, yoyo: true, repeat: 1, ease: 'Sine.InOut' });
    scene.tweens.add({ targets: tw, scaleX: -s, duration: 140, yoyo: true, repeat: 7, ease: 'Sine.InOut' }); // 도는 느낌
    scene.tweens.add({ targets: both, angle: { from: -8, to: 8 }, duration: 180, yoyo: true, repeat: 5 });
    later(c, t.delay + 1300, () => both.forEach((o) => o.destroy()));
    for (let i = 0; i < N(22); i++) later(c, t.delay + i * 50, () => {
      const lf = X(c, 'wind', 'leaf', tw.x + R(-70, 70), tw.y - R(0, 40)).setAngle(R(0, 360));
      const ls = R(30, 52) / lf.width;
      lf.setScale(ls);
      const ph = Math.random() * Math.PI * 2;
      scene.tweens.addCounter({ from: 0, to: 1, duration: 700, onUpdate: (tt) => {
        const v = tt.getValue() ?? 0;
        lf.setPosition(tw.x + Math.cos(ph + v * 9) * (60 + v * 50), tw.y - v * tw.displayHeight * 0.9).setAngle(lf.angle + 14).setAlpha(1 - v * v);
      }, onComplete: () => lf.destroy() });
    });
  });
  tint(c, color, 0.15, 0, 700);
}

// (예전 연출 — 그림이 없을 때만)
function tornadoOld(c: Ctx): void {
  const { scene, W, H, fix, color } = c;
  [{ y0: H * 0.3, dir: 1, delay: 0 }, { y0: H * 0.68, dir: -1, delay: 160 }].forEach((t) => {
    const tw = fix(scene.add.container(t.dir > 0 ? -120 : W + 120, t.y0));
    for (let k = 0; k < 9; k++) tw.add(scene.add.ellipse(0, -k * 46, 110 + k * 40, 34, k % 2 ? color : 0xe8fff8, 0.8).setBlendMode(ADD));
    tw.add(scene.add.ellipse(0, -180, 220, 420, color, 0.18).setBlendMode(ADD));
    scene.tweens.add({ targets: tw, x: t.dir > 0 ? W + 140 : -140, delay: t.delay, duration: 1150, ease: 'Sine.InOut' });
    scene.tweens.add({ targets: tw, y: t.y0 + 140, delay: t.delay, duration: 290, yoyo: true, repeat: 1, ease: 'Sine.InOut' });
    scene.tweens.add({ targets: tw.list, scaleX: 1.35, duration: 90, yoyo: true, repeat: 7 });
    later(c, t.delay + 1300, () => tw.destroy());
    for (let i = 0; i < N(18); i++) later(c, t.delay + i * 60, () => {
      const p = dot(c, tw.x + R(-60, 60), tw.y + R(-10, 20), R(3, 6), i % 2 ? color : 0xffffff);
      scene.tweens.add({ targets: p, y: p.y - R(160, 280), x: p.x + R(-80, 80), alpha: 0, duration: 600, onComplete: () => p.destroy() });
    });
  });
  tint(c, color, 0.15, 0, 700);
}

// ── 스틸 천 개의 검: 검이 격자로 차례차례 꽂힘 → 모두 동시에 터짐 ──
// 1.0.7: 실물 질감 검 그림이 떨어져 꽂히고(불꽃 튐), 마지막에 불꽃 파편 그림으로 한꺼번에 폭발
function swords(c: Ctx): void {
  const { scene, W, H, color } = c;
  if (!has(c, 'steel')) return swordsOld(c);
  const blades: Phaser.GameObjects.Image[] = [];
  const cols = 5, rows = 7;
  for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) {
    if (BattleFx.quality < 1 && (r + k) % 3 === 2) continue;
    const x = (W * (k + 0.5)) / cols + R(-20, 20), y = H * 0.14 + r * (H * 0.82 / rows) + R(-15, 15);
    const sw = X(c, 'steel', 'sword', x, y - 300).setOrigin(0.5, 0.92);
    const s = R(200, 240) / sw.height;
    sw.setScale(s).setAlpha(0).setAngle(R(-6, 6));
    blades.push(sw);
    scene.tweens.add({ targets: sw, y, alpha: 1, delay: r * 70 + k * 18, duration: 130, ease: 'Quad.In', onComplete: () => {
      const sp = X(c, 'steel', 'sparks', x, y + 4).setBlendMode(ADD).setScale(0);
      scene.tweens.add({ targets: sp, scale: 90 / sp.width, alpha: { from: 1, to: 0 }, duration: 240, onComplete: () => sp.destroy() });
    } });
  }
  later(c, rows * 70 + 280, () => {
    scene.cameras.main.shake(300, 0.014);
    tint(c, 0xfff3e0, 0.4, 0, 90);
    blades.forEach((sw, i) => {
      const sp = X(c, 'steel', 'sparks', sw.x, sw.y - 30).setBlendMode(ADD).setScale(0).setAngle(R(0, 360));
      scene.tweens.add({ targets: sp, scale: R(150, 210) / sp.width, duration: 300, ease: 'Quad.Out' });
      scene.tweens.add({ targets: sp, alpha: 0, delay: 320, duration: 320, onComplete: () => sp.destroy() }); // 불꽃 파편이 0.3초 더 남음(관리자팀 12/4)
      scene.tweens.add({ targets: sw, y: sw.y - R(40, 90), x: sw.x + R(-50, 50), angle: R(-120, 120), alpha: 0, duration: 380, ease: 'Quad.Out', onComplete: () => sw.destroy() });
      if (i % 2 === 0) burst(c, sw.x, sw.y - 30, 4, 80, [0xffcc80, color, 0xffffff], 420, 5);
    });
  });
}

// (예전 연출 — 그림이 없을 때만)
function swordsOld(c: Ctx): void {
  const { scene, W, H, fix, color } = c;
  const blades: Phaser.GameObjects.Container[] = [];
  const cols = 5, rows = 7;
  for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) {
    const x = (W * (k + 0.5)) / cols + R(-20, 20), y = H * 0.14 + r * (H * 0.82 / rows) + R(-15, 15);
    const sw = fix(scene.add.container(x, y - 260));
    sw.add([scene.add.rectangle(0, -30, 10, 70, 0xe0e6ec), scene.add.rectangle(0, -30, 3, 70, 0xffffff), scene.add.rectangle(0, 6, 28, 6, color), scene.add.rectangle(0, 16, 6, 16, 0x5d4037)]);
    sw.setAlpha(0).setAngle(180);
    blades.push(sw);
    scene.tweens.add({ targets: sw, y, alpha: 1, delay: r * 70 + k * 18, duration: 120, ease: 'Quad.In', onComplete: () => {
      const s = dot(c, x, y + 4, 10, 0xffffff);
      scene.tweens.add({ targets: s, scale: 2, alpha: 0, duration: 180, onComplete: () => s.destroy() });
    } });
  }
  later(c, rows * 70 + 260, () => {
    scene.cameras.main.shake(260, 0.012);
    tint(c, 0xffffff, 0.35, 0, 80);
    blades.forEach((sw) => { burst(c, sw.x, sw.y, 4, 70, [0xe0e6ec, color], 420, 5); sw.destroy(); });
  });
}

// ── 블룸 천화의 만개(1.0.7 재기획, 관리자팀 승인 12/4 — 제작자 "어린애 그림 같다, 하울·신규 5종처럼 화려하게"):
// 하늘에 드리운 벚꽃 가지가 개화 → 꽃보라. 실바(드래곤에서 뿌리가 자람·잎이 아래로)와 달리 가지는 화면 위에서 드리우고 꽃잎은 가로 바람.
// "나선 개화"는 적 자리 개화 순서로 남김(드래곤에서 가까운 적부터). 그림: public/art/ult/bloom(Higgsfield, scripts/process_bloom_ult.py)
export const BLOOM_ULT_ART = ['branch', 'flowerBig', 'flower', 'bud', 'petal', 'petalCurl', 'petalGlow'].map((k) => `ult-bloom-${k}`);
/** 가지 그림(밑동 = 왼쪽 아래) 위 꽃 자리, 밑동에서 가까운 순(0~1) — process_bloom_ult.py 출력 */
const BRANCH_SPOTS: [number, number][] = [[0.083, 0.801], [0.01, 0.681], [0.177, 0.721], [0.133, 0.471], [0.34, 0.696], [0.293, 0.476], [0.403, 0.531], [0.277, 0.245], [0.463, 0.371], [0.573, 0.356], [0.673, 0.446], [0.657, 0.245], [0.81, 0.456], [0.763, 0.29], [0.84, 0.17], [0.993, 0.005]];
const PINK = [0xffc1d9, 0xf48fb1, 0xfff5f8];
function bloomSakura(c: Ctx): void {
  const { scene, W, H, fix } = c;
  if (!scene.textures.exists('ult-bloom-branch')) return bloomSpiral(c);
  const img = (k: string, x: number, y: number) => fix(scene.add.image(x, y, `ult-bloom-${k}`));
  const tw = (o: object) => scene.tweens.add(o as Phaser.Types.Tweens.TweenBuilderConfig);
  // 1) 분홍빛 + 드래곤 자리 큰 빛 벚꽃
  tint(c, 0xf8bbd0, 0.2, 0, 1300);
  const big = img('flowerBig', c.cx, c.cy).setScale(0).setAngle(-50);
  const bigGlow = img('flowerBig', c.cx, c.cy).setScale(0).setBlendMode(ADD).setAlpha(0.3);
  const bigS = (W * 0.62) / big.width;
  tw({ targets: [big, bigGlow], scale: bigS, angle: 0, duration: 320, ease: 'Back.Out' });
  tw({ targets: bigGlow, scale: bigS * 1.5, alpha: 0, delay: 320, duration: 420 });
  tw({ targets: big, scale: bigS * 1.25, alpha: 0, angle: 25, delay: 560, duration: 520, ease: 'Quad.In', onComplete: () => { big.destroy(); bigGlow.destroy(); } });
  later(c, 560, () => petalBurst(c, c.cx, c.cy, 10, W * 0.35));
  // 2) 화면 위 양 모서리에서 가지가 드리움(그림을 위아래로 뒤집어 밑동이 모서리, 가지 끝이 아래로 늘어짐)
  // 관리자팀 12/4: 가지 꽃이 위쪽 HUD(웨이브 안내·엘리트 막대)를 덮음 → HUD 띠 아래(y 약 125)부터 드리움, 양쪽 대칭으로
  const branchW = W * 0.78;
  const branches = [
    { x: -W * 0.03, y: 125, flipX: false, from: -24 },
    { x: W * 1.03, y: 165, flipX: true, from: 24 },
  ].map((b, bi) => {
    const br = img('branch', b.x, b.y).setOrigin(b.flipX ? 1 : 0, 0).setFlip(b.flipX, true);
    const s = branchW / br.width;
    br.setScale(s * 0.85).setAngle(b.from).setAlpha(0);
    tw({ targets: br, scale: s, angle: 0, alpha: 1, delay: 100 + bi * 90, duration: 420, ease: 'Cubic.Out' });
    return { br, s, flipX: b.flipX, x: b.x, y: b.y, delay: 100 + bi * 90 };
  });
  // 3) 가지 위 꽃: 밑동 → 끝 순서로 봉오리에서 만개
  const flowers: Phaser.GameObjects.Image[] = [];
  branches.forEach((b) => {
    const bw = b.br.width * b.s, bh = b.br.height * b.s;
    BRANCH_SPOTS.forEach(([u, v], i) => {
      if (BattleFx.quality < 1 && i % 2) return;
      const x = b.flipX ? b.x - u * bw : b.x + u * bw;
      const y = b.y + (1 - v) * bh; // 위아래 뒤집음
      const sz = R(46, 78);
      later(c, b.delay + 220 + i * 34, () => {
        const bud = img('bud', x, y).setScale(0).setAngle(R(-30, 30));
        tw({ targets: bud, scale: (sz * 0.55) / bud.height, duration: 110, ease: 'Quad.Out', onComplete: () => {
          bud.destroy();
          const f = img('flower', x, y).setScale(0).setAngle(R(0, 360));
          flowers.push(f);
          tw({ targets: f, scale: sz / f.width, angle: f.angle + 40, duration: 220, ease: 'Back.Out' });
          const sp = dot(c, x, y, 5, 0xfff5f8);
          tw({ targets: sp, scale: 3, alpha: 0, duration: 300, onComplete: () => sp.destroy() });
        } });
      });
    });
  });
  // 적 자리 개화(나선 순서 = 드래곤에서 가까운 적부터): 피었다가 꽃잎으로 터짐
  const foes = enemiesOnScreen(c, 14).sort((a, b) => Math.hypot(a.x - c.cx, a.y - c.cy) - Math.hypot(b.x - c.cx, b.y - c.cy));
  foes.forEach((e, i) => later(c, 340 + i * 38, () => {
    const f = img('flower', e.x, e.y).setScale(0).setAngle(R(0, 360));
    const s = R(88, 126) / f.width; // 맞는 느낌: 1.5배(관리자팀 12/4)
    tw({ targets: f, scale: s, angle: f.angle + 60, duration: 200, ease: 'Back.Out' });
    tw({ targets: f, scale: s * 1.4, alpha: 0, delay: 300, duration: 220, onComplete: () => { f.destroy(); petalBurst(c, e.x, e.y, 7, 135, 1.3); } });
  }));
  // 4) 꽃보라: 왼쪽 위 바람 → 오른쪽 아래. 작은 꽃잎이 많고 큰 것은 적게(앞쪽 큰 것은 빛나며 흐릿)
  const n = N(84);
  for (let i = 0; i < n; i++) later(c, 700 + Math.random() * 800, () => {
    const r = Math.random();
    const big2 = r > 0.9, mid = r > 0.62;
    const k = big2 ? 'petalGlow' : Math.random() < 0.7 ? 'petal' : 'petalCurl'; // 갈라진 꽃잎(5b)이 주력
    const size = big2 ? R(64, 92) : mid ? R(32, 46) : R(16, 28);
    const x0 = R(-90, Math.round(W * 0.6)), y0 = R(-60, Math.round(H * 0.9));
    const p = img(k, x0, y0).setAngle(R(0, 360));
    const s = size / p.width;
    p.setScale(s).setAlpha(big2 ? 0.7 : 0.95);
    if (big2) p.setBlendMode(ADD);
    const dur = big2 ? R(900, 1150) : R(1000, 1500);
    tw({ targets: p, x: x0 + W * (0.75 + Math.random() * 0.5), y: y0 + H * (0.18 + Math.random() * 0.22), angle: p.angle + R(180, 540), duration: dur, ease: 'Sine.InOut' });
    tw({ targets: p, scaleX: -s, duration: R(160, 320), yoyo: true, repeat: -1, ease: 'Sine.InOut' }); // 팔랑(앞뒤 뒤집힘)
    tw({ targets: p, alpha: 0, delay: dur - 260, duration: 260, onComplete: () => { scene.tweens.killTweensOf(p); p.destroy(); } });
  });
  // 5) 가지 꽃이 한꺼번에 흩어지고 가지·분홍빛이 사라짐
  later(c, 1350, () => {
    flowers.forEach((f, i) => {
      if (!f.active) return;
      if (i % 2 === 0) petalBurst(c, f.x, f.y, 3, 70);
      tw({ targets: f, alpha: 0, scale: f.scale * 1.3, duration: 260, onComplete: () => f.destroy() });
    });
    branches.forEach((b) => tw({ targets: b.br, alpha: 0, duration: 420, onComplete: () => b.br.destroy() }));
  });
}
/** 꽃잎 그림이 사방으로 흩어짐 */
function petalBurst(c: Ctx, x: number, y: number, n: number, dist: number, size = 1): void {
  const { scene, fix } = c;
  n = N(n);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + Math.random() * 0.6, d = dist * (0.5 + Math.random() * 0.7);
    const p = fix(scene.add.image(x, y, Math.random() < 0.6 ? 'ult-bloom-petal' : 'ult-bloom-petalCurl')).setAngle(R(0, 360));
    p.setScale((R(14, 24) * size) / p.width).setTint(PINK[i % 3]);
    scene.tweens.add({ targets: p, x: x + Math.cos(a) * d, y: y + Math.sin(a) * d + 20, angle: p.angle + R(120, 300), alpha: 0, duration: R(420, 620), ease: 'Quad.Out', onComplete: () => p.destroy() });
  }
}

// 예전 연출(그림이 없을 때만): 코드 도형 꽃이 나선으로
function bloomSpiral(c: Ctx): void {
  const { scene, W, H, fix, color } = c;
  const far = Math.hypot(W, H) * 0.6;
  for (let i = 0; i < 36; i++) {
    const t = i / 36, a = t * Math.PI * 6, d = 30 + t * far;
    const x = c.cx + Math.cos(a) * d, y = c.cy + Math.sin(a) * d;
    const fl = fix(scene.add.container(x, y));
    for (let p = 0; p < 6; p++) fl.add(scene.add.ellipse(Math.cos((p / 6) * Math.PI * 2) * 30, Math.sin((p / 6) * Math.PI * 2) * 30, 50, 30, p % 2 ? color : 0xffc1e3, 0.95).setAngle((p / 6) * 360));
    fl.add(scene.add.circle(0, 0, 15, 0xfff59d));
    fl.setScale(0).setAngle(R(0, 360));
    const s = 1 + t * 1.4;
    scene.tweens.add({ targets: fl, scale: s, angle: fl.angle + 90, delay: i * 22, duration: 260, ease: 'Back.Out' });
    scene.tweens.add({ targets: fl, alpha: 0, scale: s * 1.3, delay: 900 + i * 8, duration: 380, onComplete: () => fl.destroy() });
  }
  for (let i = 0; i < N(26); i++) later(c, 300 + i * 20, () => {
    const p = fix(scene.add.ellipse(R(0, W), R(0, H), 14, 8, 0xffc1e3, 0.9).setAngle(R(0, 360)));
    scene.tweens.add({ targets: p, y: p.y + R(60, 160), x: p.x + R(-60, 60), angle: p.angle + 200, alpha: 0, duration: 800, onComplete: () => p.destroy() });
  });
}

// ── 하울 천지의 포효: 쿵·쿵·쿵 3박자 음파 + 박자마다 화면 출렁 ──
function pulse(c: Ctx): void {
  const { scene, W, H, fix, color } = c;
  const far = Math.hypot(W, H);
  const cam = scene.cameras.main;
  [0, 280, 560].forEach((d, i) => later(c, d, () => {
    for (let k = 0; k < 3; k++) {
      const ring = fix(scene.add.circle(c.cx, c.cy, 40, 0, 0).setStrokeStyle(18 - k * 5, k ? 0xffffff : color, 0.9 - k * 0.2).setBlendMode(ADD));
      scene.tweens.add({ targets: ring, scale: far / 40, alpha: 0, delay: k * 60, duration: 620, ease: 'Cubic.Out', onComplete: () => ring.destroy() });
    }
    const wave = piece(c, c.cx, c.cy, 260);
    scene.tweens.add({ targets: wave, scale: wave.scale * 4, alpha: 0, duration: 520, onComplete: () => wave.destroy() });
    cam.shake(160, 0.009 + i * 0.003);
    scene.tweens.add({ targets: cam, zoom: 1.06 + i * 0.02, duration: 90, yoyo: true, ease: 'Quad.Out' });
  }));
  tint(c, color, 0.18, 0, 600);
}

// ── 크림슨 핏빛 초승달: X자 베기 → 벤 선을 따라 화면이 잠깐 어긋났다 붙음 ──
// 1.0.7: 초승달 참격 그림 두 개가 X자로 화면을 가르고, 지나간 자리에 핏빛 잔상 그림이 남아 흩어짐
function xslash(c: Ctx): void {
  const { scene, W, H, fix, color } = c;
  if (!has(c, 'crimson')) return xslashOld(c);
  const diag = Math.hypot(W, H);
  [{ a: Math.atan2(H, W), d: 0, flip: false }, { a: Math.atan2(H, -W), d: 200, flip: true }].forEach((sl) => {
    const dx = Math.cos(sl.a), dy = Math.sin(sl.a);
    const sx = W / 2 - dx * diag * 0.65, sy = H / 2 - dy * diag * 0.65;
    const cr = X(c, 'crimson', 'crescent', sx, sy).setBlendMode(ADD).setRotation(sl.a + Math.PI / 2).setFlipY(sl.flip);
    const cs = (W * 1.35) / cr.width;
    cr.setScale(cs).setAlpha(0);
    later(c, sl.d, () => {
      cr.setAlpha(1);
      scene.tweens.add({ targets: cr, x: W / 2 + dx * diag * 0.65, y: H / 2 + dy * diag * 0.65, duration: 260, ease: 'Expo.In', onComplete: () => cr.destroy() });
      scene.cameras.main.shake(170, 0.014);
      // 지나간 자리 잔상: 벤 선을 따라 핏빛 띠 3장
      for (let k = 0; k < 3; k++) later(c, 60 + k * 50, () => {
        const t = (k + 1) / 4;
        const au = X(c, 'crimson', 'aura', W / 2 + dx * diag * (t - 0.5) * 0.9, H / 2 + dy * diag * (t - 0.5) * 0.9).setRotation(sl.a).setBlendMode(ADD);
        const as = (diag * 0.45) / au.width;
        au.setScale(as * 0.6, as).setAlpha(0.95);
        scene.tweens.add({ targets: au, scaleX: as * 1.2, alpha: 0, duration: 650, ease: 'Quad.Out', onComplete: () => au.destroy() });
      });
      const line = fix(scene.add.rectangle(W / 2, H / 2, diag * 1.1, 3, 0xffb3c1, 0.25).setRotation(sl.a).setBlendMode(ADD)); // 예전 흰 직선은 아주 옅게(관리자팀 12/4)
      line.setScale(0, 1);
      scene.tweens.add({ targets: line, scaleX: 1, duration: 200, ease: 'Expo.Out' });
      scene.tweens.add({ targets: line, scaleY: 0, alpha: 0, delay: 360, duration: 260, onComplete: () => line.destroy() });
    });
  });
  // 화면이 갈라진 듯: 두 겹 붉은 막이 벤 선 방향으로 어긋났다 돌아옴
  later(c, 420, () => {
    const a = fix(scene.add.rectangle(W / 2, H / 2, W * 1.5, H * 1.5, 0x5a0010, 0.35).setRotation(Math.atan2(H, W)));
    const b = fix(scene.add.rectangle(W / 2, H / 2, W * 1.5, H * 1.5, 0xff2d55, 0.18).setRotation(Math.atan2(H, -W)).setBlendMode(ADD));
    scene.tweens.add({ targets: a, x: W / 2 + 26, y: H / 2 - 18, duration: 120, yoyo: true, hold: 120, onComplete: () => a.destroy() });
    scene.tweens.add({ targets: b, x: W / 2 - 26, y: H / 2 + 18, duration: 120, yoyo: true, hold: 120, onComplete: () => b.destroy() });
    enemiesOnScreen(c, 12).forEach((e, i) => later(c, i * 25, () => burst(c, e.x, e.y, 5, 60, [color, 0x8b0000, 0xffffff], 380, 6)));
  });
}

// (예전 연출 — 그림이 없을 때만)
function xslashOld(c: Ctx): void {
  const { scene, W, H, fix, color } = c;
  const diag = Math.hypot(W, H) * 1.1;
  [{ a: Math.atan2(H, W), x: 0, y: 0, d: 0 }, { a: Math.atan2(H, -W), x: W, y: 0, d: 200 }].forEach((s) => {
    const sl = fix(scene.add.rectangle(s.x, s.y, diag, 26, color, 1).setOrigin(0, 0.5).setRotation(s.a).setBlendMode(ADD));
    const core = fix(scene.add.rectangle(s.x, s.y, diag, 8, 0xffffff, 1).setOrigin(0, 0.5).setRotation(s.a).setBlendMode(ADD));
    sl.setScale(0, 1); core.setScale(0, 1);
    scene.tweens.add({ targets: [sl, core], scaleX: 1, delay: s.d, duration: 180, ease: 'Expo.Out' });
    scene.tweens.add({ targets: [sl, core], scaleY: 0, alpha: 0, delay: s.d + 420, duration: 300, onComplete: () => { sl.destroy(); core.destroy(); } });
    later(c, s.d + 150, () => scene.cameras.main.shake(160, 0.012));
  });
  // 화면이 갈라진 듯: 두 겹 붉은 막이 벤 선 방향으로 어긋났다 돌아옴
  later(c, 420, () => {
    const a = fix(scene.add.rectangle(W / 2, H / 2, W * 1.5, H * 1.5, 0x5a0010, 0.35).setRotation(Math.atan2(H, W)));
    const b = fix(scene.add.rectangle(W / 2, H / 2, W * 1.5, H * 1.5, 0xff2d55, 0.18).setRotation(Math.atan2(H, -W)).setBlendMode(ADD));
    scene.tweens.add({ targets: a, x: W / 2 + 26, y: H / 2 - 18, duration: 120, yoyo: true, hold: 120, onComplete: () => a.destroy() });
    scene.tweens.add({ targets: b, x: W / 2 - 26, y: H / 2 + 18, duration: 120, yoyo: true, hold: 120, onComplete: () => b.destroy() });
    const im = piece(c, W / 2, H / 2, W * 1.4).setAlpha(0.9).setRotation(Math.atan2(H, W));
    scene.tweens.add({ targets: im, alpha: 0, scale: im.scale * 1.2, duration: 600, onComplete: () => im.destroy() });
  });
}

// ── 미러 거울 세계: 화면이 거울 조각으로 갈라지고 빛줄기가 조각 사이를 튕겨 다니며 무지개 반사 → 조각이 깨짐 ──
// 1.0.7: 갈라진 면마다 거울 조각 그림이 반짝이며 떠 있고, 무지개 굴절 빛줄기 그림이 튕겨 다님 → 조각이 회전하며 흩어짐
function mirror(c: Ctx): void {
  const { scene, W, H, fix } = c;
  if (!has(c, 'mirror')) return mirrorOld(c);
  const cx = c.cx, cy = c.cy;
  const corners = [[0, 0], [W / 2, 0], [W, 0], [W, H / 2], [W, H], [W / 2, H], [0, H], [0, H / 2]];
  const polys: Phaser.GameObjects.Polygon[] = [];
  const shards: Phaser.GameObjects.Image[] = [];
  corners.forEach((p, i) => {
    const q = corners[(i + 1) % corners.length];
    polys.push(fix(scene.add.polygon(0, 0, [cx, cy, p[0], p[1], q[0], q[1]], 0xe3f2fd, i % 2 ? 0.1 : 0.05).setOrigin(0, 0).setStrokeStyle(2, 0xe3f2fd, 0.18))); // 조각 경계선은 아주 옅게(관리자팀 12/4)
    const mx = (cx + p[0] + q[0]) / 3, my = (cy + p[1] + q[1]) / 3;
    for (let k = 0; k < 2; k++) {
      const sh = X(c, 'mirror', 'shard', mx + R(-50, 50), my + R(-50, 50)).setAngle(R(0, 360)).setScale(0);
      shards.push(sh);
      const ss = R(110, 170) / sh.height;
      scene.tweens.add({ targets: sh, scale: ss, delay: i * 30, duration: 220, ease: 'Back.Out' });
      scene.tweens.add({ targets: sh, angle: sh.angle + R(-25, 25), duration: 700, yoyo: true });
    }
  });
  let x = R(0, W), y = 0;
  for (let k = 0; k < 8; k++) later(c, 120 + k * 75, () => {
    const nx = R(0, W), ny = k % 2 ? R(0, Math.round(H * 0.3)) : R(Math.round(H * 0.6), H);
    const len = Math.hypot(nx - x, ny - y);
    const beam = X(c, 'mirror', 'prism', x, y).setOrigin(0, 0.5).setRotation(Math.atan2(ny - y, nx - x)).setBlendMode(ADD);
    const bs = len / beam.width, th = 70 / beam.height; // 굵기는 고정(길이만 늘림)
    beam.setScale(0, th);
    scene.tweens.add({ targets: beam, scaleX: bs, duration: 90, ease: 'Quad.Out' });
    scene.tweens.add({ targets: beam, alpha: 0, delay: 200, duration: 300, onComplete: () => beam.destroy() });
    burst(c, nx, ny, 6, 60, [0xff6b6b, 0xffd93d, 0x6bff95, 0x6bc5ff, 0xc56bff], 350, 5);
    x = nx; y = ny;
  });
  later(c, 800, () => {
    tint(c, 0xffffff, 0.45, 0, 60);
    scene.cameras.main.shake(200, 0.008);
    polys.forEach((pl, i) => scene.tweens.add({ targets: pl, y: R(80, 200), x: (i % 2 ? 1 : -1) * R(20, 60), angle: R(-12, 12), alpha: 0, duration: 520, ease: 'Quad.In', onComplete: () => pl.destroy() }));
    shards.forEach((sh) => {
      scene.tweens.killTweensOf(sh);
      const a = Math.atan2(sh.y - cy, sh.x - cx);
      scene.tweens.add({ targets: sh, x: sh.x + Math.cos(a) * R(120, 260), y: sh.y + Math.sin(a) * R(120, 260) + 80, angle: sh.angle + R(-360, 360), alpha: 0, duration: 560, ease: 'Quad.Out', onComplete: () => sh.destroy() });
    });
  });
}

// (예전 연출 — 그림이 없을 때만)
function mirrorOld(c: Ctx): void {
  const { scene, W, H, fix } = c;
  const g = fix(scene.add.graphics());
  const cx = c.cx, cy = c.cy;
  const corners = [[0, 0], [W / 2, 0], [W, 0], [W, H / 2], [W, H], [W / 2, H], [0, H], [0, H / 2]];
  const shards: Phaser.GameObjects.Polygon[] = [];
  corners.forEach((p, i) => {
    const q = corners[(i + 1) % corners.length];
    const poly = fix(scene.add.polygon(0, 0, [cx, cy, p[0], p[1], q[0], q[1]], 0xffffff, i % 2 ? 0.1 : 0.04).setOrigin(0, 0).setStrokeStyle(3, 0xffffff, 0.8));
    shards.push(poly);
  });
  const rainbow = [0xff6b6b, 0xffd93d, 0x6bff95, 0x6bc5ff, 0xc56bff];
  let x = R(0, W), y = 0;
  for (let k = 0; k < 9; k++) later(c, k * 70, () => {
    const nx = R(0, W), ny = k % 2 ? R(0, Math.round(H * 0.3)) : R(Math.round(H * 0.6), H);
    g.lineStyle(10, rainbow[k % rainbow.length], 0.85).lineBetween(x, y, nx, ny);
    g.lineStyle(3, 0xffffff, 1).lineBetween(x, y, nx, ny);
    burst(c, nx, ny, 5, 50, [rainbow[k % rainbow.length], 0xffffff], 350, 5);
    x = nx; y = ny;
  });
  later(c, 760, () => {
    tint(c, 0xffffff, 0.4, 0, 60);
    g.destroy();
    shards.forEach((sh, i) => scene.tweens.add({ targets: sh, y: R(80, 200), x: (i % 2 ? 1 : -1) * R(20, 60), angle: R(-12, 12), alpha: 0, duration: 520, ease: 'Quad.In', onComplete: () => sh.destroy() }));
  });
}

// ── 크로노 시간 정지: 회색으로 멈춤 → 시계 바늘 한 바퀴 → 색이 돌아오며 적 자리에서 차례로 폭발 ──
// 1.0.7: 화려한 시계 그림 + 둘레 톱니 그림이 맞물려 돌고, 색이 돌아오는 순간 적 자리마다 시간 균열 그림이 갈라지며 폭발
function timestop(c: Ctx): void {
  const { scene, W, H, fix, color } = c;
  if (!has(c, 'chrono')) return timestopOld(c);
  const grey = fix(scene.add.rectangle(W / 2, H / 2, W, H, 0x8a8f99, 0).setBlendMode(Phaser.BlendModes.MULTIPLY));
  scene.tweens.add({ targets: grey, fillAlpha: 0.85, duration: 120 });
  const r = Math.min(W, H) * 0.42;
  const clock = X(c, 'chrono', 'clock', c.cx, c.cy);
  const cs = (r * 2) / clock.width;
  clock.setScale(cs * 0.6).setAlpha(0);
  const glow = X(c, 'chrono', 'clock', c.cx, c.cy).setBlendMode(ADD).setScale(cs).setAlpha(0);
  scene.tweens.add({ targets: clock, scale: cs, alpha: 1, duration: 220, ease: 'Back.Out' });
  scene.tweens.add({ targets: glow, alpha: 0.35, duration: 220, yoyo: true, hold: 300 });
  const hand = fix(scene.add.rectangle(c.cx, c.cy, 10, r * 0.78, 0xfff8e1).setOrigin(0.5, 1).setBlendMode(ADD));
  scene.tweens.add({ targets: hand, angle: -360, duration: 650, delay: 150, ease: 'Cubic.InOut' });
  const gears = [0, 1, 2, 3].map((k) => {
    const a = (k / 4) * Math.PI * 2 + Math.PI / 4;
    const gr = X(c, 'chrono', 'gear', c.cx + Math.cos(a) * r * 1.05, c.cy + Math.sin(a) * r * 1.05).setScale(0);
    scene.tweens.add({ targets: gr, scale: (r * (k % 2 ? 0.5 : 0.62)) / gr.width, delay: 80 + k * 40, duration: 200, ease: 'Back.Out' });
    scene.tweens.add({ targets: gr, angle: k % 2 ? 360 : -360, duration: 900 });
    return gr;
  });
  const spots = enemiesOnScreen(c, 16);
  while (spots.length < 10) spots.push({ x: R(40, W - 40), y: R(160, H - 60) });
  later(c, 820, () => {
    scene.tweens.add({ targets: grey, fillAlpha: 0, duration: 200, onComplete: () => grey.destroy() });
    scene.tweens.add({ targets: [clock, glow, hand, ...gears], scale: '*=1.4', alpha: 0, duration: 260, onComplete: () => [clock, glow, hand, ...gears].forEach((o) => o.destroy()) });
    spots.forEach((p, i) => later(c, i * 35, () => {
      const cr = X(c, 'chrono', 'crack', p.x, p.y).setBlendMode(ADD).setAngle(R(0, 360)).setScale(0);
      const s = R(120, 170) / cr.width;
      scene.tweens.add({ targets: cr, scale: s, duration: 120, ease: 'Expo.Out' });
      scene.tweens.add({ targets: cr, alpha: 0, scale: s * 1.3, delay: 180, duration: 260, onComplete: () => cr.destroy() });
      burst(c, p.x, p.y, 6, 60, [color, 0xfff3c4], 380, 5);
    }));
    scene.cameras.main.shake(300, 0.008);
  });
}

// (예전 연출 — 그림이 없을 때만)
function timestopOld(c: Ctx): void {
  const { scene, W, H, fix, color } = c;
  const grey = fix(scene.add.rectangle(W / 2, H / 2, W, H, 0x8a8f99, 0).setBlendMode(Phaser.BlendModes.MULTIPLY));
  scene.tweens.add({ targets: grey, fillAlpha: 0.85, duration: 120 });
  const clock = fix(scene.add.container(c.cx, c.cy));
  const r = Math.min(W, H) * 0.42;
  const face = scene.add.circle(0, 0, r, 0, 0).setStrokeStyle(8, color, 0.9);
  const ticks = scene.add.graphics();
  ticks.lineStyle(5, color, 0.9);
  for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2; ticks.lineBetween(Math.cos(a) * r * 0.85, Math.sin(a) * r * 0.85, Math.cos(a) * r, Math.sin(a) * r); }
  const hand = scene.add.rectangle(0, 0, 10, r * 0.9, 0xffffff).setOrigin(0.5, 1);
  const hand2 = scene.add.rectangle(0, 0, 14, r * 0.6, color).setOrigin(0.5, 1);
  clock.add([face, ticks, hand2, hand]);
  clock.setScale(0.6).setAlpha(0);
  scene.tweens.add({ targets: clock, scale: 1, alpha: 1, duration: 200, ease: 'Back.Out' });
  scene.tweens.add({ targets: hand, angle: -360, duration: 650, delay: 150, ease: 'Cubic.InOut' });
  scene.tweens.add({ targets: hand2, angle: -120, duration: 650, delay: 150, ease: 'Cubic.InOut' });
  const spots = enemiesOnScreen(c, 18);
  while (spots.length < 10) spots.push({ x: R(40, W - 40), y: R(160, H - 60) });
  later(c, 820, () => {
    scene.tweens.add({ targets: grey, fillAlpha: 0, duration: 200, onComplete: () => grey.destroy() });
    scene.tweens.add({ targets: clock, scale: 1.4, alpha: 0, duration: 260, onComplete: () => clock.destroy() });
    spots.forEach((p, i) => later(c, i * 35, () => {
      const ring = fix(scene.add.circle(p.x, p.y, 10, 0, 0).setStrokeStyle(6, color, 1).setBlendMode(ADD));
      scene.tweens.add({ targets: ring, scale: 5, alpha: 0, duration: 380, onComplete: () => ring.destroy() });
      burst(c, p.x, p.y, 6, 50, [color, 0xfff3c4], 380, 5);
    }));
    scene.cameras.main.shake(300, 0.008);
  });
}

// ── 보이드 사건의 지평선: 빛·파편이 한 점으로 빨려 듦 → 검은 구가 커졌다 한 점으로 → 바깥으로 대폭발 ──
function collapse(c: Ctx): void {
  const { scene, W, H, fix, color } = c;
  const far = Math.hypot(W, H);
  tint(c, 0x05000f, 0.45, 0, 700);
  for (let i = 0; i < N(46); i++) {
    const a = Math.random() * Math.PI * 2, d = R(Math.round(far * 0.25), Math.round(far * 0.6));
    const p = dot(c, c.cx + Math.cos(a) * d, c.cy + Math.sin(a) * d, R(3, 6), i % 3 ? color : 0xe0d4ff);
    const st = fix(scene.add.rectangle(p.x, p.y, 3, R(20, 50), color, 0.6).setRotation(a + Math.PI / 2).setBlendMode(ADD));
    scene.tweens.add({ targets: [p, st], x: c.cx, y: c.cy, alpha: 0.2, delay: R(0, 200), duration: 520, ease: 'Quad.In', onComplete: () => { p.destroy(); st.destroy(); } });
  }
  const hole = fix(scene.add.circle(c.cx, c.cy, 60, 0x000000, 1).setStrokeStyle(6, color, 1));
  hole.setScale(0);
  scene.tweens.add({ targets: hole, scale: 2.2, duration: 450, ease: 'Sine.Out' });
  scene.tweens.add({ targets: hole, scale: 0.05, delay: 520, duration: 160, ease: 'Expo.In', onComplete: () => {
    hole.destroy();
    scene.cameras.main.shake(320, 0.016);
    const fl = dot(c, c.cx, c.cy, 80, 0xffffff, 1);
    scene.tweens.add({ targets: fl, scale: 6, alpha: 0, duration: 420, onComplete: () => fl.destroy() });
    for (let k = 0; k < 2; k++) {
      const ring = fix(scene.add.circle(c.cx, c.cy, 40, 0, 0).setStrokeStyle(20 - k * 8, k ? 0xffffff : color, 1).setBlendMode(ADD));
      scene.tweens.add({ targets: ring, scale: far / 40, alpha: 0, delay: k * 80, duration: 620, ease: 'Cubic.Out', onComplete: () => ring.destroy() });
    }
    const im = piece(c, c.cx, c.cy, 200);
    scene.tweens.add({ targets: im, scale: im.scale * 8, alpha: 0, duration: 650, onComplete: () => im.destroy() });
    burst(c, c.cx, c.cy, 30, far * 0.5, [color, 0xe0d4ff, 0xffffff], 650, 6);
  } });
}

// ── 오로라 극광의 심판: 극광 커튼 여러 겹이 가로로 물결치며 색이 바뀌고, 끝에서 빛 방울이 떨어져 꽂힘 ──
function curtain(c: Ctx): void {
  const { scene, W, H, fix } = c;
  const cols = [0x7cf2c4, 0x7ab8ff, 0xff8de8];
  const layers: Phaser.GameObjects.Image[] = [];
  [H * 0.16, H * 0.3, H * 0.44].forEach((y, i) => {
    const im = piece(c, W / 2, y, W * 1.5).setAlpha(0).setTint(cols[i]);
    layers.push(im);
    scene.tweens.add({ targets: im, alpha: 0.85, delay: i * 90, duration: 260 });
    scene.tweens.add({ targets: im, x: { from: W / 2 - 50, to: W / 2 + 50 }, delay: i * 90, duration: 360, yoyo: true, repeat: 1, ease: 'Sine.InOut' });
    scene.tweens.add({ targets: im, scaleY: im.scaleY * 1.5, delay: i * 90, duration: 300, yoyo: true, repeat: 1, ease: 'Sine.InOut' });
    scene.tweens.add({ targets: im, alpha: 0, delay: 1050 + i * 60, duration: 380, onComplete: () => im.destroy() });
  });
  let k = 0;
  const shift = scene.tweens.addCounter({ from: 0, to: 1, duration: 140, repeat: 6, onRepeat: () => { k++; layers.forEach((l, i) => l.active && l.setTint(cols[(i + k) % 3])); } });
  later(c, 1100, () => shift.stop());
  for (let i = 0; i < N(18); i++) later(c, 300 + i * 40, () => {
    const x = R(30, W - 30), y0 = H * 0.46, y1 = R(Math.round(H * 0.55), H - 40);
    const drop = dot(c, x, y0, 9, cols[i % 3]);
    scene.tweens.add({ targets: drop, y: y1, duration: 260, ease: 'Quad.In', onComplete: () => {
      drop.destroy();
      const ring = fix(scene.add.circle(x, y1, 8, 0, 0).setStrokeStyle(5, cols[i % 3], 1).setBlendMode(ADD));
      scene.tweens.add({ targets: ring, scale: 4, alpha: 0, duration: 360, onComplete: () => ring.destroy() });
    } });
  });
}

const TABLE: Record<Motion14, (c: Ctx) => void> = {
  freeze, net, rain, cross, meteor, tornado, swords, bloom: bloomSakura, pulse, xslash, mirror, timestop, collapse, curtain,
};
export const MOTION14 = Object.keys(TABLE) as Motion14[];
export function playMotion14(m: Motion14, scene: Phaser.Scene, key: string, color: number, add: boolean, W: number, H: number, fix: Fix, center?: { x: number; y: number }): void {
  TABLE[m]({ scene, key, color, add, W, H, fix, cx: center?.x ?? W / 2, cy: center?.y ?? H / 2 });
}

// ── 1.0.7 필살기 6종 그림(Higgsfield 투명 PNG, scripts/process_ult6.py → public/art/ult/fx6) ──
// 제작자 12/4 "가는 선·단색 도형이라 그린 티" → 각 움직임 축은 그대로, 그림으로 신규 드래곤 수준으로
export const ULT6_ART: Partial<Record<string, string[]>> = {
  yellow: ['bolt', 'orb'], wind: ['tornado', 'leaf'], steel: ['sword', 'sparks'],
  crimson: ['crescent', 'aura'], mirror: ['shard', 'prism'], chrono: ['clock', 'gear', 'crack'],
};
export const ultArtKeys = (id: string): string[] => (id === 'bloom' ? BLOOM_ULT_ART : (ULT6_ART[id] ?? []).map((k) => `ultx-${id}-${k}`));
const X = (c: Ctx, id: string, k: string, x: number, y: number) => c.fix(c.scene.add.image(x, y, `ultx-${id}-${k}`));
const has = (c: Ctx, id: string) => (ULT6_ART[id] ?? []).every((k) => c.scene.textures.exists(`ultx-${id}-${k}`));
/** 전투 시작에 그림을 한 번 그려 GPU에 올려 둠 — 필살기 첫 사용 때 튀던 것 방지(블룸·6종) */
export function warmUltArt(scene: Phaser.Scene, id: string): void {
  const ims = ultArtKeys(id).filter((k) => scene.textures.exists(k)).map((k, i) => scene.add.image(2 + i, 2, k).setScrollFactor(0).setScale(0.01).setAlpha(0.01).setBlendMode(i % 2 ? ADD : Phaser.BlendModes.NORMAL));
  scene.time.delayedCall(100, () => ims.forEach((im) => im.destroy()));
}
