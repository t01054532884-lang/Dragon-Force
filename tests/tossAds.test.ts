import { describe, expect, it } from 'vitest';
import { tossAdGroupIds } from '../src/systems/Ads';

// 토스 보상형 광고 ID(관리자팀 결정 2026-12-02, 12-03 자리별로 나눔):
// 루비(보상 '루비' 100)·부활(보상 '부활' 1) 광고 그룹이 따로. 출시본은 ID가 없는 자리는 끔, 시험 ID는 개발 빌드·시험 플래그에서만
const T = 'ait-ad-test-rewarded-id';
describe('토스 광고 그룹 ID(자리별)', () => {
  it('자리마다 자기 ID', () => {
    expect(tossAdGroupIds({ VITE_TOSS_AD_REWARDED_RUBY: 'g-ruby', VITE_TOSS_AD_REWARDED_REVIVE: 'g-revive', VITE_TOSS_AD_REWARDED_REROLL: 'g-reroll' }, false)).toEqual({ ruby: 'g-ruby', revive: 'g-revive', reroll: 'g-reroll' });
  });
  it('하나만 있으면 그 자리만 켜짐(출시본)', () => {
    expect(tossAdGroupIds({ VITE_TOSS_AD_REWARDED_RUBY: 'g-ruby' }, false)).toEqual({ ruby: 'g-ruby', revive: '', reroll: '' });
    expect(tossAdGroupIds({ VITE_TOSS_AD_REWARDED_REVIVE: 'g-revive' }, false)).toEqual({ ruby: '', revive: 'g-revive', reroll: 'g-revive' });
  });
  it('예전 하나짜리 이름은 두 자리의 대체값', () => {
    expect(tossAdGroupIds({ VITE_TOSS_AD_REWARDED: 'g-old' }, false)).toEqual({ ruby: 'g-old', revive: 'g-old', reroll: 'g-old' });
    expect(tossAdGroupIds({ VITE_TOSS_AD_REWARDED: 'g-old', VITE_TOSS_AD_REWARDED_REVIVE: 'g-revive' }, false)).toEqual({ ruby: 'g-old', revive: 'g-revive', reroll: 'g-revive' });
  });
  it('출시용 빌드에 ID가 없으면 광고 끔(시험 ID로 대체하지 않음)', () => {
    expect(tossAdGroupIds({}, false)).toEqual({ ruby: '', revive: '', reroll: '' });
    expect(tossAdGroupIds({ VITE_TOSS_AD_TEST: '0' }, false)).toEqual({ ruby: '', revive: '', reroll: '' });
  });
  it('개발 빌드나 시험 플래그면 빈 자리는 시험 ID, 실제 ID가 있으면 실제 ID', () => {
    expect(tossAdGroupIds({}, true)).toEqual({ ruby: T, revive: T, reroll: T });
    expect(tossAdGroupIds({ VITE_TOSS_AD_TEST: '1' }, false)).toEqual({ ruby: T, revive: T, reroll: T });
    expect(tossAdGroupIds({ VITE_TOSS_AD_TEST: '1', VITE_TOSS_AD_REWARDED_RUBY: 'g-ruby' }, false)).toEqual({ ruby: 'g-ruby', revive: T, reroll: T });
  });
  it('스킬 새로고침(12/21): 전용 그룹이 있으면 그것, 비어 있으면 부활 그룹을 같이 씀', () => {
    const base = { VITE_TOSS_AD_REWARDED_RUBY: 'g-ruby', VITE_TOSS_AD_REWARDED_REVIVE: 'g-revive' };
    expect(tossAdGroupIds(base, false).reroll).toBe('g-revive');
    expect(tossAdGroupIds({ ...base, VITE_TOSS_AD_REWARDED_REROLL: '' }, false).reroll).toBe('g-revive');
    expect(tossAdGroupIds({ ...base, VITE_TOSS_AD_REWARDED_REROLL: 'g-reroll' }, false)).toEqual({ ruby: 'g-ruby', revive: 'g-revive', reroll: 'g-reroll' });
  });
});
