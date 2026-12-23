import type { Lang } from '../i18n/langs';

/**
 * 위쪽 재화 칸 숫자 줄여 적기(관리자팀 12/23: 연구소 100까지 골드를 많이 모으면 9,999,999가 "+" 버튼과 겹침).
 * 100만 미만은 지금처럼 쉼표(999,999). 100만부터 언어별 단위로 소수 첫째 자리까지, **버림**(가진 것보다 많아 보이지 않게).
 * - 한국어 만 · 억, 일본어 万 · 億, 번체 중국어 萬 · 億 → 999.9만 / 1.2억
 * - 영어 M · B → 9.99M(10M 미만은 둘째 자리) / 12.3M / 1.23B
 */
export const COMPACT_FROM = 1_000_000;

const floorTo = (v: number, d: number): string => {
  const k = 10 ** d;
  const s = (Math.floor(v * k + 1e-9) / k).toFixed(d);
  return s.includes('.') ? s.replace(/\.?0+$/, '') : s;
};

const CJK_UNIT: Record<'ko' | 'ja' | 'zh-TW', [string, string]> = { ko: ['만', '억'], ja: ['万', '億'], 'zh-TW': ['萬', '億'] };

export function compactNum(v: number, lang: Lang): string {
  if (!Number.isFinite(v) || Math.abs(v) < COMPACT_FROM) return Math.trunc(v).toLocaleString('en-US');
  if (lang === 'en') {
    if (v >= 1e9) return `${floorTo(v / 1e9, 2)}B`;
    return `${floorTo(v / 1e6, v < 1e7 ? 2 : 1)}M`;
  }
  const [man, eok] = CJK_UNIT[lang as 'ko'] ?? CJK_UNIT.ko;
  if (v >= 1e8) return `${floorTo(v / 1e8, 1)}${eok}`;
  return `${floorTo(v / 1e4, 1)}${man}`;
}
