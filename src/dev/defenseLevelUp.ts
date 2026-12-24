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
import { ribbon, text as ktext, button as kitButton } from '../ui/kit';
import { REROLL_RULES, RerollCounter, rerollFree, rerollRequest, rerollSupported, rerollTrack } from '../systems/skillReroll';
import { plate } from '../ui/kit2';
import { cardEffectIcon, ch2UpEffect, effectLabel, evoDots, kindBorder } from '../ui/cardEffect';
import { COLOR, TYPE } from '../ui/theme';
import { CARD_LAYOUT, CARD_TEXT, cardLayout, fitCardText } from '../ui/cardWrap';
import { tr } from '../i18n';
import { GEARS_FIELD } from './defenseGears';
import { applyLegendStart } from './defenseLegend';
import { CH2_BASIC_MULT, CH2_CRIMSON_ARC, CH2_EDGE, CH2_GEARS_TURRET_COEF, CH2_UNIQUE1_DMG } from '../data/chapter2';
import { UNIQUE, UNIQUE_BY_ID } from './defenseUnique';
import { upIconKey } from './ch2NewArt';
import { ensureCh2Art } from '../ui/lazyArt';
import { TextPool } from '../ui/textPool';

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

export type UpId = 'shots' | 'interval' | 'range' | 'pierce' | 'split' | 'damage' | 'boom' | 'strike' | 'chainBoom' | 'red-burn' | 'red-blast' | 'yellow-chain' | 'yellow-shock' | 'bahamut-breath' | 'bahamut-focus' | `${DragonId}-${string}`;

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
  /** 이 강화를 먼저 골라야 나옴(고유 카드: 빙결 → 빙결 폭발) */
  needs?: UpId;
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
  // 고유 강화 첫 묶음 37장(기획 드래곤 개성 2절, 표는 defenseUnique.ts)
  ...UNIQUE.map((u): UpDef => ({ id: u.id as UpId, only: u.only, name: u.name, short: u.short, max: u.max, needs: u.needs as UpId | undefined })),
];

