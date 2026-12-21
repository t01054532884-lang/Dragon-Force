import Phaser from 'phaser';
import { PLATFORM } from '../platform';
import { account } from '../systems/Account';
import { finishOnboarding, markLangChosen, type OnboardStep } from '../systems/Onboarding';
import { loadSettings, saveSettings } from '../systems/Settings';
import { LANG_LABEL, pickableLangs, type Lang } from '../i18n/langs';
import { tossLoginShown } from '../systems/tossLoginGift';
import { googleClientId } from '../systems/googleAuth';
import { button, text } from './kit';
import { fullH } from './layout';
import { matPanel } from './material';
import { toast } from './screen';
import { COLOR, TYPE } from './theme';
import { devQuery } from './widgets';

// 1.1.3 첫 실행 화면(기획서 3장): 시작 화면 위에 판을 띄운다 — 1.1.0 재질(양피지 판·금속 버튼), 그림 추가 없음.
// 언어(iOS·웹·안드로이드) → 로그인(iOS: Apple/게스트, 안드로이드: Google/게스트(클라이언트 ID가 있을 때), 토스: 바로 시작/토스 로그인). 끝나면 done()(→ 튜토리얼·로비).

const D = 3000; // 시작 화면 위

export function showOnboarding(scene: Phaser.Scene, step: Exclude<OnboardStep, null>, done: () => void): void {
  const layer: Phaser.GameObjects.GameObject[] = [];
  const A = <T extends Phaser.GameObjects.GameObject>(o: T): T => {
    (o as unknown as Phaser.GameObjects.Components.Depth).setDepth?.(D + layer.length * 0.001);
    layer.push(o);
    return o;
  };
  const clear = () => layer.splice(0).forEach((o) => o.destroy());
  // 뒤 시작 화면을 누르지 못하게 가림
  A(scene.add.rectangle(360, fullH(scene) / 2, 720, fullH(scene) + 200, 0x0b0d17, 0.55).setInteractive());
  const finish = () => {
    finishOnboarding();
    clear();
    done();
  };
  const withLogin = PLATFORM === 'ios' || (PLATFORM === 'android' && !!googleClientId());
  if (step === 'lang') langStep(scene, A, () => (withLogin ? (clearPanel(), loginStep(scene, A, finish)) : finish()));
  else loginStep(scene, A, finish);

  /** 배경 가림막만 남기고 판을 지움 */
  function clearPanel(): void {
    layer.splice(1).forEach((o) => o.destroy());
  }
}

type Adder = <T extends Phaser.GameObjects.GameObject>(o: T) => T;

/** 언어 고르기: 기기 언어(저장값이 없으면 기기 언어)가 미리 골라져 있음. 다른 언어를 고르면 저장 후 다시 불러옴 */
function langStep(scene: Phaser.Scene, A: Adder, next: () => void): void {
  const st = loadSettings();
  const y = 760;
  A(matPanel(scene, 360, y + 30, 600, 620, 'parch'));
  A(text(scene, 360, y - 170, '언어를 골라 주세요', TYPE.heading, COLOR.text, true, true).setOrigin(0.5));
  A(text(scene, 360, y - 124, 'Choose your language', TYPE.caption, COLOR.textSub, true, true).setOrigin(0.5));
  const pick = (lang: Lang) => {
    markLangChosen();
    if (lang !== st.lang) {
      saveSettings({ ...st, lang });
      setTimeout(() => location.reload(), 150); // 글자 번역은 시작 때 정해져 다시 불러옴 → 저장된 단계(로그인)부터
      return;
    }
    next();
  };
  // 언어 버튼은 그 언어 글자 그대로(LANG_LABEL). 2026-12-19 번체 중국어 추가 → 세 개, 간격 100
  // 네 개(2026-12-20 일본어 초안, 지금은 ?dev=1에서만)면 간격·높이를 줄여 아래 안내 글과 겹치지 않게. 세 개일 때 배치는 그대로
  const langs = pickableLangs(devQuery());
  const four = langs.length > 3;
  langs.forEach((l, i) => {
    A(button(scene, 360, y - (four ? 60 : 40) + i * (four ? 84 : 100), 440, four ? 74 : 86, LANG_LABEL[l], () => pick(l), { kind: st.lang === l ? 'metal' : 'secondary', size: TYPE.heading }).root);
  });
  A(text(scene, 360, y + 250, '설정에서 언제든 바꿀 수 있어요', TYPE.tiny, COLOR.textSub, true, true).setOrigin(0.5));
}

