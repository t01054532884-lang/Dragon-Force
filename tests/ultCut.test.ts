import { describe, expect, it, vi } from 'vitest';

// 저장소는 메모리로(설정 키 하나만 씀)
const mem = new Map<string, string>();
vi.mock('../src/platform', () => ({
  PLATFORM: 'web',
  store: { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v), removeItem: (k: string) => void mem.delete(k) },
}));

const S = await import('../src/systems/Settings');

describe('필살기 컷신 설정(관리자팀 12/23)', () => {
  it('고른 값이 없으면 챕터 1 = 매번, 챕터 2 = 처음만', () => {
    mem.clear();
    expect(S.ultCutMode()).toBe('always');
    expect(S.ultCutMode(true)).toBe('first');
  });
  it('고른 값이 있으면 두 챕터 모두 그 값', () => {
    for (const m of S.ULT_CUT_MODES) {
      mem.clear();
      S.saveSettings({ ...S.loadSettings(), ultCut: m });
      expect(S.ultCutMode()).toBe(m);
      expect(S.ultCutMode(true)).toBe(m);
    }
  });
  it('설정 버튼 순서: 기본값 → 처음만 → 매번 → 끄기 → 기본값', () => {
    const seq: (string | undefined)[] = [undefined];
    for (let i = 0; i < 4; i++) seq.push(S.nextUltCut(seq[seq.length - 1] as never));
    expect(seq).toEqual([undefined, 'first', 'always', 'off', undefined]);
    expect(Object.keys(S.ULT_CUT_DESC).sort()).toEqual(['always', 'default', 'first', 'off']);
  });
  it('기본값으로 돌아가면 저장에서 ultCut이 빠짐', () => {
    mem.clear();
    S.saveSettings({ ...S.loadSettings(), ultCut: 'off' });
    const { ultCut: _u, ...rest } = S.loadSettings();
    S.saveSettings(rest);
    expect(S.loadSettings().ultCut).toBeUndefined();
    expect(S.ultCutMode()).toBe('always');
  });
});
