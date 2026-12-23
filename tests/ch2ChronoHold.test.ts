import { afterEach, describe, expect, it, vi } from 'vitest';

// 기획 드래곤 개성 8-4절 안 A(관리자팀 12/24): 챕터 2 크로노 시작 모양 "멈춘 초침"
vi.mock('phaser', () => {
  const Between = (a: number, b: number, c: number, d: number) => Math.atan2(d - b, c - a);
  const Wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
  return {
    default: {
      BlendModes: { ADD: 1 },
      Math: { Angle: { Between, Wrap, RotateTo: (_a: number, b: number) => b }, Distance: { Between: (a: number, b: number, c: number, d: number) => Math.hypot(c - a, d - b) } },
    },
  };
});
vi.mock('../src/ui/kit', () => ({ ribbon: () => null, text: () => null, badge: () => null, button: () => null }));
vi.mock('../src/ui/kit2', () => ({ plate: () => null }));
import { BasicAttack, HOLD_GAP } from '../src/systems/BasicAttack';
import { DRAGONS, NO_TRAITS, type BasicLevel, type BasicSpec, type DragonId } from '../src/data/dragons';
import { applyLegendStart, LEGEND_START } from '../src/dev/defenseLegend';
import { LevelUps } from '../src/dev/defenseLevelUp';
import { M } from '../src/data/stats';

type Img = { x: number; y: number; rotation: number; active: boolean; setPosition(x: number, y: number): Img; setRotation(r: number): Img; destroy(): void } & Record<string, unknown>;
function img(x: number, y: number): Img {
  const o = { x, y, rotation: 0, active: true, scale: 1 } as Img;
  const self = () => o;
  Object.assign(o, {
    setPosition: (a: number, b: number) => ((o.x = a), (o.y = b), o),
    setRotation: (r: number) => ((o.rotation = r), o),
    setDepth: self, setScale: self, setTint: self, setAlpha: self, setOrigin: self, setDisplaySize: self, setBlendMode: self, setTexture: self,
    destroy: () => void (o.active = false),
  });
  return o;
}
type E = { uid: number; x: number; y: number; active: boolean; rank: string; hp: number; maxHp: number; def: { radius: number } };
const STYLE = { bullet: () => undefined, impact: () => undefined, melee: () => undefined, pulse: () => undefined };
const foe = (uid: number, x: number, y: number, rank = 'normal'): E => ({ uid, x, y, active: true, rank, hp: 1e9, maxHp: 1e9, def: { radius: 12 } });

function setup(L: BasicLevel, enemies: E[], traits = NO_TRAITS) {
  const hits: { uid: number; tag?: string; coef: number }[] = [];
  const fires: number[] = [];
  const imgs: Img[] = [];
  const host = {
    player: { x: 0, y: 0 },
    enemies: () => enemies,
    level: () => 1,
    stats: { attack: 100, areaMult: 1 },
    scene: { add: { image: (x: number, y: number) => { const i = img(x, y); imgs.push(i); return i; } }, tweens: { add: () => undefined } },
    hit: (e: E, s: { tag?: string; coef: number }) => void hits.push({ uid: e.uid, tag: s.tag, coef: s.coef }),
    onFire: (a: number) => void fires.push(a),
  };
  const ba = new BasicAttack(host as never, DRAGONS.chrono.basic as BasicSpec, { ...traits });
  ba.override = L;
  const bullets = () => (ba as unknown as { bullets: { img: Img; hold?: { left: number }; tag: string; coef: number; pierceLeft: number }[] }).bullets;
  return { ba, host, hits, fires, imgs, bullets };
}
const chronoL = () => {
  const L = JSON.parse(JSON.stringify((DRAGONS.chrono.basic as { levels: BasicLevel[] }).levels[0])) as BasicLevel;
  applyLegendStart('chrono' as DragonId, L, {});
  return L;
};
// 첫 묶음은 바로(타이머 0), 그다음은 공격 주기마다. 화살은 950px/초라 멀리 둔 적에는 주기 안에 안 닿음
const fireVolleys = (t: ReturnType<typeof setup>, n: number, L: BasicLevel) => {
  for (let i = 0; i < n; i++) t.ba.update(i === 0 ? 1 : L.interval);
};

