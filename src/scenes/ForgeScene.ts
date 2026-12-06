import Phaser from 'phaser';
import { FORGE, forgeGrade, type ForgeTier } from '../data/dungeons';
import { MiniGameScene } from '../ui/dungeonUi';
import { text } from '../ui/kit';
import { COLOR, TYPE } from '../ui/theme';
import { playSfx } from '../systems/Sfx';

const GX = 80;
const GW = 560;
const GY = 820;

/** 바늘 위치(0~1). u = 한 번 왕복 안에서의 위치(0~1), uneven이면 가운데에서 빨라짐(끝에서 느림) */
export function needlePos(u: number, uneven: boolean): number {
  const half = u < 0.5 ? u * 2 : 2 - u * 2; // 0 → 1 → 0
  return uneven ? (1 - Math.cos(Math.PI * half)) / 2 : half;
}
/** 판정: 바늘 위치와 초록 가운데의 거리 → 2(초록)·1(노랑)·0(빨강) */
export function forgeScore(pos: number, center: number, t: Pick<ForgeTier, 'green' | 'yellow'>): number {
  const d = Math.abs(pos - center);
  if (d <= t.green / 2) return 2;
  if (d <= t.green / 2 + t.yellow) return 1;
  return 0;
}

/**
 * 장비 던전 「대장간 담금질」(기획서 v0.3 3-2): 왕복하는 바늘을 탭으로 멈추기 5번. 초록 2점·노랑 1점·빨강 0점.
 * 단계표(바늘 왕복 시간·초록·노랑 폭·초록 위치 이동·고르지 않은 속도·반대 방향 출발)는 src/data/dungeons.ts FORGE.tiers.
 * 판정은 탭 이벤트가 일어난 순간의 시각(event.timeStamp)으로 바늘 위치를 다시 계산한다(화면 프레임 지연 보정).
 */
export class ForgeScene extends MiniGameScene {
  private tier!: ForgeTier;
  private strike = 0;
  private score = 0;
  private results: number[] = [];
  private center = 0.5;
  private sweepMs = 1600;
  private reverse = false;
  /** 이번 두드림 바늘 시작 시각(performance.now 기준, 일시정지 시간만큼 뒤로 민다) */
  private t0 = 0;
  private pausedAt = 0;
  private waiting = false;
  private needle!: Phaser.GameObjects.Rectangle;
  private zones!: Phaser.GameObjects.Graphics;
  private hud!: Phaser.GameObjects.Text;
  private dots: Phaser.GameObjects.Arc[] = [];
  private hammer!: Phaser.GameObjects.Container;
  private blade!: Phaser.GameObjects.Rectangle;

  constructor() {
    super('dg-forge');
    this.artKeys = ['dg-forge-bg', 'dg-anvil'];
  }

  protected howTo(): string {
    const t = FORGE.tiers[(this.run.tier ?? 1) - 1];
    const extra = [t.moving && '초록 칸 위치가 매번 바뀌어요', t.uneven && '바늘 속도가 가운데에서 빨라져요', t.reverse && '2·4번째는 반대쪽에서 출발해요'].filter(Boolean);
    return `${this.run.tier ?? 1}단계 · 바늘이 초록 칸에 올 때 눌러요\n초록 2점 · 노랑 1점 · ${FORGE.strikes}번 두드려 ${FORGE.grade.S}점 이상이면 S${extra.length ? `\n${extra.join('\n')}` : ''}`;
  }

