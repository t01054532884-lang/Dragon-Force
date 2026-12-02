// 앱인토스 파트너 API 호출(mTLS) — toss-iap(2026-12-02)
// 문서: developers-apps-in-toss.toss.im/api/auth · /api/iap · /api/user-key · /documentation/integration/server-api
// - 모든 파트너 API는 콘솔에서 발급한 mTLS 클라이언트 인증서로 미니앱을 구분한다(인증서 CN).
// - 인증서·개인 키는 Firebase 비밀 값(TOSS_MTLS_CERT / TOSS_MTLS_KEY, PEM 글자 그대로)으로만 받는다. 저장소·로그에 남기지 않는다.
// - 업무 오류도 HTTP 200 + resultType 'FAIL'로 온다 → resultType을 먼저 본다.

import { request } from 'node:https';

export const TOSS_API_HOST = 'apps-in-toss-api.toss.im';

export class TossApiError extends Error {
  constructor(
    readonly code: string,
    message: string,
  ) {
    super(message);
  }
}

export interface MtlsCred {
  cert: string;
  key: string;
}

/** POST JSON(10초 제한). 성공이면 success 내용, 아니면 TossApiError */
export function tossPost<T>(cred: MtlsCred, path: string, body: unknown, headers: Record<string, string> = {}): Promise<T> {
  const payload = JSON.stringify(body);
  return new Promise<T>((resolve, reject) => {
    const req = request(
      {
        host: TOSS_API_HOST,
        port: 443,
        path,
        method: 'POST',
        cert: cred.cert,
        key: cred.key,
        timeout: 10_000,
        headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(payload), ...headers },
      },
      (res) => {
        const chunks: Buffer[] = [];
        res.on('data', (c: Buffer) => chunks.push(c));
        res.on('end', () => {
          let j: { resultType?: string; success?: T; error?: { errorCode?: string; reason?: string } } = {};
          try {
            j = JSON.parse(Buffer.concat(chunks).toString('utf8'));
          } catch {
            return reject(new TossApiError(`HTTP_${res.statusCode}`, '응답을 읽지 못했어요'));
          }
          if (j.resultType === 'SUCCESS' && j.success !== undefined) return resolve(j.success);
          reject(new TossApiError(String(j.error?.errorCode ?? j.resultType ?? `HTTP_${res.statusCode}`), String(j.error?.reason ?? '토스 API 오류')));
        });
      },
    );
    req.on('timeout', () => req.destroy(new TossApiError('TIMEOUT', '토스 API 응답 시간 초과')));
    req.on('error', (e) => reject(e instanceof TossApiError ? e : new TossApiError('NETWORK', String(e.message))));
    req.end(payload);
  });
}

/** 익명 사용자 인증 코드(User.createAnonymousKeyAuthCode, 5분·1회) → 익명 사용자 식별 키 */
export const exchangeAnonCode = (cred: MtlsCred, code: string) =>
  tossPost<{ anonKey: string }>(cred, '/api-partner/v1/apps-in-toss/users/anon-key/exchange', { code }).then((r) => r.anonKey);

/** 인앱결제 주문 상태. anonKey를 주면 x-anon-key 헤더 → 응답 purchaserMatched로 본인 주문인지 */
export const getOrderStatus = (cred: MtlsCred, orderId: string, anonKey?: string) =>
  tossPost<{ orderId: string; status: string; sku?: string; statusDeterminedAt?: string; reason?: string; purchaserMatched?: boolean }>(
    cred,
    '/api-partner/v1/apps-in-toss/order/get-order-status',
    { orderId },
    anonKey ? { 'x-anon-key': anonKey } : {},
  );
