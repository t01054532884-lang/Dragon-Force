import Phaser from 'phaser';
import { Progress, type GiftEssence } from '../systems/Progress';
import { DRAGONS } from '../data/dragons';
import { dragonUnlock, rewardPopup, type RewardItem } from '../ui/celebrate';
import { CLAIM_FAIL_TEXT, GIFT_LABEL, GIFT_KINDS, pendingGifts, staminaNow, type ClaimFail, type Gift, type GiftKind } from '../systems/Mailbox';
import { STAMINA, formatLeft } from '../systems/Stamina';
import { devMode, gameNow } from '../ui/widgets';
import { markGiftsSeen } from '../ui/giftFx';
import { preloadArt } from '../ui/art';
import { button, modal, text } from '../ui/kit';
import { tabs } from '../ui/kit2';
import { matPlate } from '../ui/material';
import { popPurchase, screenFrame, toast, type ScreenFrame } from '../ui/screen';
import { COLOR, TYPE } from '../ui/theme';
import { getLang, tr } from '../i18n';

/** 글자 앞 아이콘(루비는 이모지 없이 — 빨간 루비 그림은 따로 그린다) */
const tag = (k: GiftKind) => (GIFT_LABEL[k].icon ? `${GIFT_LABEL[k].icon} ` : '');
/** 영웅 정수 결과(1.1.0 룰렛 누적 30회 선물): '영웅 드래곤 정수: 실바 드래곤 해금!' · '… 이미 있어서 조각 +50' */
const essenceLine = (es: GiftEssence[]): string =>
  es.map((e) => (e.isNew ? `영웅 드래곤 정수: ${DRAGONS[e.dragonId].name} 해금!` : `영웅 드래곤 정수: ${DRAGONS[e.dragonId].name} 이미 있어서 조각 +${e.fragments}`)).join('\n');

/** 선물 종류별 그림(도형·이모지 대신 실제 아이콘 — 12/11 제작자: 받으면 그림 + "루비 n개 획득"이 보여야 함) */
const GIFT_ICON: Record<GiftKind, string> = {
  stamina: 'ui-energy',
  gold: 'ui-gold',
  rubies: 'ui-ruby',
  tickets: 'ui-ticket',
  universalFragments: 'ui-fragment',
  runeTickets: 'ui-ticket-rune',
  epicEssence: 'ui-essence',
};
const giftUnit = (k: GiftKind) => GIFT_LABEL[k].unit || '개';

const PER_PAGE = 5;
const ROW_H = 126; // 돌 판 테두리가 두꺼워 세 줄이 겹치지 않게(기획팀 12/21) — 한 쪽 5개
const TOP = 296;
const DAY = 86_400_000;

/**
 * 선물함(8단계 v1.0 4장): 받을 선물 목록(오래된 순) · 개별 받기 · 모두 받기(받은 것/남긴 것 요약) · 받은 내역.
 * 규칙은 모두 src/systems/Mailbox.ts(순수 함수) — 이 화면은 결과를 보여 주기만 한다.
 * 8단계 v2.0 C: 공통 머리줄(행동력 회복 시간 포함)·리본·하단 탭, 시안 형식 판·탭·버튼.
 */
export class GiftScene extends Phaser.Scene {
  private tab: 'pending' | 'history' = 'pending';
  private page = 0;
  private layer: Phaser.GameObjects.GameObject[] = [];
  private popup: { close: () => void } | null = null;
  private frame!: ScreenFrame;

  constructor() {
    super('gifts');
  }

  onPlatformBack(): boolean {
    if (this.popup) this.closePopup();
    else this.scene.start('lobby');
    return true;
  }

  preload(): void {
    preloadArt(this);
  }

  create(): void {
    this.layer = [];
    this.popup = null;
    this.page = 0;
    Progress.syncMail(gameNow(), devMode());
    markGiftsSeen(this, pendingGifts(Progress.load().mailbox, gameNow()).map((g) => g.id)); // 선물함을 열면 새 선물 별 효과는 끝
    this.frame = screenFrame(this, { title: '선물함', nav: '', ribbonColor: COLOR.violet });
    tabs(this, 262, ['받을 선물', '받은 내역'], this.tab === 'pending' ? 0 : 1, (i) => {
      const t = i === 0 ? 'pending' : 'history';
      if (t === this.tab) return;
      this.tab = t;
      this.scene.restart();
    });
    if (this.tab === 'pending') button(this, 360, 1076, 420, 76, '모두 받기', () => this.claimAll(), { kind: 'cta', size: TYPE.heading, icon: 'ui-mailbox' });
    this.input.keyboard?.on('keydown-ESC', () => this.onPlatformBack());
    this.render();
  }

