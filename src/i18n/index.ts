import type Phaser from 'phaser';
import { EN } from './en';
import { LANG_CJK, LANG_FONT, LANG_LABEL, type Lang } from './langs';
/** 언어 고르기 버튼의 언어 이름은 번역하지 않는다(어느 언어로 보고 있어도 자기 언어를 찾게: 한국어·English·繁體中文) */
const NATIVE = new Set<string>(Object.values(LANG_LABEL));

/**
 * 영어 버전(2026-11-25 제작자 결정: 해외 이용자도 쓸 수 있게).
 * 코드 곳곳의 한국어 문장을 하나하나 바꾸지 않고, **화면에 글자를 그리는 순간(Phaser Text.setText)** 영어 사전으로 바꾼다.
 * - 사전 `en.ts`: 한국어 원문 → 영어. 원문은 소스의 문자열 그대로, 템플릿 `${…}` 자리는 {0},{1}…(영어에서 순서를 바꿔도 됨)
 * - 찾는 순서: ① 원문 그대로 ② 틀({0} 자리에 숫자·이름이 들어간 문장) — 자리에 들어간 값도 다시 번역
 *   ③ 줄(\n)·구분자(" · ", " — ")로 나눠 조각마다 ④ 남은 한국어 낱말(이름 등)만 바꿈
 * - 한국어 모드면 아무것도 하지 않는다(지금 동작 그대로).
 * 새 문장을 추가하면 `npm run i18n:check`로 언어별 사전에 없는 문장을 확인한다(scripts/i18n_check.mjs).
 *
 * 여러 언어(2026-12-19, 번체 중국어 zh-TW): 언어마다 사전 하나(키는 모두 같은 한국어 원문). 영어가 아닌 언어는
 * 그 언어 사전에 없는 문장을 영어 사전으로 채운다(한국어가 화면에 남지 않게). 영어가 아닌 사전은 그 언어를 고른
 * 사람만 내려받도록 따로 불러온다(loadLang) → 한국어·영어 이용자의 처음 내려받는 용량은 그대로.
 */
export { LANGS, LANG_LABEL, isLang, langFromLocale, assetLang, nextLang, type Lang } from './langs';
let lang: Lang = 'ko';
export const getLang = (): Lang => lang;
/** 한국어 원문 → 각 언어. 영어는 늘 있음, 나머지는 loadLang으로 채움 */
const DICTS: Partial<Record<Lang, Record<string, string>>> = { en: EN };
/** 지금 쓰는 사전(영어가 아닌 언어는 영어 위에 덮은 것) */
let DICT: Record<string, string> = EN;

/** 사전을 끼워 넣기(loadLang과 테스트에서) */
export function registerDict(l: Lang, d: Record<string, string>): void {
  DICTS[l] = d;
  if (l === lang) setLang(l);
}

/** 영어가 아닌 언어의 사전을 내려받아 끼운다(게임을 만들기 전에 기다림). 실패하면 영어 사전으로 */
export async function loadLang(l: Lang): Promise<void> {
  if (l === 'ko' || DICTS[l]) return;
  try {
    if (l === 'zh-TW') registerDict(l, (await import('./zh-TW')).ZH_TW);
    if (l === 'ja') registerDict(l, (await import('./ja')).JA);
  } catch (e) {
    console.warn('i18n load failed', l, e);
  }
}

export function setLang(l: Lang): void {
  lang = l;
  const d = DICTS[l];
  DICT = l === 'en' || !d ? EN : { ...EN, ...d };
  tpls = null;
  words = null;
  cache.clear();
}
/** 번역하는 언어인지(한국어가 아니면 모두) */
const translating = (): boolean => lang !== 'ko';

const KO = /[가-힣]/;
const ANDROID = import.meta.env.VITE_PLATFORM === 'android';
/** "App Store" → "Google Play"(안드로이드 빌드에서만 쓰임). 번역 전 한국어 원문에 적용하고, 영어 사전의 App Store 문장도 같은 규칙으로 바뀐다 */
export const toPlayStore = (s: string): string => (s.includes('App Store') ? s.split('App Store').join('Google Play') : s);
const cache = new Map<string, string>();

