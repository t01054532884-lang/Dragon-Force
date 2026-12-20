import Phaser from 'phaser';
import { makeTextures } from '../textures';
import {
  DRAGON_ORDER, displayDragons, DRAGONS, ELEMENT_LABEL, GROWTH, RARITY_COLOR, RARITY_LABEL, traitLine, traitMultFor, type DragonId,
} from '../data/dragons';
import { PERM_TIER_LEVELS, PERM_TIERS } from '../data/permGrowth';
import { SIG_TIER_LEVELS, sigGrowthLines, sigTier, SIGNATURES, ULT_NAMES, ultCooldown, ultEffectText, ultSummary } from '../data/signature';
import { dragonUnlock } from '../ui/celebrate';
import { econRarity, ESSENCE, UNIVERSAL } from '../data/economy';
import { Progress, universalLimit } from '../systems/Progress';
import { loadout } from '../systems/Loadout';
import { preloadArt } from '../ui/art';
import { dragonCanGrow } from '../ui/alerts';
import { artBar, badge, button, modal, text, type KitButton } from '../ui/kit';
import { plate } from '../ui/kit2';
import { matPlate } from '../ui/material';
import { popWord, screenFrame, toast, type ScreenFrame } from '../ui/screen';
import { COLOR, tint, TYPE } from '../ui/theme';
import { shownPower, shownValue } from '../data/shown';
import { cooldownMult } from '../data/stats';
import { dragonTags, type Ch2Tag } from '../data/chapter2';
import { loadFormation } from './FormationScene';
import { preloadUi2, upgradeFx, type FxRow } from '../ui/upgradeFx';

/**
 * 드래곤 선택 · 도감 · 상세 · 육성 (6단계 v1.2).
 * 위: 10종 초상 타일(등급 테두리·레벨, 미보유는 실루엣) / 아래: 상세 판(능력치·전투력·특성·전용 액티브)과
 * 육성(레벨업 = 카드 + 골드, 승급 = 조각(+범용 조각), 미보유는 조각 → 정수 해금, 5성 이후 범용 조각 교환).
 * 영구 성장표·기본 공격 Lv.1~7은 버튼으로 여는 팝업(8단계 v2.0 C: 시안 형식으로 바꾸며 화면 공간을 위해 옮김). 규칙·저장은 그대로.
 */
/** 도감 한 쪽 칸 수(5열 × 2줄) */
const PER_PAGE = 10;
/** v2 1-1 목록 카드: 118×156, 틈 16px(5열 = 654, 양옆 33), 줄 사이 20px */
const TILE_W = 118;
const TILE_H = 156;
const TILE_GAP = 16;
const TILE_ROW_GAP = 20;
const TILE_Y0 = 340;
const DETAIL_TOP = 606;
const ROLE_ICON: Record<Ch2Tag, string> = { 광역: 'ch2-role-aoe', 단일: 'ch2-role-single', '방패 깨기': 'ch2-role-break', 제어: 'ch2-role-control' };

/** 1.1.0 속성 칩 색(기획팀 12/10: 아이콘 대신 색 칩 + 글자, 속성마다 구분되게) */
export const ELEMENT_CHIP: Record<string, number> = {
  fire: 0xff6a3d, ice: 0x9be7ff, lightning: 0xffe14d, poison: 0x8bdc4a, light: 0xfff4c2, dark: 0xb08cff, earth: 0xc8935a, wind: 0x7fffd4,
  water: 0x4aa8ff, arcane: 0xe07bff, sand: 0xe8c77a, steel: 0xb8c4d0, bloom: 0xff8fc8, sound: 0x5ce0e0, blood: 0xe0283c, mirror: 0xd8f0ff,
  time: 0xd4b84a, gravity: 0x8a7cff, aurora: 0x6dffb0, machine: 0xff9a40, forest: 0x3fbf5a, forge: 0xff7a1a, crystal: 0xc29bff, dragonking: 0xffc93c,
};

export class DragonsScene extends Phaser.Scene {
  private viewing: DragonId = 'red';
  /** 도감 쪽(한 쪽 10칸 = 5×2). 드래곤이 10종을 넘으면 ◀ ▶로 넘긴다(아래 상세 판 자리를 그대로 두려고) */
  private page = 0;
  private layer: Phaser.GameObjects.GameObject[] = [];
  private frame!: ScreenFrame;
  private popup: { close: () => void } | null = null;

  constructor() {
    super('dragons');
  }

  /** 뒤로가기: 팝업이 열려 있으면 닫고, 아니면 로비로 */
  onPlatformBack(): boolean {
    if (this.popup) this.closePopup();
    else this.scene.start('lobby');
    return true;
  }

