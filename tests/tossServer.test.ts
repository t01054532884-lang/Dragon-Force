import { describe, expect, it, vi } from 'vitest';

vi.mock('@apps-in-toss/web-framework', () => ({ User: {} }));
import { fromFs, toFs } from '../src/systems/tossServer';

// 토스 빌드 서버 저장(Firestore REST): 저장 문서 users/{uid}가 보안 규칙 형식(rev 정수, summary 지도, save 글자)으로 오가는지
describe('Firestore REST 값 변환', () => {
  it('저장 문서 왕복', () => {
    const doc = { save: '{"v":3}', rev: 7, summary: { easyStage: 12, rubies: 0, ratio: 0.5, tags: ['a', 'b'], none: null }, schema: 1, platform: 'toss' };
    const fs = toFs(doc);
    expect(fs).toMatchObject({ mapValue: { fields: { rev: { integerValue: '7' }, save: { stringValue: '{"v":3}' }, summary: { mapValue: { fields: { ratio: { doubleValue: 0.5 } } } } } } });
    expect(fromFs(fs)).toEqual(doc);
  });
  it('undefined 칸은 빼고, 서버 시각은 글자로', () => {
    expect(toFs({ a: undefined, b: true })).toEqual({ mapValue: { fields: { b: { booleanValue: true } } } });
    expect(fromFs({ timestampValue: '2026-12-02T00:00:00Z' })).toBe('2026-12-02T00:00:00Z');
  });
});
