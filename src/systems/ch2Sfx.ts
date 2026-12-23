import type Phaser from 'phaser';
import { DRAGONS, type BaseDragonId, type DragonId } from '../data/dragons';
import { BASIC_FIRE_SFX, playSfx } from './Sfx';

/**
 * 챕터 2 드래곤 소리(관리자팀 12/23 타격감 점검): 발사음이 없던 8종 + 3타(강화 공격) 속성별 소리.
 * 새로 만든 파일은 없다 — public/sfx에 있는 우리 소리를 재생 빠르기(rate = 음높이·길이)만 바꿔 쓴다(크레딧 0).
 * 같은 파일을 쓰는 드래곤은 둘까지(셋 이상 똑같이 들리지 않게, 음높이도 다르게) — tests/ch2Sfx.test.ts.
 * 챕터 1은 이 파일을 쓰지 않는다(BASIC_FIRE_SFX 그대로).
 */
export interface SfxLayer {
  key: string;
  rate: number;
  /** 파일 앞부분만(ms, 재생 빠르기 반영 전 실제 들리는 길이) */
  maxMs?: number;
  /** 채널 음량에 곱함 */
  vol?: number;
}

/** 챕터 1 발사음이 없는 드래곤(블룸은 씨앗이 터질 때 소리가 나서 제외) */
export const CH2_FIRE_EXTRA: Partial<Record<DragonId, SfxLayer[]>> = {
  green: [{ key: 'sfx-bloom-pop', rate: 0.72 }], // 독: 낮고 끈적한 퐁
  white: [{ key: 'sfx-aurora-shot', rate: 1.3 }], // 빛: 높고 맑은 빛살
  stone: [{ key: 'sfx-fault-crack', rate: 1.45, maxMs: 200 }], // 대지: 짧은 돌 깨짐
  gears: [{ key: 'sfx-steel-disc', rate: 1.6, maxMs: 140 }], // 기계: 높은 금속 철컥(스틸 원반보다 짧고 높게)
  silva: [{ key: 'sfx-wind-blade', rate: 1.45, maxMs: 180 }], // 숲: 잎이 스치는 휙
  // 신규 시제품(임시 소리, 출시 전 교체): B 사슬 던짐 · C 날개 펼침
  nd2a: [{ key: 'sfx-explode', rate: 0.8, maxMs: 220 }], // 신규 A 임시: 쿵
  nd2b: [{ key: 'sfx-fault-crack', rate: 1.2, maxMs: 200 }],
  nd2c: [{ key: 'sfx-wind-blade', rate: 1.25, maxMs: 180 }],
  forge: [{ key: 'sfx-steel-swords', rate: 0.7, maxMs: 220 }], // 대장간: 낮은 쇠망치 쾅
  crystal: [{ key: 'sfx-ice-shard', rate: 1.35 }], // 수정: 빙하보다 높은 쨍
  // 전설 바하무트: 레드 화염보다 낮은 불길 + 더 낮은 울림을 겹쳐 묵직하게
  bahamut: [{ key: 'sfx-red-fire', rate: 0.72 }, { key: 'sfx-howl-pulse', rate: 0.7, vol: 0.7 }],
};

/** 챕터 1과 같은 파일을 쓰는 둘 중 하나만 챕터 2에서 음높이를 낮춤(블랙 · 아케인이 같은 그림자 마법 소리) */
export const CH2_FIRE_RATE: Partial<Record<DragonId, number>> = { arcane: 0.82 };

/** 발사음 한 벌: 챕터 1 소리가 있으면 그것, 없으면 위 표 */
export function ch2FireLayers(id: DragonId): SfxLayer[] {
  const base = BASIC_FIRE_SFX[id];
  if (base) return [{ key: base, rate: CH2_FIRE_RATE[id] ?? 1 }];
  return CH2_FIRE_EXTRA[id] ?? [];
}

/**
 * 가운데 드래곤 발사 + 발사음. 보통은 GameScene이 챕터 1 발사음을 내고 여기선 없던 8종만 더함.
 * CH2_FIRE_RATE가 있는 드래곤(아케인)은 GameScene 소리를 그 한 번만 빼고 여기서 낮춘 음으로 냄(가운데에서도 블랙과 다르게, 관리자팀 12/23).
 */
export function fireMainCh2(scene: Phaser.Scene, id: DragonId, fire: () => void): void {
  const key = BASIC_FIRE_SFX[id];
  if (!key || CH2_FIRE_RATE[id] === undefined) {
    fire();
    playCh2Fire(scene, id, 1, true);
    return;
  }
  BASIC_FIRE_SFX[id] = undefined;
  try {
    fire();
  } finally {
    BASIC_FIRE_SFX[id] = key;
  }
  playCh2Fire(scene, id, 1, false);
}

