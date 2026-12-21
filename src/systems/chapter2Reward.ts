/**
 * 챕터 2 클리어 보상(제작자 12/21, 기획팀 외부피드백1221 문서 7절): 챕터 1 settleRun과 같은 구조, 저장 키는 따로.
 * - 골드: 챕터 1 computeRunGold 그대로, 쉬움 (20+n)단계 값(단계 배율 2.0). 실패는 공식대로 50%
 * - 출전 3마리 카드: 각각 최초 2장 · 반복 1장(DIFFICULTY_REWARD.easy.cards), Lv.40이면 카드 대신 골드. 실패 0
 * - 단계 상자 25·50·100% 칸(웨이브 5 엘리트 · 웨이브 10 중간 보스 · 클리어): 골드 200·300·500 그대로,
 *   루비만 CH2_RULES.chestRubyMult(0.5) → 10·15·50. 5단계마다 100% 칸 레드 조각 5. 칸마다 계정당 1번, 판 끝에 바로 지급
 * - 최초 클리어: 행동력 5 → 선물함(id clear:ch2:easy:<n>), 2-5·10·15·20 선물[임시] → 선물함(CH2_MILESTONE_GIFTS)
 * - 봇·측정 판은 부르지 않음(defense.ts), 같은 runId는 한 번만(rewardedRunIds)
 */
import { CH2_RULES } from '../data/chapter2';
import { DRAGONS, GROWTH, type DragonId } from '../data/dragons';
import { CLEAR_CARDS, DIFFICULTY_REWARD, STAGE_BOX, STAGE_BOX_FRAGMENT_EVERY, STAGE_CHEST } from '../data/economy';
import { computeRunGold } from '../data/progression';
import { addGift, type GiftKind } from './Mailbox';
import { addFragments, addMissionProgress, type PlayerProgress } from './Progress';

/** 최초 클리어 선물[임시 — 제작자 확인 뒤 바뀔 수 있음]. 루비 추가안은 넣지 않음(기획팀 12/21) */
export const CH2_MILESTONE_GIFTS: Record<number, { kind: GiftKind; amount: number; title: string }[]> = {
  5: [{ kind: 'tickets', amount: 3, title: '무료 드래곤 개봉권 3장' }],
  10: [{ kind: 'runeTickets', amount: 10, title: '룬 상자 10회권' }],
  15: [{ kind: 'universalFragments', amount: 20, title: '범용 조각 20개' }],
  20: [{ kind: 'runeTickets', amount: 10, title: '룬 상자 10회권' }, { kind: 'epicEssence', amount: 1, title: '영웅 드래곤 정수 1개' }],
};

export const ch2ChestKey = (stage: number, tier: 1 | 2 | 3) => stage * 10 + tier;
/** 단계 상자 한 칸(챕터 2): 골드 그대로, 루비 × chestRubyMult, 100% 칸은 5단계마다 레드 조각 */
export function ch2ChestReward(stage: number, tier: 1 | 2 | 3): { gold: number; rubies: number; fragments: number } {
  const c = STAGE_CHEST.easy;
  const ruby = tier === 3 ? DIFFICULTY_REWARD.easy.clearRubies : c.rubies[tier - 1];
  return {
    gold: c.gold[tier - 1],
    rubies: Math.round(ruby * CH2_RULES.chestRubyMult),
    fragments: tier === 3 && stage % STAGE_BOX_FRAGMENT_EVERY === 0 ? STAGE_BOX.easy.fragments : 0,
  };
}

export interface Ch2RunInput {
  runId: string;
  stage: number;
  clear: boolean;
  ids: DragonId[];
  sec: number;
  normalKills: number;
  eliteKills: number;
  bossKilled: boolean;
  chest: { elite: boolean; mid: boolean; clear: boolean };
}

/** 결과 화면 보상 칸 한 줄(icon = 텍스처 키) */
export interface Ch2RewardLine { kind: 'gold' | 'rubies' | 'cards' | 'fragments' | 'gift'; icon: string; amount: number; label: string; dragonId?: DragonId }

