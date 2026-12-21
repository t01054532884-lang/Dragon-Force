import Phaser from 'phaser';
import { button, text } from './kit';
import { matPlate } from './material';
import { COLOR, TYPE } from './theme';
import { offY } from './layout';

/**
 * 강화 무대(기획팀 반영안 4절, 2026-12-21): 장비 강화·룬 강화 공통 상세 화면.
 * 위 절반 = 배경 그림 + 받침 + 주인공 그림(크게) · 아래 돌 판 = "Lv.3 ≫ Lv.4" · 비교 줄 · 구분선 · 🔒 최대 값 · 재료 칸 1개 + 큰 버튼.
 * 맨 아래 줄(장착 4칸 · 룬 줄)은 부르는 장면이 그린다(STAGE_STRIP_Y). 새 그림 0장 — 있는 그림만 다시 씀.
 * 화면 위에 덮는 층(깊이 STAGE_DEPTH): 아래 장면 목록은 그대로 두고, 강화 연출(upgradeFx 2000)·확인 창(modal 900)보다 아래.
 */
export const STAGE_DEPTH = 850;
/** 맨 아래 줄 가운데 y(9:16 기준) — 세로가 긴 화면은 stage.stripY(실제 화면 아래에 붙음)를 쓴다 */
export const STAGE_STRIP_Y = 1168;

export interface StageOpts {
  title: string;
  /** 배경(화면 폭 720에 맞춤) · 그림 윗변 y(음수면 위쪽을 잘라 원하는 부분을 무대 높이에 맞춤) */
  bg: { key: string; top: number };
  /** 받침(투명 그림) — 없으면 배경의 탁자 등을 받침으로 씀 */
  pedestal?: { key: string; y: number; w: number; h: number };
  hero: { key: string | null; glyph?: string; color?: number; y: number; size: number; aura?: string | null; dim?: boolean };
  name: string;
  nameColor: number;
  nameY: number;
  sub?: string;
  lvFrom: string;
  /** 최대면 null → "최대 레벨" */
  lvTo: string | null;
  compare: { icon?: string; label: string; now: string; next: string | null };
  /** 🔒 줄(최대 값) — 최대면 null */
  maxLine: string | null;
  mat: { icon: string; label: string; have: number; need: number | null };
  btn: { label: string; kind: 'growth' | 'magic' | 'primary'; enabled: boolean; onClick: () => void };
  onBack: () => void;
}

export interface Stage {
  objs: Phaser.GameObjects.GameObject[];
  hero: Phaser.GameObjects.GameObject | null;
  /** 맨 아래 줄 가운데 y(세로가 긴 화면이면 실제 화면 아래쪽으로 내려감) */
  stripY: number;
  add<T extends Phaser.GameObjects.GameObject>(o: T, dz?: number): T;
}

