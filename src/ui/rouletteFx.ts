import Phaser from 'phaser';
import { playSfx } from '../systems/Sfx';
import { FONT } from './widgets';
import { button } from './kit';
import { TYPE } from './theme';
import { fullH } from './layout';

/**
 * 겨울 축제 룰렛 결과 연출(1.0.5, 제작자 2026-11-29 "보상 이펙트도 안 뜨고 뭐 나왔는지 안 나옴").
 * 어두운 막 → 뒤에서 도는 빛줄기 → 보상 그림 크게 등장 + 충격파·빛 조각 → 꾸민 제목·보상 이름 → "받기".
 * 가장 귀한 칸(정수 2%)은 금빛·화면 흔들림·금색 꽃가루를 더한다.
 * 새 텍스처는 만들지 않는다(기존 그림 ui-ruby·ui-fragment·portrait-*·fx-unlock-rays만). 닫으면 만든 오브젝트·트윈·타이머를 모두 지운다.
 */
export interface RouletteFxResult {
  /** 그림 키(ui-ruby 등) */
  icon: string;
  /** 초상화면 둥근 금테 */
  portrait?: boolean;
  /** 보상 이름(예: "루비 30", "빙하 조각 +5") */
  name: string;
  /** 이름 아래 작은 줄(예: 해금·중복 안내) */
  sub?: string;
  /** 누적 보상(같이 도착한 것) */
  extra?: { icon: string; text: string };
  jackpot: boolean;
  /** 강조 색(칸 색) */
  color: number;
}

const DEPTH = 400;

