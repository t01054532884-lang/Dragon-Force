import Phaser from 'phaser';
import { makeTextures } from '../textures';
import { DRAGON_ORDER, DRAGON_RELEASED, DRAGONS, ELEMENT_LABEL, GROWTH, RARITY_COLOR, type DragonId } from '../data/dragons';
import { econRarity, ESSENCE } from '../data/economy';
import { CH2_WALL_EFFECT, ch2WallNote } from '../ui/ch2WallNotes';
import { CH2_STYLE_HINT } from '../ui/ch2StageHint';
import { CH2_RULES, ch2Stage, CH2_STYLE_LABEL, type Ch2Style, CH2_TAGS, dragonTags, type Ch2Diff, type Ch2Tag } from '../data/chapter2';
import { FAMILY, pairSyn, SYN_ART, SYN_NAME, type SynId } from '../dev/defenseSynergy';
import { shownPower } from '../data/shown';
import { Progress } from '../systems/Progress';
import { loadout } from '../systems/Loadout';
import { store } from '../platform';
import { preloadArt } from '../ui/art';
import { artBar, button, fitTexts, text, type KitButton } from '../ui/kit';
import { plate } from '../ui/kit2';
import { screenFrame, toast } from '../ui/screen';
import { enterCh2 } from '../ui/entry';
import { COLOR, tint, TYPE } from '../ui/theme';
import { ELEMENT_CHIP } from './DragonsScene';
import { FORTRESS_KEY } from './FortressScene';
import { preloadFortIcons } from '../ui/fortIcons';
import { ensureSoftFx, SOFT_GLOW, SOFT_RING } from '../ui/softFx';

/**
 * 챕터 2 출전 편대 화면(기획팀 UI 개선안 2·3·5절, 관리자팀 승인 12/21 — 개발 2팀).
 * 흐름: 챕터 2 단계 선택 → 이 화면(scene.start('formation', { stage })) → 출전.
 * - 위: 자리 3칸(왼 · 가운데 = 주력 · 오른) + 이웃 두 쌍 시너지 미리보기(전투와 같은 pairSyn, 같은 이름 한 번) + 편대 전투력 / 권장
 * - 아래: 드래곤 카드(역할 배지 · 속성 색 칩 · Lv · "출전" 띠 · 조각 막대, 잠김은 어둡게 + 자물쇠), 역할 배지 4개로 거르기(합집합)
 * - 넣기: 칸 탭 → 카드 탭. 고른 칸이 있을 때 출전 중인 드래곤을 탭하면 두 칸을 바꿈. 끌어서 놓기도 됨(카드 → 칸, 칸 → 칸)
 * - 저장: 마지막 편대 1개(FORMATION_KEY, platform store)
 * - 출전: 빈 칸이 있으면 "드래곤 필요" + 버튼 꺼짐. 전투 시작은 setFormationLaunch로 받은 함수(1팀 startDefense 연결 1곳)
 */
export type Formation = [DragonId | null, DragonId | null, DragonId | null];
export const FORMATION_KEY = 'dragon-force:ch2-formation';
/** 출전: ids = [주력(가운데), 왼쪽, 오른쪽] — startDefense의 ids 순서(ids[0] = 메인, 보조 SUB_X 0.2 · 0.8)와 같음 */
export type FormationLaunch = (game: Phaser.Game, ids: [DragonId, DragonId, DragonId], stage: number, diff: Ch2Diff) => void;
let launch: FormationLaunch | null = null;
/** 1팀: installDefense 등에서 한 번 — setFormationLaunch((g, ids, stage) => startDefense(g, ids, { stage })) */
export const setFormationLaunch = (fn: FormationLaunch): void => void (launch = fn);
/** 화면 자리 순서(왼·가운데·오른) → startDefense 순서 */
export const launchOrder = (f: [DragonId, DragonId, DragonId]): [DragonId, DragonId, DragonId] => [f[1], f[0], f[2]];

