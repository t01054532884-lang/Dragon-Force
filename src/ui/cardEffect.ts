/**
 * 레벨업 카드 효과 아이콘(기획팀 2026-12-21 외부 피드백 3절, 새 그림 0장).
 * 기본 공격 카드가 레벨마다 같은 드래곤 그림만 반복하던 것 → 큰 칸 = 이번 카드의 효과, 왼쪽 위 작은 칸 = 어느 드래곤인지.
 * 챕터 1(GameScene)과 챕터 2(defenseLevelUp) 카드 화면이 같이 쓴다. 그리는 쪽은 1팀 파일이라 여기 함수만 부른다.
 */
import Phaser from 'phaser';
import { DRAGONS, type DragonId } from '../data/dragons';
import { text } from './kit';
import { COLOR } from './theme';
import { ensureCh2Art } from './lazyArt';

export type CardEffect = 'damage' | 'shots' | 'interval' | 'range' | 'pierce' | 'split' | 'boom' | 'status' | 'strike' | 'evolve' | 'other';

/** 드래곤 기본 공격 그림(레벨업 카드 큰 칸). 레드만 skill-basic */
export const basicArtKey = (id: DragonId | string): string => (id === 'red' ? 'skill-basic' : `basic-${id}`);

/** 챕터 2 기본 공격 강화 아이디 → 효과 종류(defenseLevelUp UPS) */
export function ch2UpEffect(upId: string): CardEffect {
  if (upId === 'damage') return 'damage';
  if (upId === 'shots') return 'shots';
  if (upId === 'interval') return 'interval';
  if (upId === 'range') return 'range';
  if (upId === 'pierce') return 'pierce';
  if (upId === 'split') return 'split';
  if (upId === 'boom' || upId === 'chainBoom') return 'boom';
  if (upId === 'strike') return 'strike';
  if (upId.includes('-')) return 'status'; // 드래곤 고유 강화(red-burn·yellow-shock …)
  return 'other';
}

/** 챕터 2 강화 짧은 글(short)에서 큰 숫자: "피해 20% 증가" → "+20%", "공격 주기 15% 감소" → "−15%", "+1발" → "+1" */
export function effectLabel(short: string): string {
  const m = short.match(/(\d+)%\s*(증가|감소)/);
  if (m) return `${m[2] === '감소' ? '−' : '+'}${m[1]}%`;
  const n = short.match(/\+(\d+)/);
  return n ? `+${n[1]}` : '';
}

/** 챕터 1 기본 공격 레벨 표(basicAttack.ts levels)에서 이번 레벨의 효과와 큰 숫자 */
export function ch1LevelEffect(
  prev: { shots: number; levelMod: number; interval: number; coef?: number } | undefined,
  next: { shots: number; levelMod: number; interval: number; coef?: number },
  isMax: boolean,
): { effect: CardEffect; label: string } {
  if (isMax) return { effect: 'evolve', label: '' };
  if (!prev) return { effect: 'other', label: '' };
  if (next.shots > prev.shots) return { effect: 'shots', label: `+${next.shots - prev.shots}` };
  if (next.interval < prev.interval) return { effect: 'interval', label: `−${Math.round((1 - next.interval / prev.interval) * 100)}%` };
  if (next.levelMod > prev.levelMod) return { effect: 'damage', label: `+${Math.round((next.levelMod / prev.levelMod - 1) * 100)}%` };
  return { effect: 'status', label: '' };
}

/** 속성 → 상태 이펙트 그림(전투에서 이미 읽는 그림) */
export const ELEMENT_FX: Record<string, string> = {
  fire: 'fx-fire-ground', ice: 'fx-ice-crystal', lightning: 'fx-lightning-arc', poison: 'fx-poison-cloud', light: 'fx-light-shield',
  dark: 'fx-shadow-orb', earth: 'fx-rock-wave', wind: 'fx-cyclone', water: 'fx-wave', arcane: 'fx-arcane-orb', sand: 'fx-sand-pillar',
  steel: 'fx-impact-star', bloom: 'fx-bloom-burst', blood: 'fx-crescent-slash', mirror: 'fx-mirror-bounce', time: 'fx-reverse-ring',
  gravity: 'fx-void-burst', aurora: 'fx-aurora-split', crystal: 'fx-ice-shard', dragonking: 'fx-breath-nova',
  // 12/23 시트 확인: 빈 칸이던 5종(챕터 2 카드에서만 씀 — 챕터 1은 진화 카드만 이 함수를 부름)
  sound: 'fx-sound-ring', machine: 'proj-turret', forest: 'proj-plant', forge: 'proj-forge',
};
/** 챕터 2 카드만 바꾸는 속성 그림(관리자팀 12/23, GPT 그림이 올 때까지 임시): 스틸 갈색 별 → 원반, 옐로 가는 번개 → 칸을 채우는 번개 구슬 */
export const CH2_ELEMENT_FX: Record<string, string> = { steel: 'proj-steel', lightning: 'b110-bolt-lightning' };
/** 색 없는 흰 그림: 챕터 2 카드에서는 그 드래곤 색을 입힌다(스틸 별 · 크림슨 초승달) */
const WHITE_FX = new Set(['fx-impact-star', 'fx-crescent-slash']);
/** 효과 → 큰 그림(없으면 다음 후보) */
const EFFECT_ART: Partial<Record<CardEffect, string[]>> = {
  damage: ['passive-amp'],
  interval: ['passive-clock'],
  range: ['passive-reach'],
  pierce: ['ch2-branch-pierce', 'passive-reach'],
  boom: ['fx-impact-star', 'fx-breath-nova'],
  strike: ['ch2-branch-volley', 'passive-amp'],
};

