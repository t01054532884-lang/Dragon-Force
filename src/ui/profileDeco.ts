import Phaser from 'phaser';
import { PASS_DECO_ART_READY, PASS_DECO_FILES, passDecoShown, profileChoices, profileLook, type FrameChoice, type ProfileLook } from '../data/passDeco';
import { skinDef } from '../data/skins';
import { fortDecoArt } from './fortDeco';
import { setProfileFrame, equipSkin } from '../systems/Skins';
import { Progress, type PlayerProgress } from '../systems/Progress';
import { COLOR, TYPE } from './theme';
import { badge, button, modal, text } from './kit';

/**
 * 신화 강림 패스 꾸미기 그림 · 프로필 꾸미기(12/28, src/data/passDeco.ts).
 * - 그림은 PASS_DECO_ART_READY(저장소에 들어온 뒤)이거나 개발 중일 때만 읽는다. 개발 중 그림 파일이 없으면 대체 도형(출시판엔 없음).
 * - 머리줄 프로필(kit2 topBar)이 drawProfileDeco로 배경(얼굴 뒤) · 테두리(얼굴 위)를 그린다. 바하무트 테두리(royal)는 예전 도형 그대로.
 */
export function preloadPassDeco(scene: Phaser.Scene): void {
  for (const [key, file] of Object.entries(fortDecoArt())) if (!scene.textures.exists(key)) scene.load.image(key, file); // 요새 꾸미기(이 빌드에서 켠 것만)
  if (!PASS_DECO_ART_READY && !import.meta.env.DEV) return;
  for (const [key, file] of Object.entries(PASS_DECO_FILES)) if (!scene.textures.exists(key)) scene.load.image(key, `art/${file}`);
}

/** 개발 중에만: 그림 파일이 없을 때 대체 도형(테두리 · 배경 · 꼬리 아이콘). 꼬리 한 개(skin-trail-constellation)는 skinArt.makeSkinTextures가 만든다 */
export function makePassDecoPlaceholders(scene: Phaser.Scene): void {
  if (!import.meta.env.DEV || !passDecoShown()) return;
  const g = scene.add.graphics();
  const make = (key: string, draw: () => void) => {
    if (scene.textures.exists(key)) return;
    g.clear();
    draw();
    g.generateTexture(key, 256, 256);
  };
  const dots = (n: number, r: number, color: number) => {
    for (let i = 0; i < n; i++) g.fillStyle(color, 0.9).fillCircle(24 + ((i * 97) % 208), 24 + ((i * 61) % 208), r);
  };
  make('profile-frame-constellation', () => {
    g.lineStyle(26, 0x1a2f7a, 1).strokeRoundedRect(16, 16, 224, 224, 46);
    g.lineStyle(4, 0xc9d6ff, 1).strokeRoundedRect(4, 4, 248, 248, 56).strokeRoundedRect(30, 30, 196, 196, 34);
    for (const [x, y] of [[16, 16], [240, 16], [16, 240], [240, 240]]) g.fillStyle(0x8fd3ff, 1).fillCircle(x, y, 12);
  });
  make('profile-bg-nebula', () => {
    g.fillStyle(0x1b1450, 1).fillRect(0, 0, 256, 256);
    g.fillStyle(0x5b3cc4, 0.55).fillCircle(70, 80, 70).fillCircle(190, 180, 80);
    dots(24, 2, 0xffffff);
  });
  make('skin-icon-trail-constellation', () => {
    g.fillStyle(0x1d1733, 1).fillRoundedRect(8, 8, 240, 240, 40);
    g.lineStyle(4, 0x6ec6ff, 0.9).lineBetween(70, 190, 128, 128).lineBetween(128, 128, 190, 70);
    for (const [x, y, r] of [[70, 190, 12], [128, 128, 10], [190, 70, 16]]) g.fillStyle(0xe8f6ff, 1).fillCircle(x, y, r);
  });
  g.destroy();
}

/** 프로필 칸(가로 · 세로 size, 가운데 0,0)에 배경 · 테두리 그리기. 배경은 얼굴보다 먼저 넣고 테두리는 얼굴 뒤에 넣도록 둘을 나눠 돌려줌 */
export function drawProfileDeco(scene: Phaser.Scene, look: ProfileLook, size = 108): { bg: Phaser.GameObjects.GameObject[]; frame: Phaser.GameObjects.GameObject[] } {
  const bg: Phaser.GameObjects.GameObject[] = [];
  const frame: Phaser.GameObjects.GameObject[] = [];
  // 둥근 칸(r 22) 안에 들어가게 조금 작게 — 모서리가 칸 밖으로 안 나감
  if (look.bg && scene.textures.exists('profile-bg-nebula')) bg.push(scene.add.image(0, 0, 'profile-bg-nebula').setDisplaySize(size - 14, size - 14));
  if (look.frame === 'royal') frame.push(royalFrame(scene));
  else if (look.frame === 'frame-constellation' && scene.textures.exists('profile-frame-constellation')) frame.push(scene.add.image(0, 0, 'profile-frame-constellation').setDisplaySize(size + 16, size + 16));
  return { bg, frame };
}

