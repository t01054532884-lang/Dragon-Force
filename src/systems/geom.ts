// 1.0.5 전투 스킬 공용 도형 계산(Phaser 없이 테스트할 수 있게)

/** 점(px,py)과 선분(ax,ay)-(bx,by) 사이 거리 */
export function segDist(px: number, py: number, ax: number, ay: number, bx: number, by: number): number {
  const dx = bx - ax;
  const dy = by - ay;
  const L = dx * dx + dy * dy || 1;
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / L));
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}

/** 각 ang가 a0에서 a1(시계 방향, a1 ≥ a0)으로 지나간 구간 안인가 */
export function angleBetween(ang: number, a0: number, a1: number): boolean {
  const TAU = Math.PI * 2;
  if (a1 - a0 >= TAU) return true;
  const n = (v: number) => ((v % TAU) + TAU) % TAU;
  const s = n(a0);
  const e = s + (a1 - a0);
  const x = n(ang);
  return (x >= s && x <= e) || (x + TAU >= s && x + TAU <= e);
}
