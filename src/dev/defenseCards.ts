/**
 * 챕터 2 디펜스 시험 맵 — 전술 카드(요청서 3-4 [변경 1], 3-4-1 [변경 2]).
 * 처치로 얻고, 방어선 아래 칸 4개에 쌓이며, 탭 = 사용, 0.4초 꾹 = 정보 창(게임 멈춤), 위치 카드는 조준(30% 속도·3초 자동).
 * 칸이 가득 차면 대기 칸 + 5초 타이머(게임 시간). 그림은 2팀 ch2 아트(칸 틀·아이콘·정보 창·조준 표시)만 씀.
 */
import Phaser from 'phaser';
import { text as ktext } from '../ui/kit';
import { COLOR, TYPE } from '../ui/theme';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;

export type CardId = 'berserk' | 'firestrike' | 'hourglass' | 'healcrystal' | 'barrier' | 'ult';
export interface CardDef {
  id: CardId;
  name: string;
  /** 칸에 보이는 아주 짧은 한 줄 */
  short: string;
  /** 꾹 누르기 정보 창 */
  detail: string;
  weight: number;
  /** 위치를 찍어 쓰는 카드 */
  aim: boolean;
  icon: string;
}

/** 카드 정의는 이 표 한 곳(정식 10종으로 늘릴 때 여기만) */
export const DEF_CARDS: CardDef[] = [
  { id: 'berserk', name: '광폭화', short: '5초 공속 2배', detail: '세 드래곤의 공격 속도가\n5초 동안 2배가 돼요.', weight: 30, aim: false, icon: 'ch2-item-berserk' },
  { id: 'firestrike', name: '화염 폭격', short: '찍은 곳 폭발', detail: '찍은 곳 반지름 3m에\n메인 공격력 800% 피해를 줘요.\n탭하면 조준, 3초 지나면 적이 많은 곳에 자동.', weight: 30, aim: true, icon: 'ch2-item-firestrike' },
  { id: 'hourglass', name: '시간의 모래시계', short: '적만 느리게', detail: '5초 동안 적의 이동과\n공격 속도가 절반이 돼요.\n드래곤은 그대로예요.', weight: 20, aim: false, icon: 'ch2-item-hourglass' },
  { id: 'healcrystal', name: '회복의 수정', short: '방어선 회복', detail: '방어선 HP를 최대치의\n10%만큼 채워요.\n한 판에 2장까지 나와요.', weight: 20, aim: false, icon: 'ch2-item-healcrystal' },
  // 요청서 10절(12/20): 3초 동안 방어선 피해 0. 방어선 30% 이하면 가중치 ×2. 아이콘·연출 2팀 d897912
  { id: 'barrier', name: '비늘 장벽', short: '3초 피해 0', detail: '3초 동안 방어선이\n피해를 받지 않아요.', weight: 20, aim: false, icon: 'ch2-item-scalewall' },
  // [변경 4] 메인 드래곤 필살기(버튼 대신 카드로만). 시험 가중치 10(정식 5). 아이콘은 판마다 메인 드래곤 필살기 그림(sig-<id>)으로 바꿔 낌
  { id: 'ult', name: '필살기', short: '메인 필살기', detail: '메인 드래곤의 필살기가\n한 번 나가요.', weight: 10, aim: false, icon: 'sig-red' },
];

/** 규칙 상수(대표님 답에 따라 바꿀 곳) */
export const CARD_RULES = {
  /** 일반 적 이만큼(무작위) 잡을 때마다 1장. 엘리트는 확정 1장 */
  /** 기획 초반 60초: 첫 전술 카드만 처치 50 [임시] */
  firstKills: 50,
  killsPer: [80, 100] as [number, number], // 요청서 10절(12/20): 25~35 → 80~100, 목표 판당 12~15장
  slots: 4,
  holdMs: 400,
  /** 칸이 가득 찼을 때: 'wait' 대기 칸(변경 2) · 'discard' 버림 · 'replaceOldest' 가장 오래된 카드와 교체 */
  whenFull: 'wait' as 'wait' | 'discard' | 'replaceOldest',
  waitMs: 5000,
  /** 3-4-2 카드 간격: 한 장 나오면 이 시간(게임 시간) 동안 다음 카드 안 나옴 */
  gapMs: 20000, // 요청서 10절: 8초 → 20초
  /** 회복의 수정 판당 최대 장수 */
  healMax: 2,
  /** 방어선이 이 비율 이하면 비늘 장벽 가중치 × barrierLowMult */
  barrierLow: 0.3,
  barrierLowMult: 2,
  /** 간격·대기 중 잡은 엘리트 카드 예약 최대 */
  eliteHold: 2,
  aimSlow: 0.3,
  aimAutoMs: 3000,
};

