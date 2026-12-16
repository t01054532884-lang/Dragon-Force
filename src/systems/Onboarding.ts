import { store } from '../platform';
import { SAVE_KEY } from './Progress';

// 1.1.3 첫 실행(기획서 3장, 개발 2팀): 처음 설치한 사람만 언어 고르기 → 로그인 화면 → 튜토리얼·로비.
// - iOS: 언어 → "Apple로 계속하기" / "게스트로 시작하기"
// - 웹·안드로이드: 언어만(Apple 로그인이 없는 플랫폼 — 로그인 화면 없이 바로 시작)
// - 토스: 언어 없음(한국어 고정) → "바로 시작하기" / "토스로 로그인하고 시작하기"(콘솔 확인 전에는 꺼 둠)
// 이미 하던 사람(진행 저장이 있음)은 지금처럼 바로 로비. 언어를 바꾸면 다시 불러오므로(글자 번역이 시작 때 정해짐) 단계를 저장해 둔다.

export const ONBOARD_KEY = 'dragon-force:onboard';
export type OnboardStep = 'lang' | 'login' | null;
type Plat = 'ios' | 'android' | 'web' | 'toss';

/** 저장된 표시('' = 처음, 'lang' = 언어 고름, 'done' = 끝)와 진행 저장 유무로 지금 보일 단계 */
export function onboardStep(platform: Plat, hasSave: boolean, mark: string): OnboardStep {
  if (mark === 'done') return null;
  if (mark === '' && hasSave) return null; // 업데이트로 들어온 기존 유저
  if (platform === 'toss') return 'login';
  if (mark === '') return 'lang';
  return platform === 'ios' ? 'login' : null;
}

let step: OnboardStep = null;

/** 시작 때 한 번(저장을 읽은 직후, 다른 것이 저장을 만들기 전). 기존 유저는 바로 'done'으로 적어 다시 묻지 않음 */
export function initOnboarding(platform: Plat): void {
  const mark = store.getItem(ONBOARD_KEY) ?? '';
  step = onboardStep(platform, !!store.getItem(SAVE_KEY), mark);
  if (!step && mark !== 'done') store.setItem(ONBOARD_KEY, 'done');
}

export const pendingOnboard = (): OnboardStep => step;

/** 언어를 골랐음(다시 불러온 뒤 로그인 단계로) */
export function markLangChosen(): void {
  store.setItem(ONBOARD_KEY, 'lang');
}

/** 첫 실행 끝 */
export function finishOnboarding(): void {
  step = null;
  store.setItem(ONBOARD_KEY, 'done');
}