/** 이웃 두 쌍으로 켜질 시너지(같은 이름은 한 번) */
export function formationSynergies(f: Formation): SynId[] {
  const out: SynId[] = [];
  for (const [a, b] of [[f[0], f[1]], [f[1], f[2]]] as const) {
    if (!a || !b) continue;
    const s = pairSyn(FAMILY[a], FAMILY[b]);
    if (s && !out.includes(s)) out.push(s);
  }
  return out;
}

export function loadFormation(owned: (id: DragonId) => boolean): Formation {
  try {
    const raw = JSON.parse(store.getItem(FORMATION_KEY) ?? 'null') as unknown;
    if (Array.isArray(raw) && raw.length === 3) {
      const seen = new Set<string>();
      return raw.map((id) => (typeof id === 'string' && id in DRAGONS && owned(id as DragonId) && !seen.has(id) && seen.add(id) ? (id as DragonId) : null)) as Formation;
    }
  } catch {
    /* 손상: 새로 */
  }
  return [null, null, null];
}
const saveFormation = (f: Formation) => store.setItem(FORMATION_KEY, JSON.stringify(f));

const SLOT_LABEL = ['왼쪽', '주력', '오른쪽'] as const;
/** 옆 칸 피해 %(전투 DEF_TUNE.subDmg × 100과 같아야 함 — tests/formationHint.test.ts). defense.ts가 이 파일을 불러서 거꾸로 불러오지 않음 */
export const SUB_DMG_PCT = 60;
const DEPLOY_LABEL = ['출전 · 왼쪽', '출전 · 주력', '출전 · 오른쪽'] as const;
const SLOT_X = [150, 360, 570];
/** 시너지 줄이 옆 칸 두 번째 안내 줄과 겹치지 않는 너비(옆 칸 글자 안쪽 끝 사이) */
const SYN_CLEAR_W = 276;
const ROLE_ICON: Record<Ch2Tag, string> = { 광역: 'ch2-role-aoe', 단일: 'ch2-role-single', '방패 깨기': 'ch2-role-break', 제어: 'ch2-role-control' };
const FORM_ART: Record<string, string> = {
  'ch2-form-pedestal': 'art/ch2/form/ch2-form-pedestal.webp',
  'ch2-form-pedestal-main': 'art/ch2/form/ch2-form-pedestal-main.webp',
  'ch2-form-deploy': 'art/ch2/form/ch2-form-deploy.webp',
  ...Object.fromEntries(Object.values(ROLE_ICON).map((k) => [k, `art/ch2/form/${k}.webp`])),
  'ch2-card-lock': 'art/ch2/evo/ch2-card-lock.webp',
  ...Object.fromEntries(Object.entries(SYN_ART).filter(([k]) => k.startsWith('ch2-syn-') && k !== 'ch2-syn-beam')),
};
const PER_PAGE = 10;
const CARD_W = 124;
const CARD_H = 172;
const TOP = 250;

export class FormationScene extends Phaser.Scene {
  private stage = 1;
  private diff: Ch2Diff = 'easy';
  private slots: Formation = [null, null, null];
  private sel: number | null = null;
  private filter = new Set<Ch2Tag>();
  private page = 0;
  private layer: Phaser.GameObjects.GameObject[] = [];
  private goBtn: KitButton | null = null;
  private leaving = false;

  constructor() {
    super('formation');
  }

  init(data: { stage?: number; diff?: Ch2Diff }): void {
    this.stage = Math.max(1, Math.min(20, Math.floor(data?.stage ?? 1)));
    this.diff = data?.diff === 'hard' ? 'hard' : 'easy';
  }

  preload(): void {
    preloadArt(this);
    for (const [k, f] of Object.entries(FORM_ART)) if (!this.textures.exists(k)) this.load.image(k, f);
    preloadFortIcons(this); // [요새 강화] 버튼 아이콘
  }

