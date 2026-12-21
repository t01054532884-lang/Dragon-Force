import { describe, expect, it } from 'vitest';
import { EQUIP_SELL, sellNeedsConfirm, sellPrice, upgradeSpent } from '../src/data/equipment';
import { bulkSellList, defaultProgress, equipItem, fuseItem, mergeSides, sanitize, sellEquip, sellEquipBulk, toggleLock, type EquipmentItem, type PlayerProgress } from '../src/systems/Progress';
import type { Rarity } from '../src/data/economy';

// 1.0.9 장비 판매(기획팀 장비판매 가격표 4절): 판매가 = 등급 기본가 + 강화에 쓴 골드 × 50%
const item = (uid: string, rarity: Rarity, level = 1, itemId = 'sword'): EquipmentItem => ({ uid, itemId, rarity, level, locked: false });
const withItems = (items: EquipmentItem[], gold = 0): PlayerProgress => {
  const p = defaultProgress(0);
  return { ...p, gold, equipment: { ...p.equipment, items, nextUid: items.length + 1 } };
};

describe('장비 판매가', () => {
  it('기본가 100·300·900·2,700(합성 ×3과 같음), 강화 환급 50% 내림(Lv.1·5·10 × 4등급 — Lv.5 +289 · Lv.10 +1,292, 문서 표는 반올림이라 1~4G 차이)', () => {
    expect(EQUIP_SELL.base).toEqual({ common: 100, rare: 300, epic: 900, legendary: 2700, mythic: 8100 }); // 신화 = 전설 × 3(12/21)
    expect(upgradeSpent(1)).toBe(0);
    expect(upgradeSpent(10)).toBe(2585);
    const table = (['common', 'rare', 'epic', 'legendary'] as Rarity[]).map((r) => [1, 5, 10].map((lv) => sellPrice({ rarity: r, level: lv })));
    expect(table).toEqual([
      [100, 389, 1392],
      [300, 589, 1592],
      [900, 1189, 2192],
      [2700, 2989, 3992],
    ]);
    // 일반 3개 팔기 = 합성한 희귀 1개 팔기
    expect(3 * sellPrice({ rarity: 'common', level: 1 })).toBe(sellPrice({ rarity: 'rare', level: 1 }));
  });
  it('확인 창: 영웅·전설 또는 Lv.5 이상', () => {
    expect(sellNeedsConfirm({ rarity: 'common', level: 4 })).toBe(false);
    expect(sellNeedsConfirm({ rarity: 'rare', level: 5 })).toBe(true);
    expect(sellNeedsConfirm({ rarity: 'epic', level: 1 })).toBe(true);
  });
});

describe('장비 판매 규칙', () => {
  it('판매하면 골드 지급·장비 삭제, 같은 장비 두 번 판매 안 됨', () => {
    const p = withItems([item('e1', 'rare', 5), item('e2', 'common')], 1000);
    const r = sellEquip(p, 'e1');
    expect(r.ok && [r.gold, r.progress.gold, r.progress.equipment.items.map((i) => i.uid)]).toEqual([589, 1589, ['e2']]);
    expect(r.ok && sellEquip(r.progress, 'e1').ok).toBe(false);
  });
  it('장착·잠금 장비는 못 팜(한 개·한꺼번에 모두)', () => {
    let p = withItems([item('e1', 'common'), item('e2', 'common', 1, 'scale'), item('e3', 'rare'), item('e4', 'epic')]);
    const eq = equipItem(p, 'e1');
    p = eq.ok ? eq.progress : p;
    const lk = toggleLock(p, 'e2');
    p = lk.ok ? lk.progress : p;
    expect(sellEquip(p, 'e1')).toMatchObject({ ok: false, reason: 'locked' });
    expect(sellEquip(p, 'e2')).toMatchObject({ ok: false, reason: 'locked' });
    expect(bulkSellList(p, ['common', 'rare']).map((i) => i.uid)).toEqual(['e3']);
    const r = sellEquipBulk(p, ['common', 'rare']);
    expect(r.ok && [r.count, r.gold, r.progress.equipment.items.map((i) => i.uid)]).toEqual([1, 300, ['e1', 'e2', 'e4']]);
  });
  it('한꺼번에 팔기 합계·등급 고르기, 팔 게 없으면 실패', () => {
    const p = withItems([item('e1', 'common', 3), item('e2', 'common'), item('e3', 'rare', 2), item('e4', 'legendary')]);
    const r = sellEquipBulk(p, ['common', 'rare']);
    expect(r.ok && [r.count, r.gold]).toEqual([3, 100 + 112 + 100 + 300 + 50]);
    const c = sellEquipBulk(p, ['common']);
    expect(c.ok && c.count).toBe(2);
    expect(sellEquipBulk(withItems([item('e9', 'epic')]), ['common', 'rare']).ok).toBe(false);
  });
  it('판매 뒤 저장 불러오기·클라우드 합치기에서도 판 장비가 안 돌아옴', () => {
    const before = withItems([item('e1', 'common'), item('e2', 'rare')]);
    const r = sellEquip(before, 'e1');
    if (!r.ok) throw new Error('sell');
    const saved = sanitize(JSON.parse(JSON.stringify(r.progress)));
    expect(saved.equipment.items.map((i) => i.uid)).toEqual(['e2']);
    expect(mergeSides(saved, before).equipment.items.map((i) => i.uid)).toEqual(['e2']);
    // 판 뒤 새로 얻은 장비 번호가 판 장비와 겹치지 않음
    expect(saved.equipment.nextUid).toBeGreaterThanOrEqual(before.equipment.nextUid);
  });
  it('합성은 그대로(판매와 같은 잠금·장착 규칙)', () => {
    const p = withItems([item('e1', 'common'), item('e2', 'common'), item('e3', 'common')]);
    const f = fuseItem(p, 'e1');
    expect(f.ok && f.item.rarity).toBe('rare');
  });
});
