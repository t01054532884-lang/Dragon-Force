import Phaser from 'phaser';
import { DRAGON_ORDER, DRAGONS } from '../data/dragons';
import {
  ACHIEVEMENTS, DIFFICULTIES, DIFFICULTY_RELEASED, DIFFICULTY_LABEL, STAGE_COUNT, maxStage, type MissionDef, type RewardBundle,
} from '../data/economy';
import { clearedS1, achievementProgress, activeMissions, claimableMissions, claimableStageBoxes, missionClaimed, missionProgress, progressPct, Progress, type PlayerProgress } from '../systems/Progress';
import { bundleItem, bundleItems, rewardPopup, type RewardItem } from '../ui/celebrate';
import { ACTIVITY_DAILY, ACTIVITY_DAILY_MAX, ACTIVITY_WEEKLY, ACTIVITY_WEEKLY_MAX, ATTENDANCE_28, activityRewardIcon, activityRewardText, type ActivityReward, type ActivityTier } from '../data/activity';
import { activityClaimed, activityPoints, attendanceState, claimableActivity } from '../systems/Activity';
import { RUNES } from '../data/runes';
import type { DragonId } from '../data/dragons';
import { progressBar } from '../ui/kit';
import { playSfx } from '../systems/Sfx';
import { FONT, gameNow } from '../ui/widgets';
import { preloadArt, preloadKeys } from '../ui/art';
import { badge, button, glyph, text, type KitButton } from '../ui/kit';
import { plate, tabs } from '../ui/kit2';
import { matPlate } from '../ui/material';
import { CONTENT, popWord, screenFrame, toast, type ScreenFrame } from '../ui/screen';
import { offY } from '../ui/layout';
import { COLOR, TYPE } from '../ui/theme';

const PERIOD_LABEL = { daily: '일일', weekly: '주간', monthly: '월간', event: '이벤트' } as const;
const bundleText = (b: RewardBundle) =>
  b.gold ? `${b.gold.toLocaleString()}G` : b.rubies ? `루비 ${b.rubies.toLocaleString()}` : b.fragments ? `${DRAGONS[b.fragments.dragonId].short} 조각 ${b.fragments.count}` : '';
const missionReward = (m: MissionDef) =>
  [m.reward.gold && `${m.reward.gold}G`, m.reward.rubies && `루비 ${m.reward.rubies}`, m.reward.pickCards && `랜덤 카드 ${m.reward.pickCards}장`, m.reward.randomFragments && `랜덤 조각 ${m.reward.randomFragments}개`, m.reward.stamina && `행동력 ${m.reward.stamina}`]
    .filter(Boolean)
    .join(' + ');

/**
 * 보상: 난이도 진행도 상자(25·50·100%, 계정당 1회, 직접 눌러 수령) + 일일·주간·월간 미션(KST 자정 초기화) — 6단계 v1.2 4·5장.
 * 8단계 v2.0 C: 공통 머리줄·리본·하단 탭, 시안 형식 판·탭·버튼. 규칙은 그대로.
 */
export class MissionScene extends Phaser.Scene {
  private tab: Tab = 'progress';
  private layer: Phaser.GameObjects.GameObject[] = [];
  /** 탭을 다시 그릴 때 떼어 낼 장면 입력 처리기(업적 스크롤) */
  private offs: (() => void)[] = [];
  private frame!: ScreenFrame;

  constructor() {
    super('missions');
  }

  onPlatformBack(): boolean {
    this.scene.start('lobby');
    return true;
  }

  /** 로비 출석 팝업에서 "받기"로 들어오면 출석 탭을 열고 바로 받기(카드 고르기가 필요한 날은 여기서 고름) */
  private autoClaim = false;

  /**
   * 로비 바로가기로 들어오면 그 화면만(제작자 요청 2026-11-22: 출석은 출석만, 업적은 업적만, 진행도는 진행도만,
   * 미션은 일일·주간·월간만). 없으면 예전처럼 탭 5개.
   */
  private only: Only | null = null;

  init(data: { tab?: Tab; claim?: boolean; only?: Only }): void {
    this.only = data?.only ?? null;
    if (data?.tab) this.tab = data.tab;
    if (this.only === 'mission' && this.tab !== 'missions') this.tab = 'daily';
    else if (this.only && this.only !== 'mission') this.tab = this.only;
    this.autoClaim = !!data?.claim;
  }

  preload(): void {
    preloadArt(this);
    if (this.tab === 'attendance') preloadKeys(this, ATT_ART); // 도장판 그림은 출석 화면에서만(LAZY_ART)
  }

