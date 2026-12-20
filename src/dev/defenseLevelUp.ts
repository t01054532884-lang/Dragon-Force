/**
 * 챕터 2 디펜스 시험 맵 — 레벨업 카드 = 세 마리 기본 공격 강화(요청서 3-6 [변경 4]).
 * - 카드 3장: 되도록 세 마리에게 한 장씩, 처음 레벨업 3번 안에 세 마리 모두. 비중 기본 공격 75 · 공용 패시브 25 · 공용 액티브 0
 * - 시작: 각 드래곤 기본 공격 Lv.1 + 영구 성장(applyPerm) 그대로 → 아래 강화를 쌓아 BasicAttack.override로 넣음
 * - 강화 정의는 이 파일 표 한 곳(공용 6종 + 고유: 레드·옐로·바하무트)
 * 챕터 1 레벨업(rollOffer·showCards)은 건드리지 않음 — GameScene.openChoice가 디펜스일 때만 여기로 넘김.
 */
import Phaser from 'phaser';
import { DRAGONS, type BasicLevel, type BasicSpec, type DragonId } from '../data/dragons';
import { RED_BASIC } from '../data/basicAttack';
import { PALETTE } from '../fx/BattleFx';
import { M } from '../data/stats';
import { UPGRADES, type Upgrade } from '../data/upgrades';
import type { BasicAttack } from '../systems/BasicAttack';
import { ribbon, text as ktext, badge, button as kitButton } from '../ui/kit';
import { RerollCounter, rerollFree, rerollFresh, rerollRequest, rerollTrack } from '../systems/skillReroll';
import { plate } from '../ui/kit2';
import { COLOR, TYPE } from '../ui/theme';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;

/** 대표님 확인 중이던 값(12/18 확정) — 상수 하나씩 */
export const LEVEL_RULES = {
  /** 14-10: 기본 공격 사거리가 이보다 짧으면 디펜스에서 × shortReachMult */
  shortReach: 5 * M,
  shortReachMult: 1.5,
  /** 14-12 짧은 사거리 2단계: 사거리 안 엘리트·보스 먼저 + 그들에게 기본 공격 피해 ×1.3 */
  shortReachRankedMult: 1.3,
  /** 챕터 2에서 레벨업 카드로 안 나오는 공용 패시브(액티브 스킬이 없어 효과 없음, 제작자 12/20) */
  noPassives: ['amp', 'clock'] as string[],
  /** 종류 비중: 기본 공격 강화 · 공용 패시브 · 공용 액티브(디펜스에서 뺌) */
  weights: { basic: 75, passive: 25, active: 0 },
  /** 발사 수 상한(Q25: 7, 5로 바꿀 수 있게) */
  shotCap: 7,
  /** 처음 이 횟수 안에 세 마리 모두 한 번씩 */
  everyoneWithin: 3,
};

/** 디펜스에서만 바뀌는 공용 패시브(요청서 10절 5, 12/20): 이름·설명·효과를 디펜스 쪽으로 */
export const DEFENSE_PASSIVES: Record<string, { name: string; text: string; key: 'wall' | 'scale' | 'giant' }> = {
  heart: { name: '용의 성벽', text: '방어선 최대 5% 증가', key: 'wall' },
  scale: { name: '비늘 방벽', text: '방어선이 받는 피해 4% 감소', key: 'scale' },
  wings: { name: '거인 사냥', text: '엘리트와 보스에게 주는 피해 10% 증가', key: 'giant' },
};

/** 공격 모양(엔진이 쓰는 값으로 판별) */
export type Shape = 'bullet' | 'returning' | 'seed' | 'turret' | 'plant' | 'pulse' | 'melee';
export function shapeOf(L: BasicLevel): Shape {
  if (L.turret) return 'turret';
  if (L.plant) return 'plant';
  if (L.pulse) return 'pulse';
  if (L.melee) return 'melee';
  if (L.seed) return 'seed';
  if (L.returning) return 'returning';
  return 'bullet';
}

export type UpId = 'shots' | 'interval' | 'range' | 'pierce' | 'split' | 'damage' | 'boom' | 'strike' | 'chainBoom' | 'red-burn' | 'red-blast' | 'yellow-chain' | 'yellow-shock' | 'bahamut-breath' | 'bahamut-focus';

