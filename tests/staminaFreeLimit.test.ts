import { describe, expect, it } from 'vitest';
import { defaultProgress, loadProgress, mergeSides, saveProgress, type PlayerProgress, type Store } from '../src/systems/Progress';
import { buyStaminaWithRubies, claimFreeStamina, freeStaminaLeft, STAMINA_SHOP } from '../src/systems/StaminaShop';

// 1.0.9 제작자 제보: 행동력 + 무료 충전(하루 3번)이 2/3에서 계속 눌림.
// 원인: 불러올 때 shopLog를 Set으로 중복 제거 → 같은 `stamina-free@날짜`가 1개로 줄어 늘 2/3(1.0.2 d5e6bd1부터)
const KST = (s: string) => Date.parse(`${s}+09:00`);
const mem = (): Store => {
  const m = new Map<string, string>();
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, v) };
};
/** 화면과 같은 흐름: 저장소에서 읽어 받고 바로 저장 */
const claimViaStore = (s: Store, now: number) => {
  const r = claimFreeStamina(loadProgress(s), now);
  if (r.ok) saveProgress(s, r.progress);
  return r.ok;
};
const fullRegen = (now: number): PlayerProgress => ({ ...defaultProgress(now), stamina: { value: 40, regenFrom: now } }); // 자연 회복 상한(40)이라 불러올 때 시간 회복이 더해지지 않음

describe('행동력 무료 충전 하루 3번', () => {
  it('저장 후 다시 읽어도 횟수가 올라가고 3/3에서 막힘(재현)', () => {
    const now = KST('2026-12-07T12:00:00');
    const s = mem();
    saveProgress(s, fullRegen(now));
    const v0 = loadProgress(s).stamina.value;
    expect(freeStaminaLeft(loadProgress(s), now)).toBe(3);
    expect(claimViaStore(s, now)).toBe(true);
    expect(freeStaminaLeft(loadProgress(s), now)).toBe(2);
    expect(claimViaStore(s, now)).toBe(true);
    expect(freeStaminaLeft(loadProgress(s), now)).toBe(1);
    expect(claimViaStore(s, now)).toBe(true);
    expect(freeStaminaLeft(loadProgress(s), now)).toBe(0);
    expect(claimViaStore(s, now)).toBe(false);
    expect(loadProgress(s).stamina.value - v0).toBe(STAMINA_SHOP.free.amount * 3);
  });

  it('KST 자정에 초기화', () => {
    const s = mem();
    const day1 = KST('2026-12-07T23:50:00');
    saveProgress(s, fullRegen(day1));
    for (let i = 0; i < 3; i++) claimViaStore(s, day1);
    expect(freeStaminaLeft(loadProgress(s), day1)).toBe(0);
    expect(freeStaminaLeft(loadProgress(s), KST('2026-12-08T00:00:01'))).toBe(3);
  });

  it('예전 저장(같은 키 1개)은 1번 쓴 것으로 셈', () => {
    const now = KST('2026-12-07T12:00:00');
    const p = { ...fullRegen(now), shopLog: ['stamina-free@2026-12-07'] };
    expect(freeStaminaLeft(p, now)).toBe(2);
  });

  it('클라우드 병합: 두 쪽 중 많이 쓴 횟수로', () => {
    const now = KST('2026-12-07T12:00:00');
    let a = fullRegen(now);
    for (let i = 0; i < 2; i++) a = (claimFreeStamina(a, now) as { progress: PlayerProgress }).progress;
    let b = fullRegen(now);
    b = (claimFreeStamina(b, now) as { progress: PlayerProgress }).progress;
    expect(freeStaminaLeft(mergeSides(b, a), now)).toBe(1);
    expect(freeStaminaLeft(mergeSides(a, b), now)).toBe(1);
  });

  it('루비 구매는 무료 횟수와 따로(횟수 제한 없음)', () => {
    const now = KST('2026-12-07T12:00:00');
    const s = mem();
    saveProgress(s, { ...fullRegen(now), rubies: 1000 });
    for (let i = 0; i < 3; i++) {
      const r = buyStaminaWithRubies(loadProgress(s), now);
      expect(r.ok).toBe(true);
      if (r.ok) saveProgress(s, r.progress);
    }
    expect(freeStaminaLeft(loadProgress(s), now)).toBe(3);
  });
});
