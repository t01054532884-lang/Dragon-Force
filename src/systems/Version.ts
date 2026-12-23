import { PLATFORM, store, type PlatformId } from '../platform';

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
 * - 판매를 내린 나라(1.2.0, 관리자팀 12/24 (나)): minExcept: ["TW", …](ISO 두 글자)에 든 스토어 나라는 '필수' 대신 '새 버전 있음'.
 *   minExcept가 있는데 스토어 나라를 못 읽으면(RevenueCat 준비 전 · 실패) 막지 않는 쪽. 1.1.3 이하 앱은 이 칸을 모르니 그동안은 min을 올리지 않는 규칙(가)을 같이 지킨다.
 * - 막는 창의 빠져나갈 길((다)): 문의 메일 + "나중에"(하루 1번, 그 실행만). version.json hard: true면 "나중에" 없음(보안 · 결함으로 꼭 막을 때)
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

export type VersionCheck = { status: 'ok' | 'optional' | 'required'; latest: string; notice: string; hard?: boolean };
type VersionInfo = { latest?: unknown; min?: unknown; notice?: unknown; notices?: unknown; minExcept?: unknown; hard?: unknown };

/** 스토어 나라 코드 → ISO 두 글자(App Store는 세 글자 'TWN'을 줌). 모르는 세 글자는 그대로 */
const A3: Record<string, string> = { KOR: 'KR', USA: 'US', JPN: 'JP', TWN: 'TW', HKG: 'HK', MAC: 'MO', CHN: 'CN', BRA: 'BR', VNM: 'VN', GBR: 'GB', CAN: 'CA', AUS: 'AU', SGP: 'SG', THA: 'TH', IDN: 'ID', PHL: 'PH', MYS: 'MY', IND: 'IN', DEU: 'DE', FRA: 'FR' };
export const normalizeCountry = (c: string | null | undefined): string | null => {
  const u = typeof c === 'string' ? c.trim().toUpperCase() : '';
  return u ? (A3[u] ?? u) : null;
};
const exceptList = (info: VersionInfo): string[] =>
  Array.isArray(info.minExcept) ? info.minExcept.map((x) => normalizeCountry(typeof x === 'string' ? x : null)).filter((x): x is string => !!x) : [];
/** 필수를 '새 버전 있음'으로 낮추나: minExcept에 든 나라 · minExcept가 있는데 나라를 모름 */
export function exemptFromMin(info: VersionInfo, country: string | null | undefined): boolean {
  const list = exceptList(info);
  if (!list.length) return false;
  const c = normalizeCountry(country);
  return c === null || list.includes(c);
}

/** version.json 전체에서 이 플랫폼 칸 고르기(없으면 null = 확인 안 함) */
export function versionInfoFor(pf: PlatformId, json: unknown): VersionInfo | null {
  if (!json || typeof json !== 'object') return null;
  const j = json as Record<string, unknown>;
  if (pf === 'ios') return j as VersionInfo;
  if (pf === 'android') return j.android && typeof j.android === 'object' ? (j.android as VersionInfo) : null;
  return null;
}

export function judgeVersion(current: string, info: VersionInfo, lang = 'ko', country?: string | null): VersionCheck {
  const latest = typeof info.latest === 'string' ? info.latest : current;
  const min = typeof info.min === 'string' ? info.min : '0.0.0';
  const byLang = info.notices && typeof info.notices === 'object' ? (info.notices as Record<string, unknown>)[lang] : undefined;
  const notice = typeof byLang === 'string' ? byLang : lang === 'ko' && typeof info.notice === 'string' ? info.notice : '';
  if (compareVersions(current, min) < 0) return exemptFromMin(info, country) ? { status: 'optional', latest, notice } : { status: 'required', latest, notice, hard: info.hard === true };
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
    if (!info) return none;
    return judgeVersion(APP_VERSION, info, lang, exceptList(info).length ? await readStoreCountry() : undefined);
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
  if (v.status !== 'required' || required || deferredRun) return;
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
  countryReader = null;
  deferredRun = false;
}

// ───────── 스토어 나라 · "나중에"(1.2.0, 관리자팀 12/24) ─────────
let countryReader: (() => Promise<string | null>) | null = null;
/** 결제 창구(iosPurchases: RevenueCat getStorefront)가 준비되면 등록 */
export function setStoreCountryReader(f: (() => Promise<string | null>) | null): void {
  countryReader = f;
}
/** 스토어 나라(1.5초 안에 못 읽으면 null) */
export async function readStoreCountry(ms = 1500): Promise<string | null> {
  if (!countryReader) return null;
  try {
    return await Promise.race([countryReader(), new Promise<null>((r) => setTimeout(() => r(null), ms))]);
  } catch {
    return null;
  }
}
/** 막는 창의 문의 메일(개인정보처리방침 · 약관과 같은 주소) */
export const SUPPORT_MAIL = 'dragonforce.help@gmail.com';
export const LATER_KEY = 'dragon-force:update-later';
export const LATER_GAP_MS = 24 * 3_600_000;
/** 필수 창에서 "나중에"를 보일까: hard가 아니고 지난 "나중에"에서 하루가 지남 */
export function canDeferRequired(v: VersionCheck, now = Date.now(), last: number = Number(store.getItem(LATER_KEY) ?? 0) || 0): boolean {
  return v.status === 'required' && !v.hard && now - last >= LATER_GAP_MS;
}
/** "나중에": 시각을 적고 이 실행에서는 막지 않음(다음에 켜면 다시 확인) */
export function deferRequired(now = Date.now()): void {
  store.setItem(LATER_KEY, String(now));
  required = null;
  deferredRun = true;
}
let deferredRun = false;
/** 이 실행에서 "나중에"를 눌렀나(다시 열기 확인이 또 막지 않게) */
export const deferredThisRun = (): boolean => deferredRun;
