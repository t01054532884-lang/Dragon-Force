import { afterAll, describe, expect, it } from 'vitest';
import { getLang, langFromLocale, nextLang, registerDict, setLang, tr } from '../src/i18n';
import { nextLang as next2 } from '../src/i18n/langs';
import { EN } from '../src/i18n/en';
import { ZH_TW } from '../src/i18n/zh-TW';

/** 번체 중국어(2026-12-19): 사전이 영어와 같은 키를 갖고, 번체 모드에서 소스 문장에 한글이 남지 않는지 */
const KO = /[가-힣]/;

afterAll(() => setLang('ko'));

describe('휴대폰 언어 → 게임 언어', () => {
  it('번체 지역만 zh-TW, 간체·그 밖은 영어, 한국어는 한국어', () => {
    for (const l of ['zh-TW', 'zh-HK', 'zh-MO', 'zh-Hant', 'zh-Hant-TW', 'zh-Hant-HK', 'zh_TW']) expect(langFromLocale(l)).toBe('zh-TW');
    for (const l of ['zh', 'zh-CN', 'zh-Hans', 'zh-Hans-CN', 'zh-SG', 'en-US', 'vi-VN', 'fr', '', undefined]) expect(langFromLocale(l)).toBe('en');
    for (const l of ['ko', 'ko-KR']) expect(langFromLocale(l)).toBe('ko');
  });
  it('설정 버튼은 한국어 → English → 繁體中文 → 日本語 → 한국어', () => {
    expect([nextLang('ko'), nextLang('en'), nextLang('zh-TW'), nextLang('ja')]).toEqual(['en', 'zh-TW', 'ja', 'ko']);
    expect(next2).toBe(nextLang);
  });
});

describe('zh-TW 사전', () => {
  it('영어 사전과 같은 키, 한글 없음, 자리 {n} 같음', () => {
    expect(Object.keys(ZH_TW).sort()).toEqual(Object.keys(EN).sort());
    for (const [k, v] of Object.entries(ZH_TW)) {
      // 예외 하나: 토스 환불 메뉴 이름은 한국 토스 앱 표기 그대로(관리자팀 2026-12-20, 토스 빌드에서만 보임)
      expect(KO.test(v.replace(/「환불받기」/g, '')), k).toBe(false);
      const ph = (s: string) => (s.match(/\{\d+\}/g) ?? []).sort().join();
      expect(ph(v), k).toBe(ph(k));
    }
  });

  it('번체 모드에서 사전으로 바뀌고, 영어로 돌아가면 영어 사전', () => {
    registerDict('zh-TW', ZH_TW);
    setLang('zh-TW');
    expect(getLang()).toBe('zh-TW');
    expect(tr('드래곤')).toBe(ZH_TW['드래곤']);
    expect(tr('30초')).not.toMatch(KO);
    expect(tr('3단계')).toBe('第3關');
    setLang('en');
    expect(tr('드래곤')).toBe(EN['드래곤']);
  });
});
