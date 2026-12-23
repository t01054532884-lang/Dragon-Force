import { describe, expect, it } from 'vitest';
import { parseDeepLink } from '../src/systems/DeepLink';

describe('딥 링크(dragonforce://)', () => {
  it('이벤트·상점·스킨 주소를 읽는다', () => {
    expect(parseDeepLink('dragonforce://event')).toBe('event');
    expect(parseDeepLink('dragonforce:///event')).toBe('event');
    expect(parseDeepLink('dragonforce://open/event?src=appstore')).toBe('event');
    expect(parseDeepLink('DragonForce://Shop')).toBe('shop');
    expect(parseDeepLink('dragonforce://skins')).toBe('skins');
  });
  it('모르는 주소·다른 앱 주소는 무시', () => {
    expect(parseDeepLink('dragonforce://battle')).toBeNull();
    expect(parseDeepLink('https://apps.apple.com/app/id6837190960')).toBeNull();
    expect(parseDeepLink('')).toBeNull();
  });
});

// 12/24 관리자팀 스토어 이벤트: 챕터 2 · 드래곤 패스 · 랭킹 바로 가기
import { deepLinkGate, readStartLink, type DeepCtx } from '../src/systems/DeepLink';
describe('스토어 이벤트 바로 가기', () => {
  it('세 곳을 iOS · 안드로이드 · 웹 · 앱인토스 주소 모두로 읽는다(다른 이름도)', () => {
    expect(parseDeepLink('dragonforce://chapter2')).toBe('chapter2');
    expect(parseDeepLink('dragonforce://open/pass?src=appstore')).toBe('pass');
    expect(parseDeepLink('dragonforce:///ranking')).toBe('ranking');
    expect(parseDeepLink('dragonforce://ch2')).toBe('chapter2');
    expect(parseDeepLink('dragonforce://leaderboard')).toBe('ranking');
    expect(parseDeepLink('https://t01054532884-lang.github.io/Dragon-Force/?go=chapter2')).toBe('chapter2');
    expect(parseDeepLink('intoss://dragon-force?go=pass')).toBe('pass');
    expect(parseDeepLink('intoss://dragon-force/ranking')).toBe('ranking');
    expect(parseDeepLink('https://example.com/?go=hack')).toBeNull();
    expect(readStartLink('?go=chapter2&utm=x')).toBe('chapter2');
    expect(readStartLink('?seed=7')).toBeNull();
    expect(readStartLink('')).toBeNull();
  });
  const ctx: DeepCtx = { tutorial: false, ch2Unlocked: true, ch2LockText: '쉬움 20단계를 깨면 챕터 2가 열려요', eventLive: false, skins: false, ranking: true };
  it('열 수 있으면 간다 · 패스는 누구나', () => {
    for (const t of ['chapter2', 'pass', 'ranking'] as const) expect(deepLinkGate(t, ctx)).toEqual({ go: true });
  });
  it('아직 안 열렸으면 로비에서 여는 조건을 안내', () => {
    expect(deepLinkGate('chapter2', { ...ctx, ch2Unlocked: false })).toEqual({ go: false, msg: ctx.ch2LockText });
    const r = deepLinkGate('ranking', { ...ctx, ranking: false });
    expect(r.go).toBe(false);
    expect(r.go === false && r.msg).toBeTruthy();
    for (const t of ['chapter2', 'pass', 'ranking'] as const) {
      const g = deepLinkGate(t, { ...ctx, tutorial: true });
      expect(g.go === false && g.msg).toMatch(/첫 전투/);
    }
  });
  it('예전 갈 곳(이벤트 · 스킨)은 1.0.1처럼 못 열면 조용히 무시, 상점은 늘', () => {
    expect(deepLinkGate('event', ctx)).toEqual({ go: false, msg: null });
    expect(deepLinkGate('event', { ...ctx, eventLive: true })).toEqual({ go: true });
    expect(deepLinkGate('skins', ctx)).toEqual({ go: false, msg: null });
    expect(deepLinkGate('shop', { ...ctx, tutorial: true })).toEqual({ go: true });
  });
});

import { passLinkScene } from '../src/systems/DeepLink';
describe("링크 'pass'가 여는 패스(관리자팀 12/24)", () => {
  it('챕터 2 패스가 보이면 챕터 2 패스, 아니면 신규 드래곤 패스, 둘 다 끝났으면 안내만', () => {
    expect(passLinkScene({ c2Visible: true, ndOpen: true })).toEqual({ scene: 'c2pass', msg: null });
    expect(passLinkScene({ c2Visible: false, ndOpen: true })).toEqual({ scene: 'ndpass', msg: null });
    const end = passLinkScene({ c2Visible: false, ndOpen: false });
    expect(end.scene).toBe(null);
    expect(end.msg).toMatch(/끝났어요/);
  });
});
