/// <reference types="vitest/config" />
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

// 앱 버전(package.json) → 코드에서 __APP_VERSION__. 시작 화면의 업데이트 확인이 서버의 version.json과 비교한다.
const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf-8')) as { version: string };

// base를 './'로 두면 GitHub Pages 하위 경로와 나중에 iOS(Capacitor) 앱 안에서도 그대로 열린다.
// 신규 드래곤(nd2a~nd2e) 그림 중 public/art에 실제로 있는 파일(관리자팀 12/24: 저장소가 공개라 그림은 출시 전까지 안 올림).
// 없으면 src/ui/art.ts가 빌린 그림 경로를 씀 → 그림 없이도 빌드 · 테스트가 됨
const ndArt = (() => {
  const root = new URL('./public/art/', import.meta.url);
  const out: string[] = [];
  const walk = (dir: URL, rel: string): void => {
    if (!existsSync(dir)) return;
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      if (e.isDirectory()) walk(new URL(`${e.name}/`, dir), `${rel}${e.name}/`);
      else if (/nd2[a-e]/.test(e.name)) out.push(`${rel}${e.name}`);
    }
  };
  walk(root, '');
  return out;
})();

export default defineConfig({
  base: './',
  server: { port: 5173 },
  define: { __APP_VERSION__: JSON.stringify(pkg.version), __ND_ART__: JSON.stringify(ndArt) },
  // 데스크톱 성능 측정 빌드 전용(TOSS_MOCK=1, scripts/perf): 토스 SDK 대신 흉내 모듈(src/dev/tossMock.ts). 출시 빌드에는 영향 없음
  ...(process.env.TOSS_MOCK === '1' ? { resolve: { alias: { '@apps-in-toss/web-framework': fileURLToPath(new URL('./src/dev/tossMock.ts', import.meta.url)) } } } : {}),
  // 테스트 제한 시간 5초 → 15초(2026-11-28): 확률 수렴 시뮬레이션(10만~500만 회)·소스 전체 검사가 웹 빌드와 동시에 돌면 느려져 가끔 시간 초과
  test: { testTimeout: 15_000 },
});