  private render(): void {
    this.layer.forEach((o) => o.destroy());
    this.layer = [];
    this.frame.refresh();
    const add = <T extends Phaser.GameObjects.GameObject>(o: T): T => (this.layer.push(o), o);
    const now = gameNow();
    const p = Progress.load();

    if (this.tab === 'history') {
      const h = p.mailbox.history;
      if (!h.length) add(text(this, 360, 560, '아직 받은 선물이 없어요', TYPE.caption, COLOR.textDim, true).setOrigin(0.5));
      // 디자인 가이드(기획팀 12/21): 돌 판, 금테 없음, 글자 32·22·18, 가운뎃점 대신 두 칸
      add(matPlate(this, 360, 330 + 7 * 52, 664, 15 * 52 + 20, 'stone')).setVisible(h.length > 0);
      h.slice(0, 14).forEach((r, i) => {
        const L = GIFT_LABEL[r.kind];
        const y = 330 + i * 52;
        let x = 50;
        if (r.kind === 'rubies' && this.textures.exists('ui-ruby')) {
          add(this.add.image(x, y, 'ui-ruby').setDisplaySize(30, 30).setOrigin(0, 0.5));
          x += 36;
        }
        add(text(this, x, y, `${tag(r.kind)}${L.name} ${r.amount.toLocaleString()}${L.unit}`, TYPE.caption, COLOR.text, true, true).setOrigin(0, 0.5));
        add(text(this, 670, y, `${r.title}  ${fmtDate(r.claimedAt)}`, TYPE.tiny, COLOR.textSub, true).setOrigin(1, 0.5));
      });
      if (h.length > 14) add(text(this, 360, 1060, `최근 ${Math.min(h.length, 50)}건까지 보관`, TYPE.tiny, COLOR.textDim, true).setOrigin(0.5));
      return;
    }

    const list = pendingGifts(p.mailbox, now);
    const pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
    this.page = Math.min(this.page, pages - 1);
    if (!list.length) {
      add(text(this, 360, 600, '받을 선물이 없어요', TYPE.caption, COLOR.textDim, true).setOrigin(0.5).setAlign('center').setLineSpacing(10));
    }
    const st = staminaNow(p, now);
    list.slice(this.page * PER_PAGE, (this.page + 1) * PER_PAGE).forEach((g, i) => {
      const y = TOP + 50 + i * ROW_H;
      const L = GIFT_LABEL[g.kind];
      const over = g.kind === 'stamina' && st.value + g.amount > STAMINA.hold;
      const row = add(matPlate(this, 360, y, 664, ROW_H - 10, 'stone')); // 운영자 선물 금테 → 없앰(금테는 화면당 1곳)
      const icon = g.kind === 'stamina' ? 'ui-energy' : g.kind === 'rubies' ? 'ui-ruby' : g.kind === 'gold' ? 'ui-gold' : g.kind === 'tickets' ? 'ui-ticket' : g.kind === 'runeTickets' ? 'ui-ticket-rune' : '';
      if (icon && this.textures.exists(icon)) row.add(this.add.image(-282, 0, icon).setDisplaySize(64, 64));
      else row.add(text(this, -282, 0, L.icon, 34).setOrigin(0.5));
      const amt = text(this, -238, -32, `${g.amount.toLocaleString()}${L.unit}`, TYPE.caption, COLOR.text, true, true).setOrigin(0, 0.5);
      row.add(amt);
      row.add(text(this, -238 + amt.width + 12, -32, clip(g.title, 16), TYPE.tiny, COLOR.gold, true, true).setOrigin(0, 0.5));
      row.add(text(this, -238, -2, clip(g.body || g.source, 20), TYPE.tiny, COLOR.textSub, true).setOrigin(0, 0.5));
      row.add(text(this, -238, 26, over ? `행동력은 ${STAMINA.hold}을 초과할 수 없어요 — 사용 후 받을 수 있어요` : expiryText(g, now), TYPE.tiny, over ? COLOR.danger : COLOR.textSub, true).setOrigin(0, 0.5));
      const b = button(this, 600, y - 4, 112, 62, '받기', () => this.claimOne(g.id), { kind: 'secondary', size: TYPE.caption }); // 큰 주 버튼은 [모두 받기] 하나
      add(b.root);
      b.setEnabled(!over);
    });
    if (pages > 1) {
      const prev = button(this, 230, 1000, 90, 50, '◀', () => (this.page--, this.render()), { kind: 'secondary', size: TYPE.caption });
      const next = button(this, 490, 1000, 90, 50, '▶', () => (this.page++, this.render()), { kind: 'secondary', size: TYPE.caption });
      prev.setEnabled(this.page > 0);
      next.setEnabled(this.page < pages - 1);
      add(prev.root);
      add(next.root);
      add(text(this, 360, 1000, `${this.page + 1} / ${pages}`, TYPE.caption, COLOR.textSub, true).setOrigin(0.5));
    }
  }

