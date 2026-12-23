import fs from 'node:fs';
import { afterAll, describe, expect, it, vi } from 'vitest';

vi.mock('phaser', () => ({ default: { BlendModes: { ADD: 1 }, Math: { Distance: { Between: () => 0 } } } }));
vi.mock('../src/ui/kit', () => ({ ribbon: () => null, text: () => null, badge: () => null, button: () => null }));
vi.mock('../src/ui/kit2', () => ({ plate: () => null }));
import { registerDict, setLang, tr, type Lang } from '../src/i18n';
import { ZH_TW } from '../src/i18n/zh-TW';
import { JA } from '../src/i18n/ja';
import { DRAGON_ORDER, DRAGONS, RARITY_LABEL } from '../src/data/dragons';
import { setBasicCard, UPGRADES, FILLERS, compareText } from '../src/data/upgrades';
import { SIGNATURES, ULT_NAMES, ultSummary, ultEffectText, sigGrowthLines } from '../src/data/signature';
import { SPECIALS } from '../src/data/specials';
import { RUNE_STAT, runeText } from '../src/data/runes';
import { PERM_TIERS } from '../src/data/permGrowth';
import { PERMANENT_UPGRADES, UPGRADE_TYPES } from '../src/data/progression';
import { EQUIPS, EQUIP_BASE, EQUIP_BONUS, EQUIP_RARITIES, EQUIP_RARITY_LABEL, EXTRA_STAT_LABEL, MYTHIC_SPECIAL, SLOTS, SLOT_LABEL, equipBonus, itemValues, type EquipRarity } from '../src/data/equipment';
import { ACHIEVEMENTS, DIFFICULTIES, DIFFICULTY_LABEL, MISSIONS } from '../src/data/economy';
import { ACTIVITY_DAILY, ACTIVITY_WEEKLY, ATTENDANCE_28, activityRewardIcon, activityRewardText } from '../src/data/activity';
import { DUNGEONS, DUNGEON_IDS, DUNGEON_MISSION, DUNGEON_ACHIEVEMENTS } from '../src/data/dungeons';
import { unlockText } from '../src/systems/Dungeon';
import { PASS_ITEM_LABEL } from '../src/data/pass';
import { C2_SOON_LABEL } from '../src/data/ch2Pass';
import { CLAIM_FAIL_TEXT, GIFT_KINDS, GIFT_LABEL } from '../src/systems/Mailbox';
import { SYN_NAME } from '../src/dev/defenseSynergy';
import { UNIQUE } from '../src/dev/defenseUnique';
import { DEFENSE_PASSIVES, EPIC_TEXT, EVO_PAIRS, LEVEL_RULES, UNIQUE1_LINE, UPS, describe as cardDescribe, type Shape } from '../src/dev/defenseLevelUp';
import { DEF_CARDS } from '../src/dev/defenseCards';
import { SEASON2_ENEMIES } from '../src/data/season2';
import { SEASON1_ENEMIES } from '../src/data/season1';
import { CH2_STAGES } from '../src/data/chapter2';
import { STAGES } from '../src/data/stages';
import { ENEMIES } from '../src/data/enemies';
import { stageRule } from '../src/data/veryHardStages';
import { ESSENCE } from '../src/data/economy';
import { buyFailText, grantLine, TRANSFER_LIMIT_TEXT } from '../src/systems/Purchases';

/**
 * 코드가 만들거나 이어 붙인 문장의 번역 전수 검사(관리자팀 12/24).
 * 소스 글자 검사(i18nSource · ch2I18n)는 코드에 적힌 글자만 본다 → "+10%"를 "10% 증가"로 바꾸거나, 이름 · 수치를 끼우거나,
 * 여러 조각을 "   " · " + " · ", "로 이어 붙인 문장은 사전에 없어도 통과했다. 여기서는 화면 코드와 같은 모양으로 실제 데이터 ·
 * 함수에서 문장을 만들어(가능한 값 조합) en · ja · zh-TW로 바꿨을 때 한글이 한 글자라도 남으면 실패한다.
 * 영역: 드래곤 특성 · 고유 강화(챕터 2 카드) · 전용 스킬 · 필살기 요약 · 시너지 · 연구소 · 장비 · 룬 · 던전 · 임무 · 패스 · 우편 · 결과 화면.
 * 결제 · 환불 · 확률 문구는 여기서 고치지 않는다(PAY_AREAS — 목록만 따로 보고).
 */
const KO = /[가-힣]/;
afterAll(() => setLang('ko'));
registerDict('zh-TW', ZH_TW);
registerDict('ja', JA);

