import { describe, expect, it, vi } from 'vitest';

vi.mock('phaser', () => ({ default: { BlendModes: { ADD: 1 }, Math: { Distance: { Between: () => 0 } } } }));
vi.mock('../src/ui/kit', () => ({ ribbon: () => null, text: () => null, badge: () => null, button: () => null }));
vi.mock('../src/ui/kit2', () => ({ plate: () => null }));
import { DRAGONS, DRAGON_ORDER, NO_TRAITS, type BasicLevel, type DragonId } from '../src/data/dragons';
import { LevelUps, UPS, BRANCH, type UpId } from '../src/dev/defenseLevelUp';
import { UNIQUE } from '../src/dev/defenseUnique';
import { GEARS_FIELD } from '../src/dev/defenseGears';

/** 가짜 BasicAttack: LevelUps가 읽고 쓰는 값만(L = override ?? Lv.1) */
function fakeBa(id: DragonId) {
  const spec = DRAGONS[id].basic as { levels: BasicLevel[]; range: number; life: number };
  const o: Record<string, unknown> = { spec: { ...spec }, traits: { ...NO_TRAITS }, override: null };
  Object.defineProperty(o, 'L', { get: () => o.override ?? spec.levels[0] });
  return o;
}
const mkLv = (ids: DragonId[]) => new LevelUps({ upgradeLevels: new Map(), defense: { opts: { stage: 1 } } }, ids.map((id) => ({ id, ba: fakeBa(id) as never })));

// 기획 드래곤 개성 2절: 고유 강화 첫 묶음 37장 + 두 번째 묶음 5장
describe('고유 강화 첫 묶음', () => {
  it('48장(42 + 신규 시제품 A · B · C 6장), 드래곤마다 ① · ② 표에 맞음, 두 번째 묶음 5장 있음, 세 갈래 색 있음', () => {
    expect(UNIQUE.length).toBe(48);
    const second = [['white', 2], ['bloom', 2], ['mirror', 2], ['chrono', 1], ['void', 2]] as const;
    for (const [id, slot] of second) expect(UNIQUE.filter((u) => u.only === id && u.slot === slot).length).toBe(1);
    // 레드 · 옐로 · 바하무트 빼고 21종은 ① · ② 한 장씩(기어스 ①은 2장까지 고름)
    for (const id of DRAGON_ORDER.filter((x) => !['red', 'yellow', 'bahamut'].includes(x))) expect(UNIQUE.filter((u) => u.only === id).map((u) => u.slot).sort(), id).toEqual([1, 2]);
    for (const u of UNIQUE) {
      expect(BRANCH[u.id as UpId]).toBe(u.branch);
      expect(u.text).toMatch(/요(\(.*\))?$/); // 해요체
      expect(UPS.find((x) => x.id === u.id)?.only).toBe(u.only);
    }
    // 레드 · 옐로 · 바하무트는 이 묶음에 없음(1팀 측정 끝까지 그대로)
    expect(UNIQUE.some((u) => ['red', 'yellow', 'bahamut'].includes(u.only))).toBe(false);
  });

  it('24마리를 돌아가며 그 드래곤 카드 전부(최대 장수까지) + 공용 카드를 적용해도 오류 없고 값이 망가지지 않음', () => {
    for (let k = 0; k < DRAGON_ORDER.length; k += 3) {
      const ids = [0, 1, 2].map((j) => DRAGON_ORDER[(k + j) % DRAGON_ORDER.length]);
      const lv = mkLv(ids);
      for (const d of lv.ds) {
        // 고를 수 있는 동안 계속 골라 최대까지(needs 순서 포함)
        for (let guard = 0; guard < 60; guard++) {
          const ops = lv.options(d);
          if (!ops.length) break;
          const u = ops[0];
          d.n[u.id] = (d.n[u.id] ?? 0) + 1;
          expect(() => lv.apply(d)).not.toThrow();
        }
        const L = (d.ba as unknown as { override: BasicLevel }).override;
        for (const v of [L.interval, L.levelMod, L.coef, L.shots]) expect(Number.isFinite(v) && v > 0).toBe(true);
        expect(L.shots).toBeLessThanOrEqual(7);
        if (L.turret) expect(L.turret.max).toBeLessThanOrEqual(GEARS_FIELD.maxTurrets);
        // 그 드래곤 고유 카드는 모두 골라졌음
        for (const u of UNIQUE.filter((x) => x.only === d.id)) expect(d.n[u.id as UpId]).toBe(u.max);
      }
    }
  });

  it('남의 고유 카드는 안 나오고, 아케인 공용 분열 · 기어스 공용 발사 개수는 빠짐, 빙결 폭발은 빙결 뒤에', () => {
    const lv = mkLv(['arcane', 'gears', 'blue']);
    const [a, g, b] = lv.ds;
    expect(lv.options(a).map((u) => u.id)).not.toContain('split');
    expect(lv.options(g).map((u) => u.id)).not.toContain('shots');
    expect(lv.options(b).map((u) => u.id)).not.toContain('blue-burst');
    b.n['blue-freeze'] = 1;
    expect(lv.options(b).map((u) => u.id)).toContain('blue-burst');
    for (const d of lv.ds) for (const u of lv.options(d)) if (u.only) expect(u.only).toBe(d.id);
  });

  it('카드 값: 기어스 포탑 4대 · 쌍포, 오로라 넓은 띠, 아케인 5번째 갈래 2배, 크로노 초읽기', () => {
    const lv = mkLv(['gears', 'aurora', 'arcane']);
    const [g, au, ar] = lv.ds;
    g.n['gears-turret'] = 2; g.n['gears-twin'] = 1; lv.apply(g);
    const gL = (g.ba as unknown as { override: BasicLevel }).override;
    expect(gL.turret!.max).toBe(4);
    expect(gL.shots).toBe(2);
    expect(gL.turret!.boom).toBeCloseTo(1.3);
    au.n['aurora-sweep'] = 1; lv.apply(au);
    expect((au.ba as unknown as { override: BasicLevel }).override.band).toMatchObject({ every: 4000, coef: 1.0 });
    ar.n['arcane-split'] = 1; ar.n['arcane-flood'] = 1; lv.apply(ar);
    const aL = (ar.ba as unknown as { override: BasicLevel }).override;
    expect(aL.split).toMatchObject({ count: 3, coef: 0.4 });
    expect(aL.splitBoostEvery).toBe(5);
    const c = mkLv(['chrono', 'red', 'yellow']).ds[0];
    expect((c.ba as unknown as { traits: { focusBonus: number } }).traits.focusBonus).toBeUndefined(); // 12/24 시작 모양이 멈춘 초침으로 바뀌어 표식은 ② 초읽기에만
  });
});

