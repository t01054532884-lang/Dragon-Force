/**
 * 1.1.3 "숫자가 커졌어요" 첫 로비 안내(기획팀 ② 확정본, 2026-12-18).
 * - 1.1.3을 받은 뒤 처음 로비에 들어올 때 1번. 기기 저장(설정 bigNum)
 * - 새로 설치한 사람에게는 안 띄움(처음부터 큰 숫자라 비교 대상이 없음)
 * - 판단은 1.1.3이 처음 켜질 때 한 번: 그때 진행 저장이 이미 있으면 기존 이용자 → 'pending', 없으면 새 설치 → 'done'
 * - 로비 진입 한 번에 팝업 하나: 해금 팝업이 먼저, 이 안내는 그다음, 출석·패스 권유보다 앞(LobbyScene runLobbyPopups 순서)
 */
export type BigNumState = 'pending' | 'done';

export function decideBigNum(current: BigNumState | undefined, hadSave: boolean): BigNumState {
  if (current) return current;
  return hadSave ? 'pending' : 'done';
}
