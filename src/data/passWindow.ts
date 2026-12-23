/**
 * 기간 한정 패스의 기간 · 원격 종료일을 패스 id마다 따로(ch2-pass, 관리자팀 2026-12-24: "원격 종료일도 id별").
 * - 앱 상수(start + days)가 기본, version.json 값으로 **늦추기만** 한다(이르면 무시, 상수 + maxExtraDays일에서 자름).
 * - version.json 칸:
 *   · ndPassEnd: { id, end } 하나 — 1.1.3부터 있던 칸(nd1). 예전 앱이 이 모양만 읽으므로 모양을 바꾸지 않는다.
 *   · passEnds: [{ id, end, start }, …] — 새 칸(ch2-pass부터). 패스 id마다 한 줄. 같은 id가 두 칸에 다 있으면 늦은 쪽.
 * - 시작일(관리자팀 12/24): remoteStart가 켜진 패스(c2p1 — 챕터 2 출시일이 아직 없음)만 passEnds 줄의 start를 받는다.
 *   받으면 끝나는 날도 '받은 시작 + days'로 따라가고, end는 그보다 늦을 때만 늘림. 날짜가 아니거나 상수에서 -180일 ~ +365일 밖이면 상수.
 *   앱(RemoteConfig)과 서버(functions)가 같은 applyRemotePassEnds → setRemoteEnd를 쓴다.
 * - 이 파일은 순수 데이터 · 함수만(서버 functions 번들에도 들어감).
 */
export interface PassWindow {
  id: string;
  start: number;
  days: number;
  /** 원격으로 늦출 수 있는 최대 일수 */
  maxExtraDays: number;
  /** version.json passEnds 줄의 start로 시작일을 바꿀 수 있나(c2p1만) */
  remoteStart?: boolean;
}

const DAY = 86_400_000;
const START_MIN = -180 * DAY;
const START_MAX = 365 * DAY;

/** { id, start } 한 줄의 시작 시각(remoteStart 아님 · 다른 id · 날짜 아님 · 범위 밖이면 null) */
export function remoteStartFor(w: PassWindow, value: unknown): number | null {
  if (!w.remoteStart || !value || typeof value !== 'object') return null;
  const v = value as { id?: unknown; start?: unknown };
  if (v.id !== w.id || typeof v.start !== 'string') return null;
  const t = Date.parse(v.start);
  if (!Number.isFinite(t) || t < w.start + START_MIN || t > w.start + START_MAX) return null;
  return t;
}

/** version.json 전체에서 이 패스의 시작 시각(passEnds 첫 유효 줄, 없으면 상수) */
export function remoteStartFromConfig(w: PassWindow, cfg: { passEnds?: unknown } | null | undefined): number {
  const list = Array.isArray(cfg?.passEnds) ? cfg.passEnds.slice(0, 20) : [];
  for (const v of list) {
    const t = remoteStartFor(w, v);
    if (t !== null) return t;
  }
  return w.start;
}

const starts: Record<string, number> = {};
/** 지금 적용된 시작 시각(원격 시작일이 없으면 앱 상수) */
export const passStart = (w: PassWindow) => starts[w.id] ?? w.start;
export const baseEndOf = (w: PassWindow) => passStart(w) + w.days * DAY;

/** { id, end } 한 줄을 이 패스의 종료 시각으로(다른 id · 이상한 값 · 이른 날짜면 기본 종료) */
export function remoteEndFor(w: PassWindow, value: unknown): number {
  const base = baseEndOf(w);
  if (!value || typeof value !== 'object') return base;
  const v = value as { id?: unknown; end?: unknown };
  if (v.id !== w.id) return base;
  const t = typeof v.end === 'string' ? Date.parse(v.end) : NaN;
  if (!Number.isFinite(t) || t <= base) return base;
  return Math.min(t, base + w.maxExtraDays * DAY);
}

/** version.json 전체에서 이 패스의 종료 시각(ndPassEnd 한 줄 + passEnds 목록 중 가장 늦은 값) */
export function remoteEndFromConfig(w: PassWindow, cfg: { ndPassEnd?: unknown; passEnds?: unknown } | null | undefined): number {
  let end = remoteEndFor(w, cfg?.ndPassEnd);
  const list = Array.isArray(cfg?.passEnds) ? cfg.passEnds.slice(0, 20) : [];
  for (const v of list) end = Math.max(end, remoteEndFor(w, v));
  return end;
}

const remote: Record<string, number> = {};
/** 원격 값 적용(앱 시작 · 서버 확인 때). 적용된 종료 시각 */
export function setRemoteEnd(w: PassWindow, cfg: { ndPassEnd?: unknown; passEnds?: unknown } | null | undefined): number {
  starts[w.id] = remoteStartFromConfig(w, cfg); // 시작을 먼저(끝나는 날 기본값이 시작을 따라감)
  remote[w.id] = remoteEndFromConfig(w, cfg);
  return passEnd(w);
}
export const passEnd = (w: PassWindow) => Math.max(baseEndOf(w), remote[w.id] ?? 0);
export const passOpen = (w: PassWindow, now: number) => now >= passStart(w) && now < passEnd(w);
export const passDaysLeft = (w: PassWindow, now: number) => Math.max(0, Math.ceil((passEnd(w) - now) / DAY));
