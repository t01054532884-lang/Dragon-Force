import { describe, expect, it } from 'vitest';
import { compactNum } from '../src/ui/compactNum';

// 위쪽 재화 칸(관리자팀 12/23): 100만부터 언어별로 줄여 적기, 버림
describe('재화 숫자 줄여 적기', () => {
  it('100만 미만은 쉼표 그대로', () => {
    expect(compactNum(999_999, 'ko')).toBe('999,999');
    expect(compactNum(0, 'en')).toBe('0');
  });
  it('한국어 · 일본어 · 번체: 만(万 · 萬) 소수 첫째, 1억부터 억', () => {
    expect(compactNum(9_999_999, 'ko')).toBe('999.9만');
    expect(compactNum(1_000_000, 'ko')).toBe('100만');
    expect(compactNum(1_234_567, 'ja')).toBe('123.4万');
    expect(compactNum(12_345_678, 'zh-TW')).toBe('1234.5萬');
    expect(compactNum(123_456_789, 'ko')).toBe('1.2억');
    expect(compactNum(123_456_789, 'ja')).toBe('1.2億');
  });
  it('영어: M(10M 미만은 둘째 자리) · B, 버림', () => {
    expect(compactNum(9_999_999, 'en')).toBe('9.99M');
    expect(compactNum(1_000_000, 'en')).toBe('1M');
    expect(compactNum(12_399_999, 'en')).toBe('12.3M');
    expect(compactNum(1_239_999_999, 'en')).toBe('1.23B');
  });
  it('가진 것보다 크게 보이지 않음(올림 없음)', () => {
    expect(compactNum(9_999_999, 'ko')).not.toBe('1000만');
  });
});
