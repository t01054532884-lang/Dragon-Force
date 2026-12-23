import Phaser from 'phaser';
import { getUpgradeCost, labBonus, PERMANENT_UPGRADES, UPGRADE_TYPES, type UpgradeType } from '../data/progression';
import { Progress, type PlayerProgress } from '../systems/Progress';
import { STAGES } from '../data/stages';
import { enterBattle } from '../ui/entry';
import { soundOn } from '../systems/Settings';
import { preloadArt } from '../ui/art';
import { button, progressBar, text, type KitButton } from '../ui/kit';
import { plate, tabs } from '../ui/kit2';
import { matPlate } from '../ui/material';
import { popWord, screenFrame, toast, type ScreenFrame } from '../ui/screen';
import { COLOR, TYPE } from '../ui/theme';
import { RUNE_RULES, RUNE_STAT, RUNES, runeText, runeUpgradeCost, runeValue } from '../data/runes';
import { upgradeStage } from '../ui/upgradeStage';
import { preloadDungeonArt } from '../ui/dungeonUi';
import { preloadUi2, upgradeFx } from '../ui/upgradeFx';
import type { SpecialId } from '../data/specials';
import { labGain } from '../systems/Loadout';
import { hasDeep, LAB_DEEP_FROM, labDeepSeenKey, labTier } from '../ui/labTier';

type Tab = 'stats' | 'runes';

/**
 * 드래곤 성장 연구소(5단계 6장 → v1.2 시스템 개편 2026-11-21):
 * - "능력치 강화" 탭: 영구 능력치 4종, 최대 Lv.60(1.0.8, 기존 구간 효과·비용 그대로, 뒤를 이어 붙임)
 *   12/23: 공격·생명은 61~100 "심화 연구"(가칭) — 60을 채우면 그 칸이 어두운 흑요석 판(ui-panel-deep)으로 바뀌고 막대는 61~100 기준.
 *   60→61 비용(7,446G)이 59→60(34,703G)보다 싸서, 새 구간이 열렸다는 것을 판 · 표지 · 열림 연출(한 번)로 보여 준다. 비행·흡수는 60에서 최대.
 * - "룬" 탭: 옛 장착형 특수 스킬 15종 → 룬. 조각으로 해금, 조각 + 골드로 강화(최대 Lv.10), 해금한 룬은 모든 드래곤에 항상 적용
 */
export class LabScene extends Phaser.Scene {
  private frame!: ScreenFrame;
  private tab: Tab = 'stats';
  private layer: Phaser.GameObjects.GameObject[] = [];
  private selected: SpecialId = 'rage';
  /** 룬 강화 무대(반영안 4절): 룬 탭에서 룬을 누르면 열림 */
  private stageOpen = false;
  /** 무대 아래 룬 줄의 가로 위치(새로 그려도 그대로) */
  private stripX: number | null = null;
  /** 룬 줄을 고른 룬 쪽으로 밀어 줄 때 출발 위치(다시 그린 뒤 여기서 가운데까지 움직임) */
  private stripFrom: number | null = null;
  private stageHero: Phaser.GameObjects.GameObject | null = null;

  constructor() {
    super('lab');
  }

  /** 뒤로가기: 로비로 */
  onPlatformBack(): boolean {
    if (this.stageOpen) ((this.stageOpen = false), this.refresh());
    else this.scene.start('lobby');
    return true;
  }

  init(data: { tab?: Tab }): void {
    if (data?.tab) this.tab = data.tab;
  }

  preload(): void {
    preloadArt(this);
    preloadUi2(this);
    preloadDungeonArt(this, ['dg-rune-table']); // 룬 강화 무대(탁자를 받침으로)
    if (!this.textures.exists('ui-panel-deep')) this.load.image('ui-panel-deep', 'art/ui/ui-panel-deep.webp'); // 심화 연구 판(12/23 Higgsfield, 연구소에서만)
  }

