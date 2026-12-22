import type { Rarity } from './economy';

/**
 * 신화 등급(기획팀 장비개편 v0.3, 제작자 확정 2026-12-21 — 챕터 2 합본 출시).
 * 저장 호환(문서 1-6): 저장 값은 rarity 'legendary' 그대로 + uid 앞 'm'(예: m123). 옛 앱은 uid를 글자 그대로 저장하니 신화 표시가 사라지지 않고,
 * 옛 앱 화면에서는 전설로 보인다. 코드 안 등급은 장비 전용 EquipRarity로만 — 드래곤 쪽 Rarity·RARITIES는 건드리지 않는다.
 */
export type EquipRarity = Rarity | 'mythic';
export const EQUIP_RARITIES: EquipRarity[] = ['common', 'rare', 'epic', 'legendary', 'mythic'];
export const MYTHIC_UID_PREFIX = 'm';
export const isMythic = (it: { rarity: string; uid?: string }): boolean => it.rarity === 'legendary' && !!it.uid && it.uid.startsWith(MYTHIC_UID_PREFIX);
/** 장비 하나의 실제 등급(신화 포함) */
export const equipRarity = (it: { rarity: Rarity; uid?: string }): EquipRarity => (isMythic(it) ? 'mythic' : it.rarity);
/** 새 장비 uid(신화면 'm', 아니면 'e' + 번호 — 번호는 같은 nextUid를 써서 겹치지 않음) */
export const equipUid = (r: EquipRarity, n: number): string => `${r === 'mythic' ? MYTHIC_UID_PREFIX : 'e'}${n}`;
/** 저장할 rarity(신화는 'legendary') */
export const storedRarity = (r: EquipRarity): Rarity => (r === 'mythic' ? 'legendary' : r);
export const EQUIP_RARITY_LABEL: Record<EquipRarity, string> = { common: '일반', rare: '희귀', epic: '영웅', legendary: '전설', mythic: '신화' };
/** 신화 색: 얼음빛 흰색 → 하늘빛(제작자 12/22 1안 무지개 다이아 그림에 맞춤). 밝은 색이라 어두운 바탕에만 글자로 쓴다 */
export const MYTHIC_COLOR = { from: 0xe4f4ff, to: 0x7fe3ff } as const;

// 개발 6단계 v1.2 8장 — 장비 4슬롯 · Lv.1~10 · 동일 장비 3개 합성.
// 무기 공격력·갑옷 HP 기본치와 +5%/Lv은 원문. 강화비는 제작자 임시(Lv.1→2 100G, 단계마다 ×1.25, 올림).
// 갑옷 피해 감소·목걸이·반지 수치와 장비 종류(슬롯마다 2종)는 AI 1차안. 모두 임시 밸런스 수치.

export type Slot = 'weapon' | 'armor' | 'necklace' | 'ring';
export const SLOTS: Slot[] = ['weapon', 'armor', 'necklace', 'ring'];
// 슬롯 이름(제작자 결정 2026-11-18): 드래곤이 검을 드는 게 어색해 무기 → 발톱 장식, 갑옷 → 비늘 갑주. 저장 키(weapon·armor)는 호환 때문에 그대로.
export const SLOT_LABEL: Record<Slot, string> = { weapon: '발톱 장식', armor: '비늘 갑주', necklace: '목걸이', ring: '반지' };
export const SLOT_ICON: Record<Slot, string> = { weapon: '⚔', armor: '⬟', necklace: '◈', ring: '◉' };

