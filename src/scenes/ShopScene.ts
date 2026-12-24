import Phaser from 'phaser';
import { makeTextures } from '../textures';
import { DRAGONS, RARITY_COLOR, RARITY_LABEL } from '../data/dragons';
import { BOXES, DEALS, DRAGON_BOX, EQUIPMENT_BOX, ESSENCE, FREE_DAILY_GIFT, GOLD_OFFERS, LAUNCH_FEATURED_PACK, PACKAGES, RARITIES, RUBY_PRODUCTS, STARTER_PACK, type BoxId, type PackageDef } from '../data/economy';
import { tossSkuMissing } from '../data/iap';
import { productLive } from '../data/serverProducts';
import { AD_RUBY, adRubyClaimed, buyFailText, buyProduct, CASH_SHOP, claimAdRuby, claimFreeDaily, freeDailyClaimed, grantLine, packageBought, PAY_NOTICE, onStorePrices, payWaitText, priceKrw, priceLocked, priceText, purchases, rememberStorePrices, restoreAll, retryPay, TRANSFER_LIMIT_TEXT, type RubyProduct } from '../systems/Purchases';
import { rewardPopup } from '../ui/celebrate';
import { gameNow } from '../ui/widgets';
import { tabs } from '../ui/kit2';

type DealTab = 'once' | 'daily' | 'weekly' | 'monthly';
import { CONTENT } from '../ui/screen';
import { makeScroll, type Scroller } from '../ui/scroll';
import { offY } from '../ui/layout';
import { RUNE_BOX } from '../data/runes';
import { popPurchase, popWord, PURCHASE_POP_MS, toast } from '../ui/screen';
import { ads } from '../systems/Ads';
import { hasAdSkip } from '../systems/AdSkip';
import { AD_SKIP } from '../data/adSkip';
import { cloud } from '../systems/Cloud';
import { iapProduct, type IapHistoryItem } from '../data/iap';
import { PLATFORM } from '../platform';
import { EQUIP_RARITY_LABEL, equipDef, equipRarity, EQUIPS, MYTHIC_COLOR, SLOT_ICON, SLOT_LABEL } from '../data/equipment';
import { specialDef } from '../data/specials';
import { openAllCount, poolOf, Progress, ticketsOf, type BoxResult, type Reward } from '../systems/Progress';
import { groupResults } from '../data/boxGroups';
import { devMode } from '../ui/widgets';
import { getLang, tr } from '../i18n';
import { chanceNotice, jpDisclosureUrl, JP_DISCLOSURE_LABEL, shopLegalNotice } from '../data/regionNotice';
import { ChestOpening } from '../ui/ChestOpening';
import { dragonUnlock } from '../ui/celebrate';
import { CHEST_SFX_FILES, playSfx, preloadSfx } from '../systems/Sfx';
import { CHEST_LAYER_KEYS, equipIcon, itemIcon, preloadArt, preloadKeys } from '../ui/art';
import { badge, button, fitLines, fitTexts, progressBar, text, type KitButton } from '../ui/kit';
import { plate } from '../ui/kit2';
import { matPlate } from '../ui/material';
import { payStateLine, redrawOnPay, screenFrame, type ScreenFrame } from '../ui/screen';
import { COLOR, css, TYPE } from '../ui/theme';
import { fullH } from '../ui/layout';

/**
 * 루비 상점(6단계 v1.2 6장): 드래곤·스킬 상자 / 장비 상자 / 골드 상자, 1회·10회(드래곤 상자 12% · 나머지 10% 할인 — v1.1).
 * 기존 소환권은 드래곤·스킬 상자 무료 개봉권으로 쓴다. 루비는 게임 안 보상·이벤트로만 얻는다(첫 출시: 현금 결제 없음).
 * 8단계 v2.0 C: 로비와 같은 머리줄·리본·하단 탭, 시안 형식(큰 소환 배너 · 보장 진행 막대 · 상자 카드 2장). 규칙·가격·저장은 그대로.
 */
export class ShopScene extends Phaser.Scene {
  private frame!: ScreenFrame;
  private buttons: { btn: KitButton; box: BoxId; count: 1 | 10; pay: 'ruby' | 'ticket' }[] = [];
  private goldButtons: { btn: KitButton; rubies: number }[] = [];
  private pityRoot: Phaser.GameObjects.Container | null = null;
  /** 맨 앞 특가 카드만큼 위 내용을 내린 거리(refresh가 다시 그리는 보장 막대도 같이 내림) */
  private topShift = 0;
  private ticketText!: Phaser.GameObjects.Text;
  private boxTicketButtons: { btn: KitButton; box: BoxId; desc: Phaser.GameObjects.Text }[] = [];
  /** 1.1.4 드래곤 상자 무료 개봉권: 1회 + 모두 열기(2장 이상일 때만) */
  private dragonTicket: { one: KitButton; all: KitButton } | null = null;
  private layer: Phaser.GameObjects.GameObject[] = [];
  private busy = false;
  private tx = 0;
  private opening: ChestOpening | null = null;
  /** 세로 스크롤(2026-11-22 제작자 요청: 상자 → 골드 → 루비 구매 → 기간 한정 패키지를 아래로 내려 보기) */
  private content: Phaser.GameObjects.Container | null = null;
  private scroller: Scroller | null = null;
  private storeProducts: RubyProduct[] = [];
  private dealTab: DealTab = 'once';
  private keepScroll = 0;
  private payBusy = false;

  constructor() {
    super('shop');
  }

  init(data: { dealTab?: DealTab; scrollY?: number; focus?: 'gold' | 'ruby' | 'package' }): void {
    if (data?.dealTab) this.dealTab = data.dealTab;
    this.keepScroll = data?.scrollY ?? 0;
    this.focus = data?.focus ?? null;
  }

  /** 머리줄 골드·루비 "+"로 들어오면 그 칸이 맨 위에 오게 스크롤(제작자 2026-11-26) */
  private focus: 'gold' | 'ruby' | 'package' | null = null;
  private sectionY: Partial<Record<'gold' | 'ruby' | 'package', number>> = {};

  onPlatformBack(): boolean {
    if (this.opening && !this.opening.finished) this.opening.skip(); // 연출 중 뒤로가기 = 건너뛰기
    else if (this.layer.length) this.clearLayer();
    else this.scene.start('lobby');
    return true;
  }

  preload(): void {
    // 상자 개봉 연출 그림(파일이 없으면 ChestOpening이 도형 임시 그림으로 대신)
    preloadKeys(this, CHEST_LAYER_KEYS);
    preloadArt(this); // 로비에서 이미 읽었으면 건너뜀(로비 로딩 중 바로 넘어온 경우 대비)
    preloadSfx(this, CHEST_SFX_FILES); // 상자 개봉 효과음(public/sfx, 없으면 합성음)
  }

