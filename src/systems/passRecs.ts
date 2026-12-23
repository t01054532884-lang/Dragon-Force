import type { PassRec, PlayerProgress } from './Progress';

/**
 * 기간 한정 패스 기록을 id별로(ch2-pass, 관리자팀 2026-12-24). 저장 칸 PlayerProgress.passes[id].
 * - nd1의 예전 칸 ndPass(₩ 결제 기록 포함)는 읽을 때 passes.nd1로 옮기고, 저장할 때 같은 내용을 ndPass에도 다시 적는다
 *   → 이 버전 이전 앱(다른 기기 · 업데이트 안 한 기기)이 같은 저장을 읽어도 nd1 구매 · 받은 칸이 그대로 보임.
 * - 예전 앱이 ndPass만 고쳐 올린 경우(passes.nd1은 옛 값)도 있어서, 둘 다 있으면 합친다(mergeRec).
 * 이 파일은 Progress를 타입으로만 불러온다(실행 순환 없음).
 */
export const emptyRec = (id = ''): PassRec => ({ id, baseXp: 0, bonusXp: 0, claimed: [], pass: false, top: false, pick: null, pts: 0, runs: 0 });

/** 이 패스의 기록(없으면 시작 안 한 빈 기록, id '') */
export const passRec = (p: Pick<PlayerProgress, 'passes'>, id: string): PassRec => p.passes[id] ?? emptyRec();
export const withPassRec = (p: PlayerProgress, rec: PassRec): PlayerProgress => ({ ...p, passes: { ...p.passes, [rec.id]: rec } });

/**
 * 서버 장부(iapHistory)로 패스 구매 되살리기(관리자팀 12/24): 저장에서 기록이 사라졌어도 장부에 환불 안 된 패스 상품이 있으면
 * 산 표시(pass · top)만 켠다. 지급 거래 기록(txIds)과 받은 칸은 건드리지 않음(받은 칸은 저장의 예비 사본 passMarks로 남음).
 */
export function restorePassFlags(p: PlayerProgress, items: readonly { productId: string; refunded?: boolean }[], saleOf: (productId: string) => { passId: string; kind: 'line' | 'top' } | null, baseXp: number): { progress: PlayerProgress; restored: string[] } {
  let next = p;
  const restored: string[] = [];
  for (const it of items) {
    if (it.refunded) continue;
    const s = saleOf(it.productId);
    if (!s) continue;
    const cur = passRec(next, s.passId);
    const rec = cur.id === s.passId ? cur : { ...emptyRec(s.passId), baseXp }; // 기록이 통째로 없으면 지금부터 셈(nd1 점수가 부풀지 않게)
    const want = { pass: true, top: rec.top || s.kind === 'top' };
    if (rec.pass === want.pass && rec.top === want.top) continue;
    next = withPassRec(next, { ...rec, ...want });
    restored.push(`${s.passId}:${s.kind}`);
  }
  return { progress: next, restored };
}

/**
 * 같은 패스의 두 기록 합치기(같은 계정의 두 저장 — 예전 앱 · 다른 기기 · 클라우드 선택).
 * 결제한 줄은 어느 쪽이든 살리고(서버가 검증한 구매), 받은 칸은 합집합(두 번 받기 방지), 점수 · 판 수는 큰 쪽.
 * 시작 경험치는 a 쪽(계정 경험치도 a 쪽 기록이라 섞으면 점수가 부풀 수 있음). 고른 영웅은 a 쪽 우선.
 */
export function mergeRec(a: PassRec, b: PassRec): PassRec {
  if (!a.id) return b;
  if (!b.id || a.id !== b.id) return a;
  return {
    id: a.id,
    baseXp: a.baseXp,
    bonusXp: Math.max(a.bonusXp, b.bonusXp),
    claimed: [...new Set([...a.claimed, ...b.claimed])],
    pass: a.pass || b.pass,
    top: a.top || b.top,
    pick: a.pick ?? b.pick,
    pts: Math.max(a.pts, b.pts),
    runs: Math.max(a.runs, b.runs),
  };
}

/** 두 저장의 패스 기록 전체 합치기(id마다 mergeRec) */
export function mergePassMaps(a: Record<string, PassRec>, b: Record<string, PassRec>): Record<string, PassRec> {
  const out: Record<string, PassRec> = { ...a };
  for (const [id, rb] of Object.entries(b)) out[id] = out[id] ? mergeRec(out[id], rb) : rb;
  return out;
}

/** 예전 칸 ndPass 모양(1.0.5 ~ 이 버전 전): 바하무트 패스 = bahamut */
export interface LegacyNdPass {
  id: string;
  baseXp: number;
  bonusXp: number;
  claimed: string[];
  pass: boolean;
  bahamut: boolean;
  pick: string | null;
}
export const toLegacyNd = (r: PassRec): LegacyNdPass => ({ id: r.id, baseXp: r.baseXp, bonusXp: r.bonusXp, claimed: r.claimed, pass: r.pass, bahamut: r.top, pick: r.pick });
export const fromLegacyNd = (n: LegacyNdPass): PassRec => ({ ...emptyRec(n.id), baseXp: n.baseXp, bonusXp: n.bonusXp, claimed: n.claimed, pass: n.pass || n.bahamut, top: n.bahamut, pick: n.pick });
