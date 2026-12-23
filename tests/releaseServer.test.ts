import { afterEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { canDeferRequired, checkVersion, deferRequired, deferredThisRun, exemptFromMin, judgeVersion, LATER_GAP_MS, noteVersion, normalizeCountry, requiredUpdate, resetVersionWatch, setStoreCountryReader } from '../src/systems/Version';
import { applyRemoteServerProducts, NEEDS_SERVER_DEPLOY, productLive } from '../src/data/serverProducts';
import { IAP_PRODUCTS } from '../src/data/iap';

// 관리자팀 12/24 ch2-release: 1.2.0 버전 · 판매를 내린 나라(minExcept) · 막는 창 빠져나갈 길 · 서버 배포 전 상품 숨김
afterEach(() => {
  resetVersionWatch();
  applyRemoteServerProducts(null);
  vi.unstubAllGlobals();
});

describe('버전 1.2.0', () => {
  it('package.json · iOS · 안드로이드 모두 1.2.0, version.json min은 그대로', () => {
    expect(JSON.parse(readFileSync('package.json', 'utf8')).version).toBe('1.2.0');
    const pbx = readFileSync('ios/App/App.xcodeproj/project.pbxproj', 'utf8');
    expect(pbx.match(/MARKETING_VERSION = ([0-9.]+);/g)).toEqual(['MARKETING_VERSION = 1.2.0;', 'MARKETING_VERSION = 1.2.0;']);
    expect(readFileSync('android/app/build.gradle', 'utf8')).toContain('versionName "1.2.0"');
    expect(JSON.parse(readFileSync('public/version.json', 'utf8')).min).toBe('1.0.0');
  });
});

describe('필수 업데이트: 판매를 내린 나라(minExcept)', () => {
  const info = { latest: '1.3.0', min: '1.3.0', minExcept: ['TW', 'BR', 'VN'] };
  it('나라 코드 세 글자(App Store)와 두 글자(Play)를 같게 봄', () => {
    expect(normalizeCountry('TWN')).toBe('TW');
    expect(normalizeCountry('tw')).toBe('TW');
    expect(normalizeCountry('KOR')).toBe('KR');
    expect(normalizeCountry('')).toBe(null);
  });
  it('목록 나라 · 나라를 모름 = 새 버전 있음(막지 않음), 다른 나라 = 필수', () => {
    expect(judgeVersion('1.2.0', info, 'ko', 'TWN').status).toBe('optional');
    expect(judgeVersion('1.2.0', info, 'ko', 'BR').status).toBe('optional');
    expect(judgeVersion('1.2.0', info, 'ko', null).status).toBe('optional');
    expect(judgeVersion('1.2.0', info, 'ko', 'KOR').status).toBe('required');
    expect(exemptFromMin({ min: '9.0.0' }, null)).toBe(false); // minExcept가 없으면 예전처럼 막음
    expect(judgeVersion('1.2.0', { min: '1.3.0' }, 'ko').status).toBe('required');
  });
  it('checkVersion은 minExcept가 있을 때만 스토어 나라를 읽음, 못 읽으면 막지 않음', async () => {
    let reads = 0;
    setStoreCountryReader(async () => (reads++, 'USA'));
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify(info))));
    expect((await checkVersion(1000, 'ios')).status).toBe('required');
    expect(reads).toBe(1);
    setStoreCountryReader(async () => {
      throw new Error('rc not ready');
    });
    expect((await checkVersion(1000, 'ios')).status).toBe('optional');
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ latest: '1.3.0', min: '1.3.0' }))));
    reads = 0;
    setStoreCountryReader(async () => (reads++, 'TWN'));
    expect((await checkVersion(1000, 'ios')).status).toBe('required');
    expect(reads).toBe(0);
  });
});

describe('막는 창의 "나중에"(하루 1번, hard면 없음)', () => {
  const req = judgeVersion('1.2.0', { latest: '1.3.0', min: '1.3.0' });
  it('하루에 한 번만, hard: true면 못 넘김', () => {
    const now = 1_800_000_000_000;
    expect(canDeferRequired(req, now, 0)).toBe(true);
    expect(canDeferRequired(req, now, now - LATER_GAP_MS + 1)).toBe(false);
    expect(canDeferRequired(req, now, now - LATER_GAP_MS)).toBe(true);
    expect(canDeferRequired(judgeVersion('1.2.0', { min: '1.3.0', hard: true }), now, 0)).toBe(false);
    expect(canDeferRequired(judgeVersion('1.3.0', { min: '1.3.0', latest: '1.4.0' }), now, 0)).toBe(false); // 필수가 아니면 해당 없음
  });
  it('누르면 이 실행에서는 다시 막지 않음', () => {
    noteVersion(req);
    expect(requiredUpdate()).not.toBe(null);
    deferRequired(1_800_000_000_000);
    expect(requiredUpdate()).toBe(null);
    expect(deferredThisRun()).toBe(true);
    noteVersion(req);
    expect(requiredUpdate()).toBe(null);
  });
});

describe('서버(functions) 재배포가 있어야 하는 상품은 배포 전 숨김', () => {
  it('신규 지휘관 특가 · 영구 광고 생략권: version.json serverProducts에 들기 전에는 안 보임', () => {
    expect([...NEEDS_SERVER_DEPLOY].sort()).toEqual(['ad_skip_forever', 'starter_commander_1']);
    for (const id of NEEDS_SERVER_DEPLOY) expect(productLive(id)).toBe(false);
    applyRemoteServerProducts({ serverProducts: ['ad_skip_forever', 7] });
    expect(productLive('ad_skip_forever')).toBe(true);
    expect(productLive('starter_commander_1')).toBe(false);
  });
  it('1.1.3 때 서버가 알던 상품은 그대로 보임', () => {
    for (const p of IAP_PRODUCTS) if (!NEEDS_SERVER_DEPLOY.includes(p.productId)) expect(productLive(p.productId)).toBe(true);
  });
  it('상점이 두 상품 카드를 그리기 전에 productLive를 거침', () => {
    const shop = readFileSync('src/scenes/ShopScene.ts', 'utf8');
    expect(shop).toContain("productLive(AD_SKIP.productId)");
    expect(shop).toMatch(/const can = \(pk: PackageDef\) => productLive\(pk\.productId\)/);
  });
});
