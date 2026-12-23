/**
 * 챕터 2 승리·패배 결과 화면(기획팀 2026-12-21 외부 피드백 1절 · 디자인 가이드 2절, 새 그림 0장).
 * 전투(1팀 defense.ts)는 결과 값과 버튼 동작만 넘기고, 화면·연출은 여기서 모두 그린다.
 *
 * 위 → 아래: 빛줄기 + 승패 그림 + 메달 / 드래곤 3마리 받침(MVP 트로피) / 보상 칸(있을 때만) / 통계 4칸 /
 * (패배) 어디서 무너졌나 / 피해 그래프(속성 색) / 상세 전투 기록 › / 큰 주 버튼 1개 + 작은 보조 버튼 2개.
 * 연출 0.5초 대기 → 제목 → 드래곤 → 보상·메달 → 통계·버튼. 화면을 누르면 바로 끝 상태.
 * 디자인 규칙: 판은 돌 판, 금테는 제목 한 곳, 글자 크기는 32·22·18 세 단계, 초록 = 이득·빨강 = 모자람·금 = 강조, 줄 앞에 아이콘.
 */
import { createEntryGate } from '../systems/battleEntry';
import { enterCh2 } from './entry';
import { CH2_RULES } from '../data/chapter2';
import Phaser from 'phaser';
import { DRAGONS, type DragonId } from '../data/dragons';
import { ch2Stage, type Ch2Diff } from '../data/chapter2';
import { shownValue } from '../data/shown';
import { ELEMENT_CHIP } from '../scenes/DragonsScene';
import { ART_FILES } from './art';
import { button, text } from './kit';
import { matPlate } from './material';
import { COLOR } from './theme';
import { playSfx } from '../systems/Sfx';

/** 결과 화면이 읽는 값(defense.ts DefenseResult의 일부 — 타입을 끌어오지 않아 1팀 파일과 묶이지 않음) */
export interface DefenseResultView {
  clear: boolean;
  wave: number;
  sec: number;
  kills: number;
  leaked: number;
  linePct: number;
  share: { id: DragonId; dmg: number; pct: number }[];
  bombDmg: number;
  cards: { used: Record<string, number> };
  wall: { contact: number; ranged: number; elite: number; rangedPct: number; bomber?: number };
  wallPattern?: number;
  /** (1팀이 넣으면) 드래곤별 일반·엘리트·보스 피해 — share와 같은 순서 */
  shareRank?: { normal: number; elite: number; boss: number }[];
}

/** 보상 한 칸(챕터 2 보상이 정해지면 전투가 넘김 — 없으면 보상 줄 자체를 안 그림) */
export interface ResultReward {
  icon: string;
  amount: number;
  label?: string;
  /** 선물함으로 가는 보상(행동력·단계 선물) — 칸에 "→ 선물함" */
  mail?: boolean;
}

export interface DefenseResultOpts {
  /** 챕터 2 단계 번호(없으면 시험 판) */
  stage?: number;
  /** 챕터 2 난이도(1팀 12/22, 없으면 쉬움). 화면 표시는 2팀: 어려움이면 단계 앞에 "어려움" + 어려움 방패 배지 */
  diff?: Ch2Diff;
  rewards?: ResultReward[];
  /** 이번 판에 새로 도달한 단계 상자 칸 수 — 1 이상이면 "상자가 열렸어요 — 로비에서 받기" 한 줄(상자 보상은 로비에서 받음) */
  newChests?: number;
  onRetry: () => void;
  /** 승리 + 다음 단계가 있을 때만 */
  onNext?: () => void;
  /** 패배 때 큰 버튼(편대 바꾸기) */
  onFormation?: () => void;
  onExit: () => void;
  /** 시험 판(?dev=1 고르기 장면)에서 나가기 대신 쓸 이름 */
  exitLabel?: string;
  /** 시험 판: 드래곤 고르기(작은 버튼 하나 더) */
  onPick?: () => void;
}

export { MEDAL_RULES, medalFor, collapseReason } from './defenseResultRules';
import { MEDAL_RULES, medalFor, collapseReason } from './defenseResultRules';