  init(data: { view?: DragonId }): void {
    this.viewing = data?.view ?? Progress.load().selectedDragonId;
    const i = displayDragons().indexOf(this.viewing);
    this.page = i >= 0 ? Math.floor(i / PER_PAGE) : 0; // 보고 있는 드래곤이 있는 쪽부터
  }

  preload(): void {
    preloadArt(this);
    preloadUi2(this);
  }

  create(): void {
    if (!this.textures.exists('dragon-red')) makeTextures(this);
    this.layer = [];
    this.popup = null;
    this.frame = screenFrame(this, { title: '드래곤', nav: 'dragons' });
    this.input.keyboard?.on('keydown-ESC', () => this.onPlatformBack());
    this.refresh();
  }

  private A<T extends Phaser.GameObjects.GameObject>(o: T): T {
    this.layer.push(o);
    return o;
  }

  private B(b: KitButton): KitButton {
    this.layer.push(b.root);
    return b;
  }

  private closePopup(): void {
    this.popup?.close();
    this.popup = null;
  }

  private refresh(): void {
    this.layer.forEach((o) => o.destroy());
    this.layer = [];
    const p = Progress.load();
    this.frame.refresh();
    const list = displayDragons(); // 출시된 드래곤만, 레드 → 일반 → 희귀 → 영웅 → 전설(1.0.5)
    const owned = list.filter((id) => p.dragons[id].unlocked).length;
    this.A(text(this, 30, 246, `보유 ${owned} / ${list.length}`, TYPE.tiny, COLOR.text, true, true).setOrigin(0, 0.5));
    // 범용 조각(제작자 2026-11-25: 어디서 확인·교환하는지 티가 나게) — 누르면 설명 + 5성 드래곤 남은 조각 교환 창. 교환할 게 있으면 "!" 표시
    const canConvert = this.convertible(p).length > 0;
    const uniBtn = this.B(button(this, 590, 246, 210, 50, `범용 조각 ${p.universalFragments}`, () => this.universalPopup(), { icon: 'ui-fragment', kind: canConvert ? 'growth' : 'secondary', size: TYPE.tiny }));
    if (canConvert) {
      const dot = this.A(badge(this, 690, 226, '!', COLOR.ruby));
      this.tweens.add({ targets: dot, scale: 1.15, duration: 500, yoyo: true, repeat: -1 });
    }
    void uniBtn;

    // 초상 타일 5×2 한 쪽 — 10종을 넘으면 쪽 넘기기(UI 개선안 v2 1-1: 118×156, 틈 16px, 줄 사이 20px, 등급 틀 그림)
    const pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
    this.page = Math.min(this.page, pages - 1);
    if (pages > 1) {
      const nav = (dx: number, label: string, to: number) => {
        const on = to >= 0 && to < pages;
        const t = this.A(text(this, 360 + dx, 246, label, TYPE.caption, on ? COLOR.gold : COLOR.textDim, true, true).setOrigin(0.5));
        if (on) t.setInteractive({ useHandCursor: true }).on('pointerdown', () => ((this.page = to), this.refresh()));
      };
      nav(-70, '◀', this.page - 1);
      this.A(text(this, 360, 246, `${this.page + 1} / ${pages}`, TYPE.tiny, COLOR.text, true, true).setOrigin(0.5));
      nav(70, '▶', this.page + 1);
    }
    const team = loadFormation((id) => !!p.dragons[id]?.unlocked);
    list.slice(this.page * PER_PAGE, (this.page + 1) * PER_PAGE).forEach((id, i) => {
      this.drawTile(p, id, 92 + (i % 5) * (TILE_W + TILE_GAP), TILE_Y0 + Math.floor(i / 5) * (TILE_H + TILE_ROW_GAP), team.includes(id));
    });
    this.drawDetail();
  }

