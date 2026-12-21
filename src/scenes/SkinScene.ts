import Phaser from 'phaser';
import { makeTextures } from '../textures';
import { DRAGONS, type DragonId } from '../data/dragons';
import { SKIN_ROULETTE as R, skinDef } from '../data/skins';
import { Progress } from '../systems/Progress';
import { applyServerSpin, boardSlots, confirmSkinKeyProduct, nextRotationAt, resetLeftText, skinKeysThisWeek, skinOdds, slotLabel, spinSkinRoulette, syncServerSkinState, syncSkinBoard, type BoardSlot, type SkinSpinResult } from '../systems/Skins';
import { skinKeyTier, tossSkuMissing } from '../data/iap';
import { PLATFORM } from '../platform';
import type { ServerSkinState } from '../data/skinRoulette';
import { buyFailText, buyProduct, CASH_SHOP, grantLine, PAY_NOTICE, payWaitText, priceKrw, priceText, purchases, retryPay, storePrice } from '../systems/Purchases';
import { preloadArt, preloadKeys } from '../ui/art';
import { rewardPopup, type RewardItem } from '../ui/celebrate';
import { button, modal, text, type KitButton } from '../ui/kit';
import { matPanel } from '../ui/material';
import { popPurchase, redrawOnPay, screenFrame, toast, type ScreenFrame } from '../ui/screen';
import { COLOR, TYPE } from '../ui/theme';
import { FONT, gameNow, devMode } from '../ui/widgets';
import { tr } from '../i18n';
import { makeSkinTextures, skinIconKey } from '../ui/skinArt';
import { playSfx, preloadSfx } from '../systems/Sfx';

/**
 * 스킨 룰렛(제작자 요청 2026-11-23 밤): 9칸 판(가운데 = 그 주의 대표 망토), 열쇠 1개로 1회, 뽑힌 칸은 다시 안 나옴.
 * 매주 월요일 0시(KST) 판이 바뀐다(열쇠는 남음). 열쇠는 App Store 결제(4,900원)로만 — 웹·토스는 결제가 없어 로비에 안 보인다.
 * 확률은 "확률" 창에서 지금 판 기준(남은 칸 가중치)으로 보여 준다(확률형 아이템 표시).
 * 추첨은 서버가 한다(11/24, functions/ skinSpin): 열쇠 수·판·보유 스킨은 서버 기준, 앱은 서버 결과만 지급한다.
 * 서버가 없는 개발 모드(?dev=1 웹)만 기기에서 뽑는다.
 */
/** 1.1.0 진열장 판 그림(기획팀 도형 → 그림): 진열장 틀·유리 칸·금색 대표 칸·배너. 이 화면에서만 읽고 나가면 내림(LAZY_ART) */
const SK_ART = ['sk-board-frame', 'sk-cell', 'sk-cell-main', 'sk-banner'];
/** 진열장 틀(628×640)에서 잰 값: 칸 9개 안쪽 가운데(열 x·행 y)와 크기, 전구 41개 자리(시계 방향, 위 왼쪽부터) */
const SK = {
  w: 628, h: 640, cols: [148, 314, 477], rows: [194, 339, 484], cw: 152, ch: 128,
  bulbs: [
    ...[105, 145, 186, 228, 270, 357, 399, 442, 483, 523].map((x) => [x, 99]),
    ...[154, 195, 236, 277, 318, 359, 399, 440, 480, 520].map((y) => [587, y]),
    ...[523, 483, 442, 400, 357, 314, 270, 228, 187, 145, 106].map((x) => [x, 589]),
    ...[520, 480, 440, 399, 359, 318, 277, 236, 195, 154].map((y) => [40, y]),
  ] as [number, number][],
};
/** 판 칸 순서(boardSlots 순서: 가운데 → 위 왼쪽부터 시계 방향)를 3×3 자리(열, 행)로 */
const GRID: [number, number][] = [[1, 1], [0, 0], [1, 0], [2, 0], [2, 1], [2, 2], [1, 2], [0, 2], [0, 1]];

