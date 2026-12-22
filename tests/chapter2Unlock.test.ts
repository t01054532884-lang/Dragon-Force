import { describe, expect, it } from 'vitest';
import { defaultProgress, type PlayerProgress } from '../src/systems/Progress';
import { CH2_ESSENCE, CH2_OPEN_SEEN, CH2_OPEN_WAIT, CH2_UNLOCK, ch2LockText, ch2MaxOpen, ch2OpenBanner, ch2StageOpen, ch2Unlocked, grantCh2Unlock, markCh2OpenSeen } from '../src/systems/chapter2Unlock';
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
  });
  it('2-n은 앞 단계를 깨야 열림', () => {
    expect(ch2MaxOpen(withState(3, true))).toBe(1);
    expect(ch2MaxOpen(withState(3, true, [1, 2, 4]))).toBe(3);
    expect(ch2StageOpen(withState(3, true, [1]), 2)).toBe(true);
    expect(ch2StageOpen(withState(3, true, [1]), 3)).toBe(false);
  });
  it('쉬움 20 전에는 개봉권 없음', () => {
    expect(grantCh2Unlock(withState(3, false), 1).added).toBe(false);
    expect(grantCh2Unlock(withState(0, false), 1).added).toBe(false);
  });
  it('2마리 + 쉬움 20: 개봉권은 주고 배너는 3마리가 되면 한 번', () => {
    const a = grantCh2Unlock(withState(2, true), 1);
    expect(a.added).toBe(true);
    const g = a.progress.mailbox.gifts.find((x) => x.id === CH2_UNLOCK.giftId);
    expect(g?.amount).toBe(10);
    expect(g?.body).not.toContain('열림 축하');
    expect(a.progress.mailbox.granted).toContain(CH2_OPEN_WAIT);
    expect(ch2OpenBanner(a.progress, a.added).show).toBe(false);
    // 다음 로비: 다시 안 줌
    expect(grantCh2Unlock(a.progress, 2).added).toBe(false);
    // 3마리가 됨
    const three = withState(3, true);
    const later = { ...three, mailbox: a.progress.mailbox };
    const r = grantCh2Unlock(later, 3);
    expect(r.added).toBe(false);
    expect(ch2OpenBanner(r.progress, r.added)).toEqual({ show: true, tickets: false });
    const seen = markCh2OpenSeen(r.progress);
    expect(seen.mailbox.granted).toContain(CH2_OPEN_SEEN);
    expect(ch2OpenBanner(seen, false).show).toBe(false);
    expect(seen.mailbox.gifts.filter((x) => x.id === CH2_UNLOCK.giftId)).toHaveLength(1);
  });
  it('3마리 + 쉬움 20: 개봉권과 배너를 함께(예전과 같음)', () => {
    const a = grantCh2Unlock(withState(3, true), 1);
    expect(a.progress.mailbox.gifts.find((x) => x.id === CH2_UNLOCK.giftId)?.body).toBe('챕터 2 열림 축하 선물');
    expect(a.progress.mailbox.granted).not.toContain(CH2_OPEN_WAIT);
    expect(ch2OpenBanner(a.progress, a.added)).toEqual({ show: true, tickets: true });
  });
  it('예전 판에서 이미 받은 저장: 또 안 주고 배너도 다시 안 뜸', () => {
    const p = withState(3, true);
    const old = { ...p, mailbox: { ...p.mailbox, granted: [...p.mailbox.granted, CH2_UNLOCK.giftId] } };
    const r = grantCh2Unlock(old, 5);
    expect(r.added).toBe(false);
    expect(ch2OpenBanner(r.progress, r.added).show).toBe(false);
    // 예전 판에서 받았는데 드래곤이 2마리인 저장도 배너 없음
    const old2 = { ...withState(2, true), mailbox: old.mailbox };
    expect(grantCh2Unlock(old2, 5).added).toBe(false);
    expect(ch2OpenBanner(old2, false).show).toBe(false);
  });
});

describe('챕터 2 영웅 정수(C안, 12/22)', () => {
  const gift = (p: PlayerProgress, id: string) => p.mailbox.gifts.find((x) => x.id === id);
  it('1마리 + 쉬움 20: 개봉권과 정수 둘 다', () => {
    const a = grantCh2Unlock(withState(1, true), 1);
    expect(a.added).toBe(true);
    expect(a.ticketsAdded).toBe(true);
    expect(gift(a.progress, CH2_UNLOCK.giftId)?.amount).toBe(10);
    const e = gift(a.progress, CH2_ESSENCE.giftId);
    expect(e?.kind).toBe('epicEssence');
    expect(e?.amount).toBe(1);
    expect(e?.body).toContain('챕터 2 편대');
  });
  it('2마리 + 쉬움 20: 개봉권만', () => {
    const a = grantCh2Unlock(withState(2, true), 1);
    expect(gift(a.progress, CH2_UNLOCK.giftId)).toBeTruthy();
    expect(gift(a.progress, CH2_ESSENCE.giftId)).toBeUndefined();
    expect(a.progress.mailbox.granted).not.toContain(CH2_ESSENCE.giftId);
  });
  it('개봉권만 받은 1마리 저장: 정수만 추가, 배너용 ticketsAdded는 false', () => {
    const one = withState(1, true);
    const old = { ...one, mailbox: { ...one.mailbox, gifts: [], granted: [CH2_UNLOCK.giftId, CH2_OPEN_WAIT] } };
    const r = grantCh2Unlock(old, 5);
    expect(r.added).toBe(true);
    expect(r.ticketsAdded).toBe(false);
    expect(gift(r.progress, CH2_UNLOCK.giftId)).toBeUndefined();
    expect(gift(r.progress, CH2_ESSENCE.giftId)?.amount).toBe(1);
    expect(ch2OpenBanner(r.progress, r.ticketsAdded).show).toBe(false);
  });
  it('이미 정수를 받은 저장: 다시 안 줌', () => {
    const a = grantCh2Unlock(withState(1, true), 1);
    const again = grantCh2Unlock(a.progress, 2);
    expect(again.added).toBe(false);
    expect(again.progress.mailbox.gifts.filter((x) => x.id === CH2_ESSENCE.giftId)).toHaveLength(1);
    // 정수로 2마리가 된 뒤에도 그대로
    const two = withState(2, true);
    expect(grantCh2Unlock({ ...two, mailbox: a.progress.mailbox }, 3).added).toBe(false);
  });
  it('쉬움 20 전에는 정수 없음', () => {
    const r = grantCh2Unlock(withState(1, false), 1);
    expect(r.added).toBe(false);
    expect(gift(r.progress, CH2_ESSENCE.giftId)).toBeUndefined();
  });
});
