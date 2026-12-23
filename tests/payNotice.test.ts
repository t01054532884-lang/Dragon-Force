import { afterAll, describe, expect, it } from 'vitest';
import { registerDict, setLang, type Lang } from '../src/i18n';
import { ZH_TW } from '../src/i18n/zh-TW';
import { JA } from '../src/i18n/ja';
import { payNoticeFor, payNoticeInline } from '../src/systems/payNotice';

/**
 * 결제 안내(PAY_NOTICE)를 한 줄로 잇는 화면(패스 4곳 · 스킨) — 관리자팀 12/24.
 * 예전에는 한국어 원문을 먼저 이어 붙여 사전에 없는 문장이 되어 해외 화면에 한글이 남았다.
 * 이제는 승인된 번역을 먼저 옮긴 뒤 잇는다(payNoticeInline). 원문 · 번역 문장은 바꾸지 않는다.
 */
registerDict('zh-TW', ZH_TW);
registerDict('ja', JA);
afterAll(() => setLang('ko'));
const KO = /[가-힣]/;
const PLATFORMS = ['android', 'toss', 'ios'] as const;

describe('결제 안내 한 줄: 플랫폼 3 × 언어 4', () => {
  for (const pf of PLATFORMS) {
    it(`${pf} · ko는 원문 그대로(줄바꿈만 띄어쓰기)`, () => {
      setLang('ko');
      const n = payNoticeFor(pf);
      expect(payNoticeInline(n)).toBe(n.replace(/\n/g, ' '));
    });
    for (const lang of ['en', 'ja', 'zh-TW'] as Lang[])
      it(`${pf} · ${lang}에 한글이 남지 않음`, () => {
        setLang(lang);
        const o = payNoticeInline(payNoticeFor(pf));
        // 토스 앱의 실제 단추 이름 '환불받기'(한국 전용 앱)는 승인된 번역에서도 그대로 둔 고유 이름
        expect(o.replace(/[「'‘]환불받기[」'’]/g, ''), o).not.toMatch(KO);
        expect(o).not.toContain('\n');
        // 숫자(7일)가 빠지지 않음
        expect(o).toMatch(/7/);
      });
  }
  it('원문은 플랫폼마다 그대로(문구 고정)', () => {
    expect(payNoticeFor('android').split('\n')[0]).toBe('결제·환불은 Google Play 정책을 따라요');
    expect(payNoticeFor('ios').split('\n')[0]).toBe('결제·환불은 App Store 정책을 따라요');
    expect(payNoticeFor('web')).toBe(payNoticeFor('ios'));
    expect(payNoticeFor('toss').split('\n')[0]).toBe('결제는 토스 인앱결제로 진행돼요');
  });
});
