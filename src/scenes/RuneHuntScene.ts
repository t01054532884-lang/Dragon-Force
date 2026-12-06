import Phaser from 'phaser';
import { RUNE_HUNT } from '../data/dungeons';
import { SPECIALS } from '../data/specials';
import { ART_FILES } from '../ui/art';
import { MiniGameScene } from '../ui/dungeonUi';
import { text } from '../ui/kit';
import { COLOR, TYPE } from '../ui/theme';
import { playSfx } from '../systems/Sfx';
import { eventRng } from '../systems/Progress';
import { Dungeons } from '../systems/Dungeon';

const SLOT_X = [180, 360, 540];
const CUP_Y = 875; // 탁자 그림(dg-rune-table)의 탁자 윗면 높이

/** 라운드 r의 섞기(판 씨앗으로 정해짐 — 앱을 다시 켜거나 그 라운드를 다시 보여 줘도 같음): 룬이 처음 들어가는 칸 + 맞바꿀 칸 쌍 */
export function huntRound(seed: number, round: number): { start: number; swaps: [number, number][] } {
  const rng = eventRng(seed, 1000 + round);
  const start = Math.floor(rng() * 3) % 3;
  const swaps: [number, number][] = [];
  for (let i = 0; i < RUNE_HUNT.rounds[round].swaps; i++) {
    const a = Math.floor(rng() * 3) % 3;
    const b = (a + 1 + (Math.floor(rng() * 2) % 2)) % 3;
    swaps.push([a, b]);
  }
  return { start, swaps };
}
/** 섞은 뒤 룬이 있는 칸 */
export function huntAnswer(seed: number, round: number): number {
  const { start, swaps } = huntRound(seed, round);
  let at = start;
  for (const [a, b] of swaps) at = at === a ? b : at === b ? a : at;
  return at;
}

/**
 * 룬 던전 「룬 찾기」(기획서 v0.3 3-3): 덮개 3개 중 하나에 이번 판의 룬을 넣고 섞는다 → 하나를 고른다. 맞히면 +3개, 틀리면 판 끝(맞힌 만큼 받음).
 * 덮개는 사라지거나 순간이동하지 않고 두 개씩 자리를 맞바꾸며 움직인다(눈으로 따라갈 수 있게). 라운드마다 섞는 횟수·속도가 늘어남.
 * 맞힐 때마다 저장(중간에 꺼져도 맞힌 만큼). 섞는 중에 멈추면(뒤로가기·백그라운드) 그 라운드를 처음부터 다시 보여 준다.
 */
export class RuneHuntScene extends MiniGameScene {
  private round = 0;
  private hits = 0;
  private cups: Phaser.GameObjects.Container[] = [];
  /** slotOf[cup] = 지금 그 덮개가 있는 칸 */
  private slotOf: number[] = [0, 1, 2];
  private runeCup = 0;
  private rune!: Phaser.GameObjects.Container;
  private phase: 'idle' | 'show' | 'shuffle' | 'pick' | 'reveal' = 'idle';
  private hud!: Phaser.GameObjects.Text;
  private msg!: Phaser.GameObjects.Text;
  private token = 0;

  constructor() {
    super('dg-rune');
    this.artKeys = ['dg-rune-table', 'dg-cup'];
  }

  private runeName(): string {
    return SPECIALS.find((s) => s.id === this.run.rune)?.name ?? '룬';
  }

  protected howTo(): string {
    return `${this.runeName()}이 숨어 있어요!\n덮개를 섞는 걸 잘 보고 룬이 든 덮개를 눌러요\n맞히면 조각 +${RUNE_HUNT.perHit} · 틀리면 끝(맞힌 만큼 받아요)\n${RUNE_HUNT.rounds.length}라운드 · 갈수록 빨라져요`;
  }

  preload(): void {
    super.preload();
    const k = `sp-${this.run.rune}`;
    if (ART_FILES[k] && !this.textures.exists(k)) this.load.image(k, `art/${ART_FILES[k]}`);
  }

