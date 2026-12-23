// 토스 빌드 전용(npm run build:toss, 2팀 ch2-size 12/24 관리자팀 승인): dist 안 배경 jpg를 webp로 바꿔 묶음 크기를 줄인다.
// - 저장소 원본 jpg와 웹 · iOS · 안드로이드 빌드는 그대로(이 스크립트는 dist만 바꿈).
// - 빌드할 때 dist의 jpg를 모두 찾아 바꾸므로 새로 들어온 · 바뀐 그림도 저절로 따라간다(같은 원본은 캐시를 다시 씀).
// - 화질 85(기본, TOSS_WEBP_Q로 바꿈): 넓은 그러데이션 6장을 원본 · 90 · 85로 비교해 띠 · 뭉개짐 없음 확인(docs/CH2_PERF.md 5절).
// - 이미 쓰는 webp 1,100여 장과 같은 손실 webp(VP8, 투명 없음)라 구형 기기 조건이 같다.
// - 그림 주소: 코드 묶음(js · html · css · json) 안의 ".jpg"를 ".webp"로 바꾼다. 한 장이라도 못 바꾸면 아무것도 바꾸지 않는다(주소와 파일이 어긋나지 않게).
// - 인코더: Python + Pillow(TOSS_WEBP_PYTHON, 없으면 py -3 · python3 · python 차례). 없고 캐시도 없으면 경고만 하고 jpg 그대로(빌드는 계속, 용량 검사가 막음).
// - 웹 공유 그림 og/share.png는 토스 묶음에서 뺀다(토스 공유하기는 GitHub Pages 주소 OG_IMAGE를 씀, src/systems/tossGrowth.ts).
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const DIST = process.env.TOSS_DIST ? path.resolve(process.env.TOSS_DIST) : path.join(ROOT, 'dist');
const CACHE = path.join(ROOT, 'node_modules', '.cache', 'toss-webp');
const Q = Number(process.env.TOSS_WEBP_Q ?? 85);
const ENCODER = path.join(ROOT, 'scripts', 'toss_webp_encode.py');
const TEXT = /\.(js|mjs|html|css|json|webmanifest)$/;

const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));

function findPython() {
  const cands = [process.env.TOSS_WEBP_PYTHON && [process.env.TOSS_WEBP_PYTHON], ['py', '-3'], ['python3'], ['python']].filter(Boolean);
  for (const [cmd, ...pre] of cands) {
    try {
      const out = execFileSync(cmd, [...pre, '-c', "import PIL.features as f; print('ok' if f.check('webp') else 'no')"], { stdio: ['ignore', 'pipe', 'ignore'] }).toString();
      if (out.includes('ok')) return [cmd, pre];
    } catch {
      /* 다음 후보 */
    }
  }
  return null;
}

if (!fs.existsSync(DIST)) {
  console.log('[toss-webp] dist 없음 — 건너뜀');
  process.exit(0);
}
const share = path.join(DIST, 'og', 'share.png');
if (fs.existsSync(share)) {
  fs.rmSync(share);
  console.log('[toss-webp] og/share.png 뺌(웹 공유 그림, 토스 묶음에서는 안 씀)');
}

const jpgs = walk(DIST).filter((f) => /\.jpe?g$/i.test(f));
fs.mkdirSync(CACHE, { recursive: true });
let py;
const plan = [];
for (const src of jpgs) {
  const buf = fs.readFileSync(src);
  const hash = createHash('sha1').update(buf).update(`webp q${Q} m6`).digest('hex').slice(0, 16);
  const cached = path.join(CACHE, `${hash}.webp`);
  if (!fs.existsSync(cached)) {
    if (py === undefined) py = findPython();
    if (!py) {
      console.warn('[toss-webp] Python + Pillow(webp)를 찾지 못해 배경 jpg를 바꾸지 않았어요(TOSS_WEBP_PYTHON을 정하면 바꿈). 묶음이 커질 수 있어요.');
      process.exit(0);
    }
    const tmp = `${cached}.tmp.webp`;
    execFileSync(py[0], [...py[1], ENCODER, src, tmp, String(Q)], { stdio: 'inherit' }); // 한 장씩
    fs.renameSync(tmp, cached);
  }
  plan.push({ src, dst: src.replace(/\.jpe?g$/i, '.webp'), cached, before: buf.length, after: fs.statSync(cached).size });
}
if (plan.some((p) => /\.jpeg$/i.test(p.src))) {
  console.warn('[toss-webp] .jpeg 확장자가 있어 주소 바꾸기가 어긋날 수 있어 건너뜀');
  process.exit(0);
}
// 바꾸기 전 확인: 코드 묶음이 있고 그 안에 .jpg 주소가 있어야 함(vite build가 실패해 public 사본만 있는 dist 등은 건드리지 않음)
const texts = walk(DIST).filter((x) => TEXT.test(x));
const refCount = texts.reduce((t, f) => t + (fs.readFileSync(f, 'utf8').split('.jpg').length - 1), 0);
if (plan.length && (!fs.existsSync(path.join(DIST, 'index.html')) || refCount === 0)) {
  console.error('[toss-webp] dist에 코드 묶음(index.html)이나 .jpg 주소가 없어 배경을 바꾸지 않았어요 — vite build 결과를 확인하세요');
  process.exit(1);
}
for (const p of plan) {
  fs.copyFileSync(p.cached, p.dst);
  fs.rmSync(p.src);
}
let refs = 0;
for (const f of texts) {
  const s = fs.readFileSync(f, 'utf8');
  if (!s.includes('.jpg')) continue;
  const n = s.split('.jpg').length - 1;
  refs += n;
  fs.writeFileSync(f, s.split('.jpg').join('.webp'));
}
const b = plan.reduce((t, p) => t + p.before, 0);
const a = plan.reduce((t, p) => t + p.after, 0);
console.log(`[toss-webp] 배경 jpg ${plan.length}장 ${(b / 1e6).toFixed(1)}MB → webp(화질 ${Q}) ${(a / 1e6).toFixed(1)}MB, 코드 안 주소 ${refs}곳 바꿈`);