export const ALL_CARD_ART = ['ch2-item-slot', 'ch2-info-panel', 'ch2-aim', ...DEF_CARDS.filter((c) => c.icon.startsWith('ch2-')).map((c) => c.icon)];

/** 카드 칸이 Defense에 바라는 것 */
export interface CardOwner {
  readonly s: Any;
  readonly view: Phaser.Geom.Rectangle;
  readonly lineY: number;
  readonly depthOn: boolean;
  applyCard(c: CardDef, x?: number, y?: number): void;
  densest(): { x: number; y: number; n: number };
  setAimSlow(on: boolean): void;
  /** 방어선 남은 비율(0~1) */
  linePct(): number;
  /** 전술 카드 칸 수(요새 '카드 칸' 강화면 5, 없으면 CARD_RULES.slots) */
  readonly cardSlots?: number;
}

type Which = number | 'wait';
const D = 930;

export class CardBar {
  hand: CardDef[] = [];
  wait: { card: CardDef; left: number } | null = null;
  aiming: { card: CardDef; which: Which; left: number; x: number; y: number } | null = null;
  info: Phaser.GameObjects.GameObject[] | null = null;
  readonly log = {
    got: 0, used: {} as Record<string, number>, gotBy: {} as Record<string, number>, dropped: 0, waited: 0, waitIn: 0, waitLost: 0, aimAuto: 0, aimCancel: 0,
    /** 카드가 나온 게임 시각(초)·출처·간 곳 — 끝 기준 17 확인용 */
    emits: [] as { t: number; src: 'normal' | 'elite'; to: 'slot' | 'wait' | 'drop' }[],
    /** 대기 중이라 세지 않은 처치 */
    notCounted: 0,
    /** 예약됐던 엘리트 카드 */
    eliteHeld: 0,
    /** 간격 중에 목표를 채워 쌓아 둔 일반 카드 */
    normalHeld: 0,
  };
  private kills = 0;
  private next = 30;
  /** 게임 시간(ms) */
  private t = 0;
  gapLeft = 0;
  /** 간격 중 목표를 채운 일반 카드(최대 1) */
  private normalPend = false;
  /** 예약된 엘리트 카드 수(최대 eliteHold) */
  eliteQ = 0;
  private slotUi: { frame: Phaser.GameObjects.Image; icon: Phaser.GameObjects.Image; name: Phaser.GameObjects.Text; short: Phaser.GameObjects.Text; x: number; y: number; fitKey?: string }[] = [];
  private waitUi!: { frame: Phaser.GameObjects.Image; icon: Phaser.GameObjects.Image; ring: Phaser.GameObjects.Image; num: Phaser.GameObjects.Text; x: number; y: number };
  private aimImg!: Phaser.GameObjects.Image;
  private aimZone!: Phaser.GameObjects.Zone;
  private aimText!: Phaser.GameObjects.Text;
  private press: { which: Which; timer: number } | null = null;
  private infoPrev: { mode: string } | null = null;

  constructor(private o: CardOwner) {
    this.next = CARD_RULES.firstKills;
    this.build();
  }

  private get s(): Any {
    return this.o.s;
  }

  /** 이 판의 칸 수 */
  get slots(): number {
    return Math.max(1, Math.min(5, this.o.cardSlots ?? CARD_RULES.slots));
  }

  private roll(): number {
    const [a, b] = CARD_RULES.killsPer;
    return a + Math.floor(this.s.rng.frac() * (b - a + 1));
  }

  /** 지금 뽑을 때의 가중치(회복은 판당 healMax장, 방어선이 낮으면 비늘 장벽 ×2) */
  weightOf(c: CardDef): number {
    if (c.id === 'healcrystal' && (this.log.gotBy.healcrystal ?? 0) >= CARD_RULES.healMax) return 0;
    if (c.id === 'barrier' && this.o.linePct() <= CARD_RULES.barrierLow) return c.weight * CARD_RULES.barrierLowMult;
    return c.weight;
  }