export function rouletteResultFx(scene: Phaser.Scene, res: RouletteFxResult, onClose: () => void): { destroy: () => void } {
  const objs: Phaser.GameObjects.GameObject[] = [];
  const timers: Phaser.Time.TimerEvent[] = [];
  const add = <T extends Phaser.GameObjects.GameObject>(o: T, dz = 0): T => {
    objs.push(o);
    (o as unknown as { setDepth: (n: number) => void }).setDepth(DEPTH + dz);
    return o;
  };
  const later = (ms: number, fn: () => void) => timers.push(scene.time.delayedCall(ms, fn));
  const J = res.jackpot;
  const main = J ? 0xffd54f : 0xbfe6ff;
  const cx = 360;
  const cy = 560;
  let done = false;
  let canClose = false;

  const cleanup = () => {
    timers.forEach((t) => t.remove(false));
    timers.length = 0;
    for (const o of objs) {
      scene.tweens.killTweensOf(o);
      o.destroy();
    }
    objs.length = 0;
  };
  const close = () => {
    if (done || !canClose) return;
    done = true;
    playSfx(scene, 'sfx-claim');
    scene.tweens.add({
      targets: objs, alpha: 0, duration: 160,
      onComplete: () => {
        cleanup();
        onClose();
      },
    });
  };

  // 1) 어두운 막(뒤 화면 누르기 막음)
  const bg = add(scene.add.rectangle(360, 640, 720, fullH(scene) + 400, 0x020814, 1).setAlpha(0).setInteractive());
  bg.on('pointerup', close);
  scene.tweens.add({ targets: bg, alpha: J ? 0.88 : 0.8, duration: 200 });

  // 2) 빛줄기(기존 해금 연출 그림 재사용) — 일반은 얼음빛, 대박은 금빛 두 겹
  if (scene.textures.exists('fx-unlock-rays')) {
    const rays = add(scene.add.image(cx, cy, 'fx-unlock-rays').setDisplaySize(J ? 1100 : 860, J ? 1100 : 860).setAlpha(0), 1);
    if (!J) rays.setTint(0xbfe6ff);
    const s0 = rays.scale;
    rays.setScale(s0 * 0.3);
    scene.tweens.add({ targets: rays, alpha: J ? 0.85 : 0.55, scale: s0, duration: 420, ease: 'Cubic.Out' });
    scene.tweens.add({ targets: rays, angle: 360, duration: J ? 9000 : 14000, repeat: -1 });
    if (J) {
      const r2 = add(scene.add.image(cx, cy, 'fx-unlock-rays').setDisplaySize(760, 760).setAlpha(0).setTint(0xfff3c4), 1);
      scene.tweens.add({ targets: r2, alpha: 0.6, duration: 500, delay: 150 });
      scene.tweens.add({ targets: r2, angle: -360, duration: 7000, repeat: -1 });
    }
  }
  // 빛 덩어리(그림 뒤 후광)
  const glow = add(scene.add.circle(cx, cy, 150, main, 0.35).setScale(0.2), 2);
  scene.tweens.add({ targets: glow, scale: 1, duration: 380, ease: 'Back.Out' });
  scene.tweens.add({ targets: glow, alpha: 0.18, scale: 1.12, duration: 900, yoyo: true, repeat: -1, delay: 400, ease: 'Sine.InOut' });

  // 3) 충격파 + 빛 조각(상자 개봉 연출과 같은 방식: 원·별을 직접 움직임)
  const burst = (n: number, dist: number, dz: number) => {
    const ring = add(scene.add.circle(cx, cy, 40).setStrokeStyle(J ? 12 : 8, main, 0.95), dz);
    scene.tweens.add({ targets: ring, scale: J ? 9 : 7, alpha: 0, duration: 650, ease: 'Cubic.Out' });
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const d = dist * (0.45 + Math.random() * 0.75);
      const star = i % 3 === 0;
      const col = i % 4 === 0 ? 0xffffff : i % 4 === 1 ? res.color : main;
      const o = star
        ? add(scene.add.star(cx, cy, 4, 4, 11 + Math.random() * 7, col), dz)
        : add(scene.add.circle(cx, cy, 3 + Math.random() * 6, col, 1), dz);
      scene.tweens.add({ targets: o, x: cx + Math.cos(a) * d, y: cy + Math.sin(a) * d * 0.85 + 90, alpha: 0, scale: 0.3, angle: star ? 180 : 0, duration: 700 + Math.random() * 700, ease: 'Cubic.Out' });
    }
  };
  later(160, () => {
    burst(J ? 60 : 30, J ? 520 : 400, 3);
    playSfx(scene, J ? 'sfx-roulette-jackpot' : 'sfx-roulette-win');
    if (J) {
      scene.cameras.main.flash(300, 255, 236, 160);
      scene.cameras.main.shake(380, 0.008);
    } else scene.cameras.main.flash(180, 220, 240, 255);
  });
  if (J) later(700, () => burst(40, 460, 3));

  // 4) 보상 그림 크게 등장 + 둥실
  const size = J ? 250 : 210;
  const icon: Phaser.GameObjects.GameObject[] = [];
  if (res.portrait) {
    icon.push(add(scene.add.circle(cx, cy, size / 2 + 10, 0x0e1a2a, 1).setStrokeStyle(8, 0xffd54f), 4));
  }
  if (scene.textures.exists(res.icon)) {
    icon.push(add(scene.add.image(cx, cy, res.icon).setDisplaySize(res.portrait ? size - 6 : size, res.portrait ? size - 6 : size), 4));
  }
  for (const o of icon) {
    const t = o as unknown as Phaser.GameObjects.Image;
    const s = t.scale;
    t.setScale(0);
    scene.tweens.add({ targets: t, scale: s, duration: 460, delay: 140, ease: 'Back.Out' });
    scene.tweens.add({ targets: t, y: cy - 10, duration: 1300, delay: 700, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
  }
  // 그림 둘레에서 반짝이는 별
  for (let i = 0; i < (J ? 10 : 6); i++) {
    const a = (i / (J ? 10 : 6)) * Math.PI * 2 + 0.3;
    const rr = size * 0.62 + (i % 2) * 26;
    const tw = add(scene.add.star(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, 4, 3, 12, i % 2 ? 0xffffff : main).setAlpha(0).setScale(0.4), 5);
    scene.tweens.add({ targets: tw, alpha: 1, scale: 1.1, angle: 90, duration: 520, delay: 600 + i * 130, yoyo: true, repeat: -1, repeatDelay: 300 + (i % 3) * 200 });
  }

  // 5) 꾸민 글씨: 제목(위) · 보상 이름(아래)
  const title = add(
    scene.add.text(cx, 290, J ? '대박 당첨!' : '행운 당첨!', {
      fontFamily: FONT, fontSize: J ? '76px' : '60px', fontStyle: 'bold', color: J ? '#ffe082' : '#e3f2fd',
      stroke: J ? '#6d3a00' : '#0b2440', strokeThickness: J ? 14 : 12,
      shadow: { offsetX: 0, offsetY: 6, color: '#000000', blur: 10, fill: true, stroke: true },
    }).setOrigin(0.5).setScale(0.2).setAlpha(0),
    6,
  );
  const grad = title.context.createLinearGradient(0, 0, 0, title.height);
  if (J) {
    grad.addColorStop(0, '#fffde7');
    grad.addColorStop(0.5, '#ffd54f');
    grad.addColorStop(1, '#ff8f00');
  } else {
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.55, '#bfe6ff');
    grad.addColorStop(1, '#4fc3f7');
  }
  title.setFill(grad);
  scene.tweens.add({ targets: title, scale: 1, alpha: 1, duration: 380, delay: 220, ease: 'Back.Out' });
  if (J) scene.tweens.add({ targets: title, scale: 1.07, duration: 520, delay: 700, yoyo: true, repeat: -1, ease: 'Sine.InOut' });

  const name = add(
    scene.add.text(cx, cy + size / 2 + 74, res.name, {
      fontFamily: FONT, fontSize: J ? '50px' : '46px', fontStyle: 'bold', color: '#ffffff',
      stroke: '#0b2440', strokeThickness: 10, align: 'center', wordWrap: { width: 640 },
      shadow: { offsetX: 0, offsetY: 4, color: '#000000', blur: 6, fill: true, stroke: true },
    }).setOrigin(0.5).setAlpha(0),
    6,
  );
  if (J) name.setColor('#ffe082');
  scene.tweens.add({ targets: name, alpha: 1, y: name.y - 14, duration: 320, delay: 520, ease: 'Cubic.Out' });
  let y = name.y + 54;
  if (res.sub) {
    const sub = add(scene.add.text(cx, y, res.sub, { fontFamily: FONT, fontSize: '26px', fontStyle: 'bold', color: J ? '#fff3c4' : '#bbdefb', stroke: '#0b2440', strokeThickness: 6, align: 'center' }).setOrigin(0.5).setAlpha(0), 6);
    scene.tweens.add({ targets: sub, alpha: 1, duration: 300, delay: 700 });
    y += 48;
  }
  if (res.extra) {
    const ex = res.extra;
    const plateY = y + 16;
    const pl = add(scene.add.rectangle(cx, plateY, 520, 62, 0x0b2440, 0.92).setStrokeStyle(3, 0xffd54f, 0.9).setAlpha(0), 6);
    const t = add(scene.add.text(cx + 22, plateY, ex.text, { fontFamily: FONT, fontSize: '26px', fontStyle: 'bold', color: '#ffe082' }).setOrigin(0.5).setAlpha(0), 7);
    const ic = scene.textures.exists(ex.icon) ? add(scene.add.image(t.x - t.width / 2 - 26, plateY, ex.icon).setDisplaySize(40, 40).setAlpha(0), 7) : null;
    scene.tweens.add({ targets: [pl, t, ic].filter(Boolean), alpha: 1, duration: 300, delay: 900 });
    y += 80;
  }

  // 6) 대박: 위에서 금색 꽃가루가 내린다
  if (J) {
    const H = fullH(scene);
    for (let i = 0; i < 46; i++) {
      const c = [0xffd54f, 0xfff3c4, 0xffffff, 0x4fc3f7][i % 4];
      const p = add(scene.add.rectangle(Phaser.Math.Between(20, 700), -20 - Phaser.Math.Between(0, 400), Phaser.Math.Between(8, 14), Phaser.Math.Between(14, 22), c, 1), 3);
      scene.tweens.add({ targets: p, y: H + 40, angle: Phaser.Math.Between(180, 720), x: p.x + Phaser.Math.Between(-80, 80), duration: Phaser.Math.Between(2200, 3600), delay: 300 + Phaser.Math.Between(0, 1200), repeat: -1 });
    }
  }

  // 7) "받기" 버튼(연출이 다 보인 뒤에 등장 → 실수로 바로 닫히지 않게)
  const by = Math.max(y + 70, cy + size / 2 + 260);
  later(J ? 1300 : 950, () => {
    const b = button(scene, cx, by, 320, 84, '받기', close, { kind: 'cta', size: TYPE.heading });
    add(b.root, 8);
    b.root.setScale(0.6).setAlpha(0);
    scene.tweens.add({ targets: b.root, scale: 1, alpha: 1, duration: 240, ease: 'Back.Out' });
    canClose = true;
  });

  return {
    destroy: () => {
      done = true;
      cleanup();
    },
  };
}