  create(): void {
    if (!this.textures.exists('dragon-red')) makeTextures(this);
    this.layer = [];
    this.buttons = [];
    this.boxTicketButtons = [];
    this.dragonTicket = null;
    this.goldButtons = [];
    this.busy = false;
    this.opening = null;
    this.pityRoot = null;
    this.topShift = 0;
    // 화면을 떠나면 연출만 정리(보상은 개봉 순간 이미 저장됨)
    this.events.once('shutdown', () => this.opening?.destroy());
    this.frame = screenFrame(this, { title: '상점', nav: 'shop' });
    redrawOnPay(this, () => ({ dealTab: this.dealTab, scrollY: this.content?.y ?? 0 }), () => this.busy || this.payBusy); // 1.1.3 토스 결제 상태
    // 스토어 현지 가격이 도착·실패하면 가격 글자를 다시 그림(2026-12-20, 해외는 '…' → 현지 가격)
    const offPrices = onStorePrices(() => this.time.delayedCall(0, () => this.sys.isActive() && !this.busy && !this.payBusy && !this.opening && !this.layer.length && this.scene.restart({ dealTab: this.dealTab, scrollY: this.content?.y ?? 0 })));
    this.events.once('shutdown', offPrices);
    this.scroller = null;
    const before = new Set(this.children.list);

    // ── 드래곤·스킬 상자: 큰 배너
    const D = BOXES.dragon;
    const ban = plate(this, 360, 392, 664, 300, { r: 26, gold: true, fill: 0x3a2370 });
    const glow = this.add.circle(0, -18, 130, COLOR.violet, 0.28);
    ban.add(glow);
    this.tweens.add({ targets: glow, scale: 1.12, alpha: 0.12, yoyo: true, repeat: -1, duration: 1100 });
    ban.add(this.add.image(-200, 0, 'portrait-blue').setDisplaySize(160, 160));
    ban.add(this.add.image(200, 0, 'portrait-arcane').setDisplaySize(160, 160));
    ban.add(this.add.image(0, -22, 'chest-dragon').setDisplaySize(210, 210));
    ban.add(text(this, 0, 80, D.name, 36, COLOR.gold, true, true).setOrigin(0.5));
    ban.add(text(this, 0, 110, D.desc, TYPE.tiny, COLOR.text, true, true).setOrigin(0.5));
    this.ticketText = text(this, -312, -128, '', TYPE.tiny, COLOR.text, true, true).setOrigin(0, 0.5);
    ban.add(this.ticketText);
    // 중복 정수 안내(제작자 2026-11-25): 이미 가진 드래곤의 정수는 그 자리에서 조각으로(따로 바꾸는 화면 없음)
    const E = ESSENCE.essenceToFragments;
    // 1.1.0 문구(기획팀 12/10): 한 줄로 줄이고 등급별 수량은 (i)에서
    const essT = text(this, -14, 134, '가진 드래곤 정수는 조각이 돼요', 15, 0xffe39a, true, true).setOrigin(0.5);
    ban.add(essT);
    if (this.textures.exists('ic-info')) {
      ban.add(this.add.image(-14 + essT.width / 2 + 20, 134, 'ic-info').setDisplaySize(28, 28).setInteractive({ useHandCursor: true })
        .on('pointerdown', () => toast(this, `정수 1개는 조각으로 일반 ${E.common}개, 희귀 ${E.rare}개, 영웅 ${E.epic}개, 전설 ${E.legendary}개`, COLOR.gold)));
    }

    this.boxButtons('dragon', 600, 300, 88, TYPE.heading);
    // 12/24 ch2-global(해외 규정): 확률 보기를 구매 단추 가까이에 — 배너 오른쪽 위(맨 아래 "확률과 보장 안내"와 같은 창)
    button(this, 614, 266, 104, 44, '확률', () => this.showRates(), { kind: 'secondary', size: TYPE.tiny });
    // 대만(번체 화면): 확률형 상품 정해진 문구를 보장 막대 아래에
    const chance = chanceNotice(getLang());
    if (chance) text(this, 360, 832, chance, 14, 0xffe39a, true, true).setOrigin(0.5);
    // 무료 개봉권(기존 소환권) — 드래곤·스킬 상자 전용
    const t1 = button(this, 205, 692, 300, 58, '무료 개봉권 1회', () => this.open('dragon', 1, 'ticket'), { kind: 'secondary', icon: 'ui-ticket', size: TYPE.caption });
    // 1.1.4: 10회 → 모두 열기(가진 개봉권을 한 번에, 대표님 피드백 "5개 있는데 한 개씩 까기 힘들다")
    // 처음부터 실제 글자로 만들어야 아이콘 자리가 맞음(setLabel은 글자만 바꿈)
    const tAll = button(this, 515, 692, 300, 58, `${Math.max(2, openAllCount(Progress.load(), 'dragon'))}장 모두 열기`, () => this.openAll('dragon'), { kind: 'secondary', icon: 'ui-ticket', size: TYPE.caption });
    this.buttons.push({ btn: t1, box: 'dragon', count: 1, pay: 'ticket' });
    this.dragonTicket = { one: t1, all: tAll };

    // ── 장비 상자 · 룬 상자 카드(v1.2: 골드 상자 자리에 룬 상자 — 룬 조각은 연구소 "룬"에서 해금·강화)
    // 칸마다 제목 줄 + 넓은 간격으로 구분(제작자 2026-11-26: 드래곤·스킬 상자 / 장비·룬 상자 / 골드 / 루비 / 패키지가 붙어 보임)
    const SEC_GAP = 110;
    const eqTitle = 770 + 34 + SEC_GAP / 2 + 32; // 보장 막대(770, 높이 68) 아래
    this.section(eqTitle, 'chest-equipment', '장비와 룬 상자', '루비 또는 무료 개봉권');
    const EQ = eqTitle + 32 + 30 + 100;
    (['equipment', 'rune'] as const).forEach((box, i) => {
      const def = BOXES[box];
      const x = 196 + i * 328;
      const card = plate(this, x, EQ, 316, 200, { r: 22, fill: box === 'equipment' ? 0x1d3a52 : 0x22306a });
      // 룬 상자 그림(v1.2 3차 묶음 chest-rune)이 없으면 금 상자 그림을 푸른빛으로 물들여 임시 사용
      const runeArt = box === 'rune' && this.textures.exists('chest-rune');
      const img = this.add.image(-92, -34, box === 'rune' ? (runeArt ? 'chest-rune' : 'chest-gold') : `chest-${box}`).setDisplaySize(120, 120);
      if (box === 'rune' && !runeArt) img.setTint(0x9db4ff);
      card.add(img);
      card.add(text(this, 46, -58, def.name, TYPE.body, COLOR.text, true, true).setOrigin(0.5));
      const desc = text(this, 46, -22, def.desc, 16, COLOR.textSub, true).setOrigin(0.5).setWordWrapWidth(170).setAlign('center');
      // 12/22 2팀: 띄어쓰기가 없는 일본어(爪飾り、鱗の鎧、…)는 줄바꿈이 안 돼 카드 밖으로 나감 → 가운데에 가까운 쉼표에서 두 줄, 그래도 넓으면 줄임
      if (desc.width > 172 && !desc.text.includes('\n')) {
        const t = desc.text, mid = t.length / 2;
        const cut = [...t].map((ch, i) => ('、,，'.includes(ch) ? i : -1)).filter((i) => i > 0).sort((p, q) => Math.abs(p - mid) - Math.abs(q - mid))[0];
        if (cut !== undefined) desc.setText(`${t.slice(0, cut + 1)}\n${t.slice(cut + 1).trimStart()}`);
        if (desc.width > 172) desc.setScale(172 / desc.width);
      }
      card.add(desc);
      this.boxButtons(box, EQ + 56, 142, 58, TYPE.caption, x);
      // 무료 개봉권(출석·활동 보상, 2026-11-21): 가진 만큼 1회씩
      // 개봉권이 있으면 설명 자리에 버튼(설명은 숨김)
      // 1.1.4: 2장 이상이면 같은 버튼이 "N장 모두 열기"
      const tb = button(this, x + 46, EQ - 16, 196, 50, '무료 1회', () => (ticketsOf(Progress.load(), box) >= 2 ? this.openAll(box) : this.open(box, 1, 'ticket')), { kind: 'growth', size: TYPE.tiny });
      this.buttons.push({ btn: tb, box, count: 1, pay: 'ticket' });
      this.boxTicketButtons.push({ btn: tb, box, desc });
    });
    // 12/24 ch2-global: 장비 · 룬 상자 확률 보기(카드 바로 아래) + 대만 문구
    button(this, 360, EQ + 136, 260, 44, '확률과 보장 안내', () => this.showRates(), { kind: 'secondary', size: TYPE.tiny });
    if (chance) text(this, 360, EQ + 176, chance, 14, 0xffe39a, true, true).setOrigin(0.5);

    // ── 아래로 이어지는 상품 칸: 골드(큰 카드 3장) → 루비 구매(5장) → 기간 한정 패키지(3장) → 안내
    let y = this.goldSection(EQ + 56 + 29 + SEC_GAP + 32);
    // 앱인토스(CASH_SHOP false): 루비 구매·유료 패키지·구매 복원·결제 안내 없이 무료 일일 선물만
    if (CASH_SHOP) y = this.rubySection(y + SEC_GAP);
    y = CASH_SHOP ? this.packageSection(y + SEC_GAP) : this.freeGiftSection(y + SEC_GAP);
    y += payStateLine(this, y + 16).h; // 1.1.3: 토스 결제 미지원·연결 실패 한 줄
    button(this, CASH_SHOP ? 200 : 360, y + 50, 300, 54, '확률과 보장 안내', () => this.showRates(), { kind: 'secondary', size: TYPE.tiny });
    if (CASH_SHOP) button(this, 520, y + 50, 300, 54, '구매 복원', () => this.restorePurchases(), { kind: 'secondary', size: TYPE.tiny });
    // 앱인토스(toss-iap): 결제 내역을 사용자가 볼 수 있어야 함(게임 출시 체크리스트) → 구매 내역 버튼
    if (CASH_SHOP && PLATFORM === 'toss') {
      button(this, 360, y + 115, 300, 54, '구매 내역', () => this.showHistory(), { kind: 'secondary', size: TYPE.tiny });
      y += 65;
    }
    const payNote = text(this, 360, y + 92, CASH_SHOP ? PAY_NOTICE : '', 15, COLOR.textSub, true) // 1.1.0: 줄바꿈으로 5줄 → 위에서부터
      .setOrigin(0.5, 0).setAlign('center').setLineSpacing(6);
    // 12/24 ch2-global 나라별 안내 자리: 대만 미성년자(법정대리인) 안내 · 일본 특정상거래법 표기 단추(주소가 정해지면)
    let legalY = y + 92 + (CASH_SHOP ? payNote.height : 0) + 18;
    const legal = shopLegalNotice(getLang());
    if (legal) legalY += text(this, 360, legalY, legal, 14, COLOR.textSub, true, false, { wordWrap: { width: 620, useAdvancedWrap: true } }).setOrigin(0.5, 0).setLineSpacing(4).height + 14;
    const jp = jpDisclosureUrl(getLang());
    if (jp) {
      button(this, 360, legalY + 28, 360, 50, JP_DISCLOSURE_LABEL, () => window.open(jp, '_system'), { kind: 'secondary', size: TYPE.tiny });
      legalY += 70;
    }
    y += Math.max(0, legalY - (y + 92 + (CASH_SHOP ? payNote.height : 0) + 18));
    // 맨 앞 특가 카드(2026-12-20): 신규 지휘관 특가(계정당 1회) · 해외는 성장 지원 패키지 "출시 기념". 위 내용을 그만큼 아래로 민다
    const top = this.featuredPacks();
    if (top.length) {
      const H = 196;
      const shift = top.length * H + 24;
      this.topShift = shift;
      for (const o of this.children.list) if (!before.has(o) && 'y' in o) (o as unknown as { y: number }).y += shift;
      for (const k of Object.keys(this.sectionY) as (keyof typeof this.sectionY)[]) this.sectionY[k]! += shift;
      top.forEach((f, i) => this.featuredCard(f.pk, f.badge, 252 + i * H + H / 2 - 8));
      y += shift;
    }
    this.makeScroll(before, y + 235);
    const minY = Math.min(0, CONTENT.bottom + offY(this) - (y + 235));
    if (this.keepScroll && this.content) this.content.y = Math.max(this.keepScroll, minY);
    const fy = this.focus ? this.sectionY[this.focus] : undefined;
    if (fy !== undefined && this.content) this.content.y = Math.max(minY, Math.min(0, CONTENT.top + 50 - fy));
    // 스토어 가격 받아 오기(결제를 쓸 수 없으면 빈 목록 → 예정 가격 표시)
    purchases.products().catch(() => [] as RubyProduct[]).then((list) => {
      this.storeProducts = list;
      rememberStorePrices(list);
    });

    if (devMode()) {
      const t = text(this, 704, 238, '[개발용] 루비·골드·카드 +', 16, 0xc98a8a, true, true).setOrigin(1, 0.5).setDepth(41);
      t.setInteractive({ useHandCursor: true }).on('pointerdown', () => (Progress.devGrant(), this.refresh()));
    }
    this.input.keyboard?.on('keydown-ESC', () => this.onPlatformBack());
    this.refresh();
  }

