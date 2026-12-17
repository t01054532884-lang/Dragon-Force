import Phaser from 'phaser';
import { PART1_ENDING } from '../data/season2';
export { shouldShowPart1Ending } from '../data/season2';
import { playSfx } from '../systems/Sfx';
import { text } from './kit';
import { plate } from './kit2';
import { matPanel, matRibbon } from './material';
import { COLOR, TYPE } from './theme';
import { fullH } from './layout';

/**
 * 양피지 판 + 나무 간판 "1부 완결" + 4줄 + 2부 예고. 줄은 하나씩 떠오르고, 다 뜬 뒤 화면을 누르거나 8초가 지나면 닫힘.
 * 전투 장면(카메라가 움직임)에서도 쓰도록 모두 setScrollFactor(0), 세로가 긴 화면은 oy만큼 내림.
 */
export function showPart1Ending(scene: Phaser.Scene, depth: number, oy: number, onDone: () => void): void {
  const layer: Phaser.GameObjects.GameObject[] = [];
  const add = <T extends Phaser.GameObjects.GameObject>(o: T): T => {
    layer.push(o);
    const g = o as unknown as { setDepth: (n: number) => void; setScrollFactor: (n: number) => void; y: number };
    g.setDepth(depth);
    g.setScrollFactor(0);
    g.y += oy;
    return o;
  };
  const ART = 'ending-part1';
  // 1080×1920 한 번 쓰는 그림이라 바로 내림(아이폰 메모리). 닫힌 뒤 늦게 받아진 경우·페이드 중 장면이 꺼진 경우도
  const freeArt = () => {
    if (scene.textures.exists(ART)) scene.textures.remove(ART);
  };
  scene.events.once('shutdown', freeArt);
  let done = false;
  let ready = false;
  const close = () => {
    if (done || !ready) return;
    done = true;
    scene.tweens.add({ targets: layer, alpha: 0, duration: 300, onComplete: () => {
      layer.forEach((o) => o.destroy());
      freeArt();
    } });
    onDone();
  };
  playSfx(scene, 'sfx-reward-rare');
  // 엔딩 그림(66a7c9e, 새벽 절벽 · 부서진 사슬 · 바다로 나는 드래곤): 이때만 읽고, 먼저 그림만 보여 준 뒤 판을 띄움
  const showArt = () => {
    if (done || !scene.sys.isActive()) return freeArt();
    const im = add(scene.add.image(360, 640, ART));
    im.setScale(Math.max(720 / im.width, fullH(scene) / im.height)).setDepth(depth - 0.5).setAlpha(0); // 어둠막(-1) 위, 판·글(0) 밑
    scene.tweens.add({ targets: im, alpha: 1, duration: 700 });
  };
  if (scene.textures.exists(ART)) showArt();
  else {
    scene.load.image(ART, 'art/ending-part1.jpg');
    scene.load.once(`filecomplete-image-${ART}`, showArt);
    scene.load.start();
  }
  const D = 1400; // 그림만 보이는 시간
  const bg = add(scene.add.rectangle(360, 640, 720, fullH(scene), 0x05040a, 0).setInteractive());
  bg.setDepth(depth - 1); // 어둠막은 그림 밑(그림이 오기 전·못 받으면 이 막이 배경)
  scene.tweens.add({ targets: bg, fillAlpha: 0.9, duration: 500 });
  bg.on('pointerdown', close);
  const W = 640;
  const H = 560;
  const parch = scene.textures.exists('ui-panel-parchment');
  const CY = 760; // 판은 아래쪽(그림 위쪽 하늘·드래곤이 보이게)
  const panel = add(parch ? matPanel(scene, 360, CY, W, H, 'parch') : plate(scene, 360, CY, W, H, { r: 28, gold: true }));
  const ink = parch ? 0x4a2f17 : COLOR.text;
  const signs: Phaser.GameObjects.GameObject[] = [];
  const sign = matRibbon(scene, 360, CY - H / 2 - 10, 380, PART1_ENDING.title, 'wood');
  if (sign) signs.push(add(sign));
  else signs.push(add(text(scene, 360, CY - H / 2 + 10, PART1_ENDING.title, TYPE.heading, COLOR.gold, true, true).setOrigin(0.5)));
  for (const o of [panel, ...signs]) (o as unknown as Phaser.GameObjects.Components.Alpha).setAlpha(0);
  scene.tweens.add({ targets: [panel, ...signs], alpha: 1, duration: 400, delay: D });
  PART1_ENDING.lines.forEach((ln, i) => {
    const t = add(text(scene, 360, CY - 170 + i * 82, ln, 26, ink, true).setOrigin(0.5).setWordWrapWidth(W - 110).setAlign('center').setAlpha(0));
    scene.tweens.add({ targets: t, alpha: 1, y: t.y - 10, duration: 500, delay: D + 600 + i * 900 });
  });
  const next = add(text(scene, 360, CY + H / 2 - 60, PART1_ENDING.next, 24, COLOR.gold, true, true).setOrigin(0.5).setAlpha(0));
  const tail = D + 600 + PART1_ENDING.lines.length * 900;
  scene.tweens.add({ targets: next, alpha: 1, duration: 500, delay: tail });
  const hint = add(text(scene, 360, CY + H / 2 + 40, '화면을 누르면 보상을 받아요', TYPE.tiny, COLOR.text, true, true).setOrigin(0.5).setAlpha(0));
  scene.tweens.add({ targets: hint, alpha: 1, duration: 300, delay: tail + 400 });
  scene.time.delayedCall(tail + 400, () => (ready = true));
  scene.time.delayedCall(tail + 8000, close);
}
