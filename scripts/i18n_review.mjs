// 원어민·AI 검수용 문서 만들기(2026-12-20, 해외판): npm run i18n:review -- zh-TW   (일본어는 -- ja)
// docs/localization/REVIEW_<언어>.md 를 새로 쓴다. 제작자가 GPT·Gemini 같은 AI나 원어민에게 그대로 붙여 넣어 검수받는 용도.
// 구성: 게임 소개·대상·말투 → 붙여 넣을 검수 요청 → 용어집(GLOSSARY 핵심 용어) → 결제·환불·약관(검수 전 초안, 역번역 포함) → 나머지 문장(화면별, 한 번에 붙여 넣을 크기의 파트 1..N)
// 역번역은 docs/localization/backtrans/<언어>.json (사람·AI가 만든 것을 저장해 둔 것)
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const I18N = path.join(ROOT, 'src', 'i18n');
const SRC = path.join(ROOT, 'src');
const LANG = process.argv.slice(2).find((a) => !a.startsWith('-')) ?? 'zh-TW';
const PART_CHARS = 12_000; // 한 파트 글자 수(대략). AI 대화창에 한 번에 붙여 넣기 좋은 크기
const DRAFT_MARK = '검수 전 초안';

const INFO = {
  'zh-TW': {
    name: '번체 중국어', col: '中文(繁體)', game: '巨龍特攻隊',
    audience: '대만·홍콩, 10~30대 모바일 게임 이용자',
    tone: [
      '대만 표준 번체(正體字)와 대만 모바일 게임에서 흔히 쓰는 말투. 간체자·중국 본토 표현은 쓰지 않는다(예: 视频 X, 影片 O).',
      '친근하고 짧게, 이용자는 你로 부른다. 지나치게 딱딱한 공문체나 인터넷 유행어는 피한다.',
      '버튼·짧은 안내는 짧을수록 좋다(화면 칸이 좁음). 문장 부호는 전각(，。！？「」).',
      '이름·용어는 아래 용어집을 따른다. 더 자연스러운 말이 있으면 바꾸지 말고 "제안"으로 적는다.',
      '결제·환불·약관 문구는 뜻이 한 글자라도 달라지면 안 된다(금액·조건·기간·대상).',
    ],
  },
  ja: {
    name: '일본어', col: '日本語', game: 'ドラゴン遊撃隊',
    audience: '일본, 10~30대 모바일 게임 이용자',
    tone: [
      '일본 모바일 게임의 자연스러운 です・ます체. 버튼은 짧은 명사형.',
      '이름·용어는 아래 용어집을 따른다. 더 자연스러운 말이 있으면 "제안"으로 적는다.',
      '결제·환불·약관 문구는 뜻이 한 글자라도 달라지면 안 된다(금액·조건·기간·대상).',
    ],
  },
}[LANG];
if (!INFO) throw new Error(`모르는 언어: ${LANG}`);

function readDict(file) {
  const d = new Map();
  if (!fs.existsSync(file)) return d;
  const txt = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
  const at = txt.indexOf(DRAFT_MARK);
  let pos = 0;
  for (const line of txt.split('\n')) {
    const s = line.trim().replace(/,$/, '');
    if (s.startsWith('"')) {
      try {
        const [[k, v]] = Object.entries(JSON.parse(`{${s}}`));
        d.set(k, { v, draft: at >= 0 && pos > at });
      } catch {
        /* 주석 등 */
      }
    }
    pos += line.length + 1;
  }
  return d;
}
const EN = readDict(path.join(I18N, 'en.ts'));
const TL = readDict(path.join(I18N, `${LANG}.ts`));
const btFile = path.join(ROOT, 'docs', 'localization', 'backtrans', `${LANG}.json`);
const BACK = new Map((fs.existsSync(btFile) ? JSON.parse(fs.readFileSync(btFile, 'utf8')) : []).map((x) => [x.ko, x]));

