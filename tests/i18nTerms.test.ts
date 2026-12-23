import { describe, expect, it } from 'vitest';
import { EN } from '../src/i18n/en';
import { JA } from '../src/i18n/ja';
import { ZH_TW } from '../src/i18n/zh-TW';

/**
 * 용어 통일 검사(기획팀 번역 검토 12/24 규칙 R1~R16). 한 화면에 두 말이 다시 섞이지 않게 금지 낱말을 막는다.
 * allow: 이미 승인된 고유 이름(적 이름 등)이라 일반 용어 규칙에서 빼는 키.
 */
type Rule = { id: string; dict: Record<string, string>; ban: RegExp; keys?: RegExp; allow?: string[]; use: string };
const RULES: Rule[] = [
  { id: 'R1 엘리트', dict: ZH_TW, ban: /菁英/, use: '精英' },
  { id: 'R2 보스', dict: ZH_TW, ban: /首領|頭目/, allow: ['회색갈기 우두머리'], use: '魔王 · 中魔王' },
  { id: 'R3 드래곤(일반 명사)', dict: ZH_TW, ban: /飛龍|條龍|(?<![\u4e00-\u9fff])龍(?![\u4e00-\u9fff])|這隻龍|的龍(?![\u4e00-\u9fff])|要進化的龍|拖曳龍|需要龍/, use: '巨龍' },
  { id: 'R4 영웅 등급', dict: ZH_TW, ban: /英雄/, keys: /영웅 (이하|드래곤 정수)|^영웅$|에픽/, use: '史詩' },
  { id: 'R5 편대', dict: ZH_TW, ban: /小隊/, use: '編隊' },
  { id: 'R7 새로고침', dict: ZH_TW, ban: /重新整理/, keys: /새로고침/, use: '刷新' },
  { id: 'R8 회복', dict: ZH_TW, ban: /恢復(?!購買)/, keys: /회복/, use: '回復' },
  { id: 'R9 등급(ja)', dict: JA, ban: /ノーマル|伝説/, use: 'コモン · レジェンド' },
  { id: 'R10 보장(ja)', dict: JA, ban: /天井/, use: '保証' },
  { id: 'R11 새로고침(ja)', dict: JA, ban: /リロール|1回ごとの/, use: '引き直し · 1プレイ' },
  { id: 'R12 편대(ja)', dict: JA, ban: /編隊/, use: '編成' },
  { id: 'R13 방어선(en)', dict: EN, ban: /[Dd]efense [Ll]ine/, use: 'Wall' },
  { id: 'R14 편대(en)', dict: EN, ban: /\bFormation\b|\bTeam\b/, keys: /편대|출전/, use: 'Squad · Deployed' },
  { id: 'R15 일반 몹(en)', dict: EN, ban: /[Nn]ormal mobs?/, use: 'Regular monsters' },
];

describe('용어 통일(금지 낱말)', () => {
  for (const r of RULES)
    it(`${r.id} → ${r.use}`, () => {
      const bad = Object.entries(r.dict)
        .filter(([k, v]) => r.ban.test(v) && (!r.keys || r.keys.test(k)) && !r.allow?.includes(k))
        .map(([k, v]) => `${k} => ${v}`);
      expect(bad).toEqual([]);
    });
  it('R16 한국어 원문 키에 "에픽"이 없음(→ 영웅)', () => {
    for (const d of [EN, JA, ZH_TW]) expect(Object.keys(d).filter((k) => k.includes('에픽'))).toEqual([]);
  });
  it('R6 번체 챕터 2 카드 설명: 반각 쉼표 · 괄호 없음(숫자 사이 쉼표는 허용)', () => {
    const bad = Object.entries(ZH_TW)
      .filter(([k, v]) => /[\u4e00-\u9fff]/.test(v) && /(?<!\d),|,(?!\d)|[()]/.test(v) && !/결제|환불|구매|확률|보장|청약|^  카드:/.test(k)) // 결제 · 확률 줄은 용어만 맞춤(부호는 그대로)
      .map(([k, v]) => `${k} => ${v}`);
    expect(bad).toEqual([]);
  });
});
