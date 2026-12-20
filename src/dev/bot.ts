/* 개발 전용 자동 전투 측정 봇(배포본에는 빠짐 — main.ts가 import.meta.env.DEV일 때만 읽음).
 * 2026-11-20 전투 속도·성장 체감 개선 검수용: 브라우저 콘솔에서
 *   await botRun({ stage: 1, dragon: 'red', seed: 1, atk: 1, hp: 1 })
 * → 화면 없이(headlessStep) 빠르게 한 판을 돌리고 클리어 시간·레벨업 시각·웨이브·드롭·전용 스킬 피해를 돌려준다.
 * atk·hp: 판 시작 능력치 배율(성장한 드래곤 흉내). 이동은 단순한 회피 + 보석 줍기라 사람보다 약하다(하한 측정용).
 */
import { applyCh1BPlan } from './ch1BPlan';
import type Phaser from 'phaser';
import { evoMaterialFor, OFFER_RULES, UPGRADES } from '../data/upgrades';
import { SKILL10_BOSS_MULT, SKILL10_CROWD_MULT } from '../data/skills10';
import { MID_EASE } from '../data/stages';
import { combatPower } from '../data/power';
import { ENEMIES } from '../data/enemies';

const ENEMY_NAME = (k?: string) => (k && (ENEMIES as Record<string, { name: string }>)[k]?.name) || k || '?';

type Any = any; // eslint-disable-line @typescript-eslint/no-explicit-any

export interface BotOpt {
  stage: number;
  dragon?: string;
  seed?: number;
  atk?: number;
  hp?: number;
  sig?: boolean;
  maxSec?: number;
  difficulty?: 'easy' | 'hard' | 'extreme';
  /** false면 11~20단계 맵 기믹(근접 피해·방해 요소)을 끄고 잰다(비교용) */
  hazards?: boolean;
  /** true면 쓰러져도 끝내지 않고 HP를 다시 채워 계속(쓰러진 시각을 기록) — 한 판 전체의 받는 피해를 재는 용도(2026-11-25) */
  immortal?: boolean;
  /** 1.0.5: 사람처럼 진화를 노림(진화 재료 패시브 우선, 같은 액티브 강화 우선) — 진화 비율 측정용 */
  evoAware?: boolean;
  /** 진화 노리기(관리자팀 11/30): 진화 > 가진 액티브 Lv.5까지 > 짝 패시브 Lv.2까지 > 기본 공격, 나머지는 무작위 봇과 같음 */
  evoChase?: boolean;
  /** 1.0.5 집중 봇: 처음 나온 액티브 N개만 얻고 그다음은 강화·짝 패시브만(새 액티브는 더 안 받음) */
  focus?: number;
  /** 1.0.5 지정 빌드 봇: 이 액티브들만 얻고 강화(그 밖의 액티브는 안 받음), 짝 패시브는 고름 */
  build?: string[];
  /** 1.0.9: 이 전투력이 되도록 공격력·체력을 같은 비율로 올림(권장 전투력 영웅 흉내 — CP ∝ (A·H 배율)^1.1) */
  cp?: number;
}

export function installBot(game: Phaser.Game): void {
  (window as Any).botRun = (opt: BotOpt) => run(game, opt);
  (window as Any).ch1BPlan = applyCh1BPlan; // 챕터 1 B안 시험(개발 전용, 새로 고침하면 원래대로)
  (window as Any).__tune = { crowd: SKILL10_CROWD_MULT, boss: SKILL10_BOSS_MULT, offer: OFFER_RULES, mid: MID_EASE }; // 측정 때 빌드 없이 배율을 바꿔 보는 용도(개발 전용)
}

function run(game: Phaser.Game, opt: BotOpt): Promise<unknown> {
  const g = game as Any;
  g.loop.wake();
  for (const s of game.scene.getScenes(true)) if (s.scene.key !== 'game') game.scene.stop(s.scene.key);
  if (game.scene.isActive('game')) game.scene.stop('game');
  // anyDragon: 보유 여부와 상관없이 요청한 드래곤으로(예전엔 미보유면 출격 드래곤으로 바뀌어 다른 드래곤을 잰 셈이었음 — 2026-11-22 발견)
  game.scene.start('game', { stageId: opt.stage, dragonId: opt.dragon ?? 'red', seed: opt.seed ?? 1, difficulty: opt.difficulty ?? 'easy', anyDragon: true });
  return new Promise((resolve) => {
    const wait = () => {
      const s = game.scene.getScene('game') as Any;
      // 어려움은 시작 스킬 고르기('choose')로 시작한다. 창이 숨겨져 화면 갱신이 멈춰 있어도 불러오기가 진행되게 직접 한 프레임씩
      if (s?.sys.settings.status === 5 && s.player && s.director) play(g, s, opt, resolve);
      else {
        if (g.loop.frame === 0 || document.hidden) g.headlessStep(performance.now(), 16.667);
        setTimeout(wait, 20);
      }
    };
    setTimeout(wait, 30);
  });
}