  /** 1회·10회 버튼 한 쌍. cx = 두 버튼의 가운데(기본 화면 가운데) */
  private boxButtons(box: BoxId, y: number, w: number, h: number, size: number, cx = 360): void {
    const def = BOXES[box];
    const gap = box === 'dragon' ? 10 : 6;
    const kind = box === 'dragon' ? undefined : 'magic';
    const b1 = button(this, cx - w / 2 - gap, y, w, h, '1회', () => this.open(box, 1, 'ruby'), { kind: kind ?? 'growth', icon: 'ui-ruby', sub: def.price1.toLocaleString(), size });
    const b10 = button(this, cx + w / 2 + gap, y, w, h, '10회', () => this.open(box, 10, 'ruby'), { kind: kind ?? 'cta', icon: 'ui-ruby', sub: def.price10.toLocaleString(), size });
    const off = Math.round((1 - def.price10 / (def.price1 * 10)) * 100);
    if (box === 'dragon' && off > 0) b10.root.add(badge(this, w / 2 - 34, -h / 2 - 6, `${off}% 할인`, COLOR.ruby));
    this.buttons.push({ btn: b1, box, count: 1, pay: 'ruby' }, { btn: b10, box, count: 10, pay: 'ruby' });
  }

  // ───────── 스크롤 · 상품 칸(2026-11-22) ─────────

  /** 공용 스크롤 판(ui/scroll.ts) — 상자 개봉 연출·결과 창이 떠 있으면 스크롤하지 않음 */
  private makeScroll(before: Set<Phaser.GameObjects.GameObject>, bottom: number): void {
    this.scroller = makeScroll(this, before, bottom, () => !!this.opening || this.layer.length > 0);
    this.content = this.scroller.box;
  }

  private get dragged(): boolean {
    return this.scroller?.dragged ?? false;
  }

  /** 칸 제목(왼쪽 아이콘 + 글자 + 오른쪽 작은 안내) */
  private section(y: number, icon: string, title: string, note?: string): void {
    const bar = matPlate(this, 360, y, 680, 64, 'wood'); // 1.1.0 구역 띠: 나무 간판
    if (this.textures.exists(icon)) bar.add(this.add.image(-300, 0, icon).setDisplaySize(48, 48));
    bar.add(text(this, -264, 0, title, TYPE.body, COLOR.text, true, true).setOrigin(0, 0.5));
    if (note) bar.add(text(this, 320, 0, note, TYPE.tiny, COLOR.gold, true, true).setOrigin(1, 0.5));
  }

  /** 골드: 독립된 큰 카드 3장(그림 · 골드 양 · 루비 가격 버튼) → 다음 칸 시작 y */
  private goldSection(y0: number): number {
    this.sectionY.gold = y0;
    this.section(y0, 'ui-gold', '골드', '루비로 바로 교환');
    const cy = y0 + 180;
    GOLD_OFFERS.forEach((o, i) => {
      const x = 130 + i * 230;
      const card = plate(this, x, cy, 216, 260, { r: 22, fill: 0x1d3a52});
      const pack = `gold-pack-${o.id.replace('gold-', '')}`;
      card.add(this.add.image(0, -50, this.textures.exists(pack) ? pack : 'ui-gold').setDisplaySize(130, 130));
      card.add(text(this, 0, 36, `${o.gold.toLocaleString()} G`, TYPE.heading, COLOR.gold, true, true).setOrigin(0.5));
      const extra = Math.round((o.gold / o.rubies / (GOLD_OFFERS[0].gold / GOLD_OFFERS[0].rubies) - 1) * 100);
      if (extra > 0) card.add(badge(this, 62, -112, `+${extra}%`, COLOR.ruby));
      const b = button(this, x, cy + 90, 180, 60, o.rubies.toLocaleString(), () => this.buyGold(o.id), { kind: 'growth', icon: 'ui-ruby', size: TYPE.caption });
      this.goldButtons.push({ btn: b, rubies: o.rubies });
    });
    return cy + 130;
  }

  /** 루비 구매(인앱결제): 5장(3 + 2). 가격은 스토어 가격, 없으면 예정 가격 */
  private rubySection(y0: number): number {
    this.sectionY.ruby = y0;
    this.section(y0, 'ui-ruby', '루비 구매', '보너스 루비 포함');
    // 광고 보고 루비(2026-11-26): 둘째 줄 빈자리(상품 5개 → 3+2)에 광고 칸을 넣어 3+3
    const withAd = ads.supported('ruby');
    if (withAd) this.adRubyCard(360 + 230, y0 + 160 + 250, 216, 236);
    RUBY_PRODUCTS.forEach((def, i) => {
      const row = Math.floor(i / 3);
      const col = i % 3;
      const perRow = row === 0 || withAd ? 3 : RUBY_PRODUCTS.length - 3;
      const x = 360 + (col - (perRow - 1) / 2) * 230;
      const cy = y0 + 160 + row * 250;
      const card = plate(this, x, cy, 216, 236, { r: 22, fill: i >= 3 ? 0x3a2370 : 0x2b2442});
      const pack = `ruby-pack-${Math.min(5, i + 1)}`; // 2026-11-26: 양에 따라 몇 알 → 주머니 → 더미 → 그릇 → 보물 상자
      if (this.textures.exists(pack)) card.add(this.add.image(0, -56, pack).setDisplaySize(118, 118));
      else {
        const n = Math.min(5, 1 + i);
        for (let k = 0; k < n; k++) {
          const a = n === 1 ? 0 : (k / (n - 1) - 0.5) * 1.2;
          card.add(this.add.image(Math.sin(a) * 44, -52 + Math.abs(a) * 14, 'ui-ruby').setDisplaySize(62 - n * 3, 62 - n * 3));
        }
      }
      card.add(text(this, 0, 14, (def.rubies + def.bonus).toLocaleString(), TYPE.heading, COLOR.text, true, true).setOrigin(0.5));
      card.add(text(this, 0, 46, def.bonus ? `보너스 +${def.bonus.toLocaleString()}` : '루비', TYPE.tiny, def.bonus ? COLOR.gold : COLOR.textSub, true, true).setOrigin(0.5));
      const price = () => this.storeProducts.find((x) => x.productId === def.productId)?.priceLabel ?? priceText(def.productId);
      button(this, x, cy + 88, 180, 58, price(), () => this.buyRuby(def.productId), { kind: 'cta', size: TYPE.caption }).setEnabled(!priceLocked(def.productId));
    });
    return y0 + 160 + 250 + 120;
  }

  /** 기간 한정 패키지: 넓은 카드 3장(구성 아이콘 + 가격). 결제 연결 전에는 안내만 */
  /**
   * 패키지 · 특혜(2026-11-23 제작자 요청: 참고 시안처럼 일일/주간/월간 특혜 탭).
   * 탭: 한정(계정당 1회) · 일일(무료 선물 + 꾸러미 2) · 주간 · 월간. 탭을 바꾸면 스크롤 위치를 지킨 채 다시 그린다.
   */
  /** 앱인토스용: 현금 상품 없이 무료 일일 선물 카드 한 장 */
  private freeGiftSection(y0: number): number {
    this.sectionY.package = y0;
    this.section(y0, 'ic-gift', '무료 선물', '매일 0시 초기화');
    const p = Progress.load();
    const got = freeDailyClaimed(p, gameNow());
    const y = y0 + 100;
    const card = plate(this, 360, y, 680, 128, { r: 24, fill: 0x1f4a2a});
    card.add(this.add.image(-262, 0, 'ic-gift').setDisplaySize(96, 96));
    card.add(text(this, -196, -24, '무료 일일 선물', TYPE.body, COLOR.gold, true, true).setOrigin(0, 0.5));
    card.add(text(this, -196, 18, `골드 ${FREE_DAILY_GIFT.gold.toLocaleString()} + 루비 ${FREE_DAILY_GIFT.rubies}`, TYPE.caption, COLOR.text, true, true).setOrigin(0, 0.5));
    const fb = button(this, 360 + 236, y, 160, 62, got ? '내일 또' : '무료 받기', () => this.claimFree(), { kind: got ? 'secondary' : 'growth', size: TYPE.caption });
    fb.setEnabled(!got);
    if (!ads.supported('ruby')) return y + 110;
    // 토스판: 광고 보고 루비 100(하루 1번) — 루비 구매 칸이 없으니 무료 선물 아래 넓은 칸으로
    const ay = y + 146;
    const adGot = adRubyClaimed(p, gameNow());
    const ac = plate(this, 360, ay, 680, 128, { r: 24, fill: 0x2b2442});
    ac.add(this.add.image(-262, 0, 'ui-ruby').setDisplaySize(80, 80));
    ac.add(text(this, -196, -24, '광고 보고 루비', TYPE.body, COLOR.gold, true, true).setOrigin(0, 0.5));
    ac.add(text(this, -196, 18, `루비 ${AD_RUBY.rubies}  하루 1번`, TYPE.caption, COLOR.text, true, true).setOrigin(0, 0.5));
    const ab = button(this, 360 + 236, ay, 160, 62, adGot ? '내일 또' : hasAdSkip(p) ? '바로 받기' : '▶ 광고', () => this.watchAdRuby(), { kind: adGot ? 'secondary' : 'growth', size: TYPE.caption });
    ab.setEnabled(!adGot);
    return ay + 110;
  }

