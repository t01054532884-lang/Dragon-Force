import { describe, expect, it } from 'vitest';
import { defaultProgress, type PlayerProgress } from '../src/systems/Progress';
import { CH2_UNLOCK, ch2LockText, ch2MaxOpen, ch2StageOpen, ch2Unlocked, grantCh2Unlock } from '../src/systems/chapter2Unlock';
import { DRAGON_ORDER } from '../src/data/dragons';

const withState = (dragons: number, easy20: boolean, cleared: number[] = []): PlayerProgress => {
  const p = defaultProgress(0);
  const ds = { ...p.dragons };
  DRAGON_ORDER.forEach((id, i) => { ds[id] = { ...ds[id], unlocked: i < dragons }; });
  return { ...p, dragons: ds, difficulty: { ...p.difficulty, easy: { ...p.difficulty.easy, cleared: easy20 ? [20] : [] } }, ch2: { cleared } };
};

describe('챕터 2 열기', () => {
  it('드래곤 3마리 + 쉬움 20 클리어여야 열림', () => {
    expect(ch2Unlocked(withState(3, true))).toBe(true);
    expect(ch2Unlocked(withState(2, true))).toBe(false);
    expect(ch2Unlocked(withState(5, false))).toBe(false);
  });
  it('잠김 안내는 모자란 조건만', () => {
    expect(ch2LockText(withState(1, false))).toContain('드래곤');
    expect(ch2LockText(withState(1, false))).toContain('20단계');
    expect(ch2LockText(withState(3, false))).not.toContain('드래곤');
    expect(ch2LockText(withState(1, true))).not.toContain('20단계');
  });
  it('개봉권 10장은 한 번만', () => {
    const a = grantCh2Unlock(withState(3, true), 1);
    expect(a.added).toBe(true);
    const g = a.progress.mailbox.gifts.find((x) => x.id === CH2_UNLOCK.giftId);
    expect(g?.kind).toBe('tickets');
    expect(g?.amount).toBe(10);
    expect(grantCh2Unlock(a.progress, 2).added).toBe(false);
    expect(grantCh2Unlock(withState(2, true), 1).added).toBe(false);
  });
  it('2-n은 앞 단계를 깨야 열림', () => {
    expect(ch2MaxOpen(withState(3, true))).toBe(1);
    expect(ch2MaxOpen(withState(3, true, [1, 2, 4]))).toBe(3);
    expect(ch2StageOpen(withState(3, true, [1]), 2)).toBe(true);
    expect(ch2StageOpen(withState(3, true, [1]), 3)).toBe(false);
  });
});
