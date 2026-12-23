/**
 * 챕터 2 고유 강화 카드 첫 묶음 37장(기획 docs/plan/챕터2_드래곤개성_고유강화.md 2절, 계수는 v0.3 7-3절 · 7-4절) [수치 임시].
 * - 드래곤마다 ① 모양이 바뀌는 카드 · ② 1등 분야를 키우는 카드. 규칙은 레드 · 옐로 · 바하무트 고유 카드와 같다(UPS only + apply에서 엔진 값).
 * - 수치는 모두 아래 UNIQUE_TUNE 한 곳. 드래곤마다 "첫 조절 값"(UNIQUE_FIRST)이 있어, 관리자팀이 다시 잰 뒤 그 값만 움직인다.
 * - 한 발 계수(%)는 "목표 값"으로 적고, 그 드래곤 Lv.1 계수에 대한 비율로 곱한다(영구 성장 등 다른 배율은 그대로 남게).
 * - 두 번째 묶음(새 코드 5장: 화이트 ② · 블룸 ② · 미러 ② · 크로노 ① · 보이드 ②)까지 42장. 크로노 ① 폭발 계수 · 미러 ② 커지는 비율은 2팀 임시값(기획팀 확인 대기).
 * - 레드 · 옐로 · 바하무트 카드와 확률은 그대로(이 표에 없음, 1팀 측정 중). 실바 · 기어스는 v0.2 값(다시 잰 뒤 정함).
 * - 카드 문구는 번역 사전 키(한국어 원문)라 숫자를 문장에 직접 적음 → 수치를 바꾸면 문구와 en · ja · zh-TW 사전도 같이(ch2I18n 테스트가 빠진 번역을 잡음).
 */
import { DRAGONS, type BasicLevel, type DragonId } from '../data/dragons';
import { M } from '../data/stats';
import { GEARS_FIELD } from './defenseGears';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;

const levels = (id: DragonId): BasicLevel[] => (DRAGONS[id].basic as { levels: BasicLevel[] }).levels;
/** 챕터 1 Lv.7 값(깊은 복사) */
const lv7 = (id: DragonId): BasicLevel => JSON.parse(JSON.stringify(levels(id)[6]));
/** 한 발 계수를 목표 값으로(그 드래곤 Lv.1 계수 대비 비율을 곱함) */
const coefTo = (L: BasicLevel, id: DragonId, target: number): void => {
  L.coef *= target / levels(id)[0].coef;
};

/** 고유 카드 수치 한 곳(반경은 m, 계수는 1 = 100%) */
export const UNIQUE_TUNE = {
  // 7-3절(올림)
  green: { cloudEvery: 3, cloudRadius: 1.8, cloudMs: 2500, poisonPerSec: 0.12, burstRadius: 2.2, burstCoef: 1.2 },
  water: { waveEvery: 3000, waveRadius: 3.2, waveCoef: 1.2, splashCoef: 0.5, slow: 0.25 },
  white: { blastEvery: 4, blastRadius: 2.0, blastCoef: 1.8, pierce: 1, healChance: 0.04, healPct: 0.005 },
  crystal: { lanceCoef: 0.85, pierce: 8, scale: 1.4, slow: 0.3, slowMs: 1500, shock: 1.1 },
  blue: { freeze: 0.15, freezeMs: 1000, slow: 0.45, burstRadius: 2.2, burstCoef: 1.6 },
  // 모루 폭발 색: 포지 팔레트(BattleFx PALETTE.forge) — 가운데 진한 주황 · 가장자리 밝은 주황(기획팀 12/23 확정)
  forge: { interval: 1100, anvilEvery: 4, anvilRadius: 2.2, anvilCoef: 1.6, anvilCore: 0xd84315, anvilEdge: 0xff8a50 },
  wind: { bladeCoef: 0.55 },
  mirror: { bounce: 4, shotCoef: 1.05, grow: 0.12 },
  chrono: { countPct: 0.06, countMax: 5, shots: 3, bombEvery: 3, bombDelay: 800, bombRadius: 1.6, bombCoef: 1.4 },
  void: { blastEvery: 3, blastRadius: 2.2, blastCoef: 1.6, pullMs: 260 },
  arcane: { splitCount: 3, splitCoef: 0.4, floodEvery: 5, floodRadius: 1.2, floodCoef: 0.6 },
  aurora: { sweepEvery: 4000, sweepCoef: 1.0, sweepHeight: 2.2, markPct: 1.15 },
  // 7-4절: 공용 카드 한 장과 같은 화력(+18~22%)
  black: { blastEvery: 5, blastRadius: 1.6, blastCoef: 0.47, // 2단계(기획 8-7절, 12/24) 0.55 → 0.47
    shards: 2, shardCoef: 0.35, executeAdd: 0.1 },
  stone: { shockRadius: 1.2, shockCoef: 0.12, shockKnock: 380, quakeMult: 1.18 },
  bloom: { radiusMult: 1.2, root: 1500, rootElite: 500, seedCoef: 0.72, rootedAdd: 0.1 },
  howl: { ringCoef: 1.0, resonance: 1.08 },
  steel: { discs: 2, discCoef: 0.25, giantScale: 1.3, returnMult: 1.25 },
  sand: { pillarEvery: 5, pillarRadius: 1.4, pillarCoef: 0.7, stormShots: 1, stormCoef: 0.4 },
  crimson: { slashCoef: 1.25, spinEvery: 5 },
  // v0.2 그대로(다시 잰 뒤 정함)
  silva: { root: 600 },
  gears: { twinBoom: 1.3 },
  // 챕터 2 신규 B · C 시제품(기획 v1.0 1-7 · 2-7절) [임시]
  nd2a: { lumpCut: 0.8, chainNeed: 3, chainRadius: 1.25 },
  nd2b: { chainCoef: 0.75, crashRadius: 1.3, crashDmg: 1.25 },
  nd2c: { hungerNeed: 8 },
};

