import { describe, expect, it, vi } from 'vitest';
import fx from './fixtures/save-1.1.3.json';

// 1.1.3 기기 설정(소리 · 언어 · 본 안내 · 팝업 숨김)을 챕터 2 빌드가 읽어도 그대로(관리자팀 12/24 ch2-global 4번)
const mem = new Map<string, string>();
vi.mock('../src/platform', () => ({
  PLATFORM: 'web',
  store: { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v), removeItem: (k: string) => void mem.delete(k) },
}));
const S = await import('../src/systems/Settings');

describe('설정 호환(1.1.3 → 챕터 2 빌드)', () => {
  it('1.1.3 설정의 모든 칸이 그대로', () => {
    mem.clear();
    mem.set(S.SETTINGS_KEY, JSON.stringify(fx.settings));
    const st = S.loadSettings() as unknown as Record<string, unknown>;
    for (const [k, v] of Object.entries(fx.settings)) expect(st[k], k).toEqual(v);
  });
});