  protected buildScene(): void {
    this.round = 0;
    this.hits = this.run.hits ?? 0;
    this.phase = 'idle';
    this.cups = [];
    this.slotOf = [0, 1, 2];
    this.cameras.main.setBackgroundColor(0x1f1630);
    if (this.textures.exists('dg-rune-table')) this.add.image(360, 0, 'dg-rune-table').setOrigin(0.5, 0).setScale(Math.max(1, (this.scale.height + 20) / 1290));
    else {
      const g = this.add.graphics();
      g.fillGradientStyle(0x2c1f47, 0x2c1f47, 0x120c1e, 0x120c1e, 1).fillRect(0, -200, 720, 1700);
      g.fillStyle(0x5a3a22, 1).fillRoundedRect(40, 780, 640, 260, 30); // 탁자
      g.lineStyle(6, 0x2b1a0e, 1).strokeRoundedRect(40, 780, 640, 260, 30);
      g.fillStyle(0x7b3fe4, 0.12).fillCircle(360, 560, 300);
    }
    const sp = SPECIALS.find((s) => s.id === this.run.rune);
    const key = `sp-${this.run.rune}`;
    const icon = this.textures.exists(key)
      ? this.add.image(0, 0, key).setDisplaySize(96, 96)
      : this.add.circle(0, 0, 44, sp?.color ?? 0x8a63ff).setStrokeStyle(5, 0xffffff);
    const glow = this.add.circle(0, 0, 60, 0xc9b6ff, 0.35);
    this.rune = this.add.container(SLOT_X[1], CUP_Y + 40, [glow, icon]).setDepth(4).setVisible(false);
    for (let i = 0; i < 3; i++) {
      const parts: Phaser.GameObjects.GameObject[] = [];
      if (this.textures.exists('dg-cup')) parts.push(this.add.image(0, 0, 'dg-cup').setDisplaySize(180, 139));
      else {
        // 임시 그림: 뒤집힌 금속 그릇
        const g = this.add.graphics();
        g.fillStyle(0x8b93a6, 1).fillEllipse(0, 50, 170, 40);
        g.fillStyle(0xaab3c7, 1).fillRoundedRect(-70, -70, 140, 120, { tl: 70, tr: 70, bl: 10, br: 10 });
        g.lineStyle(5, 0x23262f, 1).strokeRoundedRect(-70, -70, 140, 120, { tl: 70, tr: 70, bl: 10, br: 10 });
        g.fillStyle(0xffffff, 0.3).fillRoundedRect(-50, -55, 30, 70, 14);
        g.fillStyle(0x6a7184, 1).fillCircle(0, -78, 14);
        parts.push(g);
      }
      const c = this.add.container(SLOT_X[i], CUP_Y, parts).setDepth(5).setSize(170, 170);
      c.setInteractive({ useHandCursor: true });
      c.on('pointerup', () => this.pick(i));
      this.cups.push(c);
    }
    this.add.rectangle(360, 215, 720, 170, 0x0b0d17, 0.55); // 글자 뒤 어두운 띠(배경 그림 위에서 읽히게)
    this.hud = text(this, 360, 170, '', TYPE.heading, COLOR.text, true, true).setOrigin(0.5);
    this.msg = text(this, 360, 1110, '', TYPE.caption, COLOR.gold, true, true).setOrigin(0.5).setAlign('center');
    text(this, 360, 260, `이번 판의 룬: ${this.runeName()}`, TYPE.caption, 0xc9b6ff, true, true).setOrigin(0.5);
    this.drawHud();
  }

  private drawHud(): void {
    this.hud.setText(`${Math.min(this.round + 1, RUNE_HUNT.rounds.length)}/${RUNE_HUNT.rounds.length}라운드 · 맞힘 ${this.hits} · 조각 +${this.hits * RUNE_HUNT.perHit}`);
  }

  protected startGame(): void {
    // 앱을 다시 켜서 이어 온 판은 없음(중간 종료 = 맞힌 만큼 정산). 늘 1라운드부터 — 이미 맞힌 수가 있으면 그다음 라운드부터
    this.round = Math.min(this.hits, RUNE_HUNT.rounds.length - 1);
    this.playRound();
  }

  /** 라운드 보여 주기: 덮개 제자리 → 룬 넣기(덮개 들었다 내림) → 섞기 → 고르기 */
  private playRound(): void {
    const tok = ++this.token;
    this.tweens.killAll();
    this.drawHud();
    const seed = this.run.seed ?? 1;
    const { start, swaps } = huntRound(seed, this.round);
    this.slotOf = [0, 1, 2];
    this.cups.forEach((c, i) => c.setPosition(SLOT_X[i], CUP_Y).setAngle(0));
    this.runeCup = start;
    this.rune.setPosition(SLOT_X[start], CUP_Y + 40).setVisible(true).setAlpha(1);
    this.phase = 'show';
    this.msg.setText(`${this.runeName()}을 넣어요`).setColor('#ffc94d');
    const cup = this.cups[start];
    this.tweens.add({
      targets: cup, y: CUP_Y - 150, duration: 350, ease: 'Quad.Out', hold: 650, yoyo: true,
      onComplete: () => {
        if (tok !== this.token) return;
        this.rune.setVisible(false);
        this.phase = 'shuffle';
        this.msg.setText('잘 보세요!');
        this.shuffle(swaps, 0, tok);
      },
    });
  }