  create(): void {
    this.layer = [];
    this.stageOpen = false;
    this.stripX = null;
    this.frame = screenFrame(this, { title: '연구소', nav: 'lab' });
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

  private refresh(): void {
    this.layer.forEach((o) => o.destroy());
    this.layer = [];
    const p = Progress.load();
    this.frame.refresh();
    const keys: Tab[] = ['stats', 'runes'];
    this.A(tabs(this, 262, ['능력치 강화', '룬'], keys.indexOf(this.tab), (i) => {
      if (keys[i] === this.tab) return;
      this.tab = keys[i];
      this.stageOpen = false;
      this.refresh();
    }));
    if (this.tab === 'stats') {
      this.drawStats(p);
      this.deepOpenOnce(p);
    }
    else this.drawRunes(p);
    if (this.tab === 'runes' && this.stageOpen) this.drawRuneStage(p);
  }

  /** 해금됐고 실제로 만들어진 단계 중 가장 높은 단계 */
  private lastStage(): number {
    const p = Progress.load();
    return Math.max(...STAGES.filter((st) => p.unlockedStages.includes(st.id)).map((st) => st.id), 1);
  }

  // ───────── 능력치 강화 ─────────
  private drawStats(p: PlayerProgress): void {
    UPGRADE_TYPES.forEach((type, i) => {
      const y = 418 + i * 172;
      const def = PERMANENT_UPGRADES[type];
      const lv = p.upgrades[type];
      const max = lv >= def.maxLevel;
      const tier = labTier(type, lv);
      const pct = (l: number) => `+${Math.round(labBonus(type, l) * 10000) / 100}%`; // 비행 +0.15%/레벨 구간(1.0.5)까지 보이게 소수 둘째 자리
      const box = this.A(tier.deep ? this.deepPlate(360, y, 664, 156) : matPlate(this, 360, y, 664, 156, 'stone')); // 1.1.0 돌 재질 / 12/23 심화 = 흑요석 판
      this.boxes[type] = box;
      const g = this.add.graphics();
      g.fillStyle(COLOR.ember, tier.deep ? 0.3 : 0.18).fillCircle(-262, 0, 52);
      box.add(g);
      box.add(text(this, -262, 0, def.icon, 54).setOrigin(0.5));
      const name = box.add(text(this, -192, -44, def.name, TYPE.heading, COLOR.text, true, true).setOrigin(0, 0.5)).last as Phaser.GameObjects.Text;
      // 심화 표지: 이름 오른쪽 금색 글자(판 자체가 그림이라 표지는 글자만)
      if (tier.deep) box.add(this.nameSide(-192 + name.displayWidth + 14, '심화 연구', TYPE.caption, COLOR.gold));
      box.add(text(this, -192, -4, `Lv.${lv} / ${tier.to}`, TYPE.caption, COLOR.gold, true, true).setOrigin(0, 0.5));
      // 1.1.3 표기 ×10: 다음 레벨이 실제로 올려 주는 양(출격 드래곤 기준). 공격력·HP만, 비행·흡수는 %만
      if (!max && (type === 'attack' || type === 'hp')) {
        const g = labGain(p, type);
        const v = type === 'attack' ? g.attack : g.hp;
        if (v > 0) box.add(text(this, 0, -4, type === 'attack' ? `공격력 +${v.toLocaleString('en-US')}` : `HP +${v.toLocaleString('en-US')}`, 18, COLOR.ok, true, true).setOrigin(0, 0.5));
      }
      box.add(text(this, -192, 34, max ? `${def.effect} ${pct(lv)} (최대)` : `${def.effect} ${pct(lv)} → ${pct(lv + 1)}`, 18, COLOR.textSub, true).setOrigin(0, 0.5));
      // 진행 막대: 기본 구간은 0~60, 심화는 61~100 기준(60에서 비어 있다가 다시 참)
      box.add(progressBar(this, -192 + 125, 56, 250, 14, tier.ratio, COLOR.gold).root); // 1.1.0 그림 막대
      // 60이 가까우면 이름 오른쪽 빈자리에 다음 구간 예고(강화 버튼 왼쪽 끝까지 들어가게 줄임 — 영어·일본어도)
      if (!tier.deep && hasDeep(type) && lv >= LAB_DEEP_FROM - 10) {
        box.add(this.nameSide(-192 + name.displayWidth + 16, `Lv.${LAB_DEEP_FROM} → 심화 연구`, 17, COLOR.textSub));
      }
      if (max) {
        const b = this.B(button(this, 580, y, 170, 108, 'MAX', () => {}, { kind: 'secondary', size: TYPE.body }));
        b.setEnabled(false);
      } else {
        const cost = getUpgradeCost(lv);
        const b = this.B(button(this, 580, y, 170, 108, '강화', () => this.buy(type, box), { kind: 'growth', size: TYPE.body, sub: `${cost.toLocaleString()}G` }));
        b.setEnabled(p.gold >= cost);
      }
    });
    this.B(button(this, 360, 1100, 420, 72, '바로 전투', () => enterBattle(this, { stageId: this.lastStage() }), { kind: 'cta', size: TYPE.heading, icon: 'ic-swords' }));
  }

  /** 이름 오른쪽 빈자리(강화 버튼 왼쪽 끝 x=128까지)에 짧은 글자: 길면 두 줄로 접고, 그래도 넘치면 줄임(영어·일본어) */
  private nameSide(x0: number, s: string, size: number, color: number): Phaser.GameObjects.Text {
    const room = Math.max(60, 128 - x0);
    const t = text(this, x0, -44, s, size, color, true, true).setOrigin(0, 0.5);
    if (t.displayWidth > room) t.setFontSize(14).setWordWrapWidth(room, true).setLineSpacing(-6);
    const k = Math.min(1, room / t.displayWidth);
    if (k < 1) t.setScale(k);
    return t;
  }

  /** 종목별 판(열림 연출 위치) */
  private boxes: Partial<Record<UpgradeType, Phaser.GameObjects.Container>> = {};

  /** 심화 연구 판: 흑요석 · 호박색 룬 그림(9칸 늘이기), 그림이 없으면 돌 판 + 금테 */
  private deepPlate(x: number, y: number, w: number, h: number): Phaser.GameObjects.Container {
    if (!this.textures.exists('ui-panel-deep')) return matPlate(this, x, y, w, h, 'stone', { gold: true });
    const slice = 92;
    const sc = Math.min(0.5, (Math.min(w, h) / 2 - 1) / slice);
    const shadow = this.add.rectangle(3, 8, w - 6, h - 4, 0x000000, 0.32);
    const art = this.add.nineslice(0, 0, 'ui-panel-deep', undefined, w / sc, h / sc, slice, slice, slice, slice).setScale(sc);
    return this.add.container(x, y, [shadow, art]).setSize(w, h);
  }

  /** 60을 채운 공격·생명 종목이 있고 아직 안 봤으면 한 번: 빛살 그림 + "심화 연구 개방!" + 안내 */
  private deepOpenOnce(p: PlayerProgress): void {
    const fresh = UPGRADE_TYPES.filter((t) => hasDeep(t) && p.upgrades[t] >= LAB_DEEP_FROM && !p.mailbox.granted.includes(labDeepSeenKey(t)));
    if (!fresh.length) return;
    Progress.save({ ...p, mailbox: { ...p.mailbox, granted: [...p.mailbox.granted, ...fresh.map(labDeepSeenKey)] } });
    const t = fresh[0];
    const box = this.boxes[t];
    if (!box) return;
    if (this.textures.exists('fx-unlock-rays')) {
      const rays = this.add.image(box.x, box.y, 'fx-unlock-rays').setBlendMode(Phaser.BlendModes.ADD).setAlpha(0).setDepth(900);
      rays.setDisplaySize(520, 520);
      this.tweens.add({ targets: rays, alpha: { from: 0, to: 0.85 }, angle: 40, duration: 450, yoyo: true, hold: 300, onComplete: () => rays.destroy() });
    }
    this.tweens.add({ targets: box, scale: { from: 0.94, to: 1 }, duration: 320, ease: 'Back.Out' });
    popWord(this, '심화 연구 개방!', box.y - 40);
    const names = fresh.map((k) => PERMANENT_UPGRADES[k].name).join(' · ');
    this.time.delayedCall(700, () => toast(this, `${names} Lv.${LAB_DEEP_FROM + 1}~${PERMANENT_UPGRADES[t].maxLevel} 심화 연구가 열렸어요\n새 구간이라 비용이 다시 낮게 시작해요`, COLOR.gold, 1010));
  }

  private buy(type: UpgradeType, box: Phaser.GameObjects.Container): void {
    // 버튼을 빠르게 여러 번 눌러도 매번 저장소의 최신 골드·레벨로 다시 검사한다
    const r = Progress.buy(type);
    if (!r.ok) {
      toast(this, r.reason === 'max' ? '이미 최대 레벨이에요' : `골드가 부족해요 (필요 ${r.cost}G)`, COLOR.danger);
      this.cameras.main.shake(120, 0.003);
    } else {
      popWord(this, `강화! Lv.${r.progress.upgrades[type]}`, box.y - 40);
      this.beep();
    }
    this.refresh();
  }

  // ───────── 룬 ─────────
  /** 룬 15종: 육각 칸 5×3(해금 = 색, 잠김 = 어둡게 + 조각 진행) + 고른 룬 판(효과 현재 → 다음, 해금·강화) */
  private drawRunes(p: PlayerProgress): void {
    const total = RUNES.reduce((a, r) => a + (p.specials[r.id].level ?? 0), 0);
    this.A(text(this, 360, 318, `룬 레벨 합계 ${total} / ${RUNES.length * RUNE_RULES.maxLevel}`, TYPE.tiny, COLOR.textSub, true, true).setOrigin(0.5));
    RUNES.forEach((r, i) => {
      const col = i % 5;
      const row = Math.floor(i / 5);
      const x = 96 + col * 132;
      const y = 418 + row * 140;
      const st = p.specials[r.id];
      const on = st.level > 0;
      const sel = this.selected === r.id;
      const c = this.A(this.add.container(x, y));
      const g = this.add.graphics();
      const hex = (rad: number) => Array.from({ length: 6 }, (_, k) => new Phaser.Math.Vector2(Math.cos((k / 6) * Math.PI * 2 + Math.PI / 6) * rad, Math.sin((k / 6) * Math.PI * 2 + Math.PI / 6) * rad));
      const key = `sp-${r.id}`;
      const art = this.textures.exists(key); // 룬 그림(요청서 6 ③)은 그 자체가 육각 배지 → 그림이 있으면 도형 육각을 그리지 않는다
      if (!art) {
        g.fillStyle(COLOR.outline, 1).fillPoints(hex(60), true);
        g.fillStyle(on ? 0x2b3f8a : 0x1a1d2e, 1).fillPoints(hex(55), true);
        g.fillStyle(r.color, on ? 0.35 : 0.12).fillPoints(hex(44), true);
      }
      if (sel) g.lineStyle(5, COLOR.cta, 1).strokePoints(hex(art ? 64 : 58), true);
      c.add(g);
      if (art) {
        const im = this.add.image(0, -2, key).setDisplaySize(112, 112);
        if (!on) im.setTint(0x777788).setAlpha(0.75); // 잠김: 어둡게
        c.add(im);
      } else c.add(text(this, 0, -8, r.icon, 34, r.color).setOrigin(0.5).setAlpha(on ? 1 : 0.4));
      c.add(text(this, 0, art ? 40 : 34, on ? `Lv.${st.level}` : `${Math.min(st.fragments, RUNE_RULES.unlockFragments)}/${RUNE_RULES.unlockFragments}`, 15, on ? COLOR.gold : COLOR.textSub, true, true).setOrigin(0.5));
      // 해금·강화 가능하면 초록 화살표(자원이 부족하면 표시하지 않음)
      const can = on ? st.level < RUNE_RULES.maxLevel && st.fragments >= runeUpgradeCost(st.level).fragments : st.fragments >= RUNE_RULES.unlockFragments;
      if (can) c.add(text(this, 40, -40, '▲', 22, COLOR.ok, true, true).setOrigin(0.5));
      c.setSize(120, 120).setInteractive({ useHandCursor: true }).on('pointerdown', () => {
        this.selected = r.id;
        this.stageOpen = true;
        this.stripX = null;
        this.refresh();
      });
    });
    this.drawRuneDetail(p);
  }

  private drawRuneDetail(p: PlayerProgress): void {
    const r = RUNES.find((x) => x.id === this.selected)!;
    const st = p.specials[r.id];
    const on = st.level > 0;
    const max = st.level >= RUNE_RULES.maxLevel;
    const y = 920;
    this.A(matPlate(this, 360, y, 664, 230, 'stone')); // 해금 룬마다 금테 → 없앰(금테는 화면당 1곳, 12/21)
    this.A(text(this, 52, y - 82, `${r.name} 룬`, TYPE.heading, COLOR.text, true, true).setOrigin(0, 0.5));
    this.A(text(this, 668, y - 82, on ? `Lv.${st.level} / ${RUNE_RULES.maxLevel}` : '잠김', TYPE.caption, on ? COLOR.gold : COLOR.textSub, true, true).setOrigin(1, 0.5));
    const stat = RUNE_STAT[r.id];
    const effect = !on ? `해금하면: ${runeText(r.id, 1)}` : max ? `${runeText(r.id, st.level)} (최대)` : `${runeText(r.id, st.level)} → ${Math.round(stat.per * (st.level + 1) * 1000) / 10}${stat.unit}`;
    this.A(text(this, 52, y - 36, effect, 19, on ? COLOR.ok : COLOR.textSub, true).setOrigin(0, 0.5).setWordWrapWidth(600).setAlign('left'));
    if (!on) {
      const need = RUNE_RULES.unlockFragments;
      this.A(text(this, this.fragIcon(y + 52), y + 52, `룬 조각 ${st.fragments} / ${need}`, TYPE.caption, COLOR.text, true, true).setOrigin(0, 0.5));
      const b = this.B(button(this, 560, y + 52, 190, 70, '해금', () => this.runeAct('unlock'), { kind: 'magic', size: TYPE.body }));
      b.setEnabled(st.fragments >= need);
    } else if (!max) {
      const c = runeUpgradeCost(st.level);
      this.A(text(this, this.fragIcon(y + 52), y + 52, `룬 조각 ${st.fragments} / ${c.fragments}`, TYPE.caption, COLOR.text, true, true).setOrigin(0, 0.5));
      const b = this.B(button(this, 580, y + 52, 160, 70, '강화', () => this.runeAct('up'), { kind: 'growth', size: TYPE.body }));
      b.setEnabled(st.fragments >= c.fragments);
    } else {
      this.A(text(this, 52, y + 52, '최대 레벨이에요', TYPE.caption, COLOR.gold, true, true).setOrigin(0, 0.5));
    }
    this.B(button(this, 360, 1100, 420, 64, '룬 조각 얻기 — 상점 룬 상자', () => this.scene.start('shop'), { kind: 'secondary', size: TYPE.caption }));
  }

  /** 룬 효과 값 글자 "+6%" */
  private runeVal(id: SpecialId, lv: number): string {
    return `+${Math.round(runeValue(id, lv) * 1000) / 10}${RUNE_STAT[id].unit}`;
  }

  /**
   * 룬 강화 무대: 위 = 룬 점술 천막 그림(dg-rune-table, 탁자가 받침) 위에 룬 그림을 크게 /
   * 아래 판 = "Lv.3 ≫ Lv.4" · 효과 지금 ▷ 다음(runeValue) · 🔒 Lv.10 최대 · 룬 조각 칸 + [강화](미해금은 조각 n/50 → [해금]) /
   * 맨 아래 = 가로로 미는 룬 줄(해금 = 색, 잠김 = 어둡게 + 조각 진행, 빨간 점 = 지금 강화·해금 가능)
   */
  private drawRuneStage(p: PlayerProgress): void {
    const r = RUNES.find((x) => x.id === this.selected)!;
    const st = p.specials[r.id];
    const on = st.level > 0;
    const max = st.level >= RUNE_RULES.maxLevel;
    const need = on ? (max ? null : runeUpgradeCost(st.level).fragments) : RUNE_RULES.unlockFragments;
    const key = `sp-${r.id}`;
    const stage = upgradeStage(this, {
      title: '룬 강화',
      bg: { key: 'dg-rune-table', top: -330 },
      hero: { key: this.textures.exists(key) ? key : null, glyph: r.icon, color: r.color, y: 360, size: 230, dim: !on },
      name: `${r.name} 룬`,
      nameColor: on ? r.color : COLOR.text, // 금테 대신 룬 색(장비 무대가 등급 색인 것처럼)
      nameY: 600,
      lvFrom: on ? `Lv.${st.level}` : '잠김',
      lvTo: max ? null : `Lv.${st.level + 1}`,
      compare: { label: RUNE_STAT[r.id].label, now: this.runeVal(r.id, st.level), next: max ? null : this.runeVal(r.id, st.level + 1) },
      maxLine: max ? null : `Lv.${RUNE_RULES.maxLevel} 최대 값: ${this.runeVal(r.id, RUNE_RULES.maxLevel)}`,
      mat: { icon: 'ui-rune-fragment', label: '룬 조각', have: st.fragments, need },
      btn: on
        ? { label: max ? '강화 MAX' : '강화', kind: 'growth', enabled: !max && need !== null && st.fragments >= need, onClick: () => this.runeAct('up') }
        : { label: '해금', kind: 'magic', enabled: st.fragments >= RUNE_RULES.unlockFragments, onClick: () => this.runeAct('unlock') },
      onBack: () => ((this.stageOpen = false), this.refresh()),
    }, this.layer); // 맨 아래 룬 줄·끌기 칸도 this.layer에 들어가 새로 그릴 때 지워짐
    this.stageHero = stage.hero;
    // 맨 아래 룬 줄(가로로 밀기 — 화면 밖은 안 보이므로 가리개 없이)
    const STEP = 124;
    const y = stage.stripY - 6;
    const at = RUNES.findIndex((x) => x.id === r.id);
    // 고른 룬이 항상 가운데에 올 수 있게 양 끝도 가운데까지 밀 수 있음(관리자팀 12/21)
    const clamp = (v: number) => Phaser.Math.Clamp(v, 360 - (RUNES.length - 1) * STEP, 360);
    const center = clamp(360 - at * STEP);
    const row = stage.add(this.add.container(this.stripX ?? this.stripFrom ?? center, y), 8);
    if (this.stripX === null && this.stripFrom !== null && this.stripFrom !== center) {
      this.tweens.add({ targets: row, x: center, duration: 220, ease: 'Cubic.easeOut' });
    }
    this.stripFrom = null;
    RUNES.forEach((q, i) => {
      const s2 = p.specials[q.id];
      const on2 = s2.level > 0;
      const x = i * STEP;
      if (q.id === r.id) row.add(this.add.rectangle(x, 0, 116, 132, 0x2a2f45, 1).setStrokeStyle(4, 0xf4ecdc, 0.95)); // 금색 칠 대신(디자인 가이드 12/21)
      const k = `sp-${q.id}`;
      if (this.textures.exists(k)) {
        const im = this.add.image(x, -10, k).setDisplaySize(96, 96);
        if (!on2) im.setTint(0x666677).setAlpha(0.7);
        row.add(im);
      } else row.add(text(this, x, -10, q.icon, 34, q.color).setOrigin(0.5).setAlpha(on2 ? 1 : 0.4));
      row.add(text(this, x, 48, on2 ? `Lv.${s2.level}` : `${Math.min(s2.fragments, RUNE_RULES.unlockFragments)}/${RUNE_RULES.unlockFragments}`, 15, on2 ? COLOR.gold : COLOR.textSub, true, true).setOrigin(0.5));
      const can = on2 ? s2.level < RUNE_RULES.maxLevel && s2.fragments >= runeUpgradeCost(s2.level).fragments : s2.fragments >= RUNE_RULES.unlockFragments;
      if (can) row.add(this.add.circle(x + 40, -50, 11, COLOR.danger).setStrokeStyle(3, 0xffffff));
    });
    // 끌어서 밀기 / 짧게 누르면 그 룬
    const zone = stage.add(this.add.zone(360, y, 720, 150).setInteractive({ useHandCursor: true }), 9);
    let downX = 0;
    let startX = 0;
    let dragging = false;
    zone.on('pointerdown', (pt: Phaser.Input.Pointer) => ((downX = pt.x), (startX = row.x), (dragging = true)));
    zone.on('pointermove', (pt: Phaser.Input.Pointer) => {
      if (!dragging || !pt.isDown) return;
      row.x = clamp(startX + pt.x - downX);
      this.stripX = row.x;
    });
    zone.on('pointerup', (pt: Phaser.Input.Pointer) => {
      if (!dragging) return;
      dragging = false;
      if (Math.abs(pt.x - downX) > 12) return;
      const i = Math.round((pt.x - row.x) / STEP);
      const q = RUNES[i];
      if (!q || q.id === this.selected) return;
      this.selected = q.id;
      this.stripFrom = row.x; // 지금 자리에서 고른 룬이 가운데 오도록 밀어 줌
      this.stripX = null;
      this.refresh();
    });
    zone.on('pointerout', () => (dragging = false));
  }

  /** 룬 조각 아이콘(ui-rune-fragment)을 왼쪽에 놓고, 글자가 시작할 x를 돌려준다(그림이 없으면 52) */
  private fragIcon(y: number): number {
    if (!this.textures.exists('ui-rune-fragment')) return 52;
    this.A(this.add.image(52 + 20, y, 'ui-rune-fragment').setDisplaySize(44, 44));
    return 52 + 48;
  }

  private runeAct(kind: 'unlock' | 'up'): void {
    const id = this.selected;
    const r = kind === 'unlock' ? Progress.unlockSpecial(id) : Progress.upgradeRune(id);
    if (!r.ok) {
      const msg: Record<string, string> = { fragments: `룬 조각이 부족해요(${r.cost}개)`, gold: `골드가 부족해요(${r.cost?.toLocaleString()}G)`, max: '이미 최대예요', locked: '먼저 해금하세요' };
      toast(this, msg[r.reason] ?? '할 수 없어요', COLOR.danger);
    } else if (this.stageOpen) {
      // 무대에서는 UI v2 연출(룬 그림이 주인공) — 효과 지금 → 다음 롤업
      const lv = r.progress.specials[id].level;
      this.refresh();
      const rune = RUNES.find((x) => x.id === id)!;
      const stat = RUNE_STAT[id];
      upgradeFx(this, {
        stage: { x: 360, y: 360, hero: this.stageHero },
        kind: kind === 'unlock' ? 'unlock' : 'level', art: this.textures.exists(`sp-${id}`) ? `sp-${id}` : undefined, rarity: 'epic', key: `rune:${id}`,
        title: kind === 'unlock' ? '룬 해금!' : `${rune.name} 룬 Lv.${lv}`,
        rows: [{ label: stat.label, from: runeValue(id, lv - 1) * 100, to: runeValue(id, lv) * 100, fmt: (n) => `+${Math.round(n * 10) / 10}${stat.unit}` }],
      });
      return;
    } else {
      popWord(this, kind === 'unlock' ? '룬 해금!' : `룬 강화! Lv.${r.progress.specials[id].level}`, 780);
      this.beep();
    }
    this.refresh();
  }

  /** 효과음 파일 없이 짧은 소리 */
  private beep(): void {
    if (!soundOn()) return; // 설정에서 소리 끔
    try {
      const ctx = (this.sound as Phaser.Sound.WebAudioSoundManager).context;
      if (!ctx) return;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.frequency.setValueAtTime(660, ctx.currentTime);
      o.frequency.exponentialRampToValueAtTime(1320, ctx.currentTime + 0.12);
      g.gain.setValueAtTime(0.08, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.2);
      o.connect(g).connect(ctx.destination);
      o.start();
      o.stop(ctx.currentTime + 0.2);
    } catch {
      /* 소리를 못 내는 환경이면 건너뜀 */
    }
  }
}
