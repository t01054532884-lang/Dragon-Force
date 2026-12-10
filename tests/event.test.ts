import { describe, expect, it } from 'vitest';
import { WINTER_2026 as EV, WINTER_DRAGON } from '../src/data/events';
import { DRAGONS } from '../src/data/dragons';
import {
  claimAttendance, attendedDaysCount, claimAllGiftsWithEssence, rouletteMilestoneGiftId,
  attendanceDays, defaultProgress, eventActive, eventRng, eventState, loadProgress, pickRoulette, SAVE_KEY, saveProgress, settleRun, spinRoulette,
  spinsAvailable, type PlayerProgress, type RunRecord, type Store,
} from '../src/systems/Progress';
import { addGift } from '../src/systems/Mailbox';

const KST = (s: string) => Date.parse(`${s}+09:00`);
const DEC5 = KST('2026-12-05T12:00:00');
const mem = (): Store => {
  const d = new Map<string, string>();
  return { getItem: (k) => d.get(k) ?? null, setItem: (k, v) => void d.set(k, v) };
};
const run = (o: Partial<RunRecord> = {}): RunRecord => ({ stageId: 1, cleared: false, elapsedMs: 120_000, normalKills: 50, eliteKills: 0, dragonId: 'red', outcome: 'dead', ...o });
/** 이벤트 전투 n판 정산 */
const battles = (p: PlayerProgress, n: number, o: Partial<RunRecord> = {}, now = DEC5, tag = 'b') => {
  let q = p;
  for (let i = 0; i < n; i++) q = settleRun(q, `${tag}${i}`, 10, undefined, run(o), now).progress;
  return q;
};

describe('겨울 축제 기간(KST, 끝 시각 제외)', () => {
  it('12/1 00:00 시작 ~ 1/1 00:00 직전까지', () => {
    expect(eventActive(KST('2026-11-25T23:59:59'))).toBe(false); // 행운 룰렛은 출시(11/26)부터
    expect(eventActive(KST('2026-11-26T00:00:00'))).toBe(true);
    expect(eventActive(KST('2026-12-31T23:59:59'))).toBe(true);
    expect(eventActive(KST('2027-01-01T00:00:00'))).toBe(false);
  });
});

describe('행운 룰렛 진행', () => {
  it('정상 종료(클리어·사망·시간 초과) + 60초 이상만 1판, 5판마다 1회', () => {
    let p = battles(defaultProgress(), 2, { outcome: 'clear', cleared: true }, DEC5, 'c');
    p = battles(p, 2, { outcome: 'timeout' }, DEC5, 't');
    p = battles(p, 1, { outcome: 'dead' }, DEC5, 'd');
    expect(eventState(p).battles).toBe(5);
    expect(spinsAvailable(eventState(p))).toBe(1);
  });
  it('자발적 포기·60초 미만·이벤트 기간 밖은 세지 않음', () => {
    let p = battles(defaultProgress(), 3, { outcome: 'quit' }, DEC5, 'q');
    p = battles(p, 3, { elapsedMs: 59_999 }, DEC5, 's');
    p = battles(p, 3, {}, KST('2026-11-25T12:00:00'), 'n'); // 출시(11/26) 전
    expect(p.events[EV.id]?.battles ?? 0).toBe(0);
  });
  it('같은 전투(같은 runId)는 한 번만', () => {
    let p = settleRun(defaultProgress(), 'same', 10, undefined, run(), DEC5).progress;
    p = settleRun(p, 'same', 10, undefined, run(), DEC5).progress;
    expect(eventState(p).battles).toBe(1);
  });
});