type Corpus = Record<string, string[]>;
const SHAPES: Shape[] = ['bullet', 'returning', 'seed', 'turret', 'plant', 'pulse', 'melee'];
const N = [1, 3, 12, 150, 1000];

function corpus(): Corpus {
  const c: Corpus = {};
  const add = (area: string, ...ss: (string | undefined | null | false)[]) => {
    (c[area] ??= []);
    for (const s of ss) if (s) c[area].push(s);
  };

  // 드래곤 특성 · 전용 스킬 · 필살기 요약 · 영구 성장 · 레벨업 카드(챕터 1)
  for (const id of DRAGON_ORDER) {
    const d = DRAGONS[id];
    setBasicCard(d.basic);
    add('드래곤 특성', d.name, d.short, d.role, d.trait.text, `${d.short} 정수`, `${d.short} 조각`, `${d.short} 카드`, `${d.short} 해금`, `${d.short} 해금!`, `${d.short} 각성!`, `출격 · ${d.name}`, `출격: ${d.short}`, `${d.name} · ${d.role}`,
      `${d.short} 정수를 얻으면 해금, 그다음은 조각 10개가 돼요`, `${d.short} 조각 40 → 범용 10`, `영웅 드래곤 정수: ${d.name} 해금!`, `영웅 드래곤 정수: ${d.name} 이미 있어서 조각 +10`);
    for (const u of [...UPGRADES, ...FILLERS])
      for (let lv = 1; lv <= u.maxLevel; lv++) {
        add('레벨업 카드', u.describe(lv), compareText(u, lv));
        const st = u.stat?.(lv);
        if (st) for (const [k, v] of Object.entries(st)) add('레벨업 카드', `${k} ${v}`);
      }
    const sig = SIGNATURES[id];
    add('전용 스킬', sig.name, sig.text, sig.detail);
    for (let tier = 0; tier <= 3; tier++) for (const [k, v] of Object.entries(sigGrowthLines(id, tier))) add('전용 스킬', `${k} ${v}`);
    add('필살기 요약', ULT_NAMES[id], ultSummary(id), ultEffectText(id), `${ultSummary(id)}\n효과:${ultEffectText(id)}`);
    PERM_TIERS[id].forEach((t, i) => add('드래곤 특성', t.name, t.text, `Lv.${(i + 1) * 5}에서 열림: ${t.name}  3레벨 남음`, `✔ Lv.${(i + 1) * 5}  ${t.name}`));
    d.basic.levels.forEach((L, i) => add('드래곤 특성', `Lv.${i + 1}  ${L.text}`));
  }

  // 챕터 2 레벨업 카드(고유 강화 · 기본 공격 · 패시브) — 카드 그리는 코드와 같은 모양
  for (const u of UPS)
    for (const sh of SHAPES)
      for (let n = 1; n <= u.max; n++) {
        const base = cardDescribe(u, sh, n);
        add('고유 강화', base, u.name, u.short);
        if (u.only) add('고유 강화', `${base}\n${UNIQUE1_LINE}`, `${DRAGONS[u.only].name} ${u.name}`);
        if (EPIC_TEXT[u.id]) add('고유 강화', `${base}\n영웅: ${EPIC_TEXT[u.id]}`);
      }
  for (const uq of UNIQUE) add('고유 강화', uq.name, uq.short, uq.text);
  for (const dp of Object.values(DEFENSE_PASSIVES)) add('고유 강화', dp.name, dp.text);
  for (const u of UPGRADES.filter((x) => x.kind === 'passive' && !LEVEL_RULES.noPassives.includes(x.id)))
    for (let n = 1; n <= u.maxLevel; n++) add('고유 강화', u.describe(n).replace(/ \+(\d+%)/, ' $1 증가'));
  for (const e of EVO_PAIRS) for (const id of DRAGON_ORDER) add('고유 강화', `${DRAGONS[id].name} 진화: ${e.name}!`);
  for (const cd of DEF_CARDS) add('고유 강화', cd.name, `${cd.name} 버림`);

  // 시너지
  for (const n of Object.values(SYN_NAME)) add('시너지', n);

  // 연구소 · 룬
  for (const t of UPGRADE_TYPES) {
    const u = PERMANENT_UPGRADES[t] as unknown as { name?: string; text?: string; desc?: string; maxLevel: number };
    add('연구소', u.name, u.text, u.desc, u.name && `${u.name} Lv.61~${u.maxLevel} 심화 연구가 열렸어요\n새 구간이라 비용이 다시 낮게 시작해요`);
  }
  for (const s of SPECIALS) {
    add('룬', s.name, s.text, s.detail, RUNE_STAT[s.id].label, `${s.name} 룬`, `${s.name} 조각`);
    for (let lv = 0; lv <= 10; lv++) add('룬', runeText(s.id, lv), lv ? `${s.name} 룬 Lv.${lv}` : null);
  }

  // 장비(장비 카드 능력치 줄 · 팝업 줄 — EquipScene.statParts · 신화 줄과 같은 모양)
  for (const e of EQUIPS)
    for (const r of EQUIP_RARITIES as EquipRarity[])
      for (const lv of [1, 10]) {
        const slot = e.slot;
        const B = EQUIP_BASE[slot];
        const v = itemValues(e.id, r, lv);
        const bonus = equipBonus(slot, r);
        const extra = bonus > 0 ? `   ${EQUIP_BONUS[slot].name} ${bonus}${EQUIP_BONUS[slot].unit}` : '';
        const sp = v.extra ? `   ${EXTRA_STAT_LABEL[v.extra.stat]} +${v.extra.value}%` : '';
        const first = `${B.a} +${v.a}${B.unitA}`;
        const rest = `${B.b ? `   ${B.b} ${v.b}${B.unitB}` : ''}${sp}${extra}`;
        const myth = r === 'mythic' ? `   ✦ ${MYTHIC_SPECIAL[slot].name}: ${MYTHIC_SPECIAL[slot].text}` : '';
        add('장비', (e as unknown as { name?: string }).name, first, rest.trim(), (rest.trim().replace(/ {3}/g, '   ') + myth).trim(), bonus > 0 ? EQUIP_BONUS[slot].text(bonus) : null, `${EQUIP_RARITY_LABEL[r]}`);
      }
  for (const s of SLOTS) add('장비', SLOT_LABEL[s], `${SLOT_LABEL[s]}  장착 중`, ...N.map((n) => `${SLOT_LABEL[s]} ${n}개`), `${SLOT_LABEL[s]} 1개 확정 · 영웅 10% · 전설 2%\nC 등급·실패면 일반 1개`);
  for (const r of Object.values(RARITY_LABEL)) add('장비', `☑ ${r}`, `☐ ${r}`);

  // 던전
  for (const id of DUNGEON_IDS) {
    const d = DUNGEONS[id] as unknown as Record<string, unknown>;
    for (const v of Object.values(d)) if (typeof v === 'string') add('던전', v);
    add('던전', unlockText(id));
  }
  add('던전', DUNGEON_MISSION.text);
  for (const a of DUNGEON_ACHIEVEMENTS as unknown as { text?: string; name?: string }[]) add('던전', a.text, a.name);

  // 임무(일일 · 주간 · 월간 · 이벤트 제목 + 보상 줄 — MissionScene과 같은 모양) · 업적 · 활동 · 출석
  const PERIOD = { daily: '일일', weekly: '주간', monthly: '월간', event: '이벤트' } as const;
  for (const m of [...MISSIONS, { ...DUNGEON_MISSION, period: 'weekly' as const, reward: DUNGEON_MISSION.reward }]) {
    const mm = m as unknown as { text: string; period: keyof typeof PERIOD; reward: { gold?: number; rubies?: number; pickCards?: number; randomFragments?: number; stamina?: number } };
    add('임무', mm.text, `[${PERIOD[mm.period]}] ${mm.text}`);
    const rw = mm.reward;
    add('임무', [rw.gold && `${rw.gold}G`, rw.rubies && `루비 ${rw.rubies}`, rw.pickCards && `랜덤 카드 ${rw.pickCards}장`, rw.randomFragments && `랜덤 조각 ${rw.randomFragments}개`, rw.stamina && `행동력 ${rw.stamina}`].filter(Boolean).join(' + '));
  }
  for (const a of ACHIEVEMENTS as unknown as { text?: string; name?: string }[]) add('임무', a.text, a.name);
  for (const r of [...ACTIVITY_DAILY.map((t) => t.reward), ...ACTIVITY_WEEKLY.map((t) => t.reward), ...ATTENDANCE_28]) {
    add('임무', activityRewardText(r));
    const ic = activityRewardIcon(r);
    add('임무', ic.amount, ic.amount.replace(/([가-힣])(\d)/, '$1 $2'));
  }
  for (const d of DIFFICULTIES) add('임무', ...N.map((n) => `${DIFFICULTY_LABEL[d]} 단계 상자 ${n}개`));

  // 패스
  for (const [k, l] of Object.entries(PASS_ITEM_LABEL)) add('패스', l, l.replace(' 개봉권', '권'), k === 'redFrag' ? null : null);
  for (const l of Object.values(C2_SOON_LABEL)) add('패스', l);
  for (const id of DRAGON_ORDER) add('패스', `20레벨까지 하면 ${DRAGONS[id].short} 무료 해금`, `고른 영웅: ${DRAGONS[id].short} (변경 불가)`, `${DRAGONS[id].short} 선택 완료 — 이제 바꿀 수 없어요`, `${DRAGONS[id].short} 선택 완료 (구매 전에는 바꿀 수 있어요)`);

  // 우편(선물함)
  for (const k of GIFT_KINDS) {
    const g = GIFT_LABEL[k];
    add('우편', g.name, ...N.map((n) => `${g.name} ${n.toLocaleString()}${g.unit} 획득`));
    for (const f of Object.values(CLAIM_FAIL_TEXT)) add('우편', `${g.name} ${3}${g.unit} — ${f}`, f);
  }

  // 결과 화면(챕터 1 결과 · 챕터 2 배너 — GameScene.showResult · defense.ts와 같은 모양)
  for (const d of DIFFICULTIES)
    for (const mult of ['단계 ×1.4', '']) {
      const notes = [mult, `${DIFFICULTY_LABEL[d]} ×1.25`, '실패 50%'].filter(Boolean);
      add('결과 화면', `총 획득(${notes.join('  ')})`, `총 획득(${[mult, '30초 전 포기 0%'].filter(Boolean).join('  ')})`);
    }
  add('결과 화면', `엘리트 ${['21초', '흡수'].join('  ')}`, `엘리트 ${['흡수', '—'].join('  ')}`, `보스 64초`, '기본 + 생존 보상', '처치 골드', '엘리트, 보스, 클리어', '보물 더미, 용의 보물', `보유 ${(12345).toLocaleString()}G`);
  for (const e of [...Object.values(SEASON1_ENEMIES), ...Object.values(SEASON2_ENEMIES)]) add('결과 화면', e.name, `${e.name} 분노!`, `${e.name} — 보스 2페이즈!`, `${e.name} — 최종 페이즈!`);
  for (const st of CH2_STAGES) {
    const label = (st as unknown as { label: string }).label;
    add('결과 화면', label, `어려움 ${label}`, `${label} · 웨이브 3/15 · Lv.12 · 처치 150`, `← ${label}`);
  }

  // 전투 중 알림(배너 · 토스트 · HUD — GameScene · StageDirector · defense*.ts와 같은 모양, 관리자팀 12/24 범위 추가)
  for (const st of STAGES) {
    add('전투 알림', `${st.id}단계 — ${st.name}`, ...DIFFICULTIES.filter((d) => d !== 'easy').map((d) => `${st.id}단계 — ${st.name} (${DIFFICULTY_LABEL[d]})`));
    const h = stageRule('hard', st.id), vh = stageRule('extreme', st.id);
    if (h) add('전투 알림', `어려움 ${st.id}단계 — ${h.title}`);
    if (vh) add('전투 알림', `매우 어려움 ${st.id}단계 — ${vh.title}`);
  }
  for (const e of Object.values(ENEMIES)) {
    const n = e.name;
    add('전투 알림', `${n} — 보스 2페이즈!`, `${n} — 최종 페이즈!`, `${n} — 최종 광폭화!`, `${n} — 분노! 공격이 빨라진다`, `${n} — 광폭화!`, `${n} — 대지 진동! 가까이 붙어 피하세요`,
      `${n} 분노!`, `${n} 처치!`, `${n} 둘 다 처치!`, `◀${n}`, `${n} 분노▶`, `${n}`, `${n} — 격노!`, `${n} — 분노`);
  }
  add('전투 알림', '보스 처치!', `잔존 엘리트: ${['HP +10%', '피해 +10%'].join(' · ')}`, '잔존 엘리트: HP +10%', `처치 ${150}`, `수호막 ${3}초`, `${45}초`, `최후의 비늘! ${1.5}초 보호`, `${2}/3 골랐어요`);
  for (let i = 1; i <= 15; i++) add('전투 알림', `웨이브 ${i} 돌파!`, `웨이브 ${i}/15  중간 보스 생존`, `웨이브 ${i}/15  ${12}초`, `웨이브 ${i}/15`);
  for (const id of DRAGON_ORDER) add('전투 알림', `${DRAGONS[id].short} 각성!`);
  for (const d of Object.values(DEF_CARDS)) add('전투 알림', `${(d as { name: string }).name} 버림`);

  // 업데이트 안내 창(ui/updatePrompt.ts — 시작 화면 · 로비 공용, 불러오기 줄)
  add('업데이트 안내', '계속하려면 Google Play에서 업데이트해 주세요', '업데이트 확인 중…', `게임 정보 불러오는 중… ${42}%`, '업데이트가 필요해요', '새 버전이 나왔어요', `지금 버전 v${'1.0.5'} → 새 버전 v${'1.1.0'}`,
    '계속하려면 App Store에서 업데이트해 주세요', '새로운 드래곤과 기능이 기다리고 있어요', '업데이트하기', '나중에');

  // 상점 · 선물함 오류 · 안내 토스트(Purchases.buyFailText · grantLine, ShopScene · rubyShop · staminaShop · GiftScene)
  const reasons = ['unavailable', 'preparing', 'connect', 'update', 'limit', 'owned', 'closed', 'tier', 'price', 'pending', 'undelivered', 'offline', 'failed', 'product'] as const;
  for (const r of reasons) add('상점 · 선물함 오류', buyFailText(r));
  add('상점 · 선물함 오류', '지금은 결제할 수 없어요. 잠시 뒤 다시 시도해 주세요', '결제를 준비하고 있어요. 잠시 뒤 다시 눌러 주세요', '연결이 안 됐어요. 다시 연결하고 있어요',
    '토스 앱을 최신 버전으로 업데이트하면 살 수 있어요', '지금은 결제할 수 없어요', TRANSFER_LIMIT_TEXT, '복원 완료', '복원할 결제가 없어요');
  const grants = [{ rubies: 550 }, { rubies: 1200, gold: 20000 }, { gold: 20000, dragonTickets: 3 }, { equipTickets: 2, runeTickets: 5 }, { skinKeys: 1 }, { rubies: 300, gold: 5000, dragonTickets: 1, equipTickets: 1, runeTickets: 1, skinKeys: 1 }];
  for (const g of grants) {
    const line = grantLine(g as Parameters<typeof grantLine>[0]);
    add('상점 · 선물함 오류', line, `복원 완료  ${line}`, `복원 완료 · ${line}`);
  }
  const E = ESSENCE.essenceToFragments;
  add('상점 · 선물함 오류', `정수 1개는 조각으로 일반 ${E.common}개, 희귀 ${E.rare}개, 영웅 ${E.epic}개, 전설 ${E.legendary}개`, `무료 개봉권 ${3}장`, `행동력 +${5}`, `행동력 +${40}`);
  for (const k of GIFT_KINDS) {
    const g = GIFT_LABEL[k];
    const tag = g.icon ? `${g.icon} ` : '';
    for (const f of Object.values(CLAIM_FAIL_TEXT)) {
      const kept = `${tag}${3}${g.unit} — ${f}`;
      add('상점 · 선물함 오류', kept, `남겨 둔 선물 ${2}개: ${kept}`);
    }
  }
  for (const id of DRAGON_ORDER) add('상점 · 선물함 오류', `영웅 드래곤 정수: ${DRAGONS[id].name} 해금!`, `영웅 드래곤 정수: ${DRAGONS[id].name} 이미 있어서 조각 +${50}`);

  for (const k of Object.keys(c)) c[k] = [...new Set(c[k])];
  return c;
}

