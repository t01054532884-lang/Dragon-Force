import { DEMO, PLATFORM, onStoreWrite, platform, store } from '../platform';
import { ACCOUNT_KEY, setAccountProvider, wipeLocalData, type AccountProvider, type AccountResult, type AccountState } from './Account';
import { AppleCancelled, appleCredential } from './appleAuth';
import { GoogleCancelled, googleClientId, googleCredential, googleSignOut } from './googleAuth';
import { CLOUD_KEY, decideSync, ownUploadLanded, paidTxMissing, pickSide, readMeta, saveHash, summarize, type CloudMeta, type SaveSummary } from './cloudSync';
import { keepHigherLab, loadProgress, mergeSides, saveProgress, SAVE_KEY, type PlayerProgress } from './Progress';
import { retryPay, setPayRetry, setPayState } from './Purchases';

// 클라우드 저장 1단계(2026-11-21, docs/CLOUD.md): Firebase 익명 로그인(= 게스트 UID) + Firestore users/{uid}에 진행 저장.
// - 설정 값(VITE_FIREBASE_*)이 없거나 토스·데모 빌드면 꺼짐 → 지금처럼 기기에만 저장.
// - 자동 덮어쓰기·합산 금지: 둘 다 바뀌었으면 "이 기기 / 서버" 선택(로비가 cloud.conflict를 보고 묻는다).
// - 서버 쓰기는 트랜잭션 + 버전(rev) 하나씩 증가(보안 규칙도 같은 조건) → 두 기기가 동시에 써도 한쪽만 성공, 다른 쪽은 고르기.
// - 재화를 서버가 계산하는 것은 3단계(Cloud Functions). 이 단계는 "진행 백업·기기 이전".
// - 2단계(2026-11-23, docs/PAYMENTS.md): iOS에서 Sign in with Apple 연결(같은 UID 유지) · 다른 기기에서 Apple로 이어 하기 ·
//   계정 삭제 때 Apple 토큰 해지. iOS + RevenueCat 키가 있으면 결제(iosPurchases.ts)를 켠다.

const env = import.meta.env;
const CONFIG = {
  apiKey: env.VITE_FIREBASE_API_KEY as string | undefined,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN as string | undefined,
  projectId: env.VITE_FIREBASE_PROJECT_ID as string | undefined,
  appId: env.VITE_FIREBASE_APP_ID as string | undefined,
};
const BEFORE_KEY = 'dragon-force:progress:before-cloud'; // 서버 기록을 받기 직전 이 기기 저장(되돌리기용)
/** 1.0.5: 자동으로 고르지 않은 쪽 저장(최근 3개, 나중에 복구용) */
export const SYNC_BACKUP_KEY = 'dragon-force:progress:sync-backups';
/** 1.0.5: 고르지 않은 저장에만 있던 결제 지급(거래 번호) — 서버(iapRedeliver)에 다시 받기를 요청할 목록 */
const REDELIVER_KEY = 'dragon-force:iap-redeliver';
const UPLOAD_DELAY_MS = 8000;
const START_TIMEOUT_MS = 4000;

export type CloudStatus = 'off' | 'connecting' | 'synced' | 'pending' | 'offline' | 'conflict' | 'error';

class Conflict extends Error {}

// Firebase 모듈은 켜질 때만 불러온다(번들 첫 화면 크기 유지)
type Fb = {
  app: import('firebase/app').FirebaseApp;
  auth: import('firebase/auth').Auth;
  db: import('firebase/firestore').Firestore;
  A: typeof import('firebase/auth');
  F: typeof import('firebase/firestore');
};
let fb: Fb | null = null;
let uid = '';
let applying = false;
let timer: ReturnType<typeof setTimeout> | null = null;
/** Apple ID가 이미 다른 계정에 연결돼 있을 때 받은 자격 증명(그 계정으로 바꿀 때 씀) */
let pendingApple: import('firebase/auth').AuthCredential | null = null;
/** linkGoogle이 'in-use'일 때 받아 둔 구글 자격 증명(ID 토큰은 1시간 유효) → switchToGoogle */
let pendingGoogle: import('firebase/auth').AuthCredential | null = null;
const userListeners: ((uid: string) => void)[] = [];
export const FUNCTIONS_REGION = 'asia-northeast3';

