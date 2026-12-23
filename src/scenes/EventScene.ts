import Phaser from 'phaser';
import { makeTextures } from '../textures';
import { DRAGONS, type DragonId } from '../data/dragons';
import { WINTER_2026 as EV, WINTER_DRAGON, type RouletteReward } from '../data/events';
import { ESSENCE, econRarity } from '../data/economy';
import { attendanceActive, attendanceDate, attendanceDay, attendanceDays, attendanceReward, attendedDaysCount, attendedToday, eventActive, eventState, Progress, spinsAvailable, type SpinResult } from '../systems/Progress';
import { FONT, gameNow } from '../ui/widgets';
import { preloadArt, preloadKeys } from '../ui/art';
import { badge, button, glyph, modal, text, type KitButton } from '../ui/kit';
import { tabs } from '../ui/kit2';
import { popPurchase, screenFrame, type ScreenFrame } from '../ui/screen';
import { COLOR, TYPE } from '../ui/theme';
import { fullH } from '../ui/layout';
import { getLang, tr } from '../i18n';
import { chanceNotice } from '../data/regionNotice';
import { playSfx } from '../systems/Sfx';
import { rouletteResultFx, type RouletteFxResult } from '../ui/rouletteFx';
import { dragonUnlock } from '../ui/celebrate';
import { landingRotation, normAngle, slotUnderPointer, wheelSpans } from '../ui/wheelMath';

const KST = 9 * 3600_000;
const fmtKst = (t: number) => {
  const d = new Date(t + KST);
  return `${d.getUTCMonth() + 1}/${d.getUTCDate()} ${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')}`;
};

/**
 * 2026 크리스마스 이벤트 "드래곤의 겨울 축제"(기획 v1.3): 행운 룰렛(정상 종료 5판마다 1회, 누적 보상) + 7일 반복 출석.
 * 확률·보상 표는 `src/data/events.ts`를 그대로 읽어 보여 준다(설정과 화면이 어긋나지 않게).
 * 8단계 v2.0 C: 공통 머리줄·리본(겨울 파랑)·하단 탭, 시안 형식 탭·버튼. 눈송이 배경은 유지.
 */
const ADVENT_ART = ['advent-village', 'advent-window-closed', 'advent-window-open'];
/** 1.1.0 그림 룰렛판(행운 룰렛): 테두리·칸 바탕 2·발톱 포인터·가운데 버튼. 이 화면에서만 읽고 나가면 내림 */
const RL_ART = ['rl-wheel-rim', 'rl-slice-ice', 'rl-slice-snow', 'rl-pointer', 'rl-hub'];
/** 테두리 그림(633×640) 안 원 중심·바깥 반지름(px)과 전구 23개 자리(각도°, 반지름px) — 그림에서 잰 값(위 용 장식·이음쇠 자리는 전구 없음) */
const RIM = { w: 633, h: 640, cx: 316, cy: 326, outer: 313, inner: 238 };
const RIM_BULBS: ReadonlyArray<readonly [number, number]> = [
  [-177.4, 278], [-164.9, 280], [-152.7, 282], [-140.6, 283], [-121.5, 282], [-58.8, 280], [-39.5, 283], [-27.3, 282],
  [-15.1, 279], [-2.5, 278], [10.0, 274], [22.7, 270], [35.2, 268], [53.1, 267], [65.4, 268], [77.5, 269], [89.9, 269],
  [102.3, 268], [114.5, 268], [126.8, 267], [144.5, 267], [157.2, 270], [169.9, 274],
];
/**
 * 어드벤트 창문 자리(화면 좌표 x, y, 창문 너비). 마을 그림의 집 벽·지붕·탑·광장에 흩어 얹고,
 * 날짜는 왼쪽 아래 → 오른쪽 위로 이어진다. 마지막 칸은 광장 가운데 큰 창문.
 * 다음 이벤트는 그림과 이 배열만 바꾸면 된다(칸이 모자라면 남는 날은 그리지 않음).
 */
const ADVENT_SPOTS: ReadonlyArray<readonly [number, number, number]> = [
  [60, 866, 64], [48, 752, 60], [176, 814, 62], [80, 640, 70], [54, 526, 62], [250, 700, 66], [170, 590, 60],
  [470, 830, 62], [84, 410, 72], [456, 704, 64], [392, 600, 58], [660, 860, 66], [228, 470, 68], [600, 750, 62],
  [520, 600, 60], [340, 420, 60], [450, 480, 66], [672, 640, 70], [610, 520, 62], [548, 392, 62], [672, 405, 70],
  [360, 812, 96],
];

export class EventScene extends Phaser.Scene {
  private tab: 'roulette' | 'attend' = 'roulette';
  private layer: Phaser.GameObjects.GameObject[] = [];
  private last: SpinResult | null = null;
  private busy = false;
  private frame!: ScreenFrame;
  /** 룰렛 판(돌리는 컨테이너)·화살표·멈춘 각도(다시 그려도 그 자리) */
  private wheel: Phaser.GameObjects.Container | null = null;
  private pointer: Phaser.GameObjects.Image | Phaser.GameObjects.Triangle | null = null;
  /** 테두리 전구 빛(돌 때 빨리 돌고, 멈추면 다 같이 깜빡) */
  private bulbs: Phaser.GameObjects.Arc[] = [];
  private bulbMode: 'idle' | 'spin' | 'win' = 'idle';
  private bulbStep = 0;
  private wheelR = 148;
  /** 칸 위 아이콘·숫자(판과 반대로 돌려 늘 똑바로) */
  private wheelLabels: Phaser.GameObjects.Components.Transform[] = [];
  private wheelRot = 0;
  private fx: { destroy: () => void } | null = null;
  /** 돌리기 직전 누적 게이지(결과 창을 닫을 때까지 이 값으로 그림) */
  private gaugeHold: { spins: number; milestones: number[] } | null = null;

