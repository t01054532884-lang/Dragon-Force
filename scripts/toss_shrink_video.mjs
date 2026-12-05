// 토스 빌드 전용(npm run build:toss): dist/art/ult/*.mp4 필살기 영상을 다시 압축해 묶음 크기를 줄인다.
// 앱인토스 묶음은 압축 해제 100MB 이하 — 1.0.6 dist 96MB 중 영상 24개가 53MB(720×1280 · 약 5Mbps).
// H.264 CRF 26(같은 720×1280·24fps, 화면 비교에서 차이 없음) + 소리 AAC 96kbps(영상 소리를 효과음으로도 씀) → 약 −60%.
// iOS·안드로이드·웹 빌드의 원본 영상은 그대로(이 스크립트는 dist만 바꿈).
// ffmpeg: 환경 변수 FFMPEG_PATH 또는 PATH의 ffmpeg. 없으면 경고만 하고 원본 그대로 둔다(빌드는 계속).
// 같은 원본은 다시 압축하지 않게 node_modules/.cache/toss-video/<원본 해시>.mp4에 보관.
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const DIR = path.join(ROOT, 'dist', 'art', 'ult');
const CACHE = path.join(ROOT, 'node_modules', '.cache', 'toss-video');
const ARGS = ['-c:v', 'libx264', '-preset', 'slow', '-crf', '26', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '96k', '-movflags', '+faststart'];

function findFfmpeg() {
  for (const c of [process.env.FFMPEG_PATH, 'ffmpeg'].filter(Boolean)) {
    try {
      execFileSync(c, ['-version'], { stdio: 'ignore' });
      return c;
    } catch {
      /* 다음 후보 */
    }
  }
  return null;
}

if (!fs.existsSync(DIR)) {
  console.log('[toss-video] dist/art/ult 없음 — 건너뜀');
  process.exit(0);
}
// 2026-12-03: 압축본이 캐시에 다 있으면 ffmpeg 없이도 쓴다(ffmpeg는 캐시에 없는 영상이 있을 때만 필요).
// TOSS_VIDEO_CACHE로 다른 작업 폴더의 캐시를 가리킬 수 있다(같은 원본·같은 설정이면 해시가 같음).
const EXTRA_CACHE = process.env.TOSS_VIDEO_CACHE;
let ff;
fs.mkdirSync(CACHE, { recursive: true });
let before = 0;
let after = 0;
for (const f of fs.readdirSync(DIR).filter((n) => n.endsWith('.mp4'))) {
  const src = path.join(DIR, f);
  const buf = fs.readFileSync(src);
  const hash = createHash('sha1').update(buf).update(ARGS.join(' ')).digest('hex').slice(0, 16);
  const cached = path.join(CACHE, `${hash}.mp4`);
  const extra = EXTRA_CACHE ? path.join(EXTRA_CACHE, `${hash}.mp4`) : '';
  if (!fs.existsSync(cached) && extra && fs.existsSync(extra)) fs.copyFileSync(extra, cached);
  if (!fs.existsSync(cached)) {
    if (ff === undefined) ff = findFfmpeg();
    if (!ff) {
      console.warn('[toss-video] ffmpeg를 찾지 못해 영상을 압축하지 않았어요(FFMPEG_PATH를 정하면 압축). 묶음이 100MB에 가까울 수 있어요.');
      process.exit(0);
    }
    const tmp = `${cached}.tmp.mp4`;
    execFileSync(ff, ['-hide_banner', '-loglevel', 'error', '-y', '-i', src, ...ARGS, tmp], { stdio: 'inherit' });
    fs.renameSync(tmp, cached);
  }
  const out = fs.readFileSync(cached);
  before += buf.length;
  // 다시 압축한 것이 더 크면 원본 유지
  if (out.length < buf.length) fs.writeFileSync(src, out);
  after += Math.min(out.length, buf.length);
}
console.log(`[toss-video] 필살기 영상 ${(before / 1e6).toFixed(1)}MB → ${(after / 1e6).toFixed(1)}MB`);