function play(g: Any, s: Any, opt: BotOpt, resolve: (v: unknown) => void): void {
  g.loop.sleep();
  let t = performance.now();
  const step = () => {
    t += 16.667;
    g.headlessStep(t, 16.667);
    // 화면을 그리지 않으면 카메라 보이는 범위(worldView)가 0×0으로 남아 "화면 안 적"을 노리는 필살기가 아무도 못 맞힘(1.0.9 발견 — 이전 봇 기록은 필살기 피해가 빠진 값)
    s.cameras.main.preRender();
  };
  if (opt.hazards === false) s.mapHazardsOff = true;
  s.revived = true; // 광고 부활 창(1.0.2)을 건너뛰고 바로 쓰러짐 처리(창에서 멈추지 않게, 2026-11-26)
  let cpK = 1;
  if (opt.cp) {
    cpK = Math.pow(opt.cp / combatPower(s.stats.attack, s.stats.maxHp, s.stats.speed, 0), 1 / 1.1);
    s.stats.attack *= cpK;
    s.stats.maxHp *= cpK;
    s.hp = s.stats.maxHp;
  }
  if (opt.atk) s.stats.attack *= opt.atk;
  if (opt.hp) {
    s.stats.maxHp *= opt.hp;
    s.hp = s.stats.maxHp;
  }
  const deaths: { sec: number; by: string; who?: string }[] = [];
  const evoTimes: { id: string; sec: number }[] = []; // 진화 카드를 고른 시각(초)
  if (opt.immortal) {
    const orig = s.fail.bind(s);
    s.fail = (why: string) => {
      if (why !== 'dead') return orig(why);
      const last = s.hitLog[s.hitLog.length - 1];
      deaths.push({ sec: Math.round(s.elapsed / 1000), by: last ? last.rank : '?', who: last ? `${ENEMY_NAME(last.who)}(${last.who})` : '?' });
      s.hp = s.stats.maxHp;
      // 1.0.5 쓰러짐 연출 뒤(mode 'revive')에서 다시 전투로 — 예전엔 fail이 play 중에 바로 불려 필요 없었음
      s.mode = 'play';
      s.physics.resume();
      s.time.paused = false;
      s.standUp?.();
    };
  }
  const lv: [number, number][] = [];
  let lastLevel = 1;
  // 1.0.5 전투 스킬 10종 측정(기획서 1·5-3절): 보스 등장 순간 레벨·주력 액티브 레벨·진화 수·기본 공격 레벨
  let atBoss: Any = null;
  // 1.0.9 기획팀: 보스전 필살기 사용 수 · 필살기로 깎인 보스 체력 %(보스 최대 체력 합 기준) — 목표 3번에 약 70~85%
  let sigAtBoss = 0;
  const bossSeen = new Set<Any>();
  const snapBoss = () => {
    const L = s.upgradeLevels as Map<string, number>;
    const acts = UPGRADES.filter((u) => u.kind === 'active').map((u) => L.get(u.id) ?? 0).filter((x) => x > 0).sort((a, b) => b - a);
    sigAtBoss = s.signature.uses;
    atBoss = { sec: Math.round(s.elapsed / 1000), level: s.level, basic: L.get('basic') ?? 0, actives: acts, evolved: [...(s.upgradeLevels as Map<string, number>).keys()].filter((k) => k.startsWith('evo-')).length,
      levels: Object.fromEntries(UPGRADES.filter((u) => u.kind === 'active' || u.kind === 'basic').map((u) => [u.id, L.get(u.id) ?? 0]).filter(([, v]) => (v as number) > 0)),
      evos: [...L.keys()].filter((k) => k.startsWith('evo-')) };
  };
  const maxMs = (opt.maxSec ?? 660) * 1000;
  let tieSeed = (Math.imul(opt.seed ?? 1, 2654435761) ^ 0x9e3779b9) >>> 0;
  const chunk = () => {
    for (let i = 0; i < 900; i++) {
      if (s.mode === 'choose') {
        const ch = s.currentChoices as Any[];
        const base = (u: Any) => (u.kind === 'evolve' ? 6 : u.kind === 'basic' ? 5 : u.kind === 'active' ? 4 : u.id === 'heart' || u.id === 'scale' ? 2 : u.kind === 'passive' ? 1.5 : 0);
        const L0 = s.upgradeLevels as Map<string, number>;
        const score0 = (u: Any) => (opt.evoAware ? (evoMaterialFor(u, L0) ? 4.5 : u.kind === 'active' && (L0.get(u.id) ?? 0) > 0 ? 4.2 + (L0.get(u.id) ?? 0) * 0.1 : base(u)) : base(u));
        // 집중·지정 빌드 봇(관리자팀 11/30 비교용): 가진 액티브 강화 > 짝 패시브 > 기본 공격, 빌드 밖·정원 밖 새 액티브는 안 받음
        const ownedActs = UPGRADES.filter((x) => x.kind === 'active' && (L0.get(x.id) ?? 0) > 0).length;
        const score = (u: Any) => {
          if (opt.evoChase) {
            if (u.kind === 'evolve') return 6;
            if (u.kind === 'active' && (L0.get(u.id) ?? 0) > 0) return 5.3 + (L0.get(u.id) ?? 0) * 0.01;
            if (u.kind === 'passive' && evoMaterialFor(u, L0)) return 5.2;
            return base(u);
          }
          if (!opt.focus && !opt.build) return score0(u);
          if (u.kind === 'evolve') return 6;
          if (u.kind === 'active') {
            if ((L0.get(u.id) ?? 0) > 0) return 4.6 + (L0.get(u.id) ?? 0) * 0.01;
            if (opt.build) return opt.build.includes(u.id) ? 4.8 : -1;
            return ownedActs < (opt.focus ?? 3) ? 4.8 : -1;
          }
          if (u.kind === 'passive' && evoMaterialFor(u, L0)) return 4.5;
          if (opt.focus && (u.id === 'heart' || u.id === 'scale')) return 4.4; // 집중 봇: 생존 카드도 고름
          return base(u);
        };
        // 점수가 같으면 무작위(시드 고정) — 앞자리 카드만 고르던 치우침 수정(11/29, 관리자팀 승인)
        const best = Math.max(...ch.map(score));
        const ties = ch.map((u, k) => (score(u) === best ? k : -1)).filter((k) => k >= 0);
        tieSeed = (Math.imul(tieSeed, 1664525) + 1013904223) >>> 0;
        const bi = ties[Math.floor((tieSeed / 4294967296) * ties.length)];
        if (ch[bi]?.kind === 'evolve') evoTimes.push({ id: ch[bi].id, sec: Math.round(s.elapsed / 1000) });
        s.pickChoice(bi);
      }
      if (s.mode === 'paused') s.closePause(); // 창이 숨겨지면 게임이 스스로 일시정지함
      if (s.mode === 'tut') s.tutDone(); // 첫 전투 튜토리얼 안내(쉬움 1단계 첫 판)는 건너뜀
      if (s.mode === 'result') break;
      if (s.mode === 'play') steer(s, opt);
      if (!atBoss && (s.director.bosses?.length ?? 0) > 0) snapBoss();
      if (atBoss) for (const b of (s.director.bosses ?? []) as Any[]) bossSeen.add(b);
      if (s.level > lastLevel) {
        for (let l = lastLevel + 1; l <= s.level; l++) lv.push([l, Math.round(s.elapsed / 1000)]);
        lastLevel = s.level;
      }
      step();
    }
    if (s.mode === 'result' || s.elapsed > maxMs) {
      const d = s.director;
      g.loop.wake();
      const sec = (x: number | null | undefined) => (x == null ? null : Math.round(x / 1000));
      resolve({
        stage: opt.stage, dragon: opt.dragon ?? 'red', seed: opt.seed ?? 1, atk: opt.atk ?? 1, cp: opt.cp, cpK: +cpK.toFixed(3),
        clear: d.record.bossKillMs != null, end: d.phase, sec: sec(s.elapsed), level: s.level, hp: Math.round(s.hp),
        kills: s.normalKills, coinGold: s.coinGold, drops: s.itemLog.drop, picks: s.itemLog.pick,
        waveEnd: d.record.waveEndAt.map(sec), eliteAt: d.record.eliteSpawnAt.map(sec), eliteKill: d.record.eliteKillMs.map(sec),
        bossAt: sec(d.record.bossSpawnAt), bossKill: sec(d.record.bossKillMs), firstLevels: lv.slice(0, 5),
        hurt: Math.round(s.hurtLog.total), hurtAura: Math.round(s.hurtLog.aura), hurtTrap: Math.round(s.hurtLog.trap), maxHp: Math.round(s.stats.maxHp),
        ...hitStats(s), deaths, atBoss,
        // 12/20 챕터 1 15단계 24종 측정: 쓰러진 판의 마지막 피해를 준 적(이름·종류)
        killer: d.record.bossKillMs == null && s.hp <= 0 ? (() => { const h = s.hitLog[s.hitLog.length - 1]; return h ? `${ENEMY_NAME(h.who)}(${h.who})` : null; })() : null,
        bossDmg: Object.fromEntries(Object.entries(s.bossDmgLog as Record<string, number>).map(([k, v]) => [k, Math.round(v)])),
        bossHpLeft: s.director.bosses?.[0]?.active ? +(s.director.bosses[0].hp / s.director.bosses[0].maxHp).toFixed(3) : null,
        evoTimes,
        evolvedEnd: [...(s.upgradeLevels as Map<string, number>).keys()].filter((k) => k.startsWith('evo-')).length,
        passives: Object.fromEntries(UPGRADES.filter((u) => u.kind === 'passive').map((u) => [u.id, (s.upgradeLevels as Map<string, number>).get(u.id) ?? 0]).filter(([, v]) => (v as number) > 0)),
        // 1.0.9: 보스를 잡을 때까지 받은 피해 합(최대 HP 배수) — 불사로 한 번 돌려 "체력 ×H면 안 쓰러지고 깼을까"를 H마다 계산(20단계 기준 보정용)
        hurtToKill: d.record.bossKillMs != null ? +((s.hitLog as { at: number; dmg: number }[]).filter((h) => h.at <= d.record.bossKillMs).reduce((a, h) => a + h.dmg, 0) / s.stats.maxHp).toFixed(2) : null,
        bossUlt: atBoss ? s.signature.uses - sigAtBoss : 0,
        bossUltPct: bossSeen.size ? +((100 * ((s.bossDmgLog as Record<string, number>).signature ?? 0)) / [...bossSeen].reduce((a, b) => a + (b.maxHp ?? 0), 0)).toFixed(1) : null,
        sigUses: s.signature.uses, sigDmg: Math.round(s.dmgLog.signature ?? 0), dmg: Math.round(Object.values(s.dmgLog as Record<string, number>).reduce((a, b) => a + b, 0)),
      });
      return;
    }
    setTimeout(chunk, 0);
  };
  chunk();
}