const fit = (img: Phaser.GameObjects.Image, size: number) => img.setScale(size / Math.max(img.width, img.height));

/**
 * 카드 안 왼쪽 큰 칸: 효과 그림 + 큰 숫자 + 왼쪽 위 작은 드래곤 그림.
 * 그릴 그림이 하나도 없으면 false(부르는 쪽이 원래 그림을 그대로 그림).
 */
export function cardEffectIcon(
  scene: Phaser.Scene,
  card: Phaser.GameObjects.Container,
  x: number,
  y: number,
  size: number,
  /** ch2: 챕터 2 카드(색 없는 흰 그림에 그 드래곤 색을 입힘 — 챕터 1 카드는 그대로) */
  o: { effect: CardEffect; dragonId: DragonId | string; label?: string; dragonKey?: string; ch2?: boolean },
): boolean {
  const has = (k: string) => ensureCh2Art(scene, k); // 챕터 2에서 빼 둔 그림이면 그때 읽음(챕터 1은 textures.exists와 같음)
  const d = DRAGONS[o.dragonId as DragonId];
  const dragonKey = o.dragonKey ?? (has(`basic-${o.dragonId}`) ? `basic-${o.dragonId}` : `top-${o.dragonId}`);
  const basicArt = basicArtKey(o.dragonId);
  const shot = (d?.basic as { texture?: string } | undefined)?.texture;
  const objs: Phaser.GameObjects.GameObject[] = [];
  const put = <T extends Phaser.GameObjects.GameObject>(g: T): T => (objs.push(g), g);
  let drawn = false;
  if (o.effect === 'evolve') {
    // 진화: 빛줄기 회전 + 드래곤 기본 공격 그림 크게 + 금테(유일한 금테 카드)
    if (has('fx-unlock-rays')) {
      const r = put(fit(scene.add.image(x, y, 'fx-unlock-rays'), size * 1.5).setBlendMode(Phaser.BlendModes.ADD).setAlpha(0.8));
      scene.tweens.add({ targets: r, angle: 360, duration: 9000, repeat: -1 });
    }
    if (has(dragonKey)) put(fit(scene.add.image(x, y, dragonKey), size));
    put(scene.add.rectangle(x, y, size + 16, size + 16).setStrokeStyle(5, COLOR.gold));
    drawn = has(dragonKey);
  } else if ((o.effect === 'shots' || o.effect === 'split') && has(basicArt)) {
    // 12/23 제작자: 전투용 작은 탄을 키워 3개 겹치니 동그라미·흐린 그림으로 보였음 → 원래의 기본 공격 그림 한 장을 크게(효과는 오른쪽 아래 숫자·이름으로)
    put(fit(scene.add.image(x, y, basicArt), size));
    drawn = true;
  } else if ((o.effect === 'shots' || o.effect === 'split') && shot && has(shot)) {
    // 발사 +1: 그 드래곤 탄 그림 3개 겹침 / 분열: 큰 탄 1 + 작은 탄 2
    const offs = o.effect === 'shots' ? [[-22, 14, 0.62], [22, 14, 0.62], [0, -12, 0.7]] : [[0, -4, 0.75], [-30, 26, 0.36], [30, 26, 0.36]];
    for (const [dx, dy, k] of offs) put(fit(scene.add.image(x + dx, y + dy, shot), size * k).setAngle(-90));
    drawn = true;
  } else if (o.effect === 'status' || (o.effect === 'boom' && o.ch2)) {
    // 상태 · 챕터 2 폭발(연쇄 폭발 · 폭발 탄환): 그 드래곤 속성 그림. 흰 별(fx-impact-star)은 챕터 2에서 드래곤 색을 입힘(관리자팀 12/23: 색 없는 임시 그림처럼 보임)
    const el = d?.element ?? '';
    const fx = (o.ch2 && CH2_ELEMENT_FX[el] && has(CH2_ELEMENT_FX[el]) ? CH2_ELEMENT_FX[el] : ELEMENT_FX[el]) ?? 'fx-impact-star';
    if (has(fx)) {
      const im = put(fit(scene.add.image(x, y, fx), size));
      if (o.ch2 && WHITE_FX.has(fx) && d) im.setTint(d.accent, d.accent, d.color, d.color);
      drawn = true;
    }
  } else {
    const key = (EFFECT_ART[o.effect] ?? []).find(has);
    if (key) (put(fit(scene.add.image(x, y, key), size)), (drawn = true));
  }
  if (!drawn) {
    objs.forEach((g) => g.destroy());
    return false;
  }
  // 큰 숫자(오른쪽 아래)
  if (o.label) put(text(scene, x + size / 2 - 2, y + size / 2 - 14, o.label, 30, o.label.startsWith('−') ? COLOR.ok : COLOR.gold, true, true).setOrigin(1, 0.5));
  // 왼쪽 위 작은 드래곤 그림(진화 카드는 큰 칸이 이미 드래곤)
  if (o.effect !== 'evolve' && has(dragonKey)) {
    const sx = x - size / 2 + 20;
    const sy = y - size / 2 + 20;
    put(scene.add.circle(sx, sy, 25, 0x10131f, 0.85).setStrokeStyle(3, 0xffffff, 0.8));
    put(fit(scene.add.image(sx, sy, dragonKey), 42));
  }
  card.add(objs);
  return true;
}

