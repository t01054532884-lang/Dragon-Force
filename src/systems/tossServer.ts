import { User } from '@apps-in-toss/web-framework';
import { store } from '../platform';

// 앱인토스 빌드의 서버 연결(toss-iap, 2026-12-02) — Firebase SDK 없이 HTTPS fetch만 쓴다.
// 토스 빌드에는 firebase 묶음을 넣지 않는다(묶음 크기, 인증 iframe 문자열 — 1.0.6 점검). 대신:
//   1) SDK User.createAnonymousKeyAuthCode()로 일회용 코드 → 서버 tossLogin이 mTLS로 교환 → Firebase 커스텀 토큰
//   2) Identity Toolkit REST로 커스텀 토큰 → ID 토큰(1시간)·갱신 토큰(기기 저장)
//   3) 서버 함수는 callable HTTP 규격(POST {data}, Bearer ID 토큰), 진행 저장은 Firestore REST(같은 보안 규칙)
// 사용자 = 토스 익명 사용자 식별 키 → 같은 토스 계정이면 기기를 바꿔도 같은 UID(서버 저장·결제 장부 유지).

const env = import.meta.env;
const API_KEY = (env.VITE_FIREBASE_API_KEY as string | undefined) ?? '';
const PROJECT = (env.VITE_FIREBASE_PROJECT_ID as string | undefined) ?? '';
const REGION = 'asia-northeast3';
const AUTH_KEY = 'dragon-force:toss-auth';

export const tossServerConfigured = (): boolean => !!(API_KEY && PROJECT);

interface Saved {
  uid: string;
  refreshToken: string;
  keyHash: string; // 토스 사용자 확인용(같은 기기에서 토스 계정이 바뀌면 다시 로그인)
}

let idToken = '';
let expiresAt = 0;
let current: Saved | null = null;

export class TossServerError extends Error {
  constructor(
    readonly code: string,
    message = code,
  ) {
    super(message);
  }
}

async function sha256(s: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, '0')).join('');
}

/** 지금 토스 사용자 지문(getAnonymousKey의 hash를 다시 해시 — 기기에 원래 값을 남기지 않음). 못 얻으면 '' */
async function currentKeyHash(): Promise<string> {
  try {
    if (!User.getAnonymousKey.isSupported()) return '';
    const r = await User.getAnonymousKey();
    return r && typeof r === 'object' && 'hash' in r && r.hash ? await sha256(String(r.hash)) : '';
  } catch {
    return '';
  }
}

const readSaved = (): Saved | null => {
  try {
    const j = JSON.parse(store.getItem(AUTH_KEY) ?? 'null');
    return j && typeof j.uid === 'string' && typeof j.refreshToken === 'string' ? (j as Saved) : null;
  } catch {
    return null;
  }
};

/** JWT 내용(서명 확인 없이 — 서버가 확인함, 여기선 UID·만료만 읽음) */
function jwtClaims(token: string): { user_id?: string; sub?: string; exp?: number } {
  try {
    const p = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(decodeURIComponent(escape(atob(p + '='.repeat((4 - (p.length % 4)) % 4)))));
  } catch {
    return {};
  }
}

async function postJson<T>(url: string, body: unknown, headers: Record<string, string> = {}): Promise<{ status: number; json: T }> {
  const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(body) });
  const json = (await res.json().catch(() => ({}))) as T;
  return { status: res.status, json };
}

function adopt(token: string, refreshToken: string, keyHash: string): string {
  const c = jwtClaims(token);
  const uid = c.user_id ?? c.sub ?? '';
  if (!uid) throw new TossServerError('auth', 'no uid in ID token');
  idToken = token;
  expiresAt = (c.exp ?? Math.floor(Date.now() / 1000) + 3600) * 1000;
  current = { uid, refreshToken, keyHash };
  store.setItem(AUTH_KEY, JSON.stringify(current));
  return uid;
}

