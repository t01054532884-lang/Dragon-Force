import Phaser from 'phaser';
import { DRAGONS } from '../data/dragons';
import { C2_SOON_LABEL, CH2_PASS, c2Sellable, type C2Slot, type C2Track, CH2_PASS_RELEASED } from '../data/ch2Pass';
import { c2SlotDragon } from '../data/ch2PassSlots';
import { ndPaidShown } from '../data/ndPass';
import { PASS_ITEM_ICON, PASS_ITEM_LABEL, type PassItem } from '../data/pass';
import { PLATFORM } from '../platform';
import { gameNow } from '../ui/widgets';
import { c2CellState, c2DaysLeft, c2Items, c2Level, c2PickLocked, c2Rec, c2Visible, chooseC2Pick, claimC2, restSlot, syncC2, type C2CellItem, type C2Got } from '../systems/Ch2Pass';
import { passRunStats, Progress, type PlayerProgress } from '../systems/Progress';
import { buyFailText, buyProduct, CASH_SHOP, PAY_NOTICE, payNoticeInline, priceText, purchases } from '../systems/Purchases';
import { preloadArt } from '../ui/art';
import { makePassDecoPlaceholders, preloadPassDeco } from '../ui/profileDeco';
import { PASS_DECO_ICON, PASS_DECO_SKIN } from '../data/passDeco';
import { skinDef } from '../data/skins';
import { rewardPopup, type RewardItem } from '../ui/celebrate';
import { badge, button, fitTexts, progressBar, text, glyph } from '../ui/kit';
import { c2PriceKrw, c2ValuePct } from '../data/ch2PassValue';
import { plate } from '../ui/kit2';
import { offY } from '../ui/layout';
import { CONTENT, payLayoutSame, redrawOnPay, screenFrame, toast } from '../ui/screen';
import { makeScroll, type Scroller } from '../ui/scroll';
import { COLOR, TYPE } from '../ui/theme';

/**
 * 챕터 2 패스 화면(ch2-pass, 데이터 src/data/ch2Pass.ts · 규칙 src/systems/Ch2Pass.ts). 신규 드래곤 패스 화면(NdPassScene)과 같은 틀.
 * - 42일 · 30레벨 · 무료 / 신규 패스 / 신화 패스 세 줄(결제가 없는 빌드는 무료 줄만, ?dev=1은 모두).
 * - 새 드래곤 A~E가 정해지기 전(v0.3 검토 중)이라 그 칸과 아직 없는 보상은 "준비 중"으로 보이고 받을 수 없음.
 * - 상품 id · 가격이 제작자 결정 전이라 구매 버튼은 꺼 둠(c2Sellable). 정해지면 CH2_PASS.productId만 채우면 켜짐.
 * - 개발 서버 ?dev=1: 머리에 판당 평균 점수 · 예상 완주 일수(관리자팀 12/24 측정용)
 */
const DEV_ALL = import.meta.env.DEV && typeof location !== 'undefined' && new URLSearchParams(location.search).get('dev') === '1';
type Col = Record<C2Track, { x: number; w: number; fill: number; head: string; headFill: number }>;
const COL_PAID: Col = {
  free: { x: 196, w: 196, fill: 0x22305a, head: '무료', headFill: 0x3a4a7a },
  pass: { x: 408, w: 216, fill: 0x3a2a12, head: '영웅 패스', headFill: 0xb8860b },
  myth: { x: 604, w: 164, fill: 0x2e1a40, head: '신화 패스', headFill: 0x7a1a9a },
};
const COL_FREE: Col = {
  free: { x: 390, w: 560, fill: 0x22305a, head: '무료', headFill: 0x3a4a7a },
  pass: { x: -999, w: 0, fill: 0, head: '', headFill: 0 },
  myth: { x: -999, w: 0, fill: 0, head: '', headFill: 0 },
};
const LV_X = 48;
const CELL_H = 104;
const ROW_GAP = 120;
const BAR_H = 150;
/** 유료 줄이 보일 때 단추 위 구성 · 가치 줄 높이(2팀 ch2-pass-pts 12/24) */
const PICK_H = 40;

