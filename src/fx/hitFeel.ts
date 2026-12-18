/**
 * 타격감 P0(기획 챕터 2 편대 2-1 5절, 챕터 1에도 적용) — 값은 [임시], 여기 한 곳에서 조정.
 * - 맞을 때 번쩍임: 공격한 드래곤의 속성색(팔레트 첫 색), 겹치면 새로 시작만
 * - 밀려남: 그림 층만 살짝(몸체·충돌·이동은 그대로 → 계속 밀려 멈추는 일 없음, 밸런스 영향 없음)
 * - 피해 숫자: 치명타만 1.4배, 한 화면 최대 30개
 * - 히트스톱: 필살기 적중 때 그 적만 잠깐 멈춤
 * - 사망: 속성색 파편 그림 4~6개, 같은 프레임 동시 처치는 한 번의 큰 연출로 묶음
 * - 효과음: 같은 소리 동시 최대 4개, 같은 소리 간격 50ms 이상, 대량 처치 소리
 */
export const HIT_FEEL = {
  flashMs: 70,
  /** 밀려남(px): 일반 적중 / 필살기 적중, 등급 배율(엘리트 절반·보스 없음) */
  nudgePx: 6,
  nudgeUltPx: 22,
  nudgeMs: 90,
  nudgeUltMs: 160,
  nudgeRank: { normal: 1, elite: 0.5, boss: 0 } as Record<string, number>,
  /** 히트스톱(ms): 필살기 적중 */
  stopUltMs: 45,
  /** 피해 숫자 */
  critScale: 1.4,
  maxNumbers: 30,
  /** 사망 파편: 한 마리 조각 수, 같은 프레임에서 따로 그리는 최대 마리 수, 묶어서 큰 연출을 내는 마리 수 */
  debrisMin: 4,
  debrisMax: 6,
  debrisPerFrame: 3,
  massKill: 5,
  /** 효과음 */
  sfxSameMax: 4,
  sfxMinGap: 50,
};

/** 파편 그림: 2팀 전용 그림(fx-debris-1~4)이 있으면 그것, 없으면 기존 조각 그림을 물들여 씀 */
export const DEBRIS_KEYS = ['fx-debris-1', 'fx-debris-2', 'fx-debris-3', 'fx-debris-4'];
export const DEBRIS_FALLBACK = ['fx-scale-shard', 'fx-ice-shard'];
