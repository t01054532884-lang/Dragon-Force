import type Phaser from 'phaser';
import { platform, PLATFORM } from '../platform';

/**
 * 앱 열기 주소(딥 링크, 1.0.1 — 2026-11-26 / 스토어 이벤트용 확장 12/24).
 * App Store 앱 내 이벤트 카드의 "열기"가 `dragonforce://event`로 앱을 연다(이벤트 등록에 딥 링크가 필수).
 * - 받은 주소는 "갈 곳"으로 기억해 두고, 로비가 열릴 때(시작 화면을 지난 뒤) 그 화면으로 보낸다.
 * - 앱이 이미 로비에 있으면 로비를 다시 열어 바로 보낸다. 전투 중이면 전투가 끝나고 로비로 돌아올 때 간다.
 * - 12/24(관리자팀 스토어 이벤트 계획): 챕터 2 · 드래곤 패스 · 랭킹 추가, 웹 · 앱인토스는 시작 주소의 `?go=` 값으로.
 *   아직 안 열린 화면(챕터 2 잠김 · 첫 전투 전 · 랭킹 없는 빌드)은 로비에서 여는 조건을 안내한다(deepLinkGate).
 *
 * 주소 모양(모두 같은 갈 곳으로 읽음):
 *   iOS · 안드로이드  dragonforce://chapter2   dragonforce://open/pass   dragonforce:///ranking
 *   웹              https://t01054532884-lang.github.io/Dragon-Force/?go=chapter2
 *   앱인토스         intoss://dragon-force?go=chapter2 · intoss://dragon-force/chapter2  (SDK Environment.initialURL로 읽음 — docs/STORE_LINKS.md)
 */
export type DeepTarget = 'event' | 'shop' | 'skins' | 'chapter2' | 'pass' | 'ranking';
const TARGETS: readonly DeepTarget[] = ['event', 'shop', 'skins', 'chapter2', 'pass', 'ranking'];
/** 다르게 적어도 같은 곳으로(스토어 문구 · 광고에서 흔한 이름) */
const ALIAS: Record<string, DeepTarget> = { ch2: 'chapter2', 'chapter-2': 'chapter2', dragonpass: 'pass', season: 'pass', rank: 'ranking', leaderboard: 'ranking' };

let pending: DeepTarget | null = null;

const pick = (raw: string | null | undefined): DeepTarget | null => {
  const k = (raw ?? '').trim().toLowerCase();
  if (!k) return null;
  const t = (ALIAS[k] ?? k) as DeepTarget;
  return TARGETS.includes(t) ? t : null;
};

/**
 * `dragonforce://event`, `dragonforce:///event`, `dragonforce://open/event` 모두 'event'.
 * https · intoss 주소는 `?go=` 값(없으면 맨 끝 경로 한 칸)으로.
 */
export function parseDeepLink(url: string): DeepTarget | null {
  const s = (url ?? '').trim();
  const m = /^dragonforce:\/{2,3}(?:open\/)?([a-z0-9-]+)/i.exec(s);
  if (m) return pick(m[1]);
  const q = /[?&]go=([a-z0-9-]+)/i.exec(s);
  if (q) return pick(q[1]);
  // 앱인토스 경로형(intoss://dragon-force/chapter2)
  const it = /^intoss:\/\/[a-z0-9-]+\/([a-z0-9-]+)/i.exec(s);
  return it ? pick(it[1]) : null;
}

/** 로비가 한 번 꺼내 쓴다(꺼내면 비움) */
export function takeDeepLink(): DeepTarget | null {
  const t = pending;
  pending = null;
  return t;
}

/** 시험용: 갈 곳을 직접 넣음 */
export function setDeepLink(t: DeepTarget | null): void {
  pending = t;
}

/** 로비가 판단할 상태(순수 함수로 시험할 수 있게 값만) */
export interface DeepCtx {
  /** 첫 전투(로비 튜토리얼) 전 */
  tutorial: boolean;
  ch2Unlocked: boolean;
  /** 잠긴 이유 한 줄(chapter2Unlock.ch2LockText) */
  ch2LockText: string;
  eventLive: boolean;
  /** 스킨 룰렛이 보이는 빌드(결제 가능) */
  skins: boolean;
  /** 이 빌드 · 기기에서 랭킹 화면을 열 수 있는지 */
  ranking: boolean;
}
export type DeepGate = { go: true } | { go: false; msg: string | null };

/** 갈 곳을 지금 열 수 있는지. 못 열면 로비에 띄울 안내(null = 조용히 무시 — 예전 1.0.1 동작) */
export function deepLinkGate(t: DeepTarget, c: DeepCtx): DeepGate {
  if (t === 'event') return c.eventLive ? { go: true } : { go: false, msg: null };
  if (t === 'skins') return c.skins ? { go: true } : { go: false, msg: null };
  if (t === 'shop') return { go: true };
  // 스토어 이벤트용 3곳: 첫 전투를 마치기 전에는 로비 안내를 끊지 않게 조건만 알림
  if (c.tutorial) return { go: false, msg: '첫 전투를 마치면 열려요 — 먼저 "게임 시작"을 눌러 주세요' };
  if (t === 'chapter2') return c.ch2Unlocked ? { go: true } : { go: false, msg: c.ch2LockText };
  if (t === 'ranking') return c.ranking ? { go: true } : { go: false, msg: PLATFORM === 'web' ? '랭킹은 앱에서 볼 수 있어요' : '이 기기에서는 랭킹을 열 수 없어요 — 앱을 최신으로 업데이트해 주세요' };
  return { go: true }; // pass: 누구나(무료 줄)
}

/**
 * 링크 'pass'가 열 패스(관리자팀 12/24): 챕터 2 패스가 보이는 계정(챕터 2 열림 + 기간 안)은 챕터 2 패스,
 * 아니면 신규 드래곤 패스(nd1), nd1도 끝났으면 로비에 "기간이 끝났어요" 안내만(화면 이동 없음).
 */
export function passLinkScene(c: { c2Visible: boolean; ndOpen: boolean }): { scene: 'c2pass' | 'ndpass' | null; msg: string | null } {
  if (c.c2Visible) return { scene: 'c2pass', msg: null };
  if (c.ndOpen) return { scene: 'ndpass', msg: null };
  return { scene: null, msg: '신규 드래곤 패스 기간이 끝났어요 — 로비 "패스"에서 드래곤 패스를 볼 수 있어요' };
}

/** 웹: 시작 주소의 ?go= 값을 한 번 읽음(앱인토스는 스킴 주소를 먼저 보고, 없으면 이것도) */
export function readStartLink(search: string): DeepTarget | null {
  try {
    return pick(new URLSearchParams(search).get('go'));
  } catch {
    return null;
  }
}

export function installDeepLinks(game: Phaser.Game): void {
  if (PLATFORM === 'web' || PLATFORM === 'toss') {
    const scheme = PLATFORM === 'toss' ? platform.startUrl() : '';
    pending = (scheme && parseDeepLink(scheme)) || (typeof location !== 'undefined' ? readStartLink(location.search) : null);
    return;
  }
  if (PLATFORM !== 'ios' && PLATFORM !== 'android') return;
  let last = '';
  const handle = (url?: string) => {
    if (!url || url === last) return;
    last = url;
    const t = parseDeepLink(url);
    if (!t) return;
    pending = t;
    if (game.scene.isActive('lobby')) game.scene.getScene('lobby').scene.restart();
  };
  void import('@capacitor/app').then(({ App }) => {
    void App.addListener('appUrlOpen', (e) => handle(e.url));
    void App.getLaunchUrl().then((r) => handle(r?.url));
  });
}