/**
 * 받은 피해 분석(최대 HP 대비 %): 엘리트·보스 한 방 최대, 엘리트·보스 1초 합계 최대, 모든 적 3초 합계 최대.
 * 상한 기준은 게임과 같이 연구소 HP를 뺀 최대 HP(봇은 연구소 0이라 같음).
 */
function hitStats(s: Any): Record<string, Any> {
  const hits = s.hitLog as { at: number; dmg: number; rank: string }[];
  const max = s.stats.maxHp as number;
  const pct = (v: number) => Math.round((v / max) * 1000) / 10;
  const win = (list: typeof hits, ms: number) => {
    let best = 0;
    let sum = 0;
    let j = 0;
    for (let i = 0; i < list.length; i++) {
      sum += list[i].dmg;
      while (list[i].at - list[j].at >= ms) sum -= list[j++].dmg;
      best = Math.max(best, sum);
    }
    return best;
  };
  const big = hits.filter((h) => h.rank === 'elite' || h.rank === 'boss');
  // 가장 빨리 최대 HP만큼 받은 시간(모든 피해 — 일반·맵 기믹 포함). 짧을수록 "순식간에 녹는" 구간
  let fastest = Infinity;
  let acc = 0;
  let k = 0;
  for (let i = 0; i < hits.length; i++) {
    acc += hits[i].dmg;
    while (acc - hits[k].dmg >= max && k < i) acc -= hits[k++].dmg;
    if (acc >= max) fastest = Math.min(fastest, hits[i].at - hits[k].at);
  }
  const bySrc: Record<string, number> = {};
  for (const h of hits) bySrc[h.rank] = (bySrc[h.rank] ?? 0) + h.dmg;
  return {
    hitMaxPct: pct(big.reduce((m, h) => Math.max(m, h.dmg), 0)),
    burst1sPct: pct(win(big, 1000)),
    all3sPct: pct(win(hits, 3000)),
    bigHits: big.length,
    capCutPct: pct(s.burstCut ?? 0),
    full100Ms: fastest === Infinity ? -1 : fastest,
    srcPct: Object.fromEntries(Object.entries(bySrc).map(([k2, v]) => [k2, pct(v)])) as Any,
  };
}