  onPlatformBack(): boolean {
    this.back();
    return true;
  }

  private back(): void {
    this.scene.start('lobby');
  }

  private owned = (id: DragonId): boolean => !!Progress.load().dragons[id]?.unlocked;

  create(): void {
    if (!this.textures.exists('dragon-red')) makeTextures(this);
    this.layer = [];
    this.sel = null;
    this.leaving = false;
    screenFrame(this, { title: '출전 편대', nav: 'lobby', bg: 'scrbg-dragons' });
    this.input.keyboard?.on('keydown-ESC', () => this.onPlatformBack());
    this.slots = loadFormation(this.owned);
    if (this.slots.every((s) => !s)) this.slots = this.autoFill();
    this.refresh();
  }

  /** 처음: 전투력 높은 순으로 주력 → 왼 → 오른 */
  private autoFill(): Formation {
    const p = Progress.load();
    const best = this.list().filter(this.owned).sort((a, b) => loadout(p, b).cp - loadout(p, a).cp);
    return [best[1] ?? null, best[0] ?? null, best[2] ?? null];
  }

  private list(): DragonId[] {
    return DRAGON_ORDER.filter((id) => DRAGON_RELEASED[id]);
  }

  private A<T extends Phaser.GameObjects.GameObject>(o: T): T {
    this.layer.push(o);
    return o;
  }