export interface UpDef {
  id: UpId;
  /** 고유 강화면 그 드래곤만 */
  only?: DragonId;
  name: string;
  short: string;
  max: number;
  /** 이 모양에서는 안 맞는 강화(카드로 안 나옴) */
  skip?: Shape[];
  /** 모양별 뜻(대응표·카드 설명) */
  per?: Partial<Record<Shape, string>>;
}

/**
 * 강화 표(요청서 3-6). 공용 6종의 "엔진 값"은 apply()에서 바꾸는 BasicLevel·BasicSpec 필드.
 * per = 모양이 다른 공격에서 그 강화가 무엇이 되는지(대응표).
 */
export const UPS: UpDef[] = [
  { id: 'shots', name: '발사 개수', short: '+1발', max: 3, per: { turret: '포탑 +1대', plant: '식물 +1개', pulse: '고리 +1겹', melee: '베기 폭 +25%', seed: '씨앗 +1개' } },
  { id: 'interval', name: '공격 속도', short: '공격 주기 15% 감소', max: 4, per: { turret: '설치 주기와 포탑 발사 주기 15% 감소', plant: '식물 발사 주기 15% 감소' } },
  { id: 'range', name: '사거리', short: '사거리 20% 증가', max: 3, per: { melee: '브레스·베기 길이 20% 증가', pulse: '고리 반지름 20% 증가', turret: '포탑 사거리 20% 증가', plant: '식물 사거리 20% 증가' } },
  { id: 'pierce', name: '관통', short: '+1마리 관통', max: 3, skip: ['melee', 'pulse', 'seed'] },
  { id: 'split', name: '분열', short: '맞힌 자리에서 작은 탄', max: 3, skip: ['melee', 'pulse', 'seed'] },
  { id: 'damage', name: '피해', short: '피해 20% 증가', max: 5 },
  // 전투 개선 P0-5(관리자팀 12/21): 공격 모양이 눈에 보이게 바뀌는 카드
  { id: 'boom', name: '폭발 탄환', short: '탄이 터져요', max: 2, skip: ['melee', 'pulse'] },
  { id: 'strike', name: '강화 기본기', short: '강화 공격이 더 자주', max: 1 },
  { id: 'chainBoom', name: '연쇄 폭발', short: '쓰러진 적이 폭발', max: 2 },
  { id: 'red-burn', only: 'red', name: '화상', short: '맞은 적 화상', max: 1 },
  { id: 'red-blast', only: 'red', name: '지옥 화염탄', short: '5번째마다 폭발', max: 2 },
  { id: 'yellow-chain', only: 'yellow', name: '연쇄', short: '+1번 튐', max: 3 },
  { id: 'yellow-shock', only: 'yellow', name: '감전', short: '맞은 적 피해 증가', max: 2 },
  { id: 'bahamut-breath', only: 'bahamut', name: '브레스 길이', short: '길이 25% 증가', max: 2 },
  { id: 'bahamut-focus', only: 'bahamut', name: '연속 적중', short: '같은 적 연속 피해', max: 3 },
];

/** 카드에 보일 설명(이번에 고르면 몇 번째인지) */
function describe(u: UpDef, shape: Shape, next: number): string {
  if (u.id === 'shots' && (shape === 'bullet' || shape === 'returning')) return '한 번에 1발 더 쏴요';
  if (u.per?.[shape]) return u.per[shape]!;
  switch (u.id) {
    case 'interval': return '공격 주기가 15% 짧아져요';
    case 'range': return '사거리가 20% 늘어요';
    case 'pierce': return '탄이 적을 1마리 더 뚫어요';
    case 'split': return next === 1 ? '맞힌 자리에서 작은 탄 2발이 퍼져요' : '퍼지는 작은 탄이 1발 늘어요';
    case 'damage': return '기본 공격 피해가 20% 늘어요';
    case 'boom': return next === 1 ? '3번째 공격마다 탄이 크게 터져요' : '2번째 공격마다 더 크게 터져요';
    case 'strike': return '고유 강화 공격이 2번째마다 나와요';
    case 'chainBoom': return next === 1 ? '이 드래곤이 쓰러뜨린 적이 폭발해요' : '연쇄 폭발이 더 세져요';
    case 'red-burn': return '맞은 적이 3초 동안 불타요';
    case 'red-blast': return next === 1 ? '5번째 공격마다 크게 폭발해요' : '폭발이 4번째 공격마다 나와요';
    case 'yellow-chain': return '번개가 근처 적에게 1번 더 튀어요';
    case 'yellow-shock': return next === 1 ? '맞은 적이 2초 동안 피해를 10% 더 받아요' : '감전 피해 증가가 20%가 돼요';
    case 'bahamut-breath': return '브레스가 25% 더 길게 나가요';
    case 'bahamut-focus': return '같은 적을 계속 맞히면 피해가 5%씩 더 커져요';
  }
  return u.short;
}