  pick(): CardDef {
    const tot = DEF_CARDS.reduce((t, c) => t + this.weightOf(c), 0);
    let r = this.s.rng.frac() * tot;
    for (const c of DEF_CARDS) if ((r -= this.weightOf(c)) < 0) return c;
    return DEF_CARDS[0];
  }

  // ───────── 화면 ─────────
  private build(): void {
    const s = this.s;
    const H = s.scale.height;
    const y = H - 120;
    // 4칸은 예전 자리 그대로, 5칸(요새 '카드 칸')은 대기 칸(x 644)과 안 겹치게 좁혀 줄 세움 — 2팀이 화면 다듬을 자리
    const five = this.slots >= 5;
    const xs = five ? [70, 184, 298, 412, 526] : [90, 228, 366, 504];
    const sz = five ? 104 : 112;
    const has = (k: string) => s.textures.exists(k);
    xs.forEach((x, i) => {
      const frame = s.add.image(x, y, has('ch2-item-slot') ? 'ch2-item-slot' : 'item-box').setDisplaySize(sz, sz).setScrollFactor(0).setDepth(D + 1);
      const icon = s.add.image(x, y, 'ch2-item-slot').setDisplaySize(sz * 0.75, sz * 0.75).setScrollFactor(0).setDepth(D).setVisible(false);
      const name = ktext(s, x, y + 66, '', 17, COLOR.text, true, true).setOrigin(0.5).setScrollFactor(0).setDepth(D + 2);
      const short = ktext(s, x, y + 88, '', 14, COLOR.gold, true, true).setOrigin(0.5).setScrollFactor(0).setDepth(D + 2);
      frame.setInteractive({ useHandCursor: true }).on('pointerdown', (_p: Any, _x: number, _y: number, ev: Any) => {
        ev?.stopPropagation?.();
        this.down(i);
      });
      this.slotUi.push({ frame, icon, name, short, x, y });
    });
    // 대기 칸: 칸 줄 오른쪽 위(같은 칸 틀 그림을 작게), 위에 줄어드는 원(조준 표시 그림) + 남은 초
    const wx = 644, wy = y - 70;
    const frame = s.add.image(wx, wy, has('ch2-item-slot') ? 'ch2-item-slot' : 'item-box').setDisplaySize(90, 90).setScrollFactor(0).setDepth(D + 1).setVisible(false);
    const icon = s.add.image(wx, wy, 'ch2-item-slot').setDisplaySize(66, 66).setScrollFactor(0).setDepth(D).setVisible(false);
    const ring = s.add.image(wx, wy - 72, has('ch2-aim') ? 'ch2-aim' : 'ch2-item-slot').setDisplaySize(52, 52).setScrollFactor(0).setDepth(D + 1).setVisible(false);
    const num = ktext(s, wx, wy - 72, '', 22, COLOR.text, true, true).setOrigin(0.5).setScrollFactor(0).setDepth(D + 2).setVisible(false);
    frame.setInteractive({ useHandCursor: true }).on('pointerdown', (_p: Any, _x: number, _y: number, ev: Any) => {
      ev?.stopPropagation?.();
      this.down('wait');
    });
    this.waitUi = { frame, icon, ring, num, x: wx, y: wy };
    // 조준: 화면 전체 터치(칸보다 아래 깊이) + 범위 표시
    this.aimZone = s.add.zone(360, H / 2, 720, H).setScrollFactor(0).setDepth(D - 1).setInteractive().setVisible(false);
    this.aimZone.disableInteractive();
    this.aimZone.on('pointerdown', (p: Phaser.Input.Pointer, _x: number, _y: number, ev: Any) => {
      ev?.stopPropagation?.();
      if (this.aiming) this.fire(p.worldX, p.worldY);
    });
    this.aimImg = s.add.image(0, 0, has('ch2-aim') ? 'ch2-aim' : 'skill-meteor').setDepth(8.9).setAlpha(0.85).setVisible(false);
    this.aimText = ktext(s, 360, 300, '', TYPE.body, COLOR.gold, true, true).setOrigin(0.5).setScrollFactor(0).setDepth(D + 2).setVisible(false);
    s.input.on('pointermove', (p: Phaser.Input.Pointer) => {
      if (this.aiming && p.isDown) this.moveAim(p.worldX, p.worldY);
      else if (this.aiming) this.moveAim(p.worldX, p.worldY);
    });
    s.input.on('pointerup', () => this.up());
    s.input.on('pointerupoutside', () => this.up());
    this.draw();
  }

