import { PERMANENT_UPGRADES, type UpgradeType } from '../data/progression';

/** 심화 연구(12/23): 이 레벨을 채우면 다음 구간이 열림. 공격·생명만(maxLevel이 이보다 큰 종목) */
export const LAB_DEEP_FROM = 60;
/** 심화 연구가 열린 것을 본 종목(선물함 granted에 남김 — 기기 사이 동기화, 한 번만 연출) */
export const labDeepSeenKey = (type: UpgradeType) => `lab-deep-seen:${type}`;
/** 그 종목에 심화 구간이 있는지 */
export const hasDeep = (type: UpgradeType) => PERMANENT_UPGRADES[type].maxLevel > LAB_DEEP_FROM;
/** 화면 표시 구간: 0~60은 기본(분모 60), 60 이상이고 심화가 있으면 심화(61~100, 막대는 60을 0으로) */
export function labTier(type: UpgradeType, lv: number): { deep: boolean; from: number; to: number; ratio: number } {
  const max = PERMANENT_UPGRADES[type].maxLevel;
  if (hasDeep(type) && lv >= LAB_DEEP_FROM) return { deep: true, from: LAB_DEEP_FROM, to: max, ratio: (lv - LAB_DEEP_FROM) / (max - LAB_DEEP_FROM) };
  const to = Math.min(max, LAB_DEEP_FROM);
  return { deep: false, from: 0, to, ratio: Math.min(1, lv / to) };
}