export const cloud = {
  // 토스(toss-iap 2026-12-02 제작자 결정): 토스 사용자 키로 서버 저장 — 기기를 바꿔도 진행·산 아이템 유지(출시 체크리스트)
  enabled: !!(CONFIG.apiKey && CONFIG.projectId && (CONFIG.appId || PLATFORM === 'toss')) && !DEMO,
  status: 'off' as CloudStatus,
  lastSyncAt: 0,
  conflict: null as { local: SaveSummary; remote: SaveSummary; remoteRev: number } | null,
  listeners: [] as (() => void)[],

  /** 게임 만들기 전에 부른다. 오래 걸려도 START_TIMEOUT_MS 뒤에는 게임을 시작(이후 계속 진행) */
  async start(): Promise<void> {
    if (!this.enabled) return setPayState('off'); // 토스: 서버 설정이 없으면 결제도 없음(빌드 전 검사로 출시본엔 없어야 함)
    setStatus('connecting');
    if (PLATFORM === 'toss') {
      // 1.1.3(기획서 4-2): 토스 연결이 실패해도 조용히 끝내지 않음 — 버튼을 누를 때·온라인이 될 때·앱으로 돌아올 때·30초마다 다시 로그인
      setPayRetry(() => void retryToss());
      window.addEventListener('online', retryPay);
      platform.onResume(retryPay);
      setInterval(retryPay, 30_000);
    }
    const run = connect().catch((e) => {
      console.warn('클라우드 연결 실패', e);
      setStatus(navigator.onLine === false ? 'offline' : 'error');
      setPayState('failed');
    });
    await Promise.race([run, new Promise((r) => setTimeout(r, START_TIMEOUT_MS))]);
  },

  /** 선택 창에서 고른 결과 반영 */
  async resolve(choice: 'local' | 'remote'): Promise<boolean> {
    const c = this.conflict;
    if (!be || !c) return false;
    try {
      if (choice === 'remote') {
        const remote = await be.read();
        if (!remote) return false;
        applyRemote(remote);
      } else {
        await upload(c.remoteRev);
      }
      this.conflict = null;
      return true;
    } catch (e) {
      console.warn('선택 반영 실패', e);
      if (e instanceof Conflict) void sync();
      return false;
    }
  },

  /** 지금 바로 올리기(백그라운드로 갈 때) */
  flush: () => (be && meta()?.dirty && cloud.status !== 'conflict' ? sync() : Promise.resolve()),
  onChange(cb: () => void) {
    this.listeners.push(cb);
  },
  /** 로그인 계정(UID)이 바뀔 때(Apple 계정으로 전환·계정 삭제 후 새 게스트) — 결제(RevenueCat) 사용자 맞추기 */
  onUser(cb: (uid: string) => void) {
    userListeners.push(cb);
  },
  get uid() {
    return uid;
  },
  /** 서버 함수 호출(functions/, 서울 지역). 로그인 토큰이 자동으로 붙는다 */
  async call<T = unknown>(name: string, data: unknown = {}): Promise<T> {
    if (!be) throw new Error('cloud-off');
    return be.call<T>(name, data);
  },
};

interface RemoteDoc {
  save: string;
  rev: number;
  summary?: SaveSummary;
}

/**
 * 서버 창구(toss-iap): iOS·안드로이드·웹 = Firebase SDK, 토스 = HTTPS fetch(tossServer.ts — firebase 묶음 없음).
 * 맞추기 규칙(decideSync·autoResolve·rev 하나씩)은 둘이 같다.
 */
interface Backend {
  read(): Promise<RemoteDoc | null>;
  /** 서버 rev가 expectedRev일 때만 rev+1로 씀(아니면 Conflict). 새 rev를 돌려줌 */
  write(expectedRev: number, save: string, summary: SaveSummary): Promise<number>;
  call<T>(name: string, data: unknown): Promise<T>;
}
let be: Backend | null = null;

function firebaseBackend(f: Fb): Backend {
  const ref = () => f.F.doc(f.db, 'users', uid);
  return {
    async read() {
      const snap = await f.F.getDoc(ref());
      return snap.exists() ? (snap.data() as RemoteDoc) : null;
    },
    write: (expectedRev, save, summary) =>
      f.F.runTransaction(f.db, async (tx) => {
        const snap = await tx.get(ref());
        const cur = snap.exists() ? Number((snap.data() as RemoteDoc).rev) || 0 : 0;
        if (cur !== expectedRev) throw new Conflict();
        tx.set(ref(), { save, rev: cur + 1, summary, schema: 1, platform: PLATFORM, updatedAt: f.F.serverTimestamp() });
        return cur + 1;
      }),
    async call<T>(name: string, data: unknown) {
      const { getFunctions, httpsCallable } = await import('firebase/functions');
      const res = await httpsCallable(getFunctions(f.app, FUNCTIONS_REGION), name, { timeout: 20_000 })(data);
      return res.data as T;
    },
  };
}

