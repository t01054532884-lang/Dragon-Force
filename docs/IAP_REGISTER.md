# App Store Connect 인앱 상품 등록표 — 18종 (2026-11-26)

App Store Connect → 앱(드래곤 특공대, `com.dragonforce.app`) → **수익화 → 인앱 구입** → `+` 로 하나씩 만든다.
**상품 ID는 한 번 만들면 바꿀 수 없다** — 아래 값을 그대로 복사. 코드 원본: `src/data/iap.ts`(서버와 같이 씀), 가격·지급은 `src/data/economy.ts`·`pass.ts`·`rubyPass.ts`.

## 칸마다 넣을 것
| App Store Connect 칸 | 넣을 값 |
|---|---|
| 유형 | 아래 표의 "유형" (17종 소모품, 루비 패스만 비소모품) |
| 참조 이름(내부용) | 아래 표 "참조 이름" 그대로 |
| 상품 ID | 아래 표 그대로 |
| 가격 | 대한민국 원 가격 등급에서 표의 금액. 같은 금액이 없으면 가장 가까운 등급 → 알려 주면 코드 `krw`도 맞춤(앱 화면은 스토어 실제 가격을 먼저 보여 줌) |
| 판매 국가 | 전체(기본) |
| 현지화(한국어 + 영어(미국)) | 표시 이름(30자 이내) · 설명(45자 이내) — 아래 표 |
| 심사 정보 → 스크린샷 | 그 상품이 보이는 게임 화면 1장(상점 · 패스 · 루비 패스 · 스킨 룰렛 화면 캡처). 심사 메모: "상점/패스 화면에서 구매, 구매 즉시 지급" |
| 가족 공유 | 끔(소모품은 원래 없음) |

만든 뒤 각 상품이 **"제출 준비 완료"** 상태인지 확인 → 앱 버전 심사 제출 화면의 "인앱 구입 및 구독"에 **18개 모두 추가**해서 앱과 같이 제출.

## 18종

