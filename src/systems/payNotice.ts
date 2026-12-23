import { tr } from '../i18n';

/** 결제 전 안내(상점·루비 충전·패스 화면 공통, 전자상거래법 청약철회 고지 — 법률 검토 전 초안, docs/legal/).
 * 2026-12-24 Purchases.ts에서 옮김(문구 · 숫자 · 기간 그대로). 플랫폼별로 시험할 수 있게 함수로 뺌 */
export function payNoticeFor(platform: string): string {
  return platform === 'toss'
    ? // 앱인토스(toss-iap): 결제는 토스 인앱결제, 환불은 iOS = Apple 고객센터 · Android = 토스 앱 '환불받기'(문서 guide/monetization/in-app-payment FAQ)
      "결제는 토스 인앱결제로 진행돼요\n환불: iPhone은 Apple 고객센터, Android는 토스 앱 '환불받기'\n" +
      '미성년자는 보호자 동의 후 구매해 주세요\n받은 유료 상품을 쓰지 않았다면 7일 안에\n청약철회를 요청할 수 있고, 쓰거나 연 상품은 철회가 제한돼요'
    : (platform === 'android' ? '결제·환불은 Google Play 정책을 따라요' : '결제·환불은 App Store 정책을 따라요') + '\n미성년자는 보호자 동의 후 구매해 주세요\n' +
      '받은 유료 상품을 쓰지 않았다면 7일 안에 청약철회를 요청할 수 있고,\n쓰거나 연 상품은 철회가 제한돼요\n유료 상품은 결제 서버 확인 뒤 지급돼요';
}

/** 결제 안내를 한 줄로 이어 보여 줄 때: 이미 승인된 줄별(또는 통째) 번역을 먼저 옮긴 뒤 줄바꿈을 띄어쓰기로.
 * 한국어 원문을 먼저 이어 붙이면 사전에 없는 문장이 되어 해외 화면에 한글이 남았음(12/24 번역 검사) */
export function payNoticeInline(notice: string): string {
  return tr(notice).replace(/\n/g, ' ');
}