// 소스 파일 → 화면 이름
const SCREENS = [
  ['타이틀·처음 설정', /scenes\/TitleScene|ui\/onboarding/],
  ['로비', /scenes\/LobbyScene|ui\/(alerts|entry|staminaShop|part1Ending|codeInput|giftFx)/],
  ['전투', /scenes\/GameScene|ui\/(UltCutscene|ultFx14|celebrate)|systems\/(StageDirector|Skills|BasicAttack|Signature)/],
  ['드래곤', /scenes\/DragonsScene/],
  ['상점', /scenes\/ShopScene|ui\/(rubyShop|ChestOpening)/],
  ['장비·대장간', /scenes\/(EquipScene|ForgeScene)/],
  ['연구소', /scenes\/LabScene/],
  ['보상·미션', /scenes\/MissionScene/],
  ['선물함', /scenes\/GiftScene/],
  ['이벤트', /scenes\/EventScene|ui\/rouletteFx/],
  ['패스', /scenes\/(PassScene|RubyPassScene|NdPassScene)/],
  ['스킨', /scenes\/SkinScene|ui\/skinArt/],
  ['던전', /scenes\/(DungeonScene|RuneHuntScene|SkyScene)|ui\/dungeonUi/],
  ['공통 화면 부품', /ui\//],
  ['계정·저장·결제 안내', /systems\//],
  ['게임 데이터(이름·설명)', /data\//],
];
// 게임 데이터는 파일별로 나눠 맥락을 준다
const DATA_NAMES = {
  dragons: '드래곤 이름·특성', signature: '드래곤 전용 스킬', skills10: '드래곤 스킬', basicAttack: '기본 공격', upgrades: '레벨업 카드',
  permGrowth: '영구 성장', enemies: '적', season1: '단계·적·챕터', season2: '단계·적(2부)', bossPhase2: '보스 2페이즈', stages: '단계',
  hardStages: '어려움 단계', veryHardStages: '매우 어려움 단계', dungeons: '던전', equipment: '장비', runes: '룬', specials: '룬(특수 스킬)',
  economy: '경제·상품·미션·업적', iap: '결제 상품', pass: '드래곤 패스', rubyPass: '루비 패스', ndPass: '신규 드래곤 패스',
  skins: '스킨', skinRoulette: '스킨 룰렛', events: '이벤트', campaigns: '선물 캠페인', tutorial: '튜토리얼', items: '전투 아이템',
  arenas: '전장', attackThemes: '공격 모양', obstacleThemes: '전장 장애물', power: '전투력', progression: '연구소 성장', stats: '기본 능력치',
  activity: '활동·출석', lobbyPopups: '로비 알림', promo: '쿠폰', redeem: '쿠폰', leaderboard: '순위표',
};
const files = [];
(function walk(d) {
  for (const f of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, f.name);
    if (f.isDirectory()) {
      if (!['i18n', 'dev'].includes(f.name)) walk(p);
    } else if (/\.ts$/.test(f.name)) files.push([path.relative(SRC, p).replace(/\\/g, '/'), fs.readFileSync(p, 'utf8')]);
  }
})(SRC);
const screenOf = (rel) => {
  const m = rel.match(/^data\/(\w+)\.ts$/);
  if (m) return `게임 데이터: ${DATA_NAMES[m[1]] ?? m[1]}`;
  return (SCREENS.find(([, re]) => re.test(rel)) ?? ['공통 화면 부품'])[0];
};
// 문장이 나오는 첫 화면: 자리표시자·줄바꿈으로 자른 가장 긴 조각을 소스에서 찾는다
function findScreen(key) {
  const seg = key.split(/\{\d+\}|\n/).map((s) => s.trim()).sort((a, b) => b.length - a.length)[0] ?? '';
  if (seg.length < 2) return null;
  const hits = files.filter(([, t]) => t.includes(seg)).map(([rel]) => screenOf(rel));
  if (!hits.length) return null;
  return SCREENS.map(([n]) => n).find((n) => hits.includes(n)) ?? hits.sort()[0];
}

const cell = (s) => String(s ?? '').replace(/\|/g, '\\|').replace(/\n/g, '<br>');
const hasHangul = (s) => /[가-힣]/.test(s);
const keys = [...EN.keys()].filter(hasHangul);
const tl = (k) => (TL.has(k) ? TL.get(k).v : null);

// 결제·환불·약관(검수 전 초안)
const draftKeys = [...TL.entries()].filter(([, x]) => x.draft).map(([k]) => k);
const draftSet = new Set(draftKeys);
// 나머지: 화면별
const groups = new Map(SCREENS.map(([n]) => [n, []]));
groups.set('공통 낱말·틀(여러 화면에서 조합)', []);
groups.delete('게임 데이터(이름·설명)');
const dataGroups = new Map();
let missing = 0;
for (const k of keys) {
  if (draftSet.has(k)) continue;
  if (tl(k) == null) missing++;
  const g = findScreen(k) ?? '공통 낱말·틀(여러 화면에서 조합)';
  const m = groups.has(g) ? groups : dataGroups;
  if (!m.has(g)) m.set(g, []);
  m.get(g).push(k);
}
// 화면 다음에 게임 데이터(이름순), 맨 끝에 공통 낱말
const common = groups.get('공통 낱말·틀(여러 화면에서 조합)');
groups.delete('공통 낱말·틀(여러 화면에서 조합)');
for (const g of [...dataGroups.keys()].sort()) groups.set(g, dataGroups.get(g));
groups.set('공통 낱말·틀(여러 화면에서 조합)', common);

// 용어집 핵심 용어 표(GLOSSARY.md)
const gl = fs.readFileSync(path.join(ROOT, 'docs', 'localization', 'GLOSSARY.md'), 'utf8').replace(/\r\n/g, '\n');
const glRows = [];
{
  const sec = gl.split('## 핵심 용어')[1]?.split('\n## ')[0] ?? '';
  const rows = sec.split('\n').filter((l) => l.startsWith('|') && !/^\|[-\s|]+\|$/.test(l));
  const head = rows.shift().split('|').map((s) => s.trim());
  const ci = head.findIndex((h) => h.includes(LANG));
  for (const r of rows) {
    const c = r.split('|').map((s) => s.trim());
    glRows.push([c[1], c[2], c[ci]]);
  }
}

const out = [];
const w = (s = '') => out.push(s);
w(`# ${INFO.game} — ${INFO.name} 번역 검수 자료`);
w();
w(`> 자동 생성: \`npm run i18n:review -- ${LANG}\` (${new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Seoul' })}). 사전(\`src/i18n/${LANG}.ts\`)을 고친 뒤 다시 만든다. 직접 고치지 않는다.`);
w(`> 문장 ${keys.length.toLocaleString()}개 = 결제·환불·약관 ${draftKeys.length}개 + 나머지 ${(keys.length - draftKeys.length).toLocaleString()}개${missing ? ` (아직 번역 안 된 ${missing}개는 ${INFO.col} 칸이 비어 있음)` : ''}.`);
w();
w('## 쓰는 법');
w('1. 아래 "검수 요청" 상자를 통째로 복사해 AI 대화창(GPT·Gemini 등)에 붙여 넣는다.');
w('2. 이어서 "용어집" 표, 그다음 "파트 0 결제·환불·약관"을 붙여 넣는다.');
w('3. 답을 받으면 "파트 1"부터 차례로 하나씩 붙여 넣는다(파트마다 한 번).');
w('4. 고칠 문장은 개발 2팀에 그대로 넘기면 사전에 반영한다.');
w();
w('## 게임 소개');
w(`- 드래곤 한 마리를 손가락으로 끌어 날리며 몰려오는 마수를 자동 공격으로 쓸어 담는 한 손 로그라이크 서바이버 슈팅 게임(${INFO.game}).`);
w('- 레벨이 오를 때마다 스킬 카드 3장 중 하나를 골라 그 판만의 조합을 만들고, 엘리트와 단계 보스(2페이즈)를 쓰러뜨린다.');
w('- 드래곤 24종 수집·육성, 40단계 × 난이도 3종(쉬움·어려움·매우 어려움), 장비·룬·연구소·패스·스킨으로 길게 키운다.');
w();
w(`**대상:** ${INFO.audience}`);
w();
w('**말투 기준:**');
for (const t of INFO.tone) w(`- ${t}`);
w();
w('## 검수 요청 (이 상자를 그대로 복사해서 붙여 넣기)');
w('```');
w(`당신은 ${INFO.audience}를 잘 아는 모바일 게임 현지화 전문가입니다.`);
w(`한국 모바일 게임 "${INFO.game}"(한 손 로그라이크 서바이버 슈팅, 드래곤 수집·육성)의 ${INFO.name} 번역을 검수해 주세요.`);
w('');
w('말투 기준:');
for (const t of INFO.tone) w(`- ${t}`);
w('');
w(`곧 표를 여러 번에 나눠 붙여 넣습니다. 표의 열은 "한국어 | English | ${INFO.col}"이고, 결제 표에는 "역번역(번역문을 한국어로 되돌린 것)"이 더 있습니다.`);
w('한국어가 원문이고 English는 참고용입니다. 먼저 용어집을 받고, 그다음부터 이 형식으로 답해 주세요:');
w('');
w(`1) 고칠 문장만 표로: 번호 | 한국어 | 지금 ${INFO.col} | 고친 ${INFO.col} | 이유(뜻 오류 / 어색함 / 용어 불일치 / 너무 김)`);
w('2) 문제없는 문장은 적지 마세요. 표 끝에 "나머지 문제없음"만 적어 주세요.');
w('3) {0} {1} 같은 자리표시자, <br>(줄바꿈), 숫자·기호는 그대로 두세요. 바꾸면 게임에서 깨집니다.');
w('4) 결제·환불·약관 문장은 뜻(금액·조건·기간·대상)이 원문과 한 글자라도 다르면 반드시 지적해 주세요.');
w('5) 용어집과 다른 표기를 쓰면 지적하되, 더 좋은 용어가 있으면 "용어 제안"으로 따로 적어 주세요.');
w('');
w('준비되면 "준비됨"이라고만 답해 주세요.');
w('```');
w();
w('## 용어집');
w('이름·용어는 이 표를 기준으로 맞춰요(전체 이름표는 `docs/localization/GLOSSARY.md`).');
w();
w(`| 한국어 | English | ${INFO.col} |`);
w('|---|---|---|');
for (const [k, e, z] of glRows) w(`| ${cell(k)} | ${cell(e)} | ${cell(z)} |`);
w();
w(`## 파트 0 — 결제·환불·약관 (${draftKeys.length}개, 먼저 검수)`);
w('뜻이 틀리면 안 되는 문장이에요. 역번역은 번역문을 다시 한국어로 옮긴 것이라 원문과 뜻이 같은지 바로 비교할 수 있어요.');
w();
w(`| # | 한국어 | English | ${INFO.col} | 역번역 |`);
w('|---|---|---|---|---|');
draftKeys.forEach((k, i) => w(`| P${i + 1} | ${cell(k)} | ${cell(EN.get(k)?.v)} | ${cell(tl(k))} | ${cell(BACK.get(k)?.back ?? '(역번역 없음)')} |`));
const notes = draftKeys.map((k, i) => [i, BACK.get(k)?.note]).filter(([, n]) => n);
if (notes.length) {
  w();
  w('**자체 역번역에서 이미 찾은 확인할 점** (AI에 붙여 넣을 때는 빼도 돼요):');
  for (const [i, n] of notes) w(`- P${i + 1}: ${n}`);
}
w();

// 나머지 파트 나누기: 화면 순서대로 줄을 쌓다 PART_CHARS를 넘으면 새 파트
const rows = [];
let n = 0;
for (const [g, ks] of groups) for (const k of ks) rows.push([g, `| ${++n} | ${cell(k)} | ${cell(EN.get(k)?.v)} | ${cell(tl(k) ?? '')} |`]);
const parts = [];
let cur = [];
let size = 0;
for (const r of rows) {
  if (size + r[1].length > PART_CHARS && cur.length) {
    parts.push(cur);
    cur = [];
    size = 0;
  }
  cur.push(r);
  size += r[1].length + 1;
}
if (cur.length) parts.push(cur);
w(`## 나머지 문장 — 파트 1~${parts.length} (화면별)`);
w(`각 파트는 ${PART_CHARS.toLocaleString()}자 안팎이에요. 파트 하나씩 붙여 넣어 주세요.`);
w();
w('| 파트 | 화면 | 문장 수 |');
w('|---|---|---|');
parts.forEach((p, i) => {
  const gs = [...new Set(p.map(([g]) => g))];
  w(`| ${i + 1} | ${gs.join(', ')} | ${p.length} |`);
});
parts.forEach((p, i) => {
  w();
  w(`### 파트 ${i + 1}/${parts.length}`);
  let g0 = null;
  for (const [g, line] of p) {
    if (g !== g0) {
      w();
      w(`**화면: ${g}**`);
      w();
      w(`| # | 한국어 | English | ${INFO.col} |`);
      w('|---|---|---|---|');
      g0 = g;
    }
    w(line);
  }
});
w();
const file = path.join(ROOT, 'docs', 'localization', `REVIEW_${LANG}.md`);
fs.writeFileSync(file, out.join('\n'));
console.log(`${path.relative(ROOT, file)}: 결제 ${draftKeys.length}개(역번역 ${draftKeys.filter((k) => BACK.has(k)).length}개) + 나머지 ${rows.length}개 → 파트 ${parts.length}개, 빈칸 ${missing}개`);
for (const [g, ks] of groups) console.log(`  ${g}: ${ks.length}`);
