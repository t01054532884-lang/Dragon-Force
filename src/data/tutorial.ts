/**
 * 1.0.5 첫 전투 튜토리얼(제작자 요청 11/30): 쉬움 1단계를 처음 할 때만, 짧은 안내 6단계(도형·문구만, 새 그림 없음).
 * 안내가 뜨는 동안 전투는 멈춘다(mode 'tut'). "건너뛰기"를 누르거나 판이 끝나면 완료로 기록(계정 저장 claimed).
 * 기존 이용자(쉬움 1단계를 이미 깬 계정)에게는 띄우지 않는다.
 */
export const TUTORIAL_KEY = 'tut-battle-1';
export type TutStep = 'move' | 'attack' | 'gem' | 'card' | 'warn' | 'item';
/** 순서: 시작하자마자 이동·자동 공격 → 첫 보석 → 첫 레벨업 카드 → 첫 엘리트 경고 → 첫 아이템(안 나오면 90초에) */
export const TUT_STEPS: TutStep[] = ['move', 'attack', 'gem', 'card', 'warn', 'item'];
export const TUT_TEXT: Record<TutStep, string> = {
  move: '화면을 드래그해서 드래곤을 움직여요',
  attack: '공격은 가까운 적에게 자동으로 나가요',
  gem: '쓰러진 적이 남긴 보석을 주우면 경험치가 올라요',
  card: '카드 3장 중 하나를 골라요 · 같은 표시끼리 모으면 조합 보너스',
  warn: '경고가 뜨면 엘리트·보스가 와요 · 빨간 범위는 피하세요',
  item: '물약은 체력 회복 · 자석은 보석을 한꺼번에 모아요',
};
/** 아이템 안내가 이 시각(ms)까지 안 나오면 아이템 없이 띄운다 */
export const TUT_ITEM_FALLBACK_MS = 90_000;

interface TutProgress { claimed: string[]; difficulty: { easy: { cleared: number[] } } }
export const tutorialDone = (p: TutProgress): boolean => p.claimed.includes(TUTORIAL_KEY) || p.difficulty.easy.cleared.includes(1);
export const tutorialDue = (p: TutProgress, difficulty: string, stageId: number): boolean => difficulty === 'easy' && stageId === 1 && !tutorialDone(p);
export const markTutorialDone = <T extends TutProgress>(p: T): T => (p.claimed.includes(TUTORIAL_KEY) ? p : { ...p, claimed: [...p.claimed, TUTORIAL_KEY] });
