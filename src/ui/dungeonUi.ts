// 던전 미니게임 공통(1.0.9): 3초 설명 · 일시정지(뒤로가기·백그라운드) · 포기 · 결과 화면 · 나갈 때 그림·소리 해제.
import Phaser from 'phaser';
import { Dungeons, type DungeonReward } from '../systems/Dungeon';
import type { PendingRun } from '../systems/dungeonState';
import { DUNGEONS, type DungeonGrade } from '../data/dungeons';
import { DRAGONS, RARITY_LABEL } from '../data/dragons';
import { equipDef } from '../data/equipment';
import { SPECIALS } from '../data/specials';
import { RARITY } from './theme';
import { button, modal, text } from './kit';
import { COLOR, TYPE } from './theme';
import { gameNow } from './widgets';
import { playSfx, preloadSfx, UI_SFX_FILES } from '../systems/Sfx';
import { playMusic } from '../systems/Music';

/** 던전 그림(받으면 public/art/dungeon/에 넣고 여기에 적는다 — 없으면 도형 임시 그림) */
// 2026-12-06 Higgsfield nano_banana_2 1k 초안 9장(13.5크레딧), 원본 art-src/dungeon-1206/ — 배경 제거·크기 줄임
export const DUNGEON_ART: Record<string, string> = {
  'ic-dungeon': 'ic-dungeon.webp',
  'dg-card-level': 'dg-card-level.webp',
  'dg-card-equip': 'dg-card-equip.webp',
  'dg-card-rune': 'dg-card-rune.webp',
  'dg-sky-bg': 'dg-sky-bg.webp',
  'dg-forge-bg': 'dg-forge-bg.webp',
  'dg-anvil': 'dg-anvil.webp',
  'dg-cup': 'dg-cup.webp',
  'dg-rune-table': 'dg-rune-table.webp',
  // 1.1.0 하늘길 바위 3종(2026-12-10 Higgsfield, scripts/process_art_110c.py) — 없으면 회색 다각형
  'dg-sky-rock-1': 'dg-sky-rock-1.webp',
  'dg-sky-rock-2': 'dg-sky-rock-2.webp',
  'dg-sky-rock-3': 'dg-sky-rock-3.webp',
};
/** 로비·던전 목록에서 쓰는 작은 그림 */
export const DUNGEON_ICONS = ['ic-dungeon', 'dg-card-level', 'dg-card-equip', 'dg-card-rune'];
/** 미니게임에서 쓰는 기존 효과음(기획서 10절: 섞기 = 카드 넘김, 맞힘 = 보석, 꽝 = 패배) */
export const MINI_SFX = ['sfx-card-flip', 'sfx-gem', 'sfx-gem-big', 'sfx-defeat', 'sfx-hit', 'sfx-player-hit', 'sfx-ui-tap', 'sfx-victory', 'sfx-reward', 'sfx-upgrade'];

export function preloadDungeonArt(scene: Phaser.Scene, keys: string[] = Object.keys(DUNGEON_ART)): void {
  for (const k of keys) if (DUNGEON_ART[k] && !scene.textures.exists(k)) scene.load.image(k, `art/dungeon/${DUNGEON_ART[k]}`);
}

const GRADE_COLOR: Record<DungeonGrade, number> = { S: 0xffd34d, A: 0x7cf29a, B: 0x6fc3ff, C: 0xc9b6ff, F: 0x9aa3b8 };

export function rewardText(r: DungeonReward): { line: string; color: number } {
  if (r.kind === 'cards') return r.gold ? { line: `${DRAGONS[r.dragonId].short} Lv.40 — 골드 +${r.gold.toLocaleString()}`, color: COLOR.gold } : { line: `${DRAGONS[r.dragonId].short} 카드 +${r.count}`, color: COLOR.text };
  if (r.kind === 'equip') return { line: `[${RARITY_LABEL[r.item.rarity]}] ${equipDef(r.item.itemId)?.name ?? r.item.itemId}`, color: RARITY[r.item.rarity] };
  const name = SPECIALS.find((s) => s.id === r.rune)?.name ?? r.rune;
  return r.gold ? { line: `${name} — 골드 +${r.gold.toLocaleString()}`, color: COLOR.gold } : { line: `${name} 조각 +${r.fragments}`, color: 0xc9b6ff };
}