  private refresh(): void {
    this.input.removeAllListeners('dragstart').removeAllListeners('drag').removeAllListeners('dragend');
    this.layer.forEach((o) => o.destroy());
    this.layer = [];
    this.goBtn = null;
    const p = Progress.load();
    const st = ch2Stage(this.stage, this.diff);

    // 머리: ← 단계 이름
    const back = this.A(text(this, 40, TOP, this.diff === 'hard' ? `← 어려움 2-${this.stage}` : `← ${st.label}`, TYPE.caption, COLOR.text, true, true).setOrigin(0, 0.5));
    back.setInteractive({ useHandCursor: true }).on('pointerdown', () => this.back());
    this.drawStageHint(st.style, TOP + 46);
    // 요새 강화(2026-12-22): 디펜스 시작 전에 방어선을 올리는 곳 — 오른쪽 위(토스 닫기 줄 아래)
    this.A(button(this, 600, TOP, 200, 60, '요새 강화', () => this.scene.start(FORTRESS_KEY, { from: 'formation', stage: this.stage, diff: this.diff }), { kind: 'secondary', size: TYPE.caption, icon: 'fort-wall' }).root);

    // 자리 3칸
    const slotY = TOP + 150;
    this.slots.forEach((id, i) => this.drawSlot(i, id, slotY));

    // 시너지 미리보기
    const syn = formationSynergies(this.slots);
    const synY = slotY + 150;
    // 시너지 이름이 길면(영어 등) 옆 칸 '원거리 우선' 글자와 겹쳐 시너지 · 전투력 · 성벽 줄을 아래로(1.2.0 영어 화면 확인)
    let drop = 0;
    if (syn.length) {
      const items = syn.map((s) => ({ s, t: text(this, 0, 0, SYN_NAME[s], TYPE.caption, COLOR.gold, true, true).setOrigin(0, 0.5) }));
      const total = items.reduce((w, it) => w + 44 + it.t.width, 0) + (items.length - 1) * 28;
      if (total > SYN_CLEAR_W) drop = 18;
      let x = 360 - total / 2;
      for (const it of items) {
        const k = `ch2-syn-${it.s}`;
        if (this.textures.exists(k)) this.A(this.add.image(x + 18, synY + drop, k).setDisplaySize(36, 36));
        this.A(it.t.setPosition(x + 44, synY + drop));
        x += 44 + it.t.width + 28;
      }
    } else this.A(text(this, 360, synY, '옆자리 시너지 없음', TYPE.tiny, COLOR.textDim, true, true).setOrigin(0.5));

    // 편대 전투력 / 권장
    const team = this.slots.reduce((sum, id) => sum + (id ? loadout(p, id).cp : 0), 0);
    const low = team < st.recCp;
    // 가운데 = 편대 정보(전투력 · 성벽 효과 한 줄), 단계 정보는 위쪽(관리자팀 12/22). 성벽 줄 자리는 안내가 없어도 비워 둠 →
    // 편대를 바꿔도 거르기 · 카드가 움직이지 않음. 16:9에서 '출전!' 버튼 자리는 그대로(카드 줄 사이 14 → 10)
    this.A(text(this, 360, synY + (drop ? 48 : 34), `편대 전투력 ${shownPower(team)} / 권장 ${shownPower(st.recCp)}`, TYPE.caption, low ? COLOR.ember : COLOR.text, true, true).setOrigin(0.5));
    const note = ch2WallNote(this.slots);
    if (note) {
      const y = synY + (drop ? 73 : 70);
      const ic = this.textures.exists('ic-shield') ? this.A(this.add.image(0, y, 'ic-shield').setDisplaySize(26, 26)) : null;
      const t = this.A(text(this, 0, y, note, TYPE.tiny, COLOR.ok, true, true).setOrigin(0, 0.5));
      if (t.width > 620) t.setScale(620 / t.width);
      const x0 = 360 - ((ic ? 32 : 0) + t.displayWidth) / 2;
      ic?.setX(x0 + 13);
      t.setX(x0 + (ic ? 32 : 0));
    }
    const chipH = 44;
    // 카드 줄 사이 10 → 2, 거르기 ↔ 카드 28 → 12(관리자팀 12/23: [출전!]이 하단 메뉴 선택 칸에 붙어 보임 → 16:9에서 메뉴와 16px 띄움)
    const rowStep = CARD_H + 2;

    // 역할 거르기(여러 개 켜면 합집합)
    const fy = synY + 114;
    (Object.keys(CH2_TAGS) as Ch2Tag[]).forEach((tag, i) => {
      const on = this.filter.has(tag);
      const x = 108 + i * 168;
      const pl = this.A(plate(this, x, fy, 156, chipH, { r: 16, gold: on, fill: on ? 0x3a2a14 : 0x1a1626 }));
      if (this.textures.exists(ROLE_ICON[tag])) pl.add(this.add.image(-50, 0, ROLE_ICON[tag]).setDisplaySize(40, 40));
      // 글자는 아이콘 오른쪽 칸(-24~72) 안에: 영어 "Shield Break"처럼 길면 줄여 아이콘과 띄움(관리자팀 12/22)
      const lab = text(this, 14, 0, tag, TYPE.tiny, on ? COLOR.gold : COLOR.text, true, true).setOrigin(0.5);
      if (lab.width > 88) lab.setScale(88 / lab.width);
      lab.setX(Math.max(14, -22 + lab.displayWidth / 2));
      pl.add(lab);
      pl.setSize(156, chipH).setInteractive({ useHandCursor: true }).on('pointerdown', () => {
        if (on) this.filter.delete(tag);
        else this.filter.add(tag);
        this.page = 0;
        this.refresh();
      });
    });

    // 카드 목록(보유 먼저, 그다음 잠김)
    const shown = this.list()
      .filter((id) => !this.filter.size || dragonTags(id).some((t) => this.filter.has(t)))
      .sort((a, b) => Number(this.owned(b)) - Number(this.owned(a)));
    const pages = Math.max(1, Math.ceil(shown.length / PER_PAGE));
    this.page = Math.min(this.page, pages - 1);
    const cardTop = fy + 34 + CARD_H / 2;
    shown.slice(this.page * PER_PAGE, (this.page + 1) * PER_PAGE).forEach((id, i) => {
      this.drawCard(id, 92 + (i % 5) * 134, cardTop + Math.floor(i / 5) * rowStep);
    });
    if (!shown.length) this.A(text(this, 360, cardTop + 60, '해당 역할 드래곤이 없어요', TYPE.caption, COLOR.textDim, true, true).setOrigin(0.5));

    // 아래: 쪽 넘기기 + 출전
    const GO_H = 64;
    const by = cardTop + rowStep + CARD_H / 2 + 4 + GO_H / 2; // 카드 아래 4px, 버튼 그림자 아래 = 1118(메뉴 선택 칸 1130과 12px · 메뉴 1148과 30px)
    if (pages > 1) {
      const nav = (x: number, label: string, to: number) => {
        const ok = to >= 0 && to < pages;
        const t = this.A(text(this, x, by, label, TYPE.heading, ok ? COLOR.gold : COLOR.textDim, true, true).setOrigin(0.5));
        if (ok) t.setInteractive({ useHandCursor: true }).on('pointerdown', () => ((this.page = to), this.refresh()));
      };
      nav(60, '◀', this.page - 1);
      this.A(text(this, 120, by, `${this.page + 1}/${pages}`, TYPE.tiny, COLOR.text, true, true).setOrigin(0.5));
      nav(180, '▶', this.page + 1);
    }
    const full = this.slots.every((s) => !!s);
    // 출전 = 행동력 CH2_RULES.stamina(관리자팀 12/23): 버튼 아래 줄에 행동력 아이콘 + 값
    this.goBtn = button(this, 470, by, 300, GO_H, full ? '출전!' : '드래곤 필요', () => this.go(), { kind: 'cta', ...(full ? { sub: `행동력 ${CH2_RULES.stamina}`, icon: 'ui-energy' } : {}) });
    this.A(this.goBtn.root);
    this.goBtn.setEnabled(full);
  }

