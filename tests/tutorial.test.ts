import { describe, expect, it } from 'vitest';
import { markTutorialDone, TUT_STEPS, TUT_TEXT, TUTORIAL_KEY, tutorialDone, tutorialDue } from '../src/data/tutorial';
import { ndPopupDue, ND_PASS } from '../src/data/ndPass';
import { defaultProgress, loadProgress, saveProgress, type Store } from '../src/systems/Progress';

// 1.0.5 첫 전투 튜토리얼(제작자 요청 11/30)
const mem = (): Store => {
  const data = new Map<string, string>();
  return { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => void data.set(k, v) };
};
const fresh = () => defaultProgress();
const veteran = () => {
  const p = defaultProgress();
  return { ...p, difficulty: { ...p.difficulty, easy: { ...p.difficulty.easy, cleared: [1, 2, 3] } } };
};

describe('첫 전투 튜토리얼', () => {
  it('6단계: 이동·자동 공격·보석·카드·경고·아이템, 문구가 모두 있다', () => {
    expect(TUT_STEPS).toEqual(['move', 'attack', 'gem', 'card', 'warn', 'item']);
    for (const s of TUT_STEPS) expect(TUT_TEXT[s].length).toBeGreaterThan(5);
  });
  it('첫 실행: 쉬움 1단계에서만 뜬다(다른 단계·어려움은 안 뜸)', () => {
    expect(tutorialDue(fresh(), 'easy', 1)).toBe(true);
    expect(tutorialDue(fresh(), 'easy', 2)).toBe(false);
    expect(tutorialDue(fresh(), 'hard', 1)).toBe(false);
    expect(tutorialDue(fresh(), 'extreme', 1)).toBe(false);
  });
  it('건너뛰기(완료 기록) 뒤 다시 실행해도 안 뜬다 — 계정 저장에 남음', () => {
    const s = mem();
    saveProgress(s, markTutorialDone(fresh()));
    const again = loadProgress(s);
    expect(again.claimed).toContain(TUTORIAL_KEY);
    expect(tutorialDue(again, 'easy', 1)).toBe(false);
    // 같은 기록을 두 번 넣지 않음
    expect(markTutorialDone(again)).toBe(again);
  });
  it('기존 이용자(쉬움 1단계를 이미 깬 계정)에게는 안 뜬다', () => {
    expect(tutorialDone(veteran())).toBe(true);
    expect(tutorialDue(veteran(), 'easy', 1)).toBe(false);
  });
  it('신규 패스 로비 팝업은 튜토리얼을 마치기 전에는 안 뜬다', () => {
    const base = { now: ND_PASS.start + 86_400_000, purchased: false, payments: true, hideUntil: 0, shownThisRun: false };
    expect(ndPopupDue({ ...base, tutorial: !tutorialDone(fresh()) })).toBe(false);
    expect(ndPopupDue({ ...base, tutorial: !tutorialDone(markTutorialDone(fresh())) })).toBe(true);
    expect(ndPopupDue({ ...base, tutorial: !tutorialDone(veteran()) })).toBe(true);
  });
});