/** sink: 부르는 장면의 지울 목록(층). 나중에 stage.add로 더한 것(맨 아래 줄)도 같이 들어가 새로 그릴 때 지워진다 */
export function upgradeStage(scene: Phaser.Scene, o: StageOpts, sink?: Phaser.GameObjects.GameObject[]): Stage {
  const objs: Phaser.GameObjects.GameObject[] = sink ?? [];
  const add = <T extends Phaser.GameObjects.GameObject>(g: T, dz = 0): T => {
    objs.push(g);
    (g as unknown as { setDepth?: (d: number) => void }).setDepth?.(STAGE_DEPTH + dz);
    return g;
  };
  // 바탕(아래 장면 누름 막기)
  add(scene.add.rectangle(360, 640, 720, 2600, 0x0b0810, 1)).setInteractive();
  // 세로가 긴 화면(메뉴 카메라가 oy만큼 올라감): 배경은 실제 화면 맨 위(-oy)까지, 머리 버튼은 맨 위에, 맨 아래 줄은 맨 아래에
  const oy = offY(scene);
  const stripY = STAGE_STRIP_Y + oy;
  // 위 절반 배경: 화면 폭에 맞추고 무대(-oy~680)만 보이게 자름. 그림 위쪽이 모자라면 그림을 올림(탁자처럼 받침을 겸하는 그림은 위 여유가 충분해 그대로)
  if (scene.textures.exists(o.bg.key)) {
    const top = Math.min(o.bg.top, -oy);
    const im = add(scene.add.image(360, top, o.bg.key).setOrigin(0.5, 0), 1);
    const s = 720 / im.width;
    im.setScale(s);
    im.setCrop(0, (-oy - top) / s, im.width, (680 + oy) / s);
    // 아래 판과 이어지게 어둡게 번짐
    const fade = add(scene.add.graphics(), 2);
    fade.fillGradientStyle(0x0b0810, 0x0b0810, 0x0b0810, 0x0b0810, 0, 0, 0.9, 0.9).fillRect(0, 560, 720, 120);
  }
  if (o.pedestal && scene.textures.exists(o.pedestal.key)) add(scene.add.image(360, o.pedestal.y, o.pedestal.key).setDisplaySize(o.pedestal.w, o.pedestal.h), 3);
  // 주인공 그림: 오라(천천히 돎) + 그림(위아래로 숨 쉼)
  if (o.hero.aura && scene.textures.exists(o.hero.aura)) {
    const au = add(scene.add.image(360, o.hero.y, o.hero.aura).setDisplaySize(o.hero.size * 1.9, o.hero.size * 1.9).setAlpha(0.9), 4);
    scene.tweens.add({ targets: au, angle: 360, duration: 14000, repeat: -1 });
  }
  let hero: Phaser.GameObjects.Image | Phaser.GameObjects.Text | null = null;
  if (o.hero.key && scene.textures.exists(o.hero.key)) hero = add(scene.add.image(360, o.hero.y, o.hero.key).setDisplaySize(o.hero.size, o.hero.size), 5);
  else if (o.hero.glyph) hero = add(text(scene, 360, o.hero.y, o.hero.glyph, Math.round(o.hero.size * 0.6), o.hero.color ?? COLOR.text).setOrigin(0.5), 5);
  if (hero) {
    if (o.hero.dim && hero instanceof Phaser.GameObjects.Image) hero.setTint(0x777788).setAlpha(0.8);
    scene.tweens.add({ targets: hero, y: o.hero.y - 10, duration: 1500, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
  }
  // 이름(받침 위)
  // 받침(모루·탁자) 위에서도 묻히지 않게 두꺼운 테두리 + 그림자(기획팀 12/21)
  const nm = add(text(scene, 360, o.nameY, o.name, TYPE.heading, o.nameColor, true, true).setOrigin(0.5).setStroke('#120a06', 9).setShadow(0, 4, '#000000', 8, true, true), 7);
  const sb2 = o.sub ? add(text(scene, 360, o.nameY + 36, o.sub, 16, COLOR.text, true, true).setOrigin(0.5).setStroke('#120a06', 5), 7) : null;
  // 이름판: 이름(+등급·부위 줄) 뒤 어두운 반투명 둥근 판 + 진한 테두리 — 어느 받침·등급 색에서도 읽히게(관리자팀 12/21, 검정 60%[임시])
  {
    const pw = Math.max(nm.displayWidth, sb2?.displayWidth ?? 0) + 56;
    const top = o.nameY - nm.displayHeight / 2 - 8;
    const bottom = sb2 ? o.nameY + 36 + sb2.displayHeight / 2 + 8 : o.nameY + nm.displayHeight / 2 + 8;
    const plate = add(scene.add.graphics(), 6);
    plate.fillStyle(0x000000, 0.6).fillRoundedRect(360 - pw / 2, top, pw, bottom - top, 18);
    plate.lineStyle(3, 0x120a06, 1).strokeRoundedRect(360 - pw / 2, top, pw, bottom - top, 18);
    plate.lineStyle(2, o.nameColor, 0.85).strokeRoundedRect(360 - pw / 2 + 3, top + 3, pw - 6, bottom - top - 6, 15);
  }
  // 머리: ◀ 뒤로 + 제목
  add(button(scene, 64, 64 - oy, 84, 64, '◀', o.onBack, { kind: 'secondary', size: TYPE.heading }).root, 8);
  add(text(scene, 360, 64 - oy, o.title, TYPE.heading, COLOR.text, true, true).setOrigin(0.5), 8);

  // 아래 돌 판
  const top = 660;
  add(matPlate(scene, 360, top + 210, 690, 420, 'stone'), 6);
  // 큰 글씨 "Lv.3 ≫ Lv.4"(다음 값 초록)
  {
    const a = add(text(scene, 0, top + 52, o.lvTo ? `${o.lvFrom}  ≫  ` : o.lvFrom, 40, COLOR.text, true, true).setOrigin(0, 0.5), 7);
    const b = o.lvTo ? add(text(scene, 0, top + 52, o.lvTo, 40, COLOR.ok, true, true).setOrigin(0, 0.5), 7) : null;
    const c = !o.lvTo ? add(text(scene, 0, top + 52, '  (최대 레벨)', 22, COLOR.gold, true, true).setOrigin(0, 0.5), 7) : null;
    const w = a.width + (b?.width ?? 0) + (c?.width ?? 0);
    a.setX(360 - w / 2);
    b?.setX(a.x + a.width);
    c?.setX(a.x + a.width);
  }
  // 비교 줄: [아이콘] 공격력 +12.1% ▷ +12.65%
  {
    const y = top + 122;
    const parts: (Phaser.GameObjects.Image | Phaser.GameObjects.Text)[] = [];
    if (o.compare.icon && scene.textures.exists(o.compare.icon)) parts.push(scene.add.image(0, y, o.compare.icon).setDisplaySize(30, 30));
    parts.push(text(scene, 0, y, o.compare.label, 20, COLOR.textSub, true, true).setOrigin(0, 0.5));
    parts.push(text(scene, 0, y, o.compare.now, 24, COLOR.text, true, true).setOrigin(0, 0.5));
    if (o.compare.next) {
      if (scene.textures.exists('ui-fire-arrow')) parts.push(scene.add.image(0, y, 'ui-fire-arrow').setDisplaySize(32, 24));
      else parts.push(text(scene, 0, y, '▷', 22, COLOR.gold, true, true).setOrigin(0, 0.5));
      parts.push(text(scene, 0, y, o.compare.next, 24, COLOR.ok, true, true).setOrigin(0, 0.5));
    }
    const gap = 12;
    const total = parts.reduce((s, p) => s + p.displayWidth + gap, -gap);
    let x = 360 - total / 2;
    for (const p of parts) {
      if (p instanceof Phaser.GameObjects.Image) p.setX(x + p.displayWidth / 2);
      else p.setX(x);
      x += p.displayWidth + gap;
      add(p, 7);
    }
  }
  // 구분선 + 🔒 최대 값
  const line = add(scene.add.graphics(), 7);
  line.fillStyle(0x6b5640, 0.9).fillRect(70, top + 168, 580, 2);
  line.fillStyle(0x000000, 0.35).fillRect(70, top + 170, 580, 2);
  if (o.maxLine) {
    const t = add(text(scene, 374, top + 204, o.maxLine, 19, COLOR.gold, true, true).setOrigin(0.5), 7);
    if (scene.textures.exists('ic-lock')) add(scene.add.image(t.x - t.width / 2 - 18, top + 204, 'ic-lock').setDisplaySize(24, 24), 7);
  } else add(text(scene, 360, top + 204, '최대 레벨이에요', 19, COLOR.gold, true, true).setOrigin(0.5), 7);
  // 재료 칸 1개(보유/필요, 모자라면 빨강) + 큰 버튼
  const my = top + 318;
  const g = add(scene.add.graphics(), 7);
  g.fillStyle(0x1c1410, 0.92).fillRoundedRect(46, my - 46, 270, 92, 16);
  g.lineStyle(2, 0x6b5640, 1).strokeRoundedRect(46, my - 46, 270, 92, 16);
  if (scene.textures.exists(o.mat.icon)) add(scene.add.image(96, my, o.mat.icon).setDisplaySize(52, 52), 7);
  add(text(scene, 132, my - 20, o.mat.label, 15, COLOR.textSub, true).setOrigin(0, 0.5), 7);
  const short = o.mat.need !== null && o.mat.have < o.mat.need;
  add(text(scene, 132, my + 14, o.mat.need === null ? o.mat.have.toLocaleString() : `${o.mat.have.toLocaleString()} / ${o.mat.need.toLocaleString()}`, 22, short ? COLOR.danger : COLOR.text, true, true).setOrigin(0, 0.5), 7);
  const b = button(scene, 500, my, 320, 96, o.btn.label, o.btn.onClick, { kind: o.btn.kind, size: TYPE.heading });
  b.setEnabled(o.btn.enabled);
  add(b.root, 8);
  // 맨 아래 줄 바탕
  const sb = add(scene.add.graphics(), 6);
  sb.fillStyle(0x140d08, 0.95).fillRect(0, stripY - 82, 720, 1400);
  sb.fillStyle(0x6b5640, 1).fillRect(0, stripY - 84, 720, 3);
  return { objs, hero, stripY, add };
}
