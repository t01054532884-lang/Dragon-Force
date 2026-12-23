import Phaser from 'phaser';
import { makeTextures } from '../textures';
import {
  DRAGON_ORDER, displayDragons, DRAGONS, ELEMENT_LABEL, GROWTH, RARITY_COLOR, RARITY_LABEL, traitLine, traitMultFor, type DragonId,
} from '../data/dragons';
import { PERM_TIER_LEVELS, PERM_TIERS } from '../data/permGrowth';
import { SIG_TIER_LEVELS, sigGrowthLines, sigTier, SIGNATURES, ULT_NAMES, ultCooldown, ultEffectText, ultSummary } from '../data/signature';
import { dragonUnlock } from '../ui/celebrate';
import { dupFragments, econRarity, ESSENCE, unlockFragments, UNIVERSAL } from '../data/economy';
import { Progress, universalLimit } from '../systems/Progress';
import { loadout } from '../systems/Loadout';
import { preloadArt } from '../ui/art';
import { dragonCanGrow } from '../ui/alerts';
import { artBar, badge, button, fitTexts, modal, text, type KitButton } from '../ui/kit';
import { plate } from '../ui/kit2';
import { matPlate } from '../ui/material';
import { popWord, screenFrame, toast, type ScreenFrame } from '../ui/screen';
import { COLOR, tint, TYPE } from '../ui/theme';
import { shownPower, shownValue } from '../data/shown';
import { cooldownMult } from '../data/stats';
import { dragonTags, type Ch2Tag } from '../data/chapter2';
import { loadFormation } from './FormationScene';
import { preloadUi2, upgradeFx, type FxRow } from '../ui/upgradeFx';
import { tr } from '../i18n';

/**
 * 드래곤 선택 · 도감 · 상세 · 육성 (6단계 v1.2).
 * 위: 10종 초상 타일(등급 테두리·레벨, 미보유는 실루엣) / 아래: 상세 판(능력치·전투력·특성·전용 액티브)과
 * 육성(레벨업 = 카드 + 골드, 승급 = 조각(+범용 조각), 미보유는 조각 → 정수 해금, 5성 이후 범용 조각 교환).
 * 영구 성장표·기본 공격 Lv.1~7은 버튼으로 여는 팝업(8단계 v2.0 C: 시안 형식으로 바꾸며 화면 공간을 위해 옮김). 규칙·저장은 그대로.
 */
