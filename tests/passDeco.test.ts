import { afterEach, describe, expect, it, vi } from 'vitest';
// 12/28 업데이트 규칙을 시험: 출시 스위치를 이 파일에서만 켬(tests/ch2Pass.test.ts와 같음)
vi.mock('../src/data/release', () => ({ CH2_PASS_RELEASED: true }));
import { C2_DECO_READY, C2_REWARDS, CH2_PASS, c2RewardsFor, type C2Item } from '../src/data/ch2Pass';
import { c2PassRubies, c2ValuePct } from '../src/data/ch2PassValue';
import { DRAGON_ORDER } from '../src/data/dragons';
import { isHiddenPassSkin, PASS_DECO_ART_READY, PASS_DECO_SKIN, passDecoShown, profileChoices, profileLook } from '../src/data/passDeco';
import { SKIN_ROULETTE, SKINS, skinDef } from '../src/data/skins';
import { c2CellState, c2Rec, claimC2, grantVerifiedC2Pass, syncC2 } from '../src/systems/Ch2Pass';
import { defaultProgress, sanitize, type PlayerProgress } from '../src/systems/Progress';
import { equipSkin, grantPassSkin, setProfileFrame } from '../src/systems/Skins';

// 신화 강림 패스 꾸미기 3종(관리자팀 12/24): 별빛 꼬리 · 별자리 테두리 · 성운 배경
const DAY = 86_400_000;
const T = CH2_PASS.start + 3_600_000;
const decoIn = (rows: C2Item[][]) => rows.flat().filter((it) => it.kind === 'deco').map((it) => (it.kind === 'deco' ? it.what : ''));
function opened(): PlayerProgress {
  const p = defaultProgress(T - 10 * DAY);
  const dragons = { ...p.dragons };
  for (const id of DRAGON_ORDER.slice(0, 3)) dragons[id] = { ...dragons[id], unlocked: true };
  return { ...p, dragons, difficulty: { ...p.difficulty, easy: { ...p.difficulty.easy, cleared: [...p.difficulty.easy.cleared, 20] } } };
}
const withSkins = (owned: string[], extra: Partial<PlayerProgress['skins']> = {}) => ({ owned, ...extra });

afterEach(() => {
  for (const k of Object.keys(CH2_PASS.slots) as (keyof typeof CH2_PASS.slots)[]) CH2_PASS.slots[k] = null;
});

