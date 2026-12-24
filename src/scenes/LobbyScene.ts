import Phaser from 'phaser';
import { makeTextures } from '../textures';
import { STAGES } from '../data/stages';
import { CH2_STAGE_COUNT, ch2Stage } from '../data/chapter2';
import { CH2_UNLOCK, ch2LockText, ch2Unlocked, ch2OpenBanner, grantCh2Unlock, markCh2OpenSeen } from '../systems/chapter2Unlock';
import { ch2DiffCleared, ch2DiffLabel, ch2DiffMaxOpen, ch2DiffRecCp, ch2DiffStageOpen, ch2HardLockText, ch2HardNoticeDue, ch2HardOpen, markCh2HardNotice, type Ch2Diff } from '../ui/ch2Diff';
import { ch2ChestClaimable, ch2ChestReward, ch2ChestState, claimCh2Chest, type Ch2ChestSlot } from '../systems/chapter2Reward';
import { DRAGONS, ELEMENT_LABEL, RARITY_COLOR, RARITY_LABEL } from '../data/dragons';
import { DIFFICULTIES, DIFFICULTY_LABEL, DIFFICULTY_RELEASED, DIFFICULTY_UNLOCK_AT, maxStage, regionOf, STAGE_COUNT, type Difficulty } from '../data/economy';
import { cpVerdict, recommendedCp } from '../data/power';
import { stageRule } from '../data/veryHardStages';
import { attendanceActive, attendedToday, pendingDifficultyUnlock, CHEST_TIERS, claimableMissions, claimableStageBoxes, eventActive, eventState, clearedS1, progressPct, Progress, spinsAvailable, stageChestState, stageReach } from '../systems/Progress';
import { loadout } from '../systems/Loadout';
import { GIFT_LABEL, pendingGifts, staminaNow } from '../systems/Mailbox';
import { STAMINA, formatLeft, nextRegenIn } from '../systems/Stamina';
import { devMode, devQuery, gameNow } from '../ui/widgets';
import { enterBattle } from '../ui/entry';
import { drawLobbyBackdrop, makeArtPlaceholders, preloadArt } from '../ui/art';
import { releaseBattleArt } from '../ui/artMemory';
import { onRequiredUpdate, requiredUpdate, type VersionCheck } from '../systems/Version';
import { showUpdatePrompt } from '../ui/updatePrompt';
import { button, fitTexts, modal, navBar, text, type KitButton, glyph } from '../ui/kit';
import { applySound, loadSettings, markTip, nextUltCut, saveSettings, tipSeen, ULT_CUT_DESC, ULT_CUT_LABEL } from '../systems/Settings';
import { LANG_LABEL, nextLang } from '../i18n/langs';
import { getLang } from '../i18n';
import { kstDay, runLobbyPopups } from '../data/lobbyPopups';
import { PACKAGES } from '../data/economy';
import { RUNE_MILESTONES, runeGiftId, runeMilestoneTickets } from '../systems/Mailbox';
import { PASS, passValuePct } from '../data/pass';
import { playSfx, preloadSfx, UI_SFX_FILES } from '../systems/Sfx';
import { playMusic, preloadMusic, refreshMusic } from '../systems/Music';
import { altar, iconTile, plate, tabs, topBar, torch, wingBanner } from '../ui/kit2';
import { COLOR, css, TYPE } from '../ui/theme';
import { giftAlert } from '../ui/giftFx';
import { Dungeons, dungeonUnlocked, pendingDungeonUnlocks, totalRunsLeft, unlockText } from '../systems/Dungeon';
import { DUNGEONS, type DungeonId } from '../data/dungeons';
import { DUNGEON_ICONS, preloadDungeonArt } from '../ui/dungeonUi';
import { matPanel, matPlate } from '../ui/material';
import { bundleItems, difficultyUnlock, openSmallChest, rewardPopup } from '../ui/celebrate';
import { openStaminaShop } from '../ui/staminaShop';
import { account, shortId } from '../systems/Account';
import { cloud, cloudLine } from '../systems/Cloud';
import { summaryLine } from '../systems/cloudSync';
import { attendanceState, claimableActivity } from '../systems/Activity';
import { DEMO, PLATFORM, platform } from '../platform';
import { markNoticeSeen, noticeDate, noticeDue } from '../data/notice';
import { checkBuild, isStale, onStale } from '../data/buildCheck';
import { goTab, navTabsWithAlerts } from '../ui/screen';
import { accountLevel } from '../systems/AccountLevel';
import { claimablePass, syncPass } from '../systems/Pass';
import { claimableRubyPass } from '../systems/RubyPass';
import { claimableNd, ndOwned, ndRec, syncNd } from '../systems/NdPass';
import { c2DaysLeft, c2Rec, c2Visible, claimableC2, syncC2 } from '../systems/Ch2Pass';
import { c2PopupDue, c2PopupHideUntil, pickPassPopup } from '../data/ch2Pass';
import { ND_PASS, ndEnd, ndMaxValuePct, ndOpen, ndPopupDue, ndPopupHideUntil } from '../data/ndPass';
import { LOBBY_TUT_TEXT, lobbyTutorialDue } from '../data/tutorial';
import { RUBY_PASS, rubyPassValuePct } from '../data/rubyPass';
import { ATTENDANCE_28, activityRewardIcon, activityRewardText } from '../data/activity';
import { fullH } from '../ui/layout';
import { CASH_SHOP, onPayState, onPurchasesReady, priceKrw, priceText, purchases } from '../systems/Purchases';
import { tossGrowth } from '../systems/tossGrowthRef';
import { pgsConfigured } from '../systems/playGames';
import { redeem, redeemAvailable, redeemFailText } from '../systems/RedeemCode';
import { openCodeInput } from '../ui/codeInput';
import { rotationIndex, syncSkinBoard } from '../systems/Skins';
import { SKIN_ROULETTE } from '../data/skins';
import { makeSkinTextures, skinIconKey } from '../ui/skinArt';
import { offY } from '../ui/layout';
import { deepLinkGate, passLinkScene, takeDeepLink } from '../systems/DeepLink';
import { shownPower } from '../data/shown';

/** 처리방침·약관 공개 주소(GitHub Pages, public/*.html) */
const LEGAL_BASE = 'https://t01054532884-lang.github.io/Dragon-Force/';

/** 접속 출석 팝업을 이번 실행에서 이미 띄운 날(같은 날 로비에 다시 와도 또 뜨지 않게) */
let attendancePopupShown = '';
/** 신규 드래곤 패스 로비 팝업을 이번 실행에서 이미 띄웠는지(X·보러 가기 모두 이번 실행만 닫힘, 앱을 다시 켜면 다시 뜸) */
let ndPopupShown = false;
/** 계정 레벨 축하·권유 팝업을 띄우는 레벨(2026-11-26 제작자) */
const LV_PROMO = [5, 10, 15, 20, 25, 30];

/**
 * 메인 로비(8단계 v2.0 필수 B, 기획자 UI 시안 형식): 머리줄(출격 드래곤·행동력·골드·루비·전투력) · 날개 배너(단계·난이도·진행도)
 * · 양옆 바로가기(보상·겨울 축제 / 선물함) · 제단 위 출격 드래곤(숨쉬기·터치 반응) · 보유 드래곤 캐러셀 · 난이도 탭
 * · 단계 선택과 권장 전투력 · 전투 시작(행동력 5) · 하단 탭.
 * 기능·조건·수치는 예전 로비와 같다(그림과 배치만 바뀜).
 */
/** 로비 출격 드래곤 이름 줄 최대 폭(영어 · 일본어 · 번체만): 왼쪽 칸(x 62, 글자 폭 약 110) · 오른쪽 칸(x 658) 글자와 안 겹치게 118~602 */
export const LOBBY_NAME_MAX = 484;

export class LobbyScene extends Phaser.Scene {
  /** 0 = 앱을 막 켬 → 가장 최근에 열린(가장 높은) 단계로 시작(제작자 피드백 2026-11-25: 껐다 켜면 1단계로 돌아가 있었음) */
  private stageId = 0;
  /** 챕터 2 단계 선택 중(로비 단계 판을 2-n으로) · 고른 2-n */
  private ch2 = false;
  private ch2Stage = 0;
  /** 챕터 2 난이도 탭(쉬움/어려움, 12/22) — 연결 파일 ui/ch2Diff.ts */
  private ch2Diff: Ch2Diff = 'easy';
  /** 로비 튜토리얼 중(쉬움 1단계 클리어·건너뛰기 전) — src/data/tutorial.ts lobbyTutorialDue */
  private lobbyTut = false;
  /** 개발용(?dev=1)으로 잠긴 난이도를 고른 경우(저장하지 않는 시험 플레이) */
  private devDiff: Difficulty | null = null;
  private exitLayer: Phaser.GameObjects.GameObject[] = [];
  private settingsUi: { close: () => void } | null = null;

  constructor() {
    super('lobby');
  }

  preload(): void {
    // 기획자 그림 전체(로비가 첫 화면이라 여기서 한 번 읽으면 다른 화면도 같은 그림을 쓴다)
    preloadArt(this);
    preloadMusic(this, ['bgm-lobby']);
    preloadDungeonArt(this, DUNGEON_ICONS); // 1.0.9 던전 칸·해금 팝업
    preloadSfx(this, [...UI_SFX_FILES, 'sfx-chest-shake', 'sfx-chest-open']); // 진행도 상자 개봉 + 보상·해금·확인 소리(상점·보상·드래곤 화면이 같이 씀)
  }

  /**
   * 뒤로가기(로비): 종료 확인 창을 띄운다(앱인토스 검수 기준: 종료 시 확인).
   * 창이 떠 있을 때 한 번 더 누르면 창을 닫는다. 종료할 수 없는 플랫폼(iOS·웹)은 아무것도 안 함.
   */
  onPlatformBack(): boolean {
    if (this.settingsUi) {
      this.closeSettings();
      return true;
    }
    if (!platform.canExit) return true;
    if (this.exitLayer.length) {
      this.closeExit();
      return true;
    }
    const add = <T extends Phaser.GameObjects.GameObject>(o: T): T => (this.exitLayer.push(o), o);
    const dz = this.lobbyTut ? 1000 : 0; // 로비 튜토리얼의 어두운 막(1100)보다 위에
    add(this.add.rectangle(360, 640, 720, fullH(this), 0x10131f, 0.7).setInteractive().setDepth(500 + dz));
    add(plate(this, 360, 640, 560, 340, { r: 28 }).setDepth(501 + dz));
    add(text(this, 360, 570, '게임을 종료할까요?', TYPE.title, COLOR.text, true, true).setOrigin(0.5).setDepth(502 + dz));
    add(text(this, 360, 622, '진행 상황은 저장돼 있어요', TYPE.caption, COLOR.textSub).setOrigin(0.5).setDepth(502 + dz));
    add(button(this, 250, 720, 200, 84, '취소', () => this.closeExit(), { kind: 'secondary', size: TYPE.body }).root.setDepth(502 + dz));
    add(button(this, 470, 720, 200, 84, '종료', () => platform.exit(), { kind: 'danger', size: TYPE.body }).root.setDepth(502 + dz));
    return true;
  }

  private closeExit(): void {
    this.exitLayer.forEach((o) => o.destroy());
    this.exitLayer = [];
  }

