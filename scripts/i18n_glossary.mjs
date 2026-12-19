// 고유명사 용어집 다시 만들기(2026-12-20, 해외판): npm run i18n:glossary
// docs/localization/GLOSSARY.md의 "자동 생성" 아래(드래곤·지역·던전·적·보스 패턴)를 게임 데이터와 언어 사전에서 다시 쓴다.
// 위쪽 "핵심 용어"와 "규칙"은 사람이 고치는 부분이라 그대로 둔다.
// 같이 확인: 이름이 사전에 없는지, 이름이 들어간 긴 문장이 같은 표기를 쓰는지(다르면 목록으로 알려 줌, --strict면 실패)
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const I18N = path.join(ROOT, 'src', 'i18n');
const DATA = path.join(ROOT, 'src', 'data');
const DOC = path.join(ROOT, 'docs', 'localization', 'GLOSSARY.md');
const STRICT = process.argv.includes('--strict');
const MARK = '<!-- 아래는 npm run i18n:glossary 가 만든다. 직접 고치지 말 것 -->';

function readDict(file) {
  const d = new Map();
  if (!fs.existsSync(file)) return d;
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

const langs = ['en', ...fs.readdirSync(I18N).filter((f) => /^[a-z]{2}(-[A-Z]{2})?\.ts$/.test(f) && f !== 'en.ts').map((f) => f.replace(/\.ts$/, ''))];
const dicts = Object.fromEntries(langs.map((l) => [l, readDict(path.join(I18N, `${l}.ts`))]));
const read = (f) => fs.readFileSync(path.join(DATA, f), 'utf8');
// 초안 언어(langs.ts LANG_DRAFT): 빠진 이름은 하나씩 알리지 않고 개수만(번역 중이라)
const draftSrc = fs.readFileSync(path.join(I18N, 'langs.ts'), 'utf8').match(/LANG_DRAFT[^=]*=\s*new Set<Lang>\(\[([^\]]*)\]/);
const DRAFT = new Set(draftSrc ? [...draftSrc[1].matchAll(/'([^']+)'/g)].map((m) => m[1]) : []);
const draftMissing = {};

/** 묶음별 한국어 이름 [이름, 구분] */
const groups = [];
const uniq = (arr) => [...new Map(arr.map((x) => [x[0], x])).values()];
groups.push(['드래곤', uniq([...read('dragons.ts').matchAll(/\bname: '([^']+ 드래곤)'/g)].map((m) => [m[1], '']))]);
groups.push(['지역(챕터)', uniq([...read('season1.ts').matchAll(/\{ id: (\d+), name: '([^']+)'/g)].map((m) => [m[2], `챕터 ${m[1]}`]))]);
groups.push(['던전', uniq([...read('dungeons.ts').matchAll(/\bname: '([^']*[가-힣][^']*)'/g)].map((m) => [m[1], '']))]);
const RANK = { boss: '보스', elite: '엘리트', heavyElite: '엘리트', chase: '일반', fast: '일반', charge: '일반', ranged: '일반', tank: '일반', summoner: '일반', minion: '일반' };
const enemies = [];
for (const f of fs.readdirSync(DATA).filter((x) => x.endsWith('.ts'))) {
  for (const m of read(f).matchAll(/\b(elite|heavyElite|boss|chase|fast|charge|ranged|tank|summoner|minion)\('([^']*[가-힣][^']*)'/g)) enemies.push([m[2], RANK[m[1]]]);
  if (f === 'enemies.ts') for (const m of read(f).matchAll(/\bname: '([^']*[가-힣][^']*)'/g)) enemies.push([m[1], '1단계']);
}
const order = { 보스: 0, 엘리트: 1, '1단계': 2, 일반: 3 };
groups.push(['적·엘리트·보스', uniq(enemies).sort((a, b) => order[a[1]] - order[b[1]])]);
groups.push(['보스 2페이즈 패턴', uniq([...read('bossPhase2.ts').matchAll(/\bname: '([^']*[가-힣][^']*)'/g)].map((m) => [m[1], '']))]);

// 확인: 빠진 이름, 긴 문장 속 표기 차이
const issues = [];
const allNames = groups.flatMap(([, rows]) => rows.map((r) => r[0]));
for (const name of allNames) {
  for (const l of langs) {
    const d = dicts[l];
    const t = d.get(name);
    if (t === undefined) {
      if (DRAFT.has(l)) draftMissing[l] = (draftMissing[l] ?? 0) + 1;
      else issues.push(`[${l}] 사전에 없음: ${name}`);
      continue;
    }
    for (const [k, v] of d) if (k !== name && k.includes(name) && !k.includes(`${name}의`) && !v.includes(t) && !/[가-힣]/.test(k.replace(name, '').slice(0, 1))) issues.push(`[${l}] "${name}"=${t} 인데 [${k.slice(0, 50)}] → ${v.slice(0, 70)}`);
  }
}

const esc = (s) => String(s ?? '').replace(/\|/g, '\\|').replace(/\n/g, ' ');
let out = `${MARK}\n\n## 자동 생성 이름표\n\n만든 날: ${new Date().toISOString().slice(0, 10)} · 언어: ${langs.join(', ')} · 사전에 없는 칸은 비어 있음\n`;
for (const [title, rows] of groups) {
  out += `\n### ${title} (${rows.length})\n\n| 한국어 | 구분 | ${langs.join(' | ')} |\n|---|---|${langs.map(() => '---').join('|')}|\n`;
  for (const [name, kind] of rows) out += `| ${esc(name)} | ${kind} | ${langs.map((l) => esc(dicts[l].get(name))).join(' | ')} |\n`;
}
out += `\n### 확인 결과\n\n${issues.length ? issues.map((i) => `- ${esc(i)}`).join('\n') : '- 빠진 이름·표기 차이 없음'}\n`;
for (const [l, n] of Object.entries(draftMissing)) out += `- [${l}] 초안: 이름 ${n}개 아직 번역 안 됨(빈칸)\n`;

const doc = fs.existsSync(DOC) ? fs.readFileSync(DOC, 'utf8') : '';
const head = doc.includes(MARK) ? doc.slice(0, doc.indexOf(MARK)) : doc;
fs.writeFileSync(DOC, head + out);
console.log(`용어집 다시 씀: ${allNames.length}개 이름, 확인 ${issues.length}건 → ${path.relative(ROOT, DOC)}`);
for (const i of issues.slice(0, 30)) console.log('  ' + i);
if (STRICT && issues.length) process.exit(1);
