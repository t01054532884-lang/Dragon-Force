import { beforeEach, describe, expect, it } from 'vitest';
import { defaultProgress, Progress, type PlayerProgress } from '../src/systems/Progress';
import { ch2HardOpenBanner, ch2HardUnlocked, ch2MaxOpen, ch2OpenBanner, ch2StageOpen, ch2Unlocked, grantCh2Unlock, markCh2OpenSeen } from '../src/systems/chapter2Unlock';
import { ch2ChestClaimable, ch2ChestState, claimCh2Chest, settleCh2, type Ch2RunInput } from '../src/systems/chapter2Reward';

// 처음 하는 사람 흐름(관리자팀 12/24 출시 준비): 챕터 1을 다 깬 계정 → 챕터 2 열림 안내 → 2-1 → 상자 → 다음 단계,
// 어려움은 쉬움 2-10 뒤, 앱을 껐다 켜도(저장 → 다시 읽기) 기록이 남는지
const run = (stage: number, o: Partial<Ch2RunInput> = {}): Ch2RunInput => ({
  runId: `r-${o.diff ?? 'easy'}-${stage}`, stage, clear: true, ids: ['red', 'yellow', 'bahamut'], sec: 330,
  normalKills: 900, eliteKills: 3, bossKilled: true, chest: { elite: true, mid: true, clear: true }, ...o,
});
/** 챕터 1 쉬움 1~20을 깨고 드래곤 3마리를 가진 계정 */
const ch1Done = (): PlayerProgress => {
  const p = defaultProgress(0);
  const ds = { ...p.dragons };
  for (const id of ['red', 'yellow', 'bahamut'] as const) ds[id] = { ...ds[id], unlocked: true };
  return { ...p, dragons: ds, difficulty: { ...p.difficulty, easy: { ...p.difficulty.easy, cleared: Array.from({ length: 20 }, (_, i) => i + 1) } } };
};
/** 앱을 껐다 켬: 저장소에 쓰고 다시 읽음(정리 · 보정 포함) */
const restart = (p: PlayerProgress): PlayerProgress => {
  Progress.save(p);
  return Progress.load();
};

beforeEach(() => Progress.save(defaultProgress(0)));

describe('챕터 2 처음 하는 사람 흐름', () => {
  it('챕터 1 전 · 드래곤 부족이면 잠김', () => {
    expect(ch2Unlocked(defaultProgress(0))).toBe(false);
    const p = ch1Done();
    expect(ch2Unlocked({ ...p, dragons: { ...p.dragons, bahamut: { ...p.dragons.bahamut, unlocked: false } } })).toBe(false);
  });
  it('열림 → 안내 한 번 → 2-1만 → 클리어 · 상자 세 칸 받기 → 2-2 열림, 껐다 켜도 그대로', () => {
    let p = ch1Done();
    expect(ch2Unlocked(p)).toBe(true);
    const g = grantCh2Unlock(p, 0);
    expect(g.added).toBe(true);
    p = g.progress;
    expect(ch2OpenBanner(p, g.ticketsAdded).show).toBe(true);
    p = markCh2OpenSeen(p);
    expect(ch2OpenBanner(restart(p), false).show).toBe(false); // 다시 켜도 안내는 한 번
    expect(ch2MaxOpen(p)).toBe(1);
    expect(ch2StageOpen(p, 2)).toBe(false);

    const s = settleCh2(p, run(1), 1);
    expect(s.paid).toBe(true);
    p = restart(s.progress);
    expect(p.ch2.cleared).toEqual([1]);
    expect(ch2StageOpen(p, 2)).toBe(true);
    expect(ch2ChestState(p, 1).reached).toEqual([true, true, true]);
    expect(ch2ChestClaimable(p)).toBe(3);
    const rubies0 = p.rubies;
    for (const slot of [0, 1, 2] as const) {
      const c = claimCh2Chest(p, 1, 'easy', slot);
      expect(c.ok).toBe(true);
      p = c.progress;
    }
    expect(p.rubies).toBeGreaterThan(rubies0);
    p = restart(p);
    expect(ch2ChestState(p, 1).claimed).toEqual([true, true, true]);
    expect(claimCh2Chest(p, 1, 'easy', 0).ok).toBe(false); // 두 번 못 받음
    expect(ch2ChestClaimable(p)).toBe(0);
  });
  it('어려움은 쉬움 2-10을 깬 뒤 2-1부터, 껐다 켜도 열린 채', () => {
    let p = ch1Done();
    for (let n = 1; n <= 9; n++) p = settleCh2(p, run(n), n).progress;
    expect(ch2HardUnlocked(restart(p))).toBe(false);
    expect(ch2MaxOpen(p, 'hard')).toBe(0);
    p = restart(settleCh2(p, run(10), 10).progress);
    expect(ch2HardUnlocked(p)).toBe(true);
    expect(ch2HardOpenBanner(p)).toBe(true);
    expect(ch2MaxOpen(p, 'hard')).toBe(1);
    p = restart(settleCh2(p, run(1, { diff: 'hard' }), 11).progress);
    expect(ch2StageOpen(p, 2, 'hard')).toBe(true);
    expect(p.ch2.cleared).toHaveLength(10); // 쉬움 기록은 따로
    expect(p.ch2.hard?.cleared).toEqual([1]);
  });
});