  private claimOne(id: string): void {
    const r = Progress.claimGift(id, gameNow());
    if (!r.ok) {
      toast(this, CLAIM_FAIL_TEXT[r.reason as ClaimFail], COLOR.danger);
      this.cameras.main.shake(100, 0.002);
    } else {
      const k = r.gift.kind;
      if (r.essences.length) toast(this, essenceLine(r.essences), COLOR.ok);
      else popPurchase(this, `${GIFT_LABEL[k].name} ${r.gift.amount.toLocaleString()}${giftUnit(k)} 획득`, '선물 받기', GIFT_ICON[k]);
    }
    this.render();
    if (r.ok) this.showUnlocks(r.essences);
  }

  /** 영웅 정수로 새로 연 드래곤이 있으면 해금 연출 */
  private showUnlocks(es: GiftEssence[]): void {
    const ids = es.filter((e) => e.isNew).map((e) => e.dragonId);
    if (ids.length) dragonUnlock(this, ids, () => this.render());
  }

  private claimAll(): void {
    if (this.popup) return;
    const r = Progress.claimAllGifts(gameNow());
    if (!r.claimed.length && !r.kept.length) {
      toast(this, '받을 선물이 없어요', COLOR.textSub);
      return;
    }
    // 종류별 합계
    const sum = new Map<GiftKind, number>();
    for (const g of r.claimed) sum.set(g.kind, (sum.get(g.kind) ?? 0) + g.amount);
    const keptLines = r.kept.map((k) => `${tag(k.gift.kind)}${k.gift.amount}${GIFT_LABEL[k.gift.kind].unit} — ${CLAIM_FAIL_TEXT[k.reason]}`);
    this.render();
    if (!r.claimed.length) {
      this.showSummary(0, [], keptLines);
      return;
    }
    // 받은 것은 그림 카드로(보상 팝업), 남겨 둔 것이 있으면 닫은 뒤 알림
    const items: RewardItem[] = GIFT_KINDS.filter((k) => sum.has(k) && k !== 'epicEssence').map((k) => ({
      image: GIFT_ICON[k], emoji: GIFT_LABEL[k].icon || '💎', label: GIFT_LABEL[k].name, amount: `+${sum.get(k)!.toLocaleString()}${GIFT_LABEL[k].unit}`, grade: k === 'rubies' ? 'rare' : 'common',
    }));
    for (const e of r.essences) items.push({ portrait: e.dragonId, label: `${DRAGONS[e.dragonId].short} 정수`, amount: e.isNew ? '해금!' : `조각 +${e.fragments}`, grade: 'epic' });
    rewardPopup(this, `선물 ${r.claimed.length}개 받았어요`, items, () => {
      if (keptLines.length) toast(this, `남겨 둔 선물 ${keptLines.length}개: ${keptLines[0]}`, COLOR.danger);
      this.showUnlocks(r.essences);
    });
  }

  private showSummary(n: number, lines: string[], kept: string[]): void {
    const m = modal(this, 600, 600, n ? `${n}개 받았어요` : '받을 수 있는 선물이 없어요', { ribbonColor: COLOR.violet });
    m.body(text(this, 0, -200, lines.join('\n') || '-', TYPE.caption, COLOR.text, true, true).setOrigin(0.5, 0).setAlign('center').setLineSpacing(10));
    if (kept.length) {
      m.body(text(this, 0, 20, `남겨 둔 선물 ${kept.length}개\n${kept.slice(0, 4).join('\n')}${kept.length > 4 ? '\n…' : ''}`, 18, COLOR.danger, true).setOrigin(0.5, 0).setAlign('center').setLineSpacing(6));
    }
    m.body(button(this, 0, 220, 240, 76, '확인', () => this.closePopup(), { kind: 'growth', size: TYPE.body }).root);
    this.popup = m;
  }

  private closePopup(): void {
    this.popup?.close();
    this.popup = null;
  }
}

function expiryText(g: Gift, now: number): string {
  if (g.expiresAt === null) return '기한 없음';
  const left = g.expiresAt - now;
  return `${fmtDate(g.expiresAt)}까지  ${left >= DAY ? `${Math.floor(left / DAY)}일 남음` : `${formatLeft(left)} 남음`}`;
}

function fmtDate(ms: number): string {
  // 한국 시간 기준 월/일 시:분
  const d = new Date(ms + 9 * 3_600_000);
  const p2 = (n: number) => String(n).padStart(2, '0');
  return `${d.getUTCMonth() + 1}/${d.getUTCDate()} ${p2(d.getUTCHours())}:${p2(d.getUTCMinutes())}`;
}

/** 긴 제목·내용 자르기. 영어 모드는 번역한 뒤에 자른다(자른 한국어는 사전에 없어 한글이 남았음, 2026-11-26) — 영어는 글자가 좁아 1.8배까지 */
function clip(s: string, n: number): string {
  const l = getLang();
  const t = l === 'ko' ? s : tr(s);
  const max = l === 'en' ? Math.round(n * 1.8) : n; // 한자는 한글과 폭이 비슷해 그대로
  return t.length > max ? `${t.slice(0, max)}…` : t;
}