  create(): void {
    this.exitLayer = [];
    this.ch2Busy = false;
    this.settingsUi = null;
    if (!this.textures.exists('dragon-red')) makeTextures(this);
    makeArtPlaceholders(this);
    releaseBattleArt(this); // 1.0.3 메모리: 전투 전용 그림·필살기 영상 캐시를 내림(다음 전투가 다시 읽음)
    const dev = devMode();
    const tossCash = PLATFORM === 'toss' && CASH_SHOP; // 1.1.3: 토스 결제 준비 중에도 현금 칸을 보임(누르면 준비 안내)
    const now = gameNow();
    // ch2-global(12/24): 필수 업데이트(켜 둔 채 돌아왔을 때 알게 된 것 포함)는 로비에서만 막는 창 — 전투 중이면 로비로 돌아올 때 뜸
    let updateShown = false;
    const block = (v: VersionCheck) => {
      if (updateShown) return;
      updateShown = true;
      showUpdatePrompt(this, v, undefined, 3000);
    };
    const knownUpdate = requiredUpdate();
    if (knownUpdate) block(knownUpdate);
    this.events.once('shutdown', onRequiredUpdate(block));
    // 테스터 링크(?dev=1, 웹만): 로비에 올 때마다 루비·골드 20,000 이상 + 만든 단계 전부 열기
    if (devQuery()) Progress.devBoost(STAGES.map((st) => st.id));
    Progress.syncMail(now, dev); // 운영자 캠페인·지난 최초 클리어 소급 → 선물함, 오래된 선물 정리
    // 던전(1.0.9): 날짜 갱신 + 앱을 끄느라 못 끝낸 판 정리(룬 찾기는 맞힌 만큼, 나머지는 위로 보상)
    const dgTick = Dungeons.tick(now);
    const p = Progress.load();
    const curDiff: Difficulty = this.devDiff ?? p.selectedDifficulty;
    const dp = p.difficulty[curDiff];
    this.lobbyTut = !DEMO && lobbyTutorialDue(p);
    if (this.lobbyTut) this.stageId = 1;
    if (this.stageId === 0 || !dp.unlocked.includes(this.stageId)) this.stageId = Math.max(1, ...dp.unlocked.filter((s) => STAGES.some((st) => st.id === s)));

    // 개발 모드에서는 미출시 난이도도 보여 시험 플레이. 보이는 난이도가 하나뿐이면 탭을 그리지 않는다.
    // 데모(?demo=1)는 출시 화면과 같게 보여야 하므로 미출시 난이도를 숨긴다
    // (2026-11-23) 개발 모드에서도 미출시 난이도는 숨김(제작자: 심사·이용자에게 보이면 안 됨). 시험할 때만 ?dev=1&unreleased=1
    const showUnreleased = dev && !DEMO && new URLSearchParams(location.search).has('unreleased');
    const shownDiffs = DIFFICULTIES.filter((k) => DIFFICULTY_RELEASED[k] || showUnreleased);
    // 챕터 1·2 전환(12/21 제작자: 드래곤 3마리 + 쉬움 20 클리어로 열림). 챕터 2를 고르면 난이도 탭 대신 2-n 단계 판
    const ch2Open = !this.lobbyTut && ch2Unlocked(p);
    if (!ch2Open) this.ch2 = false;
    // 챕터 2 어려움(12/22 관리자팀: 첫 출시 40단계): 챕터 2에서도 챕터 1처럼 위 줄 = 챕터, 아래 줄 = 쉬움/어려움
    const ch2HardTab = this.ch2; // 챕터 2가 열린 이용자에게 늘(잠겨 있으면 "어려움 잠김")
    if (!ch2HardTab) this.ch2Diff = 'easy';
    const hardOpen = ch2HardOpen(p);
    if (this.ch2Diff === 'hard' && !hardOpen) this.ch2Diff = 'easy';
    if (this.ch2 && (this.ch2Stage < 1 || !ch2DiffStageOpen(p, this.ch2Diff, this.ch2Stage))) this.ch2Stage = ch2DiffMaxOpen(p, this.ch2Diff);
    // 탭 두 줄(챕터 + 난이도)이면 단계 상자 판을 위로 올려 줄임(12/22 관리자팀: 탭이 막대·% 글자를 덮음)
    const twoTabRows = !this.lobbyTut && (this.ch2 ? ch2HardTab : shownDiffs.length > 1);

    // 단계별 배경(받은 단계만, 그림 요청서 10). 챕터 2의 2-n은 이름을 빌려 쓰는 20+n단계 그림(12/22 관리자팀: 21 난파선·24 등대·31 시계탑)
    drawLobbyBackdrop(this, this.ch2 ? 20 + this.ch2Stage : this.stageId);
    playMusic(this, 'bgm-lobby'); // 메뉴 화면끼리는 같은 곡을 끊지 않고 이어 감
    const d = DRAGONS[p.selectedDragonId];
    const o = p.dragons[d.id];
    const lo = loadout(p, d.id);

    // ── 머리줄: 출격 드래곤 · 행동력(+ = 행동력 구매 창) · 골드(+ = 상점 골드) · 루비(+ = 상점 루비 구매) · 전투력 — 제작자 2026-11-26
    const bar = topBar(this, {
      portrait: `portrait-${d.id}`,
      level: accountLevel(p).level, // 계정 레벨(2026-11-23, 드래곤 레벨 아님)
      royalFrame: ndOwned(p).bahamut, // 바하무트 패스 프로필 테두리(1.0.5)
      cp: shownPower(lo.cp), // 1.1.3 표기 ×10
      currencies: [
        { icon: 'ui-energy', value: '', onPlus: () => (this.settingsUi = openStaminaShop(this, () => this.scene.restart())) },
        { icon: 'ui-gold', value: p.gold, onPlus: () => this.scene.start('shop', { focus: 'gold' }) },
        { icon: 'ui-ruby', value: p.rubies, onPlus: CASH_SHOP ? () => this.scene.start('shop', { focus: 'ruby' }) : undefined }, // 앱인토스: 루비 구매 칸이 없어 + 없음
      ],
    });
    bar.root.setY(-offY(this)); // 머리줄은 실제 화면 맨 위에(세로가 긴 화면)
    const tickStamina = () => {
      const t = gameNow();
      const st = staminaNow(Progress.load(), t);
      const left = nextRegenIn(st, t);
      bar.set(0, `${st.value}/${STAMINA.max}`, left === null ? (st.value >= STAMINA.max ? '가득' : '') : `${formatLeft(left)} 후 +1`);
    };
    tickStamina();
    this.time.addEvent({ delay: 1000, loop: true, callback: tickStamina });

    // ── 날개 배너: 단계 이름 · 난이도 · 진행도
    const s0 = STAGES.find((st) => st.id === this.stageId);
    // 챕터 2(12/22 관리자팀): "2-n · 단계 이름" + "쉬움/어려움 · 챕터 2 n/20"(챕터 2는 지역 묶음 이름이 없음)
    if (this.ch2) {
      const st2 = STAGES.find((x) => x.id === 20 + this.ch2Stage);
      const d2 = this.ch2Diff;
      wingBanner(this, 360, 222, 430, `2-${this.ch2Stage} · ${st2?.name ?? ''}`, {
        sub: `챕터 2: 성벽 방어전  ${ch2DiffLabel(d2)} ${ch2DiffCleared(p, d2)}/${CH2_STAGE_COUNT}`, // 넓은 곳만 전체 이름(제작자 12/24), 폭은 wingBanner가 맞춤
        emblem: d2 === 'hard' && this.textures.exists('badge-hard') ? 'badge-hard' : 'ic-banner',
      });
    } else {
    wingBanner(this, 360, 222, 430, `${this.stageId}단계 · ${s0 ? s0.name : '준비 중'}`, {
      // 고른 단계가 1~20이면 왕국 정복 %만, 21~30이면 천공 균열 지대 n/10만(1.0.7 관리자팀 12/4: 21단계 전 이용자가 "천공 균열"을 헷갈림)
      sub: this.stageId > STAGE_COUNT
        ? (() => {
          // 21~30 천공 균열 지대 n/10 · 31~35 태엽 성채 n/5(1.0.9) — 영어 번역이 문장 틀로 찾게 지역 이름은 글자 그대로
          const r = regionOf(this.stageId);
          const n = p.difficulty[curDiff].cleared.filter((s) => s >= r.from && s <= r.to).length;
          const m = Math.min(maxStage(curDiff), r.to) - r.from + 1;
          return r.from > 35 ? `${DIFFICULTY_LABEL[curDiff]} · 봉인의 심연 ${n}/${m}` : r.from > 30 ? `${DIFFICULTY_LABEL[curDiff]} · 태엽 성채 ${n}/${m}` : `${DIFFICULTY_LABEL[curDiff]} · 천공 균열 지대 ${n}/${m}`;
        })()
        : `${DIFFICULTY_LABEL[curDiff]} · 왕국 정복 ${clearedS1(p, curDiff)}/${STAGE_COUNT} (${progressPct(p, curDiff)}%)`,
      // 어려움이면 배너 문장을 어려움 배지로(badge-hard, 요청서 6 ⑤)
      emblem: curDiff === 'hard' && this.textures.exists('badge-hard') ? 'badge-hard' : curDiff === 'extreme' && this.textures.exists('badge-extreme') ? 'badge-extreme' : 'ic-banner', // 매우 어려움 배지(2026-11-27 Higgsfield)
    });
    }

    // ── 양옆 바로가기
    const live = eventActive(now);
    // 딥 링크(1.0.1): App Store 이벤트 카드 "열기" 등으로 들어왔으면 그 화면으로(이벤트는 기간 중에만, 룰렛은 결제가 될 때만)
    // 12/24 스토어 이벤트: 챕터 2 · 드래곤 패스 · 랭킹도. 못 여는 곳이면 여는 조건을 안내(deepLinkGate)
    const deep = takeDeepLink();
    if (deep) {
      const gate = deepLinkGate(deep, { tutorial: this.lobbyTut, ch2Unlocked: ch2Unlocked(p), ch2LockText: ch2LockText(p), eventLive: live, skins: purchases.available || tossCash, ranking: !this.lobbyTut && !!this.rankingOpener() });
      this.time.delayedCall(0, () => {
        if (!this.scene.isActive()) return;
        if (!gate.go) return void (gate.msg && this.lockedBanner(gate.msg));
        if (deep === 'chapter2') {
          if (!this.ch2) (this.ch2 = true), this.scene.restart();
        } else if (deep === 'ranking') this.rankingOpener()?.();
        else if (deep === 'pass') {
          const to = passLinkScene({ c2Visible: c2Visible(p, now), ndOpen: ndOpen(now) });
          if (to.scene) this.scene.start(to.scene);
          else if (to.msg) this.lockedBanner(to.msg);
        } else this.scene.start(deep);
      });
    }
    const evAlert = live && (spinsAvailable(eventState(p)) > 0 || (attendanceActive(now) && !attendedToday(p, now)));
    // 2026-11-22 제작자 요청: 왼쪽 이벤트·미션·업적·출석, 오른쪽 우편함·설정. 진행도 상자는 드래곤 아래에서 바로 받기
    const t0 = gameNow();
    const missionAlert = claimableMissions(p, t0).length > 0 || claimableActivity(p, t0) > 0;
    const side = (x: number, i: number, icon: string, label: string, onClick: () => void, alert = false) =>
      iconTile(this, x, 312 + i * 100, icon, { size: 76, label, alert, onClick });
    const toMissions = (tab: string) => () => this.scene.start('missions', { tab, only: tab === 'daily' ? 'mission' : tab });
    // (2026-11-23 제작자 결정) 이벤트 버튼은 기간 중에만 보인다 — 시작 전 "12/1에 시작합니다"만 있는 화면이
    // 심사 2.1(미완성)로 보이지 않게. 12/1이 되면 로비에 들어올 때 저절로 나타나고, 끝나면 다시 사라진다.
    // 개발 모드(?dev=1)에서는 기간 밖에도 보여 시험할 수 있다. 데모(?demo=1)는 출시 화면과 같게 숨긴다.
    const leftTiles: [string, string, () => void, boolean][] = [];
    if (live || (dev && !DEMO)) leftTiles.push(['ic-cal-star', live ? '이벤트' : '이벤트(시험)', () => this.scene.start('event'), evAlert]);
    // 스킨 룰렛(2026-11-23 밤 제작자 요청: 겨울 축제 아래). 열쇠는 App Store 결제로만 → 결제가 되는 iOS 앱(또는 개발 모드)에서만 보임.
    // 열쇠가 남아 있으면 "!"(이번 판에 남은 칸이 있을 때)
    if (!purchases.available) {
      // 토스는 결제 창구가 로비보다 늦게 켜질 수 있다 → 켜지면 로비를 다시 그려 스킨 룰렛 칸을 넣는다
      const off = onPurchasesReady(() => this.time.delayedCall(0, () => this.scene.isActive() && this.scene.restart()));
      this.events.once('shutdown', off);
      // 1.1.3: 토스 결제가 미지원·꺼짐으로 바뀌면(현금 칸을 숨겨야 하면) 다시 그림
      const shown = CASH_SHOP;
      const off2 = onPayState(() => CASH_SHOP !== shown && this.time.delayedCall(0, () => this.scene.isActive() && this.scene.restart()));
      this.events.once('shutdown', off2);
    }
    // 1.1.3(기획서 4-2): 토스는 결제를 준비하는 동안에도 스킨 룰렛 입구를 보임(판·확률은 볼 수 있고, 뽑기·구매는 준비 안내)
    if (purchases.available || tossCash || (dev && !DEMO)) {
      makeSkinTextures(this);
      const sk = syncSkinBoard(p, t0).skins;
      leftTiles.push([skinIconKey(SKIN_ROULETTE.rotations[rotationIndex(t0)].cape), '스킨 룰렛', () => this.scene.start('skins'), sk.keys > 0 && sk.board.picked.length < 9]);
    }
    leftTiles.push(['ic-mission', '미션', toMissions('daily'), missionAlert]);
    leftTiles.push(['ic-trophy', '업적', toMissions('achievements'), false]);
    leftTiles.push(['ic-calendar', '출석', toMissions('attendance'), !attendanceState(p, t0).claimedToday]);
    // 왼쪽은 4칸까지(그 아래는 단계 상자 판) — 넘치는 칸은 오른쪽 패스 아래로
    const overflow = leftTiles.splice(4);
    leftTiles.forEach(([icon, label, onClick, alert], i) => side(62, i, icon, label, onClick, alert));
    overflow.forEach(([icon, label, onClick, alert], i) => side(658, 3 + i, icon, label, onClick, alert));
    side(658, 0, 'ui-mailbox', '우편함', () => this.scene.start('gifts'));
    giftAlert(this, 658, 310, 76, pendingGifts(p.mailbox, now).map((g) => g.id));
    side(658, 1, 'ic-gear', '설정', () => this.openSettings());
    // 드래곤 패스(2026-11-23 제작자 요청: 설정 아래) — 받을 칸이 있으면 !
    side(658, 2, this.textures.exists('pass-royal') ? 'pass-royal' : 'ic-crown', '패스', () => this.openPassMenu(), claimablePass(syncPass(p, t0)).length > 0 || claimableRubyPass(p).length > 0 || claimableNd(syncNd(p, t0), t0).length > 0 || claimableC2(syncC2(p, t0), t0).length > 0);

    // ── 횃불 · 제단 · 출격 드래곤(숨쉬기 + 터치하면 살짝 뛰어오름)
    this.brazier(172, 560);
    this.brazier(548, 560);
    altar(this, 360, 598, 400);
    const hero = this.add.image(360, 428, `portrait-${d.id}`).setDisplaySize(310, 310);
    const baseScale = hero.scaleX;
    this.tweens.add({ targets: hero, y: 418, duration: 1600, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    hero.setInteractive({ useHandCursor: true }).on('pointerdown', () => {
      this.tweens.add({ targets: hero, scaleX: baseScale * 1.06, scaleY: baseScale * 0.94, duration: 90, yoyo: true, ease: 'Quad.Out' });
    });
    const rc = RARITY_COLOR[d.rarity];
    // 이름·정보를 한 줄로(아래에 진행도 상자 자리)
    const nameT = text(this, 0, 640, `${d.name} ${'★'.repeat(o.stars)}`, TYPE.caption, COLOR.text, true, true).setOrigin(0, 0.5);
    const infoT = text(this, 0, 640, `${ELEMENT_LABEL[d.element]} · ${RARITY_LABEL[d.rarity]} · Lv.${o.level}`, TYPE.tiny, rc, true, true).setOrigin(0, 0.5);
    const lineW = nameT.width + 12 + infoT.width;
    const shownW = nameT.displayWidth + 12 + infoT.displayWidth;
    if (getLang() !== 'ko' && shownW > LOBBY_NAME_MAX) {
      // 영어 · 일본어 · 번체(관리자팀 12/24): 긴 이름 줄이 왼쪽 '출석' 칸 글자와 겹침 → 양쪽 칸 사이에 맞게 줄임. 한국어는 아래 그대로
      const k = LOBBY_NAME_MAX / shownW;
      nameT.setScale(nameT.scaleX * k);
      infoT.setScale(infoT.scaleX * k);
      nameT.setX(360 - LOBBY_NAME_MAX / 2);
      infoT.setX(nameT.x + nameT.displayWidth + 12 * k);
    } else {
      nameT.setX(360 - lineW / 2);
      infoT.setX(nameT.x + nameT.width + 12);
    }

    // ── 단계 상자(2026-11-23 제작자 요청: 25·50·100% 대신 단계마다, 드래곤 아래, 보상은 받기 전 비공개)
    this.progressChests(p, curDiff, twoTabRows);

    // (2026-11-23 제작자 결정) 로비의 드래곤 바꾸기 줄은 없앰 — 출격 드래곤은 드래곤 화면의 "출격하기"로만 정하고, 로비는 그 드래곤만 보여 줌.
    // 그 자리는 진행도 상자를 크게.

    // ── 난이도 탭: 출시한 난이도만 보인다(기획자 요청 1, 2026-11-20 — 심사 2.1 미완성 노출 방지). 진행 데이터는 그대로 둔다.
    const labels = shownDiffs.map((k) => {
      const released = DIFFICULTY_RELEASED[k];
      const real = released && p.difficulty[k].unlocked.length > 0;
      return released ? `${DIFFICULTY_LABEL[k]}${real ? '' : ' 잠김'}` : `${DIFFICULTY_LABEL[k]} · 출시 예정`;
    });
    if (!this.lobbyTut) tabs(this, twoTabRows ? 860 : 914, ['챕터 1', ch2Open ? '챕터 2' : '챕터 2 잠김'], this.ch2 ? 1 : 0, (i) => {
      if (i === 1 && !ch2Open) return void this.lockedBanner(ch2LockText(p));
      if ((i === 1) === this.ch2) return;
      this.ch2 = i === 1;
      this.scene.restart();
    });
    if (ch2HardTab) tabs(this, 918, ['쉬움', hardOpen ? '어려움' : '어려움 잠김'], this.ch2Diff === 'hard' ? 1 : 0, (i) => {
      const d: Ch2Diff = i === 1 ? 'hard' : 'easy';
      if (d === 'hard' && !hardOpen) return void this.lockedBanner(ch2HardLockText());
      if (d === this.ch2Diff) return;
      this.ch2Diff = d;
      this.ch2Stage = ch2DiffMaxOpen(p, d);
      this.scene.restart();
    });
    // 챕터 2 상자 알림(12/22): 지금 안 보이는 쪽(챕터 2 탭 · 다른 난이도 탭)에 받을 상자가 있으면 빨간 점
    if (ch2Open && !this.lobbyTut) {
      const dot = (x: number, y: number) => {
        this.add.circle(x, y, 12, COLOR.danger).setStrokeStyle(3, 0xffffff);
        text(this, x, y, '!', 15, COLOR.text, true).setOrigin(0.5);
      };
      const tabX = (i: number) => 30 + 162 + i * 336 + 162 - 16; // tabs() 두 칸 너비 324 · 간격 12, 오른쪽 위 모서리
      if (!this.ch2 && ch2ChestClaimable(p) > 0) dot(tabX(1), (twoTabRows ? 860 : 914) - 22);
      if (this.ch2 && ch2HardTab) {
        const other: Ch2Diff = this.ch2Diff === 'hard' ? 'easy' : 'hard';
        if (ch2ChestClaimable(p, other) > 0) dot(tabX(other === 'hard' ? 1 : 0), 918 - 22);
      }
    }
    if (shownDiffs.length > 1 && !this.ch2) tabs(this, this.lobbyTut ? 914 : 918, labels, shownDiffs.indexOf(curDiff), (i) => {
      const k = shownDiffs[i];
      const real = DIFFICULTY_RELEASED[k] && p.difficulty[k].unlocked.length > 0;
      if (real) {
        this.devDiff = null;
        Progress.selectDifficulty(k);
      } else if (dev) {
        this.devDiff = k;
      } else {
        const prevLabel = DIFFICULTY_LABEL[DIFFICULTIES[DIFFICULTIES.indexOf(k) - 1]];
        const need = k === 'easy' ? 0 : DIFFICULTY_UNLOCK_AT[k];
        this.toast(DIFFICULTY_RELEASED[k] ? `${prevLabel} ${need}단계를 깨면 열려요` : '다음 업데이트에서 열려요');
        return;
      }
      this.scene.restart();
    });

    // ── 단계 선택 + 권장 전투력
    // 제작자 요청(2026-11-22): 단계 이름 아래에는 권장 전투력만
    // 1.1.0 나무 표지판(기획팀 재질 3종: 로비 단계 표지판 = 나무), 그림이 없으면 임시 나무 무늬
    matPlate(this, 360, 994, 660, 84, 'wood');
    this.add.rectangle(360, 994, 560, 64, 0x1a0c04, 0.55); // 밝은 나무 위 초록·노랑 판정 글자가 잘 보이게 가운데만 어둡게
    const stageText = text(this, 360, 976, '', TYPE.body, COLOR.text, true, true).setOrigin(0.5);
    const cpLine = text(this, 360, 1014, '', TYPE.tiny, COLOR.text, true, true).setOrigin(0.5);
    const arrow = (dir: -1 | 1) => {
      const tri = this.add.triangle(360 + dir * 290, 994, 0, -26, 0, 26, dir * 32, 0, 0xffe39a).setStrokeStyle(4, COLOR.outline);
      // 왼쪽 화살표는 꼭짓점이 음수 좌표라 도형 자체의 누르는 영역이 오른쪽으로 밀림(제작자 버그 제보 2026-11-22)
      // → 화살표 그림 위에 넓은 투명 영역을 따로 깔아 누른다
      const hit = this.add.zone(344 + dir * 306, 994, 84, 94); // 그림 가운데(왼쪽 38 · 오른쪽 650)
      hit.setInteractive({ useHandCursor: true }).on('pointerdown', () => {
        if (this.ch2) {
          const n2 = this.ch2Stage + dir;
          if (n2 < 1 || n2 > CH2_STAGE_COUNT) return;
          this.ch2Stage = n2;
          return void this.scene.restart();
        }
        const nx = this.stageId + dir;
        if (nx < 1 || nx > maxStage(curDiff)) return;
        this.stageId = nx;
        this.scene.restart();
      });
      return tri;
    };
    const prev = arrow(-1);
    const next = arrow(1);
    const unlocked = this.devDiff ? [1] : dp.unlocked;
    const s = s0;
    const isOpen = unlocked.includes(this.stageId);
    const cleared = p.difficulty[curDiff].cleared.includes(this.stageId);
    stageText.setText(`${this.stageId}단계 — ${s ? s.name : '준비 중'}`);
    // 어려움: 단계 이름·특수 기믹·최초 클리어 루비·최고 기록(기획서 9장)
    const hs = stageRule(curDiff, this.stageId); // 어려움·매우 어려움(2026-11-26)
    const bestMs = p.difficulty[curDiff].best?.[String(this.stageId)];
    const bestTxt = bestMs ? ` · 최고 ${Math.floor(bestMs / 60000)}:${String(Math.floor(bestMs / 1000) % 60).padStart(2, '0')}` : '';
    if (hs) {
      stageText.setText(curDiff === 'extreme' ? `매우 어려움 ${this.stageId} — ${hs.title}` : `어려움 ${this.stageId} — ${hs.title}`);
      const badgeKey = curDiff === 'extreme' ? 'badge-extreme' : 'badge-hard';
      if (this.textures.exists(badgeKey)) this.add.image(360 - stageText.width / 2 - 24, 976, badgeKey).setDisplaySize(38, 38);
    }
    const rec = recommendedCp(this.stageId, curDiff);
    const v = cpVerdict(lo.cp, rec);
    cpLine.setText(`권장 전투력 ${shownPower(rec)} · 현재 ${shownPower(lo.cp)} — ${v.text}`).setColor(v.color);
    void cleared;
    void bestTxt;
    prev.setAlpha(this.stageId > 1 ? 1 : 0.3);
    next.setAlpha(this.stageId < maxStage(curDiff) ? 1 : 0.3);
    const ch2Go = this.ch2 && ch2DiffStageOpen(p, this.ch2Diff, this.ch2Stage);
    const ch2Hard = this.ch2 && this.ch2Diff === 'hard';
    // 어려움이면 단계 이름 앞에 "어려움", 잠김 안내도 어려움 단계로
    const ch2LockLine = ch2Hard ? `어려움 2-${this.ch2Stage - 1}을 깨면 열려요` : `2-${this.ch2Stage - 1}을 깨면 열려요`;
    if (this.ch2) {
      const st2 = STAGES.find((x) => x.id === 20 + this.ch2Stage);
      stageText.setText(`${ch2Hard ? `어려움 2-${this.ch2Stage}` : `2-${this.ch2Stage}`} — ${st2?.name ?? ''}`).setColor(ch2Hard ? '#d9a6ff' : '#ffffff');
      cpLine.setText(ch2Go ? `권장 편대 전투력 ${shownPower(ch2DiffRecCp(this.ch2Stage, this.ch2Diff))}` : ch2LockLine).setColor('#ffffff');
      prev.setAlpha(this.ch2Stage > 1 ? 1 : 0.3);
      next.setAlpha(this.ch2Stage < CH2_STAGE_COUNT ? 1 : 0.3);
    }

    // ── 전투 시작(행동력 5, 부족하면 안내)
    const canGo = this.ch2 ? ch2Go : !!s && isOpen;
    const go = () => {
      if (this.ch2) return void (ch2Go ? this.scene.start('formation', { stage: this.ch2Stage, diff: this.ch2Diff }) : this.lockedBanner(ch2LockLine));
      // 로비 튜토리얼: 행동력 없이 쉬움 1단계로(첫 이용자가 행동력 때문에 막히지 않게). 재도전·다음 단계는 평소처럼 행동력을 씀
      if (this.lobbyTut) return void this.scene.start('game', { stageId: 1, difficulty: 'easy' });
      if (canGo) enterBattle(this, { stageId: this.stageId, difficulty: curDiff }, { free: !!this.devDiff });
    };
    // 로비 튜토리얼 동안은 "게임 시작"(안내 문구와 같은 이름) · 행동력 0
    // 앱인토스(toss-growth): '전투 시작' 오른쪽 빈자리에 '랭킹'(토스 게임센터 리더보드, 토스앱 5.221.0+).
    // 오른쪽 칸 줄은 축제 기간에 넘친 '출석'이 쓰고 그 아래는 단계 상자 판이라 여기에 둔다. 로비 튜토리얼 중에는 숨김
    // iOS(1.1.0): 같은 자리에 게임센터 리더보드. 게임센터를 꺼 둔 기기면 안내
    // 안드로이드(2026-12-22): 같은 자리에 Play 게임즈 랭킹(iOS와 같은 리더보드 4개). 리더보드 ID가 없는 빌드는 버튼 없음
    // (12/24: 여는 동작은 rankingOpener 하나 — 스토어 이벤트 링크 dragonforce://ranking도 같은 걸 씀)
    if (import.meta.env.VITE_PLATFORM === 'ios' && !this.lobbyTut) void import('../systems/gameCenter').then((m) => m.syncProgress()); // 업적·리더보드 진행 보내기(바뀐 것만)
    if (import.meta.env.VITE_PLATFORM === 'android' && !this.lobbyTut && pgsConfigured()) void import('../systems/playGames').then((m) => m.syncProgress());
    const openRanking = this.lobbyTut ? null : this.rankingOpener();
    if (openRanking) iconTile(this, 652, 1070, 'ic-trophy', { size: 68, label: '랭킹', onClick: openRanking });
    // 1.0.9 던전 칸(기획서 v0.3 2-1): 전투 시작 (275,1088) 350×80 · 던전 (532,1088) 140×80. 로비 튜토리얼 중에는 예전 배치
    const withDungeon = !this.lobbyTut;
    const startBtn: KitButton = button(this, withDungeon ? 275 : 360, 1088, withDungeon ? 350 : 420, 80, this.lobbyTut ? '게임 시작' : this.ch2 ? (ch2Go ? '출전 편대' : '잠김') : !s ? '준비 중' : !isOpen ? '잠김' : '전투 시작', go, {
      kind: 'cta', size: withDungeon ? 34 : 36, icon: canGo || this.lobbyTut ? 'ic-swords' : undefined, sub: this.lobbyTut ? '쉬움 1단계 · 행동력 0' : this.ch2 ? (ch2Go ? (ch2Hard ? `챕터 2 어려움  2-${this.ch2Stage}` : `챕터 2  2-${this.ch2Stage}`) : undefined) : canGo ? `${DIFFICULTY_LABEL[curDiff]} · 행동력 ${this.devDiff ? 0 : STAMINA.entryCost}` : undefined,
    });
    startBtn.setEnabled(canGo);
    if (canGo) this.tweens.add({ targets: startBtn.root, scale: 1.03, yoyo: true, repeat: -1, duration: 900, ease: 'Sine.InOut' });
    if (withDungeon) this.dungeonButton(p, now);
    if (dgTick.resolved) this.time.delayedCall(300, () => this.toast('지난 던전 판의 보상을 받았어요'));

    // ── 하단 탭
    navBar(this, navTabsWithAlerts('lobby'), 'lobby', (k) => {
      if (k !== 'lobby') goTab(this, k);
    }).setY(offY(this)); // 하단 메뉴는 실제 화면 맨 아래에(세로가 긴 화면)

    this.input.keyboard?.on('keydown-ENTER', go);
    if (dev) this.devTools();
    if (PLATFORM === 'web' && !DEMO) this.watchNewBuild();
    // 클라우드 저장: 이 기기와 서버 기록이 둘 다 바뀌었으면 고르기(자동 덮어쓰기 금지)
    if (cloud.conflict) this.openCloudChoice();
    else if (this.lobbyTut) this.drawLobbyTutorial(startBtn); // 튜토리얼 중엔 로비 팝업 없음
    else {
      // 1.1.0: 로비 한 번에 팝업 하나, 출석·패스 권유는 하루 하나(src/data/lobbyPopups.ts)
      const day = kstDay(gameNow());
      runLobbyPopups([
        ['notice', (t) => this.maybeNotice(t)], // ch2-notice: 운영 공지(기본 꺼짐, version.json inAppNotice)
        ['unlock', (t) => this.maybeUnlockPopup(t)],
        ['ch2', (t) => this.maybeCh2Popup(t)],
        ['ch2hard', (t) => this.maybeCh2HardPopup(t)],
        ['bigNum', (t) => this.maybeBigNumNotice(t)], // 1.1.3 숫자 ×10 안내(해금 다음, 권유보다 앞)
        ['runeGift', (t) => this.maybeRuneGiftPopup(t)],
        ['dungeon', (t) => this.maybeDungeonPopup(t)],
        ['levelPromo', (t) => this.maybeLevelPromo(t)],
        ['ndPass', (t) => this.maybeNdPassPopup(t)],
        ['attendance', (t) => this.maybeAttendancePopup(t)],
      ], { dailyDone: () => loadSettings().dailyPopDay === day, markDaily: () => saveSettings({ ...loadSettings(), dailyPopDay: day }) });
      const watch = () => {
        if (cloud.conflict && this.scene.isActive()) this.openCloudChoice();
      };
      cloud.onChange(watch);
      this.events.once('shutdown', () => cloud.listeners.splice(cloud.listeners.indexOf(watch) >>> 0, 1));
    }
  }

  /**
   * 로비 튜토리얼(1.0.5): 화면 전체를 어둡게 덮어 다른 버튼을 막고, "게임 시작"만 위로 올려 깜빡이는 화살표로 강조.
   * 아래 작은 "튜토리얼 건너뛰기"를 누르면 완료로 기록하고 로비를 정상으로 다시 그린다. 새 그림 없음(도형·문구).
   */
  private drawLobbyTutorial(startBtn: KitButton): void {
    const oy = offY(this);
    // 아래 버튼을 모두 막음. 순수 검정(0x000000)은 이 렌더러에서 반투명이 거의 안 보여 아주 어두운 남색으로
    this.add.rectangle(360, 640 + oy, 720, fullH(this), 0x10131f, 0.86).setInteractive().setDepth(1100);
    startBtn.root.setDepth(1110);
    const glow = this.add.rectangle(startBtn.root.x, startBtn.root.y, 440, 100).setStrokeStyle(6, 0xffd34d, 1).setDepth(1109);
    this.tweens.add({ targets: glow, alpha: 0.25, duration: 520, yoyo: true, repeat: -1 });
    text(this, 360, startBtn.root.y - 190, LOBBY_TUT_TEXT, TYPE.heading, COLOR.gold, true, true).setOrigin(0.5).setDepth(1110).setWordWrapWidth(620).setAlign('center');
    const arrow = this.add.triangle(360, startBtn.root.y - 100, -30, -24, 30, -24, 0, 22, 0xffd34d).setStrokeStyle(4, COLOR.outline).setDepth(1110);
    this.tweens.add({ targets: arrow, y: arrow.y + 18, duration: 420, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    const skip = text(this, 360, startBtn.root.y - 300, '튜토리얼 건너뛰기 ›', TYPE.tiny, COLOR.textSub, true, true).setOrigin(0.5).setDepth(1110);
    skip.setInteractive({ useHandCursor: true }).on('pointerup', () => {
      Progress.skipLobbyTutorial();
      this.scene.restart();
    });
  }

  /**
   * 난이도 해금 연출(2026-11-24): 쉬움 10단계를 처음 깨고 로비에 오면 한 번. "도전하기"는 그 난이도 1단계를 고른 로비로.
   * 연출을 닫은 뒤에 출석 팝업이 이어서 뜬다.
   */
  /**
   * 게임 안 공지(ch2-notice): 개인정보처리방침 개정 30일 공지. 꺼져 있으면(기본) 바로 then — 화면 · 저장 변화 없음.
   * 글은 분석팀 문구(기획팀 검토판), 날짜는 version.json. 웹 · iOS · 안드로이드는 처리방침 단추, 토스는 외부 링크 금지라 단추 없음.
   */
  private maybeNotice(then: () => void): void {
    const n = DEMO ? null : noticeDue();
    if (!n) return then();
    markNoticeSeen(n.id);
    const m = modal(this, 640, 760, `개인정보처리방침이 바뀌어요(${noticeDate(n.date)} 시행)`, { material: 'parch', ribbonArt: 'wood', depth: 900 });
    m.body(text(this, 0, -290, '게임을 더 좋게 고치려고 이용 기록(어느 단계에서 멈추는지 등)을 모아요. 이름·이메일·위치는 담지 않고 90일 뒤 자동으로 지워요. 설정에서 "사용 통계 보내기"를 끄면 보내지 않아요. 안드로이드에는 원할 때 쓰는 Google 로그인이 생겨요. 자세한 내용은 개인정보처리방침에서 볼 수 있어요.', TYPE.caption, 0x3b2a1a, true).setOrigin(0.5, 0).setAlign('left').setWordWrapWidth(540).setLineSpacing(8));
    if (PLATFORM !== 'toss') {
      const url = `${LEGAL_BASE}privacy${loadSettings().lang === 'ko' ? '' : '-en'}.html`; // 일본어 · 번체는 영어판(방침 9절)
      m.body(button(this, 0, 200, 320, 64, '개인정보처리방침', () => window.open(url, '_system'), { kind: 'secondary', size: TYPE.caption }).root);
    }
    m.body(button(this, 0, 290, 240, 72, '확인', () => m.close(), { kind: 'metal', size: TYPE.caption }).root);
    m.box.once('destroy', () => then());
  }

  /** 웹 새 버전 안내(ch2-notice ①②, src/data/buildCheck.ts): 로비에 들어올 때 10분에 한 번 build.json 비교 → 새 묶음이면 아래쪽 띠 */
  private watchNewBuild(): void {
    let bar: Phaser.GameObjects.Container | null = null;
    const show = () => {
      if (bar || !this.scene.isActive()) return;
      const y = 1100 + offY(this);
      bar = this.add.container(360, y).setDepth(950);
      bar.add(this.add.rectangle(0, 0, 680, 72, 0x10131f, 0.92).setStrokeStyle(3, COLOR.gold));
      bar.add(text(this, -320, 0, '새 버전이 나왔어요', TYPE.caption, COLOR.text, true).setOrigin(0, 0.5));
      bar.add(button(this, 220, 0, 220, 56, '다시 열기', () => window.location.reload(), { kind: 'cta', size: TYPE.tiny }).root);
    };
    if (isStale()) return show();
    const off = onStale(show);
    this.events.once('shutdown', off);
    void checkBuild(__BUILD_ID__);
  }

  /** 1.1.3 "숫자가 커졌어요"(기획팀 ② 확정본): 기존 이용자에게 1번. 양피지 판, 나무 간판 제목, 금속 버튼 하나 */
  private maybeBigNumNotice(then: () => void): void {
    if (DEMO || loadSettings().bigNum !== 'pending') return then();
    saveSettings({ ...loadSettings(), bigNum: 'done' });
    const m = modal(this, 620, 420, '숫자가 커졌어요', { material: 'parch', ribbonArt: 'wood', depth: 900 });
    // 영어는 첫 줄이 두 줄로 접혀서, 둘째 줄은 첫 줄 아래 끝에서 띄워 놓는다
    const l1 = text(this, 0, -60, '공격력, 체력, 전투력을 10배 큰 숫자로 보여 줘요', TYPE.caption, 0x3b2a1a, true).setOrigin(0.5, 0).setAlign('center').setWordWrapWidth(540);
    m.body(l1);
    m.body(text(this, 0, -60 + l1.displayHeight + 18, '실제 강함과 밸런스는 그대로예요', TYPE.caption, 0x3b2a1a, true).setOrigin(0.5, 0).setAlign('center').setWordWrapWidth(540));
    m.body(button(this, 0, 120, 240, 76, '확인', () => m.close(), { kind: 'metal', size: TYPE.caption }).root);
    m.box.once('destroy', () => then());
  }

  private maybeUnlockPopup(then: () => void): void {
    const d = DEMO ? null : pendingDifficultyUnlock(Progress.load());
    if (!d) return then();
    Progress.markUnlockSeen(d);
    const prev = DIFFICULTIES[DIFFICULTIES.indexOf(d) - 1];
    const n = d === 'easy' ? 0 : DIFFICULTY_UNLOCK_AT[d];
    difficultyUnlock(this, {
      title: `${DIFFICULTY_LABEL[d]} 모드 해금!`,
      sub: `${DIFFICULTY_LABEL[prev]} ${n}단계 돌파! 이제 ${DIFFICULTY_LABEL[d]} 1단계에 도전할 수 있어요`,
      detail: `${DIFFICULTY_LABEL[d]} 1단계 권장 전투력 ${shownPower(recommendedCp(1, d))}`, // 부가 설명 줄("단계마다 새로운 기믹 · 처음 깰 때 루비 보상")은 뺌(제작자 11/25)
      color: d === 'hard' ? 0xff5a4a : 0xb04aff,
      goLabel: '도전하기',
    }, () => {
      Progress.selectDifficulty(d);
      this.devDiff = null;
      this.stageId = 1;
      this.scene.restart();
    }, then);
  }

  /**
   * 계정 레벨 축하 팝업(2026-11-26 제작자): 5·10·15·20·25·30레벨이 되면 로비에서 한 번 — 축하 + 드래곤 패스·패키지 권유.
   * 한 번에 여러 단계를 넘었으면 가장 높은 것만 보여 주고 나머지는 본 것으로. 결제가 없는 빌드(웹·토스)는 띄우지 않는다.
   */
  private maybeLevelPromo(then: () => void): void {
    if (DEMO || !(purchases.available || devMode())) return then();
    const p = Progress.load();
    const lv = accountLevel(p).level;
    const due = LV_PROMO.filter((n) => n <= lv && !tipSeen(`lv-promo-${n}`));
    if (!due.length) return then();
    for (const n of due) markTip(`lv-promo-${n}`);
    const n = due[due.length - 1];
    const pk = PACKAGES[LV_PROMO.indexOf(n) % PACKAGES.length];
    const royalFirst = n >= 20; // 높은 레벨일수록 로열 패스를 먼저 권함
    playSfx(this, 'sfx-upgrade');
    const m = modal(this, 690, 860, `계정 레벨 ${n} 달성!`, { closeOnBackdrop: true, ribbonColor: COLOR.gold, depth: 900 });
    // 축하 문장 그림(2026-11-26 Higgsfield): 가운데 둥근 판에 레벨 숫자
    if (this.textures.exists('lvup-crest')) {
      const crest = this.add.image(0, -270, 'lvup-crest');
      crest.setScale(560 / crest.width);
      m.body(crest);
      m.body(text(this, -14, -284, String(n), 64, 0x7a3a00, true, true).setOrigin(0.5));
    } else m.body(text(this, 0, -270, '축하드립니다!', TYPE.title, COLOR.gold, true, true).setOrigin(0.5));
    m.body(text(this, 0, -122, '축하드립니다! ' + (n >= 20 ? '여기까지 온 용사님께 드리는 특별 제안' : '더 빠르게 강해지고 싶다면 지금이 기회예요'), TYPE.caption, COLOR.text, true, true).setOrigin(0.5));
    const card = (x: number, icon: string, title: string, line1: string, line2: string, go: () => void, kind: 'magic' | 'cta' | 'growth') => {
      const g = this.add.graphics();
      g.fillStyle(0x2b2442, 1).fillRoundedRect(x - 102, -86, 204, 330, 18);
      g.lineStyle(3, COLOR.gold, 0.9).strokeRoundedRect(x - 102, -86, 204, 330, 18);
      m.body(g);
      if (this.textures.exists(icon)) m.body(this.add.image(x, -10, icon).setDisplaySize(110, 110));
      m.body(text(this, x, 70, title, 22, COLOR.gold, true, true).setOrigin(0.5));
      m.body(text(this, x, 104, line1, 19, 0xffe14d, true, true).setOrigin(0.5));
      m.body(text(this, x, 134, line2, 14, COLOR.textSub, true, true).setOrigin(0.5).setAlign('center'));
      m.body(button(this, x, 198, 170, 58, '보러 가기', () => { m.close(); go(); }, { kind, size: TYPE.caption }).root);
    };
    card(-215, royalFirst ? 'pass-royal' : 'pass-premium', '드래곤 패스', `최대 ${passValuePct('royal', priceKrw(PASS.productId.royal)).toLocaleString()}% 가치`, '시즌마다 새 보상', () => this.scene.start('pass'), 'magic');
    card(0, this.textures.exists('ruby-pack-5') ? 'ruby-pack-5' : 'ui-ruby', '루비 패스', `${rubyPassValuePct(priceKrw(RUBY_PASS.productId)).toLocaleString()}% 가치`, '레벨만 올려도\n루비가 쏟아져요', () => this.scene.start('rubypass'), 'cta');
    card(215, ['pkg-dragon', 'pkg-gear', 'pkg-rune'][PACKAGES.indexOf(pk)] ?? 'pkg-dragon', pk.name, priceText(pk.productId), '계정당 1회 한정', () => this.scene.start('shop', { focus: 'package' }), 'growth');
    m.body(button(this, 0, 340, 260, 64, '닫기', () => m.close(), { kind: 'secondary', size: TYPE.caption }).root);
    m.box.once('destroy', then); // 닫으면 이어서 출석 팝업
  }

  /**
   * 신규 드래곤 패스 로비 팝업(제작자 요청 11/30): 규칙은 ndPopupDue(src/data/ndPass.ts). 다른 로비 팝업과 겹치면 차례로(닫으면 다음 팝업).
   * 그림은 기존 드래곤 초상화(바하무트 + 신규 5종)를 다시 씀.
   */
  private maybeNdPassPopup(then: () => void): void {
    const now = gameNow();
    const p = Progress.load();
    const mine = ndRec(p).id === ND_PASS.id;
    // 1.1.3(제작자·관리자팀 2026-12-17 "1레벨부터 보여야"): 토스는 결제 상태와 상관없이 띄움(무료 줄 기어스 해금, 결제 준비 중이면 패스 화면이 안내). 웹은 그대로 안 띄움
    const payments = purchases.available || devMode() || PLATFORM === 'toss';
    const tutorial = lobbyTutorialDue(p); // 로비 튜토리얼 중(쉬움 1단계 클리어·건너뛰기 전)이면 안 띄움(이 함수는 튜토리얼 중엔 불리지도 않음)
    const due = !DEMO && ndPopupDue({ now, purchased: mine && (ndRec(p).pass || ndRec(p).top), payments, tutorial, hideUntil: loadSettings().ndPopHideUntil, shownThisRun: ndPopupShown });
    // 챕터 2 패스(ch2-pass, 기획 v0.2 4-3): 한 번 켤 때 하나 — nd1이 7일 이하 남고 안 산 계정이면 nd1, 아니면 챕터 2 패스
    const c2 = c2Rec(p);
    const c2Due = !DEMO && c2PopupDue({ now, visible: c2Visible(p, now), purchased: c2.id !== '' && (c2.pass || c2.top), payments, tutorial, hideUntil: loadSettings().c2PopHideUntil ?? 0, shownThisRun: ndPopupShown });
    const which = pickPassPopup({ nd1Due: due, nd1DaysLeft: Math.max(0, Math.ceil((ndEnd() - now) / 86_400_000)), c2Due });
    if (!which) return then();
    ndPopupShown = true;
    if (which === 'c2') return this.showC2PassPopup(then);
    const m = modal(this, 660, 880, '신규 드래곤 패스', { closeOnBackdrop: true, ribbonColor: COLOR.gold, depth: 900 });
    let leaving = false; // 패스 화면으로 가면 다음 로비 팝업은 이번에 띄우지 않음(돌아왔을 때 로비가 다시 확인)
    const go = () => { leaving = true; m.close(); this.scene.start('ndpass'); };
    if (this.textures.exists(`portrait-${ND_PASS.legendary}`)) {
      const big = this.add.image(0, -200, `portrait-${ND_PASS.legendary}`).setDisplaySize(250, 250).setInteractive({ useHandCursor: true });
      big.on('pointerup', go);
      m.body(big);
    }
    const others = ND_PASS.newDragons.filter((id) => id !== ND_PASS.legendary);
    others.forEach((id, i) => {
      if (this.textures.exists(`portrait-${id}`)) m.body(this.add.image(-165 + i * 110, -20, `portrait-${id}`).setDisplaySize(92, 92));
    });
    const left = Math.max(0, Math.ceil((ndEnd() - now) / 86_400_000));
    m.body(text(this, 0, 70, `새 드래곤 5종 등장! 남은 ${left}일`, TYPE.heading, COLOR.gold, true, true).setOrigin(0.5));
    m.body(text(this, 0, 118, `${DRAGONS[ND_PASS.freeDragon].short} 무료 해금 · 영웅 1종 골라 해금 · 바하무트 즉시 해금`, TYPE.tiny, COLOR.text, true, true).setOrigin(0.5));
    if (CASH_SHOP) m.body(text(this, 0, 156, `최대 ${ndMaxValuePct().toLocaleString()}% 가치`, TYPE.caption, 0xffe14d, true, true).setOrigin(0.5)); // 토스 결제 미지원이면 유료 가치 문구 없음
    m.body(button(this, 0, 250, 360, 80, '보러 가기', go, { kind: 'cta', size: TYPE.caption }).root);
    m.body(button(this, 0, 350, 300, 60, '3일 동안 보지 않기', () => {
      saveSettings({ ...loadSettings(), ndPopHideUntil: ndPopupHideUntil(gameNow()) });
      m.close();
    }, { kind: 'secondary', size: TYPE.tiny }).root);
    m.body(button(this, 280, -400, 64, 64, '✕', () => m.close(), { kind: 'secondary', size: TYPE.caption }).root);
    m.box.once('destroy', () => { if (!leaving) then(); }); // 닫으면 이어서 다음 팝업
  }

  /**
   * 10·20단계 클리어 축하(2026-11-26 제작자): 쉬움·어려움 10·20단계를 처음 깨서 룬 상자 10회권이 선물함에 들어갔으면 한 번.
   * 여러 개가 한꺼번이면(소급 지급) 한 창에 모아서. "선물함 가기"는 선물함으로.
   */
  /** 챕터 2(12/21 제작자, 12/22 관리자팀): 쉬움 20을 깨면 개봉권 10장을 선물함에(드래곤 수 상관없이 한 번만). 배너는 열렸을 때 한 번 */
  private maybeCh2Popup(then: () => void): void {
    if (DEMO) return then();
    const r = grantCh2Unlock(Progress.load(), gameNow());
    if (r.added) Progress.save(r.progress);
    // 배너는 열렸을 때만(12/22: 쉬움 20만 깨고 잠긴 사람은 선물만 받고, 3마리가 되면 그때 배너)
    const b = ch2OpenBanner(r.progress, r.ticketsAdded);
    if (!b.show) return then();
    Progress.save(markCh2OpenSeen(r.progress));
    playSfx(this, 'sfx-reward-rare');
    const m = modal(this, 660, 640, '챕터 2 열림!', { closeOnBackdrop: true, ribbonColor: 0xd84315, depth: 900 });
    if (this.textures.exists('ui-ticket')) {
      const im = this.add.image(0, -110, 'ui-ticket').setDisplaySize(150, 150);
      m.body(im);
      this.tweens.add({ targets: im, scale: im.scale * 1.08, duration: 800, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    }
    const chName = text(this, 0, 20, '챕터 2: 성벽 방어전', TYPE.title, COLOR.gold, true, true).setOrigin(0.5); // 처음 열릴 때 안내는 전체 이름(제작자 12/24)
    fitTexts(chName, 600); // 영어 등 긴 이름이 창 밖으로 안 나가게
    m.body(chName);
    m.body(text(this, 0, 90, b.tickets ? `새 전장이 열렸어요! 세 드래곤으로 성벽을 지켜요
선물함에 무료 드래곤 개봉권 ${CH2_UNLOCK.tickets}장을 넣어드렸어요!` : '새 전장이 열렸어요! 세 드래곤으로 성벽을 지켜요', TYPE.caption, COLOR.text, true, true).setOrigin(0.5).setAlign('center').setLineSpacing(6));
    m.body(button(this, -140, 210, 240, 72, '선물함 가기', () => { m.close(); this.scene.start('gifts'); }, { kind: 'secondary', size: TYPE.caption }).root);
    m.body(button(this, 140, 210, 240, 72, '챕터 2로', () => { m.close(); this.ch2 = true; this.scene.restart(); }, { kind: 'growth', size: TYPE.caption }).root);
    m.box.once('destroy', then);
  }

  /** 챕터 2 어려움 열림(12/22 관리자팀): 열렸을 때 로비에서 한 번. [어려움으로]는 챕터 2 어려움 탭으로 */
  private maybeCh2HardPopup(then: () => void): void {
    if (DEMO) return then();
    const p0 = Progress.load();
    if (!ch2HardNoticeDue(p0)) return then();
    Progress.save(markCh2HardNotice(p0)); // 계정 저장(mailbox.granted)에 남김 → 기기를 바꿔도 한 번만
    playSfx(this, 'sfx-reward-rare');
    const m = modal(this, 660, 600, '챕터 2 어려움 열림!', { closeOnBackdrop: true, ribbonColor: 0x6a1b9a, depth: 900 });
    if (this.textures.exists('badge-hard')) {
      const im = this.add.image(0, -100, 'badge-hard').setDisplaySize(160, 160);
      m.body(im);
      this.tweens.add({ targets: im, scale: im.scale * 1.08, duration: 800, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    }
    m.body(text(this, 0, 30, '새 난이도가 열렸어요!', TYPE.title, COLOR.gold, true, true).setOrigin(0.5));
    m.body(text(this, 0, 96, '더 강한 몬스터가 성벽으로 몰려와요', TYPE.caption, COLOR.text, true, true).setOrigin(0.5).setAlign('center'));
    m.body(button(this, -140, 190, 240, 72, '닫기', () => m.close(), { kind: 'secondary', size: TYPE.caption }).root);
    m.body(button(this, 140, 190, 240, 72, '어려움으로', () => { m.close(); this.ch2 = true; this.ch2Diff = 'hard'; this.ch2Stage = 0; this.scene.restart(); }, { kind: 'growth', size: TYPE.caption }).root);
    m.box.once('destroy', then);
  }

  private maybeRuneGiftPopup(then: () => void): void {
    if (DEMO) return then();
    const p = Progress.load();
    const LABEL: Record<string, string> = { easy: '쉬움', hard: '어려움', extreme: '매우 어려움' };
    const due = RUNE_MILESTONES.filter((m) => p.mailbox.granted.includes(runeGiftId(m.difficulty, m.stageId)) && !tipSeen(`rune-pop-${runeGiftId(m.difficulty, m.stageId)}`));
    if (!due.length) return then();
    for (const m of due) markTip(`rune-pop-${runeGiftId(m.difficulty, m.stageId)}`);
    const names = due.map((m) => `${LABEL[m.difficulty] ?? m.difficulty} ${m.stageId}단계`);
    const total = due.reduce((s, m) => s + runeMilestoneTickets(m.difficulty, m.stageId), 0);
    playSfx(this, 'sfx-reward-rare');
    const m = modal(this, 660, 760, `${names[names.length - 1]} 클리어!`, { closeOnBackdrop: true, ribbonColor: 0x7b3fe4, depth: 900 });
    if (this.textures.exists('rune-reward-pop')) {
      const im = this.add.image(0, -150, 'rune-reward-pop');
      im.setScale(Math.min(560 / im.width, 340 / im.height));
      m.body(im);
      this.tweens.add({ targets: im, scale: im.scale * 1.04, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    }
    m.body(text(this, 0, 60, '축하드립니다!', TYPE.title, COLOR.gold, true, true).setOrigin(0.5));
    m.body(text(this, 0, 128, `${names.join(' · ')} 클리어 보상으로\n룬 상자 ${total}회권을 선물함에 넣어드렸어요!`, TYPE.caption, COLOR.text, true, true).setOrigin(0.5).setAlign('center').setLineSpacing(6));
    m.body(button(this, -140, 270, 240, 72, '닫기', () => m.close(), { kind: 'secondary', size: TYPE.caption }).root);
    m.body(button(this, 140, 270, 240, 72, '선물함 가기', () => { m.close(); this.scene.start('gifts'); }, { kind: 'growth', size: TYPE.caption }).root);
    m.box.once('destroy', then);
  }

  /** 던전 칸(1.0.9): 성 아이콘 + "던전"(남은 횟수 글자는 12/13에 뺌, 계산은 빨간 점용). 남은 게 있으면 빨간 점, 하나도 안 열렸으면 잠김 안내 */
  private dungeonButton(p: ReturnType<typeof Progress.load>, now: number): void {
    const open = (['level', 'equip', 'rune'] as DungeonId[]).some((id) => dungeonUnlocked(p, id));
    const left = open ? totalRunsLeft(p, now) : 0;
    const icon = this.textures.exists('ic-dungeon') ? 'ic-dungeon' : undefined;
    // 1.0.10 제작자: 잠겨 있어도 그냥 "던전"으로 보이고, 누르면 화면 가운데 글자 배너로 여는 조건을 알려 줌
    button(this, 532, 1088, 140, 80, '던전', () => {
      if (open) this.scene.start('dungeon');
      else this.lockedBanner('쉬움 20단계 클리어 시 열려요');
      // 12/13 제작자: 로비에는 '던전'만. 남은 횟수는 던전 화면(세 종류 고르는 곳)에만. 빨간 점은 유지
    }, { kind: 'magic', size: 24, icon: open ? icon : 'ic-lock', alert: open && left > 0 });
  }

  /** 화면 가운데 가로 띠 글자 배너(잠긴 메뉴 안내). 연달아 누르면 앞의 것을 지우고 새로 띄움 */
  /** 1.1.0 로비 화로 그림(lobby-brazier) + 불빛 깜박임. 그림이 없으면 기존 도형 횃불(kit2.torch)과 같은 자리 */
  private brazier(x: number, y: number): void {
    if (!this.textures.exists('lobby-brazier')) {
      torch(this, x, y);
      return;
    }
    const light = this.add.circle(x, y - 40, 86, 0xff8a2a, 0.14);
    this.tweens.add({ targets: light, alpha: 0.05, scale: 0.92, yoyo: true, repeat: -1, duration: 520, ease: 'Sine.InOut' });
    const img = this.add.image(x, y + 70, 'lobby-brazier').setOrigin(0.5, 1);
    img.setScale(150 / img.height);
    // 불꽃 자리에만 더하기 빛을 겹쳐 흔들림(그림 불꽃은 그대로)
    const flick = this.add.ellipse(x, y - 42, 54, 66, 0xffb040, 0.35).setBlendMode(Phaser.BlendModes.ADD);
    this.tweens.add({ targets: flick, scaleY: 1.2, scaleX: 0.85, alpha: 0.15, yoyo: true, repeat: -1, duration: 280, ease: 'Sine.InOut' });
  }

  /** 로비 '랭킹' 버튼이 하는 일(플랫폼별). 이 빌드 · 기기에서 못 열면 null — 버튼 · 스토어 이벤트 링크가 같이 씀 */
  private rankingOpener(): (() => void) | null {
    if (import.meta.env.VITE_PLATFORM === 'toss') {
      const g = tossGrowth;
      return g?.leaderboardSupported() ? () => void g.openLeaderboard() : null;
    }
    if (import.meta.env.VITE_PLATFORM === 'ios') {
      return () => void import('../systems/gameCenter').then((m) => m.openLeaderboard()).then((r) => r === 'none' && this.scene.isActive() && this.toast('설정 앱에서 Game Center에 로그인하면 랭킹을 볼 수 있어요'));
    }
    if (import.meta.env.VITE_PLATFORM === 'android' && pgsConfigured()) {
      return () => void import('../systems/playGames').then((m) => m.openLeaderboard()).then((r) => r === 'none' && this.scene.isActive() && this.toast('Google Play 게임즈 앱을 설치하거나 업데이트하면 랭킹을 볼 수 있어요'));
    }
    return null;
  }

  private lockedBanner(msg: string): void {
    this.lockedBannerObjs?.forEach((o) => o.destroy());
    const y = 640;
    // 1.1.0: 2팀 공통 재질(돌판 9-slice, src/ui/material.ts) — 그림이 없으면 코드로 만든 돌판
    const band = matPanel(this, 360, y, 660, 120, 'stone', { shadow: true }).setDepth(999);
    const t = text(this, 360, y, msg, TYPE.heading, COLOR.gold, true, true).setOrigin(0.5).setDepth(1000);
    this.lockedBannerObjs = [band, t];
    band.setScale(1, 0.2);
    this.tweens.add({ targets: band, scaleY: 1, duration: 160, ease: 'Back.Out' });
    this.tweens.add({ targets: [band, t], alpha: 0, delay: 1500, duration: 400, onComplete: () => (band.destroy(), t.destroy()) });
  }
  private lockedBannerObjs?: Phaser.GameObjects.GameObject[];

  /**
   * 던전 해금 팝업(1.0.9 기획서 v0.3 5절): 열렸는데 아직 안 본 던전이 있으면 로비에서 한 번. 띄우는 순간 저장(닫기 전에 꺼져도 다시 안 뜸).
   * 여러 개가 한꺼번이면(업데이트 직후) 한 팝업에 목록. 난이도 해금 축하·선물함 알림 다음.
   */
  private maybeDungeonPopup(then: () => void): void {
    if (DEMO) return then();
    const ids = pendingDungeonUnlocks(Progress.load());
    if (!ids.length) return then();
    Dungeons.markSeen(ids);
    playSfx(this, 'sfx-reward-rare');
    const one = ids.length === 1;
    const m = modal(this, 660, one ? 640 : 520 + ids.length * 110, one ? `${DUNGEONS[ids[0]].name}이 열렸어요!` : `던전 ${ids.length}곳이 열렸어요!`, { closeOnBackdrop: true, ribbonColor: 0x7b3fe4, depth: 900 });
    let leaving = false;
    const go = (id?: DungeonId) => {
      leaving = true;
      m.close();
      this.scene.start('dungeon', id ? { focus: id } : {});
    };
    const top = one ? -150 : -((ids.length - 1) * 110) / 2 - 60;
    ids.forEach((id, i) => {
      const y = top + i * 110;
      const art = `dg-card-${id}`;
      if (this.textures.exists(art)) m.body(this.add.image(-230, y, art).setDisplaySize(one ? 150 : 96, one ? 150 : 96));
      else m.body(glyph(this, -230, y, id === 'level' ? 'ic-dragon' : id === 'equip' ? 'ic-gear' : 'ic-crystal', one ? 120 : 80));
      m.body(text(this, -150, y - (one ? 22 : 18), DUNGEONS[id].name, one ? TYPE.heading : TYPE.caption, COLOR.gold, true, true).setOrigin(0, 0.5));
      m.body(text(this, -150, y + (one ? 26 : 20), DUNGEONS[id].blurb, TYPE.tiny, COLOR.text, true, true).setOrigin(0, 0.5));
    });
    const by = one ? 200 : top + ids.length * 110 + 60;
    m.body(text(this, 0, by - 70, '처음 한 번은 행동력 없이 연습할 수 있어요', TYPE.tiny, COLOR.textSub, true, true).setOrigin(0.5));
    m.body(button(this, -140, by, 240, 72, '나중에', () => m.close(), { kind: 'secondary', size: TYPE.caption }).root);
    m.body(button(this, 140, by, 240, 72, '바로 가기', () => go(one ? ids[0] : undefined), { kind: 'magic', size: TYPE.caption }).root);
    m.box.once('destroy', () => { if (!leaving) then(); });
  }

  /** 챕터 2 패스 로비 팝업(ch2-pass): 새 드래곤 그림이 정해지기 전이라 글자와 패스 그림만 */
  private showC2PassPopup(then: () => void): void {
    const m = modal(this, 660, 760, '신화 강림 패스', { closeOnBackdrop: true, ribbonColor: COLOR.gold, depth: 900 });
    let leaving = false;
    const go = () => { leaving = true; m.close(); this.scene.start('c2pass'); };
    const icon = this.textures.exists('pass-royal') ? 'pass-royal' : 'ic-crown';
    if (this.textures.exists(icon)) {
      const big = this.add.image(0, -170, icon).setDisplaySize(220, 220).setInteractive({ useHandCursor: true });
      big.on('pointerup', go);
      m.body(big);
    }
    m.body(text(this, 0, 0, `새 드래곤 5종과 함께! 남은 ${c2DaysLeft(gameNow())}일`, TYPE.heading, COLOR.gold, true, true).setOrigin(0.5));
    m.body(text(this, 0, 50, '챕터 2 판은 점수 100%  챕터 1 판은 50%', TYPE.tiny, COLOR.text, true, true).setOrigin(0.5));
    m.body(button(this, 0, 170, 360, 80, '보러 가기', go, { kind: 'cta', size: TYPE.caption }).root);
    m.body(button(this, 0, 270, 300, 60, '3일 동안 보지 않기', () => {
      saveSettings({ ...loadSettings(), c2PopHideUntil: c2PopupHideUntil(gameNow()) });
      m.close();
    }, { kind: 'secondary', size: TYPE.tiny }).root);
    m.body(button(this, 280, -340, 64, 64, '✕', () => m.close(), { kind: 'secondary', size: TYPE.caption }).root);
    m.box.once('destroy', () => { if (!leaving) then(); });
  }

  /** 로비 "패스" → 드래곤 패스 / 루비 패스 고르기(2026-11-26 제작자) */
  private openPassMenu(): void {
    const p = Progress.load();
    // 신규 드래곤 패스(1.0.5): 기간 안이면 세 번째 칸 — 창을 키우고 칸을 위로
    // 챕터 2 패스(ch2-pass, 기획 v0.2 4-3): 챕터 2가 열린 계정이면 맨 앞, 신규 드래곤 패스가 바로 다음(D-n 표시). 안 열린 계정은 예전 그대로
    const now = gameNow();
    const nd = ndOpen(now);
    const c2 = c2Visible(p, now);
    const rows = 2 + (nd ? 1 : 0) + (c2 ? 1 : 0);
    const dy = -(rows - 2) * 95;
    const m = modal(this, 640, 180 + rows * 190, '패스', { closeOnBackdrop: true, ribbonColor: COLOR.gold, depth: 900 });
    // free: 지금 받을 수 있는 무료 칸 수 — 있으면 가치 줄 아래에 초록 안내(2026-11-26 제작자: 유료라고 생각해 안 누를 수 있어서)
    const row = (y: number, icon: string, title: string, sub: string, alert: boolean, free: number, go: () => void) => {
      const g = this.add.graphics();
      g.fillStyle(0x2b2442, 1).fillRoundedRect(-280, y - 80, 560, 160, 20);
      g.lineStyle(3, COLOR.gold, 0.9).strokeRoundedRect(-280, y - 80, 560, 160, 20);
      m.body(g);
      if (this.textures.exists(icon)) m.body(this.add.image(-200, y, icon).setDisplaySize(124, 124));
      m.body(text(this, -120, y - (free ? 40 : 26), title, TYPE.heading, COLOR.gold, true, true).setOrigin(0, 0.5));
      m.body(text(this, -120, y + (free ? 2 : 18), sub, TYPE.tiny, COLOR.text, true, true).setOrigin(0, 0.5));
      if (free) {
        const note = text(this, -120, y + 40, `무료 보상 ${free}개가 기다리고 있어요!`, 18, COLOR.ok, true, true).setOrigin(0, 0.5);
        m.body(note);
        this.tweens.add({ targets: note, alpha: 0.55, duration: 700, yoyo: true, repeat: -1 });
      }
      if (alert) m.body(text(this, 250, y - 56, '!', 30, COLOR.danger, true, true).setOrigin(0.5));
      const hit = this.add.rectangle(0, y, 560, 160, 0xffffff, 0.001).setInteractive({ useHandCursor: true });
      hit.on('pointerup', () => { m.close(); go(); });
      m.body(hit);
    };
    const at = (i: number) => -100 + dy + i * 190;
    let slot = 0;
    const ySet = { c2: 0, nd: 0, pass: 0, ruby: 0 };
    if (c2) { ySet.c2 = at(slot++); if (nd) ySet.nd = at(slot++); }
    ySet.pass = at(slot++);
    ySet.ruby = at(slot++);
    if (nd && !c2) ySet.nd = at(slot++);
    if (c2) {
      const cp = syncC2(p, now);
      const ready = claimableC2(cp, now);
      row(ySet.c2, this.textures.exists('pass-royal') ? 'pass-royal' : 'ic-crown', '신화 강림 패스', `남은 ${c2DaysLeft(now)}일  30레벨  새 드래곤 5종`, ready.length > 0, ready.filter((c) => c.t === 'free').length, () => this.scene.start('c2pass'));
      const tag = text(this, 200, ySet.c2 - 56, 'NEW', 22, 0xff5a5a, true, true).setOrigin(0.5);
      m.body(tag);
      this.tweens.add({ targets: tag, scale: 1.15, duration: 500, yoyo: true, repeat: -1 });
    }
    row(ySet.pass, this.textures.exists('pass-royal') ? 'pass-royal' : 'ic-crown', '드래곤 패스', CASH_SHOP ? `28일 시즌 · 최대 ${passValuePct('royal', priceKrw(PASS.productId.royal)).toLocaleString()}% 가치` : '28일 시즌 · 레벨 보상', claimablePass(syncPass(p, gameNow())).length > 0, claimablePass(syncPass(p, gameNow())).filter((c) => c.t === 'free').length, () => this.scene.start('pass'));
    row(ySet.ruby, this.textures.exists('ruby-pack-5') ? 'ruby-pack-5' : 'ui-ruby', '루비 패스', CASH_SHOP ? `계정 레벨 보상 · ${rubyPassValuePct(priceKrw(RUBY_PASS.productId)).toLocaleString()}% 가치` : '계정 레벨 보상', claimableRubyPass(p).length > 0, claimableRubyPass(p).filter((c) => c.t === 'free').length, () => this.scene.start('rubypass'));
    if (nd) {
      const np = syncNd(p, now);
      const ready = claimableNd(np, now);
      const left = Math.max(0, Math.ceil((ndEnd() - now) / 86_400_000));
      row(ySet.nd, `portrait-${ND_PASS.legendary}`, '신규 드래곤 패스', `남은 ${left}일 · ${DRAGONS[ND_PASS.freeDragon].short} 무료 해금${CASH_SHOP ? ` · 최대 ${ndMaxValuePct().toLocaleString()}% 가치` : ''}`, ready.length > 0, ready.filter((c) => c.t === 'free').length, () => this.scene.start('ndpass'));
      const tag = text(this, 200, ySet.nd - 56, c2 ? `D-${left}` : 'NEW', 22, 0xff5a5a, true, true).setOrigin(0.5);
      m.body(tag);
      this.tweens.add({ targets: tag, scale: 1.15, duration: 500, yoyo: true, repeat: -1 });
    }
  }

  /**
   * 접속 출석 팝업(참고 UI 비교 2026-11-22): 오늘 출석을 아직 안 받았으면 로비에 처음 들어올 때 한 번(앱을 켤 때마다).
   * 이번 주 7칸(오늘 강조)만 보여 주고, "받기"는 보상 화면 출석 탭으로 가서 같은 흐름으로 받는다(카드 고르기 날 포함).
   */
  private maybeAttendancePopup(then: () => void = () => {}): void {
    const now = gameNow();
    const p = Progress.load();
    const st = attendanceState(p, now);
    const day = new Date(now).toDateString();
    if (st.claimedToday || attendancePopupShown === day || DEMO) return then();
    attendancePopupShown = day;
    const m = modal(this, 640, 520, `출석 ${st.index + 1}일차`, { closeOnBackdrop: true, ribbonColor: COLOR.ok, depth: 900 });
    const start = Math.floor(st.index / 7) * 7;
    for (let i = 0; i < 7; i++) {
      const idx = start + i;
      if (idx >= ATTENDANCE_28.length) break;
      const r = ATTENDANCE_28[idx];
      const ic = activityRewardIcon(r);
      const x = -246 + i * 82;
      const today = idx === st.index;
      const g = this.add.graphics();
      g.fillStyle(today ? 0x3a2a6b : 0x221d36, 1).fillRoundedRect(x - 38, -150, 76, 132, 12);
      g.lineStyle(today ? 4 : 2, today ? COLOR.gold : COLOR.line, 1).strokeRoundedRect(x - 38, -150, 76, 132, 12);
      m.body(g);
      m.body(text(this, x, -134, `${idx + 1}일`, 14, today ? COLOR.gold : COLOR.textSub, true, true).setOrigin(0.5));
      if (this.textures.exists(ic.image)) m.body(this.add.image(x, -88, ic.image).setDisplaySize(46, 46).setAlpha(idx < st.index ? 0.35 : 1));
      else m.body(text(this, x, -88, ic.emoji, 28).setOrigin(0.5));
      m.body(text(this, x, -42, idx < st.index ? '✔' : ic.amount, 13, idx < st.index ? COLOR.ok : COLOR.text, true, true).setOrigin(0.5));
    }
    m.body(text(this, 0, 30, `오늘 보상: ${activityRewardText(ATTENDANCE_28[st.index])}`, TYPE.caption, COLOR.text, true, true).setOrigin(0.5));
    m.body(text(this, 0, 70, '하루 빠져도 이어서 받아요', TYPE.tiny, COLOR.textSub, true).setOrigin(0.5));
    m.body(button(this, -130, 160, 220, 72, '나중에', () => m.close(), { kind: 'secondary', size: TYPE.caption }).root);
    m.body(button(this, 130, 160, 220, 72, '받기', () => {
      m.close();
      this.scene.start('missions', { tab: 'attendance', only: 'attendance', claim: true });
    }, { kind: 'growth', size: TYPE.caption }).root);
  }

  /** 저장 기록 선택: 이 기기 / 서버. 고르지 않은 쪽은 덮어써진다는 것을 알린다 */
  private openCloudChoice(): void {
    const c = cloud.conflict;
    if (!c) return;
    this.closeSettings();
    const m = modal(this, 640, 640, '저장 기록 선택', { ribbonColor: COLOR.violet, depth: 950 });
    m.body(text(this, 0, -200, '이 기기와 서버의 저장 기록이 달라요.\n이어서 할 기록을 골라 주세요.', TYPE.caption, COLOR.text, true, true).setOrigin(0.5).setAlign('center').setLineSpacing(8));
    const row = (y: number, title: string, line: string) => {
      m.body(text(this, -270, y - 22, title, TYPE.body, COLOR.gold, true, true).setOrigin(0, 0.5));
      m.body(text(this, -270, y + 18, line, 16, COLOR.textSub, true).setOrigin(0, 0.5).setWordWrapWidth(540));
    };
    row(-90, '이 기기 기록', summaryLine(c.local));
    row(10, '서버 기록', summaryLine(c.remote));
    m.body(text(this, 0, 92, '고르지 않은 기록은 지워지고 되돌릴 수 없어요', TYPE.tiny, COLOR.danger, true).setOrigin(0.5));
    const pick = (choice: 'local' | 'remote') =>
      cloud.resolve(choice).then((ok) => {
        m.close();
        if (!ok) this.toast('지금은 고를 수 없어요. 잠시 뒤 다시 시도해 주세요');
        this.scene.restart();
      });
    m.body(button(this, -140, 200, 250, 84, '이 기기 기록', () => void pick('local'), { kind: 'secondary', size: TYPE.caption }).root);
    m.body(button(this, 140, 200, 250, 84, '서버 기록', () => void pick('remote'), { kind: 'primary', size: TYPE.caption }).root);
    this.settingsUi = m;
  }

  /** 설정 창(첫 제출: 효과음 켜기/끄기만 — 제작자 결정 2026-11-20). 저장은 진행 저장과 따로 */
  private openSettings(): void {
    this.closeSettings();
    const st = loadSettings();
    const m = modal(this, 600, PLATFORM !== 'toss' ? 900 : 820, '설정', { closeOnBackdrop: true, ribbonColor: COLOR.violet });
    m.body(text(this, -240, -300, '소리', TYPE.heading, COLOR.text, true, true).setOrigin(0, 0.5));
    // 로비 설정은 효과음·배경 음악을 함께 켜고 끈다(따로는 전투 일시정지 화면에서)
    const on = st.sound || st.music;
    m.body(text(this, -240, -256, `효과음 ${st.sound ? '켜짐' : '꺼짐'}  배경 음악 ${st.music ? '켜짐' : '꺼짐'}`, TYPE.tiny, COLOR.textSub, true).setOrigin(0, 0.5));
    m.body(
      button(this, 170, -284, 170, 76, on ? '켜짐' : '꺼짐', () => {
        saveSettings({ ...st, sound: !on, music: !on });
        applySound(this.game);
        refreshMusic(this);
        if (!on) playSfx(this, 'sfx-ui-tap'); // 켰을 때 확인 소리
        this.openSettings();
      }, { kind: 'secondary', size: TYPE.caption }).root,
    );
    // 언어(2026-11-25): 누를 때마다 한국어 ↔ English — 글자 전체와 필살기 외침이 바뀐다. 모든 화면을 다시 그리려고 새로 불러온다
    if (PLATFORM !== 'toss') {
      m.body(text(this, -240, -190, '언어 / Language', TYPE.heading, COLOR.text, true, true).setOrigin(0, 0.5));
      // 밑줄은 두 언어 이름을 그대로(번역 안 됨) — 어느 언어로 보고 있어도 여기서 바꿀 수 있다는 걸 알게(제작자 2026-11-25)
      m.body(text(this, -240, -152, 'Korean / English / 繁體中文', TYPE.tiny, COLOR.gold, true).setOrigin(0, 0.5));
      m.body(
        button(this, 170, -178, 170, 70, LANG_LABEL[st.lang], () => {
          saveSettings({ ...st, lang: nextLang(st.lang, devQuery()) }); // 초안 언어(일본어)는 ?dev=1에서만
          setTimeout(() => location.reload(), 150);
        }, { kind: 'secondary', size: TYPE.caption }).root,
      );
    }
    // 필살기 컷신(기획팀 12/21 외부 피드백 5절, 관리자팀 12/23): 기본(챕터 1 매번 · 챕터 2 처음만) → 처음만 → 매번 → 끄기 → 기본
    const cutY = PLATFORM !== 'toss' ? -100 : -190;
    const dy = PLATFORM !== 'toss' ? 80 : 0;
    const cut = st.ultCut;
    m.body(text(this, -240, cutY, '필살기 컷신', TYPE.heading, COLOR.text, true, true).setOrigin(0, 0.5));
    const desc = m.body(text(this, -240, cutY + 38, ULT_CUT_DESC[cut ?? 'default'], TYPE.tiny, COLOR.textSub, true).setOrigin(0, 0.5));
    if (desc.width > 320) desc.setScale(320 / desc.width); // 오른쪽 버튼(170 ± 85)과 안 겹치게
    m.body(
      button(this, 170, cutY + 12, 170, 70, cut ? ULT_CUT_LABEL[cut] : '기본값', () => {
        const nx = nextUltCut(cut);
        const { ultCut: _old, ...rest } = st;
        saveSettings(nx ? { ...rest, ultCut: nx } : rest);
        this.openSettings();
      }, { kind: 'secondary', size: TYPE.caption }).root,
    );
    // 계정(첫 출시: 게스트 자동 + Apple 연결, 앱 안 계정 삭제 — 애플 심사 5.1.1(v))
    const acc = account.current();
    m.body(this.add.rectangle(0, -110 + dy, 520, 2, COLOR.line));
    m.body(text(this, -240, -70 + dy, '계정', TYPE.heading, COLOR.text, true, true).setOrigin(0, 0.5));
    m.body(text(this, -240, -26 + dy, `${acc.provider === 'apple' ? 'Apple 연결됨' : acc.provider === 'google' ? 'Google 연결됨' : '게스트'}  ${shortId(acc.uid)}`, TYPE.tiny, COLOR.textSub, true).setOrigin(0, 0.5));
    // 앱인토스: 계정 연결 없음(토스 안에서 다른 로그인 안내 금지) — 기기 저장 + 게스트 클라우드만
    // 안드로이드는 구글 연결(2026-12-22 제작자 결정), iOS는 Apple 연결. 한 기기에는 하나만 보인다
    const kind: 'apple' | 'google' = PLATFORM === 'android' ? 'google' : 'apple';
    const linked = acc.provider !== 'guest';
    const link = button(this, 170, -50 + dy, 220, 76, linked ? '연결됨' : kind === 'google' ? 'Google로 연결' : 'Apple로 연결', () => {
      (kind === 'google' ? account.linkGoogle() : account.linkApple()).then((r) => {
        if (r.ok) {
          this.openSettings();
          this.toast(kind === 'google' ? 'Google 계정에 연결했어요' : 'Apple 계정에 연결했어요');
        } else if (r.reason === 'in-use') this.confirmSwitchAccount(kind);
        else if (r.reason === 'unavailable') this.toast(kind === 'google' ? 'Google 연결은 Google Play 앱에서 할 수 있어요' : 'Apple 연결은 App Store 앱에서 할 수 있어요');
        else if (r.reason === 'offline') this.toast('인터넷 연결을 확인해 주세요');
        else if (r.reason === 'failed') this.toast('연결하지 못했어요. 잠시 뒤 다시 시도해 주세요');
      });
    }, { kind: 'primary', size: TYPE.caption }); // 버튼은 "Apple로 연결"만(제작자 11/25: 아래 회색 안내 문구와 겹침)
    link.setEnabled(!linked);
    const canLink = kind === 'google' ? account.canLinkGoogle : account.canLinkApple;
    if (PLATFORM !== 'toss' && (canLink || linked || devMode())) {
      m.body(link.root);
      m.body(text(this, -240, 50 + dy, '연결하면 기기를 바꾸거나 앱을 다시 설치해도 이어서 할 수 있어요', TYPE.tiny, COLOR.textDim, true).setOrigin(0, 0.5));
    } else link.root.destroy();
    m.body(text(this, -240, 82 + dy, `☁ ${cloudLine()}`, TYPE.tiny, cloud.status === 'error' || cloud.status === 'conflict' ? COLOR.danger : COLOR.textSub, true).setOrigin(0, 0.5));
    // 추천 코드(쿠폰, 2026-12-03 제작자 지시): 서버에 연결되는 빌드에서만 — 계정 삭제 옆
    if (redeemAvailable()) {
      m.body(button(this, -145, 140 + dy, 260, 66, '코드 입력', () => this.openRedeem(), { kind: 'secondary', size: TYPE.caption }).root);
      m.body(button(this, 145, 140 + dy, 260, 66, '계정 삭제', () => this.confirmDelete(), { kind: 'danger', size: TYPE.caption }).root);
    } else m.body(button(this, 0, 140 + dy, 300, 66, '계정 삭제', () => this.confirmDelete(), { kind: 'danger', size: TYPE.caption }).root);
    // 처리방침·약관(애플 심사 5.1.1(i): 앱 안에서 처리방침을 열 수 있어야 함). 영어 모드면 -en 페이지. 토스는 외부 링크 금지라 뺌
    if (PLATFORM !== 'toss') {
      const legal = (page: string) => () => window.open(`${LEGAL_BASE}${page}${st.lang === 'ko' ? '' : '-en'}.html`, '_system');
      m.body(button(this, -135, 220 + dy, 250, 56, '개인정보처리방침', legal('privacy'), { kind: 'secondary', size: TYPE.tiny }).root);
      m.body(button(this, 135, 220 + dy, 250, 56, '이용약관', legal('terms'), { kind: 'secondary', size: TYPE.tiny }).root);
    }
    // 앱인토스(toss-growth): 처리방침 자리에 친구 초대 공유(보상 없음)
    if (import.meta.env.VITE_PLATFORM === 'toss' && tossGrowth) {
      const g = tossGrowth;
      m.body(button(this, 0, 220 + dy, 300, 56, '친구에게 공유', () => void g.shareInvite('드래곤 특공대에서 같이 드래곤을 키워요!'), { kind: 'secondary', size: TYPE.tiny }).root);
    }
    m.body(button(this, 0, 300 + dy, 220, 70, '닫기', () => this.closeSettings(), { kind: 'secondary', size: TYPE.caption }).root);
    this.settingsUi = m;
  }

  /**
   * 이 Apple ID(안드로이드는 구글 계정)가 이미 다른 기록(예전 기기·재설치 전)에 연결돼 있을 때: 그 계정으로 바꿀지 묻는다.
   * 바꾸면 이 기기 진행과 그 계정 서버 기록 중 고르는 창이 뜬다(이 기기가 처음 상태면 바로 서버 기록).
   * 취소하면 지금 게스트 그대로.
   */
  private confirmSwitchAccount(kind: 'apple' | 'google'): void {
    this.closeSettings();
    const m = modal(this, 600, 560, kind === 'google' ? 'Google 계정' : 'Apple 계정', { closeOnBackdrop: true, ribbonColor: COLOR.violet });
    m.body(
      text(this, 0, -120, kind === 'google' ? '이 Google 계정에는 이미 저장된 기록이 있어요.\n그 계정으로 바꿔 이어서 할까요?' : '이 Apple ID에는 이미 저장된 기록이 있어요.\n그 계정으로 바꿔 이어서 할까요?', TYPE.caption, COLOR.text, true, true)
        .setOrigin(0.5).setAlign('center').setLineSpacing(8),
    );
    m.body(
      text(this, 0, -20, '바꾸면 이 기기 기록과 서버 기록 중 하나를 고를 수 있어요', TYPE.tiny, COLOR.textSub, true).setOrigin(0.5),
    );
    m.body(button(this, -130, 120, 220, 76, '취소', () => this.closeSettings(), { kind: 'secondary', size: TYPE.caption }).root);
    m.body(
      button(this, 130, 120, 220, 76, '바꾸기', () => {
        (kind === 'google' ? account.switchToGoogle() : account.switchToApple()).then((r) => {
          if (!r.ok) {
            if (r.reason !== 'cancelled') this.toast(r.reason === 'offline' ? '인터넷 연결을 확인해 주세요' : '바꾸지 못했어요. 잠시 뒤 다시 시도해 주세요');
            return;
          }
          this.closeSettings();
          this.registry.remove('gift-seen-ids');
          this.scene.start('title'); // 새 계정 기록으로 처음부터 그리기(고르기 창은 로비가 띄움)
        });
      }, { kind: 'primary', size: TYPE.caption }).root,
    );
    this.settingsUi = m;
  }

  /** 추천 코드 입력 → 서버 확인 → 선물함에 보상(계정당 한 번) */
  private openRedeem(): void {
    this.closeSettings();
    openCodeInput({
      title: '추천 코드 입력',
      placeholder: '',
      submit: async (v) => {
        const r = await redeem(v);
        if (!r.ok) return redeemFailText(r.reason);
        if (this.sys.isActive()) {
          this.toast(`${GIFT_LABEL[r.gift.kind].name} ${r.gift.amount.toLocaleString()}개가 선물함에 도착했어요`);
          this.time.delayedCall(1200, () => this.scene.restart());
        }
        return null;
      },
    });
  }

  /** 계정 삭제 확인: 모든 진행·루비가 사라지고 되돌릴 수 없음을 알리고 한 번 더 확인 */
  private confirmDelete(): void {
    this.closeSettings();
    const m = modal(this, 600, 520, '계정 삭제', { closeOnBackdrop: true, ribbonColor: COLOR.danger });
    m.body(
      text(this, 0, -110, '계정을 삭제하면 드래곤·장비·골드·루비(구매한 루비 포함)와\n모든 진행 기록이 지워지고 되돌릴 수 없어요.', TYPE.caption, COLOR.text, true, true)
        .setOrigin(0.5).setAlign('center').setLineSpacing(8),
    );
    m.body(text(this, 0, -20, '삭제 후에는 새 게스트로 처음부터 시작해요', TYPE.tiny, COLOR.textSub, true).setOrigin(0.5));
    m.body(button(this, -130, 110, 220, 76, '취소', () => this.closeSettings(), { kind: 'secondary', size: TYPE.caption }).root);
    m.body(
      button(this, 130, 110, 220, 76, '삭제', () => {
        account.deleteAccount().then((r) => {
          if (!r.ok) {
            if (r.reason !== 'cancelled') this.toast(r.reason === 'offline' ? '인터넷 연결을 확인해 주세요' : '삭제하지 못했어요. 잠시 뒤 다시 시도해 주세요');
            return;
          }
          this.closeSettings();
          this.registry.remove('gift-seen-ids');
          this.scene.start('title');
        });
      }, { kind: 'danger', size: TYPE.caption }).root,
    );
    this.settingsUi = m;
  }

  private closeSettings(): void {
    this.settingsUi?.close();
    this.settingsUi = null;
  }

  /** 짧은 안내(화면 가운데 1.6초) */
  private toast(msg: string): void {
    const t = text(this, 360, 640, msg, TYPE.body, COLOR.text, true, true).setOrigin(0.5).setDepth(1000);
    const bg = this.add.rectangle(360, 640, t.width + 60, 70, 0x10131f, 0.75).setDepth(999);
    this.tweens.add({ targets: [t, bg], alpha: 0, delay: 1200, duration: 400, onComplete: () => (t.destroy(), bg.destroy()) });
  }

  /**
   * 단계 상자 판(제작자 요청 2026-11-23 밤, 참고 화면의 25·50·100% 상자): 로비에서 고른 단계의 상자 3개.
   * 25% = 첫 엘리트 처치 · 50% = 두 번째 엘리트 처치 · 100% = 클리어. 단계를 바꾸면 그 단계의 상자로 바뀐다.
   * 상태: 닫힘(아직) → 반짝임(도달 — 눌러서 받기) → 열린 상자(받음). 최초 보상이라 다시 와도 열린 채로 남는다.
   * 보상 내용은 받기 전까지 보여 주지 않는다.
   */
  private progressChests(p: ReturnType<typeof Progress.load>, diff: Difficulty, compact = false): void {
    if (this.ch2) return this.ch2Chests(p, compact);
    const stage = this.stageId;
    const reach = stageReach(p, diff, stage);
    const others = claimableStageBoxes(p, diff).filter((c) => c.stage !== stage);
    // compact(탭 두 줄 860·918): 판 676~826 — 위는 옆 바로가기 글자(~672), 아래는 탭(위 끝 832)에 닿지 않게. 한 줄이면 예전 판 694~878
    const L = compact
      ? { cy: 751, h: 150, head: 698, chestY: 754, size: 88, by: 784, pctY: 811 }
      : { cy: 786, h: 184, head: 716, chestY: 790, size: 112, by: 812, pctY: 854 };
    plate(this, 360, L.cy, 680, L.h, { r: 26, fill: 0x1d1733 });
    text(this, 44, L.head, `${DIFFICULTY_LABEL[diff]} ${stage}단계 상자`, TYPE.caption, COLOR.gold, true, true).setOrigin(0, 0.5);
    text(this, 676, L.head, others.length ? `다른 단계에 받을 상자 ${others.length}개` : '첫 달성 때 한 번', TYPE.tiny, others.length ? COLOR.ok : COLOR.textSub, true, true).setOrigin(1, 0.5);

    // 진행 막대(참고 화면처럼 상자 뒤로 지나감): 0 → 25 → 50 → 100%
    const x0 = 70;
    const x1 = 650;
    const by = L.by;
    const at = (pct: number) => x0 + (x1 - x0) * pct;
    const PCT = [0.25, 0.5, 1] as const;
    this.add.rectangle((x0 + x1) / 2, by, x1 - x0 + 16, 26, 0x0e0b18).setStrokeStyle(3, COLOR.outline);
    const fillTo = reach >= 3 ? 1 : reach >= 1 ? PCT[reach - 1] : 0;
    if (fillTo > 0) this.add.rectangle(x0, by, (x1 - x0) * fillTo, 16, 0x5ee35a).setOrigin(0, 0.5);

    CHEST_TIERS.forEach((tier, i) => {
      const x = Math.min(at(PCT[i]), 612);
      const y = L.chestY;
      const state = stageChestState(p, diff, stage, tier);
      const box = tier === 3 && stage % 5 === 0 ? 'dragon' : 'gold';
      const size = L.size;
      const parts = this.chestArt(x, y, box, size, state);
      text(this, x, L.pctY, `${Math.round(PCT[i] * 100)}%`, 20, COLOR.text, true, true).setOrigin(0.5);
      const hit = this.add.zone(x, y, size, size + 20).setInteractive({ useHandCursor: true });
      hit.on('pointerdown', () => {
        if (state === 'opened') return this.toast('이미 받은 상자예요');
        if (state === 'locked') return this.toast(tier === 3 ? '이 단계를 클리어하면 열려요' : `이 단계에서 ${tier === 1 ? '첫' : '두 번째'} 엘리트를 처치하면 열려요`);
        const r = Progress.claimStageBox(diff, stage, tier);
        if (!r.ok) return this.toast('아직 받을 수 없어요');
        parts.forEach((o) => { this.tweens.killTweensOf(o); o.setVisible(false); });
        openSmallChest(this, x, y, `chest-${box}`, () =>
          rewardPopup(this, `${DIFFICULTY_LABEL[diff]} ${stage}단계 ${Math.round(PCT[i] * 100)}% 상자`, bundleItems(r.reward), () => this.scene.restart()));
      });
    });
  }

  /**
   * 챕터 2 단계 상자 판(12/22 관리자팀, 1팀 chapter2Reward): 고른 2-n · 난이도의 25 · 50 · 100% 칸. 생김새는 챕터 1 판과 같음.
   * 25% = 웨이브 5 엘리트 · 50% = 웨이브 10 중간 보스 · 100% = 클리어. 판 끝에는 도달만 기록하고 여기서 눌러 받는다.
   * 받기는 claimCh2Chest(도달 안 함 · 이미 받음이면 ok: false) + 연타 막기(busy) → 저장한 뒤 연출.
   */
  private ch2Busy = false;
  private ch2Chests(p: ReturnType<typeof Progress.load>, compact: boolean): void {
    const stage = this.ch2Stage;
    const diff = this.ch2Diff;
    const st = ch2ChestState(p, stage, diff);
    // 다른 단계 = 두 난이도 모두(어려움 탭에서 쉬움 2-10 상자를 잊지 않게)
    let others = ch2ChestClaimable(p);
    st.reached.forEach((r, i) => { if (r && !st.claimed[i]) others--; });
    const L = compact
      ? { cy: 751, h: 150, head: 698, chestY: 754, size: 88, by: 784, pctY: 811 }
      : { cy: 786, h: 184, head: 716, chestY: 790, size: 112, by: 812, pctY: 854 };
    plate(this, 360, L.cy, 680, L.h, { r: 26, fill: 0x1d1733 });
    text(this, 44, L.head, diff === 'hard' ? `어려움 2-${stage} 상자` : `2-${stage} 상자`, TYPE.caption, COLOR.gold, true, true).setOrigin(0, 0.5);
    text(this, 676, L.head, others > 0 ? `다른 단계에 받을 상자 ${others}개` : '첫 달성 때 한 번', TYPE.tiny, others > 0 ? COLOR.ok : COLOR.textSub, true, true).setOrigin(1, 0.5);
    const x0 = 70;
    const x1 = 650;
    const at = (pct: number) => x0 + (x1 - x0) * pct;
    const PCT = [0.25, 0.5, 1] as const;
    this.add.rectangle((x0 + x1) / 2, L.by, x1 - x0 + 16, 26, 0x0e0b18).setStrokeStyle(3, COLOR.outline);
    const reach = st.reached[2] ? 3 : st.reached[1] ? 2 : st.reached[0] ? 1 : 0;
    const fillTo = reach >= 1 ? PCT[reach - 1] : 0;
    if (fillTo > 0) this.add.rectangle(x0, L.by, (x1 - x0) * fillTo, 16, 0x5ee35a).setOrigin(0, 0.5);
    const LOCK = ['웨이브 5 엘리트를 처치하면 열려요', '웨이브 10 중간 보스를 처치하면 열려요', '이 단계를 클리어하면 열려요'];
    ([0, 1, 2] as Ch2ChestSlot[]).forEach((slot) => {
      const x = Math.min(at(PCT[slot]), 612);
      const y = L.chestY;
      const state = st.claimed[slot] ? 'opened' : st.reached[slot] ? 'ready' : 'locked';
      const box = slot === 2 && ch2ChestReward(stage, 3, diff).fragments > 0 ? 'dragon' : 'gold';
      const parts = this.chestArt(x, y, box, L.size, state);
      text(this, x, L.pctY, `${Math.round(PCT[slot] * 100)}%`, 20, COLOR.text, true, true).setOrigin(0.5);
      const hit = this.add.zone(x, y, L.size, L.size + 20).setInteractive({ useHandCursor: true });
      hit.on('pointerdown', () => {
        if (state === 'opened') return this.toast('이미 받은 상자예요');
        if (state === 'locked') return this.toast(LOCK[slot]);
        if (this.ch2Busy) return;
        const r = claimCh2Chest(Progress.load(), stage, diff, slot);
        if (!r.ok) return this.toast('아직 받을 수 없어요');
        this.ch2Busy = true;
        Progress.save(r.progress);
        parts.forEach((o) => { this.tweens.killTweensOf(o); o.setVisible(false); });
        const items = bundleItems({ gold: r.gold, rubies: r.rubies, fragments: r.fragments ? { dragonId: 'red', count: r.fragments } : undefined });
        const pct = Math.round(PCT[slot] * 100);
        const title = diff === 'hard' ? `어려움 2-${stage} ${pct}% 상자` : `2-${stage} ${pct}% 상자`;
        openSmallChest(this, x, y, `chest-${box}`, () => rewardPopup(this, title, items, () => { this.ch2Busy = false; this.scene.restart(); }));
      });
    });
  }

  /** 상자 그림 한 개: 닫힘(어둡게) · 받기(반짝임·통통) · 열림(뚜껑이 뒤로 젖혀지고 안쪽 빛) */
  private chestArt(x: number, y: number, box: 'gold' | 'dragon', size: number, state: 'locked' | 'ready' | 'opened'): Phaser.GameObjects.Image[] {
    const bodyKey = `chest-${box}-body`;
    const lidKey = `chest-${box}-lid`;
    const out: Phaser.GameObjects.Image[] = [];
    if (!this.textures.exists(bodyKey) || !this.textures.exists(lidKey)) {
      const im = this.add.image(x, y, `chest-${box}`).setDisplaySize(size, size);
      if (state === 'locked') im.setTint(0x8c86a3);
      if (state === 'opened') im.setAlpha(0.55);
      return [im];
    }
    if (state === 'opened' && this.textures.exists('chest-inner-gold')) {
      out.push(this.add.image(x, y - size * 0.12, 'chest-inner-gold').setDisplaySize(size * 0.9, size * 0.9).setAlpha(0.7).setBlendMode(Phaser.BlendModes.ADD));
    }
    const body = this.add.image(x, y, bodyKey).setDisplaySize(size, size);
    const lid = this.add.image(x, y, lidKey).setDisplaySize(size, size);
    if (state === 'opened') {
      // 뚜껑을 뒤로 젖혀 올린 모양(본체 뒤에 그려 열린 상자처럼)
      lid.setPosition(x + size * 0.02, y - size * 0.3).setAngle(-12).setScale(lid.scaleX, lid.scaleY * 0.8).setTint(0xd8d0c0);
      this.children.moveBelow(lid, body);
    }
    out.push(lid, body);
    if (state === 'locked') out.forEach((o) => o.setTint(0x8c86a3));
    if (state === 'ready') {
      const glow = this.add.circle(x, y, size * 0.52, 0xffd34d, 0.18).setBlendMode(Phaser.BlendModes.ADD);
      this.tweens.add({ targets: glow, alpha: 0.45, scale: 1.15, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
      [body, lid].forEach((o) => this.tweens.add({ targets: o, y: o.y - 6, duration: 520, yoyo: true, repeat: -1, ease: 'Sine.InOut' }));
      // 반짝이 별 4개가 번갈아 깜빡임
      for (let k = 0; k < 4; k++) {
        const a = (k / 4) * Math.PI * 2 + 0.6;
        const st = this.add.star(x + Math.cos(a) * size * 0.46, y + Math.sin(a) * size * 0.4 - 8, 4, 3, 11, 0xfff6c2).setAlpha(0);
        this.tweens.add({ targets: st, alpha: 1, scale: 1.4, angle: 90, duration: 420, yoyo: true, repeat: -1, delay: k * 260, repeatDelay: 500 });
      }
      const dot = this.add.circle(x + size * 0.38, y - size * 0.4, 13, COLOR.danger).setStrokeStyle(3, 0xffffff);
      text(this, dot.x, dot.y, '!', 16, COLOR.text, true).setOrigin(0.5);
    }
    return out;
  }

  /** 받을 보상이 있으면 보상 버튼에 "!" */
  private hasClaimable(): boolean {
    const p = Progress.load();
    // 진행도 상자 + 받을 수 있는 미션(2026-11-21: 미션 완료도 알림에 포함)
    return DIFFICULTIES.some((k) => claimableStageBoxes(p, k).length > 0) || ch2ChestClaimable(p) > 0 || claimableMissions(p, gameNow()).length > 0 || claimableActivity(p, gameNow()) > 0 || !attendanceState(p, gameNow()).claimedToday;
  }

  /** 개발·심사용: 진행 초기화(두 번 확인) */
  private devTools(): void {
    let armed = false;
    const t = this.add.text(20, 146, '[개발용] 진행 초기화', { fontFamily: 'sans-serif', fontSize: '16px', color: '#c98a8a', backgroundColor: '#00000088' });
    t.setInteractive({ useHandCursor: true }).on('pointerdown', () => {
      if (!armed) {
        armed = true;
        t.setText('정말 초기화할까요? 한 번 더 누르기').setColor('#ff6b6b');
        this.time.delayedCall(4000, () => {
          armed = false;
          if (t.active) t.setText('[개발용] 진행 초기화').setColor('#c98a8a');
        });
        return;
      }
      Progress.reset();
      this.devDiff = null;
      this.registry.remove('gift-seen-ids');
      this.scene.restart();
    });
    void css;
  }
}
