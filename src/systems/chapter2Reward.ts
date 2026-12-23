/**
 * 챕터 2 클리어 보상(제작자 12/21, 기획팀 외부피드백1221 문서 7절): 챕터 1 settleRun과 같은 구조, 저장 키는 따로.
 * - 골드: 챕터 1 computeRunGold 그대로, 쉬움 (20+n)단계 값(단계 배율 2.0). 실패는 공식대로 50%
 * - 출전 3마리 카드: 각각 최초 2장 · 반복 1장(DIFFICULTY_REWARD.easy.cards), Lv.40이면 카드 대신 골드. 실패 0
 * - 단계 상자 25·50·100% 칸(웨이브 5 엘리트 · 웨이브 10 중간 보스 · 클리어, 난이도별 CH2_DIFF): 판 끝에는 도달만 기록(reach),
 *   로비에서 claimCh2Chest로 눌러 받음(제작자 12/22: 챕터 1 단계 상자와 같은 방식). 칸마다 난이도별 계정당 1번. 예전에 판 끝에 받은 칸(chests)은 받은 것으로 봄
 * - 최초 클리어: 행동력 5 → 선물함(id clear:ch2:easy:<n>), 2-5·10·15·20 선물[임시] → 선물함(CH2_MILESTONE_GIFTS)
 * - 봇·측정 판은 부르지 않음(defense.ts), 같은 runId는 한 번만(rewardedRunIds)
 */
import { CH2_DIFF, CH2_DIFF_LABEL, type Ch2Diff } from '../data/chapter2';
import { DRAGONS, GROWTH, type DragonId } from '../data/dragons';
import { CLEAR_CARDS, DIFFICULTY_REWARD, STAGE_BOX_FRAGMENT_EVERY } from '../data/economy';
import { computeRunGold } from '../data/progression';
import { addGift, type GiftKind } from './Mailbox';
import { addEventBattle, addFragments, addMissionProgress, c2AfterRun, ndAfterCh2, type PlayerProgress } from './Progress';
import { runXp } from './AccountLevel';
import { CH2_PASS } from '../data/ch2Pass';
import { ch2Save, withCh2Save } from './chapter2Unlock';

/** 최초 클리어 선물[임시 — 제작자 확인 뒤 바뀔 수 있음]. 루비 추가안은 넣지 않음(기획팀 12/21) */
export const CH2_MILESTONE_GIFTS: Record<number, { kind: GiftKind; amount: number; title: string }[]> = {
  5: [{ kind: 'tickets', amount: 3, title: '무료 드래곤 개봉권 3장' }],
  10: [{ kind: 'runeTickets', amount: 10, title: '룬 상자 10회권' }],
  15: [{ kind: 'universalFragments', amount: 20, title: '범용 조각 20개' }],
  20: [{ kind: 'runeTickets', amount: 10, title: '룬 상자 10회권' }, { kind: 'epicEssence', amount: 1, title: '영웅 드래곤 정수 1개' }],
};

export const ch2ChestKey = (stage: number, tier: 1 | 2 | 3) => stage * 10 + tier;
/** 단계 상자 한 칸(챕터 2, 난이도별 CH2_DIFF): 쉬움 루비 10 · 15 · 50 / 골드 200 · 300 · 500, 어려움 15 · 25 · 75 / 360 · 540 · 900. 100% 칸은 5단계마다 레드 조각(쉬움 5 · 어려움 10) */
export function ch2ChestReward(stage: number, tier: 1 | 2 | 3, diff: Ch2Diff = 'easy'): { gold: number; rubies: number; fragments: number } {
  const d = CH2_DIFF[diff];
  return {
    gold: d.chestGold[tier - 1],
    rubies: d.chestRubies[tier - 1],
    fragments: tier === 3 && stage % STAGE_BOX_FRAGMENT_EVERY === 0 ? d.fragments : 0,
  };
}