  constructor() {
    super('event');
  }

  onPlatformBack(): boolean {
    this.scene.start('lobby');
    return true;
  }

  preload(): void {
    preloadArt(this);
    if (eventActive(gameNow())) preloadKeys(this, RL_ART); // 그림 룰렛판(LAZY_ART, 이 화면에서만)
    if (attendanceActive(gameNow())) preloadKeys(this, ADVENT_ART); // 어드벤트 마을 그림은 출석 기간에만, 이 화면에서만(LAZY_ART)
  }

  create(): void {
    if (!this.textures.exists('dragon-red')) makeTextures(this);
    this.layer = [];
    this.tab = 'roulette'; // 이벤트를 누르면 늘 행운 룰렛부터(제작자 2026-11-25), 출석은 옆 탭
    this.last = null;
    this.busy = false;
    this.wheelRot = 0;
    this.wheel = null;
    this.fx = null;
    this.gaugeHold = null;
    this.events.once('shutdown', () => {
      this.fx?.destroy();
      this.fx = null;
      [...ADVENT_ART, ...RL_ART, 'rl-face'].forEach((k) => this.textures.exists(k) && this.textures.remove(k)); // 화면을 나가면 내림(메뉴 메모리)
    });
    this.frame = screenFrame(this, { title: '겨울 축제', nav: '', ribbonColor: 0x3b82c4, banner: getLang() === 'ko' ? 'event-winter' : 'event-winter-en' }); // 배너 그림에 글자가 박혀 있어 영어판 따로
    this.add.rectangle(360, 640, 720, fullH(this), 0x0e2a4a, 0.45); // 겨울 빛(공통 배경 위에 푸른 막)
    // 눈송이 배경
    for (let i = 0; i < 40; i++) {
      const s = this.add.circle(Phaser.Math.Between(0, 720), Phaser.Math.Between(0, 1280), Phaser.Math.Between(2, 5), 0xffffff, 0.35);
      this.tweens.add({ targets: s, y: s.y + 1280, duration: Phaser.Math.Between(9000, 16000), repeat: -1, onRepeat: () => s.setY(-10) });
    }
    this.input.keyboard?.on('keydown-ESC', () => this.scene.start('lobby'));
    this.bulbMode = 'idle';
    this.bulbStep = 0;
    // 전구: 쉬는 동안은 천천히 번갈아, 도는 동안은 빛이 빠르게 한 바퀴씩, 멈추면 다 같이 깜빡
    this.time.addEvent({ delay: 90, loop: true, callback: () => this.tickBulbs() });
    this.refresh();
  }

  private keep(b: KitButton): KitButton {
    this.layer.push(b.root);
    return b;
  }

  private A<T extends Phaser.GameObjects.GameObject>(o: T): T {
    this.layer.push(o);
    return o;
  }

  /**
   * 루비 금액 한 줄: [앞 글자] + 빨간 루비 그림(ui-ruby) + 금액 + [뒤 글자], 가운데 맞춤.
   * (2026-11-23 제작자 요청) 루비는 파란 보석 이모지가 아니라 게임의 빨간 루비 그림으로.
   */
  private rubyRow(cx: number, y: number, amount: number | string, size: number, color: string, before = '', after = ''): void {
    const style = { fontFamily: FONT, fontSize: `${size}px`, fontStyle: 'bold', color };
    const parts: (Phaser.GameObjects.Text | Phaser.GameObjects.Image)[] = [];
    const widths: number[] = [];
    const gap = Math.round(size * 0.2);
    const hasArt = this.textures.exists('ui-ruby');
    const push = (o: Phaser.GameObjects.Text | Phaser.GameObjects.Image, w: number) => {
      this.A(o);
      parts.push(o);
      widths.push(w);
    };
    if (before) {
      const t = this.add.text(0, y, before, style).setOrigin(0, 0.5);
      push(t, t.width);
    }
    if (hasArt) {
      const d = Math.round(size * 1.25);
      push(this.add.image(0, y, 'ui-ruby').setDisplaySize(d, d).setOrigin(0, 0.5), d);
    }
    const t = this.add.text(0, y, `${hasArt ? '' : '루비 '}${typeof amount === 'number' ? amount.toLocaleString() : amount}${after}`, style).setOrigin(0, 0.5);
    push(t, t.width);
    const total = widths.reduce((a, w) => a + w, 0) + gap * (widths.length - 1);
    let x = cx - total / 2;
    parts.forEach((o, i) => {
      o.x = x;
      x += widths[i] + gap;
    });
  }

  private refresh(): void {
    this.layer.forEach((o) => o.destroy());
    this.layer = [];
    const now = gameNow();
    const p = Progress.load();
    const active = eventActive(now);
    const start = Date.parse(EV.startKst);
    const end = Date.parse(EV.endKst);
    this.frame.refresh();
    // 맨 아래 기간 안내: 눈송이 그림 + "겨울 축제" / "12월 31일까지"(이모지·가운데 점 없이)
    const endDay = new Date(end - 60_000 + 9 * 3600_000);
    this.A(glyph(this, 300, 1096, 'ic-snowflake', 22, ''));
    this.A(text(this, 316, 1096, '겨울 축제', 15, 0xbbdefb, true, true).setOrigin(0, 0.5));
    this.A(text(this, 360, 1120, `${endDay.getUTCMonth() + 1}월 ${endDay.getUTCDate()}일까지`, 14, 0xbbdefb, true, true).setOrigin(0.5));
    if (!active) {
      const msg = now < start ? `${fmtKst(start)}에 시작합니다` : '이벤트가 끝났습니다. 받은 보상은 그대로 남아 있어요.';
      this.A(this.add.text(360, 560, msg, { fontFamily: FONT, fontSize: '30px', color: '#e3f2fd', align: 'center', wordWrap: { width: 620 } }).setOrigin(0.5));
      this.A(this.add.text(360, 640, '행운 룰렛(출시 ~ 12/31): 전투 5판마다 1회\n크리스마스 출석(12/10~12/31): 매일 루비 100~500', { fontFamily: FONT, fontSize: '22px', color: '#90caf9', align: 'center', lineSpacing: 8 }).setOrigin(0.5, 0));
      return;
    }
    const keys: ('roulette' | 'attend')[] = ['roulette', 'attend'];
    this.A(tabs(this, 262, ['행운 룰렛', '크리스마스 출석'], keys.indexOf(this.tab), (i) => {
      if (keys[i] === this.tab || this.busy) return; // 룰렛이 도는 중에는 탭을 바꾸지 않음(판이 지워지지 않게)
      this.tab = keys[i];
      this.refresh();
    }));
    if (this.tab === 'roulette') this.drawRoulette(p, now);
    else this.drawAttend(p, now);
  }

