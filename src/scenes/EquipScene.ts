import Phaser from 'phaser';
import { DRAGONS, RARITY_COLOR, RARITY_LABEL } from '../data/dragons';
import { RARITIES } from '../data/economy';
import { EQUIP_BASE, EQUIP_BONUS, EQUIP_RARITIES, EQUIP_RARITY_LABEL, EQUIP_RULES, equipAuraRarity, equipBonus, equipDef, equipRarity, EXTRA_STAT_LABEL, isMythic, itemValues, MYTHIC_COLOR, MYTHIC_SPECIAL, nextEquipRarity, sellNeedsConfirm, sellPrice, SLOT_LABEL, SLOTS, type EquipRarity, type Slot } from '../data/equipment';
import { mythicSlot } from '../ui/mythicFrame';
import { bulkSellList, canSell, fuseCandidates, isEquipped, Progress, type EquipmentItem, type PlayerProgress } from '../systems/Progress';
import type { Rarity } from '../data/economy';
import { loadout } from '../systems/Loadout';
import { ART_FILES, equipIcon, itemIcon, preloadArt } from '../ui/art';
import { badge, button, modal, slot as slotBox, text, type KitButton, glyph } from '../ui/kit';
import { altar, plate, tabs } from '../ui/kit2';
import { matPlate } from '../ui/material';
import { popWord, screenFrame, toast, type ScreenFrame } from '../ui/screen';
import { COLOR, TYPE } from '../ui/theme';
import { SKINS, skinDef, type SkinKind } from '../data/skins';
import { isHiddenPassSkin } from '../data/passDeco';
import { makePassDecoPlaceholders, preloadPassDeco } from '../ui/profileDeco';
import { equipSkin } from '../systems/Skins';
import { capeKey, makeSkinTextures, skinIconKey, trailKeyIf } from '../ui/skinArt';
import { CASH_SHOP, purchases } from '../systems/Purchases';
import { PLATFORM } from '../platform';
import { devMode } from '../ui/widgets';
import { shownPower } from '../data/shown';
import { itemGain } from '../systems/Loadout';
import { preloadUi2, upgradeFx } from '../ui/upgradeFx';
import { upgradeStage } from '../ui/upgradeStage';
import { tr } from '../i18n';
import { preloadDungeonArt } from '../ui/dungeonUi';

/** 장비 등급 색·이름(신화 = 진홍, 저장 rarity는 legendary + uid 'm') */
const RC = (r: EquipRarity): number => (r === 'mythic' ? MYTHIC_COLOR.from : RARITY_COLOR[r]);
const RL = (r: EquipRarity): string => EQUIP_RARITY_LABEL[r];

/** v2 P4: 부위별 첫 능력치 아이콘(드래곤 상세와 같은 그림) */
const SLOT_STAT_ICON: Record<Slot, string> = { weapon: 'stat-attack', armor: 'stat-hp', necklace: 'stat-skill', ring: 'stat-crit' };

const PAGE = 15; // 보유 목록 한 쪽(5 × 3 — 목록+상세 팝업 반영안 12/21: 아래 고른 장비 판을 팝업으로 옮겨 한 줄 늘림)
/** 장비 상세 팝업: 판 윗변 y · 높이 · 깊이(판매 확인 modal 900, 강화 연출 2000보다 아래) */
const POP_TOP = 330;
const POP_H = 650;
const POP_DEPTH = 800;

/**
 * 장비 4슬롯(강화·잠금·합성) — 6단계 v1.2 8장. (장착형 특수 스킬은 v1.2 시스템 개편에서 연구소 룬으로 옮김)
 * 8단계 v2.0 C: 시안 형식(제단 위 출격 드래곤 + 양옆 장착 슬롯 · 능력치 줄 · 탭 · 보유 장비 격자 · 고른 장비 판). 규칙·저장은 그대로.
 */
export class EquipScene extends Phaser.Scene {
  private slot: Slot = 'weapon';
  private selected: string | null = null;
  private page = 0;
  private sort: 'rarity' | 'level' | 'recent' = 'rarity';
  private layer: Phaser.GameObjects.GameObject[] = [];
  private frame!: ScreenFrame;
  /** 장비 / 스킨(2026-11-23 밤: 장비 메뉴에 스킨 추가) */
  private tab: 'equip' | 'skin' = 'equip';
  /** 장비 상세 팝업(목록+상세 팝업 반영안 12/21) */
  private popOpen = false;
  /** 장비 강화 무대(반영안 4절): 팝업의 [강화]로 들어옴 */
  private stageOpen = false;
  private stageHero: Phaser.GameObjects.GameObject | null = null;
  private pop: Phaser.GameObjects.GameObject[] = [];

  constructor() {
    super('equip');
  }

  onPlatformBack(): boolean {
    if (this.stageOpen) ((this.stageOpen = false), this.refresh());
    else if (this.popOpen) this.closeItem();
    else this.scene.start('lobby');
    return true;
  }

  private closeItem(): void {
    this.popOpen = false;
    this.stageOpen = false;
    this.refresh();
  }

  preload(): void {
    preloadArt(this);
    preloadPassDeco(this); // 별빛 꼬리(신화 강림 패스) 그림 — 그림이 저장소에 들어온 뒤 · 개발 중에만
    // 스킨 미리 보기의 출격 드래곤 전투 그림(top-*는 메뉴에서 미리 읽지 않음, 1.0.5 메모리)
    const top = `top-${Progress.load().selectedDragonId}`;
    if (ART_FILES[top] && !this.textures.exists(top)) this.load.image(top, `art/${ART_FILES[top]}`);
    preloadUi2(this);
    preloadDungeonArt(this, ['dg-forge-bg', 'dg-anvil']); // 강화 무대(대장간 배경·모루)
  }

  create(): void {
    this.layer = [];
    this.popOpen = false;
    this.stageOpen = false;
    this.pop = [];
    this.frame = screenFrame(this, { title: '장비', nav: 'equip' });
    this.input.keyboard?.on('keydown-ESC', () => this.onPlatformBack());
    this.refresh();
  }

