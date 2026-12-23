/**
 * 나라별 법정 안내 자리(관리자팀 12/24 ch2-global, 근거·초안은 기획팀 해외 규정 노트).
 * 글자는 그 나라 말 원문 그대로 두고 번역 사전을 거치지 않는다(한국어 화면에는 안 보임).
 * 빈 값이면 그 자리를 그리지 않는다 — 제작자 결정 전 항목(대만 등급 · 일본 표기 페이지 주소)은 비워 둠.
 */
import type { Lang } from '../i18n/langs';

/** 대만 「網路連線遊戲服務定型化契約應記載事項」 第六點 第四款 확률형 상품 문구 — 한 글자도 바꾸지 않는다(테스트로 고정) */
export const TW_CHANCE_NOTICE = '此為機會中獎商品，消費者購買或參與活動不代表即可獲得特定商品';

/**
 * 대만 미성년자(법정대리인 동의) 안내 — 상점 맨 아래 자리.
 * 1.2.0(관리자팀 12/24): 대만은 첫 출시에서 빠지고 번체는 홍콩 · 마카오에서도 보이며 원문 확인 전이라 빈 값 = 안 보임.
 * 기획팀 초안: 若您未滿十八歲（限制行為能力人或無行為能力人），應由法定代理人閱讀、瞭解並同意本遊戲服務條款之所有內容後，方得使用本遊戲服務；條款變更時亦同。
 */
export const TW_MINOR_NOTICE = '';

/** 대만 등급 표시(遊戲軟體分級管理辦法 第11條) — 등급은 제작자 결정 전이라 비움 = 안 보임. 예: '遊戲分級：保護級（6歲以上）　情節：暴力' */
export const TW_RATING = '';

/**
 * 대만 이용 시간 · 유료 안내(같은 법 第13條) — 타이틀 화면 자리. 1.2.0은 위와 같은 이유로 비움 = 안 보임.
 * 기획팀 초안 2줄: 請注意使用時間，避免沉迷，遊戲中的虛擬情節請勿模仿。 / 本遊戲為免費下載，遊戲內提供付費購買服務，部分內容或服務需另行付費；各商品之內容及金額請見遊戲內商城購買頁面。
 */
export const TW_PLAY_NOTICE: string[] = [];

/** 일본 「特定商取引法に基づく表記」 페이지 주소 — 페이지를 만들기 전이라 비움 = 단추 안 보임 */
export const JP_DISCLOSURE_URL = '';
export const JP_DISCLOSURE_LABEL = '特定商取引法に基づく表記';

/** 확률형 상품(유료 상자 · 룰렛) 가까이에 붙일 한 줄. 번체 화면에서만 */
export const chanceNotice = (lang: Lang): string => (lang === 'zh-TW' ? TW_CHANCE_NOTICE : '');
/** 상점 맨 아래 안내(번체: 미성년자) */
export const shopLegalNotice = (lang: Lang): string => (lang === 'zh-TW' ? TW_MINOR_NOTICE : '');
/** 타이틀 화면 안내 줄(번체: 등급(있으면) + 이용 시간 · 유료) */
export const titleLegalLines = (lang: Lang): string[] => (lang === 'zh-TW' ? [TW_RATING, ...TW_PLAY_NOTICE].filter(Boolean) : []);
/** 일본 표기 페이지 주소(일본어 화면 · 주소가 있을 때만) */
export const jpDisclosureUrl = (lang: Lang): string => (lang === 'ja' ? JP_DISCLOSURE_URL : '');