interface Tpl {
  re: RegExp;
  /** 같은 틀의 욕심쟁이 버전(앞 자리를 길게) — 짧게 잡은 결과에 한국어가 남으면 이쪽도 시도 */
  reG: RegExp;
  value: string;
  /** 원문 안 가장 긴 고정 글자(빠른 거르기) */
  probe: string;
  weight: number;
}
let tpls: Tpl[] | null = null;
let words: [string, string][] | null = null;

function esc(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function build(): void {
  tpls = [];
  words = [];
  for (const [k, v] of Object.entries(DICT)) {
    if (/\{\d+\}/.test(k)) {
      const parts = k.split(/\{(\d+)\}/);
      // parts: [글자, 번호, 글자, 번호, 글자 …]
      let src = '^';
      let srcG = '^';
      const order: number[] = [];
      let probe = '';
      let weight = 0;
      for (let i = 0; i < parts.length; i++) {
        if (i % 2 === 0) {
          src += esc(parts[i]);
          srcG += esc(parts[i]);
          weight += parts[i].length;
          if (parts[i].length > probe.length) probe = parts[i];
        } else {
          order.push(Number(parts[i]));
          // 자리 바로 뒤가 한국어 글자("{0}장")면 자리 값이 한국어 글자로 끝나면 안 된다(저장 → "저 Cards" 깨짐 방지, 2026-11-26)
          // 띄어쓰기로 끝나도 안 된다(12/24: "철혈 장군 드라반" · "번개 장어"가 "{0}장{1}"에 걸려 "철혈  Cards군"으로 깨짐)
          const tight = /^[가-힣]/.test(parts[i + 1] ?? '');
          src += tight ? '([\\s\\S]*?[^가-힣\\s])' : '([\\s\\S]*?)';
          srcG += tight ? '([\\s\\S]*[^가-힣\\s])' : '([\\s\\S]*)';
        }
      }
      src += '$';
      srcG += '$';
      if (weight === 0) continue; // 글자 없이 자리뿐인 틀은 쓰지 않음
      // 캡처 순서 → 원래 번호로 다시 맞추기 위해 값 안의 {n}을 캡처 순서 기준으로 바꿔 둔다
      let value = v;
      order.forEach((n, idx) => {
        value = value.split(`{${n}}`).join(`\u0000${idx}\u0000`);
      });
      tpls.push({ re: new RegExp(src), reG: new RegExp(srcG), value, probe, weight });
    } else if (k.length >= 2 && k.length <= 24 && !k.includes('\n')) {
      words.push([k, v]);
    }
  }
  tpls.sort((a, b) => b.weight - a.weight);
  words.sort((a, b) => b[0].length - a[0].length);
}

function viaTemplate(s: string): string | null {
  const ko = (x: string) => (x.match(/[가-힣]/g) ?? []).length;
  // 한국어가 남는 결과는 바로 돌려주지 않고 다음 틀도 본다(2026-11-26: "어려움 {0}단계 — {1} {2}"가 먼저 걸려
  // 단계 이름 "위험한 전장"을 두 낱말로 쪼개 번역에 실패 → "어려움 {0}단계 — {1}" 틀이면 통째로 번역됨)
  let best: string | null = null;
  for (const t of tpls!) {
    if (t.probe && !s.includes(t.probe)) continue;
    const m = t.re.exec(s);
    if (!m) continue;
    const fill = (mm: RegExpExecArray) => {
      let out = t.value;
      for (let i = 1; i < mm.length; i++) out = out.split(`\u0000${i - 1}\u0000`).join(translate(mm[i]));
      return out;
    };
    const a = fill(m);
    if (!KO.test(a)) return a;
    // 자리 경계를 다르게(앞 자리를 길게) 잡아 보고, 한국어가 덜 남는 쪽
    const mg = t.reG.exec(s);
    const b = mg ? fill(mg) : a;
    if (!KO.test(b)) return b;
    const pick = ko(b) < ko(a) ? b : a;
    if (best === null || ko(pick) < ko(best)) best = pick;
  }
  return best;
}

/** 한글 글자 수(번역이 덜 된 정도 비교) */
const koCount = (x: string) => (x.match(/[가-힣]/g) ?? []).length;
/**
 * 조각으로 나눠 번역할 구분자. '   '(장비 능력치 줄 "피해 감소 3%   가시 20%") · '  '(결과 화면 "총 획득(단계 ×1.4  실패 50%)") · ' + '(보상 줄 "루비 300 + 랜덤 카드 5장")는
 * 12/24 녹화팀 전수 검사(tests/i18nRuntime.test.ts)에서 추가 — 통째 · 틀로 못 찾을 때만 쓰임
 */
const SEPS = ['\n', ' · ', ' — ', ' / ', '   ', '  ', ' + ', ', '];

/** 숫자 뒤 한국어 단위 → 그 언어(사전에 없는 조합 문장의 마지막 정리) */
function units(t: string): string {
  if (lang === 'zh-TW') return unitsZh(t);
  if (lang === 'ja') return unitsJa(t);
  return t
    .replace(/(\d)\s?초/g, '$1s')
    .replace(/(\d)\s?분/g, '$1 min')
    .replace(/(\d)\s?시간/g, '$1h')
    .replace(/(\d)\s?일/g, '$1d')
    .replace(/(\d)\s?(개|마리|장|자루|송이|겹|발|줄)/g, '$1')
    .replace(/(\d)\s?회/g, '$1x')
    .replace(/(\d)\s?번/g, '$1x') // "암흑 빔 2번" → "Dark Beam 2x"(2026-11-26)
    .replace(/(\d)\s?단계/g, 'Stage $1');
}

function unitsZh(t: string): string {
  return t
    .replace(/(\d)\s?초/g, '$1秒')
    .replace(/(\d)\s?분/g, '$1分鐘')
    .replace(/(\d)\s?시간/g, '$1小時')
    .replace(/(\d)\s?일/g, '$1天')
    .replace(/(\d)\s?개/g, '$1個')
    .replace(/(\d)\s?마리/g, '$1隻')
    .replace(/(\d)\s?장/g, '$1張')
    .replace(/(\d)\s?(자루|송이|겹|발|줄)/g, '$1')
    .replace(/(\d)\s?(회|번)/g, '$1次')
    .replace(/(\d+)\s?단계/g, '第$1關');
}

function unitsJa(t: string): string {
  return t
    .replace(/(\d)\s?초/g, '$1秒')
    .replace(/(\d)\s?분/g, '$1分')
    .replace(/(\d)\s?시간/g, '$1時間')
    .replace(/(\d)\s?일/g, '$1日')
    .replace(/(\d)\s?개/g, '$1個')
    .replace(/(\d)\s?마리/g, '$1体')
    .replace(/(\d)\s?장/g, '$1枚')
    .replace(/(\d)\s?(자루|송이|겹|발|줄)/g, '$1')
    .replace(/(\d)\s?(회|번)/g, '$1回')
    .replace(/(\d+)\s?단계/g, 'ステージ$1');
}

function translate(s: string): string {
  if (!s || !KO.test(s)) return s;
  if (NATIVE.has(s)) return s;
  const hit = cache.get(s);
  if (hit !== undefined) return hit;
  if (!tpls) build();
  let out: string | undefined = DICT[s];
  if (out === undefined) {
    const lead = s.match(/^\s*/)![0];
    const tail = s.match(/\s*$/)![0];
    const core = s.trim();
    if (core !== s && DICT[core] !== undefined) out = lead + DICT[core] + tail;
  }
  // "[일일] 문장"처럼 앞에 [구분]이 붙은 조합 문장: 구분과 문장을 따로 번역(2026-12-21 일본어 공개 점검 — 미션 제목이 번체·일본어에서 한국어로 남음)
  if (out === undefined) {
    const bm = /^\[([^\]\n]+)\] ([^\n]+)$/.exec(s);
    const two = bm ? `[${translate(bm[1])}] ${translate(bm[2])}` : null;
    if (two !== null && !KO.test(two)) out = two; // 한국어가 남으면 아래 틀("[골드 구매] {0}" 등)에 맡김
  }
  // 여러 줄 문장은 틀보다 줄 나누기를 먼저(틀의 자리가 여러 줄을 삼켜 반만 번역되는 것 방지, 2026-11-26)
  if (out === undefined && s.includes('\n')) {
    const whole = viaTemplate(s);
    out = whole != null && !KO.test(whole) ? whole : s.split('\n').map(translate).join('\n');
  }
  if (out === undefined) out = viaTemplate(s) ?? undefined;
  // 틀이 맞았어도 한국어가 남으면 구분자로 나눈 쪽과 비교해 한국어가 적은 쪽(12/24: "피해 감소 1%   이동속도 +2%"가 틀 하나에 걸려 반만 번역)
  if (out === undefined || KO.test(out)) {
    for (const sep of SEPS) {
      if (s.includes(sep)) {
        const parts = s.split(sep).map(translate).join(sep);
        if (out === undefined || koCount(parts) < koCount(out)) out = parts;
        break;
      }
    }
  }
  if (out === undefined) {
    // 마지막: 아는 낱말(이름·용어)만 바꾸고, 숫자 뒤 단위(초·분·일·개…)를 영어로
    // 번체는 숫자 단위를 먼저(낱말 "단계"가 階段으로 먼저 바뀌면 "3단계"가 第3關이 아니라 3階段이 됨)
    let t = lang === 'zh-TW' ? unitsZh(s) : lang === 'ja' ? unitsJa(s) : s;
    for (const [k, v] of words!) {
      if (!t.includes(k)) continue;
      // 낱말은 다른 한국어 낱말·숫자 안에서 바꾸지 않는다(저장 → "저 Cards", 루비 300 → "30 Rubies0" 같은 깨짐 방지, 2026-11-26)
      const pre = (k.length === 1 && KO.test(k)) || /^[0-9]/.test(k) ? '(?<![0-9가-힣])' : '';
      const post = /[0-9가-힣]$/.test(k) ? (/[0-9]$/.test(k) ? '(?![0-9,.])' : k.length === 1 ? '(?![가-힣])' : '') : '';
      t = pre || post ? t.replace(new RegExp(`${pre}${esc(k)}${post}`, 'g'), v) : t.split(k).join(v);
    }
    out = units(t);
  }
  if (cache.size > 6000) cache.clear();
  cache.set(s, out);
  // 개발 서버: 번역이 덜 된 문장을 모아 둔다(콘솔에서 window.__i18nMiss) — 사전 보충용
  if (import.meta.env.DEV && KO.test(out) && typeof window !== 'undefined') {
    const w = window as unknown as { __i18nMiss?: Set<string> };
    (w.__i18nMiss ??= new Set()).add(s);
  }
  return out;
}