  private drawRoulette(p: ReturnType<typeof Progress.load>, now: number): void {
    const st = eventState(p);
    const avail = Math.max(0, spinsAvailable(st));
    const toNext = EV.battlesPerSpin - (st.battles % EV.battlesPerSpin);
    // (2026-11-23 제작자 요청) 긴 설명은 빼고 꼭 필요한 숫자만. 규칙·확률은 "확률" 버튼 창에서
    this.A(text(this, 40, 314, `남은 기회 ${avail}회`, 24, COLOR.text, true, true).setOrigin(0, 0.5));
    this.A(text(this, 40, 346, `다음 기회까지 ${toNext}판`, 17, 0xbbdefb, true, true).setOrigin(0, 0.5));
    this.keep(button(this, 628, 314, 120, 52, '확률', () => this.openOdds(), { kind: 'secondary', size: TYPE.caption }));
    // 칸이 모두 같은 크기라 고지 한 줄(관리자팀 승인 조건): 칸별 확률은 "확률" 창(이 화면 안)
    // 12/22 2팀: 일본어처럼 긴 번역은 왼쪽 끝이 룰렛 꼭대기 장식(x 300~420) 밑으로 들어가 가려졌음 → 너비 250까지(넘으면 줄임)
    const oddsNote = this.A(text(this, 684, 356, '칸 크기와 확률은 다를 수 있어요', 15, 0xbbdefb, true, true).setOrigin(1, 0.5));
    if (oddsNote.width > 250) oddsNote.setScale(250 / oddsNote.width);

    // 1.1.0 그림 룰렛판(기획팀 도형 → 그림 요청): 금속 테두리(전구 23개) + 얼음·눈 칸 + 용 발톱 포인터 + 가운데 버튼.
    // 칸은 보상 종류별 1칸·모두 같은 크기(기획팀 12/10: 다른 게임처럼, 확률은 "확률" 창). 추첨은 규칙 쪽(Progress.spin) 실제 확률표 그대로.
    // 같은 보상 칸(조각 ×4)은 화면에서만 한 칸으로 합침(oddsGroups) → 데이터가 합쳐져도 그대로 동작. 범례(색 네모)는 뺌
    const cx = 360;
    const cy = 556;
    const hasRim = this.textures.exists('rl-wheel-rim');
    const rs = 196 / RIM.outer; // 테두리 바깥 반지름 196px
    const R = hasRim ? Math.round((RIM.inner + 8) * rs) : 160; // 칸은 테두리 안쪽 밑으로 조금 들어가게
    this.wheelR = R;
    const wheel = this.A(this.add.container(cx, cy).setRotation(this.wheelRot));
    this.wheel = wheel;
    const slots = this.oddsGroups().map((g) => g.r);
    const spans = wheelSpans(slots.map(() => 1));
    if (this.bakeFace(R, spans, slots)) wheel.add(this.add.image(0, 0, 'rl-face').setScale(0.5));
    else {
      // 그림이 없을 때: 예전 단색 칸
      const g = this.add.graphics();
      wheel.add(g);
      spans.forEach((sp, i) => {
        g.fillStyle(this.colorOf(slots[i]), 0.95).slice(0, 0, R, sp.a0, sp.a1, false).fillPath();
        g.lineStyle(2, 0x0e1a2a).slice(0, 0, R, sp.a0, sp.a1, false).strokePath();
      });
    }
    // 칸 위 보상(아이콘 + 숫자): 판이 돌아도 늘 똑바로 서 있게(wheelLabels를 판 회전 반대로 돌림)
    this.wheelLabels = [];
    spans.forEach((sp, i) => {
      const r = slots[i];
      const am = (sp.a0 + sp.a1) / 2;
      const at = (k: number) => [Math.cos(am) * R * k, Math.sin(am) * R * k] as const;
      const rot = -this.wheelRot;
      const icon = r.rubies ? 'ui-ruby' : r.fragments ? 'ui-fragment' : 'ui-essence';
      const [ix, iy] = at(0.72);
      if (this.textures.exists(icon)) this.wheelLabels.push(wheel.add(this.add.image(ix, iy, icon).setDisplaySize(r.dragonEssence ? 48 : 40, r.dragonEssence ? 48 : 40).setRotation(rot)).last as Phaser.GameObjects.Image);
      const label = r.rubies ? `${r.rubies}` : r.fragments ? `${r.fragments}` : '';
      const [tx, ty] = at(0.5);
      if (label) {
        const t = this.add.text(tx, ty, label, { fontFamily: FONT, fontSize: '22px', fontStyle: 'bold', color: '#ffffff', stroke: '#0e1a2a', strokeThickness: 5 }).setOrigin(0.5).setRotation(rot);
        wheel.add(t);
        this.wheelLabels.push(t);
      }
    });
    // 테두리(돌지 않음) + 전구 빛
    this.bulbs = [];
    if (hasRim) {
      this.A(this.add.image(cx + (RIM.w / 2 - RIM.cx) * rs, cy + (RIM.h / 2 - RIM.cy) * rs, 'rl-wheel-rim').setScale(rs));
      for (const [deg, rr] of RIM_BULBS) {
        const a = Phaser.Math.DegToRad(deg);
        const b = this.A(this.add.circle(cx + Math.cos(a) * rr * rs, cy + Math.sin(a) * rr * rs, 10, 0xfff59d, 0).setBlendMode(Phaser.BlendModes.ADD));
        this.bulbs.push(b);
      }
    } else this.A(this.add.circle(cx, cy, R + 4).setStrokeStyle(5, 0xbfe6ff, 0.9));
    // 포인터: 위 용 장식에 매달린 발톱(그림이 없으면 예전 세모)
    if (this.textures.exists('rl-pointer')) {
      this.pointer = this.A(this.add.image(cx, cy - R - 34, 'rl-pointer').setOrigin(0.5, 0.2).setDisplaySize(52, 90));
    } else this.pointer = this.A(this.add.triangle(cx, cy - R - 6, -14, -18, 14, -18, 0, 6, 0xffffff).setStrokeStyle(2, 0x0e1a2a));
    // 가운데 버튼(돌지 않음)
    if (this.textures.exists('rl-hub')) this.A(this.add.image(cx, cy, 'rl-hub').setDisplaySize(86, 88));
    else this.A(this.add.circle(cx, cy, 40, 0x0e1a2a, 1).setStrokeStyle(4, 0xffd54f));
    this.tickBulbs();

    const spin = this.keep(button(this, 360, 790, 360, 66, avail > 0 ? '룰렛 돌리기' : '기회가 없어요', () => this.spin(), { kind: 'cta', size: TYPE.heading }));
    spin.setEnabled(avail > 0 && !this.busy);

    // 1.0.5: 도는 중·결과 창이 떠 있는 동안은 돌리기 전 게이지 그대로(누적 보상 ✔가 결과 창보다 먼저 보이지 않게)
    const gauge = this.busy && this.gaugeHold ? this.gaugeHold : { spins: st.spinsUsed, milestones: st.milestones };
    this.snowGauge(gauge.spins, gauge.milestones);
    void now;
  }