/** 드래곤별 "첫 조절 값"(기획 7-3 · 7-4절): 다시 잰 뒤 모자라거나 넘치면 이 값 하나부터 움직임 */
export const UNIQUE_FIRST: Partial<Record<DragonId, string>> = {
  green: 'UNIQUE_TUNE.green.burstCoef', water: 'UNIQUE_TUNE.water.waveEvery', white: 'UNIQUE_TUNE.white.blastCoef', crystal: 'UNIQUE_TUNE.crystal.lanceCoef',
  blue: 'UNIQUE_TUNE.blue.burstCoef', forge: 'UNIQUE_TUNE.forge.anvilCoef', wind: 'UNIQUE_TUNE.wind.bladeCoef', mirror: 'UNIQUE_TUNE.mirror.shotCoef',
  chrono: 'UNIQUE_TUNE.chrono.countPct', aurora: 'UNIQUE_TUNE.aurora.sweepCoef',
  void: 'LEGEND_START.void.explosion.coef', arcane: 'LEGEND_START.arcane.split.coef',
  black: 'UNIQUE_TUNE.black.blastCoef', stone: 'UNIQUE_TUNE.stone.shockCoef', bloom: 'UNIQUE_TUNE.bloom.radiusMult', howl: 'UNIQUE_TUNE.howl.ringCoef',
  steel: 'UNIQUE_TUNE.steel.discCoef', sand: 'UNIQUE_TUNE.sand.pillarCoef', crimson: 'UNIQUE_TUNE.crimson.slashCoef',
};

const T = UNIQUE_TUNE;

export interface UniqueDef {
  id: string;
  only: DragonId;
  /** 1 = 모양이 바뀌는 카드, 2 = 분야를 키우는 카드 */
  slot: 1 | 2;
  name: string;
  short: string;
  /** 카드 설명(해요체) */
  text: string;
  max: number;
  /** 세 갈래: 1 관통 · 2 상태 · 3 연사 */
  branch: 1 | 2 | 3;
  /** 이 카드를 먼저 골라야 나옴 */
  needs?: string;
  /** 엔진 값 바꾸기(n = 고른 장수, 처음 값에서 매번 다시 계산) */
  apply: (L: BasicLevel, traits: Any, n: number) => void;
}