/** 카드에 보일 설명(이번에 고르면 몇 번째인지) */
export function describe(u: UpDef, shape: Shape, next: number): string {
  if (u.id === 'shots' && (shape === 'bullet' || shape === 'returning')) return '한 번에 1발 더 쏴요';
  if (u.per?.[shape]) return u.per[shape]!;
  const uq = UNIQUE_BY_ID[u.id];
  if (uq) return uq.text;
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

/** g = 보장 종류(새로고침 때 같은 종류로 다시), lock = 새로고침해도 그 자리(자물쇠) */
export type Offer = ({ kind: 'basic'; d: DragonUp; up: UpDef } | { kind: 'passive'; u: Upgrade }) & { g?: 'everyone' | 'strike' | 'shots' | 'pair' | 'ceiling' | 'unique'; lock?: boolean };

/** 카드 보장 · 세 갈래 · 짝 패시브(기획 진화상자 카드구조 4·5절, 새로고침 · 진화 상자 확정 2-2절) [임시] */
export const CARD_RULES2 = {
  /** 레벨 5까지 메인 "강화 기본기", 레벨 4까지 메인 "다중 발사" 한 번은 제시 */
  strikeBy: 5, shotsBy: 4,
  /** 강화 최대인데 짝 패시브가 없으면 레벨업 2번 안에 제시, 짝 패시브 가중치 ×4 */
  pairWithin: 2, pairBoost: 4,
  /** 같은 드래곤 카드가 4번 연속 없으면 다음엔 1장 */
  ceiling: 4,
  /** 이미 2장 이상 고른 갈래 카드 가중치 ×1.5 */
  branchAt: 2, branchBoost: 1.5,
  /** 진화 준비 짝 패시브 Lv.1로 완화하는 마지막 단계 */
  easyUntil: 20, // 12/21 첫 측정: 2-6부터 짝 패시브 Lv.2라 진화 0회 판 100% → 전 단계 Lv.1
  /** 진화에 필요한 강화 횟수 상한(12/21 4차: 첫 진화 8.4웨이브·0회 38% → 2번이면 4~7웨이브 목표. 짝 패시브는 그대로 필요) */
  upCap: 2,
  /**
   * 고유 ① 보장(기획 드래곤 개성 2-1절 ①) — 스위치, 기본 켬(12/23 관리자팀: 24종 끔 · 켬 측정 뒤 출시에 켬).
   * 켜면: 첫 레벨업 uniqueWithin번 중 한 번은 가운데 드래곤 고유 ①이 카드 3장 안에(세 마리 한 번씩 규칙의 가운데 몫을 이것으로),
   * 옆 칸 드래곤 고유 ①은 레벨 sideUntil까지 가중치 × sideBoost.
   */
  unique: { on: true, uniqueWithin: 3, sideBoost: 2, sideUntil: 7 },
};

/** 드래곤별 고유 ①(모양이 바뀌는 카드). 레드 · 옐로 · 바하무트는 기존 카드, 나머지는 첫 묶음 표. 크로노 ①은 두 번째 묶음이라 없음 */
export const UNIQUE_ONE: Partial<Record<DragonId, UpId>> = {
  red: 'red-blast', yellow: 'yellow-chain', bahamut: 'bahamut-breath',
  ...Object.fromEntries(UNIQUE.filter((u) => u.slot === 1).map((u) => [u.only, u.id as UpId])),
};

/** 세 갈래: 1 관통·도탄(청록) · 2 상태이상(주황) · 3 연사·멀티샷(보라), 없으면 공용 */
export const BRANCH: Partial<Record<UpId, 1 | 2 | 3>> = {
  pierce: 1, split: 1, range: 1,
  'red-burn': 2, 'red-blast': 2, 'yellow-chain': 2, 'yellow-shock': 2, 'bahamut-focus': 2, boom: 2,
  shots: 3, interval: 3, strike: 3,
  ...Object.fromEntries(UNIQUE.map((u) => [u.id, u.branch])),
};
export const BRANCH_ART: Record<1 | 2 | 3, string> = { 1: 'ch2-branch-pierce', 2: 'ch2-branch-status', 3: 'ch2-branch-volley' };

/** 진화 짝 표(1안 5종): 강화 need + 짝 패시브 → 진화. shapes = 그 모양만(대지 진동은 브레스형) */
export interface EvoPair { id: string; name: string; up: UpId; need: number; passive: string; shapes?: Shape[] }
export const EVO_PAIRS: EvoPair[] = [
  { id: 'starlance', name: '꿰뚫는 별창', up: 'pierce', need: 3, passive: 'reach' },
  { id: 'frenzy', name: '폭주 심장', up: 'interval', need: 4, passive: 'eye' },
  { id: 'shardstorm', name: '파편 폭풍', up: 'split', need: 3, passive: 'greed' },
  { id: 'quake', name: '대지 진동', up: 'range', need: 3, passive: 'scale', shapes: ['melee'] },
  { id: 'slayer', name: '용살자', up: 'damage', need: 3, passive: 'wings' },
];

/** 에픽(같은 강화 3장째) 효과 문구(카드구조 3절, 근사 구현은 apply 주석) */
export const EPIC_TEXT: Partial<Record<UpId, string>> = {
  shots: '가운데 1발이 큰 탄이 돼요',
  interval: '공격 2번마다 1번 겹쳐 쏴요',
  range: '맞힌 자리에서 작게 터져요',
  pierce: '1마리 더 뚫고 피해가 10% 늘어요',
  split: '작은 탄이 적을 더 잘 따라가요',
  damage: '3타 피해가 2.5배가 돼요',
};

/** 가중치 뽑기 */
function wpick(w: number[], rnd: () => number): number {
  const tot = w.reduce((a, b) => a + b, 0);
  let r = rnd() * tot;
  for (let i = 0; i < w.length; i++) if ((r -= w[i]) < 0) return i;
  return w.length - 1;
}

const clone = <T>(o: T): T => JSON.parse(JSON.stringify(o));

/** 고유 강화 첫 장에 붙는 둘째 단락 */
export const UNIQUE1_LINE = '기본 공격 피해도 10% 올라요';

/**
 * 카드 설명(관리자팀 12/24 다듬기): 번역한 뒤 직접 줄을 나눠(src/ui/cardWrap.ts — 낱말 중간 · 숫자 바로 앞에서 안 끊음) 왼쪽 맞춤으로.
 * 글자는 2줄 카드와 같은 20(4줄을 넘을 때만 18). 예전 fitDesc(3줄이면 17 · 15로 줄이고 제목에 붙임)는 없앰
 */
/**
 * 2026-12-24(출시 막힘 · 관리자팀): 예전엔 카드마다 Text를 새로 만들고 setFontSize를 되풀이(그때마다 글자를 다시 그리고 글꼴 높이를 픽셀로 잼).
 * 이제 줄 나누기는 잴 글자 하나(meas)의 글꼴만 바꿔 재고(다시 그리지 않음), 같은 글자 · 글꼴 결과는 기억. 보이는 글자는 모음에서 크기 그대로 꺼냄 — 모습은 같음
 */
const FIT_CACHE = new Map<string, { size: number; lines: string[] }>();
export function fitCacheSize(): number {
  return FIT_CACHE.size;
}
function descText(pool: TextPool, meas: Phaser.GameObjects.Text, src: string, color: number): Phaser.GameObjects.Text {
  const shown = tr(src);
  const st = meas.style;
  const key = `${st.fontStyle}|${st.fontFamily}|${shown}`;
  let fit = FIT_CACHE.get(key);
  if (!fit) {
    const ctx = meas.context;
    fit = fitCardText(shown, (size) => {
      ctx.font = [st.fontStyle, `${size}px`, st.fontFamily].join(' ').trim(); // TextStyle._font와 같은 글꼴 문자열
      return (x: string) => ctx.measureText(x).width;
    });
    FIT_CACHE.set(key, fit);
  }
  return pool.get(-140, 0, fit.lines.join('\n'), fit.size, color, true, false, { align: 'left', lineSpacing: CARD_TEXT.lineGap }).setOrigin(0, 0);
}

export class LevelUps {
  readonly ds: DragonUp[];
  offers = 0;
  seen = new Set<DragonId>();
  /** 고른 기록(로그) */
  readonly log: { lv: number; offer: string[]; pick: string }[] = [];
  private layer: Phaser.GameObjects.GameObject[] = [];
  private drawGen = 0;
  /** 카드 창 글자 모음(판 동안 다시 씀, destroy에서 지움) */
  readonly texts: TextPool;
  private measText?: Phaser.GameObjects.Text;
  /** 줄 나누기를 잴 숨은 글자 하나(그리지 않고 글꼴만 바꿔 잼) */
  private get meas(): Phaser.GameObjects.Text {
    return (this.measText ??= ktext(this.s, 0, 0, '', CARD_TEXT.size, COLOR.textSub, true, false).setVisible(false).setActive(false));
  }
  current: Offer[] | null = null;
  private reached = 0;
  /** 광고 보고 새로고침(챕터 1·2 공통 규칙 systems/skillReroll) */
  readonly reroll = new RerollCounter();
  /** 요새 '작전 지도': 판당 무료 새로고침 남은 수(광고 새로고침과 별개 — 화면당 광고 1번은 그대로 남음) */
  freeLeft = 0;
  /** 무료 새로고침 쓴 수(봇 · 결과 기록) */
  freeUsed = 0;
  private rerollBusy = false;
  /** 새로고침 기록(로그) */
  readonly rerollLog: { lv: number; before: string[]; after: string[]; picked?: 'new' | 'kept' }[] = [];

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
      // 기어스 전장 포탑(기획 개성 3절): 포탑 사거리 9m(24종 최고), 수명 없음(BasicAttack.field)
      if (base.turret) {
        base.turret = { ...base.turret, range: GEARS_FIELD.range };
        b.override = base;
      }
      // 챕터 2 드래곤 1단계 조절(기획 7d5f878): 판 시작 기본 공격 배율, 기어스 포탑 포탄 계수
      const bm = CH2_BASIC_MULT[id] ?? 1;
      if (bm !== 1) {
        base.levelMod *= bm;
        b.override = base;
      }
      // 크림슨 2단계(기획 8-7절): 베기 폭 2.2 → 2.75, 그림은 artArc 기준으로 같이 넓어짐(챕터 1은 artArc 없음 = 그대로)
      if (id === 'crimson' && base.melee && !base.melee.artArc) {
        base.melee = { ...base.melee, artArc: base.melee.arc, arc: CH2_CRIMSON_ARC };
        b.override = base;
      }
      if (base.turret && base.coef !== CH2_GEARS_TURRET_COEF) {
        base.coef = CH2_GEARS_TURRET_COEF;
        b.override = base;
      }
      // 전설 시작 모양(기획 개성 2-1절 ②, 챕터 2만): 아케인 분열 · 오로라 극광 띠 · 보이드 중력 폭발 · 크로노 멈춘 초침(12/24)
      const traits0 = { ...b.traits };
      if (applyLegendStart(id, base, traits0)) {
        b.override = base;
        b.traits = traits0;
      }
      // 챕터 2 개성 보강(관리자팀 12/24): 크림슨 엘리트 · 보스 +12%, 크로노 느려진 적 +12%
      const edge = CH2_EDGE[id];
      if (edge) {
        if (edge.ranked) traits0.ch2Ranked = edge.ranked;
        if (edge.slowed) traits0.ch2Slowed = edge.slowed;
        b.traits = traits0;
      }
      b.spec = { ...baseSpec };
      return { id, name: DRAGONS[id].short, ba, base, baseSpec, baseTraits: { ...traits0 }, shape: shapeOf(base), n: {} };
    });
    // 카드 창 글자를 전투 시작 전(로딩 · setup)에 미리 만들어 숨겨 둠 — 열 때는 글자만 바꿔 보임(4장 + 새로고침 칸)
    this.texts = new TextPool(s);
    const T = this.texts;
    if (s.add?.text) {
      void this.meas;
      T.warm(4, TYPE.heading, COLOR.text, true, true); // 제목
      T.warm(4, TYPE.tiny, COLOR.textSub, true, true); // 1/5
      T.warm(6, TYPE.tiny, COLOR.text, true, true); // 배지 글자
      T.warm(4, 18, COLOR.gold, true, true); // 드래곤 이름 · 진화 점
      T.warm(2, 18, COLOR.textSub, true, true); // 진화 점 · 짝
      T.warm(4, CARD_TEXT.size, COLOR.textSub, true, false, { align: 'left', lineSpacing: CARD_TEXT.lineGap }); // 설명
      T.warm(1, CARD_TEXT.size, COLOR.gold, true, false, { align: 'left', lineSpacing: CARD_TEXT.lineGap }); // 영웅 설명
      T.warm(1, 18, 0xffffff, true, true, { stroke: '#143c14', strokeThickness: 5 }); // 추천
    }
  }

  /** 창을 닫을 때: 글자는 모음으로 돌려 숨기고(상자에서 뺌), 나머지만 지움 */
  private clearLayer(): void {
    this.drawGen++;
    this.texts.releaseAll();
    this.layer.forEach((x) => {
      if (!this.texts.owns(x)) x.destroy();
    });
    this.layer = [];
  }

  /** 이 드래곤에게 줄 수 있는 강화(최대·모양·고유) */
  options(d: DragonUp): UpDef[] {
    return UPS.filter((u) => {
      if (u.only && u.only !== d.id) return false;
      if (u.skip?.includes(d.shape)) return false;
      if ((d.n[u.id] ?? 0) >= u.max) return false;
      if (u.id === 'shots' && d.shape === 'turret') return false; // 기어스 포탑 대수는 고유 "포탑 증설"로만(기획 개성 3절)
      if (u.id === 'split' && d.id === 'arcane') return false; // 아케인 분열은 고유 "분열 추적"으로만(기획 개성 2절)
      if (u.needs && !(d.n[u.needs] ?? 0)) return false;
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
    // 고유 ① 처음 고를 때 기본 공격 피해 +10%(한 번만, 최대 2장인 ①도 한 번 · 기획 7d5f878)
    const one = UNIQUE_ONE[d.id];
    if (one && n(one)) L.levelMod *= CH2_UNIQUE1_DMG;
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
    if (L.turret) L.turret.boom = 1 + GEARS_FIELD.boomPerCard * n('boom'); // 전장 포탑: 폭발 탄환 = 작은 폭발 반경 +30%/장
    if (n('yellow-chain')) L.chain = (L.chain ?? 0) + n('yellow-chain');
    if (n('yellow-shock')) L.shock = { mult: 1 + 0.1 * n('yellow-shock'), ms: 2000 };
    if (n('bahamut-focus')) traits.focusBonus = (traits.focusBonus ?? 0) + 0.05 * n('bahamut-focus');
    // 고유 강화 첫 묶음(defenseUnique.ts): 그 드래곤 카드만, 표 순서대로
    for (const u of UNIQUE) if (u.only === d.id && n(u.id as UpId)) u.apply(L, traits, n(u.id as UpId));
    L.shots = Math.min(LEVEL_RULES.shotCap, L.shots); // 고유 카드(모래 폭풍 +2 등)를 더해도 발사 상한 7
    if (n('boom') && L.explodeEvery) L.explodeEvery = Math.min(L.explodeEvery, 4 - n('boom')); // 고유 폭발 카드를 골라도 폭발 탄환의 주기 단축은 그대로
    // 에픽(같은 강화 3장째, 카드구조 3절) [임시 근사 — 효과 문구는 EPIC_TEXT]
    if (n('shots') >= 3 && !L.turret && !L.plant && !L.pulse && !L.melee) L.levelMod *= 1 + 0.5 / Math.max(1, L.shots); // 가운데 큰 탄 ×1.5 몫
    if (n('interval') >= 3) {
      L.interval /= 1.5; // 2번마다 1번 겹쳐 쏨 = 평균 1.5배
      if (L.turret) L.turret.fire /= 1.5;
      if (L.plant) L.plant.fire /= 1.5;
    }
    if (n('range') >= 3 && !L.explodeEvery) {
      L.explodeEvery = 1;
      L.explosion = { radius: 1 * M, coef: 0.3, color: PALETTE[d.id]?.[0] ?? 0xffffff };
    }
    if (n('pierce') >= 3) {
      L.pierce = (L.pierce ?? 0) + 1;
      L.levelMod *= 1.1;
    }
    if (n('split') >= 3 && L.split) L.split = { ...L.split, homing: L.split.homing * 2.5 };
    // 진화(진화 상자): 별창 = 관통 무제한, 파편 폭풍 = 작은 탄 2배(나머지는 defenseEvo.ts)
    const evo = this.evolved.get(d.id);
    if (evo === 'starlance') L.pierce = 99;
    if (evo === 'shardstorm' && L.split) L.split = { ...L.split, count: L.split.count * 2 };
    void sh;
    const b = d.ba as Any;
    b.override = L;
    b.spec = spec;
    b.traits = traits;
  }

  // ───────── 카드 뽑기: 보장 · 세 갈래 · 짝 패시브(기획 진화상자 카드구조 4·5절, 새로고침 확정 1절) ─────────
  /** 보장 제시 기록: 새로고침 전 화면도 "제시됨"으로 셈 */
  private readonly shownG = new Set<'strike' | 'shots' | 'unique'>();
  private readonly lastShown = new Map<DragonId, number>();
  private readonly pairDue = new Map<string, number>();
  /** 진화한 드래곤 → 진화 id(진화 상자, defense.ts가 채움) */
  readonly evolved = new Map<DragonId, string>();
  /** 중간 보스를 잡았는데 진화 상자가 없으면 다음 레벨업 4장 중 고르기(1번) */
  bonus4 = false;

  private get stage(): number {
    return this.s.defense?.opts?.stage ?? 1;
  }

  passiveLv(id: string): number {
    return this.s.upgradeLevels.get(id) ?? 0;
  }

  /** 진화 준비에 필요한 짝 패시브 레벨(2-1~2-5 쉬움 완화 1, 그 뒤 2) */
  pairNeed(): number {
    return this.stage <= CARD_RULES2.easyUntil ? 1 : 2;
  }

  private evoFits(d: DragonUp, e: EvoPair): boolean {
    return !e.shapes || e.shapes.includes(d.shape);
  }

  private upNeed(e: EvoPair): number {
    return Math.min(e.need, CARD_RULES2.upCap, UPS.find((u) => u.id === e.up)!.max);
  }

  /** 강화는 최대인데 짝 패시브가 모자란 진화 */
  pairWants(): { d: DragonUp; e: EvoPair }[] {
    const out: { d: DragonUp; e: EvoPair }[] = [];
    for (const d of this.ds) {
      if (this.evolved.has(d.id)) continue;
      for (const e of EVO_PAIRS) if (this.evoFits(d, e) && (d.n[e.up] ?? 0) >= this.upNeed(e) && this.passiveLv(e.passive) < this.pairNeed()) out.push({ d, e });
    }
    return out;
  }

  /** 진화 준비된 진화(강화 최대 + 짝 패시브) */
  evoReady(d: DragonUp): EvoPair[] {
    if (this.evolved.has(d.id)) return [];
    return EVO_PAIRS.filter((e) => this.evoFits(d, e) && (d.n[e.up] ?? 0) >= this.upNeed(e) && this.passiveLv(e.passive) >= this.pairNeed());
  }

  private passives(): Upgrade[] {
    return UPGRADES.filter((u) => u.kind === 'passive' && !LEVEL_RULES.noPassives.includes(u.id) && this.passiveLv(u.id) < u.maxLevel);
  }

  /** 갈래별로 고른 장수 */
  branchCount(): Record<number, number> {
    const c: Record<number, number> = { 1: 0, 2: 0, 3: 0 };
    for (const d of this.ds) for (const [id, n] of Object.entries(d.n)) {
      const br = BRANCH[id as UpId];
      if (br) c[br] += n ?? 0;
    }
    return c;
  }

  private pickBasic(d: DragonUp, ex: Set<string>, taken: Set<string>, rnd: () => number): Offer | null {
    const ops = this.options(d).filter((u) => !ex.has(`${d.id}:${u.id}`) && !taken.has(`${d.id}:${u.id}`));
    if (!ops.length) return null;
    const bc = this.branchCount();
    const U = CARD_RULES2.unique;
    const side = U.on && d !== this.ds[0] && this.reached <= U.sideUntil ? UNIQUE_ONE[d.id] : undefined;
    const w = ops.map((u) => (BRANCH[u.id] && bc[BRANCH[u.id]!] >= CARD_RULES2.branchAt ? CARD_RULES2.branchBoost : 1) * (u.id === side ? U.sideBoost : 1));
    return { kind: 'basic', d, up: ops[wpick(w, rnd)] };
  }

  private pickPassive(ex: Set<string>, taken: Set<string>, rnd: () => number, only?: string[]): Offer | null {
    const pair = new Set(this.pairWants().map((x) => x.e.passive));
    const ps = this.passives().filter((u) => !ex.has(`passive:${u.id}`) && !taken.has(`passive:${u.id}`) && (!only || only.includes(u.id)));
    if (!ps.length) return null;
    const w = ps.map((u) => (pair.has(u.id) ? CARD_RULES2.pairBoost : 1));
    return { kind: 'passive', u: ps[wpick(w, rnd)] };
  }

  /** 보장 칸을 같은 종류 안의 다른 카드로(새로고침 1-3-2). 없으면 null → 고정 */
  private altFor(o: Offer, ex: Set<string>, taken: Set<string>, rnd: () => number): Offer | null {
    if (o.g === 'everyone' || o.g === 'ceiling' || o.g === 'unique') return o.kind === 'basic' ? this.pickBasic(o.d, ex, taken, rnd) : null;
    if (o.g === 'pair') return this.pickPassive(ex, taken, rnd, this.pairWants().map((x) => x.e.passive));
    return null;
  }

  /** 뽑기를 쓰지 않고 다른 후보가 있는지(자물쇠 표시) */
  private hasAlt(o: Offer, all: Offer[]): boolean {
    const used = new Set(all.map(label));
    if (o.g === 'everyone' || o.g === 'ceiling' || o.g === 'unique') return o.kind === 'basic' && this.options(o.d).some((u) => !used.has(`${o.d.id}:${u.id}`));
    if (o.g === 'pair') return this.pairWants().some((x) => !used.has(`passive:${x.e.passive}`) && this.passives().some((u) => u.id === x.e.passive));
    return false;
  }

  /**
   * 레벨업 → 카드 3장. ex = 새로고침으로 뺄 카드(드래곤 + 강화 묶음), gSlots = 새로고침 전 보장 칸(같은 종류로 다시, 없으면 고정)
   * 보장 순서: 세 마리 한 번씩(처음 3번) → 강화 기본기(Lv.5까지) → 다중 발사(Lv.4까지) → 진화 짝(2번 안) → 천장(4번 연속 없음)
   */
  roll(ex: Set<string> = new Set(), gSlots?: Offer[]): Offer[] {
    const rnd = () => this.s.rng.frac() as number;
    const W = LEVEL_RULES.weights;
    const R = CARD_RULES2;
    if (!gSlots) this.offers++;
    const want = this.bonus4 || (this.s.gear?.extraCards ?? 0) > 0 ? 4 : 3; // 신화 반지(12/21): 늘 4장
    const out: Offer[] = [];
    const taken = new Set<string>();
    const has = (d: DragonUp) => out.some((o) => o.kind === 'basic' && o.d === d);
    const push = (o: Offer | null, g?: Offer['g']): boolean => {
      if (!o || out.length >= want || taken.has(label(o))) return false;
      if (g) o.g = g;
      out.push(o);
      taken.add(label(o));
      return true;
    };
    // 진화 짝 기한: 새로 생긴 짝은 지금부터 레벨업 2번 안
    const wants = this.pairWants();
    for (const p of [...this.pairDue.keys()]) if (!wants.some((x) => x.e.passive === p)) this.pairDue.delete(p);
    for (const x of wants) if (!this.pairDue.has(x.e.passive)) this.pairDue.set(x.e.passive, this.offers - (gSlots ? 0 : 1) + R.pairWithin);
    if (gSlots) {
      for (const b of gSlots) {
        const alt = this.altFor(b, ex, taken, rnd);
        if (!push(alt, b.g)) push({ ...b, lock: true } as Offer, b.g);
      }
    } else {
      const main = this.ds[0];
      // 고유 ① 보장(스위치): 남은 기회 수로 나눈 확률, 마지막 기회면 반드시 → 첫 uniqueWithin번 안에 한 번
      const U = R.unique;
      const one = UNIQUE_ONE[main.id];
      if (U.on && one && !this.shownG.has('unique') && this.offers <= U.uniqueWithin && rnd() * (U.uniqueWithin - this.offers + 1) < 1) {
        const up = this.options(main).find((u) => u.id === one);
        if (up && !ex.has(`${main.id}:${one}`)) push({ kind: 'basic', d: main, up }, 'unique');
      }
      if (this.offers <= LEVEL_RULES.everyoneWithin) for (const d of this.ds) if (!this.seen.has(d.id) && !has(d)) push(this.pickBasic(d, ex, taken, rnd), 'everyone');
      const mainUp = (id: UpId): Offer | null => {
        const up = this.options(main).find((u) => u.id === id);
        return up && !taken.has(`${main.id}:${id}`) ? { kind: 'basic', d: main, up } : null;
      };
      if (this.reached >= R.strikeBy && !this.shownG.has('strike')) push(mainUp('strike'), 'strike');
      if (this.reached >= R.shotsBy && !this.shownG.has('shots')) push(mainUp('shots'), 'shots');
      const due = wants.filter((x) => (this.pairDue.get(x.e.passive) ?? Infinity) <= this.offers).map((x) => x.e.passive);
      if (due.length) push(this.pickPassive(ex, taken, rnd, due), 'pair');
      for (const d of this.ds) if (!has(d) && this.offers - (this.lastShown.get(d.id) ?? 0) > R.ceiling) push(this.pickBasic(d, ex, taken, rnd), 'ceiling');
    }
    // 나머지: 종류 비중 75 · 25, 되도록 이번 화면에 없는 드래곤부터. 후보가 모자라면 뺐던 카드에서
    for (const exNow of [ex, new Set<string>()]) {
      let guard = 0;
      while (out.length < want && guard++ < 30) {
        const passOk = this.passives().some((u) => !exNow.has(`passive:${u.id}`) && !taken.has(`passive:${u.id}`));
        const tot = W.basic + (passOk ? W.passive : 0);
        if (rnd() * tot < W.basic) {
          const pool = this.ds.filter((d) => !has(d) && this.options(d).some((u) => !exNow.has(`${d.id}:${u.id}`) && !taken.has(`${d.id}:${u.id}`)));
          const any = this.ds.filter((d) => this.options(d).some((u) => !exNow.has(`${d.id}:${u.id}`) && !taken.has(`${d.id}:${u.id}`)));
          const list = pool.length ? pool : any;
          if (list.length && push(this.pickBasic(list[Math.floor(rnd() * list.length)], exNow, taken, rnd))) continue;
        }
        if (passOk) push(this.pickPassive(exNow, taken, rnd));
        else if (!this.ds.some((d) => this.options(d).some((u) => !exNow.has(`${d.id}:${u.id}`) && !taken.has(`${d.id}:${u.id}`)))) break;
      }
    }
    // 자물쇠: 같은 종류에 다른 후보가 없는 보장 카드
    for (const o of out) if (o.g && !o.lock && !this.hasAlt(o, out)) o.lock = true;
    this.present(out);
    return out;
  }

  /** 화면에 나옴: 본 드래곤 · 보장 제시 · 천장 · 짝 기한(고를 때까지 다시 2번 안) */
  private present(out: Offer[]): void {
    const main = this.ds[0];
    for (const o of out) {
      if (o.kind === 'basic') {
        this.seen.add(o.d.id);
        this.lastShown.set(o.d.id, this.offers);
        if (o.d === main && (o.up.id === 'strike' || o.up.id === 'shots')) this.shownG.add(o.up.id);
        if (o.d === main && o.up.id === UNIQUE_ONE[main.id]) this.shownG.add('unique'); // 고유 ①을 한 번 봤음(보장으로든 우연이든)
      } else if (this.pairDue.has(o.u.id)) this.pairDue.set(o.u.id, this.offers + CARD_RULES2.pairWithin);
    }
  }

  /** 추천 1장(화면배치안 3절): ① 진화 준비를 채움 ② 3장째 에픽 ③ 2장 이상 고른 갈래 ④ 가운데 드래곤. 없으면 -1 */
  recommend(out: Offer[]): number {
    const need = this.pairNeed();
    const seg = this.s.defense?.ctl?.seg as number[] | undefined;
    const center = this.ds[seg ? Math.max(0, seg.indexOf(1)) : 0];
    const bc = this.branchCount();
    const score = (o: Offer): number => {
      if (o.kind === 'passive') {
        return this.pairWants().some((x) => x.e.passive === o.u.id && this.passiveLv(o.u.id) + 1 >= need) ? 4 : 0;
      }
      const next = (o.d.n[o.up.id] ?? 0) + 1;
      if (!this.evolved.has(o.d.id) && EVO_PAIRS.some((e) => e.up === o.up.id && this.evoFits(o.d, e) && next === this.upNeed(e) && this.passiveLv(e.passive) >= need)) return 4;
      if (next === 3 && o.up.max >= 3) return 3;
      const br = BRANCH[o.up.id];
      if (br && bc[br] >= CARD_RULES2.branchAt) return 2;
      return o.d === center ? 1 : 0;
    };
    let best = -1;
    let bv = 0;
    out.forEach((o, i) => {
      const v = score(o);
      if (v > bv) {
        bv = v;
        best = i;
      }
    });
    return best;
  }

  // ───────── 화면 ─────────
  open(reached: number): void {
    const s = this.s;
    this.reached = reached;
    this.current = this.roll();
    this.bonus4 = false;
    this.reroll.newScreen();
    this.screenLog = { lv: reached, used: false };
    s.mode = 'choose';
    s.physics.pause();
    s.time.paused = true;
    s.releaseStick?.();
    s.player.setVelocity?.(0, 0);
    this.draw();
  }

  private screenLog: { lv: number; used: boolean; before?: string[]; after?: string[] } | null = null;
  private justRerolled = false;

  /** 광고 보고 새로고침: 끝까지 본 경우(또는 생략권)에만. 고정 카드는 그 자리, 보장 칸은 같은 종류로, 나머지는 방금 카드 빼고 */
  private doReroll(note: (t: string) => void): void {
    if (this.rerollBusy || !this.current || !this.reroll.canShow()) return;
    this.rerollBusy = true;
    void rerollRequest('ch2-levelup').then((r) => {
      this.rerollBusy = false;
      if (this.s.mode !== 'choose' || !this.current) return;
      if (r !== 'ok') return note(r === 'cancelled' ? '광고를 끝까지 봐야 새로고침돼요' : '지금 볼 수 있는 광고가 없어요. 잠시 뒤 다시 눌러 주세요');
      this.reroll.used();
      this.applyReroll();
    });
  }

  /** 요새 무료 새로고침(광고 없음, 판당 freeLeft번). 광고 새로고침 횟수는 건드리지 않음 */
  freeReroll(): boolean {
    if (this.rerollBusy || !this.current || this.freeLeft <= 0 || this.s.mode !== 'choose') return false;
    this.freeLeft--;
    this.freeUsed++;
    this.applyReroll();
    return true;
  }

  /** 새로 뽑아 다시 그림(광고 · 무료 공통) */
  private applyReroll(): void {
    if (!this.current) return;
    const before = this.current;
    const ex = new Set(before.filter((o) => !o.lock).map(label));
    const keep = before.filter((o) => o.lock || o.g);
    const next = this.roll(ex, keep);
    // 고정 카드는 원래 자리에
    const fixed = before.map((o) => (o.lock ? next.find((n) => label(n) === label(o)) : undefined));
    const rest = next.filter((n) => !fixed.includes(n));
    this.current = fixed.map((f) => f ?? rest.shift()!).filter(Boolean);
    for (const n of rest) if (this.current.length < next.length) this.current.push(n);
    if (this.screenLog) Object.assign(this.screenLog, { used: true, before: before.map(label), after: this.current.map(label) });
    this.rerollLog.push({ lv: this.reached, before: before.map(label), after: this.current.map(label) });
    this.justRerolled = true;
    this.clearLayer();
    this.draw();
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
    // 글자는 모음에서(ktext와 같은 인자 · 같은 모습). 배지도 같은 모양을 모음 글자로
    const tx = (_s: Phaser.Scene, x: number, y: number, str: string, size?: number, color?: number, bold?: boolean, outline?: boolean, extra?: Phaser.Types.GameObjects.Text.TextStyle) => this.texts.get(x, y, str, size, color, bold, outline, extra);
    const pbadge = (_s: Phaser.Scene, x: number, y: number, label: string, color: number) => {
      const t = tx(s, 0, 0, label, TYPE.tiny, COLOR.text, true, true).setOrigin(0.5); // kit badge와 같은 모양
      const w = t.width + 26;
      const g = s.add.graphics();
      g.fillStyle(COLOR.outline, 1).fillRoundedRect(-w / 2 - 3, -19, w + 6, 38, 19);
      g.fillStyle(color, 1).fillRoundedRect(-w / 2, -16, w, 32, 16);
      return s.add.container(x, y, [g, t]);
    };
    const H = s.scale.height;
    add(s.add.rectangle(360, H / 2, 720, H, 0x10131f, 0.7).setDepth(D));
    add(ribbon(s, 360, 300, 420, `레벨 업! Lv.${reached}`, COLOR.ember, 78).setDepth(D + 1));
    const four = offer.length > 3;
    // 설명을 먼저 만들어 재고(가장 긴 설명에 맞춰 카드 3장 높이를 같게), 새로고침 단추는 카드 아래로
    const descs = offer.map((o) => {
      if (o.kind === 'basic') {
        const next = (o.d.n[o.up.id] ?? 0) + 1;
        const epic = !!EPIC_TEXT[o.up.id] && next === 3;
        const u1 = next === 1 && UNIQUE_ONE[o.d.id] === o.up.id ? `\n${UNIQUE1_LINE}` : '';
        const ep = this.evolved.has(o.d.id) ? undefined : EVO_PAIRS.find((e) => e.up === o.up.id && this.evoFits(o.d, e));
        const src = epic ? `${describe(o.up, o.d.shape, next)}${u1}\n영웅: ${EPIC_TEXT[o.up.id]}` : describe(o.up, o.d.shape, next) + u1;
        return { t: descText(this.texts, this.meas, src, epic ? COLOR.gold : COLOR.textSub), dots: !!ep };
      }
      const dp = DEFENSE_PASSIVES[o.u.id];
      const next = (s.upgradeLevels.get(o.u.id) ?? 0) + 1;
      return { t: descText(this.texts, this.meas, dp ? dp.text : o.u.describe(next).replace(/ \+(\d+%)/, ' $1 증가'), COLOR.textSub), dots: false };
    });
    const lay = four ? null : cardLayout(descs.map((d) => d.t.height), descs.map((d) => d.dots));
    const rY = lay ? lay.rerollY : 1140;
    // 광고 보고 새로고침(화면마다 1번, 광고 자리가 있는 빌드만): 2팀 버튼 그림 + "새로고침 1/1", 쓰면 0/1 · 흐리게
    if (this.freeLeft > 0) {
      // 요새 무료 새로고침이 남았으면 그 버튼을 먼저(다 쓰면 다시 그릴 때 광고 버튼이 나옴) — 2팀이 그림 버튼으로 바꿀 자리
      add(kitButton(s, 360, rY, 420, 76, '무료 새로고침', () => this.freeReroll(), { kind: 'secondary', size: TYPE.body }).root.setDepth(D + 2));
      add(tx(s, 360, rY + 76, `요새 무료 새로고침 ${this.freeLeft}번 남음`, TYPE.caption, COLOR.text, true, true).setOrigin(0.5).setDepth(D + 2));
    } else if (rerollSupported()) {
      const free = rerollFree();
      const can = this.reroll.canShow();
      const msg = add(tx(s, 360, rY + 110, '', TYPE.tiny, COLOR.textSub, true, true).setOrigin(0.5).setDepth(D + 2));
      const gen = ++this.drawGen; // 광고가 늦게 끝나도 다음 창(모음에서 다시 쓴 글자)에 쓰지 않게
      const go = () => this.doReroll((t) => {
        if (this.drawGen === gen) msg.setText(t);
      });
      const key = free ? 'ch2-reroll-skip' : 'ch2-reroll-ad';
      if (s.textures.exists(key)) {
        const img = add(s.add.image(360, rY, key).setDisplaySize(118, 118).setDepth(D + 2).setAlpha(can ? 1 : 0.4));
        if (can) img.setInteractive({ useHandCursor: true }).on('pointerdown', go);
      } else {
        const btn = add(kitButton(s, 360, rY, 420, 76, free ? '새로고침' : '▶ 광고 보고 새로고침', go, { kind: 'secondary', size: TYPE.body }).root.setDepth(D + 2));
        btn.setAlpha(can ? 1 : 0.4);
        if (!can) btn.disableInteractive?.();
      }
      add(tx(s, 360, rY + 76, `새로고침 ${this.reroll.left()}/${REROLL_RULES.perScreen}`, TYPE.caption, can ? COLOR.text : COLOR.textSub, true, true).setOrigin(0.5).setDepth(D + 2));
      if (can) rerollTrack('reroll_shown', { where: 'ch2-levelup' });
    }
    const rec = this.recommend(offer);
    const spark = this.justRerolled;
    this.justRerolled = false;
    offer.forEach((o, i) => {
      // 카드 높이 h(3장 같음), 안쪽 자리는 카드 위 끝(top)에서 잼 — 2줄 카드(h 192)는 예전 자리 그대로(배지 −58 · 제목 −16)
      const h = lay ? lay.h : 192;
      const top = -h / 2;
      const L = CARD_LAYOUT;
      const y = lay ? lay.ys[i] : 440 + i * 160;
      const card = add(plate(s, 360, y, 640, h, { r: 24, fill: o.kind === 'basic' ? 0x2b2442 : 0x1d3a42 }).setDepth(D + 1));
      if (four) card.setScale(1, 156 / 192);
      const desc = descs[i].t.setY(top + L.desc);
      const descBottom = top + L.desc + desc.height;
      const epic = o.kind === 'basic' && EPIC_TEXT[o.up.id] && (o.d.n[o.up.id] ?? 0) + 1 === 3;
      if (epic && s.textures.exists('ch2-card-frame-epic')) card.add(s.add.image(0, 0, 'ch2-card-frame-epic').setDisplaySize(684, h + 44));
      if (o.kind === 'basic') {
        const key = `top-${o.d.id}`;
        // 어느 드래곤 것인지: 초상 + 이름
        // 2팀 cardEffect(기획팀 12/21 3절): 큰 칸 = 효과 아이콘, 작은 칸 = 드래곤. 그림이 없으면 예전 초상
        // 고유 카드 새 아이콘(up-<드래곤>-<1|2>, ch2NewArt.ts)이 있으면 그것
        const slot = o.up.only ? (UNIQUE_ONE[o.d.id] === o.up.id ? 1 : 2) : 0;
        const upKey = slot ? upIconKey(o.d.id, slot as 1 | 2) : '';
        const hasUp = !!upKey && ensureCh2Art(s, upKey); // 출전 안 한 드래곤 아이콘은 안 읽어 둠 → 필요하면 그때 읽음(2팀 로딩 줄이기)
        if (hasUp) card.add(s.add.image(-240, -6, upKey).setDisplaySize(124, 124));
        const ok = hasUp || cardEffectIcon(s, card, -240, -6, 124, { effect: ch2UpEffect(o.up.id), dragonId: o.d.id, label: effectLabel(o.up.short), dragonKey: key, ch2: true });
        if (!ok && s.textures.exists(key)) card.add(s.add.image(-240, -6, key).setDisplaySize(124, 124));
        card.add(tx(s, -240, 70, o.d.name, 18, COLOR.gold, true, true).setOrigin(0.5));
        const next = (o.d.n[o.up.id] ?? 0) + 1;
        kindBorder(s, card, 640, h, o.up.only ? 0xb8860b : 0xff8a3d);
        // 진화까지 남은 강화(점) + 짝 패시브: 이 강화가 진화 재료이고 아직 진화 전일 때만, 설명 아래
        const ep = this.evolved.has(o.d.id) ? undefined : EVO_PAIRS.find((e) => e.up === o.up.id && this.evoFits(o.d, e));
        if (ep) {
          const need = this.upNeed(ep);
          const pl = Math.min(this.passiveLv(ep.passive), this.pairNeed());
          // 이 카드로 강화 조건을 채우고 짝 패시브도 됐으면 "진화!"(점 모두 채움, 기획팀 12/21)
          evoDots(s, card, -140, descBottom + L.dots, next, need, `짝 ${pl}/${this.pairNeed()}`, next >= need && pl >= this.pairNeed(), tx);
        }
        card.add(pbadge(s, -100, top + L.badge, o.up.only ? '고유 강화' : '기본 공격', o.up.only ? 0xb8860b : 0xff8a3d));
        card.add(tx(s, -20, top + L.badge, `${next}/${o.up.max}`, TYPE.tiny, COLOR.textSub, true, true).setOrigin(0, 0.5));
        card.add(tx(s, -140, top + L.title, `${i + 1}. ${o.d.name} ${o.up.name}`, TYPE.heading, COLOR.text, true, true).setOrigin(0, 0.5));
        card.add(desc);
        if (epic) card.add(pbadge(s, 60, top + L.badge, '영웅', 0xd4a017));
        // 세 갈래 아이콘(오른쪽 위, 자물쇠 왼쪽)
        const br = BRANCH[o.up.id];
        const bk = br ? BRANCH_ART[br] : null;
        if (bk && s.textures.exists(bk)) card.add(s.add.image(o.lock ? 220 : 270, top + L.badge, bk).setDisplaySize(40, 40));
      } else {
        const key = `passive-${o.u.id}`;
        if (s.textures.exists(key)) card.add(s.add.image(-240, 0, key).setDisplaySize(124, 124));
        const next = (s.upgradeLevels.get(o.u.id) ?? 0) + 1;
        kindBorder(s, card, 640, h, 0x22b8a8);
        card.add(pbadge(s, -100, top + L.badge, '패시브', 0x22b8a8));
        card.add(tx(s, -20, top + L.badge, `${next}/${o.u.maxLevel}`, TYPE.tiny, COLOR.textSub, true, true).setOrigin(0, 0.5));
        const dp = DEFENSE_PASSIVES[o.u.id];
        card.add(tx(s, -140, top + L.title, `${i + 1}. ${dp ? dp.name : o.u.name}`, TYPE.heading, COLOR.text, true, true).setOrigin(0, 0.5));
        card.add(desc);
      }
      // 자물쇠(새로고침해도 남는 카드): 오른쪽 위 36px, 새로고침 직후 반짝임
      if (o.lock && s.textures.exists('ch2-card-lock')) {
        const lk = s.add.image(320 - 26, top + 26, 'ch2-card-lock').setDisplaySize(36, 36);
        card.add(lk);
        if (spark) {
          const sx = lk.scaleX;
          s.tweens.add({ targets: lk, scaleX: sx * 1.15, scaleY: sx * 1.15, duration: 150, yoyo: true });
          if (s.textures.exists('ch2-evo-spark-1')) {
            const sp = s.add.image(320 - 10, top + 10, 'ch2-evo-spark-1').setBlendMode(Phaser.BlendModes.ADD).setScale(0.4);
            card.add(sp);
            s.tweens.add({ targets: sp, scale: 1.1, angle: 45, duration: 150, onComplete: () => s.tweens.add({ targets: sp, scale: 0, alpha: 0, duration: 150, onComplete: () => sp.destroy() }) });
          }
        }
      }
      // 추천 리본(왼쪽 위, 초록 + 흰 "추천")
      if (i === rec) {
        if (s.textures.exists('ch2-ribbon-recommend')) {
          const rb = s.add.image(-320 + 50, top + 12, 'ch2-ribbon-recommend');
          rb.setScale(88 / rb.width);
          card.add(rb);
        }
        card.add(tx(s, -320 + 50, top + 10, '추천', 18, 0xffffff, true, true, { stroke: '#143c14', strokeThickness: 5 }).setOrigin(0.5));
      }
      card.setInteractive({ useHandCursor: true }).on('pointerdown', () => this.pick(i));
    });
  }

  pick(i: number): void {
    const s = this.s;
    const o = this.current?.[i];
    if (!o || s.mode !== 'choose') return;
    this.log.push({ lv: this.reached, offer: this.current!.map(label), pick: label(o) });
    // 새로고침 로그: 고른 카드가 새로고침 뒤에 새로 나온 카드였는지
    const rl = this.rerollLog[this.rerollLog.length - 1];
    if (this.screenLog?.used && rl && rl.lv === this.reached && rl.picked === undefined) rl.picked = rl.before.includes(label(o)) ? 'kept' : 'new';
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
    this.clearLayer();
    this.current = null;
    // GameScene.pickChoice 끝부분과 같은 순서로 다음 창
    if (s.choiceQueue.shift() === 'level') s.pendingLevelUps--;
    s.mode = 'play';
    s.physics.resume();
    s.time.paused = false;
    s.openNext();
  }

  destroy(): void {
    this.clearLayer();
    this.texts.destroy();
    this.measText?.destroy();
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

