import { accountXp } from './AccountLevel';
import type { PlayerProgress } from './Progress';

// 클라우드 저장 1단계(2026-11-21, docs/CLOUD.md): 서버 없이도 시험할 수 있게 "무엇을 할지" 판단만 순수 함수로 둔다.
// Firebase 호출은 Cloud.ts가 맡고, 여기 규칙은 테스트(tests/cloud.test.ts)로 확인한다.

/** 이 기기가 기억하는 클라우드 상태(기기 저장 키 CLOUD_KEY) */
export interface CloudMeta {
  uid: string; // 마지막으로 맞춘 계정
  rev: number; // 마지막으로 맞춘 서버 버전(서버에 쓸 때마다 +1)
  dirty: boolean; // 마지막 맞춤 이후 이 기기에서 진행이 바뀜
  syncedAt: number;
  /**
   * 올리는 중인 저장의 지문(1.0.5). 서버에는 써졌는데 응답을 받기 전에 앱이 꺼지면(백그라운드·강제 종료) rev를 못 적어
   * 다음 실행 때 "서버가 앞서 있고 이 기기도 바뀜" → 고르기 창이 뜨던 원인. 서버 저장 지문이 이것과 같으면 내 업로드로 본다.
   */
  pending?: string;
}

export const CLOUD_KEY = 'dragon-force:cloud';

/** 서버 문서 users/{uid}의 요약(선택 화면 표시용) */
export interface SaveSummary {
  gold: number;
  rubies: number;
  dragons: number; // 보유 드래곤 수
  easyStage: number; // 쉬움 최고 해금 단계
  hardStage: number;
  /** 매우 어려움 최고 해금 단계(2026-11-26 추가 — 예전 서버 요약엔 없음) */
  extremeStage?: number;
  updatedAt: number;
}

export type SyncAction =
  | 'upload' // 서버에 없음 또는 이 기기만 바뀜 → 올리기
  | 'download' // 다른 기기가 바꿨고 이 기기는 그대로 → 받기
  | 'choose' // 둘 다 바뀌었거나 이 기기가 처음 → 자동 덮어쓰기·합산 금지, 사람이 고름
  | 'none';

/**
 * 시작할 때·다시 연결될 때 할 일.
 * - 서버에 기록이 없으면 이 기기 저장을 1회 올린다(기존 기기 저장 이전).
 * - 이 기기가 이 계정과 맞춘 적이 없는데 서버에 기록이 있으면 → 고르기(재설치·새 기기에서 "서버 기록 받기"가 기본 안내).
 * - 서버 버전이 같으면 이 기기 변경만 올린다. 서버가 앞서 있으면 이 기기가 그대로일 때만 받고, 아니면 고르기.
 */
export function decideSync(meta: CloudMeta | null, uid: string, remote: { rev: number } | null, localDirty: boolean): SyncAction {
  if (!remote) return 'upload';
  if (!meta || meta.uid !== uid) return 'choose';
  if (remote.rev === meta.rev) return localDirty ? 'upload' : 'none';
  if (remote.rev > meta.rev) return localDirty ? 'choose' : 'download';
  // 서버 버전이 이 기기 기억보다 낮음(서버 기록이 지워졌다 다시 생김 등) → 안전하게 고르기
  return 'choose';
}

export function summarize(p: PlayerProgress, now = Date.now()): SaveSummary {
  return {
    gold: p.gold,
    rubies: p.rubies,
    dragons: Object.values(p.dragons ?? {}).filter((d) => d?.unlocked).length,
    easyStage: Math.max(0, ...p.difficulty.easy.unlocked),
    hardStage: Math.max(0, ...p.difficulty.hard.unlocked),
    extremeStage: Math.max(0, ...(p.difficulty.extreme?.unlocked ?? [])),
    updatedAt: now,
  };
}

