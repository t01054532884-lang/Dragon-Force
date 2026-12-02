# 구글 플레이 출시 — 정리 · 기록

**제작자 결정 변경(2026-12-03): 개인 개발자 계정으로 해요.** 결제와 보상형 광고를 넣고 출시하고, 빌드는 Codemagic으로 해요.
11/26에는 사업자(조직) 계정으로 정했는데 바뀌었어요. 그래서 D-U-N-S 기록은 아래 '이전 기록'으로만 남겨요.

- **기준 코드**
  - 1.0.6이 main에 합쳐진 뒤의 main이에요.
  - google-play 브랜치(6152d33)는 이미 update-1.0.5(6e26723)에 들어가 있어요. 그래서 1.0.5 뒤 코드에는 안드로이드 부분이 다 있어요.
- **패키지 이름(applicationId)**: `com.dragonforce.app`
  - iOS 번들 ID와 같아요. 한 번 올리면 못 바꿔요.
- **버전**
  - versionName `1.0.6`(android/app/build.gradle)
  - versionCode는 Codemagic이 빌드 번호 + 100으로 넣어요.
- **SDK 버전**: targetSdk·compileSdk 36, minSdk 24
  - Play는 새 앱에 API 35 이상을 요구해요.
- **빌드 흐름**: `npm run build:android` → `cap sync android` → Codemagic `android-play`가 서명된 `.aab`를 만들어요.

## 1. 계정(제작자) — 개인 계정
1. **Google Play Console 개인 계정** 만들기
   - play.google.com/console → 개인 → 본인 확인(신분증) → 등록비 **$25(1회)**
   - D-U-N-S는 필요 없어요.
2. **판매자(결제) 프로필** 연결
   - 유료 상품을 팔려면 필요해요.
   - ⚠️ 판매자 프로필과 개발자 정보에서 **앱 정보에 공개되는 항목**(이름·주소·연락처)을 입력 전에 Play Console 화면에서 꼭 확인해요.
   - 사업자 정보는 공개하지 않기로 한 제작자 방침과 맞는지 관리자팀이 먼저 봐요.
3. **⚠️ 개인 계정 조건**
   - 2023-11 이후 만든 개인 계정은 프로덕션에 내기 전에 **비공개 테스트에 테스터 12명 이상이 14일 연속 참여**해야 해요.
   - 테스터 모집은 관리자팀·홍보팀이 해요. 이게 가장 긴 일정이에요.

## 2. 코드(1.0.5부터 이미 들어 있음)
- [x] 플랫폼 `android`(`src/platform/android.ts`)
  - 저장·안전 영역·백그라운드는 iOS와 같아요.
  - **안드로이드 뒤로가기**: 전투 → 일시정지, 다른 화면 → 로비, 로비 → 종료 확인
- [x] 결제
  - iOS와 같은 RevenueCat SDK와 서버 함수(iapCheck·iapSync·iapAck)를 써요.
  - 키만 `VITE_REVENUECAT_ANDROID_KEY`예요. 없으면 결제가 꺼져요.
- [x] 결제 안내 문구 "Google Play 정책"(안드로이드)
- [x] **보상형 광고(AdMob)**
  - 앱 ID는 AndroidManifest `com.google.android.gms.ads.APPLICATION_ID`(~1260385313)예요.
  - 보상형 광고 단위는 **`ca-app-pub-1538981463091871/9427097052`**(`src/systems/Ads.ts` LIVE_UNIT.android)예요.
  - 맞춤 광고는 쓰지 않아요(npa). 시험할 때는 `VITE_ADMOB_TEST=1`로 해요.
- [x] "Apple로 연결" 버튼은 iOS에서만 보여요. 안드로이드는 기기 저장 + 게스트 클라우드예요.
- [x] Capacitor 안드로이드 프로젝트(`android/`): 세로 고정, 전체 화면, 앱 아이콘(적응형 포함), 시작 화면
- [x] Codemagic `android-play`(`codemagic.yaml`)
  - 순서: npm ci → 테스트 → `build:android` → versionCode = 빌드 번호 + 100 → `./gradlew bundleRelease` → AAB
  - 서명은 keystore `dragonforce_upload`예요.
  - Play 자동 업로드는 서비스 계정을 넣은 뒤 주석을 풀어요.