/** 화면 글자 번역(한국어가 아닌 언어에서만) */
export function tr(s: string): string {
  return translating() ? translate(s) : s;
}

/** 게임을 만들기 전에 한 번: 모든 Phaser 글자가 그려질 때 번역되게 */
export function installTextTranslation(P: typeof Phaser): void {
  const proto = P.GameObjects.Text.prototype as unknown as { setText: (v: string | string[]) => unknown; __i18n?: boolean };
  // 언어 전용 글꼴(번체: 휴대폰의 TC 글꼴). 글자마다 한 번만 앞에 붙인다(src/i18n/langs.ts LANG_FONT)
  const font = LANG_FONT[lang];
  const cjk = LANG_CJK.has(lang);
  if (proto.__i18n) return;
  proto.__i18n = true;
  // 한자·가나: 글자를 만든 뒤에 줄바꿈 폭을 정하는 화면(상점 상자 설명 등)도 글자 단위 줄바꿈으로(2026-12-21 일본어 공개 점검 — 장비 상자 설명이 한 줄로 넘쳐 잘림)
  if (cjk) {
    const wp = P.GameObjects.Text.prototype as unknown as { setWordWrapWidth: (w: number | null, adv?: boolean) => unknown };
    const origWrap = wp.setWordWrapWidth;
    wp.setWordWrapWidth = function (this: unknown, w: number | null, adv?: boolean) {
      return origWrap.call(this, w, adv ?? (translating() && w != null ? true : undefined));
    };
  }
  const orig = proto.setText;
  proto.setText = function (this: unknown, v: string | string[]) {
    if (translating() && v != null) {
      v = Array.isArray(v) ? v.map((x) => translate(String(x))) : translate(String(v));
      const t = this as FitText;
      if (t.__fitBase != null) t.setFontSize(t.__fitBase); // 전에 줄였던 글자는 원래 크기로 돌린 뒤 다시 잰다
      fitDirty.set(t, performance.now());
    }
    // 안드로이드(Google Play) 빌드: 결제·업데이트 안내의 "App Store"를 "Google Play"로(번역 뒤에 바꿔 한국어·영어 모두, 2026-11-26)
    if (ANDROID && v != null) v = Array.isArray(v) ? v.map((x) => toPlayStore(String(x))) : toPlayStore(String(v));
    const r = orig.call(this, v);
    // 글꼴은 글자를 넣은 뒤에 바꾼다(만드는 중에 바꾸면 Phaser가 아직 없는 글자를 다시 그리다 멈춤). 글자마다 처음 한 번만
    const t = this as FitText;
    // 한자: 줄바꿈 폭이 정해진 글자는 글자 단위 줄바꿈으로(띄어쓰기가 없어 한 줄로 넘치던 것, 2026-12-19 레벨업 카드 설명)
    if (cjk && t.style?.wordWrapWidth && !t.style.wordWrapUseAdvanced) t.setWordWrapWidth(t.style.wordWrapWidth, true);
    if (font && translating() && !t.__langFont && t.style) {
      t.__langFont = true;
      const fam = String(t.style.fontFamily ?? '');
      t.style.setFontFamily(`${font.replace(/, sans-serif$/, '')}, ${fam || 'sans-serif'}`);
    }
    return r;
  };
}

