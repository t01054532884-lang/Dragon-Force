/// <reference types="vitest/config" />
import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

// 앱 버전(package.json) → 코드에서 __APP_VERSION__. 시작 화면의 업데이트 확인이 서버의 version.json과 비교한다.
const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf-8')) as { version: string };

// 웹 새 버전 안내(ch2-notice, src/data/buildCheck.ts): 빌드 번호 = 커밋 해시(+ 빌드 시각). 묶음 안 __BUILD_ID__와 dist/build.json이 같은 값
let commit = 'nogit';
try {
  commit = execSync('git rev-parse --short HEAD', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
} catch {
  /* git 없는 곳에서 빌드 */
}
const BUILD_ID = `${pkg.version}-${commit}-${Date.now().toString(36)}`;

// base를 './'로 두면 GitHub Pages 하위 경로와 나중에 iOS(Capacitor) 앱 안에서도 그대로 열린다.
export default defineConfig({
  base: './',
  server: { port: 5173 },
  define: { __APP_VERSION__: JSON.stringify(pkg.version), __BUILD_ID__: JSON.stringify(process.env.VITEST ? 'dev' : BUILD_ID) },
  plugins: [{ name: 'build-json', apply: 'build', generateBundle() { this.emitFile({ type: 'asset', fileName: 'build.json', source: JSON.stringify({ id: BUILD_ID }) }); } }],
  // 데스크톱 성능 측정 빌드 전용(TOSS_MOCK=1, scripts/perf): 토스 SDK 대신 흉내 모듈(src/dev/tossMock.ts). 출시 빌드에는 영향 없음
  ...(process.env.TOSS_MOCK === '1' ? { resolve: { alias: { '@apps-in-toss/web-framework': fileURLToPath(new URL('./src/dev/tossMock.ts', import.meta.url)) } } } : {}),
  // 테스트 제한 시간 5초 → 15초(2026-11-28): 확률 수렴 시뮬레이션(10만~500만 회)·소스 전체 검사가 웹 빌드와 동시에 돌면 느려져 가끔 시간 초과
  test: { testTimeout: 15_000 },
});