  private packageSection(y0: number): number {
    this.sectionY.package = y0;
    const TABS: { key: DealTab; label: string; note: string }[] = [
      { key: 'once', label: '한정', note: '계정당 1회' },
      { key: 'daily', label: '일일 특혜', note: '매일 0시 초기화' },
      { key: 'weekly', label: '주간 특혜', note: '매주 월요일 초기화' },
      { key: 'monthly', label: '월간 특혜', note: '매월 1일 초기화' },
    ];
    const cur = TABS.find((t) => t.key === this.dealTab) ?? TABS[0];
    this.section(y0, 'ic-gift', '패키지와 특혜', cur.note);
    const p = Progress.load();
    const now = gameNow();
    tabs(this, y0 + 76, TABS.map((t) => (t.key === 'daily' && !freeDailyClaimed(p, now) ? `${t.label} !` : t.label)), TABS.indexOf(cur), (i) => {
      if (this.dragged || TABS[i].key === this.dealTab) return;
      this.scene.restart({ dealTab: TABS[i].key, scrollY: this.content?.y ?? 0 });
    });
    let y = y0 + 150;
    if (cur.key === 'daily') {
      // 무료 일일 선물(결제 없음)
      const got = freeDailyClaimed(p, now);
      const card = plate(this, 360, y + 54, 680, 128, { r: 24, fill: 0x1f4a2a});
      card.add(this.add.image(-262, 0, 'ic-gift').setDisplaySize(96, 96));
      card.add(text(this, -196, -24, '무료 일일 선물', TYPE.body, COLOR.gold, true, true).setOrigin(0, 0.5));
      card.add(text(this, -196, 18, `골드 ${FREE_DAILY_GIFT.gold.toLocaleString()} + 루비 ${FREE_DAILY_GIFT.rubies}`, TYPE.caption, COLOR.text, true, true).setOrigin(0, 0.5));
      const fb = button(this, 360 + 236, y + 54, 160, 62, got ? '내일 또' : '무료 받기', () => this.claimFree(), { kind: got ? 'secondary' : 'growth', size: TYPE.caption });
      fb.setEnabled(!got);
      y += 150;
    }
    const list = cur.key === 'once' ? PACKAGES : DEALS.filter((d) => d.period === cur.key);
    list.forEach((pk, i) => {
      const cy = y + 100 + i * 220;
      const left = Math.max(0, pk.limit - packageBought(p, pk.productId, now));
      const card = plate(this, 360, cy, 680, 200, { r: 24, fill: [0x4a2a1a, 0x1d3a52, 0x22306a][i % 3]});
      const art = this.packageArt(pk);
      card.add(this.add.image(-236, -6, art).setDisplaySize(160, 160));
      card.add(badge(this, -268, -78, cur.key === 'once' ? '한정' : cur.label.replace(' 특혜', ''), COLOR.ruby));
      card.add(text(this, -130, -64, pk.name, TYPE.body, COLOR.gold, true, true).setOrigin(0, 0.5));
      card.add(text(this, 316, -64, `남은 구매 ${left}/${pk.limit}`, TYPE.tiny, left ? COLOR.textSub : COLOR.danger, true, true).setOrigin(1, 0.5));
      this.packageItems(pk).forEach((it, k) => {
        const cell = plate(this, -96 + k * 84, -2, 74, 74, { r: 14, fill: 0x15102a });
        if (this.textures.exists(it.icon)) cell.add(this.add.image(0, -8, it.icon).setDisplaySize(46, 46));
        cell.add(text(this, 0, 24, it.amount, 14, COLOR.text, true, true).setOrigin(0.5));
        card.add(cell);
      });
      const price = this.storeProducts.find((x) => x.productId === pk.productId)?.priceLabel ?? priceText(pk.productId);
      const b = button(this, 360 + 236, cy + 62, 160, 56, left ? price : '구매 완료', () => this.buyPackage(pk), { kind: 'cta', size: TYPE.caption });
      b.setEnabled(left > 0 && !priceLocked(pk.productId));
    });
    const end = y + 100 + (list.length - 1) * 220 + 110;
    // 영구 광고 생략권(2026-12-20): 한정 탭 맨 아래. 토스는 콘솔 sku 등록 전까지 숨김
    // ch2-release: 서버(functions) 재배포 전에는 광고 생략권 카드를 숨김(productLive, version.json serverProducts)
    if (cur.key === 'once' && productLive(AD_SKIP.productId) && !(PLATFORM === 'toss' && tossSkuMissing(AD_SKIP.productId))) return this.adSkipCard(end + 100, hasAdSkip(p));
    return end;
  }

  /** 영구 광고 생략권 카드(구성: 바로 부활 · 루비 100 바로 받기). 산 뒤에는 "적용 중". 반환 = 카드 아래 y */
  private adSkipCard(cy: number, owned: boolean): number {
    const card = plate(this, 360, cy, 680, 200, { r: 24, fill: 0x2a1d52});
    card.add(this.add.image(-236, -6, this.textures.exists('ic-shield') ? 'ic-shield' : 'chest-gold').setDisplaySize(150, 150));
    card.add(badge(this, -268, -78, '영구', COLOR.ruby));
    card.add(text(this, -130, -64, AD_SKIP.name, TYPE.body, COLOR.gold, true, true).setOrigin(0, 0.5));
    card.add(text(this, -130, -30, '광고 없이 바로 보상을 받아요', TYPE.tiny, COLOR.text, true, true).setOrigin(0, 0.5));
    card.add(text(this, -130, -6, '횟수 제한은 그대로예요', TYPE.tiny, COLOR.textSub, true, true).setOrigin(0, 0.5));
    const cells: { icon: string; label: string }[] = [
      { icon: 'ic-heart', label: '바로 부활' },
      { icon: 'ui-ruby', label: `루비 ${AD_RUBY.rubies}` },
    ];
    cells.forEach((c, k) => {
      const cell = plate(this, -86 + k * 110, 48, 100, 74, { r: 14, fill: 0x15102a });
      if (this.textures.exists(c.icon)) cell.add(this.add.image(0, -10, c.icon).setDisplaySize(40, 40));
      cell.add(text(this, 0, 22, c.label, 14, COLOR.text, true, true).setOrigin(0.5));
      card.add(cell);
    });
    const price = this.storeProducts.find((x) => x.productId === AD_SKIP.productId)?.priceLabel ?? priceText(AD_SKIP.productId);
    const b = button(this, 360 + 236, cy + 62, 160, 56, owned ? '적용 중' : price, () => this.pay(AD_SKIP.productId), { kind: owned ? 'secondary' : 'cta', size: TYPE.caption });
    b.setEnabled(!owned && !priceLocked(AD_SKIP.productId));
    return cy + 110;
  }

  /** 상점 맨 앞 카드 목록: 현금 상품을 팔 수 있고 아직 안 샀고(토스는 sku 등록됨) */
  private featuredPacks(): { pk: PackageDef; badge: string }[] {
    if (!CASH_SHOP) return [];
    const p = Progress.load();
    const now = gameNow();
    const can = (pk: PackageDef) => productLive(pk.productId) && packageBought(p, pk.productId, now) < pk.limit && !(PLATFORM === 'toss' && tossSkuMissing(pk.productId));
    const out: { pk: PackageDef; badge: string }[] = [];
    if (can(STARTER_PACK)) out.push({ pk: STARTER_PACK, badge: '계정당 1회' });
    const launch = PACKAGES.find((x) => x.productId === LAUNCH_FEATURED_PACK);
    if (launch && getLang() !== 'ko' && can(launch)) out.push({ pk: launch, badge: '출시 기념' });
    return out;
  }

  /** 맨 앞 특가 카드 한 장(구성 아이콘 + 가격). 사면 다음에 그릴 때 사라진다 */
  private featuredCard(pk: PackageDef, tag: string, cy: number): void {
    const card = plate(this, 360, cy, 680, 180, { r: 24, fill: 0x5a2410});
    const glow = this.add.circle(-236, -4, 78, COLOR.gold, 0.22);
    card.add(glow);
    this.tweens.add({ targets: glow, scale: 1.15, alpha: 0.08, yoyo: true, repeat: -1, duration: 1000 });
    card.add(this.add.image(-236, -4, this.packageArt(pk)).setDisplaySize(140, 140));
    card.add(badge(this, -250, -70, tag, COLOR.ruby));
    card.add(text(this, -130, -52, pk.name, TYPE.body, COLOR.gold, true, true).setOrigin(0, 0.5));
    this.packageItems(pk).forEach((it, k) => {
      const cell = plate(this, -96 + k * 84, 16, 74, 74, { r: 14, fill: 0x15102a });
      if (this.textures.exists(it.icon)) cell.add(this.add.image(0, -8, it.icon).setDisplaySize(46, 46));
      cell.add(text(this, 0, 24, it.amount, 14, COLOR.text, true, true).setOrigin(0.5));
      card.add(cell);
    });
    const price = this.storeProducts.find((x) => x.productId === pk.productId)?.priceLabel ?? priceText(pk.productId);
    const b = button(this, 360 + 236, cy + 42, 160, 56, price, () => this.buyPackage(pk), { kind: 'cta', size: TYPE.caption });
    b.setEnabled(!priceLocked(pk.productId));
  }

  /** 패키지 대표 그림: 드래곤 개봉권 → 드래곤 상자, 장비 → 장비 상자, 룬 → 룬 상자, 그 밖엔 금 상자 */
  private packageArt(pk: PackageDef): string {
    // 16차분 패키지 그림: 여러 종류가 섞이면 큰 묶음, 드래곤·장비·룬 하나면 그 묶음, 루비·골드만이면 큰 묶음
    const kinds = [pk.dragonTickets, pk.equipTickets, pk.runeTickets].filter(Boolean).length;
    const key = kinds > 1 ? 'pkg-mega' : pk.dragonTickets ? 'pkg-dragon' : pk.equipTickets ? 'pkg-gear' : pk.runeTickets ? 'pkg-rune' : 'pkg-mega';
    return this.textures.exists(key) ? key : 'chest-gold';
  }