function setStatus(s: CloudStatus): void {
  cloud.status = s;
  for (const cb of cloud.listeners) cb();
}

const meta = (): CloudMeta | null => readMeta(store.getItem(CLOUD_KEY));
const writeMeta = (m: CloudMeta) => store.setItem(CLOUD_KEY, JSON.stringify(m));

async function connect(): Promise<void> {
  // 앱인토스: firebase 묶음 없이 fetch로(빌드 때 상수라 아래 firebase 코드는 토스 빌드에서 빠짐 — 인증 iframe 문자열 포함)
  if (import.meta.env.VITE_PLATFORM === 'toss') return connectToss();
  const [{ initializeApp }, A, F] = await Promise.all([import('firebase/app'), import('firebase/auth'), import('firebase/firestore')]);
  const app = initializeApp(CONFIG as Required<typeof CONFIG>);
  // 웹뷰(iOS)에서도 팝업 없이 동작하도록 기기 저장 방식 지정
  const auth = A.initializeAuth(app, { persistence: [A.indexedDBLocalPersistence, A.browserLocalPersistence] });
  const db = F.getFirestore(app);
  fb = { app, auth, db, A, F };
  be = firebaseBackend(fb);
  await auth.authStateReady();
  const user = auth.currentUser ?? (await A.signInAnonymously(auth)).user;
  uid = user.uid;
  adoptUid(uid, providerOf(user));
  setAccountProvider(FirebaseAccount);

  await startSyncLoop();
  // 결제: iOS·안드로이드 앱 + 그 플랫폼 RevenueCat 공개 키가 있을 때만(웹은 결제 없음, 토스는 connectToss). 앱이 꺼져 못 받은 지급이 있으면 지금 받는다
  // 안드로이드(2026-11-26 Google Play): 같은 RevenueCat SDK·같은 서버 함수, 키만 VITE_REVENUECAT_ANDROID_KEY
  const rcKey = (PLATFORM === 'android' ? env.VITE_REVENUECAT_ANDROID_KEY : env.VITE_REVENUECAT_IOS_KEY) as string | undefined;
  if ((PLATFORM === 'ios' || PLATFORM === 'android') && rcKey) {
    void import('./iosPurchases')
      .then((m) => m.installIosPurchases(rcKey))
      .catch((e) => console.warn('결제 준비 실패', e));
  }
}

/**
 * 앱인토스(toss-iap): 토스 사용자 키 → 서버 로그인(tossServer.ts) → 같은 맞추기 규칙으로 users/{uid} 저장 → 토스 인앱결제 준비.
 * 계정 화면(Apple 연결·삭제)은 붙이지 않는다(토스는 토스 계정이 곧 계정).
 */
async function connectToss(): Promise<void> {
  const T = await import('./tossServer');
  uid = await T.tossSignIn();
  adoptUid(uid, 'guest');
  be = {
    async read() {
      const d = await T.readUserDoc(uid);
      return d ? (d.data as unknown as RemoteDoc) : null;
    },
    async write(expectedRev, save, summary) {
      const prev = await T.readUserDoc(uid);
      const cur = prev ? Number(prev.data.rev) || 0 : 0;
      if (cur !== expectedRev) throw new Conflict();
      try {
        await T.writeUserDoc(uid, { save, rev: cur + 1, summary, schema: 1, platform: PLATFORM }, prev);
      } catch (e) {
        if (e instanceof T.TossServerError && e.code === 'conflict') throw new Conflict();
        throw e;
      }
      return cur + 1;
    },
    call: (name, data) => T.callFn(name, data),
  };
  setAccountProvider({
    label: '토스',
    canLinkApple: false,
    current: () => ({ uid, provider: 'guest', createdAt: Date.now() }),
    linkApple: async () => ({ ok: false, reason: 'unavailable' }),
    switchToApple: async () => ({ ok: false, reason: 'unavailable' }),
    canLinkGoogle: false,
    linkGoogle: async () => ({ ok: false, reason: 'unavailable' }),
    switchToGoogle: async () => ({ ok: false, reason: 'unavailable' }),
    /** 서버 기록 → 이 기기 저장 순서로 지우고 처음부터(토스 사용자 UID는 그대로 — 결제 장부는 법정 보관 기간 동안 남음) */
    deleteAccount: async () => {
      try {
        if (timer) clearTimeout(timer);
        await T.deleteUserDoc(uid);
        applying = true;
        wipeLocalData();
        applying = false;
        store.setItem(CLOUD_KEY, '');
        store.setItem(BEFORE_KEY, '');
        cloud.conflict = null;
        setStatus('synced');
        return { ok: true };
      } catch (e) {
        applying = false;
        console.warn('toss account delete failed', e);
        return { ok: false, reason: offline() ? 'offline' : 'failed' };
      }
    },
  });
  await startSyncLoop();
  tossConnected = true;
  void installTossPay();
}

