import { describe, expect, it } from 'vitest';
import { ch2Stage, CH2_BUNDLES, CH2_MAIN_WAVES, CH2_STAGE_COUNT, CH2_DIFFS } from '../src/data/chapter2';
import { ENEMIES } from '../src/data/enemies';

// 40단계 몬스터 조합(관리자팀 12/22 승인): 바로 앞 단계 · 같은 번호 쉬움과 떼 · 묶음이 겹치지 않음
const all = (diff: 'easy' | 'hard') => Array.from({ length: CH2_STAGE_COUNT }, (_, i) => ch2Stage(i + 1, diff));

describe('챕터 2 40단계 몬스터 조합', () => {
  it('바로 앞 단계와 떼 · 묶음이 다름(쉬움 · 어려움)', () => {
    for (const d of CH2_DIFFS) {
      const s = all(d);
      for (let i = 1; i < s.length; i++) {
        expect(s[i].kinds.chase[0], `${d} ${s[i].label} 떼`).not.toBe(s[i - 1].kinds.chase[0]);
        expect(s[i].bundle, `${d} ${s[i].label} 묶음`).not.toBe(s[i - 1].bundle);
      }
    }
  });
  it('어려움은 같은 번호 쉬움과 떼 · 묶음이 다름', () => {
    const e = all('easy');
    const h = all('hard');
    for (let i = 0; i < e.length; i++) {
      expect(h[i].kinds.chase[0], `${h[i].label} 떼`).not.toBe(e[i].kinds.chase[0]);
      expect(h[i].bundle, `${h[i].label} 묶음`).not.toBe(e[i].bundle);
    }
  });
  it('떼와 돌격이 같은 적이 아니고, 모두 있는 적', () => {
    for (const d of CH2_DIFFS) for (const s of all(d)) {
      expect(s.kinds.chase[0]).not.toBe(s.kinds.rush[0]);
      for (const k of [...s.kinds.chase, ...s.kinds.rush]) expect(ENEMIES[k], `${d} ${s.label} ${k}`).toBeTruthy();
    }
  });
  it('웨이브 안에서 주된 적이 바로 앞 웨이브와 다름', () => {
    for (const b of Object.values(CH2_BUNDLES)) {
      expect(b.length).toBe(CH2_MAIN_WAVES.length);
      for (let i = 1; i < b.length; i++) expect(b[i]).not.toBe(b[i - 1]);
    }
  });
  it('같은 성격이 2단계 넘게 이어지지 않음', () => {
    for (const d of CH2_DIFFS) {
      const s = all(d);
      for (let i = 2; i < s.length; i++) expect(s[i].style === s[i - 1].style && s[i].style === s[i - 2].style, `${d} ${s[i].label}`).toBe(false);
    }
  });
  it('쉬움 2-1의 1~3웨이브는 처음 배우는 구간 그대로, 보스 웨이브는 주된 적 없음', () => {
    const s = ch2Stage(1);
    expect(s.waves[0].groups.some((g) => g.shape === 'scatter')).toBe(true);
    expect(s.waves[2].groups.some((g) => g.shape === 'column')).toBe(true);
    for (const w of [5, 10, 13, 15]) expect(s.waves[w - 1].main).toBeUndefined();
    expect(ch2Stage(1, 'hard').waves[0].groups.some((g) => g.shape === 'scatter')).toBe(false);
  });
  it('술사가 없는 지역은 술사 웨이브가 사격으로', () => {
    for (const d of CH2_DIFFS) for (const s of all(d)) {
      const desert = s.n >= 5 && s.n <= 8;
      if (!desert) for (const w of s.waves) expect(w.groups.some((g) => g.role === 'mage'), `${d} ${s.label}`).toBe(false);
    }
  });
});
