/**
 * 앱인토스 프로모션(토스 포인트) 자리 — 관리자팀 승인 2026-12-03, docs/TOSS_GROWTH.md.
 * 게임 앱은 게임 결과와 상관없는 조건(튜토리얼 완료 등)만 가능. 점수·승패·등수·확률 보상은 금지(guide/marketing/promotion).
 * 코드가 비어 있으면 앱·서버 모두 아무것도 하지 않는다. 프로모션 승인 뒤 콘솔이 준 코드와 금액만 채운다.
 * 이 파일은 순수 데이터(서버 functions도 같이 씀).
 */
export interface PromoDef {
  /** 콘솔 프로모션 코드(승인 뒤 발번) */
  code: string;
  /** 지급 토스 포인트(원) */
  amount: number;
  /** 화면 안내 */
  label: string;
}

export type PromoId = 'tutorial';

export const TOSS_PROMO: Record<PromoId, PromoDef> = {
  // 조건: 쉬움 1단계 첫 클리어(= 전투 튜토리얼 완료). '튜토리얼 건너뛰기'는 해당 없음
  tutorial: { code: '', amount: 0, label: '튜토리얼 완료' },
};

export const promoReady = (d: PromoDef | undefined): d is PromoDef => !!d && !!d.code && d.amount > 0;
export const promoById = (code: string): PromoDef | undefined => Object.values(TOSS_PROMO).find((d) => d.code === code);

/** 서버 장부 문서 상태: claimed(지급 시도 중·결과 모름 → 다시 시도하지 않음) · done · retry(시스템 오류, 다시 시도 가능) · failed */
export type PromoStatus = 'claimed' | 'done' | 'retry' | 'failed';

/** 서버: 이 계정이 지금 지급을 시도해도 되나(같은 프로모션은 계정당 1번) */
export function promoMayGrant(existing: PromoStatus | undefined): boolean {
  return existing === undefined || existing === 'retry';
}

/** 앱 SDK 결과(grantPromotionRewardForGame) → 서버에 적을 상태 */
export function promoStatusOf(result: unknown): PromoStatus {
  if (result && typeof result === 'object' && 'key' in result) return 'done';
  if (result === 'ERROR') return 'retry';
  const code = result && typeof result === 'object' && 'errorCode' in result ? String((result as { errorCode: unknown }).errorCode) : '';
  if (code === '4110') return 'retry'; // 문서: 내부 시스템 오류 → 재지급 로직
  return 'failed'; // 4100·4109·4112·4114 등 또는 버전 낮음(undefined)
}