/** 선택 화면 한 줄: "쉬움 12단계 · 어려움 3단계 · 드래곤 4 · 골드 12,300 · 루비 540" */
export function summaryLine(s: SaveSummary): string {
  const parts = [`쉬움 ${s.easyStage}단계`];
  if (s.hardStage) parts.push(`어려움 ${s.hardStage}단계`);
  if (s.extremeStage) parts.push(`매우 어려움 ${s.extremeStage}단계`);
  parts.push(`드래곤 ${s.dragons}`, `골드 ${s.gold.toLocaleString()}`, `루비 ${s.rubies.toLocaleString()}`);
  return parts.join(' · ');
}

export function readMeta(text: string | null): CloudMeta | null {
  try {
    const j = JSON.parse(text ?? 'null');
    if (j && typeof j.uid === 'string' && Number.isFinite(j.rev)) {
      const m: CloudMeta = { uid: j.uid, rev: j.rev, dirty: !!j.dirty, syncedAt: Number(j.syncedAt) || 0 };
      if (typeof j.pending === 'string') m.pending = j.pending;
      return m;
    }
  } catch {
    /* 손상 → 처음 */
  }
  return null;
}

// ───────── 1.0.5: 고르기 창 없애기(제작자 2026-11-29 "일반 사용자에게 이 창은 뜨면 안 됨") ─────────

/** 저장 글의 지문(FNV-1a 32비트 + 길이) — 같은 글인지 비교용 */
export function saveHash(text: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return `${h.toString(16)}:${text.length}`;
}

/** 서버에 있는 다음 버전이 이 기기가 올리다 응답을 못 받은 바로 그 저장인가 */
export function ownUploadLanded(meta: CloudMeta | null, uid: string, remote: { rev: number; save: string } | null): boolean {
  return !!(meta && remote && meta.uid === uid && meta.pending && remote.rev === meta.rev + 1 && saveHash(remote.save) === meta.pending);
}

/** 진행도 비교 값(앞에서부터 비교): 계정 경험치(판·클리어 누적) → 클리어한 단계 수 → 보유 드래곤 → 판 수 */
export function progressKey(p: PlayerProgress): number[] {
  const cleared = Object.values(p.difficulty ?? {}).reduce((a, d) => a + (d?.cleared?.length ?? 0), 0);
  const dragons = Object.values(p.dragons ?? {}).filter((d) => d?.unlocked).length;
  return [accountXp(p), cleared, dragons, p.lifetime?.runs ?? 0];
}

/**
 * 둘 다 바뀐 저장 중 자동으로 고르기: 진행도가 더 많은 쪽. 완전히 같으면 'same'(→ 조용히 서버 기록).
 * 고르지 않은 쪽은 Cloud.ts가 기기에 백업으로 남긴다(지우지 않음).
 */
export function pickSide(local: PlayerProgress, remote: PlayerProgress): 'local' | 'remote' | 'same' {
  const a = progressKey(local);
  const b = progressKey(remote);
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i] > b[i] ? 'local' : 'remote';
  return 'same';
}

/** 결제 지급 거래 기록(withTx 키 앞부분) — iap · 패키지 · 패스 · 신규 드래곤 패스 · 루비 패스 · 스킨 열쇠 */
const PAID_TX = /^(iap|pkg|pass|ndpass|rubypass|skinkey):/;
const TX_KEEP = 50; // Progress.ts MAX_TX_IDS와 같음

/**
 * 고르지 않은 저장에만 있는 결제 지급(거래 번호). 고른 저장의 거래 기록이 가득 차(오래된 것이 잘렸을 수 있음) 있으면
 * 이미 받은 것을 두 번 줄 위험이 있어 비워 둔다(서버 장부는 그대로 남아 운영에서 확인 가능).
 */
export function paidTxMissing(chosen: PlayerProgress, other: PlayerProgress): string[] {
  const have = chosen.txIds ?? [];
  if (have.length >= TX_KEEP) return [];
  const set = new Set(have);
  const out: string[] = [];
  for (const k of other.txIds ?? []) {
    if (!PAID_TX.test(k) || set.has(k)) continue;
    const tx = k.slice(k.lastIndexOf(':') + 1);
    if (tx && !out.includes(tx)) out.push(tx);
  }
  return out;
}
