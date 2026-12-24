import { describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { CH2_PER_DRAGON, CH2_SKIP_ART, isDefenseBattle, preloadBattleArt } from '../src/ui/artMemory';

// art.ts는 브라우저 전용이라 그림 목록만 흉내: 챕터 2에서 빼는 그림 + 방어전도 쓰는 그림
vi.mock('../src/ui/art', () => ({
  ART_FILES: Object.fromEntries(['fx-fireball', 'fx-death-burst', 'aura-elite', 'fx-lock-break', 'fx-rock-pillar', 'fx-reverse-ring', 'zone-danger', 'fx-debris-1'].map((k) => [k, `fx/${k}.webp`])),
  LAZY_ART: /^$^/,
}));

// 2팀 로딩 줄이기(관리자팀 12/24): 챕터 2 전투에서 안 쓰는 그림을 읽지 않음 — 챕터 1은 그대로
function fakeScene(data?: unknown) {
  const queued: string[] = [];
  return { sys: { settings: { data } }, textures: { exists: () => false }, load: { image: (k: string) => queued.push(k) }, queued } as never as { queued: string[] };
}

describe('챕터 2 전투 로딩에서 빼는 그림', () => {
  it('방어전 판이면 빼고, 챕터 1 판이면 전부 읽음', () => {
    const c2 = fakeScene({ defense: { formation: [] } });
    preloadBattleArt(c2 as never, 'red');
    expect(c2.queued.sort()).toEqual(['fx-debris-1', 'fx-reverse-ring', 'fx-rock-pillar', 'zone-danger']);
    const c1 = fakeScene({ stageId: 3 });
    preloadBattleArt(c1 as never, 'red');
    expect(c1.queued).toHaveLength(7); // 자물쇠(fx-lock-break)는 12/24부터 어느 전투에서도 안 읽음(메뉴 전용)
    expect(isDefenseBattle(fakeScene(undefined) as never)).toBe(false);
  });
  it('방어전이 쓰는 그림은 빼는 목록에 없음(바위 기둥 · 역행 고리 · 위험 지대 · 처치 파편)', () => {
    for (const k of ['fx-rock-pillar', 'fx-reverse-ring', 'zone-danger', 'fx-debris-1', 'fx-unlock-rays']) expect(CH2_SKIP_ART.has(k)).toBe(false);
  });
  it('빼는 그림은 방어전 코드(src/dev)에서 쓰지 않음', () => {
    const dev = ['defense.ts', 'defenseFx.ts', 'defenseAttackFx.ts', 'defenseStrike.ts', 'defenseControl.ts', 'defenseWarnFx.ts', 'defenseBoss.ts', 'defenseMobs.ts', 'defenseLevelUp.ts']
      .map((f) => readFileSync(`src/dev/${f}`, 'utf8'))
      .join('\n');
    // 드래곤 전용 그림(CH2_PER_DRAGON)은 방어전도 출전 드래곤 것은 씀 — 방어전 preload가 따로 읽음(tests/ch2LoadTrim2)
    for (const k of CH2_SKIP_ART) if (!CH2_PER_DRAGON.includes(k)) expect(dev.includes(`'${k}'`), k).toBe(false);
  });
});
