import fs from 'node:fs';
import path from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { registerDict, setLang, tr, type Lang } from '../src/i18n';
import { ZH_TW } from '../src/i18n/zh-TW';
import { JA } from '../src/i18n/ja';
/** 화면에 안 나오는 문자열(봇 기록 · 측정 키 · 콘솔)을 뺄 때 이유와 함께 여기에 — 지금은 없음 */
const CH2_ALLOW = new Set<string>([]);

/**
 * 챕터 2 화면 문장 번역(관리자팀 12/24 출시 준비): 기존 i18nSource.test.ts는 src/dev를 건너뛰는데 챕터 2 디펜스 화면은
 * src/dev/defense*.ts에 있다 → 그 파일들의 한국어 문자열을 en · ja · zh-TW로 바꿔 한글이 남으면 실패.
 */
const KO = /[가-힣]/;
const DEV = path.resolve(__dirname, '..', 'src', 'dev');
const SRC = path.resolve(__dirname, '..', 'src');
/** 디펜스 화면 + 챕터 2 단계표 · 적 이름 · 보상 · 잠금 · 성벽 · 보조 특성 · 요새 화면(일본어는 기존 i18nSource 검사에 없음) */
const FILES = [
  ...fs.readdirSync(DEV).filter((f) => /^defense.*\.ts$/.test(f)).map((f) => path.join(DEV, f)),
  ...['data/chapter2.ts', 'data/season2.ts', 'systems/chapter2Reward.ts', 'systems/chapter2Unlock.ts', 'systems/ch2Wall.ts', 'systems/ch2SubTraits.ts', 'scenes/FortressScene.ts'].map((f) => path.join(SRC, f)),
];

/** 문자열 리터럴(주석 제외). 템플릿은 `${…}`를 {0},{1}…로 */
function literals(src: string): string[] {
  const out: string[] = [];
  const n = src.length;
  let i = 0;
  while (i < n) {
    const c = src[i];
    if (src.startsWith('//', i)) {
      const j = src.indexOf('\n', i);
      i = j < 0 ? n : j;
      continue;
    }
    if (src.startsWith('/*', i)) {
      const j = src.indexOf('*/', i + 2);
      i = j < 0 ? n : j + 2;
      continue;
    }
    if (c === "'" || c === '"') {
      let j = i + 1;
      while (j < n && src[j] !== c && src[j] !== '\n') j += src[j] === '\\' ? 2 : 1;
      out.push(src.slice(i + 1, j));
      i = j + 1;
      continue;
    }
    if (c === '`') {
      let j = i + 1;
      const parts: string[] = [];
      let buf = '';
      while (j < n && src[j] !== '`') {
        if (src[j] === '\\') {
          buf += src.slice(j, j + 2);
          j += 2;
          continue;
        }
        if (src.startsWith('${', j)) {
          let depth = 1;
          let k = j + 2;
          while (k < n && depth) {
            if (src[k] === '{') depth++;
            else if (src[k] === '}') depth--;
            else if (src[k] === '`') {
              const k2 = src.indexOf('`', k + 1);
              k = k2 > 0 ? k2 : k;
            }
            k++;
          }
          parts.push(buf);
          buf = '';
          j = k;
          continue;
        }
        buf += src[j];
        j++;
      }
      parts.push(buf);
      out.push(parts.map((p, idx) => (idx < parts.length - 1 ? `${p}{${idx}}` : p)).join(''));
      i = j + 1;
      continue;
    }
    i++;
  }
  return out.map((s) => s.replace(/\\n/g, '\n'));
}

afterAll(() => setLang('ko'));
registerDict('zh-TW', ZH_TW);
registerDict('ja', JA);
for (const L of ['en', 'ja', 'zh-TW'] as Lang[]) {
  describe(`${L} 모드: 챕터 2 화면 문장(디펜스 · 단계표 · 적 · 보상 · 요새)이 모두 번역된다`, () => {
    it('한글이 남지 않는다', () => {
      setLang(L);
      const miss: string[] = [];
      let count = 0;
      for (const f of FILES) {
        for (const k of literals(fs.readFileSync(f, 'utf8'))) {
          if (!KO.test(k) || CH2_ALLOW.has(k)) continue;
          count++;
          const out = tr(k.replace(/\{\d+\}/g, '12'));
          if (KO.test(out)) miss.push(`${path.basename(f)}: ${k} => ${out}`);
        }
      }
      expect(count).toBeGreaterThan(100);
      expect(miss).toEqual([]);
    });
  });
}
