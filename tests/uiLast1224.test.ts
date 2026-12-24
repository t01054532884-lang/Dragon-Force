import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// 12/24 관리자팀 1.2.0 화면 확인: 로비 이름 줄(영어 · 일본어 · 번체만 줄임) · 확률 창 안쪽 판(글 높이에 맞춤)
const lobby = readFileSync('src/scenes/LobbyScene.ts', 'utf8');
const shop = readFileSync('src/scenes/ShopScene.ts', 'utf8');

describe('로비 출격 드래곤 이름 줄', () => {
  it('최대 폭은 왼쪽 칸 글자(오른쪽 끝 약 116)와 오른쪽 칸 글자(왼쪽 끝 약 617) 사이', () => {
    const max = Number(/LOBBY_NAME_MAX = (\d+)/.exec(lobby)?.[1]);
    expect(360 - max / 2).toBeGreaterThanOrEqual(116);
    expect(360 + max / 2).toBeLessThanOrEqual(604);
  });
  it('한국어는 줄이는 길로 가지 않음(예전 배치 그대로)', () => {
    expect(lobby).toContain("if (getLang() !== 'ko' && shownW > LOBBY_NAME_MAX)");
    expect(lobby).toContain('nameT.setX(360 - lineW / 2);\n');
  });
});

describe('확률 창 안쪽 판', () => {
  it('글자 크기를 정한 뒤 글 높이로 판을 그림', () => {
    const fit = shop.indexOf('body.setLineSpacing(Math.round(px * 0.45))');
    const draw = shop.indexOf('drawRatesPanel(inner, body.y, body.y + body.height)');
    expect(fit).toBeGreaterThan(0);
    expect(draw).toBeGreaterThan(fit);
  });
  it('판 아래 끝은 닫기 버튼(위 끝 1042) 위', () => {
    expect(Number(/maxBottom: (\d+)/.exec(shop)?.[1])).toBeLessThan(1042);
  });
});
