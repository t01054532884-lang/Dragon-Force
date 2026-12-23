import { afterAll, describe, expect, it } from 'vitest';
import { registerDict, setLang, tr } from '../src/i18n';
import { EN } from '../src/i18n/en';
import { ZH_TW } from '../src/i18n/zh-TW';
import { JA } from '../src/i18n/ja';

/** 조합 문장(2026-12-21 일본어 공개 점검): 미션 제목 "[일일] 문장", 전용 스킬 "2분 30초마다, 성장 0/3"이 번체·일본어에서 한국어로 남던 것 */
const KO = /[가-힣]/;
afterAll(() => setLang('ko'));

const CASES = [
  '[일일] 30초 넘게 전투 1번 하기',
  '[일일] 연구소, 드래곤, 룬, 장비 중 아무거나 1번 강화',
  '[주간] 스테이지 1회 클리어',
  '2분 30초마다, 성장 0/3',
  '45초마다, 성장 2/3',
  '3분마다, 성장 1/3',
];

describe.each([
  ['en', EN],
  ['zh-TW', ZH_TW],
  ['ja', JA],
] as const)('%s 조합 문장', (lang, dict) => {
  it('한국어가 남지 않음', () => {
    registerDict(lang, dict);
    setLang(lang);
    for (const s of CASES) expect(tr(s), s).not.toMatch(KO);
  });
}, { timeout: 60_000 });

it('일본어 미션 제목·전용 스킬 모양', () => {
  registerDict('ja', JA);
  setLang('ja');
  expect(tr('[일일] 30초 넘게 전투 1번 하기')).toBe('[デイリー] 30秒以上の戦闘を1回行う');
  expect(tr('2분 30초마다, 성장 0/3')).toBe('2分30秒ごと、成長 0/3');
}, 60_000);
