/**
 * 지원 언어 목록(2026-12-19 해외 진출 1단계: 번체 중국어 zh-TW 추가).
 * 새 언어(ja·vi 등)를 붙일 때: ① LANGS·LANG_LABEL·LANG_FONT에 한 줄씩 ② src/i18n/<언어>.ts 사전(키 = 한국어 원문, en.ts와 같은 키)
 * ③ index.ts의 DICTS·UNITS에 연결 ④ langFromLocale에 휴대폰 언어 규칙. 사전에 없는 문장은 영어로 보여 준다(한국어가 남지 않게).
 * 중국 본토(간체 zh-CN)는 하지 않는다(제작자 결정) → 간체 휴대폰은 영어.
 */
export const LANGS = ['ko', 'en', 'zh-TW', 'ja'] as const;
export type Lang = (typeof LANGS)[number];

export const isLang = (v: unknown): v is Lang => typeof v === 'string' && (LANGS as readonly string[]).includes(v);

/** 언어 고르기 버튼에 쓰는 이름(그 언어 글자로 — 번역하지 않음) */
export const LANG_LABEL: Record<Lang, string> = { ko: '한국어', en: 'English', 'zh-TW': '繁體中文', ja: '日本語' };

/**
 * 아직 초안인 언어: 언어 고르기·휴대폰 언어 자동 선택에 나오지 않는다(이용자에게 반쯤 번역된 화면이 안 보이게).
 * 개발 모드(?dev=1)에서만 고를 수 있다. 번역이 끝나면 여기서 빼면 출시.
 * 2026-12-21 제작자 결정 "일본어도 같이 공개" → ja를 뺌(다음 통합 제출 때 번체와 함께 공개). 새 언어를 시작할 때 다시 여기에 넣는다.
 */
export const LANG_DRAFT: ReadonlySet<Lang> = new Set<Lang>([]);

/** 언어 고르기에 보일 언어(초안은 showDraft일 때만) */
export const pickableLangs = (showDraft = false): Lang[] => LANGS.filter((l) => showDraft || !LANG_DRAFT.has(l));

/**
 * 언어별 글꼴: 글꼴 파일을 넣지 않고(용량 0) 휴대폰에 이미 있는 글꼴 이름을 앞에 둔다.
 * 번체는 iOS PingFang TC, 안드로이드 Noto Sans CJK TC(기본 탑재), PC Microsoft JhengHei. 같은 한자라도 간체용 글꼴이면 모양이 달라서 TC를 먼저.
 * 베트남어(나중)는 성조 기호가 라틴 확장이라 기본 글꼴(San Francisco·Roboto)에 이미 있음 → 따로 지정 안 해도 됨.
 */
export const LANG_FONT: Partial<Record<Lang, string>> = {
  'zh-TW': "'PingFang TC', 'Noto Sans TC', 'Noto Sans CJK TC', 'Microsoft JhengHei', 'Heiti TC', sans-serif",
  // 일본어: iOS Hiragino Sans, 안드로이드 Noto Sans CJK JP(기본 탑재), PC Yu Gothic·Meiryo. 한자 모양이 번체·한국과 달라 JP 글꼴을 먼저
  ja: "'Hiragino Sans', 'Hiragino Kaku Gothic ProN', 'Noto Sans JP', 'Noto Sans CJK JP', 'Yu Gothic', 'Meiryo', sans-serif",
};

/** 휴대폰 언어(BCP 47, navigator.language) → 게임 언어. 일본어(ja)는 ja, 번체 지역(대만·홍콩·마카오·Hant)만 zh-TW, 그 밖의 모르는 언어는 영어 */
export function langFromLocale(locale: string | undefined | null, showDraft = false): Lang {
  const l = (locale ?? '').toLowerCase().replace(/_/g, '-');
  if (l.startsWith('ko')) return 'ko';
  if (l.startsWith('ja')) return showDraft || !LANG_DRAFT.has('ja') ? 'ja' : 'en';
  if (l.startsWith('zh')) {
    if (/-hant\b|-tw\b|-hk\b|-mo\b/.test(l)) return 'zh-TW';
    return 'en'; // 간체(zh, zh-CN, zh-Hans, zh-SG)는 지원 안 함
  }
  return 'en';
}

/** 그림·소리·외부 페이지가 한국어/영어 두 벌뿐일 때 고를 쪽(한국어가 아니면 영어 그림) */
export const assetLang = (l: Lang): 'ko' | 'en' => (l === 'ko' ? 'ko' : 'en');

/** 설정의 언어 버튼: 누를 때마다 다음 언어로(한국어 → English → 繁體中文 → 日本語 → 한국어) */
export const nextLang = (l: Lang, showDraft = false): Lang => {
  const list = pickableLangs(showDraft);
  return list[(list.indexOf(l) + 1) % list.length]; // 목록에 없는 언어(초안)였다면 indexOf −1 → 첫 언어
};

/** 낱말 사이에 띄어쓰기가 없는 언어(한자·가나): 줄바꿈 폭이 있는 글자는 글자 단위로 끊는다(Phaser 기본 줄바꿈은 띄어쓰기에서만 끊음) */
export const LANG_CJK: ReadonlySet<Lang> = new Set<Lang>(['zh-TW', 'ja']);