  /**
   * 칸 바탕을 한 장으로 굽는다(rl-face, 2배 해상도): 칸마다 얼음·눈 그림 가운데를 칸 모양으로 잘라 넣고 금테.
   * 칸 크기가 확률대로 달라도 그림이 칸을 다 덮는다. 매 프레임 그리는 도형이 없어 토스 렉에 부담이 없다.
   */
  private bakeFace(R: number, spans: { a0: number; a1: number }[], slots: RouletteReward[]): boolean {
    if (this.textures.exists('rl-face')) return true;
    if (!this.textures.exists('rl-slice-ice') || !this.textures.exists('rl-slice-snow')) return false;
    const S = 2; // 2배로 그려 0.5배로 보임(선명하게)
    const size = Math.ceil((R + 2) * 2 * S);
    const tex = this.textures.createCanvas('rl-face', size, size);
    if (!tex) return false;
    const ctx = tex.getContext();
    const c = size / 2;
    const src = [this.textures.get('rl-slice-ice').getSourceImage(), this.textures.get('rl-slice-snow').getSourceImage()] as HTMLImageElement[];
    spans.forEach((sp, i) => {
      const img = src[i % 2];
      const essence = !!slots[i].dragonEssence;
      const am = (sp.a0 + sp.a1) / 2;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(c, c);
      ctx.arc(c, c, R * S, sp.a0, sp.a1, false);
      ctx.closePath();
      ctx.clip();
      // 그림 가운데(가장자리 금테·투명 부분 빼고)를 칸을 덮을 만큼 키워 칸 방향으로 눕힘
      ctx.translate(c, c);
      ctx.rotate(am + Math.PI / 2);
      const sw = img.width * 0.4;
      const sh = img.height * 0.45;
      const cover = R * S * 2.2;
      ctx.drawImage(img, img.width * 0.3, img.height * 0.12, sw, sh, -cover / 2, -R * S * 1.05, cover, R * S * 1.1);
      // 얼음 칸은 조금 진하게, 눈 칸은 더 하얗게(두 그림 색이 비슷해 칸 구분이 잘 되게)
      // 얼음 칸은 진한 파랑, 눈 칸은 거의 흰색, 정수 칸은 금빛(번갈아 확실히 보이게)
      ctx.fillStyle = essence ? 'rgba(255,196,40,0.55)' : img === src[0] ? 'rgba(16,80,190,0.38)' : 'rgba(255,255,255,0.7)';
      ctx.fillRect(-cover / 2, -R * S * 1.1, cover, R * S * 1.2);
      ctx.restore();
      // 칸 경계 금테
      ctx.strokeStyle = '#3a2410';
      ctx.lineWidth = 7 * S / 2;
      ctx.beginPath();
      ctx.moveTo(c, c);
      ctx.lineTo(c + Math.cos(sp.a0) * R * S, c + Math.sin(sp.a0) * R * S);
      ctx.stroke();
      ctx.strokeStyle = '#ffd54f';
      ctx.lineWidth = 3 * S / 2;
      ctx.stroke();
    });
    tex.refresh();
    return true;
  }

