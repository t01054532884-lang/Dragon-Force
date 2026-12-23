import { describe, expect, it } from 'vitest';
import { chanceNotice, jpDisclosureUrl, shopLegalNotice, titleLegalLines, TW_CHANCE_NOTICE, TW_RATING, JP_DISCLOSURE_URL } from '../src/data/regionNotice';
import { readFileSync } from 'node:fs';

// 관리자팀 12/24 ch2-global: 대만 확률형 상품 문구는 법령 원문 그대로(應記載事項 第六點 第四款)
describe('나라별 법정 안내 자리', () => {
  it('대만 확률 문구는 원문 한 글자도 다르지 않음', () => {
    expect(TW_CHANCE_NOTICE).toBe('此為機會中獎商品，消費者購買或參與活動不代表即可獲得特定商品');
  });
  it('번체 화면에서만 보이고 다른 언어는 빈 값', () => {
    expect(chanceNotice('zh-TW')).toBe(TW_CHANCE_NOTICE);
    for (const l of ['ko', 'en', 'ja'] as const) {
      expect(chanceNotice(l)).toBe('');
      expect(shopLegalNotice(l)).toBe('');
      expect(titleLegalLines(l)).toEqual([]);
    }
    // 1.2.0(관리자팀 12/24): 원문 확인 전 미성년자 · 이용 시간 안내는 번체에서도 숨김(대만 첫 출시 제외, 홍콩 · 마카오도 번체)
    expect(shopLegalNotice('zh-TW')).toBe('');
  });
  it('대만 등급은 제작자 결정 전이라 비어 있고 타이틀에 안 나옴', () => {
    expect(TW_RATING).toBe('');
    expect(titleLegalLines('zh-TW')).toEqual([]); // 1.2.0: 확률 문장만 보임
  });
  it('일본 표기 페이지 주소는 비어 있어 단추가 안 보임', () => {
    expect(JP_DISCLOSURE_URL).toBe('');
    expect(jpDisclosureUrl('ja')).toBe('');
  });
  it('유료 확률 상품 화면마다 문구 · 확률 보기가 연결돼 있음', () => {
    const shop = readFileSync('src/scenes/ShopScene.ts', 'utf8');
    expect(shop.match(/chanceNotice\(/g)?.length).toBeGreaterThanOrEqual(2); // 확률 창 맨 위 + 상자 단추 근처
    expect(shop.match(/this\.showRates\(\)/g)?.length).toBeGreaterThanOrEqual(3); // 드래곤 배너 · 장비/룬 카드 아래 · 맨 아래
    expect(readFileSync('src/scenes/SkinScene.ts', 'utf8')).toContain('chanceNotice(getLang())');
    expect(readFileSync('src/scenes/EventScene.ts', 'utf8')).toContain('chanceNotice(getLang())');
  });
});
