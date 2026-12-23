/**
 * 토스 빌드 용량 줄이기 · 검사(2팀 ch2-size 12/24, docs/CH2_PERF.md 5절):
 * 배경 jpg → webp는 dist 사본에서만, 코드 안 주소를 같이 바꾸며, og/share.png는 토스 묶음에서만 빠진다. 97MB를 넘으면 실패.
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { OG_IMAGE } from '../src/systems/tossGrowth';

const run = (script: string, env: Record<string, string>, args: string[] = []) => {
  try {
    return { code: 0, out: execFileSync(process.execPath, [script, ...args], { env: { ...process.env, ...env }, stdio: ['ignore', 'pipe', 'pipe'] }).toString() };
  } catch (e) {
    const x = e as { status: number; stdout: Buffer; stderr: Buffer };
    return { code: x.status, out: String(x.stdout) + String(x.stderr) };
  }
};

describe('토스 용량 검사(97MB)', () => {
  it('한도 안이면 통과, 넘으면 실패 코드', () => {
    const d = fs.mkdtempSync(path.join(os.tmpdir(), 'df-size-'));
    fs.mkdirSync(path.join(d, 'art'));
    fs.writeFileSync(path.join(d, 'art', 'a.bin'), Buffer.alloc(2_000_000));
    expect(run('scripts/toss_size_check.mjs', { TOSS_SIZE_LIMIT_MB: '3' }, [d]).code).toBe(0);
    const bad = run('scripts/toss_size_check.mjs', { TOSS_SIZE_LIMIT_MB: '1' }, [d]);
    expect(bad.code).toBe(1);
    expect(bad.out).toContain('art');
    fs.rmSync(d, { recursive: true, force: true });
  });
  it('build:toss 순서: 영상 압축 → 배경 webp → 용량 검사 → ait build', () => {
    const s = JSON.parse(fs.readFileSync('package.json', 'utf8')).scripts['build:toss'] as string;
    const at = (k: string) => s.indexOf(k);
    expect(at('toss_shrink_video')).toBeGreaterThan(0);
    expect(at('toss_jpg_webp')).toBeGreaterThan(at('toss_shrink_video'));
    expect(at('toss_size_check')).toBeGreaterThan(at('toss_jpg_webp'));
    expect(at('ait build')).toBeGreaterThan(at('toss_size_check'));
    // 웹 · iOS · 안드로이드 빌드에는 없음
    for (const k of ['build', 'build:ios', 'build:android']) expect(JSON.parse(fs.readFileSync('package.json', 'utf8')).scripts[k]).not.toContain('webp');
  });
});

describe('배경 jpg → webp(토스 dist만)', () => {
  it('토스 공유하기는 묶음 안 og/share.png가 아니라 GitHub Pages 주소를 씀', () => {
    expect(OG_IMAGE.startsWith('https://')).toBe(true);
  });
  it('가짜 dist: jpg는 webp로, 코드 주소도 .webp로, share.png는 빠짐 · 저장소 public은 그대로', () => {
    const d = fs.mkdtempSync(path.join(os.tmpdir(), 'df-webp-'));
    fs.mkdirSync(path.join(d, 'art', 'stage'), { recursive: true });
    fs.mkdirSync(path.join(d, 'assets'));
    fs.mkdirSync(path.join(d, 'og'));
    fs.copyFileSync('public/art/stage/lobby-bg-1.jpg', path.join(d, 'art', 'stage', 'lobby-bg-1.jpg'));
    fs.copyFileSync('public/og/share.png', path.join(d, 'og', 'share.png'));
    fs.writeFileSync(path.join(d, 'assets', 'i.js'), 'const a=`stage/lobby-bg-${n}.jpg`;const r=/lobby-bg-(\\d+)\\.jpg$/;');
    // 코드 묶음(index.html)이 없으면(vite build 실패) 아무것도 안 바꾸고 실패
    const no = run('scripts/toss_jpg_webp.mjs', { TOSS_DIST: d });
    if (!no.out.includes('찾지 못해')) {
      expect(no.code).toBe(1);
      expect(fs.existsSync(path.join(d, 'art', 'stage', 'lobby-bg-1.jpg'))).toBe(true);
      expect(fs.readFileSync(path.join(d, 'assets', 'i.js'), 'utf8')).toContain('.jpg');
    }
    fs.writeFileSync(path.join(d, 'index.html'), '<script src="assets/i.js"></script>');
    const r = run('scripts/toss_jpg_webp.mjs', { TOSS_DIST: d });
    expect(r.code).toBe(0);
    if (r.out.includes('찾지 못해')) return; // 인코더 없는 컴퓨터: 아무것도 안 바꿈(주소 · 파일 그대로)
    expect(fs.existsSync(path.join(d, 'art', 'stage', 'lobby-bg-1.webp'))).toBe(true);
    expect(fs.existsSync(path.join(d, 'art', 'stage', 'lobby-bg-1.jpg'))).toBe(false);
    expect(fs.existsSync(path.join(d, 'og', 'share.png'))).toBe(false);
    const js = fs.readFileSync(path.join(d, 'assets', 'i.js'), 'utf8');
    expect(js).not.toContain('.jpg');
    expect(js).toContain('lobby-bg-${n}.webp');
    expect(js).toContain('\\.webp$');
    const head = fs.readFileSync(path.join(d, 'art', 'stage', 'lobby-bg-1.webp')).subarray(0, 16).toString('latin1');
    expect(head.slice(0, 4) + head.slice(8, 12)).toBe('RIFFWEBP');
    expect(head.slice(12, 16)).toBe('VP8 '); // 이미 쓰는 webp와 같은 손실 VP8(투명 없음)
    expect(fs.statSync(path.join(d, 'art', 'stage', 'lobby-bg-1.webp')).size).toBeLessThan(fs.statSync('public/art/stage/lobby-bg-1.jpg').size);
    expect(fs.existsSync('public/art/stage/lobby-bg-1.jpg')).toBe(true);
    expect(fs.existsSync('public/og/share.png')).toBe(true);
    fs.rmSync(d, { recursive: true, force: true });
  });
});
