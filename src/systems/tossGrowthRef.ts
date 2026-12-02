// 토스 노출 개선 모듈(tossGrowth.ts) 손잡이 — 토스 빌드에서만 main.ts가 게임 시작 전에 채운다.
// 다른 빌드에는 SDK 묶음을 넣지 않으려고 장면은 이 손잡이만 본다(없으면 랭킹·공유 버튼을 그리지 않음).
export type TossGrowth = typeof import('./tossGrowth');
export let tossGrowth: TossGrowth | null = null;
export const setTossGrowth = (m: TossGrowth): void => {
  tossGrowth = m;
};
