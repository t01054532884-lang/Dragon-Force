import { afterAll, describe as group, expect, it, vi } from 'vitest';

vi.mock('phaser', () => ({ default: { BlendModes: { ADD: 1 }, Math: { Distance: { Between: () => 0 } } } }));
vi.mock('../src/ui/kit', () => ({ ribbon: () => null, text: () => null, badge: () => null, button: () => null }));
vi.mock('../src/ui/kit2', () => ({ plate: () => null }));
import { CARD_LAYOUT, CARD_TEXT, cardLayout, fitCardText, wrapLines, type Measure } from '../src/ui/cardWrap';
import { DEFENSE_PASSIVES, EPIC_TEXT, LEVEL_RULES, UNIQUE1_LINE, UPS, describe, type Shape } from '../src/dev/defenseLevelUp';
import { UPGRADES } from '../src/data/upgrades';
import { registerDict, setLang, tr, type Lang } from '../src/i18n';
import { ZH_TW } from '../src/i18n/zh-TW';
import { JA } from '../src/i18n/ja';

/**
 * 레벨업 카드 설명 줄바꿈(관리자팀 12/24): 4개 언어의 모든 카드 설명 — 특히 가장 긴 글(영어) — 이
 * 폭 450 안에 들고, 낱말 중간 · 숫자 바로 앞에서 안 끊기고, 글자는 20(넘치면 18까지만)인지.
 * 폭은 굵은 글꼴 근사(한글 · 한자 · 가나 1.0em, 영문 대문자 0.68 · 소문자 0.56 · 숫자 0.6 · 띄어쓰기 0.3 · 부호 0.36) — 실제 글꼴보다 조금 넓게 잡음
 */
const em = (c: string): number => {
  if (/[가-힣\u3040-\u30ff\u3400-\u9fff\uf900-\ufaff\uff00-\uffef]/.test(c)) return 1.0;
  if (c === ' ') return 0.3;
  if (/[A-Z]/.test(c)) return 0.68;
  if (/[a-z]/.test(c)) return /[il]/.test(c) ? 0.3 : 0.56;
  if (/\d/.test(c)) return 0.6;
  if (c === '%') return 0.9;
  return 0.36;
};
const measureAt = (size: number): Measure => (s) => [...s].reduce((a, c) => a + em(c) * size, 0);

const SHAPES: Shape[] = ['bullet', 'returning', 'seed', 'turret', 'plant', 'pulse', 'melee'];
/** 카드에 나올 수 있는 모든 설명(한국어 원문) */
function corpus(): string[] {
  const out = new Set<string>();
  for (const u of UPS)
    for (const sh of SHAPES)
      for (let n = 1; n <= u.max; n++) {
        const base = describe(u, sh, n);
        out.add(base);
        if (u.only) out.add(`${base}\n${UNIQUE1_LINE}`);
        if (EPIC_TEXT[u.id]) out.add(`${base}\n에픽: ${EPIC_TEXT[u.id]}`);
      }
  for (const dp of Object.values(DEFENSE_PASSIVES)) out.add(dp.text);
  for (const u of UPGRADES.filter((x) => x.kind === 'passive' && !LEVEL_RULES.noPassives.includes(x.id)))  // 챕터 2에 나오는 패시브만(roll과 같은 거르기)
    for (let n = 1; n <= u.maxLevel; n++) out.add(u.describe(n).replace(/ \+(\d+%)/, ' $1 증가'));
  return [...out];
}
const LANGS: Lang[] = ['ko', 'en', 'ja', 'zh-TW'];
registerDict('zh-TW', ZH_TW);
registerDict('ja', JA);
afterAll(() => setLang('ko'));

const NO_START = /^[)\]）」』】、。，．：；！？!?,.:;%％…]/;
const spaceless = (s: string) => s.replace(/\s+/g, '');