export class Ch2PassScene extends Phaser.Scene {
  private scroll: Scroller | null = null;
  private popup = false;
  private keepY: number | null = null;
  private buying = false;
  private paid = false;
  /** 아래 고정 줄 높이(유료 줄이 보이면 구성 · 가치 줄만큼 더 큼) */
  private get barH(): number {
    return this.paid ? BAR_H + PICK_H : BAR_H;
  }
  private col: Col = COL_FREE;
  private tracks: C2Track[] = ['free'];

  constructor() {
    super('c2pass');
  }

  onPlatformBack(): boolean {
    this.scene.start('lobby');
    return true;
  }

  init(data: { scrollY?: number }): void {
    this.keepY = data?.scrollY ?? null;
  }

  preload(): void {
    preloadArt(this);
    preloadPassDeco(this); // 꾸미기 칸 그림(그림이 저장소에 들어온 뒤 · 개발 중에만 — 없으면 칸째 숨김)
  }

  create(): void {
    // 출시 스위치가 꺼진 빌드(1.2.0)에서는 어떤 길로 들어와도 바로 로비로(개발 서버 ?dev=1만 시험용으로 열림)
    if (!CH2_PASS_RELEASED && !DEV_ALL) return void this.scene.start('lobby');
    makePassDecoPlaceholders(this); // 개발 중 그림이 없을 때만
    this.popup = false;
    this.paid = ndPaidShown(PLATFORM, CASH_SHOP, DEV_ALL);
    this.col = this.paid ? COL_PAID : COL_FREE;
    this.tracks = this.paid ? ['free', 'pass', 'myth'] : ['free'];
    const now = gameNow();
    const p0 = Progress.load();
    const p = syncC2(p0, now);
    if (p !== p0) Progress.save(p);
    screenFrame(this, { title: '신화 강림 패스', nav: '', ribbonColor: 0x7a1a9a, bg: 'scrbg-pass' });
    const cashAtDraw = CASH_SHOP;
    redrawOnPay(this, undefined, () => this.buying || payLayoutSame(cashAtDraw));
    this.input.keyboard?.on('keydown-ESC', () => this.scene.start('lobby'));
    const before = new Set(this.children.list);
    const open = c2Visible(p, now);

    // ── 머리: 기간 · 점수 규칙
    const head = plate(this, 360, 318, 680, 150, { r: 24, fill: 0x22163a, gold: true });
    head.add(text(this, 0, -44, '새 드래곤 5종과 함께하는 30레벨', TYPE.caption, COLOR.gold, true, true).setOrigin(0.5));
    head.add(text(this, 0, -6, open ? `남은 기간 ${c2DaysLeft(now)}일` : '기간이 끝났어요', TYPE.tiny, COLOR.text, true, true).setOrigin(0.5));
    const rule = `챕터 2 판은 점수 100%  챕터 1 판은 50%  새 드래곤을 넣으면 +${Math.round(CH2_PASS.newDragonBonus * 100)}%`;
    head.add(text(this, 0, 30, rule, 15, COLOR.textSub, true, true).setOrigin(0.5).setWordWrapWidth(640));
    if (DEV_ALL) {
      const s = passRunStats(c2Rec(p));
      head.add(text(this, 0, 58, `[개발] 판당 평균 ${s.avg}점  ${c2Rec(p).runs}판  하루 3.5판이면 ${s.days35}일`, 14, 0x9fe8ff, true, true).setOrigin(0.5));
    }

    // ── 레벨 막대
    const lv = c2Level(p);
    const bar = plate(this, 360, 448, 680, 92, { r: 22 });
    bar.add([this.add.circle(-290, 0, 40, 0x5a2a7a).setStrokeStyle(5, COLOR.gold), text(this, -290, 0, `Lv.${lv.level}`, TYPE.body, COLOR.text, true, true).setOrigin(0.5)]);
    bar.add(text(this, -232, -22, `패스 레벨 ${lv.level} / ${CH2_PASS.levels}`, TYPE.caption, COLOR.text, true, true).setOrigin(0, 0.5));
    bar.add(progressBar(this, -40, 18, 380, 22, lv.maxed ? 1 : lv.inLevel / lv.need, COLOR.gold, lv.maxed ? 'MAX' : `${lv.inLevel} / ${lv.need}`).root);

    let y0 = 540;
    if (this.paid) y0 = this.heroPanel(p, y0);

    for (const t of this.tracks) {
      const c = this.col[t];
      const h = plate(this, c.x, y0 + 32, c.w, 56, { r: 16, fill: c.headFill, gold: t !== 'free' });
      h.add(text(this, 0, 0, c.head, TYPE.tiny, COLOR.text, true, true).setOrigin(0.5));
    }
    const row0 = y0 + 110;
    for (let i = 0; i < CH2_PASS.levels; i++) {
      const n = i + 1;
      const y = row0 + i * ROW_GAP;
      const reached = lv.level >= n;
      this.add.circle(LV_X, y, 30, reached ? 0xc8901e : 0x3a3352).setStrokeStyle(4, reached ? 0xffe39a : 0x6b6488);
      text(this, LV_X, y, String(n), TYPE.caption, COLOR.text, true, true).setOrigin(0.5);
      for (const t of this.tracks) this.cell(p, t, n, y, now);
    }
    let y = row0 + CH2_PASS.levels * ROW_GAP + 10;
    const note = this.paid
      ? `영웅 패스와 신화 패스는 계정당 한 번, 패스 기간에만 살 수 있어요. 랜덤 보상은 없어요.\n${payNoticeInline(PAY_NOTICE)}`
      : '기간 안에 레벨을 올려 무료 보상을 받으세요. 기간이 끝나면 받지 않은 보상은 사라져요.';
    text(this, 360, y + 20, note, 13, COLOR.textSub, true).setOrigin(0.5, 0).setAlign('center').setWordWrapWidth(660).setLineSpacing(4);
    y += 130 + this.barH;

    this.scroll = makeScroll(this, before, y, () => this.popup);
    if (this.keepY !== null) this.scroll.box.y = this.keepY;
    else this.scroll.scrollTo(row0 + Math.max(0, lv.level - 2) * ROW_GAP, 640);
    this.stickyBar(p, now);
  }