  /** 단계 성격 한 줄(관리자팀 12/22): "처치형  약한 적이 떼로 몰려와요 · [아이콘]광역 추천" — 왼쪽 정렬, 넘치면 줄임 */
  private drawStageHint(style: Ch2Style, y: number): void {
    const h = CH2_STYLE_HINT[style];
    if (!h) return;
    const row = this.A(this.add.container(40, y));
    let x = 0;
    const add = (o: Phaser.GameObjects.Text | Phaser.GameObjects.Image, w: number, gap: number) => {
      row.add(o.setX(x + (o instanceof Phaser.GameObjects.Image ? w / 2 : 0)));
      x += w + gap;
    };
    const tx = (s: string, c: number) => text(this, 0, 0, s, TYPE.tiny, c, true, true).setOrigin(0, 0.5);
    const lab = tx(CH2_STYLE_LABEL[style], COLOR.gold);
    add(lab, lab.width, 12);
    const desc = tx(h.text, COLOR.text);
    add(desc, desc.width, 8);
    if (h.rec.length) {
      const dot = tx('·', COLOR.textDim);
      add(dot, dot.width, 8);
    }
    h.rec.forEach((t) => {
      if (this.textures.exists(ROLE_ICON[t])) add(this.add.image(0, 0, ROLE_ICON[t]).setDisplaySize(26, 26), 26, 4);
      const r = tx(t, COLOR.ok);
      add(r, r.width, 8);
    });
    if (h.rec.length) {
      const r = tx('추천', COLOR.text);
      add(r, r.width, 0);
    }
    const maxW = 640;
    if (x > maxW) row.setScale(maxW / x);
  }

