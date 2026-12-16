import { describe, expect, it } from 'vitest';
import { onboardStep } from '../src/systems/Onboarding';
import { addGift, newMailbox } from '../src/systems/Mailbox';
import { TOSS_LOGIN_GIFT_ID, TOSS_LOGIN_RUBIES, tossLoginGift, tossLoginShown } from '../src/systems/tossLoginGift';
import { cashVisible } from '../src/systems/Purchases';

describe('1.1.3 첫 실행 단계', () => {
  it('처음 설치: iOS·웹·안드로이드는 언어부터, 토스는 언어 없이 로그인', () => {
    expect(onboardStep('ios', false, '')).toBe('lang');
    expect(onboardStep('web', false, '')).toBe('lang');
    expect(onboardStep('android', false, '')).toBe('lang');
    expect(onboardStep('toss', false, '')).toBe('login');
  });

  it('언어를 고른 뒤(다시 불러옴): iOS만 로그인 화면, 웹·안드로이드는 끝', () => {
    expect(onboardStep('ios', false, 'lang')).toBe('login');
    expect(onboardStep('web', false, 'lang')).toBeNull();
    expect(onboardStep('android', false, 'lang')).toBeNull();
  });

  it('이미 하던 사람(진행 저장 있음)은 업데이트해도 다시 안 물음', () => {
    for (const pf of ['ios', 'web', 'android', 'toss'] as const) expect(onboardStep(pf, true, '')).toBeNull();
  });

  it('끝낸 뒤에는 저장이 지워져도 다시 안 물음', () => {
    for (const pf of ['ios', 'web', 'android', 'toss'] as const) expect(onboardStep(pf, false, 'done')).toBeNull();
  });

  it('언어를 고르고 다시 불러온 사이 저장이 생겨도 로그인 단계는 이어짐', () => {
    expect(onboardStep('ios', true, 'lang')).toBe('login');
  });
});

describe('토스 로그인 첫 보상', () => {
  it('루비 100, 만료 없음, 선물함에 한 번만', () => {
    const g = tossLoginGift(1000);
    expect(g).toMatchObject({ id: TOSS_LOGIN_GIFT_ID, kind: 'rubies', amount: 100, expiresAt: null });
    expect(TOSS_LOGIN_RUBIES).toBe(100);
    const p = { rubies: 0, gold: 0, mailbox: newMailbox() } as unknown as Parameters<typeof addGift>[0];
    const a = addGift(p, g);
    expect(a.added).toBe(true);
    const b = addGift(a.progress, tossLoginGift(2000));
    expect(b.added).toBe(false);
    expect(b.progress.mailbox.gifts.length).toBe(1);
  });

  it('버튼은 빌드 스위치(VITE_TOSS_LOGIN=1)와 토스 앱 지원이 둘 다일 때만', () => {
    expect(tossLoginShown('1', true)).toBe(true);
    expect(tossLoginShown(undefined, true)).toBe(false);
    expect(tossLoginShown('0', true)).toBe(false);
    expect(tossLoginShown('1', false)).toBe(false);
  });
});

describe('토스 결제 준비 상태(기획서 4-2)', () => {
  it('준비 중·연결 실패·준비 끝은 현금 상품을 보이고, 미지원·꺼짐만 숨김', () => {
    expect(cashVisible('loading')).toBe(true);
    expect(cashVisible('failed')).toBe(true);
    expect(cashVisible('ready')).toBe(true);
    expect(cashVisible('unsupported')).toBe(false);
    expect(cashVisible('off')).toBe(false);
  });
});

describe('토스 로그인 보상 서버 판단(tossLoginReward)', () => {
  it('계정당 한 번, 같은 인증 코드는 다시 못 씀', async () => {
    const { tossLoginRewardDecision } = await import('../src/systems/tossLoginGift');
    expect(tossLoginRewardDecision(false, false)).toBe('grant');
    expect(tossLoginRewardDecision(true, false)).toBe('already');
    expect(tossLoginRewardDecision(true, true)).toBe('already');
    expect(tossLoginRewardDecision(false, true)).toBe('code-used');
  });

  it('인증 코드 모양: 빈 값·공백·너무 긴 값·문자열 아님은 거절', async () => {
    const { validTossAuthCode } = await import('../src/systems/tossLoginGift');
    expect(validTossAuthCode('abc123-XYZ')).toBe(true);
    expect(validTossAuthCode('')).toBe(false);
    expect(validTossAuthCode('a b')).toBe(false);
    expect(validTossAuthCode('x'.repeat(1025))).toBe(false);
    expect(validTossAuthCode(123)).toBe(false);
    expect(validTossAuthCode(undefined)).toBe(false);
  });
});