  draw(): void {
    this.slotUi.forEach((u, i) => {
      const c = this.hand[i];
      u.frame.setAlpha(c ? 1 : 0.55);
      u.icon.setVisible(!!c);
      if (c) u.icon.setTexture(this.s.textures.exists(c.icon) ? c.icon : 'ch2-item-slot').setDisplaySize(u.frame.displayWidth * 0.75, u.frame.displayWidth * 0.75);
      u.icon.setAlpha(this.aiming && this.aiming.which === i ? 0.45 : 1);
      // 12/24 영어 화면: 칸 이름(Hourglass of Time)이 옆 칸 이름과 겹침 → 칸 간격 안에 들어올 때까지 글자만 줄임
      // 2팀 ch2-perf3: draw는 매 프레임 불려서, 이름 · 칸 수가 바뀔 때만 다시 맞춤(매번 기본 크기로 되돌렸다 줄이면 글자를 프레임마다 여러 번 다시 그림)
      const room = (this.slots >= 5 ? 114 : 138) - 8;
      const fitKey = `${c ? c.name : ''}\u0000${c ? c.short : ''}\u0000${room}`;
      if (u.fitKey !== fitKey) {
        u.fitKey = fitKey;
        u.name.setText(c ? c.name : '');
        u.short.setText(c ? c.short : '');
        for (const [t, base] of [[u.name, 17], [u.short, 14]] as const) {
          t.setFontSize(base);
          for (let px = base; t.width > room && px > 10; ) t.setFontSize(--px);
        }
      }
    });
    const w = this.wait;
    const W = this.waitUi;
    W.frame.setVisible(!!w);
    W.icon.setVisible(!!w);
    W.ring.setVisible(!!w);
    W.num.setVisible(!!w);
    if (w) {
      W.icon.setTexture(this.s.textures.exists(w.card.icon) ? w.card.icon : 'ch2-item-slot').setDisplaySize(66, 66);
      const r = Math.max(0, w.left / CARD_RULES.waitMs);
      W.ring.setDisplaySize(14 + 44 * r, 14 + 44 * r); // 줄어드는 원
      W.num.setText(`${Math.ceil(w.left / 1000)}`);
    }
  }

  // ───────── 얻기 ─────────
  /** 3-4-2: 간격(8초)·대기 중에는 카드가 안 나옴. 대기 중엔 처치도 안 셈. 엘리트는 최대 2장 예약 */
  private get blocked(): boolean {
    return this.gapLeft > 0 || !!this.wait;
  }

  onKill(rank: string, x: number, y: number): void {
    if (rank === 'normal') {
      if (this.wait) {
        this.log.notCounted++;
        return;
      }
      if (this.normalPend) return; // 쌓이는 건 1장까지
      if (++this.kills >= this.next) {
        this.kills = 0;
        this.next = this.roll();
        if (this.blocked) {
          this.normalPend = true;
          this.log.normalHeld++;
        } else this.emit('normal', x, y);
      }
    } else if (rank === 'elite') {
      if (this.blocked) {
        if (this.eliteQ < CARD_RULES.eliteHold) {
          this.eliteQ++;
          this.log.eliteHeld++;
        }
      } else this.emit('elite', x, y);
    }
  }

  /** 카드 한 장 나옴 → 칸 또는 대기, 그 순간 간격 다시 셈 */
  /** 첫 전술 카드 시각(ms, -1 = 아직) */
  firstAt = -1;
  private emit(src: 'normal' | 'elite', x?: number, y?: number): void {
    if (this.firstAt < 0) this.firstAt = Math.round(this.t);
    const to = this.gain(this.pick(), x, y);
    this.log.emits.push({ t: Math.round(this.t / 100) / 10, src, to });
    this.gapLeft = CARD_RULES.gapMs;
  }