  /** 전구 빛: idle 둘씩 번갈아 천천히, spin 빛 세 개가 빠르게 돎, win 다 같이 깜빡 */
  private tickBulbs(): void {
    const n = this.bulbs.length;
    if (!n) return;
    this.bulbStep++;
    const k = this.bulbStep;
    this.bulbs.forEach((b, i) => {
      let on: boolean;
      if (this.bulbMode === 'spin') on = (((i - k) % 8) + 8) % 8 === 0;
      else if (this.bulbMode === 'win') on = Math.floor(k / 3) % 2 === 0;
      else on = (i + Math.floor(k / 6)) % 2 === 0;
      b.setFillStyle(0xfff59d, on ? (this.bulbMode === 'idle' ? 0.45 : 0.85) : 0);
    });
  }

  /** 칸 색: 루비는 금액이 클수록 진한 빨강, 워터 조각은 물빛, 워터 정수는 금색 */
  private colorOf(r: RouletteReward): number {
    const RUBY: Record<number, number> = { 10: 0xffcdd2, 20: 0xf6a3a3, 30: 0xee7b7b, 40: 0xe15757, 50: 0xc93838 };
    return r.dragonEssence ? 0xffd54f : r.fragments ? 0x4fc3f7 : RUBY[r.rubies ?? 10] ?? 0xef9a9a;
  }

  /** 같은 보상은 한 줄로(조각 칸 4개 → ×4) */
  private oddsGroups(): { r: RouletteReward; weight: number; slots: number }[] {
    const groups: { r: RouletteReward; weight: number; slots: number }[] = [];
    for (const r of EV.roulette) {
      const same = groups.find((x) => x.r.label === r.label);
      if (same) {
        same.weight += r.weight;
        same.slots++;
      } else groups.push({ r, weight: r.weight, slots: 1 });
    }
    // 보이는 순서: 루비(적은 것부터) → 조각 → 정수
    const rank = (r: RouletteReward) => (r.dragonEssence ? 2000 : r.fragments ? 1000 : (r.rubies ?? 0));
    return groups.sort((a, b) => rank(a.r) - rank(b.r));
  }

  /**
   * 누적 보상 눈 게이지(2026-11-23 제작자 요청: 네모 4칸 대신 겨울 장식 게이지).
   * 얼음 막대(돌린 횟수만큼 차오름) + 위에 쌓인 눈 + 아래 고드름, 구간(5·10·20·30회)마다 눈송이 매듭.
   * 보상은 도달하면 자동 지급(기존 규칙 그대로) — 받은 매듭은 금색 + ✔.
   */
  private snowGauge(spins: number, claimed: number[]): void {
    const y = 940;
    const x0 = 78;
    const x1 = 642;
    const max = EV.milestones[EV.milestones.length - 1].spins;
    const xAt = (n: number) => x0 + ((x1 - x0) * Math.min(n, max)) / max;
    this.A(glyph(this, 250, 852, 'ic-snowflake', 26, ''));
    this.A(this.add.text(360, 852, '룰렛 누적 보상', { fontFamily: FONT, fontSize: '22px', fontStyle: 'bold', color: '#e3f2fd' }).setOrigin(0.5));
    const g = this.A(this.add.graphics());
    // 고드름(막대 아래)
    g.fillStyle(0xbfe6ff, 0.85);
    for (let x = x0 + 14; x < x1 - 6; x += 26) {
      const len = 10 + ((x * 7) % 13);
      g.fillTriangle(x - 6, y + 12, x + 6, y + 12, x, y + 12 + len);
    }
    // 얼음 막대 바탕 · 채움
    g.fillStyle(0x0b2440, 1).fillRoundedRect(x0 - 6, y - 14, x1 - x0 + 12, 28, 14);
    g.lineStyle(3, 0xbfe6ff, 0.9).strokeRoundedRect(x0 - 6, y - 14, x1 - x0 + 12, 28, 14);
    const fx = xAt(spins);
    if (spins > 0) {
      g.fillStyle(0x4fc3f7, 1).fillRoundedRect(x0 - 3, y - 11, Math.max(22, fx - x0 + 6), 22, 11);
      g.fillStyle(0xffffff, 0.35).fillRoundedRect(x0 + 2, y - 9, Math.max(12, fx - x0 - 4), 7, 4); // 얼음 광택
    }
    // 막대 위에 쌓인 눈
    g.fillStyle(0xffffff, 0.95);
    for (let x = x0 - 2; x <= x1 + 2; x += 18) g.fillEllipse(x, y - 14, 24 + ((x * 3) % 10), 10);
    // 구간 매듭: 눈송이 + 위에 보상, 아래에 횟수
    EV.milestones.forEach((m) => {
      const x = xAt(m.spins);
      const got = claimed.includes(m.spins);
      const reached = spins >= m.spins;
      this.snowflake(x, y, got ? 0xffd54f : reached ? 0xffffff : 0x90a4ae, got || reached ? 1 : 0.85);
      if (got) this.A(this.add.text(x, y + 1, '✔', { fontFamily: FONT, fontSize: '18px', fontStyle: 'bold', color: '#3e2723' }).setOrigin(0.5));
      this.rubyRow(x, y - 48, m.rubies, 18, got ? '#ffd54f' : '#ffffff');
      if (m.essence) this.A(this.add.text(x, y - 72, '+ 영웅 정수', { fontFamily: FONT, fontSize: '15px', fontStyle: 'bold', color: '#e1bee7' }).setOrigin(0.5));
      this.A(this.add.text(x, y + 50, `${m.spins}회`, { fontFamily: FONT, fontSize: '18px', fontStyle: 'bold', color: reached ? '#ffffff' : '#90a4ae' }).setOrigin(0.5));
    });
    this.A(this.add.text(360, y + 84, `${Math.min(spins, max)} / ${max}회`, { fontFamily: FONT, fontSize: '17px', color: '#bbdefb' }).setOrigin(0.5));
  }

