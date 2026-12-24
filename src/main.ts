import Phaser from 'phaser';
import { ART_FILES } from './ui/art';
import { GameScene } from './scenes/GameScene';
import { LobbyScene } from './scenes/LobbyScene';
import { LabScene } from './scenes/LabScene';
import { DragonsScene } from './scenes/DragonsScene';
import { ShopScene } from './scenes/ShopScene';
import { PassScene } from './scenes/PassScene';
import { RubyPassScene } from './scenes/RubyPassScene';
import { NdPassScene } from './scenes/NdPassScene';
import { Ch2PassScene } from './scenes/Ch2PassScene';
import { DungeonScene } from './scenes/DungeonScene';
import { SkyScene } from './scenes/SkyScene';
import { ForgeScene } from './scenes/ForgeScene';
import { RuneHuntScene } from './scenes/RuneHuntScene';
import { EquipScene } from './scenes/EquipScene';
import { MissionScene } from './scenes/MissionScene';
import { EventScene } from './scenes/EventScene';
import { SkinScene } from './scenes/SkinScene';
import { GiftScene } from './scenes/GiftScene';
import { TitleScene } from './scenes/TitleScene';
import { FormationScene, FORMATION_KEY } from './scenes/FormationScene';
import { FortressScene } from './scenes/FortressScene';
import { installCh2Loading } from './ui/ch2Loading';
import { shakeOn } from './systems/Settings';

// 화면 흔들림 끄기(설정): 카메라 흔들림 호출을 한곳에서 막음(호출하는 곳이 50곳 넘음)
{
  const proto = Phaser.Cameras.Scene2D.Camera.prototype as unknown as { shake: (...a: unknown[]) => unknown };
  const orig = proto.shake;
  proto.shake = function (this: unknown, ...a: unknown[]) {
    return shakeOn() ? orig.apply(this, a) : this;
  };
}
import { DEMO, initPlatform, platform, PLATFORM } from './platform';
import { installTossPerf } from './platform/tossPerf';
import { patchFrameLimit } from './systems/frameLimit';
import { Progress } from './systems/Progress';
import { SAVE_KEY, STORAGE_KEYS } from './systems/Progress';
import { applySound, initBigNumNotice, loadSettings, SETTINGS_KEY } from './systems/Settings';
import { getLang, installTextFit, installTextTranslation, loadLang, setLang } from './i18n';
import { checkVersion, recheckOnResume } from './systems/Version';
import { installDeepLinks } from './systems/DeepLink';
import { initAds } from './systems/Ads';
import { audioHeld, setAudioControl } from './systems/audioHold';
import { setTossGrowth } from './systems/tossGrowthRef';
import { devMode } from './ui/widgets';
import { ACCOUNT_KEY, account } from './systems/Account';
import { cloud } from './systems/Cloud';
import { CLOUD_KEY } from './systems/cloudSync';
import { initOnboarding, ONBOARD_KEY } from './systems/Onboarding';
import { initRemoteConfig, refreshRemoteConfig, REMOTE_KEY } from './systems/RemoteConfig';
import { NOTICE_SEEN_KEY } from './data/notice';
import { markStale } from './data/buildCheck';
import { BASE_W, centerBase, gameHeightFor } from './ui/layout';

/** 장면이 플랫폼 이벤트를 받고 싶으면 이 함수들을 가진다 */
export interface PlatformAware {
  /** 안드로이드·토스 뒤로가기. 처리했으면 true(false면 플랫폼 기본 동작 = 닫기) */
  onPlatformBack?(): boolean;
  /** 앱이 백그라운드로 갔을 때(전투는 일시정지) */
  onPlatformPause?(): void;
}

