import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';

vi.mock('phaser', () => ({ default: { Scene: class {} } }));
vi.mock('../src/ui/kit', () => ({ text: () => null }));
vi.mock('../src/ui/theme', () => ({ COLOR: {}, TYPE: {} }));

const { ch2Tip, ch2LoadingInfo, loadingLine, CH2_TIPS, ALMOST_DONE, ALMOST_FROM, LOADING_MAX_MS } = await import('../src/ui/ch2Loading');
const src = readFileSync('src/ui/ch2Loading.ts', 'utf8');

describe('챕터 2 로딩 표시(1.2.0)', () => {
  it('챕터 1(defense 없음) · 봇 판은 띄우지 않음', () => {
    expect(ch2LoadingInfo({ stageId: 1, dragonId: 'red' })).toBeNull();
    expect(ch2LoadingInfo(undefined)).toBeNull();
    expect(ch2LoadingInfo({ defense: { opts: { bot: true, stage: 3 }, plan: { label: '2-3' } } })).toBeNull();
    expect(ch2LoadingInfo({ defense: { opts: { stage: 3 }, plan: { label: '2-3' } } })).toEqual({ label: '2-3', stage: 3 });
    expect(ch2LoadingInfo({ defense: { opts: {}, plan: { label: '시험 맵' } } })).toEqual({ label: '시험 맵', stage: 1 });
  });
  it('도움말은 단계 번호로만 고름(같은 단계 = 같은 줄, 게임 난수 · Math.random 없음)', () => {
    for (let s = 1; s <= 40; s++) {
      expect(ch2Tip(s)).toBe(ch2Tip(s));
      expect(CH2_TIPS).toContain(ch2Tip(s));
    }
    expect(ch2Tip(1)).toBe(CH2_TIPS[0]);
    expect(new Set(Array.from({ length: CH2_TIPS.length }, (_, i) => ch2Tip(i + 1))).size).toBe(CH2_TIPS.length);
    expect(src).not.toMatch(/Math\.random\(|\.rng\b|eventRng|RandomDataGenerator/);
  });
  it('막대 글: %, 90%부터 "거의 다 됐어요" + 움직이는 점(번역 뒤 점)', () => {
    expect(loadingLine(0.42, false, 0)).toBe('42%');
    expect(loadingLine(0.93, false, 0)).toBe(`93% · ${ALMOST_DONE}.`);
    expect(loadingLine(0.2, true, 2)).toBe(`100% · ${ALMOST_DONE}...`);
    expect(loadingLine(1, true, 3, () => 'Almost done')).toBe('100% · Almost done.');
    expect(ALMOST_FROM).toBeLessThan(1);
  });
  it('영영 남지 않음: 전투 첫 화면 · 전투 종료 · 최대 시간에 닫힘', () => {
    expect(src).toContain('Phaser.Core.Events.POST_RENDER');
    expect(src).toContain('sys.once(Phaser.Scenes.Events.SHUTDOWN, onEnd)');
    expect(src).toContain('setTimeout(() => this.close(), LOADING_MAX_MS)');
    expect(LOADING_MAX_MS).toBeLessThanOrEqual(30_000);
  });
  it('전투 장면이 시작될 때마다(출전 · 다시 하기 · 다음 단계) 띄움 — main.ts에서 한 번 연결', () => {
    expect(src).toContain('battle.sys.events.on(Phaser.Scenes.Events.START');
    expect(readFileSync('src/main.ts', 'utf8')).toContain('installCh2Loading(game);');
  });
  it('새 문구 2개는 영어 · 일본어 · 번체 사전에 있음, 나머지 도움말은 이미 있는 문구', () => {
    for (const l of ['en', 'ja', 'zh-TW']) {
      const d = readFileSync(`src/i18n/${l}.ts`, 'utf8');
      for (const k of [...CH2_TIPS, ALMOST_DONE, '챕터 2: 성벽 방어전']) expect(d, `${l}: ${k}`).toContain(`"${k}":`);
    }
  });
});
