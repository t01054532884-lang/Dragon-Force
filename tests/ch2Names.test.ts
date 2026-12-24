/**
 * 신화 강림 패스 이름 · 가격과 챕터 2 이름(2팀 ch2-names, 제작자 확정 12/24, docs/CH2_PASS.md 9절).
 * 상품 번호는 비워 둬 구매 버튼이 꺼진 상태, 4개 언어 사전에 새 이름이 다 있음.
 */
import { describe, expect, it } from 'vitest';
import { CH2_PASS, c2Sellable } from '../src/data/ch2Pass';
import { c2PassRubies, c2ValuePct, tossNearPrices } from '../src/data/ch2PassValue';
import { IAP_PRODUCTS } from '../src/data/iap';
import { EN } from '../src/i18n/en';
import { JA } from '../src/i18n/ja';
import { ZH_TW } from '../src/i18n/zh-TW';

describe('신화 강림 패스 가격 · 상품', () => {
  it('가격 11,000 · 49,000, 상품 번호는 비워 둠 → 상품표에 없고 구매 버튼 꺼짐', () => {
    expect(CH2_PASS.price).toEqual({ pass: 11_000, myth: 49_000 });
    expect(CH2_PASS.productId).toEqual({ pass: '', myth: '' });
    expect(c2Sellable('pass')).toBe(false);
    expect(c2Sellable('myth')).toBe(false);
    expect(IAP_PRODUCTS.some((p) => p.kind === 'c2pass')).toBe(false);
  });
  it('가치(%): 빈 보상 대체 뒤 기본값(깃발 · 성벽 장식 모두 루비) — 일반 680% · 신화 630%(ndValuePct와 같은 방식)', () => {
    expect(c2PassRubies('pass')).toBe(9_200);
    expect(c2ValuePct('pass')).toBe(680);
    expect(c2ValuePct('myth')).toBe(630);
  });
  it('토스 판매가 = 공급가(10원 단위) × 1.1: 11,000은 그대로, 49,000은 48,994 또는 49,005', () => {
    expect(tossNearPrices(11_000)).toEqual({ below: 11_000, above: 11_000 });
    expect(tossNearPrices(49_000)).toEqual({ below: 48_994, above: 49_005 });
  });
});

describe('4개 언어 이름', () => {
  const keys = ['신화 강림 패스', '영웅 패스', '신화 패스', '영웅 드래곤 1종 선택', '영웅 패스 보상 모두 포함 + 신화 드래곤', '챕터 2: 성벽 방어전', '챕터 2: 성벽 방어전  {0} {1}/{2}', '신화 강림 패스 보상'];
  it('영어 · 일본어 · 번체 사전에 모두 있음', () => {
    for (const d of [EN, JA, ZH_TW]) for (const k of keys) expect(d[k], k).toBeTruthy();
    expect(EN['신화 강림 패스']).toBe('Mythic Advent Pass');
    expect(JA['신화 강림 패스']).toBe('神話降臨パス');
    expect(ZH_TW['신화 강림 패스']).toBe('神話降臨通行證');
    // 상품 이름(제작자 12/24 ch2-pass-pts): 11,000원 영웅 패스 · 49,000원 신화 패스
    expect([EN['영웅 패스'], JA['영웅 패스'], ZH_TW['영웅 패스']]).toEqual(['Epic Pass', 'エピックパス', '史詩通行證']);
    expect([EN['신화 패스'], JA['신화 패스'], ZH_TW['신화 패스']]).toEqual(['Mythic Pass', '神話パス', '神話通行證']);
    expect(EN['챕터 2: 성벽 방어전']).toBe('Chapter 2: Defend the Wall');
    // 사전의 기존 챕터 표기 방식을 따름(일본어 チャプター2, 번체 第 2 章)
    expect(JA['챕터 2: 성벽 방어전'].startsWith(JA['챕터 2'])).toBe(true);
    expect(ZH_TW['챕터 2: 성벽 방어전'].startsWith(ZH_TW['챕터 2'])).toBe(true);
  });
});
