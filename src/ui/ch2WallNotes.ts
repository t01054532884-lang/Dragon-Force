/**
 * 챕터 2 성벽 효과 안내(1팀 12/22 B안 — 문구는 1팀, 화면 배치는 2팀). 편대 화면에서 이 드래곤이 출전 칸에 있으면 한 줄씩.
 * 효과 자체(스톤 일반 몹 성벽 피해 감소, 회복 스킬 → 성벽)는 1팀 defense.ts. 숫자 15%는 측정 뒤 확정 [임시]
 */
import type { DragonId } from '../data/dragons';

export const CH2_WALL_NOTES: Partial<Record<DragonId, string>> = {
  stone: '성벽에 부딪히는 일반 몹 피해 15% 감소',
  white: '회복 스킬이 성벽을 채워요',
  crimson: '회복 스킬이 성벽을 채워요',
};

/** 출전 칸의 드래곤 → 안내 줄(같은 문구는 이름을 묶어 한 줄: "화이트 · 크림슨 — 회복 스킬이…") */
export function ch2WallNoteLines(ids: readonly (DragonId | null)[], short: (id: DragonId) => string): string[] {
  const by = new Map<string, DragonId[]>();
  for (const id of ids) {
    const t = id ? CH2_WALL_NOTES[id] : undefined;
    if (!id || !t) continue;
    const list = by.get(t) ?? [];
    if (!list.includes(id)) list.push(id);
    by.set(t, list);
  }
  // ' · ' · ' — '는 번역 구분자(이름과 문구를 따로 번역)
  return [...by].map(([t, list]) => `${list.map(short).join(' · ')} — ${t}`);
}
