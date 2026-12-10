import Phaser from 'phaser';
import { SKY, skyGrade } from '../data/dungeons';
import { ART_FILES } from '../ui/art';
import { MiniGameScene } from '../ui/dungeonUi';
import { text } from '../ui/kit';
import { COLOR, TYPE } from '../ui/theme';
import { playSfx } from '../systems/Sfx';

const LANE_X = [190, 360, 530];
const PLAYER_Y = 1010;
type Kind = 'orb' | 'rock' | 'bolt';
interface Thing {
  kind: Kind;
  lane: number;
  obj: Phaser.GameObjects.GameObject & { y: number; x: number; destroy(): void };
  /** 번개: 예고 끝나는 시각 · 떨어지는 시각 끝 */
  warnUntil?: number;
  strikeUntil?: number;
  done?: boolean;
}

/**
 * 레벨업 던전 「용의 하늘길」(기획서 v0.3 3-1): 화면 왼쪽·오른쪽을 눌러 3갈래 길을 바꾼다. 40초 동안 카드 구슬을 줍고 바위·번개를 피한다.
 * 하트 3개(부딪히면 1개, 1초 무적). 하트를 모두 잃으면 그 자리에서 끝나고 등급이 한 단계 내려간다.
 * 생성 간격·속도는 임시 — 구슬은 약 0.8초마다(40초 약 46개), S 30개 = 약 2/3를 주워야 함.
 */
export class SkyScene extends MiniGameScene {
  private lane = 1;
  private player!: Phaser.GameObjects.Image | Phaser.GameObjects.Arc;
  private things: Thing[] = [];
  private elapsed = 0;
  private orbs = 0;
  private hearts: number = SKY.hearts;
  private invulnUntil = 0;
  private nextOrb = 0;
  private nextRock = 0;
  private nextBolt = 0;
  private running = false;
  private hud!: Phaser.GameObjects.Text;
  private timeBar!: Phaser.GameObjects.Rectangle;
  private bg: Phaser.GameObjects.TileSprite | null = null;
  private stripes: Phaser.GameObjects.Rectangle[] = [];
  private topKey = '';

  constructor() {
    super('dg-sky');
    this.artKeys = ['dg-sky-bg', 'dg-sky-rock-1', 'dg-sky-rock-2', 'dg-sky-rock-3'];
  }

  protected howTo(): string {
    return `화면 왼쪽·오른쪽을 눌러 길을 바꿔요\n카드 구슬을 줍고 바위와 번개를 피하세요\n${SKY.durationMs / 1000}초 · 하트 ${SKY.hearts}개 · 구슬 ${SKY.grade.S}개 이상이면 S`;
  }

  preload(): void {
    super.preload();
    this.topKey = `top-${this.run.dragonId ?? 'red'}`;
    if (ART_FILES[this.topKey] && !this.textures.exists(this.topKey)) this.load.image(this.topKey, `art/${ART_FILES[this.topKey]}`);
    if (!this.artKeys.includes(this.topKey)) this.artKeys = [...this.artKeys, this.topKey]; // 나갈 때 같이 내림(전투가 다시 읽음)
  }

