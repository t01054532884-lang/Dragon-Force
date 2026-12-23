/**
 * 챕터 2 새 그림 48장(12/24): 21~40단계 바닥·로비·장애물과 고유 카드 아이콘 48개가 빠짐없이 불리는지, 파일이 실제로 있는지.
 * 둥근/긴 장애물 구성은 기획서(이미지48장_GPT제작_기획서.md 42~48번)와 전장 배치(arenaLayout) 둘 다와 맞아야 한다.
 */
import { existsSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';

vi.mock('phaser', () => ({ default: {} }));

import { arenaLayout } from '../src/data/arenas';
import { roleKinds } from '../src/data/chapter2';
import { DRAGONS } from '../src/data/dragons';
import { CH2_DEBRIS, CH2_ENEMY_SHOT, CH2_NEW_ART_READY, CH2_SOUND_RING, upIconKey } from '../src/dev/ch2NewArt';
import { ART_FILES, OBSTACLE_ART_READY, STAGE_ART_ALIAS } from '../src/ui/art';

const STAGES = Array.from({ length: 20 }, (_, i) => i + 21);
const PLAN_PILLAR = [21, 22, 23, 24, 25, 26, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40];
const PLAN_WALL = [22, 24, 27, 29, 32, 36, 37];
const file = (key: string) => `public/art/${ART_FILES[key]}`;

describe('챕터 2 새 그림 48장', () => {
  it('21~40은 바닥·로비를 빌려 쓰지 않고 단계 전용 파일이 있다', () => {
    for (const s of STAGES) {
      expect(STAGE_ART_ALIAS[s]).toBeUndefined();
      expect(ART_FILES[`floor-s${s}`]).toBe(`stage/floor-s${s}.webp`);
      expect(ART_FILES[`lobby-bg-${s}`]).toBe(`stage/lobby-bg-${s}.jpg`);
      expect(existsSync(file(`floor-s${s}`)), `floor-s${s}`).toBe(true);
      expect(existsSync(file(`lobby-bg-${s}`)), `lobby-bg-${s}`).toBe(true);
    }
  });

  it('장애물 구성 = 기획서 = 전장 배치, 그림 파일이 있다', () => {
    for (const s of STAGES) {
      const want = [...(PLAN_PILLAR.includes(s) ? ['pillar'] : []), ...(PLAN_WALL.includes(s) ? ['rock'] : [])];
      const inArena = [...new Set(arenaLayout(s).obstacles.map((o) => o.kind))].sort();
      expect([...(OBSTACLE_ART_READY[s] ?? [])].sort(), `단계 ${s}`).toEqual([...want].sort());
      expect(inArena, `단계 ${s} 배치`).toEqual([...want].sort());
      for (const k of want) expect(existsSync(file(`obstacle-${k}-s${s}`)), `obstacle-${k}-s${s}`).toBe(true);
    }
  });

  it('고유 카드 아이콘 24종 × 2 = 48개가 읽기 목록에 있고 파일이 있다', () => {
    const ids = (Object.keys(DRAGONS) as (keyof typeof DRAGONS)[]).filter((id) => !(['nd2a', 'nd2b', 'nd2c'] as string[]).includes(id)); // 신규 시제품은 아이콘 임시(출시 전 교체 목록)
    const ups = CH2_NEW_ART_READY.filter((k) => k.startsWith('up-'));
    expect(ids.length).toBe(24);
    expect(ups.length).toBe(48);
    for (const id of ids) for (const slot of [1, 2] as const) {
      const k = upIconKey(id, slot);
      expect(ups, k).toContain(k);
      expect(existsSync(`public/art/card/${k}.webp`), k).toBe(true);
    }
  });

  it('챕터 2 효과 그림은 넣은 파일만 목록에 있다', () => {
    for (const k of CH2_NEW_ART_READY.filter((x) => !x.startsWith('up-'))) expect(existsSync(`public/art/fx/${k}.webp`), k).toBe(true);
  });

  it('챕터 2 원거리 적은 모두 속성 탄 그림이 있고, 파편·하울 고리는 챕터 2 전용 이름으로 읽는다', () => {
    for (let id = 21; id <= 40; id++) for (const k of roleKinds(id).ranged) expect(CH2_ENEMY_SHOT[k], `${id} ${k}`).toBeDefined();
    for (const k of [...CH2_DEBRIS, CH2_SOUND_RING, ...Object.values(CH2_ENEMY_SHOT)]) {
      expect(k.startsWith('ch2-'), k).toBe(true);
      expect(CH2_NEW_ART_READY, k).toContain(k);
    }
  });
});