/** 한 드래곤의 강화 상태 */
export interface DragonUp {
  id: DragonId;
  name: string;
  ba: BasicAttack;
  base: BasicLevel;
  baseSpec: BasicSpec;
  baseTraits: Any;
  shape: Shape;
  n: Partial<Record<UpId, number>>;
}

export type Offer = { kind: 'basic'; d: DragonUp; up: UpDef } | { kind: 'passive'; u: Upgrade };

const clone = <T>(o: T): T => JSON.parse(JSON.stringify(o));

export class LevelUps {
  readonly ds: DragonUp[];
  offers = 0;
  seen = new Set<DragonId>();
  /** 고른 기록(로그) */
  readonly log: { lv: number; offer: string[]; pick: string }[] = [];
  private layer: Phaser.GameObjects.GameObject[] = [];
  current: Offer[] | null = null;
  private reached = 0;
  /** 광고 보고 새로고침(챕터 1·2 공통 규칙 systems/skillReroll) */
  readonly reroll = new RerollCounter();
  private rerollBusy = false;
  /** 새로고침 기록(로그) */
  readonly rerollLog: { lv: number; before: string[]; after: string[] }[] = [];

  constructor(private s: Any, list: { id: DragonId; ba: BasicAttack }[]) {
    this.ds = list.map(({ id, ba }) => {
      const b = ba as Any;
      // 지금 기본 공격 Lv.1 + 영구 성장 = 시작값. spec은 판마다 복사해서 고침(DRAGONS 원본은 그대로)
      const base = clone(b.L) as BasicLevel;
      const baseSpec = { ...ba.spec, levels: ba.spec.levels };
      // 14-10 짧은 사거리 규칙: 기본 공격 사거리가 5m 미만이면 디펜스에서 ×1.5(크림슨 3.6 → 5.4m, 하울 3.8 → 5.7m)
      if (baseSpec.range < LEVEL_RULES.shortReach) {
        baseSpec.range *= LEVEL_RULES.shortReachMult;
        baseSpec.life *= LEVEL_RULES.shortReachMult;
        if (base.melee) base.melee = { ...base.melee, range: base.melee.range * LEVEL_RULES.shortReachMult };
        if (base.pulse) base.pulse = { ...base.pulse, radius: base.pulse.radius * LEVEL_RULES.shortReachMult };
        b.override = base;
        b.preferRanked = true;
        b.rankedMult = LEVEL_RULES.shortReachRankedMult;
      }
      b.spec = { ...baseSpec };
      return { id, name: DRAGONS[id].short, ba, base, baseSpec, baseTraits: { ...b.traits }, shape: shapeOf(base), n: {} };
    });
  }

  /** 이 드래곤에게 줄 수 있는 강화(최대·모양·고유) */
  options(d: DragonUp): UpDef[] {
    return UPS.filter((u) => {
      if (u.only && u.only !== d.id) return false;
      if (u.skip?.includes(d.shape)) return false;
      if ((d.n[u.id] ?? 0) >= u.max) return false;
      if (u.id === 'shots' && (d.shape === 'bullet' || d.shape === 'returning' || d.shape === 'seed') && this.level(d).shots >= LEVEL_RULES.shotCap) return false;
      return true;
    });
  }

  /** 지금 쓰는 레벨 데이터 */
  level(d: DragonUp): BasicLevel {
    return ((d.ba as Any).override ?? d.base) as BasicLevel;
  }