const D = 2000;
const IMG_KEYS = ['badge-hard', 'att-rays', 'res-victory', 'res-defeat', 'medal-gold', 'medal-silver', 'medal-bronze', 'ic-trophy', 'ic-swords', 'ic-shield', 'ic-target', 'ic-gift', 'ui-gold', 'ui-panel-stone'];
const EXTRA_FILES: Record<string, string> = {
  'ch2-form-pedestal': 'art/ch2/form/ch2-form-pedestal.webp',
  'ch2-form-pedestal-main': 'art/ch2/form/ch2-form-pedestal-main.webp',
};

/** 결과 화면을 연다. 그림이 덜 읽혔으면 읽은 뒤 그린다(전투에서는 결과 그림을 미리 읽지 않음) */
export function showDefenseResult(scene: Phaser.Scene, r: DefenseResultView, o0: DefenseResultOpts): void {
  // 챕터 2 단계 판의 [다시]는 입장 한 번 = 행동력(관리자팀 12/23, 챕터 1 재도전과 같음). 결과 화면 하나에서 한 번만(빠르게 두 번 눌러도)
  const gate = createEntryGate();
  const o: DefenseResultOpts = o0.stage ? { ...o0, onRetry: () => void gate.tryEnter(() => enterCh2(scene, o0.onRetry)) } : o0;
  const want = [...IMG_KEYS, ...r.share.map((d) => `portrait-${d.id}`)];
  let queued = 0;
  for (const k of want) {
    if (scene.textures.exists(k) || !ART_FILES[k]) continue;
    scene.load.image(k, `art/${ART_FILES[k]}`);
    queued++;
  }
  for (const [k, f] of Object.entries(EXTRA_FILES)) {
    if (scene.textures.exists(k)) continue;
    scene.load.image(k, f);
    queued++;
  }
  if (!queued) return void build(scene, r, o);
  let done = false;
  const go = () => {
    if (done || !scene.sys.isActive()) return;
    done = true;
    build(scene, r, o);
  };
  scene.load.once(Phaser.Loader.Events.COMPLETE, go);
  scene.time.delayedCall(2500, go); // 읽기가 늦거나 실패해도 화면은 뜬다(없는 그림은 글자·도형 대신)
  scene.load.start();
}

interface Step {
  obj: Phaser.GameObjects.GameObject & { setAlpha: (a: number) => unknown };
  to: Record<string, number>;
}

