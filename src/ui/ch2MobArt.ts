/**
 * 챕터 2 몬스터 그림 읽기 목록(2팀 12/22 오류 수정, 관리자팀: 단계에 안 쓰는 몬스터 그림은 메모리에 올리지 않음).
 * 예전에는 빌려 오는 단계(plan.stageIds)의 몬스터 그림을 전부(보스·엘리트·소환물 포함 약 22장) 읽었다 →
 * 이 판에 실제로 나오는 종류만: 역할별 목록 + 웨이브의 엘리트·보스(상황 엘리트 포함) + 자폭형 + 그 몬스터가 소환하는 종류.
 * 목록에서 빠진 그림이 있어도 적은 도형 그림으로 나오고, 2.5D Tripo 대체 그림(defense3d ownArtFirst)이 덮는다.
 */
import { ENEMIES, type EnemyKind } from '../data/enemies';
import { ART_FILES } from './art';

export const CH2_MOB_ART_RULES = {
  /** 켜면 실제로 나오는 종류만 읽음(끄면 예전처럼 단계 전체) */
  onlyUsed: true,
};

/** 이 판 몬스터 종류(소환물까지 따라감) */
export function ch2MobKinds(plan: { waves: unknown[]; kinds: Record<string, readonly string[]> }, extra: readonly string[] = []): string[] {
  const out = new Set<string>();
  const add = (k: string) => {
    if (out.has(k) || !ENEMIES[k as EnemyKind]) return;
    out.add(k);
    // 소환형(summon.kind)·패턴 소환({ t: 'summon', kind })을 따라감
    for (const m of JSON.stringify(ENEMIES[k as EnemyKind]).matchAll(/"kind":"([a-z0-9_]+)"/g)) add(m[1]);
  };
  for (const k of [...Object.values(plan.kinds).flat(), ...extra]) add(k);
  for (const m of JSON.stringify(plan.waves).matchAll(/"kind":"([a-z0-9_]+)"/g)) add(m[1]);
  return [...out];
}

/** 읽을 그림 키(그림 파일이 있는 것만) */
export function ch2MobArtKeys(plan: Parameters<typeof ch2MobKinds>[0], extra: readonly string[] = []): string[] {
  return ch2MobKinds(plan, extra).map((k) => `art-${ENEMIES[k as EnemyKind].texture}`).filter((key) => ART_FILES[key]);
}