/** 도감 한 쪽 칸 수(5열 × 3줄 — 목록+상세 팝업 반영안[임시, 2팀 판단: 상세판을 팝업으로 옮겨 높이가 맞음]) */
const PER_PAGE = 15;
/** v2 1-1 목록 카드: 118×156, 틈 16px(5열 = 654, 양옆 33), 줄 사이 20px */
const TILE_W = 118;
const TILE_H = 156;
const TILE_GAP = 16;
const TILE_ROW_GAP = 20;
const TILE_Y0 = 340;
/** 아래 요약 띠(출격 드래곤) 가운데 y */
const BAND_Y = 880;
/** 상세 팝업: 판 윗변 y(초상이 여기 걸쳐 반쯤 튀어나옴) · 판 높이 · 깊이(하위 팝업 modal 900, 강화 연출 2000보다 아래) */
const POP_TOP = 252;
const POP_H = 860;
const POP_DEPTH = 800;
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
  /** 상세 팝업(목록+상세 팝업 반영안 12/21) */
  private detailOpen = false;
  private statsOpen = false;
  private picking = false;
  private pop: Phaser.GameObjects.GameObject[] = [];
  private tip: Phaser.GameObjects.GameObject[] = [];

  constructor() {
    super('dragons');
  }

  /** 뒤로가기: 팝업이 열려 있으면 닫고, 아니면 로비로 */
  onPlatformBack(): boolean {
    if (this.popup) this.closePopup();
    else if (this.detailOpen) this.closeDetail();
    else if (this.picking) ((this.picking = false), this.refresh());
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
    this.detailOpen = false;
    this.picking = false;
    this.pop = [];
    this.tip = [];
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
    this.B(button(this, 590, 246, 210, 50, `범용 조각 ${p.universalFragments}`, () => this.universalPopup(), { icon: 'ui-fragment', kind: canConvert ? 'growth' : 'secondary', size: TYPE.tiny }));
    if (canConvert) {
      const dot = this.A(badge(this, 690, 226, '!', COLOR.ruby));
      this.tweens.add({ targets: dot, scale: 1.15, duration: 500, yoyo: true, repeat: -1 });
    }

    // 초상 타일 5×3 한 쪽(목록+상세 팝업 반영안, 기획팀 12/21) — 넘치면 쪽 넘기기. 카드 모양은 UI v2 그대로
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
    this.drawBand(p);
    if (this.detailOpen) this.drawPopup();
  }

  /** 아래 요약 띠 1줄: 출격 드래곤 작은 초상 + 이름·전투력 + [출격 변경](누르면 고르기 모드 → 카드 한 장을 누르면 바로 출격) */
  private drawBand(p: ReturnType<typeof Progress.load>): void {
    const id = p.selectedDragonId;
    const y = BAND_Y;
    this.A(matPlate(this, 360, y, 668, 104, 'stone'));
    const img = this.A(this.add.image(92, y, `portrait-${id}`).setDisplaySize(84, 84));
    void img;
    const T = (x: number, yy: number, s: string, size: number, color: number) => this.A(text(this, x, yy, s, size, color, true, true).setOrigin(0, 0.5));
    if (this.picking) {
      T(150, y, '출격할 드래곤 카드를 눌러요', TYPE.caption, COLOR.gold);
    } else {
      T(150, y - 18, `출격 · ${DRAGONS[id].name}`, TYPE.caption, COLOR.text);
      T(150, y + 18, `전투력 ${shownPower(loadout(p, id).cp)}`, TYPE.tiny, COLOR.gold);
    }
    this.B(button(this, 590, y, 176, 64, this.picking ? '취소' : '출격 변경', () => {
      this.picking = !this.picking;
      this.refresh();
    }, { kind: this.picking ? 'secondary' : 'cta', size: TYPE.caption, icon: this.picking ? undefined : 'ic-swords' }));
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
    // 신화는 드래곤 전용 테두리(장비용 frame-mythic은 정사각 · 장비 칸 전용, 관리자팀 12/24)
    const fk = d.rarity === 'mythic' ? 'frame-dragon-mythic' : `frame-${d.rarity === 'starter' ? 'common' : d.rarity}`;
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
    const need = !own ? unlockFragments(d.rarity) : o.stars < GROWTH.maxStars ? GROWTH.starCost[o.stars - 1] : 0;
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
    fitTexts(tile, W - 14); // 긴 이름(새 드래곤 · 일본어 10자)이 칸 밖으로 안 나가게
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
      if (this.picking) {
        // 출격 변경 고르기 모드: 보유 드래곤이면 바로 출격
        if (!own) return void toast(this, '보유하지 않은 드래곤이에요', COLOR.danger);
        Progress.select(id);
        this.picking = false;
        this.viewing = id;
        return this.refresh();
      }
      this.openDetail(id);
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

  private openDetail(id: DragonId): void {
    this.viewing = id;
    this.detailOpen = true;
    this.statsOpen = false;
    this.refresh();
  }

  private closeDetail(): void {
    this.detailOpen = false;
    // 목록의 "선택" 띠는 출격 드래곤에 — 마지막으로 본(미보유일 수도 있는) 드래곤에 남지 않게(2026-12-21 점검)
    this.viewing = Progress.load().selectedDragonId;
    this.clearPop();
    this.refresh();
  }

  private clearPop(): void {
    this.hideTip();
    this.pop.forEach((o) => o.destroy());
    this.pop = [];
  }

  private hideTip(): void {
    this.tip.forEach((o) => o.destroy());
    this.tip = [];
  }

  /** 팝업 층 오브젝트(목록 위 · 하위 팝업(modal 900)·강화 연출(2000) 아래) */
  private P<T extends Phaser.GameObjects.GameObject>(o: T): T {
    this.pop.push(o);
    (o as unknown as { setDepth?: (d: number) => void }).setDepth?.(POP_DEPTH);
    return o;
  }

  private PB(b: KitButton): KitButton {
    this.P(b.root);
    return b;
  }

  /** 스킬 칸 설명 말풍선 */
  private showTip(x: number, y: number, title: string, body: string): void {
    this.hideTip();
    const t1 = text(this, 0, 0, title, 17, COLOR.gold, true, true).setOrigin(0.5, 0);
    const t2 = text(this, 0, 0, body, 15, COLOR.text, true).setOrigin(0.5, 0).setWordWrapWidth(400).setAlign('center');
    const w = Math.max(t1.width, t2.width) + 36;
    const h = t1.height + t2.height + 30;
    const bx = Phaser.Math.Clamp(x, 40 + w / 2, 680 - w / 2);
    const top = y - h - 14;
    const g = this.add.graphics();
    g.fillStyle(0x140d08, 0.96).fillRoundedRect(bx - w / 2, top, w, h, 14);
    g.lineStyle(2, 0x6b5640, 1).strokeRoundedRect(bx - w / 2, top, w, h, 14); // 말풍선은 어두운 테두리(금테는 화면당 1곳)
    g.fillStyle(0x140d08, 0.96).fillTriangle(x - 10, top + h - 1, x + 10, top + h - 1, x, top + h + 12);
    t1.setPosition(bx, top + 10);
    t2.setPosition(bx, top + 16 + t1.height);
    g.setDepth(POP_DEPTH + 5);
    t1.setDepth(POP_DEPTH + 6);
    t2.setDepth(POP_DEPTH + 6);
    this.tip.push(g, t1, t2);
  }

  /** 해금 목록 이름: 키워드는 노란 밑줄, 숫자는 주황(글자 색만) */
  private richName(x: number, y: number, s: string, size: number, dim: boolean): number {
    const full = tr(s);
    const parts = full.split(/([+\-×]?\d+(?:\.\d+)?%?)/).filter((v) => v !== '');
    let cx = x;
    for (const part of parts) {
      const isNum = /\d/.test(part);
      const color = dim ? COLOR.textSub : isNum ? 0xff9f43 : 0xffd54f;
      const t = this.P(text(this, cx, y, part, size, color, true, true).setOrigin(0, 0.5));
      if (!isNum && !dim && part.trim()) {
        const g = this.P(this.add.graphics());
        g.fillStyle(0xffd54f, 0.85).fillRect(cx, y + size / 2 + 1, t.width, 2);
      }
      cx += t.width;
    }
    return cx;
  }

  /** 드래곤 상세 팝업(경쟁작 참고 구조, 우리 돌 재질): 초상이 판 위로 반쯤 · X · 큰 칸 2 · 스킬 칸 3 · UI v2 블록 · 재료 · 버튼 */
  private drawPopup(): void {
    this.clearPop();
    const p = Progress.load();
    const d = DRAGONS[this.viewing];
    const o = p.dragons[d.id];
    const rc = RARITY_COLOR[d.rarity];
    const top = POP_TOP;
    const H = POP_H;
    const T = (x: number, y: number, s: string, size: number, color: number = COLOR.text, ox = 0, outline = true) =>
      this.P(text(this, x, y, s, size, color, true, outline).setOrigin(ox, 0.5));

    // 바깥(어둡게)을 누르면 닫힘, 판 안은 막음
    this.P(this.add.rectangle(360, 640, 720, 2600, 0x10131f, 0.74)).setInteractive().on('pointerdown', () => this.closeDetail());
    const panel = this.P(matPlate(this, 360, top + H / 2, 680, H, 'stone'));
    panel.setInteractive(new Phaser.Geom.Rectangle(-340, -H / 2, 680, H), Phaser.Geom.Rectangle.Contains).on('pointerdown', () => this.hideTip());
    // 초상(판 위로 반쯤) + 받침 빛
    const halo = this.P(this.add.circle(360, top + 6, 92, tint(rc, -40), 0.95).setStrokeStyle(5, rc, 1));
    void halo;
    const img = this.P(this.add.image(360, top + 2, `portrait-${d.id}`).setDisplaySize(176, 176));
    if (!o.unlocked) img.setTint(0x666666);
    // X · ◀ ▶(옆 드래곤)
    this.P(button(this, 640, top + 40, 64, 64, '✕', () => this.closeDetail(), { kind: 'secondary', size: TYPE.heading }).root);
    const list = displayDragons();
    const at = list.indexOf(d.id);
    const go = (k: number) => {
      const n = list[(at + k + list.length) % list.length];
      this.viewing = n;
      this.page = Math.floor(list.indexOf(n) / PER_PAGE);
      this.refresh();
    };
    this.P(button(this, 186, top + 40, 64, 64, '◀', () => go(-1), { kind: 'secondary', size: TYPE.heading }).root);
    this.P(button(this, 534, top + 40, 64, 64, '▶', () => go(1), { kind: 'secondary', size: TYPE.heading }).root);

    // 이름 + 별·속성·등급
    T(360, top + 112, d.name, TYPE.heading, COLOR.text, 0.5);
    const chips: [string, number][] = [[ELEMENT_LABEL[d.element], ELEMENT_CHIP[d.element] ?? 0xffb74d], [RARITY_LABEL[d.rarity], rc]];
    const stars = text(this, 0, 0, `${'★'.repeat(o.stars)}${'☆'.repeat(GROWTH.maxStars - o.stars)}`, 20, COLOR.gold, true, true).setOrigin(0, 0.5);
    const chipW = chips.map(([l]) => text(this, 0, 0, l, 15, 0xffffff, true, true));
    const widths = chipW.map((t) => t.width + 22);
    chipW.forEach((t) => t.destroy());
    const total = stars.width + 12 + widths.reduce((a, b) => a + b + 8, 0);
    let cx = 360 - total / 2;
    stars.setPosition(cx, top + 150);
    this.P(stars);
    cx += stars.width + 12;
    chips.forEach(([label, col], i) => {
      const w = widths[i];
      const g = this.P(this.add.graphics());
      g.fillStyle(0x140d08, 0.85).fillRoundedRect(cx, top + 137, w, 26, 13);
      g.lineStyle(2, col, 1).strokeRoundedRect(cx, top + 137, w, 26, 13);
      T(cx + w / 2, top + 150, label, 15, col, 0.5);
      cx += w + 8;
    });

    // 큰 칸 2개: [전투력] [역할 배지 + 역할]
    const lo = loadout(p, d.id);
    const canLv = o.unlocked && o.level < GROWTH.maxLevel;
    const nx = canLv ? this.nextLoadout(p, d.id, 'level') : null;
    const box = (x: number, y: number, w: number, h: number, col = 0x1c1410) => {
      const g = this.P(this.add.graphics());
      g.fillStyle(col, 0.9).fillRoundedRect(x - w / 2, y - h / 2, w, h, 14);
      g.lineStyle(2, 0x6b5640, 1).strokeRoundedRect(x - w / 2, y - h / 2, w, h, 14);
      return g;
    };
    const by0 = top + 214;
    box(200, by0, 300, 74);
    T(200, by0 - 18, '전투력', 14, COLOR.textSub, 0.5, false);
    T(200, by0 + 12, shownPower(lo.cp), TYPE.heading, COLOR.gold, 0.5);
    box(520, by0, 300, 74);
    const tags = dragonTags(d.id);
    let rx = 520 - 130;
    tags.forEach((tg) => {
      if (this.textures.exists(ROLE_ICON[tg])) this.P(this.add.image(rx + 14, by0, ROLE_ICON[tg]).setDisplaySize(30, 30));
      rx += 34;
    });
    const roleT = T(rx + 4, by0, d.role, 16, COLOR.text, 0);
    // 긴 역할 문구(영어·일본어 등)는 칸 안에서 두 줄 → 그래도 넘치면 줄여서 맞춤(2026-12-21 점검: 칸 밖으로 넘쳤음)
    const roleMax = 520 + 140 - (rx + 4);
    if (roleT.width > roleMax) {
      roleT.setFontSize(14).setWordWrapWidth(roleMax).setLineSpacing(-2);
      const k = Math.min(1, roleMax / roleT.width, 64 / roleT.height);
      if (k < 1) roleT.setScale(k);
    }

    // 스킬 칸 3개: 필살기 · 특성 · 다음 특성(잠기면 자물쇠) — 누르면 설명 말풍선
    const sy = top + 300;
    const sg = SIGNATURES[d.id];
    const tmNow = traitMultFor(d.id, o.stars);
    let nextStar = 0;
    for (let s = o.stars + 1; s <= GROWTH.maxStars; s++) if (traitMultFor(d.id, s) !== tmNow) { nextStar = s; break; }
    const skills: { icon: string; title: string; sub: string; body: string; locked: boolean }[] = [
      { icon: sg.icon, title: ULT_NAMES[d.id], sub: '필살기', body: `${ultSummary(d.id)}\n효과:${ultEffectText(d.id)}`, locked: false },
      { icon: '✦', title: '고유 특성', sub: tmNow > 0 ? (tmNow > 1 ? `×${tmNow}` : '활성') : '비활성', body: traitLine(d.id, o.stars), locked: tmNow <= 0 },
      nextStar
        ? { icon: '✦', title: '다음 특성', sub: `★${nextStar}`, body: `★${nextStar}에서: ${traitLine(d.id, nextStar)}`, locked: true }
        : { icon: '✔', title: '다음 특성', sub: '최대', body: traitLine(d.id, o.stars), locked: false },
    ];
    skills.forEach((sk, i) => {
      const x = 146 + i * 214;
      const g = box(x, sy, 200, 82, sk.locked ? 0x221d2a : 0x2a1d14);
      void g;
      if (sk.locked && this.textures.exists('ic-lock')) this.P(this.add.image(x - 70, sy, 'ic-lock').setDisplaySize(30, 30));
      else T(x - 70, sy, sk.icon, 30, COLOR.gold, 0.5, false);
      const tt = T(x - 46, sy - 14, sk.title, 15, sk.locked ? COLOR.textSub : COLOR.text, 0);
      if (tt.width > 136) tt.setFontSize(12);
      T(x - 46, sy + 16, sk.sub, 14, sk.locked ? COLOR.textDim : COLOR.ok, 0, false);
      const hit = this.P(this.add.zone(x, sy, 200, 82)).setInteractive({ useHandCursor: true });
      hit.on('pointerdown', (_p: Phaser.Input.Pointer, _x: number, _y: number, ev: Phaser.Types.Input.EventData) => {
        ev?.stopPropagation?.();
        this.showTip(x, sy - 40, sk.title, sk.body);
      });
    });

    // 능력치 ▶ 다음: 기본 3줄(공격·체력·전투력), 펴면 6줄(2열)
    const pct = (v: number) => `${Math.round(v * 100)}%`;
    type Row = [string, string, (l: typeof lo) => string];
    const R6: Row[] = [
      ['stat-attack', '공격력', (l) => shownPower(l.stats.attack)],
      ['stat-hp', '체력', (l) => shownPower(l.stats.maxHp)],
      ['stat-speed', '이동', (l) => String(Math.round(l.stats.speed))],
      ['stat-crit', '치명', (l) => pct(l.stats.critChance)],
      ['stat-cooldown', '쿨타임', (l) => (cooldownMult(l.stats) < 1 ? `-${pct(1 - cooldownMult(l.stats))}` : '0%')],
      ['stat-skill', '스킬 피해', (l) => (l.stats.skillDamageMult > 1 ? `+${pct(l.stats.skillDamageMult - 1)}` : '0%')],
    ];
    const R3: Row[] = [R6[0], R6[1], ['stat-skill', '전투력', (l) => shownPower(l.cp)]];
    const rows = this.statsOpen ? R6 : R3;
    const st0 = top + 380;
    rows.forEach(([ic, label, f], i) => {
      const two = this.statsOpen;
      const x = two ? (i < 3 ? 46 : 372) : 120;
      const y = st0 + (i % 3) * 30;
      if (label === '전투력') T(x + 13, y, '⚔', 20, COLOR.gold, 0.5, false);
      else if (this.textures.exists(ic)) this.P(this.add.image(x + 13, y, ic).setDisplaySize(26, 26));
      const l = T(x + 32, y, label, 15, COLOR.textSub, 0, false);
      const now = T(x + 40 + Math.max(58, l.width), y, f(lo), 16, COLOR.text, 0);
      const nv = nx ? f(nx) : null;
      if (nv && nv !== f(lo)) {
        const ax = now.x + now.width + 16;
        this.P(this.add.image(ax, y, 'ui-fire-arrow').setDisplaySize(22, 16));
        T(ax + 14, y, nv, 16, COLOR.ok, 0);
      }
    });
    this.PB(button(this, 612, st0 + 30, 110, 44, this.statsOpen ? '접기 ▲' : '펴기 ▼', () => {
      this.statsOpen = !this.statsOpen;
      this.drawPopup();
    }, { kind: 'secondary', size: 14 }));

    // ✔/▶/🔒 해금 목록 4줄 + 전체 보기 · 기본 공격
    const ms = this.milestones(d.id);
    const ni = ms.findIndex((m) => m.lv > o.level);
    const start = Math.max(0, Math.min((ni < 0 ? ms.length : ni) - 1, ms.length - 4));
    const ml0 = top + 486;
    ms.slice(start, start + 4).forEach((m, k) => {
      const y = ml0 + k * 30;
      const open = o.level >= m.lv;
      const isNext = o.unlocked && start + k === ni;
      if (this.textures.exists('ui-row-plate')) {
        const pl = this.P(this.add.nineslice(250, y, 'ui-row-plate', undefined, 512, 132, 40, 40, 30, 30).setScale(0.22));
        pl.setSize(420 / 0.22, 132).setTint(open ? 0x3f6e48 : isNext ? 0x8a6a1e : 0x3a3846).setAlpha(open || isNext ? 1 : 0.85);
      }
      const ic = open ? 'ic-check' : isNext ? 'ui-fire-arrow' : 'ic-lock';
      if (this.textures.exists(ic)) this.P(this.add.image(62, y, ic).setDisplaySize(ic === 'ui-fire-arrow' ? 24 : 20, ic === 'ui-fire-arrow' ? 18 : 20));
      const lt = T(82, y, `Lv.${m.lv}`, 14, open || isNext ? COLOR.text : COLOR.textSub, 0);
      const end = this.richName(lt.x + lt.width + 10, y, m.name, 14, !(open || isNext));
      if (isNext) T(end + 8, y, `(${m.lv - o.level}레벨 남음)`, 13, 0xffd9a8, 0);
    });
    this.PB(button(this, 578, ml0 + 14, 170, 44, '전체 보기', () => this.permPopup(), { kind: 'secondary', size: 14 }));
    this.PB(button(this, 578, ml0 + 66, 170, 44, `기본 공격 ${d.basic.icon}`, () => this.basicPopup(), { kind: 'secondary', size: 14 }));

    const bt = top + H - 66; // 큰 버튼 줄
    if (o.unlocked) {
      // 자물쇠 줄 · 레벨업 보상 띠
      const next = ni >= 0 ? ms[ni] : null;
      if (next) {
        const lt = T(372, top + 618, `Lv.${next.lv}에서 열림: ${next.name}  ${next.lv - o.level}레벨 남음`, 15, COLOR.gold, 0.5);
        if (this.textures.exists('ic-lock')) this.P(this.add.image(lt.x - lt.width / 2 - 16, top + 618, 'ic-lock').setDisplaySize(20, 20));
      }
      if (nx) {
        box(360, top + 656, 620, 36, 0x1d3324);
        const da = shownValue(nx.stats.attack) - shownValue(lo.stats.attack);
        const dc = shownValue(nx.cp) - shownValue(lo.cp);
        T(360, top + 656, `레벨업: 공격력 +${da.toLocaleString('en-US')}  전투력 +${dc.toLocaleString('en-US')}`, 15, COLOR.ok, 0.5);
      }
      // 재료 2칸(카드 · 골드)
      const lvMax = o.level >= GROWTH.maxLevel;
      const lvGold = GROWTH.levelCost(o.level);
      const lvCards = GROWTH.cardCost(o.level);
      const mat = (x: number, icon: string, label: string, ok: boolean) => {
        box(x, top + 706, 200, 46);
        if (this.textures.exists(icon)) this.P(this.add.image(x - 72, top + 706, icon).setDisplaySize(32, 32));
        T(x - 48, top + 706, label, 16, ok ? COLOR.text : COLOR.danger, 0);
      };
      if (!lvMax) {
        mat(146, 'ui-card', `${o.cards}/${lvCards}`, o.cards >= lvCards);
        mat(360, 'ui-gold', `${lvGold.toLocaleString()}G`, p.gold >= lvGold);
      } else T(250, top + 706, `영구 Lv.${GROWTH.maxLevel} 달성`, 16, COLOR.gold, 0.5);
      T(574, top + 706, `영구 Lv.${o.level}/${GROWTH.maxLevel}`, 15, COLOR.textSub, 0.5, false);
      const lvBtn = this.PB(button(this, 170, bt, 260, 84, lvMax ? '레벨 MAX' : '레벨업', () => this.grow('level'), { kind: 'growth', size: TYPE.heading }));
      lvBtn.setEnabled(!lvMax && o.cards >= lvCards && p.gold >= lvGold);
      if (o.stars >= GROWTH.maxStars) {
        const rate = UNIVERSAL.rate[econRarity(d.rarity)];
        const b = this.PB(button(this, 420, bt, 220, 84, '범용 조각 교환', () => this.grow('universal'), { kind: 'secondary', size: TYPE.caption, sub: `조각 ${o.fragments} (${rate}:1)` }));
        b.setEnabled(o.fragments >= rate);
      } else {
        const need = GROWTH.starCost[o.stars - 1];
        const uni = Math.min(Math.max(0, need - o.fragments), p.universalFragments, universalLimit(d.id, need));
        const t1 = traitMultFor(d.id, o.stars + 1);
        const trait = t1 !== tmNow ? (tmNow <= 0 ? ' · 특성 열림' : ' · 특성 강화') : '';
        const b = this.PB(button(this, 420, bt, 220, 84, `승급 ★${o.stars} ▶ ★${o.stars + 1}`, () => this.grow('star'), { kind: 'secondary', size: TYPE.caption, sub: `조각 ${o.fragments}/${need}${uni > 0 ? ` +범용 ${uni}` : ''}${trait}` }));
        b.setEnabled(o.fragments + uni >= need);
      }
      const sel = p.selectedDragonId === d.id;
      const selBtn = this.PB(button(this, 600, bt, 130, 84, sel ? '출격 중' : '출격', () => {
        Progress.select(d.id);
        this.refresh();
      }, { kind: 'secondary', size: TYPE.caption })); // 큰 주 버튼은 [레벨업] 하나(디자인 가이드 12/21)
      selBtn.setEnabled(!sel);
    } else {
      // 미보유: 버튼 자리에 "정수로 해금"(제작자 2026-11-25: 중복 정수는 얻는 순간 조각으로)
      const dupFrag = dupFragments(d.rarity);
      T(360, top + 640, `${d.short} 정수를 얻으면 해금, 그다음은 조각 ${dupFrag}개가 돼요`, 15, COLOR.textSub, 0.5, false);
      const cost = unlockFragments(d.rarity);
      box(360, top + 700, 300, 46);
      if (this.textures.exists('ui-fragment')) this.P(this.add.image(260, top + 700, 'ui-fragment').setDisplaySize(32, 32));
      T(284, top + 700, `조각 ${o.fragments}/${cost}`, 17, o.fragments >= cost ? COLOR.ok : COLOR.text, 0);
      const b = this.PB(button(this, 360, bt, 440, 84, '정수로 해금', () => this.grow('essence'), { kind: 'magic', size: TYPE.heading }));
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
