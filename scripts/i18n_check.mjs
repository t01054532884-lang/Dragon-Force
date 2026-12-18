// 언어별 번역 빠짐 확인(2026-12-19, 번체 중국어 추가와 함께): npm run i18n:check [-- --all] [-- --strict]
// ① 영어 사전(en.ts)에 있는데 그 언어 사전에 없는 문장 → 그 언어에서는 영어로 보임(번역할 목록)
// ② 소스의 한국어 문장 중 사전에 똑같은 키가 없는 것 → 틀·조각 번역으로 처리될 수도 있음(참고, 한글이 남는지는 npm test가 확인)
// --all: 목록 전체 출력(기본 30개씩), --strict: ①이 하나라도 있으면 실패(배포 전 확인용)
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const I18N = path.join(ROOT, 'src', 'i18n');
const ALL = process.argv.includes('--all');
const STRICT = process.argv.includes('--strict');
const KO = /[가-힣]/;

/** 사전 파일(한 줄에 "한국어": "번역",) 읽기 */
function readDict(file) {
  const d = new Map();
  for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const s = line.trim().replace(/,$/, '');
    if (!s.startsWith('"')) continue;
    try {
      const [[k, v]] = Object.entries(JSON.parse(`{${s}}`));
      d.set(k, v);
    } catch {
      /* 주석 등 */
    }
  }
  return d;
}

/** src 안 문자열 리터럴(주석 제외, 템플릿 `${…}` → {0},{1}…) — tests/i18nSource.test.ts와 같은 방식 */
function literals(src) {
  const out = [];
  const n = src.length;
  let i = 0;
  while (i < n) {
    const c = src[i];
    if (src.startsWith('//', i)) { const j = src.indexOf('\n', i); i = j < 0 ? n : j; continue; }
    if (src.startsWith('/*', i)) { const j = src.indexOf('*/', i + 2); i = j < 0 ? n : j + 2; continue; }
    if (c === "'" || c === '"') {
      let j = i + 1;
      while (j < n && src[j] !== c && src[j] !== '\n') j += src[j] === '\\' ? 2 : 1;
      out.push(src.slice(i + 1, j));
      i = j + 1;
      continue;
    }
    if (c === '`') {
      let j = i + 1;
      const parts = [];
      let buf = '';
      while (j < n && src[j] !== '`') {
        if (src[j] === '\\') { buf += src.slice(j, j + 2); j += 2; continue; }
        if (src.startsWith('${', j)) {
          let depth = 1;
          let k = j + 2;
          while (k < n && depth) {
            if (src[k] === '{') depth++;
            else if (src[k] === '}') depth--;
            else if (src[k] === '`') { const k2 = src.indexOf('`', k + 1); k = k2 > 0 ? k2 : k; }
            k++;
          }
          parts.push(buf); buf = ''; j = k;
          continue;
        }
        buf += src[j]; j++;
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

function* walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { if (e.name !== 'dev' && e.name !== 'i18n') yield* walk(p); }
    else if (p.endsWith('.ts') && !e.name.startsWith('gallery')) yield p;
  }
}

const DRAFT_MARK = "검수 전 초안";
const show = (arr) => (ALL ? arr : arr.slice(0, 30)).map((s) => `    ${JSON.stringify(s)}`).join('\n') + (!ALL && arr.length > 30 ? `\n    … 외 ${arr.length - 30}개 (--all로 전체)` : '');

const en = readDict(path.join(I18N, 'en.ts'));
const langs = fs.readdirSync(I18N).filter((f) => /^[a-z]{2}(-[A-Z]{2})?\.ts$/.test(f) && f !== 'en.ts').map((f) => f.replace(/\.ts$/, ''));
const src = new Set();
for (const f of walk(path.join(ROOT, 'src'))) for (const k of literals(fs.readFileSync(f, 'utf8'))) if (KO.test(k)) src.add(k);

let fail = 0;
console.log(`소스의 한국어 문장 ${src.size}개, 영어 사전 ${en.size}개`);
const enMiss = [...src].filter((k) => !en.has(k) && !en.has(k.trim()));
console.log(`\n[en] 사전에 똑같은 키가 없는 소스 문장 ${enMiss.length}개(틀·조각으로 번역될 수 있음, 한글 남음은 npm test가 확인)\n${enMiss.length ? show(enMiss) : '    없음'}`);
for (const l of langs) {
  const d = readDict(path.join(I18N, `${l}.ts`));
  const gap = [...en.keys()].filter((k) => !d.has(k));
  const extra = [...d.keys()].filter((k) => !en.has(k));
  const ko = [...d.entries()].filter(([, v]) => KO.test(v)).map(([k]) => k);
  const ph = [...d.entries()].filter(([k, v]) => {
    const a = (k.match(/\{\d+\}/g) ?? []).sort().join();
    const b = (v.match(/\{\d+\}/g) ?? []).sort().join();
    return a !== b;
  }).map(([k]) => k);
  console.log(`\n[${l}] 사전 ${d.size}개 / 영어 사전 대비 빠진 문장 ${gap.length}개(이 언어에서 영어로 보임)`);
  const txt = fs.readFileSync(path.join(I18N, `${l}.ts`), 'utf8');
  const at = txt.indexOf(DRAFT_MARK);
  if (at >= 0) console.log(`  검수 전 초안(결제·스토어·약관) ${txt.slice(at).split(/\r?\n/).filter((x) => x.trim().startsWith('"')).length}개 — 원어민 검수 뒤 표시를 지운다`);
  if (gap.length) console.log(show(gap));
  if (extra.length) console.log(`  영어 사전에 없는 키 ${extra.length}개(소스에서 지워졌을 수 있음)\n${show(extra)}`);
  if (ko.length) console.log(`  번역에 한글이 남은 문장 ${ko.length}개\n${show(ko)}`);
  if (ph.length) console.log(`  자리 {n}이 원문과 다른 문장 ${ph.length}개\n${show(ph)}`);
  if (gap.length || ko.length || ph.length) fail++;
}
if (STRICT && fail) process.exit(1);