| # | 상품 ID | 유형 | 참조 이름 | 가격 | 한국어 표시 이름 · 설명 | English name · description | 구매 제한(서버) |
|---|---|---|---|---|---|---|---|
| 1 | `ruby_100` | 소모품 | Ruby 100 | ₩1,200 | 루비 100 · 루비 100개 | 100 Rubies · 100 rubies | 없음 |
| 2 | `ruby_550` | 소모품 | Ruby 550 | ₩5,900 | 루비 550 · 루비 500개 + 보너스 50개 | 550 Rubies · 500 rubies + 50 bonus | 없음 |
| 3 | `ruby_1350` | 소모품 | Ruby 1350 | ₩11,000 | 루비 1,350 · 루비 1,000개 + 보너스 350개 | 1,350 Rubies · 1,000 rubies + 350 bonus | 없음 |
| 4 | `ruby_2800` | 소모품 | Ruby 2800 | ₩22,000 | 루비 2,800 · 루비 2,000개 + 보너스 800개 | 2,800 Rubies · 2,000 rubies + 800 bonus | 없음 |
| 5 | `ruby_7500` | 소모품 | Ruby 7500 | ₩55,000 | 루비 7,500 · 루비 5,000개 + 보너스 2,500개 | 7,500 Rubies · 5,000 rubies + 2,500 bonus | 없음 |
| 6 | `pkg_growth_1` | 소모품 | Growth Package | ₩5,900 | 성장 지원 패키지 · 루비 500, 골드 2만, 드래곤 개봉권 3 | Growth Pack · 500 rubies, 20K gold, 3 dragon tickets | 계정당 1 |
| 7 | `pkg_gear_1` | 소모품 | Gear Package | ₩11,000 | 장비 강화 패키지 · 루비 300, 장비 개봉권 15 | Gear Pack · 300 rubies, 15 gear tickets | 계정당 1 |
| 8 | `pkg_rune_1` | 소모품 | Rune Package | ₩11,000 | 룬 성장 패키지 · 루비 300, 룬 개봉권 15 | Rune Pack · 300 rubies, 15 rune tickets | 계정당 1 |
| 9 | `deal_daily_ruby` | 소모품 | Daily Ruby Deal | ₩1,200 | 일일 루비 꾸러미 · 루비 150, 골드 1만 | Daily Ruby Deal · 150 rubies, 10K gold | 하루 1 (KST) |
| 10 | `deal_daily_summon` | 소모품 | Daily Summon Deal | ₩3,300 | 일일 소환 꾸러미 · 루비 100, 드래곤 개봉권 2 | Daily Summon Deal · 100 rubies, 2 dragon tickets | 하루 1 |
| 11 | `deal_weekly_growth` | 소모품 | Weekly Growth Deal | ₩5,900 | 주간 성장 꾸러미 · 루비 600, 골드 3만, 장비 개봉권 5 | Weekly Growth Deal · 600 rubies, 30K gold, 5 gear tickets | 주 1 (월요일) |
| 12 | `deal_weekly_summon` | 소모품 | Weekly Summon Deal | ₩11,000 | 주간 소환 꾸러미 · 루비 500, 드래곤 개봉권 5, 룬 개봉권 5 | Weekly Summon Deal · 500 rubies, 5 dragon + 5 rune tickets | 주 1 |
| 13 | `deal_monthly_res` | 소모품 | Monthly Resource Box | ₩22,000 | 월간 자원 상자 · 루비 2,500, 골드 10만, 장비·룬 개봉권 10씩 | Monthly Resource Box · 2,500 rubies, 100K gold, 10+10 tickets | 월 1 |
| 14 | `deal_monthly_summon` | 소모품 | Monthly Summon Box | ₩33,000 | 월간 소환 상자 · 루비 1,500, 드래곤 개봉권 15 | Monthly Summon Box · 1,500 rubies, 15 dragon tickets | 월 1 |
| 15 | `pass_premium_s` | 소모품 | Dragon Pass Premium | ₩9,900 | 드래곤 패스 프리미엄 · 이번 시즌 프리미엄 보상 30칸 | Dragon Pass Premium · Premium rewards for this season | 시즌(28일)당 1 |
| 16 | `pass_royal_s` | 소모품 | Dragon Pass Royal | ₩19,000 | 드래곤 패스 로열 · 이번 시즌 프리미엄 + 로열 보상 | Dragon Pass Royal · Premium + Royal rewards this season | 시즌당 1 |
| 17 | `skin_key_1` | 소모품 | Skin Roulette Key | ₩4,900 | 스킨 룰렛 열쇠 · 스킨 룰렛 1회 | Skin Roulette Key · 1 skin roulette spin | 없음 |
| 18 | `ruby_pass_1` | **비소모품** | Ruby Pass | ₩25,000 | 루비 패스 · 계정 레벨 30까지 루비 보상 줄 열기 | Ruby Pass · Unlocks ruby rewards up to account Lv.30 | 계정당 1 |

### 유형을 이렇게 정한 이유
- **소모품 17종**: 루비·꾸러미는 받으면 사라지는 재화, 패스는 시즌(28일)마다 다시 사는 상품, 한정 패키지는 계정당 1회를 서버 장부가 지킴(`docs/PAYMENTS.md` 3절).
- **루비 패스만 비소모품(AI 권장)**: 한 번 사면 계속 유지되는 "영구 해제"라, 애플 심사 지침 3.1.1의 "복원 가능해야 하는 구매"에 해당. 비소모품이어야 기기를 바꿔도 "구매 복원"으로 되살아난다. 서버 장부·RevenueCat은 비소모품도 같은 거래 기록으로 처리(코드 변경 없음).
  - 소모품으로 통일하고 싶으면 그래도 동작은 하지만(서버가 계정당 1회를 막음), 심사에서 "복원 안 되는 영구 상품"으로 지적될 수 있음.

## 등록 뒤 순서(요약)
1. RevenueCat → Products → App Store에서 **18종 가져오기(Import)**.
2. RevenueCat 공개 키 → Codemagic `VITE_REVENUECAT_IOS_KEY`, 비밀 키 → `firebase functions:secrets:set REVENUECAT_SECRET_KEY`(지금 임시 값) → 함수 다시 배포.
3. RevenueCat → Webhooks: `https://rcwebhook-3ovvizgaya-du.a.run.app` (11/26 배포 때 나온 주소) + Authorization 헤더.
4. Codemagic 빌드 → TestFlight → 샌드박스 계정으로 루비 1개·패스 1개·루비 패스·스킨 열쇠·구매 복원 시험.

## 2026-12-20 추가: 신규 지휘관 특가 (`starter_commander_1`) — 제작자 확정, 챕터 2 제출 때 같이