  /** 쌓인 강화 → BasicAttack.override·spec·traits(처음 값에서 매번 다시 계산) */
  apply(d: DragonUp): void {
    const n = (k: UpId) => d.n[k] ?? 0;
    const L = clone(d.base) as BasicLevel;
    const spec = { ...d.baseSpec } as BasicSpec;
    const traits = { ...d.baseTraits };
    const sh = d.shape;
    // 발사 개수
    if (n('shots')) {
      if (L.turret) L.turret.max += n('shots');
      else if (L.plant) L.plant.count += n('shots');
      else if (L.pulse) L.pulse.layers += n('shots');
      else if (L.melee) L.melee.arc *= 1 + 0.25 * n('shots');
      else L.shots = Math.min(LEVEL_RULES.shotCap, L.shots + n('shots'));
    }
    // 공격 속도
    if (n('interval')) {
      const k = Math.pow(0.85, n('interval'));
      L.interval *= k;
      if (L.turret) L.turret.fire *= k;
      if (L.plant) L.plant.fire *= k;
    }
    // 사거리·길이
    const rk = Math.pow(1.2, n('range'));
    if (n('range')) {
      spec.range *= rk;
      spec.life *= rk;
      if (L.melee) L.melee.range *= rk;
      if (L.pulse) L.pulse.radius *= rk;
      if (L.turret) L.turret.range *= rk;
      if (L.plant) L.plant.range *= rk;
    }
    if (n('bahamut-breath') && L.melee) {
      const bk = Math.pow(1.25, n('bahamut-breath'));
      L.melee.range *= bk;
      spec.range *= bk; // 브레스를 쏠 대상 찾기도 같이
    }
    if (n('pierce')) L.pierce = (L.pierce ?? 0) + n('pierce');
    if (n('split')) {
      const had = L.split;
      L.split = had ? { ...had, count: had.count + n('split') } : { count: 1 + n('split'), coef: 0.4, homing: Math.PI };
    }
    if (n('damage')) L.levelMod *= Math.pow(1.2, n('damage'));
    // 고유
    if (n('red-burn')) L.burn = true;
    if (n('red-blast')) {
      L.explodeEvery = 6 - n('red-blast');
      L.explosion = { radius: RED_BASIC.explosion.radius, coef: RED_BASIC.explosion.coef, color: 0xff4500 };
    }
    if (n('boom')) {
      L.explodeEvery = Math.min(L.explodeEvery ?? 99, 4 - n('boom'));
      L.explosion = L.explosion ?? { radius: 55 * (1 + 0.3 * (n('boom') - 1)), coef: 0.5, color: PALETTE[d.id]?.[0] ?? 0xffffff };
    }
    if (n('chainBoom')) traits.chainBoom = n('chainBoom');
    if (n('yellow-chain')) L.chain = (L.chain ?? 0) + n('yellow-chain');
    if (n('yellow-shock')) L.shock = { mult: 1 + 0.1 * n('yellow-shock'), ms: 2000 };
    if (n('bahamut-focus')) traits.focusBonus = (traits.focusBonus ?? 0) + 0.05 * n('bahamut-focus');
    void sh;
    const b = d.ba as Any;
    b.override = L;
    b.spec = spec;
    b.traits = traits;
  }

  /** 레벨업 → 카드 3장 */
  roll(): Offer[] {
    const rnd = () => this.s.rng.frac() as number;
    const W = LEVEL_RULES.weights;
    this.offers++;
    const passives = UPGRADES.filter((u) => u.kind === 'passive' && !LEVEL_RULES.noPassives.includes(u.id) && (this.s.upgradeLevels.get(u.id) ?? 0) < u.maxLevel);
    const out: Offer[] = [];
    const usedD = new Set<DragonId>();
    const usedUp = new Set<string>();
    const basicFor = (d: DragonUp): Offer | null => {
      const ops = this.options(d).filter((u) => !usedUp.has(d.id + u.id));
      if (!ops.length) return null;
      const up = ops[Math.floor(rnd() * ops.length)];
      usedUp.add(d.id + up.id);
      return { kind: 'basic', d, up };
    };
    // 처음 3번 안에 아직 안 나온 드래곤은 꼭 한 장씩
    if (this.offers <= LEVEL_RULES.everyoneWithin) {
      for (const d of this.ds) {
        if (this.seen.has(d.id) || out.length >= 3) continue;
        const o = basicFor(d);
        if (o) {
          out.push(o);
          usedD.add(d.id);
        }
      }
    }
    let guard = 0;
    while (out.length < 3 && guard++ < 30) {
      const tot = W.basic + (passives.length ? W.passive : 0);
      const pickBasic = rnd() * tot < W.basic;
      if (pickBasic) {
        // 되도록 세 마리에게 한 장씩: 이번 카드에 아직 없는 드래곤부터
        const pool = this.ds.filter((d) => !usedD.has(d.id) && this.options(d).length);
        const d = pool.length ? pool[Math.floor(rnd() * pool.length)] : this.ds[Math.floor(rnd() * this.ds.length)];
        const o = basicFor(d);
        if (o) {
          out.push(o);
          usedD.add(d.id);
          continue;
        }
      }
      const ps = passives.filter((u) => !out.some((o) => o.kind === 'passive' && o.u === u));
      if (ps.length) out.push({ kind: 'passive', u: ps[Math.floor(rnd() * ps.length)] });
    }
    for (const o of out) if (o.kind === 'basic') this.seen.add(o.d.id);
    return out;
  }