  private drawSlot(i: number, id: DragonId | null, y: number): void {
    const main = i === 1;
    const x = SLOT_X[i];
    const pk = main ? 'ch2-form-pedestal-main' : 'ch2-form-pedestal';
    if (main) {
      // 12/22: 타원 도형 → 흐린 빛 그림(SOFT_GLOW)을 납작하게
      ensureSoftFx(this);
      const glow = this.A(this.add.image(x, y + 34, SOFT_GLOW).setDisplaySize(250, 100).setTint(0xffb940).setAlpha(0.32).setBlendMode(Phaser.BlendModes.ADD));
      this.tweens.add({ targets: glow, alpha: 0.12, yoyo: true, repeat: -1, duration: 1100, ease: 'Sine.InOut' });
    }
    if (this.textures.exists(pk)) {
      const ped = this.A(this.add.image(x, y + 40, pk));
      ped.setScale((main ? 210 : 170) / ped.width);
    }
    if (this.sel === i) {
      // 12/22: 타원 테두리 도형 → 흐린 금빛 고리 그림(SOFT_RING)을 납작하게
      ensureSoftFx(this);
      const ring = this.A(this.add.image(x, y + 22, SOFT_RING).setDisplaySize(main ? 230 : 190, main ? 92 : 76).setTint(0xffe7a0).setBlendMode(Phaser.BlendModes.ADD)); // 금색 받침 테두리 위에서 보이게 밝은 금빛·더하기
      this.tweens.add({ targets: ring, alpha: 0.4, yoyo: true, repeat: -1, duration: 500 });
    }
    // 드래곤(위로 살짝 띄움) — 빈 칸은 + 표시
    const size = main ? 150 : 120;
    if (id) {
      // 출전 칸의 그림 = 끌 수 있고, 다른 것을 놓을 수도 있는 곳
      const img = this.A(this.add.image(x, y - 26, `portrait-${id}`).setDisplaySize(size, size));
      img.setInteractive({ useHandCursor: true, draggable: true });
      img.setData('slot', i);
      img.on('pointerup', (ptr: Phaser.Input.Pointer) => ptr.getDistance() < 12 && this.tapSlot(i));
    } else {
      this.A(text(this, x, y - 20, '+', 64, COLOR.textDim, true, true).setOrigin(0.5));
      const zone = this.A(this.add.zone(x, y, main ? 200 : 170, 200).setInteractive({ useHandCursor: true }));
      zone.on('pointerdown', () => this.tapSlot(i));
    }
    this.A(text(this, x, y + 98, SLOT_LABEL[i], main ? TYPE.caption : TYPE.tiny, main ? COLOR.gold : COLOR.text, true, true).setOrigin(0.5));
    // 자리 배율 안내(기획팀 12/21): 센 드래곤을 가운데에 두도록
    this.A(text(this, x, y + (main ? 120 : 118), main ? '주력 피해 100%' : `보조 피해 ${SUB_DMG_PCT}%`, 18, main ? COLOR.ok : COLOR.textSub, true, true).setOrigin(0.5));
    // 옆 칸 엄호 사격(관리자팀 12/21): 원거리 적·엘리트를 먼저 노림 — 칸이 좁아 두 줄
    if (!main) this.A(text(this, x, y + 140, '원거리 우선', 18, COLOR.textSub, true, true).setOrigin(0.5));
    this.bindDrag();
  }