async function boot(): Promise<void> {
  // 저장소·안전 영역·세로 고정을 먼저 맞춘 뒤 게임을 만든다(저장된 진행을 동기로 읽기 위해)
  await initPlatform([...STORAGE_KEYS, SETTINGS_KEY, ACCOUNT_KEY, CLOUD_KEY, ONBOARD_KEY, REMOTE_KEY, FORMATION_KEY, NOTICE_SEEN_KEY]);
  // 웹 새 버전 안내 ②(ch2-notice): 옛 묶음이 지워진 조각 파일을 못 받으면 오류 대신 로비 띠로 다시 열기를 권함
  if (PLATFORM === 'web') window.addEventListener('vite:preloadError', (e) => { e.preventDefault(); markStale(); });
  // 1.1.3 원격 설정(신규 드래곤 패스 종료일 늦추기): 지난 값을 바로 적용하고 새 값은 뒤에서 받음(기다리지 않음, 실패해도 시작)
  initRemoteConfig();
  initBigNumNotice(SAVE_KEY); // 1.1.3 숫자 ×10 안내: 진행 저장을 만들기 전에 기존 이용자인지 판단
  void refreshRemoteConfig();
  initOnboarding(PLATFORM); // 1.1.3 첫 실행(언어·로그인 화면)은 저장을 읽은 직후, 다른 것이 저장을 만들기 전에 판단
  void initAds(devMode()); // 보상형 광고(부활·루비) — 기다리지 않는다(광고 준비가 늦어도 게임은 바로 시작)
  // 언어(2026-11-25): 저장된 설정(없으면 기기 언어) → 영어면 모든 글자를 그릴 때 영어 사전으로(src/i18n)
  // 2026-12-19: 영어가 아닌 언어(번체 등)는 사전을 따로 내려받은 뒤 시작(한국어·영어 이용자는 받지 않음)
  await loadLang(loadSettings().lang);
  setLang(loadSettings().lang);
  installTextTranslation(Phaser);
  account.current(); // 첫 실행이면 게스트 계정 만들기
  await cloud.start(); // 클라우드 저장(설정 값이 있을 때만, 최대 4초 기다리고 시작 — docs/CLOUD.md)
  if (DEMO) Progress.seedDemo(); // 시험용 저장(진짜 진행과 따로)
  // 앱인토스(toss-growth): 리더보드·리뷰·공유·프로모션 모듈(토스 빌드에서만 묶음에 들어감)
  if (import.meta.env.VITE_PLATFORM === 'toss') await import('./systems/tossGrowth').then((m) => setTossGrowth(m)).catch((e) => console.warn('toss growth load failed', e));
  // 앱인토스 잡렉(2026-12-03, 개발 2팀): 원·둥근 사각형 조각 수를 반지름에 맞춤(src/platform/tossPerf.ts). 토스 빌드에서만
  if (import.meta.env.VITE_PLATFORM === 'toss') installTossPerf();
  // iOS 게임센터(1.1.0): 조용히 로그인만(로그인 화면은 로비 '랭킹'을 누를 때). 기다리지 않음
  if (import.meta.env.VITE_PLATFORM === 'ios') void import('./systems/gameCenter').then((m) => m.signInQuietly());
  // 안드로이드 Play 게임즈 랭킹(2026-12-22): 같은 방식으로 로그인 상태만 확인
  if (import.meta.env.VITE_PLATFORM === 'android') void import('./systems/playGames').then((m) => m.signInQuietly());

  // 게임 전체 설정. 설계 기준은 세로형 휴대폰(720×1280, 9:16)이고, Scale.FIT으로 비율을 지키며 꽉 차게 한다(안전 영역 안쪽에서).
  // 세로가 더 긴 화면(요즘 아이폰 약 9:19.5)은 높이를 그만큼 늘려 위아래 빈 띠가 생기지 않게 한다(src/ui/layout.ts).
  const host = document.getElementById('game');
  const height = gameHeightFor(host?.clientWidth ?? window.innerWidth, host?.clientHeight ?? window.innerHeight);
  // 프레임 상한 시간 이중 계산 수정(1.0.7) — 출시본 1.0.3~1.0.6은 60Hz에서 게임이 1.5배 빨랐음
  patchFrameLimit(Phaser.Core.TimeStep);
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game',
    width: BASE_W,
    height,
    backgroundColor: '#1b2a1f',
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    physics: { default: 'arcade', arcade: { debug: false } },
    // 개발 서버 전용 ?timer=1: 화면이 숨겨진 미리보기 창에서도 게임이 돌게(requestAnimationFrame 대신 타이머) — 자동 확인용
    // 최적화(2026-11-26): 120Hz 화면(ProMotion 아이폰)에서도 초당 60번만 그린다 — 일이 절반, 발열로 느려지는 것(스로틀링) 예방.
    // Phaser는 시간을 쌓아 넘기므로 60이 아니라 62로(60Hz 화면에서 16.6ms 프레임이 건너뛰어지지 않게).
    fps: { limit: 62, ...(import.meta.env.DEV && new URLSearchParams(location.search).has('timer') ? { forceSetTimeOut: true, target: 30 } : {}) },
    scene: [TitleScene, LobbyScene, GameScene, LabScene, DragonsScene, ShopScene, EquipScene, MissionScene, EventScene, SkinScene, GiftScene, PassScene, RubyPassScene, NdPassScene, Ch2PassScene, DungeonScene, SkyScene, ForgeScene, RuneHuntScene, FormationScene, FortressScene], // 첫 화면은 시작 화면(로고) → 로비
  });

  // 메뉴 화면(전투 제외)은 시작할 때마다 기준 화면을 가운데로
  // (장면 목록은 게임 준비가 끝난 뒤 만들어지므로 ready 뒤에 연결)
  game.events.once('ready', () => {
    for (const s of game.scene.scenes) {
      if (s.scene.key !== 'game') s.sys.events.on('create', () => centerBase(s));
    }
    installCh2Loading(game); // 챕터 2 전투 로딩 표시(2팀 12/24) — 전투 장면이 시작될 때마다, 챕터 2만
  });

  const active = (): (Phaser.Scene & PlatformAware) | undefined =>
    game.scene.getScenes(true)[0] as (Phaser.Scene & PlatformAware) | undefined;
  platform.onBack(() => active()?.onPlatformBack?.() ?? false);
  platform.onPause(() => active()?.onPlatformPause?.());
  // ch2-global(12/24): 켜 둔 채 며칠 지나 돌아와도 업데이트 확인(iOS · 안드로이드만, 10분에 한 번까지). 필수면 로비에서만 막는 창(LobbyScene)
  platform.onResume(() => void recheckOnResume(Date.now(), () => checkVersion(3000, PLATFORM, getLang())));
  // 1.0.6(앱인토스 점검): 토스 앱이 뒤로 가면 소리를 멈추고 돌아오면 다시 — 웹뷰는 창 blur 없이 visibilitychange만 올 수 있어
  // Phaser 기본(창 blur 때 멈춤)만으로는 배경음이 이어질 수 있음. 소리 장치(AudioContext)를 통째로 멈춰 필살기 영상 소리까지 함께
  if (import.meta.env.VITE_PLATFORM === 'toss') {
    const ctx = () => (game.sound as Phaser.Sound.WebAudioSoundManager).context as AudioContext | undefined;
    const suspend = () => void ctx()?.suspend?.().catch(() => {});
    const resume = () => void ctx()?.resume?.().catch(() => {});
    platform.onPause(suspend);
    // 결제 창·광고가 아직 떠 있으면(audioHeld) 돌아와도 켜지 않는다 — 끝날 때 audioHold가 켠다
    platform.onResume(() => !audioHeld() && resume());
    setAudioControl(suspend, resume);
  }

  // 개발 중에만 브라우저 콘솔에서 게임 상태를 볼 수 있게 열어 둔다(배포본에는 빠짐).
  applySound(game); // 저장된 소리 설정(끔이면 처음부터 음소거)
  installTextFit(game, BASE_W); // 영어일 때 화면 밖으로 나가는 글자를 줄여 맞춤
  installDeepLinks(game); // dragonforce://event 등 앱 열기 주소(1.0.1)
  quietDuplicateArt(game);
  // 성능 측정 하네스(개발 서버 또는 VITE_PERF=1 측정 빌드만 — 출시 빌드에서는 상수 false라 묶음에서 빠짐)
  if (import.meta.env.DEV || import.meta.env.VITE_PERF === '1') {
    (window as unknown as { __game: Phaser.Game }).__game = game;
    void import('./dev/perf').then((m) => m.installPerf(game));
  }
  // 챕터 2(12/21 출시 범위): 로비 챕터 전환 → 출전 편대 → 전투 연결은 출시 빌드에도
  void import('./dev/defense').then((m) => m.registerChapter2(game));
  // 챕터 2 디펜스 시험 맵(?dev=1&defense=1, 개발 1팀 12/18): 개발 서버 또는 VITE_DEFENSE=1 시험 빌드만 — 출시 빌드에서는 상수 false라 묶음에서 빠짐
  if ((import.meta.env.DEV || import.meta.env.VITE_DEFENSE === '1') && new URLSearchParams(location.search).get('dev') === '1') {
    void import('./dev/defense').then((m) => m.installDefense(game));
  }
  if (import.meta.env.DEV) {
    (window as unknown as { __game: Phaser.Game }).__game = game;
    void import('./dev/bot').then((m) => m.installBot(game)); // 자동 전투 측정 봇(개발 전용)
    void import('./dev/passLog').then((m) => m.installPassLog()); // 챕터 2 패스 판당 평균 점수 출력(ch2-pass, 개발 전용)
    // 영어 모드 한글 검사(2026-11-26): 콘솔에서 __koScan() → 지금 화면(켜진 장면 전부)에 그려진 글자 중 한글이 남은 것
    (window as unknown as { __koScan: () => string[] }).__koScan = () => {
      const left: string[] = [];
      const visit = (o: Phaser.GameObjects.GameObject): void => {
        if (o instanceof Phaser.GameObjects.Text && o.visible && /[가-힣]/.test(o.text)) left.push(o.text);
        const kids = (o as unknown as { list?: Phaser.GameObjects.GameObject[] }).list;
        if (Array.isArray(kids)) kids.forEach(visit);
      };
      for (const sc of game.scene.getScenes(true)) sc.children.list.forEach(visit);
      return [...new Set(left)];
    };
  }
}

void boot();

/**
 * 1.0.5: 앱을 켠 직후 그림을 읽는 동안 화면을 아주 빨리 바꾸면 콘솔에 "Texture key already in use"가 찍히던 것.
 * 원인: 화면(장면)마다 그림 읽기(로더)가 따로라 서로 읽는 중인 것을 모른다 → 앞 화면이 읽던 그림이 화면을 떠난 뒤에도
 * 마저 들어오고, 다음 화면도 같은 그림을 다시 읽어 두 번째가 들어올 때 Phaser가 오류를 찍고 그 그림을 버린다(화면에는 영향 없음).
 * 우리 그림(ART_FILES)은 키 하나에 파일 하나라 두 번째 것은 같은 파일 → 조용히 버린다. 다른 키(도형 그림 등)는 예전처럼 오류를 찍는다.
 */
function quietDuplicateArt(game: Phaser.Game): void {
  const tm = game.textures as unknown as { exists: (k: string) => boolean; checkKey: (k: string) => boolean };
  const orig = tm.checkKey.bind(tm);
  tm.checkKey = (key: string) => (tm.exists(key) && ART_FILES[key] ? false : orig(key));
}