// 기획 드래곤 개성 2-1절 ①: 고유 ① 보장(스위치, 기본 꺼짐)
describe('고유 ① 보장 스위치', () => {
  const mkRoll = (ids: DragonId[], seed: number) => {
    let x = seed;
    const rng = { frac: () => ((x = (x * 16807) % 2147483647) / 2147483647) };
    const lv = new LevelUps({ upgradeLevels: new Map(), defense: { opts: { stage: 1 } }, rng }, ids.map((id) => ({ id, ba: fakeBa(id) as never })));
    return lv;
  };
  it('기본은 켬(12/23), 드래곤별 고유 ① 표(레드 · 옐로 · 바하무트는 기존 카드)', async () => {
    const { CARD_RULES2, UNIQUE_ONE } = await import('../src/dev/defenseLevelUp');
    expect(CARD_RULES2.unique.on).toBe(true);
    expect(UNIQUE_ONE.red).toBe('red-blast');
    expect(UNIQUE_ONE.yellow).toBe('yellow-chain');
    expect(UNIQUE_ONE.bahamut).toBe('bahamut-breath');
    expect(UNIQUE_ONE.chrono).toBe('chrono-bomb');
    expect(UNIQUE_ONE.gears).toBe('gears-turret');
  });
  it('켜면 첫 레벨업 3번 안에 가운데 드래곤 고유 ①이 꼭 나옴(시드 40개 × 여러 드래곤)', async () => {
    const { CARD_RULES2, UNIQUE_ONE } = await import('../src/dev/defenseLevelUp');
    const on0 = CARD_RULES2.unique.on;
    CARD_RULES2.unique.on = true;
    try {
      for (const main of ['red', 'green', 'gears', 'arcane', 'aurora', 'howl'] as DragonId[]) {
        for (let seed = 1; seed <= 40; seed++) {
          const lv = mkRoll([main, 'blue', 'stone'], seed);
          let seen = false;
          for (let i = 0; i < 3 && !seen; i++) {
            (lv as unknown as { reached: number }).reached = i + 2;
            seen = lv.roll().some((o) => o.kind === 'basic' && o.d.id === main && o.up.id === UNIQUE_ONE[main]);
          }
          expect(seen, `${main} seed ${seed}`).toBe(true);
        }
      }
    } finally {
      CARD_RULES2.unique.on = on0;
    }
  });
});

