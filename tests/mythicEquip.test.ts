import { describe, expect, it } from 'vitest';
import { defaultProgress, equipItem, fuseItem, openBox, sanitize, sellEquip, upgradeItem, type EquipmentItem, type PlayerProgress } from '../src/systems/Progress';
import { EQUIPMENT_BOX, BOXES } from '../src/data/economy';
import { equipAuraRarity, equipBonus, equipRarity, isMythic, itemValues, sellPrice } from '../src/data/equipment';
import { loadout } from '../src/systems/Loadout';

// 신화 장비(기획팀 장비개편 v0.3, 확정 12/21) — 저장 호환(문서 1-6): rarity 'legendary' + uid 'm'
const item = (uid: string, itemId: string, rarity: EquipmentItem['rarity'], level = 1): EquipmentItem => ({ uid, itemId, rarity, level, locked: false });
const withItems = (items: EquipmentItem[], nextUid = 100): PlayerProgress => {
  const p = defaultProgress(0);
  return { ...p, gold: 1e9, rubies: 1e6, equipment: { ...p.equipment, items, nextUid } };
};
/** 저장 → 불러오기(JSON 왕복 + sanitize, 실제 기기 저장과 같은 길) */
const roundTrip = (p: PlayerProgress) => sanitize(JSON.parse(JSON.stringify(p)) as Record<string, unknown>);
/**
 * 옛 앱(신화 모름)의 불러오기·저장 흉내: 옛 sanitize는 장비를 { uid, itemId, rarity, level, locked } 그대로 옮기고(uid를 고치지 않음),
 * 옛 앱이 새로 만드는 장비는 `e${nextUid}`. 옛 앱에서 한 일(강화·잠금·장착)도 uid는 건드리지 않는다.
 */
const oldAppSession = (p: PlayerProgress, act: (q: PlayerProgress) => PlayerProgress = (q) => q): PlayerProgress => {
  const raw = JSON.parse(JSON.stringify(p)) as PlayerProgress;
  const oldItems = raw.equipment.items.map((i) => ({ uid: i.uid, itemId: i.itemId, rarity: i.rarity, level: i.level, locked: i.locked }));
  const loaded = { ...raw, equipment: { ...raw.equipment, items: oldItems } };
  return JSON.parse(JSON.stringify(act(loaded))) as PlayerProgress;
};
const ok = <T extends { ok: boolean }>(r: T) => {
  expect(r.ok).toBe(true);
  return r as Extract<T, { ok: true }>;
};

describe('신화 장비 규칙', () => {
  it('판별은 rarity legendary + uid m, 드래곤 등급표는 그대로', () => {
    expect(isMythic(item('m5', 'sword', 'legendary'))).toBe(true);
    expect(isMythic(item('e5', 'sword', 'legendary'))).toBe(false);
    expect(isMythic(item('m5', 'sword', 'epic'))).toBe(false); // 'm'이어도 전설이 아니면 신화 아님
    expect(equipRarity(item('m5', 'sword', 'legendary'))).toBe('mythic');
  });
  it('기본값·추가 능력 ×1.5·판매가 8,100G·상자 확률·가격', () => {
    expect(itemValues('sword', 'mythic', 1).a).toBeGreaterThan(itemValues('sword', 'legendary', 1).a);
    expect([equipBonus('weapon', 'mythic'), equipBonus('armor', 'mythic'), equipBonus('necklace', 'mythic'), equipBonus('ring', 'mythic')]).toEqual([3, 60, 60, 30]);
    expect(sellPrice(item('m1', 'sword', 'legendary'))).toBe(8100);
    expect(sellPrice(item('e1', 'sword', 'legendary'))).toBe(2700);
    const r = EQUIPMENT_BOX.rarity;
    expect(r.common + r.rare + r.epic + r.legendary + EQUIPMENT_BOX.mythic).toBeCloseTo(100);
    expect([r.legendary, EQUIPMENT_BOX.mythic]).toEqual([1, 0.1]);
    expect([BOXES.equipment.price1, BOXES.equipment.price10, BOXES.rune.price1, BOXES.rune.price10]).toEqual([200, 1800, 100, 900]);
    expect(equipAuraRarity(['mythic', 'mythic', 'mythic', 'mythic'])).toBe('mythic');
    expect(equipAuraRarity(['mythic', 'legendary', 'mythic', 'mythic'])).toBe('legendary');
  });
  it('같은 부위 전설 3개(종류 달라도) → 신화 Lv.1, 신화는 더 합성 안 됨, 전설·신화 재료 섞지 않음', () => {
    const p = withItems([item('e1', 'sword', 'legendary', 7), item('e2', 'sword', 'legendary'), item('e3', 'spear', 'legendary'), item('m4', 'sword', 'legendary')]);
    const f = ok(fuseItem(p, 'e1'));
    expect(f.item).toMatchObject({ uid: 'm100', rarity: 'legendary', level: 1, itemId: 'sword' });
    expect(f.used.sort()).toEqual(['e1', 'e2', 'e3']); // 신화 m4는 재료가 아님
    expect(isMythic(f.item)).toBe(true);
    expect(fuseItem(f.progress, 'm100')).toMatchObject({ ok: false, reason: 'max' });
  });
  it('상자에서 0.1%로 신화(uid m), 전설 1%', () => {
    let p = withItems([], 1);
    let n = 0;
    // 추첨 값이 신화 칸(마지막 0.1)에 들어가게: 첫 난수 0.9995
    const seq = [0.9995, 0.3];
    const o = ok(openBox(p, 'equipment', 1, 'ruby', () => seq[n++ % 2]));
    const got = o.progress.equipment.items[0];
    expect(got.uid).toBe('m1');
    expect(got.rarity).toBe('legendary');
    expect(o.cost).toBe(200);
    p = o.progress;
    n = 0;
    const seq2 = [0.995, 0.3]; // 전설 칸(98.9~99.9)
    const o2 = ok(openBox(p, 'equipment', 1, 'ruby', () => seq2[n++ % 2]));
    expect(o2.progress.equipment.items[1]).toMatchObject({ uid: 'e2', rarity: 'legendary' });
  });
  it('신화 전용 특수능력은 전투에만(전투력 그대로), 목걸이 경험치는 반지와 더하기', () => {
    const base = withItems([item('m1', 'fang', 'legendary'), item('e2', 'fang', 'legendary')]);
    const asLeg = loadout(ok(equipItem(base, 'e2')).progress);
    const asMyth = loadout(ok(equipItem(base, 'm1')).progress);
    expect(asMyth.stats.xpMult - asLeg.stats.xpMult).toBeCloseTo(0.25);
    const claw = loadout(ok(equipItem(withItems([item('m1', 'sword', 'legendary')]), 'm1')).progress);
    expect(claw.gear.giant).toBeCloseTo(0.15);
    const ring = loadout(ok(equipItem(withItems([item('m1', 'ember', 'legendary')]), 'm1')).progress);
    expect(ring.gear.extraCards).toBe(1);
    const armor = loadout(ok(equipItem(withItems([item('m1', 'scale', 'legendary')]), 'm1')).progress);
    expect(armor.gear.guardSec).toBe(25);
  });
  it('판매: 신화 8,100G + 강화 환급', () => {
    const p = withItems([item('m1', 'sword', 'legendary')]);
    expect(ok(sellEquip(p, 'm1')).gold).toBe(8100);
  });
});

