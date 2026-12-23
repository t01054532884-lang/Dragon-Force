import { describe, expect, it } from 'vitest';
import fx from './fixtures/save-1.1.3.json';
import { sanitize, loadProgress, saveProgress, SAVE_KEY, SAVE_VERSION } from '../src/systems/Progress';
import { passRec } from '../src/systems/passRecs';

// 챕터 2 빌드 저장 호환(관리자팀 12/24 ch2-global 4번): 1.1.3(a4ea5e6) 코드의 sanitize로 만든 "많이 진행한 계정" 저장을
// 지금 코드로 열어도 잃는 것이 없어야 한다. 1.1.3에 있던 칸은 모두 그대로, 새 칸(챕터 2 등)은 기본값으로만 더해진다.
// 예외 하나: 신규 드래곤 패스 칸 ndPass는 ch2-pass에서 passes.nd1로 옮겨졌다(바하무트 → top). 저장 파일에는 ndPass도 같은 내용으로 다시 적힌다.
const old = fx.progress as Record<string, unknown>;
const oldNd = fx.progress.ndPass;
const kept = Object.keys(old).filter((k) => k !== 'ndPass');
const mem = () => {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), m };
};

describe('저장 호환(1.1.3 → 챕터 2 빌드)', () => {
  it('1.1.3 저장의 모든 칸이 그대로(저장 버전 번호만 지금 값)', () => {
    const p = sanitize(JSON.parse(JSON.stringify(old))) as unknown as Record<string, unknown>;
    for (const k of kept) expect(p[k], k).toEqual(k === 'saveVersion' ? SAVE_VERSION : old[k]);
  });
  it('신규 드래곤 패스 기록은 passes.nd1로 옮겨져 구매 · 받은 칸 · 고른 영웅이 그대로', () => {
    const p = sanitize(JSON.parse(JSON.stringify(old)));
    expect(passRec(p, 'nd1')).toMatchObject({ id: 'nd1', baseXp: oldNd.baseXp, bonusXp: oldNd.bonusXp, claimed: oldNd.claimed, pass: oldNd.pass, top: oldNd.bahamut, pick: oldNd.pick });
  });
  it('기기 저장에서 불러오기 → 다시 저장 → 다시 불러오기까지 그대로', () => {
    const s = mem();
    s.setItem(SAVE_KEY, JSON.stringify(old));
    const p1 = loadProgress(s);
    saveProgress(s, p1);
    const p2 = loadProgress(s) as unknown as Record<string, unknown>;
    for (const k of kept) expect(p2[k], k).toEqual(k === 'saveVersion' ? SAVE_VERSION : old[k]);
    // 저장 파일은 1.1.3 앱이 다시 읽어도 되는 모양: ndPass 그대로, claimed는 예전 값 + 패스 예비 표시
    const raw = JSON.parse(s.getItem(SAVE_KEY)!) as Record<string, unknown> & { claimed: string[] };
    expect(raw.ndPass).toEqual(oldNd);
    expect(raw.claimed).toEqual(expect.arrayContaining(fx.progress.claimed));
  });
  it('재화 · 드래곤 · 진행 · 구매 기록 대표 값', () => {
    const p = sanitize(JSON.parse(JSON.stringify(old)));
    expect(p.gold).toBe(987_654);
    expect(p.rubies).toBe(13_579);
    expect(p.difficulty.easy.cleared).toHaveLength(39);
    expect(p.rubyPass.owned).toBe(true);
    expect(p.pass.premium).toBe(true);
    expect(p.skins.cape).toBe('cape-ember-king');
    expect(p.txIds).toEqual(['tx-abc', 'tx-def']);
    expect(p.equipment.items).toHaveLength(6);
    expect(p.lifetime.runs).toBe(812);
  });
  it('새 칸만 더해짐(1.1.3에 없던 칸 목록 — 늘어나면 여기서 확인)', () => {
    const p = sanitize(JSON.parse(JSON.stringify(old))) as unknown as Record<string, unknown>;
    const added = Object.keys(p).filter((k) => !(k in old)).sort();
    console.log('1.1.3 이후 새 칸:', added.join(', '));
    expect(added.every((k) => p[k] !== undefined)).toBe(true);
  });
});