  /** 신규 패스로 해금할 영웅 고르기(B · C 칸). 드래곤이 정해지기 전에는 "공개 예정" */
  private heroPanel(p: PlayerProgress, y: number): number {
    const rec = c2Rec(p);
    const locked = c2PickLocked(p);
    const box = plate(this, 360, y + 110, 680, 210, { r: 22, fill: 0x231a33 });
    box.add(text(this, 0, -80, locked ? '고른 영웅은 바꿀 수 없어요' : '영웅 패스로 바로 해금할 영웅을 골라요', TYPE.caption, COLOR.gold, true, true).setOrigin(0.5));
    CH2_PASS.heroSlots.forEach((slot, i) => {
      const x = -150 + i * 300;
      const on = rec.pick === slot;
      const id = c2SlotDragon(slot);
      const g = this.add.graphics();
      g.fillStyle(on ? 0x4a3a12 : 0x1a1430, 1).fillRoundedRect(x - 120, -54, 240, 140, 18);
      g.lineStyle(on ? 5 : 2, on ? COLOR.gold : 0x8a6aff, 1).strokeRoundedRect(x - 120, -54, 240, 140, 18);
      box.add(g);
      if (id && this.textures.exists(`portrait-${id}`)) box.add(this.add.image(x, -4, `portrait-${id}`).setDisplaySize(84, 84));
      else box.add(text(this, x, -4, '?', 56, COLOR.textSub, true, true).setOrigin(0.5));
      box.add(text(this, x, 60, (id ? DRAGONS[id].short : '공개 예정') + (on ? ' ✔' : ''), 20, on ? COLOR.gold : COLOR.text, true, true).setOrigin(0.5));
      const hit = this.add.rectangle(x, 16, 240, 140, 0xffffff, 0.001).setInteractive({ useHandCursor: true });
      hit.on('pointerup', () => this.pick(slot));
      box.add(hit);
    });
    return y + 230;
  }

