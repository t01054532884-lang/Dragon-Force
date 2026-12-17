/**
 * 1.1.3 표기 수치 ×10(제작자 결정 2026-12-18, 설계 docs/plan/기획팀_표기수치_키우기_설계.md 2절 A안).
 * 게임 안 계산(공격력·HP·전투력·적 체력)은 그대로 두고, 사람 눈에 보이는 "힘 숫자"만 이 함수들을 거쳐 ×10으로 보여 준다.
 * - 거치는 것: 공격력·HP·전투력·권장 전투력·회복량·피해 숫자, 장비·연구소의 "실제로 오른 양"
 * - 거치지 않는 것: %, 골드·루비·조각, 경험치, 시간, 단계 번호, 리더보드 점수(게임센터 최고 전투력 포함 — 기존 기록과 단위가 섞이지 않게)
 * 화면 숫자를 새로 그릴 때는 직접 toFixed·Math.round 하지 말고 반드시 여기 함수를 쓴다(섞임 방지).
 */
export const SHOWN_SCALE = 10;

/** 화면 숫자(정수): 반올림 */
export const shownValue = (v: number): number => Math.round(v * SHOWN_SCALE);

/** 화면 숫자(천 단위 쉼표 글자) */
export const shownPower = (v: number): string => shownValue(v).toLocaleString('en-US');

/** 지금 HP처럼 0이 되기 전까지 0으로 보이면 안 되는 값: 올림(0 이하는 0) */
export const shownCeil = (v: number): string => Math.max(0, Math.ceil(v * SHOWN_SCALE - 1e-9)).toLocaleString('en-US');
