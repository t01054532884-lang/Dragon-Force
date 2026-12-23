/**
 * 웹 새 버전 안내(ch2-notice ①②, docs/CH2_GLOBAL.md 3절): GitHub Pages에 켜 둔 탭은 새로 고치기 전까지 옛 묶음이 돈다.
 * ① 빌드마다 dist/build.json에 빌드 번호(__BUILD_ID__)를 넣고, 로비에 들어올 때(10분에 한 번) 같은 곳의 build.json과 비교 → 다르면 로비에 띠.
 * ② 옛 묶음이 지워진 조각 파일을 못 받으면(vite:preloadError) 같은 띠.
 * 웹만(iOS · 안드로이드 · 토스는 묶음이 앱 안에 있어 늘 같은 번호 → 부르지 않음). 저장 없음.
 */
export const BUILD_CHECK_GAP_MS = 10 * 60_000;

let lastCheck = 0;
let stale = false;
const listeners: (() => void)[] = [];

export const isStale = () => stale;
export function markStale(): void {
  if (stale) return;
  stale = true;
  for (const f of listeners.splice(0)) f();
}
export function onStale(f: () => void): () => void {
  listeners.push(f);
  return () => {
    const i = listeners.indexOf(f);
    if (i >= 0) listeners.splice(i, 1);
  };
}

/** 받은 build.json과 지금 묶음 번호 비교: 모양이 틀리거나 번호가 없으면 '같음'으로 봄(잘못 띄우지 않기) */
export function isNewerBuild(current: string, remoteJson: unknown): boolean {
  const id = (remoteJson as { id?: unknown } | null)?.id;
  return typeof id === 'string' && id !== '' && current !== '' && current !== 'dev' && id !== current;
}

export async function checkBuild(current: string, now = Date.now(), fetcher: typeof fetch = fetch): Promise<boolean> {
  if (stale) return true;
  if (now - lastCheck < BUILD_CHECK_GAP_MS) return false;
  lastCheck = now;
  try {
    const res = await fetcher(`./build.json?t=${now}`, { cache: 'no-store' });
    if (!res.ok) return false;
    if (isNewerBuild(current, await res.json())) markStale();
  } catch {
    /* 못 받으면 아무것도 안 함 */
  }
  return stale;
}

export function resetBuildCheckForTest(): void {
  lastCheck = 0;
  stale = false;
  listeners.length = 0;
}
