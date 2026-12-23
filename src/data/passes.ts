import { C2_WINDOW } from './ch2Pass';
import { ND_WINDOW } from './ndPass';
import { setRemoteEnd, type PassWindow } from './passWindow';

/** 기간 한정 패스 목록(id별 기록 · 원격 종료일 · 서버 구매 확인이 같이 씀) */
export const PASS_WINDOWS: readonly PassWindow[] = [ND_WINDOW, C2_WINDOW];

/** version.json(ndPassEnd · passEnds)을 모든 패스에 적용 — 앱(RemoteConfig)과 서버(functions syncRemoteConfig) */
export function applyRemotePassEnds(cfg: { ndPassEnd?: unknown; passEnds?: unknown } | null | undefined): void {
  for (const w of PASS_WINDOWS) setRemoteEnd(w, cfg);
}
