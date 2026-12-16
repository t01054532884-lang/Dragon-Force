// 토스 출시 빌드 전 검사(npm run build:toss 맨 앞, 2026-12-17 관리자팀 승인).
// 1.1.0 토스 .ait가 .env.local 없는 폴더에서 빌드돼 Firebase 값·광고 ID가 빠짐 → 토스 서버 로그인을 안 해
// 결제·스킨 룰렛·클라우드 저장이 조용히 꺼졌다. 같은 실수를 막으려고 값이 하나라도 없으면 이름만 알려 주고 멈춘다(값은 출력하지 않음).
// 성능 측정 빌드(TOSS_MOCK=1)는 일부러 .env.local을 빼고 빌드하므로 검사하지 않는다.
import { fileURLToPath } from 'node:url';

/** 필요한 값: [이름, 대체로 인정하는 예전 이름들] — 광고는 하나짜리 VITE_TOSS_AD_REWARDED가 둘 다의 대체값(src/systems/Ads.ts) */
export const TOSS_REQUIRED_ENV = [
  ['VITE_FIREBASE_API_KEY', []],
  ['VITE_FIREBASE_PROJECT_ID', []],
  ['VITE_TOSS_AD_REWARDED_RUBY', ['VITE_TOSS_AD_REWARDED']],
  ['VITE_TOSS_AD_REWARDED_REVIVE', ['VITE_TOSS_AD_REWARDED']],
];

const filled = (v) => typeof v === 'string' && v.trim() !== '';

/** 빠진 값의 이름 목록(빈 목록이면 통과) */
export function missingTossEnv(env) {
  return TOSS_REQUIRED_ENV.filter(([name, alts]) => ![name, ...alts].some((k) => filled(env[k]))).map(([name]) => name);
}

/** 검사 결과: TOSS_MOCK=1이면 건너뜀 */
export function checkTossEnv(env, processEnv = {}) {
  if (processEnv.TOSS_MOCK === '1') return { ok: true, skipped: true, missing: [] };
  const missing = missingTossEnv(env);
  return { ok: missing.length === 0, skipped: false, missing };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  // vite와 같은 규칙으로 읽음: .env → .env.local → .env.toss → .env.toss.local, 그리고 셸에서 넘긴 VITE_ 값
  const { loadEnv } = await import('vite');
  const root = fileURLToPath(new URL('..', import.meta.url));
  const r = checkTossEnv(loadEnv('toss', root, 'VITE_'), process.env);
  if (r.skipped) {
    console.log('[toss-env] TOSS_MOCK=1 (측정 빌드) — 검사 건너뜀');
  } else if (!r.ok) {
    console.error(`[toss-env] 토스 출시 빌드에 필요한 값이 없어 빌드를 멈춰요: ${r.missing.join(', ')}`);
    console.error('[toss-env] .env.local(Firebase)·.env.toss.local(광고 ID)을 이 폴더에 넣고 다시 빌드해 주세요.');
    process.exit(1);
  } else {
    console.log('[toss-env] Firebase·광고 ID 확인됨');
  }
}
