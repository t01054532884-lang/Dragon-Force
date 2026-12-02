import { describe, expect, it } from 'vitest';
import { tossAdGroupId } from '../src/systems/Ads';

// 토스 보상형 광고 ID(관리자팀 결정 2026-12-02): 출시본은 실제 ID가 없으면 광고 끔, 시험 ID는 개발 빌드·시험 플래그에서만
describe('토스 광고 그룹 ID', () => {
  it('실제 ID가 있으면 그것', () => {
    expect(tossAdGroupId({ VITE_TOSS_AD_REWARDED: 'ait-real-1' }, false)).toBe('ait-real-1');
    expect(tossAdGroupId({ VITE_TOSS_AD_REWARDED: 'ait-real-1', VITE_TOSS_AD_TEST: '1' }, true)).toBe('ait-real-1');
  });
  it('출시용 빌드에 실제 ID가 없으면 광고 끔(시험 ID로 대체하지 않음)', () => {
    expect(tossAdGroupId({}, false)).toBe('');
    expect(tossAdGroupId({ VITE_TOSS_AD_TEST: '0' }, false)).toBe('');
  });
  it('개발 빌드나 시험 플래그일 때만 시험 ID', () => {
    expect(tossAdGroupId({}, true)).toBe('ait-ad-test-rewarded-id');
    expect(tossAdGroupId({ VITE_TOSS_AD_TEST: '1' }, false)).toBe('ait-ad-test-rewarded-id');
  });
});