  // ───────── 화면 ─────────
  open(reached: number): void {
    const s = this.s;
    this.reached = reached;
    this.current = this.roll();
    this.reroll.newScreen();
    s.mode = 'choose';
    s.physics.pause();
    s.time.paused = true;
    s.releaseStick?.();
    s.player.setVelocity?.(0, 0);
    this.draw();
  }

  /** roll을 다시 굴려도 화면 수·이미 본 드래곤이 늘지 않게(새로고침 후보 비교용) */
  private rollPure(): Offer[] {
    const offers = this.offers;
    const seen = new Set(this.seen);
    const r = this.roll();
    this.offers = offers;
    this.seen = seen;
    return r;
  }

  /** 광고 보고 새로고침: 끝까지 본 경우(또는 생략권)에만 새 카드 3장 */
  private doReroll(note: (t: string) => void): void {
    if (this.rerollBusy || !this.current || !this.reroll.canShow()) return;
    this.rerollBusy = true;
    void rerollRequest('ch2-levelup').then((r) => {
      this.rerollBusy = false;
      if (this.s.mode !== 'choose' || !this.current) return;
      if (r !== 'ok') return note(r === 'cancelled' ? '광고를 끝까지 봐야 새로고침돼요' : '지금 볼 수 있는 광고가 없어요. 잠시 뒤 다시 눌러 주세요');
      const before = this.current;
      this.current = rerollFresh(() => this.rollPure(), before, label);
      for (const o of this.current) if (o.kind === 'basic') this.seen.add(o.d.id);
      this.reroll.used();
      this.rerollLog.push({ lv: this.reached, before: before.map(label), after: this.current.map(label) });
      this.layer.forEach((x) => x.destroy());
      this.layer = [];
      this.draw();
    });
  }

  private draw(): void {
    const s = this.s;
    const offer = this.current!;
    const reached = this.reached;
    const D = 1200;
    const add = <T extends Phaser.GameObjects.GameObject>(o: T): T => {
      (o as Any).setScrollFactor?.(0);
      this.layer.push(o);
      return o;
    };
    const H = s.scale.height;
    add(s.add.rectangle(360, H / 2, 720, H, 0x10131f, 0.7).setDepth(D));
    add(ribbon(s, 360, 300, 420, `레벨 업! Lv.${reached}`, COLOR.ember, 78).setDepth(D + 1));
    // 광고 보고 새로고침(화면마다 1번, 광고 자리가 있는 빌드만)
    if (this.reroll.canShow()) {
      const free = rerollFree();
      const msg = add(ktext(s, 360, 1222, '', TYPE.tiny, COLOR.textSub, true, true).setOrigin(0.5).setDepth(D + 2));
      add(kitButton(s, 360, 1160, 420, 76, free ? '새로고침' : '▶ 광고 보고 새로고침', () => this.doReroll((t) => msg.setText(t)), { kind: 'secondary', size: TYPE.body }).root.setDepth(D + 2));
      rerollTrack('reroll_shown', { where: 'ch2-levelup' });
    }
    offer.forEach((o, i) => {
      const y = 500 + i * 214;
      const card = add(plate(s, 360, y, 640, 192, { r: 24, fill: o.kind === 'basic' ? 0x2b2442 : 0x1d3a42 }).setDepth(D + 1));
      if (o.kind === 'basic') {
        const key = `top-${o.d.id}`;
        // 어느 드래곤 것인지: 초상 + 이름
        if (s.textures.exists(key)) card.add(s.add.image(-240, -6, key).setDisplaySize(124, 124));
        card.add(ktext(s, -240, 70, o.d.name, 18, COLOR.gold, true, true).setOrigin(0.5));
        const next = (o.d.n[o.up.id] ?? 0) + 1;
        card.add(badge(s, -100, -58, o.up.only ? '고유 강화' : '기본 공격', o.up.only ? 0xb8860b : 0xff8a3d));
        card.add(ktext(s, -20, -58, `${next}/${o.up.max}`, TYPE.tiny, COLOR.textSub, true, true).setOrigin(0, 0.5));
        card.add(ktext(s, -140, -16, `${i + 1}. ${o.d.name} ${o.up.name}`, TYPE.heading, COLOR.text, true, true).setOrigin(0, 0.5));
        card.add(ktext(s, -140, 32, describe(o.up, o.d.shape, next), 20, COLOR.textSub, true, false, { wordWrap: { width: 450 } }).setOrigin(0, 0.5));
      } else {
        const key = `passive-${o.u.id}`;
        if (s.textures.exists(key)) card.add(s.add.image(-240, 0, key).setDisplaySize(124, 124));
        const next = (s.upgradeLevels.get(o.u.id) ?? 0) + 1;
        card.add(badge(s, -100, -58, '패시브', 0x22b8a8));
        card.add(ktext(s, -20, -58, `${next}/${o.u.maxLevel}`, TYPE.tiny, COLOR.textSub, true, true).setOrigin(0, 0.5));
        const dp = DEFENSE_PASSIVES[o.u.id];
        card.add(ktext(s, -140, -16, `${i + 1}. ${dp ? dp.name : o.u.name}`, TYPE.heading, COLOR.text, true, true).setOrigin(0, 0.5));
        card.add(ktext(s, -140, 32, dp ? dp.text : o.u.describe(next).replace(/ \+(\d+%)/, ' $1 증가'), 20, COLOR.textSub, true, false, { wordWrap: { width: 450 } }).setOrigin(0, 0.5));
      }
      card.setInteractive({ useHandCursor: true }).on('pointerdown', () => this.pick(i));
    });
  }