  create(): void {
    this.layer = [];
    this.frame = screenFrame(this, { title: this.only ? ONLY_TITLE[this.only] : '보상', nav: '', bg: this.only === 'attendance' ? 'scrbg-attendance' : this.only === 'achievements' ? 'scrbg-achievements' : 'scrbg-missions' });
    this.input.keyboard?.on('keydown-ESC', () => this.scene.start('lobby'));
    // 화면을 나가면 도장판 그림을 내린다(메뉴 메모리)
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => ATT_ART.forEach((k) => this.textures.exists(k) && this.textures.remove(k)));
    this.refresh();
    if (this.autoClaim && this.tab === 'attendance' && !attendanceState(Progress.load(), gameNow()).claimedToday) this.time.delayedCall(250, () => this.claimAttendance());
  }

  private keep(b: KitButton): KitButton {
    this.layer.push(b.root);
    return b;
  }

  private A<T extends Phaser.GameObjects.GameObject>(o: T): T {
    this.layer.push(o);
    return o;
  }

  private refresh(): void {
    this.layer.forEach((o) => o.destroy());
    this.layer = [];
    this.offs.forEach((fn) => fn());
    this.offs = [];
    const p = Progress.load();
    this.frame.refresh();
    const now = gameNow();
    // 출석은 로비의 출석 버튼으로 따로(2026-11-22) → 전체 보상 탭에서는 뺌
    const keys: Tab[] = ['progress', 'daily', 'missions', 'achievements'];
    const ready = claimableMissions(p, now);
    const nDaily = ready.filter((m) => m.period === 'daily').length + claimableActivity(p, now);
    const nMission = ready.filter((m) => m.period !== 'daily').length;
    const att = attendanceState(p, now);
    if (this.only === 'mission') {
      const mk: Tab[] = ['daily', 'missions'];
      this.A(tabs(this, 262, [`일일${nDaily ? ` (${nDaily})` : ''}`, `주간·월간${nMission ? ` (${nMission})` : ''}`], mk.indexOf(this.tab), (i) => {
        if (mk[i] === this.tab) return;
        this.tab = mk[i];
        this.refresh();
      }));
    } else if (!this.only) this.A(tabs(this, 262, ['진행도', `일일${nDaily ? ` (${nDaily})` : ''}`, `미션${nMission ? ` (${nMission})` : ''}`, '업적'], keys.indexOf(this.tab), (i) => {
      if (keys[i] === this.tab) return;
      this.tab = keys[i];
      this.refresh();
    }));
    if (this.tab === 'progress') this.drawProgress(p);
    else if (this.tab === 'daily') this.drawDaily(p);
    else if (this.tab === 'missions') this.drawMissions(p);
    else if (this.tab === 'attendance') this.drawAttendance(p);
    else this.drawAchievements(p);
  }

  private drawProgress(p: PlayerProgress): void {
    // 출시한 난이도만(기획자 요청 1). 미출시 난이도 진행 데이터는 저장에 그대로 남는다
    DIFFICULTIES.filter((d) => DIFFICULTY_RELEASED[d]).forEach((d, i) => {
      const y = 450 + i * 256;
      const dp = p.difficulty[d];
      const released = DIFFICULTY_RELEASED[d];
      const open = released && dp.unlocked.length > 0;
      const pct = progressPct(p, d);
      this.A(matPlate(this, 360, y, 664, 236, 'wood', { gold: open, dim: !open })); // 1.1.0 나무 재질
      // 1.1.0 문구(기획팀 12/10): '어려움 — 잠김' → '어려움' + 자물쇠 아이콘
      const title = this.A(this.add.text(40, y - 105, DIFFICULTY_LABEL[d], { fontFamily: FONT, fontSize: '28px', fontStyle: 'bold', color: open ? '#ffffff' : '#6f7a8c' }));
      if (!open && this.textures.exists('ic-lock')) this.A(this.add.image(40 + title.width + 22, y - 88, 'ic-lock').setDisplaySize(32, 32));
      this.A(this.add.text(680, y - 100, `${clearedS1(p, d)}/${STAGE_COUNT}${maxStage(d) > STAGE_COUNT && clearedS1(p, d) >= STAGE_COUNT ? `, 천공 균열 ${dp.cleared.filter((n) => n > STAGE_COUNT && n <= 30).length}/10${dp.cleared.includes(30) ? `, 태엽 성채 ${dp.cleared.filter((n) => n > 30 && n <= 35).length}/5` : ''}${dp.cleared.includes(35) ? `, 봉인의 심연 ${dp.cleared.filter((n) => n > 35).length}/${maxStage(d) - 35}` : ''}` : ''}`, { fontFamily: FONT, fontSize: '22px', color: '#ffd34d' }).setOrigin(1, 0));
      this.A(progressBar(this, 360, y - 50, 636, 18, pct / 100, 0xffd34d).root); // 1.1.0 그림 막대
      if (!open) {
        const prev = d === 'hard' ? '쉬움' : '어려움';
        this.A(this.add.text(360, y - 22, released ? `${prev} ${STAGE_COUNT}단계를 모두 클리어하면 열립니다` : '다음 업데이트에서 열립니다', { fontFamily: FONT, fontSize: '18px', color: '#8a93a6' }).setOrigin(0.5));
      }
      // 단계 상자(2026-11-23): 단계마다 1개. 받을 수 있는 개수와 모두 받기(보상은 받기 전 비공개)
      const ready = claimableStageBoxes(p, d).length;
      this.A(this.add.text(40, y + 6, `받은 상자 ${(dp.chests ?? []).length}/${maxStage(d) * 3}\n단계를 처음 깰 때마다 상자 1개\n5단계마다 특별 상자`, {
        fontFamily: FONT, fontSize: '19px', color: ready ? '#7ee2a8' : '#b9c2da', lineSpacing: 6,
      }));
      const b = this.keep(button(this, 560, y + 62, 220, 76, ready ? `상자 ${ready}개 받기` : '받을 상자가 없어요', () => this.claimBox(d), { kind: 'growth', size: 20 }));
      b.setEnabled(open && ready > 0);
    });
  }

  private claimBox(d: (typeof DIFFICULTIES)[number]): void {
    const r = Progress.claimAllStageBoxes(d);
    if (!r.ok) toast(this, '받을 상자가 없어요', COLOR.danger);
    if (r.ok) rewardPopup(this, `${DIFFICULTY_LABEL[d]} 단계 상자 ${r.count}개`, bundleItems(r.reward));
    this.refresh();
  }

  /**
   * 미션(2026-11-21 기획서 9장): 받을 수 있는 것 → 진행 중 → 받은 것 순서. 진행 막대, 진행 중이면 "이동"(로비 전투),
   * 완료면 "받기", 받은 것은 체크. 위의 "모두 받기"는 골드·루비 미션을 한 번에(선택 보상은 하나씩 고름).
   */
  private drawMissions(p: PlayerProgress): void {
    this.drawMissionRows(p, (m) => m.period !== 'daily', 330, 426, 112, 102);
  }

  /** 미션 줄 목록(일일 탭·미션 탭이 같이 씀). headY = 안내·모두 받기 줄, y0 = 첫 줄, gap = 줄 간격, h = 줄 높이 */
  private drawMissionRows(p: PlayerProgress, pick: (m: MissionDef) => boolean, headY: number, y0: number, gap: number, h: number): void {
    const now = gameNow();
    const list = activeMissions(now).filter(pick).map((m) => {
      const prog = Math.min(m.goal, missionProgress(p, m, now));
      const claimed = missionClaimed(p, m, now);
      return { m, prog, claimed, done: prog >= m.goal };
    });
    const rank = (x: { claimed: boolean; done: boolean }) => (x.claimed ? 2 : x.done ? 0 : 1);
    list.sort((a, b) => rank(a) - rank(b));
    const ready = list.filter((x) => x.done && !x.claimed).length;
    this.A(text(this, 40, headY, ready ? `받을 수 있는 보상 ${ready}개` : '진행 중인 미션을 완료해 보세요', TYPE.caption, ready ? COLOR.gold : COLOR.textSub, true, true).setOrigin(0, 0.5));
    const all = this.keep(button(this, 572, headY, 240, 62, `모두 받기${ready ? ` (${ready})` : ''}`, () => this.claimAll(), { kind: 'cta', size: TYPE.caption }));
    // 받을 미션이 있을 때만(카드도 무작위라 같이 받음, 2026-11-25)
    all.setEnabled(list.some((x) => x.done && !x.claimed));
    // 줄 구성(v1.2 UI 참고 반영): 왼쪽 보상 칸(그림 + 수량) · 가운데 미션 이름 + 진행 막대 · 오른쪽 이동/받기
    list.forEach(({ m, prog, claimed, done }, i) => {
      const y = y0 + i * gap;
      this.A(matPlate(this, 360, y, 664, h, 'wood', { gold: done && !claimed, dim: claimed }));
      this.rewardBox(84, y, missionIcon(m), claimed);
      const title = text(this, 140, y - 24, `[${PERIOD_LABEL[m.period]}] ${m.text}`, 19, claimed ? COLOR.textDim : COLOR.text, true, true).setOrigin(0, 0.5);
      // 이름이 길면(일본어·영어, 한국어 "연구소, 드래곤, 룬, 장비 중…"도) 오른쪽 이동 버튼(왼쪽 끝 558)에 닿지 않게 줄인다(2026-12-21)
      if (title.width > 410) title.setScale(410 / title.width);
      this.A(title);
      this.A(progressBar(this, 330, y + 18, 380, 18, prog / m.goal, claimed ? 0x4a5577 : done ? COLOR.ok : COLOR.violet, `${prog.toLocaleString()} / ${m.goal.toLocaleString()}`).root);
      const label = claimed ? '✔' : done ? '받기' : '이동';
      const b = this.keep(button(this, 616, y, 116, 64, label, () => (done ? this.claimMission(m) : this.scene.start('lobby')), {
        kind: claimed ? 'secondary' : done ? 'growth' : 'cta', size: TYPE.caption,
      }));
      b.setEnabled(!claimed);
    });
  }

  private claimMission(m: MissionDef): void {
    const r = Progress.claimMission(m.id, gameNow());
    if (r.ok) {
      const items = missionItems(m);
      // 카드: 보유 드래곤 중 무작위(2026-11-25) — 어떤 드래곤 카드인지 보여 준다
      if (r.cardDragon) items.unshift({ portrait: r.cardDragon, label: `${DRAGONS[r.cardDragon].short} 카드`, amount: `+${m.reward.pickCards}`, grade: gradeOf(r.cardDragon) });
      // 랜덤 조각: 어떤 드래곤 조각이 나왔는지(등급 색 테두리)
      if (r.fragmentDragon) items.unshift({ portrait: r.fragmentDragon, label: `${DRAGONS[r.fragmentDragon].short} 조각`, amount: `+${m.reward.randomFragments}`, grade: gradeOf(r.fragmentDragon) });
      rewardPopup(this, '미션 보상', items);
    }
    this.refresh();
  }

  private claimAll(): void {
    const r = Progress.claimAllMissions(gameNow());
    if (!r.ok) {
      toast(this, '받을 수 있는 미션이 없어요', COLOR.danger);
      return;
    }
    // 같은 보상끼리 합쳐 한 화면에(매번 팝업 X)
    const sum = { gold: 0, rubies: 0 };
    for (const m of r.got) {
      sum.gold += m.reward.gold ?? 0;
      sum.rubies += m.reward.rubies ?? 0;
    }
    const items: RewardItem[] = [];
    if (sum.gold) items.push({ image: 'ui-gold', emoji: '🪙', label: '골드', amount: `+${sum.gold.toLocaleString()}` });
    if (sum.rubies) items.push({ image: 'ui-ruby', emoji: '💎', label: '루비', amount: `+${sum.rubies.toLocaleString()}`, grade: 'rare' });
    for (const c of r.cards) items.push({ portrait: c.dragonId, label: `${DRAGONS[c.dragonId].short} 카드`, amount: `+${c.count}`, grade: gradeOf(c.dragonId) });
    for (const f of r.fragments) items.push({ portrait: f.dragonId, label: `${DRAGONS[f.dragonId].short} 조각`, amount: `+${f.count}`, grade: gradeOf(f.dragonId) });
    rewardPopup(this, `미션 ${r.got.length}개 보상`, items);
    this.refresh();
  }

  /**
   * 업적(2026-11-21 기획서 11장): 카테고리별, 진행률 막대, 가까운 것부터. 업적 루비는 전투가 끝날 때 자동으로 들어온다(기존 규칙).
   * 1,000·10,000마리 목표는 그대로(제작자 확정).
   */
  private drawAchievements(p: PlayerProgress): void {
    const prog = achievementProgress(p);
    const cats: { title: string; ids: string[] }[] = [
      { title: '전투', ids: ['first-run', 'first-elite', 'kills-1000', 'kills-10000', 'rift-easy', 'clock-easy', 'abyss-easy', 'part1-clear'] },
      { title: '수집', ids: ['collector-3'] },
    ];
    const doneN = prog.filter((a) => a.done).length;
    const start = this.layer.length;
    this.A(text(this, 40, 330, `달성 ${doneN} / ${prog.length}`, TYPE.tiny, COLOR.textSub, true).setOrigin(0, 0.5));
    let y = 392;
    for (const c of cats) {
      // 분류 제목이 첫 줄 판에 묻히지 않게(2026-11-23 제보): 제목 아래 여백을 넉넉히 + 밑줄
      this.A(text(this, 40, y, c.title, TYPE.body, 0xe1bee7, true, true).setOrigin(0, 0.5));
      this.A(this.add.rectangle(40, y + 22, 640, 3, 0xe1bee7, 0.35).setOrigin(0, 0.5));
      y += 80;
      const rows = c.ids.map((id) => ({ a: ACHIEVEMENTS.find((x) => x.id === id)!, pr: prog.find((x) => x.id === id)! }));
      rows.sort((r1, r2) => Number(r1.pr.done) - Number(r2.pr.done) || r2.pr.cur / r2.pr.goal - r1.pr.cur / r1.pr.goal);
      for (const { a, pr } of rows) {
        this.A(matPlate(this, 360, y, 664, 96, 'wood', { dim: pr.done }));
        // 업적 메달(2026-11-26 Higgsfield): 어려울수록 동 → 은 → 금 → 다이아. 못 이룬 업적은 흐리게. 보상 루비는 제목 오른쪽
        const medal = `medal-${ACH_MEDAL[a.id] ?? 'bronze'}`;
        if (this.textures.exists(medal)) this.A(this.add.image(84, y, medal).setDisplaySize(78, 78).setAlpha(pr.done ? 1 : 0.55));
        else this.rewardBox(84, y, { image: 'ui-ruby', emoji: '💎', amount: `${a.rubies}` }, pr.done);
        this.A(text(this, 140, y - 22, a.text, 19, pr.done ? COLOR.ok : COLOR.text, true, true).setOrigin(0, 0.5));
        if (this.textures.exists(medal)) {
          this.A(this.add.image(500, y - 22, 'ui-ruby').setDisplaySize(26, 26).setAlpha(pr.done ? 0.5 : 1));
          this.A(text(this, 518, y - 22, `${a.rubies}`, 18, pr.done ? COLOR.textDim : COLOR.gold, true, true).setOrigin(0, 0.5));
        }
        this.A(progressBar(this, 330, y + 18, 380, 16, pr.cur / pr.goal, pr.done ? COLOR.ok : COLOR.violet, `${pr.cur.toLocaleString()} / ${pr.goal.toLocaleString()}`).root);
        // 업적 루비는 달성한 판이 끝날 때 자동 지급(기존 규칙) → 달성하면 체크, 아직이면 이동
        const b = this.keep(button(this, 616, y, 116, 60, pr.done ? '✔' : '이동', () => this.scene.start('lobby'), { kind: pr.done ? 'secondary' : 'cta', size: TYPE.caption }));
        b.setEnabled(!pr.done);
        y += 106;
      }
      y += 30;
    }
    this.scrollAchievements(start + 1, y);
  }

  /**
   * 업적 스크롤(1.0.10 제보: 업적 탭이 안 내려감 — 7줄이 하단 탭 밑까지 그려지는데 스크롤이 없었음).
   * '달성 n / m' 아래부터 하단 탭 위까지만 보이게 가림막, 화면 어디서든 끌기·휠. 끌었으면 그 손가락 떼기로 '이동'이 눌리지 않음.
   */
  private scrollAchievements(from: number, bottom: number): void {
    const items = this.layer.slice(from);
    const box = this.A(this.add.container(0, 0));
    box.add(items);
    const top = 352;
    const viewBottom = CONTENT.bottom + offY(this);
    const maskG = this.make.graphics({}, false).fillStyle(0xffffff).fillRect(0, top, 720, viewBottom - top);
    box.enableFilters();
    box.filters?.external.addMask(maskG, false, this.cameras.main);
    box.once('destroy', () => maskG.destroy());
    const minY = Math.min(0, viewBottom - bottom);
    if (minY === 0) return;
    const clamp = (v: number) => Phaser.Math.Clamp(v, minY, 0);
    let down = false;
    let dragged = false;
    let startY = 0;
    let startBox = 0;
    const guard = (o: Phaser.GameObjects.GameObject) => {
      if (o.input) {
        const fns = o.listeners('pointerup') as ((...a: unknown[]) => void)[];
        o.removeAllListeners('pointerup');
        for (const fn of fns) o.on('pointerup', (...a: unknown[]) => (dragged ? undefined : fn(...a)));
      }
      if (o instanceof Phaser.GameObjects.Container) o.list.forEach(guard);
    };
    items.forEach(guard);
    const onDown = (pt: Phaser.Input.Pointer) => { down = true; dragged = false; startY = pt.y; startBox = box.y; };
    const onMove = (pt: Phaser.Input.Pointer) => {
      if (!down || !pt.isDown) return;
      if (Math.abs(pt.y - startY) > 12) dragged = true;
      if (dragged) box.y = clamp(startBox + (pt.y - startY));
    };
    const onUp = () => { down = false; this.time.delayedCall(0, () => (dragged = false)); };
    const onWheel = (_p: unknown, _o: unknown, _dx: number, dy: number) => { box.y = clamp(box.y - dy); };
    this.input.on('pointerdown', onDown);
    this.input.on('pointermove', onMove);
    this.input.on('pointerup', onUp);
    this.input.on('wheel', onWheel);
    this.offs.push(() => { this.input.off('pointerdown', onDown); this.input.off('pointermove', onMove); this.input.off('pointerup', onUp); this.input.off('wheel', onWheel); });
  }

  /**
   * 일일 탭(상시 활동 점수, 2026-11-21): 위 = 오늘 활동 점수 막대 + 상자 5개, 이번 주 막대 + 상자 5개, 아래 = 일일 미션 5개.
   * 일일 미션 하나를 받을 때마다 활동 점수 20(하루 100, 주 700).
   */
  private drawDaily(p: PlayerProgress): void {
    const now = gameNow();
    const pts = activityPoints(p, now);
    this.activityBar(p, 'daily', 380, pts.daily, ACTIVITY_DAILY_MAX, ACTIVITY_DAILY, `오늘 활동 점수 ${pts.daily} / ${ACTIVITY_DAILY_MAX}`);
    this.activityBar(p, 'weekly', 540, pts.weekly, ACTIVITY_WEEKLY_MAX, ACTIVITY_WEEKLY, `이번 주 활동 점수 ${pts.weekly} / ${ACTIVITY_WEEKLY_MAX}`);
    this.drawMissionRows(p, (m) => m.period === 'daily', 654, 730, 94, 86);
  }

  /** 활동 막대: 제목 · 점수 막대 · 그 위 상자 버튼(받을 수 있으면 초록, 받았으면 체크) */
  private activityBar(p: PlayerProgress, kind: 'daily' | 'weekly', y: number, pts: number, max: number, tiers: ActivityTier[], title: string): void {
    const now = gameNow();
    this.A(matPlate(this, 360, y, 664, 150, 'wood'));
    this.A(text(this, 44, y - 52, title, TYPE.caption, COLOR.gold, true, true).setOrigin(0, 0.5));
    const x0 = 64;
    const w = 576;
    // 상자는 고르게 놓고, 막대는 상자 사이를 점수에 맞춰 채움(주간 600·700처럼 가까운 단계도 겹치지 않게)
    const n = tiers.length;
    let fill = 0;
    tiers.forEach((t, i) => {
      const prev = i ? tiers[i - 1].at : 0;
      fill += Math.max(0, Math.min(1, (pts - prev) / (t.at - prev))) / n;
    });
    this.A(progressBar(this, x0 + w / 2, y + 52, w, 14, Math.min(1, fill), COLOR.ok).root);
    for (const [i, t] of tiers.entries()) {
      const x = x0 + (w * (i + 1)) / n - 56;
      const claimed = activityClaimed(p, kind, t.at, now);
      const ready = pts >= t.at && !claimed;
      const ic = activityRewardIcon(t.reward);
      const b = this.keep(button(this, x, y, 100, 62, claimed ? '✔' : ic.amount, () => this.claimTier(kind, t), {
        kind: ready ? 'growth' : 'secondary', icon: claimed || !this.textures.exists(ic.image) ? undefined : ic.image, size: 15,
      }));
      b.setEnabled(ready);
      this.A(text(this, x + 56, y + 52, `${t.at}`, 13, pts >= t.at ? COLOR.text : COLOR.textDim, true, true).setOrigin(0.5, -0.4));
    }
  }

  private claimTier(kind: 'daily' | 'weekly', t: ActivityTier): void {
    const r = Progress.claimActivity(kind, t.at, gameNow());
    if (r.ok) rewardPopup(this, kind === 'daily' ? `오늘 활동 ${t.at}점 상자` : `이번 주 활동 ${t.at}점 상자`, activityItems(t.reward, r.cardDragon, r.runeId));
    else toast(this, r.reason === 'claimed' ? '이미 받았어요' : '아직 받을 수 없어요', COLOR.danger);
    this.refresh();
  }

  /**
   * 출석(상시 28일, 2026-11-21): 연속이 아니라 받은 날 수로 진행, 28일차 다음은 1일차. 규칙·보상·저장은 그대로.
   * 1.1.0 「용의 둥지 도장판」(기획팀 AI 티 줄이기 3-2): 칸 28개 격자 대신 양피지 길 위 도장 자리 7개(이번 주)에
   * 받은 날마다 용 발자국 도장이 "쾅" 찍힌다. 7일째 자리는 둥지 옆 큰 자리(7·14·21·28일 큰 보상).
   */
  private stampNow = -1; // 방금 받은 날(0부터): 그 자리만 도장 찍는 연출

  private drawAttendance(p: PlayerProgress): void {
    const now = gameNow();
    const st = attendanceState(p, now);
    const doneInCycle = st.claimedToday ? st.index + 1 : st.index;
    const week = Math.floor(st.index / 7);
    const weeks = Math.ceil(ATTENDANCE_28.length / 7);
    this.A(text(this, 44, 318, `${week + 1}주차 도장판`, TYPE.body, COLOR.gold, true, true).setOrigin(0, 0.5));
    this.A(text(this, 360, 354, '빠져도 괜찮아요. 받은 날만큼 길을 나아가요', 16, COLOR.textSub, true, true).setOrigin(0.5));
    this.A(text(this, 676, 318, `${weeks * 7}일 중 ${doneInCycle}일`, TYPE.caption, COLOR.text, true, true).setOrigin(1, 0.5));
    const S = 0.88;
    const cx = 360;
    const cy = 692;
    const board = this.textures.exists('att-path-board');
    if (board) this.A(this.add.image(cx, cy, 'att-path-board').setScale(S));
    else this.A(plate(this, cx, cy, 484 * S, 720 * S, { r: 24 }));
    const toScreen = (x: number, y: number) => ({ x: cx + (x - 242) * S, y: cy + (y - 360) * S });
    for (let k = 0; k < 7; k++) {
      const i = week * 7 + k;
      const r = ATTENDANCE_28[i];
      if (!r) break;
      const spot = ATT_SPOTS[k];
      const { x, y } = toScreen(spot.x, spot.y);
      const rad = spot.r * S;
      const got = i < doneInCycle;
      const today = !st.claimedToday && i === st.index;
      const big = k === 6;
      if (!board) this.A(glyph(this, x, y, 'att-spot-empty', rad * 2, '○'));
      if (today) {
        // 오늘 자리: 점선 고리가 천천히 돌며 숨 쉰다
        const ring = this.A(glyph(this, x, y, 'att-spot-empty', rad * 2 + 22));
        this.tweens.add({ targets: ring, angle: 360, duration: 8000, repeat: -1 });
        this.tweens.add({ targets: ring, alpha: 0.45, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
      }
      const ic = activityRewardIcon(r);
      const icImg = big && r.rubies && this.textures.exists('att-ruby-hoard') ? 'att-ruby-hoard' : ic.image;
      const icSize = big ? 92 : 60;
      if (this.textures.exists(icImg)) this.A(this.add.image(x, y - 6, icImg).setDisplaySize(icSize, icSize).setAlpha(got ? 0.55 : 1));
      else this.A(text(this, x, y - 6, ic.emoji, 36).setOrigin(0.5).setAlpha(got ? 0.55 : 1));
      this.A(text(this, x, y + rad - 14, ic.amount.replace(/([가-힣])(\d)/, '$1 $2'), big ? 20 : 16, COLOR.text, true, true).setOrigin(0.5));
      this.A(text(this, x, y - rad - 8, `${i + 1}일`, 18, today ? COLOR.gold : 0x4a2f17, true, today).setOrigin(0.5));
      if (got) this.drawStamp(x, y, rad, i, i === this.stampNow);
      if (today) this.A(badge(this, x + rad * 0.7, y - rad * 0.8, '오늘', COLOR.ok));
    }
    this.stampNow = -1;
    const shown = st.claimedToday ? `내일 보상 ${activityRewardText(ATTENDANCE_28[(st.index + 1) % ATTENDANCE_28.length])}` : `오늘 보상 ${activityRewardText(ATTENDANCE_28[st.index])}`;
    this.A(text(this, 360, 1036, shown, 17, COLOR.text, true, true).setOrigin(0.5));
    const b = this.keep(button(this, 360, 1092, 360, 64, st.claimedToday ? '내일 또 만나요' : '오늘 도장 찍기', () => this.claimAttendance(), { kind: st.claimedToday ? 'secondary' : 'growth', size: TYPE.body }));
    b.setEnabled(!st.claimedToday);
    
  }

  /** 용 발자국 도장. fresh면 위에서 크게 내려와 "쾅"(작게 흔들림·먼지) */
  private drawStamp(x: number, y: number, rad: number, i: number, fresh: boolean): void {
    const ang = ((i * 37) % 30) - 15; // 날마다 조금씩 다른 기울기(늘 같은 값)
    const size = rad * 2 * 0.95;
    const st = this.A(glyph(this, x, y, 'att-stamp-paw', size, '✔').setAngle(ang).setAlpha(0.9));
    if (!fresh) return;
    const end = st.scale;
    st.setScale(end * 2.4).setAlpha(0);
    this.tweens.add({
      targets: st, scale: end, alpha: 0.9, duration: 260, delay: 120, ease: 'Quad.In',
      onComplete: () => {
        this.cameras.main.shake(140, 0.006);
        playSfx(this, 'sfx-claim');
        for (let n = 0; n < 8; n++) {
          const a = (n / 8) * Math.PI * 2;
          const dust = this.A(this.add.circle(x, y, 5, 0xb23a2a, 0.8));
          this.tweens.add({ targets: dust, x: x + Math.cos(a) * rad * 1.3, y: y + Math.sin(a) * rad * 1.3, alpha: 0, duration: 380, ease: 'Cubic.Out' });
        }
      },
    });
  }

  private claimAttendance(): void {
    const r = Progress.claimDailyAttendance(gameNow());
    if (r.ok) {
      // 도장이 "쾅" 찍힌 뒤 보상 창(1.1.0 도장판)
      if (this.tab === 'attendance') this.stampNow = r.day - 1;
      this.refresh();
      this.time.delayedCall(this.tab === 'attendance' ? 650 : 0, () => {
        if (r.day % 7 === 0) playSfx(this, 'sfx-day7'); // 7·14·21·28일 큰 보상은 전용 소리
        rewardPopup(this, `출석 ${r.day}일차 보상`, activityItems(r.reward, r.cardDragon, r.runeId));
      });
      return;
    } else toast(this, r.reason === 'claimed' ? '오늘은 이미 받았어요' : '받을 수 없어요', COLOR.danger);
    this.refresh();
  }

  /** 왼쪽 보상 칸: 둥근 사각 + 보상 그림 + 수량(받았으면 흐리게) */
  private rewardBox(x: number, y: number, r: { image: string; emoji: string; amount: string }, dim: boolean): void {
    const g = this.A(this.add.graphics());
    g.fillStyle(COLOR.outline, 1).fillRoundedRect(x - 40, y - 40, 80, 80, 14);
    g.fillStyle(0x3a2a6b, 1).fillRoundedRect(x - 37, y - 37, 74, 74, 12);
    g.lineStyle(2, COLOR.gold, dim ? 0.3 : 0.9).strokeRoundedRect(x - 37, y - 37, 74, 74, 12);
    if (this.textures.exists(r.image)) this.A(this.add.image(x, y - 8, r.image).setDisplaySize(46, 46).setAlpha(dim ? 0.4 : 1));
    else this.A(text(this, x, y - 8, r.emoji, 32).setOrigin(0.5).setAlpha(dim ? 0.4 : 1));
    const amt = text(this, x, y + 24, r.amount, 16, dim ? COLOR.textDim : COLOR.text, true, true).setOrigin(0.5);
    if (amt.width > 92) amt.setScale(92 / amt.width); // 보상 칸 폭 안에(일본어 "アクティビティ" 등, 2026-12-21)
    this.A(amt);
  }

  private pop(word: string): void {
    popWord(this, word, 640);
    playSfx(this, 'sfx-claim');
  }
}

/** 도장판 그림 원본(484×720)에서 도장 자리 7개의 가운데·반지름(1→7 길 순서, 7은 둥지 옆 큰 자리) */
const ATT_SPOTS = [
  { x: 120, y: 163, r: 42 }, { x: 258, y: 194, r: 42 }, { x: 361, y: 280, r: 42 }, { x: 139, y: 326, r: 42 },
  { x: 255, y: 406, r: 42 }, { x: 124, y: 505, r: 42 }, { x: 338, y: 546, r: 64 },
];
const ATT_ART = ['att-path-board', 'att-stamp-paw', 'att-spot-empty'];

type Tab = 'progress' | 'daily' | 'missions' | 'achievements' | 'attendance';
/** 업적별 메달 등급(2026-11-26 AI 1차안: 첫 판 동 · 첫 엘리트·수집 은 · 1,000마리 금 · 10,000마리 다이아) */
const ACH_MEDAL: Record<string, 'bronze' | 'silver' | 'gold' | 'diamond'> = { 'first-run': 'bronze', 'first-elite': 'silver', 'collector-3': 'silver', 'kills-1000': 'gold', 'kills-10000': 'diamond', 'rift-easy': 'diamond', 'clock-easy': 'diamond', 'abyss-easy': 'diamond', 'part1-clear': 'diamond' };
type Only = 'mission' | 'progress' | 'achievements' | 'attendance';
const ONLY_TITLE: Record<Only, string> = { mission: '미션', progress: '진행도', achievements: '업적', attendance: '출석' };

/** 진행도 보상 → 보상 카드 */

/** 보상 팝업 테두리 등급(드래곤 희귀도 → 일반·희귀·영웅·전설) */
function gradeOf(id: DragonId): 'common' | 'rare' | 'epic' | 'legendary' {
  const r = DRAGONS[id].rarity;
  return r === 'starter' ? 'common' : r;
}

function missionItems(m: MissionDef): RewardItem[] {
  const out: RewardItem[] = [];
  if (m.reward.gold) out.push({ image: 'ui-gold', emoji: '🪙', label: '골드', amount: `+${m.reward.gold.toLocaleString()}` });
  if (m.reward.rubies) out.push({ image: 'ui-ruby', emoji: '💎', label: '루비', amount: `+${m.reward.rubies}`, grade: 'rare' });
  if (m.reward.stamina) out.push({ image: 'ic-energy', emoji: '⚡', label: '행동력', amount: `+${m.reward.stamina}` });
  if (m.period === 'daily') out.push({ image: 'ic-star', emoji: '⭐', label: '활동 점수', amount: '+20' });
  return out;
}

/** 미션 보상의 대표 그림·수량(보상이 여러 개면 첫 번째 + "외") */
function missionIcon(m: MissionDef): { image: string; emoji: string; amount: string } {
  const r = m.reward;
  if (!r.gold && !r.rubies && !r.pickCards && !r.randomFragments) return { image: 'ic-star', emoji: '⭐', amount: '활동 +20' };
  const many = [r.gold, r.rubies, r.pickCards, r.randomFragments, r.stamina].filter(Boolean).length > 1 ? '+' : '';
  if (r.rubies) return { image: 'ui-ruby', emoji: '💎', amount: `${r.rubies}${many}` };
  if (r.gold) return { image: 'ui-gold', emoji: '🪙', amount: `${r.gold}${many}` };
  if (r.pickCards) return { image: 'ui-card', emoji: '🃏', amount: `${r.pickCards}장${many}` };
  return { image: 'ui-fragment', emoji: '🧩', amount: `랜덤 ${r.randomFragments ?? 0}${many}` };
}

/** 활동·출석 보상 → 보상 카드 */
function activityItems(r: ActivityReward, choice?: DragonId, runeId?: string): RewardItem[] {
  const out: RewardItem[] = [];
  if (r.rubies) out.push({ image: 'ui-ruby', emoji: '💎', label: '루비', amount: `+${r.rubies.toLocaleString()}`, grade: 'rare' });
  if (r.gold) out.push({ image: 'ui-gold', emoji: '🪙', label: '골드', amount: `+${r.gold.toLocaleString()}` });
  if (r.pickCards && choice) out.push({ portrait: choice, label: `${DRAGONS[choice].short} 카드`, amount: `+${r.pickCards}`, grade: gradeOf(choice) });
  if (r.runeFragments) {
    const rune = RUNES.find((x) => x.id === runeId);
    out.push({ image: runeId ? `sp-${runeId}` : 'ui-fragment', emoji: rune?.icon ?? '🔷', label: `${rune?.name ?? '룬'} 조각`, amount: `+${r.runeFragments}`, grade: 'epic' });
  }
  const t = r.tickets ?? {};
  if (t.dragon) out.push({ image: 'ui-ticket', emoji: '🎟', label: '드래곤 상자 개봉권', amount: `+${t.dragon}`, grade: 'epic' });
  if (t.equipment) out.push({ image: 'ui-ticket-equip', emoji: '🎟', label: '장비 상자 개봉권', amount: `+${t.equipment}`, grade: 'rare' });
  if (t.rune) out.push({ image: 'ui-ticket-rune', emoji: '🎟', label: '룬 상자 개봉권', amount: `+${t.rune}`, grade: 'rare' });
  return out;
}