  /** 눈송이 매듭(원 + 여섯 갈래 가지) */
  private snowflake(x: number, y: number, color: number, alpha: number): void {
    const g = this.A(this.add.graphics());
    g.fillStyle(0x0b2440, 1).fillCircle(x, y, 26);
    g.lineStyle(3, color, alpha).strokeCircle(x, y, 26);
    g.lineStyle(3, color, alpha);
    for (let k = 0; k < 6; k++) {
      const a = (Math.PI / 3) * k - Math.PI / 2;
      const ex = x + Math.cos(a) * 19;
      const ey = y + Math.sin(a) * 19;
      g.lineBetween(x, y, ex, ey);
      const bx = x + Math.cos(a) * 12;
      const by = y + Math.sin(a) * 12;
      g.lineBetween(bx, by, bx + Math.cos(a + 0.7) * 6, by + Math.sin(a + 0.7) * 6);
      g.lineBetween(bx, by, bx + Math.cos(a - 0.7) * 6, by + Math.sin(a - 0.7) * 6);
    }
    g.fillStyle(color, alpha).fillCircle(x, y, 4);
  }

  /** 확률·규칙 창(긴 설명은 여기로만) */
  private openOdds(): void {
    // 1.1.0: 양피지 판 + 나무 간판 리본, 색 네모 대신 보상 아이콘(기획팀 12/10)
    const m = modal(this, 620, 740, '룰렛 확률', { closeOnBackdrop: true, ribbonColor: 0x3b82c4, material: 'parch', ribbonArt: 'wood' });
    const total = EV.roulette.reduce((a, r) => a + r.weight, 0);
    const pct = (w: number) => `${((w / total) * 100).toFixed(0)}%`;
    const groups = this.oddsGroups();
    groups.forEach(({ r, weight, slots }, i) => {
      const y = -236 + i * 50;
      const gg = this.add.graphics();
      gg.fillStyle(0x6b4423, i % 2 ? 0.1 : 0.2).fillRoundedRect(-256, y - 23, 512, 46, 10);
      m.body(gg);
      const icon = r.rubies ? 'ui-ruby' : r.fragments ? 'ui-fragment' : 'ui-essence';
      if (this.textures.exists(icon)) m.body(this.add.image(-226, y, icon).setDisplaySize(36, 36));
      const name = r.label; // 1.1.0: 판에서 같은 보상은 한 칸(합친 확률)
      void slots;
      m.body(this.add.text(-194, y, name, { fontFamily: FONT, fontSize: '20px', fontStyle: 'bold', color: '#3a2410' }).setOrigin(0, 0.5));
      m.body(this.add.text(236, y, pct(weight), { fontFamily: FONT, fontSize: '21px', fontStyle: 'bold', color: '#9a3412' }).setOrigin(1, 0.5));
    });
    const dupFrag = ESSENCE.essenceToFragments[econRarity(DRAGONS[WINTER_DRAGON].rarity)];
    // 문구 규칙(괄호·가운데 점 없이, 짧게) — 내용은 예전 그대로
    const notes = [
      ...[chanceNotice(getLang())].filter(Boolean), // 대만(번체) 확률형 문구(무료 룰렛도 參與活動이라 같이, 12/24 ch2-global)
      `정수: 드래곤이 없으면 해금, 있으면 조각 ${dupFrag}개`,
      `${EV.minBattleMs / 1000}초 넘게 싸운 전투 ${EV.battlesPerSpin}판마다 1번`,
      '포기한 판은 세지 않아요',
      '누적 보상은 선물함으로 들어가요',
      '소환 천장과는 따로 세요',
    ];
    m.body(this.add.text(0, -236 + groups.length * 50 + 4, notes.join('\n'), { fontFamily: FONT, fontSize: '16px', color: '#5a3a1e', align: 'center', lineSpacing: 6 }).setOrigin(0.5, 0));
    m.body(button(this, 0, 300, 220, 64, '닫기', () => m.close(), { kind: 'metal', size: TYPE.caption }).root);
  }

  /**
   * 룰렛 1회(1.0.5 결과 연출, 제작자 2026-11-29): 보상은 누르는 순간 저장(Progress.spin) →
   * 판이 돌다가 당첨 칸에서 멈춤(칸 지날 때 똑딱 소리) → 칸 깜빡임 → 결과 연출(rouletteResultFx) → 받기 → 해금이면 해금 축하.
   * 연출 도중 화면을 떠나도 보상은 이미 들어가 있다.
   */
  private spin(): void {
    if (this.busy || !this.wheel) return;
    const before = eventState(Progress.load());
    const r = Progress.spin(gameNow());
    if (!r.ok) return;
    this.busy = true;
    this.last = r;
    this.gaugeHold = { spins: before.spinsUsed, milestones: [...before.milestones] };
    this.refresh(); // 남은 횟수·버튼 잠금(연출 중에는 버튼이 꺼져 있음) — 판은 같은 각도로 다시 그려짐
    const wheel = this.wheel!;
    const slots = this.oddsGroups().map((g) => g.r);
    const spans = wheelSpans(slots.map(() => 1));
    const idx = Math.max(0, slots.findIndex((x) => x.label === r.reward.label));
    const sp = spans[idx];
    // 6바퀴 이상 돌고 당첨 칸에서 멈춤(칸 안에서 조금씩 다른 자리) — tests/wheelMath.test.ts
    const to = landingRotation(spans, idx, wheel.rotation, 6, (Math.random() - 0.5) * 0.6);
    const slotAt = (rot: number) => slotUnderPointer(spans, rot);
    let slot = slotAt(wheel.rotation);
    const jackpot = !!r.reward.dragonEssence;
    this.bulbMode = 'spin';
    this.tweens.add({
      targets: wheel,
      rotation: to,
      duration: jackpot ? 4200 : 3200, // 3초 남짓 돌며 느려짐(칸 지날 때 똑딱)
      ease: 'Quart.Out',
      onUpdate: () => {
        for (const l of this.wheelLabels) l.rotation = -wheel.rotation;
        const k = slotAt(wheel.rotation);
        if (k !== slot) {
          slot = k;
          playSfx(this, 'sfx-roulette-tick');
          if (this.pointer) this.tweens.add({ targets: this.pointer, angle: { from: -14, to: 0 }, duration: 90 });
        }
      },
      onComplete: () => {
        this.wheelRot = normAngle(wheel.rotation);
        this.landed(wheel, sp, r);
      },
    });
  }

