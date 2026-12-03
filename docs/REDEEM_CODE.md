# 추천 코드(쿠폰) — 2026-12-03 제작자 지시, 1.0.6

제작자가 홍보할 때 쓰는 코드예요. 코드를 넣으면 **계정당 딱 한 번** 선물함으로 게임 재화가 와요. 첫 코드는 루비 2,200이에요.
iOS·토스·웹 공통이고, 서버에 연결되는 빌드에서만 버튼이 보여요(`cloud.enabled`).

## 흐름
1. 설정 → '코드 입력'(계정 삭제 옆)을 누르면 입력 창이 떠요(HTML 입력칸, `src/ui/codeInput.ts`).
2. 서버 `redeemCode({ code })`가 판단해요(`functions/src/index.ts`, 규칙은 `src/data/redeem.ts`).
   - 코드 정리: 공백·하이픈 빼고 대문자, 영문·숫자 4~20자
   - `codes/{코드}`의 활성 여부·기간·선착순 한도를 확인해요.
   - `redemptions/{uid}`를 트랜잭션으로 만들어요. **계정당 1번(어떤 코드든)**이에요.
   - `codes/{코드}.used`를 +1 해요.
3. 앱은 서버가 돌려준 보상만 **선물함**에 넣어요(선물 id `code:<코드>`, 30일 보관). 사용자는 선물함에서 받아요.
   - 앱 혼자 지급하지 않아요.
   - 같은 계정이 같은 코드를 다시 넣으면 서버가 같은 보상을 다시 돌려줘요.
     - 선물함 저장 전에 앱이 꺼졌다면 그때 들어가요.
     - 이미 들어가 있으면 선물 id가 같아서 두 번 들어가지 않아요("이미 코드 보상을 받은 계정이에요").
4. 게임 재화만 줘요(rubies·gold·tickets·stamina·universalFragments·runeTickets). 결제 상품이나 결제 우회는 열지 않아요(애플 심사).

## 운영: Firestore 콘솔에서 코드 만들기
컬렉션 `codes`, 문서 ID = 코드(대문자)예요.

| 필드 | 타입 | 예(첫 코드) | 뜻 |
|---|---|---|---|
| active | boolean | true | 끄면 바로 막혀요 |
| kind | string | rubies | 보상 종류 |
| amount | number | 2200 | 양(최대 100,000) |
| used | number | 0 | 사용 수(서버가 올려요) |
| startAt | number(ms, 선택) | — | 시작 시각 |
| endAt | number(ms, 선택) | — | 끝 시각(이 시각부터 못 씀) |
| maxUses | number(선택) | — | 선착순 한도 |

- 첫 코드 제안: **`DRAGON2200`**(루비 2,200)
- `redemptions/{uid}`와 `codes`는 클라이언트가 읽거나 쓸 수 없어요(firestore.rules 기본 거부, 서버만).
- 배포: `firebase deploy --only functions:redeemCode`

## 알아 둘 점
- 게스트 계정(Firebase 익명)은 앱을 지우고 새로 깔면 새 계정이 돼요. 그래서 다시 받을 수 있어요. 홍보용 코드라 막지 않았어요. 막으려면 Apple 로그인 계정만 허용하는 식의 규칙이 필요해요.
- 계정당 한 번은 어떤 코드든이에요(관리자팀 해석). 그래서 나중에 이벤트 코드를 따로 주려면 규칙을 '코드마다 1번'(`redemptions/{uid}_{코드}`)으로 바꿔야 해요.
- 테스트: `tests/redeem.test.ts`
