/* 데스크톱 Chrome 측정용 앱인토스 SDK 흉내(개발 2팀, 2026-12-03).
 * TOSS_MOCK=1로 만든 측정 빌드에서만 vite.config가 '@apps-in-toss/web-framework'를 이 파일로 바꾼다(출시 빌드와 무관).
 * 진짜 SDK는 토스 앱 웹뷰 밖에서 예외를 던져 게임이 켜지지 않는다. 여기서는 토스 브리지처럼
 * 호출마다 값을 JSON으로 묶어(postMessage 흉내) 다음 틱에 끝내고, 호출 수·바이트를 센다 → 전투 중 브리지 통신량을 잰다.
 */
type Any = any; // eslint-disable-line @typescript-eslint/no-explicit-any

// 주소에 ?persist=1이면 토스 저장소를 브라우저 localStorage('tossmock:' 접두어)에 둠 → 새로고침 뒤 불러오기 시험. 기본은 메모리(측정마다 새 계정)
const PERSIST = typeof location !== 'undefined' && new URLSearchParams(location.search).get('persist') === '1';
const mem: { get(k: string): string | undefined; set(k: string, v: string): void; delete(k: string): void } = PERSIST
  ? {
      get: (k) => localStorage.getItem(`tossmock:${k}`) ?? undefined,
      set: (k, v) => localStorage.setItem(`tossmock:${k}`, v),
      delete: (k) => localStorage.removeItem(`tossmock:${k}`),
    }
  : new Map<string, string>();
export const stats = { set: 0, setBytes: 0, get: 0, calls: {} as Record<string, number>, setAt: [] as [number, string, number][] };
(window as Any).__tossMock = stats;

const bridge = <T>(name: string, payload: unknown, result: T): Promise<T> => {
  stats.calls[name] = (stats.calls[name] ?? 0) + 1;
  JSON.stringify({ type: name, payload }); // 브리지 직렬화 비용
  return new Promise((r) => setTimeout(() => r(result), 0));
};
const unsupported = <F extends (...a: Any[]) => Any>(f: F) => Object.assign(f, { isSupported: () => false });

export const Storage = {
  getItem(k: string) {
    stats.get++;
    return bridge('getItem', { k }, mem.get(k) ?? null);
  },
  setItem(k: string, v: string) {
    stats.set++;
    stats.setBytes += v.length;
    stats.setAt.push([Math.round(performance.now()), k, v.length]);
    mem.set(k, v);
    return bridge('setItem', { k, v }, undefined);
  },
  removeItem(k: string) {
    mem.delete(k);
    return bridge('removeItem', { k }, undefined);
  },
};
export const SafeArea = { get: () => ({ top: 47, bottom: 34, left: 0, right: 0 }), subscribe: () => () => {} };
export const Screen = { setOrientation: unsupported(async () => {}), close: async () => {} };
export const graniteEvent = { addEventListener: () => () => {} };
// 앱 진입 스킴 주소(바로 가기 링크, src/platform/toss.ts startUrl) — 흉내 빌드는 늘 빈 값
export const Environment = { initialURL: '' };
export const getSchemeUri = () => '';
export const User = {
  getAnonymousKey: unsupported(async () => ({})),
  createAnonymousKeyAuthCode: async (): Promise<{ code: string }> => {
    throw new Error('mock: no toss user');
  },
};
// 1.1.3 토스 로그인(tossLogin.ts): 측정 빌드에서는 로그인 창을 띄우지 않음(취소로 처리) — 없으면 TOSS_MOCK 빌드가 MISSING_EXPORT로 멈췄음(2팀 ch2-size 12/24)
export const TossAuth = {
  login: async (): Promise<{ authorizationCode: string; referrer: string }> => {
    throw new Error('mock: no toss login');
  },
  isIntegrated: { isSupported: () => false },
};
export const IAP = {
  getProductItemList: async () => ({ products: [] }),
  getPendingOrders: async () => ({ orders: [] }),
  completeProductGrant: async () => true,
  createOneTimePurchaseOrder: () => () => {},
};
export const isMinVersionSupported = () => true;
export const openGameCenterLeaderboard = async () => {};
export const submitGameCenterLeaderBoardScore = (p: unknown) => bridge('submitScore', p, { statusCode: 'SUCCESS' });
export const Review = { request: unsupported(async () => {}) };
export const getTossShareLink = async () => 'https://toss.im/mock';
export const share = async () => {};
export const grantPromotionRewardForGame = async () => null;
// 광고 시험(2026-12-03): 주소 ?ad=off(기본, 미지원) | ok(불러옴·보상) | loadfail(불러오기 실패) | showfail(보여 주기 실패) | throw(호출 자체가 예외)
const AD = typeof location !== 'undefined' ? (new URLSearchParams(location.search).get('ad') ?? 'off') : 'off';
export const adLog: string[] = [];
(window as Any).__adLog = adLog;
type AdArgs = { options: { adGroupId: string }; onEvent: (e: { type: string }) => void; onError: (e: unknown) => void };
export const loadFullScreenAd = Object.assign(
  (a: AdArgs) => {
    adLog.push(`load ${a.options.adGroupId}`);
    if (AD === 'throw') throw new Error('mock: load throws');
    setTimeout(() => (AD === 'loadfail' ? a.onError(new Error('mock: no fill')) : a.onEvent({ type: 'loaded' })), 300);
    return () => {};
  },
  { isSupported: () => AD !== 'off' },
);
export const showFullScreenAd = Object.assign(
  (a: AdArgs) => {
    adLog.push(`show ${a.options.adGroupId}`);
    setTimeout(() => {
      if (AD === 'showfail') return a.onEvent({ type: 'failedToShow' });
      a.onEvent({ type: 'userEarnedReward' });
      a.onEvent({ type: 'dismissed' });
    }, 500);
    return () => {};
  },
  { isSupported: () => AD !== 'off' },
);