/** 갱신 토큰 → 새 ID 토큰 */
async function refresh(s: Saved): Promise<string> {
  const res = await fetch(`https://securetoken.googleapis.com/v1/token?key=${API_KEY}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: `grant_type=refresh_token&refresh_token=${encodeURIComponent(s.refreshToken)}`,
  });
  const j = (await res.json().catch(() => ({}))) as { id_token?: string; refresh_token?: string };
  if (!res.ok || !j.id_token) throw new TossServerError('refresh', `token refresh failed ${res.status}`);
  return adopt(j.id_token, j.refresh_token ?? s.refreshToken, s.keyHash);
}

/** 토스 인증 코드 → 서버 tossLogin → 커스텀 토큰 → ID 토큰 */
async function login(keyHash: string): Promise<string> {
  const { code } = await User.createAnonymousKeyAuthCode();
  const { token } = await callFn<{ token: string }>('tossLogin', { code }, false);
  const r = await postJson<{ idToken?: string; refreshToken?: string; error?: { message?: string } }>(
    `https://identitytoolkit.googleapis.com/v1/accounts:signInWithCustomToken?key=${API_KEY}`,
    { token, returnSecureToken: true },
  );
  if (!r.json.idToken || !r.json.refreshToken) throw new TossServerError('auth', r.json.error?.message ?? `sign-in failed ${r.status}`);
  return adopt(r.json.idToken, r.json.refreshToken, keyHash);
}

/**
 * 토스 사용자로 로그인하고 UID를 돌려준다(동의 창 없음 — 출시 체크리스트 "진입 직후 바텀시트 금지").
 * 저장된 갱신 토큰이 같은 토스 사용자 것이면 그걸로, 아니면 새로 로그인.
 */
export async function tossSignIn(): Promise<string> {
  if (!tossServerConfigured()) throw new TossServerError('config');
  const keyHash = await currentKeyHash();
  const saved = readSaved();
  if (saved && (!keyHash || !saved.keyHash || saved.keyHash === keyHash)) {
    try {
      return await refresh({ ...saved, keyHash: keyHash || saved.keyHash });
    } catch (e) {
      console.warn('saved sign-in refresh failed, signing in again', e);
    }
  }
  return login(keyHash);
}

export const tossUid = (): string => current?.uid ?? '';

/** 쓸 수 있는 ID 토큰(5분 안에 만료되면 갱신) */
async function token(): Promise<string> {
  if (!current) throw new TossServerError('signed-out');
  if (Date.now() > expiresAt - 5 * 60_000) await refresh(current);
  return idToken;
}

/** 서버 함수(callable) 호출. auth=false는 로그인 전(tossLogin)만 */
export async function callFn<T>(name: string, data: unknown = {}, auth = true): Promise<T> {
  const headers: Record<string, string> = auth ? { Authorization: `Bearer ${await token()}` } : {};
  const r = await postJson<{ result?: T; error?: { status?: string; message?: string } }>(`https://${REGION}-${PROJECT}.cloudfunctions.net/${name}`, { data }, headers);
  if (r.status === 200 && r.json && 'result' in r.json) return r.json.result as T;
  throw new TossServerError(r.json?.error?.status ?? `HTTP_${r.status}`, r.json?.error?.message ?? `${name} failed`);
}

// ───────── Firestore REST(진행 저장 users/{uid}, firestore.rules 그대로) ─────────

type FsValue =
  | { nullValue: null }
  | { booleanValue: boolean }
  | { integerValue: string }
  | { doubleValue: number }
  | { stringValue: string }
  | { timestampValue: string }
  | { arrayValue: { values?: FsValue[] } }
  | { mapValue: { fields?: Record<string, FsValue> } };