/**
 * 미니게임 장면의 공통 부모. 자식은 startGame()·onPaused()·onResumed()만 구현하고, 끝나면 end()를 부른다.
 * 뒤로가기 = 일시정지(계속·포기), 백그라운드 = 자동 일시정지. 포기 = 그 판을 실패로 정산(룬 찾기는 맞힌 만큼).
 */
export abstract class MiniGameScene extends Phaser.Scene {
  protected run!: PendingRun;
  protected practice = false;
  protected paused = false;
  protected over = false;
  private pauseUi: { close: () => void } | null = null;
  private started = false;
  /** 이 장면이 읽은 그림 키(나갈 때 해제) */
  protected artKeys: string[] = [];

  init(data: { run: PendingRun; practice?: boolean }): void {
    this.run = data.run;
    this.practice = !!data.practice;
    this.paused = false;
    this.over = false;
    this.started = false;
    this.pauseUi = null;
  }

  preload(): void {
    preloadDungeonArt(this, this.artKeys);
    preloadSfx(this, MINI_SFX);
  }

  protected abstract startGame(): void;
  protected abstract onPaused(): void;
  protected abstract onResumed(): void;
  /** 설명 화면 문구 */
  protected abstract howTo(): string;

  create(): void {
    playMusic(this, 'bgm-lobby');
    this.events.once('shutdown', () => this.release());
    this.input.keyboard?.on('keydown-ESC', () => this.onPlatformBack());
    this.buildScene();
    this.intro();
  }

  /** 배경·고정 그림(설명 전에 보임) */
  protected abstract buildScene(): void;

  /** 3초 설명: 탭하면 바로 시작 */
  private intro(): void {
    const def = DUNGEONS[this.run.dungeon];
    const dim = this.add.rectangle(360, 640, 720, 2000, 0x0b0d17, 0.82).setDepth(2000).setInteractive();
    const title = text(this, 360, 430, `${def.game}${this.practice ? ' · 연습' : ''}`, TYPE.title, COLOR.gold, true, true).setOrigin(0.5).setDepth(2001);
    const body = text(this, 360, 600, this.howTo(), TYPE.caption, COLOR.text, true, true).setOrigin(0.5).setAlign('center').setLineSpacing(10).setDepth(2001).setWordWrapWidth(620);
    const count = text(this, 360, 820, '3', TYPE.display, COLOR.text, true, true).setOrigin(0.5).setDepth(2001);
    const hint = text(this, 360, 900, '화면을 누르면 바로 시작', TYPE.tiny, COLOR.textSub, true, true).setOrigin(0.5).setDepth(2001);
    let n = 3;
    const go = () => {
      if (this.started) return;
      this.started = true;
      timer.remove();
      [dim, title, body, count, hint].forEach((o) => o.destroy());
      this.startGame();
    };
    const timer = this.time.addEvent({ delay: 1000, repeat: 2, callback: () => { n--; count.setText(String(Math.max(1, n))); if (n <= 0) go(); } });
    dim.once('pointerup', go);
  }

  onPlatformBack(): boolean {
    if (this.over) this.leave();
    else if (!this.started) this.leave(); // 설명 중 뒤로가기: 판은 이미 시작됨 → 정산은 다음 접속 때(포기와 같음)
    else if (this.paused) this.resume();
    else this.pause();
    return true;
  }

  onPlatformPause(): void {
    if (this.started && !this.over && !this.paused) this.pause();
  }

  protected pause(): void {
    if (this.paused || this.over) return;
    this.paused = true;
    this.onPaused();
    const m = modal(this, 560, 460, '일시정지', { closeOnBackdrop: false, ribbonColor: COLOR.violet, depth: 3000 });
    this.pauseUi = m;
    // 1.0.9: 미니게임 onPaused가 tweens.pauseAll()을 불러 팝업 등장 트윈(alpha 0 → 1)도 멈춤 → 일시정지 창이 안 보였음. 바로 다 보이게
    this.tweens.killTweensOf(m.box);
    m.box.setScale(1).setAlpha(1);
    m.body(text(this, 0, -80, this.practice ? '연습 판이에요' : '포기하면 이번 판은 실패로 끝나요\n(행동력·횟수는 돌아오지 않아요)', TYPE.tiny, COLOR.text, true, true).setOrigin(0.5).setAlign('center').setLineSpacing(6));
    m.body(button(this, -120, 80, 200, 72, '포기', () => this.giveUp(), { kind: 'danger', size: TYPE.caption }).root);
    m.body(button(this, 120, 80, 200, 72, '계속', () => this.resume(), { kind: 'cta', size: TYPE.caption }).root);
  }