function build(scene: Phaser.Scene, r: DefenseResultView, o: DefenseResultOpts): void {
  const H = scene.scale.height;
  const has = (k: string) => scene.textures.exists(k);
  const win = r.clear;
  const steps: Step[] = [];
  const rolls: { t: Phaser.GameObjects.Text; to: number; fmt: (n: number) => string; c?: Phaser.Tweens.Tween }[] = [];
  const all: Phaser.GameObjects.GameObject[] = [];
  let finished = false;
  const pin = <T extends Phaser.GameObjects.GameObject>(obj: T, dz = 0): T => {
    (obj as unknown as { setScrollFactor: (n: number) => T; setDepth: (n: number) => T }).setScrollFactor(0);
    (obj as unknown as { setDepth: (n: number) => T }).setDepth(D + dz);
    all.push(obj);
    return obj;
  };
  /** 나타나기: from 상태에서 시작해 at초에 to로 */
  const enter = <T extends Step['obj']>(obj: T, at: number, from: Record<string, number>, to: Record<string, number>, dur = 320, ease = 'Back.easeOut'): T => {
    const target = obj as unknown as Record<string, number>;
    for (const [k, v] of Object.entries(from)) target[k] = v;
    steps.push({ obj, to });
    scene.tweens.add({ targets: obj, ...to, delay: at * 1000, duration: dur, ease });
    return obj;
  };
  const roll = (t: Phaser.GameObjects.Text, to: number, at: number, fmt: (n: number) => string) => {
    t.setText(fmt(0));
    const item: (typeof rolls)[number] = { t, to, fmt };
    item.c = scene.tweens.addCounter({ from: 0, to, delay: at * 1000, duration: 600, ease: 'Cubic.easeOut', onUpdate: (tw) => t.setText(fmt(Math.round(tw.getValue() ?? 0))), onComplete: () => t.setText(fmt(to)) }); // 마지막 프레임에 onUpdate가 안 오면 107처럼 1 모자라게 멈춤(12/22)
    rolls.push(item);
  };

  const top = Math.round(H / 2 - 610);
  // ---- 배경: 어둡게(패배는 붉게 시작) + 가운데 빛줄기
  const dim = pin(scene.add.rectangle(360, H / 2, 720, H, win ? 0x000000 : 0x3a0008, 0.86)); // 관리자팀 12/21: 뒤 화면이 비치지 않게 80% 이상
  enter(dim, 0, { alpha: 0 }, { alpha: 1 }, 400, 'Linear');
  if (!win) scene.tweens.add({ targets: dim, fillColor: 0x000000, delay: 600, duration: 700 }); // 붉게 → 어둡게
  dim.setInteractive(); // 아래 전투 화면을 못 누르게
  if (has('att-rays') && win) {
    const rays = pin(scene.add.image(360, top + 130, 'att-rays').setDisplaySize(760, 760).setBlendMode(Phaser.BlendModes.ADD), 1);
    enter(rays, 0.5, { alpha: 0 }, { alpha: 0.55 }, 500, 'Linear');
    scene.tweens.add({ targets: rays, angle: 360, duration: 24000, repeat: -1 });
  }
  // ---- 제목(이 화면의 유일한 금테 = 승리 그림 자체)
  const tKey = win ? 'res-victory' : 'res-defeat';
  if (has(tKey)) {
    // 승패 그림은 리본 가운데가 빈 그림(챕터 1처럼 글자를 얹음, 관리자팀 12/22 "금색 리본 안이 비어 있음")
    // 글자 자리: 그림 원본 px로 승리 리본 중심 +43, 패배 +17(챕터 1 결과 화면 28·11 ÷ 배율 0.653)
    const img = scene.add.image(0, 0, tKey);
    const s = Math.min(520 / img.width, 190 / img.height);
    img.setScale(s);
    // 승리: 금색 위 어두운 글자가 안 읽혀서(관리자팀 12/22) 밝은 크림색 + 짙은 갈색 외곽선. 영어·일본어·번체가 길면 리본 안 폭에 맞게 줄임
    const fs = Math.round(66 * s);
    const label = text(scene, 0, (win ? 43 : 17) * s, win ? '승리!' : '패배', fs, win ? 0xfff4d6 : 0xffe0d0, true, true,
      win ? { stroke: '#4a2400', strokeThickness: Math.max(5, Math.round(fs / 5)) } : undefined).setOrigin(0.5);
    const maxW = (win ? 380 : 330) * s; // 리본 가운데 빈 칸 폭(그림 원본 px 기준)
    if (label.width > maxW) label.setScale(maxW / label.width);
    const box = pin(scene.add.container(360, top + 120, [img, label]), 2);
    enter(box, 0.5, { alpha: 0, y: top + 50, scale: 1.3 }, { alpha: 1, y: top + 120, scale: 1 }, 420);
  } else {
    const t = pin(text(scene, 360, top + 120, win ? '승리' : '패배', 64, win ? COLOR.gold : COLOR.danger, true, true).setOrigin(0.5), 2);
    enter(t, 0.5, { alpha: 0, scale: 1.4 }, { alpha: 1, scale: 1 }, 420);
  }
  const hard = o.diff === 'hard';
  const stageLabel = o.stage ? (hard ? `어려움 2-${o.stage}` : `2-${o.stage}`) : '';
  const sub = win ? (stageLabel ? `${stageLabel} 방어 성공` : '방어 성공!') : stageLabel ? `${stageLabel} 방어선이 무너졌어요` : '방어선이 무너졌어요'; // 쉬움도 "2-1 방어선이…"(12/22, 승리 문구와 같게)
  // 어려움: 제목 왼쪽 위에 어려움 방패 배지(메달 반대쪽, 승패 모두) — 챕터 1 어려움 배지 그림 그대로
  if (hard && has('badge-hard')) {
    const img = pin(scene.add.image(108, top + 84, 'badge-hard'), 3);
    const s = 112 / Math.max(img.width, img.height);
    enter(img, 0.6, { alpha: 0, scale: s * 1.8, angle: 20 }, { alpha: 1, scale: s, angle: 10 }, 320);
  }
  const subT = pin(text(scene, 360, top + 228, sub, 32, win ? COLOR.gold : 0xff8a80, true, true).setOrigin(0.5), 2);
  enter(subT, 0.75, { alpha: 0, y: top + 248 }, { alpha: 1, y: top + 228 }, 300, 'Cubic.easeOut');
  // ---- 메달(승리만): 1.8초에 박힘
  if (win) {
    const m = medalFor(r.linePct);
    const mk = `medal-${m}`;
    if (has(mk)) {
      const img = pin(scene.add.image(612, top + 84, mk), 3);
      const s = 128 / Math.max(img.width, img.height);
      enter(img, 1.8, { alpha: 0, scale: s * 2.4, angle: -30 }, { alpha: 1, scale: s, angle: -12 }, 360);
    }
  }
  // ---- 드래곤 3마리(메인 가운데 크게), MVP = 피해 1위
  const mvp = r.share.reduce((b, d, i) => (d.dmg > r.share[b].dmg ? i : b), 0);
  const mvpOn = r.share.length > 1 && (r.share[mvp]?.dmg ?? 0) > 0; // 피해가 없으면 MVP 없음
  const order = [1, 0, 2]; // share[0] = 메인 → 가운데
  const slotX = [150, 360, 570];
  // 보상 · 상자 줄(아래 판 크기를 정함) — 드래곤 자리도 이걸 보고 정해서 먼저 계산
  const rewards = (o.rewards ?? []).filter((x) => x.amount > 0).slice(0, win ? 8 : 4);
  const chestLine = !!o.newChests && o.newChests > 0;
  // 12/22: 승리 + 보상 한 줄 + 상자 줄이어도 아래 버튼이 450×800에서 잘려서 같이 줄임
  const tight = rewards.length > 4 || (!win && rewards.length > 0) || (rewards.length > 0 && chestLine); // 보상 두 줄(또는 패배 + 보상)이면 칸·그래프를 줄여 버튼이 화면 안에 들어오게
  // 상자 한 줄까지 있으면(12/22) 통계 칸·그래프 줄을 조금 더 줄여 그 한 줄 높이만큼 되찾음(아래 버튼이 화면 밖으로 안 나가게)
  const squeeze = tight && chestLine;
  // 12/23: 판 테두리 여백이 늘어난 만큼, 줄인 화면에서는 드래곤 줄을 20 올림(제목 아랫줄과 트로피 사이 여유 약 36)
  const baseY = top + (tight ? 410 : 430);
  order.forEach((si, k) => {
    const d = r.share[si];
    if (!d) return;
    const main = si === 0;
    const x = slotX[k];
    const size = main ? 190 : 140;
    const at = 1.0 + k * 0.2;
    const pk = main ? 'ch2-form-pedestal-main' : 'ch2-form-pedestal';
    if (has(pk)) {
      const ped = pin(scene.add.image(x, baseY + 40, pk), 3);
      ped.setScale((main ? 230 : 180) / ped.width);
      enter(ped, at, { alpha: 0 }, { alpha: 1 }, 250, 'Linear');
    }
    const key = has(`portrait-${d.id}`) ? `portrait-${d.id}` : `top-${d.id}`;
    if (has(key)) {
      const img = pin(scene.add.image(x, baseY - size / 2 + 30, key).setDisplaySize(size, size), 4);
      if (!win) img.setTint(0x777788);
      const s = img.scaleX;
      enter(img, at, { alpha: 0, y: baseY + 40, scale: s * 0.6 }, { alpha: 1, y: baseY - size / 2 + 30, scale: s }, 320);
    }
    const name = pin(text(scene, x, baseY + 92, DRAGONS[d.id]?.name ?? d.id, 18, COLOR.text, true, true).setOrigin(0.5), 5);
    enter(name, at + 0.1, { alpha: 0 }, { alpha: 1 }, 200, 'Linear');
    if (si === mvp && mvpOn) {
      // 가운데(큰) 드래곤은 트로피가 제목 아래 줄("…방어선이 무너졌어요")과 겹쳐서(관리자팀 12/22) 그림 오른쪽 위로
      const ty = main ? baseY - size + 60 : baseY - size + 10;
      const tx = main ? x + 96 : x;
      if (has('ic-trophy')) {
        const tro = pin(scene.add.image(tx, ty, 'ic-trophy'), 6);
        const s2 = 58 / Math.max(tro.width, tro.height);
        enter(tro, 1.7, { alpha: 0, scale: s2 * 2 }, { alpha: 1, scale: s2 }, 300);
      }
      const tag = pin(text(scene, tx, ty + 40, 'MVP', 22, COLOR.gold, true, true).setOrigin(0.5), 6);
      enter(tag, 1.75, { alpha: 0, scale: 1.6 }, { alpha: 1, scale: 1 }, 260);
    }
  });
  // ---- 보상(있을 때만, 승리만): 한 칸씩 튀어나오며 숫자 롤업
  // 12/23: 아래 판들이 테두리 여백만큼 커져서, 드래곤 이름(baseY+92) 아래 빈 줄을 줄여 그만큼 되찾음(버튼이 화면 안에)
  let y = baseY + 114;
  // 챕터 2 보상(기획팀 문서 7-1, 1팀이 결과에 넣음): 골드·출전 3마리 카드·단계 상자·선물함 몫 — 한 줄 4칸, 많으면 두 줄(패배는 한 줄)
  if (rewards.length) {
    const n = rewards.length;
    const per = Math.min(4, n);
    const rows = Math.ceil(n / per);
    const w = 150;
    // 돌 판 테두리(약 28px) 안쪽에 두 줄(숫자 · 이름)이 들어가게(관리자팀 12/23: 이름이 아래 테두리에 걸림)
    const ch = tight ? 86 : 100;
    const step = tight ? 92 : 108;
    rewards.forEach((rw, i) => {
      const row = Math.floor(i / per);
      const inRow = Math.min(per, n - row * per);
      const x = 360 + ((i % per) - (inRow - 1) / 2) * (w + 12);
      const cy = y + ch / 2 - 5 + row * step;
      const at = 1.8 + i * 0.2;
      const c = pin(matPlate(scene, x, cy, w, ch, 'stone'), 5);
      enter(c, at, { alpha: 0, scale: 0.4 }, { alpha: 1, scale: 1 }, 280);
      if (has(rw.icon)) {
        const ic = pin(scene.add.image(x - w / 2 + 40, cy - 4, rw.icon), 6);
        ic.setScale((tight ? 32 : 36) / Math.max(ic.width, ic.height));
        enter(ic, at, { alpha: 0 }, { alpha: 1 }, 200, 'Linear');
      }
      const t = pin(text(scene, x + 20, cy - (tight ? 7 : 9), '0', tight ? 20 : 22, COLOR.ok, true, true).setOrigin(0.5), 6);
      enter(t, at, { alpha: 0 }, { alpha: 1 }, 200, 'Linear');
      roll(t, rw.amount, at + 0.1, (v) => `+${v.toLocaleString()}`);
      const sub = rw.mail ? '→ 선물함' : rw.label;
      if (sub) {
        const l = pin(text(scene, x, cy + (tight ? 11 : 13), sub, tight ? 14 : 16, rw.mail ? COLOR.gold : COLOR.textSub, true, true).setOrigin(0.5), 6);
        if (l.width > w - 60) l.setScale((w - 60) / l.width);
        enter(l, at, { alpha: 0 }, { alpha: 1 }, 200, 'Linear');
      }
    });
    y += rows * step + 10;
  }
  // 단계 상자(12/22 관리자팀): 상자 보상은 로비에서 눌러 받음 → 이번 판에 새로 도달한 칸이 있을 때만 한 줄
  if (o.newChests && o.newChests > 0) {
    const cy = y + 14;
    const line = pin(text(scene, 360 + 18, cy, '상자가 열렸어요 — 로비에서 받기', 22, COLOR.gold, true, true).setOrigin(0.5), 6);
    if (has('ic-gift')) {
      const ic = pin(scene.add.image(line.x - line.width / 2 - 24, cy, 'ic-gift'), 6);
      ic.setScale(34 / Math.max(ic.width, ic.height));
      enter(ic, 2.4, { alpha: 0, scale: 0 }, { alpha: 1, scale: ic.scale }, 260);
    }
    enter(line, 2.4, { alpha: 0 }, { alpha: 1 }, 260, 'Linear');
    y += squeeze ? 28 : 36;
  }
  // ---- 통계 4칸: 아이콘 + 큰 숫자 + 작은 이름
  const total = o.stage ? ch2Stage(o.stage).waves.length : 15;
  const mm = Math.floor(r.sec / 60);
  const ss = String(r.sec % 60).padStart(2, '0');
  const stats: { icon: string; glyph: string; value: string; label: string; color: number; rollTo?: number }[] = [
    { icon: 'ic-swords', glyph: '⚔', value: '', label: '처치', color: COLOR.gold, rollTo: r.kills },
    { icon: '', glyph: '⏱', value: `${mm}:${ss}`, label: '시간', color: COLOR.text },
    { icon: 'ic-shield', glyph: '🛡', value: `${r.linePct}%`, label: '방어선', color: r.linePct >= MEDAL_RULES.silver ? COLOR.ok : COLOR.danger },
    { icon: 'ic-target', glyph: '◎', value: `${Math.min(r.wave, total)}/${total}`, label: '웨이브', color: COLOR.text },
  ];
  const sAt = win ? 2.8 : 1.8;
  stats.forEach((st, i) => {
    const x = 108 + i * 168;
    // 판 테두리 안쪽: 위 28 · 아래 28을 비우고 이름 · 숫자 두 줄(관리자팀 12/23)
    const sh = squeeze ? 112 : 124;
    const c = pin(matPlate(scene, x, y + sh / 2, 156, sh, 'stone'), 5);
    enter(c, sAt + i * 0.06, { alpha: 0, y: y + sh / 2 + 30 }, { alpha: 1, y: y + sh / 2 }, 260, 'Cubic.easeOut');
    const ly = y + (squeeze ? 41 : 43);
    const icon = st.icon && has(st.icon) ? pin(scene.add.image(x - 40, ly, st.icon), 6) : pin(text(scene, x - 40, ly, st.glyph, 24, COLOR.text, true, true).setOrigin(0.5), 6);
    if (icon instanceof Phaser.GameObjects.Image) icon.setScale(30 / Math.max(icon.width, icon.height));
    enter(icon, sAt + i * 0.06, { alpha: 0 }, { alpha: 1 }, 200, 'Linear');
    const lab = pin(text(scene, x + 14, ly, st.label, 18, COLOR.textSub, true, true).setOrigin(0.5), 6);
    if (lab.width > 70) lab.setScale(70 / lab.width);
    enter(lab, sAt + i * 0.06, { alpha: 0 }, { alpha: 1 }, 200, 'Linear');
    const val = pin(text(scene, x, y + (squeeze ? 71 : 79), st.value, squeeze ? 28 : 32, st.color, true, true).setOrigin(0.5), 6);
    enter(val, sAt + i * 0.06, { alpha: 0 }, { alpha: 1 }, 200, 'Linear');
    if (st.rollTo !== undefined) roll(val, st.rollTo, sAt + 0.1, (v) => v.toLocaleString());
  });
  y += squeeze ? 120 : 136;
  // ---- 패배: 어디서 무너졌나(아이콘 + 한 줄)
  if (!win) {
    const msg = collapseReason(r.wall, r.wallPattern ?? 0);
    const c = pin(matPlate(scene, 360, y + 40, 660, 80, 'stone'), 5);
    enter(c, sAt + 0.3, { alpha: 0 }, { alpha: 1 }, 250, 'Linear');
    const warn = pin(text(scene, 80, y + 40, '⚠', 24, COLOR.danger, true, true).setOrigin(0.5), 6);
    enter(warn, sAt + 0.3, { alpha: 0 }, { alpha: 1 }, 250, 'Linear');
    const t = pin(text(scene, 104, y + 40, msg, 22, 0xff8a80, true, true).setOrigin(0, 0.5), 6);
    if (t.width > 540) t.setScale(540 / t.width);
    enter(t, sAt + 0.3, { alpha: 0 }, { alpha: 1 }, 250, 'Linear');
    y += 94;
  }
  // ---- 피해 그래프: 초상 + 속성 색 막대 + %
  const rowH = squeeze ? 34 : tight ? 38 : 50;
  // 제목 줄은 위 테두리(28) 아래로, 마지막 줄 아래에도 테두리만큼 여백(관리자팀 12/23)
  const head = squeeze ? 40 : 44;
  const row0 = head + (tight ? 32 : 38);
  const gH = row0 + (r.share.length - 1) * rowH + (tight ? 46 : 52);
  const gp = pin(matPlate(scene, 360, y + gH / 2, 660, gH, 'stone'), 5);
  enter(gp, sAt + 0.2, { alpha: 0 }, { alpha: 1 }, 250, 'Linear');
  const gT = pin(text(scene, 74, y + head, '드래곤별 피해', 18, COLOR.textSub, true, true).setOrigin(0, 0.5), 6);
  enter(gT, sAt + 0.2, { alpha: 0 }, { alpha: 1 }, 250, 'Linear');
  const maxPct = Math.max(1, ...r.share.map((d) => d.pct));
  r.share.forEach((d, i) => {
    const yy = y + row0 + i * rowH;
    const at = sAt + 0.3 + i * 0.1;
    const key = has(`portrait-${d.id}`) ? `portrait-${d.id}` : `top-${d.id}`;
    if (has(key)) enter(pin(scene.add.image(84, yy, key).setDisplaySize(tight ? 34 : 44, tight ? 34 : 44), 6), at, { alpha: 0 }, { alpha: 1 }, 200, 'Linear');
    const col = ELEMENT_CHIP[DRAGONS[d.id]?.element ?? ''] ?? 0xffb74d;
    pin(scene.add.rectangle(116, yy, 420, 22, 0x000000, 0.45).setOrigin(0, 0.5), 6);
    const bar = pin(scene.add.rectangle(116, yy, Math.max(4, 420 * (d.pct / maxPct)), 22, col).setOrigin(0, 0.5), 7);
    enter(bar, at, { scaleX: 0 }, { scaleX: 1 }, 500, 'Cubic.easeOut');
    if (i === mvp && mvpOn) pin(text(scene, 120, yy, 'MVP', 18, 0x1a1206, true).setOrigin(0, 0.5), 8);
    const pt = pin(text(scene, 646, yy, `${d.pct}%`, 22, i === mvp && mvpOn ? COLOR.gold : COLOR.text, true, true).setOrigin(1, 0.5), 7);
    enter(pt, at, { alpha: 0 }, { alpha: 1 }, 200, 'Linear');
  });
  // ---- 상세 전투 기록 ›(그래프 판 오른쪽 위)
  const more = pin(text(scene, 646, y + head, '상세 전투 기록 ›', 18, COLOR.gold, true, true).setOrigin(1, 0.5), 6);
  enter(more, sAt + 0.5, { alpha: 0 }, { alpha: 1 }, 200, 'Linear');
  more.setInteractive({ useHandCursor: true }).on('pointerdown', (_p: unknown, _x: unknown, _y: unknown, ev: Phaser.Types.Input.EventData) => {
    ev?.stopPropagation?.();
    if (!finished) finish();
    openDetail(scene, r);
  });
  y += gH + 14;
  // ---- 버튼: 큰 주 버튼 1개(cta) + 작은 보조 2개(secondary)
  const by = Math.max(y + (tight ? 52 : 60), Math.min(H - 190, y + 120));
  const mainLabel = win ? (o.onNext ? '다음 단계' : '나가기') : o.onFormation ? '편대 바꾸기' : '다시';
  const mainAct = win ? (o.onNext ?? o.onExit) : (o.onFormation ?? o.onRetry);
  // [다시]는 누르면 바로 행동력이 빠지니 누르기 전에 보이게(관리자팀 12/23): 단계 판이면 행동력 아이콘 + "행동력 5"
  const cost = (l: string) => (o.stage && l === '다시' ? { sub: `행동력 ${CH2_RULES.stamina}`, icon: 'ui-energy' } : {});
  const big = button(scene, 360, by, 420, 100, mainLabel, mainAct, { kind: 'cta', size: 32, ...cost(mainLabel) });
  const smalls: [string, () => void][] = [];
  if (!(!win && !o.onFormation)) smalls.push(['다시', o.onRetry]);
  if (!(win && !o.onNext)) smalls.push([o.exitLabel ?? '나가기', o.onExit]);
  if (o.onPick) smalls.push(['드래곤 고르기', o.onPick]);
  const sb = smalls.map(([l, f], i) => button(scene, 360 + (i - (smalls.length - 1) / 2) * 232, by + 98, 210, 68, l, f, { kind: 'secondary', size: 22, ...cost(l) }));
  for (const b of [big, ...sb]) {
    pin(b.root, 10);
    enter(b.root, sAt + 0.6, { alpha: 0, y: b.root.y + 30 }, { alpha: 1, y: b.root.y }, 280, 'Cubic.easeOut');
  }
  // ---- 소리
  scene.time.delayedCall(500, () => playSfx(scene, win ? 'sfx-victory' : 'sfx-defeat'));
  // ---- 누르면 바로 끝 상태
  const finish = () => {
    finished = true;
    for (const st of steps) {
      scene.tweens.killTweensOf(st.obj);
      const t = st.obj as unknown as Record<string, number>;
      for (const [k, v] of Object.entries(st.to)) t[k] = v;
    }
    for (const rl of rolls) {
      rl.c?.stop();
      rl.t.setText(rl.fmt(rl.to));
    }
    if (!win) dim.fillColor = 0x000000;
  };
  dim.on('pointerdown', () => !finished && finish());
  scene.time.delayedCall((sAt + 1.2) * 1000, () => (finished = true));
}

