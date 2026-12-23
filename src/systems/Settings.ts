import type Phaser from 'phaser';
import { PLATFORM, store } from '../platform';
import { decideBigNum, type BigNumState } from '../data/bigNumNotice';
import { assetLang, isLang, langFromLocale, type Lang } from '../i18n/langs';

// 설정(8단계 v2.0 10.3, 제작자 결정 2026-11-20: 첫 제출은 "소리 켜기/끄기"만 → 같은 날 효과음·배경 음악을 따로 켜고 끔).
// 전투 일시정지 화면 맨 아래에서 효과음·배경 음악을 따로 바꿀 수 있다(제작자 요청 2026-11-20).
// 계정 진행 저장과 따로 둔다 → 진행 초기화·저장 손상과 상관없이 유지, 앱을 다시 켜도 그대로.

export const SETTINGS_KEY = 'dragon-force:settings';

export interface Settings {
  sound: boolean; // 효과음(파일·합성음 모두)
  music: boolean; // 배경 음악
  /** 화면 흔들림(관리자팀 12/21 제작자 피드백): 끄면 모든 카메라 흔들림을 건너뜀 */
  shake?: boolean;
  /** 필살기 컷신(기획팀 12/21 외부 피드백 5절): first = 판마다 드래곤별 처음만(기본) · always = 매번 · off = 끄기(얼굴 띠만) */
  ultCut?: UltCutMode;
  /** 이미 본 첫 플레이 안내(기획자 요청 6: 한 번 확인하면 다시 안 보임) */
  tips: string[];
  /** 언어(2026-11-25): 한국어 / English, 2026-12-19 번체 중국어 — 게임 글자 전체(src/i18n)와 필살기 외침 목소리. 처음엔 기기 언어를 따른다(토스는 늘 한국어) */
  lang: Lang;
  /** 신규 드래곤 패스 로비 팝업 "3일 동안 보지 않기"를 누른 시각 + 3일(ms, 0 = 없음) — 기기 저장 */
  ndPopHideUntil: number;
  /** 챕터 2 패스 로비 팝업 "3일 동안 보지 않기"(패스마다 따로, ch2-pass) — 기기 저장 */
  c2PopHideUntil?: number;
  /** 첫 진입 팝업(출석·패스 권유)을 띄운 날(한국 시간 'YYYY-MM-DD', 1.1.0 하루 하나) — 기기 저장 */
  dailyPopDay?: string;
  /** 1.1.3 "숫자가 커졌어요" 첫 로비 안내: pending = 띄울 차례, done = 봤거나 새 설치(src/data/bigNumNotice.ts) — 기기 저장 */
  bigNum?: BigNumState;
}

/** 저장된 값이 없을 때: 기기 언어가 한국어면 한국어, 일본어면 일본어, 번체 중국어(대만·홍콩)면 번체, 그 밖은 영어(토스 앱은 한국 전용이라 한국어) */
function deviceLang(): Lang {
  if (PLATFORM === 'toss') return 'ko';
  const l = typeof navigator !== 'undefined' ? (navigator.languages?.[0] ?? navigator.language ?? 'ko') : 'ko';
  return langFromLocale(l);
}

export type UltCutMode = 'first' | 'always' | 'off';
export const ULT_CUT_MODES: UltCutMode[] = ['first', 'always', 'off'];
export const ULT_CUT_LABEL: Record<UltCutMode, string> = { first: '처음만', always: '매번', off: '끄기' };
/** 설정 줄 설명(지금 값). 고른 적이 없으면 'default' — 챕터마다 기본이 다름 */
export const ULT_CUT_DESC: Record<UltCutMode | 'default', string> = {
  default: '기본값: 챕터 1은 매번, 챕터 2는 처음만 길게',
  first: '처음만: 판마다 드래곤별 첫 번째만 길게',
  always: '매번: 필살기마다 길게',
  off: '끄기: 짧은 얼굴 띠만',
};
/** 설정 버튼 순서: 기본(고른 값 없음) → 처음만 → 매번 → 끄기 → 기본 */
export function nextUltCut(cur: UltCutMode | undefined): UltCutMode | undefined {
  if (cur === undefined) return ULT_CUT_MODES[0];
  const i = ULT_CUT_MODES.indexOf(cur);
  return i >= ULT_CUT_MODES.length - 1 ? undefined : ULT_CUT_MODES[i + 1];
}

const DEFAULTS: Settings = { sound: true, music: true, tips: [], lang: 'ko', ndPopHideUntil: 0 };