/** 토스 서버 로그인까지 끝났는지(다시 시도 때 결제 준비만 다시) */
let tossConnected = false;
let tossRetrying = false;

function installTossPay(): Promise<void> {
  return import('./tossPurchases')
    .then((m) => m.installTossPurchases())
    .catch((e) => {
      console.warn('toss IAP setup failed', e);
      setPayState('failed');
    });
}

/** 토스 연결 실패 뒤 다시: 로그인 전이면 처음부터, 로그인은 됐으면 결제 준비만 */
async function retryToss(): Promise<void> {
  if (tossRetrying) return;
  tossRetrying = true;
  setPayState('loading');
  try {
    if (tossConnected) return await installTossPay();
    setStatus('connecting');
    await connectToss();
  } catch (e) {
    console.warn('토스 다시 연결 실패', e);
    setStatus(navigator.onLine === false ? 'offline' : 'error');
    setPayState('failed');
  } finally {
    tossRetrying = false;
  }
}

/** 저장이 바뀌면 8초 뒤 올리기 · 백그라운드 때 바로 올리기 · 돌아오면/온라인되면 맞추기 → 첫 맞추기 */
async function startSyncLoop(): Promise<void> {
  onStoreWrite((k) => {
    if (k !== SAVE_KEY || applying) return;
    const m = meta();
    if (m && !m.dirty) writeMeta({ ...m, dirty: true });
    if (cloud.status === 'synced') setStatus('pending');
    schedule();
  });
  platform.onPause(() => void cloud.flush());
  platform.onResume(() => void sync());
  window.addEventListener('online', () => void sync());
  await sync();
}

const providerOf = (user: import('firebase/auth').User): AccountState['provider'] =>
  user.providerData.some((d) => d.providerId === 'apple.com')
    ? 'apple'
    : user.providerData.some((d) => d.providerId === 'google.com')
      ? 'google'
      : 'guest';

/** 다른 계정으로 바뀜(Apple 계정 전환·삭제 후 새 게스트): 저장 타이머 정리 → 새 UID → 결제 사용자 맞춤 → 서버 기록 확인 */
async function switchUser(user: import('firebase/auth').User): Promise<void> {
  if (timer) clearTimeout(timer);
  uid = user.uid;
  store.setItem(ACCOUNT_KEY, '');
  adoptUid(uid, providerOf(user));
  cloud.conflict = null;
  for (const cb of userListeners) cb(uid);
  setStatus('synced');
  await sync();
}

/** 게스트 계정 기록을 Firebase UID로(화면 ID·계정 삭제가 같은 UID를 본다). 연결 방식은 Firebase 로그인 정보가 기준 */
function adoptUid(id: string, provider: AccountState['provider']): void {
  let cur: AccountState | null = null;
  try {
    cur = JSON.parse(store.getItem(ACCOUNT_KEY) ?? 'null');
  } catch {
    /* 새로 */
  }
  if (cur?.uid === id && cur.provider === provider) return;
  const same = cur?.uid === id;
  const next: AccountState = { uid: id, provider, createdAt: same && cur ? cur.createdAt : Date.now() };
  if (provider !== 'guest') next.linkedAt = same && cur?.linkedAt ? cur.linkedAt : Date.now();
  store.setItem(ACCOUNT_KEY, JSON.stringify(next));
}