describe('룰렛 추첨', () => {
  it('설정 확률 합 100%, 루비 기대값 19.2 → 30회 576', () => {
    expect(EV.roulette.reduce((a, r) => a + r.weight, 0)).toBe(100);
    const ev = EV.roulette.reduce((a, r) => a + (r.rubies ?? 0) * (r.weight / 100), 0);
    expect(ev).toBeCloseTo(19.2);
    expect(ev * 30).toBeCloseTo(576);
  });
  it('겨울 축제 드래곤 = 워터(영웅): 정수 2% · 조각 5개 칸 4개(각 5%) · 루비 78%', () => {
    expect(WINTER_DRAGON).toBe('blue');
    expect(DRAGONS[WINTER_DRAGON].rarity).toBe('epic');
    const frag = EV.roulette.filter((r) => r.fragments);
    expect(frag.map((r) => [r.fragments, r.weight])).toEqual([[5, 5], [5, 5], [5, 5], [5, 5]]);
    expect(EV.roulette.filter((r) => r.dragonEssence).map((r) => r.weight)).toEqual([2]);
    expect(EV.roulette.filter((r) => r.rubies).reduce((a, r) => a + r.weight, 0)).toBe(78);
    expect(EV.roulette.some((r) => r.essence)).toBe(false); // 예전 희귀·영웅 정수 상자 칸은 없음
  });
  it('조각 칸은 워터 조각 +5, 정수 칸은 없으면 해금·있으면 조각 +50', () => {
    // 칸마다 그 칸이 나오는 시드를 찾아 돌린다
    const findSeed = (pred: (id: string) => boolean) => {
      for (let s = 1; s < 100_000; s++) if (pred(pickRoulette(eventRng(s, 0)()).id)) return s;
      throw new Error('seed');
    };
    const withSeed = (p: PlayerProgress, seed: number) => ({ ...p, events: { ...p.events, [EV.id]: { ...eventState(p), seed } } });
    const base = battles(defaultProgress(), 5);
    const fragSeed = findSeed((id) => id.startsWith('frag'));
    const a = spinRoulette(withSeed(base, fragSeed), DEC5);
    if (!a.ok) throw new Error(a.reason);
    expect(a.fragments).toEqual({ dragonId: 'blue', count: 5 });
    expect(a.progress.dragons.blue.fragments).toBe(base.dragons.blue.fragments + 5);
    expect(a.progress.rubies).toBe(base.rubies);

    const essSeed = findSeed((id) => id === 'essence');
    const b = spinRoulette(withSeed(base, essSeed), DEC5);
    if (!b.ok) throw new Error(b.reason);
    expect(base.dragons.blue.unlocked).toBe(false);
    expect(b.essence).toEqual({ dragonId: 'blue', isNew: true, fragments: 0 });
    expect(b.progress.dragons.blue.unlocked).toBe(true);

    const owned = { ...base, dragons: { ...base.dragons, blue: { ...base.dragons.blue, unlocked: true } } };
    const c = spinRoulette(withSeed(owned, essSeed), DEC5);
    if (!c.ok) throw new Error(c.reason);
    expect(c.essence).toEqual({ dragonId: 'blue', isNew: false, fragments: 50 });
    expect(c.progress.dragons.blue.fragments).toBe(owned.dragons.blue.fragments + 50);
  });
  it('100만 회: 각 칸이 설정 확률 ±3% 안(난수 경계 검증)', () => {
    const count: Record<string, number> = {};
    let seed = 12345;
    const N = 1_000_000;
    for (let i = 0; i < N; i++) {
      const r = eventRng(seed, i)();
      const k = pickRoulette(r).id;
      count[k] = (count[k] ?? 0) + 1;
    }
    for (const r of EV.roulette) expect(Math.abs(count[r.id] / N - r.weight / 100) / (r.weight / 100)).toBeLessThan(0.03);
    seed++;
  });
  it('같은 시드·같은 회차면 같은 결과(다시 시도해도 안 바뀜)', () => {
    const p = battles(defaultProgress(), 5);
    const a = spinRoulette(p, DEC5);
    const b = spinRoulette(p, DEC5);
    expect(a.ok && b.ok && a.reward.id === b.reward.id).toBe(true);
    if (!a.ok) return;
    expect(spinRoulette(a.progress, DEC5)).toMatchObject({ ok: false, reason: 'spins' });
  });
  it('정수 확정 상자는 소환 천장 카운터를 바꾸지 않음, 루비는 이벤트 뒤에도 남음', () => {
    let p = battles({ ...defaultProgress(), summon: { tenPity: 4, legendaryPity: 33, legacyTickets: 5, totalOpens: 9 } }, 150);
    for (let i = 0; i < 30; i++) {
      const r = spinRoulette(p, DEC5);
      if (!r.ok) throw new Error(r.reason);
      p = r.progress;
    }
    expect(p.summon).toEqual({ tenPity: 4, legendaryPity: 33, legacyTickets: 5, totalOpens: 9 });
    const s = mem();
    saveProgress(s, p);
    const after = loadProgress(s); // 이벤트가 끝난 뒤 다시 열어도
    expect(after.rubies).toBe(p.rubies);
    expect(spinRoulette(after, KST('2027-01-01T00:00:00'))).toMatchObject({ ok: false, reason: 'ended' });
  });
});

