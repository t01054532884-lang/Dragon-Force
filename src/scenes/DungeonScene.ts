import Phaser from 'phaser';
import { Progress, type PlayerProgress } from '../systems/Progress';
import {
  canPractice, dungeonUnlocked, Dungeons, equipTierOpen, isNewDungeon, nextDailyReset, nextWeeklyReset, runsLeft, unlockText,
} from '../systems/Dungeon';
import { DUNGEONS, DUNGEON_IDS, FORGE, type DungeonId } from '../data/dungeons';
import { SLOTS, SLOT_ICON, SLOT_LABEL, type Slot } from '../data/equipment';
import { DRAGONS } from '../data/dragons';
import { preloadArt } from '../ui/art';
import { button, modal, text, glyph } from '../ui/kit';
import { plate } from '../ui/kit2';
import { screenFrame, toast, type ScreenFrame } from '../ui/screen';
import { COLOR, TYPE } from '../ui/theme';
import { gameNow } from '../ui/widgets';
import { showStaminaShort } from '../ui/entry';
import { formatLeft } from '../systems/Stamina';
import { DUNGEON_ICONS, preloadDungeonArt } from '../ui/dungeonUi';

const SCENE_OF: Record<DungeonId, string> = { level: 'dg-sky', equip: 'dg-forge', rune: 'dg-rune' };
const ICON: Record<DungeonId, string> = { level: 'ic-dragon', equip: 'ic-gear', rune: 'ic-crystal' }; // 던전 카드 그림이 없을 때(1.1.0 이모지 대신)
const CARD_Y = [378, 656, 934]; // 1.0.10 제작자 '잘려 보임' → 카드 220→260·그림 170→210·버튼 키움, 위아래 빈칸 사용

/**
 * 던전 목록(1.0.9 기획서 v0.3 2-2): 카드 3장 — 해금 조건·남은 횟수·행동력·장비 열린 단계·"새로 열림" 띠, 맨 아래 초기화까지 시간.
 * 장비 던전은 입장 전에 단계·부위를 고른다. 규칙은 src/systems/Dungeon.ts.
 */
export class DungeonScene extends Phaser.Scene {
  private frame!: ScreenFrame;
  private layer: Phaser.GameObjects.GameObject[] = [];
  private popup: { close: () => void } | null = null;
  private focus: DungeonId | null = null;
  private resetLine: Phaser.GameObjects.Text | null = null;
  /** 다음 자정·월요일 0시(그때 다시 그림) */
  private renderedUntil = 0;
  /** 입장 눌러 장면이 바뀌는 중(두 번 입장 막기) */
  private entering = false;

  constructor() {
    super('dungeon');
  }

  init(data: { focus?: DungeonId }): void {
    this.focus = data?.focus ?? null;
  }

  onPlatformBack(): boolean {
    if (this.popup) this.closePopup();
    else this.scene.start('lobby');
    return true;
  }

  preload(): void {
    preloadArt(this);
    preloadDungeonArt(this, DUNGEON_ICONS);
  }

  create(): void {
    this.layer = [];
    this.popup = null;
    this.entering = false;
    const now = gameNow();
    const t = Dungeons.tick(now);
    this.frame = screenFrame(this, { title: '던전', nav: '', ribbonColor: COLOR.violet });
    if (t.resolved) toast(this, '지난 던전 판의 보상을 받았어요');
    this.input.keyboard?.on('keydown-ESC', () => this.onPlatformBack());
    this.render();
    this.time.addEvent({ delay: 1000, loop: true, callback: () => this.tickReset() });
    if (this.focus === 'equip' && dungeonUnlocked(Progress.load(), 'equip')) this.time.delayedCall(250, () => this.openEquipPicker(false));
  }

  private render(): void {
    this.layer.forEach((o) => o.destroy());
    this.layer = [];
    this.frame.refresh();
    const now = gameNow();
    this.renderedUntil = now + Math.min(nextDailyReset(now), nextWeeklyReset(now));
    const p = Progress.load();
    DUNGEON_IDS.forEach((id, i) => this.card(p, id, CARD_Y[i], now));
    this.resetLine = text(this, 360, 1102, '', TYPE.tiny, COLOR.textSub, true, true).setOrigin(0.5).setAlign('center');
    this.layer.push(this.resetLine);
    this.tickReset();
  }

