import Phaser from 'phaser';
import { text } from './kit';
import { COLOR, TYPE } from './theme';
import { tr } from '../i18n';

/**
 * 챕터 2 전투 로딩 표시(관리자팀 12/24, 1.2.0):
 * 편대 "출전!" · 다시 하기 · 다음 단계 → 전투(GameScene + defense)가 그림을 읽고 준비하는 5~7초 동안
 * 진한 초록 빈 화면 대신 어두운 남색 바탕 + 단계 이름 + 진행 막대 · % + 도움말 한 줄.
 * - 전투 장면 위에 따로 띄우는 장면(키 ch2loading). 전투 코드 · 규칙 · 난수는 건드리지 않음
 * - 읽기가 끝나도(100%) 준비(셰이더 · 글자 미리 만들기) 동안 남아 있다가, 전투 첫 화면이 그려진 뒤 사라짐
 * - 90%부터 "거의 다 됐어요" + 움직이는 점(100% 뒤 준비 시간에 멈춘 화면에도 보이게)
 * - 그림 읽기에 실패해도 · 전투가 꺼져도 · 오래 걸려도(LOADING_MAX_MS) 영영 남지 않음
 * - 챕터 1(defense 없음)과 봇 · 측정 판은 띄우지 않음
 */
export const CH2_LOADING_KEY = 'ch2loading';
/** 무슨 일이 있어도 이 시간이 지나면 닫음 */
export const LOADING_MAX_MS = 30_000;
/** 도움말: 단계 번호로 고름(게임 난수 · Math.random을 쓰지 않음 — 전투 난수 순서 그대로). 첫 줄만 새 문구 */
export const CH2_TIPS = ['성벽 체력이 0이 되면 패배해요', '드래곤을 끌어 자리를 바꿔 보세요', '세 드래곤으로 성벽을 지켜요', '더 강한 몬스터가 성벽으로 몰려와요'] as const;
export const ALMOST_DONE = '거의 다 됐어요';

export const ch2Tip = (stage: number): string => CH2_TIPS[(((Math.floor(stage) - 1) % CH2_TIPS.length) + CH2_TIPS.length) % CH2_TIPS.length];

interface DefenseLike {
  opts?: { bot?: boolean; stage?: number };
  plan?: { label?: string };
}
/** 전투 장면 시작 데이터 → 로딩 표시를 띄울지 · 무엇을 쓸지(챕터 1 · 봇이면 null) */
export function ch2LoadingInfo(data: unknown): { label: string; stage: number } | null {
  const d = (data as { defense?: DefenseLike } | undefined)?.defense;
  if (!d || d.opts?.bot) return null;
  return { label: d.plan?.label ?? '', stage: d.opts?.stage ?? 1 };
}

/** 이 진행도부터 "거의 다 됐어요"를 함께 보임: 마지막 그림을 다 읽으면 같은 순간에 전투 준비(셰이더 · 글자 미리 만들기)가 이어져 화면이 그 앞 프레임에 멈춤 → 멈춘 화면에도 보이게 */
export const ALMOST_FROM = 0.9;
/** 막대 아래 글: "52%" → 90%부터 "93% · 거의 다 됐어요." (점 1~3개). 문장을 먼저 번역한 뒤 점을 붙임(점이 붙은 문장은 사전에 없음) */
export function loadingLine(v: number, done: boolean, dots: number, t: (s: string) => string = (s) => s): string {
  const p = done ? 1 : Math.max(0, Math.min(1, v));
  const pct = `${Math.round(p * 100)}%`;
  return p >= ALMOST_FROM ? `${pct} · ${t(ALMOST_DONE)}${'.'.repeat(1 + (dots % 3))}` : pct;
}

class Ch2LoadingScene extends Phaser.Scene {
  private battle!: Phaser.Scene;
  private info!: { label: string; stage: number };
  private bar!: Phaser.GameObjects.Graphics;
  private line!: Phaser.GameObjects.Text;
  private v = 0;
  private done = false;
  private dots = 0;
  private offs: (() => void)[] = [];

  constructor() {
    super(CH2_LOADING_KEY);
  }

  init(data: { battle: Phaser.Scene; info: { label: string; stage: number } }): void {
    this.battle = data.battle;
    this.info = data.info;
    this.v = 0;
    this.done = false;
    this.dots = 0;
    this.offs = [];
  }

  /** 요새 그림(편대 화면의 '요새 강화' 단추 그림, 27KB): 다시 하기 · 다음 단계처럼 전투에서 바로 올 때도 같은 모습으로. 실패해도 그림 없이 진행 */
  preload(): void {
    if (!this.textures.exists('fort-wall')) this.load.image('fort-wall', 'art/ch2/fort/fort-wall.webp');
  }

