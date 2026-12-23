import { store } from '../platform';

/**
 * 게임 안 공지 창(ch2-notice, 관리자팀 12/24 — 개인정보처리방침 개정 30일 공지용).
 * - 기본 꺼짐: version.json에 `notice`가 없으면(또는 못 받으면) 아무것도 안 뜨고 아무것도 저장하지 않는다.
 * - 켜기(관리자팀): version.json `"inAppNotice": { "id": "privacy-2027-01", "kind": "privacy", "date": "2027-01-25" }`
 *   id = 공지마다 새 값(같은 id는 계정이 아니라 기기에서 1번), date = 시행일(YYYY-MM-DD, 제목에 그대로).
 *   글은 앱 안에 4개 언어로 들어 있음(분석팀 문구, 기획팀 검토판) — 원격으로는 켜고 끄기와 날짜만.
 * - 토스: 묶음이 version.json을 못 받을 수 있어 BUILTIN_NOTICE(코드 상수)로도 켤 수 있게 둠. 지금은 null(꺼짐).
 * - 로비에서만 띄움(전투 중 없음). 본 공지 id만 기기 저장(`dragon-force:notice-seen`).
 */
export type NoticeKind = 'privacy';
export interface Notice { id: string; kind: NoticeKind; date: string }

export const BUILTIN_NOTICE: Notice | null = null;
export const NOTICE_SEEN_KEY = 'dragon-force:notice-seen';

let remote: Notice | null = null;

/** version.json 값 검사: 모양이 하나라도 틀리면 꺼짐 */
export function parseNotice(v: unknown): Notice | null {
  if (!v || typeof v !== 'object') return null;
  const o = v as Record<string, unknown>;
  if (typeof o.id !== 'string' || !/^[\w.-]{1,64}$/.test(o.id)) return null;
  if (o.kind !== 'privacy') return null;
  if (typeof o.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(o.date)) return null;
  return { id: o.id, kind: o.kind, date: o.date };
}

export function applyRemoteNotice(cfg: { inAppNotice?: unknown } | null | undefined): void {
  remote = parseNotice(cfg?.inAppNotice);
}

/** 지금 켜진 공지(원격이 앞, 없으면 앱 상수) */
export const activeNotice = (): Notice | null => remote ?? BUILTIN_NOTICE;

function seen(): string[] {
  try {
    const j = JSON.parse(store.getItem(NOTICE_SEEN_KEY) ?? '[]');
    return Array.isArray(j) ? j.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

/** 띄울 공지(본 적 없는 것만) */
export function noticeDue(): Notice | null {
  const n = activeNotice();
  return n && !seen().includes(n.id) ? n : null;
}

/** 띄운 뒤에만 부름 — 꺼져 있으면 저장이 생기지 않는다 */
export function markNoticeSeen(id: string): void {
  const list = seen();
  if (!list.includes(id)) store.setItem(NOTICE_SEEN_KEY, JSON.stringify([...list, id].slice(-20)));
}

/** 제목 날짜: 모든 언어에서 2027.01.25(번역 사전 하나로) */
export const noticeDate = (d: string) => d.replace(/-/g, '.');

export function resetNoticeForTest(): void {
  remote = null;
}
