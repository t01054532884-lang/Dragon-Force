import { describe, expect, it } from 'vitest';
import { getUpgradeCost, labBonus, PERMANENT_UPGRADES } from '../src/data/progression';
import { decideSync } from '../src/systems/cloudSync';
import { defaultProgress, downloadPlan, keepHigherLab, loadProgress, mergeSides, purchase, saveProgress, SAVE_KEY } from '../src/systems/Progress';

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
  describe('서버 기록 받기(Cloud.applyRemote → downloadPlan)', () => {
    const d = defaultProgress();
    const lab = (attack: number, hp: number) => ({ attack, hp, speed: 60, pickup: 60 });
    it('옛 앱이 60으로 자른 서버 기록: 기기의 61 이상을 살리고 다시 올림(dirty)', () => {
      const r = downloadPlan({ ...d, gold: 900, upgrades: lab(60, 60) }, { ...d, gold: 100, upgrades: lab(85, 72) }, undefined, true);
      expect(r.progress.upgrades).toEqual(lab(85, 72));
      expect(r.progress.gold).toBe(900); // 연구소 말고는 서버 기록 그대로
      expect(r.dirty).toBe(true);
    });
    it('정확히 60이 아니면 서버 값 그대로(골드 쓰기 전 기록을 받아 레벨 · 골드가 복제되지 않게)', () => {
      const r = downloadPlan({ ...d, gold: 5000, upgrades: lab(45, 61) }, { ...d, gold: 0, upgrades: lab(50, 70) }, undefined, true);
      expect(r.progress.upgrades).toEqual(lab(45, 61));
      expect(r.dirty).toBe(false);
    });
    it('다른 계정 기록이면 섞지 않음', () => {
      const r = downloadPlan({ ...d, upgrades: lab(60, 60) }, { ...d, upgrades: lab(85, 72) }, undefined, false);
      expect(r.progress.upgrades).toEqual(lab(60, 60));
      expect(r.dirty).toBe(false);
    });
    it('61 이상이 없는 보통 받기는 예전과 같음(서버 기록 그대로, dirty 아님)', () => {
      const remote = { ...d, gold: 777, upgrades: lab(60, 40) };
      const r = downloadPlan(remote, { ...d, upgrades: lab(60, 60) }, undefined, true);
      expect(r.progress).toBe(remote);
      expect(r.dirty).toBe(false);
    });
    it('살려서 올린 뒤: 서버도 85라 다시 받아도 바뀔 것이 없음(되풀이 없음)', () => {
      const first = downloadPlan({ ...d, upgrades: lab(60, 60) }, { ...d, upgrades: lab(85, 72) }, undefined, true);
      expect(decideSync({ uid: 'u', rev: 5, dirty: first.dirty, syncedAt: 0 }, 'u', { rev: 5 }, first.dirty)).toBe('upload');
      const again = downloadPlan(first.progress, first.progress, undefined, true);
      expect(again.dirty).toBe(false);
      expect(decideSync({ uid: 'u', rev: 6, dirty: false, syncedAt: 0 }, 'u', { rev: 6 }, false)).toBe('none');
    });
    it('최대 레벨을 넘지 않음', () => {
      expect(keepHigherLab({ ...d, upgrades: lab(60, 60) }, { ...d, upgrades: lab(150, 99) }).upgrades).toEqual(lab(100, 99));
    });
  });
});