  private pick(slot: C2Slot): void {
    if (this.scroll?.dragged || this.popup) return;
    const p = Progress.load();
    if (c2PickLocked(p)) return toast(this, '이미 고른 영웅은 바꿀 수 없어요', COLOR.textSub);
    const r = chooseC2Pick(p, slot, gameNow());
    if (!r.ok) return;
    Progress.save(r.progress);
    toast(this, '선택 완료 (구매 전에는 바꿀 수 있어요)', COLOR.ok);
    this.time.delayedCall(700, () => this.scene.restart({ scrollY: this.scroll?.box.y ?? 0 }));
  }

  private cellNote(msg: string): void {
    toast(this, msg, COLOR.textSub, CONTENT.bottom + offY(this) - this.barH - 40);
  }

  /** 칸: 첫 보상 그림 + 이름 · 수량(두 개면 "+1") */
  private cell(p: PlayerProgress, t: C2Track, n: number, y: number, now: number): void {
    const items = c2Items(t, n);
    if (!items.length) return;
    const c = this.col[t];
    const st = c2CellState(p, t, n, now);
    const { icon, label, amount } = this.look(p, items[0]);
    const frag = items[0].kind === 'slotFrag' || items[0].kind === 'restFrag';
    const box = plate(this, c.x, y, c.w, CELL_H, { r: 16, fill: frag ? 0x4a2a5a : c.fill, gold: st === 'ready' });
    const ix = -c.w / 2 + 44;
    if (this.textures.exists(icon)) box.add(this.add.image(ix, -6, icon).setDisplaySize(58, 58));
    else box.add(glyph(this, ix, -6, 'ic-info', 46));
    const lb = text(this, ix + 38, -16, label, 15, COLOR.text, true, true).setOrigin(0, 0.5).setWordWrapWidth(c.w - 90);
    box.add(lb);
    // 12/24 한 낱말이 칸보다 긴 이름(영어 Constellation)은 칸 안에 들어올 때까지 글자만 줄임
    for (let px = 15; lb.width > c.w - 86 && px > 11; ) lb.setFontSize(--px);
    box.add(text(this, ix + 38, 16, amount + (items.length > 1 ? '  +1' : ''), 20, frag ? 0xffb3ff : COLOR.gold, true, true).setOrigin(0, 0.5));
    if (st === 'claimed') {
      box.setAlpha(0.55);
      box.add(text(this, ix - 22, -CELL_H / 2 + 18, '✔', 24, COLOR.ok, true, true).setOrigin(0.5));
    } else if (st === 'ready') {
      const tag = plate(this, 0, CELL_H / 2 - 4, 100, 32, { r: 12, fill: 0x2e9e4a });
      tag.add(text(this, 0, 0, '받기', 17, COLOR.text, true, true).setOrigin(0.5));
      box.add(tag);
      this.tweens.add({ targets: tag, scale: 1.08, duration: 500, yoyo: true, repeat: -1 });
    } else {
      // 12/24 오른쪽 위 자물쇠가 영어 · 일본어 긴 보상 이름(Constellation Frame)을 덮음 → 보상 그림 왼쪽 위 모서리로
      box.add(glyph(this, ix - 22, -CELL_H / 2 + 18, st === 'pick' || st === 'soon' ? 'ic-info' : 'ic-lock', 24));
      if (st !== 'buy') box.setAlpha(0.8);
    }
    box.setInteractive({ useHandCursor: true, hitArea: new Phaser.Geom.Rectangle(0, 0, c.w, CELL_H + 14), hitAreaCallback: Phaser.Geom.Rectangle.Contains });
    box.on('pointerup', () => {
      if (st === 'ready') this.claim({ t, lv: n });
      else if (st === 'buy') this.cellNote(t === 'myth' ? '신화 패스를 구매하면 받을 수 있어요' : '영웅 패스를 구매하면 받을 수 있어요');
      else if (st === 'pick') this.cellNote('위에서 해금할 영웅을 먼저 골라 주세요');
      else if (st === 'soon') this.cellNote('새 드래곤 공개와 함께 받을 수 있어요');
      else if (st === 'locked') this.cellNote(`패스 레벨 ${n}에 열려요`);
      else if (st === 'ended') this.cellNote('패스 기간이 끝났어요');
    });
  }

