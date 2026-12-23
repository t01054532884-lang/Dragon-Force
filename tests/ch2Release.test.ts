import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { CH2_PASS, C2_WINDOW, CH2_PASS_RELEASED } from '../src/data/ch2Pass';
import { CH2_PASS_RELEASED as RAW } from '../src/data/release';
import { DRAGON_ORDER, type DragonId } from '../src/data/dragons';
import { c2NewDragons } from '../src/data/ch2PassSlots';
import { IAP_PRODUCTS, TOSS_KRW } from '../src/data/iap';
import { ND_PASS } from '../src/data/ndPass';
import { passEnd } from '../src/data/passWindow';
import { applyRemotePassEnds } from '../src/data/passes';
import { claimableC2, c2Rec, c2Visible, syncC2 } from '../src/systems/Ch2Pass';
import { settleCh2 } from '../src/systems/chapter2Reward';
import { defaultProgress, type PlayerProgress } from '../src/systems/Progress';
import { ndLevel, syncNd } from '../src/systems/NdPass';
import { passLinkScene } from '../src/systems/DeepLink';

// 관리자팀 12/24 ch2-release(제작자 확정): 1.2.0은 챕터 2만. 신화 강림 패스(c2p1)는 12/28 업데이트 → 이 빌드에서는 어디에도 안 보이고 점수도 안 쌓임
const DAY = 86_400_000;
const T = CH2_PASS.start + DAY; // 상수 기간 안
function opened(now: number): PlayerProgress {
  const p = defaultProgress(now);
  const dragons = { ...p.dragons };
  for (const id of DRAGON_ORDER.slice(0, 3)) dragons[id] = { ...dragons[id], unlocked: true };
  return { ...p, dragons, difficulty: { ...p.difficulty, easy: { ...p.difficulty.easy, cleared: [...p.difficulty.easy.cleared, 20] } } };
}
const run = (runId: string, ids: DragonId[]) => ({ runId, stage: 1, clear: true, ids, sec: 120, normalKills: 2900, eliteKills: 3, bossKilled: true, chest: { elite: true, mid: true, clear: true } });

describe('1.2.0 출시판: 신화 강림 패스 완전히 숨김', () => {
  it('출시 스위치는 코드 상수 false(원격으로 켤 수 없음)', () => {
    expect(CH2_PASS_RELEASED).toBe(false);
    expect(RAW).toBe(false);
    const src = readFileSync('src/data/release.ts', 'utf8');
    expect(src).toMatch(/export const CH2_PASS_RELEASED: boolean = false;/);
    const code = src.split('\n').filter((l) => !/^\s*(\/\*\*|\*|\/\/)/.test(l)).join('\n');
    expect(code.trim()).toBe('export const CH2_PASS_RELEASED: boolean = false;'); // 주석 빼면 이 한 줄뿐 — 아무것도 읽어 오지 않음
  });
  it('기간 안 · 챕터 2가 열린 계정이어도 안 보이고 기록도 안 생김, 원격 시작일을 받아도 그대로', () => {
    const p = opened(T - 10 * DAY);
    expect(c2Visible(p, T)).toBe(false);
    expect(syncC2(p, T)).toBe(p);
    expect(claimableC2(p, T)).toEqual([]);
    applyRemotePassEnds({ passEnds: [{ id: 'c2p1', start: new Date(T - 5 * DAY).toISOString(), end: new Date(T + 30 * DAY).toISOString() }] });
    try {
      expect(c2Visible(p, T)).toBe(false);
    } finally {
      applyRemotePassEnds({});
    }
    expect(passEnd(C2_WINDOW)).toBeGreaterThan(T);
  });
  it('딥링크 "pass"는 신규 드래곤 패스로(또는 끝 안내) — c2pass로 안 감', () => {
    const p = opened(T - 10 * DAY);
    expect(passLinkScene({ c2Visible: c2Visible(p, T), ndOpen: true }).scene).toBe('ndpass');
    expect(passLinkScene({ c2Visible: c2Visible(p, T), ndOpen: false }).scene).toBe(null);
  });
  it('챕터 2 판이 c2p1 점수를 몰래 쌓지 않음', () => {
    const p = opened(T - 10 * DAY);
    const s = settleCh2(p, run('rel1', DRAGON_ORDER.slice(0, 3)), T).progress;
    expect(c2Rec(s).id).toBe('');
    expect(c2Rec(s).pts).toBe(0);
    expect(s.passes?.c2p1).toBeUndefined();
  });
  it('nd1에 더하는 챕터 2 점수는 60마리당 1(2,900마리 · 엘리트 3 · 클리어 = 178)', () => {
    const t = ND_PASS.start + 3_600_000;
    const p = syncNd(opened(t - DAY), t);
    const s = settleCh2(p, run('rel2', DRAGON_ORDER.slice(0, 3)), t).progress;
    expect(ndLevel(s).points - ndLevel(p).points).toBe(100 + 30 + Math.floor(2900 / 60));
  });
  it('상품표 · 토스 가격표에 챕터 2 패스 상품이 없음', () => {
    expect(IAP_PRODUCTS.some((x) => x.kind === 'c2pass')).toBe(false);
    for (const id of Object.values(CH2_PASS.productId)) if (id) expect(TOSS_KRW[id]).toBeUndefined();
  });
  it('새 드래곤 5종은 이 빌드에 없음(도감 · 상점 · 패스 칸 모두)', () => {
    expect(c2NewDragons()).toEqual([]);
    expect(DRAGON_ORDER).toHaveLength(24);
  });
  it('화면 길목이 모두 스위치를 거침: 패스 화면 · 로비 팝업 · 메뉴 줄 · 빨간 점', () => {
    const scene = readFileSync('src/scenes/Ch2PassScene.ts', 'utf8');
    expect(scene).toMatch(/if \(!CH2_PASS_RELEASED && !DEV_ALL\) return void this\.scene\.start\('lobby'\);/);
    const lobby = readFileSync('src/scenes/LobbyScene.ts', 'utf8');
    // 로비에서 챕터 2 패스를 그리는 곳은 c2Visible(팝업 · 메뉴 줄 · 딥링크) · claimableC2(빨간 점)로만 정해짐
    expect(lobby.match(/c2Visible\(p, now\)/g)?.length).toBeGreaterThanOrEqual(3);
    expect(lobby).toContain('claimableC2(syncC2(p, t0), t0)');
    expect(readFileSync('src/scenes/ShopScene.ts', 'utf8')).not.toMatch(/c2pass|Ch2Pass|CH2_PASS/);
  });
});