  /** 목록 카드 한 장(v2 1-1): 등급 틀 · 역할 배지 · 속성 칩 · 이름 Lv · 조각 막대 · 미보유 40% 밝기 + 자물쇠 · 선택 띠 · 출전 점 */
  private drawTile(p: ReturnType<typeof Progress.load>, id: DragonId, x: number, y: number, inTeam: boolean): void {
    const o = p.dragons[id];
    const d = DRAGONS[id];
    const own = o.unlocked;
    const rc = RARITY_COLOR[d.rarity];
    const v = this.viewing === id;
    const W = TILE_W, H = TILE_H;
    const tile = this.A(this.add.container(x, y));
    const bg = this.add.graphics();
    bg.fillStyle(own ? tint(rc, -70) : 0x15121d, 1).fillRoundedRect(-W / 2 + 6, -H / 2 + 6, W - 12, H - 12, 12);
    tile.add(bg);
    const img = this.add.image(0, -14, `portrait-${id}`).setDisplaySize(100, 100);
    if (!own) img.setTint(0x666666); // 미보유: 40% 밝기(어떤 드래곤인지 보이게)
    tile.add(img);
    const fk = `frame-${d.rarity === 'starter' ? 'common' : d.rarity}`;
    if (this.textures.exists(fk)) tile.add(this.add.image(0, 0, fk).setDisplaySize(W, H));
    else tile.add(this.add.graphics().lineStyle(3, rc, 1).strokeRoundedRect(-W / 2, -H / 2, W, H, 14));
    if (v) tile.add(this.add.graphics().lineStyle(4, COLOR.gold, 1).strokeRoundedRect(-W / 2 - 3, -H / 2 - 3, W + 6, H + 6, 16));
    // 왼쪽 위: 역할 배지(세로) + 속성 색 칩
    dragonTags(id).forEach((t, k) => {
      if (this.textures.exists(ROLE_ICON[t])) tile.add(this.add.image(-W / 2 + 20, -H / 2 + 22 + k * 25, ROLE_ICON[t]).setDisplaySize(26, 26));
    });
    const col = ELEMENT_CHIP[d.element] ?? 0xffb74d;
    const lab = text(this, 0, 0, ELEMENT_LABEL[d.element], 11, col, true, true).setOrigin(0.5);
    const cw = lab.width + 10;
    const chip = this.add.graphics();
    chip.fillStyle(0x140d08, 0.9).fillRoundedRect(-W / 2 + 34, -H / 2 + 12, cw, 19, 9);
    chip.lineStyle(2, col, 1).strokeRoundedRect(-W / 2 + 34, -H / 2 + 12, cw, 19, 9);
    tile.add(chip);
    tile.add(lab.setPosition(-W / 2 + 34 + cw / 2, -H / 2 + 21.5));
    // 오른쪽 위: 성장 가능 ▲ · 출격 중
    if (dragonCanGrow(p, id)) tile.add(text(this, W / 2 - 18, -H / 2 + 22, '▲', 20, COLOR.ok, true, true).setOrigin(0.5));
    if (p.selectedDragonId === id) tile.add(badge(this, W / 2 - 24, -H / 2 + 48, '출격', COLOR.ember));
    if (inTeam) {
      // 챕터 2 편대에 있는 드래곤: 작은 "출전" 점
      tile.add(this.add.circle(W / 2 - 16, 6, 13, COLOR.ember).setStrokeStyle(2, COLOR.outline));
      tile.add(text(this, W / 2 - 16, 6, '출전', 9, COLOR.text, true, true).setOrigin(0.5));
    }
    // 아래: 이름 Lv · 조각 막대(보유 = 다음 승급까지, 미보유 = 해금까지)
    tile.add(text(this, 0, 40, own ? `${d.short} Lv.${o.level}` : d.short, 14, own ? COLOR.text : COLOR.textSub, true, true).setOrigin(0.5));
    const need = !own ? ESSENCE.fragmentsToEssence[econRarity(d.rarity)] : o.stars < GROWTH.maxStars ? GROWTH.starCost[o.stars - 1] : 0;
    if (need > 0) {
      const full = o.fragments >= need;
      const bar = artBar(this, 0, 60, 90, 11, o.fragments / need);
      if (full) (bar.root.list[0] as Phaser.GameObjects.NineSlice).setTint(COLOR.ok);
      tile.add(bar.root);
      tile.add(text(this, 0, 60, `${o.fragments}/${need}`, 11, COLOR.text, true, true).setOrigin(0.5));
      if (!own && full) {
        const t = text(this, 0, -14, '해금!', 22, COLOR.ok, true, true).setOrigin(0.5);
        tile.add(t);
        this.tweens.add({ targets: t, alpha: 0.35, scale: 1.12, duration: 520, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
      }
    } else tile.add(text(this, 0, 60, '★ MAX', 12, COLOR.gold, true, true).setOrigin(0.5));
    if (!own && this.textures.exists('ch2-card-lock') && !(o.fragments >= need)) tile.add(this.add.image(0, -14, 'ch2-card-lock').setDisplaySize(44, 44));
    if (v) {
      // 선택 중: "선택" 띠(편대 출전 띠 재사용)
      if (this.textures.exists('ch2-form-deploy')) {
        const band = this.add.image(0, 20, 'ch2-form-deploy');
        band.setScale((W - 8) / band.width);
        tile.add(band);
      }
      tile.add(text(this, 0, 20, '선택', 13, COLOR.text, true, true).setOrigin(0.5));
    }
    tile.setSize(W, H).setInteractive({ useHandCursor: true }).on('pointerdown', () => {
      if (this.viewing === id) return;
      this.viewing = id;
      this.refresh();
    });
  }

  /** 다음 레벨(또는 다음 별)의 출격 값 — 지금 계산 함수(loadout) 그대로, 저장 값만 하나 올려서 */
  private nextLoadout(p: ReturnType<typeof Progress.load>, id: DragonId, what: 'level' | 'star') {
    const o = p.dragons[id];
    const q = { ...p, dragons: { ...p.dragons, [id]: { ...o, ...(what === 'level' ? { level: o.level + 1 } : { stars: o.stars + 1 }) } } };
    return loadout(q, id);
  }

  /** 영구 성장(Lv5~40) + 필살기 성장(Lv10·20·30)을 레벨 순 한 줄로 */
  private milestones(id: DragonId): { lv: number; name: string }[] {
    const perm = PERM_TIERS[id].map((t, i) => ({ lv: PERM_TIER_LEVELS[i], name: t.name, k: 0 }));
    const sig = SIG_TIER_LEVELS.map((lv, i) => ({ lv, name: `필살기 성장 ${i + 1}`, k: 1 }));
    return [...perm, ...sig].sort((a, b) => a.lv - b.lv || a.k - b.k);
  }

  private drawDetail(): void {
    const p = Progress.load();
    const d = DRAGONS[this.viewing];
    const o = p.dragons[d.id];
    const rc = RARITY_COLOR[d.rarity];
    const top = DETAIL_TOP;
    this.A(matPlate(this, 360, top + 258, 668, 516, 'stone')); // 1.1.0 돌 재질
    const img = this.A(this.add.image(100, top + 82, `portrait-${d.id}`).setDisplaySize(128, 128));
    if (!o.unlocked) img.setTint(0x666666);
    const T = (x: number, y: number, s: string, size: number, color: number = COLOR.text, bold = true, outline = false) =>
      this.A(text(this, x, y, s, size, color, bold, outline).setOrigin(0, 0.5));

    T(184, top + 32, d.name, TYPE.heading, COLOR.text, true, true);
    // 1.1.0 문구(기획팀 12/10): 속성 칩 + 등급 칩 + 역할(가운데 점 없이)
    let cx = 184;
    for (const [label, col] of [[ELEMENT_LABEL[d.element], ELEMENT_CHIP[d.element] ?? 0xffb74d], [RARITY_LABEL[d.rarity], rc]] as [string, number][]) {
      const t = text(this, 0, 0, label, 15, col, true, true).setOrigin(0.5);
      const w = t.width + 22;
      const bg = this.add.graphics();
      bg.fillStyle(0x140d08, 0.85).fillRoundedRect(cx, top + 47, w, 26, 13);
      bg.lineStyle(2, col, 1).strokeRoundedRect(cx, top + 47, w, 26, 13);
      this.A(bg);
      this.A(t.setPosition(cx + w / 2, top + 60));
      this.children.bringToTop(t);
      cx += w + 8;
    }
    T(cx + 4, top + 60, d.role, TYPE.tiny, COLOR.text, true, true);
    T(184, top + 88, `${'★'.repeat(o.stars)}${'☆'.repeat(GROWTH.maxStars - o.stars)}  영구 Lv.${o.level}/${GROWTH.maxLevel}${o.unlocked ? '' : ' (미보유)'}`, TYPE.tiny, COLOR.gold, true, true);
    // 능력치·전투력: 장비·특수 스킬까지 포함한 실제 출격 값(로비와 같은 계산)
    const lo = loadout(p, d.id);
    const canLv = o.unlocked && o.level < GROWTH.maxLevel;
    const nx = canLv ? this.nextLoadout(p, d.id, 'level') : null;
    T(184, top + 114, `전투력 ${shownPower(lo.cp)}`, TYPE.caption, COLOR.gold, true, true);
    if (nx && nx.cp !== lo.cp) {
      const arrowX = 184 + 150;
      this.A(this.add.image(arrowX, top + 114, 'ui-fire-arrow').setDisplaySize(26, 19));
      T(arrowX + 18, top + 114, shownPower(nx.cp), TYPE.caption, COLOR.ok, true, true);
    }
    // v2 1-2: 능력치 줄 = 아이콘 + 지금 ▶ 다음(다음 레벨에서 바뀌는 것만, 다음 값 초록)
    const pct = (v: number) => `${Math.round(v * 100)}%`;
    const rows: [string, string, (l: typeof lo) => string][] = [
      ['stat-attack', '공격력', (l) => shownPower(l.stats.attack)],
      ['stat-hp', '체력', (l) => shownPower(l.stats.maxHp)],
      ['stat-speed', '이동', (l) => String(Math.round(l.stats.speed))],
      ['stat-crit', '치명', (l) => pct(l.stats.critChance)],
      ['stat-cooldown', '쿨타임', (l) => (cooldownMult(l.stats) < 1 ? `-${pct(1 - cooldownMult(l.stats))}` : '0%')],
      ['stat-skill', '스킬 피해', (l) => (l.stats.skillDamageMult > 1 ? `+${pct(l.stats.skillDamageMult - 1)}` : '0%')],
    ];
    rows.forEach(([ic, label, f], i) => {
      const x = i < 3 ? 40 : 372;
      const y = top + 152 + (i % 3) * 28;
      if (this.textures.exists(ic)) this.A(this.add.image(x + 13, y, ic).setDisplaySize(26, 26));
      const l = T(x + 32, y, label, 15, COLOR.textSub, true);
      const now = T(x + 40 + Math.max(58, l.width), y, f(lo), 16, COLOR.text, true, true);
      const nv = nx ? f(nx) : null;
      if (nv && nv !== f(lo)) {
        const ax = now.x + now.width + 16;
        this.A(this.add.image(ax, y, 'ui-fire-arrow').setDisplaySize(22, 16));
        T(ax + 14, y, nv, 16, COLOR.ok, true, true);
      }
    });

    this.A(text(this, 40, top + 240, traitLine(d.id, o.stars), 14, COLOR.ok, true).setOrigin(0, 0.5).setWordWrapWidth(640).setAlign('left'));

    // v2 1-2: 영구 성장 · 필살기 성장 목록(열림 ✔ / 다음 ▶ 남은 레벨 / 잠김 🔒) — 전체는 "전체 보기"(기존 팝업)
    const ms = this.milestones(d.id);
    const ni = ms.findIndex((m) => m.lv > o.level);
    const start = Math.max(0, Math.min((ni < 0 ? ms.length : ni) - 1, ms.length - 4));
    ms.slice(start, start + 4).forEach((m, k) => {
      const y = top + 274 + k * 28;
      const open = o.level >= m.lv;
      const isNext = start + k === ni;
      if (this.textures.exists('ui-row-plate')) {
        const pl = this.A(this.add.nineslice(260, y, 'ui-row-plate', undefined, 512, 132, 40, 40, 30, 30).setScale(0.22));
        pl.setSize(440 / 0.22, 132).setTint(open ? 0xbfe8c4 : isNext ? 0xffd36b : 0x5a5868).setAlpha(open || isNext ? 1 : 0.85);
      }
      const ic = open ? 'ic-check' : isNext ? 'ui-fire-arrow' : 'ic-lock';
      if (this.textures.exists(ic)) this.A(this.add.image(64, y, ic).setDisplaySize(ic === 'ui-fire-arrow' ? 24 : 20, ic === 'ui-fire-arrow' ? 18 : 20));
      const t = T(84, y, `Lv.${m.lv}  ${m.name}`, 14, open ? COLOR.textDark : isNext ? COLOR.textDark : COLOR.textSub, true, false);
      if (isNext) T(t.x + t.width + 10, y, `(다음! ${m.lv - o.level}레벨 남음)`, 13, COLOR.emberDeep, true);
    });
    this.B(button(this, 592, top + 270, 176, 36, '전체 보기', () => this.permPopup(), { kind: 'secondary', size: 15 }));
    this.B(button(this, 592, top + 310, 176, 36, `기본 공격 ${d.basic.icon}`, () => this.basicPopup(), { kind: 'secondary', size: 15 }));
    this.B(button(this, 592, top + 350, 176, 36, `필살기 ${ULT_NAMES[d.id]}`, () => this.sigPopup(), { kind: 'magic', size: 15 }));

    // 육성 버튼
    const by = top + 460;
    if (o.unlocked) {
      // 레벨업 버튼 위: 다음 해금 자물쇠 줄 1개 + 레벨업 보상 한 줄
      const next = ni >= 0 ? ms[ni] : null;
      if (next) {
        const lt = this.A(text(this, 372, top + 386, `Lv.${next.lv}에서 열림: ${next.name} · ${next.lv - o.level}레벨 남음`, 15, COLOR.gold, true, true).setOrigin(0.5));
        if (this.textures.exists('ic-lock')) this.A(this.add.image(lt.x - lt.width / 2 - 16, top + 386, 'ic-lock').setDisplaySize(20, 20));
      }
      if (nx) {
        const da = shownValue(nx.stats.attack) - shownValue(lo.stats.attack);
        const dc = shownValue(nx.cp) - shownValue(lo.cp);
        this.A(text(this, 360, top + 410, `레벨업: 공격력 +${da.toLocaleString('en-US')} · 전투력 +${dc.toLocaleString('en-US')}`, 15, COLOR.ok, true, true).setOrigin(0.5));
      }
      const lvMax = o.level >= GROWTH.maxLevel;
      const lvGold = GROWTH.levelCost(o.level);
      const lvCards = GROWTH.cardCost(o.level);
      const lvBtn = this.B(button(this, 140, by, 212, 72, lvMax ? '레벨 MAX' : '레벨업', () => this.grow('level'), {
        kind: 'growth', size: TYPE.caption, sub: lvMax ? undefined : `카드 ${o.cards}/${lvCards}, ${lvGold.toLocaleString()}G`,
      }));
      lvBtn.setEnabled(!lvMax && o.cards >= lvCards && p.gold >= lvGold);
      if (o.stars >= GROWTH.maxStars) {
        const rate = UNIVERSAL.rate[econRarity(d.rarity)];
        const b = this.B(button(this, 360, by, 212, 72, '범용 조각 교환', () => this.grow('universal'), { kind: 'primary', size: TYPE.caption, sub: `조각 ${o.fragments} (${rate}:1)` }));
        b.setEnabled(o.fragments >= rate);
      } else {
        const need = GROWTH.starCost[o.stars - 1];
        const uni = Math.min(Math.max(0, need - o.fragments), p.universalFragments, universalLimit(d.id, need));
        // v2 1-2: "★3 ▶ ★4 · 특성 열림/강화"
        const t0 = traitMultFor(d.id, o.stars), t1 = traitMultFor(d.id, o.stars + 1);
        const trait = t1 !== t0 ? (t0 <= 0 ? ' · 특성 열림' : ' · 특성 강화') : '';
        const b = this.B(button(this, 360, by, 212, 72, `★${o.stars} ▶ ★${o.stars + 1}`, () => this.grow('star'), { kind: 'primary', size: TYPE.caption, sub: `조각 ${o.fragments}/${need}${uni > 0 ? ` +범용 ${uni}` : ''}${trait}` }));
        b.setEnabled(o.fragments + uni >= need);
      }
      const sel = p.selectedDragonId === d.id;
      const selBtn = this.B(button(this, 580, by, 212, 72, sel ? '출격 중' : '출격 선택', () => {
        Progress.select(d.id);
        this.refresh();
      }, { kind: 'cta', size: TYPE.body, icon: sel ? undefined : 'ic-swords' }));
      selBtn.setEnabled(!sel);
    } else {
      // 정수·조각 안내(제작자 2026-11-25): 중복 정수는 따로 바꿀 필요 없이 얻는 순간 조각으로 바뀐다
      const dupFrag = ESSENCE.essenceToFragments[econRarity(d.rarity)];
      this.A(text(this, 360, top + 410, `${d.short} 정수를 얻으면 해금, 그다음은 조각 ${dupFrag}개가 돼요`, 15, COLOR.textSub, true).setOrigin(0.5).setWordWrapWidth(640).setAlign('center'));
      const cost = ESSENCE.fragmentsToEssence[econRarity(d.rarity)];
      const b = this.B(button(this, 360, by, 440, 76, `조각 ${o.fragments}/${cost} → 정수로 해금`, () => this.grow('essence'), { kind: 'magic', size: TYPE.caption }));
      b.setEnabled(o.fragments >= cost);
    }
  }

  /** 전용 스킬 상세: 효과 설명 + 성장 단계 4개(기본 · Lv.10 · Lv.20 · Lv.30)의 핵심 수치, 지금 단계 강조 */
  private sigPopup(): void {
    const d = DRAGONS[this.viewing];
    const o = Progress.load().dragons[d.id];
    const sg = SIGNATURES[d.id];
    const tier = o.unlocked ? sigTier(o.level) : -1;
    const m = modal(this, 660, 700, `${sg.icon} ${ULT_NAMES[d.id]}`, { closeOnBackdrop: true, ribbonColor: COLOR.violet });
    m.body(text(this, 0, -270, `${ultSummary(d.id)}\n효과:${ultEffectText(d.id)}`, 16, COLOR.text, true).setOrigin(0.5, 0).setWordWrapWidth(600).setAlign('center'));
    ['기본', ...SIG_TIER_LEVELS.map((l) => `Lv.${l}`)].forEach((label, i) => {
      const y = -150 + i * 92;
      const on = i === tier;
      const g = this.add.graphics();
      g.fillStyle(on ? 0x3a2a6b : 0x221d36, 1).fillRoundedRect(-300, y - 38, 600, 80, 16);
      if (on) g.lineStyle(3, COLOR.gold, 1).strokeRoundedRect(-300, y - 38, 600, 80, 16);
      m.body(g);
      m.body(text(this, -282, y, `${label}${on ? ' ◀ 지금' : i < tier ? ' ✔' : ''}`, 18, on ? COLOR.gold : i <= tier ? COLOR.ok : COLOR.textSub, true, true).setOrigin(0, 0.5));
      const lines = Object.entries(sigGrowthLines(d.id, i)).map(([k, v]) => `${k} ${v}`).join(' · ');
      m.body(text(this, -140, y, lines, 15, COLOR.text, true).setOrigin(0, 0.5).setWordWrapWidth(430).setAlign('left'));
    });
    m.body(button(this, 0, 282, 240, 64, '닫기', () => this.closePopup(), { kind: 'secondary', size: TYPE.caption }).root);
    this.popup = m;
  }

  /** 영구 성장표(5레벨마다 고유 성장 8단계) */
  private permPopup(): void {
    const d = DRAGONS[this.viewing];
    const o = Progress.load().dragons[d.id];
    const m = modal(this, 660, 640, `${d.short} 영구 성장`, { closeOnBackdrop: true, ribbonColor: COLOR.ember });
    PERM_TIERS[d.id].forEach((tier, i) => {
      const lv = PERM_TIER_LEVELS[i];
      const on = o.level >= lv;
      const y = -246 + i * 56;
      m.body(text(this, -296, y, `${on ? '✔' : '·'} Lv.${lv}  ${tier.name}`, 18, on ? COLOR.gold : COLOR.textDim, true, on).setOrigin(0, 0.5));
      m.body(text(this, -90, y, tier.text, 16, on ? COLOR.text : COLOR.textDim, true).setOrigin(0, 0.5).setWordWrapWidth(380).setAlign('left'));
    });
    m.body(button(this, 0, 262, 240, 64, '닫기', () => this.closePopup(), { kind: 'secondary', size: TYPE.caption }).root);
    this.popup = m;
  }

  /** 기본 공격 Lv.1~7 */
  private basicPopup(): void {
    const d = DRAGONS[this.viewing];
    const m = modal(this, 660, 640, `${d.basic.icon} ${d.basic.name}`, { closeOnBackdrop: true, ribbonColor: COLOR.violet });
    d.basic.levels.forEach((L, i) => {
      m.body(text(this, -296, -236 + i * 66, `Lv.${i + 1}  ${L.text}`, 16, i === 6 ? COLOR.gold : COLOR.text, true).setOrigin(0, 0).setWordWrapWidth(592).setAlign('left'));
    });
    m.body(button(this, 0, 262, 240, 64, '닫기', () => this.closePopup(), { kind: 'secondary', size: TYPE.caption }).root);
    this.popup = m;
  }

  /** 범용 조각으로 바꿀 수 있는 드래곤: 5성(최대 승급) + 남은 조각이 교환 비율 이상 */
  private convertible(p: ReturnType<typeof Progress.load>): DragonId[] {
    return displayDragons().filter((id) => {
      const o = p.dragons[id];
      return o.unlocked && o.stars >= GROWTH.maxStars && o.fragments >= UNIVERSAL.rate[econRarity(DRAGONS[id].rarity)];
    });
  }

  /** 범용 조각 안내 + 교환 창 */
  private universalPopup(): void {
    this.closePopup();
    const p = Progress.load();
    const R = UNIVERSAL.rate;
    const m = modal(this, 660, 760, `범용 조각 ${p.universalFragments}개`, { closeOnBackdrop: true, ribbonColor: COLOR.violet });
    m.body(text(this, 0, -300, [
      '어느 드래곤 승급에나 쓰는 조각이에요.',
      '· 얻는 법: 5성(최대 승급) 드래곤의 남은 조각을 교환',
      `   일반 ${R.common}:1 · 희귀 ${R.rare}:1 · 영웅 ${R.epic}:1 · 전설 ${R.legendary}:1`,
      '· 쓰는 법: 승급할 때 조각이 모자라면 자동으로 채워요',
      `   (전설은 필요량의 ${Math.round(UNIVERSAL.legendaryMaxShare * 100)}%까지) — 승급 버튼에 "+범용 N"으로 표시`,
    ].join('\n'), 17, COLOR.text, true).setOrigin(0.5, 0).setAlign('left').setLineSpacing(8));
    const list = this.convertible(p);
    if (!list.length) {
      m.body(text(this, 0, 40, '지금 교환할 수 있는 드래곤이 없어요\n(5성을 달성한 뒤 남는 조각부터 교환돼요)', 17, COLOR.textSub, true).setOrigin(0.5).setAlign('center').setLineSpacing(6));
    }
    list.slice(0, 4).forEach((id, i) => {
      const o = p.dragons[id];
      const rate = R[econRarity(DRAGONS[id].rarity)];
      const y = -40 + i * 86;
      m.body(this.add.rectangle(0, y, 600, 74, 0x221d36).setStrokeStyle(2, COLOR.line));
      if (this.textures.exists(`portrait-${id}`)) m.body(this.add.image(-262, y, `portrait-${id}`).setDisplaySize(58, 58));
      m.body(text(this, -220, y, `${DRAGONS[id].short} 조각 ${o.fragments} → 범용 ${Math.floor(o.fragments / rate)}`, 18, COLOR.text, true, true).setOrigin(0, 0.5));
      m.body(button(this, 220, y, 140, 56, '교환', () => {
        const r = Progress.toUniversal(id);
        if (r.ok) toast(this, `범용 조각 +${r.gained}`, COLOR.ok);
        this.refresh();
        this.universalPopup();
      }, { kind: 'growth', size: TYPE.caption }).root);
    });
    m.body(button(this, 0, 320, 240, 64, '닫기', () => this.closePopup(), { kind: 'secondary', size: TYPE.caption }).root);
    this.popup = m;
  }

  private grow(kind: 'level' | 'star' | 'essence' | 'universal'): void {
    const id = this.viewing;
    const before = Progress.load();
    const lo0 = loadout(before, id);
    const o0 = before.dragons[id];
    const r =
      kind === 'level' ? Progress.levelUp(id) :
      kind === 'star' ? Progress.starUp(id, true) :
      kind === 'essence' ? Progress.exchangeEssence(id) : Progress.toUniversal(id);
    if (!r.ok) {
      const msg: Record<string, string> = {
        gold: `골드가 부족해요(${r.cost?.toLocaleString()}G)`, cards: '카드가 부족해요', fragments: `조각이 부족해요(${r.cost}개)`,
        max: '이미 최대예요', locked: '보유하지 않은 드래곤이에요', owned: '이미 보유한 드래곤이에요', not5: '5성 이후에 교환할 수 있어요',
      };
      toast(this, msg[r.reason] ?? '할 수 없어요', COLOR.danger);
      this.refresh();
      return;
    }
    this.refresh();
    const rarity = DRAGONS[id].rarity;
    if (kind === 'essence') {
      // 해금: 기존 해금 축하(dragonUnlock) 끝에 성공 배너만 맞춤(v2 1-3)
      dragonUnlock(this, [id], () => {
        this.refresh();
        upgradeFx(this, { kind: 'unlock', rarity, title: '해금!', key: `unlock:${id}` });
      });
      return;
    }
    if (kind === 'universal') {
      popWord(this, '범용 조각 교환', 560);
      return;
    }
    // 레벨업 · 승급: v2 1-3 강화 성공 연출(숫자는 지금 계산 그대로, 표기 ×10)
    const lo1 = loadout(Progress.load(), id);
    const sv = (v: number) => shownValue(v);
    const rows: FxRow[] = [
      { icon: 'stat-attack', label: '공격력', from: sv(lo0.stats.attack), to: sv(lo1.stats.attack) },
      { icon: 'stat-hp', label: '체력', from: sv(lo0.stats.maxHp), to: sv(lo1.stats.maxHp) },
      { label: '전투력', from: sv(lo0.cp), to: sv(lo1.cp) },
    ].filter((x) => x.to !== x.from || x.label === '전투력');
    upgradeFx(this, {
      kind, art: `portrait-${id}`, rarity, rows, key: `${kind}:${id}`,
      title: kind === 'level' ? '레벨 업!' : `승급! ★${o0.stars + 1}`,
      stars: kind === 'star' ? o0.stars : undefined,
    });
  }
}