  /** 멈춘 칸 강조(빛 조각이 세 번 깜빡) → 결과 연출 */
  private landed(wheel: Phaser.GameObjects.Container, sp: { a0: number; a1: number }, r: SpinResult): void {
    const R = this.wheelR;
    this.bulbMode = 'win';
    const jackpot = !!r.reward.dragonEssence;
    const hl = this.add.graphics();
    hl.fillStyle(0xffffff, 0.75).slice(0, 0, R + 6, sp.a0, sp.a1, false).fillPath();
    hl.lineStyle(6, jackpot ? 0xffd54f : 0xffffff, 1).slice(0, 0, R + 6, sp.a0, sp.a1, false).strokePath();
    wheel.add(hl);
    hl.setAlpha(0);
    this.tweens.add({ targets: hl, alpha: 1, duration: 140, yoyo: true, repeat: 2 });
    this.tweens.add({ targets: wheel, scale: 1.06, duration: 140, yoyo: true, repeat: 2 });
    this.time.delayedCall(jackpot ? 1000 : 800, () => {
      hl.destroy();
      wheel.setScale(1);
      this.fx = rouletteResultFx(this, this.fxResult(r), () => {
        this.fx = null;
        const unlocked = [r.essence?.isNew ? r.essence.dragonId : null].filter((x): x is DragonId => !!x);
        const after = () => {
          this.busy = false;
          this.bulbMode = 'idle';
          this.gaugeHold = null;
          this.refresh();
        };
        if (unlocked.length) dragonUnlock(this, unlocked, after);
        else after();
      });
    });
  }

  /** 결과 연출에 넘길 그림·글씨 */
  private fxResult(r: SpinResult): RouletteFxResult {
    const color = this.colorOf(r.reward);
    const ms = r.milestone;
    const extra = ms ? { icon: 'ui-ruby', text: `누적 ${ms.spins}회 보상이 선물함에 도착했어요` } : undefined; // 1.1.0: 선물함으로
    if (r.essence) {
      const d = DRAGONS[r.essence.dragonId];
      return {
        icon: `portrait-${r.essence.dragonId}`, portrait: true, jackpot: true, color, extra,
        name: `${d.name} 정수`,
        sub: r.essence.isNew ? `${d.name} 해금!` : `이미 있어서 조각 +${r.essence.fragments}`,
      };
    }
    if (r.fragments) return { icon: 'ui-fragment', jackpot: false, color, extra, name: `${DRAGONS[r.fragments.dragonId].short} 조각 +${r.fragments.count}` };
    return { icon: 'ui-ruby', jackpot: false, color, extra, name: `루비 ${r.reward.rubies ?? 0}` };
  }

  /** 방금 출석한 날(창문 여는 연출) */
  private openNow = 0;

  /** 닫힌 창문 → 덧문이 열리며 불빛(가로로 접혔다 펴짐) + 반짝이 */
  private openWindow(win: Phaser.GameObjects.Image, x: number, y: number): void {
    const sx = win.scaleX;
    win.setTexture('advent-window-closed');
    this.tweens.add({
      targets: win, scaleX: 0, duration: 160, delay: 150, ease: 'Quad.In',
      onComplete: () => {
        win.setTexture('advent-window-open');
        this.tweens.add({ targets: win, scaleX: sx, duration: 220, ease: 'Back.Out' });
        this.cameras.main.flash(200, 255, 236, 179);
        for (let k = 0; k < 10; k++) {
          const a = (k / 10) * Math.PI * 2;
          const sp = this.A(this.add.circle(x, y, 4, 0xffe082, 1));
          this.tweens.add({ targets: sp, x: x + Math.cos(a) * 70, y: y + Math.sin(a) * 70, alpha: 0, duration: 500, ease: 'Cubic.Out' });
        }
      },
    });
  }

