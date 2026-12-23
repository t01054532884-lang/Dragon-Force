import { afterAll, describe, expect, it } from 'vitest';
import { hasDeep, LAB_DEEP_FROM, labTier } from '../src/ui/labTier';
import { registerDict, setLang, tr } from '../src/i18n';
import { JA } from '../src/i18n/ja';
import { ZH_TW } from '../src/i18n/zh-TW';

// 연구소 심화 연구(12/23): 공격·생명만 61~100 구간, 막대는 구간 기준, 비행·흡수는 60에서 최대. 새 문구는 세 언어 모두
describe('연구소 심화 연구 표시 구간', () => {
  it('공격·생명만 심화가 있음', () => {
    expect(['attack', 'hp', 'speed', 'pickup'].map((t) => hasDeep(t as 'attack'))).toEqual([true, true, false, false]);
    expect(LAB_DEEP_FROM).toBe(60);
  });
  it('59 기본(59/60) · 60 심화 시작(막대 0) · 61 · 100 가득', () => {
    expect(labTier('attack', 59)).toEqual({ deep: false, from: 0, to: 60, ratio: 59 / 60 });
    expect(labTier('attack', 60)).toEqual({ deep: true, from: 60, to: 100, ratio: 0 });
    expect(labTier('hp', 61).ratio).toBeCloseTo(1 / 40);
    expect(labTier('hp', 100).ratio).toBe(1);
  });
  it('비행·흡수는 60이 끝(막대 가득, 심화 아님)', () => {
    expect(labTier('speed', 60)).toEqual({ deep: false, from: 0, to: 60, ratio: 1 });
    expect(labTier('pickup', 30).ratio).toBe(0.5);
  });
});

afterAll(() => setLang('ko'));
describe('심화 연구 문구 번역', () => {
  registerDict('ja', JA);
  registerDict('zh-TW', ZH_TW);
  for (const l of ['en', 'ja', 'zh-TW'] as const) {
    it(l, () => {
      setLang(l);
      for (const s of ['심화 연구', '심화 연구 개방!', 'Lv.60 → 심화 연구', '공격력 강화 Lv.61~100 심화 연구가 열렸어요\n새 구간이라 비용이 다시 낮게 시작해요', '공격력 강화 · 생명력 강화 Lv.61~100 심화 연구가 열렸어요\n새 구간이라 비용이 다시 낮게 시작해요']) {
        expect(tr(s)).not.toMatch(/[가-힣]/);
      }
    });
  }
});
