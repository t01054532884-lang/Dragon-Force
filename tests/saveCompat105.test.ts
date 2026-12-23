import { describe, expect, it } from 'vitest';
import save103 from './fixtures/save-1.0.3.json';
import save104 from './fixtures/save-1.0.4.json';
import { sanitize, SAVE_VERSION } from '../src/systems/Progress';

// 1.0.5 전투 스킬 10종(축소안 2 집중 확인 3번): 1.0.3·1.0.4 저장을 불러와도 진행도·받은 상자·재화가 그대로.
// 전투 스킬·진화는 판 안에서만 쓰여 저장에 새 칸이 없다 → 예전 저장의 모든 칸이 그대로 돌아와야 한다.
describe('저장 호환(1.0.3 · 1.0.4 → 1.0.5 전투 스킬)', () => {
  for (const [name, raw] of [['1.0.3', save103], ['1.0.4', save104]] as const) {
    it(`${name} 저장의 모든 칸이 그대로`, () => {
      const old = JSON.parse(JSON.stringify(raw)) as Record<string, unknown>;
      const p = sanitize(JSON.parse(JSON.stringify(raw))) as unknown as Record<string, unknown>;
      // 저장 버전 번호만 올라감(1.0.9 v5: 던전 칸 추가)
      // 새 드래곤 칸(챕터 2 신규 시제품 nd2b · nd2c)은 기본값으로 덧붙고 예전 칸은 그대로
      for (const k of Object.keys(old)) if (k === 'dragons') expect(p[k], k).toMatchObject(old[k] as object); else expect(p[k], k).toEqual(k === 'saveVersion' ? SAVE_VERSION : old[k]);
    });
  }
  it('1.0.4 저장: 신규 드래곤·난이도 진행·출격 그대로', () => {
    const p = sanitize(JSON.parse(JSON.stringify(save104)));
    expect(p.dragons.gears).toMatchObject({ unlocked: true, level: 8, stars: 2, fragments: 11 });
    expect(p.dragons.bahamut.unlocked).toBe(true);
    expect(p.selectedDragonId).toBe('gears');
    expect(p.difficulty.easy.cleared).toHaveLength(11);
    expect(p.difficulty.hard.cleared).toEqual([1]);
    expect(p.gold).toBe(54321);
  });
});