describe('크로노 멈춘 초침(챕터 2 시작 모양)', () => {
  let style: typeof BasicAttack.style = null;
  afterEach(() => {
    BasicAttack.style = style;
  });

  it('값은 LEGEND_START 한 곳: 4번째 · 3발 · 55% · 관통 2 · 0.6초 · 앞 2m, 예전 시계 표식(엘리트 +4%)은 빠짐', () => {
    expect(LEGEND_START.chrono.hold).toEqual({ every: 4, shots: 3, coef: 0.55, pierce: 2, ms: 600, dist: 2 * M });
    const traits: Record<string, unknown> = {};
    const L = JSON.parse(JSON.stringify((DRAGONS.chrono.basic as { levels: BasicLevel[] }).levels[0])) as BasicLevel;
    expect(applyLegendStart('chrono', L, traits)).toBe(true);
    expect(L.hold).toEqual(LEGEND_START.chrono.hold);
    expect(traits).toEqual({}); // focusBonus · focusRanked 없음
    expect((DRAGONS.chrono.basic as { levels: BasicLevel[] }).levels[0].hold).toBeUndefined(); // 챕터 1 크로노 그대로
  });

  it('1~3번째는 그대로 2발, 4번째는 3발이 드래곤 앞 2m에 0.6초 멈춤(그동안 앞에 있는 적도 안 맞음) → 한꺼번에 날아가 꿰뚫음', () => {
    const L = chronoL();
    const far = [foe(1, 0, -560), foe(2, 0, -600), foe(3, 0, -640)]; // 사거리 안 한 줄
    const t = setup(L, far);
    const holdFx = vi.fn();
    BasicAttack.style = { ...STYLE, hold: () => holdFx } as never;
    fireVolleys(t, 3, L);
    expect(t.fires.length).toBe(3);
    expect(t.bullets().every((b) => !b.hold)).toBe(true);
    const before = t.bullets().length;
    t.ba.update(L.interval); // 4번째
    const held = t.bullets().filter((b) => b.hold);
    expect(held.length).toBe(3);
    expect(t.bullets().length - before).toBeLessThanOrEqual(3);
    expect(t.fires.length).toBe(3); // 발사 소리 · 반동은 날아갈 때
    for (const b of held) {
      expect(Math.hypot(b.img.x, b.img.y)).toBeGreaterThan(1.9 * M);
      expect(Math.hypot(b.img.x, b.img.y)).toBeLessThan(2.3 * M);
      expect(b.tag).toBe('basic-hold');
      expect(b.coef).toBeCloseTo(0.55);
      expect(b.pierceLeft).toBe(2);
    }
    // 세 발이 따로 보이게: 이웃 화살 사이 HOLD_GAP(52px) — 12/24 관리자팀 "2발처럼 보임"
    const xs = held.map((b) => b.img.x).sort((a, b) => a - b);
    for (let i = 1; i < xs.length; i++) expect(xs[i] - xs[i - 1]).toBeCloseTo(HOLD_GAP, 0);
    expect(Math.abs(held[0].img.x)).toBeLessThan(1); // 첫 화살은 가운데(시계 폭탄 담당)
    // 멈춘 자리 바로 앞에 적이 와도 멈춘 동안은 안 맞음
    far.push(foe(9, 0, -2 * M - 4));
    const hold0 = t.hits.filter((h) => h.tag === 'basic-hold').length;
    t.ba.update(300);
    expect(t.hits.filter((h) => h.tag === 'basic-hold').length).toBe(hold0);
    expect(held.every((b) => b.hold && b.hold.left === 300)).toBe(true);
    far.pop();
    t.ba.update(300); // 풀림
    expect(held.every((b) => !b.hold)).toBe(true);
    expect(holdFx).toHaveBeenCalledTimes(1);
    expect(t.fires.length).toBe(4); // 묶음당 한 번
    for (let i = 0; i < 40; i++) t.ba.update(16);
    const h = t.hits.filter((x) => x.tag === 'basic-hold');
    // 3발 × (처음 + 관통 2) = 한 줄 적 3마리를 모두 꿰뚫음
    expect(new Set(h.map((x) => x.uid))).toEqual(new Set([1, 2, 3]));
    expect(h.length).toBe(9);
  });

  it('일시정지 · 레벨업 창: update가 안 불리면 남은 멈춤 시간이 그대로 → 다시 이어서 0.6초를 채운 뒤 날아감', () => {
    const L = chronoL();
    const t = setup(L, [foe(1, 0, -600)]);
    fireVolleys(t, 4, L);
    const held = t.bullets().filter((b) => b.hold);
    t.ba.update(200);
    // (창이 떠 있는 동안 장면은 update를 부르지 않음)
    expect(held.every((b) => b.hold!.left === 400 && b.img.active)).toBe(true);
    t.ba.update(399);
    expect(held.every((b) => b.hold && b.img.active)).toBe(true);
    t.ba.update(2);
    expect(held.every((b) => !b.hold && b.img.active)).toBe(true);
  });

  it('멈춘 동안 드래곤 자리가 바뀌면 화살이 드래곤을 따라가고, 남거나 사라지지 않음', () => {
    const L = chronoL();
    const t = setup(L, [foe(1, 0, -600)]);
    fireVolleys(t, 4, L);
    const held = t.bullets().filter((b) => b.hold);
    const rel = held.map((b) => [b.img.x - t.host.player.x, b.img.y - t.host.player.y]);
    t.host.player.x = 180; // 옆 칸으로
    t.ba.update(100);
    held.forEach((b, i) => {
      expect(b.img.active).toBe(true);
      expect(b.img.x - 180).toBeCloseTo(rel[i][0]);
      expect(b.img.y).toBeCloseTo(rel[i][1]);
    });
    t.ba.update(500);
    expect(held.every((b) => !b.hold && b.img.active)).toBe(true);
    expect(t.bullets()).toEqual(expect.arrayContaining(held));
  });

  it('멈춘 동안 판이 끝나면(destroy) 화살 · 멈춤 연출이 모두 지워짐', () => {
    const L = chronoL();
    const t = setup(L, [foe(1, 0, -600)]);
    const off = vi.fn();
    BasicAttack.style = { ...STYLE, hold: () => off } as never;
    fireVolleys(t, 4, L);
    const held = t.bullets().filter((b) => b.hold);
    expect(held.length).toBe(3);
    t.ba.destroy();
    expect(held.every((b) => !b.img.active)).toBe(true);
    expect(off).toHaveBeenCalledTimes(1);
  });

  it('겨눈 적이 멈춘 동안 쓰러지면 사거리 안 가장 가까운 적으로, 아무도 없으면 처음 방향으로 날아감', () => {
    const L = chronoL();
    const a = foe(1, 0, -600);
    const t = setup(L, [a]);
    fireVolleys(t, 4, L);
    const held = t.bullets().filter((b) => b.hold);
    a.active = false;
    t.ba.update(600);
    expect(held.every((b) => !b.hold && b.img.active)).toBe(true);
    const y0 = held[0].img.y;
    t.ba.update(16);
    expect(held[0].img.y).toBeLessThan(y0); // 계속 위로(처음 방향)
  });

  it('고유 ① 시계 폭탄(3번째)과 주기가 달라서 따로 돌고, 12번째에는 멈춘 묶음 첫 화살이 폭탄도 박음', () => {
    const lv = new LevelUps({ upgradeLevels: new Map(), defense: { opts: { stage: 1 } } }, [{ id: 'chrono', ba: { spec: DRAGONS.chrono.basic, traits: { ...NO_TRAITS }, override: null, get L() { return (this as { override: BasicLevel | null }).override ?? (DRAGONS.chrono.basic as { levels: BasicLevel[] }).levels[0]; } } as never }]);
    const d = lv.ds[0];
    d.n['chrono-bomb'] = 1;
    lv.apply(d);
    const L = (d.ba as unknown as { override: BasicLevel }).override;
    expect(L.hold).toEqual(LEGEND_START.chrono.hold); // 고유 카드를 골라도 시작 모양은 그대로
    expect(L.timeBomb?.every).toBe(3);
    const t = setup(L, [foe(1, 0, -120)]);
    const ba = t.ba as unknown as { volleyCount: number; plantBomb: (e: unknown) => void };
    const pb = ba.plantBomb.bind(ba);
    let bombs = 0;
    ba.plantBomb = (e) => ((bombs++), pb(e));
    const seen = new Set<unknown>();
    const heldAt: number[] = [];
    // 16ms씩 진짜 프레임처럼: 12번째 묶음이 날아가 맞을 때까지
    for (let f = 0; f < 800 && !(ba.volleyCount >= 12 && t.bullets().every((x) => !x.hold) && bombs >= 4); f++) {
      t.ba.update(16);
      for (const x of t.bullets()) if (x.hold && !seen.has(x)) { seen.add(x); if (!heldAt.includes(ba.volleyCount)) heldAt.push(ba.volleyCount); }
      if (ba.volleyCount > 12) break;
    }
    expect(heldAt.filter((v) => v <= 12)).toEqual([4, 8, 12]);
    expect(bombs).toBeGreaterThanOrEqual(4); // 3 · 6 · 9 · 12번째(12번째는 멈춘 묶음 첫 화살)
  });

  it('고유 ② 초읽기를 고르면 엘리트 · 보스 표식이 그때 생기고(일반 적은 그대로), 멈춘 초침도 그대로 3발', () => {
    const fakeBa = { spec: DRAGONS.chrono.basic, traits: { ...NO_TRAITS }, override: null as BasicLevel | null, get L() { return this.override ?? (DRAGONS.chrono.basic as { levels: BasicLevel[] }).levels[0]; } };
    const lv = new LevelUps({ upgradeLevels: new Map(), defense: { opts: { stage: 1 } } }, [{ id: 'chrono', ba: fakeBa as never }]);
    const d = lv.ds[0];
    lv.apply(d);
    expect((fakeBa.traits as Record<string, unknown>).focusBonus ?? 0).toBe(0); // 고르기 전: 표식 없음
    d.n['chrono-count'] = 1;
    lv.apply(d);
    const tr = fakeBa.traits as Record<string, unknown>;
    expect(tr.focusRanked).toBe(true);
    expect(tr.focusBonus).toBeGreaterThan(0);
    const L = fakeBa.override!;
    expect(L.shots).toBe(3);
    expect(L.hold).toEqual(LEGEND_START.chrono.hold);
    // 실제 피해: 일반 적은 초읽기 배율 없음, 엘리트는 연속으로 맞히면 커짐
    const marks: number[] = [];
    BasicAttack.style = { ...STYLE, mark: (_e: unknown, s: number) => void marks.push(s) } as never;
    const t = setup(L, [foe(1, 0, -100, 'elite')], tr as never);
    for (let f = 0; f < 300; f++) t.ba.update(16);
    expect(marks.length).toBeGreaterThan(0);
    expect(Math.max(...marks)).toBeGreaterThan(0); // 계속 맞히면 중첩이 오름
    // 일반 적만 있으면 표식 없음
    marks.length = 0;
    const t2 = setup(L, [foe(2, 0, -100)], tr as never);
    for (let f = 0; f < 300; f++) t2.ba.update(16);
    expect(marks.length).toBe(0);
  });
});