function schedule(delay = UPLOAD_DELAY_MS): void {
  if (timer) clearTimeout(timer);
  timer = setTimeout(() => {
    timer = null;
    // 앱인토스(2026-12-03 잡렉): 전투 중에는 올리지 않고 미룬다 — 토스 빌드의 올리기는 서버 읽기 + 저장 전체를 Firestore 형식으로
    // 바꾸는 일(큰 객체 수천 개)을 화면 스레드에서 해서, 결과 화면 8초 안에 다시 출격하면 다음 판 초반에 걸렸다. 전투가 끝나면 바로 올린다.
    if (TOSS_DEFER && inBattle) {
      uploadDeferred = true;
      return;
    }
    void sync();
  }, delay);
}

const TOSS_DEFER = import.meta.env.VITE_PLATFORM === 'toss';
let inBattle = false;
let uploadDeferred = false;
/**
 * 전투 시작(GameScene.init — 그림을 읽는 동안)·끝(결과 화면·장면 종료). 토스 빌드에서만 의미가 있다:
 * 시작할 때 기다리던 올리기가 있으면 읽는 동안 바로 올리고, 전투 중 미룬 올리기는 끝나면 1.5초 뒤 올린다.
 */
export function setBattleActive(on: boolean): void {
  if (!TOSS_DEFER || inBattle === on) return;
  inBattle = on;
  if (on && timer) {
    clearTimeout(timer);
    timer = null;
    void sync();
    return;
  }
  if (!on && uploadDeferred) {
    uploadDeferred = false;
    schedule(1500);
  }
}

/**
 * 1.0.5: 맞추기는 한 번에 하나만(예전엔 8초 타이머·앱 복귀·온라인 복귀가 겹쳐 두 번 올리다 한쪽이 충돌 → 고르기 창).
 * 도는 중에 또 부르면 끝난 뒤 한 번 더 돈다.
 */
let syncing: Promise<void> | null = null;
let syncAgain = false;
function sync(): Promise<void> {
  if (syncing) {
    syncAgain = true;
    return syncing;
  }
  syncing = (async () => {
    try {
      do {
        syncAgain = false;
        await syncOnce();
      } while (syncAgain);
    } finally {
      syncing = null;
    }
  })();
  return syncing;
}

async function syncOnce(): Promise<void> {
  if (!be || cloud.status === 'conflict') return;
  try {
    const remote = await be.read();
    let m = meta();
    // 올렸는데 응답 전에 앱이 꺼졌던 경우: 서버 다음 버전이 바로 그 저장이면 내 것으로 받아들임(이후 바뀐 것만 다시 올림)
    if (m && remote && ownUploadLanded(m, uid, remote)) {
      const sameNow = saveHash(store.getItem(SAVE_KEY) ?? '') === m.pending;
      m = { uid, rev: remote.rev, dirty: m.dirty && !sameNow, syncedAt: Date.now() };
      writeMeta(m);
    }
    const action = decideSync(m, uid, remote, m ? m.dirty : true);
    if (action === 'upload') await upload(remote?.rev ?? 0);
    else if (action === 'download' && remote) applyRemote(remote);
    else if (action === 'choose' && remote) await autoResolve(remote, m); // 1.0.5: 창을 띄우지 않고 자동으로
    setStatus('synced');
    void redeliverPaid();
  } catch (e) {
    if (e instanceof Conflict) {
      cloud.status = 'synced'; // 다시 읽어서 판단
      return sync();
    }
    console.warn('클라우드 저장 실패', e);
    setStatus(navigator.onLine === false ? 'offline' : 'error');
  }
}

async function upload(expectedRev: number): Promise<void> {
  if (!be) return;
  const p = loadProgress(store);
  const text = store.getItem(SAVE_KEY) ?? JSON.stringify(p);
  const before = meta();
  // 응답을 못 받고 앱이 꺼져도 다음 실행 때 "서버 rev = expectedRev + 1 이고 지문이 같으면 내 업로드"로 알아보게 미리 적어 둠
  writeMeta({ uid, rev: expectedRev, dirty: true, syncedAt: before?.syncedAt ?? 0, pending: saveHash(text) });
  const rev = await be.write(expectedRev, text, summarize(p));
  cloud.lastSyncAt = Date.now();
  writeMeta({ uid, rev, dirty: false, syncedAt: cloud.lastSyncAt });
}