export function settleCh2(p: PlayerProgress, r: Ch2RunInput, now = Date.now()): { progress: PlayerProgress; paid: boolean; rewards: Ch2RewardLine[] } {
  if (p.rewardedRunIds.includes(r.runId)) return { progress: p, paid: false, rewards: [] };
  const lines: Ch2RewardLine[] = [];
  const first = r.clear && !p.ch2.cleared.includes(r.stage);
  const g = computeRunGold({
    stageId: 20 + r.stage, durationMs: 0, outcome: r.clear ? 'clear' : 'dead', elapsedMs: r.sec * 1000,
    normalKills: r.normalKills, eliteKills: r.eliteKills, bossKilled: r.bossKilled, treasureGold: 0,
    coinGold: Math.floor(r.normalKills / 100) * 5, // 챕터 1 '일반 적 100마리당 5G(최대 80)'
  });
  let gold = g.total;
  let rubies = 0;
  let next: PlayerProgress = { ...p, rewardedRunIds: [...p.rewardedRunIds, r.runId].slice(-30) };
  // 단계 상자 칸
  const reached: (1 | 2 | 3)[] = [];
  if (r.chest.elite || r.clear) reached.push(1);
  if (r.chest.mid || r.clear) reached.push(2);
  if (r.clear) reached.push(3);
  const opened = new Set(next.ch2.chests ?? []);
  let frags = 0;
  for (const t of reached) {
    const k = ch2ChestKey(r.stage, t);
    if (opened.has(k)) continue;
    opened.add(k);
    const c = ch2ChestReward(r.stage, t);
    gold += c.gold;
    rubies += c.rubies;
    frags += c.fragments;
  }
  next = { ...next, ch2: { ...next.ch2, chests: [...opened].sort((a, b) => a - b) } };
  // 출전 3마리 카드(클리어만)
  const cardLines: Ch2RewardLine[] = [];
  if (r.clear) {
    const n = first ? DIFFICULTY_REWARD.easy.cards.first : DIFFICULTY_REWARD.easy.cards.repeat;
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
    if (first) next = { ...next, ch2: { ...next.ch2, cleared: [...next.ch2.cleared, r.stage].sort((a, b) => a - b) } };
    const label = `챕터 2  2-${r.stage}`;
    const st = addGift(next, {
      id: `clear:ch2:easy:${r.stage}`, kind: 'stamina', amount: DIFFICULTY_REWARD.easy.stamina, title: '행동력 충전 선물',
      source: `${label} 최초 클리어`, sender: 'system', createdAt: now, expiresAt: null,
    });
    next = st.progress;
    if (st.added) lines.push({ kind: 'gift', icon: 'ui-energy', amount: DIFFICULTY_REWARD.easy.stamina, label: '행동력 선물' });
    (CH2_MILESTONE_GIFTS[r.stage] ?? []).forEach((m) => {
      const a = addGift(next, {
        id: `ch2:easy:${r.stage}:${m.kind}`, kind: m.kind, amount: m.amount, title: m.title,
        body: `${label} 클리어 축하 선물`, source: `${label} 클리어 보상`, sender: 'system', createdAt: now, expiresAt: null,
      });
      next = a.progress;
      if (a.added) lines.push({ kind: 'gift', icon: GIFT_ICON[m.kind] ?? 'ui-ticket', amount: m.amount, label: m.title });
    });
  }
  // 일일·주간 미션(챕터 1 settleRun과 같은 4가지, 기획팀 12/21): 실패해도 처치·출전은 셈, 클리어만 0
  next = addMissionProgress(next, { clears: r.clear ? 1 : 0, normalKills: r.normalKills, eliteKills: r.eliteKills, sorties: r.sec >= 30 ? 1 : 0 }, now);
  return { progress: next, paid: true, rewards: lines };
}

const GIFT_ICON: Partial<Record<GiftKind, string>> = { tickets: 'ui-ticket', runeTickets: 'ui-ticket-rune', universalFragments: 'ui-fragment', epicEssence: 'ui-essence', stamina: 'ui-energy' };
