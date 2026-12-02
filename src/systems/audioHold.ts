// 결제 창·광고가 떠 있는 동안 게임 소리 멈춤(toss-iap 2026-12-02, 앱인토스 게임 출시 체크리스트:
// "인앱 결제를 진행할 때 / 인앱 광고가 재생될 때 미니앱에서 재생 중인 음악은 일시 정지" · "광고 종료 후 음악 다시 재생").
// main.ts가 소리 장치(AudioContext) 멈춤·재개 함수를 넣어 준다(토스 빌드). 다른 빌드는 아무것도 안 함.

let suspendFn: () => void = () => {};
let resumeFn: () => void = () => {};
let holds = 0;

export function setAudioControl(suspend: () => void, resume: () => void): void {
  suspendFn = suspend;
  resumeFn = resume;
}

/** 지금 결제·광고 때문에 멈춰 둔 상태인지(앱 복귀 때 다시 켜지 않게) */
export const audioHeld = (): boolean => holds > 0;

/** 소리를 멈추고, 돌려받은 함수를 부르면(한 번만 효과) 다시 켠다. 여러 개가 겹치면 마지막 것이 풀릴 때 켠다 */
export function holdAudio(): () => void {
  if (holds++ === 0) suspendFn();
  let released = false;
  return () => {
    if (released) return;
    released = true;
    if (--holds === 0 && !(typeof document !== 'undefined' && document.hidden)) resumeFn();
  };
}