  /** 무료 일일 선물 받기 → 보상 팝업 */
  /** 광고 보고 루비 100 칸(하루 1번). 오늘 받았으면 "내일 또" */
  private adRubyCard(x: number, cy: number, w: number, h: number): void {
    const got = adRubyClaimed(Progress.load(), gameNow());
    const card = plate(this, x, cy, w, h, { r: 22, fill: 0x1f4a2a});
    if (this.textures.exists('ruby-pack-2')) card.add(this.add.image(0, -56, 'ruby-pack-2').setDisplaySize(110, 110));
    else card.add(this.add.image(0, -52, 'ui-ruby').setDisplaySize(64, 64));
    card.add(text(this, 0, 14, AD_RUBY.rubies.toLocaleString(), TYPE.heading, COLOR.text, true, true).setOrigin(0.5));
    const skip = hasAdSkip(Progress.load()); // 영구 광고 생략권: 광고 없이 바로
    card.add(text(this, 0, 46, skip ? '광고 없이 무료' : '광고 보고 무료', TYPE.tiny, COLOR.gold, true, true).setOrigin(0.5));
    const b = button(this, x, cy + 88, w - 36, 58, got ? '내일 또' : skip ? '바로 받기' : '▶ 광고 보기', () => this.watchAdRuby(), { kind: got ? 'secondary' : 'growth', size: TYPE.caption });
    b.setEnabled(!got);
  }

  private watchAdRuby(): void {
    if (this.dragged || this.payBusy) return;
    if (adRubyClaimed(Progress.load(), gameNow())) return toast(this, '오늘은 이미 받았어요', COLOR.textSub);
    if (hasAdSkip(Progress.load())) return this.giveAdRuby(); // 영구 광고 생략권: 광고 없이 바로(하루 1번은 그대로)
    if (!ads.ready('ruby')) return toast(this, '지금 볼 수 있는 광고가 없어요. 잠시 뒤 다시 시도해 주세요', COLOR.textSub);
    this.payBusy = true;
    void ads.show('ruby').then((r) => {
      this.payBusy = false;
      if (!this.sys.isActive()) return;
      if (r !== 'rewarded') {
        if (r === 'unavailable') toast(this, '광고를 불러오지 못했어요. 잠시 뒤 다시 시도해 주세요', COLOR.textSub);
        return;
      }
      this.giveAdRuby();
    });
  }

  /** 광고 루비 지급(광고 보상 또는 영구 광고 생략권) */
  private giveAdRuby(): void {
    const c = claimAdRuby(Progress.load(), gameNow());
    if (!c.ok) return;
    Progress.save(c.progress);
    popPurchase(this, `루비 +${AD_RUBY.rubies}`, hasAdSkip(c.progress) ? '바로 받기' : '광고 보상!', 'ui-ruby');
    this.frame.refresh();
    this.time.delayedCall(PURCHASE_POP_MS, () => this.scene.restart({ dealTab: this.dealTab, scrollY: this.content?.y ?? 0 }));
  }

  private claimFree(): void {
    if (this.dragged) return;
    const r = claimFreeDaily(Progress.load(), gameNow());
    if (!r.ok) return toast(this, '오늘은 이미 받았어요', COLOR.textSub);
    Progress.save(r.progress);
    rewardPopup(this, '무료 일일 선물', [
      { image: 'ui-gold', emoji: '🪙', label: '골드', amount: `+${FREE_DAILY_GIFT.gold.toLocaleString()}` },
      { image: 'ui-ruby', emoji: '💎', label: '루비', amount: `+${FREE_DAILY_GIFT.rubies}`, grade: 'rare' },
    ], () => this.scene.restart({ dealTab: this.dealTab, scrollY: this.content?.y ?? 0 }));
  }

  /** 패키지 구성 → 아이콘 칸(루비·골드·드래곤/장비/룬 개봉권) */
  private packageItems(pk: PackageDef): { icon: string; amount: string }[] {
    const out: { icon: string; amount: string }[] = [];
    if (pk.rubies) out.push({ icon: 'ui-ruby', amount: `×${pk.rubies.toLocaleString()}` });
    if (pk.gold) out.push({ icon: 'ui-gold', amount: `×${(pk.gold / 1000).toLocaleString()}K` });
    if (pk.dragonTickets) out.push({ icon: 'ui-ticket', amount: `드래곤 ×${pk.dragonTickets}` });
    if (pk.equipTickets) out.push({ icon: this.textures.exists('ui-ticket-equip') ? 'ui-ticket-equip' : 'chest-equipment', amount: `장비 ×${pk.equipTickets}` });
    if (pk.runeTickets) out.push({ icon: this.textures.exists('ui-ticket-rune') ? 'ui-ticket-rune' : 'chest-rune', amount: `룬 ×${pk.runeTickets}` });
    return out;
  }

  /** 루비 결제: 결제 → 서버 검증 → 검증된 거래만 지급(거래 ID 한 번만). 결제를 못 쓰는 곳은 안내 */
  private buyRuby(productId: string): void {
    this.pay(productId);
  }

  /** 패키지·특혜 결제: 서버가 기간·계정당 횟수를 확인한 뒤 결제 → 서버 검증 → 지급 */
  private buyPackage(pk: PackageDef): void {
    this.pay(pk.productId);
  }

  /** 공통 결제: 서버 확인 → App Store 결제 → 서버 검증 → 지급(docs/PAYMENTS.md). 결제를 못 쓰는 곳은 안내 */
  private pay(productId: string): void {
    if (this.payBusy) return;
    if (!purchases.available) {
      toast(this, PLATFORM === 'android' ? '결제는 Google Play 앱에서 할 수 있어요' : '결제는 App Store 앱에서 할 수 있어요', COLOR.textSub);
      return;
    }
    this.payBusy = true;
    void buyProduct(productId)
      .then((r) => {
        if (!this.sys.isActive()) return;
        if (r.ok) {
          popPurchase(this, grantLine(r.delivered.total) || (productId === AD_SKIP.productId ? '광고 생략권 적용' : '구매 완료'));
          this.frame.refresh();
          // 지급 글자를 잠깐 보여 준 뒤 남은 구매 횟수·개봉권을 다시 그리기
          this.time.delayedCall(PURCHASE_POP_MS, () => this.scene.restart({ dealTab: this.dealTab, scrollY: this.content?.y ?? 0 }));
          return;
        }
        const msg = buyFailText(r.reason);
        if (msg) toast(this, msg, r.reason === 'failed' ? COLOR.danger : COLOR.textSub);
      })
      .finally(() => (this.payBusy = false));
  }

  /** 구매 복원(애플 필수): 스토어 복원 + 결제 서버 장부에서 아직 못 받은 지급 */
  private restorePurchases(): void {
    if (this.payBusy) return;
    if (!purchases.available) {
      toast(this, payWaitText() ?? (PLATFORM === 'android' ? '구매 복원은 Google Play 앱에서 할 수 있어요' : '구매 복원은 App Store 앱에서 할 수 있어요'), COLOR.textSub);
      retryPay();
      return;
    }
    this.payBusy = true;
    restoreAll()
      .then((d) => {
        if (!this.sys.isActive()) return;
        if (d?.blocked?.length && !d.applied.length) return toast(this, TRANSFER_LIMIT_TEXT, COLOR.danger); // 이전 상한(2026-12-20)
        const line = d ? grantLine(d.total) : '';
        toast(this, line ? `복원 완료  ${line}` : d?.applied.length ? '복원 완료' : '복원할 결제가 없어요', d?.applied.length ? COLOR.ok : COLOR.textSub);
        if (d?.applied.length) this.time.delayedCall(1400, () => this.scene.restart({ dealTab: this.dealTab, scrollY: this.content?.y ?? 0 }));
      })
      .catch(() => toast(this, '복원하지 못했어요. 잠시 뒤 다시 시도해 주세요', COLOR.danger))
      .finally(() => (this.payBusy = false));
  }

  private refresh(): void {
    const p = Progress.load();
    this.frame.refresh();
    this.ticketText.setText(`무료 개봉권 ${p.summon.legacyTickets}장`);
    // 보장 진행: 희귀 이상(10회) 막대 + 전설(90회) 숫자
    this.pityRoot?.destroy();
    const pity = matPlate(this, 360, 770 + this.topShift, 664, 68, 'wood'); // 1.1.0 나무 재질
    pity.add(text(this, -306, 0, '희귀 이상 보장', TYPE.tiny, COLOR.text, true, true).setOrigin(0, 0.5));
    const r10 = p.summon.tenPity / DRAGON_BOX.rareGuarantee;
    pity.add(progressBar(this, 10, 0, 250, 22, r10, COLOR.violet, `${p.summon.tenPity}/${DRAGON_BOX.rareGuarantee}`).root);
    pity.add(text(this, 306, 0, `전설 정수 ${p.summon.legendaryPity}/${DRAGON_BOX.legendaryGuarantee}`, TYPE.tiny, RARITY_COLOR.legendary, true, true).setOrigin(1, 0.5));
    this.pityRoot = pity;
    this.content?.add(pity); // 스크롤 판 안으로(위치는 판 기준 그대로)
    const tickets = (box: BoxId) => ticketsOf(p, box);
    for (const b of this.buttons) {
      const price = b.count === 10 ? BOXES[b.box].price10 : BOXES[b.box].price1;
      const can = b.pay === 'ticket' ? tickets(b.box) >= b.count : p.rubies >= price;
      b.btn.setEnabled(!this.busy && can);
    }
    for (const t of this.boxTicketButtons) {
      const n = tickets(t.box);
      t.btn.root.setVisible(n > 0);
      t.desc.setVisible(n === 0);
      t.btn.setLabel(n >= 2 ? `${openAllCount(p, t.box)}장 모두 열기` : `무료 개봉권 1회  ${n}장`);
      t.btn.setEnabled(!this.busy && n > 0);
    }
    if (this.dragonTicket) {
      // 1장 이하: 1회 버튼만 가운데 / 2장 이상: 1회 + 모두 열기 N장
      const n = tickets('dragon');
      const { one, all } = this.dragonTicket;
      all.root.setVisible(n >= 2);
      all.setLabel(`${openAllCount(p, 'dragon')}장 모두 열기`);
      all.setEnabled(!this.busy && n >= 2);
      one.root.x = n >= 2 ? 205 : 360;
    }
    for (const g of this.goldButtons) g.btn.setEnabled(!this.busy && p.rubies >= g.rubies);
  }