/**
 * 영어 글자 맞춤(2026-11-26, TestFlight에서 영어 계정 삭제 창 문장이 화면 밖으로 잘림).
 * 영어는 한국어보다 길어서 화면 가장자리를 넘는 글자가 생긴다. 영어 모드에서 글자가 바뀌고 0.4초 뒤(창이 튀어나오는 연출이 끝난 뒤)
 * 화면(가로 720) 양 끝 8px 안에 들어오는지 재고, 넘으면 글자 크기를 그만큼 줄인다(최소 원래의 55%). 한국어 모드는 아무것도 안 한다.
 */
type FitText = Phaser.GameObjects.Text & { __fitBase?: number; __langFont?: boolean };
const fitDirty = new Map<FitText, number>();
const FIT_MARGIN = 8;
const FIT_DELAY_MS = 400;
const FIT_MIN = 0.55;

export function installTextFit(game: Phaser.Game, screenW: number): void {
  game.events.on('poststep', () => {
    if (!translating() || !fitDirty.size) return;
    const now = performance.now();
    for (const [t, at] of fitDirty) {
      if (now - at < FIT_DELAY_MS) continue;
      fitDirty.delete(t);
      if (!t.active || !t.scene || !t.text) continue;
      fitOne(t, screenW);
    }
  });
}

function fitOne(t: FitText, W: number): void {
  let b: Phaser.Geom.Rectangle;
  try {
    b = t.getBounds();
  } catch {
    return;
  }
  if (b.width < 4) return;
  const lo = FIT_MARGIN;
  const hi = W - FIT_MARGIN;
  if (b.x >= lo && b.right <= hi) return;
  const ox = t.originX;
  const anchor = b.x + ox * b.width;
  if (anchor < 0 || anchor > W) return; // 화면 밖에서 미끄러져 들어오는 글자 등은 건드리지 않는다
  let maxW = Infinity;
  if (ox > 0) maxW = Math.min(maxW, (anchor - lo) / ox);
  if (ox < 1) maxW = Math.min(maxW, (hi - anchor) / (1 - ox));
  if (!(maxW > 0)) return;
  const base = t.__fitBase ?? parseFloat(String(t.style.fontSize));
  if (!(base > 0)) return;
  const size = Math.max(Math.floor(base * FIT_MIN), Math.floor(base * (maxW / b.width)));
  if (size >= base) return;
  t.__fitBase = base;
  t.setFontSize(size);
}
