import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';

vi.mock('phaser', () => ({ default: { Math: { Angle: { Wrap: (a: number) => a } }, BlendModes: { ADD: 1 } } }));
const struck: string[] = [];
vi.mock('../src/systems/ch2Sfx', async (orig) => ({ ...(await orig<typeof import('../src/systems/ch2Sfx')>()), playCh2Strike: (_s: unknown, id: string) => struck.push(id) }));

import { DRAGONS, type DragonId } from '../src/data/dragons';
import { BASIC_FIRE_SFX, SFX_FILES } from '../src/systems/Sfx';
import { CH2_FIRE_EXTRA, CH2_STRIKE_SFX, ch2FireLayers, ch2StrikeLayers, LEGEND_STRIKE_LAYER } from '../src/systems/ch2Sfx';
import { DefenseStrike, STRIKE_RULES } from '../src/dev/defenseStrike';

// 챕터 2 타격감 소리(관리자팀 12/23): 발사음 없던 8종 · 3타 속성별 · 전설 한 겹 · 기어스 3타 최소 간격
// 신규 시제품 nd2b · nd2c는 임시 소리라 24종 검사에서 뺌(출시 전 교체 목록)
const IDS = (Object.keys(DRAGONS) as DragonId[]).filter((id) => !(['nd2a', 'nd2b', 'nd2c'] as string[]).includes(id));
const exists = (k: string) => SFX_FILES.includes(k) && fs.existsSync(path.resolve(__dirname, '..', 'public', 'sfx', `${k}.mp3`));

describe('챕터 2 소리 표', () => {
  it('24종 모두 발사음이 있음(블룸만 씨앗 터질 때 소리라 제외), 쓰는 파일은 모두 실제로 있음', () => {
    expect(IDS.length).toBe(24);
    for (const id of IDS) {
      const l = ch2FireLayers(id);
      if (id === 'bloom') expect(l).toEqual([]);
      else expect(l.length, id).toBeGreaterThan(0);
      for (const x of l) expect(exists(x.key), x.key).toBe(true);
    }
    for (const id of ['green', 'white', 'stone', 'gears', 'silva', 'forge', 'crystal', 'bahamut'] as DragonId[]) expect(CH2_FIRE_EXTRA[id], id).toBeTruthy();
  });
  it('챕터 1 발사음이 있는 드래곤은 그 소리 그대로(덧붙이지 않음)', () => {
    for (const id of IDS) if (BASIC_FIRE_SFX[id]) expect(CH2_FIRE_EXTRA[id], id).toBeUndefined();
  });
  const sameSound = (rows: [DragonId, { key: string; rate: number }][]) => {
    const by = new Map<string, number[]>();
    for (const [, l] of rows) by.set(l.key, [...(by.get(l.key) ?? []), l.rate]);
    for (const [k, rates] of by) {
      expect(rates.length, `${k}를 쓰는 드래곤`).toBeLessThanOrEqual(2); // 세 마리 이상 같은 파일 금지
      expect(new Set(rates).size, `${k} 음높이`).toBe(rates.length); // 둘이 쓰면 음높이가 다름
    }
  };
  it('발사음: 같은 파일은 둘까지, 둘이면 음높이가 다름', () => {
    sameSound(IDS.flatMap((id) => ch2FireLayers(id).slice(0, 1).map((l) => [id, l] as [DragonId, typeof l])));
  });
  it('3타: 24종 모두 sfx-crit이 아닌 속성별 소리, 같은 파일은 둘까지 · 음높이 다름, 전설만 낮은 층', () => {
    sameSound(IDS.map((id) => [id, CH2_STRIKE_SFX[id]]));
    for (const id of IDS) {
      expect(CH2_STRIKE_SFX[id].key).not.toBe('sfx-crit');
      expect(exists(CH2_STRIKE_SFX[id].key), id).toBe(true);
      const legend = DRAGONS[id].rarity === 'legendary';
      expect(ch2StrikeLayers(id).includes(LEGEND_STRIKE_LAYER), id).toBe(legend);
    }
    expect(LEGEND_STRIKE_LAYER.rate).toBeLessThan(0.7); // 낮게
    expect(exists(LEGEND_STRIKE_LAYER.key)).toBe(true);
  });
});

describe('기어스 3타 최소 간격 2.5초', () => {
  const run = (id: DragonId, fireEveryMs: number, totalMs: number) => {
    let now = 0;
    const scene = { time: { now: 0 }, textures: { exists: () => false }, enemies: { getChildren: () => [] } };
    Object.defineProperty(scene.time, 'now', { get: () => now });
    const st = new DefenseStrike(scene as never);
    for (const f of ['breath', 'roar', 'blades', 'storm', 'barrage', 'vines']) (st as never as Record<string, (c: { done: () => void }) => void>)[f] = (c) => c.done();
    st.add(0, { id, attack: () => 100, hit: () => {}, pos: () => ({ x: 0, y: 0 }), awakened: () => false });
    struck.length = 0;
    for (now = 0; now < totalMs; now += fireEveryMs) st.onFire(0, 0);
    return st.stat.strikes;
  };
  it('포탑 여러 대(0.3초마다 사격)여도 10초에 4번 이하', () => {
    expect(STRIKE_RULES.minGapMs.gears).toBe(2500);
    expect(run('gears', 300, 10_000)).toBe(4);
    expect(struck.every((x) => x === 'gears')).toBe(true);
  });
  it('레드 · 옐로 · 바하무트는 간격 없음(3발마다 그대로 — 1팀 난이도 측정 화력 유지)', () => {
    for (const id of ['red', 'yellow', 'bahamut'] as DragonId[]) expect(run(id, 300, 9_000), id).toBe(10);
  });
});
