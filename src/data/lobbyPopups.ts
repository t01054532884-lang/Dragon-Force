/**
 * 로비 팝업 줄이기(1.1.0 화면 개편 — 기획팀 'AI 티 줄이기': 로비에 들어오면 팝업이 3개 연달아 떴음).
 * - 로비에 한 번 들어올 때 팝업은 하나만. 못 띄운 것은 남아 있다가 다음에 로비로 돌아올 때(전투 뒤 등) 차례로
 * - 첫 진입 팝업(출석·신규 드래곤 패스·레벨 축하 권유)은 하루(한국 시간)에 하나만
 * - 해금·보상 축하(난이도 해금·룬 상자 선물·던전 해금)는 그 일이 생겼을 때 알려야 해서 하루 제한 없이 한 번에 하나씩
 */
export type LobbyPopup = 'notice' | 'unlock' | 'ch2' | 'ch2hard' | 'bigNum' | 'runeGift' | 'dungeon' | 'levelPromo' | 'ndPass' | 'attendance';

/** 하루 하나 제한을 받는 첫 진입 팝업 */
export const DAILY_POPUPS: readonly LobbyPopup[] = ['levelPromo', 'ndPass', 'attendance'];
export const isDailyPopup = (k: LobbyPopup) => DAILY_POPUPS.includes(k);

/** 한국 시간 날짜 'YYYY-MM-DD' */
export const kstDay = (now: number) => new Date(now + 9 * 3_600_000).toISOString().slice(0, 10);

/**
 * 팝업 차례 실행: 각 단계는 띄울 게 없으면 then을 바로(같은 흐름에서) 부르고, 띄웠으면 닫힐 때 부른다.
 * 하나가 뜨면 그 뒤는 이번 진입에서 부르지 않는다. 첫 진입 팝업이 뜨면 markDaily로 오늘 날짜를 남긴다.
 * 돌려주는 값: 띄운 팝업(없으면 null)
 */
export function runLobbyPopups(
  steps: readonly [LobbyPopup, (then: () => void) => void][],
  o: { dailyDone: () => boolean; markDaily: () => void },
): LobbyPopup | null {
  for (const [kind, show] of steps) {
    if (isDailyPopup(kind) && o.dailyDone()) continue;
    let sync = true;
    let skipped = false;
    show(() => {
      if (sync) skipped = true;
    });
    sync = false;
    if (skipped) continue;
    if (isDailyPopup(kind)) o.markDaily();
    return kind;
  }
  return null;
}
