/**
 * 프레임 상한 시간 계산(1.0.7 버그 수정, 관리자팀 12/3 "60Hz에서 1.47배 빠름").
 *
 * Phaser 4.2.1 TimeStep.stepLimitFPS는 상한(fps.limit)을 넘긴 프레임에 쌓인 시간 전체를 넘긴 뒤
 * 남은 시간(delta % 상한 간격)을 다시 쌓아 둔다 → 남은 시간이 두 번 세어져 게임 시간이 실제보다 빨리 흐름.
 * limit 62 기준: 60Hz 1.50배 · 90Hz 1.35배 · 120Hz 1.26배 · 30fps 1.20배(1.0.3~1.0.6 출시본 전부).
 *
 * 고친 방식: 넘긴 시간만큼 정확히 비운다(남은 시간 0). 화면 한 번 더 기다리면 상한보다 늦어지는 경우
 * (쌓인 시간 + 이번 화면 간격의 절반 ≥ 상한 간격)는 지금 그린다 → 60Hz=60번, 120Hz=60번, 144Hz=72번, 90Hz=90번.
 */
export interface LimitState { acc: number }

/** 이번 화면에서 게임을 한 번 돌릴지와 넘길 시간(ms). 돌리지 않으면 0 */
export const limitStep = (st: LimitState, delta: number, limitRate: number): number => {
  st.acc += delta;
  if (st.acc + delta / 2 < limitRate) return 0;
  const out = st.acc;
  st.acc = 0;
  return out;
};

/** Phaser 루프의 stepLimitFPS를 위 계산으로 바꾼다(부드럽게 하기·FPS 계산은 Phaser 그대로).
 *  게임을 만들기 전에 불러야 함 — Phaser가 루프 시작(boot) 때 함수를 묶어 두므로 prototype을 바꾼다 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const patchFrameLimit = (TimeStep: { prototype: any }): void => {
  TimeStep.prototype.stepLimitFPS = function (time: number): void {
    const st: LimitState = (this.__limitState ??= { acc: 0 });
    this.now = time;
    let delta = Math.max(0, time - this.lastTime);
    this.rawDelta = delta;
    this.time += delta;
    if (this.smoothStep) delta = this.smoothDelta(delta);
    if (time >= this.nextFpsUpdate) this.updateFPS(time);
    this.framesThisSecond++;
    const out = limitStep(st, delta, this._limitRate);
    this.delta = out;
    if (out > 0) this.callback(time, out);
    this.lastTime = time;
    this.frame++;
  };
};