export interface Ch2RunInput {
  runId: string;
  stage: number;
  /** 없으면 쉬움 */
  diff?: Ch2Diff;
  clear: boolean;
  ids: DragonId[];
  sec: number;
  normalKills: number;
  eliteKills: number;
  bossKilled: boolean;
  chest: { elite: boolean; mid: boolean; clear: boolean };
  /** 일시정지에서 포기(관리자팀 12/22: 챕터 1 규칙 — 30초 전 골드 없음, 그 뒤 50%). 없으면 성벽 무너짐(50%, 30초 규칙 없음) */
  quit?: boolean;
  /** 정확한 경과(ms). 30초 경계를 반올림 초(sec)로 재면 29.6초 포기가 30초로 잡혀서 */
  ms?: number;
}

/** 결과 화면 보상 칸 한 줄(icon = 텍스처 키) */
export interface Ch2RewardLine { kind: 'gold' | 'rubies' | 'cards' | 'fragments' | 'gift'; icon: string; amount: number; label: string; dragonId?: DragonId }

/** 지금 포기하면 받을 골드(일시정지 확인 창 표시용, 저장 안 함) — settleCh2와 같은 계산 */
export function ch2QuitGold(p: PlayerProgress, r: Omit<Ch2RunInput, 'clear' | 'quit' | 'runId'>): number {
  const res = settleCh2({ ...p, rewardedRunIds: [] }, { ...r, runId: 'quit-preview', clear: false, quit: true });
  return res.rewards.find((l) => l.kind === 'gold')?.amount ?? 0;
}

