import type { BoxResult } from '../systems/Progress';
import { equipRarity } from './equipment';

/**
 * 1.1.4 개봉권 모두 열기: 결과가 많으면 같은 보상을 한 칸으로 묶어 한 화면에 보여 준다.
 * - 카드·조각·룬 조각·골드는 같은 대상끼리 개수를 더함
 * - 장비는 같은 장비·등급(신화는 전설과 따로)끼리 묶고 times(×N)로 표시
 * - 정수는 해금·보장이 있어 묶지 않음(하나씩)
 * 표시만 바꾸고 보상은 그대로(Progress.openBox가 이미 확정·저장).
 */
export type ResultGroup = { res: BoxResult; times: number };

export function groupResults(results: BoxResult[]): ResultGroup[] {
  const out: ResultGroup[] = [];
  const at = new Map<string, number>();
  for (const r of results) {
    const key =
      r.kind === 'essence' ? null
      : r.kind === 'card' || r.kind === 'fragment' ? `${r.kind}:${r.dragonId}`
      : r.kind === 'special' ? `special:${r.specialId}`
      : r.kind === 'equipment' ? `equipment:${r.item.itemId}:${equipRarity(r.item)}` // 신화는 저장 등급이 legendary라 equipRarity로 나눔(전설과 한 칸에 묶이면 신화가 안 보임)
      : 'gold';
    const i = key === null ? undefined : at.get(key);
    if (i === undefined) {
      if (key !== null) at.set(key, out.length);
      out.push({ res: { ...r } as BoxResult, times: 1 });
      continue;
    }
    const g = out[i];
    g.times++;
    const s = g.res;
    if ((s.kind === 'card' || s.kind === 'fragment' || s.kind === 'special') && r.kind === s.kind) s.count += r.count;
    else if (s.kind === 'gold' && r.kind === 'gold') s.gold += r.gold;
  }
  return out;
}
