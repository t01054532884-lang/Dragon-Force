/** 챕터 2 결과 화면 규칙(Phaser 없이 — 테스트용). 화면은 defenseResult.ts */
/** 메달: 방어선 70% 이상 금 · 40% 이상 은 · 그 밖 동 [임시] */
export const MEDAL_RULES = { gold: 70, silver: 40 } as const;
export const medalFor = (linePct: number): 'gold' | 'silver' | 'bronze' =>
  linePct >= MEDAL_RULES.gold ? 'gold' : linePct >= MEDAL_RULES.silver ? 'silver' : 'bronze';

/** 패배 때 "어디서 무너졌나": 방어선 피해 출처 1위 */
export function collapseReason(w: { contact: number; ranged: number; elite: number; bomber?: number }, pattern = 0): string {
  const list: [string, number][] = [
    ['몸으로 부딪친 적의 피해가 컸어요', w.contact],
    ['원거리 몹 피해가 컸어요', w.ranged],
    ['엘리트 피해가 컸어요', w.elite],
    ['자폭하는 적의 피해가 컸어요', w.bomber ?? 0],
    ['보스 범위 공격 피해가 컸어요', pattern],
  ];
  list.sort((a, b) => b[1] - a[1]);
  return list[0][1] > 0 ? list[0][0] : '방어선이 버티지 못했어요';
}
