/**
 * 서버 배포가 있어야 팔 수 있는 상품(관리자팀 12/24 ch2-release).
 * 상품표 src/data/iap.ts를 서버 함수가 같이 쓰므로, 1.1.3 때 배포된 functions는 아래 두 상품을 모른다
 * → iapCheck가 'product'로 막고 RevenueCat 거래도 지급하지 않는다(docs/IAP_REGISTER.md).
 * 그래서 functions를 다시 배포하기 전에는 상점에서 카드를 숨기고, 배포한 뒤 version.json의 serverProducts에 id를 넣으면 보인다(새 빌드 없이).
 * 원격 값은 "보이기"만 할 수 있고, 서버가 모르면 어차피 결제 전에 막힌다(돈이 나가지 않음).
 */
export const NEEDS_SERVER_DEPLOY: readonly string[] = ['starter_commander_1', 'ad_skip_forever'];

let live: ReadonlySet<string> = new Set();

/** version.json { serverProducts: string[] } — 배포가 끝난 상품 id */
export function applyRemoteServerProducts(cfg: { serverProducts?: unknown } | null | undefined): void {
  const a = cfg?.serverProducts;
  live = new Set(Array.isArray(a) ? a.filter((x): x is string => typeof x === 'string') : []);
}

/** 상점에 보여도 되나(배포가 필요 없는 상품은 늘 true) */
export const productLive = (productId: string): boolean => !NEEDS_SERVER_DEPLOY.includes(productId) || live.has(productId);