  protected resume(): void {
    if (!this.paused) return;
    this.pauseUi?.close();
    this.pauseUi = null;
    this.paused = false;
    this.onResumed();
  }

  private giveUp(): void {
    this.pauseUi?.close();
    this.pauseUi = null;
    this.paused = false;
    this.end({ grade: 'F' }, ['포기했어요']);
  }

  /** 판 끝: 정산(연습은 보상 없음) → 결과 화면 */
  protected end(result: { grade?: DungeonGrade; hits?: number }, lines: string[]): void {
    if (this.over) return;
    this.over = true;
    const r = this.practice ? null : Dungeons.finish(this.run.id, result, gameNow());
    const grade = r?.ok ? r.grade : result.grade ?? null;
    const dim = this.add.rectangle(360, 640, 720, 2000, 0x0b0d17, 0.85).setDepth(2500).setInteractive();
    void dim;
    const D = 2501;
    text(this, 360, 300, this.practice ? '연습 끝!' : '결과', TYPE.title, COLOR.gold, true, true).setOrigin(0.5).setDepth(D);
    if (grade) {
      const g = text(this, 360, 470, grade === 'F' ? '실패' : grade, grade === 'F' ? TYPE.display : 160, GRADE_COLOR[grade], true, true).setOrigin(0.5).setDepth(D);
      g.setScale(0.2);
      this.tweens.add({ targets: g, scale: 1, duration: 420, ease: 'Back.Out' });
    }
    text(this, 360, grade ? 640 : 520, lines.join('\n'), TYPE.caption, COLOR.text, true, true).setOrigin(0.5).setAlign('center').setLineSpacing(8).setDepth(D);
    if (this.practice) {
      text(this, 360, 790, '연습 판은 보상이 없어요\n이제 행동력으로 도전해 보세요!', TYPE.caption, COLOR.textSub, true, true).setOrigin(0.5).setAlign('center').setLineSpacing(8).setDepth(D);
    } else if (r?.ok) {
      const rt = rewardText(r.reward);
      text(this, 360, 770, '받은 보상', TYPE.tiny, COLOR.textSub, true, true).setOrigin(0.5).setDepth(D);
      text(this, 360, 820, rt.line, TYPE.heading, rt.color, true, true).setOrigin(0.5).setDepth(D);
      if (r.achievements.length) text(this, 360, 890, r.achievements.map((a) => `업적 「${a.text}」 루비 +${a.rubies}`).join('\n'), TYPE.tiny, COLOR.gold, true, true).setOrigin(0.5).setAlign('center').setDepth(D);
      playSfx(this, grade === 'S' || (r.reward.kind === 'rune' && r.hits >= 5) ? 'sfx-victory' : 'sfx-reward', { channel: 'reward' });
    } else {
      text(this, 360, 800, '이미 정산된 판이에요', TYPE.caption, COLOR.textSub, true, true).setOrigin(0.5).setDepth(D);
    }
    const b = button(this, 360, 1040, 360, 84, '확인', () => this.leave(), { kind: 'cta', size: TYPE.heading });
    b.root.setDepth(D);
  }

  protected leave(): void {
    this.scene.start('dungeon');
  }

  /** 성능 규칙: 나갈 때 이 장면이 읽은 그림·미니게임 전용 소리를 내린다 */
  private release(): void {
    for (const k of this.artKeys) if (this.textures.exists(k)) this.textures.remove(k);
    for (const k of MINI_SFX) if (!UI_SFX_FILES.includes(k) && this.cache.audio.exists(k)) {
      this.sound.removeByKey(k);
      this.cache.audio.remove(k);
    }
  }
}
