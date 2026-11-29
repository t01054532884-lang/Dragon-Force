import { describe, expect, it } from 'vitest';
import { LOBBY_TUT_SKIP_KEY, lobbyTutorialDue, markTutorialDone, skipLobbyTutorial, TUT_STEPS, TUT_TEXT, TUTORIAL_KEY, tutorialDone, tutorialDue } from '../src/data/tutorial';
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
    // 로비 튜토리얼이 끝나기 전(1단계 미클리어·건너뛰기 전)에는 팝업 없음 — 전투 안내만 끝난 상태도 아직 튜토리얼 중
    expect(ndPopupDue({ ...base, tutorial: lobbyTutorialDue(fresh()) })).toBe(false);
    expect(ndPopupDue({ ...base, tutorial: lobbyTutorialDue(markTutorialDone(fresh())) })).toBe(false);
    expect(ndPopupDue({ ...base, tutorial: lobbyTutorialDue(skipLobbyTutorial(fresh())) })).toBe(true);
    expect(ndPopupDue({ ...base, tutorial: lobbyTutorialDue(veteran()) })).toBe(true);
    expect(tutorialDone(veteran())).toBe(true);
  });
});

describe('로비 튜토리얼(게임 시작만 강조)', () => {
  it('새 계정에 뜨고, 쉬움 1단계를 깨면 다시 안 뜬다', () => {
    expect(lobbyTutorialDue(fresh())).toBe(true);
    expect(lobbyTutorialDue(veteran())).toBe(false);
  });
  it('1단계를 못 깨고 돌아오면(전투 안내는 이미 봄) 다시 뜬다', () => {
    const afterFail = markTutorialDone(fresh());
    expect(lobbyTutorialDue(afterFail)).toBe(true);
    expect(tutorialDue(afterFail, 'easy', 1)).toBe(false); // 전투 안내는 건너뜀
  });
  it('건너뛰기: 로비 정상 + 전투 안내도 완료, 저장·불러오기(클라우드 포함 같은 저장 형식) 뒤에도 유지', () => {
    const s = mem();
    saveProgress(s, skipLobbyTutorial(fresh()));
    const p = loadProgress(s);
    expect(p.claimed).toEqual(expect.arrayContaining([LOBBY_TUT_SKIP_KEY, TUTORIAL_KEY]));
    expect(lobbyTutorialDue(p)).toBe(false);
    expect(tutorialDue(p, 'easy', 1)).toBe(false);
    expect(skipLobbyTutorial(p)).toBe(p);
  });
});
