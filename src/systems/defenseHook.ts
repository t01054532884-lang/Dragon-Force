import type Phaser from 'phaser';
import type { Enemy, EnemyAction } from '../objects/Enemy';

/**
 * 챕터 2 디펜스 시험 맵(개발 1팀, 2026-12-18)이 GameScene에 끼어드는 자리. 타입만 — 실제 규칙은 src/dev/defense.ts.
 * GameScene은 init 데이터로 받은 이 객체가 있을 때만 부른다(개발 서버·VITE_DEFENSE=1 빌드에서만 만들어짐 → 출시 빌드는 늘 null).
 */
export interface DefenseMode {
  /** 경험치 배율(챕터 2 짧은 웨이브 보정, 없으면 1) */
  readonly xpK?: number;
  /** 투기장 반지름(정사각, 장애물 없음): 화면을 다 덮는 크기 */
  arenaR(scene: Phaser.Scene): number;
  /** preload 끝: 21~24단계 적 그림·보조 드래곤 그림 */
  preload(scene: Phaser.Scene): void;
  /** create 끝: 카메라 고정·보조 드래곤·방어선·아이템 칸 */
  setup(scene: Phaser.Scene): void;
  /** 웨이브 진행(StageDirector·잡몹 패턴 대신). 일시정지·카드 고르기 중에는 불리지 않음 */
  update(delta: number): void;
  /** 적이 쫓아갈 곳: 자기 바로 아래(방어선 너머) */
  target(e: Enemy, def: Phaser.Math.Vector2): Phaser.Math.Vector2;
  /** 적 처치 순간(보상 처리 전) */
  onKill(e: Enemy): void;
  /** 포기(일시정지 창 나가기)·실패: 결과 정산·저장 없이 시험 결과 화면 */
  end(clear: boolean, reason?: string): void;
  /** 레벨업 카드 창을 디펜스가 직접 띄우면 true(챕터 2: 세 마리 기본 공격 강화) */
  levelUp?(reached: number): boolean;
  /** 변경 6(14-5): 적 패턴을 방어선용으로 바꿈(범위 패턴은 방어선 줄 위로, 끌어당기기·낙인은 방어선 장판으로). null이면 그 동작은 안 함 */
  adaptAction?(e: Enemy, act: EnemyAction): EnemyAction | null;
  /** 변경 6: 범위 패턴 판정 순간(드래곤 대신 방어선과 겹치는지) */
  patternHit?(act: EnemyAction, e: Enemy, dmg: number): void;
  /** 2팀 12/22: 원 예고를 디펜스가 직접 그림(빛 그림, 성벽 윗선 아래는 안 그림). 오브젝트 목록을 주면 GameScene은 원 도형을 안 그림 */
  circleWarn?(act: { x: number; r: number; ms: number }): Phaser.GameObjects.GameObject[] | null;
  /** 2팀 12/23: 부채꼴·직선 예고를 디펜스가 직접 그림(닿으면 띠, 못 닿으면 빈 목록). null이면 GameScene 기존 그림 */
  sweepWarn?(act: EnemyAction): Phaser.GameObjects.GameObject[] | null;
  /** 2팀 12/24: 탄 길 예고(lineWarn)를 빛줄기 그림으로. null이면 GameScene 기존 선 */
  aimWarn?(act: EnemyAction): Phaser.GameObjects.GameObject[] | null;
  /** 어려움 위험 지대: 디펜스는 드래곤이 피하지 않아 성벽 지속 피해로 */
  lingerHit?(x: number, dmg: number, e: Enemy): void;
  /** 화면 연출용 실제 시간(카드 고르기·필살기 조준 중에도 흐름) */
  realTick?(rawDelta: number): void;
  /** 타격감 2차(12/21): 적중 순간(지속 피해 제외) — 히트스톱·흔들림·치명타 연출 */
  hitFx?(e: Enemy, amount: number, crit: boolean, tag: string): void;
  /** 이 공격은 방패(정면 피해 감소)를 무시 */
  ignoreGuard?(tag: string): boolean;
  /** 챕터 2 진화 · 에픽 피해 배율(용살자 엘리트 · 보스 +25% 등) */
  evoDmg?(e: Enemy, tag: string): number;
  /** 챕터 2 회복(관리자팀 12/22 B안): 드래곤 회복(최대 HP 비율)을 성벽 회복으로 바꿈. 실제로 찬 양(성벽 HP) */
  healWall?(pct: number, gear?: boolean): number;
  /** 챕터 2 방패병: 이 자리(드래곤)에서 쏜 관통 공격을 이 적이 막는지 */
  pierceStop?(e: Enemy, fromX: number, fromY: number): boolean;
  /** 옆 칸 드래곤이 처치(tag = sub0: · sub1:로 시작): 그 드래곤 기본 공격의 처치 효과 */
  subKill?(e: Enemy, tag: string): void;
  /** 일시정지 창 머리 한 줄(2팀 12/22: 챕터 1 "21단계"가 나오던 것 → "어려움 2-1 · 웨이브 5/15 · Lv.3 · 처치 12") */
  pauseLine?(): string;
  /** 포기 확인 창(2팀 12/22): 지금 포기하면 받을 골드와 30초 전인지 */
  quitInfo?(): { gold: number; early: boolean };
  /** 일시정지 창 "이번 판에 얻은 스킬"(챕터 2 강화 카드). 없으면 챕터 1 스킬 목록 */
  pauseSkills?(): { icon?: string; glyph: string; name: string; sub: string; color: number }[];
}