  private tickReset(): void {
    if (!this.resetLine?.active) return;
    const now = gameNow();
    // 1.1.0: 이 화면에 있는 채로 자정·월요일이 지나면 횟수·입장 버튼을 새로 그림(전에는 나갔다 와야 열렸음)
    if (now >= this.renderedUntil) return this.render();
    this.resetLine.setText(`매일 자정·매주 월요일 0시(한국 시간) 초기화\n다음 초기화까지 ${formatLeft(nextDailyReset(now))} · 주간 ${formatLeft(nextWeeklyReset(now))}`);
  }

  private card(p: PlayerProgress, id: DungeonId, y: number, now: number): void {
    const add = <T extends Phaser.GameObjects.GameObject>(o: T): T => (this.layer.push(o), o);
    const def = DUNGEONS[id];
    const open = dungeonUnlocked(p, id);
    add(plate(this, 360, y, 690, 260, { r: 26 })).setAlpha(open ? 1 : 0.6);
    const art = `dg-card-${id}`;
    if (this.textures.exists(art)) add(this.add.image(135, y, art).setDisplaySize(210, 210)).setAlpha(open ? 1 : 0.45);
    else add(glyph(this, 135, y, ICON[id], 150)).setAlpha(open ? 1 : 0.45);
    if (id === 'level' && !this.textures.exists(art) && this.textures.exists(`portrait-${p.selectedDragonId}`)) add(this.add.image(195, y + 70, `portrait-${p.selectedDragonId}`).setDisplaySize(72, 72));
    add(text(this, 256, y - 88, def.name, TYPE.heading, open ? COLOR.gold : COLOR.textDim, true, true).setOrigin(0, 0.5));
    add(text(this, 256, y - 46, `「${def.game}」 · ${def.reward}`, TYPE.tiny, COLOR.textSub, true, true).setOrigin(0, 0.5));
    if (!open) {
      add(glyph(this, 272, y + 20, 'ic-lock', 32));
      add(text(this, 296, y + 20, unlockText(id), TYPE.caption, COLOR.text, true, true).setOrigin(0, 0.5).setWordWrapWidth(380));
      return;
    }
    const left = runsLeft(p, id, now);
    const used = def.limit - left;
    const lines = [`${def.period === 'daily' ? '오늘' : '이번 주'} ${used}/${def.limit} · 행동력 ${def.stamina}`];
    if (id === 'level') lines.push(`출격: ${DRAGONS[p.selectedDragonId].short}`);
    if (id === 'equip') {
      const t = equipTierOpen(p, now);
      lines.push(`${t}/${FORGE.maxTier}단계 열림${t < FORGE.maxTier ? ' (다음: 월요일)' : ''}`);
    }
    add(text(this, 256, y + 30, lines.join('\n'), TYPE.tiny, COLOR.text, true, true).setOrigin(0, 0.5).setAlign('left').setLineSpacing(6));
    if (isNewDungeon(p, id)) {
      add(this.add.rectangle(615, y - 112, 120, 34, COLOR.alert).setStrokeStyle(3, COLOR.outline));
      add(text(this, 615, y - 112, '새로 열림', 17, COLOR.text, true, true).setOrigin(0.5));
    }
    const practice = canPractice(p, id);
    // 입장(행동력) + 처음 한 번은 위에 작은 '연습 · 무료 1회'(연습을 건너뛰고 바로 들어가도 됨)
    const b = button(this, 600, y + 74, 170, 76, '입장', () => this.tryEnter(id, false), { kind: 'magic', size: TYPE.heading });
    add(b.root);
    b.setEnabled(left > 0);
    // 1.1.0: 연습은 나무(secondary) — 입장(magic)·연습(growth)이 둘 다 금속 금색이 되어 색으로 안 갈리던 것(2팀 kit 재질)
    if (practice) add(button(this, 600, y - 16, 170, 58, '연습 · 무료 1회', () => this.tryEnter(id, true), { kind: 'secondary', size: 17 }).root);
    if (this.focus === id && id !== 'equip') this.tweens.add({ targets: b.root, scale: 1.08, yoyo: true, repeat: 3, duration: 380 });
  }

