import type Phaser from 'phaser';
import type { Enemy } from '../objects/Enemy';
import type { RunStats } from '../data/stats';
import type { HitSpec } from './Damage';
import type { BattleFx } from '../fx/BattleFx';

/** 기본공격·스킬 시스템이 게임 장면에서 빌려 쓰는 것들 */
export interface CombatHost {
  scene: Phaser.Scene;
  player: Phaser.GameObjects.Image;
  facing: Phaser.Math.Vector2; // 드래곤이 마지막으로 움직인 방향(길이 1)
  stats: RunStats;
  enemies(): Enemy[];
  level(id: string): number; // 카드 레벨(0이면 없음)
  /** 모든 피해가 지나가는 한 곳: 피해 계산 → 적 체력 감소 → 처치 처리. 죽였으면 true */
  hit(enemy: Enemy, spec: HitSpec): boolean | void;
  /** 남은 체력과 상관없이 처치(필살기: 화면 안 일반 몬스터). 피해 기록에는 남은 체력만큼 */
  kill?(enemy: Enemy, tag: string): void;
  /** 드래곤 회복(최대 HP 비율). 화이트 특성 */
  /** 실제로 찬 HP(최대 HP 넘는 만큼은 0) */
  heal?(pct: number): number | void;
  /** 보이기만 하는 전투 연출(8단계 D). 없으면 연출 없이 그대로 동작 */
  fx?: BattleFx;
  /** 기본 공격 한 묶음을 쏠 때 한 번(발사점 섬광·반동·발사음). angle = 첫 탄 방향 */
  onFire?(angle: number): void;
  /** 1.0.8: 액티브 스킬이 발동한 순간(드래곤 몸 번쩍 — 보기만) */
  onSkill?(): void;
  /** 이 자리가 벽 밖이거나 장애물 안이면 true — 드래곤 탄은 여기서 사라진다(제작자 2026-11-26: 장애물을 통과하지 않게) */
  blocked?(x: number, y: number): boolean;
  /** 1.0.5 전투 스킬: 전장 중심·반지름(도탄 구슬 벽 반사) */
  arena?: { x: number; y: number; r: number };
  /** 1.0.5: 전장 경계 밖인가(장애물은 보지 않음 — 도탄 구슬은 장애물을 통과) */
  outside?(x: number, y: number, margin: number): boolean;
  /** 1.0.5: ms 동안 드래곤 무적(역린) */
  invuln?(ms: number): void;
  /** 1.0.5: 출격 드래곤 속성(새끼 용 Lv.5 상태이상) */
  element?: string;
  /** 1.0.5: 이 자리 근처의 적 탄 하나를 지운다(용의 수호환). 지웠으면 true */
  eraseShot?(x: number, y: number, r: number): boolean;
  /** 챕터 2: 이 적이 관통을 막으면 true(방패병 정면, 방패가 아직 안 깨짐) — 탄은 여기서 멈춤 */
  pierceStop?(e: Enemy): boolean;
  /** 챕터 2: 기본 공격 탄을 선분으로 판정(느린 기기에서 빠지지 않게, 12/24). 없거나 false면 예전 끝점 판정(챕터 1) */
  sweep?(): boolean;
}
