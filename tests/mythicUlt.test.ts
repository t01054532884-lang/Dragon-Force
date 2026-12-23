import { describe, expect, it } from 'vitest';
import { DRAGONS, type DragonId } from '../src/data/dragons';
import { ULT_RULES, ultCooldown, ultCooldownText, ultMult, ultSummary } from '../src/data/signature';
import { registerDict, setLang, tr } from '../src/i18n';
import { JA } from '../src/i18n/ja';
import { ZH_TW } from '../src/i18n/zh-TW';

registerDict('ja', JA);
registerDict('zh-TW', ZH_TW);

// 신화 필살기 기준(제작자 12/24): 재사용 90초 "1분 30초", 배율은 전설보다 위. 전설 · 다른 등급은 그대로
describe('신화 필살기 재사용 · 배율', () => {
  const withRarity = <T>(id: DragonId, r: 'mythic', fn: () => T): T => {
    const d = DRAGONS[id] as { rarity: string };
    const old = d.rarity;
    d.rarity = r;
    try { return fn(); } finally { d.rarity = old; }
  };

  it('신화 90초 · 전설 120초 · 나머지 150초', () => {
    expect(ULT_RULES.mythicCooldownMs).toBe(90_000);
    expect(ultCooldown('arcane')).toBe(120_000);
    expect(ultCooldown('red')).toBe(150_000);
    expect(withRarity('red', 'mythic', () => ultCooldown('red'))).toBe(90_000);
  });

  it('글: 신화 "1분 30초", 전설 "2분" · 나머지 "2.5분"은 그대로', () => {
    expect(withRarity('red', 'mythic', () => ultCooldownText('red'))).toBe('1분 30초');
    expect(ultCooldownText('arcane')).toBe('2분');
    expect(ultCooldownText('red')).toBe('2.5분');
    expect(withRarity('red', 'mythic', () => ultSummary('red'))).toContain('재사용 1분 30초');
  });

  it('4개 언어: "1분 30초"가 그대로 번역된다', () => {
    const s = withRarity('red', 'mythic', () => ultSummary('red'));
    for (const [l, want] of [['en', '1 min 30 s'], ['ja', '1分30秒'], ['zh-TW', '1分30秒']] as const) {
      setLang(l);
      const t = tr(s);
      expect(t, l).toContain(want);
      expect(/[가-힣]/.test(t), l).toBe(false);
    }
    setLang('ko');
  });

  it('배율: 신화가 전설보다 위', () => {
    expect(ULT_RULES.mult.mythic).toBeGreaterThan(ULT_RULES.mult.legendary);
    expect(withRarity('red', 'mythic', () => ultMult('red'))).toBe(ULT_RULES.mult.mythic);
  });
});