  private buyGold(id: string): void {
    const r = Progress.buyGold(id, `gold-${Date.now()}-${this.tx++}`);
    if (!r.ok) toast(this, '루비가 부족해요', COLOR.danger);
    else popWord(this, `골드 +${r.gold.toLocaleString()}`, 980);
    this.refresh();
  }

  /** 1.1.4 무료 개봉권 모두 열기: 한 번 누르면 가진 만큼(최대 100장) 열고 결과를 한 화면에 */
  private openAll(box: BoxId): void {
    this.open(box, 0, 'ticket');
  }

  /** count 0 = 개봉권 모두 열기 */
  private open(box: BoxId, count: 0 | 1 | 10, pay: 'ruby' | 'ticket'): void {
    if (this.busy) return; // 연출 중 연속 클릭 방지(저장소 쪽에서도 거래 ID로 한 번만 반영)
    const tx = `shop-${Date.now()}-${this.tx++}`;
    const r = count === 0 ? Progress.openAll(box, tx) : Progress.openBox(box, count, pay, tx);
    if (!r.ok) {
      this.cameras.main.shake(120, 0.004);
      return;
    }
    // 보상은 위에서 확정·저장됨 → 이제 연출만(흔들림 → 뚜껑 → 빛·파티클 → 카드). 건너뛰어도 결과는 같다.
    this.busy = true;
    this.refresh();
    this.opening = new ChestOpening(this, box, r.results, () => {
      this.showResults(r.results, r.rewards);
      this.time.delayedCall(400 + Math.min(r.results.length, 20) * 90, () => {
        this.busy = false;
        this.refresh();
      });
    });
    this.opening.play();
  }

  private clearLayer(): void {
    this.layer.forEach((o) => o.destroy());
    this.layer = [];
  }

  /** 결과·확률 창: 화면을 어둡게 덮고 판 + 리본 제목 + 닫기 */
  private overlay(title: string, h = 980): <T extends Phaser.GameObjects.GameObject>(o: T) => T {
    this.clearLayer();
    const add = <T extends Phaser.GameObjects.GameObject>(o: T) => (this.layer.push(o), (o as unknown as { setDepth: (n: number) => T }).setDepth?.(100) ?? o);
    add(this.add.rectangle(360, 640, 720, fullH(this), 0x10131f, 0.82).setInteractive());
    add(plate(this, 360, 660, 680, h, { r: 28 }));
    const rb = add(this.add.container(360, 660 - h / 2, []));
    rb.add(plate(this, 0, 0, 360, 70, { r: 35, gold: true, fill: 0x3a2a6b }));
    rb.add(text(this, 0, 0, title, TYPE.heading, COLOR.gold, true, true).setOrigin(0.5));
    add(button(this, 360, 660 + h / 2 - 70, 340, 76, '닫기', () => this.clearLayer(), { kind: 'secondary', size: TYPE.body }).root);
    return add;
  }

  private showResults(results: BoxResult[], rewards: Reward[]): void {
    const add = this.overlay('개봉 결과');
    // 1.1.4 모두 열기: 10장이 넘으면 같은 보상을 한 칸으로 묶고(×N) 칸을 줄여 한 화면에
    const many = results.length > 10;
    const groups = many ? groupResults(results) : results.map((res) => ({ res, times: 1 }));
    const n = groups.length;
    const cols = many ? 6 : 5;
    const rows = Math.ceil(n / cols);
    // 판 안쪽 세로 칸(위 340 ~ 아래 1040)에 맞춤: 10장 이하는 기존 크기 그대로
    const fit = many ? Math.min(0.9, 700 / (rows * 250)) : 1;
    if (many) add(text(this, 360, 300, `${results.length}장 열었어요`, TYPE.caption, COLOR.text, true, true).setOrigin(0.5));
    groups.forEach(({ res, times }, i) => {
      const cw = many ? 112 : 134;
      const x = n === 1 ? 360 : many ? 360 + ((i % cols) - (cols - 1) / 2) * cw : 92 + (i % 5) * 134;
      const y = n === 1 ? 600 : many ? 340 + (Math.floor(i / cols) + 0.5) * 250 * fit : 470 + Math.floor(i / 5) * 270;
      const big = n === 1 ? 1.6 : fit;
      const { color, title, sub, portrait, image, icon, mythic } = describe(res);
      const card = add(this.add.container(x, y));
      card.add(plate(this, 0, 0, 124 * big, 230 * big, { r: 18, fill: 0x221a33 }));
      const g = this.add.graphics();
      g.lineStyle(5, color, 1).strokeRoundedRect(-62 * big + 4, -115 * big + 4, 124 * big - 8, 230 * big - 8, 14);
      card.add(g);
      if (portrait) card.add(this.add.image(0, -40 * big, `portrait-${portrait}`).setDisplaySize(108 * big, 108 * big));
      else if (image && this.textures.exists(image)) {
        // 신화 장비: 칸 바탕·테두리를 그림 뒤에(장비 화면 칸과 같은 모양)
        if (mythic && this.textures.exists('slot-mythic')) card.add(this.add.image(0, -40 * big, 'slot-mythic').setDisplaySize(104 * big, 104 * big));
        if (mythic && this.textures.exists('frame-mythic')) card.add(this.add.image(0, -40 * big, 'frame-mythic').setDisplaySize(114 * big, 114 * big));
        card.add(this.add.image(0, -40 * big, image).setDisplaySize((mythic ? 84 : 96) * big, (mythic ? 84 : 96) * big));
      }
      else card.add(text(this, 0, -40 * big, icon, 50 * big, color).setOrigin(0.5));
      // 제목은 2줄까지(긴 드래곤 이름이 3줄이 되어 아래 줄과 겹치지 않게 글자를 줄임), 아래 줄은 칸 폭에 맞춤
      card.add(fitLines(text(this, 0, 30 * big, title, 17 * big, COLOR.text, true, true).setOrigin(0.5, 0).setWordWrapWidth(116 * big).setAlign('center'), 2, 11 * big));
      const subT = text(this, 0, 76 * big, sub, 16 * big, color, true, true).setOrigin(0.5, 0);
      fitTexts(subT, 116 * big);
      card.add(subT);
      if (times > 1 && res.kind === 'equipment') card.add(badge(this, 0, -118 * big, `×${times}`, color));
      // 드래곤 정수: 일반 보상보다 강한 빛(속성 색 고리가 숨 쉬듯) + "정수" 배지 + 정수 소리(2026-11-21 기획서 4.4)
      if (res.kind === 'essence') {
        const dc = DRAGONS[res.dragonId].color;
        const glow = this.add.circle(0, -40 * big, 66 * big, dc, 0.35);
        card.addAt(glow, 1);
        this.tweens.add({ targets: glow, scale: 1.3, alpha: 0.08, duration: 650, yoyo: true, repeat: -1 });
        card.add(badge(this, 0, -118 * big, res.isNew ? 'NEW 정수' : '정수', res.isNew ? COLOR.ruby : 0x7a4fd0));
        this.time.delayedCall(Math.min(i, 20) * 90 + 120, () => playSfx(this, 'sfx-essence'));
      }
      card.setScale(0.01, 1);
      this.tweens.add({ targets: card, scaleX: 1, duration: 180, delay: Math.min(i, 20) * 90 });
    });
    if (rewards.length) add(text(this, 360, 268, rewards.map((w) => `${w.text}: 루비 +${w.rubies}`).join('\n'), TYPE.caption, COLOR.gold, true, true).setOrigin(0.5).setAlign('center'));
    // 새로 해금한 드래곤: 결과를 잠깐 보여 준 뒤 해금 축하(건너뛰기 가능, 여러 마리면 차례로)
    const fresh = results.flatMap((r) => (r.kind === 'essence' && r.isNew ? [r.dragonId] : []));
    if (fresh.length) this.time.delayedCall(700 + Math.min(n, 20) * 90, () => dragonUnlock(this, fresh));
  }