// 기획 드래곤 개성 2절: 두 번째 묶음 5장(새 코드)
describe('고유 강화 두 번째 묶음', () => {
  const L = (d: { ba: unknown }) => (d.ba as { override: BasicLevel }).override;
  const tr = (d: { ba: unknown }) => (d.ba as { traits: Record<string, unknown> }).traits;
  it('화이트 성광 · 블룸 뿌리 감옥 · 미러 증폭 거울', () => {
    const lv = mkLv(['white', 'bloom', 'mirror']);
    const [w, b, m] = lv.ds;
    w.n['white-glow'] = 1; lv.apply(w);
    expect(tr(w).wallHeal).toEqual({ chance: 0.04, pct: 0.005 });
    b.n['bloom-jail'] = 1; lv.apply(b);
    expect(L(b).root).toBe(1500);
    expect(L(b).rootElite).toBe(500);
    expect(L(b).coef).toBeCloseTo(0.72);
    expect(tr(b).rootedAdd).toBeCloseTo(0.1);
    m.n['mirror-amp'] = 1; lv.apply(m);
    expect(L(m).bounceFalloff).toBe(0);
    expect(L(m).bounceGrow).toBeCloseTo(0.12);
  });
  it('크로노 시계 폭탄 · 보이드 사건의 지평선(시작 폭발에도, ① 폭발에도 당기기)', () => {
    const lv = mkLv(['chrono', 'void', 'red']);
    const [c, v] = lv.ds;
    c.n['chrono-bomb'] = 1; lv.apply(c);
    expect(L(c).timeBomb).toMatchObject({ every: 3, delay: 800, coef: 1.4 });
    v.n['void-horizon'] = 1; lv.apply(v);
    expect(L(v).explosion!.pull).toBe(260);
    expect(L(v).explodeEvery).toBe(4); // 시작 모양 폭발
    v.n['void-blast'] = 1; lv.apply(v);
    expect(L(v).explodeEvery).toBe(3);
    expect(L(v).explosion!.pull).toBe(260);
  });
});

// 관리자팀 12/23: 블랙 ② 처형 +10%가 실제 피해에 붙는지(카드가 바꾼 traits를 장면이 안 읽던 문제)
describe('블랙 ② 파편 처형이 실제 피해에 붙음', () => {
  it('고르기 전 · 후: 체력 30% 이하 적만 피해 배율이 (1 + 0.2 + 0.1) ÷ (1 + 0.2)로 늘어남', async () => {
    const { BasicAttack } = await import('../src/systems/BasicAttack');
    const lv = mkLv(['black', 'red', 'yellow']);
    const d = lv.ds[0];
    const ba = d.ba as unknown as { traits: Record<string, number> };
    // 블랙 특성 처형 20%(별 등급 배율 1)를 가진 판 시작 traits
    d.baseTraits = { ...d.baseTraits, executeBonus: 0.2 };
    lv.apply(d);
    const hits: number[] = [];
    const host = { hit: (_e: unknown, s: { coef: number }) => void hits.push(s.coef) };
    const low = { hp: 20, maxHp: 100 };
    const high = { hp: 80, maxHp: 100 };
    const hitE = (BasicAttack.prototype as unknown as { hitE: (e: unknown, s: unknown) => void }).hitE;
    const fire = () => {
      hitE.call({ traits: ba.traits, h: host }, low, { source: 'basic', coef: 1 });
      hitE.call({ traits: ba.traits, h: host }, high, { source: 'basic', coef: 1 });
      hitE.call({ traits: ba.traits, h: host }, low, { source: 'basic', coef: 1, flat: 50 });
      hitE.call({ traits: ba.traits, h: host }, low, { source: 'skill', coef: 1 });
    };
    fire();
    expect(hits).toEqual([1, 1, 1, 1]); // 고르기 전: 카드 몫 없음(특성 20%는 장면이 더함)
    hits.length = 0;
    d.n['black-shards'] = 1;
    lv.apply(d);
    expect(ba.traits.executeBonus).toBe(0.2); // 장면이 읽는 특성 값은 그대로
    fire();
    expect(hits[0]).toBeCloseTo(1.3 / 1.2); // 체력 30% 이하: 특성과 합쳐 30%
    expect(hits.slice(1)).toEqual([1, 1, 1]); // 체력 높은 적 · 고정 피해 · 기본 공격 아닌 피해는 그대로
  });
});
