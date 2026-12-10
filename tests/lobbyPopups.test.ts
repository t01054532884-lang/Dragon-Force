import { describe, expect, it } from 'vitest';
import { kstDay, runLobbyPopups, type LobbyPopup } from '../src/data/lobbyPopups';

// 1.1.0: 로비 한 번에 팝업 하나, 첫 진입 팝업(출석·패스 권유)은 하루 하나
type Step = [LobbyPopup, (then: () => void) => void];
const step = (kind: LobbyPopup, due: boolean, log: string[]): Step => [kind, (then) => {
  if (!due) return then();
  log.push(kind); // 띄움 → then은 닫힐 때(여기선 안 부름)
}];
const ALL: LobbyPopup[] = ['unlock', 'runeGift', 'dungeon', 'levelPromo', 'ndPass', 'attendance'];

describe('로비 팝업 하루 하나', () => {
  it('여러 개가 기다려도 이번 진입에는 첫 번째 하나만', () => {
    const log: string[] = [];
    let day = '';
    const shown = runLobbyPopups(ALL.map((k) => step(k, ['levelPromo', 'ndPass', 'attendance'].includes(k), log)), { dailyDone: () => day === 'D', markDaily: () => void (day = 'D') });
    expect(shown).toBe('levelPromo');
    expect(log).toEqual(['levelPromo']);
    expect(day).toBe('D');
    // 같은 날 다시 로비: 첫 진입 팝업은 더 안 뜸
    const log2: string[] = [];
    expect(runLobbyPopups(ALL.map((k) => step(k, ['ndPass', 'attendance'].includes(k), log2)), { dailyDone: () => day === 'D', markDaily: () => void (day = 'D') })).toBeNull();
    expect(log2).toEqual([]);
  });
  it('해금 축하는 하루 제한 없이 한 번에 하나, 첫 진입 팝업 날짜는 남기지 않음', () => {
    const log: string[] = [];
    let marked = 0;
    const o = { dailyDone: () => true, markDaily: () => void marked++ };
    expect(runLobbyPopups(ALL.map((k) => step(k, k === 'dungeon' || k === 'attendance', log)), o)).toBe('dungeon');
    expect(log).toEqual(['dungeon']);
    expect(marked).toBe(0);
  });
  it('띄울 게 없으면 아무것도', () => {
    expect(runLobbyPopups(ALL.map((k) => step(k, false, [])), { dailyDone: () => false, markDaily: () => {} })).toBeNull();
  });
  it('날짜는 한국 시간 기준(자정 넘으면 다음 날)', () => {
    expect(kstDay(Date.parse('2026-12-10T23:59:00+09:00'))).toBe('2026-12-10');
    expect(kstDay(Date.parse('2026-12-11T00:01:00+09:00'))).toBe('2026-12-11');
  });
});
