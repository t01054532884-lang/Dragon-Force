import { describe, expect, it } from 'vitest';
import save103 from './fixtures/save-1.0.3.json';
import { applyPermanent } from '../src/data/progression';
import { BASE_STATS } from '../src/data/stats';
import { sanitize } from '../src/systems/Progress';

// 1.0.3 저장 → 1.0.5 이어받기(fixtures/save-1.0.3.json = v1.0.3 태그 코드로 만든 저장: 골드·루비·연구소·빙하 해금·출격)
describe('저장 이어받기 1.0.3 → 1.0.5', () => {
  const p = sanitize(JSON.parse(JSON.stringify(save103)) as Record<string, unknown>);
  it('재화·연구소 레벨·드래곤·출격·단계 그대로', () => {
    expect(p.gold).toBe(12345);
    expect(p.rubies).toBe(678);
    expect(p.upgrades).toEqual({ attack: 12, hp: 8, speed: 10, pickup: 10 });
    expect(p.dragons.blue).toMatchObject({ unlocked: true, level: 15, stars: 3, fragments: 7 });
    expect(p.dragons.red).toMatchObject({ unlocked: true, level: 22, stars: 4 });
    expect(p.selectedDragonId).toBe('blue');
    expect(p.unlockedStages).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
  });
  it('1.0.4·1.0.5 새 칸은 기본값(신규 5종 잠김, 신규 드래곤 패스 기록 없음)', () => {
    for (const id of ['gears', 'silva', 'forge', 'crystal', 'bahamut'] as const) expect(p.dragons[id].unlocked).toBe(false);
    expect(p.ndPass).toEqual({ id: '', baseXp: 0, bonusXp: 0, claimed: [], pass: false, bahamut: false, pick: null });
  });
  it('연구소 레벨은 유지, 효과만 새 수치(비행 Lv.10 +3% · 흡수 Lv.10 +20%)', () => {
    const s = applyPermanent(BASE_STATS, p.upgrades);
    expect(s.speed).toBeCloseTo(BASE_STATS.speed * 1.03);
    expect(s.magnet).toBeCloseTo(BASE_STATS.magnet * 1.2);
  });
});
