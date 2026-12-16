import { describe, expect, it } from 'vitest';
import { RARITIES, type Rarity } from '../src/data/economy';
import { EQUIPS, equipDef, equipValue, itemValues, sellPrice, SLOTS, type Slot } from '../src/data/equipment';
import { DRAGONS } from '../src/data/dragons';
import { loadout } from '../src/systems/Loadout';
import { defaultProgress, equipItem, fuseItem, sanitize, type EquipmentItem, type PlayerProgress } from '../src/systems/Progress';

// 1.1.3 장비 부위마다 4종(기획팀 1.1.1 업데이트 기획서 2장): 기존 8종 = 표준형, 새 8종 = 특화형
const item = (uid: string, itemId: string, rarity: Rarity = 'rare', level = 1): EquipmentItem => ({ uid, itemId, rarity, level, locked: false });
const wearing = (items: EquipmentItem[]): PlayerProgress => {
  let p: PlayerProgress = { ...defaultProgress(), equipment: { ...defaultProgress().equipment, items, nextUid: 100 } };
  for (const it of items) {
    const r = equipItem(p, it.uid);
    if (!r.ok) throw new Error(it.uid);
    p = r.progress;
  }
  return p;
};
const STD: Record<Slot, string> = { weapon: 'sword', armor: 'scale', necklace: 'fang', ring: 'ember' };

describe('장비 16종', () => {
  it('부위마다 4종(표준 2 · 특화 2), 아이디 겹침 없음, 기존 8종 아이디·이름 그대로', () => {
    expect(EQUIPS).toHaveLength(16);
    expect(new Set(EQUIPS.map((e) => e.id)).size).toBe(16);
    for (const s of SLOTS) {
      expect(EQUIPS.filter((e) => e.slot === s && !e.mods)).toHaveLength(2);
      expect(EQUIPS.filter((e) => e.slot === s && e.mods)).toHaveLength(2);
    }
    expect(EQUIPS.slice(0, 8).map((e) => e.id)).toEqual(['sword', 'spear', 'scale', 'plate', 'fang', 'rune', 'ember', 'gale']);
    expect(EQUIPS.slice(8).map((e) => e.id)).toEqual(['frost_claw', 'storm_claw', 'obsidian_mail', 'gale_mail', 'star_pendant', 'abyss_pendant', 'frost_ring', 'life_ring']);
  });

  it('기존 저장 장비 값 안 바뀜: 표준형은 equipValue와 똑같고 붙는 능력치 없음', () => {
    for (const e of EQUIPS.filter((x) => !x.mods)) {
      for (const r of RARITIES) for (const lv of [1, 5, 10]) {
        const [a, b] = equipValue(e.slot, r, lv);
        expect(itemValues(e.id, r, lv)).toEqual({ a, b, extra: null });
      }
    }
    // 예전 저장(8종만 있던 때) 그대로 불러와짐
    const old = { ...defaultProgress(), equipment: { ...defaultProgress().equipment, items: [item('a', 'sword', 'epic', 4), item('b', 'gale')], nextUid: 3 } };
    expect(sanitize(JSON.parse(JSON.stringify(old))).equipment.items).toEqual(old.equipment.items);
  });

  it('특화형: 주 능력치 ×0.8, 붙는 능력치는 등급 ×1·1.75·2.75·4 × 레벨 +5%', () => {
    expect(itemValues('frost_claw', 'common', 1)).toEqual({ a: 3.2, b: 0, extra: { stat: 'cooldown', value: 1 } });
    expect(itemValues('storm_claw', 'legendary', 10)).toEqual({ a: 18.56, b: 0, extra: { stat: 'crit', value: 5.8 } }); // 16×1.45×0.8 · 1×4×1.45
    expect(itemValues('abyss_pendant', 'rare', 1)).toEqual({ a: 8, b: 2.4, extra: { stat: 'hp', value: 3.5 } });
    expect(itemValues('life_ring', 'epic', 1)).toEqual({ a: 6, b: 4, extra: { stat: 'hp', value: 5.5 } });
  });

  it('같은 등급·레벨이면 특화형 전투력 = 표준형 ±3%(기획서 Q4: 같게)', () => {
    for (const e of EQUIPS.filter((x) => x.mods)) {
      for (const r of RARITIES) for (const lv of [1, 10]) {
        const std = loadout(wearing([item('s', STD[e.slot], r, lv)]), 'red').cp;
        const sp = loadout(wearing([item('s', e.id, r, lv)]), 'red').cp;
        expect(Math.abs(sp / std - 1), `${e.id} ${r} ${lv}`).toBeLessThanOrEqual(0.03);
      }
    }
  });

  it('특화형 능력치가 전투에 실제로 들어감', () => {
    const base = loadout(wearing([]), 'red');
    const claw = loadout(wearing([item('w', 'frost_claw', 'legendary')]), 'red');
    expect(claw.stats.attack).toBeCloseTo(DRAGONS.red.baseAttack * (1 + 0.128) + (base.stats.attack - DRAGONS.red.baseAttack));
    expect(claw.stats.cooldownMult).toBeCloseTo(base.stats.cooldownMult * (1 - 0.04));
    const ring = loadout(wearing([item('r', 'life_ring', 'common')]), 'red');
    expect(ring.stats.maxHp - base.stats.maxHp).toBeCloseTo(DRAGONS.red.baseHp * 0.02);
    const mail = loadout(wearing([item('m', 'obsidian_mail', 'rare')]), 'red');
    expect(base.stats.damageTaken - mail.stats.damageTaken).toBeCloseTo(0.02 + 0.0175); // 피해 감소 2% 그대로 + 붙는 1.75%
  });

  it('판매가는 종류와 상관없이 등급·강화로만', () => {
    for (const r of RARITIES) expect(sellPrice(item('x', 'frost_ring', r, 6))).toBe(sellPrice(item('y', 'ember', r, 6)));
  });

  it('합성: 같은 부위·같은 등급이면 종류 달라도 3개 → 고른 장비 종류', () => {
    const p = { ...defaultProgress(), equipment: { ...defaultProgress().equipment, items: [item('a', 'gale_mail'), item('b', 'scale'), item('c', 'obsidian_mail'), item('d', 'gale_mail', 'epic')], nextUid: 100 } };
    const r = fuseItem(p, 'a');
    expect(r.ok && r.item).toMatchObject({ itemId: 'gale_mail', rarity: 'epic', level: 1 });
    expect(r.ok && r.progress.equipment.items.map((i) => i.uid).sort()).toEqual(['d', 'e100']);
    expect(equipDef('gale_mail')!.slot).toBe('armor');
  });
});