describe('그림이 없으면 꾸미기 칸 자체를 숨김(출시판)', () => {
  it('보여 주는 조건: 그림이 저장소에 있거나(출시판) 개발 중일 때만', () => {
    expect(passDecoShown(false, false)).toBe(false); // 출시판 · 그림 없음 → 숨김
    expect(passDecoShown(true, false)).toBe(true); // 출시판 · 그림 있음
    expect(passDecoShown(false, true)).toBe(true); // 개발 중 대체 도형
    expect(PASS_DECO_ART_READY).toBe(false); // 그림 4장은 관리자팀 신호 전까지 저장소에 없음 → 출시판에서는 숨김
  });
  it('숨김: 신화 1 · 20 · 30레벨 칸이 빈 칸(보상 없음) — 대체 도형이나 "준비 중" 칸이 남지 않음', () => {
    const hidden = c2RewardsFor(C2_DECO_READY, false);
    expect(hidden.myth[0]).toEqual([]);
    expect(hidden.myth[19]).toEqual([]);
    expect(hidden.myth[29]).toEqual([]);
    expect(decoIn(hidden.myth)).toEqual([]);
    expect(hidden.myth.flat().some((it) => it.kind === 'soon' && ['frame', 'trail', 'profileBg'].includes(it.what))).toBe(false);
    // 다른 칸은 그대로
    expect(hidden.free).toEqual(c2RewardsFor(C2_DECO_READY, true).free);
    expect(hidden.pass).toEqual(c2RewardsFor(C2_DECO_READY, true).pass);
    expect(hidden.myth[9]).toEqual(c2RewardsFor(C2_DECO_READY, true).myth[9]);
  });
  it('보임: 신화 1 테두리 · 20 꼬리 · 30 배경', () => {
    const shown = c2RewardsFor(C2_DECO_READY, true);
    expect(shown.myth[0]).toEqual([{ kind: 'deco', what: 'frame', n: 1 }]);
    expect(shown.myth[19]).toEqual([{ kind: 'deco', what: 'trail', n: 1 }]);
    expect(shown.myth[29]).toEqual([{ kind: 'deco', what: 'profileBg', n: 1 }]);
  });
  it('가치 %는 꾸미기를 0으로 쳐서 숨겨도 · 보여도 같음(영웅 680 · 신화 620)', () => {
    for (const shown of [true, false]) {
      const rw = c2RewardsFor(C2_DECO_READY, shown);
      expect(c2PassRubies('myth', rw)).toBe(37_587);
      expect(c2ValuePct('pass', 11_000, rw)).toBe(680);
      expect(c2ValuePct('myth', 49_000, rw)).toBe(620);
    }
  });
  it('숨긴 칸은 상태 "none"(받을 것 없음)', () => {
    // C2_REWARDS는 이 환경(개발 중)에서 보임 → 숨김 계산은 c2RewardsFor로 확인하고, 화면 상태는 빈 보상 줄이 none인지로
    const p = { ...syncC2(opened(), T), passes: { c2p1: { ...c2Rec(syncC2(opened(), T)), pts: 17_400 } } };
    expect(c2CellState(p, 'myth', 2, T)).toBe('none'); // 원래 빈 칸과 같은 상태
  });
  it('장비 화면 · 전투 · 프로필: 숨김일 때 패스 꾸미기 스킨은 빠짐(룰렛 스킨은 그대로)', () => {
    expect(isHiddenPassSkin('trail-constellation', false)).toBe(true);
    expect(isHiddenPassSkin('frame-constellation', false)).toBe(true);
    expect(isHiddenPassSkin('bg-nebula', false)).toBe(true);
    expect(isHiddenPassSkin('trail-constellation', true)).toBe(false);
    expect(isHiddenPassSkin('trail-flame', false)).toBe(false);
    expect(isHiddenPassSkin(null, false)).toBe(false);
    const sk = withSkins(['frame-constellation', 'bg-nebula'], { frame: 'frame-constellation', profileBg: 'bg-nebula' });
    expect(profileLook(sk, false, false)).toEqual({ frame: null, bg: null });
    expect(profileChoices(sk, false, false)).toEqual({ frames: [null], bgs: [null] });
  });
});

describe('꾸미기 데이터', () => {
  it('스킨 3개: 꼬리(발자국) · 테두리 · 배경, 모두 패스 전용', () => {
    expect(skinDef(PASS_DECO_SKIN.trail)).toMatchObject({ kind: 'trail', trail: 'constellation', pass: 'c2p1' });
    expect(skinDef(PASS_DECO_SKIN.frame)).toMatchObject({ kind: 'frame', pass: 'c2p1' });
    expect(skinDef(PASS_DECO_SKIN.profileBg)).toMatchObject({ kind: 'profileBg', pass: 'c2p1' });
  });
  it('스킨 룰렛에는 나오지 않음', () => {
    const inRoulette = SKIN_ROULETTE.rotations.flatMap((r) => [r.cape, ...r.trails]);
    for (const s of SKINS.filter((x) => x.pass)) expect(inRoulette).not.toContain(s.id);
  });
});