/** 발사음 재생(GameScene 발사음과 같은 기준: 앞 0.3초 · 음량 60%, 양옆은 거기에 × side) */
export function playCh2Fire(scene: Phaser.Scene, id: DragonId, side = 1, onlyExtra = false): void {
  // onlyExtra(가운데 드래곤): GameScene이 챕터 1 발사음을 이미 냄 → 챕터 1 소리가 없는 8종만
  const layers = onlyExtra ? (BASIC_FIRE_SFX[id] ? [] : (CH2_FIRE_EXTRA[id] ?? [])) : ch2FireLayers(id);
  layers.forEach((l, i) =>
    playSfx(scene, l.key, { rate: l.rate * (0.96 + Math.random() * 0.08), vol: 0.6 * side * (l.vol ?? 1), maxMs: l.maxMs ?? 300, as: `fire:${id}:${i}` }),
  );
}

/** 3타(강화 공격) 소리: 24종 속성마다 다른 소리, 전설은 낮은 울림 한 겹 더 */
const CH2_STRIKE_SFX0: Record<BaseDragonId, SfxLayer> = {
  red: { key: 'sfx-fire-ground', rate: 1.0 },
  crimson: { key: 'sfx-crimson-drain', rate: 1.35, maxMs: 380 },
  bahamut: { key: 'sfx-fire-ground', rate: 0.78 },
  howl: { key: 'sfx-howl-roar', rate: 1.3, maxMs: 420 },
  steel: { key: 'sfx-steel-swords', rate: 1.15, maxMs: 380 },
  stone: { key: 'sfx-fault-crack', rate: 1.0, maxMs: 450 },
  forge: { key: 'sfx-scale-block', rate: 0.85, maxMs: 420 },
  wind: { key: 'sfx-wind-blade', rate: 1.0, maxMs: 420 },
  crystal: { key: 'sfx-scale-shatter', rate: 1.2, maxMs: 420 },
  mirror: { key: 'sfx-mirror-clone', rate: 1.4, maxMs: 380 },
  arcane: { key: 'sfx-shadow-magic', rate: 0.8, maxMs: 420 },
  sand: { key: 'sfx-sand-swamp', rate: 1.3, maxMs: 400 },
  green: { key: 'sfx-bloom-thorns', rate: 0.8, maxMs: 420 },
  blue: { key: 'sfx-ice-shard', rate: 0.75, maxMs: 420 },
  water: { key: 'sfx-water-blast', rate: 0.8, maxMs: 420 },
  void: { key: 'sfx-void-shot', rate: 0.7, maxMs: 420 },
  black: { key: 'sfx-shadow-magic', rate: 1.2, maxMs: 380 },
  gears: { key: 'sfx-steel-disc', rate: 0.7, maxMs: 380 },
  yellow: { key: 'sfx-thunder-breath', rate: 0.85, maxMs: 420 },
  white: { key: 'sfx-shield', rate: 1.15, maxMs: 400 },
  aurora: { key: 'sfx-aurora-sweep', rate: 1.4, maxMs: 450 },
  silva: { key: 'sfx-bloom-thorns', rate: 1.25, maxMs: 380 },
  bloom: { key: 'sfx-bloom-pop', rate: 0.6, maxMs: 380, vol: 1.3 },
  chrono: { key: 'sfx-chrono-boom', rate: 1.25, maxMs: 420 },
};
/** 신규 시제품 칸은 비슷한 드래곤 값을 임시로(출시 전 교체 — docs/plan/신규드래곤_임시그림_목록.md) */
export const CH2_STRIKE_SFX: Record<DragonId, SfxLayer> = { ...CH2_STRIKE_SFX0, nd2a: { ...CH2_STRIKE_SFX0.forge, rate: 0.9 }, nd2b: { ...CH2_STRIKE_SFX0.stone, rate: 0.85 }, nd2c: { ...CH2_STRIKE_SFX0.silva, rate: 1.1 } };

/** 전설 3타에 얹는 낮고 묵직한 층(폭발음을 반 빠르기로) */
export const LEGEND_STRIKE_LAYER: SfxLayer = { key: 'sfx-explode', rate: 0.52, maxMs: 520, vol: 0.75 };

export function ch2StrikeLayers(id: DragonId): SfxLayer[] {
  const main = CH2_STRIKE_SFX[id];
  const out = main ? [main] : [];
  if (DRAGONS[id]?.rarity === 'legendary') out.push(LEGEND_STRIKE_LAYER);
  return out;
}

export function playCh2Strike(scene: Phaser.Scene, id: DragonId): void {
  ch2StrikeLayers(id).forEach((l, i) =>
    playSfx(scene, l.key, { rate: l.rate * (0.97 + Math.random() * 0.06), vol: 0.7 * (l.vol ?? 1), maxMs: l.maxMs, as: `strike:${id}:${i}` }),
  );
}
