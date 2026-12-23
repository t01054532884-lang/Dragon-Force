import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { CH2_RULES } from '../src/data/chapter2';
import { STAMINA } from '../src/systems/Stamina';
import { spendStamina } from '../src/systems/Mailbox';
import { createEntryGate, runEntry } from '../src/systems/battleEntry';
import { defaultProgress, eventState, settleRun, type PlayerProgress } from '../src/systems/Progress';
import { settleCh2, type Ch2RunInput } from '../src/systems/chapter2Reward';

// 챕터 2 입장 행동력(관리자팀 12/23): 챕터 1 enterBattle과 같은 규칙 — 출전/다시 때 CH2_RULES.stamina 한 번, 부족하면 시작 안 함, 환불 없음.
// 그리고 미션 · 기간 이벤트 판 수가 챕터 1과 같이 세지는지.
const NOW = Date.UTC(2026, 11, 15, 3); // 겨울 축제 기간(12/1~12/31 KST)
const SRC = (f: string) => fs.readFileSync(path.resolve(__dirname, '..', 'src', f), 'utf8');
const base = (): PlayerProgress => {
  const p = defaultProgress(0);
  const ds = { ...p.dragons };
  for (const id of ['red', 'yellow', 'bahamut'] as const) ds[id] = { ...ds[id], unlocked: true };
  return { ...p, dragons: ds, stamina: { value: 40, regenFrom: NOW } };
};
/** enterCh2와 같은 순서(행동력 → 시작)를 저장 없이 */
const enter = (p: PlayerProgress, started: { n: number }) => {
  let cur = p;
  const ok = runEntry(false, () => {
    const r = spendStamina(cur, CH2_RULES.stamina, NOW);
    cur = r.progress;
    return r;
  }, () => {}, () => void started.n++);
  return { ok, p: cur };
};

describe('챕터 2 입장 행동력', () => {
  it('값은 챕터 1과 같은 5(기획 문서), 쉬움 · 어려움 공통 한 값', () => {
    expect(CH2_RULES.stamina).toBe(STAMINA.entryCost);
  });
  it('입장 한 번에 5가 빠지고 시작, 부족하면 그대로 · 시작 안 함', () => {
    const s = { n: 0 };
    const a = enter(base(), s);
    expect(a.ok).toBe(true);
    expect(a.p.stamina.value).toBe(35);
    expect(s.n).toBe(1);
    const low = { ...base(), stamina: { value: 4, regenFrom: NOW } };
    const b = enter(low, s);
    expect(b.ok).toBe(false);
    expect(b.p.stamina.value).toBe(4);
    expect(s.n).toBe(1);
  });
  it('결과 화면 하나에서 [다시]를 빠르게 두 번 눌러도 한 번만', () => {
    const gate = createEntryGate();
    let p = base();
    const s = { n: 0 };
    for (let i = 0; i < 3; i++) gate.tryEnter(() => { const r = enter(p, s); p = r.p; return r.ok; });
    expect(p.stamina.value).toBe(35);
    expect(s.n).toBe(1);
  });
  it('연결: 출전 편대 · 결과 [다시]가 enterCh2를 쓰고, 값은 CH2_RULES.stamina(새 숫자 없음)', () => {
    expect(SRC('ui/entry.ts')).toMatch(/spendEntry\(now, CH2_RULES\.stamina\)/);
    const f = SRC('scenes/FormationScene.ts');
    expect(f).toMatch(/enterCh2\(this, \(\) => go\(/);
    expect(f).toMatch(/행동력 \$\{CH2_RULES\.stamina\}/);
    expect(SRC('ui/defenseResult.ts')).toMatch(/gate\.tryEnter\(\(\) => enterCh2\(scene, o0\.onRetry\)\)/);
    expect(SRC('ui/defenseResult.ts')).toMatch(/l === '다시' \? \{ sub: `행동력 \$\{CH2_RULES\.stamina\}`, icon: 'ui-energy' \}/);
    // 봇 · 측정(defenseRun)은 편대 · 결과 화면을 거치지 않아 행동력을 안 씀
    expect(SRC('dev/defense.ts')).not.toMatch(/enterCh2|spendEntry/);
  });
});

describe('챕터 2 판도 챕터 1과 같이 셈', () => {
  const ch2 = (o: Partial<Ch2RunInput> = {}): Ch2RunInput => ({
    runId: 'c2', stage: 1, clear: true, ids: ['red', 'yellow', 'bahamut'], sec: 300, normalKills: 500, eliteKills: 3, bossKilled: true, chest: { elite: true, mid: true, clear: true }, ...o,
  });
  const ch1 = (cleared: boolean, ms: number, outcome?: 'clear' | 'dead' | 'quit') =>
    settleRun(base(), 'c1', 100, undefined, { stageId: 21, cleared, elapsedMs: ms, normalKills: 500, eliteKills: 3, outcome }, NOW).progress;
  it('미션 진행(클리어 · 처치 · 출전)이 같은 판이면 같음', () => {
    expect(settleCh2(base(), ch2(), NOW).progress.missions.progress).toEqual(ch1(true, 300_000, 'clear').missions.progress);
  });
  it('이벤트 판 수: 클리어 · 패배는 +1, 포기 · 60초 미만은 0 — 챕터 1과 같음', () => {
    const ev = (p: PlayerProgress) => eventState(p).battles;
    expect(ev(settleCh2(base(), ch2(), NOW).progress)).toBe(ev(ch1(true, 300_000, 'clear')));
    expect(ev(settleCh2(base(), ch2({ clear: false, bossKilled: false }), NOW).progress)).toBe(1);
    expect(ev(settleCh2(base(), ch2({ clear: false, quit: true }), NOW).progress)).toBe(0);
    expect(ev(settleCh2(base(), ch2({ clear: false, sec: 40 }), NOW).progress)).toBe(0);
    expect(ev(ch1(false, 40_000, 'dead'))).toBe(0);
  });
});
