/**
 * 레벨업 카드 설명 줄바꿈 · 카드 높이(관리자팀 12/24: 3줄 설명 글자가 작고 제목에 붙고 둘째 줄만 가운데로 가서 삐뚤어 보임).
 * - Phaser 기본 줄바꿈은 띄어쓰기에서만 끊고(한자 · 가나는 글자마다), "0.8초 뒤 / 1.6m"처럼 숫자 바로 앞에서도 끊는다
 *   → 번역이 끝난 글을 여기서 직접 줄로 나눈다(화면 폭은 measure로 잼 — 게임은 캔버스 measureText, 테스트는 근사 폭).
 * - 규칙: ① 낱말 중간에서 안 끊음(띄어쓰기가 있는 언어) ② 숫자로 시작하는 낱말은 앞 낱말과 붙임(숫자 바로 앞에서 안 끊음)
 *   ③ 한자 · 가나: 글자 단위로 끊되 숫자 · 영문 덩어리는 안 쪼개고, 닫는 괄호 · 문장부호 · %는 앞 글자에, 여는 괄호는 뒤 글자에 붙임
 *   ④ 한 덩어리가 폭보다 길면 그때만 덩어리 안에서 끊음(넘치는 것보다 나음)
 * - 화면과 무관한 순수 함수(테스트: tests/cardWrap.test.ts)
 */
export type Measure = (s: string) => number;

