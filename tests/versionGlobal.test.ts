import { afterEach, describe, expect, it, vi } from 'vitest';
import { checkVersion, judgeVersion, noteVersion, onRequiredUpdate, recheckOnResume, requiredUpdate, resetVersionWatch, RESUME_CHECK_MS, storeUrl, versionInfoFor, type VersionCheck } from '../src/systems/Version';

// ch2-global(관리자팀 12/24): 필수 업데이트 · 안드로이드 칸 · 언어별 안내 · 켜 둔 채 돌아왔을 때 다시 확인
const json = (body: unknown) => vi.fn(async () => ({ ok: true, json: async () => body }) as unknown as Response);
afterEach(() => {
  vi.unstubAllGlobals();
  resetVersionWatch();
});

describe('플랫폼별 칸', () => {
  const file = { latest: '1.2.0', min: '1.2.0', notice: '', android: { latest: '1.0.1', min: '1.0.0' } };
  it('iOS는 맨 위 칸(예전 iOS 앱과 같은 칸), 안드로이드는 android 칸, 웹 · 토스는 확인 안 함', () => {
    expect(versionInfoFor('ios', file)).toBe(file);
    expect(versionInfoFor('android', file)).toEqual({ latest: '1.0.1', min: '1.0.0' });
    expect(versionInfoFor('web', file)).toBeNull();
    expect(versionInfoFor('toss', file)).toBeNull();
    expect(versionInfoFor('android', { latest: '9.0.0', min: '9.0.0' })).toBeNull(); // android 칸이 없으면 iOS min을 따라가지 않음
  });
  it('스토어 주소: iOS App Store · 안드로이드 Google Play · 웹 · 토스 없음(토스에서 앱스토어로 보내지 않음)', () => {
    expect(storeUrl('ios')).toMatch(/^itms-apps:\/\/apps\.apple\.com\/app\/id\d+$/);
    expect(storeUrl('android')).toBe('https://play.google.com/store/apps/details?id=com.dragonforce.app');
    expect(storeUrl('toss')).toBeNull();
    expect(storeUrl('web')).toBeNull();
  });
});

describe('언어별 안내', () => {
  const info = { latest: '2.0.0', min: '2.0.0', notice: '챕터 2를 하려면 업데이트해 주세요', notices: { en: 'Update to play Chapter 2', ja: 'チャプター2を遊ぶにはアップデートしてください' } };
  it('notices에 그 언어 글이 있으면 그 글, 없으면 빈 글(화면이 사전 번역된 기본 안내를 씀)', () => {
    expect(judgeVersion('1.1.3', info, 'en').notice).toBe('Update to play Chapter 2');
    expect(judgeVersion('1.1.3', info, 'ja').notice).toBe('チャプター2を遊ぶにはアップデートしてください');
    expect(judgeVersion('1.1.3', info, 'zh-TW').notice).toBe('');
  });
  it('맨 위 notice(예전 앱이 보는 한국어 글)는 한국어 화면에서만', () => {
    expect(judgeVersion('1.1.3', info, 'ko').notice).toBe('챕터 2를 하려면 업데이트해 주세요');
    expect(judgeVersion('1.1.3', { min: '2.0.0', notice: '한국어' }, 'en').notice).toBe('');
  });
});

describe('checkVersion', () => {
  it('iOS: min을 올리면 필수, 웹 · 토스는 파일을 받지도 않음', async () => {
    const f = json({ latest: '99.0.0', min: '99.0.0' });
    vi.stubGlobal('fetch', f);
    expect((await checkVersion(3000, 'ios')).status).toBe('required');
    expect((await checkVersion(3000, 'toss')).status).toBe('ok');
    expect((await checkVersion(3000, 'web')).status).toBe('ok');
    expect(f).toHaveBeenCalledTimes(1);
  });
  it('안드로이드: android 칸의 min만 봄', async () => {
    vi.stubGlobal('fetch', json({ latest: '99.0.0', min: '99.0.0', android: { latest: '0.0.1', min: '0.0.1' } }));
    expect((await checkVersion(3000, 'android')).status).toBe('ok');
    vi.stubGlobal('fetch', json({ latest: '0.0.1', min: '0.0.1', android: { latest: '99.0.0', min: '99.0.0' } }));
    expect((await checkVersion(3000, 'android')).status).toBe('required');
  });
  it('인터넷이 없거나 파일이 이상하면 막지 않음', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => Promise.reject(new Error('offline'))));
    expect((await checkVersion(3000, 'ios')).status).toBe('ok');
    vi.stubGlobal('fetch', json('not an object'));
    expect((await checkVersion(3000, 'ios')).status).toBe('ok');
  });
});

describe('켜 둔 채 돌아왔을 때', () => {
  const req: VersionCheck = { status: 'required', latest: '2.0.0', notice: '' };
  const ok: VersionCheck = { status: 'ok', latest: '1.1.3', notice: '' };
  it('10분이 지났을 때만 다시 확인하고, 필수면 로비에 알림(한 번)', async () => {
    const seen: VersionCheck[] = [];
    const off = onRequiredUpdate((v) => seen.push(v));
    noteVersion(ok, 1_000); // 시작 화면에서 확인
    const check = vi.fn(async () => req);
    await recheckOnResume(1_000 + RESUME_CHECK_MS - 1, check);
    expect(check).not.toHaveBeenCalled();
    await recheckOnResume(1_000 + RESUME_CHECK_MS, check);
    expect(check).toHaveBeenCalledTimes(1);
    expect(seen).toEqual([req]);
    expect(requiredUpdate()).toEqual(req);
    await recheckOnResume(1_000 + 10 * RESUME_CHECK_MS, check); // 이미 필수면 더 받지 않음
    expect(check).toHaveBeenCalledTimes(1);
    off();
  });
  it('구독을 끈 장면(전투 등)에는 알리지 않고, 로비가 다시 열릴 때 requiredUpdate로 봄', async () => {
    const seen: VersionCheck[] = [];
    const off = onRequiredUpdate((v) => seen.push(v));
    off(); // 로비를 떠남
    await recheckOnResume(RESUME_CHECK_MS, async () => req);
    expect(seen).toEqual([]);
    expect(requiredUpdate()).toEqual(req);
  });
  it('선택 업데이트는 다시 열 때 띄우지 않음(시작 화면에서만)', async () => {
    await recheckOnResume(RESUME_CHECK_MS, async () => ({ status: 'optional', latest: '1.2.0', notice: '' }));
    expect(requiredUpdate()).toBeNull();
  });
});
