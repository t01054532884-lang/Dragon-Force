/* 실시간 성능 측정 하네스(개발 서버, 또는 VITE_PERF=1로 만든 측정 빌드에서만 — 출시 빌드에는 빠짐).
 * 2026-12-03 개발 2팀(토스 잡렉): 화면을 실제로 그리면서(headlessStep 아님) 봇이 플레이하고 프레임 시간·긴 프레임·힙을 잰다.
 *   await __perf.run({ stages: [18, 19, 20], difficulty: 'extreme', dragons: ['red', 'blue', 'void'], minutes: 10 })
 * 외부 드라이버(scripts/perf/run-perf.mjs)가 Chrome DevTools 프로토콜로 CPU 4배 느리게·모바일 화면을 걸고 부른다.
 */
import type Phaser from 'phaser';
import { steer } from './bot';

type Any = any; // eslint-disable-line @typescript-eslint/no-explicit-any

interface PerfOpt {
  stages: number[];
  difficulty?: 'easy' | 'hard' | 'extreme';
  dragons?: string[];
  /** 단계당 최대 분(게임 시간이 아니라 실제 시간) */
  minutes?: number;
  /** 필살기 강제 충전 간격(초, 실제 시간) — 기본 40 */
  ultEverySec?: number;
  atk?: number;
  seed?: number;
  /** 전체 측정 시간(분): 단계 목록을 이 시간이 찰 때까지 반복 */
  totalMinutes?: number;
  /** 고를 카드 id(1.1.3 개발 1팀): 진화 > 이 목록 > 첫 카드 — 예 ['meteor','clock'] 메테오+쿨감, ['chain'] 그림자 사슬 */
  build?: string[];
}

/** 챕터 2 실시간 측정(2팀 ch2-perf 12/24): 실제로 그리면서 봇이 방어선을 지킨다 */
interface Ch2PerfOpt {
  /** 단계 목록(챕터 2 번호 1~20) — 판마다 차례로 */
  stages: number[];
  diff?: 'easy' | 'hard';
  /** 편성 목록 [메인, 왼쪽, 오른쪽] — 판마다 차례로(메인을 바꿔 가며 필살기 캐시 정리 확인) */
  teams?: [string, string, string][];
  /** 판당 최대 분(실제 시간) */
  minutes?: number;
  /** 전체 분: 이 시간이 찰 때까지 판을 반복(30분 메모리) */
  totalMinutes?: number;
  /** 판 사이 흐름: 'retry' = 결과 → 바로 다음 판(로비 안 거침, 실제 "다시 하기" · "다음 단계"), 'lobby' = 로비를 거침, 'mix' = 3판마다 로비 */
  flow?: 'retry' | 'lobby' | 'mix';
  /** 편대 전투력(기본 'rec' = 권장 전투력으로 맞춤 — 판이 끝까지 진행되게) */
  teamCp?: number | 'rec';
  /** 편대 전투력 목표에 곱함(ch2-perf3: 90초에 무너지지 않고 4분 넘게 버티는 판으로 재기) */
  cpMult?: number;
  /** 성벽이 무너져도 끝나지 않음(측정 전용, DEF_TUNE.noFail — 4분 넘게 같은 판 부하를 재려고) */
  noFail?: boolean;
  /** 같은 시드 = 같은 적 · 카드 순서(측정 전용: 판 시작부터 끝까지 Math.random을 시드 난수로 바꿈, 끝나면 되돌림). 프레임 길이가 달라 완전히 같지는 않다 */
  seed?: number;
  /** 필살기 강제 사용 간격(초, 실제 시간) — 기본 40 */
  ultEverySec?: number;
}