export function settleCh2(p: PlayerProgress, r: Ch2RunInput, now = Date.now()): { progress: PlayerProgress; paid: boolean; rewards: Ch2RewardLine[] } {
  if (p.rewardedRunIds.includes(r.runId)) return { progress: p, paid: false, rewards: [] };
  const lines: Ch2RewardLine[] = [];
  const diff: Ch2Diff = r.diff ?? 'easy';
  const dr = CH2_DIFF[diff];
  const first = r.clear && !ch2Save(p, diff).cleared.includes(r.stage);
  const g = computeRunGold({
    stageId: 20 + r.stage, durationMs: 0, outcome: r.clear ? 'clear' : r.quit ? 'quit' : 'dead', elapsedMs: r.ms ?? r.sec * 1000,
    normalKills: r.normalKills, eliteKills: r.eliteKills, bossKilled: r.bossKilled, treasureGold: 0,
    coinGold: Math.floor(r.normalKills / 100) * 5, // 챕터 1 '일반 적 100마리당 5G(최대 80)'
  });
  let gold = Math.round(g.total * dr.goldMult);
  let rubies = 0;
  let next: PlayerProgress = { ...p, rewardedRunIds: [...p.rewardedRunIds, r.runId].slice(-30) };
  // 단계 상자 칸
  const reached: (1 | 2 | 3)[] = [];
  if (r.chest.elite || r.clear) reached.push(1);
  if (r.chest.mid || r.clear) reached.push(2);
  if (r.clear) reached.push(3);
  // 도달만 기록(받기는 로비). 이미 받은 칸은 그대로
  const sv = ch2Save(next, diff);
  const reach = new Set(sv.reach);
  for (const t of reached) reach.add(ch2ChestKey(r.stage, t));
  next = withCh2Save(next, diff, { ...sv, reach: [...reach].sort((a, b) => a - b) });
  const frags = 0;
  // 출전 3마리 카드(클리어만)
  const cardLines: Ch2RewardLine[] = [];
  if (r.clear) {
    const n = first ? dr.cards.first : dr.cards.repeat;
    for (const id of r.ids) {
      const d = next.dragons[id];
      if (!d) continue;
      if (d.level >= GROWTH.maxLevel) gold += CLEAR_CARDS.maxLevelGold;
      else {
        next = { ...next, dragons: { ...next.dragons, [id]: { ...d, cards: d.cards + n } } };
        cardLines.push({ kind: 'cards', icon: `portrait-${id}`, amount: n, label: `${DRAGONS[id].short} 카드`, dragonId: id });
      }
    }
  }
  next = { ...next, gold: next.gold + gold, rubies: next.rubies + rubies };
  if (frags) next = addFragments(next, 'red', frags);
  lines.push({ kind: 'gold', icon: 'ui-gold', amount: gold, label: '골드' });
  if (rubies) lines.push({ kind: 'rubies', icon: 'ui-ruby', amount: rubies, label: '루비' });
  lines.push(...cardLines);
  if (frags) lines.push({ kind: 'fragments', icon: 'ui-fragment', amount: frags, label: '레드 조각', dragonId: 'red' });
  // 최초 클리어: 기록 + 선물함
  if (r.clear) {
    if (first) {
      const v = ch2Save(next, diff);
      next = withCh2Save(next, diff, { ...v, cleared: [...v.cleared, r.stage].sort((a, b) => a - b) });
      // 어려움 처음 깰 때 루비(단계마다 50, 2-5 · 15 +150, 2-10 +400, 2-20 +250)
      const fr = dr.firstRubies(r.stage);
      if (fr) {
        next = { ...next, rubies: next.rubies + fr };
        lines.push({ kind: 'rubies', icon: 'ui-ruby', amount: fr, label: '첫 클리어 루비' });
      }
    }
    const label = diff === 'easy' ? `챕터 2  2-${r.stage}` : `챕터 2 ${CH2_DIFF_LABEL[diff]}  2-${r.stage}`;
    const st = addGift(next, {
      id: `clear:ch2:${diff}:${r.stage}`, kind: 'stamina', amount: DIFFICULTY_REWARD[diff].stamina, title: '행동력 충전 선물',
      source: `${label} 최초 클리어`, sender: 'system', createdAt: now, expiresAt: null,
    });
    next = st.progress;
    if (st.added) lines.push({ kind: 'gift', icon: 'ui-energy', amount: DIFFICULTY_REWARD[diff].stamina, label: '행동력 선물' });
    (CH2_MILESTONE_GIFTS[r.stage] ?? []).forEach((m) => {
      const amount = m.amount * dr.giftMult;
      const a = addGift(next, {
        id: `ch2:${diff}:${r.stage}:${m.kind}`, kind: m.kind, amount, title: giftTitle(m.kind, amount, m.title),
        body: `${label} 클리어 축하 선물`, source: `${label} 클리어 보상`, sender: 'system', createdAt: now, expiresAt: null,
      });
      next = a.progress;
      if (a.added) lines.push({ kind: 'gift', icon: GIFT_ICON[m.kind] ?? 'ui-ticket', amount, label: giftTitle(m.kind, amount, m.title) });
    });
  }
  // 일일·주간 미션(챕터 1 settleRun과 같은 4가지, 기획팀 12/21): 실패해도 처치·출전은 셈, 클리어만 0
  next = addMissionProgress(next, { clears: r.clear ? 1 : 0, normalKills: r.normalKills, eliteKills: r.eliteKills, sorties: r.sec >= 30 ? 1 : 0 }, now);
  // 기간 이벤트 판 수(겨울 축제 룰렛, 2팀 12/23 관리자팀 확인 요청): 챕터 1 settleRun과 같이 — 정상 종료 · 60초 이상, 포기는 제외
  next = addEventBattle(next, { stageId: 20 + r.stage, cleared: r.clear, elapsedMs: r.ms ?? r.sec * 1000, normalKills: r.normalKills, eliteKills: r.eliteKills, outcome: r.clear ? 'clear' : r.quit ? 'quit' : 'dead' }, now);
  // 패스 점수(2팀 ch2-pass 12/24) — 계정 경험치와 같은 셈: 클리어 100 / 진 판 30(30초 이상) + 처치 점수(관리자팀 12/24 확정, 웨이브 수는 안 씀)
  // 챕터 2 패스 100%(새 드래곤 +20%) + 신규 드래곤 패스 nd1 100%(신규 드래곤 +50%). 포기 골드 미리 보기(quit-preview)는 쌓지 않음
  if (r.runId !== 'quit-preview') {
    // 일반 처치는 60마리당 1(CH2_PASS.normalPer, 관리자팀 12/24 ch2-pass-pts: 챕터 2는 판당 약 2,900마리라 10마리당 1이면 12일 만에 30레벨) — nd1에 더하는 점수도 같은 값
    const xp = runXp({ cleared: r.clear, counted: (r.ms ?? r.sec * 1000) >= 30_000, eliteKills: r.eliteKills, normalKills: r.normalKills }, CH2_PASS.normalPer);
    next = c2AfterRun(next, xp, 2, r.ids, now);
    next = ndAfterCh2(next, xp, r.ids, now);
  }
  return { progress: next, paid: true, rewards: lines };
}