/** 바하무트 패스 프로필 테두리(1.0.5, 꾸미기 전용): 금 선 사이 흑요석 띠 + 네 모서리 금·보라 보석(화면 밖으로 안 나가게 칸 안쪽) */
function royalFrame(scene: Phaser.Scene): Phaser.GameObjects.Graphics {
  const fr = scene.add.graphics();
  fr.lineStyle(10, 0x15121c, 1).strokeRoundedRect(-55, -55, 110, 110, 22);
  fr.lineStyle(3, 0xffd54f, 1).strokeRoundedRect(-60, -60, 120, 120, 25);
  fr.lineStyle(3, 0xffd54f, 1).strokeRoundedRect(-50, -50, 100, 100, 18);
  for (const [gx, gy] of [[-50, -50], [50, -50], [-50, 50], [50, 50]]) {
    fr.fillStyle(0xffd54f, 1).fillTriangle(gx, gy - 11, gx + 11, gy, gx, gy + 11).fillTriangle(gx, gy - 11, gx - 11, gy, gx, gy + 11);
    fr.fillStyle(0x7c4dff, 1).fillCircle(gx, gy, 4.5);
  }
  return fr;
}

/** 머리줄에 넘길 값: 저장 + 바하무트 패스 보유 */
/** 그림이 실제로 읽히지 않은 꾸미기는 없는 것으로(기본 테두리) — 저장 값은 그대로 */
export const lookFor = (scene: Phaser.Scene, p: PlayerProgress, hasRoyal: boolean): ProfileLook => profileLook(p.skins, hasRoyal, passDecoShown(), (k) => scene.textures.exists(k));

/** 고를 것이 있는가(없음 말고 하나라도) — 없으면 프로필을 눌러도 창을 열지 않음 */
export const hasProfileChoices = (scene: Phaser.Scene, p: PlayerProgress, hasRoyal: boolean): boolean => {
  const c = profileChoices(p.skins, hasRoyal, passDecoShown(), (k) => scene.textures.exists(k));
  return c.frames.length > 1 || c.bgs.length > 1;
};

const FRAME_LABEL: Record<FrameChoice, string> = { royal: '바하무트 테두리', 'frame-constellation': '별자리 테두리' };

/** 프로필 꾸미기 창(작게): 테두리 줄 · 배경 줄, 누르면 바로 저장. 바꾼 것이 있으면 창이 닫힐 때 onChange(머리줄 다시 그리기) 한 번 */
export function openProfileDeco(scene: Phaser.Scene, hasRoyal: boolean, onChange: () => void): { close: () => void } {
  const m = modal(scene, 600, 520, '프로필 꾸미기', { closeOnBackdrop: true, ribbonColor: COLOR.violet, depth: 950 });
  const items: Phaser.GameObjects.GameObject[] = [];
  let changed = false;
  m.box.once('destroy', () => changed && onChange());
  const draw = () => {
    for (const o of items.splice(0)) o.destroy();
    const p = Progress.load();
    const look = lookFor(scene, p, hasRoyal);
    const c = profileChoices(p.skins, hasRoyal, passDecoShown(), (k) => scene.textures.exists(k));
    const row = <T extends string | null>(y: number, label: string, list: T[], cur: T | null, name: (v: T) => string, icon: (v: T) => Phaser.GameObjects.GameObject[], pick: (v: T) => void) => {
      const t = text(scene, -270, y - 74, label, TYPE.caption, COLOR.gold, true, true).setOrigin(0, 0.5);
      m.body(t);
      items.push(t);
      list.forEach((v, i) => {
        const x = -190 + i * 190;
        const on = v === cur;
        const box = scene.add.container(x, y);
        const g = scene.add.graphics();
        g.fillStyle(on ? COLOR.cta : 0x221d36, 1).fillRoundedRect(-62, -62, 124, 124, 20);
        g.lineStyle(3, on ? COLOR.outline : 0x4a4266, 1).strokeRoundedRect(-62, -62, 124, 124, 20);
        box.add(g);
        box.add(icon(v));
        box.add(text(scene, 0, 82, name(v), TYPE.tiny, on ? COLOR.text : COLOR.textSub, true, true).setOrigin(0.5));
        if (on) box.add(badge(scene, 0, -62, '사용 중', COLOR.teal));
        box.setSize(124, 124).setInteractive({ useHandCursor: true }).on('pointerdown', () => {
          pick(v);
          changed = true;
          draw();
        });
        m.body(box);
        items.push(box);
      });
    };
    const save = (r: ReturnType<typeof equipSkin>) => r.ok && Progress.save(r.progress);
    row(-90, '테두리', c.frames, look.frame, (v) => (v ? FRAME_LABEL[v] : '없음'), (v) => {
      const d = drawProfileDeco(scene, { frame: v, bg: null }, 88);
      return d.frame.length ? d.frame : [text(scene, 0, 0, '—', TYPE.heading, COLOR.textDim, true).setOrigin(0.5)];
    }, (v) => save(setProfileFrame(Progress.load(), v, hasRoyal)));
    row(150, '배경', c.bgs, look.bg, (v) => (v ? (skinDef(v)?.name ?? v) : '없음'), (v) => {
      const d = drawProfileDeco(scene, { frame: null, bg: v }, 110);
      return d.bg.length ? d.bg : [text(scene, 0, 0, '—', TYPE.heading, COLOR.textDim, true).setOrigin(0.5)];
    }, (v) => save(equipSkin(Progress.load(), 'profileBg', v)));
  };
  draw();
  const close = button(scene, 0, 230, 200, 52, '닫기', () => m.close(), { kind: 'secondary', size: TYPE.caption });
  m.body(close.root);
  return { close: m.close };
}