/** 로그인: 강제하지 않음(제작자) — 어느 쪽을 골라도 게임은 같음 */
function loginStep(scene: Phaser.Scene, A: Adder, finish: () => void): void {
  const y = 780;
  let busy = false;
  if (PLATFORM === 'toss') {
    const withLogin = tossLoginShown(import.meta.env.VITE_TOSS_LOGIN as string | undefined, true);
    A(matPanel(scene, 360, y, 600, withLogin ? 470 : 360, 'parch'));
    A(text(scene, 360, y - (withLogin ? 160 : 110), '시작하기', TYPE.heading, COLOR.text, true, true).setOrigin(0.5));
    A(button(scene, 360, y - (withLogin ? 60 : 20), 460, 92, '바로 시작하기', () => !busy && finish(), { kind: 'cta', size: TYPE.heading }).root);
    if (withLogin) {
      A(button(scene, 360, y + 50, 460, 84, '토스로 로그인하고 시작하기', () => void tossLogin(), { kind: 'secondary', size: TYPE.body }).root);
      A(text(scene, 360, y + 140, '토스로 로그인하면 루비 100을 선물함에 드려요\n어느 쪽으로 시작해도 진행은 토스 계정에 저장돼요', TYPE.tiny, COLOR.textSub, true, true).setOrigin(0.5).setAlign('center').setLineSpacing(4));
    } else {
      A(text(scene, 360, y + 80, '진행은 토스 계정에 저장돼요', TYPE.tiny, COLOR.textSub, true, true).setOrigin(0.5));
    }
    return;
  }
  // iOS: Apple 공식 모양(검은 바탕·흰 Apple 로고·같은 문구) + 게스트
  // 안드로이드: Google 안내 모양(흰 바탕·색 G 표시·"Google로 계속하기") + 게스트
  const google = PLATFORM === 'android';
  A(matPanel(scene, 360, y, 600, 470, 'parch'));
  A(text(scene, 360, y - 160, '시작하기', TYPE.heading, COLOR.text, true, true).setOrigin(0.5));
  if (google) googleButton(scene, A, 360, y - 60, () => void login());
  else appleButton(scene, A, 360, y - 60, () => void login());
  A(button(scene, 360, y + 50, 460, 84, '게스트로 시작하기', () => !busy && finish(), { kind: 'secondary', size: TYPE.body }).root);
  A(text(scene, 360, y + 140, google ? '게스트는 이 기기에만 저장돼요\n나중에 설정에서 Google 계정을 연결할 수 있어요' : '게스트는 이 기기에만 저장돼요\n나중에 설정에서 Apple 계정을 연결할 수 있어요', TYPE.tiny, COLOR.textSub, true, true).setOrigin(0.5).setAlign('center').setLineSpacing(4));

  async function login(): Promise<void> {
    if (busy) return;
    busy = true;
    try {
      let r = await (google ? account.linkGoogle() : account.linkApple());
      // 이 계정에 예전 기록이 있으면 그 계정으로(다시 설치한 사람·폰을 바꾼 사람). 기록이 다르면 로비가 고르기 창을 띄움
      if (!r.ok && r.reason === 'in-use') r = await (google ? account.switchToGoogle() : account.switchToApple());
      if (r.ok) return finish();
      if (r.reason === 'cancelled') return;
      toast(scene, r.reason === 'offline' ? '인터넷 연결을 확인해 주세요' : google ? 'Google 로그인을 하지 못했어요. 게스트로 시작할 수 있어요' : 'Apple 로그인을 하지 못했어요. 게스트로 시작할 수 있어요', COLOR.textSub);
    } finally {
      busy = false;
    }
  }

  async function tossLogin(): Promise<void> {
    if (busy) return;
    busy = true;
    try {
      const m = await import('../systems/tossLogin');
      if (!m.tossLoginSupported()) return toast(scene, '토스 앱을 최신 버전으로 업데이트하면 로그인할 수 있어요', COLOR.textSub);
      const r = await m.tossLoginAndReward();
      if (r === 'cancelled') return;
      if (r === 'failed') return toast(scene, '토스 로그인을 하지 못했어요. 바로 시작할 수 있어요', COLOR.textSub);
      finish();
      if (r === 'ok') toast(scene, '선물함에 루비 100을 넣었어요', COLOR.ok);
    } finally {
      busy = false;
    }
  }
}

