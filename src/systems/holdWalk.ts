/**
 * 12/28: 느린 기기(30fps)에서 적 무리가 늦게 내려오던 문제.
 * Arcade는 1/60초 걸음을 고정으로 돌려서, 30fps면 한 화면에 물리 걸음이 두 번 돈다.
 * 적끼리 부딪히면 충돌이 속도를 깎는데, 60fps는 걸음마다 그 화면에서 정한 걷는 속도로 다시 시작하고
 * 30fps는 두 번째 걸음을 깎인 속도로 걸어서 뭉친 무리만 느려졌다.
 * → 화면 끝(POST_UPDATE)에 정한 속도를 적어 두고, 물리 걸음이 끝날 때마다(WORLD_STEP) 그 속도로 되돌린다.
 *   60fps에서는 다음 화면이 어차피 속도를 다시 정하므로 결과가 같다.
 */
export interface WalkBody {
  enable: boolean;
  velocity: { x: number; y: number; set(x: number, y: number): unknown };
  gameObject?: { active: boolean } | null;
}

export class HoldWalk {
  private readonly want = new Map<WalkBody, [number, number]>();

  /** 화면 끝: 지금 살아 있는 적의 속도를 이번 화면의 걷는 속도로 적어 둔다 */
  record(bodies: Iterable<WalkBody | null | undefined>): void {
    this.want.clear();
    for (const b of bodies) if (b && b.enable && b.gameObject?.active !== false) this.want.set(b, [b.velocity.x, b.velocity.y]);
  }

  /** 물리 걸음 끝: 충돌로 바뀐 속도를 적어 둔 속도로 되돌린다(사라진 적은 건너뜀) */
  restore(): void {
    for (const [b, v] of this.want) if (b.enable && b.gameObject?.active !== false) b.velocity.set(v[0], v[1]);
  }

  clear(): void {
    this.want.clear();
  }
}