describe('룰렛 누적 보상', () => {
  it('5·10·20·30회 도달 때 한 번씩 선물함으로(1.1.0): 루비 100+200+400+700 = 1,400 + 영웅 정수 1, 바로 지급 없음', () => {
    let p = battles(defaultProgress(), 150);
    let rubiesFromSpins = 0;
    const got: number[] = [];
    for (let i = 0; i < 30; i++) {
      const before = p.rubies;
      const r = spinRoulette(p, DEC5);
      if (!r.ok) throw new Error();
      p = r.progress;
      rubiesFromSpins += r.reward.rubies ?? 0;
      expect(p.rubies - before).toBe(r.reward.rubies ?? 0); // 누적 보상 루비는 여기서 안 들어옴
      if (r.milestone) {
        got.push(r.milestone.spins);
        expect(r.milestone.toMailbox).toBe(true);
      }
    }
    expect(got).toEqual([5, 10, 20, 30]);
    expect(eventState(p).milestones).toEqual([5, 10, 20, 30]);
    const gifts = p.mailbox.gifts.filter((g) => g.id.startsWith('roulette-ms:'));
    expect(gifts.filter((g) => g.kind === 'rubies').reduce((a, g) => a + g.amount, 0)).toBe(1400);
    expect(gifts.filter((g) => g.kind === 'epicEssence').map((g) => g.amount)).toEqual([1]);
    // 선물함에서 모두 받기 → 루비 1,400 + 영웅 드래곤 하나(없으면 해금, 있으면 조각)
    const before = p.rubies;
    const c = claimAllGiftsWithEssence(p, DEC5, () => 0.5);
    expect(c.progress.rubies - before).toBe(1400 + c.claimed.filter((g) => !g.id.startsWith('roulette-ms:') && g.kind === 'rubies').reduce((a, g) => a + g.amount, 0));
    expect(c.essences).toHaveLength(1);
    expect(DRAGONS[c.essences[0].dragonId].rarity).toBe('epic');
    expect(c.essences[0].isNew ? c.progress.dragons[c.essences[0].dragonId].unlocked : c.essences[0].fragments > 0).toBe(true);
    expect(rubiesFromSpins).toBeGreaterThan(0);
  });
  it('이미 바로 받은 사람(1.0.x에서 milestones 기록)은 선물이 다시 오지 않음 · 같은 구간 선물 id는 한 번만', () => {
    let p = battles(defaultProgress(), 150);
    p = { ...p, events: { ...p.events, [EV.id]: { ...eventState(p), spinsUsed: 4, milestones: [5] } } }; // 예전 버전에서 5회 보상을 이미 받음(기록만 남은 상태 가정)
    const r = spinRoulette(p, DEC5);
    if (!r.ok) throw new Error();
    expect(r.milestone).toBeUndefined();
    expect(r.progress.mailbox.gifts.some((g) => g.id.startsWith('roulette-ms:'))).toBe(false);
    const g = { id: rouletteMilestoneGiftId(5), kind: 'rubies' as const, amount: 100, title: 't', source: 's', sender: 'system' as const, createdAt: DEC5, expiresAt: null };
    const once = addGift(p, g).progress;
    expect(addGift(once, g).added).toBe(false);
  });
});

describe('크리스마스 출석(12/10~12/31 22일, 달력 기준 — 2026-11-25, 기간·루비 12/6 변경)', () => {
  it('22일 개근 = 1,850 × 3 + 100 = 5,650루비, 하루 한 번만', () => {
    let p = defaultProgress();
    for (let d = 10; d <= 31; d++) {
      const now = KST(`2026-12-${d}T09:00:00`);
      const r = claimAttendance(p, now);
      if (!r.ok) throw new Error(`${d}일 ${r.reason}`);
      expect(r.day).toBe(d - 9);
      p = r.progress;
      expect(claimAttendance(p, now)).toMatchObject({ ok: false, reason: 'claimed' });
    }
    expect(attendanceDays()).toBe(22);
    expect(p.rubies).toBe(5_650);
    expect(EV.attendance.reduce((a, b) => a + b, 0)).toBe(1_850);
  });
  it('KST 자정에 갱신, 빠진 날 보상은 사라짐(1일차 받고 2일차 빠지면 3일차엔 3일차 보상)', () => {
    let p = defaultProgress();
    const a = claimAttendance(p, KST('2026-12-10T23:59:59'));
    if (!a.ok) throw new Error();
    expect(a.rubies).toBe(100);
    p = a.progress;
    const c = claimAttendance(p, KST('2026-12-12T00:00:00')); // 12/11 빠짐
    expect(c.ok && c.day).toBe(3);
    expect(c.ok && c.rubies).toBe(200);
    const late = claimAttendance(c.ok ? c.progress : p, KST('2026-12-17T10:00:00')); // 8일차 = 다시 100
    expect(late.ok && late.rubies).toBe(100);
  });
  it('1.0.7(12/18 시작)에서 받은 기록이 있어도 이중 수령·누적 꼬임 없음', () => {
    // 1.0.7 저장: 12/18·12/19에 받음(옛 표 기준) + 시계 오류로 남은 기간 밖 날짜 1개, 같은 날짜 중복 1개
    const s = mem();
    const old = defaultProgress();
    const st = eventState(old);
    old.events = { ...old.events, [EV.id]: { ...st, attendance: ['2026-12-18', '2026-12-19', '2026-12-19', '2026-11-30'] } };
    s.setItem(SAVE_KEY, JSON.stringify(old));
    let p = loadProgress(s);
    expect(attendedDaysCount(p)).toBe(2); // 기간 안 서로 다른 날만
    // 이미 받은 12/18은 1.0.8에서도 다시 못 받음
    expect(claimAttendance(p, KST('2026-12-18T20:00:00'))).toMatchObject({ ok: false, reason: 'claimed' });
    // 12/20은 달력 기준 11일차 → 11일차 = 7일 표 4번째(250) 한 번
    const r = claimAttendance(p, KST('2026-12-20T09:00:00'));
    expect(r.ok && r.day).toBe(11);
    expect(r.ok && r.rubies).toBe(250);
    if (!r.ok) throw new Error();
    p = r.progress;
    expect(claimAttendance(p, KST('2026-12-20T23:00:00'))).toMatchObject({ ok: false, reason: 'claimed' });
    expect(attendedDaysCount(p)).toBe(3);
  });
  it('기간 밖에는 받을 수 없음(룰렛 기간인 12/1~12/9에도 출석은 아직)', () => {
    expect(claimAttendance(defaultProgress(), KST('2026-11-30T12:00:00'))).toMatchObject({ ok: false, reason: 'notYet' });
    expect(claimAttendance(defaultProgress(), KST('2026-12-09T23:59:59'))).toMatchObject({ ok: false, reason: 'notYet' });
    expect(eventActive(KST('2026-12-05T12:00:00'))).toBe(true);
    expect(claimAttendance(defaultProgress(), KST('2027-01-01T00:00:00'))).toMatchObject({ ok: false, reason: 'ended' });
  });
});