/** 한자 · 가나(띄어쓰기 없이 글자마다 끊어도 되는 글자) */
const CJK = /[\u3040-\u30ff\u3400-\u9fff\uf900-\ufaff\u31f0-\u31ff]/;
/** 줄 첫머리에 오면 안 되는 글자(닫는 괄호 · 문장부호 · 단위) */
const NO_START = /^[)\]）」』】〉》、。，．・：；！？!?,.:;%％…ー～〜々ゝゞぁぃぅぇぉっゃゅょゎァィゥェォッャュョヮヵヶ·]/;
/** 줄 끝에 오면 안 되는 글자(여는 괄호) */
const NO_END = /[(\[（「『【〈《]$/;
/** 숫자로 시작하는 덩어리(+3, −20%, 1.6m, ×2, x2 …) — 앞 낱말과 붙여야 함 */
const NUM_START = /^[(（]?[+\-−×x]?\d/;

/** 한 단락(줄바꿈 없음)을 끊을 수 없는 덩어리로. sep = 덩어리 앞에 붙는 띄어쓰기 */
function units(p: string): { s: string; sep: string }[] {
  const out: { s: string; sep: string }[] = [];
  let sep = '';
  let i = 0;
  while (i < p.length) {
    const c = p[i];
    if (c === ' ') {
      sep = ' ';
      i++;
      continue;
    }
    let s: string;
    if (CJK.test(c)) {
      s = c;
      i++;
    } else {
      // 띄어쓰기 · 한자 · 가나가 나올 때까지(한국어 · 영어 낱말, 숫자, 괄호 붙은 말)
      let j = i + 1;
      while (j < p.length && p[j] !== ' ' && !CJK.test(p[j])) j++;
      s = p.slice(i, j);
      i = j;
    }
    out.push({ s, sep });
    sep = '';
  }
  return out;
}

/** 덩어리들을 붙임 규칙으로 묶음(묶음 안에서는 안 끊음). 결과의 s에는 안쪽 띄어쓰기가 들어 있음 */
function glue(us: { s: string; sep: string }[]): { s: string; sep: string }[] {
  const out: { s: string; sep: string }[] = [];
  for (const u of us) {
    const prev = out[out.length - 1];
    const join = prev && (NUM_START.test(u.s) || NO_START.test(u.s) || NO_END.test(prev.s) || (u.sep === '' && /\d$/.test(prev.s) && /^[\d.%]/.test(u.s)));
    if (join) prev.s += u.sep + u.s;
    else out.push({ ...u });
  }
  return out;
}

/** 폭보다 긴 덩어리를 글자 단위로 자름(마지막 수단) */
function hardSplit(s: string, width: number, measure: Measure): string[] {
  const out: string[] = [];
  let cur = '';
  for (const ch of s) {
    if (cur && measure(cur + ch) > width) {
      out.push(cur);
      cur = ch;
    } else cur += ch;
  }
  if (cur) out.push(cur);
  return out;
}

/** 한 단락을 줄로 */
function wrapPara(p: string, width: number, measure: Measure): string[] {
  const gs = glue(units(p.trim()));
  const lines: string[] = [];
  let cur = '';
  const push = (g: { s: string; sep: string }) => {
    const cand = cur ? cur + g.sep + g.s : g.s;
    if (!cur || measure(cand) <= width) {
      cur = cand;
      return;
    }
    lines.push(cur);
    cur = g.s;
  };
  for (const g of gs) {
    if (measure(g.s) <= width) {
      push(g);
      continue;
    }
    // 묶음이 한 줄보다 길면: 묶음 안 띄어쓰기에서 먼저, 그래도 길면 글자 단위
    const parts = g.s.split(' ');
    parts.forEach((part, k) => {
      const sep = k === 0 ? g.sep : ' ';
      if (measure(part) <= width) push({ s: part, sep });
      else
        hardSplit(part, width, measure).forEach((h, m) => {
          if (m === 0) push({ s: h, sep });
          else {
            if (cur) lines.push(cur);
            cur = h;
          }
        });
    });
  }
  if (cur) lines.push(cur);
  return lines;
}

/** 설명 전체(\n 단락 포함)를 줄 목록으로 */
export function wrapLines(text: string, width: number, measure: Measure): string[] {
  return text.split('\n').flatMap((p) => (p.trim() ? wrapPara(p, width, measure) : ['']));
}

/** 카드 설명 글자 크기: 2줄 카드와 같은 크기(20)로 maxLines(4) 줄 안에 들면 그대로, 넘으면 90%(18)까지만 */
export const CARD_TEXT = { size: 20, minSize: 18, maxLines: 4, width: 450, lineGap: 4 } as const;

export function fitCardText(text: string, measureAt: (size: number) => Measure): { size: number; lines: string[] } {
  const big = wrapLines(text, CARD_TEXT.width, measureAt(CARD_TEXT.size));
  if (big.length <= CARD_TEXT.maxLines) return { size: CARD_TEXT.size, lines: big };
  return { size: CARD_TEXT.minSize, lines: wrapLines(text, CARD_TEXT.width, measureAt(CARD_TEXT.minSize)) };
}

/**
 * 카드 3장 배치: 가장 긴 설명에 맞춰 3장 모두 같은 높이(최소 192 = 예전 2줄 카드). 안쪽은 카드 위 끝에서
 * 배지 38 · 제목 80 · 설명 시작 112(제목과 사이 띄움) · 진화 점은 설명 아래 18 · 아래 여백 16.
 * 리본 아래(370)부터 쌓고, 새로고침 단추(118px 그림, 가운데)는 카드 아래 16px 띄운 자리보다 위로 오지 않게.
 */
export const CARD_LAYOUT = { minH: 192, top: 370, gap: 18, badge: 38, title: 80, desc: 112, dots: 18, dotsH: 16, pad: 16, rerollY: 1140, rerollHalf: 59 } as const;

export function cardLayout(descH: number[], hasDots: boolean[]): { h: number; ys: number[]; rerollY: number } {
  const L = CARD_LAYOUT;
  const need = descH.map((d, i) => L.desc + d + (hasDots[i] ? L.dots + L.dotsH : 0) + L.pad);
  const h = Math.ceil(Math.max(L.minH, ...need));
  const ys = descH.map((_, i) => L.top + h / 2 + i * (h + L.gap));
  const bottom = L.top + descH.length * h + (descH.length - 1) * L.gap;
  return { h, ys, rerollY: Math.max(L.rerollY, Math.ceil(bottom + 16 + L.rerollHalf)) };
}
