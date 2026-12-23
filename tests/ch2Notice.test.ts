import { afterEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { store } from '../src/platform';
import { activeNotice, applyRemoteNotice, BUILTIN_NOTICE, markNoticeSeen, NOTICE_SEEN_KEY, noticeDate, noticeDue, parseNotice, resetNoticeForTest } from '../src/data/notice';
import { BUILD_CHECK_GAP_MS, checkBuild, isNewerBuild, isStale, markStale, onStale, resetBuildCheckForTest } from '../src/data/buildCheck';
import { EN } from '../src/i18n/en';
import { JA } from '../src/i18n/ja';
import { ZH_TW } from '../src/i18n/zh-TW';

// 관리자팀 12/24 ch2-notice: 기본 꺼짐 · 원격으로 켜기 · 꺼져 있으면 화면과 저장에 변화 없음 · 웹 새 버전 안내
afterEach(() => {
  resetNoticeForTest();
  resetBuildCheckForTest();
  store.setItem(NOTICE_SEEN_KEY, '');
  vi.restoreAllMocks();
});

const ON = { id: 'privacy-2027-01', kind: 'privacy', date: '2027-01-25' };

describe('게임 안 공지', () => {
  it('기본 꺼짐: 앱 상수 null, version.json에 notice가 없으면 띄울 것 없음 · 저장 없음', () => {
    const write = vi.spyOn(store, 'setItem');
    expect(BUILTIN_NOTICE).toBeNull();
    applyRemoteNotice({});
    applyRemoteNotice(null);
    expect(activeNotice()).toBeNull();
    expect(noticeDue()).toBeNull();
    expect(write).not.toHaveBeenCalled();
  });
  it('모양이 틀리면 꺼짐', () => {
    expect(parseNotice({ ...ON, kind: 'sale' })).toBeNull();
    expect(parseNotice({ ...ON, date: '1월 25일' })).toBeNull();
    expect(parseNotice({ ...ON, id: '' })).toBeNull();
    expect(parseNotice({ ...ON, id: '<b>x</b>' })).toBeNull();
    expect(parseNotice('privacy')).toBeNull();
  });
  it('원격으로 켜면 id마다 기기에서 1번', () => {
    applyRemoteNotice({ inAppNotice: ON });
    expect(noticeDue()).toEqual(ON);
    markNoticeSeen(ON.id);
    expect(noticeDue()).toBeNull();
    applyRemoteNotice({ inAppNotice: { ...ON, id: 'privacy-2027-06' } });
    expect(noticeDue()?.id).toBe('privacy-2027-06');
  });
  it('원격에서 notice를 빼면 다시 꺼짐', () => {
    applyRemoteNotice({ inAppNotice: ON });
    applyRemoteNotice({});
    expect(noticeDue()).toBeNull();
  });
  it('제목 날짜는 2027.01.25, 4개 언어 문구가 사전에 있음(분석팀 · 기획팀 검토판)', () => {
    expect(noticeDate('2027-01-25')).toBe('2027.01.25');
    const t = '개인정보처리방침이 바뀌어요({0} 시행)';
    expect(EN[t]).toBe('Our Privacy Policy is changing (effective {0})');
    expect(JA[t]).toBe('プライバシーポリシー改定のお知らせ（{0}施行）');
    expect(ZH_TW[t]).toBe('隱私權政策即將更新（{0}生效）');
    for (const d of [EN, JA, ZH_TW]) expect(Object.keys(d).some((k) => k.startsWith('게임을 더 좋게 고치려고 이용 기록'))).toBe(true);
    // 설정 단추 이름과 똑같이(분석팀 메모)
    const body = Object.keys(EN).find((k) => k.startsWith('게임을 더 좋게 고치려고'))!;
    expect(body).toContain('"사용 통계 보내기"');
    expect(EN[body]).toContain('"Send usage statistics"');
    expect(JA[body]).toContain('「利用統計を送信」');
    expect(ZH_TW[body]).toContain('「傳送使用統計」');
  });
  it('로비에서만 띄움(전투 장면에는 없음), 토스는 외부 링크 단추 없음', () => {
    const lobby = readFileSync('src/scenes/LobbyScene.ts', 'utf8');
    expect(lobby).toContain("['notice', (t) => this.maybeNotice(t)]");
    const fn = lobby.slice(lobby.indexOf('private maybeNotice('), lobby.indexOf('private watchNewBuild('));
    expect(fn.indexOf('window.open')).toBeGreaterThan(fn.indexOf("if (PLATFORM !== 'toss') {"));
    expect(fn).toContain("if (PLATFORM !== 'toss') {");
    expect(fn.indexOf('markNoticeSeen')).toBeGreaterThan(fn.indexOf('if (!n) return then();'));
    expect(readFileSync('src/scenes/GameScene.ts', 'utf8')).not.toContain('noticeDue');
  });
});

describe('웹 새 버전 안내', () => {
  const ok = (id: unknown) => (async () => ({ ok: true, json: async () => ({ id }) })) as unknown as typeof fetch;
  it('번호가 다를 때만 새 버전, 개발 · 빈 값 · 이상한 값은 아님', () => {
    expect(isNewerBuild('1.2.0-a-1', { id: '1.2.0-b-2' })).toBe(true);
    expect(isNewerBuild('1.2.0-a-1', { id: '1.2.0-a-1' })).toBe(false);
    expect(isNewerBuild('dev', { id: 'x' })).toBe(false);
    expect(isNewerBuild('1.2.0-a-1', {})).toBe(false);
    expect(isNewerBuild('1.2.0-a-1', null)).toBe(false);
  });
  it('10분에 한 번만 받고, 새 번호면 띠 알림', async () => {
    let calls = 0;
    const f = (async () => (calls++, { ok: true, json: async () => ({ id: 'same' }) })) as unknown as typeof fetch;
    expect(await checkBuild('same', 1_000_000, f)).toBe(false);
    expect(await checkBuild('same', 1_000_000 + BUILD_CHECK_GAP_MS - 1, f)).toBe(false);
    expect(calls).toBe(1);
    let told = 0;
    onStale(() => told++);
    expect(await checkBuild('same', 1_000_000 + BUILD_CHECK_GAP_MS, ok('new'))).toBe(true);
    expect(isStale()).toBe(true);
    expect(told).toBe(1);
  });
  it('못 받으면 아무것도 안 함', async () => {
    const bad = (async () => { throw new Error('offline'); }) as unknown as typeof fetch;
    expect(await checkBuild('a', 5, bad)).toBe(false);
    expect(isStale()).toBe(false);
  });
  it('조각 파일을 못 받으면(preloadError) 웹에서만 같은 띠, 웹 로비에서만 확인', () => {
    markStale();
    expect(isStale()).toBe(true);
    const main = readFileSync('src/main.ts', 'utf8');
    expect(main).toContain("if (PLATFORM === 'web') window.addEventListener('vite:preloadError'");
    expect(readFileSync('src/scenes/LobbyScene.ts', 'utf8')).toContain("if (PLATFORM === 'web' && !DEMO) this.watchNewBuild();");
    expect(readFileSync('vite.config.ts', 'utf8')).toContain("fileName: 'build.json'");
  });
});