  private look(p: PlayerProgress, it: C2CellItem): { icon: string; label: string; amount: string } {
    const rec = c2Rec(p);
    if (it.kind === 'slotFrag' || it.kind === 'restFrag') {
      const slot = it.kind === 'slotFrag' ? it.slot : restSlot(rec.pick);
      const id = slot ? c2SlotDragon(slot) : null;
      const label = id ? `${DRAGONS[id].short} 조각` : it.kind === 'restFrag' ? '남은 영웅 조각' : '새 드래곤 조각';
      return { icon: id ? `portrait-${id}` : 'ui-fragment', label, amount: `×${it.n}` };
    }
    if (it.kind === 'soon') return { icon: 'ic-info', label: C2_SOON_LABEL[it.what], amount: `×${it.n}` };
    if (it.kind === 'deco') return { icon: this.textures.exists(PASS_DECO_ICON[it.what]) ? PASS_DECO_ICON[it.what] : 'ic-info', label: skinDef(PASS_DECO_SKIN[it.what])?.name ?? C2_SOON_LABEL[it.what], amount: '' };
    if (it.kind === 'unlock') {
      const slot = it.slot === 'pick' ? (rec.pick as C2Slot | null) : it.slot;
      const id = slot ? c2SlotDragon(slot) : null;
      return { icon: id ? `portrait-${id}` : 'ui-fragment', label: id ? `${DRAGONS[id].short} 해금` : '새 드래곤 해금', amount: '' };
    }
    const k = (it as PassItem).kind;
    return { icon: PASS_ITEM_ICON[k], label: PASS_ITEM_LABEL[k], amount: (it as PassItem).n.toLocaleString() };
  }

  /** 아래 고정 줄: 일괄 수령 · 영웅 패스 · 신화 패스(상품 번호가 정해지기 전에는 꺼짐). 단추 위에 가치 %와 구성(영웅 패스에는 신화 드래곤 없음) */
  private stickyBar(p: PlayerProgress, now: number): void {
    const H = this.barH;
    const cy = CONTENT.bottom + offY(this) - H / 2 + 6;
    const by = cy + 10 + (H - BAR_H) / 2; // 단추 줄은 예전 자리 그대로
    this.add.rectangle(360, cy, 720, H, 0x1a1430, 0.96).setDepth(35);
    this.add.rectangle(360, cy - H / 2, 720, 4, COLOR.gold, 0.9).setDepth(35);
    const n = this.tracks.reduce((s, t) => s + Array.from({ length: CH2_PASS.levels + 1 }, (_, lv) => lv).filter((lv) => c2CellState(p, t, lv, now) === 'ready').length, 0);
    const allW = this.paid ? 220 : 420;
    const all = button(this, this.paid ? 124 : 360, by, allW, 78, n ? `일괄 수령 ${n}` : '받을 보상이 없어요', () => this.claim(), { kind: 'growth', size: this.paid ? TYPE.tiny : TYPE.caption });
    all.setEnabled(n > 0);
    all.root.setDepth(36);
    if (!this.paid) return;
    const rec = c2Rec(p);
    const open = c2Visible(p, now);
    const mk = (x: number, kind: 'pass' | 'myth', name: string, owned: boolean) => {
      const sell = c2Sellable(kind);
      const label = owned ? `${name} ✔` : sell ? `${name}\n${priceText(CH2_PASS.productId[kind], 'won')}` : `${name}\n준비 중`;
      const b = button(this, x, by, 230, 78, label, () => this.buy(kind), { kind: 'cta', size: TYPE.tiny });
      b.setEnabled(open && sell && !owned);
      b.root.setDepth(36);
      // 구매 전에 차이가 보이게(관리자팀 12/24): 구성 한 줄 + 가치 %(토스는 토스 판매가 기준 — 신화 48,400원 620%)
      const what = kind === 'pass' ? '영웅 드래곤 1종 선택' : '영웅 패스 보상 모두 포함 + 신화 드래곤';
      const t = text(this, x, by - 92, what, TYPE.tiny, kind === 'pass' ? 0xffe39a : 0xe0b3ff, true, true).setOrigin(0.5).setDepth(36);
      fitTexts(t, 228);
      if (!owned) badge(this, x, by - 58, `${c2ValuePct(kind, c2PriceKrw(kind, PLATFORM === 'toss')).toLocaleString()}% 가치`, kind === 'pass' ? COLOR.ruby : 0x7a1a9a).setDepth(37);
    };
    mk(360, 'pass', '영웅 패스', rec.pass);
    mk(598, 'myth', '신화 패스', rec.top);
  }