  private drawAttend(p: ReturnType<typeof Progress.load>, now: number): void {
    const st = eventState(p);
    const n = attendedDaysCount(p); // 기간 안 날짜만 센다(이전 버전·시계 오류로 남은 기간 밖 날짜는 빼기)
    const done = attendedToday(p, now);
    // 출석은 12/10(목)~12/31(목) 22일(제작자 12/6 확정). 그 전엔 시작일 안내만
    if (!attendanceActive(now)) {
      const aStart = Date.parse(EV.attendanceStartKst);
      this.A(this.add.text(360, 520, now < aStart ? `크리스마스 출석은\n${fmtKst(aStart).split(' ')[0]}(목)부터 시작해요` : '크리스마스 출석이 끝났어요', { fontFamily: FONT, fontSize: '30px', color: '#e3f2fd', align: 'center', lineSpacing: 10 }).setOrigin(0.5));
      this.A(this.add.text(360, 640, '12/10(목) ~ 12/31(목) 22일 · 매일 루비 100~500\n7일 보상 100·150·200·250·300·350·500 반복 · 22일 개근 루비 5,650\n매일 접속해서 그날 보상을 받아 주세요\n지난 일차 보상은 받을 수 없어요', { fontFamily: FONT, fontSize: '20px', color: '#90caf9', align: 'center' }).setOrigin(0.5));
      return;
    }
    // 달력(제작자 2026-11-25, 12/6 기간 변경): 12/10 = 1일차 … 12/31 = 22일차. 그날 들어와야 그날 보상 — 지난 날은 "놓침"(나중에 못 받음)
    // 1.1.0 「눈 덮인 마을 어드벤트」(기획팀 AI 티 줄이기 3-2): 네모 달력 대신 해 질 녘 눈 마을 위 창문 22개.
    // 받은 날은 창문이 열려 불빛, 오늘 창문은 빛나고, 지난 날은 닫힌 채 흐리게. 규칙·보상·저장은 그대로.
    const todayN = attendanceDay(now);
    const days = attendanceDays();
    const top = 300;
    const bottom = 940;
    if (this.textures.exists('advent-village')) {
      // 그림(720×1287)의 마을 부분만 잘라 보여 준다(화면 머리줄·탭은 가리지 않게)
      const img = this.add.image(0, 0, 'advent-village').setOrigin(0, 0);
      const srcTop = 360;
      img.setCrop(0, srcTop, 720, bottom - top).setPosition(0, top - srcTop);
      this.A(img);
    }
    this.A(text(this, 36, top + 22, '눈 덮인 마을 어드벤트', TYPE.body, COLOR.gold, true, true).setOrigin(0, 0.5));
    this.A(text(this, 684, top + 22, `${days}일 중 ${n}일`, TYPE.caption, COLOR.text, true, true).setOrigin(1, 0.5));
    const spotOf = (day: number) => (day === days ? ADVENT_SPOTS[ADVENT_SPOTS.length - 1] : day < ADVENT_SPOTS.length ? ADVENT_SPOTS[day - 1] : undefined);
    // 날짜 순서대로 창문 사이를 아주 연한 점선으로 잇는다("다음은 저기"). 창문 밑에 깔리게 먼저 그린다
    const path = this.A(this.add.graphics());
    path.fillStyle(0x4a2f1c, 0.5); // 눈 위 발자국처럼 진한 갈색을 반투명으로
    for (let day = 1; day < days; day++) {
      const a = spotOf(day);
      const b = spotOf(day + 1);
      if (!a || !b) continue;
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      for (let t = a[2] / 2 + 8; t < len - b[2] / 2 - 8; t += 16) path.fillCircle(a[0] + ((b[0] - a[0]) * t) / len, a[1] + ((b[1] - a[1]) * t) / len, 3);
    }
    for (let day = 1; day <= days; day++) {
      // 마지막 날은 배열 마지막 칸(광장 가운데 큰 창문), 나머지는 앞에서부터
      const spot = spotOf(day);
      if (!spot) continue;
      const [x, y, W] = spot;
      const got = st.attendance.includes(attendanceDate(day));
      const today = day === todayN;
      const missed = day < todayN && !got;
      const pick = today && !done; // 오늘 받을 창문: 금빛 테두리 + 숨쉬기 + "오늘" 리본
      if (pick) {
        const glow = this.A(this.add.circle(x, y, W * 0.62, 0xffe082, 0.35));
        this.tweens.add({ targets: glow, alpha: 0.08, scale: 1.15, duration: 800, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
      }
      const win = this.A(glyph(this, x, y, got ? 'advent-window-open' : 'advent-window-closed', W, got ? '▢' : '▣'));
      if (missed) {
        // 놓친 날: 닫힌 창문을 어둡게 + 작은 자물쇠(받은 날의 열린 창문과 확실히 구분)
        if (win instanceof Phaser.GameObjects.Image) win.setTint(0x8a8fa3);
        this.A(glyph(this, x + W * 0.36, y - W * 0.18, 'ic-lock', Math.max(26, W * 0.42), '잠김'));
      }
      if (got && day === this.openNow && win instanceof Phaser.GameObjects.Image) this.openWindow(win, x, y);
      if (pick) {
        const ring = this.A(this.add.graphics({ x, y }));
        ring.lineStyle(4, 0xffd34d, 1).strokeRoundedRect(-W / 2 - 5, -W / 2 - 5, W + 10, W + 10, 10);
        const base = win.scale;
        this.tweens.add({ targets: win, scale: base * 1.08, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
        this.tweens.add({ targets: ring, scale: 1.08, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
        this.A(badge(this, x, y - W / 2 - 14, '오늘', COLOR.ok));
      } else this.A(text(this, x, y - W / 2 - 12, `${attendanceDate(day).slice(5).replace('-', '/')}`, 16, today ? COLOR.gold : COLOR.text, true, true).setOrigin(0.5));
      this.rubyRow(x, y + W / 2 + 14, attendanceReward(day), 17, missed ? '#9e9e9e' : '#ffffff');
    }
    this.openNow = 0;
    this.A(text(this, 360, 906, '모두 열면 루비 5,650\n그날 와야 그날 창문이 열려요', 17, COLOR.text, true, true).setOrigin(0.5).setAlign('center'));
    const b = this.keep(button(this, 360, 990, 440, 90, done ? '오늘 출석 완료' : `출석하고 ${attendanceReward(todayN)} 받기`, () => {
      const r = Progress.attend(gameNow());
      if (r.ok) {
        this.openNow = attendanceDay(gameNow()); // 그 창문이 열리는 연출
        playSfx(this, 'sfx-claim');
        // 창문 연출 뒤 루비 그림 + "루비 n개 획득" 띠(상점 충전과 같은 연출 — 12/11 제작자: 노란 번쩍만 뜨고 무엇을 받았는지 안 보였음)
        const got = r;
        this.time.delayedCall(650, () => popPurchase(this, `루비 ${got.rubies.toLocaleString()}개 획득`, `출석 ${got.day}일차 보상`, 'ui-ruby'));
      }
      this.refresh();
    }, { kind: 'growth', size: TYPE.body, icon: done ? undefined : 'ui-ruby' }));
    b.setEnabled(!done);
  }
}