  /** 확률 공개(원문: 희귀도별 확률과 천장 조건을 정확히 고지) */
  private showRates(): void {
    const add = this.overlay('확률과 보장 안내');
    const B = DRAGON_BOX;
    const kTotal = Object.values(B.kind).reduce((a, b) => a + b, 0);
    const rTotal = Object.values(B.essenceRarity).reduce((a, b) => a + b, 0);
    const pct = (v: number) => `${(v * 100).toFixed(v * 100 < 1 ? 3 : 2).replace(/\.?0+$/, '')}%`;
    const lines: string[] = [];
    const lang = getLang();
    // 대만(번체): 정해진 확률형 상품 문구를 확률 안내 맨 위에(12/24 ch2-global, 원문 그대로)
    const chanceTop = chanceNotice(lang);
    if (chanceTop) lines.push(chanceTop, '');
    if (lang === 'ja' || lang === 'zh-TW') {
      // 일본어·번체도 확률 안내는 직접 쓴 문장(관리자팀 12/21: 뽑기 확률은 그 나라 말로). 숫자는 영어·한국어와 같은 설정값
      const J = lang === 'ja';
      const RL: Record<string, string> = J
        ? { common: 'コモン', rare: 'レア', epic: 'エピック', legendary: 'レジェンド' }
        : { common: '普通', rare: '稀有', epic: '史詩', legendary: '傳說' };
      const ess = J ? 'エッセンス' : '精華';
      const frag = J ? 'かけら' : '碎片';
      const x = (n: number) => (J ? `${n}個` : `${n}個`);
      lines.push(J
        ? `[ドラゴン・スキル宝箱] 1次抽選: カード ${B.kind.card}%、${frag} ${B.kind.fragment}%、${ess} ${B.kind.essence}%`
        : `[巨龍與技能寶箱] 第1次抽選: 卡片 ${B.kind.card}%、${frag} ${B.kind.fragment}%、${ess} ${B.kind.essence}%`);
      for (const r of RARITIES) {
        const ids = poolOf(r, false);
        const p = (B.kind.essence / kTotal) * (B.essenceRarity[r] / rTotal);
        const names = ids.map((id) => tr(DRAGONS[id].short)).join('、');
        lines.push(J
          ? `  ${RL[r]}${ess} ${B.essenceRarity[r]}% → 宝箱全体で ${pct(p)}(${names} 各 ${pct(p / ids.length)})`
          : `  ${RL[r]}${ess} ${B.essenceRarity[r]}% → 寶箱整體 ${pct(p)}(${names} 各 ${pct(p / ids.length)})`);
      }
      const legAll = pct((B.kind.essence / kTotal) * (B.essenceRarity.legendary / rTotal));
      lines.push(J
        ? `  レジェンド${ess}の宝箱全体での確率: ${legAll}(${ess} ${B.kind.essence}% × レジェンド ${B.essenceRarity.legendary}%)`
        : `  傳說${ess}的寶箱整體機率: ${legAll}(${ess} ${B.kind.essence}% × 傳說 ${B.essenceRarity.legendary}%)`);
      const gw = `${B.guaranteeWeights.rare}:${B.guaranteeWeights.epic}:${B.guaranteeWeights.legendary}`;
      lines.push(J
        ? `  保証: ${B.rareGuarantee}回ごとにレア以上の${ess}(レア:エピック:レジェンド = ${gw})、${B.legendaryGuarantee}回目はレジェンド${ess} — その回の結果と置き換え`
        : `  保底: 每${B.rareGuarantee}次必得稀有以上${ess}(稀有:史詩:傳說 = ${gw}),第${B.legendaryGuarantee}次必得傳說${ess} — 取代該次結果`);
      const bundles = B.fragmentBundles.map(([n, w]) => `${x(n)} ${w}%`).join('、');
      lines.push(J
        ? `  カード: コモン${B.cardCount.common}、レア${B.cardCount.rare}、エピック${B.cardCount.epic}、レジェンド${B.cardCount.legendary}枚(レッド含む)、${frag}(等級共通): ${bundles}`
        : `  卡片: 普通${B.cardCount.common}、稀有${B.cardCount.rare}、史詩${B.cardCount.epic}、傳說${B.cardCount.legendary}張(含紅龍)、${frag}(各等級共通): ${bundles}`);
      const e2f = `${ESSENCE.essenceToFragments.common}/${ESSENCE.essenceToFragments.rare}/${ESSENCE.essenceToFragments.epic}/${ESSENCE.essenceToFragments.legendary}`;
      lines.push(J ? `  重複${ess} → ${frag} ${e2f}、レッドは${ess}、${frag}の対象外` : `  重複${ess} → ${frag} ${e2f}、紅龍不在${ess}、${frag}範圍內`);
      lines.push('');
      const er = EQUIPMENT_BOX.rarity;
      lines.push(J
        ? `[装備宝箱] コモン ${er.common}%、レア ${er.rare}%、エピック ${er.epic}%、レジェンド ${er.legendary}%、神話 ${EQUIPMENT_BOX.mythic}%、装備${EQUIPS.length}種 同確率`
        : `[裝備寶箱] 普通 ${er.common}%、稀有 ${er.rare}%、史詩 ${er.epic}%、傳說 ${er.legendary}%、神話 ${EQUIPMENT_BOX.mythic}%、裝備${EQUIPS.length}種機率相同`);
      lines.push(J ? '  神話装備は同じ部位のレジェンド3つを合成しても手に入ります。神話は合成できません。' : '  神話裝備也可由同部位的傳說3件合成獲得。神話無法再合成。');
      const rb = RUNE_BOX.bundles.map(([n, w]) => `${x(n)} ${w}%`).join('、');
      const rg = RUNE_BOX.guaranteeBundles.map(([n, w]) => `${x(n)} ${w}`).join(':');
      lines.push(J
        ? `[ルーン宝箱] ルーンのかけら ${rb}(15種 同確率)、保証: ${RUNE_BOX.guaranteeEvery}回ごとに10個以上(${rg})`
        : `[符文寶箱] 符文碎片 ${rb}(15種機率相同)、保底: 每${RUNE_BOX.guaranteeEvery}次必得10個以上(${rg})`);
      lines.push(J
        ? `[ゴールド購入] ${GOLD_OFFERS.map((o) => `ルビー ${o.rubies.toLocaleString()} → ${o.gold.toLocaleString()}G`).join('、')}`
        : `[購買金幣] ${GOLD_OFFERS.map((o) => `紅寶石 ${o.rubies.toLocaleString()} → ${o.gold.toLocaleString()}G`).join('、')}`);
      lines.push('');
      lines.push(J
        ? (!CASH_SHOP ? 'ルビーはゲーム内の報酬で手に入ります。' : PLATFORM === 'toss' ? 'ルビーはゲーム内の報酬とToss アプリ内決済で手に入ります。' : PLATFORM === 'android' ? 'ルビーはゲーム内の報酬とGoogle Playでの購入で手に入ります。' : 'ルビーはゲーム内の報酬とApp Storeでの購入で手に入ります。')
        : (!CASH_SHOP ? '紅寶石可透過遊戲獎勵取得。' : PLATFORM === 'toss' ? '紅寶石可透過遊戲獎勵與 Toss 應用程式內購買取得。' : PLATFORM === 'android' ? '紅寶石可透過遊戲獎勵與 Google Play 購買取得。' : '紅寶石可透過遊戲獎勵與 App Store 購買取得。'));
    } else if (lang !== 'ko') {
      // 확률 공개는 심사에서 꼭 보는 화면이라 영어 문장을 조각 번역 대신 직접 쓴다(2026-11-26)
      const RL: Record<string, string> = { common: 'Common', rare: 'Rare', epic: 'Epic', legendary: 'Legendary' };
      lines.push(`[Dragon & Skill Chest] Step 1: Cards ${B.kind.card}%, Shards ${B.kind.fragment}%, Essence ${B.kind.essence}%`);
      for (const r of RARITIES) {
        const ids = poolOf(r, false);
        const p = (B.kind.essence / kTotal) * (B.essenceRarity[r] / rTotal);
        lines.push(`  ${RL[r]} Essence ${B.essenceRarity[r]}% → ${pct(p)} of all pulls (${ids.map((id) => tr(DRAGONS[id].short)).join(', ')}, ${pct(p / ids.length)} each)`);
      }
      lines.push(`  Legendary Essence overall chance: ${pct((B.kind.essence / kTotal) * (B.essenceRarity.legendary / rTotal))} (Essence ${B.kind.essence}% × Legendary ${B.essenceRarity.legendary}%)`);
      lines.push(`  Guarantee: every ${B.rareGuarantee}th pull is Rare+ Essence (Rare:Epic:Legendary = ${B.guaranteeWeights.rare}:${B.guaranteeWeights.epic}:${B.guaranteeWeights.legendary}); the ${B.legendaryGuarantee}th pull is Legendary Essence — replaces that pull's result`);
      lines.push(`  Cards: Common ${B.cardCount.common}, Rare ${B.cardCount.rare}, Epic ${B.cardCount.epic}, Legendary ${B.cardCount.legendary} (incl. Red), Shards (any rarity): ${B.fragmentBundles.map(([n, w]) => `x${n} ${w}%`).join(', ')}`);
      lines.push(`  Duplicate Essence → Shards ${ESSENCE.essenceToFragments.common}/${ESSENCE.essenceToFragments.rare}/${ESSENCE.essenceToFragments.epic}/${ESSENCE.essenceToFragments.legendary}, Red has no Essence or Shards`);
      lines.push('');
      lines.push(`[Gear Chest] Common ${EQUIPMENT_BOX.rarity.common}%, Rare ${EQUIPMENT_BOX.rarity.rare}%, Epic ${EQUIPMENT_BOX.rarity.epic}%, Legendary ${EQUIPMENT_BOX.rarity.legendary}%, Mythic ${EQUIPMENT_BOX.mythic}%, ${EQUIPS.length} gear types, equal chance`);
      lines.push(`  Mythic gear can also be made by fusing 3 Legendary gear of the same slot. Mythic gear cannot be fused.`);
      lines.push(`[Rune Chest] Rune Shards ${RUNE_BOX.bundles.map(([n, w]) => `x${n} ${w}%`).join(', ')} (15 runes, equal chance), Guarantee: every ${RUNE_BOX.guaranteeEvery}th pull gives x10 or more (${RUNE_BOX.guaranteeBundles.map(([n, w]) => `x${n} ${w}`).join(':')})`);
      lines.push(`[Buy Gold] ${GOLD_OFFERS.map((o) => `${o.rubies.toLocaleString()} Rubies → ${o.gold.toLocaleString()}G`).join(', ')}`);
      lines.push('');
      lines.push(!CASH_SHOP ? 'Rubies can be earned in-game.' : PLATFORM === 'toss' ? 'Rubies can be earned in-game or purchased with Toss in-app payments.' : PLATFORM === 'android' ? 'Rubies can be earned in-game or purchased on Google Play.' : 'Rubies can be earned in-game or purchased on the App Store.');
    } else {
      lines.push(`[드래곤·스킬 상자] 1차: 카드 ${B.kind.card}%, 조각 ${B.kind.fragment}%, 정수 ${B.kind.essence}%`);
      for (const r of RARITIES) {
        const ids = poolOf(r, false);
        const p = (B.kind.essence / kTotal) * (B.essenceRarity[r] / rTotal);
        lines.push(`  정수 ${RARITY_LABEL[r]} ${B.essenceRarity[r]}% → 상자 전체 ${pct(p)} (${ids.map((id) => DRAGONS[id].short).join(', ')} 각 ${pct(p / ids.length)})`);
      }
      lines.push(`  전설 정수의 상자 전체 확률은 ${pct((B.kind.essence / kTotal) * (B.essenceRarity.legendary / rTotal))} (정수 ${B.kind.essence}% × 전설 ${B.essenceRarity.legendary}%)`);
      lines.push(`  보장: 매 ${B.rareGuarantee}회째 희귀 이상 정수(희귀:영웅:전설 = ${B.guaranteeWeights.rare}:${B.guaranteeWeights.epic}:${B.guaranteeWeights.legendary}), ${B.legendaryGuarantee}회째 전설 정수 — 그 회차 결과를 대신함`);
      lines.push(`  카드: 일반 ${B.cardCount.common}, 희귀 ${B.cardCount.rare}, 영웅 ${B.cardCount.epic}, 전설 ${B.cardCount.legendary}장(레드 포함), 조각(등급 공통): ${B.fragmentBundles.map(([n, w]) => `${n}개 ${w}%`).join(', ')}`);
      lines.push(`  중복 정수 → 조각 ${ESSENCE.essenceToFragments.common}/${ESSENCE.essenceToFragments.rare}/${ESSENCE.essenceToFragments.epic}/${ESSENCE.essenceToFragments.legendary}, 레드는 정수, 조각 대상 아님`);
      lines.push('');
      lines.push(`[장비 상자] 일반 ${EQUIPMENT_BOX.rarity.common}%, 희귀 ${EQUIPMENT_BOX.rarity.rare}%, 영웅 ${EQUIPMENT_BOX.rarity.epic}%, 전설 ${EQUIPMENT_BOX.rarity.legendary}%, 신화 ${EQUIPMENT_BOX.mythic}%, 장비 ${EQUIPS.length}종 같은 확률`);
      lines.push(`  신화 장비는 같은 부위 전설 3개를 합성해도 얻을 수 있어요. 신화는 합성할 수 없어요.`);
      lines.push(`[룬 상자] 룬 조각 ${RUNE_BOX.bundles.map(([n, w]) => `${n}개 ${w}%`).join(', ')} (15종 균등), 보장: 매 ${RUNE_BOX.guaranteeEvery}회째 10개 이상(${RUNE_BOX.guaranteeBundles.map(([n, w]) => `${n}개 ${w}`).join(':')})`);
      lines.push(`[골드 구매] ${GOLD_OFFERS.map((o) => `루비 ${o.rubies.toLocaleString()} → ${o.gold.toLocaleString()}G`).join(', ')}`);
      lines.push('');
      lines.push(!CASH_SHOP ? '루비는 게임 보상으로 얻을 수 있어요.' : PLATFORM === 'toss' ? '루비는 게임 보상과 토스 인앱결제로 얻을 수 있어요.' : PLATFORM === 'android' ? '루비는 게임 보상과 Google Play 구매로 얻을 수 있어요.' : '루비는 게임 보상과 App Store 구매로 얻을 수 있어요.');
    }
    const cjk = lang === 'ja' || lang === 'zh-TW'; // 한자·가나는 줄이 더 많이 꺾여 닫기 버튼에 닿음 → 조금 작게
    // 12/24(관리자팀): 판(plate)의 밝은 윗부분은 판 높이의 40%라 글 가운데(영어 "Guarantee" 줄)에서 끝남 → 그 빛을 판 색으로 덮고, 글 높이에 맞춘 밝은 판을 새로 깔기(글을 줄인 뒤 높이로)
    const inner = add(this.add.graphics());
    this.children.moveAbove(inner, this.layer[1]); // 판(overlay의 두 번째 층) 바로 위 — 제목 리본 · 닫기 버튼은 그 위에 그대로
    const body = add(this.add.text(48, 230, lines.join('\n'), { fontFamily: 'sans-serif', fontSize: cjk ? '16px' : '18px', color: css(0xe1d5f5), lineSpacing: cjk ? 6 : 9, wordWrap: { width: 624 } }));
    // 12/24 영어 화면에서 마지막 줄이 닫기 버튼(위 끝 1042)에 덮임 → 글이 버튼 위에서 끝날 때까지 글자만 줄임(숫자 · 문장은 그대로)
    for (let px = cjk ? 16 : 18; body.y + body.height > 1030 && px > 12; ) { px--; body.setFontSize(px); body.setLineSpacing(Math.round(px * 0.45)); }
    drawRatesPanel(inner, body.y, body.y + body.height);
  }