export class SkinScene extends Phaser.Scene {
  private layer: Phaser.GameObjects.GameObject[] = [];
  private frame!: ScreenFrame;
  private busy = false;
  private buying = false;
  private cells: { slot: BoardSlot; x: number; y: number; hl: Phaser.GameObjects.Rectangle }[] = [];
  /** 진열장 테두리 전구 빛: 쉬면 번갈아, 뽑는 동안 빛이 테두리를 따라 돌다 느려짐 */
  private bulbs: Phaser.GameObjects.Arc[] = [];
  private bulbStep = 0;
  private bulbSpin = false;

  constructor() {
    super('skins');
  }

  onPlatformBack(): boolean {
    if (this.busy) return true;
    this.scene.start('lobby');
    return true;
  }

  preload(): void {
    preloadArt(this);
    preloadKeys(this, SK_ART);
    preloadSfx(this, ['sfx-roulette-tick', 'sfx-roulette-win', 'sfx-roulette-jackpot', 'sfx-key-use']); // 로비를 거치지 않고 들어와도
  }

  create(): void {
    if (!this.textures.exists('dragon-red')) makeTextures(this);
    makeSkinTextures(this);
    this.layer = [];
    this.busy = false;
    this.frame = screenFrame(this, { title: '스킨 룰렛', nav: '', ribbonColor: 0x7b3fe4, titleArt: this.textures.exists('sk-board-frame') ? 'wood' : undefined });
    this.add.rectangle(360, 640, 720, 2000, 0x1a0b33, 0.55);
    this.input.keyboard?.on('keydown-ESC', () => !this.busy && this.scene.start('lobby'));
    // 판이 바뀌는 순간 화면에 있으면 다시 그림
    this.time.addEvent({ delay: 1000, loop: true, callback: () => this.tickTimer() });
    this.bulbStep = 0;
    this.bulbSpin = false;
    this.time.addEvent({ delay: 110, loop: true, callback: () => this.tickBulbs() });
    this.events.once('shutdown', () => SK_ART.forEach((k) => this.textures.exists(k) && this.textures.remove(k)));
    this.refresh();
    if (purchases.available) void this.syncServer();
    redrawOnPay(this, undefined, () => this.busy || this.buying); // 1.1.3: 토스 결제가 켜지거나 상태가 바뀌면 다시 그림
  }

  /** 서버 상태 반영: 아직 지급 안 한 추첨을 지급하고(같은 추첨은 한 번만) 열쇠·판·보유 스킨을 서버 기준으로 맞춘다 */
  private applyServer(st: ServerSkinState): SkinSpinResult[] {
    const now = gameNow();
    let p = Progress.load();
    const done: string[] = [];
    const got: SkinSpinResult[] = [];
    for (const s of st.pending) {
      const r = applyServerSpin(p, s, now);
      if (r.ok) {
        p = r.progress;
        got.push(r.spin);
      }
      done.push(s.id); // 성공·이미 받음 모두 처리 끝
    }
    p = syncServerSkinState(p, st, now);
    Progress.save(p);
    if (done.length) void purchases.skinAck(done).catch((e) => console.warn('룰렛 지급 확인 알림 실패(다음에 다시)', e));
    return got;
  }

  private async syncServer(): Promise<void> {
    try {
      const st = await purchases.skinState();
      if (!this.sys.isActive() || this.busy) return;
      const got = this.applyServer(st);
      if (got.length) toast(this, '지난 룰렛 보상을 받았어요', COLOR.ok);
      this.refresh();
    } catch (e) {
      console.warn('룰렛 서버 상태 확인 실패', e);
    }
  }

  private A<T extends Phaser.GameObjects.GameObject>(o: T): T {
    this.layer.push(o);
    return o;
  }
  private keep(b: KitButton): KitButton {
    this.layer.push(b.root);
    return b;
  }

