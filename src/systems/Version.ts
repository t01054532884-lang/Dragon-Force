import { PLATFORM, type PlatformId } from '../platform';

/**
 * 업데이트 확인(제작자 요청 2026-11-23: 출시 뒤 업데이트가 나오면 시작할 때 "업데이트 확인 중" → 안내).
 * 서버 기준 파일: GitHub Pages의 version.json(public/version.json — main에 push하면 반영).
 * - iOS: 맨 위 칸 { latest, min, notice } — 1.1.3 이전 iOS 앱도 이 칸을 읽으니 모양을 바꾸지 않는다.
 * - 안드로이드(ch2-global 12/24, 1월 Google Play): 따로 { android: { latest, min, notice?, notices? } }. 칸이 없으면 확인하지 않음.
 * - notices: 언어별 안내 { ko, en, ja, 'zh-TW' }(새 칸 — 예전 앱은 안 읽음). 그 언어 글이 없으면 기본 안내(사전 번역).
 *   맨 위 notice는 예전 iOS 앱이 언어와 상관없이 그대로 보여 주는 글이라, 한국어 화면에서만 쓴다.
 * - min보다 낮으면 '필수 업데이트'(스토어로 보내고 막음) · latest보다 낮으면 '새 버전 있음'(시작은 가능).
 * - 웹 · 앱인토스는 확인하지 않는다(토스에서 "App Store로" 안내 금지).
 * - 인터넷이 없거나 3초 안에 답이 없으면 그냥 시작(게임은 기기 안에 다 들어 있음).
 * - 켜 둔 채 며칠 지나 돌아온 경우(ch2-global): 다시 열 때마다(10분에 한 번까지) 확인 → 필수면 로비에서만 막는 창(전투 중에는 안 띄움)
 */
export const APP_VERSION: string = typeof __APP_VERSION__ === 'string' ? __APP_VERSION__ : '0.0.0';
export { VERSION_URL } from '../data/remote';
import { VERSION_URL } from '../data/remote';
export const APP_STORE_URL = 'itms-apps://apps.apple.com/app/id6837190960';
/** 안드로이드 패키지 이름은 iOS 번들과 같음(android/app/build.gradle applicationId). https 주소는 Play 스토어 앱이 열고, 없으면 브라우저 */
export const PLAY_STORE_URL = 'https://play.google.com/store/apps/details?id=com.dragonforce.app';

/** 그 플랫폼의 스토어 주소(웹 · 토스는 없음) */
export const storeUrl = (pf: PlatformId = PLATFORM): string | null => (pf === 'ios' ? APP_STORE_URL : pf === 'android' ? PLAY_STORE_URL : null);

/** 'a.b.c' 비교: a < b면 음수 */
export function compareVersions(a: string, b: string): number {
  const pa = a.split('.').map((x) => parseInt(x, 10) || 0);
  const pb = b.split('.').map((x) => parseInt(x, 10) || 0);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const d = (pa[i] ?? 0) - (pb[i] ?? 0);
    if (d) return d;
  }
  return 0;
}

export type VersionCheck = { status: 'ok' | 'optional' | 'required'; latest: string; notice: string };
type VersionInfo = { latest?: unknown; min?: unknown; notice?: unknown; notices?: unknown };

/** version.json 전체에서 이 플랫폼 칸 고르기(없으면 null = 확인 안 함) */
export function versionInfoFor(pf: PlatformId, json: unknown): VersionInfo | null {
  if (!json || typeof json !== 'object') return null;
  const j = json as Record<string, unknown>;
  if (pf === 'ios') return j as VersionInfo;
  if (pf === 'android') return j.android && typeof j.android === 'object' ? (j.android as VersionInfo) : null;
  return null;
}

export function judgeVersion(current: string, info: VersionInfo, lang = 'ko'): VersionCheck {
  const latest = typeof info.latest === 'string' ? info.latest : current;
  const min = typeof info.min === 'string' ? info.min : '0.0.0';
  const byLang = info.notices && typeof info.notices === 'object' ? (info.notices as Record<string, unknown>)[lang] : undefined;
  const notice = typeof byLang === 'string' ? byLang : lang === 'ko' && typeof info.notice === 'string' ? info.notice : '';
  if (compareVersions(current, min) < 0) return { status: 'required', latest, notice };
  if (compareVersions(current, latest) < 0) return { status: 'optional', latest, notice };
  return { status: 'ok', latest, notice };
}

export async function checkVersion(timeoutMs = 3000, pf: PlatformId = PLATFORM, lang = 'ko'): Promise<VersionCheck> {
  const none: VersionCheck = { status: 'ok', latest: APP_VERSION, notice: '' };
  if (!storeUrl(pf)) return none; // 웹 · 앱인토스는 늘 최신 묶음이 내려와 스토어 업데이트 안내가 필요 없음
  try {
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), timeoutMs);
    const res = await fetch(`${VERSION_URL}?t=${Date.now()}`, { cache: 'no-store', signal: ctl.signal });
    clearTimeout(t);
    if (!res.ok) return none;
    const info = versionInfoFor(pf, await res.json());
    return info ? judgeVersion(APP_VERSION, info, lang) : none;
  } catch {
    return none;
  }
}

// ───────── 켜 둔 채 돌아온 경우(ch2-global 12/24) ─────────
/** 다시 열 때 확인 간격(앱을 자주 오가도 version.json을 매번 받지 않게) */
export const RESUME_CHECK_MS = 10 * 60_000;
let required: VersionCheck | null = null;
let lastCheck = 0;
const listeners = new Set<(v: VersionCheck) => void>();

/** 지금 알고 있는 필수 업데이트(없으면 null) — 로비가 열릴 때 본다 */
export const requiredUpdate = (): VersionCheck | null => required;
/** 필수 업데이트를 새로 알게 되면 부름(로비가 떠 있는 동안만 구독). 돌려준 함수로 구독 해제 */
export function onRequiredUpdate(cb: (v: VersionCheck) => void): () => void {
  listeners.add(cb);
  return () => listeners.delete(cb);
}
/** 확인 결과 기록(시작 화면 · 다시 열기 공용). 필수면 저장해 두고 알림 — 한 번 필수면 앱을 새로 켜기 전까지 풀지 않음 */
export function noteVersion(v: VersionCheck, now = Date.now()): void {
  lastCheck = now;
  if (v.status !== 'required' || required) return;
  required = v;
  for (const cb of [...listeners]) cb(v);
}
/** 다시 열었을 때: 마지막 확인에서 RESUME_CHECK_MS가 지났으면 다시 확인 */
export async function recheckOnResume(now = Date.now(), check: () => Promise<VersionCheck> = () => checkVersion()): Promise<void> {
  if (required || now - lastCheck < RESUME_CHECK_MS) return;
  lastCheck = now;
  noteVersion(await check(), now);
}
/** 테스트용 초기화 */
export function resetVersionWatch(): void {
  required = null;
  lastCheck = 0;
  listeners.clear();
}
