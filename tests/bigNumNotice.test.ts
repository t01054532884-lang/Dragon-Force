import { describe, expect, it } from 'vitest';
import { decideBigNum } from '../src/data/bigNumNotice';
import { runLobbyPopups } from '../src/data/lobbyPopups';

describe('숫자가 커졌어요 첫 로비 안내', () => {
  it('기존 이용자만 1번(새 설치는 안 띄움, 한 번 정하면 그대로)', () => {
    expect(decideBigNum(undefined, true)).toBe('pending');
    expect(decideBigNum(undefined, false)).toBe('done');
    expect(decideBigNum('done', true)).toBe('done');
    expect(decideBigNum('pending', false)).toBe('pending');
  });
  it('해금 팝업이 있으면 해금이 먼저, 안내는 다음 로비 진입 때(로비 한 번에 하나)', () => {
    const shown: string[] = [];
    const steps = (unlock: boolean) => [
      ['unlock', (t: () => void) => (unlock ? shown.push('unlock') : t())],
      ['bigNum', () => shown.push('bigNum')],
      ['attendance', () => shown.push('attendance')],
    ] as const;
    const o = { dailyDone: () => false, markDaily: () => {} };
    expect(runLobbyPopups(steps(true) as never, o)).toBe('unlock');
    expect(runLobbyPopups(steps(false) as never, o)).toBe('bigNum');
    expect(shown).toEqual(['unlock', 'bigNum']);
  });
});