  private timerText: Phaser.GameObjects.Text | null = null;
  private shownWeekEnd = 0;
  private tickTimer(): void {
    const now = gameNow();
    if (this.shownWeekEnd && now >= this.shownWeekEnd && !this.busy) return this.refresh();
    if (!this.timerText?.active) return;
    const left = Math.max(0, this.shownWeekEnd - now);
    if (this.textures.exists('sk-board-frame')) {
      // 짧게: 하루 넘으면 일·시간, 하루 안이면 시간, 1시간 안이면 분·초(빨간 글씨로 주의)
      const h = Math.floor(left / 3_600_000);
      const short = h >= 24 ? `${Math.floor(h / 24)}일 ${h % 24}시간` : h >= 1 ? `${h}시간` : resetLeftText(left);
      this.timerText.setText(`새 판까지 ${short}`).setColor(h >= 1 ? '#5a2a10' : '#c62828');
    } else this.timerText.setText(`새 판까지 ${resetLeftText(left)}`);
  }

  private refresh(): void {
    this.layer.forEach((o) => o.destroy());
    this.layer = [];
    this.cells = [];
    const now = gameNow();
    let p = Progress.load();
    const synced = syncSkinBoard(p, now);
    if (synced !== p) {
      Progress.save(synced);
      p = synced;
    }
    this.frame.refresh();
    this.shownWeekEnd = nextRotationAt(now);
    const art = this.textures.exists('sk-board-frame');
    if (art) {
      // 1.1.0(기획팀 12/10): 배너를 화면 너비로 맨 위에(제목은 나무 간판 리본이 배너 위에 얹힘),
      // 배너 아래 띠에 양피지 타이머 칩 · 확률 버튼, 그 아래 고지 한 줄
      if (this.textures.exists('sk-banner')) this.A(this.add.image(360, 262, 'sk-banner').setDisplaySize(660, 278));
      this.A(matPanel(this, 186, 382, 300, 50, 'parch', { shadow: true }));
      if (this.textures.exists('ic-calendar')) this.A(this.add.image(62, 382, 'ic-calendar').setDisplaySize(34, 34));
      this.timerText = this.A(this.add.text(86, 382, '', { fontFamily: FONT, fontSize: '20px', fontStyle: 'bold', color: '#5a2a10' }).setOrigin(0, 0.5));
      this.tickTimer();
      this.keep(button(this, 610, 380, 120, 50, '확률', () => this.openOdds(), { kind: 'metal', size: TYPE.caption }));
      // 칸이 모두 같은 크기라 고지 한 줄(관리자팀 승인 조건): 칸별 확률은 "확률" 창(이 화면 안)
      this.A(text(this, 360, 428, '칸 크기와 확률은 다를 수 있어요', 14, 0xd9c8ff, true, true).setOrigin(0.5));
    } else {
      // 초기화 타이머(제작자 요청 2026-11-24): 빨간 글씨로 눈에 띄게 — 받지 못한 칸이 사라지는 시각을 주의하도록
      this.A(this.add.rectangle(300, 250, 470, 56, 0x2a0006, 0.85).setStrokeStyle(3, 0xff3b3b, 0.9));
      this.timerText = this.A(this.add.text(300, 250, '', { fontFamily: FONT, fontSize: '28px', fontStyle: 'bold', color: '#ff4d4d', stroke: '#120000', strokeThickness: 5 }).setOrigin(0.5));
      this.tweens.add({ targets: this.timerText, alpha: 0.65, yoyo: true, repeat: -1, duration: 900 });
      this.tickTimer();
      this.keep(button(this, 625, 250, 110, 52, '확률', () => this.openOdds(), { kind: 'secondary', size: TYPE.caption }));
      this.A(text(this, 684, 290, '칸 크기와 확률은 다를 수 있어요', 14, 0xd9c8ff, true, true).setOrigin(1, 0.5));
    }

    // ── 판: 3×3 진열장, 모든 칸 같은 크기(가운데 = 그 주의 대표 망토, 금색 칸)
    const slots = boardSlots(p, now);
    const picked = new Set(p.skins.board.picked);
    this.bulbs = [];
    const bs = 540 / SK.w; // 진열장 폭 540(위 배너 자리만큼 줄임)
    const bx = 360;
    const by = 718;
    if (art) {
      this.A(this.add.image(bx, by, 'sk-board-frame').setScale(bs));
      for (const [x, y] of SK.bulbs) this.bulbs.push(this.A(this.add.circle(bx + (x - SK.w / 2) * bs, by + (y - SK.h / 2) * bs, 11, 0xfff3a0, 0).setBlendMode(Phaser.BlendModes.ADD)));
    }
    const cellAt = (i: number) => {
      const [c, r] = GRID[i];
      if (art) return { x: bx + (SK.cols[c] - SK.w / 2) * bs, y: by + (SK.rows[r] - SK.h / 2) * bs, w: SK.cw * bs, h: SK.ch * bs };
      return { x: 140 + c * 220, y: 370 + r * 220, w: 196, h: 196 };
    };
    slots.forEach((slot, i) => {
      const { x, y, w, h } = cellAt(i);
      const got = picked.has(slot.id);
      const hl = this.A(this.add.rectangle(x, y, w + 12, h + 12, 0xffe066, 0).setStrokeStyle(7, 0xffe066, 0));
      this.drawCell(slot, x, y, w, h, got);
      this.cells.push({ slot, x, y, hl });
    });
    this.tickBulbs();

    // ── 아래: 열쇠·뽑기·구매
    const keys = p.skins.keys;
    const keyLine = this.A(text(this, 378, 1000, `열쇠 ${keys}개, 받지 못한 칸은 초기화 때 사라져요`, TYPE.caption, COLOR.gold, true, true).setOrigin(0.5));
    if (this.textures.exists('ui-skinkey')) this.A(this.add.image(keyLine.x - keyLine.width / 2 - 22, 1000, 'ui-skinkey').setDisplaySize(38, 38));
    const left = slots.filter((s) => !picked.has(s.id)).length;
    const canBuy = purchases.available || devMode() || (PLATFORM === 'toss' && CASH_SHOP); // 토스: 준비 중에도 구매 버튼(누르면 안내)
    const spinBtn = this.keep(button(this, canBuy ? 270 : 360, 1054, canBuy ? 360 : 400, 80, left ? '1회 뽑기' : '이번 판을 다 받았어요', () => this.spin(), { kind: 'cta', size: 34, sub: left ? '열쇠 1개' : '다음 주 새 판' }));
    spinBtn.setEnabled(left > 0);
    if (canBuy) {
      // 1.1.0 단계 가격: 이번 주 1번째 900 · 2번째 1,900 · 3번째부터 4,900(토스 990 · 1,980 · 4,400)
      const tier = skinKeyTier(skinKeysThisWeek(p, gameNow()));
      const buy = this.keep(button(this, 572, 1054, 210, 70, '열쇠 구매', () => this.buyKey(), { kind: 'metal', size: TYPE.caption, sub: priceText(tier.productId, 'won') }));
      if (this.textures.exists('ui-skinkey')) buy.root.add(this.add.image(-78, 0, 'ui-skinkey').setDisplaySize(46, 46));
    }
    this.A(this.add.text(360, 1102, PAY_NOTICE.replace(/\n/g, ' '), { fontFamily: FONT, fontSize: '13px', color: '#b9a9d9', align: 'center', wordWrap: { width: 640 } }).setOrigin(0.5, 0));
  }