describe('이벤트 경제 목표(22일 출석 + 룰렛 30회)', () => {
  it('출석 5,650 + 누적 1,400 + 추첨 기대 576 = 7,626루비', () => {
    const ev = EV.roulette.reduce((a, r) => a + (r.rubies ?? 0) * (r.weight / 100), 0) * 30;
    const total = 5_650 + EV.milestones.reduce((a, m) => a + m.rubies, 0) + ev;
    expect(Math.round(total)).toBe(7_626);
  });
  it('저장 이어받기: 이벤트 기록이 없는 저장도 그대로 열림', () => {
    const s = mem();
    s.setItem(SAVE_KEY, JSON.stringify({ ...defaultProgress(), events: undefined }));
    expect(loadProgress(s).events).toEqual({});
  });
});

// 1.1.0 화면 개편: 행운 룰렛 → 드래곤 알 부화 연출(2팀). 그림만 바뀌고 확률·순서·누적 보상·추첨 결과는 그대로여야 함
describe('알 부화 연출로 바꿔도 룰렛 규칙은 그대로', () => {
  it('칸 표(순서·가중치·보상)와 누적 보상 구간이 1.0.x와 같음', () => {
    expect(EV.roulette.map((r) => [r.id, r.weight, r.rubies ?? r.fragments ?? (r.dragonEssence ? 'essence' : null)])).toEqual([
      ['r10', 22, 10], ['frag1', 5, 5], ['r20', 22, 20], ['frag2', 5, 5], ['r30', 17, 30],
      ['frag3', 5, 5], ['r40', 10, 40], ['frag4', 5, 5], ['r50', 7, 50], ['essence', 2, 'essence'],
    ]);
    expect(EV.milestones).toEqual([
      { spins: 5, rubies: 100 }, { spins: 10, rubies: 200 }, { spins: 20, rubies: 400 }, { spins: 30, rubies: 700, essence: 'epic' },
    ]);
  });
  it('같은 시드면 30회 결과가 그대로(연출이 추첨 난수를 더 쓰거나 순서를 바꾸면 깨짐)', () => {
    let p = battles(defaultProgress(), 150);
    p = { ...p, events: { ...p.events, [EV.id]: { ...eventState(p), seed: 12345 } } };
    const ids: string[] = [];
    for (let i = 0; i < 30; i++) {
      const r = spinRoulette(p, DEC5);
      if (!r.ok) throw new Error(r.reason);
      p = r.progress;
      ids.push(r.reward.id);
    }
    expect(ids).toEqual(SEQ_12345);
  });
});
const SEQ_12345 = ["r30", "frag3", "frag2", "frag2", "r20", "essence", "r20", "frag1", "r20", "r30", "frag3", "r20", "r10", "r10", "r10", "r50", "r40", "r20", "r40", "r30", "r40", "r20", "r20", "r30", "essence", "r20", "frag4", "frag3", "frag1", "r30"];
