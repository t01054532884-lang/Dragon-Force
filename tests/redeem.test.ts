import { beforeEach, describe, expect, it, vi } from 'vitest';

// 추천 코드(2026-12-03): 서버 판단(checkCodeDef) · 계정당 한 번 · 앱은 서버가 돌려준 보상만 선물함에(중복 없음)
const server = vi.hoisted(() => ({ defs: {} as Record<string, unknown>, redemption: null as null | { code: string; gift: unknown }, now: 0 }));
vi.mock('../src/systems/Cloud', () => ({
  cloud: {
    enabled: true,
    async call(name: string, data: { code: string }) {
      if (name !== 'redeemCode') throw new Error(name);
      const { checkCodeDef, normalizeCode } = await import('../src/data/redeem');
      const code = normalizeCode(data.code)!;
      if (server.redemption) return server.redemption.code === code ? { ok: true, gift: server.redemption.gift, again: true } : { ok: false, reason: 'used' };
      const c = checkCodeDef(code, server.defs[code] as never, server.now);
      if (!c.ok) return c;
      server.redemption = { code, gift: c.gift };
      return c;
    },
  },
}));

import { checkCodeDef, normalizeCode } from '../src/data/redeem';
import { pendingGifts } from '../src/systems/Mailbox';
import { defaultProgress, Progress } from '../src/systems/Progress';
import { redeem } from '../src/systems/RedeemCode';

const T = Date.parse('2026-12-03T00:00:00Z');
beforeEach(() => {
  server.defs = { DRAGON2200: { active: true, kind: 'rubies', amount: 2200, used: 0 } };
  server.redemption = null;
  server.now = T;
  Progress.save(defaultProgress(T));
});

describe('코드 모양', () => {
  it('공백·하이픈을 빼고 대문자로, 영문·숫자 4~20자만', () => {
    expect(normalizeCode(' dragon-2200 ')).toBe('DRAGON2200');
    expect(normalizeCode('ab')).toBeNull();
    expect(normalizeCode('../codes/x')).toBeNull();
    expect(normalizeCode('가나다라')).toBeNull();
  });
});

describe('코드 정의 판단', () => {
  const d = { active: true, kind: 'rubies', amount: 2200, used: 0 };
  it('정상 → 선물 id는 code:<코드>', () => {
    expect(checkCodeDef('DRAGON2200', d, T)).toEqual({ ok: true, gift: { id: 'code:DRAGON2200', code: 'DRAGON2200', kind: 'rubies', amount: 2200 } });
  });
  it('없음·꺼짐·기간·선착순·이상한 보상', () => {
    expect(checkCodeDef('X', undefined, T)).toEqual({ ok: false, reason: 'notfound' });
    expect(checkCodeDef('X', { ...d, active: false }, T)).toEqual({ ok: false, reason: 'inactive' });
    expect(checkCodeDef('X', { ...d, startAt: T + 1 }, T)).toEqual({ ok: false, reason: 'early' });
    expect(checkCodeDef('X', { ...d, endAt: T }, T)).toEqual({ ok: false, reason: 'expired' });
    expect(checkCodeDef('X', { ...d, maxUses: 10, used: 10 }, T)).toEqual({ ok: false, reason: 'soldout' });
    expect(checkCodeDef('X', { ...d, kind: 'cash' }, T)).toEqual({ ok: false, reason: 'inactive' });
    expect(checkCodeDef('X', { ...d, amount: -5 }, T)).toEqual({ ok: false, reason: 'inactive' });
  });
});

describe('입력 → 선물함', () => {
  it('루비 2,200이 선물함에 한 번(30일)', async () => {
    const r = await redeem('dragon2200', T);
    expect(r).toMatchObject({ ok: true, added: true, gift: { kind: 'rubies', amount: 2200 } });
    const g = pendingGifts(Progress.load().mailbox, T);
    expect(g.map((x) => [x.id, x.kind, x.amount])).toEqual([['code:DRAGON2200', 'rubies', 2200]]);
    expect(g[0].expiresAt).toBe(T + 30 * 86_400_000);
    expect(Progress.load().rubies).toBe(defaultProgress(T).rubies); // 받기 전엔 루비 그대로(선물함에서 받음)
  });
  it('같은 코드를 다시 넣어도 두 번 들어가지 않음', async () => {
    await redeem('DRAGON2200', T);
    expect(await redeem('DRAGON2200', T)).toEqual({ ok: false, reason: 'used' });
    expect(pendingGifts(Progress.load().mailbox, T)).toHaveLength(1);
  });
  it('서버엔 받았다고 적혔는데 선물함 저장 전에 앱이 꺼졌으면 다시 넣어 받음', async () => {
    await redeem('DRAGON2200', T);
    Progress.save(defaultProgress(T)); // 저장이 날아간 기기
    expect(await redeem('DRAGON2200', T)).toMatchObject({ ok: true, added: true });
  });
  it('다른 코드는 계정당 한 번이라 거절', async () => {
    server.defs.WINTER2026 = { active: true, kind: 'gold', amount: 50000 };
    await redeem('DRAGON2200', T);
    expect(await redeem('WINTER2026', T)).toEqual({ ok: false, reason: 'used' });
  });
  it('모양이 틀리면 서버에 묻지 않음', async () => {
    expect(await redeem('!!', T)).toEqual({ ok: false, reason: 'format' });
    expect(server.redemption).toBeNull();
  });
});