  private claim(only?: { t: C2Track; lv: number }): void {
    if (this.scroll?.dragged || this.popup) return;
    const r = claimC2(Progress.load(), gameNow(), only);
    if (!r.ok) return toast(this, '받을 보상이 없어요', COLOR.textSub);
    Progress.save(r.progress);
    this.popup = true;
    const y = this.scroll?.box.y ?? 0;
    const items: RewardItem[] = r.items.map((g: C2Got) => {
      const lk = this.look(r.progress, g);
      const frag = g.kind === 'slotFrag' || g.kind === 'restFrag' || g.kind === 'unlock' || g.kind === 'deco';
      return { image: lk.icon, label: g.unlocked && g.dragonId ? `${DRAGONS[g.dragonId].short} 해금!` : lk.label, amount: lk.amount, grade: g.unlocked ? 'legendary' : frag ? 'epic' : 'rare' };
    });
    rewardPopup(this, only ? `신화 강림 패스 Lv.${only.lv}` : '신화 강림 패스 보상', items, () => this.scene.restart({ scrollY: y }));
  }

  /** 구매(상품 id가 정해진 뒤에만 눌림): 신규 드래곤 패스와 같은 경로 — 서버 확인 → 결제 → 서버 검증 → 반영 */
  private buy(kind: 'pass' | 'myth'): void {
    if (this.scroll?.dragged || this.buying || this.popup || !c2Sellable(kind)) return;
    if (!purchases.available && PLATFORM !== 'toss') return toast(this, PLATFORM === 'android' ? '결제는 Google Play 앱에서 할 수 있어요' : '결제는 App Store 앱에서 할 수 있어요', COLOR.textSub);
    if (kind === 'pass' && !c2Rec(Progress.load()).pick) return toast(this, '먼저 해금할 영웅을 골라 주세요', COLOR.gold);
    this.buying = true;
    void buyProduct(CH2_PASS.productId[kind])
      .then((r) => {
        if (!this.sys.isActive()) return;
        if (r.ok) {
          toast(this, kind === 'myth' ? '신화 패스가 열렸어요' : '영웅 패스가 열렸어요', COLOR.ok);
          this.time.delayedCall(1100, () => this.scene.restart({ scrollY: this.scroll?.box.y ?? 0 }));
          return;
        }
        const msg = buyFailText(r.reason);
        if (msg) toast(this, msg, r.reason === 'failed' ? COLOR.danger : COLOR.textSub);
      })
      .finally(() => (this.buying = false));
  }
}