  private tryEnter(id: DungeonId, practice: boolean): void {
    if (id === 'equip') return this.openEquipPicker(practice);
    this.enter(id, practice);
  }

  private enter(id: DungeonId, practice: boolean, opts: { tier?: number; slot?: Slot } = {}): void {
    // 1.1.0: 장면은 다음 프레임에 바뀜 → 같은 프레임에 두 번 누르면 행동력·횟수가 두 번 빠지고 첫 판은 실패로 정산되던 문제
    if (this.entering) return;
    const now = gameNow();
    const r = Dungeons.enter(id, now, { practice, ...opts });
    if (!r.ok) {
      if (r.reason === 'stamina') return showStaminaShort(this, now);
      toast(this, r.reason === 'noRuns' ? (DUNGEONS[id].period === 'daily' ? '오늘 횟수를 모두 썼어요' : '이번 주 횟수를 모두 썼어요') : r.reason === 'locked' ? unlockText(id) : '들어갈 수 없어요', COLOR.danger);
      return;
    }
    this.entering = true;
    this.closePopup();
    this.scene.start(SCENE_OF[id], { run: r.run, practice: r.practice });
  }

  /** 장비 던전: 열린 단계 중 하나 + 부위 고르기 */
  private openEquipPicker(practice: boolean): void {
    this.closePopup();
    const now = gameNow();
    const p = Progress.load();
    const open = Math.max(1, equipTierOpen(p, now));
    let tier = open;
    let slot: Slot = 'weapon';
    const m = modal(this, 660, 760, practice ? '대장간 담금질 연습' : '대장간 담금질', { closeOnBackdrop: true, ribbonColor: COLOR.violet, depth: 900 });
    this.popup = m;
    m.box.once('destroy', () => (this.popup = null));
    const parts: Phaser.GameObjects.GameObject[] = [];
    const draw = () => {
      parts.forEach((o) => o.destroy());
      parts.length = 0;
      const put = <T extends Phaser.GameObjects.GameObject>(o: T): T => (parts.push(o), m.body(o), o);
      put(text(this, 0, -280, '단계', TYPE.caption, COLOR.textSub, true, true).setOrigin(0.5));
      for (let t = 1; t <= FORGE.maxTier; t++) {
        const x = -240 + (t - 1) * 120;
        const can = t <= open;
        const b = button(this, x, -210, 100, 70, can ? `${t}` : '', () => { tier = t; draw(); }, { kind: t === tier ? 'cta' : 'secondary', size: TYPE.heading, icon: can ? undefined : 'ic-lock' });
        b.setEnabled(can);
        put(b.root);
      }
      put(text(this, 0, -140, tier >= 3 ? '초록 칸 위치가 두드릴 때마다 바뀌어요' : '초록 칸은 가운데에 있어요', TYPE.tiny, COLOR.text, true, true).setOrigin(0.5));
      put(text(this, 0, -80, '부위', TYPE.caption, COLOR.textSub, true, true).setOrigin(0.5));
      SLOTS.forEach((s, i) => {
        const x = -228 + i * 152;
        put(button(this, x, -10, 140, 80, `${SLOT_ICON[s]} ${SLOT_LABEL[s]}`, () => { slot = s; draw(); }, { kind: s === slot ? 'cta' : 'secondary', size: 18 }).root);
      });
      const w = FORGE.rarity[tier - 1];
      put(text(this, 0, 90, practice ? '연습 판은 보상이 없어요' : `${SLOT_LABEL[slot]} 1개 확정 · 영웅 ${w.epic}% · 전설 ${w.legendary}%\nC 등급·실패면 일반 1개`, TYPE.tiny, COLOR.text, true, true).setOrigin(0.5).setAlign('center').setLineSpacing(6));
      put(button(this, -140, 250, 240, 76, '닫기', () => m.close(), { kind: 'secondary', size: TYPE.caption }).root);
      put(button(this, 140, 250, 240, 76, practice ? '연습 시작' : '입장', () => this.enter('equip', practice, { tier, slot }), { kind: 'magic', size: TYPE.caption, sub: practice ? '행동력 0' : '⚡ 5' }).root);
    };
    draw();
  }

  private closePopup(): void {
    this.popup?.close();
    this.popup = null;
  }
}
