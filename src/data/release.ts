/**
 * 출시 스위치(관리자팀 12/24 ch2-release, 제작자 확정): 1.2.0은 챕터 2만 먼저 출시하고 신화 강림 패스(c2p1)는 12/28 업데이트.
 * false면 패스 화면 · 로비 팝업 · 패스 메뉴 줄 · 빨간 점 · 딥링크 · 상품표 · 판 점수 쌓기가 모두 꺼진다.
 * 원격(version.json)으로 켤 수 없게 코드 상수로만 둔다 — 켜는 것은 그 업데이트 빌드에서. 고정: tests/ch2Release.test.ts
 * (패스 규칙 테스트는 vi.mock으로 이 값을 true로 바꿔 시험한다)
 */
export const CH2_PASS_RELEASED: boolean = false;
