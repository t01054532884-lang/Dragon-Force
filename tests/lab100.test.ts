import { describe, expect, it } from 'vitest';
import { getUpgradeCost, labBonus, PERMANENT_UPGRADES } from '../src/data/progression';
import { defaultProgress, keepHigherLab, loadProgress, mergeSides, purchase, saveProgress, SAVE_KEY } from '../src/systems/Progress';

const mem = (init: Record<string, string> = {}) => {
  const m = new Map(Object.entries(init));
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k) };
};

describe('연구소 61~100(12/23, 공격 · 생명만)', () => {
  it('최대 레벨: 공격 · 생명 100, 비행 · 흡수 60', () => {
    expect(PERMANENT_UPGRADES.attack.maxLevel).toBe(100);
    expect(PERMANENT_UPGRADES.hp.maxLevel).toBe(100);
    expect(PERMANENT_UPGRADES.speed.maxLevel).toBe(60);
    expect(PERMANENT_UPGRADES.pickup.maxLevel).toBe(60);
  });
  it('비용: 0~60 그대로, 60→61 7,446G, 레벨마다 ×1.02, 99→100 16,119G', () => {
    expect(getUpgradeCost(0)).toBe(50);
    expect(getUpgradeCost(19)).toBe(1598);
    expect(getUpgradeCost(39)).toBe(7446);
    expect(getUpgradeCost(59)).toBe(34703);
    expect(getUpgradeCost(60)).toBe(7446);
    expect(getUpgradeCost(61)).toBe(Math.ceil(7446 * 1.02));
    expect(getUpgradeCost(99)).toBe(16119);
  });
  it('효과: 61~100은 41~60과 같은 레벨당 증가', () => {
    expect(labBonus('attack', 100) - labBonus('attack', 60)).toBeCloseTo(40 * 0.015);
    expect(labBonus('hp', 100) - labBonus('hp', 60)).toBeCloseTo(40 * 0.02);
    expect(labBonus('attack', 61) - labBonus('attack', 60)).toBeCloseTo(labBonus('attack', 60) - labBonus('attack', 59));
  });
  it('저장 · 불러오기에서 61 이상이 60으로 잘리지 않음', () => {
    const s = mem();
    const p = { ...defaultProgress(), gold: 1e6, upgrades: { attack: 85, hp: 100, speed: 60, pickup: 60 } };
    saveProgress(s, p);
    expect(loadProgress(s).upgrades).toEqual({ attack: 85, hp: 100, speed: 60, pickup: 60 });
    const raw = mem({ [SAVE_KEY]: JSON.stringify({ saveVersion: 5, upgrades: { attack: 150, hp: 77, speed: 80, pickup: 61 } }) });
    expect(loadProgress(raw).upgrades).toEqual({ attack: 100, hp: 77, speed: 60, pickup: 60 });
    expect(purchase({ ...p, upgrades: { ...p.upgrades, attack: 99 } }, 'attack')).toMatchObject({ ok: true });
    expect(purchase(p, 'hp')).toMatchObject({ ok: false, reason: 'max' });
  });
  it('클라우드 합치기: 옛 앱이 60으로 덮어쓴 쪽이 골라져도 큰 레벨을 지킴', () => {
    const d = defaultProgress();
    const oldSide = { ...d, upgrades: { attack: 60, hp: 60, speed: 60, pickup: 60 } };
    const newSide = { ...d, upgrades: { attack: 88, hp: 70, speed: 60, pickup: 60 } };
    expect(mergeSides(oldSide, newSide).upgrades).toEqual({ attack: 88, hp: 70, speed: 60, pickup: 60 });
    expect(mergeSides(newSide, oldSide).upgrades).toEqual({ attack: 88, hp: 70, speed: 60, pickup: 60 });
  });
  it('서버 기록 받기(같은 계정): 옛 앱이 60으로 올린 서버 기록을 받아도 기기의 61 이상을 지킴', () => {
    const d = defaultProgress();
    const device = { ...d, gold: 100, upgrades: { attack: 85, hp: 72, speed: 60, pickup: 60 } };
    const fromOldApp = { ...d, gold: 900, upgrades: { attack: 60, hp: 60, speed: 60, pickup: 60 } };
    const got = keepHigherLab(fromOldApp, device);
    expect(got.upgrades).toEqual({ attack: 85, hp: 72, speed: 60, pickup: 60 });
    expect(got.gold).toBe(900); // 연구소 레벨 말고는 서버 기록 그대로
    expect(keepHigherLab(device, fromOldApp)).toBe(device); // 바뀔 것이 없으면 그대로
    // 서버 쪽이 더 높으면 서버 값, 최대 레벨을 넘지 않음
    expect(keepHigherLab({ ...d, upgrades: { attack: 99, hp: 100, speed: 60, pickup: 60 } }, { ...d, upgrades: { attack: 150, hp: 0, speed: 99, pickup: 0 } }).upgrades).toEqual({ attack: 100, hp: 100, speed: 60, pickup: 60 });
  });
});
