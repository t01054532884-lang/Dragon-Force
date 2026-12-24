# 앱인토스 인앱결제 · 서버 저장 · 보상형 광고 (toss-iap, 2026-12-02)

제작자 결정(2026-12-02, 관리자팀 전달):
- 토스 인앱결제를 붙여요. 상품은 20종 모두이고, **전부 '소모품'**으로 등록해요. 횟수 제한은 서버 장부(`canBuy`)가 지켜요.
- 토스도 **서버 저장**을 써요. 기기를 바꿔도 산 아이템이 남아야 해요.
- 스킨 룰렛 열쇠도 포함해요. 확률 공개는 지금처럼 보여 주고, 상품명에 과장을 쓰지 않아요.
- 토스 광고 부활을 넣어요. 앱인토스 보상형 광고만 쓰고, 보상은 `userEarnedReward`가 왔을 때만 줘요.
- 가격 5종(1,200·4,900·5,900·19,000·25,000원)은 콘솔에 등록해 반올림 방식을 확인한 뒤 정해요. 그전까지 `TOSS_SKU`는 빈칸으로 둬요.

공식 문서 근거:
- guide/monetization/in-app-payment
- documentation/common/monetization/iap/in-app-purchase
- sdk/domains-api/iap/*
- api/iap
- api/user-key
- api/auth
- integration/server-api
- checklist/app-game
- iaa/interstitial-rewarded-ad

조사 원문 정리는 관리자팀 공유 노트 `toss-iap-plan.md`에 있어요.

## 1. 구조(iOS와 같은 장부·같은 규칙)

```
토스 앱 ─ SDK User.createAnonymousKeyAuthCode() ─▶ 서버 tossLogin ─(mTLS)▶ 토스: 코드 → anonKey
                                                       └▶ Firebase 커스텀 토큰(UID toss_<sha256 40자>)
앱 ─ Identity Toolkit REST ─▶ ID 토큰 ─▶ 서버 함수(callable HTTP) · Firestore REST users/{uid}(진행 저장)

결제: iapCheck → IAP.createOneTimePurchaseOrder({sku})
        └ processProductGrant({orderId}) → tossVerify ─(mTLS)▶ 토스 주문 상태
                                          └▶ 장부 purchases/toss_<orderId> (한 번만)
           → deliverPending(iapSync → 지급 → iapAck) → true (25초 안)
복구: 앱 시작·'구매 복원' → IAP.getPendingOrders → tossVerify → 지급 → IAP.completeProductGrant
```

- 토스 빌드에는 **firebase SDK가 들어가지 않아요**. fetch만 써요. 묶음 크기와 eval·iframe 점검 결과는 그대로예요.
- 주문은 `tossVerify`가 토스 서버에 직접 물어본 것만 장부에 적어요. 그래서 앱이 보낸 금액이나 상품은 믿지 않아요.
  - 같은 주문은 한 번만 적어요(`create`).
  - 다른 계정이 먼저 적은 주문이면 지급하지 않아요.
  - `purchaserMatched === false`이면 거절해요.
  - 이 값이 없으면 받아들이되 `purchaserUnverified` 표시를 해요(문서끼리 설명이 달라서).
- 환불은 상태 조회에서 REFUNDED가 나오면 장부에 `refunded`로 표시해요. 회수 규칙은 iOS와 같이 아직 미정이에요.
- **sku 20종이 모두 채워져야** 토스 상점에 현금 상품이 켜져요. 하나라도 빈칸이면 지금처럼 무료 선물만 나와요. 누를 수 없는 빈 버튼을 막기 위해서예요.
- 출시 체크리스트 대응:

  | 항목 | 처리 |
  |---|---|
  | 결제·광고 중 음악 멈춤 | `audioHold.ts` |
  | 결제창과 같은 금액 | 토스 `displayAmount`를 먼저 받아 두고 상점에 표시 |
  | 결제 내역 보기 | 상점 '구매 내역' |
  | 기기 변경 유지 | 서버 저장 + 장부 |
  | 진입 직후 바텀시트 없음 | 익명 키는 동의 창이 없음 |

## 1-1. 토스 판매가(제작자 결정 2026-12-02 "딱 떨어지게 바꾸기")

토스 판매가는 공급가(10원 단위) × 1.1이고 반올림이 없어요(관리자팀이 콘솔에서 확인). iOS 가격으로 만들 수 없는 5가지만 바꾸고, 지급량은 그대로예요.

| iOS | 토스(공급가) | 상품 |
|---|---|---|
| 1,200 | 1,100(1,000) | 루비 100 · 일일 루비 꾸러미 |
| 4,900 | 4,400(4,000) | 스킨 룰렛 열쇠 |
| 5,900 | 5,500(5,000) | 루비 550 · 성장 지원 패키지 · 주간 성장 꾸러미 |
| 19,000 | 19,800(18,000) | 드래곤 패스 로열 |
| 25,000 | 24,200(22,000) | 루비 패스 |

- 나머지는 iOS와 같아요: 3,300 / 9,900 / 11,000 / 22,000 / 33,000 / 55,000.
- 코드: `TOSS_KRW` · `krwFor`(src/data/iap.ts), 화면은 `priceKrw`(Purchases.ts)를 써요. 토스가 알려 주는 displayAmount가 있으면 그것을 먼저 보여 줘요.
- '% 가치'는 토스 가격으로 다시 계산해요. 로열은 1,510% → 1,440%, 루비 패스는 500% → 520%예요. (12/21 장비 개봉권 환산 100 → 200으로 로열은 iOS 1,610% · 토스 1,540%) 나머지는 그대로예요. **12/24부터 10% 단위 내림**: 로열 iOS 1,600% · 토스 1,540%, 루비 패스 앱 500% · 토스 510%(docs/PAYMENTS.md).
- 서버는 가격을 비교하지 않아요. 지급은 상품 ID로만 정해요(iOS도 같아요).

## 2. 파일

| 파일 | 내용 |
|---|---|
| `src/data/iap.ts` | `TOSS_SKU`(빈칸), `decideTossOrder`·`tossTimeMs`·`isTossOrderId`(서버가 같이 씀) |
| `functions/src/tossApi.ts` | 앱인토스 파트너 API mTLS 호출(익명 키 교환, 주문 상태) |
| `functions/src/index.ts` | `tossLogin` · `tossVerify` · `iapHistory`, `iapSync` 토스 분기 |
| `src/systems/tossServer.ts` | 토스 로그인·ID 토큰 갱신·서버 함수 호출·Firestore REST |
| `src/systems/Cloud.ts` | 서버 창구 `Backend`(Firebase / 토스 fetch), 토스 계정 삭제 |
| `src/systems/tossPurchases.ts` | 토스 결제 창구·미지급 복구 |
| `src/systems/Ads.ts` | 토스 통합 광고(`loadFullScreenAd`/`showFullScreenAd`), ID 없으면 시험 ID |
| `tests/tossIap.test.ts` · `tossPurchases.test.ts` · `tossServer.test.ts` | 판단·흐름·값 변환 |

## 3. 제작자 할 일(순서대로)

1. **콘솔 '내 정보' 사업자 등록·인앱결제 약관 동의·정산 정보**(제작자 직접)
   - 간이과세자예요. 과세 유형은 정산이 확정되면 못 바꿔요.
2. **mTLS 인증서 발급**: 콘솔 → 미니앱 → 개발 > mTLS 인증서 > + 발급받기(이름은 영문). 내려받은 zip은 채팅이나 저장소에 올리지 말아 주세요.
3. **비밀 값 넣기**(제작자 PC에서, 값은 붙여 넣기만 해요). PEM 파일 내용을 그대로 넣으면 돼요.
   ```
   firebase functions:secrets:set TOSS_MTLS_CERT --data-file <이름>_public.crt
   firebase functions:secrets:set TOSS_MTLS_KEY --data-file <이름>_private.key
   ```
4. **커스텀 토큰 권한**: Google Cloud 콘솔 → IAM.
   - 대상은 함수 실행 서비스 계정이에요(2세대 기본값은 `<프로젝트번호>-compute@developer.gserviceaccount.com`).
   - 이 계정에 **'서비스 계정 토큰 생성자'(roles/iam.serviceAccountTokenCreator)** 역할을 줘요.
   - 이 권한이 없으면 `tossLogin`이 토큰을 만들지 못해요.
5. **함수 배포 승인**: `firebase deploy --only functions`(기존 함수도 같이 올라가요. iOS 결제 동작은 바뀌지 않아요).
6. **상품 20종 등록**: 유형은 소모품, 공급가는 가격 결정 뒤에 넣어요. 이미지는 1024×1024예요. 등록이 끝나면 **sku 목록을 개발팀에** 주세요. `TOSS_SKU`를 채워서 커밋할게요.
7. **광고**: 실제 광고 그룹을 만들면 빌드 환경 변수 `VITE_TOSS_AD_REWARDED_RUBY`(루비 100) · `VITE_TOSS_AD_REWARDED_REVIVE`(부활 1)에 넣어요(2026-12-03 자리별로 나눔, 한 자리만 있으면 그 자리만 켜짐).
   - 넣지 않으면 출시용 빌드는 **광고를 꺼요**(관리자팀 결정 2026-12-02: 시험 광고가 출시본에 나가면 정책 위반).
   - 시험 ID(`ait-ad-test-rewarded-id`)는 개발 빌드나 `VITE_TOSS_AD_TEST=1`로 빌드할 때만 써요. QR 시험 빌드는 이 플래그로 만들어요.
   - 실제 ID로 시험하면 제재받아요.
8. **QR 실결제 시험**(돈이 나가요): 가장 싼 상품으로 결제 성공·취소·앱 종료 뒤 복구·환불(Android 콘솔 승인 / iOS Apple)을 확인해요.

## 4. 확인한 것(2026-12-02, 개발팀)

- 자동 테스트 418개를 통과했어요(토스 19개 추가). tsc와 웹·iOS·토스 빌드도 통과했어요.
- 데스크톱 Chrome에서 토스 SDK 대역과 가짜 서버로 확인했어요. 실제 토스 앱이 아니라서 QR 확인이 필요해요.
  - 토스 로그인 → 서버 저장 업로드가 돼요.
  - 결제: 1,210원 표시 → 지급 루비 +100 → 정리(cleanup)까지 돼요.
  - 서버 실패: 토스에 false가 가고, 미결 주문이 남고, '구매 복원'에서 한 번만 지급하고 완료 처리해요.
  - 구매 내역 창이 열려요.
  - 광고: 보는 동안 소리가 멈추고, 보상 100이 들어오고, 다음 광고를 불러와요.
  - 기기 저장을 지우고 다시 켜면 서버 기록(루비 300)으로 복원돼요.
  - 계정 삭제는 서버 기록을 지우고 기기 저장을 초기화해요.
  - **sku가 빈칸이고 서버가 없을 때**(지금 상태)에는 현금 상품을 숨기고, 콘솔 오류가 없고, 광고 루비는 시험 ID로 나와요.