  /** 칸 하나: 스킨이면 스킨 그림, 재화면 아이콘 + 수량. 받은 칸은 어둡게 + "획득" */
  private drawCell(slot: BoardSlot, x: number, y: number, cw: number, ch: number, got: boolean): void {
    const skin = slot.skin ? skinDef(slot.skin) : undefined;
    const glass = slot.center ? 'sk-cell-main' : 'sk-cell';
    // 대표 망토 칸: 뒤에서 금빛이 숨 쉬듯(가장 높은 급)
    if (slot.center && !got) {
      const glow = this.A(this.add.rectangle(x, y, cw + 26, ch + 26, 0xffd54f, 0.35).setBlendMode(Phaser.BlendModes.ADD));
      this.tweens.add({ targets: glow, alpha: 0.1, yoyo: true, repeat: -1, duration: 900 });
    }
    if (this.textures.exists(glass)) {
      this.A(this.add.image(x, y, glass).setDisplaySize(cw + 10, ch + 10)); // 유리 칸(대표 칸은 금색)
    } else {
      const fill = skin ? (skin.kind === 'cape' ? 0x6a2bbf : 0xe08a1e) : slot.epicEssence ? 0x8e3bd8 : slot.rubies && slot.rubies >= 1000 ? 0xc62828 : 0x3a2f63;
      this.A(this.add.rectangle(x, y, cw, ch, fill, 1).setStrokeStyle(5, 0x120a24));
      this.A(this.add.rectangle(x, y, cw - 16, ch - 16, 0xffffff, 0.08));
    }
    // 발자국 스킨 칸: 망토보다 한 단계 약하게, 금테만 빛 없이(기획팀 12/10)
    if (skin && !slot.center) this.A(this.add.rectangle(x, y, cw + 2, ch + 2).setStrokeStyle(5, 0xffc93c, 1));
    const size = Math.min(cw, ch);
    const iconSize = size * (skin ? 0.72 : 0.5);
    let key = '';
    if (skin) key = skinIconKey(skin.id);
    else if (slot.rubies) key = 'ui-ruby';
    else if (slot.gold) key = 'ui-gold';
    else if (slot.dragonTickets) key = 'ui-ticket';
    else if (slot.equipTickets) key = 'ui-ticket-equip';
    else if (slot.epicEssence) key = 'ui-essence';
    if (key && this.textures.exists(key)) this.A(this.add.image(x, y - (skin ? 8 : 10), key).setDisplaySize(iconSize, iconSize));
    const amount = slot.rubies ? `×${slot.rubies.toLocaleString()}` : slot.gold ? `×${slot.gold.toLocaleString()}` : slot.dragonTickets ? `×${slot.dragonTickets}` : slot.equipTickets ? `×${slot.equipTickets}` : slot.epicEssence ? '영웅 랜덤 정수' : '';
    // 정수는 숫자가 아니라 이름이라 칸 가운데에 두고 칸 폭 안에서 줄 바꿈(1.0.5: 영어 "Random Epic Essence"가 칸 밖으로 나가던 것)
    if (slot.epicEssence && !slot.rubies && !slot.gold && !slot.dragonTickets && !slot.equipTickets)
      this.A(text(this, x, y + ch / 2 - 6, amount, 15, COLOR.text, true, true).setOrigin(0.5, 1).setAlign('center').setWordWrapWidth(cw - 16));
    else if (amount) this.A(text(this, x + cw / 2 - 8, y + ch / 2 - 6, amount, 20, COLOR.text, true, true).setOrigin(1, 1));
    if (skin) {
      this.A(text(this, x, y + ch / 2 - 14, skin.name, 15, COLOR.text, true, true).setOrigin(0.5));
      if (slot.center) {
        const tag = this.A(text(this, x, y - ch / 2 + 4, '대표 망토', 15, COLOR.gold, true, true).setOrigin(0.5, 0));
        this.tweens.add({ targets: tag, alpha: 0.5, yoyo: true, repeat: -1, duration: 700 });
      }
    }
    if (slot.duplicate) this.A(text(this, x, y - ch / 2 + 14, '보유 → 루비', 14, COLOR.gold, true, true).setOrigin(0.5));
    if (got) {
      this.A(this.add.rectangle(x, y, cw, ch, 0x10131f, 0.62));
      this.A(text(this, x, y, '획득', 28, COLOR.ok, true, true).setOrigin(0.5).setAngle(-12));
    }
  }