group('카드 설명 줄바꿈 규칙', () => {
  it('숫자 바로 앞에서 끊지 않음: "0.8초 뒤 1.6m"은 "뒤 1.6m"이 같은 줄', () => {
    const t = '3번째 공격마다 화살이 적에 박혀 0.8초 뒤 1.6m 폭발해요(140%)';
    const lines = wrapLines(t, 450, measureAt(20));
    for (const l of lines.slice(1)) expect(l).not.toMatch(/^[+\-−]?\d/);
    expect(lines.join(' ')).toBe(t);
  });
  it('영어 낱말 중간에서 끊지 않고, 괄호 숫자도 앞 낱말과 붙임', () => {
    const t = 'Every 3rd attack, the arrow sticks in an enemy and explodes after 0.8s in a 1.6m radius (140%)';
    const lines = wrapLines(t, 300, measureAt(20));
    expect(lines.join(' ')).toBe(t);
    for (const l of lines) expect(measureAt(20)(l)).toBeLessThanOrEqual(300);
    for (const l of lines.slice(1)) expect(l).not.toMatch(/^[(（]?[+\-−]?\d/);
  });
  it('한자 · 가나: 글자 단위로 끊되 숫자 덩어리는 안 쪼개고, 닫는 괄호 · 부호는 줄 첫머리에 안 옴', () => {
    const t = '第3次攻擊時，箭矢會插入敵人，0.8秒後在1.6m範圍內爆炸（140%）。';
    const lines = wrapLines(t, 200, measureAt(20));
    expect(lines.join('')).toBe(t);
    for (const l of lines.slice(1)) {
      expect(l).not.toMatch(NO_START);
      expect(l).not.toMatch(/^[（(]?\d/);
    }
  });
  it('한 덩어리가 폭보다 길면 그 안에서만 끊음(넘치지 않게)', () => {
    const lines = wrapLines('Supercalifragilisticexpialidocious', 120, measureAt(20));
    expect(lines.join('')).toBe('Supercalifragilisticexpialidocious');
    for (const l of lines) expect(measureAt(20)(l)).toBeLessThanOrEqual(120);
  });
});

group('4개 언어 모든 카드 설명', () => {
  const src = corpus();
  const worst: Record<string, { lines: number; size: number; text: string }> = {};
  for (const lang of LANGS) {
    it(`${lang}: 폭 450 안 · 낱말/숫자 안 끊김 · 글자 20(넘치면 18) · 줄 수 제한`, () => {
      setLang(lang);
      let w = { lines: 0, size: 20, text: '' };
      const left: string[] = [];
      for (const ko of src) {
        const shown = tr(ko);
        if (lang !== 'ko' && /[가-힣]/.test(shown)) left.push(`${ko} → ${shown}`);
        const fit = fitCardText(shown, measureAt);
        expect([CARD_TEXT.size, CARD_TEXT.minSize]).toContain(fit.size);
        const m = measureAt(fit.size);
        for (const l of fit.lines) expect(m(l), `${lang} 넘침: ${l}`).toBeLessThanOrEqual(CARD_TEXT.width);
        // 단락마다: 줄을 다시 이으면 원문(띄어쓰기 언어는 띄어쓰기 자리에서만 끊음)
        const paras = shown.split('\n');
        let k = 0;
        for (const p of paras) {
          const n = wrapLines(p, CARD_TEXT.width, m).length;
          const part = fit.lines.slice(k, k + n);
          k += n;
          if (lang === 'ko' || lang === 'en') expect(part.join(' ')).toBe(p.trim().replace(/\s+/g, ' '));
          else expect(spaceless(part.join(''))).toBe(spaceless(p));
          for (let j = 1; j < part.length; j++) {
            expect(part[j], `${lang} 숫자 앞 끊김: ${p}`).not.toMatch(/^[(（]?[+\-−×]?\d/);
            expect(part[j], `${lang} 부호로 시작: ${p}`).not.toMatch(NO_START);
            expect(/\d$/.test(part[j - 1]) && /^[\d.%]/.test(part[j]), `${lang} 숫자 쪼개짐: ${p}`).toBe(false);
          }
        }
        if (fit.lines.length > w.lines || (fit.lines.length === w.lines && fit.size < w.size)) w = { lines: fit.lines.length, size: fit.size, text: shown };
      }
      expect(left, `${lang} 번역 안 된 한국어`).toEqual([]);
      worst[lang] = w;
      // 가장 긴 글도 20(또는 18)로 5줄 안 — 카드 높이 계산이 화면 안에 드는 범위
      expect(w.lines).toBeLessThanOrEqual(5);
    });
  }
  it("가장 긴 언어는 영어(기록 — 줄 수가 가장 많음)", () => {
    expect(worst.en.lines).toBeGreaterThanOrEqual(Math.max(worst.ko.lines, worst.ja.lines, worst['zh-TW'].lines));
  });
});

group('카드 3장 배치', () => {
  const lh = (n: number) => n * (CARD_TEXT.size + CARD_TEXT.lineGap + 4);
  it('2줄 카드 3장은 예전 높이 192 · 새로고침 단추 1140 그대로', () => {
    const r = cardLayout([lh(2), lh(2), lh(2)], [false, false, false]);
    expect(r.h).toBe(192);
    expect(r.rerollY).toBe(1140);
  });
  it('긴 카드가 하나라도 있으면 3장 모두 같은 높이로 키우고, 새로고침 단추와 안 겹침', () => {
    for (const lines of [3, 4, 5])
      for (const dots of [false, true]) {
        const r = cardLayout([lh(2), lh(lines), lh(1)], [false, dots, false]);
        expect(r.h).toBeGreaterThanOrEqual(CARD_LAYOUT.desc + lh(lines) + CARD_LAYOUT.pad);
        const bottom = r.ys[2] + r.h / 2;
        expect(r.ys[1] - r.ys[0]).toBe(r.h + CARD_LAYOUT.gap);
        expect(r.rerollY - CARD_LAYOUT.rerollHalf).toBeGreaterThanOrEqual(bottom + 16);
        // 새로고침 안내 글(단추 아래 110)까지 화면(1560) 안
        expect(r.rerollY + 110).toBeLessThan(1560);
        // 제목(위 80)과 설명(위 112) 사이 띄움
        expect(CARD_LAYOUT.desc - CARD_LAYOUT.title).toBeGreaterThanOrEqual(30);
      }
  });
});