export function toFs(v: unknown): FsValue {
  if (v === null || v === undefined) return { nullValue: null };
  if (typeof v === 'boolean') return { booleanValue: v };
  if (typeof v === 'number') return Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v };
  if (typeof v === 'string') return { stringValue: v };
  if (Array.isArray(v)) return { arrayValue: { values: v.map(toFs) } };
  if (typeof v === 'object') return { mapValue: { fields: Object.fromEntries(Object.entries(v as Record<string, unknown>).filter(([, x]) => x !== undefined).map(([k, x]) => [k, toFs(x)])) } };
  return { stringValue: String(v) };
}

export function fromFs(v: FsValue | undefined): unknown {
  if (!v) return undefined;
  if ('nullValue' in v) return null;
  if ('booleanValue' in v) return v.booleanValue;
  if ('integerValue' in v) return Number(v.integerValue);
  if ('doubleValue' in v) return v.doubleValue;
  if ('stringValue' in v) return v.stringValue;
  if ('timestampValue' in v) return v.timestampValue;
  if ('arrayValue' in v) return (v.arrayValue.values ?? []).map(fromFs);
  if ('mapValue' in v) return Object.fromEntries(Object.entries(v.mapValue.fields ?? {}).map(([k, x]) => [k, fromFs(x)]));
  return undefined;
}

const DB = () => `projects/${PROJECT}/databases/(default)/documents`;

export interface RestDoc {
  data: Record<string, unknown>;
  updateTime: string;
}

/** users/{uid} 읽기(없으면 null) */
export async function readUserDoc(uid: string): Promise<RestDoc | null> {
  const res = await fetch(`https://firestore.googleapis.com/v1/${DB()}/users/${encodeURIComponent(uid)}`, { headers: { Authorization: `Bearer ${await token()}` } });
  if (res.status === 404) return null;
  const j = (await res.json().catch(() => ({}))) as { fields?: Record<string, FsValue>; updateTime?: string; error?: { status?: string } };
  if (!res.ok) throw new TossServerError(j.error?.status ?? `HTTP_${res.status}`, 'user doc read failed');
  return { data: fromFs({ mapValue: { fields: j.fields ?? {} } }) as Record<string, unknown>, updateTime: j.updateTime ?? '' };
}

/** users/{uid} 지우기(계정 삭제). 이미 없으면 그대로 성공 */
export async function deleteUserDoc(uid: string): Promise<void> {
  const res = await fetch(`https://firestore.googleapis.com/v1/${DB()}/users/${encodeURIComponent(uid)}`, { method: 'DELETE', headers: { Authorization: `Bearer ${await token()}` } });
  if (!res.ok && res.status !== 404) throw new TossServerError(`HTTP_${res.status}`, 'user doc delete failed');
}

/**
 * users/{uid} 쓰기. 읽은 문서가 그 사이 바뀌었으면(다른 기기가 먼저 씀) 'conflict'.
 * prev: 읽은 문서(없으면 새로 만듦). updatedAt은 서버 시각(보안 규칙 updatedAt == request.time).
 */
export async function writeUserDoc(uid: string, fields: Record<string, unknown>, prev: RestDoc | null): Promise<void> {
  const name = `${DB()}/users/${encodeURIComponent(uid)}`;
  const body = {
    writes: [
      {
        update: { name, fields: (toFs(fields) as { mapValue: { fields: Record<string, FsValue> } }).mapValue.fields },
        updateTransforms: [{ fieldPath: 'updatedAt', setToServerValue: 'REQUEST_TIME' }],
        currentDocument: prev ? { updateTime: prev.updateTime } : { exists: false },
      },
    ],
  };
  const r = await postJson<{ error?: { status?: string; message?: string } }>(`https://firestore.googleapis.com/v1/${DB()}:commit`, body, { Authorization: `Bearer ${await token()}` });
  if (r.status === 200) return;
  const status = r.json?.error?.status ?? `HTTP_${r.status}`;
  if (status === 'FAILED_PRECONDITION' || status === 'ALREADY_EXISTS' || status === 'ABORTED' || status === 'NOT_FOUND') throw new TossServerError('conflict', status);
  throw new TossServerError(status, r.json?.error?.message ?? 'user doc write failed');
}