  private spin(): void {
    if (this.busy) return;
    // 1.1.0(2팀 제보: skinSpin 400이 52번 중 36번): 열쇠가 0개면 서버를 부르지 않고 바로 안내
    if (purchases.available && Progress.load().skins.keys <= 0) return toast(this, '열쇠가 없어요. 열쇠를 사면 돌릴 수 있어요', COLOR.textSub);
    if (purchases.available) return void this.spinServer();
    // 토스: 열쇠는 서버 기준이라 결제 준비 전에는 앱에서 돌리지 않음
    const wait = payWaitText();
    if (wait) return retryPay(), toast(this, wait, COLOR.textSub);
    const now = gameNow();
    const r = spinSkinRoulette(Progress.load(), now);
    if (!r.ok) {
      if (r.reason === 'keys') return toast(this, PLATFORM === 'android' ? '열쇠는 Google Play 앱에서 구매할 수 있어요' : '열쇠는 App Store 앱에서 구매할 수 있어요', COLOR.textSub);
      return toast(this, '이번 판은 모두 받았어요', COLOR.textSub);
    }
    Progress.save(r.progress);
    this.busy = true;
    playSfx(this, 'sfx-key-use');
    this.animate(r.spin, r.progress.skins.board.picked);
  }

  /** 서버 추첨: 열쇠 확인·추첨·기록은 서버, 앱은 결과 지급과 연출만 */
  private async spinServer(): Promise<void> {
    this.busy = true;
    try {
      const res = await purchases.skinSpin();
      if (!this.sys.isActive()) return;
      const got = this.applyServer(res);
      const mine = got.find((g) => g.slot.id === res.spin.slot.id) ?? { slot: res.spin.slot };
      playSfx(this, 'sfx-key-use');
      this.animate(mine, Progress.load().skins.board.picked);
    } catch (e) {
      this.busy = false;
      const msg = String((e as { message?: unknown })?.message ?? '');
      if (msg === 'keys' || /keys/.test(msg)) {
        void this.syncServer(); // 다른 기기에서 쓴 열쇠 → 이 기기 숫자 맞추기
        return toast(this, '열쇠가 없어요. 열쇠를 사면 돌릴 수 있어요', COLOR.textSub);
      }
      if (msg === 'done') return toast(this, '이번 판은 모두 받았어요', COLOR.textSub);
      console.warn('룰렛 추첨 실패', e);
      toast(this, '서버에 연결하지 못했어요 — 열쇠는 쓰지 않았어요', COLOR.danger);
    }
  }