interface Mark {
  t: number;
  ev: string;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function installPerf(game: Phaser.Game): void {
  const frames: number[] = []; // rAF 간격(ms)
  const frameAt: number[] = []; // 그 프레임 끝 시각
  const heap: [number, number][] = [];
  const marks: Mark[] = [];
  const loaf: Any[] = [];
  let recording = false;
  let last = 0;
  const raf = (now: number) => {
    if (recording && last) {
      frames.push(now - last);
      frameAt.push(now);
    }
    last = now;
    requestAnimationFrame(raf);
  };
  requestAnimationFrame(raf);
  setInterval(() => {
    const m = (performance as Any).memory;
    if (recording && m) heap.push([Math.round(performance.now()), m.usedJSHeapSize]);
  }, 500);
  try {
    new PerformanceObserver((list) => {
      if (!recording) return;
      for (const e of list.getEntries() as Any[]) {
        loaf.push({
          t: Math.round(e.startTime),
          dur: Math.round(e.duration),
          block: Math.round(e.blockingDuration ?? 0),
          render: Math.round((e.renderStart ? e.startTime + e.duration - e.renderStart : 0)),
          scripts: (e.scripts ?? []).map((s: Any) => ({ inv: s.invoker, fn: s.sourceFunctionName, src: String(s.sourceURL ?? '').split('/').pop() + ':' + (s.sourceCharPosition ?? ''), dur: Math.round(s.duration), forced: Math.round(s.forcedStyleAndLayoutDuration ?? 0) })),
        });
      }
    }).observe({ type: 'long-animation-frame', buffered: false });
  } catch {
    /* LoAF 미지원 */
  }
  const mark = (ev: string) => marks.push({ t: Math.round(performance.now()), ev });
  const probes: Any[] = [];
  /** 텍스처 수·GPU 픽셀 메모리 추정(MB, RGBA 4바이트)·소리 개수 — 해제가 되는지 로비마다 기록(2026-12-06) */
  const memStats = () => {
    let px = 0;
    for (const k of Object.keys(game.textures.list)) for (const src of (game.textures.list as Any)[k].source ?? []) px += (src.width ?? 0) * (src.height ?? 0);
    const snd = (game.sound as Any).sounds ?? [];
    return { texMB: Math.round((px * 4) / 1048576), sounds: snd.length, soundsPlaying: snd.filter((x: Any) => x.isPlaying).length, audioCache: Object.keys((game.cache.audio as Any).entries?.entries ?? {}).length };
  };
  const lobbyMem: Any[] = [];
  /** 지금 전투 장면의 그리기 목록: 종류별 개수, Graphics 명령 수, 글자 수, 트윈·타이머 수 */
  const probe = () => {
    const s = game.scene.getScene('game') as Any;
    if (!s?.sys?.isActive()) return null;
    const types: Record<string, number> = {};
    const gfx: [string, number][] = [];
    let visible = 0;
    const visit = (o: Any) => {
      types[o.type] = (types[o.type] ?? 0) + 1;
      if (o.visible) visible++;
      if (o.type === 'Graphics' && o.visible) gfx.push([o.name || String(o.depth), o.commandBuffer?.length ?? 0]);
      if (o.list) o.list.forEach(visit);
    };
    s.children.list.forEach(visit);
    return {
      t: Math.round(performance.now()),
      total: s.children.list.length,
      visible,
      types,
      gfx: gfx.sort((a, b) => b[1] - a[1]).slice(0, 12),
      tweens: s.tweens.getTweens?.().length ?? -1,
      timers: s.time._active?.length ?? -1,
      enemies: s.enemies?.countActive?.() ?? -1,
      wall: s.defense?.lineMax ? Math.round((1000 * s.defense.lineHp) / s.defense.lineMax) / 10 : undefined, // 챕터 2 성벽 %(2팀 12/24)
      textures: Object.keys(game.textures.list).length,
      ...memStats(),
    };
  };
  setInterval(() => {
    if (!recording) return;
    const p = probe();
    if (p) probes.push(p);
  }, 30_000);

  async function playStage(stage: number, dragon: string, opt: PerfOpt): Promise<void> {
    // 읽는 중인 장면까지 모두 멈춤(getScenes(true)는 실행 중인 것만)
    for (const s of game.scene.getScenes(false)) if (s.sys.settings.status > 0 && s.sys.settings.status < 8) game.scene.stop(s.scene.key);
    mark(`start:${stage}:${dragon}`);
    game.scene.start('game', { stageId: stage, dragonId: dragon, seed: opt.seed ?? 1, difficulty: opt.difficulty ?? 'extreme', anyDragon: true });
    let s: Any = null;
    for (let i = 0; i < 600; i++) {
      s = game.scene.getScene('game') as Any;
      if (s?.sys.settings.status === 5 && s.player && s.director) break;
      await sleep(50);
    }
    mark(`ready:${stage}`);
    s.revived = true;
    s.stats.attack *= opt.atk ?? 6;
    // 쓰러지지 않게(측정은 끝까지 진행되는 판이 필요): 체력이 0이 되면 다시 채운다
    s.onDown = () => {
      s.hp = s.stats.maxHp;
      mark('down');
    };
    const t0 = performance.now();
    let lastUlt = t0;
    let chooseSince = 0;
    const onUpdate = () => {
      if (s.mode === 'choose') {
        if (!chooseSince) (chooseSince = performance.now()), mark('card');
        else if (performance.now() - chooseSince > 400) {
          chooseSince = 0;
          const ch = (s.currentChoices ?? []) as Any[];
          const ev = ch.findIndex((u) => u.kind === 'evolve');
          const bi = opt.build ? ch.findIndex((u) => opt.build!.includes(u.id)) : -1;
          s.pickChoice(ev >= 0 ? ev : bi >= 0 ? bi : 0);
        }
        return;
      }
      chooseSince = 0;
      if (s.mode === 'paused') s.closePause();
      if (s.mode === 'tut') s.tutDone();
      if (s.mode !== 'play') return;
      steer(s, { stage, sig: false });
      if (performance.now() - lastUlt > (opt.ultEverySec ?? 40) * 1000) {
        (s.signature as Any).cd = 0;
        lastUlt = performance.now();
        mark('ult');
        s.castSignature();
      }
    };
    s.events.on('preupdate', onUpdate);
    const maxMs = (opt.minutes ?? 10) * 60_000;
    while (s.mode !== 'result' && performance.now() - t0 < maxMs) await sleep(250);
    s.events.off('preupdate', onUpdate);
    mark(`end:${stage}:${s.mode}`);
    await sleep(3000); // 결과 화면
    // 로비로 돌아갔다가(실제 흐름처럼 로비 그림을 다시 씀) 다음 판
    for (const sc of game.scene.getScenes(true)) game.scene.stop(sc.scene.key);
    game.scene.start('lobby');
    mark('lobby');
    // 로비가 그림을 다 읽고 만들어질 때까지(실제로는 로비가 뜬 뒤에만 출격 가능) — 읽는 중에 전투를 시작하면
    // 늦게 끝난 로비가 전투 그림을 내려 바닥 그림이 사라지는 측정 전용 문제가 생겼음(2026-12-03)
    for (let i = 0; i < 1200 && !game.scene.isActive('lobby'); i++) await sleep(100);
    mark('lobby-ready');
    lobbyMem.push({ t: Math.round(performance.now()), textures: Object.keys(game.textures.list).length, ...memStats() });
    await sleep(4000);
  }

  /** 판이 끝난 뒤 로비에서 쓰는 것과 같은 메모리 기록(챕터 2는 로비를 안 거칠 때도 결과 화면에서 기록) */
  const memMark = (ev: string) => lobbyMem.push({ t: Math.round(performance.now()), ev, textures: Object.keys(game.textures.list).length, video: (game.cache.video as Any).entries?.size ?? -1, ...memStats() });

  async function playCh2(stage: number, ids: [string, string, string], opt: Ch2PerfOpt, viaLobby: boolean): Promise<void> {
    const { startDefense, DEF_TUNE } = await import('./defense');
    DEF_TUNE.noFail = !!opt.noFail;
    if (viaLobby) {
      for (const sc of game.scene.getScenes(true)) game.scene.stop(sc.scene.key);
      game.scene.start('lobby');
      mark('lobby');
      for (let i = 0; i < 1200 && !game.scene.isActive('lobby'); i++) await sleep(100);
      memMark(`lobby:${stage}`);
      await sleep(3000);
    }
    mark(`start:c2-${stage}:${ids[0]}`);
    const realRandom = Math.random;
    if (opt.seed !== undefined) {
      let st = opt.seed >>> 0;
      Math.random = () => { st = (st + 0x6d2b79f5) >>> 0; let r = Math.imul(st ^ (st >>> 15), 1 | st); r ^= r + Math.imul(r ^ (r >>> 7), 61 | r); return ((r ^ (r >>> 14)) >>> 0) / 4294967296; };
    }
    let ended = false;
    let how = 'done';
    const d = startDefense(game, ids as never, { stage, diff: opt.diff ?? 'easy', teamCp: opt.teamCp ?? 'rec', cpMult: opt.cpMult, bot: true, onEnd: (r) => ((ended = true), (how = r.clear ? 'clear' : 'fail')) });
    let s: Any = null;
    for (let i = 0; i < 1200; i++) {
      s = game.scene.getScene('game') as Any;
      if (s?.sys.settings.status === 5 && s.player && s.defense === d) break;
      await sleep(50);
    }
    mark(`ready:c2-${stage}`);
    const t0 = performance.now();
    let lastUlt = t0;
    const dd = d as Any;
    let inCard = false;
    const onUpdate = () => {
      if (s.mode === 'choose') {
        if (!inCard) (inCard = true), mark('card');
        if (dd.lv?.current) {
          const r = dd.lv.recommend?.(dd.lv.current) ?? -1;
          dd.lv.pick(r >= 0 ? r : 0);
        } else if (s.currentChoices?.length) s.pickChoice(0);
        return;
      }
      inCard = false;
      if (s.mode === 'paused') s.closePause();
      if (s.mode === 'tut') s.tutDone();
      if (s.mode !== 'play') return;
      // 메인: 가장 아래(방어선에 가까운) 적 쪽으로(defenseBot과 같은 규칙)
      let low: Any = null;
      for (const e of s.enemies.getChildren() as Any[]) if (e.active && (!low || e.y > low.y)) low = e;
      const dx = low ? low.x - s.player.x : 0;
      s.stickVec.set(Math.abs(dx) < 20 ? 0 : Math.sign(dx), 0);
      if (performance.now() - lastUlt > (opt.ultEverySec ?? 40) * 1000 && s.signature) {
        (s.signature as Any).cd = 0;
        lastUlt = performance.now();
        mark('ult');
        s.castSignature?.();
      }
    };
    s.events.on('preupdate', onUpdate);
    const maxMs = (opt.minutes ?? 12) * 60_000;
    while (!ended && s.mode !== 'result' && performance.now() - t0 < maxMs) await sleep(250);
    s.events.off('preupdate', onUpdate);
    if (!ended) dd.end?.(false, 'timeout');
    DEF_TUNE.noFail = false;
    Math.random = realRandom;
    mark(`end:c2-${stage}:${ended ? how : 'timeout'}`);
    await sleep(3000); // 결과 화면
    memMark(`result:${stage}`);
  }

  /** A/B 실험: 다음 ms 동안 rAF 간격 평균·p95(측정 중이 아니어도 동작) */
  const windowStats = (ms: number) =>
    new Promise<{ avg: number; p95: number; n: number }>((res) => {
      const xs: number[] = [];
      let prev = 0;
      const end = performance.now() + ms;
      const f = (now: number) => {
        if (prev) xs.push(now - prev);
        prev = now;
        if (now < end) requestAnimationFrame(f);
        else {
          const s = [...xs].sort((a, b) => a - b);
          res({ avg: +(xs.reduce((a, b) => a + b, 0) / xs.length).toFixed(2), p95: +s[Math.floor(s.length * 0.95)].toFixed(1), n: xs.length });
        }
      };
      requestAnimationFrame(f);
    });

  (window as Any).__perf = {
    mark,
    windowStats,
    probe,
    /** 전투만 시작(끝내지 않음) — A/B 실험용 */
    async startOnly(stage: number, dragon = 'red', difficulty: 'easy' | 'hard' | 'extreme' = 'extreme') {
      for (const s of game.scene.getScenes(true)) game.scene.stop(s.scene.key);
      game.scene.start('game', { stageId: stage, dragonId: dragon, seed: 1, difficulty, anyDragon: true });
      let s: Any = null;
      for (let i = 0; i < 600; i++) {
        s = game.scene.getScene('game') as Any;
        if (s?.sys.settings.status === 5 && s.player && s.director) break;
        await sleep(50);
      }
      s.revived = true;
      s.stats.attack *= 6;
      s.onDown = () => (s.hp = s.stats.maxHp);
      s.events.on('preupdate', () => {
        if (s.mode === 'choose') return s.pickChoice(0);
        if (s.mode === 'paused') s.closePause();
        if (s.mode === 'tut') s.tutDone();
        if (s.mode === 'play') steer(s, { stage, sig: false });
      });
      return true;
    },
    async run(opt: PerfOpt) {
      frames.length = 0;
      frameAt.length = 0;
      probes.length = 0;
      heap.length = 0;
      marks.length = 0;
      loaf.length = 0;
      recording = true;
      last = 0;
      const dragons = opt.dragons ?? ['red'];
      // 단계 목록을 돌며, 전체 시간(totalMinutes)을 채울 때까지 반복
      const tEnd = performance.now() + (opt.totalMinutes ?? 0) * 60_000;
      let i = 0;
      do {
        await playStage(opt.stages[i % opt.stages.length], dragons[i % dragons.length], { ...opt, minutes: Math.min(opt.minutes ?? 10, opt.totalMinutes ? Math.max(0.5, (tEnd - performance.now()) / 60_000) : Infinity) });
        i++;
      } while (opt.totalMinutes ? performance.now() < tEnd - 30_000 : i < opt.stages.length);
      recording = false;
      return (window as Any).__perf.result();
    },
    /**
     * 챕터 2 실시간 측정(2팀 ch2-perf 12/24). 예:
     *   await __perf.runCh2({ stages: [20], diff: 'easy', minutes: 12 })                          — 쉬움 2-20 한 판
     *   await __perf.runCh2({ stages: [18, 19, 20], totalMinutes: 30, flow: 'mix', teams: [...] }) — 30분 메모리
     */
    async runCh2(opt: Ch2PerfOpt) {
      frames.length = 0;
      frameAt.length = 0;
      probes.length = 0;
      heap.length = 0;
      marks.length = 0;
      loaf.length = 0;
      lobbyMem.length = 0;
      recording = true;
      last = 0;
      const teams = opt.teams ?? [['red', 'blue', 'yellow']];
      const tEnd = performance.now() + (opt.totalMinutes ?? 0) * 60_000;
      memMark('begin');
      let i = 0;
      do {
        const flow = opt.flow ?? 'retry';
        const viaLobby = flow === 'lobby' || (flow === 'mix' && i % 3 === 2);
        const left = opt.totalMinutes ? Math.max(0.5, (tEnd - performance.now()) / 60_000) : Infinity;
        await playCh2(opt.stages[i % opt.stages.length], teams[i % teams.length], { ...opt, minutes: Math.min(opt.minutes ?? 12, left) }, viaLobby);
        i++;
      } while (opt.totalMinutes ? performance.now() < tEnd - 30_000 : i < opt.stages.length);
      recording = false;
      return (window as Any).__perf.result();
    },
    /**
     * 챕터 2 실제 판(2팀 12/24 관리자팀): 1팀 난이도 스크립트(dbot.mjs bot)의 작업 하나를 같은 botRun · 계정 · 편대 · 카드 봇으로,
     * 빨리 감기 대신 실제 프레임으로 끝까지(realtime). 성벽이 무너지면 실제처럼 끝남. 예: await __perf.runCh2Job({ ids, stage: 20, diff: 'easy', pick: 'rec', seed, prog, uniq: 1 })
     */
    async runCh2Job(job: Record<string, unknown>) {
      frames.length = 0;
      frameAt.length = 0;
      probes.length = 0;
      heap.length = 0;
      marks.length = 0;
      loaf.length = 0;
      lobbyMem.length = 0;
      recording = true;
      last = 0;
      (await import('./defense')).installDefense(game);
      const stage = Number(job.stage ?? 20);
      mark(`start:c2-${stage}:${(job.ids as string[])[0]}`);
      const run = (window as Any).defenseRun({ ...job, realtime: true }) as Promise<Any>;
      let s: Any = null;
      for (let i = 0; i < 1200; i++) {
        s = game.scene.getScene('game') as Any;
        if (s?.sys.settings.status === 5 && s.player && s.defense) break;
        await sleep(50);
      }
      mark(`ready:c2-${stage}`);
      // 카드 창이 열린 프레임(봇은 다음 프레임 preupdate에 고르므로 그 프레임 postupdate에 표시)
      let inCard = false;
      const onPost = () => {
        if (s.mode === 'choose' && !inCard) (inCard = true), mark('card');
        else if (s.mode !== 'choose') inCard = false;
      };
      s.events.on('postupdate', onPost);
      const r = await run;
      s.events.off('postupdate', onPost);
      mark(`end:c2-${stage}:${r?.clear ? 'clear' : 'fail'}`);
      await sleep(3000);
      recording = false;
      return { ...(window as Any).__perf.result(), job: { clear: r?.clear, sec: r?.sec, wave: r?.wave, linePct: r?.linePct, kills: r?.kills } };
    },
    result() {
      return { frames, frameAt, heap, marks, loaf, probes, lobbyMem, tossMock: (window as Any).__tossMock ?? null };
    },
  };
}
