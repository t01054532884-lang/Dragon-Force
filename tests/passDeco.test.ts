import { afterEach, describe, expect, it, vi } from 'vitest';
// 12/28 업데이트 규칙을 시험: 출시 스위치를 이 파일에서만 켬(tests/ch2Pass.test.ts와 같음)
vi.mock('../src/data/release', () => ({ CH2_PASS_RELEASED: true }));
import { C2_DECO_READY, C2_REWARDS, CH2_PASS, c2RewardsFor, type C2Item } from '../src/data/ch2Pass';
import { c2PassRubies, c2PriceKrw, c2ValuePct, c2ValueRaw } from '../src/data/ch2PassValue';
import { DRAGON_ORDER } from '../src/data/dragons';
import { isHiddenPassSkin, PASS_DECO_ART_READY, PASS_DECO_SKIN, passDecoShown, profileChoices, profileLook } from '../src/data/passDeco';
import { SKIN_ROULETTE, SKINS, skinDef } from '../src/data/skins';
import { c2CellState, c2Rec, claimC2, grantVerifiedC2Pass, syncC2 } from '../src/systems/Ch2Pass';
import { defaultProgress, sanitize, type PlayerProgress } from '../src/systems/Progress';
import { equipSkin, grantPassSkin, setProfileFrame } from '../src/systems/Skins';
import { trailKeyIf } from '../src/ui/skinArt';
import { drawFortDeco, fortDecoArt, toggleFortDeco } from '../src/ui/fortDeco';
import { FORT_DECO_FILES, PASS_DECO_FILES, fortLook } from '../src/data/passDeco';
import { existsSync } from 'node:fs';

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
  it('숨김: 신화 1 · 20 · 30레벨 꾸미기 칸은 루비 200으로 대신(성벽 장식과 같은 기준) — 대체 도형이나 "준비 중" 칸이 남지 않음', () => {
    const hidden = c2RewardsFor(C2_DECO_READY, false);
    expect(hidden.myth[0]).toEqual([{ kind: 'rubies', n: 200 }]);
    expect(hidden.myth[19]).toEqual([{ kind: 'rubies', n: 200 }]);
    expect(hidden.myth[29]).toEqual([{ kind: 'rubies', n: 200 }]);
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
  it('가치 %: 꾸미기는 0, 숨겨서 루비로 주면 그 루비만큼 — 보임 영웅 680 · 신화 620(토스 630) / 숨김 영웅 680 · 신화 630(토스 640)', () => {
    const shown = c2RewardsFor(C2_DECO_READY, true);
    expect(c2PassRubies('myth', shown)).toBe(37_587);
    expect([c2ValuePct('pass', 11_000, shown), c2ValuePct('myth', 49_000, shown), c2ValuePct('myth', 48_400, shown)]).toEqual([680, 620, 630]);
    const hidden = c2RewardsFor(C2_DECO_READY, false);
    expect(c2PassRubies('myth', hidden)).toBe(38_187);
    expect([c2ValuePct('pass', 11_000, hidden), c2ValuePct('myth', 49_000, hidden), c2ValuePct('myth', 48_400, hidden)]).toEqual([680, 630, 640]);
  });
  it('보이는 값 ≤ 실제 값: 꾸미기 보임 · 숨김 × 깃발 · 성벽 장식 네 구성 × 앱 · 토스 × 영웅 · 신화', () => {
    for (const decoShown of [true, false])
      for (const fortFlag of [true, false])
        for (const wallDeco of [true, false]) {
          const rw = c2RewardsFor({ fortFlag, wallDeco }, decoShown);
          for (const toss of [false, true])
            for (const kind of ['pass', 'myth'] as const) {
              const price = c2PriceKrw(kind, toss);
              const raw = c2ValueRaw(kind, price, rw);
              expect(c2ValuePct(kind, price, rw)).toBeLessThanOrEqual(raw);
              expect(raw - c2ValuePct(kind, price, rw)).toBeLessThan(10);
            }
        }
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
    // 쓸 수 없는 선택은 고른 적 없는 것처럼 기본(바하무트가 있으면 바하무트)
    expect(profileLook(withSkins([], { frame: 'frame-constellation', profileBg: 'bg-nebula' }), true, true)).toEqual({ frame: 'royal', bg: null });
  });
  it('저장된 테두리 · 배경의 그림이 실제로 없으면 없는 것으로 보고 기본으로 그림(저장 값은 그대로)', () => {
    const sk = withSkins(['frame-constellation', 'bg-nebula'], { frame: 'frame-constellation', profileBg: 'bg-nebula' });
    const noArt = () => false;
    expect(profileLook(sk, true, true, noArt)).toEqual({ frame: 'royal', bg: null });
    expect(profileLook(sk, false, true, noArt)).toEqual({ frame: null, bg: null });
    expect(profileChoices(sk, true, true, noArt)).toEqual({ frames: [null, 'royal'], bgs: [null] });
    expect(sk.frame).toBe('frame-constellation'); // 저장 값은 지우지 않음
    expect(profileLook(sk, true, true, (k) => k === 'profile-frame-constellation')).toEqual({ frame: 'frame-constellation', bg: null });
  });
  it('전투 · 장비 미리 보기: 낀 발자국 그림 키가 없으면 발자국 없이(trailKeyIf null), 있으면 그 키', () => {
    const none = { textures: { exists: () => false } };
    const all = { textures: { exists: () => true } };
    expect(trailKeyIf(none, 'trail-constellation')).toBe(null);
    expect(trailKeyIf(all, 'trail-constellation')).toBe('skin-trail-constellation');
    expect(trailKeyIf(all, null)).toBe(null);
    expect(trailKeyIf({ textures: { exists: (k: string) => k === 'skin-trail-flame' } }, 'trail-flame')).toBe('skin-trail-flame');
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

describe('요새 꾸미기(성벽 장식 · 요새 깃발)', () => {
  it('스위치를 켠 빌드: 영웅 30 깃발 · 신화 10 성벽 장식이 꾸미기 칸(받을 수 있음), 끄면 루비 100 · 200', () => {
    const on = c2RewardsFor({ fortFlag: true, wallDeco: true }, true);
    expect(on.pass[29][1]).toEqual({ kind: 'deco', what: 'fortFlag', n: 1 });
    expect(on.myth[9]).toEqual([{ kind: 'deco', what: 'wallDeco', n: 1 }]);
    const off = c2RewardsFor({ fortFlag: false, wallDeco: false }, true);
    expect(off.pass[29][1]).toEqual({ kind: 'rubies', n: 100 });
    expect(off.myth[9]).toEqual([{ kind: 'rubies', n: 200 }]);
  });
  it('켠 스위치의 그림은 저장소 public/art에 있어야 함(없는 그림으로 켜면 실패) — 패스 꾸미기 그림도 같음', () => {
    for (const [k, f] of Object.entries(fortDecoArt())) expect(existsSync(`public/${f}`), k).toBe(true);
    if (PASS_DECO_ART_READY) for (const f of Object.values(PASS_DECO_FILES)) expect(existsSync(`public/art/${f}`), f).toBe(true);
    expect(fortDecoArt({ wallDeco: false, fortFlag: false })).toEqual({});
    expect(Object.keys(fortDecoArt({ wallDeco: true, fortFlag: true })).sort()).toEqual(Object.keys(FORT_DECO_FILES).sort());
  });
  it('받으면 켜짐 · 요새 화면에서 끄고 다시 켜기(가진 것만)', () => {
    const p0 = defaultProgress(T);
    const p = grantPassSkin(grantPassSkin(p0, 'wall-constellation'), 'flag-constellation');
    expect([p.skins.wallDeco, p.skins.fortFlag]).toEqual(['wall-constellation', 'flag-constellation']);
    const off = toggleFortDeco(p, 'wallDeco');
    expect(off.skins.wallDeco).toBe(null);
    expect(grantPassSkin(off, 'wall-constellation').skins.wallDeco).toBe(null); // 다시 받아도(이미 가짐) 끈 것은 그대로
    expect(toggleFortDeco(off, 'wallDeco').skins.wallDeco).toBe('wall-constellation');
    expect(toggleFortDeco(p0, 'wallDeco')).toBe(p0); // 안 가짐
  });
  it('그릴지: 켠 빌드 · 가짐 · 켜 둠 · 그림이 실제로 있음 — 하나라도 아니면 안 그림(저장 값은 그대로)', () => {
    const sk = { owned: ['wall-constellation', 'flag-constellation'], wallDeco: 'wall-constellation', fortFlag: 'flag-constellation' };
    const ready = { wallDeco: true, fortFlag: true };
    expect(fortLook(sk, ready)).toEqual({ wallDeco: true, fortFlag: true });
    expect(fortLook(sk, { wallDeco: false, fortFlag: true })).toEqual({ wallDeco: false, fortFlag: true });
    expect(fortLook({ ...sk, wallDeco: null }, ready).wallDeco).toBe(false);
    expect(fortLook({ ...sk, owned: [] }, ready)).toEqual({ wallDeco: false, fortFlag: false });
    expect(fortLook(sk, ready, () => false)).toEqual({ wallDeco: false, fortFlag: false });
  });
  it('지금 빌드(스위치 꺼짐)는 전투 · 요새 화면에 아무것도 그리지 않음', () => {
    const made: unknown[] = [];
    const fake = { textures: { exists: () => true }, add: { image: () => (made.push(1), {}) } } as unknown as Parameters<typeof drawFortDeco>[0];
    const p0 = defaultProgress(T);
    const p = grantPassSkin(grantPassSkin(p0, 'wall-constellation'), 'flag-constellation');
    expect(drawFortDeco(fake, p, 360, 0, 4.6)).toEqual([]);
    expect(made).toHaveLength(0);
  });
  it('저장: 켜기 · 끄기 값은 다시 읽어도 그대로, 모르는 값은 버림', () => {
    const p = defaultProgress(T);
    const raw = (sk: Record<string, unknown>) => sanitize({ ...p, skins: { ...p.skins, ...sk } } as unknown as Record<string, unknown>).skins;
    expect(raw({ owned: ['wall-constellation'], wallDeco: 'wall-constellation', fortFlag: null })).toMatchObject({ wallDeco: 'wall-constellation', fortFlag: null });
    expect(raw({ owned: [], wallDeco: 'wall-constellation' }).wallDeco).toBe(null);
  });
});