const isFresh = (s: SaveSummary) => s.easyStage <= 1 && s.hardStage === 0 && s.dragons <= 1 && s.rubies === 0 && s.gold === 0;

/**
 * 1.0.5: 이 기기와 서버가 둘 다 바뀌었을 때 묻지 않고 고른다(제작자 방침: 일반 사용자에게 고르기 창 금지).
 * - 막 설치한 기기(빈 진행) → 서버 기록
 * - 아니면 진행도가 더 많은 쪽(cloudSync.pickSide), 같으면 서버 기록
 * - 고르지 않은 쪽은 기기에 백업(SYNC_BACKUP_KEY, 최근 3개) — 지우지 않음
 * - 고르지 않은 쪽에만 있던 결제 지급은 서버 장부에서 다시 받게 요청(redeliverPaid)
 */
async function autoResolve(remote: RemoteDoc, m: CloudMeta | null): Promise<void> {
  const localText = store.getItem(SAVE_KEY) ?? '';
  const local = loadProgress(store);
  const rp = parseSave(remote.save);
  const side = (!m || m.uid !== uid) && isFresh(summarize(local)) ? 'remote' : pickSide(local, rp) === 'local' ? 'local' : 'remote';
  backupSide(side === 'local' ? { from: 'server', text: remote.save, rev: remote.rev } : { from: 'device', text: localText, rev: m?.rev ?? 0 });
  const chosen = side === 'local' ? local : rp;
  const other = side === 'local' ? rp : local;
  queueRedeliver(paidTxMissing(chosen, other));
  // 고르지 않은 쪽의 "다시 받으면 안 되는" 기록은 합친다(1.0.9, Progress.mergeSides): 던전 횟수·해금 팝업, 크리스마스 출석한 날, iOS 출석 보정 지급 여부
  if (side === 'local') {
    saveProgress(store, mergeSides(local, rp));
    await upload(remote.rev);
  } else applyRemote(remote, local);
}

function backupSide(b: { from: 'server' | 'device'; text: string; rev: number }): void {
  if (!b.text) return;
  let list: unknown[] = [];
  try {
    list = JSON.parse(store.getItem(SYNC_BACKUP_KEY) ?? '[]');
    if (!Array.isArray(list)) list = [];
  } catch {
    list = [];
  }
  list.push({ at: Date.now(), uid, ...b });
  store.setItem(SYNC_BACKUP_KEY, JSON.stringify(list.slice(-3)));
}

function queueRedeliver(txs: string[]): void {
  if (!txs.length) return;
  let cur: string[] = [];
  try {
    cur = JSON.parse(store.getItem(REDELIVER_KEY) ?? '[]');
  } catch {
    cur = [];
  }
  store.setItem(REDELIVER_KEY, JSON.stringify([...new Set([...(Array.isArray(cur) ? cur : []), ...txs])].slice(-100)));
}

/** 다시 받을 결제 지급이 있으면 서버에 표시 요청 → 다음 지급 확인(deliverPending) 때 들어온다. 실패하면 다음 맞추기 때 다시 */
async function redeliverPaid(): Promise<void> {
  let txs: string[] = [];
  try {
    txs = JSON.parse(store.getItem(REDELIVER_KEY) ?? '[]');
  } catch {
    txs = [];
  }
  if (!Array.isArray(txs) || !txs.length) return;
  try {
    await cloud.call('iapRedeliver', { txs });
    store.setItem(REDELIVER_KEY, '[]');
    const { deliverPending } = await import('./Purchases');
    await deliverPending();
  } catch (e) {
    console.warn('iapRedeliver failed (retry next sync)', e); // 로그 전용(화면에 안 나옴)
  }
}

/** 서버 저장 검사(손상·구버전은 기존 보정 규칙으로) */
function parseSave(text: string) {
  const mem = new Map<string, string>([[SAVE_KEY, text]]);
  return loadProgress({ getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => void mem.set(k, v) });
}

function applyRemote(remote: RemoteDoc, mergeWith?: PlayerProgress): void {
  const r = parseSave(remote.save);
  // 12/23: 같은 계정의 서버 기록을 받을 때도 기기의 연구소 61 이상을 지킴(옛 버전 앱이 60으로 덮어쓴 서버 기록 대비). 다른 계정이면 안 섞음
  const same = meta()?.uid === uid;
  const p = mergeWith ? mergeSides(r, mergeWith) : same ? keepHigherLab(r, loadProgress(store)) : r;
  applying = true;
  try {
    store.setItem(BEFORE_KEY, store.getItem(SAVE_KEY) ?? '');
    saveProgress(store, p);
  } finally {
    applying = false;
  }
  cloud.lastSyncAt = Date.now();
  writeMeta({ uid, rev: remote.rev, dirty: false, syncedAt: cloud.lastSyncAt });
}