  private drawCard(id: DragonId, x: number, y: number): void {
    const p = Progress.load();
    const o = p.dragons[id];
    const d = DRAGONS[id];
    const own = !!o?.unlocked;
    const rc = RARITY_COLOR[d.rarity];
    const at = this.slots.indexOf(id);
    const c = this.A(plate(this, x, y, CARD_W, CARD_H, { r: 16, gold: at >= 0, fill: own ? tint(rc, -60) : 0x14121c }));
    const img = this.add.image(0, -22, `portrait-${id}`).setDisplaySize(112, 112);
    if (!own) img.setTint(0x30303a);
    c.add(img);
    // 역할 배지(왼쪽 위 세로로)
    dragonTags(id).forEach((t, k) => {
      if (this.textures.exists(ROLE_ICON[t])) c.add(this.add.image(-CARD_W / 2 + 18, -CARD_H / 2 + 20 + k * 28, ROLE_ICON[t]).setDisplaySize(30, 30));
    });
    // 성벽 효과가 있는 드래곤: 오른쪽 아래 작은 방패 표시(편대에 넣으면 가운데에 한 줄 안내). 성벽 그림은 이 크기에서 뭉개져 방패로
    if (CH2_WALL_EFFECT[id] && this.textures.exists('ic-shield')) c.add(this.add.image(CARD_W / 2 - 18, 14, 'ic-shield').setDisplaySize(26, 26));
    // 속성 색 칩(오른쪽 위)
    const col = ELEMENT_CHIP[d.element] ?? 0xffb74d;
    const lab = text(this, 0, 0, ELEMENT_LABEL[d.element], 12, col, true, true).setOrigin(0.5);
    const w = lab.width + 12;
    const chip = this.add.graphics();
    chip.fillStyle(0x140d08, 0.85).fillRoundedRect(CARD_W / 2 - 6 - w, -CARD_H / 2 + 6, w, 20, 10);
    chip.lineStyle(2, col, 1).strokeRoundedRect(CARD_W / 2 - 6 - w, -CARD_H / 2 + 6, w, 20, 10);
    c.add(chip);
    c.add(lab.setPosition(CARD_W / 2 - 6 - w / 2, -CARD_H / 2 + 16));
    // 이름 · Lv
    c.add(text(this, 0, 42, own ? `${d.short} Lv.${o.level}` : d.short, 15, own ? COLOR.text : COLOR.textDim, true, true).setOrigin(0.5));
    // 조각 막대: 보유 = 다음 승급, 미보유 = 해금(정수)
    const need = !own ? ESSENCE.fragmentsToEssence[econRarity(d.rarity)] : o.stars < GROWTH.maxStars ? GROWTH.starCost[o.stars - 1] : 0;
    if (need > 0) {
      const frag = o?.fragments ?? 0;
      const bar = artBar(this, 0, 64, 96, 12, frag / need);
      c.add(bar.root);
      c.add(text(this, 0, 64, `${frag}/${need}`, 11, COLOR.text, true, true).setOrigin(0.5));
    }
    if (!own) {
      if (this.textures.exists('ch2-card-lock')) c.add(this.add.image(0, -22, 'ch2-card-lock').setDisplaySize(52, 52));
    } else if (at >= 0) {
      // "출전" 띠 + 자리 글자
      if (this.textures.exists('ch2-form-deploy')) {
        const band = this.add.image(0, 8, 'ch2-form-deploy');
        band.setScale(CARD_W / band.width);
        c.add(band);
      }
      c.add(text(this, 0, 8, DEPLOY_LABEL[at], 13, COLOR.text, true, true).setOrigin(0.5));
    }
    fitTexts(c, CARD_W - 12); // 긴 이름(새 드래곤 · 일본어 10자)이 카드 밖으로 안 나가게
    c.setSize(CARD_W, CARD_H).setInteractive({ useHandCursor: own, draggable: own });
    if (!own) {
      c.on('pointerdown', () => toast(this, '아직 없는 드래곤이에요', COLOR.textSub));
      return;
    }
    c.setData('dragon', id);
    this.input.setDraggable(c);
    c.on('pointerup', (ptr: Phaser.Input.Pointer) => ptr.getDistance() < 12 && this.tapCard(id));
  }