  gain(c: CardDef, x?: number, y?: number): 'slot' | 'wait' | 'drop' {
    this.log.got++;
    this.log.gotBy[c.id] = (this.log.gotBy[c.id] ?? 0) + 1;
    let to: 'slot' | 'wait' | 'drop' = 'slot';
    if (this.hand.length < this.slots) {
      this.hand.push(c);
      this.fly(c, x, y, this.slotUi[this.hand.length - 1]);
    } else if (CARD_RULES.whenFull === 'replaceOldest') {
      this.hand.shift();
      this.hand.push(c);
      this.fly(c, x, y, this.slotUi[this.hand.length - 1]);
    } else if (CARD_RULES.whenFull === 'wait' && !this.wait) {
      this.wait = { card: c, left: CARD_RULES.waitMs };
      this.log.waited++;
      to = 'wait';
      this.fly(c, x, y, this.waitUi);
    } else {
      this.log.dropped++;
      to = 'drop';
      this.toast(`${c.name} 버림`);
    }
    this.draw();
    return to;
  }

  /** 처치 자리에서 칸으로 날아가는 짧은 연출(카드 아이콘 그림) */
  private fly(c: CardDef, x: number | undefined, y: number | undefined, to: { x: number; y: number }): void {
    const s = this.s;
    if (x == null || y == null || !s.textures.exists(c.icon)) return;
    const im = s.add.image(x - this.o.view.x, y - this.o.view.y, c.icon).setScrollFactor(0).setDepth(D + 3).setDisplaySize(60, 60);
    s.tweens.add({ targets: im, x: to.x, y: to.y, duration: 380, ease: 'Cubic.In', onComplete: () => im.destroy() });
  }

  private toast(t: string): void {
    const s = this.s;
    const tx = ktext(s, this.waitUi.x - 30, this.waitUi.y - 120, t, 18, 0xff8a80, true, true).setOrigin(0.5).setScrollFactor(0).setDepth(D + 3);
    s.tweens.add({ targets: tx, y: tx.y - 24, alpha: 0, delay: 700, duration: 300, onComplete: () => tx.destroy() });
  }

  // ───────── 누르기 ─────────
  private down(which: Which): void {
    if (this.info || this.s.mode !== 'play') return;
    const c = which === 'wait' ? this.wait?.card : this.hand[which];
    if (!c) return;
    this.cancelPress();
    this.press = { which, timer: window.setTimeout(() => this.openInfo(which), CARD_RULES.holdMs) };
  }

  private cancelPress(): void {
    if (this.press) window.clearTimeout(this.press.timer);
    this.press = null;
  }

  private up(): void {
    if (this.info) {
      this.closeInfo(); // 손 떼면 닫힘(카드는 안 씀)
      return;
    }
    const p = this.press;
    this.cancelPress();
    if (p) this.tap(p.which);
  }

  /** 탭(봇·시험도 이걸 부름) */
  tap(which: Which): boolean {
    if (this.s.mode !== 'play') return false;
    const c = which === 'wait' ? this.wait?.card : this.hand[which];
    if (!c) return false;
    if (this.aiming) {
      const same = this.aiming.which === which;
      this.endAim();
      if (same) {
        this.log.aimCancel++;
        return false; // 같은 카드 다시 탭 = 취소(카드 남음)
      }
    }
    if (c.aim) {
      const d = this.o.densest();
      this.aiming = { card: c, which, left: CARD_RULES.aimAutoMs, x: d.x, y: d.y };
      this.o.setAimSlow(true);
      this.aimZone.setInteractive();
      this.aimText.setText('전장을 찍어요. 다시 누르면 취소').setVisible(true);
      this.moveAim(d.x, d.y);
      this.aimImg.setVisible(true);
      this.draw();
      return true;
    }
    this.take(which);
    this.o.applyCard(c);
    return true;
  }

  private take(which: Which): void {
    const c = which === 'wait' ? this.wait?.card : this.hand[which];
    if (!c) return;
    this.log.used[c.id] = (this.log.used[c.id] ?? 0) + 1;
    if (which === 'wait') this.wait = null;
    else this.hand.splice(which, 1);
    // 빈칸이 생기면 대기 카드가 들어감
    if (this.wait && this.hand.length < this.slots) {
      this.hand.push(this.wait.card);
      this.fly(this.wait.card, this.waitUi.x + this.o.view.x, this.waitUi.y + this.o.view.y, this.slotUi[this.hand.length - 1]);
      this.wait = null;
      this.log.waitIn++;
    }
    this.draw();
  }