App Store Connect·Google Play·토스 콘솔 모두 **소모품**으로 등록하고, 계정당 1번은 서버 장부(`canBuy`, period `once`, limit 1)가 지킨다(다른 패키지와 같은 규칙). 판매 국가는 **전체(한국 포함)**, 기존 이용자도 1번 살 수 있다.

| 칸 | 값 |
|---|---|
| 상품 ID | `starter_commander_1` |
| 유형 | 소모품 |
| 참조 이름(내부용) | Starter Commander Deal |
| 가격 | ₩1,200 (App Store·Google Play 대한민국 등급. 해외 가격은 스토어가 등급에 맞춰 자동 환산) |
| 토스 판매가 | **₩1,100** — 토스는 판매가 = 공급가 × 1.1이라 1,200을 만들 수 없어 `ruby_100`·`deal_daily_ruby`와 같이 1,100(공급가 1,000). `TOSS_KRW`에 반영. 1,210(공급가 1,100)으로 하려면 알려 주세요 |
| 구성 | 루비 300 + 골드 20,000 + 드래곤 개봉권(드래곤·스킬 상자 무료 개봉권) 1 |
| 구매 제한 | 계정당 1 |

| 언어 | 표시 이름(30자 이내) | 설명(45자 이내) |
|---|---|---|
| 한국어 | 신규 지휘관 특가 | 루비 300, 골드 2만, 드래곤 개봉권 1. 계정당 1회 |
| English (U.S.) | New Commander Deal | 300 rubies, 20K gold, 1 dragon ticket |
| 중국어(번체) | 新指揮官特惠 | 紅寶石300、金幣2萬、巨龍開箱券1張，每個帳號限購1次 |

- 번체 낱말은 용어집(`docs/localization/GLOSSARY.md`) 기준: 루비 紅寶石 · 골드 金幣 · 개봉권 開箱券 · 드래곤 巨龍 · "계정당 1회" 每個帳號1次(게임 안 사전과 같음).
- Google Play: 같은 ID·이름·설명(Play는 설명 200자까지라 그대로 넣으면 됨).
- **토스:** 콘솔에 소모품으로 등록 → 받은 sku를 `src/data/iap.ts` `TOSS_SKU.starter_commander_1`에 채우고, 다 채우면 `TOSS_SKU_OPTIONAL`에서 빼기(지금은 빈 칸이라 토스 상점에서 이 카드만 숨김, 상점 나머지는 그대로).
- **서버:** 상품표 `src/data/iap.ts`를 서버 함수가 같이 쓰므로, 판매 전에 functions를 다시 배포해야 서버가 이 상품을 안다(배포 전이면 iapCheck가 `product`로 막고 RevenueCat 거래도 무시). Firebase 배포는 제작자 승인 뒤.
- 게임 화면: 상점 맨 앞 카드("계정당 1회" 리본), 사면 다음에 상점을 열 때부터 사라짐. 해외(한국어가 아닌 언어)에서는 그 아래에 기존 성장 지원 패키지(`pkg_growth_1`)가 "출시 기념" 리본으로 한 장 더(새 상품 아님, 사면 사라짐).
- 게임 안 번체 문구(i18n-zh-tw와 합친 뒤 `src/i18n/zh-TW.ts`에 넣을 것 — 지금 브랜치에는 번체 사전이 없어 영어만 넣음):
  `"신규 지휘관 특가": "新指揮官特惠"`, `"출시 기념": "上市紀念"`, `"가격 불러오는 중": "價格載入中"`, `"가격을 불러오는 중이에요. 잠시 뒤 다시 시도해 주세요": "正在載入價格，請稍後再試"`, `"열쇠 가격은 이번 주 첫 번째 {0}, 두 번째 {1}, 세 번째부터 {2}": "本週鑰匙價格：第1把 {0}，第2把 {1}，第3把起 {2}"`

## 2026-12-20 추가: 영구 광고 생략권 (`ad_skip_forever`) — 제작자 확정, 챕터 2 제출 때 같이

> **출시 전 functions 재배포 필수.** 이 상품과 신규 지휘관 특가는 서버가 같이 쓰는 상품표(`src/data/iap.ts`)에 새로 들어갔다. 배포 전이면 서버가 상품을 몰라서 iapCheck가 `product`로 막고 RevenueCat 거래도 지급하지 않는다. 챕터 2 출시 때 제작자 "배포해"를 받은 뒤 관리자팀이 배포.

