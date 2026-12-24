import { describe, expect, it, vi } from 'vitest';
import { existsSync, readFileSync, statSync } from 'node:fs';

vi.mock('phaser', () => ({ default: { Math: { Angle: { Wrap: (a: number) => a } }, BlendModes: { ADD: 1 } } }));
// art.ts는 브라우저 전용이라 그림 목록만 흉내(드래곤 전용 효과 그림 + 자물쇠 + 공용 그림 하나)
vi.mock('../src/ui/art', () => {
  const keys = ['fx-ice-shard', 'fx-cyclone', 'fx-arcane-orb', 'fx-sand-pillar', 'fx-mirror-bounce', 'fx-meteor-rock', 'fx-bloom-burst', 'fx-aurora-split', 'fx-heal-flower', 'fx-venom-trail'];
  return {
    ART_FILES: { ...Object.fromEntries(keys.map((k) => [k, `fx/${k}.webp`])), 'fx-crimson-slash': 'proj/fx-crimson-slash.webp', 'fx-lock-break': 'ui/fx-lock-break.webp', 'fx-fire-ground': 'fx/fx-fire-ground.webp' },
    LAZY_ART: /^$^/,
  };
});

import { DRAGONS, type DragonId } from '../src/data/dragons';
import { CH2_PER_DRAGON, ch2DragonArt, ch2ReadyFor, ch2SkipFx, dragonFx } from '../src/ui/ch2ArtNeed';
import { ensureCh2Art, noteCh2Skipped } from '../src/ui/lazyArt';
import { preloadBattleArt, preloadUnlockArt } from '../src/ui/artMemory';
import { CH2_NEW_ART_READY } from '../src/dev/ch2NewArt';
import { IMPACT, BULLET_ART } from '../src/dev/defenseAttackFx';
import { STRIKES } from '../src/dev/defenseStrike';

// 2팀 로딩 줄이기 2차(관리자팀 12/24 승인 a · b · c · 자물쇠) — 판정 · 수치는 그대로, 읽는 그림 · 소리만
const IDS = Object.keys(DRAGONS) as DragonId[];

function fakeScene(data?: unknown, have: string[] = []) {
  const tex = new Set(have);
  const queued: string[] = [];
  let starts = 0;
  const s = {
    sys: { settings: { data } },
    textures: { exists: (k: string) => tex.has(k) },
    load: { image: (k: string) => queued.push(k), isLoading: () => false, start: () => starts++ },
  };
  return { s: s as never, queued, starts: () => starts, tex };
}

describe('a. 필살기 소리 파일(영상에서 소리만 뽑음)', () => {
  const src = readFileSync('src/ui/UltCutscene.ts', 'utf8');
  const list = [...(/ULT_SFX_FILE: readonly DragonId\[\] = \[([^\]]+)\]/.exec(src)?.[1] ?? '').matchAll(/'([a-z0-9]+)'/g)].map((m) => m[1]);
  it('24종 모두 파일이 있고(약 0.1MB), 영상이 있는 드래곤만', () => {
    expect(list).toHaveLength(24);
    for (const id of list) {
      expect(existsSync(`public/art/ult/ult-${id}.mp4`), id).toBe(true);
      const f = `public/sfx/ult/ult-${id}-fx.m4a`;
      expect(existsSync(f), f).toBe(true);
      expect(statSync(f).size).toBeLessThan(200_000);
    }
  });
  it('목록에 없는 드래곤은 예전처럼 영상에서 소리를 읽음', () => {
    expect(src).toContain("ULT_SFX_FILE.includes(id) ? `sfx/ult/ult-${id}-fx.m4a` : `art/ult/ult-${id}.mp4`");
  });
});