  private moveAim(x: number, y: number): void {
    if (!this.aiming) return;
    const yy = Math.min(y, this.o.lineY - 10);
    this.aiming.x = x;
    this.aiming.y = yy;
    const r = 3 * 50; // 3m
    this.aimImg.setPosition(x, yy).setDisplaySize(r * 2, r * 2 * (this.o.depthOn ? 0.6 : 1));
  }

  /** 조준 중 전장 찍기(봇·시험도 이걸 부름) */
  fire(x: number, y: number): boolean {
    const a = this.aiming;
    if (!a) return false;
    this.moveAim(x, y);
    const px = a.x, py = a.y;
    this.endAim();
    this.take(a.which);
    this.o.applyCard(a.card, px, py);
    return true;
  }

  private endAim(): void {
    this.aiming = null;
    this.o.setAimSlow(false);
    this.aimZone.disableInteractive();
    this.aimImg.setVisible(false);
    this.aimText.setVisible(false);
    this.draw();
  }

  // ───────── 꾹 누르기 정보 창 ─────────
  private openInfo(which: Which): void {
    this.press = null;
    const s = this.s;
    const c = which === 'wait' ? this.wait?.card : this.hand[which];
    if (!c || s.mode !== 'play') return;
    this.infoPrev = { mode: s.mode };
    s.mode = 'info'; // GameScene.update가 'play'가 아니면 멈춤 → 웨이브·대기·모래시계 시간도 멈춤
    s.physics.pause();
    s.time.paused = true;
    s.tweens.pauseAll();
    const H = s.scale.height;
    const cy = H / 2 - 40;
    const objs: Phaser.GameObjects.GameObject[] = [];
    const add = <T extends Phaser.GameObjects.GameObject>(o: T): T => {
      (o as Any).setScrollFactor(0).setDepth(D + 20);
      objs.push(o);
      return o;
    };
    if (s.textures.exists('ch2-info-panel')) add(s.add.nineslice(360, cy, 'ch2-info-panel', undefined, 600, 420, 70, 70, 70, 70));
    if (s.textures.exists(c.icon)) add(s.add.image(360, cy - 110, c.icon).setDisplaySize(120, 120));
    add(ktext(s, 360, cy - 20, c.name, 32, COLOR.gold, true, true).setOrigin(0.5));
    add(ktext(s, 360, cy + 70, c.detail, 22, COLOR.text, true, true, { align: 'center', lineSpacing: 8 }).setOrigin(0.5));
    this.info = objs;
  }

  private closeInfo(): void {
    const s = this.s;
    this.info?.forEach((o) => o.destroy());
    this.info = null;
    if (this.infoPrev && s.mode === 'info') {
      s.mode = this.infoPrev.mode;
      s.physics.resume();
      s.time.paused = false;
      s.tweens.resumeAll();
    }
    this.infoPrev = null;
  }

  /** 시험·스크린샷용: 꾹 누르기와 같은 창 */
  holdForTest(which: Which): void {
    this.openInfo(which);
  }
  releaseForTest(): void {
    this.up();
  }

  // ───────── 시간 ─────────
  /** delta = 게임 시간(조준 중 30%), raw = 실제 시간 */
  update(delta: number, raw: number): void {
    this.t += delta;
    if (this.gapLeft > 0) this.gapLeft -= delta;
    if (!this.blocked) {
      // 간격·대기가 끝나면: 예약된 엘리트 먼저, 그다음 쌓아 둔 일반 1장
      if (this.eliteQ > 0) {
        this.eliteQ--;
        this.emit('elite');
      } else if (this.normalPend) {
        this.normalPend = false;
        this.emit('normal');
      }
    }
    if (this.aiming) {
      this.aiming.left -= raw;
      if (this.aiming.left <= 0) {
        const d = this.o.densest(); // 3초 안에 안 찍으면 몬스터가 가장 많은 곳
        this.log.aimAuto++;
        this.fire(d.x, d.y);
      }
    }
    if (this.wait) {
      this.wait.left -= delta;
      if (this.wait.left <= 0) {
        this.wait = null;
        this.log.waitLost++;
        this.toast('대기 카드 사라짐');
      }
    }
    this.draw();
  }

  destroy(): void {
    this.cancelPress();
    if (this.info) this.closeInfo();
  }
}
