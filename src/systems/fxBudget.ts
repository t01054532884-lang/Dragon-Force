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

/**
 * 메테오 그림 상한: 예고 표시 3개, 착탄 불바닥 3개까지.
 * 12/20 제보(토스 1.1.3, 35단계): 쿨감이 아주 낮으면(장비·룬 곱하기 + 고대의 시계 빼기 → 0.05배) 0.14초마다 2개씩 떨어져
 * 하늘의 운석 12개·착탄 고리 16개 이상이 겹침 → 떨어지는 운석 4개, 착탄 연출(섬광·고리·흙 조각) 4개, 진화 파편 그림 12개,
 * 착탄 화면 흔들림 0.3초에 한 번까지. 넘는 것은 그림만 안 그림(피해·판정·파편 이동은 그대로).
 */
/** 12/20 같은 시험: 화염 브레스 불덩이 연출은 동시에 3번, 잔불 불바닥 그림은 3번까지(판정 부채꼴은 전부 유지) */
export const BREATH_FX = { bursts: 3, fields: 3 } as const;

export const METEOR_FX = { marks: 3, grounds: 3, rocks: 4, impacts: 4, shards: 12, shakeGapMs: 300, markAlpha: 0.22, markScale: 0.8 } as const;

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