const authDomain = () => CONFIG.authDomain || `${CONFIG.projectId}.firebaseapp.com`;
const offline = () => typeof navigator !== 'undefined' && navigator.onLine === false;

/** Apple 오류 → 화면 결과 */
function appleFail(e: unknown, where: string): AccountResult {
  if (e instanceof AppleCancelled || e instanceof GoogleCancelled) return { ok: false, reason: 'cancelled' };
  console.warn(where, e);
  return { ok: false, reason: offline() ? 'offline' : 'failed' };
}

/** Firebase 계정: 게스트(익명) UID → iOS에서 Apple 연결(같은 UID 유지) */
const FirebaseAccount: AccountProvider = {
  get label() {
    const p = FirebaseAccount.current().provider;
    return p === 'apple' ? 'Apple' : p === 'google' ? 'Google' : '게스트';
  },
  canLinkApple: PLATFORM === 'ios',
  current: () => {
    const s = JSON.parse(store.getItem(ACCOUNT_KEY) ?? 'null') as AccountState | null;
    return s ?? { uid, provider: 'guest', createdAt: Date.now() };
  },

  /**
   * 지금 게스트 계정에 Apple ID를 붙인다 → UID·서버 기록·결제 기록이 그대로 이어진다.
   * 이 Apple ID가 이미 다른 계정(예전 기기)에 붙어 있으면 'in-use' → 화면이 묻고 switchToApple.
   */
  linkApple: async () => {
    if (!fb || PLATFORM !== 'ios') return { ok: false, reason: 'unavailable' };
    const user = fb.auth.currentUser;
    if (!user) return { ok: false, reason: 'failed' };
    try {
      const { credential } = await appleCredential(fb.A, authDomain());
      const r = await fb.A.linkWithCredential(user, credential);
      adoptUid(r.user.uid, 'apple');
      return { ok: true };
    } catch (e) {
      const code = (e as { code?: string })?.code;
      if (code === 'auth/credential-already-in-use' || code === 'auth/email-already-in-use') {
        pendingApple = fb.A.OAuthProvider.credentialFromError(e as import('firebase/app').FirebaseError);
        if (pendingApple) return { ok: false, reason: 'in-use' };
      }
      if (code === 'auth/provider-already-linked') {
        adoptUid(uid, 'apple');
        return { ok: true };
      }
      return appleFail(e, 'Apple 연결 실패');
    }
  },

  /** Apple ID에 연결된 예전 계정으로 바꿔 로그인. 이 기기 진행과 서버 기록이 다르면 로비가 고르기 창을 띄운다 */
  switchToApple: async () => {
    if (!fb || !pendingApple) return { ok: false, reason: 'failed' };
    try {
      await cloud.flush(); // 바꾸기 전 게스트 진행을 게스트 서버 기록에 마저 올려 둔다(이 기기 저장도 고르기 창에서 고를 수 있음)
      const r = await fb.A.signInWithCredential(fb.auth, pendingApple);
      pendingApple = null;
      await switchUser(r.user);
      return { ok: true };
    } catch (e) {
      return appleFail(e, 'Apple 계정 전환 실패');
    }
  },

  /** 안드로이드 앱 + 웹 클라이언트 ID(VITE_GOOGLE_WEB_CLIENT_ID)가 있을 때만 */
  get canLinkGoogle() {
    return PLATFORM === 'android' && !!googleClientId();
  },

  /**
   * 지금 게스트 계정에 구글 계정을 붙인다(Apple과 같은 방식) → UID·서버 기록·결제 기록이 그대로 이어진다.
   * 이 구글 계정이 이미 다른 계정(예전 폰·재설치 전)에 붙어 있으면 'in-use' → 화면이 묻고 switchToGoogle.
   */
  linkGoogle: async () => {
    if (!fb || !FirebaseAccount.canLinkGoogle) return { ok: false, reason: 'unavailable' };
    const user = fb.auth.currentUser;
    if (!user) return { ok: false, reason: 'failed' };
    let credential: import('firebase/auth').OAuthCredential | null = null;
    try {
      credential = await googleCredential(fb.A);
      const r = await fb.A.linkWithCredential(user, credential);
      adoptUid(r.user.uid, 'google');
      return { ok: true };
    } catch (e) {
      const code = (e as { code?: string })?.code;
      if (credential && (code === 'auth/credential-already-in-use' || code === 'auth/email-already-in-use')) {
        pendingGoogle = credential;
        return { ok: false, reason: 'in-use' };
      }
      if (code === 'auth/provider-already-linked') {
        adoptUid(uid, 'google');
        return { ok: true };
      }
      return appleFail(e, 'Google link failed');
    }
  },

  /** 구글 계정에 연결된 예전 계정으로 바꿔 로그인. 이 기기 진행과 서버 기록이 다르면 로비가 고르기 창을 띄운다 */
  switchToGoogle: async () => {
    if (!fb || !pendingGoogle) return { ok: false, reason: 'failed' };
    try {
      await cloud.flush();
      const r = await fb.A.signInWithCredential(fb.auth, pendingGoogle);
      pendingGoogle = null;
      await switchUser(r.user);
      return { ok: true };
    } catch (e) {
      pendingGoogle = null; // 토큰이 오래됐을 수 있음 → 다시 [Google로 연결]부터
      return appleFail(e, 'Google switch failed');
    }
  },

  /**
   * 서버 기록 → (Apple이면 토큰 해지) → 로그인 계정 → 이 기기 저장 순서로 지우고, 새 게스트로 다시 시작.
   * 결제 장부(purchases)는 법정 보관 기간 동안 서버에 남는다(개인정보처리방침 4절).
   */
  deleteAccount: async () => {
    if (!fb) return { ok: false, reason: 'failed' };
    const user = fb.auth.currentUser;
    try {
      if (timer) clearTimeout(timer);
      if (user && PLATFORM === 'ios' && providerOf(user) === 'apple') {
        // 애플 요구: Sign in with Apple 계정을 지우면 Apple 토큰도 해지. 최근 로그인 확인을 겸해 한 번 더 Apple 창을 띄운다
        const { credential, authorizationCode } = await appleCredential(fb.A, authDomain());
        await fb.A.reauthenticateWithCredential(user, credential);
        await fb.A.revokeAccessToken(fb.auth, authorizationCode);
      }
      const google = !!user && PLATFORM === 'android' && providerOf(user) === 'google';
      // 구글 연결 계정: 최근 로그인 확인(Firebase 계정 삭제 조건)을 겸해 구글 창을 한 번 더 띄운다 — Apple과 같은 순서
      if (user && google) await fb.A.reauthenticateWithCredential(user, await googleCredential(fb.A));
      await fb.F.deleteDoc(fb.F.doc(fb.db, 'users', uid));
      if (user) await fb.A.deleteUser(user);
      if (google) await googleSignOut(); // 기기에 남은 구글 로그인 상태도 지움(구글 계정 연결 해제)
      applying = true;
      wipeLocalData();
      applying = false;
      store.setItem(CLOUD_KEY, '');
      store.setItem(BEFORE_KEY, '');
      const fresh = await fb.A.signInAnonymously(fb.auth);
      await switchUser(fresh.user);
      return { ok: true };
    } catch (e) {
      applying = false;
      return appleFail(e, '계정 삭제 실패');
    }
  },
};

/** 설정 화면 한 줄 */
export function cloudLine(now = Date.now()): string {
  if (!cloud.enabled) return '이 기기에만 저장 중';
  const ago = cloud.lastSyncAt ? Math.max(0, Math.round((now - cloud.lastSyncAt) / 60000)) : -1;
  switch (cloud.status) {
    case 'synced':
      return ago < 0 ? '클라우드 저장 켜짐' : `클라우드 저장됨 · ${ago < 1 ? '방금' : `${ago}분 전`}`;
    case 'pending':
      return '클라우드 저장 대기 중';
    case 'connecting':
      return '클라우드 연결 중…';
    case 'offline':
      return '오프라인 · 연결되면 저장해요';
    case 'conflict':
      return '저장 기록을 골라 주세요';
    case 'error':
      return '클라우드 저장 실패 · 이 기기에는 저장했어요';
    default:
      return '이 기기에만 저장 중';
  }
}