  create(): void {
    const W = 720;
    const H = this.scale.height;
    const cy = H / 2;
    this.cameras.main.setScroll(0, 0);
    this.add.rectangle(W / 2, H / 2, W, H + 4, 0x0e1428, 1).setInteractive(); // 어두운 남색 + 아래 장면 누름 막기
    if (this.textures.exists('fort-wall')) this.add.image(W / 2, cy - 170, 'fort-wall').setDisplaySize(120, 120).setAlpha(0.9);
    text(this, W / 2, cy - 80, '챕터 2: 성벽 방어전', TYPE.caption, COLOR.textSub, true, true).setOrigin(0.5);
    if (this.info.label) text(this, W / 2, cy - 32, this.info.label, TYPE.heading, COLOR.gold, true, true).setOrigin(0.5);
    this.bar = this.add.graphics();
    this.line = text(this, W / 2, cy + 62, '', TYPE.caption, COLOR.text, true, true).setOrigin(0.5);
    text(this, W / 2, cy + 150, ch2Tip(this.info.stage), TYPE.body, 0xb8c4e6, true, true, { align: 'center', wordWrap: { width: 600 } }).setOrigin(0.5);
    const cap = setTimeout(() => this.close(), LOADING_MAX_MS); // 장면 시계가 멈춰도 닫히게 창 시계로
    this.offs.push(() => clearTimeout(cap));
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.release());
    // 진행: 전투 장면의 그림 읽기
    const load = this.battle.load;
    const onProgress = (v: number) => ((this.v = v), this.draw());
    const onComplete = () => ((this.done = true), (this.v = 1), this.draw());
    load.on(Phaser.Loader.Events.PROGRESS, onProgress);
    load.on(Phaser.Loader.Events.COMPLETE, onComplete);
    this.offs.push(() => load.off(Phaser.Loader.Events.PROGRESS, onProgress), () => load.off(Phaser.Loader.Events.COMPLETE, onComplete));
    if (load.isLoading()) this.v = load.progress;
    else if (this.battle.sys.settings.status >= Phaser.Scenes.CREATING) this.done = true;
    this.draw();
    this.time.addEvent({ delay: 400, loop: true, callback: () => { this.dots++; if (this.done || this.v >= ALMOST_FROM) this.draw(); } });
    // 닫기: 전투 create가 끝난 뒤 첫 화면이 다 그려지면(그 프레임은 아직 이 표시가 위에 있음 → 다음 프레임에 전투가 보임)
    const sys = this.battle.sys.events;
    const onCreate = () => {
      this.done = true;
      const onRender = () => this.close();
      this.game.events.once(Phaser.Core.Events.POST_RENDER, onRender);
      this.offs.push(() => this.game.events.off(Phaser.Core.Events.POST_RENDER, onRender));
    };
    const onEnd = () => this.close();
    sys.once(Phaser.Scenes.Events.CREATE, onCreate);
    sys.once(Phaser.Scenes.Events.SHUTDOWN, onEnd);
    sys.once(Phaser.Scenes.Events.DESTROY, onEnd);
    this.offs.push(() => sys.off(Phaser.Scenes.Events.CREATE, onCreate), () => sys.off(Phaser.Scenes.Events.SHUTDOWN, onEnd), () => sys.off(Phaser.Scenes.Events.DESTROY, onEnd));
    if (this.battle.sys.settings.status === Phaser.Scenes.RUNNING) onCreate(); // 이미 시작됨(아주 빠른 기기)
    const st = this.battle.sys.settings.status;
    if (st < Phaser.Scenes.START || st >= Phaser.Scenes.SHUTDOWN) return void this.close(); // 이 표시가 뜨기 전에 전투가 이미 꺼짐
  }

  private draw(): void {
    const x = 110;
    const y = this.scale.height / 2 + 14;
    const w = 500;
    const v = this.done ? 1 : this.v;
    const g = this.bar;
    g.clear();
    g.fillStyle(COLOR.outline, 1).fillRoundedRect(x - 2, y - 2, w + 4, 26, 13);
    g.fillStyle(0x1a2344, 1).fillRoundedRect(x, y, w, 22, 11);
    g.fillStyle(0x5b8cff, 1).fillRoundedRect(x, y, Math.max(22, w * v), 22, 11);
    g.fillStyle(0xffffff, 0.25).fillRoundedRect(x + 4, y + 2, Math.max(14, w * v - 8), 7, 4);
    this.line.setText(loadingLine(v, this.done, this.dots, tr));
  }

  private release(): void {
    for (const off of this.offs.splice(0)) off();
  }

  private close(): void {
    this.release();
    if (this.sys.settings.status > Phaser.Scenes.PENDING && this.sys.settings.status < Phaser.Scenes.SHUTDOWN) this.scene.stop();
  }

  /** 읽는 동안 뒤로가기는 무시(앱이 꺼지지 않게) */
  onPlatformBack(): boolean {
    return true;
  }
}

/** main.ts에서 한 번: 전투 장면이 (다시) 시작될 때마다 챕터 2면 로딩 표시를 위에 띄움 */
export function installCh2Loading(game: Phaser.Game): void {
  game.scene.add(CH2_LOADING_KEY, Ch2LoadingScene, false);
  const battle = game.scene.getScene('game');
  battle.sys.events.on(Phaser.Scenes.Events.START, () => {
    const info = ch2LoadingInfo(battle.sys.settings.data);
    if (!info) return;
    if (game.scene.isActive(CH2_LOADING_KEY) || game.scene.isPaused(CH2_LOADING_KEY)) game.scene.stop(CH2_LOADING_KEY);
    game.scene.start(CH2_LOADING_KEY, { battle, info });
    game.scene.bringToTop(CH2_LOADING_KEY);
  });
}