describe('b · c. 출전 드래곤 그림만 읽기 — 24종 × 메인 · 보조 조합', () => {
  it('세 마리 모든 조합: 출전 드래곤이 쓰는 전용 그림은 읽고, 안 쓰는 것만 빼 둠 · 고유 카드 아이콘은 출전 드래곤 것만', () => {
    let combos = 0;
    const bad: string[] = [];
    const ups = CH2_NEW_ART_READY.filter((x) => x.startsWith('up-'));
    for (const a of IDS)
      for (const b of IDS)
        for (const c of IDS) {
          if (a === b || b === c || a === c) continue;
          const ids = [a, b, c]; // a = 메인, b · c = 보조
          const { load, skip } = ch2DragonArt(ids, CH2_NEW_ART_READY);
          const skipFx = ch2SkipFx(ids);
          for (const id of ids)
            for (const k of dragonFx(id)) {
              if (skip[k] || skipFx.has(k)) bad.push(`${ids} 빠짐 ${k}`);
              if (CH2_PER_DRAGON.includes(k) && !load[k]) bad.push(`${ids} 안 읽음 ${k}`);
            }
          const ready = new Set(ch2ReadyFor(CH2_NEW_ART_READY, ids));
          for (const k of ups) {
            const mine = k === `up-${a}-1` || k === `up-${a}-2` || k === `up-${b}-1` || k === `up-${b}-2` || k === `up-${c}-1` || k === `up-${c}-2`;
            if (ready.has(k) !== mine || !!skip[k] === mine) bad.push(`${ids} 카드 ${k}`);
          }
          combos++;
        }
    expect(bad.slice(0, 5)).toEqual([]);
    expect(combos).toBe(24 * 23 * 22);
    expect(ups).toHaveLength(48);
  }, 120_000);
  it('적중 · 탄 · 강타 그림 표의 드래곤 그림은 모두 그 드래곤 필요 목록에 들어감(표를 고치면 따라옴)', () => {
    for (const id of IDS) {
      const need = dragonFx(id);
      for (const k of [IMPACT[id], BULLET_ART[id], STRIKES[id]?.art]) if (k) expect(need, `${id} ${k}`).toContain(k);
    }
  });
  it('빼는 그림은 필살기 대체 도형(makeSigTextures)이 만드는 키가 아님 — 안전 길이 늘 쓸 수 있음', () => {
    const sig = readFileSync('src/systems/Signature.ts', 'utf8');
    const made = [...sig.matchAll(/make\('(fx-[a-z0-9-]+)'/g)].map((m) => m[1]);
    const need = /const need = \[([^\]]+)\]/.exec(sig)?.[1] ?? '';
    for (const k of CH2_PER_DRAGON) {
      expect(made).not.toContain(k);
      expect(need.includes(`'${k}'`), k).toBe(false);
    }
  });
});

describe('안전 길: 빼 둔 그림을 찾으면 그때 한 번 읽음', () => {
  it('빼 둔 그림만 한 번 읽고, 다른 그림 · 이미 있는 그림은 그대로', () => {
    noteCh2Skipped({ 'fx-cyclone': 'art/fx/fx-cyclone.webp' });
    const f = fakeScene();
    expect(ensureCh2Art(f.s, 'fx-cyclone')).toBe(false);
    expect(ensureCh2Art(f.s, 'fx-cyclone')).toBe(false);
    expect(f.queued).toEqual(['fx-cyclone']);
    expect(f.starts()).toBe(1);
    expect(ensureCh2Art(f.s, 'fx-wave')).toBe(false);
    expect(f.queued).toEqual(['fx-cyclone']);
    const g = fakeScene(undefined, ['fx-cyclone']);
    expect(ensureCh2Art(g.s, 'fx-cyclone')).toBe(true);
    expect(g.queued).toEqual([]);
  });
  it('챕터 1 판은 빼 둔 기록을 지움(안전 길이 아무 일도 안 함)', () => {
    noteCh2Skipped({ 'fx-cyclone': 'art/fx/fx-cyclone.webp' });
    preloadBattleArt(fakeScene({ stageId: 1 }).s, 'red');
    const f = fakeScene();
    ensureCh2Art(f.s, 'fx-cyclone');
    expect(f.queued).toEqual([]);
  });
  it('전투 preload: 챕터 2는 드래곤 전용 그림을 건너뛰고(방어전 preload가 출전 것만), 챕터 1은 그대로', () => {
    const c2 = fakeScene({ defense: { opts: { ids: ['red', 'blue', 'yellow'] } } });
    preloadBattleArt(c2.s, 'red');
    for (const k of CH2_PER_DRAGON) expect(c2.queued).not.toContain(k);
    expect(c2.queued).toContain('fx-fire-ground');
    const c1 = fakeScene({ stageId: 2 });
    preloadBattleArt(c1.s, 'red');
    for (const k of CH2_PER_DRAGON) expect(c1.queued).toContain(k);
  });
});

describe('해금 축하 자물쇠 그림', () => {
  it('전투에서는 읽지 않고(챕터 1 · 2), 로비는 해금 축하가 있을 때만 읽음', () => {
    for (const data of [{ stageId: 1 }, { defense: {} }]) {
      const f = fakeScene(data);
      preloadBattleArt(f.s, 'red');
      expect(f.queued).not.toContain('fx-lock-break');
    }
    const no = fakeScene();
    preloadUnlockArt(no.s, false);
    expect(no.queued).toEqual([]);
    const yes = fakeScene();
    preloadUnlockArt(yes.s, true);
    expect(yes.queued).toEqual(['fx-lock-break']);
  });
  it('로비 복귀 때 내리는 목록에서 자물쇠는 빠짐', () => {
    const src = readFileSync('src/ui/artMemory.ts', 'utf8');
    const re = new RegExp(/const LOBBY_UNUSED = \/(.+)\/;/.exec(src)![1]);
    expect(re.test('fx-lock-break')).toBe(false);
    expect(re.test('fx-cyclone')).toBe(true);
  });
});
