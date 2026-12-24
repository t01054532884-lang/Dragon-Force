import { describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { keepBattleDragons, releaseLobbyArt } from '../src/ui/artMemory';
// art.ts는 브라우저 전용이라 그림 목록만 흉내(탑다운 5장)
vi.mock('../src/ui/art', () => ({ ART_FILES: Object.fromEntries(['red', 'blue', 'yellow', 'green', 'black'].map((d) => [`top-${d}`, `top/${d}.webp`])), LAZY_ART: /^$^/ }));

// 2팀 ch2-perf3(관리자팀 12/24): 챕터 2 전투 첫 몇 초 · 매 프레임 멈춤 원인 고침 — 결과(판정 · 수치)는 그대로
function fakeScene(keys: string[]) {
  const have = new Set(keys);
  return { textures: { exists: (k: string) => have.has(k), remove: (k: string) => have.delete(k) }, have } as never as { textures: unknown; have: Set<string> };
}
const tops = ['top-red', 'top-blue', 'top-yellow', 'top-green', 'top-black'];

describe('보조 드래곤 그림을 판 중에 다시 읽지 않음', () => {
  it('방어전이 세 마리를 알려 두면 그 판에는 세 마리 탑다운을 남김', () => {
    const s = fakeScene(tops);
    keepBattleDragons(['red', 'blue', 'yellow']);
    releaseLobbyArt(s as never, 'red');
    for (const k of ['top-red', 'top-blue', 'top-yellow']) if (tops.includes(k)) expect(s.have.has(k)).toBe(true);
    if (tops.includes('top-green')) expect(s.have.has('top-green')).toBe(false);
  });
  it('한 번 쓰면 지움: 다음(챕터 1) 판은 출격 드래곤 것만', () => {
    const s = fakeScene(tops);
    releaseLobbyArt(s as never, 'red');
    if (tops.includes('top-blue')) expect(s.have.has('top-blue')).toBe(false);
    expect(s.have.has('top-red') || !tops.includes('top-red')).toBe(true);
  });
  it('방어전 preload가 세 마리를 알림', () => {
    expect(readFileSync('src/dev/defense.ts', 'utf8')).toContain('keepBattleDragons(this.opts.ids);');
  });
});

describe('아이템 칸 이름 맞추기는 바뀔 때만', () => {
  it('draw(매 프레임)에서 이름 · 칸 수가 같으면 글자 크기를 건드리지 않음', () => {
    const src = readFileSync('src/dev/defenseCards.ts', 'utf8');
    const draw = src.slice(src.indexOf('  draw(): void {'), src.indexOf('    const w = this.wait;'));
    expect(draw).toContain('if (u.fitKey !== fitKey) {');
    expect(draw.indexOf('setFontSize')).toBeGreaterThan(draw.indexOf('if (u.fitKey !== fitKey) {'));
  });
});

describe('그리기 셰이더 미리 만들기', () => {
  it('묶음 그림 수 1~최대마다 한 번씩 만들고, 두 번째부터는 안 함 · 내부가 없으면 조용히 건너뜀', async () => {
    const { warmQuadShaders } = await import('../src/ui/shaderWarm');
    const made: number[] = [];
    const node = { maxTexturesPerBatch: 4, cur: 0, finalizeTextureCount(c: number) { this.cur = c; }, programManager: { getCurrentProgramSuite: () => made.push(node.cur) } };
    const game = { renderer: { renderNodes: { getNode: (n: string) => (n === 'BatchHandlerQuad' ? node : null) } } };
    expect(warmQuadShaders(game as never)).toBe(4);
    expect(made).toEqual([1, 2, 3, 4]);
    expect(warmQuadShaders(game as never)).toBe(0);
    expect(readFileSync('src/dev/defense.ts', 'utf8')).toContain('warmQuadShaders(scene.game);');
  });
});