const GIFT_ICON: Partial<Record<GiftKind, string>> = { tickets: 'ui-ticket', runeTickets: 'ui-ticket-rune', universalFragments: 'ui-fragment', epicEssence: 'ui-essence', stamina: 'ui-energy' };

/** 선물 이름(배수가 붙으면 개수를 바꿔 씀) */
const GIFT_NAME: Partial<Record<GiftKind, (n: number) => string>> = {
  tickets: (n) => `무료 드래곤 개봉권 ${n}장`, runeTickets: (n) => `룬 상자 ${n}회권`, universalFragments: (n) => `범용 조각 ${n}개`, epicEssence: (n) => `영웅 드래곤 정수 ${n}개`,
};
const giftTitle = (kind: GiftKind, n: number, fallback: string): string => GIFT_NAME[kind]?.(n) ?? fallback;

/** 상자 칸(0 = 25% 웨이브 5 엘리트, 1 = 50% 중간 보스, 2 = 100% 클리어) */
export type Ch2ChestSlot = 0 | 1 | 2;
const SLOTS: Ch2ChestSlot[] = [0, 1, 2];
const tierOf = (slot: Ch2ChestSlot) => (slot + 1) as 1 | 2 | 3;

/** 한 단계 상자 세 칸의 상태(2팀 로비 상자 판). reached = 도달(예전에 받은 칸 포함), claimed = 받음 */
export function ch2ChestState(p: PlayerProgress, n: number, diff: Ch2Diff = 'easy'): { reached: [boolean, boolean, boolean]; claimed: [boolean, boolean, boolean]; rubies: [number, number, number] } {
  const sv = ch2Save(p, diff);
  const keys = SLOTS.map((sl) => ch2ChestKey(n, tierOf(sl)));
  const claimed = keys.map((k) => sv.chests.includes(k)) as [boolean, boolean, boolean];
  const reached = keys.map((k, i) => claimed[i] || sv.reach.includes(k)) as [boolean, boolean, boolean];
  return { reached, claimed, rubies: [...CH2_DIFF[diff].chestRubies] };
}

/** 상자 한 칸 받기. 도달 안 했거나 이미 받았으면 ok: false이고 저장은 그대로 */
export function claimCh2Chest(p: PlayerProgress, n: number, diff: Ch2Diff, slot: Ch2ChestSlot): { ok: boolean; progress: PlayerProgress; rubies: number; gold: number; fragments: number } {
  const st = ch2ChestState(p, n, diff);
  if (!st.reached[slot] || st.claimed[slot]) return { ok: false, progress: p, rubies: 0, gold: 0, fragments: 0 };
  const c = ch2ChestReward(n, tierOf(slot), diff);
  const sv = ch2Save(p, diff);
  let next = withCh2Save(p, diff, { ...sv, chests: [...sv.chests, ch2ChestKey(n, tierOf(slot))].sort((a, b) => a - b) });
  next = { ...next, gold: next.gold + c.gold, rubies: next.rubies + c.rubies };
  if (c.fragments) next = addFragments(next, 'red', c.fragments);
  return { ok: true, progress: next, rubies: c.rubies, gold: c.gold, fragments: c.fragments };
}

/** 받을 수 있는 상자 칸 수(로비 빨간 점). diff를 안 주면 두 난이도 합 */
export function ch2ChestClaimable(p: PlayerProgress, diff?: Ch2Diff): number {
  const ds: Ch2Diff[] = diff ? [diff] : ['easy', 'hard'];
  let k = 0;
  for (const d of ds) for (let n = 1; n <= 20; n++) {
    const st = ch2ChestState(p, n, d);
    for (const sl of SLOTS) if (st.reached[sl] && !st.claimed[sl]) k++;
  }
  return k;
}