export const UNIQUE: UniqueDef[] = [
  // 그린
  { id: 'green-cloud', only: 'green', slot: 1, branch: 2, max: 1, name: '독구름', short: '3번째마다 독구름', text: '3번째 공격마다 1.8m 독구름이 2.5초 남고 중독이 세져요',
    apply: (L) => { L.cloud = { every: T.green.cloudEvery, radius: T.green.cloudRadius * M, ms: T.green.cloudMs }; if (L.poison) L.poison = { ...L.poison, perSec: T.green.poisonPerSec }; } },
  { id: 'green-burst', only: 'green', slot: 2, branch: 2, max: 1, name: '독 폭발', short: '중독된 적이 폭발', text: '중독된 적이 쓰러지면 2.2m 폭발해요(120%)',
    apply: (L) => { L.poisonBurst = { radius: T.green.burstRadius * M, coef: T.green.burstCoef }; } },
  // 워터
  { id: 'water-wave', only: 'water', slot: 1, branch: 2, max: 1, name: '파도', short: '3초마다 파도', text: '3초마다 둘레 3.2m로 파도가 밀려나가 적을 밀쳐요(120%)',
    apply: (L) => { L.wave = { every: T.water.waveEvery, radius: T.water.waveRadius * M, coef: T.water.waveCoef }; } },
  { id: 'water-splash', only: 'water', slot: 2, branch: 2, max: 1, name: '물보라', short: '물보라 + 둔화', text: '맞힌 자리에 물보라가 튀고(50%) 적이 25% 느려져요',
    apply: (L) => { const s = lv7('water'); L.splash = { ...s.splash!, coef: T.water.splashCoef }; L.slow = { ...s.slow!, ratio: T.water.slow }; } },
  // 샌드(7-4)
  { id: 'sand-pillar', only: 'sand', slot: 1, branch: 2, max: 1, name: '모래 기둥', short: '5번째마다 모래 폭발', text: '5번째 공격마다 1.4m 모래 폭발이 일어나요(70%)',
    apply: (L) => { L.explodeEvery = T.sand.pillarEvery; L.explosion = { ...lv7('sand').explosion!, radius: T.sand.pillarRadius * M, coef: T.sand.pillarCoef }; } },
  { id: 'sand-storm', only: 'sand', slot: 2, branch: 3, max: 1, name: '모래 폭풍', short: '산탄 +1발', text: '산탄이 1발 늘고 더 넓게 퍼지며 약화가 20%가 돼요',
    apply: (L) => { const s = lv7('sand'); L.shots += T.sand.stormShots; coefTo(L, 'sand', T.sand.stormCoef); L.spread = s.spread; L.weaken = s.weaken; } },
  // 스틸(7-4)
  { id: 'steel-spin', only: 'steel', slot: 1, branch: 3, max: 1, name: '회전 원반', short: '둘레를 도는 원반', text: '드래곤 둘레를 원반 2개가 돌며 베어요(25%)',
    apply: (L) => { L.spin = { ...lv7('wind').spin!, count: T.steel.discs, coef: T.steel.discCoef }; } },
  { id: 'steel-giant', only: 'steel', slot: 2, branch: 1, max: 1, name: '거대 원반', short: '원반 크기 30% 증가', text: '원반이 1.3배 커지고 돌아올 때 피해가 1.25배예요',
    apply: (L) => { L.scale = (L.scale ?? 1) * T.steel.giantScale; if (L.returning) L.returning = { ...L.returning, mult: T.steel.returnMult }; } },
  // 화이트
  { id: 'white-blast', only: 'white', slot: 1, branch: 2, max: 1, name: '빛 폭발', short: '4번째마다 빛 폭발', text: '4번째 공격마다 2m 빛 폭발이 일어나고(180%) 빛이 1마리를 뚫어요',
    apply: (L) => { L.explodeEvery = T.white.blastEvery; L.explosion = { ...lv7('white').explosion!, radius: T.white.blastRadius * M, coef: T.white.blastCoef }; L.pierce = (L.pierce ?? 0) + T.white.pierce; } },
  { id: 'white-glow', only: 'white', slot: 2, branch: 2, max: 1, name: '성광', short: '처치하면 방어선 회복', text: '적을 쓰러뜨리면 4% 확률로 방어선이 0.5% 회복돼요',
    apply: (_L, t) => { t.wallHeal = { chance: T.white.healChance, pct: T.white.healPct }; } },
  // 블랙(7-4)
  { id: 'black-blast', only: 'black', slot: 1, branch: 2, max: 1, name: '암흑 폭발', short: '5번째마다 암흑 폭발', text: '5번째 공격마다 1.6m 암흑 폭발이 일어나요(47%)',
    apply: (L) => { L.explodeEvery = T.black.blastEvery; L.explosion = { ...lv7('black').explosion!, radius: T.black.blastRadius * M, coef: T.black.blastCoef }; } },
  { id: 'black-shards', only: 'black', slot: 2, branch: 1, max: 1, name: '파편 처형', short: '처치하면 파편 2개', text: '적을 쓰러뜨리면 파편 2개가 튀고(각 35%) 처형 피해가 30%가 돼요',
    apply: (L, t) => { L.shardsOnKill = { count: T.black.shards, coef: T.black.shardCoef }; t.executeAdd = T.black.executeAdd; } }, // executeBonus를 올리면 장면이 안 읽어 피해에 안 붙었음(관리자팀 12/23) → BasicAttack.hitE
  // 스톤(7-4)
  { id: 'stone-shock', only: 'stone', slot: 1, branch: 2, max: 1, name: '충격파', short: '맞힌 자리 충격파', text: '맞힌 자리에 1.2m 충격파가 퍼져 적을 밀쳐요(12%)',
    apply: (L) => { L.splash = { radius: T.stone.shockRadius * M, coef: T.stone.shockCoef, knock: T.stone.shockKnock }; } },
  { id: 'stone-quake', only: 'stone', slot: 2, branch: 2, max: 1, name: '땅 울림', short: '12% 확률 기절', text: '12% 확률로 0.8초 기절시키고 더 세게 밀어내며 바위탄이 18% 세져요',
    apply: (L) => { const s = lv7('stone'); L.stun = s.stun; L.knock = s.knock; L.coef *= T.stone.quakeMult; } },
  // 블룸(7-4)
  { id: 'bloom-bloom', only: 'bloom', slot: 1, branch: 3, max: 1, name: '만개', short: '꽃 폭발 20% 증가', text: '꽃 폭발 반경이 1.2배가 돼요',
    apply: (L) => { if (L.seed) L.seed = { ...L.seed, radius: L.seed.radius * T.bloom.radiusMult }; } },
  { id: 'bloom-jail', only: 'bloom', slot: 2, branch: 2, max: 1, name: '뿌리 감옥', short: '속박 1.5초 · 엘리트도', text: '씨앗이 적을 1.5초 묶고 엘리트도 0.5초 멈추며, 묶인 적에게 피해가 10% 더 들어가요',
    apply: (L, t) => { L.root = Math.max(L.root ?? 0, T.bloom.root); L.rootElite = T.bloom.rootElite; coefTo(L, 'bloom', T.bloom.seedCoef); t.rootedAdd = T.bloom.rootedAdd; } },
  // 하울(7-4)
  { id: 'howl-stun', only: 'howl', slot: 1, branch: 2, max: 1, name: '기절 고리', short: '3번째 고리마다 기절', text: '3번째 고리마다 일반 적을 0.5초 기절시키고 고리 피해가 100%가 돼요',
    apply: (L) => { const p = lv7('howl').pulse!; if (L.pulse) L.pulse = { ...L.pulse, stunEvery: p.stunEvery, stunMs: p.stunMs }; coefTo(L, 'howl', T.howl.ringCoef); } },
  { id: 'howl-resonance', only: 'howl', slot: 2, branch: 2, max: 1, name: '공명', short: '맞은 적 피해 8% 증가', text: '고리에 맞은 적이 2초 동안 피해를 8% 더 받아요',
    apply: (L) => { L.shock = { mult: T.howl.resonance, ms: 2000 }; } },
  // 기어스(전장 포탑, 3절 · v0.2 그대로)
  { id: 'gears-turret', only: 'gears', slot: 1, branch: 3, max: 2, name: '포탑 증설', short: '포탑 +1대', text: '전장에 포탑이 1대 늘어요(최대 4대)',
    apply: (L, _t, n) => { if (L.turret) L.turret.max = Math.min(GEARS_FIELD.maxTurrets, L.turret.max + n); } },
  { id: 'gears-twin', only: 'gears', slot: 2, branch: 3, max: 1, name: '쌍포', short: '포탑 2발씩', text: '포탑이 2발씩 쏘고 포탄 폭발이 30% 커져요',
    apply: (L) => { L.shots = Math.max(L.shots, lv7('gears').shots); if (L.turret) L.turret.boom = (L.turret.boom ?? 1) * T.gears.twinBoom; } },
  // 신규 A(시제품): ① 용암길 · ② 연쇄 분화
  { id: 'nd2a-path', only: 'nd2a', slot: 1, branch: 3, max: 1, name: '용암길', short: '굴러간 길도 용암', text: '덩어리가 굴러간 길도 용암이 되어 분화 때 함께 터져요. 덩어리 피해는 20% 줄어요',
    apply: (L) => { if (L.lava) L.lava = { ...L.lava, path: true }; L.coef *= T.nd2a.lumpCut; } },
  { id: 'nd2a-chain', only: 'nd2a', slot: 2, branch: 2, max: 1, name: '연쇄 분화', short: '웅덩이 3개면 분화', text: '웅덩이가 3개만 차도 분화하고 분화 범위가 25% 넓어져요',
    apply: (L) => { if (L.lava) L.lava = { ...L.lava, need: T.nd2a.chainNeed, erupt: { ...L.lava.erupt, radius: L.lava.erupt.radius * T.nd2a.chainRadius } }; } },
  // 신규 B(시제품): ① 두 갈래 · ② 대충돌
  { id: 'nd2b-twin', only: 'nd2b', slot: 1, branch: 3, max: 1, name: '두 갈래', short: '사슬 2줄', text: '사슬 2줄로 두 무리를 따로 낚아요. 폭발 피해는 각 75%예요',
    apply: (L) => { if (L.snag) L.snag = { ...L.snag, chains: 2, chainCoef: T.nd2b.chainCoef }; } },
  { id: 'nd2b-crash', only: 'nd2b', slot: 2, branch: 2, max: 1, name: '대충돌', short: '폭발 30% 넓게', text: '충돌 폭발 범위가 30% 넓어지고 피해가 25% 커져요',
    apply: (L) => { if (L.snag) L.snag = { ...L.snag, blast: L.snag.blast * T.nd2b.crashRadius }; L.coef *= T.nd2b.crashDmg; } },
  // 신규 C(시제품): ① 두 무리 · ② 굶주림
  { id: 'nd2c-split', only: 'nd2c', slot: 1, branch: 3, max: 1, name: '두 무리', short: '무리 2개', text: '날개 무리가 둘로 나뉘어 서로 다른 사냥감을 물어요',
    apply: (L) => { if (L.swarm) L.swarm = { ...L.swarm, groups: 2 }; } },
  { id: 'nd2c-hunger', only: 'nd2c', slot: 2, branch: 2, max: 1, name: '굶주림', short: '8번 물면 폭발', text: '무리가 8번만 물어도 터져요',
    apply: (L) => { if (L.swarm) L.swarm = { ...L.swarm, need: T.nd2c.hungerNeed }; } },
  // 빙하(블루)
  { id: 'blue-freeze', only: 'blue', slot: 1, branch: 2, max: 1, name: '빙결', short: '15% 확률 얼림', text: '15% 확률로 적을 1초 얼리고 둔화가 45%가 돼요',
    apply: (L) => { L.freeze = { chance: T.blue.freeze, ms: T.blue.freezeMs }; L.slow = { ...(L.slow ?? lv7('blue').slow!), ratio: T.blue.slow }; } },
  { id: 'blue-burst', only: 'blue', slot: 2, branch: 2, max: 1, needs: 'blue-freeze', name: '빙결 폭발', short: '얼면 얼음 폭발', text: '적이 얼어붙는 순간 2.2m 얼음 폭발이 일어나요(160%)',
    apply: (L) => { L.freeze = { ...(L.freeze ?? { chance: T.blue.freeze, ms: T.blue.freezeMs }), burst: { radius: T.blue.burstRadius * M, coef: T.blue.burstCoef } }; } },
  // 윈드
  { id: 'wind-spin', only: 'wind', slot: 1, branch: 3, max: 1, name: '회전 칼날', short: '둘레를 도는 칼날', text: '드래곤 둘레를 바람 칼날 2개가 돌며 베어요(55%)',
    apply: (L) => { L.spin = { ...lv7('wind').spin!, coef: T.wind.bladeCoef }; } },
  { id: 'wind-gust', only: 'wind', slot: 2, branch: 1, max: 1, name: '돌풍', short: '칼날 +1발 · 관통', text: '칼날이 1발 늘고 적을 1마리 뚫어요',
    apply: (L) => { L.shots += 1; L.pierce = (L.pierce ?? 0) + (lv7('wind').pierce ?? 1); } },
  // 크림슨(7-4)
  { id: 'crimson-back', only: 'crimson', slot: 1, branch: 3, max: 1, name: '뒤쪽 베기', short: '앞뒤를 함께', text: '앞과 뒤를 함께 베고 베기 피해가 125%가 돼요',
    apply: (L) => { if (L.melee) L.melee = { ...L.melee, back: true }; coefTo(L, 'crimson', T.crimson.slashCoef); } },
  { id: 'crimson-spin', only: 'crimson', slot: 2, branch: 3, max: 1, name: '피의 회전', short: '5번째마다 회전 베기', text: '5번째 공격마다 한 바퀴 돌며 베어요(×1.5)',
    apply: (L) => { if (L.melee) L.melee = { ...L.melee, spinEvery: T.crimson.spinEvery }; } },
  // 미러
  { id: 'mirror-bounce', only: 'mirror', slot: 1, branch: 1, max: 1, name: '다중 반사', short: '튕김 +2번', text: '탄이 적 사이를 4번까지 튕기고 한 발 피해가 105%가 돼요',
    apply: (L) => { L.bounce = Math.max(L.bounce ?? 0, T.mirror.bounce); coefTo(L, 'mirror', T.mirror.shotCoef); } },
  { id: 'mirror-amp', only: 'mirror', slot: 2, branch: 1, max: 1, name: '증폭 거울', short: '튕겨도 피해 그대로', text: '튕겨도 피해가 줄지 않고 튕길 때마다 탄이 12% 커져요',
    apply: (L) => { L.bounceFalloff = 0; L.bounceGrow = T.mirror.grow; } },
  // 실바(v0.2 그대로)
  { id: 'silva-leaf', only: 'silva', slot: 1, branch: 1, max: 1, name: '큰 잎', short: '잎 관통 · 크기 30% 증가', text: '잎이 2마리를 뚫고 30% 커져요',
    apply: (L) => { const s = lv7('silva'); L.pierce = Math.max(L.pierce ?? 0, s.pierce ?? 2); L.scale = s.scale; } },
  { id: 'silva-vine', only: 'silva', slot: 2, branch: 2, max: 1, name: '덩굴손', short: '맞은 적 속박', text: '잎에 맞은 일반 적을 0.6초 묶어요',
    apply: (L) => { L.root = T.silva.root; } },
  // 포지
  { id: 'forge-wave', only: 'forge', slot: 1, branch: 2, max: 1, name: '큰 충격파', short: '충격파 2.4m', text: '망치 충격파가 2.4m로 넓어지고(90%) 망치를 더 자주 던져요',
    apply: (L) => { L.splash = lv7('forge').splash; L.interval = Math.min(L.interval, T.forge.interval); } },
  { id: 'forge-anvil', only: 'forge', slot: 2, branch: 2, max: 1, name: '모루 낙하', short: '4번째마다 모루', text: '4번째 공격마다 맞은 자리에 2.2m 모루가 떨어져요(160%)',
    apply: (L) => { L.explodeEvery = T.forge.anvilEvery; L.explosion = { radius: T.forge.anvilRadius * M, coef: T.forge.anvilCoef, color: T.forge.anvilEdge, core: T.forge.anvilCore }; } },
  // 크리스탈
  { id: 'crystal-lance', only: 'crystal', slot: 1, branch: 1, max: 1, name: '거대 수정 창', short: '8마리 관통', text: '수정 창이 8마리를 뚫고 40% 커지며 한 발 피해가 85%가 돼요',
    apply: (L) => { L.pierce = Math.max(L.pierce ?? 0, T.crystal.pierce); L.scale = T.crystal.scale; coefTo(L, 'crystal', T.crystal.lanceCoef); } },
  { id: 'crystal-slow', only: 'crystal', slot: 2, branch: 2, max: 1, name: '결정화', short: '둔화 · 받는 피해 증가', text: '창에 맞은 적이 1.5초 동안 30% 느려지고 피해를 10% 더 받아요',
    apply: (L) => { L.slow = { ratio: T.crystal.slow, ms: T.crystal.slowMs }; L.shock = { mult: T.crystal.shock, ms: T.crystal.slowMs }; } },
  // 크로노
  { id: 'chrono-bomb', only: 'chrono', slot: 1, branch: 2, max: 1, name: '시계 폭탄', short: '3번째마다 시계 폭탄', text: '3번째 공격마다 화살이 적에 박혀 0.8초 뒤 1.6m 폭발해요(140%)',
    apply: (L) => { L.timeBomb = { every: T.chrono.bombEvery, delay: T.chrono.bombDelay, radius: T.chrono.bombRadius * M, coef: T.chrono.bombCoef }; } },
  { id: 'chrono-count', only: 'chrono', slot: 2, branch: 2, max: 1, name: '초읽기', short: '연속 적중 6% 증가', text: '같은 엘리트·보스를 계속 맞히면 피해가 6%씩 커지고(최대 5번) 화살이 3발이 돼요',
    apply: (L, t) => { t.focusBonus = T.chrono.countPct; t.focusMax = T.chrono.countMax; t.focusRanked = true; L.shots = Math.max(L.shots, T.chrono.shots); } },
  // 보이드
  { id: 'void-blast', only: 'void', slot: 1, branch: 2, max: 1, name: '중력 폭발', short: '3번째마다 중력 폭발', text: '3번째 공격마다 2.2m 중력 폭발이 일어나요(160%)',
    apply: (L) => { const s = lv7('void'); L.explodeEvery = T.void.blastEvery; L.explosion = { ...s.explosion!, radius: T.void.blastRadius * M, coef: T.void.blastCoef }; L.splash = s.splash; } },
  { id: 'void-horizon', only: 'void', slot: 2, branch: 2, max: 1, name: '사건의 지평선', short: '폭발이 적을 당김', text: '중력 폭발이 주변 일반 적을 가운데로 끌어당겨요',
    apply: (L) => { if (L.explosion) L.explosion = { ...L.explosion, pull: T.void.pullMs }; } },
  // 오로라
  { id: 'aurora-sweep', only: 'aurora', slot: 1, branch: 2, max: 1, name: '극광 휩쓸기', short: '4초마다 넓은 띠', text: '4초마다 편대 앞을 넓은 극광 띠가 휩쓸어요(100%)',
    apply: (L) => { L.band = { every: T.aurora.sweepEvery, coef: T.aurora.sweepCoef, height: T.aurora.sweepHeight * M }; } },
  { id: 'aurora-mark', only: 'aurora', slot: 2, branch: 2, max: 1, name: '극광 표식', short: '맞은 적 피해 15% 증가', text: '맞은 적이 2초 동안 편대 모두에게 피해를 15% 더 받아요',
    apply: (L) => { L.shock = { mult: T.aurora.markPct, ms: 2000 }; } },
  // 아케인(공용 "분열" 카드는 아케인에게 안 나옴)
  { id: 'arcane-split', only: 'arcane', slot: 1, branch: 1, max: 1, name: '분열 추적', short: '3갈래 추적', text: '맞히면 3개(각 40%)로 갈라져 다른 적을 쫓아요',
    apply: (L) => { L.split = { ...lv7('arcane').split!, count: T.arcane.splitCount, coef: T.arcane.splitCoef }; } },
  { id: 'arcane-flood', only: 'arcane', slot: 2, branch: 1, max: 1, name: '마력 범람', short: '5번째마다 갈래 2배', text: '5번째 마력탄이 터지며 갈라지는 탄이 2배가 돼요',
    apply: (L) => { L.explodeEvery = T.arcane.floodEvery; L.explosion = { radius: T.arcane.floodRadius * M, coef: T.arcane.floodCoef, color: 0xb388ff }; L.splitBoostEvery = T.arcane.floodEvery; } },
];

/** 아이디 → 정의 */
export const UNIQUE_BY_ID: Record<string, UniqueDef> = Object.fromEntries(UNIQUE.map((u) => [u.id, u]));