  /** 남은 칸을 돌며 빛이 지나가다 결과 칸에서 멈춤 */
  private animate(spin: SkinSpinResult, pickedAfter: readonly string[]): void {
    const order = this.cells.filter((c) => !pickedAfter.includes(c.slot.id) || c.slot.id === spin.slot.id);
    const target = Math.max(0, order.findIndex((c) => c.slot.id === spin.slot.id));
    if (!order.length) return this.showResult(spin.slot, spin.essence);
    const steps = order.length * 2 + target;
    let i = 0;
    this.bulbSpin = true;
    const tick = () => {
      this.bulbStep += 3; // 칸 빛과 함께 테두리 빛도 한 칸씩(점점 느려짐)
      this.tickBulbs(false);
      order.forEach((c) => c.hl.setStrokeStyle(8, 0xffe066, 0));
      const c = order[i % order.length];
      c.hl.setStrokeStyle(8, 0xffe066, 1);
      playSfx(this, 'sfx-roulette-tick');
      if (i >= steps) {
        this.bulbSpin = false;
        this.time.delayedCall(450, () => this.showResult(spin.slot, spin.essence));
        return;
      }
      i++;
      this.time.delayedCall(60 + Math.max(0, i - steps + 6) * 70, tick);
    };
    tick();
  }

  private showResult(slot: BoardSlot, essence?: { dragonId: string; isNew: boolean; fragments: number }): void {
    const items: RewardItem[] = [];
    const skin = slot.skin ? skinDef(slot.skin) : undefined;
    if (skin) items.push({ image: skinIconKey(skin.id), label: skin.name, amount: skin.kind === 'cape' ? '망토' : '발자국', grade: skin.kind === 'cape' ? 'legendary' : 'epic' });
    if (slot.rubies) items.push({ image: 'ui-ruby', label: slot.duplicate ? '루비(보유 스킨)' : '루비', amount: `+${slot.rubies.toLocaleString()}` });
    if (slot.gold) items.push({ image: 'ui-gold', label: '골드', amount: `+${slot.gold.toLocaleString()}` });
    if (slot.dragonTickets) items.push({ image: 'ui-ticket', label: '드래곤 개봉권', amount: `+${slot.dragonTickets}` });
    if (slot.equipTickets) items.push({ image: 'ui-ticket-equip', label: '장비 개봉권', amount: `+${slot.equipTickets}` });
    if (essence) {
      const d = DRAGONS[essence.dragonId as DragonId];
      items.push({ portrait: essence.dragonId as DragonId, label: `${d.short} 정수`, amount: essence.isNew ? '새 드래곤!' : `조각 +${essence.fragments}`, grade: 'epic' });
    }
    // 당첨 소리(소리 요청서 9): 스킨이면 팡파르, 아니면 짧은 당첨음 — 보상 창 기본 소리는 끔(겹치지 않게)
    playSfx(this, skin ? 'sfx-roulette-jackpot' : 'sfx-roulette-win');
    rewardPopup(this, skin ? '스킨 획득!' : '룰렛 보상', items, () => {
      this.busy = false;
      this.refresh();
    }, { silent: true });
  }