  /** 구매 내역(앱인토스, 서버 장부 최근 100건): 날짜 · 상품 · 환불 여부 */
  private showHistory(): void {
    const add = this.overlay('구매 내역');
    const status = add(text(this, 360, 300, '불러오는 중…', TYPE.body, COLOR.textSub, true).setOrigin(0.5));
    cloud
      .call<IapHistoryItem[]>('iapHistory')
      .then((list) => {
        if (!this.sys.isActive() || !status.active) return;
        if (!list.length) return void status.setText(tr('구매 내역이 없어요'));
        status.destroy();
        const day = (t: number) => new Date(t + 9 * 3_600_000).toISOString().slice(0, 10); // KST 날짜
        const lines = list.slice(0, 22).map((h) => {
          const name = iapProduct(h.productId)?.name ?? h.productId;
          return `${day(h.purchasedAt)}  ${tr(name)}${h.refunded ? `  (${tr('환불됨')})` : ''}`;
        });
        if (list.length > 22) lines.push(tr('최근 22건까지 보여요'));
        add(this.add.text(64, 240, lines.join('\n'), { fontFamily: 'sans-serif', fontSize: '20px', color: css(0xe1d5f5), lineSpacing: 12, wordWrap: { width: 600 } }));
      })
      .catch(() => status.active && status.setText(tr('구매 내역을 불러오지 못했어요. 잠시 뒤 다시 시도해 주세요')));
  }
}

/** 확률 안내 판(overlay 680×980, 가운데 360·660)의 안쪽: 판의 밝은 윗부분(kit2 plate, 높이 40%)을 판 색으로 덮고 글(top~bottom) 높이에 맞춘 밝은 판. 닫기 버튼(위 끝 1042) 위에서 멈춤 */
export const RATES_PANEL = { x: 36, w: 648, pad: 14, maxBottom: 1032 };
export function ratesPanelRect(top: number, bottom: number): { y: number; h: number } {
  const y = top - RATES_PANEL.pad;
  return { y, h: Math.min(bottom + RATES_PANEL.pad, RATES_PANEL.maxBottom) - y };
}
function drawRatesPanel(g: Phaser.GameObjects.Graphics, top: number, bottom: number): void {
  const w = 680;
  const h = 980;
  const r = 28;
  g.clear();
  g.fillStyle(0x2b2442, 1).fillRoundedRect(360 - w / 2 + 8, 660 - h / 2 + 8, w - 16, (h - 16) * 0.4, Math.max(4, r - 6)); // 판의 밝은 윗부분 덮기
  const p = ratesPanelRect(top, bottom);
  g.fillStyle(0xffffff, 0.05).fillRoundedRect(RATES_PANEL.x, p.y, RATES_PANEL.w, p.h, 16);
}

function describe(res: BoxResult): { color: number; title: string; sub: string; portrait?: string; image?: string; icon: string; mythic?: boolean } {
  switch (res.kind) {
    case 'essence':
      return {
        color: RARITY_COLOR[res.rarity], portrait: res.dragonId, icon: '',
        title: `${DRAGONS[res.dragonId].short} 정수${res.guaranteed ? ' (보장)' : ''}`,
        // 이미 가진 드래곤의 정수는 그 자리에서 조각으로 바뀌어 들어간다(따로 바꾸는 화면 없음 — 제작자 질문 2026-11-25)
        sub: res.isNew ? 'NEW! 해금' : `중복→조각 +${res.fragments}`,
      };
    case 'card':
      return { color: RARITY_COLOR[res.rarity], portrait: res.dragonId, icon: '', title: `${DRAGONS[res.dragonId].short} 카드`, sub: `+${res.count}장` };
    case 'fragment':
      return { color: RARITY_COLOR[res.rarity], portrait: res.dragonId, icon: '', title: `${DRAGONS[res.dragonId].short} 조각`, sub: `+${res.count}` };
    case 'special': {
      const s = specialDef(res.specialId)!;
      return { color: s.color, image: `sp-${res.specialId}`, icon: s.icon, title: `${s.name} 룬`, sub: `룬 조각 +${res.count}` };
    }
    case 'equipment': {
      const d = equipDef(res.item.itemId)!;
      // 신화(저장은 legendary + 신화 uid): 전설로 보이지 않게 신화 그림·색·이름, 칸 바탕·테두리(제작자 12/22). 색은 얼음빛 흰색(하늘빛은 희귀 파랑과 비슷해서)
      const er = equipRarity(res.item);
      const myth = er === 'mythic';
      return { color: myth ? MYTHIC_COLOR.from : RARITY_COLOR[res.item.rarity], image: itemIcon(res.item.itemId, d.slot, er), icon: SLOT_ICON[d.slot], title: `${d.name}\n${SLOT_LABEL[d.slot]}`, sub: EQUIP_RARITY_LABEL[er], mythic: myth };
    }
    case 'gold':
      return { color: 0xffd34d, image: 'ui-gold', icon: '🪙', title: '골드', sub: `+${res.gold.toLocaleString()}G` };
  }
}
