import { describe, expect, it } from 'vitest';
import { checkTossEnv, missingTossEnv } from '../scripts/tossEnvCheck.mjs';

const FULL = {
  VITE_FIREBASE_API_KEY: 'k',
  VITE_FIREBASE_PROJECT_ID: 'p',
  VITE_TOSS_AD_REWARDED_RUBY: 'r',
  VITE_TOSS_AD_REWARDED_REVIVE: 'v',
};

describe('토스 출시 빌드 전 검사', () => {
  it('네 값이 다 있으면 통과', () => {
    expect(missingTossEnv(FULL)).toEqual([]);
    expect(checkTossEnv(FULL).ok).toBe(true);
  });

  it('1.1.0처럼 아무 값도 없으면 네 이름을 모두 알려 주고 멈춤', () => {
    const r = checkTossEnv({ VITE_PLATFORM: 'toss' });
    expect(r.ok).toBe(false);
    expect(r.missing).toEqual(['VITE_FIREBASE_API_KEY', 'VITE_FIREBASE_PROJECT_ID', 'VITE_TOSS_AD_REWARDED_RUBY', 'VITE_TOSS_AD_REWARDED_REVIVE']);
  });

  it('하나만 빠져도 멈추고 그 이름만', () => {
    for (const k of Object.keys(FULL)) {
      const env: Record<string, string> = { ...FULL };
      delete env[k];
      expect(missingTossEnv(env)).toEqual([k]);
    }
  });

  it('빈 문자열·공백도 없는 것으로 봄', () => {
    expect(missingTossEnv({ ...FULL, VITE_FIREBASE_PROJECT_ID: '  ' })).toEqual(['VITE_FIREBASE_PROJECT_ID']);
  });

  it('예전 하나짜리 광고 ID(VITE_TOSS_AD_REWARDED)는 두 광고 모두의 대체값으로 인정', () => {
    const { VITE_TOSS_AD_REWARDED_RUBY: _r, VITE_TOSS_AD_REWARDED_REVIVE: _v, ...rest } = FULL;
    expect(missingTossEnv({ ...rest, VITE_TOSS_AD_REWARDED: 'x' })).toEqual([]);
  });

  it('측정 빌드(TOSS_MOCK=1)는 값이 없어도 건너뜀', () => {
    const r = checkTossEnv({}, { TOSS_MOCK: '1' });
    expect(r).toEqual({ ok: true, skipped: true, missing: [] });
  });

  it('결과에 값 자체는 담지 않음(이름만)', () => {
    const r = checkTossEnv({ VITE_FIREBASE_API_KEY: 'secret-value' });
    expect(JSON.stringify(r)).not.toContain('secret-value');
  });
});