/** 상세 전투 기록 팝업 */
function openDetail(scene: Phaser.Scene, r: DefenseResultView): void {
  const H = scene.scale.height;
  const objs: Phaser.GameObjects.GameObject[] = [];
  const pin = <T extends Phaser.GameObjects.GameObject>(o: T, dz = 0): T => {
    (o as unknown as { setScrollFactor: (n: number) => T }).setScrollFactor(0);
    (o as unknown as { setDepth: (n: number) => T }).setDepth(D + 20 + dz);
    objs.push(o);
    return o;
  };
  const close = () => objs.forEach((o) => o.destroy());
  pin(scene.add.rectangle(360, H / 2, 720, H, 0x000000, 0.55)).setInteractive().on('pointerdown', close);
  const rows: [string, string, string][] = [
    ['🔥', '화염 폭격 피해', shownValue(r.bombDmg).toLocaleString()],
    ['🚪', '새어 나간 적', `${r.leaked}`],
    ['🏹', '원거리 피해 비중', `${r.wall.rangedPct}%`],
    ['🃏', '사용한 카드', `${Object.values(r.cards.used).reduce((a, b) => a + b, 0)}`],
  ];
  const rk = r.shareRank && r.shareRank.length === r.share.length ? r.shareRank : null;
  const h = 130 + rows.length * 56 + (rk ? 50 + r.share.length * 56 : 0);
  const cy = H / 2;
  const t0 = cy - h / 2;
  pin(matPlate(scene, 360, cy, 640, h, 'stone'), 1).setInteractive();
  pin(text(scene, 360, t0 + 42, '상세 전투 기록', 32, COLOR.gold, true, true).setOrigin(0.5), 2);
  rows.forEach(([g, l, v], i) => {
    const yy = t0 + 104 + i * 56;
    pin(text(scene, 82, yy, g, 22, COLOR.text, true, true).setOrigin(0.5), 2);
    pin(text(scene, 112, yy, l, 22, COLOR.text, true, true).setOrigin(0, 0.5), 2);
    pin(text(scene, 640, yy, v, 22, COLOR.gold, true, true).setOrigin(1, 0.5), 2);
  });
  if (rk) {
    const y0 = t0 + 104 + rows.length * 56 + 10;
    ['일반', '엘리트', '보스'].forEach((l, j) => pin(text(scene, 330 + j * 120, y0, l, 18, COLOR.textSub, true, true).setOrigin(0.5), 2));
    r.share.forEach((d, i) => {
      const yy = y0 + 50 + i * 56;
      const key = scene.textures.exists(`portrait-${d.id}`) ? `portrait-${d.id}` : `top-${d.id}`;
      if (scene.textures.exists(key)) pin(scene.add.image(100, yy, key).setDisplaySize(44, 44), 2);
      pin(text(scene, 130, yy, DRAGONS[d.id]?.name ?? d.id, 18, COLOR.text, true, true).setOrigin(0, 0.5), 2);
      const v = rk[i];
      [v.normal, v.elite, v.boss].forEach((n, j) => pin(text(scene, 330 + j * 120, yy, shownValue(n).toLocaleString(), 18, COLOR.text, true, true).setOrigin(0.5), 2));
    });
  }
  pin(text(scene, 360, t0 + h - 40, '눌러서 닫기', 18, COLOR.textSub, true, true).setOrigin(0.5), 2);
}
