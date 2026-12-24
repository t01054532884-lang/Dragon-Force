// 필살기 영상에서 소리만 뽑기(2팀 로딩 줄이기 12/24): public/art/ult/ult-<id>.mp4 → public/sfx/ult/ult-<id>-fx.m4a
// 다시 압축하지 않고 소리 트랙을 그대로 옮긴다(-c:a copy) → 소리 · 길이 · 시작 시각이 영상과 같다. 뽑은 뒤 디코딩한 소리 MD5를 비교해 다르면 실패.
// 소리 트랙이 없는 영상은 건너뜀(UltCutscene ULT_SFX_FILE에 넣지 않으면 예전처럼 mp4에서 소리를 읽음).
//   FFMPEG_PATH=<ffmpeg> node scripts/ult_sfx_extract.mjs [id ...]
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const ff = process.env.FFMPEG_PATH || 'ffmpeg';
const SRC = 'public/art/ult';
const OUT = 'public/sfx/ult';
fs.mkdirSync(OUT, { recursive: true });
const md5 = (f) => execFileSync(ff, ['-hide_banner', '-loglevel', 'error', '-i', f, '-map', '0:a', '-f', 'md5', '-'], { encoding: 'utf8' }).trim();
const hasAudio = (f) => {
  try {
    return /Audio:/.test(execFileSync(ff, ['-hide_banner', '-i', f], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }));
  } catch (e) {
    return /Audio:/.test(String(e.stderr));
  }
};
const want = process.argv.slice(2);
let n = 0;
let bytes = 0;
for (const f of fs.readdirSync(SRC).filter((x) => /^ult-[a-z0-9]+\.mp4$/.test(x))) {
  const id = f.slice(4, -4);
  if (want.length && !want.includes(id)) continue;
  const src = path.join(SRC, f);
  if (!hasAudio(src)) {
    console.log(`건너뜀(소리 없음) ${id}`);
    continue;
  }
  const out = path.join(OUT, `ult-${id}-fx.m4a`);
  execFileSync(ff, ['-hide_banner', '-loglevel', 'error', '-y', '-i', src, '-vn', '-map', '0:a:0', '-c:a', 'copy', '-movflags', '+faststart', out]);
  if (md5(src) !== md5(out)) throw new Error(`소리가 달라짐: ${id}`);
  n++;
  bytes += fs.statSync(out).size;
}
console.log(`필살기 소리 ${n}개 · ${(bytes / 1e6).toFixed(2)}MB`);