  protected buildScene(): void {
    this.tier = FORGE.tiers[Math.min(FORGE.maxTier, Math.max(1, this.run.tier ?? 1)) - 1];
    this.strike = 0;
    this.score = 0;
    this.results = [];
    this.waiting = false;
    this.dots = [];
    this.cameras.main.setBackgroundColor(0x2a1a14);
    if (this.textures.exists('dg-forge-bg')) this.add.image(360, 0, 'dg-forge-bg').setOrigin(0.5, 0).setScale(Math.max(1, (this.scale.height + 20) / 1290));
    else {
      const g = this.add.graphics();
      g.fillGradientStyle(0x3b2318, 0x3b2318, 0x120a08, 0x120a08, 1).fillRect(0, -200, 720, 1700);
      g.fillStyle(0xff7a1a, 0.18).fillCircle(360, 420, 260); // 화덕 불빛
    }
    // 모루 + 달군 칼날
    if (this.textures.exists('dg-anvil')) this.add.image(360, 640, 'dg-anvil').setDisplaySize(400, 351);
    else {
      this.add.rectangle(360, 600, 380, 70, 0x4a4f5c).setStrokeStyle(5, 0x14161c);
      this.add.rectangle(360, 680, 160, 110, 0x3a3e48).setStrokeStyle(5, 0x14161c);
    }
    this.blade = this.add.rectangle(345, 512, 250, 22, 0xff8a3a).setStrokeStyle(4, 0x2b1208);
    const head = this.add.rectangle(0, 0, 120, 60, 0x6b7280).setStrokeStyle(5, 0x14161c);
    const handle = this.add.rectangle(70, 50, 24, 150, 0x8a5a33).setStrokeStyle(4, 0x2b1208).setAngle(-30);
    this.hammer = this.add.container(470, 380, [handle, head]).setAngle(-25);
    // 게이지
    this.add.rectangle(360, GY, GW + 16, 86, 0x0b0d17).setStrokeStyle(4, 0x000000);
    this.zones = this.add.graphics();
    this.needle = this.add.rectangle(GX, GY, 10, 110, 0xffffff).setStrokeStyle(3, 0x0b0d17).setDepth(5);
    this.hud = text(this, 360, 160, '', TYPE.heading, COLOR.text, true, true).setOrigin(0.5);
    for (let i = 0; i < FORGE.strikes; i++) this.dots.push(this.add.circle(360 - 2 * 60 + i * 60, 960, 20, 0x3a3e48).setStrokeStyle(4, 0x0b0d17));
    text(this, 360, 1060, '화면 아무 곳이나 눌러 두드려요', TYPE.tiny, COLOR.textSub, true, true).setOrigin(0.5);
    this.drawHud();
    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => this.tap(p.event?.timeStamp));
    this.input.keyboard?.on('keydown-SPACE', (e: KeyboardEvent) => this.tap(e.timeStamp));
  }

  private drawHud(): void {
    this.hud.setText(`${this.run.tier ?? 1}단계 · ${Math.min(this.strike + 1, FORGE.strikes)}/${FORGE.strikes}번째 · ${this.score}점`);
  }

  protected startGame(): void {
    this.nextStrike();
  }

  private nextStrike(): void {
    const k = this.strike;
    const [a, b] = this.tier.sweepMs;
    this.sweepMs = a + ((b - a) * k) / Math.max(1, FORGE.strikes - 1);
    this.reverse = this.tier.reverse && (k === 1 || k === 3);
    const margin = this.tier.green / 2 + this.tier.yellow + 0.04;
    this.center = this.tier.moving ? Phaser.Math.FloatBetween(margin, 1 - margin) : 0.5;
    this.drawZones();
    this.t0 = performance.now();
    this.waiting = true;
    this.drawHud();
  }

  private drawZones(): void {
    const z = this.zones.clear();
    z.fillStyle(0xd84a3a, 1).fillRect(GX, GY - 34, GW, 68);
    const y0 = (this.center - this.tier.green / 2 - this.tier.yellow) * GW;
    z.fillStyle(0xffd23a, 1).fillRect(GX + y0, GY - 34, (this.tier.green + this.tier.yellow * 2) * GW, 68);
    z.fillStyle(0x3ddc84, 1).fillRect(GX + (this.center - this.tier.green / 2) * GW, GY - 34, this.tier.green * GW, 68);
  }

  /** 시각 at(performance.now 기준)의 바늘 위치 */
  private posAt(at: number): number {
    const u = (((at - this.t0) / this.sweepMs) % 1 + 1) % 1;
    const p = needlePos(u, this.tier.uneven);
    return this.reverse ? 1 - p : p;
  }

  update(): void {
    if (!this.waiting || this.paused || this.over) return;
    this.needle.x = GX + this.posAt(performance.now()) * GW;
  }

  private tap(at?: number): void {
    if (!this.waiting || this.paused || this.over) return;
    // 이벤트 시각이 performance.now와 같은 기준이면 그 순간으로, 아니면 지금
    const now = performance.now();
    const t = at && at > now - 500 && at <= now + 5 ? at : now;
    const pos = this.posAt(t);
    this.waiting = false;
    this.needle.x = GX + pos * GW;
    const s = forgeScore(pos, this.center, this.tier);
    this.score += s;
    this.results.push(s);
    this.dots[this.strike].setFillStyle(s === 2 ? 0x3ddc84 : s === 1 ? 0xffd23a : 0xd84a3a);
    this.swing(s);
    this.strike++;
    this.drawHud();
    this.time.delayedCall(650, () => {
      if (this.over) return;
      if (this.strike >= FORGE.strikes) this.finish();
      else this.nextStrike();
    });
  }

  private swing(s: number): void {
    this.tweens.add({ targets: this.hammer, angle: 30, x: 420, y: 470, duration: 90, yoyo: true, ease: 'Quad.In' });
    this.time.delayedCall(90, () => {
      playSfx(this, s === 2 ? 'sfx-gem-big' : s === 1 ? 'sfx-hit' : 'sfx-player-hit', { vol: 0.7 });
      this.cameras.main.shake(80, s === 2 ? 0.006 : 0.003);
      const n = s === 2 ? 14 : s === 1 ? 7 : 3;
      for (let i = 0; i < n; i++) {
        const sp = this.add.circle(360 + Phaser.Math.Between(-60, 60), 505, Phaser.Math.Between(3, 7), s === 2 ? 0xfff3a0 : 0xffa24a).setDepth(6);
        this.tweens.add({ targets: sp, x: sp.x + Phaser.Math.Between(-160, 160), y: sp.y - Phaser.Math.Between(60, 220), alpha: 0, duration: 420, onComplete: () => sp.destroy() });
      }
      const label = text(this, 360, 470, s === 2 ? '완벽!' : s === 1 ? '좋아요' : '빗나감', TYPE.heading, s === 2 ? 0x7cf29a : s === 1 ? 0xffd23a : 0xff8a80, true, true).setOrigin(0.5).setDepth(7);
      this.tweens.add({ targets: label, y: 420, alpha: 0, delay: 250, duration: 350, onComplete: () => label.destroy() });
      // 칼날이 점점 식어 단단해지는 표시
      this.blade.setFillStyle(Phaser.Display.Color.Interpolate.ColorWithColor(Phaser.Display.Color.ValueToColor(0xff8a3a), Phaser.Display.Color.ValueToColor(0xcfd6e0), FORGE.strikes, this.strike).color);
    });
  }

  protected onPaused(): void {
    this.pausedAt = performance.now();
    this.time.paused = true;
    this.tweens.pauseAll();
  }

  protected onResumed(): void {
    this.t0 += performance.now() - this.pausedAt; // 멈춘 동안 바늘이 움직인 것으로 치지 않음
    this.time.paused = false;
    this.tweens.resumeAll();
  }

  private finish(): void {
    const g = forgeGrade(this.score);
    this.end({ grade: g }, [`${this.score}점 / ${FORGE.strikes * 2}점 (${this.results.map((s) => (s === 2 ? '●' : s === 1 ? '◐' : '○')).join(' ')})`]);
  }
}
