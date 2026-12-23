import { CH2_PASS } from '../data/ch2Pass';
import { passRunStats, Progress, setPassRunHook } from '../systems/Progress';
import { passRec } from '../systems/passRecs';

/**
 * 챕터 2 패스 판당 평균 점수 출력(개발 서버 전용, 관리자팀 12/24): 42일 · 30레벨(17,400점)이 하루 3~4판으로 약 29일에 끝나는지 실제 판으로 확인.
 * - 판을 끝낼 때마다 콘솔에 한 줄: 이번 판 점수 · 누적 · 판당 평균 · 하루 3.5판 기준 완주 일수
 * - 콘솔에서 passStats() → 지금 저장의 누적 점수 · 판 수 · 평균 · 예상 일수(하루 3판 · 3.5판 · 4판)
 * 기록(pts · runs)은 저장 passes.c2p1에 있어 출시 빌드 저장에서도 같은 값을 계산할 수 있다.
 */
export function installPassLog(): void {
  setPassRunHook((i) => {
    const s = passRunStats(i);
    console.info(`[패스 ${i.id}] 챕터 ${i.chapter} 판 +${i.add}점(경험치 ${i.xp}${i.bonus ? `, 새 드래곤 +${Math.round(i.bonus * 100)}%` : ''}) 누적 ${i.pts}점 ${i.runs}판, 판당 평균 ${s.avg}점, ${s.total}점까지 하루 3.5판이면 ${s.days35}일`);
  });
  (window as unknown as { passStats: () => unknown }).passStats = () => {
    const r = passRec(Progress.load(), CH2_PASS.id);
    const s = passRunStats(r);
    const days = (perDay: number) => (s.avg ? Math.round((s.total / (s.avg * perDay)) * 10) / 10 : 0);
    return { id: CH2_PASS.id, pts: r.pts, runs: r.runs, avg: s.avg, total: s.total, days3: days(3), days35: s.days35, days4: days(4), limitDays: CH2_PASS.days };
  };
}