  private orbit: Phaser.Time.TimerEvent | null = null;

  private refresh(): void {
    this.orbit?.remove();
    this.orbit = null;
    this.layer.forEach((o) => o.destroy());
    this.layer = [];
    this.pop.forEach((o) => o.destroy());
    this.pop = [];
    const p = Progress.load();
    this.frame.refresh();
    // v1.2(2026-11-21): 특수 스킬 탭은 연구소 "룬"으로 옮김. 2026-11-23 밤: 스킨 탭 추가(망토·발자국)
    const keys = ['equip', 'skin'] as const;
    this.A(tabs(this, 250, ['장비', '스킨'], keys.indexOf(this.tab), (i) => {
      if (keys[i] === this.tab) return;
      this.tab = keys[i];
      this.popOpen = false;
      this.stageOpen = false;
      this.refresh();
    }));
    if (this.tab === 'skin') this.drawSkins(p);
    else this.drawEquip(p);
  }

  private A<T extends Phaser.GameObjects.GameObject>(o: T): T {
    this.layer.push(o);
    return o;
  }

  private B(b: KitButton): KitButton {
    this.layer.push(b.root);
    return b;
  }

  private statText(it: EquipmentItem): string {
    return this.statParts(it).join('');
  }

  /** 1.1.3: [첫 능력치 "공격력 +4%", 나머지 " · 흡혈 2%"] — 실제 오른 양 "+5"를 첫 능력치 바로 옆에 붙이려고 나눔 */
  private statParts(it: EquipmentItem): [string, string] {
    const slot = equipDef(it.itemId)!.slot;
    const B = EQUIP_BASE[slot];
    const v = itemValues(it.itemId, equipRarity(it), it.level);
    const bonus = equipBonus(slot, equipRarity(it));
    // 능력치 사이 구분은 가운데 점 대신 띄어쓰기(기획팀 문구 규칙 2026-12-18)
    const extra = bonus > 0 ? `   ${EQUIP_BONUS[slot].name} ${bonus}${EQUIP_BONUS[slot].unit}` : '';
    // (신화 전용 특수능력은 팝업에서 따로 한 줄 — mythicLine)
    // 1.1.3 특화형: 붙는 능력치 한 줄(장비 카드)
    const sp = v.extra ? `   ${EXTRA_STAT_LABEL[v.extra.stat]} +${v.extra.value}%` : '';
    return [`${B.a} +${v.a}${B.unitA}`, `${B.b ? `   ${B.b} ${v.b}${B.unitB}` : ''}${sp}${extra}`];
  }