  pick(i: number): void {
    const s = this.s;
    const o = this.current?.[i];
    if (!o || s.mode !== 'choose') return;
    this.log.push({ lv: this.reached, offer: this.current!.map(label), pick: label(o) });
    if (o.kind === 'basic') {
      o.d.n[o.up.id] = (o.d.n[o.up.id] ?? 0) + 1;
      this.apply(o.d);
      if (o.up.id === 'strike') s.defense?.strike?.faster(this.ds.indexOf(o.d));
    } else {
      const next = (s.upgradeLevels.get(o.u.id) ?? 0) + 1;
      const before = s.stats.maxHp;
      const dp = DEFENSE_PASSIVES[o.u.id];
      if (dp) s.defense?.addDefPassive?.(dp.key);
      else o.u.apply?.(s.stats, next);
      s.hp += s.stats.maxHp - before;
      s.upgradeLevels.set(o.u.id, next);
    }
    this.layer.forEach((x) => x.destroy());
    this.layer = [];
    this.current = null;
    // GameScene.pickChoice 끝부분과 같은 순서로 다음 창
    if (s.choiceQueue.shift() === 'level') s.pendingLevelUps--;
    s.mode = 'play';
    s.physics.resume();
    s.time.paused = false;
    s.openNext();
  }

  destroy(): void {
    this.layer.forEach((x) => x.destroy());
    this.layer = [];
  }

  /** 지금 강화 상태(로그·결과) */
  summary(): Record<string, Record<string, number | string>> {
    const r: Record<string, Record<string, number | string>> = {};
    for (const d of this.ds) {
      const L = this.level(d);
      r[d.id] = { ...d.n, shape: d.shape, shots: L.shots, interval: Math.round(L.interval), range: Math.round((d.ba.spec as BasicSpec).range), pierce: L.pierce ?? 0, levelMod: +L.levelMod.toFixed(2) } as Any;
    }
    return r;
  }
}

function label(o: Offer): string {
  return o.kind === 'basic' ? `${o.d.id}:${o.up.id}` : `passive:${o.u.id}`;
}

/** 대응표(문서·확인용): 모양 × 공용 강화 */
export function shapeTable(): Record<Shape, Record<string, string>> {
  const shapes: Shape[] = ['bullet', 'returning', 'seed', 'turret', 'plant', 'pulse', 'melee'];
  const t = {} as Record<Shape, Record<string, string>>;
  for (const sh of shapes) {
    t[sh] = {};
    for (const u of UPS.filter((x) => !x.only)) t[sh][u.id] = u.skip?.includes(sh) ? '안 맞음(카드 안 나옴)' : describe(u, sh, 1);
  }
  return t;
}

