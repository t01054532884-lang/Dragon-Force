// 토스 빌드 마지막 검사(npm run build:toss, ait build 바로 앞 — 2팀 ch2-size 12/24 관리자팀 요청):
// 앱인토스 묶음은 압축 해제 100MB 이하. 여유를 두고 dist가 97MB(97,000,000바이트)를 넘으면 실패로 멈춘다.
//   node scripts/toss_size_check.mjs [dist 폴더] — TOSS_SIZE_LIMIT_MB로 한도를 바꿀 수 있음
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const LIMIT_MB = 97;

export function distBytes(dir) {
  let t = 0;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) t += e.isDirectory() ? distBytes(path.join(dir, e.name)) : fs.statSync(path.join(dir, e.name)).size;
  return t;
}

/** 큰 폴더 상위(실패했을 때 무엇을 줄일지 보여 줌) */
function topDirs(dir) {
  const out = [];
  const visit = (d, depth) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      if (!e.isDirectory()) continue;
      const p = path.join(d, e.name);
      out.push([path.relative(dir, p).replace(/\\/g, '/'), distBytes(p)]);
      if (depth < 1) visit(p, depth + 1);
    }
  };
  visit(dir, 0);
  return out.sort((a, b) => b[1] - a[1]).slice(0, 8);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const dir = path.resolve(process.argv[2] ?? 'dist');
  const limit = Number(process.env.TOSS_SIZE_LIMIT_MB ?? LIMIT_MB) * 1e6;
  if (!fs.existsSync(dir)) {
    console.error(`[toss-size] ${dir} 없음`);
    process.exit(1);
  }
  const n = distBytes(dir);
  const mb = (x) => (x / 1e6).toFixed(1);
  if (n > limit) {
    console.error(`[toss-size] 실패: 압축 해제 ${mb(n)}MB > ${mb(limit)}MB(앱인토스 한도 100MB, 여유 3MB). 큰 폴더:`);
    for (const [k, v] of topDirs(dir)) console.error(`  ${k} ${mb(v)}MB`);
    process.exit(1);
  }
  console.log(`[toss-size] 통과: 압축 해제 ${mb(n)}MB ≤ ${mb(limit)}MB(남은 여유 ${mb(limit - n)}MB)`);
}