describe('신화 저장 호환 ①~④', () => {
  it('① 옛 저장(신화 없음) → 새 앱: 장비 그대로, 전설은 전설', () => {
    const old = withItems([item('e1', 'sword', 'legendary', 5), item('e2', 'ember', 'epic')], 3);
    const p = roundTrip(old);
    expect(p.equipment.items).toEqual(old.equipment.items);
    expect(p.equipment.items.map(equipRarity)).toEqual(['legendary', 'epic']);
  });
  it('② 신화 저장 → 옛 앱 불러오기·저장 → 새 앱: 여전히 신화', () => {
    const p = ok(fuseItem(withItems([item('e1', 'sword', 'legendary'), item('e2', 'sword', 'legendary'), item('e3', 'spear', 'legendary')], 4), 'e1')).progress;
    const back = roundTrip(oldAppSession(p, (q) => ok(upgradeItem(q, 'm4')).progress)); // 옛 앱에서 강화까지
    const m = back.equipment.items.find((i) => i.uid === 'm4')!;
    expect(isMythic(m)).toBe(true);
    expect(m.level).toBe(2);
  });
  it('③ 신화를 장착한 채로 ②를 되풀이: 장착·신화 유지, 능력치도 신화', () => {
    let p = ok(equipItem(withItems([item('m7', 'sword', 'legendary', 3)], 8), 'm7')).progress;
    for (let k = 0; k < 3; k++) p = roundTrip(oldAppSession(p));
    expect(p.equipment.equipped.weapon).toBe('m7');
    expect(isMythic(p.equipment.items[0])).toBe(true);
    expect(loadout(p).gear.giant).toBeCloseTo(0.15);
  });
  it('④ uid 충돌 없음: 신화·일반이 같은 번호표를 쓰고, 옛 nextUid가 작아도 겹치지 않음', () => {
    let p = withItems([], 1);
    let x = 0.123;
    const rnd = () => (x = (x * 9301 + 49297) % 233280 / 233280);
    for (let i = 0; i < 30; i++) p = ok(openBox(p, 'equipment', 10, 'ruby', rnd)).progress;
    // 강제로 신화도 몇 개 합성
    const legs = p.equipment.items.filter((i) => i.rarity === 'legendary' && !isMythic(i));
    if (legs.length >= 3) p = fuseItem(p, legs[0].uid).ok ? ok(fuseItem(p, legs[0].uid)).progress : p;
    const nums = p.equipment.items.map((i) => Number(i.uid.slice(1)));
    expect(new Set(p.equipment.items.map((i) => i.uid)).size).toBe(p.equipment.items.length);
    expect(new Set(nums).size).toBe(nums.length); // e·m 숫자도 겹치지 않음
    // 옛 앱이 nextUid를 작게 남긴 저장이어도 다음 장비는 새 번호
    const broken = roundTrip({ ...p, equipment: { ...p.equipment, nextUid: 1 } });
    const next = ok(openBox(broken, 'equipment', 1, 'ruby', rnd)).progress;
    const uids = next.equipment.items.map((i) => Number(i.uid.slice(1)));
    expect(new Set(uids).size).toBe(uids.length);
  });
});