/** 단순 조작: 가까운 적은 피하고(엘리트·보스 가중), 보석·아이템으로 다가가고, 벽에서 멀어진다. 전용 스킬은 적이 모이면 쓴다 */
export function steer(s: Any, opt: BotOpt): void {
  const px = s.player.x;
  const py = s.player.y;
  let vx = 0;
  let vy = 0;
  let near = 0;
  for (const e of s.enemies.getChildren() as Any[]) {
    if (!e.active) continue;
    const dx = px - e.x;
    const dy = py - e.y;
    const d2 = dx * dx + dy * dy;
    if (d2 < 220 * 220) near++;
    if (d2 < 260 * 260) {
      const w = (e.rank === 'normal' ? 1 : 4) / Math.max(400, d2);
      vx += dx * w * 3000;
      vy += dy * w * 3000;
    }
  }
  // 위험한 예고 범위(붉은 원·부채꼴)는 크게 피한다
  for (const h of s.hazards as Any[]) {
    for (const o of h.objs as Any[]) {
      if (!o.active || !o.geom) continue; // 이미 사라진 예고 도형(읽으면 오류로 봇이 멈춤 — 11/30 발견)
      if (o.radius == null || o.radius < 30) continue;
      const dx = px - o.x;
      const dy = py - o.y;
      const d = Math.hypot(dx, dy) || 1;
      if (d < o.radius + 60) {
        vx += (dx / d) * 4;
        vy += (dy / d) * 4;
      }
    }
  }
  let best: Any = null;
  let bd = 380;
  for (const gm of [...s.gems.getChildren(), ...s.items.getChildren()] as Any[]) {
    const d = Math.hypot(gm.x - px, gm.y - py);
    if (d < bd) {
      bd = d;
      best = gm;
    }
  }
  if (best && near < 4) {
    vx += ((best.x - px) / bd) * 1.2;
    vy += ((best.y - py) / bd) * 1.2;
  }
  // 투기장 중심 둘레(반지름 약 600px)를 돌며 적을 끌고 다닌다(카이팅)
  const cx = s.arena.x - px;
  const cy = s.arena.y - py;
  const cd = Math.hypot(cx, cy) || 1;
  vx += (-cy / cd) * 0.7 + (cx / cd) * ((cd - 600) / 600);
  vy += (cx / cd) * 0.7 + (cy / cd) * ((cd - 600) / 600);
  // 정사각형 전장: 벽·모서리에 몰리면 갇히므로 벽에서 밀어낸다(원형은 위 카이팅이 벽을 따라 돎).
  // 바로 붙은 적을 피하는 힘이 너무 커서 모서리로 밀려 갇히지 않게, 사각형에서는 그 힘을 3으로 자른다.
  if (s.arena.shape === 'square') {
    const F = Math.hypot(vx, vy);
    if (F > 3) {
      vx *= 3 / F;
      vy *= 3 / F;
    }
    const lim = s.arena.r - 260;
    const ox = px - s.arena.x;
    const oy = py - s.arena.y;
    if (Math.abs(ox) > lim) vx -= Math.sign(ox) * ((Math.abs(ox) - lim) / 260) * 3;
    if (Math.abs(oy) > lim) vy -= Math.sign(oy) * ((Math.abs(oy) - lim) / 260) * 3;
  }
  // 장애물(2026-11-24 전장 모양): 가까우면 밀려나고 옆으로 돌아간다(사람처럼 기둥·바위를 피해 다님)
  for (const o of (s.arena.obstacles ?? []) as Any[]) {
    const qx = o.kind === 'pillar' ? o.x : Math.max(o.x - o.w / 2, Math.min(o.x + o.w / 2, px));
    const qy = o.kind === 'pillar' ? o.y : Math.max(o.y - o.h / 2, Math.min(o.y + o.h / 2, py));
    const dx = px - qx;
    const dy = py - qy;
    const d = Math.max(1, Math.hypot(dx, dy) - (o.kind === 'pillar' ? o.r : 0));
    if (d < 170) {
      const k = (170 - d) / 170;
      const L0 = Math.hypot(dx, dy) || 1;
      const side = dx * vy - dy * vx > 0 ? 1 : -1; // 지금 가던 쪽으로 돌아 나감
      vx += (dx / L0) * k * 2.5 + (-dy / L0) * side * k * 1.5;
      vy += (dy / L0) * k * 2.5 + (dx / L0) * side * k * 1.5;
    }
  }
  const L = Math.hypot(vx, vy);
  if (L > 0.05) s.stickVec.set(vx / L, vy / L);
  else s.stickVec.set(0, 0);
  const boss = s.director.boss?.active || s.director.elites.some((e: Any) => e?.active);
  if (opt.sig !== false && s.signature.ready && (near >= 5 || boss)) s.castSignature();
}