export interface EquipDef {
  id: string;
  name: string;
  slot: Slot;
  /** 1.1.3 특화형: 부위 능력치 a·b 배율(0.8 또는 1)과 붙는 능력치(일반 Lv.1 값). 없으면 표준형(기존 8종) */
  mods?: { a: number; b: number; extra: { stat: ExtraStat; value: number } };
}
/** 특화형 장비에 붙는 능력치(모두 이미 게임에 있는 능력치, Loadout이 더함) */
export type ExtraStat = 'attack' | 'hp' | 'skillDamage' | 'cooldown' | 'crit' | 'damageReduce' | 'move';
export const EXTRA_STAT_LABEL: Record<ExtraStat, string> = { attack: '공격력', hp: '최대 HP', skillDamage: '스킬 피해', cooldown: '쿨타임 감소', crit: '치명타', damageReduce: '피해 감소', move: '이동속도' };
const sp = (a: number, b: number, stat: ExtraStat, value: number) => ({ a, b, extra: { stat, value } });
export const EQUIPS: EquipDef[] = [
  { id: 'sword', name: '용린 발톱', slot: 'weapon' }, // 아이디(sword 등)는 저장 호환 때문에 그대로
  { id: 'spear', name: '화룡 발톱', slot: 'weapon' },
  { id: 'scale', name: '용린 갑주', slot: 'armor' },
  { id: 'plate', name: '화룡 갑주', slot: 'armor' },
  { id: 'fang', name: '송곳니 목걸이', slot: 'necklace' },
  { id: 'rune', name: '룬 목걸이', slot: 'necklace' },
  { id: 'ember', name: '불씨 반지', slot: 'ring' },
  { id: 'gale', name: '돌풍 반지', slot: 'ring' },
  // 1.1.3 특화형 8종(기획팀 1.1.1 업데이트 기획서 2-1, 수치 임시): 주 능력치 ×0.8 + 이미 있는 능력치 하나. 전투력은 표준형과 같게(Q4)
  { id: 'frost_claw', name: '서리 발톱', slot: 'weapon', mods: sp(0.8, 1, 'cooldown', 1) },
  { id: 'storm_claw', name: '뇌명 발톱', slot: 'weapon', mods: sp(0.8, 1, 'crit', 1) },
  { id: 'obsidian_mail', name: '흑요석 갑주', slot: 'armor', mods: sp(0.8, 1, 'damageReduce', 1) },
  { id: 'gale_mail', name: '바람깃 갑주', slot: 'armor', mods: sp(0.8, 1, 'move', 2) },
  { id: 'star_pendant', name: '별빛 목걸이', slot: 'necklace', mods: sp(0.8, 1, 'attack', 1) },
  { id: 'abyss_pendant', name: '심연 목걸이', slot: 'necklace', mods: sp(1, 0.8, 'hp', 2) },
  { id: 'frost_ring', name: '서리 반지', slot: 'ring', mods: sp(0.8, 1, 'skillDamage', 2) },
  { id: 'life_ring', name: '생명 반지', slot: 'ring', mods: sp(1, 0.8, 'hp', 2) },
];
export const equipDef = (id: string) => EQUIPS.find((e) => e.id === id);

/**
 * 영웅·전설 장비 추가 능력(제작자 요청 2026-11-22: "영웅 이상부터는 흡혈 같은 추가 능력"). 수치는 AI 1차안.
 * 장비는 계정 하나에 한 벌 — 장착하면 어느 드래곤으로 출격해도 적용(드래곤마다 따로 끼지 않음).
 */
export const EQUIP_BONUS: Record<Slot, { name: string; unit: string; epic: number; legendary: number; mythic: number; text: (v: number) => string }> = {
  weapon: { name: '흡혈', unit: '%', epic: 1, legendary: 2, mythic: 3, text: (v) => `기본 공격 피해의 ${v}% 회복(1초에 최대 HP 1%까지)` },
  armor: { name: '가시', unit: '%', epic: 20, legendary: 40, mythic: 60, text: (v) => `나를 때린 적에게 받은 피해의 ${v}% 되돌림` },
  necklace: { name: '치명타 피해', unit: '%p', epic: 20, legendary: 40, mythic: 60, text: (v) => `치명타 피해 +${v}%p` },
  ring: { name: '경험치 획득', unit: '%', epic: 10, legendary: 20, mythic: 30, text: (v) => `전투 경험치 +${v}%` },
};

/** 장비 하나의 추가 능력 값(일반·희귀는 0, 신화 = 전설 × 1.5 확정 12/21) */
export function equipBonus(slot: Slot, rarity: EquipRarity | string): number {
  const b = EQUIP_BONUS[slot];
  return rarity === 'mythic' ? b.mythic : rarity === 'legendary' ? b.legendary : rarity === 'epic' ? b.epic : 0;
}