const LANGS: Lang[] = ['en', 'ja', 'zh-TW'];
describe('코드가 만든 문장: 3개 언어에서 한글이 남지 않음', () => {
  const c = corpus();
  for (const lang of LANGS)
    it(lang, () => {
      setLang(lang);
      const left: string[] = [];
      for (const [area, ss] of Object.entries(c)) for (const s of ss) {
        const o = tr(s);
        if (KO.test(o)) left.push(`[${area}] ${s} => ${o}`);
      }
      // 남은 문장 목록을 파일로(사전 채울 때): I18N_DUMP=<폴더> npx vitest run tests/i18nRuntime.test.ts
      if (process.env.I18N_DUMP) fs.writeFileSync(`${process.env.I18N_DUMP}/left-${lang}.txt`, left.join('\n'));
      expect(left).toEqual([]);
    }, 120_000);
  it('영역마다 문장이 실제로 만들어짐(빈 영역 없음)', () => {
    for (const a of ['드래곤 특성', '고유 강화', '전용 스킬', '필살기 요약', '시너지', '연구소', '장비', '룬', '던전', '임무', '패스', '우편', '결과 화면', '전투 알림', '업데이트 안내', '상점 · 선물함 오류']) expect(c[a]?.length ?? 0, a).toBeGreaterThan(0);
  });
});
