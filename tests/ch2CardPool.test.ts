import { describe, expect, it, vi } from 'vitest';

// 관리자팀 12/24 출시 막힘: 챕터 2 레벨업 창이 열 때마다 Text를 새로 만들던 것 → 글자 모음으로 다시 씀
type Obj = Record<string, unknown> & { parentContainer?: Obj | null; dead?: boolean; kids?: Obj[] };
function chain(base: Obj): Obj {
  // Phaser처럼 설정 함수는 자기 자신을 돌려줌
  const p: Obj = new Proxy(base, {
    get(t, k) {
      if (k in t) return t[k as string];
      if (k === "then") return undefined;
      if (k === "width" || k === "height") return 100;
      return () => p;
    },
  }) as Obj;
  return p;
}
const made = { text: 0 };
function fakeText(str: string): Obj {
  const o: Obj = {
    text: str, width: 60, height: 24, scene: {}, parentContainer: null,
    style: { fontStyle: 'bold', fontFamily: 'sans' },
    context: { font: '', measureText: (x: string) => ({ width: x.length * 10 }) },
  };
  const p = chain(o);
  o.setText = (v: string) => ((o.text = v), (o.height = 24 * v.split('\n').length), p);
  o.destroy = () => ((o.dead = true), (o.scene = undefined), p);
  return p;
}
function fakeContainer(kids: Obj[] = []): Obj {
  const o: Obj = { kids: [] };
  const p = chain(o);
  o.add = (c: Obj | Obj[]) => {
    for (const k of [c].flat()) if (k && typeof k === 'object') ((k.parentContainer = p), o.kids!.push(k));
    return p;
  };
  o.remove = (c: Obj) => ((o.kids = o.kids!.filter((k) => k !== c)), (c.parentContainer = null), p);
  o.destroy = () => {
    for (const k of o.kids!) (k.destroy as () => void)?.(); // Phaser처럼 안의 것도 지움
    o.kids = [];
    return p;
  };
  o.add(kids);
  return p;
}
vi.mock('phaser', () => ({ default: { BlendModes: { ADD: 1 }, Math: { Distance: { Between: () => 0 } } } }));
vi.mock('../src/ui/kit', () => ({
  text: (_s: unknown, _x: number, _y: number, str: string) => (made.text++, fakeText(str)),
  ribbon: () => fakeContainer(),
  badge: () => fakeContainer(),
  button: () => ({ root: fakeContainer() }),
}));
vi.mock('../src/ui/kit2', () => ({ plate: () => fakeContainer() }));
import { DRAGONS, NO_TRAITS, type BasicLevel, type DragonId } from '../src/data/dragons';
import { LevelUps } from '../src/dev/defenseLevelUp';

function fakeBa(id: DragonId) {
  const spec = DRAGONS[id].basic as { levels: BasicLevel[]; range: number; life: number };
  const o: Record<string, unknown> = { spec: { ...spec }, traits: { ...NO_TRAITS }, override: null };
  Object.defineProperty(o, 'L', { get: () => o.override ?? spec.levels[0] });
  return o;
}
function fakeScene() {
  let x = 7;
  return {
    add: { text: () => fakeText(''), rectangle: () => chain({}), graphics: () => chain({}), image: () => chain({}), circle: () => chain({}), container: (_x: number, _y: number, k: Obj[]) => fakeContainer(k) },
    scale: { height: 1280 }, physics: { pause() {}, resume() {} }, time: { paused: false }, textures: { exists: () => false }, tweens: { add() {} },
    player: {}, upgradeLevels: new Map(), stats: { maxHp: 100 }, hp: 100, choiceQueue: [] as string[], openNext() {}, defense: { opts: { stage: 1 } }, mode: 'play',
    rng: { frac: () => ((x = (x * 16807) % 2147483647) / 2147483647) },
  };
}

describe('챕터 2 레벨업 창 글자 모음', () => {
  it('창을 30번 여닫아도 글자 수가 늘지 않고, 상자를 지워도 모음 글자는 남음', () => {
    const s = fakeScene();
    const lv = new LevelUps(s, (['red', 'yellow', 'blue'] as DragonId[]).map((id) => ({ id, ba: fakeBa(id) as never })));
    const warm = lv.texts.size();
    expect(warm).toBeGreaterThan(20); // 전투 시작 전에 미리 만듦
    const sizes: number[] = [];
    for (let i = 0; i < 30; i++) {
      lv.open(2 + i);
      expect(s.mode).toBe('choose');
      if (i % 3 === 0) lv.freeReroll(); // 새로고침도 같은 글자를 다시 씀
      lv.pick(0);
      sizes.push(lv.texts.size());
    }
    // 창 하나에 필요한 만큼만(처음 몇 번에 드문 모양이 한두 개 늘 수 있음), 뒤 20번은 그대로
    expect(sizes[29]).toBe(sizes[9]);
    expect(sizes[29]).toBeLessThanOrEqual(warm + 8);
    expect(made.text).toBe(lv.texts.size() + 1); // 모음 밖에서 만든 글자는 잴 글자 하나뿐(리본 · 단추는 kit 그대로)
    lv.destroy();
    expect(lv.texts.size()).toBe(0); // 판이 끝나면 지움
  });
});