- [x] 업로드 키(.jks)
  - 2026-11-26에 만들었어요. 제작자 PC `C:\Users\t0105\dragon-force-keys\`에 있고 저장소·OneDrive 밖이에요.
  - Codemagic "Android keystores"에 `dragonforce_upload`로 등록했어요.
- [ ] **Codemagic android-play 시험 빌드**: 1.0.6 main을 합친 뒤 관리자팀이 해요.
  - 지금까지 실제로 돌린 기록은 없어요.
  - 개발 PC에는 Android SDK가 없어서 gradle 빌드를 확인하지 못했어요.
- [ ] 실제 안드로이드 기기 확인: 위쪽 카메라 구멍·아래 내비게이션 바와 겹침, 뒤로가기, 소리, 백그라운드 정지, 광고, 결제

## 3. 결제(계정·판매자 프로필이 생긴 뒤)
- [ ] Play Console → 수익 창출 → 인앱 상품에 아래 **20종**을 등록해요.
  - 상품 ID는 iOS·서버(`src/data/iap.ts`)와 **글자까지 같아야** 해요.
- [ ] RevenueCat
  1. Android 앱을 추가해요.
  2. Google Play 서비스 계정 JSON을 연결해요.
  3. ruby_pass_1만 비소모품으로, 나머지는 소모품으로 둬요(iOS와 같게).
  4. **공개 키**를 Codemagic 환경 변수 `VITE_REVENUECAT_ANDROID_KEY`에 넣어요. 비밀 키는 채팅이나 저장소에 넣지 않아요.
- [ ] 내부 테스트 트랙에서 라이선스 테스터 계정으로 시험 결제를 해요.

### 인앱 상품 20종(가격은 iOS와 같고, 횟수 제한은 서버 장부가 지켜요)
| 상품 ID | 이름 | 가격(원) | 구매 제한 |
|---|---|---|---|
| ruby_100 | 루비 100 | 1,200 | 없음 |
| ruby_550 | 루비 550 | 5,900 | 없음 |
| ruby_1350 | 루비 1,350 | 11,000 | 없음 |
| ruby_2800 | 루비 2,800 | 22,000 | 없음 |
| ruby_7500 | 루비 7,500 | 55,000 | 없음 |
| pkg_growth_1 | 성장 지원 패키지 | 5,900 | 계정당 1회 |
| pkg_gear_1 | 장비 강화 패키지 | 11,000 | 계정당 1회 |
| pkg_rune_1 | 룬 성장 패키지 | 11,000 | 계정당 1회 |
| deal_daily_ruby | 일일 루비 꾸러미 | 1,200 | 하루 1회 |
| deal_daily_summon | 일일 소환 꾸러미 | 3,300 | 하루 1회 |
| deal_weekly_growth | 주간 성장 꾸러미 | 5,900 | 주 1회 |
| deal_weekly_summon | 주간 소환 꾸러미 | 11,000 | 주 1회 |
| deal_monthly_res | 월간 자원 상자 | 22,000 | 월 1회 |
| deal_monthly_summon | 월간 소환 상자 | 33,000 | 월 1회 |
| pass_premium_s | 드래곤 패스 프리미엄 | 9,900 | 시즌마다 1회 |
| pass_royal_s | 드래곤 패스 로열 | 19,000 | 시즌마다 1회 |
| ruby_pass_1 | 루비 패스 | 25,000 | 계정당 1회(비소모품) |
| skin_key_1 | 스킨 룰렛 열쇠 | 4,900 | 없음 |
| newdragon_pass_1 | 신규 드래곤 패스 | 11,000 | 기간 한정·계정당 1회 |
| newdragon_bahamut_1 | 바하무트 패스 | 33,000 | 기간 한정·계정당 1회(신규 패스와 서로 막음) |

- 2026-11-26 기록은 18종이었어요. 1.0.5에서 신규 드래곤 패스 2종이 늘었어요.
- 지급 내용은 `src/data/iap.ts`와 `src/data/economy.ts`에 있어요.

## 4. 스토어 등록 정보(`자료/`)
- [x] 앱 아이콘 512×512 PNG `자료/icon-512.png`
- [x] 그래픽 이미지(Feature graphic) 1024×500 `자료/feature-1024x500.png`
- [x] 휴대전화 스크린샷 6장(9:16, 720×1280) `자료/phone-*.png`
  - 1.0.6 화면으로 다시 찍을지 출시 전에 정해요.
- [x] 짧은 설명(80자)·자세한 설명·출시 노트·콘텐츠 등급 답 초안 → `스토어문구.md`
- [ ] 개인정보처리방침 URL(이미 공개: GitHub Pages `privacy.html`)
  - 광고(AdMob)와 광고 ID 내용이 있는지 출시 전에 확인해요.
- [ ] 앱 콘텐츠: 데이터 보안 양식 · 콘텐츠 등급(IARC 설문) · **광고 있음** · 대상 연령 · 앱 액세스(로그인 없이 전부 이용 가능)

## 데이터 보안 양식 답(2026-12-03 수정 — 보상형 광고가 들어가서, 제출 전 처리방침과 다시 맞추기)
- **광고 포함: 예**
  - 보상형 광고(AdMob), 사용자가 버튼을 눌러 볼 때만 나와요.
  - 부활 1회와 루비 100(하루 1번)에 써요.
- **광고 ID(AD_ID): 사용**
  - AdMob SDK가 `com.google.android.gms.permission.AD_ID` 권한을 자동으로 넣어요.
  - 맞춤 광고는 끄지만(npa) 광고 ID 수집 자체는 '예'로 답해요.
  - Play Console 질문 "앱에서 광고 ID를 사용하나요?"에는 **예, 광고·마케팅 목적(광고 표시)**으로 답해요.
- **수집**
  - 앱 활동·식별자: Firebase 익명 사용자 ID(클라우드 저장), 게임 진행 데이터
  - 기기·기타 ID: 광고 ID(AdMob)
  - 구매 내역: 결제 확인(RevenueCat·서버)
- **공유**
  - 광고 ID → Google AdMob(광고 표시)
  - 그 밖에 서비스 제공을 위한 처리 위탁: Google Firebase, RevenueCat
- **전송 중 암호화**: 예
- **삭제 요청**: 예(게임 설정 → 계정 삭제)

## 이전 기록(조직 계정 계획 — 2026-12-03 개인 계정으로 바뀌어 쓰지 않음)
| 날짜 | 한 일 | 비고 |
|---|---|---|
| 2026-11-26 | D-U-N-S 무료 신청(Apple 개발자 D-U-N-S 조회 도구 → D&B) | 개인 계정에는 필요 없음 |
| 2026-11-26 | `google-play` 브랜치·작업 폴더, 안드로이드 플랫폼 코드(뒤로가기·결제 키·Apple 연결 숨김), 이 문서 | 1.0.5에 합쳐짐 |