  /** 등급 오라: 드래곤 뒤에서 천천히 돌며 숨 쉬는 빛 */
  private drawAura(r: Exclude<EquipRarity, 'common'>): void {
    const color = RC(r);
    const art = `aura-equip-${r}`;
    if (this.textures.exists(art)) {
      const im = this.A(this.add.image(360, 420, art).setDisplaySize(360, 360).setDepth(1).setAlpha(0.95));
      this.tweens.add({ targets: im, angle: 360, duration: 24000, repeat: -1 });
      this.tweens.add({ targets: im, alpha: 0.7, duration: 1400, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
      return;
    }
    // 임시: 둥근 빛 + 빛줄기(fx-unlock-rays)를 등급 색으로
    const glow = this.A(this.add.circle(360, 420, 150, color, 0.18).setDepth(1));
    this.tweens.add({ targets: glow, scale: 1.12, alpha: 0.08, duration: 1400, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    if (this.textures.exists('fx-unlock-rays')) {
      const rays = this.A(this.add.image(360, 420, 'fx-unlock-rays').setDisplaySize(r === 'legendary' || r === 'mythic' ? 380 : 330, r === 'legendary' || r === 'mythic' ? 380 : 330).setDepth(1).setTint(color).setAlpha(r === 'rare' ? 0.45 : 0.65).setBlendMode(Phaser.BlendModes.ADD));
      this.tweens.add({ targets: rays, angle: 360, duration: 30000, repeat: -1 });
    }
  }

  /** 낀 장비 아이콘이 드래곤 둘레를 타원으로 돎(앞쪽일 때 드래곤 앞, 뒤쪽일 때 뒤) */
  private drawOrbit(worn: { slot: Slot; rarity: EquipRarity }[]): void {
    if (!worn.length) return;
    const items = worn.map(({ slot, rarity }) => {
      const orb = `equip-orb-${rarity}`;
      const back = this.textures.exists(orb)
        ? this.A(this.add.image(0, 0, orb).setDisplaySize(74, 74))
        : this.A(this.add.circle(0, 0, 30, RC(rarity), 0.35).setStrokeStyle(3, RC(rarity), 0.95));
      const icon = this.A(this.add.image(0, 0, equipIcon(slot, rarity)).setDisplaySize(52, 52));
      return { back, icon };
    });
    let t = 0;
    const place = () => {
      items.forEach(({ back, icon }, i) => {
        const a = t / 2400 + (i / items.length) * Math.PI * 2;
        const x = 360 + Math.cos(a) * 168;
        const y = 440 + Math.sin(a) * 52;
        const front = Math.sin(a) > 0;
        const k = 0.82 + 0.18 * (Math.sin(a) + 1) / 2; // 앞쪽일수록 크게
        back.setPosition(x, y).setDepth(front ? 3 : 0.5);
        if (back instanceof Phaser.GameObjects.Image) back.setDisplaySize(74 * k, 74 * k);
        else back.setScale(k);
        icon.setPosition(x, y).setDepth(front ? 3.1 : 0.6).setDisplaySize(52 * k, 52 * k).setAlpha(front ? 1 : 0.8);
      });
    };
    place();
    this.orbit = this.time.addEvent({ delay: 16, loop: true, callback: () => {
      t += 16;
      place();
    } });
  }

  // ───────── 장비 ─────────
  private drawEquip(p: PlayerProgress): void {
    const A = this.A.bind(this);
    const lo = loadout(p);
    const d = DRAGONS[p.selectedDragonId];

    // 제단 위 출격 드래곤 + 양옆 장착 슬롯(누르면 그 슬롯 목록)
    this.layer.push(...altar(this, 360, 512, 300));
    // 장비 보이기(제작자 결정 2026-11-24): 몸에 그리지 않고 ① 4부위 모두 낀 등급 오라(드래곤 뒤) ② 낀 장비 아이콘이 둘레를 돎.
    // 그림 aura-equip-<등급>·equip-orb-<등급>이 있으면 그것을, 없으면 빛줄기 그림을 등급 색으로 물들인 임시 연출(요청서 docs/ART_REQUEST_8.md)
    const wornItems = SLOTS.map((s) => p.equipment.items.find((x) => x.uid === p.equipment.equipped[s]) ?? null);
    const aura = equipAuraRarity(wornItems.map((it) => (it ? equipRarity(it) : null)));
    if (aura) this.drawAura(aura);
    const hero = A(this.add.image(360, 418, `portrait-${d.id}`).setDisplaySize(230, 230).setDepth(2));
    this.tweens.add({ targets: hero, y: 410, duration: 1600, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    this.drawOrbit(SLOTS.flatMap((s, i) => (wornItems[i] ? [{ slot: s, rarity: equipRarity(wornItems[i]!) }] : [])));
    SLOTS.forEach((s, i) => {
      const x = i < 2 ? 98 : 622;
      const y = 382 + (i % 2) * 150;
      const uid = p.equipment.equipped[s];
      const it = p.equipment.items.find((x2) => x2.uid === uid);
      const on = this.slot === s;
      if (on) A(this.add.rectangle(x, y, 132, 132, COLOR.cta, 0.9).setStrokeStyle(4, COLOR.outline));
      const box = A(slotBox(this, x, y, 116, { icon: it ? itemIcon(it.itemId, s, equipRarity(it)) : undefined, rarity: it ? RC(equipRarity(it)) : undefined }));
      if (it && isMythic(it)) mythicSlot(this, box, 116);
      A(text(this, x, y - 76, SLOT_LABEL[s], TYPE.tiny, on ? COLOR.gold : COLOR.textSub, true, true).setOrigin(0.5));
      if (it) box.add(text(this, 0, 44, `Lv.${it.level}`, TYPE.tiny, COLOR.text, true, true).setOrigin(0.5));
      if (it && it.level < EQUIP_RULES.maxLevel && p.gold >= EQUIP_RULES.upgradeCost(it.level)) box.add(text(this, 44, -42, '▲', 24, COLOR.ok, true, true).setOrigin(0.5));
      box.setInteractive({ useHandCursor: true }).on('pointerdown', () => {
        this.slot = s;
        this.page = 0;
        this.selected = uid ?? null;
        this.refresh();
      });
    });

    // 능력치 줄(장비·특수 스킬·연구소까지 들어간 실제 출격 값)
    const st = A(matPlate(this, 360, 624, 664, 64, 'stone')); // 1.1.0 돌 재질
    const stats: [string, string, string][] = [
      ['ic-swords', '공격력', shownPower(lo.stats.attack)], // 1.1.3 표기 ×10
      ['ic-heart', '최대 HP', shownPower(lo.stats.maxHp)],
      ['ic-shield', '피해 감소', `${Math.round((1 - lo.stats.damageTaken) * 100)}%`],
    ];
    stats.forEach(([ic, l, v], i) => {
      const x = -220 + i * 220;
      if (this.textures.exists(ic)) st.add(this.add.image(x - 64, 0, ic).setDisplaySize(44, 44));
      st.add(text(this, x - 34, -13, l, 15, COLOR.textSub, true).setOrigin(0, 0.5));
      st.add(text(this, x - 34, 12, v, TYPE.caption, COLOR.text, true, true).setOrigin(0, 0.5));
    });

    // 보유 목록(고른 슬롯). 정렬: 등급순 · 레벨순 · 획득순(최근 먼저) — 2026-11-21 기획서 6장
    const order = (u: string) => Number(u.replace(/\D/g, '')) || 0;
    const byRarity = (a: EquipmentItem, b: EquipmentItem) => EQUIP_RARITIES.indexOf(equipRarity(b)) - EQUIP_RARITIES.indexOf(equipRarity(a));
    const list = p.equipment.items
      .filter((it) => equipDef(it.itemId)!.slot === this.slot)
      .sort((a, b) =>
        this.sort === 'level' ? b.level - a.level || byRarity(a, b) || order(b.uid) - order(a.uid) :
        this.sort === 'recent' ? order(b.uid) - order(a.uid) :
        byRarity(a, b) || b.level - a.level || order(b.uid) - order(a.uid));
    const SORT_LABEL = { rarity: '등급순', level: '레벨순', recent: '획득순' } as const;
    this.B(button(this, 466, 680, 132, 42, `정렬: ${SORT_LABEL[this.sort]}`, () => {
      this.sort = this.sort === 'rarity' ? 'level' : this.sort === 'level' ? 'recent' : 'rarity';
      this.page = 0;
      this.refresh();
    }, { kind: 'secondary', size: 15 }));
    const pages = Math.max(1, Math.ceil(list.length / PAGE));
    this.page = Math.min(this.page, pages - 1);
    A(text(this, 30, 680, `${SLOT_LABEL[this.slot]} ${list.length}개`, TYPE.tiny, COLOR.textSub, true, true).setOrigin(0, 0.5));
    // 1.0.9 장비 판매: 일반·희귀 한꺼번에(잠금·장착 제외, 모든 부위)
    this.B(button(this, 318, 680, 150, 42, '일반·희귀 팔기', () => this.openBulkSell(), { kind: 'secondary', size: 15 }));
    if (pages > 1) {
      const prev = this.B(button(this, 576, 680, 56, 42, '◀', () => (this.page--, this.refresh()), { kind: 'secondary', size: TYPE.tiny }));
      const next = this.B(button(this, 660, 680, 56, 42, '▶', () => (this.page++, this.refresh()), { kind: 'secondary', size: TYPE.tiny }));
      prev.setEnabled(this.page > 0);
      next.setEnabled(this.page < pages - 1);
      A(text(this, 618, 650, `${this.page + 1}/${pages}`, 15, COLOR.textSub, true).setOrigin(0.5));
    }
    list.slice(this.page * PAGE, this.page * PAGE + PAGE).forEach((it, i) => {
      const x = 96 + (i % 5) * 132;
      const y = 762 + Math.floor(i / 5) * 124;
      const sel = this.selected === it.uid;
      if (sel) A(this.add.rectangle(x, y, 122, 122, COLOR.cta, 0.95).setStrokeStyle(4, COLOR.outline));
      const box = A(slotBox(this, x, y, 106, { icon: itemIcon(it.itemId, this.slot, equipRarity(it)), rarity: RC(equipRarity(it)) }));
      if (isMythic(it)) mythicSlot(this, box, 106);
      box.add(text(this, 0, 40, `Lv.${it.level}`, 15, COLOR.text, true, true).setOrigin(0.5));
      if (isEquipped(p, it.uid)) box.add(badge(this, -30, -40, '장착', COLOR.teal));
      if (it.locked) box.add(glyph(this, 38, -38, 'ic-lock', 24));
      // 지금 골드로 강화할 수 있는 장비에만 초록 화살표(자원이 부족하면 표시하지 않음)
      else if (it.level < EQUIP_RULES.maxLevel && p.gold >= EQUIP_RULES.upgradeCost(it.level)) box.add(text(this, 38, -36, '▲', 22, COLOR.ok, true, true).setOrigin(0.5));
      box.setInteractive({ useHandCursor: true }).on('pointerdown', () => {
        this.selected = it.uid;
        this.popOpen = true;
        this.refresh();
      });
    });
    // 빈 슬롯 문구(조사를 슬롯마다 맞춤 — '발톱 장식이', 영어 사전에 문장째 있음, 2026-11-26)
    const EMPTY: Record<Slot, string> = { weapon: '발톱 장식이 없어요', armor: '비늘 갑주가 없어요', necklace: '목걸이가 없어요', ring: '반지가 없어요' };
    if (list.length === 0) A(text(this, 360, 820, EMPTY[this.slot], TYPE.caption, COLOR.textDim, true).setOrigin(0.5).setAlign('center'));

    // 고른 장비 → 상세 팝업(목록+상세 팝업 반영안 12/21: 아래 판을 없애고 팝업으로)
    const it = p.equipment.items.find((x) => x.uid === this.selected && equipDef(x.itemId)!.slot === this.slot);
    if (!it) this.popOpen = this.stageOpen = false;
    else if (this.stageOpen) this.drawStage(p, it);
    else if (this.popOpen) this.drawItemPopup(p, it);
  }

  /** 팝업 층 오브젝트 */
  private P<T extends Phaser.GameObjects.GameObject>(o: T, dz = 0): T {
    this.pop.push(o);
    (o as unknown as { setDepth?: (d: number) => void }).setDepth?.(POP_DEPTH + dz);
    return o;
  }

  private PB(b: KitButton): KitButton {
    this.P(b.root, 2);
    return b;
  }

  /** 장비 상세 팝업: 장비 그림(판 위로 반쯤) · 이름·등급 · 큰 칸 2(주 능력치 · 부위) · v2 비교 블록 · 골드 + [강화] · [장착/해제][잠금][합성][판매] · X */
  private drawItemPopup(p: PlayerProgress, it: EquipmentItem): void {
    const top = POP_TOP;
    const H = POP_H;
    const cy = top + H / 2;
    this.P(this.add.rectangle(360, 640, 720, 2600, 0x10131f, 0.74)).setInteractive().on('pointerdown', () => this.closeItem());
    const pl = this.P(matPlate(this, 360, cy, 680, H, 'stone'), 1);
    pl.setInteractive(new Phaser.Geom.Rectangle(-340, -H / 2, 680, H), Phaser.Geom.Rectangle.Contains);
    const L = (x: number, y: number, str: string, size: number, color: number, ox = 0.5, outline = true) => {
      const t = text(this, x, y, str, size, color, true, outline).setOrigin(ox, 0.5);
      pl.add(t);
      return t;
    };
    const cell = (x: number, y: number, w: number, h: number, col = 0x1c1410) => {
      const g = this.add.graphics();
      g.fillStyle(col, 0.9).fillRoundedRect(x - w / 2, y - h / 2, w, h, 14);
      g.lineStyle(2, 0x6b5640, 1).strokeRoundedRect(x - w / 2, y - h / 2, w, h, 14);
      pl.add(g);
    };
    const eq = isEquipped(p, it.uid);
    const nextR = nextEquipRarity(it);
    const mats = fuseCandidates(p, it.uid).length;
    const cost = EQUIP_RULES.upgradeCost(it.level);
    const max = it.level >= EQUIP_RULES.maxLevel;
    const rc = RC(equipRarity(it));

    // 장비 그림(판 위로 반쯤) · X
    this.P(this.add.circle(360, top + 4, 84, 0x140d08, 0.95).setStrokeStyle(5, rc, 1), 2);
    const pbox = slotBox(this, 360, top + 4, 132, { icon: itemIcon(it.itemId, this.slot, equipRarity(it)), rarity: rc });
    if (isMythic(it)) mythicSlot(this, pbox, 132);
    this.P(pbox, 3);
    this.PB(button(this, 640, top + 44, 64, 64, '✕', () => this.closeItem(), { kind: 'secondary', size: TYPE.heading }));

    // 이름 + 등급·레벨
    L(0, -H / 2 + 112, equipDef(it.itemId)!.name, TYPE.heading, COLOR.text);
    const chip = `${RL(equipRarity(it))}  Lv.${it.level}/${EQUIP_RULES.maxLevel}`;
    const ct = L(0, -H / 2 + 152, chip, 16, rc);
    const cg = this.add.graphics();
    cg.fillStyle(0x140d08, 0.85).fillRoundedRect(-ct.width / 2 - 14, -H / 2 + 138, ct.width + 28, 28, 14);
    cg.lineStyle(2, rc, 1).strokeRoundedRect(-ct.width / 2 - 14, -H / 2 + 138, ct.width + 28, 28, 14);
    pl.addAt(cg, pl.getIndex(ct));

    // 큰 칸 2개: [주 능력치(+지금 드래곤에게 오른 양)] [부위]
    const gain = itemGain(p, p.selectedDragonId, this.slot, it.uid);
    const gv = gain.attack > 0 ? gain.attack : gain.hp > 0 ? gain.hp : 0;
    const gainText = gv > 0 ? `+${gv.toLocaleString('en-US')}` : gain.cp > 0 ? `전투력 +${gain.cp.toLocaleString('en-US')}` : '';
    const [first, rest] = this.statParts(it);
    const y2 = -H / 2 + 222;
    cell(-165, y2, 310, 86);
    L(-165, y2 - 22, '주 능력치', 14, COLOR.textSub, 0.5, false);
    const ft = L(-165, y2 + 12, first, TYPE.caption, COLOR.gold);
    if (gainText) {
      const gt = L(0, y2 + 12, gainText, 16, COLOR.ok, 0);
      const w = ft.width + 8 + gt.width;
      ft.setOrigin(0, 0.5).setX(-165 - w / 2);
      gt.setX(ft.x + ft.width + 8);
    }
    cell(165, y2, 310, 86);
    L(165, y2 - 22, '부위', 14, COLOR.textSub, 0.5, false);
    const st = SLOT_STAT_ICON[this.slot];
    const sl = L(165, y2 + 12, eq ? `${SLOT_LABEL[this.slot]}  장착 중` : SLOT_LABEL[this.slot], TYPE.caption, eq ? COLOR.ok : COLOR.text);
    if (this.textures.exists(st)) pl.add(this.add.image(165 - sl.width / 2 - 18, y2 + 12, st).setDisplaySize(26, 26));
    // 신화 전용 특수능력(12/21): 추가 능력 줄 오른쪽 끝에 이어서 ✦ 이름(전투에서만, 전투력 밖)
    const myth = isMythic(it) ? `   ✦ ${MYTHIC_SPECIAL[this.slot].name}: ${MYTHIC_SPECIAL[this.slot].text}` : '';
    if (rest.trim() || myth) {
      const rt = L(0, y2 + 66, (rest.trim().replace(/ {3}/g, '   ') + myth).trim(), 15, myth ? MYTHIC_COLOR.to : COLOR.text, 0.5, false);
      if (rt.width > 600) rt.setScale(600 / rt.width);
    }

    // v2 P4 비교 블록: [아이콘] Lv.3 공격력 +4% ▶ Lv.4 +5% · 🔒 Lv.10: +z%(가운데 정렬)
    {
      const B0 = EQUIP_BASE[this.slot];
      const v0 = itemValues(it.itemId, equipRarity(it), it.level).a;
      const yb = -H / 2 + 340;
      cell(0, yb, 620, 52, 0x1d2433);
      const parts: (Phaser.GameObjects.Image | Phaser.GameObjects.Text)[] = [];
      const ic = SLOT_STAT_ICON[this.slot];
      if (this.textures.exists(ic)) parts.push(this.add.image(0, yb, ic).setDisplaySize(22, 22));
      parts.push(text(this, 0, yb, `Lv.${it.level} ${B0.a} +${v0}${B0.unitA}`, 16, COLOR.text, true, true).setOrigin(0, 0.5));
      if (!max) {
        const v1 = itemValues(it.itemId, equipRarity(it), it.level + 1).a;
        if (this.textures.exists('ui-fire-arrow')) parts.push(this.add.image(0, yb, 'ui-fire-arrow').setDisplaySize(24, 18));
        parts.push(text(this, 0, yb, `Lv.${it.level + 1} +${v1}${B0.unitA}`, 16, COLOR.ok, true, true).setOrigin(0, 0.5));
        const vm = itemValues(it.itemId, equipRarity(it), EQUIP_RULES.maxLevel).a;
        if (this.textures.exists('ic-lock')) parts.push(this.add.image(0, yb, 'ic-lock').setDisplaySize(18, 18));
        parts.push(text(this, 0, yb, `Lv.${EQUIP_RULES.maxLevel} +${vm}${B0.unitA}`, 15, COLOR.gold, true, true).setOrigin(0, 0.5));
      }
      const wOf = (o: Phaser.GameObjects.Image | Phaser.GameObjects.Text) => o.displayWidth;
      // 간격: 자물쇠 앞은 넓게(18), 자물쇠와 글자 사이는 좁게(6) — "Lv.10"이 아이콘에 붙어 보이지 않게(기획팀 12/21)
      const isLock = (o: Phaser.GameObjects.Image | Phaser.GameObjects.Text) => o instanceof Phaser.GameObjects.Image && o.texture.key === 'ic-lock';
      const gapAfter = (i: number) => (i >= parts.length - 1 ? 0 : isLock(parts[i]) ? 6 : isLock(parts[i + 1]) ? 18 : 8);
      const total = parts.reduce((a, o, i) => a + wOf(o) + gapAfter(i), 0);
      let cx = -total / 2;
      parts.forEach((o, i) => {
        if (o instanceof Phaser.GameObjects.Image) o.setX(cx + wOf(o) / 2);
        else o.setX(cx);
        cx += wOf(o) + gapAfter(i);
        pl.add(o);
      });
    }

    // 골드 + 큰 [강화]
    const yu = -H / 2 + 432;
    cell(-190, yu, 240, 64);
    if (this.textures.exists('ui-gold')) pl.add(this.add.image(-276, yu, 'ui-gold').setDisplaySize(36, 36));
    L(-250, yu, max ? '최대 레벨' : `${cost.toLocaleString()}G`, TYPE.caption, max || p.gold >= cost ? COLOR.text : COLOR.danger, 0);
    const bUp = this.PB(button(this, 360 + 120, cy + yu, 340, 84, max ? '강화 MAX' : '강화', () => ((this.stageOpen = true), this.refresh()), { kind: 'growth', size: TYPE.heading }));
    bUp.setEnabled(!max);

    // 아래 줄: [장착/해제] [잠금] [합성] [판매]
    const yr = cy + (-H / 2 + 530);
    this.PB(button(this, 123, yr, 150, 66, eq ? '해제' : '장착', () => this.act(eq ? Progress.unequip(this.slot) : Progress.equip(it.uid)), { kind: 'secondary', size: TYPE.caption }));
    this.PB(button(this, 281, yr, 150, 66, it.locked ? '잠금 해제' : '잠금', () => this.act(Progress.lock(it.uid)), { kind: 'secondary', size: TYPE.caption }));
    const bF = this.PB(button(this, 439, yr, 150, 66, nextR ? `합성 ${Math.min(mats, 3)}/3` : '합성 불가', () => this.act(Progress.fuse(it.uid), '합성!'), {
      kind: 'secondary', size: TYPE.caption, sub: nextR ? `→ ${RL(nextR)}` : undefined, // 큰 주 버튼은 [강화] 하나(디자인 가이드 12/21)
    }));
    bF.setEnabled(!!nextR && !it.locked && !eq && mats >= EQUIP_RULES.fuseCount);
    // 1.0.9 장비 판매(되돌리기 없음): 장착·잠금은 못 팜, 영웅 이상·Lv.5 이상은 확인 창
    const price = sellPrice(it);
    const sellable = canSell(p, it);
    const bS = this.PB(button(this, 597, yr, 150, 66, sellable ? '판매' : '판매 불가', () => this.trySell(it, price, !!nextR && mats >= EQUIP_RULES.fuseCount), {
      kind: 'secondary', size: TYPE.caption, sub: sellable ? `${price.toLocaleString()}G` : undefined,
    }));
    bS.setEnabled(sellable);
    if (it.locked || eq) L(0, H / 2 - 40, '잠금하거나 장착한 장비는 합성, 판매 불가', 15, COLOR.textSub, 0.5, false);
  }

  /** 장비 강화 무대: 대장간 배경 · 큰 장비 그림 + 등급 오라 · 모루 위 이름 / 아래 돌 판 "Lv.3 ≫ Lv.4" · 비교 줄 · 🔒 최대 · 골드 칸 + [강화] / 맨 아래 장착 4칸 */
  private drawStage(p: PlayerProgress, it: EquipmentItem): void {
    const B0 = EQUIP_BASE[this.slot];
    const max = it.level >= EQUIP_RULES.maxLevel;
    const cost = EQUIP_RULES.upgradeCost(it.level);
    const fmt = (lv: number) => `+${itemValues(it.itemId, equipRarity(it), lv).a}${B0.unitA}`;
    const st = upgradeStage(this, {
      title: '장비 강화',
      bg: { key: 'dg-forge-bg', top: 0 },
      pedestal: { key: 'dg-anvil', y: 520, w: 330, h: 290 },
      hero: { key: itemIcon(it.itemId, this.slot, equipRarity(it)), y: 290, size: 220, aura: it.rarity === 'common' ? null : `aura-equip-${equipRarity(it)}` }, // 신화는 aura-equip-mythic(관리자팀 12/22)
      name: equipDef(it.itemId)!.name,
      nameColor: RC(equipRarity(it)),
      nameY: 560,
      // 조각마다 따로 번역해서 잇기(한 줄째 번역하면 '장식'의 '장'이 개수 단위로 잘못 바뀌어 한글이 남았음 — 2026-12-21 점검)
      sub: `${tr(RL(equipRarity(it)))}  ${tr(SLOT_LABEL[this.slot])}`, // 가운뎃점 없이 두 칸(디자인 가이드)
      lvFrom: `Lv.${it.level}`,
      lvTo: max ? null : `Lv.${it.level + 1}`,
      compare: { icon: SLOT_STAT_ICON[this.slot], label: B0.a, now: fmt(it.level), next: max ? null : fmt(it.level + 1) },
      maxLine: max ? null : `Lv.${EQUIP_RULES.maxLevel} 최대 값: ${fmt(EQUIP_RULES.maxLevel)}`,
      mat: { icon: 'ui-gold', label: '골드', have: p.gold, need: max ? null : cost },
      btn: { label: max ? '강화 MAX' : '강화', kind: 'growth', enabled: !max && p.gold >= cost, onClick: () => this.upgrade(it) },
      onBack: () => ((this.stageOpen = false), this.refresh()),
    }, this.pop); // 맨 아래 4칸도 this.pop에 들어가 새로 그릴 때 지워짐
    this.stageHero = st.hero;
    // 맨 아래 장착 4칸 탭: Lv · 빨간 점(지금 골드로 강화 가능 = 목록의 초록 ▲와 같은 조건)
    SLOTS.forEach((s, i) => {
      const x = 108 + i * 168;
      const y = st.stripY - 10;
      const w = p.equipment.items.find((x2) => x2.uid === p.equipment.equipped[s]);
      const on = s === this.slot;
      // 고른 칸: 금색 칠 대신 어두운 판 + 밝은 테두리(디자인 가이드: 금테는 화면당 1곳, 12/21)
      if (on) st.add(this.add.rectangle(x, y, 124, 124, 0x2a2f45, 1).setStrokeStyle(4, 0xf4ecdc, 0.95), 7);
      const wbox = slotBox(this, x, y, 108, { icon: w ? itemIcon(w.itemId, s, equipRarity(w)) : undefined, rarity: w ? RC(equipRarity(w)) : undefined });
      if (w && isMythic(w)) mythicSlot(this, wbox, 108);
      const box = st.add(wbox, 8);
      if (w) box.add(text(this, 0, 40, `Lv.${w.level}`, 15, COLOR.text, true, true).setOrigin(0.5));
      if (w && w.level < EQUIP_RULES.maxLevel && p.gold >= EQUIP_RULES.upgradeCost(w.level)) box.add(this.add.circle(42, -42, 11, COLOR.danger).setStrokeStyle(3, 0xffffff));
      st.add(text(this, x, y + 74, SLOT_LABEL[s], 15, on ? COLOR.gold : COLOR.textSub, true, true).setOrigin(0.5), 8);
      if (!w) box.setAlpha(0.6);
      else
        box.setInteractive({ useHandCursor: true }).on('pointerdown', () => {
          if (on && this.selected === w.uid) return;
          this.slot = s;
          this.selected = w.uid;
          this.page = 0;
          this.refresh();
        });
    });
  }

  /** 한 개 판매: 영웅 이상·Lv.5 이상이면 한 번 더 묻고, 합성할 수 있는 묶음이면 합성을 먼저 권함 */
  private trySell(it: EquipmentItem, price: number, fusable: boolean): void {
    const sell = () => {
      const r = Progress.sellEquip(it.uid);
      if (r.ok) {
        popWord(this, `+${price.toLocaleString()}G`);
        this.selected = null;
        this.popOpen = false;
      }
      this.act(r);
    };
    if (!sellNeedsConfirm(it) && !fusable) return sell();
    const m = modal(this, 600, 400, '장비 판매', { closeOnBackdrop: true });
    m.body(text(this, 0, -60, `정말 팔까요?
판매가 ${price.toLocaleString()}G`, TYPE.caption, COLOR.text, true, true).setOrigin(0.5).setAlign('center'));
    const nextR = nextEquipRarity(it);
    if (fusable && nextR) m.body(text(this, 0, 20, `같은 부위 3개를 합성하면 ${RL(nextR)}가 돼요`, 16, COLOR.gold, true).setOrigin(0.5));
    m.body(button(this, -120, 110, 200, 64, '취소', () => m.close(), { kind: 'secondary', size: TYPE.caption }).root);
    m.body(button(this, 120, 110, 200, 64, '팔기', () => (m.close(), sell()), { kind: 'primary', size: TYPE.caption }).root);
  }

  /** 일반·희귀 모두 팔기(등급 고르기 · 개수·합계 확인) */
  private openBulkSell(pick: Rarity[] = ['common', 'rare']): void {
    const p = Progress.load();
    const list = bulkSellList(p, pick);
    const total = list.reduce((a, i) => a + sellPrice(i), 0);
    const m = modal(this, 620, 480, '장비 한꺼번에 팔기', { closeOnBackdrop: true });
    m.body(text(this, 0, -130, '잠금·장착 중인 장비는 빼고 팔아요(되돌릴 수 없어요)', 16, COLOR.textSub, true).setOrigin(0.5));
    (['common', 'rare'] as Rarity[]).forEach((r, i) => {
      const on = pick.includes(r);
      m.body(button(this, -110 + i * 220, -60, 190, 60, `${on ? '☑' : '☐'} ${RARITY_LABEL[r]}`, () => {
        m.close();
        this.openBulkSell(on ? pick.filter((x) => x !== r) : [...pick, r]);
      }, { kind: on ? 'growth' : 'secondary', size: TYPE.caption }).root);
    });
    m.body(text(this, 0, 30, `${list.length}개 · ${total.toLocaleString()}G`, TYPE.title, COLOR.gold, true, true).setOrigin(0.5));
    m.body(button(this, -120, 150, 200, 64, '취소', () => m.close(), { kind: 'secondary', size: TYPE.caption }).root);
    const ok = button(this, 120, 150, 200, 64, '팔기', () => {
      m.close();
      const r = Progress.sellEquipBulk(pick);
      if (r.ok) {
        popWord(this, `+${r.gold.toLocaleString()}G`);
        this.selected = null;
      }
      this.act(r);
    }, { kind: 'primary', size: TYPE.caption });
    ok.setEnabled(list.length > 0);
    m.body(ok.root);
  }

  // ───────── 스킨 ─────────
  /** 스킨 탭: 위쪽 미리보기(전투 모습 — 위에서 본 드래곤 + 망토 + 발자국이 원을 그리며) · 망토 줄 · 발자국 줄 · 룰렛 가기 */
  private drawSkins(p: PlayerProgress): void {
    makePassDecoPlaceholders(this);
    makeSkinTextures(this);
    const A = this.A.bind(this);
    const d = DRAGONS[p.selectedDragonId];
    A(matPlate(this, 360, 440, 664, 280, 'stone', { dim: true }));
    A(text(this, 44, 322, '전투에서 보이는 모습', TYPE.tiny, COLOR.textSub, true, true).setOrigin(0, 0.5));
    const cx = 360;
    const cy = 462;
    const R = 92;
    const cape = p.skins.cape ? A(this.add.image(cx, cy, capeKey(p.skins.cape)).setDisplaySize(120, 120)) : null;
    const top = this.textures.exists(`top-${d.id}`) ? `top-${d.id}` : `dragon-${d.id}`;
    const dragon = A(this.add.image(cx, cy, top).setDisplaySize(130, 130));
    // 원을 따라 돌며 지나간 자리에 흔적
    let t = 0;
    let lastX = cx;
    let lastY = cy;
    let dropX = cx;
    let dropY = cy;
    const trailTex = trailKeyIf(this, p.skins.trail); // 그림이 없으면 흔적 없이(저장 값은 그대로)
    const ev = this.time.addEvent({
      delay: 16, loop: true, callback: () => {
        if (!dragon.active) return ev.remove();
        t += 0.016 * 0.9;
        const x = cx + Math.cos(t) * R * 1.6;
        const y = cy + Math.sin(t) * R * 0.75;
        const ang = Math.atan2(y - lastY, x - lastX) + Math.PI / 2;
        dragon.setPosition(x, y).setRotation(ang);
        cape?.setPosition(x - Math.sin(ang) * 30, y + Math.cos(ang) * 30).setRotation(ang + Math.sin(t * 9) * 0.06);
        if (trailTex && Phaser.Math.Distance.Between(x, y, dropX, dropY) > 22) {
          dropX = x;
          dropY = y;
          const fx = A(this.add.image(x - Math.sin(ang) * 48, y + Math.cos(ang) * 48, trailTex).setDisplaySize(36, 36).setRotation(ang));
          this.children.moveBelow(fx, cape ?? dragon);
          this.tweens.add({ targets: fx, alpha: 0, scale: fx.scale * 0.5, duration: 800, onComplete: () => fx.destroy() });
        }
        lastX = x;
        lastY = y;
      },
    });

    // 칸(2026-11-25 제작자): 망토 4·발자국 8 칸을 모두 미리 두고, 없는 스킨은 어둡게 + "룰렛" — 스킨 룰렛에서만 얻음
    A(text(this, 360, 606, '외형 스킨(능력치 없으며, 모든 드래곤에 적용됩니다)', TYPE.tiny, COLOR.textSub, true).setOrigin(0.5));
    const row = (kind: SkinKind, y: number, label: string) => {
      A(text(this, 40, y - 80, label, TYPE.caption, COLOR.gold, true, true).setOrigin(0, 0.5));
      A(text(this, 680, y - 80, '없는 스킨은 스킨 룰렛에서 얻을 수 있어요', TYPE.tiny, COLOR.textDim, true).setOrigin(1, 0.5));
      const cur = kind === 'cape' ? p.skins.cape : p.skins.trail;
      // 패스 꾸미기(별빛 꼬리, 12/28)는 그림이 없으면 출시판에서 칸째 숨김(src/data/passDeco.ts)
      const cells: (string | null)[] = [null, ...SKINS.filter((s) => s.kind === kind && !isHiddenPassSkin(s.id)).map((s) => s.id)];
      cells.forEach((id, i) => {
        const x = 84 + (i % 5) * 138;
        const yy = y + Math.floor(i / 5) * 108;
        const on = cur === id;
        const have = !id || p.skins.owned.includes(id);
        if (on) A(this.add.rectangle(x, yy, 108, 108, COLOR.cta, 0.95).setStrokeStyle(4, COLOR.outline));
        const box = A(slotBox(this, x, yy, 94, { icon: id ? skinIconKey(id) : undefined }));
        if (id) box.add(text(this, 0, 36, skinDef(id)!.name, 12, have ? COLOR.text : COLOR.textDim, true, true).setOrigin(0.5));
        else {
          // 빈 칸: "+" 대신 "장착 해제"(2026-11-25 제작자)
          (box.list[1] as Phaser.GameObjects.GameObject).destroy();
          box.add(text(this, 0, 0, '장착\n해제', 17, COLOR.textSub, true, true).setOrigin(0.5).setAlign('center'));
        }
        if (on) box.add(badge(this, -26, -36, '장착', COLOR.teal));
        if (!have) {
          box.setAlpha(0.45);
          box.add(badge(this, 0, -6, skinDef(id!)?.pass ? '패스' : '룰렛', 0x6a2bbf)); // 패스 꾸미기는 신화 강림 패스에서만
          return;
        }
        box.setInteractive({ useHandCursor: true }).on('pointerdown', () => {
          const r = equipSkin(Progress.load(), kind, id);
          if (r.ok) Progress.save(r.progress);
          this.refresh();
        });
      });
    };
    row('cape', 720, '망토');
    row('trail', 872, '발자국');
    if (purchases.available || devMode() || (PLATFORM === 'toss' && CASH_SHOP)) this.B(button(this, 360, 1094, 340, 52, '스킨 룰렛 가기', () => this.scene.start('skins'), { kind: 'magic', size: TYPE.caption }));
  }

  /** 강화 + v2 1-3 강화 성공 연출(장비 그림 · 등급 오라, "+3 강화 성공!", 첫 능력치 롤업) */
  private upgrade(it: EquipmentItem): void {
    const r = Progress.upgradeItem(it.uid);
    if (!r.ok) return this.act(r);
    this.refresh();
    const B0 = EQUIP_BASE[this.slot];
    const lv = it.level + 1;
    upgradeFx(this, {
      kind: 'equip', art: itemIcon(it.itemId, this.slot, equipRarity(it)), rarity: equipRarity(it), key: `equip:${it.uid}`,
      title: `+${lv} 강화 성공!`,
      ...(this.stageOpen ? { stage: { x: 360, y: 290, hero: this.stageHero } } : {}),
      rows: [{ icon: SLOT_STAT_ICON[this.slot], label: B0.a, from: itemValues(it.itemId, equipRarity(it), it.level).a, to: itemValues(it.itemId, equipRarity(it), lv).a, fmt: (n) => `+${Math.round(n * 100) / 100}${B0.unitA}` }],
    });
  }

  private act(r: { ok: boolean; reason?: string; cost?: number }, done?: string): void {
    if (!r.ok) {
      const m: Record<string, string> = {
        gold: `골드가 부족해요(${r.cost?.toLocaleString()}G)`, max: '이미 최대예요', count: '같은 부위 같은 등급 재료가 모자라요',
        locked: '잠금·장착 중인 장비는 합성·판매할 수 없어요', fragments: '조각이 부족해요',
      };
      toast(this, m[r.reason ?? ''] ?? '할 수 없어요', COLOR.danger);
    } else {
      if (done) popWord(this, done);
      const res = r as { item?: EquipmentItem };
      if (res.item) this.selected = res.item.uid;
    }
    this.refresh();
  }
}
