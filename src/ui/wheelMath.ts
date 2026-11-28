/**
 * 룰렛 판 각도 계산(1.0.5 결과 연출). 판은 -π/2(12시)에서 시작해 시계 방향으로 칸 무게만큼 나눈다.
 * 화살표는 12시에 고정, 판(컨테이너)이 돈다. Phaser 회전은 화면에서 시계 방향이 +.
 */
const TAU = Math.PI * 2;
export const normAngle = (v: number) => ((v % TAU) + TAU) % TAU;

export function wheelSpans(weights: number[]): { a0: number; a1: number }[] {
  const total = weights.reduce((a, w) => a + w, 0);
  const out: { a0: number; a1: number }[] = [];
  let a = -Math.PI / 2;
  for (const w of weights) {
    const a1 = a + (w / total) * TAU;
    out.push({ a0: a, a1 });
    a = a1;
  }
  return out;
}

/** 판이 rot만큼 돌았을 때 화살표 아래 칸 번호 */
export function slotUnderPointer(spans: { a0: number; a1: number }[], rot: number): number {
  const p = normAngle(-rot) - Math.PI / 2; // 판 기준 화살표 각도(-π/2 ~ 3π/2)
  const i = spans.findIndex((s) => p >= s.a0 && p < s.a1);
  return i < 0 ? spans.length - 1 : i;
}

/** from에서 turns바퀴 이상 돌아 idx 칸(칸 안 위치 frac: -0.5~0.5)이 화살표 아래 오는 최종 회전값 */
export function landingRotation(spans: { a0: number; a1: number }[], idx: number, from: number, turns = 6, frac = 0): number {
  const s = spans[idx];
  const am = (s.a0 + s.a1) / 2 + frac * (s.a1 - s.a0);
  return from + TAU * turns + normAngle(-Math.PI / 2 - am - from);
}
