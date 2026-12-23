import { describe, expect, it, vi } from 'vitest';

vi.mock('phaser', () => ({ default: { BlendModes: { ADD: 1 } } }));
import { ATK_RULES } from '../src/dev/defenseAttackFx';
import { STRIKES } from '../src/dev/defenseStrike';

// 기획 드래곤 개성 4-1절: 하울 · 샌드 · 스틸 · 블룸 이펙트 줄이기(보기만, 판정 그대로)
describe('챕터 2 이펙트 줄이기', () => {
  it('하울 고리 불투명도 30%, 블룸 꽃잎 시간 줄임', () => {
    expect(ATK_RULES.ringAlpha).toBe(0.3);
    expect(ATK_RULES.bloomMs).toBeLessThan(1);
    expect(ATK_RULES.bloomWarn).toBeLessThan(1);
  });
  it('샌드 · 스틸: 빛 · 잔상을 줄이고, 적 위에 그리는 적중 그림은 50% 이하', () => {
    for (const id of ['sand', 'steel'] as const) {
      const t = ATK_RULES.trim[id]!;
      expect(t.glow).toBeLessThan(1);
      expect(t.trail).toBeLessThanOrEqual(0.55); // 스틸 원반 잔상 절반
      expect(t.alpha).toBeLessThanOrEqual(0.5);
    }
  });
  it('샌드 3타 모래 폭풍 그림만 작게(반경 판정은 그대로)', () => {
    expect(STRIKES.sand.look?.size).toBeLessThan(1);
    expect(STRIKES.sand.wide).toBe(true);
  });
  it('레드 · 바하무트는 그대로, 옐로는 탄 둘레 보이는 빛만 줄임(관리자팀 12/23 — 화력 · 판정 그대로)', () => {
    for (const id of ['red', 'bahamut'] as const) expect(ATK_RULES.trim[id]).toBeUndefined();
    expect(ATK_RULES.trim.yellow).toEqual({ glow: 0.6, glowAlpha: 0.275 });
    for (const id of ['red', 'yellow', 'bahamut'] as const) expect(STRIKES[id].look).toBeUndefined();
  });
});