/**
 * 카드 아래 진화 점: ●●●○○○◆ + "진화까지 n번". have = 지금(이번 카드 포함) 레벨, max = 진화 레벨.
 * extra = 짝 패시브처럼 덧붙일 글(예: "짝 패시브 1/2")
 */
/** mk: 글자 만드는 함수(챕터 2 레벨업 창은 글자 모음 — 12/24 출시 막힘). 없으면 kit text */
export function evoDots(scene: Phaser.Scene, card: Phaser.GameObjects.Container, x: number, y: number, have: number, max: number, extra?: string, evolve = false, mk: typeof text = text): void {
  const n = Math.max(1, max);
  if (evolve) have = n; // 진화 카드 자체: 점을 모두 채우고 "진화!"(기획팀 12/21)
  const gap = 22;
  for (let i = 0; i < n; i++) {
    const last = i === n - 1;
    const on = i < have;
    const cx = x + i * gap;
    if (last) card.add(scene.add.rectangle(cx, y, 13, 13, on ? COLOR.gold : 0x3a3550).setAngle(45).setStrokeStyle(2, COLOR.gold));
    else card.add(scene.add.circle(cx, y, 7, on ? 0xff8a3d : 0x3a3550).setStrokeStyle(2, 0x000000, 0.5));
  }
  const left = Math.max(0, n - have);
  // 문구는 짧게(기획팀 12/21 "진화 4 · 짝 1/2" 안, 가운뎃점 대신 두 칸 띄움) — "진화 4", 짝 패시브는 "짝 1/2". 칸이 모자라면 짝은 아랫줄
  // "진화!"는 이 카드로 정말 진화할 때만(evolve, 짝 조건 포함). 강화는 다 찼는데 짝이 모자라면 문구 없이 짝만 빨강(부족 = 빨강, 디자인 가이드)
  const pairShort = !evolve && left === 0 && !!extra;
  const msg = evolve || (left === 0 && !extra) ? '진화!' : left > 0 ? `진화 ${left}` : '';
  const tx = x + n * gap + 6;
  const room = Math.max(60, -x * 2 - n * gap - 10); // 카드가 가운데 기준이라 x(왼쪽 끝)의 두 배가 폭
  const mt = mk(scene, tx, y, msg, 18, left > 0 && !evolve ? COLOR.textSub : COLOR.gold, true, true).setOrigin(0, 0.5);
  card.add(mt);
  if (!extra) return;
  const short = extra; // 1팀이 "짝 a/b"(키 '짝 {0}/{1}')로 넘김
  const gapX = msg ? mt.width + 14 : 0;
  const et = mk(scene, tx + gapX, y, short, 18, evolve ? COLOR.gold : pairShort ? COLOR.danger : COLOR.textSub, true, true).setOrigin(0, 0.5);
  if (gapX + et.width > room) et.setPosition(x - 7, y + 24); // 두 줄
  if (et.x + et.width > x + room + n * gap) et.setScale(Math.max(0.7, (room + n * gap - (et.x - x)) / et.width));
  card.add(et);
}

/** 카드 종류 색 테두리(테두리 전체) — 카드 판 위에 겹쳐 그림 */
export function kindBorder(scene: Phaser.Scene, card: Phaser.GameObjects.Container, w: number, h: number, color: number): void {
  const g = scene.add.graphics();
  g.lineStyle(5, color, 1).strokeRoundedRect(-w / 2 + 3, -h / 2 + 3, w - 6, h - 6, 22);
  card.add(g);
}