  private buyKey(): void {
    if (this.buying || this.busy) return;
    if (!purchases.available) {
      // 개발 모드(웹): 결제 없이 열쇠 1개를 넣어 화면 시험
      if (devMode()) {
        const p = Progress.load();
        Progress.save({ ...p, skins: { ...p.skins, keys: p.skins.keys + 1 } });
        toast(this, '[개발용] 열쇠 +1', COLOR.ok);
        return this.refresh();
      }
      const wait = payWaitText();
      if (wait) return retryPay(), toast(this, wait, COLOR.textSub);
      return toast(this, '결제는 App Store 앱에서 할 수 있어요', COLOR.textSub);
    }
    const local = skinKeyTier(skinKeysThisWeek(Progress.load(), gameNow())).productId;
    this.buying = true;
    // 4,900원이면 결제 전에 서버 이번 주 개수로 단계를 다시 고름(서버가 4,900원은 늘 통과시켜서). 확인 실패면 결제하지 않음
    void confirmSkinKeyProduct(local, async () => {
      const st = await purchases.skinState();
      if (this.sys.isActive()) {
        this.applyServer(st);
        this.refresh();
      }
      return st.weekBought;
    })
      .then((c) => {
        if (!this.sys.isActive()) return undefined;
        if ('retry' in c) {
          toast(this, '잠시 뒤 다시 시도해 주세요', COLOR.textSub);
          return undefined;
        }
        if (PLATFORM === 'toss' && tossSkuMissing(c.productId)) {
          toast(this, '이 가격의 열쇠는 준비 중이에요', COLOR.textSub);
          return undefined;
        }
        return buyProduct(c.productId);
      })
      .then((r) => {
        if (!r || !this.sys.isActive()) return;
        if (r.ok) {
          popPurchase(this, grantLine(r.delivered.total) || '스킨 열쇠');
          this.refresh();
          void this.syncServer(); // 남은 열쇠는 서버 기준
          return;
        }
        if (r.reason === 'tier') void this.syncServer(); // 다른 기기에서 샀거나 주가 바뀜 → 서버 수로 가격 다시
        const msg = buyFailText(r.reason);
        if (msg) toast(this, msg, r.reason === 'failed' ? COLOR.danger : COLOR.textSub);
      })
      .finally(() => (this.buying = false));
  }

  /** 전구: 쉬는 동안 번갈아 천천히, 뽑는 동안은 빛 네 개가 테두리를 따라 돎(뽑기 연출이 bulbStep을 올림) */
  private tickBulbs(idle = true): void {
    const n = this.bulbs.length;
    if (!n) return;
    if (idle && this.bulbSpin) return;
    if (idle) this.bulbStep++;
    const k = this.bulbStep;
    this.bulbs.forEach((b, i) => {
      const on = this.bulbSpin ? (((i - k) % 10) + 10) % 10 < 2 : (i + Math.floor(k / 6)) % 2 === 0;
      b.setFillStyle(0xfff3a0, on ? (this.bulbSpin ? 0.9 : 0.45) : 0);
    });
  }