  private bindDrag(): void {
    if (this.input.listenerCount('drag')) return;
    this.input.on('dragstart', (_p: Phaser.Input.Pointer, obj: Phaser.GameObjects.Components.Transform & Phaser.GameObjects.GameObject) => {
      obj.setData('home', { x: obj.x, y: obj.y });
      (obj as unknown as Phaser.GameObjects.Components.Depth).setDepth?.(50);
    });
    this.input.on('drag', (_p: Phaser.Input.Pointer, obj: Phaser.GameObjects.Components.Transform, dx: number, dy: number) => {
      obj.x = dx;
      obj.y = dy;
    });
    // 놓은 곳: 손가락 위치가 자리 칸(가로 칸 너비 · 세로 받침대 둘레) 안이면 그 칸
    this.input.on('dragend', (ptr: Phaser.Input.Pointer, obj: Phaser.GameObjects.Components.Transform & Phaser.GameObjects.GameObject) => {
      const w = ptr.positionToCamera(this.cameras.main) as Phaser.Math.Vector2;
      const slotY = TOP + 150;
      const to = Math.abs(w.y - slotY) < 120 ? SLOT_X.findIndex((x, i) => Math.abs(w.x - x) < (i === 1 ? 105 : 90)) : -1;
      if (to >= 0) return this.onDrop(obj, to);
      const h = obj.getData('home') as { x: number; y: number } | undefined;
      if (h) this.tweens.add({ targets: obj, x: h.x, y: h.y, duration: 150 });
    });
  }

  private onDrop(obj: Phaser.GameObjects.GameObject, to: number): void {
    const from = obj.getData('slot') as number | undefined;
    const id = obj.getData('dragon') as DragonId | undefined;
    if (from !== undefined) this.swap(from, to);
    else if (id) this.place(id, to);
    // refresh가 끌던 것을 지우므로 다음 틱에(Phaser 입력 처리 도중 파괴 방지)
    this.time.delayedCall(0, () => this.refresh());
  }

  private tapSlot(i: number): void {
    if (this.sel !== null && this.sel !== i && this.slots[this.sel] && this.slots[i]) {
      // 고른 칸 → 다른 출전 칸: 바꿈
      this.swap(this.sel, i);
      this.sel = null;
    } else this.sel = this.sel === i ? null : i;
    this.refresh();
  }

  private tapCard(id: DragonId): void {
    const at = this.slots.indexOf(id);
    if (this.sel !== null) {
      if (at >= 0) this.swap(this.sel, at); // 출전 중인 드래곤: 칸끼리 바꿈
      else this.place(id, this.sel);
      this.sel = null;
    } else if (at < 0) {
      // 칸을 안 골랐으면 빈 칸(가운데 먼저)에
      const empty = [1, 0, 2].find((k) => !this.slots[k]);
      if (empty === undefined) {
        toast(this, '먼저 위 칸을 눌러 바꿀 자리를 골라요', COLOR.textSub);
        return;
      }
      this.place(id, empty);
    } else this.sel = at;
    this.refresh();
  }

  private place(id: DragonId, to: number): void {
    const at = this.slots.indexOf(id);
    if (at >= 0) return this.swap(at, to);
    this.slots[to] = id;
    saveFormation(this.slots);
  }

  private swap(a: number, b: number): void {
    if (a === b) return;
    [this.slots[a], this.slots[b]] = [this.slots[b], this.slots[a]];
    saveFormation(this.slots);
  }

  private go(): void {
    if (this.leaving) return;
    if (!this.slots.every((s) => !!s)) {
      toast(this, '드래곤 필요', COLOR.danger);
      return;
    }
    saveFormation(this.slots);
    const ids = launchOrder(this.slots as [DragonId, DragonId, DragonId]);
    const dev = (window as unknown as { defenseStart?: (ids: [DragonId, DragonId, DragonId], extra: { stage: number; diff: Ch2Diff }) => void }).defenseStart;
    // 행동력은 전투가 실제로 시작될 때 한 번(부족하면 안내만, 편대 화면만 열었다 나가면 안 빠짐). leaving으로 두 번 눌러도 한 번
    if (launch) {
      const go = launch;
      if (!enterCh2(this, () => go(this.game, ids, this.stage, this.diff))) return;
    } else if (dev) dev(ids, { stage: this.stage, diff: this.diff });
    else return toast(this, '전투 연결 준비 중이에요', COLOR.textSub);
    this.leaving = true;
  }
}