  private shuffle(swaps: [number, number][], i: number, tok: number): void {
    if (tok !== this.token) return;
    if (i >= swaps.length) {
      this.phase = 'pick';
      this.msg.setText('룬이 든 덮개를 눌러요');
      return;
    }
    const ms = RUNE_HUNT.rounds[this.round].swapMs;
    const [sa, sb] = swaps[i];
    const ca = this.slotOf.indexOf(sa);
    const cb = this.slotOf.indexOf(sb);
    this.slotOf[ca] = sb;
    this.slotOf[cb] = sa;
    playSfx(this, 'sfx-card-flip', { vol: 0.35 });
    // 두 덮개가 위·아래로 갈라져 둥글게 자리를 맞바꿈(순간이동 없음)
    const lift = 70 + Math.abs(sa - sb) * 25;
    this.tweens.add({ targets: this.cups[ca], x: SLOT_X[sb], duration: ms, ease: 'Sine.InOut' });
    this.tweens.add({ targets: this.cups[ca], y: CUP_Y - lift, duration: ms / 2, yoyo: true, ease: 'Sine.Out' });
    this.tweens.add({ targets: this.cups[cb], x: SLOT_X[sa], duration: ms, ease: 'Sine.InOut' });
    this.tweens.add({ targets: this.cups[cb], y: CUP_Y + 40, duration: ms / 2, yoyo: true, ease: 'Sine.Out' });
    this.cups[ca].setDepth(6);
    this.cups[cb].setDepth(5);
    this.time.delayedCall(ms + 30, () => this.shuffle(swaps, i + 1, tok));
  }

  private pick(cup: number): void {
    if (this.phase !== 'pick' || this.paused || this.over) return;
    this.phase = 'reveal';
    const hit = cup === this.runeCup;
    const slot = this.slotOf[cup];
    const ans = this.slotOf[this.runeCup];
    this.rune.setPosition(SLOT_X[ans], CUP_Y + 40).setVisible(true);
    this.tweens.add({ targets: this.cups[cup], y: CUP_Y - 150, duration: 260, ease: 'Quad.Out' });
    if (!hit) this.tweens.add({ targets: this.cups[this.runeCup], y: CUP_Y - 150, delay: 380, duration: 260, ease: 'Quad.Out' });
    if (hit) {
      this.hits++;
      if (!this.practice) Dungeons.runeHit(this.run.id, this.hits); // 맞힐 때마다 저장
      playSfx(this, this.hits >= RUNE_HUNT.rounds.length ? 'sfx-gem-big' : 'sfx-gem');
      this.msg.setText(`맞혔어요! 조각 +${RUNE_HUNT.perHit}`).setColor('#7cf29a');
      const fx = this.add.circle(SLOT_X[slot], CUP_Y + 40, 30, 0xc9b6ff, 0.7).setDepth(3);
      this.tweens.add({ targets: fx, scale: 4, alpha: 0, duration: 500, onComplete: () => fx.destroy() });
    } else {
      playSfx(this, 'sfx-defeat', { vol: 0.5, maxMs: 900 });
      this.msg.setText('꽝! 여기 있었어요').setColor('#ff8a80');
    }
    this.drawHud();
    this.time.delayedCall(1300, () => {
      if (this.over) return;
      if (!hit || this.hits >= RUNE_HUNT.rounds.length) return this.finish();
      this.round++;
      this.playRound();
    });
  }

  protected onPaused(): void {
    if (this.phase === 'show' || this.phase === 'shuffle') {
      // 섞는 중이면 그 라운드를 처음부터 다시(기획서 9절)
      this.token++;
      this.tweens.killAll();
      this.time.removeAllEvents();
      this.phase = 'idle';
    } else {
      this.time.paused = true;
      this.tweens.pauseAll();
    }
  }

  protected onResumed(): void {
    this.time.paused = false;
    this.tweens.resumeAll();
    if (this.phase === 'idle') this.playRound();
  }

  private finish(): void {
    this.end({ hits: this.hits }, [`${this.hits}번 맞혔어요 (${RUNE_HUNT.rounds.length}번 중)`]);
  }
}
