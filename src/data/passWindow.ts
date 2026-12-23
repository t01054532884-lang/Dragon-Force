/**
 * 기간 한정 패스의 기간 · 원격 종료일을 패스 id마다 따로(ch2-pass, 관리자팀 2026-12-24: "원격 종료일도 id별").
 * - 앱 상수(start + days)가 기본, version.json 값으로 **늦추기만** 한다(이르면 무시, 상수 + maxExtraDays일에서 자름).
 * - version.json 칸:
 *   · ndPassEnd: { id, end } 하나 — 1.1.3부터 있던 칸(nd1). 예전 앱이 이 모양만 읽으므로 모양을 바꾸지 않는다.
 *   · passEnds: [{ id, end }, …] — 새 칸(ch2-pass부터). 패스 id마다 한 줄. 같은 id가 두 칸에 다 있으면 늦은 쪽.
 * - 이 파일은 순수 데이터 · 함수만(서버 functions 번들에도 들어감).
 */
export interface PassWindow {
  id: string;
  start: number;
  days: number;
  /** 원격으로 늦출 수 있는 최대 일수 */
  maxExtraDays: number;
}

const DAY = 86_400_000;
export const baseEndOf = (w: PassWindow) => w.start + w.days * DAY;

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
  remote[w.id] = remoteEndFromConfig(w, cfg);
  return passEnd(w);
}
export const passEnd = (w: PassWindow) => Math.max(baseEndOf(w), remote[w.id] ?? 0);
export const passOpen = (w: PassWindow, now: number) => now >= w.start && now < passEnd(w);
export const passDaysLeft = (w: PassWindow, now: number) => Math.max(0, Math.ceil((passEnd(w) - now) / DAY));