보상형 광고 대신 바로 보상을 받는 **영구 상품**. 루비 패스처럼 **비소모품**으로 등록한다(한 번 사면 계속 유지 → 애플 심사 지침 3.1.1 "복원 가능해야 하는 구매"). 계정당 1번은 서버 장부(`canBuy`, period `once`, limit 1)도 지킨다. 기획: 기획팀 `docs/plan/기획팀_영구광고생략권.md` 4절, 가격은 관리자팀 결정 5,900원.

| 칸 | 값 |
|---|---|
| 상품 ID | `ad_skip_forever` |
| 유형 | **비소모품** |
| 참조 이름(내부용) | Ad Skip Forever |
| 가격 | ₩5,900 (App Store·Google Play 대한민국 등급, 해외는 자동 환산) |
| 토스 판매가 | **₩5,500** (공급가 5,000 × 1.1, `ruby_550`·`pkg_growth_1`과 같은 규칙). `TOSS_KRW`에 반영 |
| 효과 | 광고 보고 부활 → 바로 부활(한 판 1번 그대로), 광고 보고 루비 100 → 바로 받기(하루 1번 그대로). 보상량은 늘지 않음 |
| 구매 제한 | 계정당 1 |

| 언어 | 표시 이름(30자 이내) | 설명(45자 이내) |
|---|---|---|
| 한국어 | 영구 광고 생략권 | 광고 없이 바로 부활과 루비 보상을 받아요 |
| English (U.S.) | Permanent Ad Skip | Revive and claim ruby rewards with no ads |
| 중국어(번체) | 永久免廣告券 | 不看廣告直接復活並領取紅寶石獎勵 |

- 번체 낱말: 부활 復活 · 루비 紅寶石(게임 안 사전과 같음). 게임 안 번체 문구는 i18n-zh-tw와 합친 뒤 `src/i18n/zh-TW.ts`에 넣을 것:
  `"영구 광고 생략권": "永久免廣告券"`, `"영구": "永久"`, `"광고 없이 바로 보상을 받아요": "不看廣告直接領取獎勵"`, `"횟수 제한은 그대로예요": "次數限制不變"`, `"바로 부활": "立即復活"`, `"바로 받기": "立即領取"`, `"광고 없이 무료": "免看廣告"`, `"적용 중": "生效中"`, `"광고 생략권 적용": "免廣告已生效"`, `"광고 없이 체력을 가득 채워\n이 자리에서 다시 싸울 수 있어요": "不看廣告即可回滿生命\n在原地繼續戰鬥"`
- Google Play: 같은 ID·이름·설명, 유형은 **일회성 상품(비소모성)**으로 두고 RevenueCat에서도 비소모품으로 가져오기.
- **토스:** 콘솔에 등록 → 받은 sku를 `TOSS_SKU.ad_skip_forever`에 채우고 `TOSS_SKU_OPTIONAL`에서 빼기(지금은 빈 칸이라 토스 상점에서 이 카드만 숨김). 토스에서 산 것과 App Store에서 산 것은 서로 넘어가지 않는다(결제 체계가 다름).
- **저장·복원:** 지급은 저장의 `adSkip: true`(클라우드 저장에 같이 올라감). 같은 Apple ID·구글 계정이면 새 게스트 계정에서도 "구매 복원"으로 받는다: 서버가 권한을 복원한 계정으로 옮기고 원래 계정에서는 뺀다(루비 패스도 같음, `docs/PAYMENTS.md` 비소모품 계정 이전).
- 게임 화면: 상점 "패키지 · 특혜"의 "한정" 탭 맨 아래 카드("영구" 리본, 구성 칸 "바로 부활"·"루비 100"). 사면 버튼이 "적용 중"으로 바뀐다. 부활 창은 "바로 부활", 광고 루비 칸은 "바로 받기"로 바뀌고 광고를 부르지 않는다. 광고 자리가 없는 빌드(웹)는 그대로 광고 칸이 없다.

## 2026-12-20: 해외 가격 표시 규칙
- iOS·안드로이드는 스토어 현지 가격(RevenueCat `priceString`)을 보인다.
- 한국어: 못 받으면 지금처럼 원화 예정가.
- 한국어가 아닌 언어: 원화를 잠깐도 보이지 않는다. 받는 중 "…", 15초 안에 못 받거나 받기에 실패하면 "가격 불러오는 중" + 구매 버튼 잠금(결제 창도 열지 않음). 가격이 도착하면 상점을 다시 그려 바로 풀린다.
- 토스·웹은 언어와 상관없이 지금 방식(원화).
