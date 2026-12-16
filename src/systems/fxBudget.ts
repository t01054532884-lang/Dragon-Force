/**
 * 1.1.0 (12/17 유저 제보): 쿨감이 쌓이면 메테오 예고·불바닥, 그림자 사슬이 겹쳐 화면을 덮던 것.
 * 전투 계산과 상관없는 "그림만" 개수를 제한하는 작은 도우미(Phaser 없이 테스트할 수 있게 따로 둠).
 */

/** 동시에 떠 있는 그림 수 상한. take()가 false면 그 그림은 만들지 않는다(피해·판정은 그대로) */
export class FxBudget {
  private live = 0;
  constructor(readonly max: number) {}
  get count(): number {
    return this.live;
  }
  take(): boolean {
    if (this.live >= this.max) return false;
    this.live++;
    return true;
  }
  release(): void {
    if (this.live > 0) this.live--;
  }
}

/** 메테오 그림 상한: 예고 표시 3개, 착탄 불바닥 3개까지 */
export const METEOR_FX = { marks: 3, grounds: 3, markAlpha: 0.22, markScale: 0.8 } as const;

/**
 * 사슬 다시 걸기: 새 대상 목록으로 바꿀 때 예전 사슬 그림을 버리지 않으면 그 자리에 멈춘 채 남는다
 * (재사용 대기 < 사슬 유지 시간일 때 — 쿨감 누적). 같은 적이면 그림을 이어 쓰고, 빠진 적의 그림은 지울 목록으로.
 */
export function relink<E, T>(old: { e: E; ts?: T }[], targets: E[], left: number): { links: { e: E; left: number; ts?: T }[]; drop: T[] } {
  const byEnemy = new Map<E, T | undefined>();
  for (const k of old) if (!byEnemy.has(k.e)) byEnemy.set(k.e, k.ts);
  const links = targets.map((e) => {
    const ts = byEnemy.get(e);
    byEnemy.delete(e);
    return ts ? { e, left, ts } : { e, left };
  });
  const keep = new Set<T>();
  for (const k of links) if (k.ts != null) keep.add(k.ts);
  const drop: T[] = [];
  for (const k of old) if (k.ts != null && !keep.has(k.ts) && !drop.includes(k.ts)) drop.push(k.ts);
  return { links, drop };
}