/** Apple 로그인 버튼(애플 안내 규칙: 검은 바탕, 흰 Apple 로고와 "Apple로 계속하기", 둥근 모서리) */
function appleButton(scene: Phaser.Scene, A: Adder, x: number, y: number, onClick: () => void): void {
  const w = 460;
  const h = 92;
  const g = A(scene.add.graphics());
  g.fillStyle(0x000000, 1).fillRoundedRect(x - w / 2, y - h / 2, w, h, 16);
  const label = A(text(scene, x + 18, y, 'Apple로 계속하기', TYPE.body, 0xffffff, true, false).setOrigin(0.5));
  // Apple 로고는 애플 기기 시스템 글꼴의 문자(U+F8FF) — Apple 로그인 버튼은 iOS에서만 보이므로 그대로 씀
  A(scene.add.text(label.x - label.width / 2 - 22, y - 2, '', { fontFamily: '-apple-system, system-ui', fontSize: '34px', color: '#ffffff' }).setOrigin(0.5));
  A(scene.add.zone(x, y, w, h).setInteractive({ useHandCursor: true }).on('pointerup', onClick));
}

/** Google 로그인 버튼(Google 안내: 흰 바탕·회색 테·색 G 표시·"Google로 계속하기"). G 표시는 그림 파일 없이 도형으로 그림 */
function googleButton(scene: Phaser.Scene, A: Adder, x: number, y: number, onClick: () => void): void {
  const w = 460;
  const h = 92;
  const g = A(scene.add.graphics());
  g.fillStyle(0xffffff, 1).fillRoundedRect(x - w / 2, y - h / 2, w, h, 16);
  g.lineStyle(2, 0x747775, 1).strokeRoundedRect(x - w / 2, y - h / 2, w, h, 16);
  const label = A(text(scene, x + 22, y, 'Google로 계속하기', TYPE.body, 0x1f1f1f, true, false).setOrigin(0.5));
  googleMark(scene, A, label.x - label.width / 2 - 30, y, 15);
  A(scene.add.zone(x, y, w, h).setInteractive({ useHandCursor: true }).on('pointerup', onClick));
}

/** 색 G 표시: 빨강(위)·노랑(왼쪽 아래)·초록(아래)·파랑(오른쪽 + 가로 막대) */
function googleMark(scene: Phaser.Scene, A: Adder, x: number, y: number, r: number): void {
  const g = A(scene.add.graphics());
  const t = r * 0.42;
  const arc = (color: number, a: number, b: number) =>
    g.lineStyle(t, color, 1).beginPath().arc(x, y, r, Phaser.Math.DegToRad(a), Phaser.Math.DegToRad(b)).strokePath();
  arc(0xea4335, 205, 318);
  arc(0xfbbc05, 150, 210);
  arc(0x34a853, 40, 152);
  arc(0x4285f4, -2, 42);
  g.fillStyle(0x4285f4, 1).fillRect(x - t * 0.1, y - t / 2, r + t / 2, t);
}