describe('받기 · 끼기', () => {
  it('신화 패스 칸을 받으면 스킨으로 들어오고, 빈 자리면 바로 낌(테두리는 새로 받은 것으로)', () => {
    const base = syncC2(opened(), T);
    const p0 = { ...base, passes: { ...base.passes, c2p1: { ...c2Rec(base), pts: 17_400 } } };
    const g = grantVerifiedC2Pass(p0, 'tx-deco', 'myth', T);
    if (!g.ok) throw new Error('buy');
    expect(c2CellState(g.progress, 'myth', 1, T)).toBe('ready');
    let p = g.progress;
    for (const lv of [1, 20, 30]) {
      const r = claimC2(p, T, { t: 'myth', lv });
      if (!r.ok) throw new Error(`lv ${lv}`);
      expect(r.items.map((it) => it.kind)).toEqual(['deco']);
      p = r.progress;
    }
    expect(p.skins.owned).toEqual(expect.arrayContaining(['frame-constellation', 'trail-constellation', 'bg-nebula']));
    expect(p.skins.trail).toBe('trail-constellation');
    expect(p.skins.frame).toBe('frame-constellation');
    expect(p.skins.profileBg).toBe('bg-nebula');
    expect(c2CellState(p, 'myth', 20, T)).toBe('claimed');
  });
  it('같은 꾸미기는 한 번만 · 이미 낀 발자국은 바꾸지 않음', () => {
    const p = defaultProgress(T);
    const a = grantPassSkin({ ...p, skins: { ...p.skins, owned: ['trail-flame'], trail: 'trail-flame' } }, 'trail-constellation');
    expect(a.skins.trail).toBe('trail-flame');
    expect(a.skins.owned).toEqual(['trail-flame', 'trail-constellation']);
    expect(grantPassSkin(a, 'trail-constellation')).toBe(a);
  });
  it('테두리 고르기: 바하무트(가졌을 때만) · 가진 별자리 · 없음', () => {
    const p0 = defaultProgress(T);
    const p = { ...p0, skins: { ...p0.skins, owned: ['frame-constellation'] } };
    expect(setProfileFrame(p, 'royal', false).ok).toBe(false);
    const r = setProfileFrame(p, 'royal', true);
    expect(r.ok && r.progress.skins.frame).toBe('royal');
    expect(setProfileFrame(p0, 'frame-constellation', true).ok).toBe(false); // 안 가짐
    expect(setProfileFrame(p, 'bg-nebula', true).ok).toBe(false); // 테두리가 아님
    const n = setProfileFrame(p, null, true);
    expect(n.ok && n.progress.skins.frame).toBe(null);
    expect(equipSkin({ ...p0, skins: { ...p0.skins, owned: ['bg-nebula'] } }, 'profileBg', 'bg-nebula').ok).toBe(true);
  });
});

describe('머리줄 프로필에 그릴 것(profileLook)', () => {
  it('고른 적이 없으면 예전처럼 바하무트 테두리(가졌을 때)', () => {
    expect(profileLook(withSkins([]), true, true)).toEqual({ frame: 'royal', bg: null });
    expect(profileLook(withSkins([]), false, true)).toEqual({ frame: null, bg: null });
  });
  it('고른 것: 별자리 테두리 · 성운 배경 / 없음을 고르면 바하무트가 있어도 없음', () => {
    expect(profileLook(withSkins(['frame-constellation', 'bg-nebula'], { frame: 'frame-constellation', profileBg: 'bg-nebula' }), true, true)).toEqual({ frame: 'frame-constellation', bg: 'bg-nebula' });
    expect(profileLook(withSkins([], { frame: null }), true, true)).toEqual({ frame: null, bg: null });
  });
  it('쓸 수 없게 된 선택은 그리지 않음(바하무트 패스 없음 · 안 가진 스킨)', () => {
    expect(profileLook(withSkins([], { frame: 'royal' }), false, true).frame).toBe(null);
    expect(profileLook(withSkins([], { frame: 'frame-constellation', profileBg: 'bg-nebula' }), true, true)).toEqual({ frame: null, bg: null });
  });
  it('고를 수 있는 목록', () => {
    expect(profileChoices(withSkins([]), false, true)).toEqual({ frames: [null], bgs: [null] });
    expect(profileChoices(withSkins(['frame-constellation', 'bg-nebula']), true, true)).toEqual({ frames: [null, 'royal', 'frame-constellation'], bgs: [null, 'bg-nebula'] });
  });
  it('저장: 고른 테두리 · 배경은 다시 읽어도 그대로, 모르는 값은 버리고, 예전 저장엔 필드가 생기지 않음', () => {
    const p = defaultProgress(T);
    const raw = (sk: Record<string, unknown>) => sanitize({ ...p, skins: { ...p.skins, ...sk } } as unknown as Record<string, unknown>).skins;
    expect(raw({ owned: ['frame-constellation', 'bg-nebula'], frame: 'frame-constellation', profileBg: 'bg-nebula' })).toMatchObject({ frame: 'frame-constellation', profileBg: 'bg-nebula' });
    expect(raw({ owned: [], frame: 'royal' }).frame).toBe('royal');
    expect(raw({ owned: [], frame: null }).frame).toBe(null);
    expect(raw({ owned: [], frame: 'frame-constellation', profileBg: 'trail-flame' })).toMatchObject({ frame: null, profileBg: null });
    expect('frame' in raw({ owned: [] })).toBe(false);
    expect(C2_REWARDS.myth).toHaveLength(30);
  });
});