  /** 확률 안내(1.1.0 양피지 창): 지금 판 기준 다음 1회 확률(남은 칸 가중치) + 규칙. 문구는 괄호·가운데 점 없이 짧게 */
  private openOdds(): void {
    const now = gameNow();
    const odds = skinOdds(Progress.load(), now);
    const m = modal(this, 640, 1000, '스킨 룰렛 확률', { closeOnBackdrop: true, ribbonColor: 0x7b3fe4, material: 'parch', ribbonArt: 'wood' });
    m.body(this.add.text(0, -396, '다음 1번 확률, 지금 판 기준', { fontFamily: FONT, fontSize: '17px', fontStyle: 'bold', color: '#5a3a1e' }).setOrigin(0.5));
    odds.forEach((o, i) => {
      const y = -356 + i * 44;
      const gg = this.add.graphics();
      gg.fillStyle(0x6b4423, i % 2 ? 0.1 : 0.2).fillRoundedRect(-266, y - 20, 532, 40, 9);
      m.body(gg);
      const sl = o.slot;
      const skin = sl.skin ? skinDef(sl.skin) : undefined;
      const icon = skin ? skinIconKey(skin.id) : sl.rubies ? 'ui-ruby' : sl.gold ? 'ui-gold' : sl.dragonTickets ? 'ui-ticket' : sl.equipTickets ? 'ui-ticket-equip' : 'ui-essence';
      if (this.textures.exists(icon)) m.body(this.add.image(-238, y, icon).setDisplaySize(32, 32).setAlpha(o.picked ? 0.45 : 1));
      const name = this.add.text(-212, y, tr(slotLabel(sl)), { fontFamily: FONT, fontSize: '18px', fontStyle: 'bold', color: o.picked ? '#8a7560' : '#3a2410' }).setOrigin(0, 0.5);
      m.body(name);
      if (sl.center) m.body(this.add.text(name.x + name.width + 8, y, '대표', { fontFamily: FONT, fontSize: '15px', fontStyle: 'bold', color: '#b45309' }).setOrigin(0, 0.5));
      m.body(this.add.text(248, y, o.picked ? '받았어요' : `${o.pct.toFixed(2)}%`, { fontFamily: FONT, fontSize: '19px', fontStyle: 'bold', color: o.picked ? '#8a7560' : '#9a3412' }).setOrigin(1, 0.5));
    });
    // 스토어 현지 가격이 셋 다 있으면 그 문자열(₩900·NT$30 등), 없으면 지금처럼 '900원'
    const localPrice = R.keyTiers.every((t) => storePrice(t.productId));
    const k = R.keyTiers.map((t) => priceText(t.productId));
    const n = R.keyTiers.map((t) => priceKrw(t.productId).toLocaleString());
    const notes = [
      '열쇠 1개로 1번 돌려요',
      '뽑힌 칸은 다시 나오지 않고, 남은 칸끼리 확률을 다시 나눠요',
      localPrice ? `열쇠 가격은 이번 주 첫 번째 ${k[0]}, 두 번째 ${k[1]}, 세 번째부터 ${k[2]}` : `열쇠 가격은 이번 주 첫 번째 ${n[0]}원, 두 번째 ${n[1]}원, 세 번째부터 ${n[2]}원`,
      '새 판이 오면 다시 첫 번째 가격부터예요',
      '열쇠 9개면 이 판의 9칸을 모두 받아요',
      '매주 월요일 0시 한국 시간에 새 판이 와요',
      '남은 열쇠는 그대로, 받지 못한 칸은 사라져요',
      `가진 스킨이 판에 오면 그 칸은 루비 ${R.duplicateRubies.toLocaleString()}개로 바뀌어요`,
      '영웅 정수는 영웅 드래곤 중 하나가 같은 확률로 나와요',
      '그 드래곤이 없으면 해금, 있으면 조각이에요',
      '추첨과 열쇠 수는 서버가 정해서 앱 저장을 되돌려도 같아요',
      '스킨은 꾸미기 전용이에요. 능력치는 없어요',
    ];
    m.body(this.add.text(0, -356 + odds.length * 44 + 6, notes.join('\n'), { fontFamily: FONT, fontSize: '15px', color: '#5a3a1e', align: 'center', lineSpacing: 5, wordWrap: { width: 560 } }).setOrigin(0.5, 0));
    m.body(button(this, 0, 420, 220, 64, '닫기', () => m.close(), { kind: 'metal', size: TYPE.caption }).root);
  }

}