/**
 * 신화 전용 특수능력(부위마다 하나, 확정 12/21). 전투에서만 켜지고 전투력(CP)에는 안 들어간다.
 * 발톱 = 거인 사냥(엘리트·보스에게 주는 피해 +15%) · 갑주 = 용의 비늘막(25초마다 한 번 피해를 막음, 수호막과 겹치면 수호막 먼저)
 * 목걸이 = 경험치 +25%(반지 경험치와 더하기) · 반지 = 레벨업 카드 선택지 3 → 4장
 */
export const MYTHIC_SPECIAL: Record<Slot, { name: string; value: number; text: string }> = {
  weapon: { name: '거인 사냥', value: 15, text: '엘리트·보스에게 주는 피해 +15%' },
  armor: { name: '용의 비늘막', value: 25, text: '25초마다 한 번 받는 피해를 막아요' },
  necklace: { name: '경험치 획득', value: 25, text: '전투 경험치 +25%' },
  ring: { name: '행운의 선택', value: 1, text: '레벨업 카드 선택지 +1장' },
};

/** 등급별 Lv.1 기본치. 한 슬롯에 두 능력치(a·b) */
export const EQUIP_BASE: Record<Slot, { a: string; b: string; unitA: string; unitB: string; values: Record<EquipRarity, [number, number]> }> = {
  // v1.3(제작자 2026-11-18): 고정값(+5~30, HP +20~110) 폐기 → 드래곤 기본 공격력·HP에 대한 비율 보너스 4/7/11/16%.
  // 무기 = 공격력 %, 갑옷 = HP %(해석: AI). 연구소·영구 레벨·승급 %와 같은 자리에 더한다(합산 규칙 유지).
  weapon: { a: '공격력', b: '', unitA: '%', unitB: '', values: { common: [4, 0], rare: [7, 0], epic: [11, 0], legendary: [16, 0], mythic: [22, 0] } }, // 신화 [임시, 봇 측정 뒤 조정]
  armor: { a: '최대 HP', b: '피해 감소', unitA: '%', unitB: '%', values: { common: [4, 1], rare: [7, 2], epic: [11, 3], legendary: [16, 5], mythic: [22, 7] } }, // 피해 감소는 v1.2 AI 1차안 유지
  necklace: { a: '스킬 피해', b: '쿨타임 감소', unitA: '%', unitB: '%', values: { common: [4, 2], rare: [8, 3], epic: [12, 5], legendary: [18, 8], mythic: [25, 11] } }, // AI 1차안
  ring: { a: '치명타', b: '이동속도', unitA: '%', unitB: '%', values: { common: [2, 2], rare: [4, 3], epic: [6, 5], legendary: [10, 8], mythic: [14, 11] } }, // AI 1차안
};

export const EQUIP_RULES = {
  maxLevel: 10,
  perLevel: 0.05, // +5%/Lv(원문): 값 = 기본치 × (1 + 0.05 × (Lv−1))
  fuseCount: 3, // 같은 장비·같은 등급 3개 → 한 등급 위 1개(Lv.1)
  /** 강화비: Lv.1→2 100G, 이후 ×1.25, 올림(제작자 임시). 등급과 무관 */
  upgradeCost: (level: number) => Math.ceil(100 * Math.pow(1.25, level - 1)),
};

/**
 * 안 쓰는 장비 골드 판매(1.0.9, 기획팀 장비판매 가격표 — 제작자 지시 "연구소 60레벨 대응", 수치 임시).
 * 판매가 = 등급 기본가 + 강화에 쓴 골드 × 50%(내림). 기본가는 합성 비율(×3)과 같아 팔아도 합성해도 골드 손해 없음.
 * confirmAt: 이 등급 이상이거나 이 레벨 이상이면 확인 창을 한 번 더 띄움.
 */