  protected buildScene(): void {
    this.lane = 1;
    this.things = [];
    this.elapsed = 0;
    this.orbs = 0;
    this.hearts = SKY.hearts;
    this.invulnUntil = 0;
    this.nextOrb = 600;
    this.nextRock = 1400;
    this.nextBolt = 9000;
    this.running = false;
    this.stripes = [];
    this.cameras.main.setBackgroundColor(0x2a4a7a);
    if (this.textures.exists('dg-sky-bg')) this.bg = this.add.tileSprite(360, 640, 720, 1600, 'dg-sky-bg').setTileScale(1, 1);
    else {
      this.bg = null;
      // 임시 그림: 하늘 그라데이션 + 구름 줄무늬(그림을 받기 전)
      const g = this.add.graphics();
      g.fillGradientStyle(0x6fa8ff, 0x6fa8ff, 0x1d2f63, 0x1d2f63, 1).fillRect(0, -300, 720, 1900);
      for (let i = 0; i < 9; i++) this.stripes.push(this.add.rectangle(Phaser.Math.Between(80, 640), i * 180, Phaser.Math.Between(160, 300), 40, 0xffffff, 0.16));
    }
    for (const x of [275, 445]) this.add.rectangle(x, 640, 4, 1600, 0xffffff, 0.18);
    const key = this.textures.exists(this.topKey) ? this.topKey : this.textures.exists(`dragon-${this.run.dragonId ?? 'red'}`) ? `dragon-${this.run.dragonId ?? 'red'}` : '';
    this.player = key ? this.add.image(LANE_X[1], PLAYER_Y, key).setDisplaySize(130, 130).setDepth(10) : this.add.circle(LANE_X[1], PLAYER_Y, 50, COLOR.ember).setDepth(10);
    this.hud = text(this, 360, 150, '', TYPE.heading, COLOR.text, true, true).setOrigin(0.5).setDepth(20);
    this.add.rectangle(360, 205, 600, 16, 0x0b0d17, 0.6).setDepth(20);
    this.timeBar = this.add.rectangle(60, 205, 600, 16, COLOR.cta).setOrigin(0, 0.5).setDepth(21);
    this.drawHud();
    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => {
      if (!this.running || this.paused || this.over) return;
      this.move(p.worldX < 360 ? -1 : 1);
    });
    this.input.keyboard?.on('keydown-LEFT', () => this.running && !this.paused && this.move(-1));
    this.input.keyboard?.on('keydown-RIGHT', () => this.running && !this.paused && this.move(1));
  }

  protected startGame(): void {
    this.running = true;
  }

  protected onPaused(): void {
    this.tweens.pauseAll();
  }

  protected onResumed(): void {
    this.tweens.resumeAll();
  }

  private move(d: number): void {
    const n = Phaser.Math.Clamp(this.lane + d, 0, 2);
    if (n === this.lane) return;
    this.lane = n;
    playSfx(this, 'sfx-ui-tap', { vol: 0.5 });
    this.tweens.killTweensOf(this.player);
    this.tweens.add({ targets: this.player, x: LANE_X[n], duration: 110, ease: 'Quad.Out' });
  }

  private drawHud(): void {
    this.hud.setText(`구슬 ${this.orbs}   ${'❤'.repeat(this.hearts)}${'♡'.repeat(SKY.hearts - this.hearts)}   ${Math.max(0, Math.ceil((SKY.durationMs - this.elapsed) / 1000))}초`);
    this.timeBar.width = 600 * Math.max(0, 1 - this.elapsed / SKY.durationMs);
  }

  /** 떨어지는 속도(px/초): 420 → 720 */
  private speed(): number {
    return 420 + 300 * Math.min(1, this.elapsed / SKY.durationMs);
  }

  private freeLane(avoid: number[]): number {
    const lanes = [0, 1, 2].filter((l) => !avoid.includes(l));
    return lanes[Phaser.Math.Between(0, lanes.length - 1)];
  }

  private spawn(kind: Kind, lane: number): void {
    const x = LANE_X[lane];
    let obj: Thing['obj'];
    if (kind === 'orb') {
      if (this.textures.exists('ui-card')) obj = this.add.image(x, -60, 'ui-card').setDisplaySize(70, 70);
      else obj = this.add.circle(x, -60, 30, 0x7fe8ff).setStrokeStyle(5, 0xffffff);
      this.tweens.add({ targets: obj, scale: (obj as Phaser.GameObjects.Image).scale * 1.12, yoyo: true, repeat: -1, duration: 300 });
    } else if (kind === 'rock') {
      const rockKey = `dg-sky-rock-${Phaser.Math.Between(1, 3)}`;
      if (this.textures.exists(rockKey)) {
        // 그림 바위: 판정(60px)은 그대로, 보이는 크기 약 100px + 떨어지며 천천히 돎
        const rock = this.add.image(x, -80, rockKey).setDisplaySize(104, 104).setFlipX(Math.random() < 0.5).setAngle(Phaser.Math.Between(-20, 20));
        obj = rock;
        this.tweens.add({ targets: rock, angle: Math.random() < 0.5 ? '-=360' : '+=360', duration: Phaser.Math.Between(6000, 9000), repeat: -1 });
      } else obj = this.add.polygon(x, -80, [0, -46, 40, -20, 46, 24, 10, 46, -38, 30, -46, -14], 0x7a6a5a).setStrokeStyle(5, 0x2b2118);
    } else {
      obj = this.add.rectangle(x, 640, 150, 1600, 0xffe14d, 0.18).setStrokeStyle(4, 0xffe14d, 0.7);
    }
    (obj as Phaser.GameObjects.Shape).setDepth?.(5);
    const t: Thing = { kind, lane, obj };
    if (kind === 'bolt') {
      t.warnUntil = this.elapsed + 900;
      t.strikeUntil = this.elapsed + 1250;
      playSfx(this, 'sfx-warn', { vol: 0.4 });
    }
    this.things.push(t);
  }

  update(_t: number, dtRaw: number): void {
    if (!this.running || this.paused || this.over) return;
    const dt = Math.min(50, dtRaw);
    this.elapsed += dt;
    if (this.stripes.length) for (const s of this.stripes) s.y = ((s.y + dt * 0.25 + 100) % 1700) - 100;
    if (this.bg) this.bg.tilePositionY -= dt * 0.35;
    const v = this.speed();
    // 생성(임시 간격)
    const busy = this.things.filter((t) => t.kind !== 'orb' && !t.done && (t.kind === 'bolt' || (t.obj.y < 200))).map((t) => t.lane);
    if (this.elapsed >= this.nextOrb && this.elapsed < SKY.durationMs - 1500) {
      this.spawn('orb', this.freeLane(busy));
      this.nextOrb = this.elapsed + 820 - 180 * (this.elapsed / SKY.durationMs);
    }
    if (this.elapsed >= this.nextRock && this.elapsed < SKY.durationMs - 1200) {
      const n = this.elapsed > 20000 && Math.random() < 0.35 ? 2 : 1; // 후반에는 두 갈래를 막기도(한 갈래는 늘 비움)
      const lanes: number[] = [];
      for (let i = 0; i < n; i++) lanes.push(this.freeLane([...lanes, ...busy.filter((l) => this.things.some((t) => t.kind === 'bolt' && t.lane === l && !t.done))]));
      for (const l of new Set(lanes)) this.spawn('rock', l);
      this.nextRock = this.elapsed + 1250 - 450 * (this.elapsed / SKY.durationMs);
    }
    if (this.elapsed >= this.nextBolt && this.elapsed < SKY.durationMs - 2000) {
      this.spawn('bolt', Phaser.Math.Between(0, 2));
      this.nextBolt = this.elapsed + Phaser.Math.Between(4500, 7000);
    }
    const px = (this.player as Phaser.GameObjects.Image).x;
    const myLane = LANE_X.reduce((best, x, i) => (Math.abs(x - px) < Math.abs(LANE_X[best] - px) ? i : best), 0);
    for (const t of this.things) {
      if (t.done) continue;
      if (t.kind === 'bolt') {
        const o = t.obj as Phaser.GameObjects.Rectangle;
        if (this.elapsed < t.warnUntil!) o.setAlpha(0.5 + 0.5 * Math.sin(this.elapsed / 60));
        else if (this.elapsed < t.strikeUntil!) {
          if (o.fillAlpha < 0.6) {
            o.setFillStyle(0xfff6b0, 0.85);
            this.cameras.main.flash(80, 255, 250, 200);
          }
          if (myLane === t.lane) this.hit();
        } else {
          t.done = true;
          o.destroy();
        }
        continue;
      }
      t.obj.y += (v * dt) / 1000;
      if (Math.abs(t.obj.y - PLAYER_Y) < 60 && myLane === t.lane) {
        t.done = true;
        if (t.kind === 'orb') {
          this.orbs++;
          playSfx(this, 'sfx-gem', { vol: 0.6 });
          const fx = this.add.circle(t.obj.x, t.obj.y, 20, 0x7fe8ff, 0.8).setDepth(9);
          this.tweens.add({ targets: fx, scale: 3, alpha: 0, duration: 250, onComplete: () => fx.destroy() });
        } else this.hit();
        this.tweens.killTweensOf(t.obj); // 구슬 반짝임·바위 회전(무한 반복)을 같이 끝냄
        t.obj.destroy();
      } else if (t.obj.y > 1400) {
        t.done = true;
        this.tweens.killTweensOf(t.obj);
        t.obj.destroy();
      }
    }
    this.things = this.things.filter((t) => !t.done);
    this.drawHud();
    if (this.hearts <= 0 || this.elapsed >= SKY.durationMs) this.finish();
  }

  private hit(): void {
    if (this.elapsed < this.invulnUntil) return;
    this.hearts--;
    this.invulnUntil = this.elapsed + 1000;
    playSfx(this, 'sfx-player-hit');
    this.cameras.main.shake(150, 0.008);
    this.tweens.add({ targets: this.player, alpha: 0.3, yoyo: true, repeat: 4, duration: 100, onComplete: () => this.player.setAlpha(1) });
  }

  private finish(): void {
    this.running = false;
    // 1.1.0: 결과 화면 뒤에 떨어지던 바위·구슬이 '실패' 글자 뒤에 겹쳐 보이던 것 정리
    for (const t of this.things) {
      this.tweens.killTweensOf(t.obj);
      t.obj.destroy();
    }
    this.things = [];
    const g = skyGrade(this.orbs, this.hearts);
    const lines = [`카드 구슬 ${this.orbs}개${this.hearts <= 0 ? ' · 하트를 모두 잃어 한 등급 아래' : ''}`];
    this.end({ grade: g }, lines);
  }
}
