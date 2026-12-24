import { afterAll, describe, expect, it } from 'vitest';
import { getLang, registerDict, setLang, tr } from '../src/i18n';
import { LANG_DRAFT, langFromLocale, nextLang, pickableLangs } from '../src/i18n/langs';
import { EN } from '../src/i18n/en';
import { JA } from '../src/i18n/ja';

/** 일본어(2026-12-20 초안 → 2026-12-21 제작자 결정으로 공개): 언어 고르기·자동 선택에 나오고, 들어간 문장은 영어 사전 키와 맞고 한글이 없는지 */
const KO = /[가-힣]/;

afterAll(() => setLang('ko'));

describe('일본어 공개 — 언어 고르기·휴대폰 자동 선택', () => {
  it('초안 목록에 없고, 언어 고르기에 4개 언어', () => {
    expect(LANG_DRAFT.has('ja')).toBe(false);
    expect(pickableLangs()).toEqual(['ko', 'en', 'zh-TW', 'ja']);
    expect(nextLang('zh-TW')).toBe('ja');
    expect(nextLang('ja')).toBe('ko');
  });
  it('일본어 휴대폰은 일본어로 시작', () => {
    for (const l of ['ja', 'ja-JP', 'ja_JP', 'JA-jp']) expect(langFromLocale(l)).toBe('ja');
    // 다른 언어는 그대로
    expect(langFromLocale('ko-KR')).toBe('ko');
    expect(langFromLocale('zh-Hant-TW')).toBe('zh-TW');
    expect(langFromLocale('zh-CN')).toBe('en');
    expect(langFromLocale('en-US')).toBe('en');
  });
});

describe('ja 사전', () => {
  it('키는 모두 영어 사전에 있고, 한글 없음, 자리 {n} 같음', () => {
    for (const [k, v] of Object.entries(JA)) {
      expect(k in EN, k).toBe(true);
      expect(KO.test(v), k).toBe(false);
      const ph = (s: string) => (s.match(/\{\d+\}/g) ?? []).sort().join();
      expect(ph(v), k).toBe(ph(k));
    }
  });
  it('일본어 모드: 사전 문장은 일본어, 없는 문장은 영어, 숫자 단위는 일본어', () => {
    registerDict('ja', JA);
    setLang('ja');
    expect(getLang()).toBe('ja');
    expect(tr('드래곤 특공대')).toBe('ドラゴンスクワッド');
    expect(tr('레드 드래곤')).toBe('レッドドラゴン');
    expect(tr('3단계')).toBe('ステージ3');
    expect(tr('30초')).toBe('30秒');
    expect(tr('정말 팔까요?')).toBe(JA['정말 팔까요?']);
  });
  it('사전에 없는 문장은 영어로(2026-12-20: 모든 문장을 번역해서 한 문장을 뺀 사전으로 확인)', () => {
    const rest = { ...JA };
    delete rest['정말 팔까요?'];
    registerDict('ja', rest);
    setLang('ja');
    expect(tr('정말 팔까요?')).toBe(EN['정말 팔까요?']);
    registerDict('ja', JA);
  });
  it('영어 사전의 모든 문장에 일본어가 있음(1차 번역 완료, 원어민 검수 전)', () => {
    expect(Object.keys(EN).filter((k) => !(k in JA))).toEqual([]);
  });
});