export const EQUIP_SELL = {
  base: { common: 100, rare: 300, epic: 900, legendary: 2700, mythic: 8100 } as Record<EquipRarity, number>, // 신화 = 전설 × 3
  upgradeRefund: 0.5,
  confirmRarity: ['epic', 'legendary', 'mythic'] as EquipRarity[],
  confirmLevel: 5,
};
/** 강화에 쓴 골드 합(Lv.1 → level) */
export const upgradeSpent = (level: number): number => {
  let s = 0;
  for (let l = 1; l < level; l++) s += EQUIP_RULES.upgradeCost(l);
  return s;
};
export const sellPrice = (it: { rarity: Rarity; level: number; uid?: string }): number => EQUIP_SELL.base[equipRarity(it)] + Math.floor(EQUIP_SELL.upgradeRefund * upgradeSpent(it.level));
export const sellNeedsConfirm = (it: { rarity: Rarity; level: number; uid?: string }): boolean => EQUIP_SELL.confirmRarity.includes(equipRarity(it)) || it.level >= EQUIP_SELL.confirmLevel;

/**
 * 소수점 규칙 하나로 통일(원문 요구): 모든 장비 수치(%)는 소수 둘째 자리 반올림. 화면·전투·전투력 모두 이 값을 쓴다.
 * v1.3에서 % 보너스로 바뀌며 둘째 자리로 바꿈(희귀 7% × 1.45 = 10.15%가 10.1로 잘리지 않게).
 */
export const round2 = (v: number) => Math.round(v * 100 + 1e-9) / 100;

export function equipValue(slot: Slot, rarity: EquipRarity, level: number): [number, number] {
  const [a, b] = EQUIP_BASE[slot].values[rarity];
  const m = 1 + EQUIP_RULES.perLevel * (level - 1);
  return [round2(a * m), round2(b * m)];
}

/** 특화형 붙는 능력치의 등급 배율(주 능력치 4→7→11→16%와 같은 비율 ×1·×1.75·×2.75·×4, 기획서 2-1) */
export const EXTRA_RARITY_MULT: Record<EquipRarity, number> = { common: 1, rare: 1.75, epic: 2.75, legendary: 4, mythic: 5.5 };

/**
 * 장비 한 개의 실제 값(1.1.3): 표준형은 equipValue 그대로, 특화형은 a·b에 배율을 곱하고(둘째 자리 반올림) 붙는 능력치를 더한다.
 * 붙는 능력치 = 일반 Lv.1 값 × 등급 배율 × (1 + 5%×(Lv−1)).
 */
export function itemValues(itemId: string, rarity: EquipRarity, level: number): { a: number; b: number; extra: { stat: ExtraStat; value: number } | null } {
  const d = equipDef(itemId)!;
  const [a, b] = equipValue(d.slot, rarity, level);
  if (!d.mods) return { a, b, extra: null };
  const m = 1 + EQUIP_RULES.perLevel * (level - 1);
  return { a: round2(a * d.mods.a), b: round2(b * d.mods.b), extra: { stat: d.mods.extra.stat, value: round2(d.mods.extra.value * EXTRA_RARITY_MULT[rarity] * m) } };
}

export const NEXT_RARITY: Record<EquipRarity, EquipRarity | null> = { common: 'rare', rare: 'epic', epic: 'legendary', legendary: 'mythic', mythic: null };
/** 이 장비를 합성하면 나오는 등급(전설 3 → 신화, 신화끼리는 합성 없음) */
export const nextEquipRarity = (it: { rarity: Rarity; uid?: string }): EquipRarity | null => NEXT_RARITY[equipRarity(it)];

/**
 * 장비 오라(제작자 결정 2026-11-24: 장비를 몸에 그리지 않고 제단 오라·장비 아이콘 궤도로 보여 줌).
 * 4부위를 모두 끼었을 때, 끼운 장비 중 가장 낮은 등급이 오라 등급. 희귀 미만이거나 빈 칸이 있으면 오라 없음.
 */
export function equipAuraRarity(worn: (EquipRarity | null | undefined)[]): Exclude<EquipRarity, 'common'> | null {
  if (worn.length < 4 || worn.some((r) => !r)) return null;
  const order = EQUIP_RARITIES;
  const low = order[Math.min(...worn.map((r) => order.indexOf(r!)))];
  return low === 'common' ? null : low;
}