// 2026-12-03(토스 잡렉): 효과음 하나 낼 때마다(soundOn) 설정 JSON을 다시 읽어 전투 중 쓰레기 객체가 쌓였음 →
// 저장 문자열이 그대로면 읽어 둔 값을 쓴다(문자열이 바뀌면 다시 읽음 — 결과는 같음)
let cachedRaw: string | null | undefined;
let cached: Settings | null = null;
function current(): Settings {
  const raw = store.getItem(SETTINGS_KEY);
  if (!cached || raw !== cachedRaw) {
    cached = parseSettings(raw);
    cachedRaw = raw;
  }
  return cached;
}

export function loadSettings(): Settings {
  const s = current();
  return { ...s, tips: [...s.tips] };
}

function parseSettings(raw: string | null): Settings {
  try {
    const j = JSON.parse(raw ?? '{}');
    return {
      sound: typeof j.sound === 'boolean' ? j.sound : DEFAULTS.sound,
      // 예전 저장(소리 하나)은 배경 음악도 같은 값으로 이어받는다
      music: typeof j.music === 'boolean' ? j.music : typeof j.sound === 'boolean' ? j.sound : DEFAULTS.music,
      tips: Array.isArray(j.tips) ? j.tips.filter((t: unknown): t is string => typeof t === 'string') : [],
      lang: PLATFORM === 'toss' ? 'ko' : isLang(j.lang) ? j.lang : deviceLang(),
      ndPopHideUntil: typeof j.ndPopHideUntil === 'number' && Number.isFinite(j.ndPopHideUntil) ? j.ndPopHideUntil : 0,
      ...(typeof j.shake === 'boolean' ? { shake: j.shake } : {}),
      ...(j.ultCut === 'first' || j.ultCut === 'always' || j.ultCut === 'off' ? { ultCut: j.ultCut } : {}),
      ...(typeof j.dailyPopDay === 'string' ? { dailyPopDay: j.dailyPopDay } : {}),
      ...(typeof j.c2PopHideUntil === 'number' && Number.isFinite(j.c2PopHideUntil) ? { c2PopHideUntil: j.c2PopHideUntil } : {}),
      ...(j.bigNum === 'pending' || j.bigNum === 'done' ? { bigNum: j.bigNum } : {}),
    };
  } catch {
    return { ...DEFAULTS, tips: [], lang: deviceLang(), ndPopHideUntil: 0 };
  }
}

/** 1.1.3 첫 실행 때 한 번: 진행 저장이 이미 있었으면(기존 이용자) 안내를 띄울 차례로, 없으면(새 설치) 띄우지 않음으로 정한다 */
export function initBigNumNotice(saveKey: string): void {
  const s = loadSettings();
  if (s.bigNum) return;
  saveSettings({ ...s, bigNum: decideBigNum(undefined, !!store.getItem(saveKey)) });
}

export function saveSettings(s: Settings): void {
  store.setItem(SETTINGS_KEY, JSON.stringify(s));
}

/** 첫 플레이 안내: 'battle-move'(이동·자동 공격) · 'first-card'(레벨업 카드) · 'lab'(연구소 강화) */
export type TipId = 'battle-move' | 'first-card' | 'lab' | 'first-magnet' | `lv-promo-${number}` | `rune-pop-${string}` | `ch2-${string}`;
export const tipSeen = (id: TipId): boolean => current().tips.includes(id);
export function markTip(id: TipId): void {
  const s = loadSettings();
  if (!s.tips.includes(id)) saveSettings({ ...s, tips: [...s.tips, id] });
}

/** 지금 효과음을 내도 되는지(파일·합성음 모두 playSfx 등에서 직접 확인) */
export const soundOn = (): boolean => current().sound;
/** 필살기 외침 목소리 언어(소리 파일은 한국어·영어 두 벌 → 그 밖의 언어는 영어) */
export const voiceLang = (): 'ko' | 'en' => assetLang(current().lang);
/** 화면 흔들림을 해도 되는지(기본 켜짐, main.ts가 카메라 shake에서 확인) */
export const shakeOn = (): boolean => current().shake !== false;
/**
 * 필살기 컷신 설정. 사용자가 고른 값이 있으면 두 챕터 모두 그 값,
 * 안 골랐으면 챕터 1 = 매번(출시판 그대로), 챕터 2 = 처음만(관리자팀 12/23 — "처음만"은 챕터 2 기획으로 승인)
 */
export const ultCutMode = (chapter2 = false): UltCutMode => current().ultCut ?? (chapter2 ? 'first' : 'always');
/** 배경 음악을 틀어도 되는지(Music.ts가 확인) */
export const musicOn = (): boolean => current().music;

/** 게임 전체 소리에 반영: 둘 다 꺼져 있으면 Phaser 전체 음소거. 하나만 꺼진 경우는 각 모듈이 직접 확인 */
export function applySound(game: Phaser.Game): void {
  game.sound.mute = !soundOn() && !musicOn();
}
