/**
 * 챕터 2 고유 강화 카드 첫 묶음 37장(기획 docs/plan/챕터2_드래곤개성_고유강화.md v0.2 2절) [수치 임시].
 * - 드래곤마다 ① 모양이 바뀌는 카드 · ② 1등 분야를 키우는 카드. 규칙은 레드 · 옐로 · 바하무트 고유 카드와 같다(UPS only + apply에서 엔진 값).
 * - "Lv.7 값" = 그 드래곤 챕터 1 기본 공격 Lv.7 데이터를 그대로(DRAGONS를 읽어 씀 → 챕터 1 값이 바뀌면 같이 따라감).
 * - 두 번째 묶음(새 코드 5장: 화이트 ② · 블룸 ② · 미러 ② · 크로노 ① · 보이드 ②)은 아직 없음.
 * - 레드 · 옐로 · 바하무트 카드와 확률은 그대로(이 표에 없음, 1팀 측정 중).
 */
import { DRAGONS, type BasicLevel, type DragonId } from '../data/dragons';
import { M } from '../data/stats';
import { GEARS_FIELD } from './defenseGears';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;

/** 챕터 1 Lv.7 값(깊은 복사) */
const lv7 = (id: DragonId): BasicLevel => JSON.parse(JSON.stringify((DRAGONS[id].basic as { levels: BasicLevel[] }).levels[6]));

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
  { id: 'green-cloud', only: 'green', slot: 1, branch: 2, max: 1, name: '독구름', short: '3번째마다 독구름', text: '3번째 공격마다 맞은 자리에 독구름이 2.5초 남아요',
    apply: (L) => { L.cloud = lv7('green').cloud; } },
  { id: 'green-burst', only: 'green', slot: 2, branch: 2, max: 1, name: '독 폭발', short: '중독된 적이 폭발', text: '중독된 적이 쓰러지면 1.8m 폭발해요(80%)',
    apply: (L) => { L.poisonBurst = lv7('green').poisonBurst; } },
  // 워터
  { id: 'water-wave', only: 'water', slot: 1, branch: 2, max: 1, name: '파도', short: '4초마다 파도', text: '4초마다 둘레 3.2m로 파도가 밀려나가 적을 밀쳐요',
    apply: (L) => { L.wave = lv7('water').wave; } },
  { id: 'water-splash', only: 'water', slot: 2, branch: 2, max: 1, name: '물보라', short: '물보라 + 둔화', text: '맞힌 자리에 물보라가 튀고 적이 25% 느려져요',
    apply: (L) => { const s = lv7('water'); L.splash = s.splash; L.slow = s.slow; } },
  // 샌드
  { id: 'sand-pillar', only: 'sand', slot: 1, branch: 2, max: 1, name: '모래 기둥', short: '5번째마다 모래 폭발', text: '5번째 공격마다 1.6m 모래 폭발이 일어나요(120%)',
    apply: (L) => { const s = lv7('sand'); L.explodeEvery = s.explodeEvery; L.explosion = s.explosion; } },
  { id: 'sand-storm', only: 'sand', slot: 2, branch: 3, max: 1, name: '모래 폭풍', short: '산탄 +2발', text: '산탄이 2발 늘고 더 넓게 퍼지며 약화가 20%가 돼요',
    apply: (L) => { const s = lv7('sand'); L.shots += 2; L.spread = s.spread; L.weaken = s.weaken; } },
  // 스틸
  { id: 'steel-spin', only: 'steel', slot: 1, branch: 3, max: 1, name: '회전 원반', short: '둘레를 도는 원반', text: '드래곤 둘레를 원반 2개가 돌며 베어요',
    apply: (L) => { L.spin = lv7('wind').spin; } },
  { id: 'steel-giant', only: 'steel', slot: 2, branch: 1, max: 1, name: '거대 원반', short: '원반 크기 50% 증가', text: '원반이 1.5배 커지고 돌아올 때 피해가 1.5배예요',
    apply: (L) => { L.scale = (L.scale ?? 1) * 1.5; if (L.returning) L.returning = { ...L.returning, mult: lv7('steel').returning?.mult ?? 1.5 }; } },
  // 화이트(②는 두 번째 묶음)
  { id: 'white-blast', only: 'white', slot: 1, branch: 2, max: 1, name: '빛 폭발', short: '4번째마다 빛 폭발', text: '4번째 공격마다 2m 빛 폭발이 일어나요(140%)',
    apply: (L) => { const s = lv7('white'); L.explodeEvery = s.explodeEvery; L.explosion = s.explosion; } },
  // 블랙
  { id: 'black-blast', only: 'black', slot: 1, branch: 2, max: 1, name: '암흑 폭발', short: '5번째마다 암흑 폭발', text: '5번째 공격마다 2.2m 암흑 폭발이 일어나요(160%)',
    apply: (L) => { const s = lv7('black'); L.explodeEvery = s.explodeEvery; L.explosion = s.explosion; } },
  { id: 'black-shards', only: 'black', slot: 2, branch: 1, max: 1, name: '파편 처형', short: '처치하면 파편 3개', text: '적을 쓰러뜨리면 파편 3개가 튀어 나가요(각 50%)',
    apply: (L) => { L.shardsOnKill = lv7('black').shardsOnKill; } },
  // 스톤
  { id: 'stone-shock', only: 'stone', slot: 1, branch: 2, max: 1, name: '충격파', short: '맞힌 자리 충격파', text: '맞힌 자리에 1.8m 충격파가 퍼져 적을 밀쳐요(60%)',
    apply: (L) => { L.splash = lv7('stone').splash; } },
  { id: 'stone-quake', only: 'stone', slot: 2, branch: 2, max: 1, name: '땅 울림', short: '12% 확률 기절', text: '12% 확률로 0.8초 기절시키고 더 세게 밀어내요',
    apply: (L) => { const s = lv7('stone'); L.stun = s.stun; L.knock = s.knock; } },
  // 블룸(②는 두 번째 묶음)
  { id: 'bloom-bloom', only: 'bloom', slot: 1, branch: 3, max: 1, name: '만개', short: '꽃 폭발 30% 증가', text: '꽃 폭발 반경이 1.3배가 되고 씨앗이 1개 늘어요',
    apply: (L) => { if (L.seed) L.seed = { ...L.seed, radius: L.seed.radius * 1.3 }; L.shots += 1; } },
  // 하울
  { id: 'howl-stun', only: 'howl', slot: 1, branch: 2, max: 1, name: '기절 고리', short: '3번째 고리마다 기절', text: '3번째 고리마다 일반 적을 0.5초 기절시켜요',
    apply: (L) => { const p = lv7('howl').pulse!; if (L.pulse) L.pulse = { ...L.pulse, stunEvery: p.stunEvery, stunMs: p.stunMs }; } },
  { id: 'howl-resonance', only: 'howl', slot: 2, branch: 2, max: 1, name: '공명', short: '맞은 적 피해 10% 증가', text: '고리에 맞은 적이 2초 동안 피해를 10% 더 받아요',
    apply: (L) => { L.shock = { mult: 1.1, ms: 2000 }; } },
  // 기어스(전장 포탑, 3절)
  { id: 'gears-turret', only: 'gears', slot: 1, branch: 3, max: 2, name: '포탑 증설', short: '포탑 +1대', text: '전장에 포탑이 1대 늘어요(최대 4대)',
    apply: (L, _t, n) => { if (L.turret) L.turret.max = Math.min(GEARS_FIELD.maxTurrets, L.turret.max + n); } },
  { id: 'gears-twin', only: 'gears', slot: 2, branch: 3, max: 1, name: '쌍포', short: '포탑 2발씩', text: '포탑이 2발씩 쏘고 포탄 폭발이 30% 커져요',
    apply: (L) => { L.shots = Math.max(L.shots, lv7('gears').shots); if (L.turret) L.turret.boom = (L.turret.boom ?? 1) * 1.3; } },
  // 빙하(블루)
  { id: 'blue-freeze', only: 'blue', slot: 1, branch: 2, max: 1, name: '빙결', short: '10% 확률 얼림', text: '10% 확률로 적을 1초 얼려요',
    apply: (L) => { const f = lv7('blue').freeze!; L.freeze = { chance: f.chance, ms: f.ms }; } },
  { id: 'blue-burst', only: 'blue', slot: 2, branch: 2, max: 1, needs: 'blue-freeze', name: '빙결 폭발', short: '얼면 얼음 폭발', text: '적이 얼어붙는 순간 1.8m 얼음 폭발이 일어나요(120%)',
    apply: (L) => { const f = lv7('blue').freeze!; L.freeze = { ...(L.freeze ?? { chance: f.chance, ms: f.ms }), burst: f.burst }; } },
  // 윈드
  { id: 'wind-spin', only: 'wind', slot: 1, branch: 3, max: 1, name: '회전 칼날', short: '둘레를 도는 칼날', text: '드래곤 둘레를 바람 칼날 2개가 돌며 베어요(45%)',
    apply: (L) => { L.spin = lv7('wind').spin; } },
  { id: 'wind-gust', only: 'wind', slot: 2, branch: 1, max: 1, name: '돌풍', short: '칼날 +1발 · 관통', text: '칼날이 1발 늘고 적을 1마리 뚫어요',
    apply: (L) => { L.shots += 1; L.pierce = (L.pierce ?? 0) + (lv7('wind').pierce ?? 1); } },
  // 크림슨
  { id: 'crimson-back', only: 'crimson', slot: 1, branch: 3, max: 1, name: '뒤쪽 베기', short: '앞뒤를 함께', text: '앞과 뒤를 함께 베어요',
    apply: (L) => { if (L.melee) L.melee = { ...L.melee, back: true }; } },
  { id: 'crimson-spin', only: 'crimson', slot: 2, branch: 3, max: 1, name: '피의 회전', short: '5번째마다 회전 베기', text: '5번째 공격마다 한 바퀴 돌며 베어요(×1.5)',
    apply: (L) => { if (L.melee) L.melee = { ...L.melee, spinEvery: lv7('crimson').melee?.spinEvery ?? 5 }; } },
  // 미러(②는 두 번째 묶음)
  { id: 'mirror-bounce', only: 'mirror', slot: 1, branch: 1, max: 1, name: '다중 반사', short: '튕김 +2번', text: '탄이 적 사이를 4번까지 튕겨요',
    apply: (L) => { L.bounce = Math.max(L.bounce ?? 0, lv7('mirror').bounce ?? 4); } },
  // 실바
  { id: 'silva-leaf', only: 'silva', slot: 1, branch: 1, max: 1, name: '큰 잎', short: '잎 관통 · 크기 30% 증가', text: '잎이 2마리를 뚫고 30% 커져요',
    apply: (L) => { const s = lv7('silva'); L.pierce = Math.max(L.pierce ?? 0, s.pierce ?? 2); L.scale = s.scale; } },
  { id: 'silva-vine', only: 'silva', slot: 2, branch: 2, max: 1, name: '덩굴손', short: '맞은 적 속박', text: '잎에 맞은 일반 적을 0.6초 묶어요',
    apply: (L) => { L.root = 600; } },
  // 포지
  { id: 'forge-wave', only: 'forge', slot: 1, branch: 2, max: 1, name: '큰 충격파', short: '충격파 2.4m', text: '망치 충격파가 2.4m로 넓어지고 적을 밀쳐요(90%)',
    apply: (L) => { L.splash = lv7('forge').splash; } },
  { id: 'forge-anvil', only: 'forge', slot: 2, branch: 2, max: 1, name: '모루 낙하', short: '4번째마다 폭발', text: '4번째 공격마다 맞은 자리에 2.2m 폭발이 일어나요',
    apply: (L) => { L.explodeEvery = 4; L.explosion = { radius: 2.2 * M, coef: 1.2, color: 0xff8a3d }; } },
  // 크리스탈
  { id: 'crystal-lance', only: 'crystal', slot: 1, branch: 1, max: 1, name: '거대 수정 창', short: '8마리 관통', text: '수정 창이 8마리를 뚫고 40% 커져요',
    apply: (L) => { const s = lv7('crystal'); L.pierce = Math.max(L.pierce ?? 0, s.pierce ?? 8); L.scale = s.scale; } },
  { id: 'crystal-slow', only: 'crystal', slot: 2, branch: 2, max: 1, name: '결정화', short: '맞은 적 둔화', text: '창에 맞은 적이 1.5초 동안 20% 느려져요',
    apply: (L) => { L.slow = { ratio: 0.2, ms: 1500 }; } },
  // 크로노(①은 두 번째 묶음)
  { id: 'chrono-count', only: 'chrono', slot: 2, branch: 2, max: 1, name: '초읽기', short: '연속 적중 5% 증가', text: '같은 엘리트·보스를 계속 맞히면 피해가 5%씩 커져요(최대 5번)',
    apply: (_L, t) => { t.focusBonus = 0.05; t.focusMax = 5; t.focusRanked = true; } },
  // 보이드(②는 두 번째 묶음)
  { id: 'void-blast', only: 'void', slot: 1, branch: 2, max: 1, name: '중력 폭발', short: '3번째마다 중력 폭발', text: '3번째 공격마다 2.2m 중력 폭발이 일어나요(140%)',
    apply: (L) => { const s = lv7('void'); L.explodeEvery = s.explodeEvery; L.explosion = s.explosion; L.splash = s.splash; } },
  // 오로라
  { id: 'aurora-sweep', only: 'aurora', slot: 1, branch: 2, max: 1, name: '극광 휩쓸기', short: '4초마다 넓은 띠', text: '4초마다 편대 앞을 넓은 극광 띠가 휩쓸어요(80%)',
    apply: (L) => { L.band = { every: 4000, coef: 0.8, height: 2.2 * M }; } },
  { id: 'aurora-mark', only: 'aurora', slot: 2, branch: 2, max: 1, name: '극광 표식', short: '맞은 적 피해 12% 증가', text: '맞은 적이 2초 동안 편대 모두에게 피해를 12% 더 받아요',
    apply: (L) => { L.shock = { mult: 1.12, ms: 2000 }; } },
  // 아케인(공용 "분열" 카드는 아케인에게 안 나옴)
  { id: 'arcane-split', only: 'arcane', slot: 1, branch: 1, max: 1, name: '분열 추적', short: '3갈래 추적', text: '맞히면 3개(각 35%)로 갈라져 다른 적을 쫓아요',
    apply: (L) => { L.split = lv7('arcane').split; } },
  { id: 'arcane-flood', only: 'arcane', slot: 2, branch: 1, max: 1, name: '마력 범람', short: '5번째마다 갈래 2배', text: '5번째 마력탄이 터지며 갈라지는 탄이 2배가 돼요',
    apply: (L) => { L.explodeEvery = 5; L.explosion = { radius: 1.2 * M, coef: 0.6, color: 0xb388ff }; L.splitBoostEvery = 5; } },
];

/** 아이디 → 정의 */
export const UNIQUE_BY_ID: Record<string, UniqueDef> = Object.fromEntries(UNIQUE.map((u) => [u.id, u]));
