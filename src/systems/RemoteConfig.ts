import { store } from '../platform';
import { applyRemotePassEnds } from '../data/passes';
import { VERSION_URL } from '../data/remote';
import { applyRemoteServerProducts } from '../data/serverProducts';
import { applyRemoteNotice } from '../data/notice';

/**
 * 원격 설정(1.1.3, 관리자팀 승인 2026-12-17): version.json의 ndPassEnd를 모든 플랫폼에서 읽어 신규 드래곤 패스 기간을 늘린다.
 * ch2-pass(12/24): 새 칸 passEnds([{ id, end }])로 패스 id마다 따로 늘린다(src/data/passWindow.ts). ndPassEnd 모양은 예전 앱 때문에 그대로.
 * - 시작 때 지난번에 받은 값(기기 저장)을 바로 적용 → 인터넷이 없어도 연장이 유지됨
 * - 그다음 뒤에서 받아 오기(기다리지 않음). 실패(토스 CSP·네트워크·시간 초과)면 아무것도 바꾸지 않음 → 앱 상수 또는 지난 값
 * - 값이 바뀐 때만 저장(토스 저장소 브리지 호출을 줄임). 클라우드 저장과는 무관한 키
 */
export const REMOTE_KEY = 'dragon-force:remote';

export function initRemoteConfig(): void {
  try {
    const raw = store.getItem(REMOTE_KEY);
    if (raw) {
      const j = JSON.parse(raw) as { ndPassEnd?: unknown; passEnds?: unknown; serverProducts?: unknown; inAppNotice?: unknown };
      applyRemotePassEnds(j);
      applyRemoteServerProducts(j); // ch2-release: 서버 배포가 끝난 상품만 상점에
      applyRemoteNotice(j); // ch2-notice: 게임 안 공지(기본 꺼짐)
    }
  } catch {
    /* 손상된 값은 무시 */
  }
}

export async function refreshRemoteConfig(timeoutMs = 4000): Promise<void> {
  try {
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), timeoutMs);
    const res = await fetch(`${VERSION_URL}?t=${Date.now()}`, { cache: 'no-store', signal: ctl.signal });
    clearTimeout(t);
    if (!res.ok) return;
    const j = (await res.json()) as { ndPassEnd?: unknown; passEnds?: unknown; serverProducts?: unknown; inAppNotice?: unknown };
    applyRemotePassEnds(j);
    applyRemoteServerProducts(j);
    applyRemoteNotice(j);
    const next = JSON.stringify({ ndPassEnd: j.ndPassEnd ?? null, passEnds: j.passEnds ?? null, serverProducts: j.serverProducts ?? null, inAppNotice: j.inAppNotice ?? null });
    if (store.getItem(REMOTE_KEY) !== next) store.setItem(REMOTE_KEY, next);
  } catch {
    /* 못 받으면 그대로 */
  }
}
