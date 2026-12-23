# ドラゴン遊撃隊 — 일본어 번역 검수 자료

> 자동 생성: `npm run i18n:review -- ja` (2026-12-21). 사전(`src/i18n/ja.ts`)을 고친 뒤 다시 만든다. 직접 고치지 않는다.
> 문장 2,887개 = 결제·환불·약관 118개 + 나머지 2,769개.

## 쓰는 법
1. 아래 "검수 요청" 상자를 통째로 복사해 AI 대화창(GPT·Gemini 등)에 붙여 넣는다.
2. 이어서 "용어집" 표, 그다음 "파트 0 결제·환불·약관"을 붙여 넣는다.
3. 답을 받으면 "파트 1"부터 차례로 하나씩 붙여 넣는다(파트마다 한 번).
4. 고칠 문장은 개발 2팀에 그대로 넘기면 사전에 반영한다.

## 게임 소개
- 드래곤 한 마리를 손가락으로 끌어 날리며 몰려오는 마수를 자동 공격으로 쓸어 담는 한 손 로그라이크 서바이버 슈팅 게임(ドラゴン遊撃隊).
- 레벨이 오를 때마다 스킬 카드 3장 중 하나를 골라 그 판만의 조합을 만들고, 엘리트와 단계 보스(2페이즈)를 쓰러뜨린다.
- 드래곤 24종 수집·육성, 40단계 × 난이도 3종(쉬움·어려움·매우 어려움), 장비·룬·연구소·패스·스킨으로 길게 키운다.

**대상:** 일본, 10~30대 모바일 게임 이용자

**말투 기준:**
- 일본 모바일 게임의 자연스러운 です・ます체. 버튼은 짧은 명사형.
- 이름·용어는 아래 용어집을 따른다. 더 자연스러운 말이 있으면 "제안"으로 적는다.
- 결제·환불·약관 문구는 뜻이 한 글자라도 달라지면 안 된다(금액·조건·기간·대상).

## 검수 요청 (이 상자를 그대로 복사해서 붙여 넣기)
```
당신은 일본, 10~30대 모바일 게임 이용자를 잘 아는 모바일 게임 현지화 전문가입니다.
한국 모바일 게임 "ドラゴン遊撃隊"(한 손 로그라이크 서바이버 슈팅, 드래곤 수집·육성)의 일본어 번역을 검수해 주세요.

말투 기준:
- 일본 모바일 게임의 자연스러운 です・ます체. 버튼은 짧은 명사형.
- 이름·용어는 아래 용어집을 따른다. 더 자연스러운 말이 있으면 "제안"으로 적는다.
- 결제·환불·약관 문구는 뜻이 한 글자라도 달라지면 안 된다(금액·조건·기간·대상).

곧 표를 여러 번에 나눠 붙여 넣습니다. 표의 열은 "한국어 | English | 日本語"이고, 결제 표에는 "역번역(번역문을 한국어로 되돌린 것)"이 더 있습니다.
한국어가 원문이고 English는 참고용입니다. 먼저 용어집을 받고, 그다음부터 이 형식으로 답해 주세요:

1) 고칠 문장만 표로: 번호 | 한국어 | 지금 日本語 | 고친 日本語 | 이유(뜻 오류 / 어색함 / 용어 불일치 / 너무 김)
2) 문제없는 문장은 적지 마세요. 표 끝에 "나머지 문제없음"만 적어 주세요.
3) {0} {1} 같은 자리표시자, <br>(줄바꿈), 숫자·기호는 그대로 두세요. 바꾸면 게임에서 깨집니다.
4) 결제·환불·약관 문장은 뜻(금액·조건·기간·대상)이 원문과 한 글자라도 다르면 반드시 지적해 주세요.
5) 용어집과 다른 표기를 쓰면 지적하되, 더 좋은 용어가 있으면 "용어 제안"으로 따로 적어 주세요.

준비되면 "준비됨"이라고만 답해 주세요.
```

## 용어집
이름·용어는 이 표를 기준으로 맞춰요(전체 이름표는 `docs/localization/GLOSSARY.md`).

| 한국어 | English | 日本語 |
|---|---|---|
| 드래곤 특공대(게임 이름) | Dragon Force | ドラゴン遊撃隊 |
| 드래곤(일반 명사) | Dragon | ドラゴン |
| ○○ 드래곤(종 이름) | ○○ Dragon | ○○ドラゴン |
| 엘리트 | Elite | エリート |
| 보스 | Boss | ボス |
| 2페이즈(보스) | Phase 2 | 第2形態 |
| 쉬움 / 어려움 / 매우 어려움 | Easy / Hard / Nightmare | イージー / ハード / ナイトメア |
| 단계(스테이지) | Stage | ステージ |
| 필살기 | Ultimate | 必殺技 |
| 기본 공격 | Basic Attack | 通常攻撃 |
| 액티브 / 패시브 | Active / Passive | アクティブ / パッシブ |
| 화염 브레스 | Fire Breath | ファイアブレス |
| 번개 숨결 | Lightning Breath | 雷のブレス |
| 드래곤 메테오 | Dragon Meteor | ドラゴンメテオ |
| 드래곤 오브 | Dragon Orb | ドラゴンオーブ |
| 얼음 파편 / 날개 폭풍 | Ice Shards / Wing Storm | アイスシャード / ウィングストーム |
| 연구소 | Lab | 研究所 |
| 장비 / 룬 | Gear / Runes | 装備 / ルーン |
| 드래곤 패스 / 루비 패스 | Dragon Pass / Ruby Pass | ドラゴンパス / ルビーパス |
| 망토 / 발자국 / 스킨 | Cape / Footprints / Skins | マント / 足あと / スキン |
| 루비 / 골드 | Rubies / Gold | ルビー / ゴールド |
| 행동력 | Energy | スタミナ |
| 정수 | Essence | エッセンス |
| 조각(드래곤 승급 재료) | Shards | かけら |
| 범용 조각 | Universal Shards | 汎用かけら |
| 파편(공격으로 날아가는 조각) | Shards | 破片 |
| 상자 / 개봉권 | Chest / Chest Ticket | 宝箱 / 開封券 |
| 천장(보장) | Pity | 天井 |
| 스킨 룰렛 / 행운 룰렛 | Skin Roulette / Lucky Roulette | スキンルーレット / ラッキールーレット |
| 새 판(룰렛 교체) | new round | 新ラウンド |
| 선물함 | Mailbox | プレゼントボックス |
| 검은 왕관 조각(이야기) | Black Crown Shard | 黒い王冠のかけら |
| 마수 / 성지(이야기) | Beasts / Holy Land | 魔獣 / 聖地 |

## 파트 0 — 결제·환불·약관 (118개, 먼저 검수)
뜻이 틀리면 안 되는 문장이에요. 역번역은 번역문을 다시 한국어로 옮긴 것이라 원문과 뜻이 같은지 바로 비교할 수 있어요.

| # | 한국어 | English | 日本語 | 역번역 |
|---|---|---|---|---|
| P1 | 결제·환불은 App Store 정책을 따라요<br>미성년자는 보호자 동의 후 구매해 주세요 | Payments and refunds follow App Store policy<br>Minors need guardian consent before purchasing | 決済・返金はApp Storeのポリシーに従います<br>未成年の方は保護者の同意を得てから購入してください | 결제·환불은 App Store 정책을 따릅니다<br>미성년자는 보호자 동의를 받은 뒤 구매해 주세요 |
| P2 | 결제·환불은 App Store 정책을 따라요 미성년자는 보호자 동의 후 구매해 주세요 | Payments and refunds follow App Store policy Minors need guardian consent before purchasing | 決済・返金はApp Storeのポリシーに従います 未成年の方は保護者の同意を得てから購入してください | 결제·환불은 App Store 정책을 따릅니다 미성년자는 보호자 동의를 받은 뒤 구매해 주세요 |
| P3 | 결제·환불은 App Store 정책을 따라요<br>미성년자는 보호자 동의 후 구매해 주세요<br> | Payments and refunds follow App Store policy<br>Minors need guardian consent before purchasing<br> | 決済・返金はApp Storeのポリシーに従います<br>未成年の方は保護者の同意を得てから購入してください<br> | 결제·환불은 App Store 정책을 따릅니다<br>미성년자는 보호자 동의를 받은 뒤 구매해 주세요<br> |
| P4 | 결제·환불은 App Store 정책을 따라요 미성년자는 보호자 동의 후 구매해 주세요<br> | Payments and refunds follow App Store policy Minors need guardian consent before purchasing<br> | 決済・返金はApp Storeのポリシーに従います 未成年の方は保護者の同意を得てから購入してください<br> | 결제·환불은 App Store 정책을 따릅니다 미성년자는 보호자 동의를 받은 뒤 구매해 주세요<br> |
| P5 | 결제·환불은 App Store 정책을 따라요<br>미성년자는 보호자 동의 후 구매해 주세요 받은 유료 상품을 쓰지 않았다면 7일 안에 청약철회를 요청할 수 있고, 쓰거나 연 상품은 철회가 제한돼요<br>유료 상품은 결제 서버 확인 뒤 지급돼요 | Payments and refunds follow App Store policy<br>Minors need guardian consent before purchasing. If you haven't used a paid item, you can request a withdrawal within 7 days; used or opened items can't be withdrawn<br>Paid items are delivered after server verification | 決済・返金はApp Storeのポリシーに従います<br>未成年の方は保護者の同意を得てから購入してください 受け取った有料商品を使っていなければ7日以内に購入の撤回を申請できます。使用・開封した商品は撤回が制限されます<br>有料商品は決済サーバーの確認後に付与されます | 결제·환불은 App Store 정책을 따릅니다<br>미성년자는 보호자 동의를 받은 뒤 구매해 주세요 받은 유료 상품을 사용하지 않았다면 7일 이내에 구매 철회를 신청할 수 있습니다. 사용·개봉한 상품은 철회가 제한됩니다<br>유료 상품은 결제 서버 확인 후 지급됩니다 |
| P6 | 결제·환불은 App Store 정책을 따라요 미성년자는 보호자 동의 후 구매해 주세요 받은 유료 상품을 쓰지 않았다면 7일 안에 청약철회를 요청할 수 있고, 쓰거나 연 상품은 철회가 제한돼요 유료 상품은 결제 서버 확인 뒤 지급돼요 | Payments and refunds follow App Store policy Minors need guardian consent before purchasing. If you haven't used a paid item, you can request a withdrawal within 7 days; used or opened items can't be withdrawn Paid items are delivered after server verification | 決済・返金はApp Storeのポリシーに従います 未成年の方は保護者の同意を得てから購入してください 受け取った有料商品を使っていなければ7日以内に購入の撤回を申請できます。使用・開封した商品は撤回が制限されます 有料商品は決済サーバーの確認後に付与されます | 결제·환불은 App Store 정책을 따릅니다 미성년자는 보호자 동의를 받은 뒤 구매해 주세요 받은 유료 상품을 사용하지 않았다면 7일 이내에 구매 철회를 신청할 수 있습니다. 사용·개봉한 상품은 철회가 제한됩니다 유료 상품은 결제 서버 확인 후 지급됩니다 |
| P7 | 받은 유료 상품을 쓰지 않았다면 7일 안에 청약철회를 요청할 수 있고,<br>쓰거나 연 상품은 철회가 제한돼요<br>유료 상품은 결제 서버 확인 뒤 지급돼요 | If you haven't used a paid item, you can request a withdrawal within 7 days;<br>used or opened items can't be withdrawn<br>Paid items are delivered after server verification | 受け取った有料商品を使っていなければ7日以内に購入の撤回を申請できます。<br>使用・開封した商品は撤回が制限されます<br>有料商品は決済サーバーの確認後に付与されます | 받은 유료 상품을 사용하지 않았다면 7일 이내에 구매 철회를 신청할 수 있습니다.<br>사용·개봉한 상품은 철회가 제한됩니다<br>유료 상품은 결제 서버 확인 후 지급됩니다 |
| P8 | 받은 유료 상품을 쓰지 않았다면 7일 안에 청약철회를 요청할 수 있고,<br>쓰거나 연 상품은 철회가 제한돼요 유료 상품은 결제 서버 확인 뒤 지급돼요 | If you haven't used a paid item, you can request a withdrawal within 7 days;<br>used or opened items can't be withdrawn Paid items are delivered after server verification | 受け取った有料商品を使っていなければ7日以内に購入の撤回を申請できます。<br>使用・開封した商品は撤回が制限されます 有料商品は決済サーバーの確認後に付与されます | 받은 유료 상품을 사용하지 않았다면 7일 이내에 구매 철회를 신청할 수 있습니다.<br>사용·개봉한 상품은 철회가 제한됩니다 유료 상품은 결제 서버 확인 후 지급됩니다 |
| P9 | 받은 유료 상품을 쓰지 않았다면 7일 안에 청약철회를 요청할 수 있고, 쓰거나 연 상품은 철회가 제한돼요<br>유료 상품은 결제 서버 확인 뒤 지급돼요 | If you haven't used a paid item, you can request a withdrawal within 7 days; used or opened items can't be withdrawn<br>Paid items are delivered after server verification | 受け取った有料商品を使っていなければ7日以内に購入の撤回を申請できます。使用・開封した商品は撤回が制限されます<br>有料商品は決済サーバーの確認後に付与されます | 받은 유료 상품을 사용하지 않았다면 7일 이내에 구매 철회를 신청할 수 있습니다. 사용·개봉한 상품은 철회가 제한됩니다<br>유료 상품은 결제 서버 확인 후 지급됩니다 |
| P10 | 받은 유료 상품을 쓰지 않았다면 7일 안에 청약철회를 요청할 수 있고, 쓰거나 연 상품은 철회가 제한돼요 유료 상품은 결제 서버 확인 뒤 지급돼요 | If you haven't used a paid item, you can request a withdrawal within 7 days; used or opened items can't be withdrawn Paid items are delivered after server verification | 受け取った有料商品を使っていなければ7日以内に購入の撤回を申請できます。使用・開封した商品は撤回が制限されます 有料商品は決済サーバーの確認後に付与されます | 받은 유료 상품을 사용하지 않았다면 7일 이내에 구매 철회를 신청할 수 있습니다. 사용·개봉한 상품은 철회가 제한됩니다 유료 상품은 결제 서버 확인 후 지급됩니다 |
| P11 | 쓰거나 연 상품은 철회가 제한돼요<br>유료 상품은 결제 서버 확인 뒤 지급돼요 | used or opened items can't be withdrawn<br>Paid items are delivered after server verification | 使用・開封した商品は撤回が制限されます<br>有料商品は決済サーバーの確認後に付与されます | 사용·개봉한 상품은 철회가 제한됩니다<br>유료 상품은 결제 서버 확인 후 지급됩니다 |
| P12 | 쓰거나 연 상품은 철회가 제한돼요 유료 상품은 결제 서버 확인 뒤 지급돼요 | used or opened items can't be withdrawn Paid items are delivered after server verification | 使用・開封した商品は撤回が制限されます 有料商品は決済サーバーの確認後に付与されます | 사용·개봉한 상품은 철회가 제한됩니다 유료 상품은 결제 서버 확인 후 지급됩니다 |
| P13 | 결제는 토스 인앱결제로 진행돼요<br>환불: iPhone은 Apple 고객센터, Android는 토스 앱 '환불받기'<br> | Payments use Toss in-app payments<br>Refunds: iPhone via Apple Support, Android via 'Get a refund' in the Toss app<br> | 決済はTossアプリ内決済で行われます<br>返金：iPhoneはAppleサポート、AndroidはTossアプリの「返金を受ける」<br> | 결제는 토스 앱 내 결제로 진행돼요<br>환불: iPhone은 Apple 지원, Android는 토스 앱의 '환불받기'<br> |
| P14 | 결제는 토스 인앱결제로 진행돼요 환불: iPhone은 Apple 고객센터, Android는 토스 앱 '환불받기'<br> | Payments use Toss in-app payments Refunds: iPhone via Apple Support, Android via 'Get a refund' in the Toss app<br> | 決済はTossアプリ内決済で行われます 返金：iPhoneはAppleサポート、AndroidはTossアプリの「返金を受ける」<br> | 결제는 토스 앱 내 결제로 진행돼요 환불: iPhone은 Apple 지원, Android는 토스 앱의 '환불받기'<br> |
| P15 | 미성년자는 보호자 동의 후 구매해 주세요<br>받은 유료 상품을 쓰지 않았다면 7일 안에<br>청약철회를 요청할 수 있고, 쓰거나 연 상품은 철회가 제한돼요 | Minors need guardian consent before purchasing<br>If you haven't used a paid item, you can request<br>a withdrawal within 7 days; used or opened items can't be withdrawn | 未成年の方は保護者の同意を得てから購入してください<br>受け取った有料商品を使っていなければ7日以内に<br>購入の撤回を申請できます。使用・開封した商品は撤回が制限されます | 미성년자는 보호자 동의를 받은 뒤 구매해 주세요<br>받은 유료 상품을 사용하지 않았다면 7일 이내에<br>구매 철회를 신청할 수 있습니다. 사용·개봉한 상품은 철회가 제한됩니다 |
| P16 | 미성년자는 보호자 동의 후 구매해 주세요 받은 유료 상품을 쓰지 않았다면 7일 안에<br>청약철회를 요청할 수 있고, 쓰거나 연 상품은 철회가 제한돼요 | Minors need guardian consent before purchasing If you haven't used a paid item, you can request<br>a withdrawal within 7 days; used or opened items can't be withdrawn | 未成年の方は保護者の同意を得てから購入してください 受け取った有料商品を使っていなければ7日以内に<br>購入の撤回を申請できます。使用・開封した商品は撤回が制限されます | 미성년자는 보호자 동의를 받은 뒤 구매해 주세요 받은 유료 상품을 사용하지 않았다면 7일 이내에<br>구매 철회를 신청할 수 있습니다. 사용·개봉한 상품은 철회가 제한됩니다 |
| P17 | 결제는 토스 인앱결제로 진행돼요<br>환불: iPhone은 Apple 고객센터, Android는 토스 앱 '환불받기'<br>미성년자는 보호자 동의 후 구매해 주세요<br>받은 유료 상품을 쓰지 않았다면 7일 안에<br>청약철회를 요청할 수 있고, 쓰거나 연 상품은 철회가 제한돼요 | Payments use Toss in-app payments<br>Refunds: iPhone via Apple Support, Android via 'Get a refund' in the Toss app<br>Minors need guardian consent before purchasing<br>If you haven't used a paid item, you can request<br>a withdrawal within 7 days; used or opened items can't be withdrawn | 決済はTossアプリ内決済で行われます<br>返金：iPhoneはAppleサポート、AndroidはTossアプリの「返金を受ける」<br>未成年の方は保護者の同意を得てから購入してください<br>受け取った有料商品を使っていなければ7日以内に<br>購入の撤回を申請できます。使用・開封した商品は撤回が制限されます | 결제는 토스 앱 내 결제로 진행돼요<br>환불: iPhone은 Apple 지원, Android는 토스 앱의 '환불받기'<br>미성년자는 보호자의 동의를 받은 후 구매해 주세요<br>받은 유료 상품을 사용하지 않았다면 7일 이내에<br>구매 철회를 신청할 수 있어요. 사용·개봉한 상품은 철회가 제한돼요 |
| P18 | 결제는 토스 인앱결제로 진행돼요 환불: iPhone은 Apple 고객센터, Android는 토스 앱 '환불받기'<br>미성년자는 보호자 동의 후 구매해 주세요 받은 유료 상품을 쓰지 않았다면 7일 안에<br>청약철회를 요청할 수 있고, 쓰거나 연 상품은 철회가 제한돼요 | Payments use Toss in-app payments Refunds: iPhone via Apple Support, Android via 'Get a refund' in the Toss app<br>Minors need guardian consent before purchasing If you haven't used a paid item, you can request<br>a withdrawal within 7 days; used or opened items can't be withdrawn | 決済はTossアプリ内決済で行われます 返金：iPhoneはAppleサポート、AndroidはTossアプリの「返金を受ける」<br>未成年の方は保護者の同意を得てから購入してください 受け取った有料商品を使っていなければ7日以内に<br>購入の撤回を申請できます。使用・開封した商品は撤回が制限されます | 결제는 토스 앱 내 결제로 진행돼요 환불: iPhone은 Apple 지원, Android는 토스 앱의 '환불받기'<br>미성년자는 보호자의 동의를 받은 후 구매해 주세요 받은 유료 상품을 사용하지 않았다면 7일 이내에<br>구매 철회를 신청할 수 있어요. 사용·개봉한 상품은 철회가 제한돼요 |
| P19 | 결제는 토스 인앱결제로 진행돼요<br>환불: iPhone은 Apple 고객센터, Android는 토스 앱 '환불받기' 미성년자는 보호자 동의 후 구매해 주세요<br>받은 유료 상품을 쓰지 않았다면 7일 안에 청약철회를 요청할 수 있고, 쓰거나 연 상품은 철회가 제한돼요 | Payments use Toss in-app payments<br>Refunds: iPhone via Apple Support, Android via 'Get a refund' in the Toss app Minors need guardian consent before purchasing<br>If you haven't used a paid item, you can request a withdrawal within 7 days; used or opened items can't be withdrawn | 決済はTossアプリ内決済で行われます<br>返金：iPhoneはAppleサポート、AndroidはTossアプリの「返金を受ける」 未成年の方は保護者の同意を得てから購入してください<br>受け取った有料商品を使っていなければ7日以内に購入の撤回を申請できます。使用・開封した商品は撤回が制限されます | 결제는 토스 앱 내 결제로 진행돼요<br>환불: iPhone은 Apple 지원, Android는 토스 앱의 '환불받기' 미성년자는 보호자의 동의를 받은 후 구매해 주세요<br>받은 유료 상품을 사용하지 않았다면 7일 이내에 구매 철회를 신청할 수 있어요. 사용·개봉한 상품은 철회가 제한돼요 |
| P20 | 결제는 토스 인앱결제로 진행돼요 환불: iPhone은 Apple 고객센터, Android는 토스 앱 '환불받기' 미성년자는 보호자 동의 후 구매해 주세요 받은 유료 상품을 쓰지 않았다면 7일 안에 청약철회를 요청할 수 있고, 쓰거나 연 상품은 철회가 제한돼요 | Payments use Toss in-app payments Refunds: iPhone via Apple Support, Android via 'Get a refund' in the Toss app Minors need guardian consent before purchasing If you haven't used a paid item, you can request a withdrawal within 7 days; used or opened items can't be withdrawn | 決済はTossアプリ内決済で行われます 返金：iPhoneはAppleサポート、AndroidはTossアプリの「返金を受ける」 未成年の方は保護者の同意を得てから購入してください 受け取った有料商品を使っていなければ7日以内に購入の撤回を申請できます。使用・開封した商品は撤回が制限されます | 결제는 토스 앱 내 결제로 진행돼요 환불: iPhone은 Apple 지원, Android는 토스 앱의 '환불받기' 미성년자는 보호자의 동의를 받은 후 구매해 주세요 받은 유료 상품을 사용하지 않았다면 7일 이내에 구매 철회를 신청할 수 있어요. 사용·개봉한 상품은 철회가 제한돼요 |
| P21 | 열쇠 가격은 이번 주 첫 번째 {0}원, 두 번째 {1}원, 세 번째부터 {2}원 | Key price this week: 1st {0}, 2nd {1}, 3rd and later {2} | 今週の鍵の価格：1個目 {0}、2個目 {1}、3個目以降 {2} | 이번 주 열쇠 가격: 첫 번째 {0}, 두 번째 {1}, 세 번째부터 {2} |
| P22 | 새 판이 오면 다시 첫 번째 가격부터예요 | A new board resets the price | 新ラウンドになると、また1個目の価格から始まります | 새 회차가 되면 다시 첫 번째 가격부터 시작해요 |
| P23 | 행동력 구매 | Buy Energy | スタミナ購入 | 행동력(스태미나) 구매 |
| P24 | 개인정보처리방침 | Privacy Policy | プライバシーポリシー | 개인정보처리방침 |
| P25 | 이용약관 | Terms of Service | 利用規約 | 이용약관 |
| P26 | Apple 연결은 App Store 앱에서 할 수 있어요 | Apple linking is available in the App Store app | Apple連携はApp Store版アプリで行えます | Apple 연동은 App Store판 앱에서 할 수 있습니다 |
| P27 | [골드 구매] {0} | [Gold Purchase] {0} | [ゴールド購入] {0} | [골드 구매] {0} |
| P28 | {0}원 | {0} | {0} | {0} |
| P29 | · 열쇠 1개({0}원)로 1회. 뽑힌 칸은 다시 나오지 않고, 남은 칸의 가중치로 확률을 다시 나눕니다. | · 1 Key ({0}) per spin. Drawn slots won't appear again; odds are recalculated from the remaining slots' weights. | ・ 鍵1個（{0}）で1回。当たったマスは二度と出ず、残りのマスの重みで確率を分け直します。 | · 열쇠 1개({0})로 1회. 당첨된 칸은 다시 나오지 않고, 남은 칸의 가중치로 확률을 다시 나눕니다. |
| P30 | 결제 사용자 전환 실패 | Payment user switch failed | 決済ユーザーの切り替えに失敗 | 결제 사용자 전환 실패 |
| P31 | 결제 승인을 기다리는 중이에요. 승인되면 자동으로 지급돼요 | Payment pending approval. It will be delivered automatically once approved | 決済の承認待ちです。承認されると自動で付与されます | 결제 승인 대기 중입니다. 승인되면 자동으로 지급됩니다 |
| P32 | 결제 실패 | Payment Failed | 決済失敗 | 결제 실패 |
| P33 | 결제 준비 실패 | Payment setup failed | 決済の準備に失敗 | 결제 준비 실패 |
| P34 | 결제 확인이 늦어지고 있어요. 잠시 뒤 "구매 복원"을 눌러 주세요 | Payment confirmation is delayed. Please tap "Restore Purchases" shortly | 決済の確認が遅れています。しばらくしてから「購入の復元」をタップしてください | 결제 확인이 늦어지고 있습니다. 잠시 후 "구매 복원"을 눌러 주세요 |
| P35 | 결제·환불은 App Store 정책을 따라요 | Payments and refunds follow App Store policy | 決済・返金はApp Storeのポリシーに従います | 결제·환불은 App Store 정책을 따릅니다 |
| P36 | 결제·환불은 App Store 정책을 따라요 · 미성년자는 보호자 동의 후 구매해 주세요 | Payments and refunds follow App Store policy · Minors need guardian consent before purchasing | 決済・返金はApp Storeのポリシーに従います・未成年の方は保護者の同意を得てから購入してください | 결제·환불은 App Store 정책을 따릅니다 · 미성년자는 보호자 동의를 받은 뒤 구매해 주세요 |
| P37 | 결제·환불은 App Store 정책을 따라요 · 미성년자는 보호자 동의 후 구매해 주세요<br> | Payments and refunds follow App Store policy · Minors need guardian consent before purchasing<br> | 決済・返金はApp Storeのポリシーに従います・未成年の方は保護者の同意を得てから購入してください<br> | 결제·환불은 App Store 정책을 따릅니다 · 미성년자는 보호자 동의를 받은 뒤 구매해 주세요<br> |
| P38 | 결제·환불은 App Store 정책을 따라요 · 미성년자는 보호자 동의 후 구매해 주세요 받은 유료 상품을 쓰지 않았다면 7일 안에 청약철회를 요청할 수 있고, 쓰거나 연 상품은 철회가 제한돼요 · 유료 상품은 결제 서버 확인 뒤 지급돼요 | Payments and refunds follow App Store policy · Minors need guardian consent before purchasing. If you haven't used a paid item, you can request a withdrawal within 7 days; used or opened items can't be withdrawn · Paid items are delivered after server verification | 決済・返金はApp Storeのポリシーに従います・未成年の方は保護者の同意を得てから購入してください 受け取った有料商品を使用していない場合は7日以内に購入の撤回を申請できます。使用・開封した商品は撤回が制限されます・有料商品は決済サーバーの確認後に付与されます | 결제·환불은 App Store 정책을 따릅니다 · 미성년자는 보호자 동의를 받은 뒤 구매해 주세요 받은 유료 상품을 사용하지 않은 경우 7일 이내에 구매 철회를 신청할 수 있습니다. 사용·개봉한 상품은 철회가 제한됩니다 · 유료 상품은 결제 서버 확인 후 지급됩니다 |
| P39 | 결제는 App Store 앱에서 할 수 있어요 | Purchases are available in the App Store app | 決済はApp Storeアプリで行えます | 결제는 App Store 앱에서 할 수 있습니다 |
| P40 | 결제를 완료하지 못했어요. 잠시 뒤 다시 시도해 주세요 | Couldn't complete payment. Please try again shortly | 決済を完了できませんでした。しばらくしてから再度お試しください | 결제를 완료하지 못했습니다. 잠시 후 다시 시도해 주세요 |
| P41 | 계속하려면 App Store에서 업데이트해 주세요 | Please update on the App Store to continue | 続けるにはApp Storeでアップデートしてください | 계속하려면 App Store에서 업데이트해 주세요 |
| P42 | 계정 삭제 | Delete Account | アカウント削除 | 계정 삭제 |
| P43 | 계정 삭제 실패 | Account deletion failed | アカウント削除に失敗 | 계정 삭제 실패 |
| P44 | 계정을 삭제하면 드래곤·장비·골드·루비(구매한 루비 포함)와 | Deleting your account erases your dragons, gear, Gold, Rubies (including purchased Rubies) | アカウントを削除すると、ドラゴン・装備・ゴールド・ルビー（購入したルビーを含む）と | 계정을 삭제하면 드래곤·장비·골드·루비(구매한 루비 포함)와 |
| P45 | 계정을 삭제하면 드래곤·장비·골드·루비(구매한 루비 포함)와<br>모든 진행 기록이 지워지고 되돌릴 수 없어요. | Deleting your account erases your dragons, gear,<br>Gold, Rubies (including purchased Rubies)<br>and all progress. This can't be undone. | アカウントを削除すると、ドラゴン・装備・ゴールド・ルビー（購入したルビーを含む）と<br>すべての進行記録が消え、元に戻せません。 | 계정을 삭제하면 드래곤·장비·골드·루비(구매한 루비 포함)와<br>모든 진행 기록이 사라지며 되돌릴 수 없습니다. |
| P46 | 계정을 삭제하면 드래곤·장비·골드·루비(구매한 루비 포함)와 모든 진행 기록이 지워지고 되돌릴 수 없어요. | Deleting your account erases your dragons, gear, Gold, Rubies (including purchased Rubies) and all progress. This can't be undone. | アカウントを削除すると、ドラゴン・装備・ゴールド・ルビー（購入したルビーを含む）とすべての進行記録が消え、元に戻せません。 | 계정을 삭제하면 드래곤·장비·골드·루비(구매한 루비 포함)와 모든 진행 기록이 사라지며 되돌릴 수 없습니다. |
| P47 | 구매 가능 확인 실패 | Purchase availability check failed | 購入可否の確認に失敗 | 구매 가능 여부 확인 실패 |
| P48 | 구매 복원 | Restore Purchases | 購入の復元 | 구매 복원 |
| P49 | 구매 복원은 App Store 앱에서 할 수 있어요 | Restore purchases in the App Store app | 購入の復元はApp Storeアプリで行えます | 구매 복원은 App Store 앱에서 할 수 있습니다 |
| P50 | 구매 완료 | Purchase Complete | 購入完了 | 구매 완료 |
| P51 | 구매 완료! | Purchase Complete! | 購入完了！ | 구매 완료! |
| P52 | 구매함 ✔ | Purchased ✔ | 購入済み ✔ | 구매 완료됨 ✔ |
| P53 | 남은 구매 {0}/{1} | Left {0}/{1} | 残り購入回数 {0}/{1} | 남은 구매 횟수 {0}/{1} |
| P54 | 로열 패스를 구매하면 받을 수 있어요 | Purchase the Royal Pass to claim | ロイヤルパスを購入すると受け取れます | 로열 패스를 구매하면 받을 수 있습니다 |
| P55 | 루비 구매 | Buy Rubies | ルビー購入 | 루비 구매 |
| P56 | 루비 구매는 App Store 앱에서 할 수 있어요 | Buy Rubies in the App Store app | ルビーの購入はApp Storeアプリで行えます | 루비 구매는 App Store 앱에서 할 수 있습니다 |
| P57 | 루비는 게임 보상과 App Store 구매로 얻을 수 있어요. | Get Rubies from game rewards and App Store purchases. | ルビーはゲーム報酬とApp Storeでの購入で入手できます。 | 루비는 게임 보상과 App Store 구매로 얻을 수 있습니다. |
| P58 | 미성년자는 보호자 동의 후 구매해 주세요 | Minors need guardian consent before purchasing | 未成年の方は保護者の同意を得てから購入してください | 미성년자는 보호자 동의를 받은 뒤 구매해 주세요 |
| P59 | 받은 유료 상품을 쓰지 않았다면 7일 안에 청약철회를 요청할 수 있고, | If you haven't used a paid item, you can request a withdrawal within 7 days; | 受け取った有料商品を未使用の場合、7日以内に購入の撤回を申請でき、 | 받은 유료 상품을 사용하지 않은 경우 7일 이내에 구매 철회를 신청할 수 있고, |
| P60 | 받은 유료 상품을 쓰지 않았다면 7일 안에 청약철회를 요청할 수 있고,<br>쓰거나 연 상품은 철회가 제한돼요 · 유료 상품은 결제 서버 확인 뒤 지급돼요 | If you haven't used a paid item, you can request a withdrawal within 7 days;<br>used or opened items can't be withdrawn · Paid items are delivered after server verification | 受け取った有料商品を未使用の場合、7日以内に購入の撤回を申請でき、<br>使用・開封した商品は撤回が制限されます・有料商品は決済サーバーの確認後に付与されます | 받은 유료 상품을 사용하지 않은 경우 7일 이내에 구매 철회를 신청할 수 있고,<br>사용·개봉한 상품은 철회가 제한돼요·유료 상품은 결제 서버 확인 후 지급돼요 |
| P61 | 받은 유료 상품을 쓰지 않았다면 7일 안에 청약철회를 요청할 수 있고, 쓰거나 연 상품은 철회가 제한돼요 · 유료 상품은 결제 서버 확인 뒤 지급돼요 | If you haven't used a paid item, you can request a withdrawal within 7 days; used or opened items can't be withdrawn · Paid items are delivered after server verification | 受け取った有料商品を未使用の場合、7日以内に購入の撤回を申請でき、使用・開封した商品は撤回が制限されます・有料商品は決済サーバーの確認後に付与されます | 받은 유료 상품을 사용하지 않은 경우 7일 이내에 구매 철회를 신청할 수 있고, 사용·개봉한 상품은 철회가 제한돼요·유료 상품은 결제 서버 확인 후 지급돼요 |
| P62 | 복원 완료 | Restored | 復元完了 | 복원 완료 |
| P63 | 복원 완료 · {0} | Restored · {0} | 復元完了・{0} | 복원 완료 · {0} |
| P64 | 복원하지 못했어요. 잠시 뒤 다시 시도해 주세요 | Couldn't restore. Please try again shortly | 復元できませんでした。しばらくしてから再度お試しください | 복원하지 못했습니다. 잠시 후 다시 시도해 주세요 |
| P65 | 복원할 결제가 없어요 | No purchases to restore | 復元できる購入がありません | 복원할 수 있는 구매가 없습니다 |
| P66 | 상품 | Product | 商品 | 상품 |
| P67 | 상품 정보 불러오기 실패 | Couldn't load product info | 商品情報の読み込みに失敗 | 상품 정보 불러오기 실패 |
| P68 | 스킨 룰렛 열쇠 첫 구매 | Skin Roulette Key (1st this week) | スキンルーレットの鍵（1個目） | 스킨 룰렛 열쇠(첫 번째) |
| P69 | · 열쇠 가격은 이번 주 판에서 첫 번째 {0}원, 두 번째 {1}원, 세 번째부터 {2}원. 새 판이 오면 다시 첫 번째 가격부터. | · Key price on this week's board: 1st {0}, 2nd {1}, then {2} each. Resets to the 1st price when the board changes. | ・鍵の価格は今週のラウンドで1個目{0}、2個目{1}、3個目以降{2}。新ラウンドになると、また1個目の価格から始まります。 | ·열쇠 가격은 이번 주 회차에서 첫 번째 {0}, 두 번째 {1}, 세 번째부터 {2}예요. 새 회차가 되면 다시 첫 번째 가격부터 시작해요. |
| P70 | 열쇠 가격이 바뀌었어요. 다시 눌러 주세요 | The Key price changed. Please tap again | 鍵の価格が変更されました。もう一度タップしてください | 열쇠 가격이 변경되었습니다. 다시 한 번 눌러 주세요 |
| P71 | 이 가격의 열쇠는 준비 중이에요 | This Key price isn't available yet | この価格の鍵は準備中です | 이 가격의 열쇠는 준비 중입니다 |
| P72 | 스토어 복원 실패(서버 장부는 계속 확인) | Store restore failed (server records still checked) | ストアの復元に失敗（サーバー記録は引き続き確認） | 스토어 복원 실패(서버 기록은 계속 확인) |
| P73 | 스토어에 없는 상품: {0} | Product not in store: {0} | ストアにない商品：{0} | 스토어에 없는 상품: {0} |
| P74 | 쓰거나 연 상품은 철회가 제한돼요 | used or opened items can't be withdrawn | 使用・開封した商品は撤回が制限されます | 사용·개봉한 상품은 철회가 제한됩니다 |
| P75 | 쓰거나 연 상품은 철회가 제한돼요 · 유료 상품은 결제 서버 확인 뒤 지급돼요 | used or opened items can't be withdrawn · Paid items are delivered after server verification | 使用・開封した商品は撤回が制限されます・有料商品は決済サーバーの確認後に付与されます | 사용·개봉한 상품은 철회가 제한됩니다 · 유료 상품은 결제 서버 확인 후 지급됩니다 |
| P76 | 열쇠 구매 | Buy Keys | 鍵を購入 | 열쇠 구매 |
| P77 | 열쇠가 없어요 — 열쇠를 구매해 주세요 | No Keys — please buy a Key | 鍵がありません — 鍵を購入してください | 열쇠가 없습니다 — 열쇠를 구매해 주세요 |
| P78 | 열쇠는 App Store 앱에서 구매할 수 있어요 | Keys can be bought in the App Store app | 鍵はApp Storeアプリで購入できます | 열쇠는 App Store 앱에서 구매할 수 있습니다 |
| P79 | 유료 상품은 결제 서버 확인 뒤 지급돼요 | Paid items are delivered after server verification | 有料商品は決済サーバーの確認後に付与されます | 유료 상품은 결제 서버 확인 후 지급됩니다 |
| P80 | 유료 패스는 구매한 시즌에만 적용돼요 | The paid pass only applies to the season it was bought for | 有料パスは購入したシーズンにのみ適用されます | 유료 패스는 구매한 시즌에만 적용됩니다 |
| P81 | 유료 패스는 구매한 시즌에만 적용돼요<br>{0} | The paid pass only applies to the season it was bought for<br>{0} | 有料パスは購入したシーズンにのみ適用されます<br>{0} | 유료 패스는 구매한 시즌에만 적용됩니다<br>{0} |
| P82 | 유료 패스는 구매한 시즌에만 적용돼요 {0} | The paid pass only applies to the season it was bought for {0} | 有料パスは購入したシーズンにのみ適用されます {0} | 유료 패스는 구매한 시즌에만 적용됩니다 {0} |
| P83 | 프리미엄 패스를 구매하면 받을 수 있어요 | Purchase the Premium Pass to claim | プレミアムパスを購入すると受け取れます | 프리미엄 패스를 구매하면 받을 수 있습니다 |
| P84 | 루비 패스를 구매하면 받을 수 있어요 | Buy the Ruby Pass to claim this | ルビーパスを購入すると受け取れます | 루비 패스를 구매하면 받을 수 있습니다 |
| P85 | 결제·환불은 Google Play 정책을 따라요 | Payments and refunds follow Google Play policy | お支払い・返金はGoogle Playのポリシーに従います | 결제·환불은 Google Play 정책을 따릅니다 |
| P86 | {0} 선택 완료 (구매 전에는 바꿀 수 있어요) | {0} chosen (you can change it before buying) | {0}を選択しました（購入前は変更できます） | {0}을(를) 선택했습니다(구매 전에는 변경할 수 있습니다) |
| P87 | 신규 패스를 구매하면 받을 수 있어요 | Buy the New Pass to claim this | 新ドラゴンパスを購入すると受け取れます | 신규 드래곤 패스를 구매하면 받을 수 있습니다 |
| P88 | 신규 패스<br>{0}원 | New Pass<br>{0} | 新ドラゴンパス<br>{0} | 신규 드래곤 패스<br>{0} |
| P89 | 바하무트 패스<br>{0}원 | Bahamut Pass<br>{0} | バハムートパス<br>{0} | 바하무트 패스<br>{0} |
| P90 | 구매 내역 | Purchase History | 購入履歴 | 구매 내역 |
| P91 | 루비는 게임 보상과 토스 인앱결제로 얻을 수 있어요. | Rubies can be earned in-game or purchased with Toss in-app payments. | ルビーはゲーム内報酬とTossアプリ内決済で入手できます。 | 루비는 게임 내 보상과 토스 앱 내 결제로 얻을 수 있어요. |
| P92 | 구매 내역이 없어요 | No purchases yet | 購入履歴はありません | 구매 내역이 없습니다 |
| P93 | 구매 내역을 불러오지 못했어요. 잠시 뒤 다시 시도해 주세요 | Couldn't load purchase history. Please try again later | 購入履歴を読み込めませんでした。しばらくしてからもう一度お試しください | 구매 내역을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요 |
| P94 | 환불됨 | Refunded | 返金済み | 환불 완료 |
| P95 | 지금은 결제할 수 없어요. 잠시 뒤 다시 시도해 주세요 | Payments aren't available right now. Please try again later | 現在決済できません。しばらくしてからもう一度お試しください | 지금은 결제할 수 없습니다. 잠시 후 다시 시도해 주세요 |
| P96 | 결제는 토스 인앱결제로 진행돼요 · 환불: iPhone은 Apple 고객센터, Android는 토스 앱 '환불받기'<br> | Payments use Toss in-app payments · Refunds: iPhone via Apple Support, Android via 'Get a refund' in the Toss app<br> | 決済はTossアプリ内決済で行われます・返金：iPhoneはAppleサポート、AndroidはTossアプリの「返金を受ける」<br> | 결제는 토스 앱 내 결제로 진행돼요·환불: iPhone은 Apple 지원, Android는 토스 앱의 '환불받기'<br> |
| P97 | 미성년자는 보호자 동의 후 구매해 주세요 · 받은 유료 상품을 쓰지 않았다면 7일 안에<br>청약철회를 요청할 수 있고, 쓰거나 연 상품은 철회가 제한돼요 | Minors need guardian consent before purchasing · If you haven't used a paid item, you can request<br>a withdrawal within 7 days; used or opened items can't be withdrawn | 未成年の方は保護者の同意を得てから購入してください・受け取った有料商品を使用していない場合、7日以内に<br>購入の撤回を申請できます。使用または開封した商品は撤回が制限されます | 미성년자는 보호자의 동의를 받은 후 구매해 주세요·받은 유료 상품을 사용하지 않은 경우 7일 이내에<br>구매 철회를 신청할 수 있어요. 사용 또는 개봉한 상품은 철회가 제한돼요 |
| P98 | 결제는 토스 인앱결제로 진행돼요 · 환불: iPhone은 Apple 고객센터, Android는 토스 앱 '환불받기'<br>미성년자는 보호자 동의 후 구매해 주세요 · 받은 유료 상품을 쓰지 않았다면 7일 안에<br>청약철회를 요청할 수 있고, 쓰거나 연 상품은 철회가 제한돼요 | Payments use Toss in-app payments · Refunds: iPhone via Apple Support, Android via 'Get a refund' in the Toss app<br>Minors need guardian consent before purchasing · If you haven't used a paid item, you can request<br>a withdrawal within 7 days; used or opened items can't be withdrawn | 決済はTossアプリ内決済で行われます・返金：iPhoneはAppleサポート、AndroidはTossアプリの「返金を受ける」<br>未成年の方は保護者の同意を得てから購入してください・受け取った有料商品を使用していない場合、7日以内に<br>購入の撤回を申請できます。使用または開封した商品は撤回が制限されます | 결제는 토스 앱 내 결제로 진행돼요·환불: iPhone은 Apple 지원, Android는 토스 앱의 '환불받기'<br>미성년자는 보호자의 동의를 받은 후 구매해 주세요·받은 유료 상품을 사용하지 않은 경우 7일 이내에<br>구매 철회를 신청할 수 있어요. 사용 또는 개봉한 상품은 철회가 제한돼요 |
| P99 | 결제는 토스 인앱결제로 진행돼요 · 환불: iPhone은 Apple 고객센터, Android는 토스 앱 '환불받기' 미성년자는 보호자 동의 후 구매해 주세요 · 받은 유료 상품을 쓰지 않았다면 7일 안에 청약철회를 요청할 수 있고, 쓰거나 연 상품은 철회가 제한돼요 | Payments use Toss in-app payments · Refunds: iPhone via Apple Support, Android via 'Get a refund' in the Toss app Minors need guardian consent before purchasing · If you haven't used a paid item, you can request a withdrawal within 7 days; used or opened items can't be withdrawn | 決済はTossアプリ内決済で行われます・返金：iPhoneはAppleサポート、AndroidはTossアプリの「返金を受ける」 未成年の方は保護者の同意を得てから購入してください・受け取った有料商品を使用していない場合、7日以内に購入の撤回を申請できます。使用または開封した商品は撤回が制限されます | 결제는 토스 앱 내 결제로 진행돼요·환불: iPhone은 Apple 지원, Android는 토스 앱의 '환불받기' 미성년자는 보호자의 동의를 받은 후 구매해 주세요·받은 유료 상품을 사용하지 않은 경우 7일 이내에 구매 철회를 신청할 수 있어요. 사용 또는 개봉한 상품은 철회가 제한돼요 |
| P100 | {0}! 토스 포인트 {1}원을 받았어요 | {0}! You received {1} Toss points | {0}！Tossポイントを{1}ポイント受け取りました | {0}! 토스 포인트 {1}포인트를 받았어요 |
| P101 | 결제를 준비하고 있어요. 잠시 뒤 다시 눌러 주세요 | Getting payments ready. Please tap again in a moment | 決済を準備しています。少ししてからもう一度タップしてください | 결제를 준비하고 있습니다. 잠시 후 다시 눌러 주세요 |
| P102 | 지금은 결제할 수 없어요 | Payments aren't available right now | 現在決済できません | 지금은 결제할 수 없습니다 |
| P103 | 열쇠 가격은 이번 주 첫 번째 {0}, 두 번째 {1}, 세 번째부터 {2} | Key price this week: 1st {0}, 2nd {1}, 3rd and later {2} | 今週の鍵の価格：1個目 {0}、2個目 {1}、3個目以降 {2} | 이번 주 열쇠 가격: 첫 번째 {0}, 두 번째 {1}, 세 번째부터 {2} |
| P104 | 신규 지휘관 특가 | New Commander Deal | 新任指揮官特価 | 신임 지휘관 특가 |
| P105 | 출시 기념 | Launch Special | リリース記念 | 출시 기념 |
| P106 | 가격 불러오는 중 | Loading price | 価格を読み込み中 | 가격 불러오는 중 |
| P107 | 가격을 불러오는 중이에요. 잠시 뒤 다시 시도해 주세요 | Loading the price. Please try again in a moment | 価格を読み込んでいます。しばらくしてからもう一度お試しください | 가격을 불러오고 있습니다. 잠시 후 다시 시도해 주세요 |
| P108 | 영구 광고 생략권 | Permanent Ad Skip | 永久広告スキップ券 | 영구 광고 건너뛰기권 |
| P109 | 영구 | Forever | 永久 | 영구 |
| P110 | 광고 없이 바로 보상을 받아요 | Get rewards right away, no ads | 広告なしですぐに報酬を受け取れます | 광고 없이 바로 보상을 받을 수 있습니다 |
| P111 | 횟수 제한은 그대로예요 | Usage limits stay the same | 回数制限は変わりません | 횟수 제한은 변하지 않습니다 |
| P112 | 바로 부활 | Revive Now | すぐに復活 | 바로 부활 |
| P113 | 바로 받기 | Claim Now | すぐに受け取る | 바로 받기 |
| P114 | 광고 없이 무료 | Free, no ad | 広告なしで無料 | 광고 없이 무료 |
| P115 | 적용 중 | Active | 適用中 | 적용 중 |
| P116 | 광고 생략권 적용 | Ad Skip active | 広告スキップ券適用 | 광고 건너뛰기권 적용 |
| P117 | 이 구매는 여러 계정으로 옮겨져 더 복원할 수 없어요. 고객센터로 문의해 주세요 | This purchase has moved between too many accounts to restore again. Please contact support | この購入は複数のアカウント間で移動されたため、これ以上復元できません。サポートまでお問い合わせください | 이 구매는 여러 계정 사이에서 옮겨졌기 때문에 더 이상 복원할 수 없습니다. 고객센터(지원)로 문의해 주세요 |
| P118 | 광고 없이 체력을 가득 채워<br>이 자리에서 다시 싸울 수 있어요 | Get back up with full HP<br>right here, no ad needed | 広告なしでHPを全回復し<br>この場で再び戦えます | 광고 없이 HP를 모두 회복하고<br>이 자리에서 다시 싸울 수 있습니다 |

**자체 역번역에서 이미 찾은 확인할 점** (AI에 붙여 넣을 때는 빼도 돼요):
- P21: {n} = 스토어 현지 가격 문자열(제작자 결정 2026-12-20)
- P28: {n} = 스토어 현지 가격 문자열(제작자 결정 2026-12-20)
- P29: {n} = 스토어 현지 가격 문자열(제작자 결정 2026-12-20)
- P68: 이번 주 1번째 열쇠라는 뜻으로 1個目(관리자팀 결정, 初回購入은 평생 첫 구매로 읽힘)
- P69: {n} = 스토어 현지 가격 문자열(제작자 결정 2026-12-20)
- P88: {n} = 스토어 현지 가격 문자열(제작자 결정 2026-12-20)
- P89: {n} = 스토어 현지 가격 문자열(제작자 결정 2026-12-20)
- P100: 토스 포인트는 ₩ 없이 ポイント로(관리자팀 결정)

## 나머지 문장 — 파트 1~16 (화면별)
각 파트는 12,000자 안팎이에요. 파트 하나씩 붙여 넣어 주세요.

| 파트 | 화면 | 문장 수 |
|---|---|---|
| 1 | 타이틀·처음 설정, 로비 | 206 |
| 2 | 로비, 전투 | 218 |
| 3 | 전투 | 277 |
| 4 | 전투, 드래곤, 상점 | 173 |
| 5 | 상점, 장비·대장간, 연구소, 보상·미션, 선물함, 이벤트 | 175 |
| 6 | 이벤트, 패스, 스킨, 던전, 공통 화면 부품 | 150 |
| 7 | 공통 화면 부품, 계정·저장·결제 안내, 게임 데이터: 결제 상품, 게임 데이터: 경제·상품·미션·업적, 게임 데이터: 공격 모양, 게임 데이터: 기본 공격, 게임 데이터: 기본 능력치, 게임 데이터: 단계·적(2부) | 216 |
| 8 | 게임 데이터: 단계·적(2부), 게임 데이터: 단계·적·챕터, 게임 데이터: 던전, 게임 데이터: 드래곤 스킬 | 240 |
| 9 | 게임 데이터: 드래곤 스킬, 게임 데이터: 드래곤 이름·특성 | 128 |
| 10 | 게임 데이터: 드래곤 이름·특성, 게임 데이터: 드래곤 전용 스킬 | 143 |
| 11 | 게임 데이터: 드래곤 전용 스킬, 게임 데이터: 레벨업 카드, 게임 데이터: 룬, 게임 데이터: 룬(특수 스킬) | 117 |
| 12 | 게임 데이터: 룬(특수 스킬), 게임 데이터: 매우 어려움 단계, 게임 데이터: 보스 2페이즈, 게임 데이터: 선물 캠페인, 게임 데이터: 스킨, 게임 데이터: 어려움 단계 | 178 |
| 13 | 게임 데이터: 어려움 단계, 게임 데이터: 연구소 성장, 게임 데이터: 영구 성장 | 215 |
| 14 | 게임 데이터: 영구 성장, 게임 데이터: 이벤트, 게임 데이터: 장비, 게임 데이터: 전장, 게임 데이터: 전장 장애물, 게임 데이터: 전투력, 게임 데이터: 쿠폰, 게임 데이터: 튜토리얼, 게임 데이터: 활동·출석, 공통 낱말·틀(여러 화면에서 조합) | 175 |
| 15 | 공통 낱말·틀(여러 화면에서 조합) | 112 |
| 16 | 공통 낱말·틀(여러 화면에서 조합) | 46 |

### 파트 1/16

**화면: 타이틀·처음 설정**

| # | 한국어 | English | 日本語 |
|---|---|---|---|
| 1 | Apple 계정 | Apple Account | Appleアカウント |
| 2 | DEMO · 시험용 저장(실제 진행과 따로) | DEMO · Test save (separate from real progress) | DEMO・テスト用データ（実際の進行とは別） |
| 3 | {0} {1}단계 | {0} Stage {1} | {0} ステージ{1} |
| 4 | {0} 루비 | {0} Rubies | {0} ルビー |
| 5 | {0}단계 {1} | Stage {0} {1} | ステージ{0} {1} |
| 6 | 간격 | Interval | 間隔 |
| 7 | 게스트 | Guest | ゲスト |
| 8 | 게임 정보 불러오는 중… {0}% | Loading game data… {0}% | ゲームデータを読み込み中… {0}% |
| 9 | 계속하기 | Continue | 続ける |
| 10 | 계정 | Account | アカウント |
| 11 | 규칙 | Rules | ルール |
| 12 | 나중에 | Later | あとで |
| 13 | 닫기 | Close | 閉じる |
| 14 | 드래곤 | Dragons | ドラゴン |
| 15 | 드래곤 {0} | Dragon {0} | ドラゴン {0} |
| 16 | 드래곤 특공대 | Dragon Force | ドラゴン遊撃隊 |
| 17 | 로비 | Lobby | ロビー |
| 18 | 루비 | Rubies | ルビー |
| 19 | 루비  | Rubies  | ルビー  |
| 20 | 루비 10 | Rubies 10 | ルビー 10 |
| 21 | 루비 {0} | {0} Rubies | ルビー {0} |
| 22 | 바꾸기 | Switch | 切り替える |
| 23 | 새 버전이 나왔어요 | A new version is out | 新しいバージョンが公開されました |
| 24 | 새로운 드래곤과 기능이 기다리고 있어요 | New dragons and features await | 新しいドラゴンと機能が待っています |
| 25 | 선물 | Gift | プレゼント |
| 26 | 선물함 | Mailbox | プレゼントボックス |
| 27 | 설정 | Settings | 設定 |
| 28 | 소리 | Sound | サウンド |
| 29 | 업데이트 확인 중… | Checking for updates… | アップデートを確認中… |
| 30 | 업데이트가 필요해요 | Update Required | アップデートが必要です |
| 31 | 업데이트하기 | Update | アップデート |
| 32 | 없음 | None | なし |
| 33 | 이름 | Name | 名前 |
| 34 | 인터넷 연결을 확인해 주세요 | Please check your internet connection | インターネット接続を確認してください |
| 35 | 있음 | Yes | あり |
| 36 | 지금 버전 v{0} → 새 버전 v{1} | Current v{0} → New v{1} | 現在のバージョン v{0} → 新バージョン v{1} |
| 37 | 한국어 | Korean | 韓国語 |
| 38 | 화면을 눌러 시작 | Tap to Start | タップしてスタート |
| 39 | 확인 | OK | OK |
| 40 | 배경 음악 | Music | BGM |
| 41 | 불러오는 중… | Loading… | 読み込み中… |
| 42 | 안내 {0}/{1} | Tip {0}/{1} | ガイド {0}/{1} |
| 43 | 연결 | Link | 連結 |
| 44 | 연결 {0}, 간격 {1} | Link {0}, Interval {1} | 連結{0}、間隔{1} |
| 45 | 연결 {0} | Link {0} | 連結{0} |
| 46 | 토스 | Toss | Toss |
| 47 | 단계 | Tier | 段階 |
| 48 | 계속 | Continue | 続ける |
| 49 | 결과 | Result | 結果 |
| 50 | 토스로 로그인 | Toss login | Tossでログイン |
| 51 | Apple 로그인을 하지 못했어요. 게스트로 시작할 수 있어요 | Couldn't sign in with Apple. You can start as a guest | Appleでサインインできませんでした。ゲストで始めることができます |
| 52 | Apple로 계속하기 | Continue with Apple | Appleで続ける |
| 53 | 게스트는 이 기기에만 저장돼요<br>나중에 설정에서 Apple 계정을 연결할 수 있어요 | Guest progress is saved only on this device<br>You can link an Apple account later in Settings | ゲストのデータはこの端末にのみ保存されます<br>後から設定でApple アカウントを連携できます |
| 54 | 게스트로 시작하기 | Start as Guest | ゲストで始める |
| 55 | 바로 시작하기 | Start Now | すぐに始める |
| 56 | 선물함에 루비 100을 넣었어요 | Added 100 Rubies to your Mailbox | プレゼントボックスにルビー100を送りました |
| 57 | 설정에서 언제든 바꿀 수 있어요 | You can change this anytime in Settings | 設定からいつでも変更できます |
| 58 | 시작하기 | Get Started | はじめる |
| 59 | 언어를 골라 주세요 | Choose your language | 言語を選んでください |
| 60 | 진행은 토스 계정에 저장돼요 | Progress is saved to your Toss account | 進行状況はTossアカウントに保存されます |
| 61 | 토스 로그인을 하지 못했어요. 바로 시작할 수 있어요 | Couldn't log in with Toss. You can start right away | Tossでログインできませんでした。このまま始めることができます |
| 62 | 토스 앱을 최신 버전으로 업데이트하면 로그인할 수 있어요 | Update the Toss app to the latest version to log in | Tossアプリを最新バージョンに更新するとログインできます |
| 63 | 토스로 로그인하고 시작하기 | Log in with Toss and Start | Tossでログインして始める |
| 64 | 토스로 로그인하면 루비 100을 선물함에 드려요<br>어느 쪽으로 시작해도 진행은 토스 계정에 저장돼요 | Log in with Toss to get 100 Rubies in your Mailbox<br>Either way, progress is saved to your Toss account | Tossでログインするとルビー100をプレゼントボックスに送ります<br>どちらで始めても進行状況はTossアカウントに保存されます |
| 65 | 보호막 {0}, 간격 {1} | Shield {0}, interval {1} | シールド {0}、間隔 {1} |

**화면: 로비**

| # | 한국어 | English | 日本語 |
|---|---|---|---|
| 66 | 상자 | Chest | 宝箱 |
| 67 | 오늘 보상 {0} | Today: {0} | 今日の報酬 {0} |
| 68 | 숫자가 커졌어요 | Bigger Numbers | 数字が大きくなりました |
| 69 | 공격력, 체력, 전투력을 10배 큰 숫자로 보여 줘요 | Attack, HP and Power now show 10x bigger numbers. | 攻撃力・HP・戦闘力を10倍の数字で表示します |
| 70 | 실제 강함과 밸런스는 그대로예요 | Your real strength and game balance stay the same. | 実際の強さとバランスは変わりません |
| 71 | 보유 행동력 {0} / {1}  (최대 {2}까지 보관) | Energy {0} / {1}  (holds up to {2}) | 所持スタミナ {0} / {1}  （最大{2}まで保管） |
| 72 | 오늘 남은 횟수: {0}/{1} | Left today: {0}/{1} | 本日の残り回数：{0}/{1} |
| 73 | 내일 다시 | Tomorrow | また明日 |
| 74 | 선물함 열기 | Open Mailbox | プレゼントボックスを開く |
| 75 | 행동력 +{0} | Energy +{0} | スタミナ +{0} |
| 76 | <br>입장 가능까지 {0} 남음 | <br>{0} until you can enter | <br>入場可能まであと{0} |
| 77 |  · 최고 {0}:{1} |  · Best {0}:{1} |  ・ 最高 {0}:{1} |
| 78 |  개봉권 |  Chest Ticket |  開封券 |
| 79 |  둘 다 |  Both |  両方 |
| 80 | 10회 | x10 | 10回 |
| 81 | 1회 | x1 | 1回 |
| 82 | Apple 계정에 연결했어요 | Linked to your Apple Account | Appleアカウントに連携しました |
| 83 | Apple 연결됨 | Apple Linked | Apple連携済み |
| 84 | Apple로 연결 | Link with Apple | Appleで連携 |
| 85 | [개발용] 진행 초기화 | [Dev] Reset Progress | [開発用] 進行リセット |
| 86 | {0} 1단계 권장 전투력 {1} | {0} Stage 1 Recommended Power {1} | {0} ステージ1 推奨戦闘力 {1} |
| 87 | {0} {1}단계 {2}% 상자 | {0} Stage {1} {2}% Chest | {0} ステージ{1} {2}%宝箱 |
| 88 | {0} {1}단계 돌파! 이제 {2} 1단계에 도전할 수 있어요 | {0} Stage {1} cleared! You can now challenge {2} Stage 1 | {0} ステージ{1}突破！ {2} ステージ1に挑戦できるようになりました |
| 89 | {0} {1}단계 상자 | {0} Stage {1} Chest | {0} ステージ{1}宝箱 |
| 90 | {0} {1}단계를 깨면 열려요 | Opens after clearing {0} Stage {1} | {0} ステージ{1}をクリアすると開きます |
| 91 | {0} · Lv.{1} · 처치 {2} | {0} · Lv.{1} · Kills {2} | {0}・Lv.{1}・撃破 {2} |
| 92 | {0} · 왕국 정복 {1}/{2} ({3}%) | {0} · Kingdom Conquest {1}/{2} ({3}%) | {0}・王国征服 {1}/{2}（{3}%） |
| 93 | {0} · 출시 예정 | {0} · Coming Soon | {0}・近日公開 |
| 94 | {0} · 행동력 {1} | {0} · Energy {1} | {0}・スタミナ {1} |
| 95 | {0} 개봉권 {1} | {0} Chest Ticket {1} | {0} 開封券 {1} |
| 96 | {0} 단계 상자 {1}개 | {0} Stage Chests x{1} | {0} ステージ宝箱 {1}個 |
| 97 | {0} 모드 해금! | {0} Mode Unlocked! | {0}モード解放！ |
| 98 | {0} 조각 | {0} Shards | {0} かけら |
| 99 | {0} 조각 {1} | {0} Shards {1} | {0} かけら {1} |
| 100 | {0} 조각 {1}{2} | {0} Shards {1}{2} | {0} かけら {1}{2} |
| 101 | {0} 최초 클리어 | {0} First Clear | {0} 初回クリア |
| 102 | {0} 카드 | {0} Cards | {0} カード |
| 103 | {0} 해금! | {0} Unlocked! | {0} 解放！ |
| 104 | {0} 후 +1 | +1 in {0} | {0}後に +1 |
| 105 | {0}{1} {2}{3} 받았어요 | Received {0}{1} {2}{3} | {0}{1} {2}{3}を受け取りました |
| 106 | {0}단계 · {1} | Stage {0} · {1} | ステージ{0}・{1} |
| 107 | {0}단계 · {1} · Lv.{2} · 처치 {3} | Stage {0} · {1} · Lv.{2} · Kills {3} | ステージ{0}・{1}・Lv.{2}・撃破 {3} |
| 108 | {0}단계 — {1} | Stage {0} — {1} | ステージ{0} — {1} |
| 109 | {0}단계 — {1}{2} | Stage {0} — {1}{2} | ステージ{0} — {1}{2} |
| 110 | {0}시간 {1}분 {2}초 | {0}h {1}m {2}s | {0}時間{1}分{2}秒 |
| 111 | {0}에 시작합니다 | Starts {0} | {0}に開始します |
| 112 | {0}일 {1}시간 {2}분 | {0}d {1}h {2}m | {0}日{1}時間{2}分 |
| 113 | {0}일 시즌 · {1}레벨 | {0}-day season · {1} levels | {0}日間のシーズン・{1}レベル |
| 114 | {0}일차 | Day {0} | {0}日目 |
| 115 | · 최고 {0}:{1} | · Best {0}:{1} | ・ 最高 {0}:{1} |
| 116 | 행동력이 부족해요 (필요 {0} · 현재 {1}){2} | Not enough Energy (need {0} · have {1}){2} | スタミナが足りません（必要 {0}・現在 {1}）{2} |
| 117 | 행동력이 부족해요 (필요 {0} · 현재 {1}){2}<br>선물함에 받을 행동력이 있는지 확인해 보세요 | Not enough Energy (need {0} · have {1}){2}<br>Check your Mailbox for Energy to claim | スタミナが足りません（必要 {0}・現在 {1}）{2}<br>プレゼントボックスに受け取れるスタミナがないか確認してください |
| 118 | 행동력이 부족해요 (필요 {0} · 현재 {1}){2} 선물함에 받을 행동력이 있는지 확인해 보세요 | Not enough Energy (need {0} · have {1}){2} Check your Mailbox for Energy to claim | スタミナが足りません（必要 {0}・現在 {1}）{2} プレゼントボックスに受け取れるスタミナがないか確認してください |
| 119 | 가득 | Full | 満タン |
| 120 | 가치 | Value | 価値 |
| 121 | 강화 | Upgrade | 強化 |
| 122 | 개봉권 | Chest Ticket | 開封券 |
| 123 | 게임을 종료할까요? | Quit the game? | ゲームを終了しますか？ |
| 124 | 겨울 축제 | Winter Festival | 冬祭り |
| 125 | 계정당 1회 | Once per account | アカウントごとに1回 |
| 126 | 고르지 않은 기록은 지워지고 되돌릴 수 없어요 | The record you don't choose will be deleted and can't be restored | 選ばなかった記録は削除され、元に戻せません |
| 127 | 골드 | Gold | ゴールド |
| 128 | 골드 {0} | Gold {0} | ゴールド{0} |
| 129 | 공격 | Attack | 攻撃 |
| 130 | 공격력 | ATK | 攻撃力 |
| 131 | 권장 {0} · 현재 {1} | Rec. {0} · Now {1} | 推奨{0}・現在{1} |
| 132 | 권장 전투력 {0} · 현재 {1} — {2} | Recommended Power {0} · Now {1} — {2} | 推奨戦闘力{0}・現在{1} — {2} |
| 133 | 그 계정으로 바꿔 이어서 할까요? | Switch to that account and continue? | そのアカウントに切り替えて続けますか？ |
| 134 | 그린 | Green | グリーン |
| 135 | 꺼짐 | Off | オフ |
| 136 | 설정 앱에서 Game Center에 로그인하면 랭킹을 볼 수 있어요 | Sign in to Game Center in the Settings app to see the rankings | 設定アプリでGame Centerにログインするとランキングを見られます |
| 137 | 능력치 강화 | Stat Upgrades | 能力値強化 |
| 138 | 다른 단계에 받을 상자 {0}개 | {0} chests to claim in other stages | 他のステージで受け取れる宝箱{0}個 |
| 139 | 다음 업데이트에서 열려요 | Opens in the next update | 次のアップデートで解放されます |
| 140 | 달성 {0} / {1} | Done {0} / {1} | 達成 {0} / {1} |
| 141 | 도전하기 | Challenge | 挑戦する |
| 142 | 두 번째 | Second | 2番目 |
| 143 | 둘 다 | Both | 両方 |
| 144 | 드래곤 패스 | Dragon Pass | ドラゴンパス |
| 145 | 레벨업 | Level Up | レベルアップ |
| 146 | 로열 | Royal | ロイヤル |
| 147 | 로열 패스 | Royal Pass | ロイヤルパス |
| 148 | 룬 상자 | Rune Chest | ルーン宝箱 |
| 149 | 룰렛 | Roulette | ルーレット |
| 150 | 매우 어려움 | Nightmare | ナイトメア |
| 151 | 모든 진행 기록이 지워지고 되돌릴 수 없어요. | and all progress. This can't be undone. | すべての進行記録が消去され、元に戻せません。 |
| 152 | 무료 개봉권 | Free Chest Ticket | 無料開封券 |
| 153 | 무료 개봉권 {0}장 | Free Chest Tickets x{0} | 無料開封券{0}枚 |
| 154 | 미션 | Missions | ミッション |
| 155 | 미션{0} | Missions{0} | ミッション{0} |
| 156 | 바꾸면 이 기기 기록과 서버 기록 중 하나를 고를 수 있어요 | If you switch, you can choose between this device's save and the server save | 切り替えると、この端末の記録とサーバーの記録のどちらかを選べます |
| 157 | 바꾸지 못했어요. 잠시 뒤 다시 시도해 주세요 | Couldn't switch. Please try again shortly | 切り替えられませんでした。しばらくしてからもう一度お試しください |
| 158 | 바로 전투 | Battle Now | すぐに戦闘 |
| 159 | 받기 | Claim | 受け取る |
| 160 | 필살기{0} {1} | Ultimate{0} {1} | 必殺技{0} {1} |
| 161 | 받을 수 없어요 | Can't claim | 受け取れません |
| 162 | 받음 | Claimed | 受け取り済み |
| 163 | 보상 | Rewards | 報酬 |
| 164 | 보유 {0} / {1} | Owned {0} / {1} | 所持 {0} / {1} |
| 165 | 보유 {0}G | Owned {0}G | 所持 {0}G |
| 166 | 삭제 | Delete | 削除 |
| 167 | 삭제 후에는 새 게스트로 처음부터 시작해요 | After deleting, you'll start over as a new Guest | 削除後は新しいゲストとして最初から始まります |
| 168 | 삭제하지 못했어요. 잠시 뒤 다시 시도해 주세요 | Couldn't delete. Please try again shortly | 削除できませんでした。しばらくしてから再度お試しください |
| 169 | 상점 | Shop | ショップ |
| 170 | 서버 기록 | Server Save | サーバー記録 |
| 171 | 선물함에 받을 행동력이 있는지 확인해 보세요 | Check your Mailbox for Energy to claim | プレゼントボックスに受け取れるスタミナがあるか確認してください |
| 172 | 쉬움 | Easy | イージー |
| 173 | 쉬움 {0}단계 | Easy Stage {0} | イージー ステージ{0} |
| 174 | 스킨 {0} | Skins {0} | スキン {0} |
| 175 | 스킨 룰렛 | Skin Roulette | スキンルーレット |
| 176 | 잠시 뒤 다시 시도해 주세요 | Please try again in a moment | しばらくしてから再度お試しください |
| 177 | 승급 | Star Up | 昇級 |
| 178 | 시간 | Time | 時間 |
| 179 | 시즌 {0} | Season {0} | シーズン{0} |
| 180 | 아직 받을 수 없어요 | Not available yet | まだ受け取れません |
| 181 | 앱에서 | In App | アプリで |
| 182 | 어려움 | Hard | ハード |
| 183 | 어려움 {0} — {1} | Hard {0} — {1} | ハード {0} — {1} |
| 184 | 어려움 {0}단계 | Hard Stage {0} | ハード ステージ{0} |
| 185 | 어려움 {0}단계 {1} | Hard Stage {0} {1} | ハード ステージ{0} {1} |
| 186 | 어려움 {0}단계 — {1} | Hard Stage {0} — {1} | ハード ステージ{0} — {1} |
| 187 | 어려움 {0}단계 — {1}<br>{2} | Hard Stage {0} — {1}<br>{2} | ハード ステージ{0} — {1}<br>{2} |
| 188 | 어려움 {0}단계 — {1} {2} | Hard Stage {0} — {1} {2} | ハード ステージ{0} — {1} {2} |
| 189 | 언어 / Language | Language | 言語 / Language |
| 190 | 업적 | Achievements | 実績 |
| 191 | 엘리트 | Elite | エリート |
| 192 | 엘리트 {0} · {1} | Elite {0} · {1} | エリート {0}・{1} |
| 193 | 엘리트 {0}마리 | {0} Elites | エリート{0}体 |
| 194 | 연결됨 | Linked | 連携済み |
| 195 | 연결하면 기기를 바꾸거나 앱을 다시 설치해도 이어서 할 수 있어요 | Link your account to keep playing after changing devices or reinstalling | 連携すると、機種変更やアプリの再インストール後も続きから遊べます |
| 196 | 연결하지 못했어요. 잠시 뒤 다시 시도해 주세요 | Couldn't link. Please try again shortly | 連携できませんでした。しばらくしてから再度お試しください |
| 197 | 연구소 | Lab | 研究所 |
| 198 | 영웅 | Epic | エピック |
| 199 | 오늘 | Today | 今日 |
| 200 | 오늘 보상: {0} | Today's Reward: {0} | 本日の報酬：{0} |
| 201 | 우편함 | Mailbox | プレゼントボックス |
| 202 | 운영자 | Admin | 運営 |
| 203 | 이 Apple ID에는 이미 저장된 기록이 있어요. | This Apple ID already has saved progress. | このApple IDにはすでに保存データがあります。 |
| 204 | 이 Apple ID에는 이미 저장된 기록이 있어요.<br>그 계정으로 바꿔 이어서 할까요? | This Apple ID already has saved progress.<br>Switch to that account and continue? | このApple IDにはすでに保存データがあります。<br>そのアカウントに切り替えて続けますか？ |
| 205 | 이 기기 기록 | This Device | この端末のデータ |
| 206 | 이 기기와 서버의 저장 기록이 달라요. | This device and the server have different saves. | この端末とサーバーの保存データが異なります。 |

### 파트 2/16

**화면: 로비**

| # | 한국어 | English | 日本語 |
|---|---|---|---|
| 207 | 이 기기와 서버의 저장 기록이 달라요.<br>이어서 할 기록을 골라 주세요. | This device and the server have different saves.<br>Choose which save to continue. | この端末とサーバーの保存データが異なります。<br>続けるデータを選んでください。 |
| 208 | 이 단계를 클리어하면 열려요 | Unlocks when you clear this stage | このステージをクリアすると解放されます |
| 209 | 이 단계에서 {0} 엘리트를 처치하면 열려요 | Unlocks when you defeat the {0} Elite in this stage | このステージで{0}エリートを倒すと解放されます |
| 210 | 이동 | Movement | 移動 |
| 211 | 이미 받은 상자예요 | Chest already claimed | 受け取り済みの宝箱です |
| 212 | 이벤트 | Event | イベント |
| 213 | 이벤트(시험) | Event (Test) | イベント（テスト） |
| 214 | 이어서 할 기록을 골라 주세요. | Choose which save to continue. | 続けるデータを選んでください。 |
| 215 | 일시정지 | Paused | 一時停止 |
| 216 | 입장 가능까지 {0} 남음 | {0} until you can enter | 入場可能まで残り{0} |
| 217 | 자동 | Auto | オート |
| 218 | 잠김 | Locked | ロック中 |
| 219 | 장비 | Gear | 装備 |
| 220 | 장비 {0} | Gear {0} | 装備 {0} |
| 221 | 재도전 | Retry | 再挑戦 |
| 222 | 저장 기록 선택 | Choose Save | 保存データの選択 |
| 223 | 전투 | Combat | 戦闘 |
| 224 | 전투 시작 | Start Battle | 戦闘開始 |
| 225 | 전투력 {0} | Power {0} | 戦闘力 {0} |
| 226 | 정말 초기화할까요? 한 번 더 누르기 | Really reset? Tap once more | 本当に初期化しますか？もう一度タップ |
| 227 | 조각 | Shards | かけら |
| 228 | 조각 {0}/{1}{2} | Shards {0}/{1}{2} | かけら {0}/{1}{2} |
| 229 | 종료 | Quit | 終了 |
| 230 | 준비 중 | Coming Soon | 準備中 |
| 231 | 지금은 고를 수 없어요. 잠시 뒤 다시 시도해 주세요 | Can't choose right now. Please try again shortly | 今は選べません。しばらくしてからもう一度お試しください |
| 232 | 진행 상황은 저장돼 있어요 | Your progress is saved | 進行状況は保存されています |
| 233 | 진행도 | Progress | 進行度 |
| 234 | 처치 {0} | Kills {0} | 撃破 {0} |
| 235 | 첫 달성 때 한 번 | Once, on first completion | 初達成時に1回 |
| 236 | 최초 클리어 | First Clear | 初回クリア |
| 237 | 추천 | Recommended | おすすめ |
| 238 | 축제 | Festival | フェスティバル |
| 239 | 출격 | Deploy | 出撃 |
| 240 | 출석 | Check-in | ログインボーナス |
| 241 | 출석 {0} / {1}일 | Check-in {0} / {1} days | ログインボーナス {0} / {1}日 |
| 242 | 출석 {0}일차 | Check-in Day {0} | ログインボーナス {0}日目 |
| 243 | 취소 | Cancel | キャンセル |
| 244 | 카드 | Cards | カード |
| 245 | 카드 {0}/{1} · {2}G | Cards {0}/{1} · {2}G | カード {0}/{1}・{2}G |
| 246 | 카드 {0}/{1}, {2}G | Cards {0}/{1}, {2}G | カード {0}/{1}、{2}G |
| 247 | 켜짐 | On | オン |
| 248 | 클리어 | Clear | クリア |
| 249 | 클리어 {0} | Clear {0} | クリア {0} |
| 250 | 패스 | Pass | パス |
| 251 | 포기 {0} | Give Up {0} | リタイア {0} |
| 252 | 하루 빠져도 이어서 받아요 | Miss a day? Keep going where you left off | 1日休んでも続きから受け取れます |
| 253 | 한정 | Limited | 限定 |
| 254 | 해금 | Unlock | 解放 |
| 255 | 해금! | Unlocked! | 解放！ |
| 256 | 행동력 | Energy | スタミナ |
| 257 | 행동력 {0} → 선물함 | Energy {0} → Mailbox | スタミナ{0} → プレゼントボックス |
| 258 | 확률 | Odds | 確率 |
| 259 | 효과음 {0} · 배경 음악 {1} | SFX {0} · Music {1} | 効果音{0}・BGM{1} |
| 260 | 효과음 | Sound Effects | 効果音 |
| 261 | 계정 레벨 {0} 달성! | Account Lv.{0} Reached! | アカウントレベル{0}達成！ |
| 262 | 최대 {0}% 가치 | Up to {0}% Value | 最大{0}%お得 |
| 263 | {0}% 가치 | {0}% Value | {0}%お得 |
| 264 | 시즌마다 새 보상 | New rewards every season | シーズンごとに新しい報酬 |
| 265 | 보러 가기 | Take a Look | 見に行く |
| 266 | 레벨만 올려도<br>루비가 쏟아져요 | Rubies pour in<br>just by leveling up | レベルを上げるだけで<br>ルビーがザクザク |
| 267 | 계정당 1회 한정 | Once per account | アカウントごとに1回限定 |
| 268 | 28일 시즌 | 28-day season | 28日シーズン |
| 269 | 계정 레벨 보상 | Account level rewards | アカウントレベル報酬 |
| 270 | 무료 보상 {0}개가 기다리고 있어요! | {0} free rewards are waiting! | 無料報酬が{0}個待っています！ |
| 271 | {0} 클리어! | {0} Cleared! | {0}クリア！ |
| 272 | {0} 클리어 보상으로<br>룬 상자 {1}회권을 선물함에 넣어드렸어요! | As a {0} clear reward,<br>we sent {1} Rune Chest tickets to your Mailbox! | {0}クリア報酬として<br>ルーン宝箱{1}回券をプレゼントボックスに送りました！ |
| 273 | 선물함 가기 | Go to Mailbox | プレゼントボックスへ |
| 274 | 계정 레벨 {0} / {1} | Account Lv.{0} / {1} | アカウントレベル {0} / {1} |
| 275 | 무료 | Free | 無料 |
| 276 | 루비 패스 | Ruby Pass | ルビーパス |
| 277 | 계정 레벨 {0}에 열려요 | Unlocks at Account Lv.{0} | アカウントレベル{0}で解放 |
| 278 | 스킨 | Skins | スキン |
| 279 | 룬 상자 10회권 | 10 Rune Chest Tickets | ルーン宝箱10回券 |
| 280 | {0} 클리어 보상 | {0} clear reward | {0}クリア報酬 |
| 281 | 28일 시즌 · 최대 {0}% 가치 | 28-day season · Up to {0}% Value | 28日シーズン・最大{0}%お得 |
| 282 | 계정 레벨 보상 · {0}% 가치 | Account level rewards · {0}% Value | アカウントレベル報酬・{0}%お得 |
| 283 | 더 빠르게 강해지고 싶다면 지금이 기회예요 | Want to get stronger faster? Now's your chance | もっと早く強くなりたいなら今がチャンスです |
| 284 | 여기까지 온 용사님께 드리는 특별 제안 | A special offer for heroes who've come this far | ここまで来た勇者様への特別なご提案 |
| 285 | 받았어요 | Claimed | 受け取りました |
| 286 | 축하드립니다! | Congratulations! | おめでとうございます！ |
| 287 | 매우 어려움 {0}단계 | Nightmare Stage {0} | ナイトメア ステージ{0} |
| 288 | 매우 어려움 {0}단계 {1} | Nightmare Stage {0} {1} | ナイトメア ステージ{0} {1} |
| 289 | 매우 어려움 {0}단계 — {1} | Nightmare Stage {0} — {1} | ナイトメア ステージ{0} — {1} |
| 290 | 매우 어려움 {0} — {1} | Nightmare {0} — {1} | ナイトメア {0} — {1} |
| 291 | 룬 상자 {0}회권 | {0} Rune Chest Tickets | ルーン宝箱{0}回券 |
| 292 | 기어스 | Gears | ギアーズ |
| 293 | 바하무트 | Bahamut | バハムート |
| 294 | 신규 드래곤 패스 | New Dragon Pass | 新ドラゴンパス |
| 295 | 바하무트 패스 | Bahamut Pass | バハムートパス |
| 296 | 새 드래곤 5종 등장! | 5 New Dragons Have Arrived! | 新ドラゴン5種登場！ |
| 297 | 바하무트 패스<br>{0} | Bahamut Pass<br>{0} | バハムートパス<br>{0} |
| 298 | 바하무트 즉시 해금 | Instant Bahamut Unlock | バハムート即時解放 |
| 299 | 튜토리얼 건너뛰기 › | Skip tutorial › | チュートリアルをスキップ › |
| 300 | 쉬움 1단계 · 행동력 0 | Easy Stage 1 · Stamina 0 | イージー ステージ1・スタミナ0 |
| 301 | 게임 시작 | Start Game | ゲームスタート |
| 302 | 다음 | Next | 次へ |
| 303 | 건너뛰기 | Skip | スキップ |
| 304 | 새 드래곤 5종 등장! 남은 {0}일 | 5 new dragons are here! {0}d left | 新ドラゴン5種登場！残り{0}日 |
| 305 | {0} 무료 해금 · 영웅 1종 골라 해금 · 바하무트 즉시 해금 | Free {0} unlock · Pick 1 hero to unlock · Instant Bahamut | {0}無料解放・英雄1種を選んで解放・バハムート即時解放 |
| 306 | 3일 동안 보지 않기 | Don't show for 3 days | 3日間表示しない |
| 307 | 유지 | Duration | 持続 |
| 308 | 사슬 | Chains | 鎖 |
| 309 | 사슬 {0}줄 | {0} chains | 鎖{0}本 |
| 310 | 유지 {0} | Duration {0} | 持続 {0} |
| 311 | 28일 시즌 · 레벨 보상 | 28-day season · Level rewards | 28日シーズン・レベル報酬 |
| 312 | 남은 {0}일 · {1} 무료 해금{2} | {0}d left · Free {1} unlock{2} | 残り{0}日・{1}無料解放{2} |
| 313 | 랭킹 | Ranking | ランキング |
| 314 | 친구에게 공유 | Invite friends | 友だちにシェア |
| 315 | 드래곤 특공대에서 같이 드래곤을 키워요! | Let's raise dragons together in Dragon Force! | ドラゴン遊撃隊で一緒にドラゴンを育てよう！ |
| 316 | 코드 입력 | Enter code | コード入力 |
| 317 | 추천 코드 입력 | Enter promo code | 招待コード入力 |
| 318 | {0} {1}개가 선물함에 도착했어요 | {1} {0} arrived in your Mailbox | {0}{1}個がプレゼントボックスに届きました |
| 319 | 추천 코드 {0} | Promo code {0} | 招待コード {0} |
| 320 | 확인하는 중… | Checking… | 確認中… |
| 321 |  · 천공 균열 {0}/{1} |  · Sky Rift {0}/{1} |  ・ 天空の亀裂 {0}/{1} |
| 322 | {0} · 천공 균열 지대 {1}/{2} | {0} · Sky Rift {1}/{2} | {0}・天空の亀裂地帯 {1}/{2} |
| 323 | 쉬움 20단계 클리어 시 열려요 | Unlocks after clearing Easy Stage 20 | イージー ステージ20クリアで解放 |
| 324 | 룬 찾기 | Rune Hunt | ルーン探し |
| 325 | 던전 | Dungeons | ダンジョン |
| 326 | 지난 던전 판의 보상을 받았어요 | You received the rewards from your last dungeon run | 前回のダンジョンの報酬を受け取りました |
| 327 | 연습 | Practice | 練習 |
| 328 | 입장 | Enter | 入場 |
| 329 | {0}단계 · {1}/{2}번째 · {3}점 | Tier {0} · Strike {1}/{2} · {3} pts | 段階{0}・{1}/{2}回目・{3}点 |
| 330 | 남은 {0}회 | {0} left | 残り{0}回 |
| 331 | {0}이 열렸어요! | {0} is now open! | {0}が解放されました！ |
| 332 | 던전 {0}곳이 열렸어요! | {0} dungeons are now open! | ダンジョン{0}か所が解放されました！ |
| 333 | 처음 한 번은 행동력 없이 연습할 수 있어요 | Your first run is a free practice (no Energy) | 最初の1回はスタミナなしで練習できます |
| 334 | 바로 가기 | Go now | 今すぐ行く |
| 335 | 포기 | Give Up | リタイア |
| 336 | 실패 | Fail | 失敗 |
| 337 | 이번 주 | This week | 今週 |
| 338 | 쉬움 20단계 | Easy Stage 20 | イージー ステージ20 |
| 339 | 행동력 0 | Energy 0 | スタミナ 0 |
| 340 | 천공 균열 지대 | Sky Rift | 天空の亀裂地帯 |
| 341 | 태엽 성채 | Clockwork Citadel | ぜんまい城塞 |
| 342 | {0} · 태엽 성채 {1}/{2} | {0} · Clockwork Citadel {1}/{2} | {0}・ぜんまい城塞 {1}/{2} |
| 343 |  · 태엽 성채 {0}/{1} |  · Clockwork Citadel {0}/{1} |  ・ ぜんまい城塞 {0}/{1} |
| 344 | 봉인의 심연 | Sealed Abyss | 封印の深淵 |
| 345 | {0} · 봉인의 심연 {1}/{2} | {0} · Sealed Abyss {1}/{2} | {0}・封印の深淵 {1}/{2} |
| 346 |  · 봉인의 심연 {0}/{1} |  · Sealed Abyss {0}/{1} |  ・ 封印の深淵 {0}/{1} |
| 347 | 1부 완결 | Part 1 Complete | 第1部完結 |
| 348 | 화면을 누르면 보상을 받아요 | Tap the screen to get your rewards | 画面をタップして報酬を受け取りましょう |
| 349 | {0} {1}/{2} · 행동력 {3} | {0} {1}/{2} · Energy {3} | {0} {1}/{2}・スタミナ {3} |
| 350 | 행동력 {0} | Energy {0} | スタミナ {0} |
| 351 | {0} {1}% 가치 | {0} {1}% Value | {0} {1}%お得 |
| 352 | {0}일 {1}시간 | {0}d {1}h | {0}日{1}時間 |
| 353 | {0}시간 | {0}h | {0}時間 |

**화면: 전투**

| # | 한국어 | English | 日本語 |
|---|---|---|---|
| 354 | 보스가 등장합니다! | A boss is coming! | ボスが出現します！ |
| 355 | 강한 적이 나타났어요 | A strong enemy appeared | 強敵が現れました |
| 356 | 남은 기회 {0}회 | {0} spins left | 残り{0}回 |
| 357 |   ·  시즌 1 완료! |   ·  Season 1 Complete! |   ・  シーズン1完了！ |
| 358 |  (최대) |  (Max) |  （最大） |
| 359 |  — 격노! |  — Enraged! |  — 激怒！ |
| 360 |  — 분노 |  — Rage |  — 怒り |
| 361 |  분노 |  Rage |  怒り |
| 362 |  진화! |  Evolved! |  進化！ |
| 363 | (최대) | (Max) | （最大） |
| 364 | 30초 전 포기 0% | Gave up before 30s 0% | 30秒前のリタイアは0% |
| 365 | 30초가 지나기 전에 포기하면 보상이 없어요 | Giving up before 30s gives no rewards | 30秒経過前にリタイアすると報酬はありません |
| 366 | {0}<br>받는 골드 {1}G | {0}<br>Gold earned {1}G | {0}<br>獲得ゴールド {1}G |
| 367 | {0}<br>효과:{1} | {0}<br>Effect:{1} | {0}<br>効果：{1} |
| 368 | {0} (최대) | {0} (Max) | {0}（最大） |
| 369 | {0} {1} (최대) | {0} {1} (Max) | {0} {1}（最大） |
| 370 | {0} — 광폭화! | {0} — Berserk! | {0} — 狂暴化！ |
| 371 | {0} — 대지 진동! 가까이 붙어 피하세요 | {0} — Quake! Get close to dodge | {0} — 大地の震動！ 近くに寄って避けてください |
| 372 | {0} — 보스 2페이즈! | {0} — Boss Phase 2! | {0} — ボス第2形態！ |
| 373 | {0} — 분노! 공격이 빨라진다 | {0} — Fury! Attacks speed up | {0} — 怒り！ 攻撃が速くなる |
| 374 | {0} — 최종 광폭화! | {0} — Final Berserk! | {0} — 最終狂暴化！ |
| 375 | {0} 레벨업 가능 (카드 {1} · {2}G) | {0} can level up (Cards {1} · {2}G) | {0} レベルアップ可能（カード {1}・{2}G） |
| 376 | {0} 받는 골드 {1}G | {0} Gold earned {1}G | {0} 獲得ゴールド {1}G |
| 377 | {0} 영구 성장 | {0} Growth | {0} 永久成長 |
| 378 | {0} 조각 +{1} | {0} Shards +{1} | {0} かけら +{1} |
| 379 | {0} 카드({1}) | {0} Cards ({1}) | {0} カード（{1}） |
| 380 | {0} 효과:{1} | {0} Effect:{1} | {0} 効果：{1} |
| 381 | {0}{1}  영구 Lv.{2}/{3}{4} | {0}{1}  Lv.{2}/{3}{4} | {0}{1}  永久 Lv.{2}/{3}{4} |
| 382 | {0}{1} 처치! | {0}{1} defeated! | {0}{1}を撃破！ |
| 383 | {0}가 없어요 | No {0} | {0}がありません |
| 384 | {0} {1}{2} 획득 | Got {0} {1}{2} | {0} {1}{2}獲得 |
| 385 | {0}단계 해금 (준비 중) | Stage {0} unlocked (coming soon) | ステージ{0}解放（準備中） |
| 386 | {0}마리 | {0} enemies | {0}体 |
| 387 | {0}필살기 · {1} | {0}Ultimate · {1} | {0}必殺技・{1} |
| 388 | ·  시즌 1 완료! | ·  Season 1 Complete! | ・  シーズン1完了！ |
| 389 | — 격노! | — Enraged! | — 激怒！ |
| 390 | — 분노 | — Rage | — 怒り |
| 391 | ▶ 다음 성장 목표 | ▶ Next Growth Goal | ▶ 次の成長目標 |
| 392 | 가시 | Thorns | トゲ |
| 393 | 가시 꽃 | Thorn Bloom | トゲの花 |
| 394 | 가시 정원 | Thorn Garden | トゲの庭園 |
| 395 | 각도 | Angle | 角度 |
| 396 | 갈래 |  forks | 本 |
| 397 | 강철 | Steel | 鋼鉄 |
| 398 | 강철 원반 | Steel Disc | 鋼鉄の円盤 |
| 399 | 강화! | Upgraded! | 強化！ |
| 400 | 거울 | Mirror | 鏡 |
| 401 | 거울 분신 | Mirror Clone | 鏡の分身 |
| 402 | 거울 세계 | Mirror World | 鏡の世界 |
| 403 | 그림자 포식 | Shadow Devour | 影の捕食 |
| 404 | 겨울 축제 룰렛 — 남은 기회 {0}회, 다음까지 {1}판 | Winter Festival Roulette — {0} spins left, next in {1} battles | 冬祭りルーレット — 残り{0}回、次まで{1}戦 |
| 405 | 겨울 축제: 포기했거나 60초 미만인 전투는 룰렛 횟수에 들어가지 않아요 | Winter Festival: battles you gave up or that lasted under 60s don't count toward Roulette | 冬祭り：リタイアした戦闘や60秒未満の戦闘はルーレット回数に含まれません |
| 406 | 격노! 30초 안에 쓰러뜨려라 | Enrage! Defeat it within 30s | 激怒！30秒以内に倒せ |
| 407 | 경험치 | XP | 経験値 |
| 408 | 경험치 자석 | XP Magnet | 経験値マグネット |
| 409 | 경험치 자석! | XP Magnet! | 経験値マグネット！ |
| 410 | 경험치 자석! 주우면 보석이 모두 날아와요 | XP Magnet! All gems fly to you | 経験値マグネット！拾うと宝石がすべて飛んできます |
| 411 | 고대의 보호막 | Ancient Shield | 古代の守護膜 |
| 412 | 고대의 시계 | Ancient Clock | 古代の時計 |
| 413 | 골드 +{0} | Gold +{0} | ゴールド+{0} |
| 414 | 골드 {0} + 루비 {1} | Gold {0} + Rubies {1} | ゴールド{0} + ルビー{1} |
| 415 | 골드 정산 | Gold Settlement | ゴールド精算 |
| 416 | 골드로 강화! | Upgrade with Gold! | ゴールドで強化！ |
| 417 | 공격 범위 | Attack Range | 攻撃範囲 |
| 418 | 공격은 가까운 적에게 자동으로 나가요 | Attacks fire automatically at nearby enemies | 攻撃は近くの敵に自動で放たれます |
| 419 | 관통 | Pierce | 貫通 |
| 420 | ▶ 광고 | ▶ Ad | ▶ 広告 |
| 421 | 쓰러졌어요! | You're Down! | 倒れました！ |
| 422 | 광고를 보면 체력을 가득 채워<br>이 자리에서 다시 싸울 수 있어요 | Watch an ad to get back up<br>with full HP right here | 広告を見るとHPが全回復し<br>この場で再び戦えます |
| 423 | 한 판에 한 번 | Once per run | 1回のプレイにつき1回 |
| 424 | ▶ 광고 보고 부활 | ▶ Watch Ad to Revive | ▶ 広告を見て復活 |

### 파트 3/16

**화면: 전투**

| # | 한국어 | English | 日本語 |
|---|---|---|---|
| 425 | 지금 볼 수 있는 광고가 없어요. 잠시 뒤 다시 눌러 주세요 | No ad available right now. Tap again shortly | 今見られる広告がありません。しばらくしてから再度タップしてください |
| 426 | 광고를 끝까지 봐야 부활해요 | Watch the whole ad to revive | 広告を最後まで見ると復活します |
| 427 | 광고를 불러오지 못했어요. 잠시 뒤 다시 눌러 주세요 | Couldn't load the ad. Tap again shortly | 広告を読み込めませんでした。しばらくしてから再度タップしてください |
| 428 | 부활! | Revived! | 復活！ |
| 429 | 결과 보기 | See Results | 結果を見る |
| 430 | 극광 | Aurora | 極光 |
| 431 | 극광의 심판 | Aurora Judgment | 極光の審判 |
| 432 | 극광의 장막 | Aurora Veil | 極光のヴェール |
| 433 | 근접 | Melee | 近接 |
| 434 | 기둥 | Pillars | 柱 |
| 435 | 기본 | Basic | 基本 |
| 436 | 기본 + 생존 보상 | Base + Survival Bonus | 基本＋生存報酬 |
| 437 | 기본 공격 | Basic Attack | 通常攻撃 |
| 438 | 기본 공격 {0} | Basic Attack {0} | 通常攻撃{0} |
| 439 | 기본 공격 {0}회마다 | Every {0} Basic Attacks | 通常攻撃{0}回ごと |
| 440 | 기본 공격: 드래곤의 기본 공격이 강해져요 | Basic Attack: your dragon's Basic Attack gets stronger | 通常攻撃：ドラゴンの通常攻撃が強くなります |
| 441 | 나를 때린 적에게 받은 피해의 {0}% 되돌림 | Reflects {0}% of damage taken back to the attacker | 自分を攻撃した敵に受けたダメージの{0}%を反射 |
| 442 | 날개 폭풍 | Wing Storm | ウィングストーム |
| 443 | 남는 불길 | Lingering Flames | 残り火 |
| 444 | 냉기 장판 | Frost Field | 冷気フィールド |
| 445 | 다음 단계 — {0} | Next Stage — {0} | 次のステージ — {0} |
| 446 | 단계 ×{0} | Stage ×{0} | ステージ ×{0} |
| 447 | 대지 | Earth | 大地 |
| 448 | 대지의 수호 | Earth's Guard | 大地の守護 |
| 449 | 대폭풍 | Great Tempest | 大嵐 |
| 450 | 심해의 격류 | Abyssal Torrent | 深海の激流 |
| 451 | 도전 가능 | Challenging | 挑戦可能 |
| 452 | 독 폭발 | Poison Burst | 毒爆発 |
| 453 | 독구름 | Poison Cloud | 毒雲 |
| 454 | 독의 폭우 | Toxic Downpour | 毒の豪雨 |
| 455 | 둔화 | Slow | スロー |
| 456 | 드래곤 메테오 | Dragon Meteor | ドラゴンメテオ |
| 457 | 드래곤 보기 | View Dragon | ドラゴンを見る |
| 458 | 드래곤 오브 | Dragon Orb | ドラゴンオーブ |
| 459 | 드래곤의 최종 시련 | The Dragon's Final Trial | ドラゴンの最終試練 |
| 460 | 드래곤의 최종 시련 정복! | The Dragon's Final Trial conquered! | ドラゴンの最終試練を制覇！ |
| 461 | 드래곤이 쓰러졌다 | Your dragon has fallen | ドラゴンが倒れた |
| 462 | 랜덤 {0}{1} | Random {0}{1} | ランダム {0}{1} |
| 463 | 레드 | Red | レッド |
| 464 | 레드 드래곤 | Red Dragon | レッドドラゴン |
| 465 | 레벨 업! | Level Up! | レベルアップ！ |
| 466 | 레벨 업! Lv.{0} | Level Up! Lv.{0} | レベルアップ！ Lv.{0} |
| 467 | 루비 +{0} | Rubies +{0} | ルビー +{0} |
| 468 | 마력 강림 | Arcane Descent | 魔力降臨 |
| 469 | 마력 폭주 | Arcane Overload | 魔力暴走 |
| 470 | 마력 확장 | Arcane Expansion | 魔力拡張 |
| 471 | 마력탄 | Arcane Bolt | 魔力弾 |
| 472 | 만개 | Full Bloom | 満開 |
| 473 | 천화의 만개 | Heavenly Bloom | 天花の満開 |
| 474 | 만화경 | Kaleidoscope | 万華鏡 |
| 475 | 망토 | Cape | マント |
| 476 | 메테오 | Meteor | メテオ |
| 477 | 모든 단계 클리어! 로비로 | All Stages Cleared! To Lobby | 全ステージクリア！ロビーへ |
| 478 | 모든 피해 +10% | All damage +10% | 全ダメージ +10% |
| 479 | 모래 | Sand | 砂 |
| 480 | 모래 늪 | Sand Mire | 砂の沼 |
| 481 | 모래 산탄 | Sand Spread | 砂の散弾 |
| 482 | 사막의 균열 | Desert Rift | 砂漠の亀裂 |
| 483 | 미러 | Mirror | ミラー |
| 484 | 밀쳐내기 | Knockback | ノックバック |
| 485 | 바람 | Wind | 風 |
| 486 | 바람 칼날 | Wind Blade | 風の刃 |
| 487 | 바위 파동 | Rock Wave | 岩の波動 |
| 488 | 반지 | Ring | 指輪 |
| 489 | 받는 골드 {1}G | Gold earned {1}G | 獲得ゴールド {1}G |
| 490 | 받는 피해 | Damage Taken | 被ダメージ |
| 491 | 받는 피해 감소 | Damage Taken Reduction | 被ダメージ軽減 |
| 492 | 발동 | Trigger | 発動 |
| 493 | 발자국 | Footprints | 足あと |
| 494 | 방금 | just now | たった今 |
| 495 | 방어! | Blocked! | 防御！ |
| 496 | 번개 | Lightning | 雷 |
| 497 | 번개 숨결 | Lightning Breath | 雷のブレス |
| 498 | 범위 | Area | 範囲 |
| 499 | 보급 | Supplies | 補給 |
| 500 | 보물 더미 | Treasure Pile | 宝の山 |
| 501 | 보물 더미·용의 보물 | Treasure Piles · Dragon's Hoard | 宝の山・竜の財宝 |
| 502 | 보스 | Boss | ボス |
| 503 | 보스 — {0}{1} | Boss — {0}{1} | ボス — {0}{1} |
| 504 | 보스 접근 중 | Boss Approaching | ボス接近中 |
| 505 | 보스 처치 | Boss Defeated | ボス撃破 |
| 506 | 보유 스킬 중 하나를 골라 레벨을 올리세요 | Pick one of your skills to level up | 所持スキルを1つ選んでレベルを上げてください |
| 507 | 보이드 | Void | ヴォイド |
| 508 | 보장 | Guaranteed | 保証 |
| 509 | 보주 | Orbs | オーブ |
| 510 | 보호막 | Shield | シールド |
| 511 | 분노 | Rage | 怒り |
| 512 | 분열 | Split | 分裂 |
| 513 | 불의 파도 | Wave of Flame | 炎の波 |
| 514 | 브레스 | Breath | ブレス |
| 515 | 블랙 | Black | ブラック |
| 516 | 블루 | Blue | ブルー |
| 517 | 빙하 | Glacier | グレイシャー |
| 518 | 블룸 | Bloom | ブルーム |
| 519 | 빙결 | Freeze | 氷結 |
| 520 | 빙결 파편 | Frost Shards | 氷結の破片 |
| 521 | 빙결 폭발 | Frost Burst | 氷結爆発 |
| 522 | 절대영도 | Absolute Zero | 絶対零度 |
| 523 | 사건의 지평선 | Event Horizon | 事象の地平線 |
| 524 | 새 드래곤! | New Dragon! | 新ドラゴン！ |
| 525 | 새 스킬! | New Skill! | 新スキル！ |
| 526 | 새 패시브! | New Passive! | 新パッシブ！ |
| 527 | 샌드 | Sand | サンド |
| 528 | 생명력 강화 | Vitality Boost | 生命力強化 |
| 529 | 생존 | Survival | 生存 |
| 530 | 생존 {0} | Survived {0} | 生存 {0} |
| 531 | 성광의 기둥 | Pillar of Radiance | 聖光の柱 |
| 532 | 성장 | Growth | 成長 |
| 533 | 성장 연구소 | Growth Lab | 成長研究所 |
| 534 | 성지 탈환! | Sanctuary Reclaimed! | 聖地奪還！ |
| 535 | 스킬 강화 상자 | Skill Upgrade Chest | スキル強化宝箱 |
| 536 | 진화 보너스 | Evolution Bonus | 進化ボーナス |
| 537 | 진화 보너스: 새 스킬 선택 | Evolution bonus: pick a new skill | 進化ボーナス：新スキルを選択 |
| 538 | 진화 보너스: 액티브 칸이 다 차서 스킬 강화 | Evolution bonus: active slots full, upgrade a skill | 進化ボーナス：アクティブ枠が埋まっているためスキル強化 |
| 539 | 진화 보너스: 보물 | Evolution bonus: treasure | 進化ボーナス：お宝 |
| 540 | 스톤 | Stone | ストーン |
| 541 | 스틸 | Steel | スチール |
| 542 | 시간 정지 | Time Stop | 時間停止 |
| 543 | 시간 초과 | Time's Up | 時間切れ |
| 544 | 시계 폭탄 | Clock Bomb | 時計爆弾 |
| 545 | 시드 {0} | Seed {0} | シード {0} |
| 546 | 시작 스킬 {0}/{1} | Starting Skills {0}/{1} | 開始スキル {0}/{1} |
| 547 | 신성한 가호 | Divine Blessing | 神聖な加護 |
| 548 | 신성한 빛 | Holy Light | 神聖な光 |
| 549 | 실패 50% | Failed 50% | 失敗 50% |
| 550 | 씨앗 폭탄 | Seed Bomb | 種爆弾 |
| 551 | 아직 얻은 스킬이 없어요 | No skills gained yet | まだ獲得したスキルはありません |
| 552 | 아케인 | Arcane | アルカナ |
| 553 | 암흑 | Dark | 暗黒 |
| 554 | 암흑의 계약 | Dark Pact | 暗黒の契約 |
| 555 | 액티브 | Active | アクティブ |
| 556 | 액티브 강화 | Active Boost | アクティブ強化 |
| 557 | 액티브: 자동으로 나가는 공격 기술 · 패시브: 능력치 상승 | Active: attack skills that fire automatically · Passive: stat boosts | アクティブ：自動で放つ攻撃スキル・パッシブ：能力値上昇 |
| 558 | 어려움: 전투 전에 스킬을 하나씩 골라요 | Hard: pick skills one by one before battle | ハード：戦闘前にスキルを1つずつ選びます |
| 559 | 얼음 | Ice | 氷 |
| 560 | 얼음 파편 | Ice Shards | アイスシャード |
| 561 | 엘리트 {0} · 보스 {1}{2} | Elite {0} · Boss {1}{2} | エリート {0}・ボス {1}{2} |
| 562 | 엘리트·보스·클리어 | Elite · Boss · Clear | エリート・ボス・クリア |
| 563 | 엘리트를 쓰러뜨리면 다음 웨이브 | Defeat the Elite to advance | エリートを倒すと次のウェーブへ |
| 564 | 연구소 {0} Lv.{1} 바로 가능 ({2}G) | Lab {0} Lv.{1} available now ({2}G) | 研究所 {0} Lv.{1} すぐ強化可能（{2}G） |
| 565 | 연구소 {0}까지 {1}G 더 모으기 | Collect {1}G more for Lab {0} | 研究所 {0}まであと{1}G |
| 566 | 연사 | Rapid Fire | 連射 |
| 567 | 연쇄 | Chain | 連鎖 |
| 568 | 연쇄 번개 | Chain Lightning | 連鎖稲妻 |
| 569 | 영혼의 공명 | Soul Resonance | 魂の共鳴 |
| 570 | 옐로 | Yellow | イエロー |
| 571 | 오로라 | Aurora | オーロラ |
| 572 | 오브 | Orb | オーブ |
| 573 | 용의 보물 | Dragon's Treasure | 竜の宝 |
| 574 | 용의 수호막 | Dragon Shield | 竜の守護膜 |
| 575 | 용의 수호막! | Dragon Shield! | 竜の守護膜！ |
| 576 | 용의 심장 | Dragon's Heart | 竜の心臓 |
| 577 | 용의 포효 | Dragon's Roar | 竜の咆哮 |
| 578 | 운석 | Meteors | 隕石 |
| 579 | 운석 낙하 | Meteor Fall | 隕石落下 |
| 580 | 워터 | Water | ウォーター |
| 581 | 원형 투기장 | Round Arena | 円形闘技場 |
| 582 | 웨이브 {0} 돌파! | Wave {0} Cleared! | ウェーブ{0}突破！ |
| 583 | 웨이브 {0}/3 · 처치 {1}/{2} | Wave {0}/3 · Kills {1}/{2} | ウェーブ {0}/3・撃破 {1}/{2} |
| 584 | 위험 지대 | Danger Zone | 危険地帯 |
| 585 | 윈드 | Wind | ウィンド |
| 586 | 음파 | Sonic | 音波 |
| 587 | 음파 고리 | Sonic Ring | 音波リング |
| 588 | 이번 판에 얻은 스킬 | Skills gained this run | 今回のプレイで獲得したスキル |
| 589 | 일반 | Common | コモン |
| 590 | 자루 |  swords | 本 |
| 591 | 잔존 엘리트: {0} | Remaining Elites: {0} | 残りのエリート：{0} |
| 592 | 장착 | Equip | 装備する |
| 593 | 재사용 대기 | Cooldown | クールタイム |
| 594 | 잿빛 숲 | Ashen Forest | 灰の森 |
| 595 | 전설 | Legendary | レジェンド |
| 596 | 전용 스킬 {0} | Signature Skill {0} | 専用スキル {0} |
| 597 | 전투 기록 | Battle Log | 戦闘記録 |
| 598 | 전투 포기 | Give Up Battle | 戦闘をリタイア |
| 599 | 전투력 부족 → 강화 필요 | Power too low → upgrade needed | 戦闘力不足 → 強化が必要 |
| 600 | 정말 포기할까요? | Really give up? | 本当にリタイアしますか？ |
| 601 | 조각 +{0} | Shards +{0} | かけら +{0} |
| 602 | 중독 | Poison | 毒 |
| 603 | 중력 | Gravity | 重力 |
| 604 | 증가 | Increase | アップ |
| 605 | 지금까지 모은 골드의 50%만 받아요 | You'll get only 50% of the Gold collected so far | これまでに集めたゴールドの50%のみ受け取れます |
| 606 | 지속 피해 | Damage over Time | 継続ダメージ |
| 607 | 진홍의 갈증 | Crimson Thirst | 真紅の渇き |
| 608 | 진화 | Evolve | 進化 |
| 609 | 진화! | Evolved! | 進化！ |
| 610 | 처치 0 | Kills 0 | 撃破 0 |
| 611 | 처치 골드 | Kill Gold | 撃破ゴールド |
| 612 | 처치! | Defeated! | 撃破！ |
| 613 | 천 개의 검 | Thousand Blades | 千の剣 |
| 614 | 천둥 그물 | Thunder Net | 雷の網 |
| 615 | 천지의 포효 | Roar of Heaven and Earth | 天地の咆哮 |
| 616 | 총 획득{0} | Total{0} | 合計獲得{0} |
| 617 | 최대 HP | Max HP | 最大HP |
| 618 | 추적 | Homing | 追尾 |
| 619 | 추적 화염탄 | Homing Firebolt | 追尾火炎弾 |
| 620 | 충격파 | Shockwave | 衝撃波 |
| 621 | 치명 | Critical | クリティカル |
| 622 | 치명타 | Crit Rate | クリティカル率 |
| 623 | 카드 하나를 골라 이번 판의 스킬을 키워요 | Pick a card to power up your skills this run | カードを1枚選んで、今回のプレイのスキルを強化します |
| 624 | 칼날 | Blades | 刃 |
| 625 | 칼날비 | Blade Rain | 刃の雨 |
| 626 | 크로노 | Chrono | クロノ |
| 627 | 크림슨 | Crimson | クリムゾン |
| 628 | 큰 경험치! | Big XP! | 大経験値！ |
| 629 | 투사체 | Projectiles | 投射物 |
| 630 | 특성 | Trait | 特性 |
| 631 | 파도 | Tide | 波 |
| 632 | 파편 | Shards | 破片 |
| 633 | 패시브 | Passive | パッシブ |
| 634 | 포기 확정 | Confirm Give Up | リタイア確定 |
| 635 | 포기하기 | Give Up | リタイアする |
| 636 | 포효 | Roar | 咆哮 |
| 637 | 폭발 | Explosion | 爆発 |
| 638 | 피해 | Damage | ダメージ |
| 639 | 피해 +10% | Damage +10% | ダメージ+10% |
| 640 | 피해 +15% | Damage +15% | ダメージ+15% |
| 641 | 피해 감소 | Damage Reduction | 被ダメージ軽減 |
| 642 | 피해 비중 · 상위 3 | Damage Share · Top 3 | ダメージ割合・上位3 |
| 643 | 핏빛 초승달 | Crimson Crescent | 血塗られた三日月 |
| 644 | 하울 | Howl | ハウル |
| 645 | 합성 {0}/3 | Fuse {0}/3 | 合成 {0}/3 |
| 646 | 해일 | Tidal Wave | 津波 |
| 647 | 화면을 눌러도 닫혀요 | Tap anywhere to close | 画面をタップしても閉じます |
| 648 | 화면을 드래그해서 이동해요 | Drag the screen to move | 画面をドラッグして移動します |
| 649 | 화상 | Burn | 火傷 |
| 650 | 화염 | Fire | 火炎 |
| 651 | 화염 브레스 | Fire Breath | ファイアブレス |
| 652 | 화염의 인장 | Seal of Flame | 炎の印章 |
| 653 | 화염탄 | Fireball | 火炎弾 |
| 654 | 화이트 | White | ホワイト |
| 655 | 회복 +{0} | Heal +{0} | 回復+{0} |
| 656 | 회복 물약 | Healing Potion | 回復ポーション |
| 657 | 회전 | Spin | 回転 |
| 658 | 회전 칼날 | Spinning Blades | 回転刃 |
| 659 | 획득 | GOT | 獲得 |
| 660 | 효과:{1} | Effect:{1} | 効果：{1} |
| 661 | 흑기사 | Black Knight | 黒騎士 |
| 662 | 흡수 | Absorbed | 吸収 |
| 663 | 흡혈 | Lifesteal | 吸血 |
| 664 | 희귀 | Rare | レア |
| 665 | 카드 +{0}장 | Cards +{0} | カード+{0}枚 |
| 666 | 보유 스킬과 연계 · {0} | Synergy · {0} | 所持スキルと連携・{0} |
| 667 | 수호막 {0}초 | Shield {0}s | シールド{0}秒 |
| 668 | 일괄 수령 {0} | Claim All {0} | 一括受け取り {0} |
| 669 | 장착<br>해제 | Un-<br>equip | 装備<br>解除 |
| 670 | 냉기 장판 {0} | Frost Field {0} | 冷気フィールド {0} |
| 671 | 얼음 동상 | Ice statue | 氷の像 |
| 672 | + 호위 엘리트 {0} | + {0} Escort Elites | ＋護衛エリート{0} |
| 673 | 반지 {0} | Ring {0} | 指輪 {0} |
| 674 | 효과:{0} | Effect: {0} | 効果：{0} |
| 675 | 매우 어려움: 전투 전에 스킬을 하나씩 골라요 | Nightmare: pick skills one by one before battle | ナイトメア：バトル前にスキルを1つずつ選びます |
| 676 | 용의 종말 정복! 매우 어려움 완주! | Dragon's End conquered! Nightmare complete! | 竜の終焉を制覇！ナイトメア完走！ |
| 677 | 용의 종말 | Dragon's End | 竜の終焉 |
| 678 | 쓰러진 적이 작게 폭발해요!<br>빨간 원을 피하세요 | Defeated enemies explode!<br>Dodge the red circles | 倒れた敵が小さく爆発します！<br>赤い円を避けてください |
| 679 | 쓰러진 적이 작게 폭발해요! | Defeated enemies explode! | 倒れた敵が小さく爆発します！ |
| 680 | 빨간 원을 피하세요 | Dodge the red circles | 赤い円を避けてください |
| 681 | 수정 | Crystal | 水晶 |
| 682 | 용왕 | Dragon King | 竜王 |
| 683 | 소형 포탑 | Mini Turret | 小型砲台 |
| 684 | 실바 | Silva | シルバ |
| 685 | 포지 | Forge | フォージ |
| 686 | 크리스탈 | Crystal | クリスタル |
| 687 | 전술 포대 | Tactical Battery | 戦術砲台 |
| 688 | 세계수의 각성 | World Tree Awakening | 世界樹の覚醒 |
| 689 | 대지 강타 | Earth Smash | 大地強打 |
| 690 | 수정의 폭발 | Crystal Eruption | 水晶の爆発 |
| 691 | 용왕의 숨결 | Dragon King's Breath | 竜王の息吹 |
| 692 | 전장을 가로지르는 브레스 | A breath that sweeps across the battlefield | 戦場を横切るブレス |
| 693 | 포격 | Barrage | 砲撃 |
| 694 | 나무 파편 | Splinters | 木の破片 |
| 695 | 수정 기둥 | Crystal Pillars | 水晶の柱 |
| 696 | 액티브 = 자동 공격 기술 · 패시브 = 능력치 | Active = auto-attack skill · Passive = stat boost | アクティブ＝自動攻撃スキル・パッシブ＝能力値 |
| 697 | 맹독 궤적 | Venom Trail | 猛毒の軌跡 |
| 698 | 비늘 방벽 | Scale Aegis | 鱗の防壁 |
| 699 | 용의 수호환 | Guardian Orbs | 竜の守護環 |
| 700 | 태풍의 눈 | Eye of the Storm | 台風の目 |
| 701 | 유성 파편 | Meteor Shards | 流星の破片 |

### 파트 4/16

**화면: 전투**

| # | 한국어 | English | 日本語 |
|---|---|---|---|
| 702 | 잔불 부채 | Ember Fan | 残り火の扇 |
| 703 | 빙창 연사 | Ice Lance Volley | 氷槍連射 |
| 704 | 뇌운 | Thundercloud | 雷雲 |
| 705 | 취약 | Vulnerable | 脆弱 |
| 706 | 회오리 | Cyclones | 竜巻 |
| 707 | 반지름 | Radius | 半径 |
| 708 | 구슬 | Orbs | オーブ |
| 709 | 충돌 | Hits | 衝突 |
| 710 | 길이 | Length | 長さ |
| 711 | 고리 | Rings | 輪 |
| 712 | 빛줄기 | Beams | 光線 |
| 713 | 지속 | Lingering | 持続 |
| 714 | 소환 | Summon | 召喚 |
| 715 | 파동 | Wave | 波動 |
| 716 | 진화 재료 · {0} | Evolution material · {0} | 進化素材・{0} |
| 717 | 길이 {0}, 피해 {1} | Length {0}, Damage {1} | 長さ{0}、ダメージ{1} |
| 718 | 반지름 {0}, 피해 {1} | Radius {0}, Damage {1} | 半径{0}、ダメージ{1} |
| 719 | 보주가 닿은 적 탄을 지움(보주마다 3초에 1발) | Orbs erase enemy shots they touch (1 per orb every 3s) | オーブが触れた敵の弾を消す（オーブごとに3秒に1発） |
| 720 | 석화 {0}, 피해 {1} | Petrify {0}, Damage {1} | 石化{0}、ダメージ{1} |
| 721 | 유지 {0}, 폭 {1} | Duration {0}, Width {1} | 持続{0}、幅{1} |
| 722 | 피해 {0}, 최대 {1}회 | Damage {0}, up to {1} hits | ダメージ{0}、最大{1}回 |
| 723 | 회오리 2개 | 2 cyclones | 竜巻2個 |
| 724 | 회오리 {0}개 | {0} cyclones | 竜巻{0}個 |
| 725 | 고리 {0}개 | {0} rings | 輪{0}個 |
| 726 | 구슬 {0}개 | {0} orbs | オーブ{0}個 |
| 727 | 충돌 {0}회 | {0} hits | 衝突{0}回 |
| 728 | 취약 {0} | Vulnerable {0} | 脆弱{0} |
| 729 | 반지름 {0} | Radius {0} | 半径 {0} |
| 730 | 길이 {0} | Length {0} | 長さ {0} |
| 731 | 갈래 {0} | Branches {0} | 分岐 {0} |
| 732 | 보호막 {0} | Shield {0} | シールド {0} |
| 733 | 파편 {0}개 | {0} shards | 破片 {0}個 |
| 734 | 튜토리얼 완료 | Tutorial complete | チュートリアル完了 |
| 735 | 드래곤 특공대 {0}{1}단계를 깼어요! 같이 해요 | I cleared {0}Stage {1} in Dragon Force! Play with me | ドラゴン遊撃隊で{0}ステージ{1}をクリアしました！一緒に遊ぼう |
| 736 | 자랑하기 | Share | 自慢する |
| 737 | {0} — 최종 페이즈! | {0} — Final Phase! | {0} — 最終形態！ |
| 738 |   ·  천공 균열 지대 완료! |   ·  Sky Rift Complete! |   ・  天空の亀裂地帯 完了！ |
| 739 | 전투 스킬 | Combat Skill | 戦闘スキル |
| 740 | 구슬 {0}   {1}{2}   {3}초 | Orbs {0}   {1}{2}   {3}s | オーブ {0}   {1}{2}   {3}秒 |
| 741 | {0} 카드 +{1} | {0} Cards +{1} | {0}カード +{1} |
| 742 |   ·  태엽 성채 완료! |   ·  Clockwork Citadel Complete! |   ・  ぜんまい城塞 完了！ |
| 743 |   ·  1부 완결! |   ·  Part 1 Complete! |   ・  第1部完結！ |
| 744 | 뼈 병사 | Bone Soldier | 骨の兵士 |
| 745 | 서리 발톱 | Frost Claw | 霜の爪 |
| 746 | 최대 HP {0} | Max HP {0} | 最大HP {0} |
| 747 | 파편 {0}개, {1} | {0} shards, {1} | 破片{0}個、{1} |
| 748 | 피해 {0} | Damage {0} | ダメージ {0} |
| 749 | 간격 {0}, 피해 {1} | Interval {0}, damage {1} | 間隔 {0}、ダメージ {1} |

**화면: 드래곤**

| # | 한국어 | English | 日本語 |
|---|---|---|---|
| 750 | 조각 {0}/{1} +범용 {2} | Shards {0}/{1} +Universal {2} | かけら {0}/{1} +汎用 {2} |
| 751 |  (미보유) |  (Not Owned) |  （未所持） |
| 752 |  ◀ 지금 |  ◀ Now |  ◀ 現在 |
| 753 | (미보유) | (Not Owned) | （未所持） |
| 754 | 5성 이후에 교환할 수 있어요 | Can be exchanged after 5★ | ★5以降に交換できます |
| 755 | {0} 정수 | {0} Essence | {0} エッセンス |
| 756 | {0} 정수{1} | {0} Essence{1} | {0} エッセンス{1} |
| 757 | ◀ 지금 | ◀ Now | ◀ 現在 |
| 758 | 골드가 부족해요({0}G) | Not enough Gold ({0}G) | ゴールドが足りません（{0}G） |
| 759 | 레벨 MAX | Level MAX | レベルMAX |
| 760 | {0}마다, 성장 {1}/3 | Every {0}, growth {1}/3 | {0}ごと、成長 {1}/3 |
| 761 | {0}분 {1}초마다, 성장 {2}/3 | Every {0} min {1}s, growth {2}/3 | {0}分{1}秒ごと、成長 {2}/3 |
| 762 | {0}초마다, 성장 {1}/3 | Every {0}s, growth {1}/3 | {0}秒ごと、成長 {1}/3 |
| 763 | 조각은 단계 상자, 패스, 미션에서 모아요 | Get shards from stage chests, passes and missions | かけらはステージ宝箱・パス・ミッションで集めます |
| 764 | {0} 정수를 또 얻으면 조각 {1}개가 돼요 | More {0} essence turns into {1} shards | {0}のエッセンスをさらに入手すると、かけら{1}個になります |
| 765 | {0} 정수를 얻으면 해금, 그다음은 조각 {1}개가 돼요 | {0} essence unlocks it, then turns into {1} shards | {0}のエッセンスを入手すると解放、その後はかけら{1}個になります |
| 766 | 범용 조각 | Universal Shards | 汎用かけら |
| 767 | 범용 조각 {0} | Universal Shards {0} | 汎用かけら {0} |
| 768 | 범용 조각 교환 | Exchange Universal Shards | 汎用かけら交換 |
| 769 | 보유하지 않은 드래곤이에요 | You don't own this dragon | 所持していないドラゴンです |
| 770 | 승급! | Star Up! | 昇級！ |
| 771 | 영구 성장표 | Growth Table | 永続成長表 |
| 772 | 이미 보유한 드래곤이에요 | You already own this dragon | すでに所持しているドラゴンです |
| 773 | 이미 최대예요 | Already maxed | すでに最大です |
| 774 | 정수 | Essence | エッセンス |
| 775 | 조각 {0} ({1}:1) | Shards {0} ({1}:1) | かけら {0}（{1}:1） |
| 776 | 조각 {0}/{1} → 정수로 해금 | Shards {0}/{1} → Unlock with Essence | かけら {0}/{1} → エッセンスで解放 |
| 777 | 조각이 부족해요 | Not enough Shards | かけらが足りません |
| 778 | 조각이 부족해요({0}개) | Not enough Shards ({0}) | かけらが足りません（{0}個） |
| 779 | 출격 선택 | Select to Deploy | 出撃に選択 |
| 780 | 출격 중 | Deployed | 出撃中 |
| 781 | 카드가 부족해요 | Not enough Cards | カードが足りません |
| 782 | 할 수 없어요 | Can't do that | できません |
| 783 | (전설은 필요량의 {0}%까지) — 승급 버튼에 "+범용 N"으로 표시 | (Legendary: up to {0}% of the requirement) — shown as "+Universal N" on the Star Up button | （レジェンドは必要量の{0}%まで）— 昇級ボタンに「+汎用 N」と表示 |
| 784 | {0} 조각 {1} → 범용 {2} | {0} Shards {1} → Universal {2} | {0}のかけら{1} → 汎用{2} |
| 785 | · 쓰는 법: 승급할 때 조각이 모자라면 자동으로 채워요 | · How to use: automatically fills in when you're short on Shards for Star Up | ・使い方：昇級時にかけらが足りないと自動で補います |
| 786 | · 얻는 법: 5성(최대 승급) 드래곤의 남은 조각을 교환 | · How to get: exchange leftover Shards from 5★ (max Star Up) dragons | ・入手方法：★5（最大昇級）ドラゴンの余ったかけらを交換 |
| 787 | 교환 | Exchange | 交換 |
| 788 | 어느 드래곤 승급에나 쓰는 조각이에요. | Shards that work for any dragon's Star Up. | どのドラゴンの昇級にも使えるかけらです。 |
| 789 | 지금 교환할 수 있는 드래곤이 없어요 | No dragons can exchange right now | 今交換できるドラゴンがいません |
| 790 | (5성을 달성한 뒤 남는 조각부터 교환돼요) | (Only Shards left over after reaching 5★ can be exchanged) | （★5達成後に余ったかけらから交換されます） |
| 791 | +범용 {0} | +Universal {0} | +汎用{0} |
| 792 |    (전설은 필요량의 {0}%까지) — 승급 버튼에 "+범용 N"으로 표시 |    (Legendary: up to {0}% of the requirement) — shown as "+Universal N" on the Star Up button |    （レジェンドは必要量の{0}%まで）— 昇級ボタンに「+汎用 N」と表示 |
| 793 | 범용 조각 {0}개 | {0} Universal Shards | 汎用かけら{0}個 |
| 794 |    일반 {0}:1 · 희귀 {1}:1 · 영웅 {2}:1 · 전설 {3}:1 |    Common {0}:1 · Rare {1}:1 · Epic {2}:1 · Legendary {3}:1 |    コモン {0}:1・レア {1}:1・エピック {2}:1・レジェンド {3}:1 |
| 795 | 지금 교환할 수 있는 드래곤이 없어요<br>(5성을 달성한 뒤 남는 조각부터 교환돼요) | No dragons can be exchanged right now<br>(only shards left over after reaching 5★ can be exchanged) | 現在交換できるドラゴンはいません<br>（★5達成後に余ったかけらから交換されます） |
| 796 | 범용 조각 +{0} | Universal Shards +{0} | 汎用かけら +{0} |

**화면: 상점**

| # | 한국어 | English | 日本語 |
|---|---|---|---|
| 797 | 대표 | Featured | 目玉 |
| 798 |   보장: 매 {0}회째 희귀 이상 정수(희귀:영웅:전설 = {1}:{2}:{3}), {4}회째 전설 정수 — 그 회차 결과를 대신함 |   Guarantee: every {0}th pull gives Rare+ Essence (Rare:Epic:Legendary = {1}:{2}:{3}), every {4}th gives Legendary Essence — replaces that pull's result |   保証：{0}回ごとにレア以上のエッセンス（レア:エピック:レジェンド = {1}:{2}:{3}）、{4}回目にレジェンドエッセンス — その回の結果と置き換え |
| 799 |   전설 정수의 상자 전체 확률은 {0} (정수 {1}% × 전설 {2}%) |   Overall chance of Legendary Essence per chest: {0} (Essence {1}% × Legendary {2}%) |   レジェンドエッセンスの宝箱全体の確率は {0}（エッセンス {1}% × レジェンド {2}%） |
| 800 |   정수 {0} {1}% → 상자 전체 {2} ({3} 각 {4}) |   Essence {0} {1}% → overall {2} ({3} each {4}) |   エッセンス {0} {1}% → 宝箱全体 {2}（{3} 各 {4}） |
| 801 |   중복 정수 → 조각 {0}/{1}/{2}/{3} · 레드는 정수·조각 대상 아님 |   Duplicate Essence → Shards {0}/{1}/{2}/{3} · Red is not eligible for Essence or Shards |   重複エッセンス → かけら {0}/{1}/{2}/{3}・レッドはエッセンス・かけらの対象外 |
| 802 |   카드: 일반 {0}·희귀 {1}·영웅 {2}·전설 {3}장(레드 포함) · 조각(등급 공통): {4} |   Cards: Common {0} · Rare {1} · Epic {2} · Legendary {3} (incl. Red) · Shards (any rarity): {4} |   カード：コモン{0}・レア{1}・エピック{2}・レジェンド{3}枚（レッドを含む）・かけら（等級共通）：{4} |
| 803 |  (보장) |  (Guaranteed) |  （確定） |
| 804 |  특혜 |  Deal |  特典 |
| 805 | (보장) | (Guaranteed) | （確定） |
| 806 | NEW 정수 | NEW Essence | NEW エッセンス |
| 807 | NEW! 해금 | NEW! Unlocked | NEW! 解放 |
| 808 | [개발용] 루비·골드·카드 + | [Dev] Rubies·Gold·Cards + | [開発用] ルビー・ゴールド・カード + |
| 809 | [드래곤·스킬 상자] 1차: 카드 {0}% · 조각 {1}% · 정수 {2}% | [Dragon·Skill Chest] Tier 1: Cards {0}% · Shards {1}% · Essence {2}% | [ドラゴン・スキル宝箱] 1次：カード {0}%・かけら {1}%・エッセンス {2}% |
| 810 | [룬 상자] 룬 조각 {0} (15종 균등) · 보장: 매 {1}회째 10개 이상({2}) | [Rune Chest] Rune Shards {0} (15 types, equal odds) · Guarantee: every {1}th pull gives 10+ ({2}) | [ルーン宝箱] ルーンのかけら {0}（15種均等）・保証：{1}回ごとに10個以上（{2}） |
| 811 | {0}<br>루비 상자 확률은 상점의 "확률 · 보장 안내"에서 볼 수 있어요 | {0}<br>Ruby chest odds are in the Shop under "Odds · Guarantees" | {0}<br>ルビー宝箱の確率はショップの「確率・保証のご案内」で確認できます |
| 812 | {0} 드래곤 정수 | {0} Dragon Essence | {0}ドラゴンエッセンス |
| 813 | {0} 루비 상자 확률은 상점의 "확률 · 보장 안내"에서 볼 수 있어요 | {0} Ruby chest odds are in the Shop under "Odds · Guarantees" | {0} ルビー宝箱の確率はショップの「確率・保証のご案内」で確認できます |
| 814 | {0} 충전 완료 | {0} added | {0} チャージ完了 |
| 815 | {0}% 할인 | {0}% Off | {0}%オフ |
| 816 | {0}: 루비 +{1} | {0}: Rubies +{1} | {0}：ルビー +{1} |
| 817 | 선물 받기 | Gift Claimed | プレゼント受け取り |
| 818 | 개봉 결과 | Results | 開封結果 |
| 819 | 건너뛰기 ▶▶ | Skip ▶▶ | スキップ ▶▶ |
| 820 | 충전 완료! | Recharged! | チャージ完了！ |
| 821 | 광고 보상! | Ad Reward! | 広告報酬！ |
| 822 | 광고 보고 무료 | Free with Ad | 広告を見て無料 |
| 823 | ▶ 광고 보기 | ▶ Watch Ad | ▶ 広告を見る |
| 824 | 광고 보고 루비 | Rubies for an Ad | 広告を見てルビー |
| 825 | 루비 {0} · 하루 1번 | {0} Rubies · Once a day | ルビー{0}・1日1回 |
| 826 | 지금 볼 수 있는 광고가 없어요. 잠시 뒤 다시 시도해 주세요 | No ad available right now. Please try again shortly | 今見られる広告がありません。しばらくしてから再度お試しください |
| 827 | 광고를 불러오지 못했어요. 잠시 뒤 다시 시도해 주세요 | Couldn't load the ad. Please try again shortly | 広告を読み込めませんでした。しばらくしてから再度お試しください |
| 828 | 기본 {0} + 보너스 {1} | Base {0} + Bonus {1} | 基本{0}＋ボーナス{1} |
| 829 | 내일 또 | Back Tomorrow | また明日 |
| 830 | 드래곤 ×{0} | Dragon x{0} | ドラゴン ×{0} |
| 831 | 드래곤 개봉권 | Dragon Chest Ticket | ドラゴン開封券 |
| 832 | 드래곤 개봉권 {0} | Dragon Ticket {0} | ドラゴン開封券 {0} |
| 833 | 드래곤 상자 | Dragon Chest | ドラゴン宝箱 |
| 834 | 드래곤·스킬 상자 | Dragon & Skill Chest | ドラゴン・スキル宝箱 |
| 835 | 루비 상자 확률은 상점의 "확률 · 보장 안내"에서 볼 수 있어요 | Ruby chest odds are in the Shop under "Odds · Guarantees" | ルビー宝箱の確率はショップの「確率・保証のご案内」で確認できます |
| 836 | 루비 충전 | Buy Rubies | ルビーチャージ |
| 837 | 루비가 부족해요 | Not enough Rubies | ルビーが足りません |
| 838 | 루비로 바로 교환 | Trade with Rubies | ルビーですぐ交換 |
| 839 | 룬 ×{0} | Rune x{0} | ルーン ×{0} |
| 840 | 룬 개봉권 | Rune Chest Ticket | ルーン開封券 |
| 841 | 룬 개봉권 {0} | Rune Ticket {0} | ルーン開封券 {0} |
| 842 | 룬 조각 +{0} | Rune Shards +{0} | ルーンのかけら +{0} |
| 843 | 룬 조각 {0} | Rune Shards {0} | ルーンのかけら {0} |
| 844 | 룬 조각 {0} / {1} | Rune Shards {0} / {1} | ルーンのかけら {0} / {1} |
| 845 | 매월 1일 초기화 | Resets on the 1st monthly | 毎月1日リセット |
| 846 | 매일 0시 초기화 | Resets daily at midnight | 毎日0時リセット |
| 847 | 매주 월요일 초기화 | Resets every Monday | 毎週月曜日リセット |
| 848 | 무료 1회 | Free x1 | 無料1回 |
| 849 | 무료 개봉권 1회 | Free Chest Ticket x1 | 無料開封券1回 |
| 850 | 무료 개봉권 1회 · {0}장 | Free Chest Ticket x1 · {0} left | 無料開封券1回・{0}枚 |
| 851 | {0}장 모두 열기 | Open All {0} | {0}枚すべて開ける |
| 852 | {0}장 열었어요 | Opened {0} | {0}枚開けました |
| 853 | 무료 받기 | Claim Free | 無料で受け取る |
| 854 | 무료 일일 선물 | Free Daily Gift | 無料デイリーギフト |
| 855 | 가진 드래곤 정수는 조각이 돼요 | Essence of owned dragons becomes shards | 所持ドラゴンのエッセンスはかけらになります |
| 856 | 정수 1개는 조각으로 일반 {0}개, 희귀 {1}개, 영웅 {2}개, 전설 {3}개 | 1 essence gives shards: Common {0}, Rare {1}, Epic {2}, Legendary {3} | エッセンス1個はかけらに：コモン{0}個、レア{1}個、エピック{2}個、レジェンド{3}個 |
| 857 | 보너스 +{0} | Bonus +{0} | ボーナス +{0} |
| 858 | 보너스 루비 포함 | Bonus Rubies Included | ボーナスルビー込み |
| 859 | 보장: 매 {0}회째 희귀 이상 정수(희귀:영웅:전설 = {1}:{2}:{3}), {4}회째 전설 정수 — 그 회차 결과를 대신함 | Guarantee: every {0}th pull gives Rare+ Essence (Rare:Epic:Legendary = {1}:{2}:{3}), every {4}th gives Legendary Essence — replaces that pull's result | 保証：{0}回ごとにレア以上のエッセンス（レア:エピック:レジェンド = {1}:{2}:{3}）、{4}回目はレジェンドエッセンス — その回の結果と置き換わります |
| 860 | 성장 지원 패키지 | Growth Support Pack | 成長支援パッケージ |
| 861 | 오늘은 이미 받았어요 | Already claimed today | 本日はすでに受け取りました |
| 862 | 월간 | Monthly | マンスリー |
| 863 | 월간 특혜 | Monthly Deal | マンスリー特典 |
| 864 | 이미 받았어요 | Already claimed | 受け取り済みです |
| 865 | 일일 | Daily | デイリー |
| 866 | 일일 특혜 | Daily Deal | デイリー特典 |
| 867 | 일일{0} | Daily{0} | デイリー{0} |
| 868 | 장비 ×{0} | Gear x{0} | 装備 ×{0} |
| 869 | 장비 상자 | Gear Chest | 装備宝箱 |
| 870 | 전설 정수 {0}/{1} | Legendary Essence {0}/{1} | レジェンドエッセンス {0}/{1} |
| 871 | 전설 정수의 상자 전체 확률은 {0} (정수 {1}% × 전설 {2}%) | Overall chance of Legendary Essence per chest: {0} (Essence {1}% × Legendary {2}%) | レジェンドエッセンスの宝箱全体での確率は{0}（エッセンス{1}% × レジェンド{2}%） |
| 872 | 정수 {0} {1}% → 상자 전체 {2} ({3} 각 {4}) | Essence {0} {1}% → overall {2} ({3} each {4}) | エッセンス {0} {1}% → 宝箱全体 {2}（{3} 各{4}） |
| 873 | 주간 | Weekly | ウィークリー |
| 874 | 주간 특혜 | Weekly Deal | ウィークリー特典 |

### 파트 5/16

**화면: 상점**

| # | 한국어 | English | 日本語 |
|---|---|---|---|
| 875 | 중복 정수 → 조각 {0}/{1}/{2}/{3} · 레드는 정수·조각 대상 아님 | Duplicate Essence → Shards {0}/{1}/{2}/{3} · Red is not eligible for Essence or Shards | 重複エッセンス → かけら {0}/{1}/{2}/{3}・レッドはエッセンス・かけらの対象外 |
| 876 | 카드: 일반 {0}·희귀 {1}·영웅 {2}·전설 {3}장(레드 포함) · 조각(등급 공통): {4} | Cards: Common {0} · Rare {1} · Epic {2} · Legendary {3} (incl. Red) · Shards (any rarity): {4} | カード：コモン{0}・レア{1}・エピック{2}・レジェンド{3}枚（レッド含む）・かけら（等級共通）：{4} |
| 877 | 특혜 | Deal | 特典 |
| 878 | 패키지 · 특혜 | Packages · Deals | パッケージ・特典 |
| 879 | 확률 · 보장 안내 | Odds · Guarantees | 確率・保証のご案内 |
| 880 | 확률·보장 안내 | Odds·Guarantees | 確率・保証のご案内 |
| 881 | 희귀 이상 보장 | Rare+ Guaranteed | レア以上確定 |
| 882 | 루비 또는 무료 개봉권 | Rubies or Free Chest Tickets | ルビーまたは無料開封券 |
| 883 | {0}발 → {1}발 | {0} → {1} shots | {0}発 → {1}発 |
| 884 | 루비는 게임 보상으로 얻을 수 있어요. | Rubies can be earned as in-game rewards. | ルビーはゲームの報酬で入手できます。 |
| 885 | 중복→조각 +{0} | Duplicate → Shards +{0} | 重複→かけら+{0} |
| 886 | 최근 22건까지 보여요 | Showing the latest 22 purchases | 最新22件まで表示されます |
| 887 | [장비 상자] 일반 {0}% · 희귀 {1}% · 영웅 {2}% · 전설 {3}% · 장비 {4}종 같은 확률 | [Gear Chest] Common {0}% · Rare {1}% · Epic {2}% · Legendary {3}% · {4} gear types, equal odds | [装備宝箱] コモン {0}%・レア {1}%・エピック {2}%・レジェンド {3}%・装備{4}種 同確率 |
| 888 | 장비 · 룬 상자 | Gear · Rune Chest | 装備・ルーン宝箱 |
| 889 | 무료 선물 | Free Gift | 無料プレゼント |

**화면: 장비·대장간**

| # | 한국어 | English | 日本語 |
|---|---|---|---|
| 890 | 공격력 +{0} | Attack +{0} | 攻撃力 +{0} |
| 891 | 전투력 +{0} | Power +{0} | 戦闘力 +{0} |
| 892 | 강화 MAX | Upgrade MAX | 強化MAX |
| 893 | 등급순 | By Grade | レア度順 |
| 894 | 레벨순 | By Level | レベル順 |
| 895 | 목걸이 | Necklace | ネックレス |
| 896 | 발톱 장식 | Claw Charm | 爪飾り |
| 897 | 비늘 갑주 | Scale Armor | 鱗の鎧 |
| 898 | 스킨 룰렛 가기 | Go to Skin Roulette | スキンルーレットへ |
| 899 | 스킨 룰렛에서 얻을 수 있어요 | Available from the Skin Roulette | スキンルーレットで入手できます |
| 900 | 잠금 | Lock | ロック |
| 901 | 잠금 해제 | Unlock | ロック解除 |
| 902 | 장비를 눌러 보세요 | Tap a gear item | 装備をタップしてください |
| 903 | 전투에서 보이는 모습 | In-battle look | 戦闘中の見た目 |
| 904 | 정렬: {0} | Sort: {0} | 並び替え：{0} |
| 905 | 합성 불가 | Can't Fuse | 合成不可 |
| 906 | 합성! | Fused! | 合成！ |
| 907 | 해제 | Unequip | 外す |
| 908 | 획득순 | By Newest | 獲得順 |
| 909 | 외형 스킨(능력치 없으며, 모든 드래곤에 적용됩니다) | Cosmetic skins (no stats, apply to every dragon) | 見た目スキン（能力値なし、すべてのドラゴンに適用されます） |
| 910 | 없는 스킨은 스킨 룰렛에서 얻을 수 있어요 | Get missing skins from the Skin Roulette | 持っていないスキンはスキンルーレットで入手できます |
| 911 | 발톱 장식이 없어요 | No Claw Charms | 爪飾りがありません |
| 912 | 비늘 갑주가 없어요 | No Scale Armor | 鱗の鎧がありません |
| 913 | 목걸이가 없어요 | No Necklaces | ネックレスがありません |
| 914 | 반지가 없어요 | No Rings | 指輪がありません |
| 915 | 발톱 장식 {0} | Claw Charm {0} | 爪飾り {0} |
| 916 | 비늘 갑주 {0} | Scale Armor {0} | 鱗の鎧 {0} |
| 917 | 목걸이 {0} | Necklace {0} | ネックレス {0} |
| 918 | 대장간 | Forge | 鍛冶場 |
| 919 | 장비 던전 | Gear Dungeon | 装備ダンジョン |
| 920 | 대장간 담금질 | Forge Tempering | 鍛冶場の焼き入れ |
| 921 | 부위 | Slot | 部位 |
| 922 | 초록 칸 위치가 매번 바뀌어요 | The green zone moves every time | 緑のゾーンの位置が毎回変わります |
| 923 | 바늘 속도가 가운데에서 빨라져요 | The needle speeds up in the middle | 針の速度が中央で速くなります |
| 924 | 2·4번째는 반대쪽에서 출발해요 | Strikes 2 and 4 start from the other side | 2・4回目は反対側からスタートします |
| 925 | {0}단계 · 바늘이 초록 칸에 올 때 눌러요<br>초록 2점 · 노랑 1점 · {1}번 두드려 {2}점 이상이면 S{3} | Tier {0} · Tap when the needle is in the green<br>Green 2 pts · Yellow 1 pt · {1} strikes, {2}+ pts for S{3} | 段階{0}・針が緑のゾーンに来たらタップ<br>緑2点・黄1点・{1}回叩いて{2}点以上ならS{3} |
| 926 | 화면 아무 곳이나 눌러 두드려요 | Tap anywhere to strike | 画面のどこかをタップして叩きます |
| 927 | 완벽! | Perfect! | パーフェクト！ |
| 928 | 좋아요 | Good | グッド |
| 929 | 빗나감 | Miss | ミス |
| 930 | {0}점 / {1}점 ({2}) | {0} / {1} pts ({2}) | {0}点 / {1}点（{2}） |
| 931 | 일반·희귀 팔기 | Sell Common·Rare | コモン・レア売却 |
| 932 | 판매 {0}G | Sell {0}G | 売却 {0}G |
| 933 | 판매 불가 | Can't sell | 売却不可 |
| 934 | 잠금·장착 중엔 합성·판매 불가 | Locked/equipped: no fusing or selling | ロック・装備中は合成・売却不可 |
| 935 | 장비 판매 | Sell Gear | 装備売却 |
| 936 | 정말 팔까요? | Really sell this? | 本当に売却しますか？ |
| 937 | 판매가 {0}G | Price {0}G | 売却価格 {0}G |
| 938 | 팔기 | Sell | 売却 |
| 939 | 장비 한꺼번에 팔기 | Sell Gear in Bulk | 装備一括売却 |
| 940 | 잠금·장착 중인 장비는 빼고 팔아요(되돌릴 수 없어요) | Locked and equipped gear is skipped (can't be undone) | ロック・装備中の装備を除いて売却します（元に戻せません） |
| 941 | 잠금·장착 중인 장비는 합성·판매할 수 없어요 | Locked or equipped gear can't be fused or sold | ロック・装備中の装備は合成・売却できません |
| 942 | 같은 부위 3개를 합성하면 {0}가 돼요 | Fuse 3 of the same slot to get {0} | 同じ部位を3個合成すると{0}になります |
| 943 | 같은 부위 같은 등급 재료가 모자라요 | Not enough gear of the same slot and grade | 同じ部位・同じ等級の素材が足りません |
| 944 | 정말 팔까요?<br>판매가 {0}G | Really sell this?<br>Price {0}G | 本当に売却しますか？<br>売却価格 {0}G |
| 945 | {0}개 · {1}G | {0} · {1}G | {0}個・{1}G |

**화면: 연구소**

| # | 한국어 | English | 日本語 |
|---|---|---|---|
| 946 | 강화! Lv.{0} | Upgraded! Lv.{0} | 強化！Lv.{0} |
| 947 | 골드가 부족해요 (필요 {0}G) | Not enough Gold (need {0}G) | ゴールドが足りません（必要 {0}G） |
| 948 | 룬 강화! Lv.{0} | Rune Upgraded! Lv.{0} | ルーン強化！ Lv.{0} |
| 949 | 룬 레벨 합계 {0} / {1} | Total Rune Levels {0} / {1} | ルーンレベル合計 {0} / {1} |
| 950 | 룬 조각 얻기 — 상점 룬 상자 | Get Rune Shards — Shop Rune Chest | ルーンのかけらを入手 — ショップのルーン宝箱 |
| 951 | 룬 조각이 부족해요({0}개) | Not enough Rune Shards ({0}) | ルーンのかけらが足りません（{0}個） |
| 952 | 룬 해금! | Rune Unlocked! | ルーン解放！ |
| 953 | 먼저 해금하세요 | Unlock it first | 先に解放してください |
| 954 | 이미 최대 레벨이에요 | Already at max level | すでに最大レベルです |
| 955 | 최대 레벨이에요 | Max level | 最大レベルです |
| 956 | 해금하면: {0} | When unlocked: {0} | 解放すると：{0} |

**화면: 보상·미션**

| # | 한국어 | English | 日本語 |
|---|---|---|---|
| 957 | {0}주차 도장판 | Week {0} Stamp Board | 第{0}週スタンプカード |
| 958 | 빠져도 괜찮아요. 받은 날만큼 길을 나아가요 | Missed a day? No worries. Every check-in moves you along | 休んでも大丈夫。受け取った日数だけ道を進みます |
| 959 | {0}일 중 {1}일 | {1} of {0} days | {0}日中{1}日 |
| 960 | 내일 보상 {0} | Tomorrow: {0} | 明日の報酬 {0} |
| 961 | 오늘 도장 찍기 | Stamp Today | 今日のスタンプを押す |
| 962 |  — 잠김 |  — Locked |  — ロック中 |
| 963 | 5단계마다 특별 상자 | Special chest every 5 stages | 5ステージごとに特別宝箱 |
| 964 | {0} {1}단계를 모두 클리어하면 열립니다 | Unlocks after clearing all {0} Stage {1} | {0} ステージ{1}をすべてクリアすると解放されます |
| 965 | — 잠김 | — Locked | — ロック中 |
| 966 | 내일 또 만나요 | See you tomorrow | また明日会いましょう |
| 967 | 다음 업데이트에서 열립니다 | Unlocks in the next update | 次のアップデートで解放されます |
| 968 | 단계를 처음 깰 때마다 상자 1개 | 1 chest for each first-time stage clear | ステージを初めてクリアするたびに宝箱1個 |
| 969 | 드래곤 상자 개봉권 | Dragon Chest Ticket | ドラゴン宝箱開封券 |
| 970 | 드래곤 상자 개봉권 {0}장 | Dragon Chest Tickets x{0} | ドラゴン宝箱開封券 {0}枚 |
| 971 | 랜덤 조각 {0}개 | Random Shards x{0} | ランダムかけら{0}個 |
| 972 | 랜덤 카드 {0}장 | Random Cards x{0} | ランダムカード{0}枚 |
| 973 | 룬 상자 개봉권 | Rune Chest Ticket | ルーン宝箱開封券 |
| 974 | 모두 받기 | Claim All | すべて受け取る |
| 975 | 모두 받기{0} | Claim All{0} | すべて受け取る{0} |
| 976 | 미션 {0}개 보상 | Rewards for {0} Missions | ミッション{0}個の報酬 |
| 977 | 미션 보상 | Mission Rewards | ミッション報酬 |
| 978 | 받은 상자 {0}/{1}<br>단계를 처음 깰 때마다 상자 1개<br>5단계마다 특별 상자 | Chests {0}/{1}<br>1 chest for each first-time stage clear<br>Special chest every 5 stages | 獲得済み宝箱 {0}/{1}<br>ステージを初めてクリアするたびに宝箱1個<br>5ステージごとに特別宝箱 |
| 979 | 받은 상자 {0} / {1} · 받을 상자 {2}개<br>단계를 처음 깰 때마다 상자 1개<br>5단계마다 특별 상자 | Chests {0} / {1} · Ready to claim: {2}<br>1 chest for each first-time stage clear<br>Special chest every 5 stages | 獲得済み宝箱 {0} / {1}・受け取れる宝箱 {2}個<br>ステージを初めてクリアするたびに宝箱1個<br>5ステージごとに特別宝箱 |
| 980 | 받을 상자가 없어요 | No chests to claim | 受け取れる宝箱がありません |
| 981 | 받을 수 있는 미션이 없어요 | No missions to claim | 受け取れるミッションがありません |
| 982 | 받을 수 있는 보상 {0}개 | {0} rewards ready | 受け取れる報酬 {0}個 |
| 983 | 상자 {0}개 받기 | Claim {0} Chests | 宝箱{0}個を受け取る |
| 984 | 수집 | Collection | コレクション |
| 985 | 오늘 활동 {0}점 상자 | Today's {0}-Point Activity Chest | 本日の活動{0}ポイント宝箱 |
| 986 | 오늘 활동 점수 {0} / {1} | Today's Activity {0} / {1} | 本日の活動ポイント {0} / {1} |
| 987 | 이번 주 활동 {0}점 상자 | This Week's {0}-Point Activity Chest | 今週の活動{0}ポイント宝箱 |
| 988 | 이번 주 활동 점수 {0} / {1} | Weekly Activity {0} / {1} | 今週の活動ポイント {0} / {1} |
| 989 | 장비 상자 개봉권 | Gear Chest Ticket | 装備宝箱開封券 |
| 990 | 장비 상자 개봉권 {0}장 | Gear Chest Tickets x{0} | 装備宝箱開封券 {0}枚 |
| 991 | 주간·월간{0} | Weekly·Monthly{0} | ウィークリー・マンスリー{0} |
| 992 | 진행 중인 미션을 완료해 보세요 | Complete your active missions | 進行中のミッションを達成しましょう |
| 993 | 출석 {0}일차 보상 | Check-in Day {0} Reward | ログインボーナス {0}日目の報酬 |
| 994 | 활동 +20 | Activity +20 | 活動+20 |
| 995 | 활동 점수 | Activity Points | アクティビティポイント |
| 996 | 랜덤 조각 | Random Shards | ランダムかけら |
| 997 | 용의 둥지 | Dragon's Nest | 竜の巣 |

**화면: 선물함**

| # | 한국어 | English | 日本語 |
|---|---|---|---|
| 998 | {0}개 받았어요 | Received {0} | {0}個受け取りました |
| 999 | 남겨 둔 선물 {0}개: {1} | {0} gifts kept: {1} | 保留中のプレゼント{0}個：{1} |
| 1000 | 선물 {0}개 받았어요 | Received {0} gifts | プレゼントを{0}個受け取りました |
| 1001 | 루비 {0}개 획득 | Got {0} Rubies | ルビー{0}個獲得 |
| 1002 | {0}까지 · {1} | Until {0} · {1} | {0}まで・{1} |
| 1003 | 기한 없음 | No Expiry | 期限なし |
| 1004 | 남겨 둔 선물 {0}개 | {0} gifts left | 残っているプレゼント{0}個 |
| 1005 | 남겨 둔 선물 {0}개<br>{1}{2} | {0} gifts left<br>{1}{2} | 残っているプレゼント{0}個<br>{1}{2} |
| 1006 | 남겨 둔 선물 {0}개 {1}{2} | {0} gifts left {1}{2} | 残っているプレゼント{0}個 {1}{2} |
| 1007 | 룰렛 누적 {0}회 보상 | Roulette {0}-spin reward | ルーレット累計{0}回報酬 |
| 1008 | 영웅 드래곤 정수: {0} 이미 있어서 조각 +{1} | Epic Dragon Essence: already own {0}, Shards +{1} | エピックドラゴンエッセンス：{0}を所持済みのため かけら+{1} |
| 1009 | 영웅 드래곤 정수: {0} 해금! | Epic Dragon Essence: {0} unlocked! | エピックドラゴンエッセンス：{0} 解放！ |
| 1010 | 이미 있어서 조각 +{0} | Already owned → Shards +{0} | 所持済みのため かけら+{0} |
| 1011 | 받은 내역 | History | 受け取り履歴 |
| 1012 | 받을 선물 | Gifts | 受け取れるギフト |
| 1013 | 받을 선물이 없어요 | No gifts to claim | 受け取れるギフトがありません |
| 1014 | 받을 수 있는 선물이 없어요 | No gifts available to claim | 受け取れるギフトがありません |
| 1015 | 아직 받은 선물이 없어요 | No gifts received yet | まだ受け取ったプレゼントはありません |
| 1016 | 영웅 드래곤 정수 | Epic Dragon Essence | エピックドラゴンのエッセンス |
| 1017 | 최근 {0}건까지 보관 | Keeps the last {0} | 最新{0}件まで保管 |
| 1018 | 행동력은 {0}을 초과할 수 없어요 | Energy can't go over {0} | スタミナは{0}を超えられません |
| 1019 | 행동력은 {0}을 초과할 수 없어요 — 사용 후 받을 수 있어요 | Energy can't exceed {0} — claim after using some | スタミナは{0}を超えられません — 使ってから受け取れます |
| 1020 | {0}일 남음 | {0}d left | 残り{0}日 |
| 1021 | 실바 드래곤 | Silva Dragon | シルバドラゴン |

**화면: 이벤트**

| # | 한국어 | English | 日本語 |
|---|---|---|---|
| 1022 | 눈 덮인 마을 어드벤트 | Snowy Village Advent | 雪の村アドベント |
| 1023 | 칸 크기와 확률은 다를 수 있어요 | Slot size may differ from odds | マスの大きさと確率は異なる場合があります |
| 1024 | 정수: 드래곤이 없으면 해금, 있으면 조각 {0}개 | Essence: unlocks the dragon, or {0} shards if owned | エッセンス：ドラゴンがいなければ解放、いればかけら{0}個 |
| 1025 | {0}초 넘게 싸운 전투 {1}판마다 1번 | 1 spin per {1} battles longer than {0}s | {0}秒以上戦ったバトル{1}回ごとに1回 |
| 1026 | 포기한 판은 세지 않아요 | Abandoned battles do not count | リタイアしたバトルはカウントされません |
| 1027 | 누적 보상은 선물함으로 들어가요 | Milestone rewards go to your mailbox | 累計報酬はプレゼントボックスに届きます |
| 1028 | 소환 천장과는 따로 세요 | Counted separately from summon pity | 召喚の天井とは別にカウントします |
| 1029 | 다음 기회까지 {0}판 | {0} more battles to the next spin | 次のチャンスまで{0}回 |
| 1030 | {0}월 {1}일까지 | Until {0}/{1} | {0}月{1}日まで |
| 1031 | 모두 열면 루비 5,650<br>그날 와야 그날 창문이 열려요 | Open them all for 5,650 Rubies<br>Each window opens only on its own day | すべて開けるとルビー5,650<br>その日に来ないと、その日の窓は開きません |
| 1032 | 12/10(목) ~ 12/31(목) 22일 · 매일 루비 100~500<br>7일 보상 100·150·200·250·300·350·500 반복 · 22일 개근 루비 5,650<br>매일 접속해서 그날 보상을 받아 주세요<br>지난 일차 보상은 받을 수 없어요 | Dec 10 (Thu) – Dec 31 (Thu), 22 days · 100–500 Rubies daily<br>7-day rewards 100·150·200·250·300·350·500, repeating · 5,650 Rubies for all 22 days<br>Log in each day to claim that day's reward<br>Missed days can't be claimed | 12/10（木）～12/31（木）22日間・毎日ルビー100～500<br>7日間の報酬 100・150・200・250・300・350・500 を繰り返し・22日皆勤でルビー5,650<br>毎日ログインしてその日の報酬を受け取ってください<br>過ぎた日の報酬は受け取れません |
| 1033 | + 영웅 정수 | + Epic Essence | + エピックエッセンス |
| 1034 | 룰렛 누적 보상 | Roulette Milestone Rewards | ルーレット累計報酬 |
| 1035 | 기회가 없어요 | No Spins | 回数がありません |
| 1036 | 누적 {0}회 보상이 선물함에 도착했어요 | Your {0}-spin reward is in the Mailbox | 累計{0}回報酬がプレゼントボックスに届きました |
| 1037 | 대박 당첨! | JACKPOT! | 大当たり！ |
| 1038 | 행운 당첨! | Lucky Win! | ラッキー当選！ |
| 1039 | 드래곤의 겨울 축제 | Dragon Winter Festival | ドラゴンの冬祭り |
| 1040 | 루비 30 | 30 Rubies | ルビー 30 |
| 1041 | 룰렛 돌리기 | Spin Roulette | ルーレットを回す |
| 1042 | 룰렛 확률 | Roulette Odds | ルーレットの確率 |
| 1043 | 송이 |  blooms | 輪 |
| 1044 | 오늘 출석 완료 | Checked in today | 本日のログインボーナス受取済み |
| 1045 | 이벤트가 끝났습니다. 받은 보상은 그대로 남아 있어요. | The event has ended. Rewards you received are kept. | イベントは終了しました。受け取った報酬はそのまま残ります。 |
| 1046 | 출석하고 {0} 받기 | Check in for {0} | ログインして{0}を受け取る |
| 1047 | 크리스마스 출석 | Christmas Check-in | クリスマスログインボーナス |
| 1048 | 행운 룰렛 | Lucky Roulette | ラッキールーレット |
| 1049 | 크리스마스 출석은 | Christmas Check-in | クリスマスログインボーナスは |

### 파트 6/16

**화면: 이벤트**

| # | 한국어 | English | 日本語 |
|---|---|---|---|
| 1050 | {0}(목)부터 시작해요 | starts {0} (Thu) | {0}（木）から始まります |
| 1051 | 크리스마스 출석은<br>{0}(목)부터 시작해요 | Christmas Check-in<br>starts {0} (Thu) | クリスマスログインボーナスは<br>{0}（木）から始まります |
| 1052 | 크리스마스 출석이 끝났어요 | Christmas Check-in has ended | クリスマスログインボーナスは終了しました |
| 1053 | 행운 룰렛(출시 ~ 12/31): 전투 5판마다 1회 | Lucky Roulette (launch ~ 12/31): 1 spin every 5 battles | ラッキールーレット（リリース～12/31）：バトル5回ごとに1回 |
| 1054 | 크리스마스 출석(12/10~12/31): 매일 루비 100~500 | Christmas Check-in (12/10~12/31): 100~500 Rubies daily | クリスマスログインボーナス（12/10～12/31）：毎日ルビー100～500 |
| 1055 | 받은 보상 | Rewards | 獲得報酬 |
| 1056 | 행운 룰렛(출시 ~ 12/31): 전투 5판마다 1회<br>크리스마스 출석(12/10~12/31): 매일 루비 100~500 | Lucky Roulette (launch ~ 12/31): 1 spin every 5 battles<br>Christmas Check-in (12/10~12/31): 100~500 Rubies daily | ラッキールーレット（リリース〜12/31）：バトル5回ごとに1回<br>クリスマスログインボーナス（12/10〜12/31）：毎日ルビー100〜500 |

**화면: 패스**

| # | 한국어 | English | 日本語 |
|---|---|---|---|
| 1057 | 시즌 없음 · 한 번 사면 계속 · 30레벨까지 | No season · Buy once, keep forever · Up to Lv.30 | シーズンなし・一度買えばずっと有効・30レベルまで |
| 1058 | {0} 패스가 열렸어요 | {0} Pass unlocked | {0}パスが解放されました |
| 1059 | 시즌 종료까지 {0}일 {1}시간 | Season ends in {0}d {1}h | シーズン終了まで{0}日{1}時間 |
| 1060 | 다음 보상까지 | Next reward | 次の報酬まで |
| 1061 | 다음 보상까지<br>{0}P | Next reward<br>{0}P | 次の報酬まで<br>{0}P |
| 1062 | 다음 보상까지 {0}P | Next reward {0}P | 次の報酬まで{0}P |
| 1063 | 모두 달성! | All Complete! | すべて達成！ |
| 1064 | 무료 패스 | Free Pass | 無料パス |
| 1065 | 받을 보상 없음 | No Rewards | 受け取れる報酬なし |
| 1066 | 받을 보상이 없어요 | No rewards to claim | 受け取れる報酬がありません |
| 1067 | 받음 ✔ | Claimed ✔ | 受け取り済み ✔ |
| 1068 | 패스 Lv.{0} 보상 | Pass Lv.{0} Reward | パスLv.{0}報酬 |
| 1069 | 패스 Lv.{0}에 열려요 | Unlocks at Pass Lv.{0} | パスLv.{0}で解放 |
| 1070 | 패스 보상 | Pass Rewards | パス報酬 |
| 1071 | 프리미엄 | Premium | プレミアム |
| 1072 | 프리미엄 패스 | Premium Pass | プレミアムパス |
| 1073 | 현재 Lv. {0} / {1} | Current Lv. {0} / {1} | 現在Lv. {0} / {1} |
| 1074 | 계정 레벨을 올리면 루비가 쏟아져요! | Level up your account and rubies pour in! | アカウントレベルを上げるとルビーがザクザク！ |
| 1075 | 루비 패스 전용 보상 총 {0}루비 | Ruby Pass rewards: {0} rubies in total | ルビーパス限定報酬 合計{0}ルビー |
| 1076 | 시즌 없음 | No season | シーズンなし |
| 1077 | 한 번 사면 계속 | Buy once, keep forever | 一度買えばずっと有効 |
| 1078 | 30레벨까지 | Up to Lv.30 | 30レベルまで |
| 1079 | 전투하면<br>경험치가 올라요 | Battle to<br>gain XP | バトルすると<br>経験値が上がります |
| 1080 | 루비 패스는 계정당 한 번 살 수 있어요 | The Ruby Pass can be bought once per account | ルビーパスはアカウントごとに1回購入できます |
| 1081 | 루비 패스가 열렸어요 | Ruby Pass unlocked! | ルビーパスが解放されました |
| 1082 | 루비 패스 Lv.{0} | Ruby Pass Lv.{0} | ルビーパスLv.{0} |
| 1083 | 루비 패스 보상 | Ruby Pass Rewards | ルビーパス報酬 |
| 1084 | 루비 패스는 계정당 한 번 살 수 있어요<br>{0} | The Ruby Pass can be bought once per account<br>{0} | ルビーパスはアカウントごとに1回購入できます<br>{0} |
| 1085 | 신규 패스 | New Pass | 新ドラゴンパス |
| 1086 | 20레벨까지 하면 {0} 무료 해금 | Reach Lv.20 to unlock {0} for free | レベル20で{0}を無料解放 |
| 1087 | 남은 기간 {0}일 · 신규 드래곤으로 싸우면 포인트 +50% | {0}d left · +50% points when fighting with a new dragon | 残り期間{0}日・新ドラゴンで戦うとポイント+50% |
| 1088 | 기간이 끝났어요 | This pass has ended | 期間が終了しました |
| 1089 | 패스 레벨 {0} / {1} | Pass Level {0} / {1} | パスレベル {0} / {1} |
| 1090 | 전투하면<br>포인트가 올라요 | Battle to<br>earn points | バトルすると<br>ポイントが上がります |
| 1091 | 신규 패스·바하무트 패스는 계정당 한 번, 패스 기간에만 살 수 있어요. 랜덤 보상은 없어요.<br>{0} | The New Pass and Bahamut Pass can each be bought once per account, only during the pass period. No random rewards.<br>{0} | 新ドラゴンパス・バハムートパスはアカウントごとに1回、パス期間中のみ購入できます。ランダム報酬はありません。<br>{0} |
| 1092 | 기간 안에 레벨을 올려 무료 보상을 받으세요. 기간이 끝나면 받지 않은 보상은 사라져요. | Level up during the pass period to claim free rewards. Unclaimed rewards disappear when it ends. | 期間中にレベルを上げて無料報酬を受け取りましょう。期間が終わると未受取の報酬は消えます。 |
| 1093 | 고른 영웅: {0} (변경 불가) | Chosen hero: {0} (can't be changed) | 選んだ英雄：{0}（変更不可） |
| 1094 | 신규 패스로 해금할 영웅을 골라요 | Choose the hero to unlock with the New Pass | 新ドラゴンパスで解放する英雄を選んでください |
| 1095 | 필살기 보기 | View Ultimate | 必殺技を見る |
| 1096 | 이미 고른 영웅은 바꿀 수 없어요 | Your chosen hero can't be changed | 選んだ英雄は変更できません |
| 1097 | {0} 선택 완료 — 이제 바꿀 수 없어요 | {0} chosen — this can't be changed now | {0}を選択しました — 変更できなくなりました |
| 1098 | 위에서 해금할 영웅을 먼저 골라 주세요 | Choose a hero to unlock above first | 上で解放する英雄を先に選んでください |
| 1099 | 패스 레벨 {0}에 열려요 | Unlocks at Pass Level {0} | パスレベル{0}で解放 |
| 1100 | 패스 기간이 끝났어요 | The pass period has ended | パス期間が終了しました |
| 1101 | 고른 영웅 조각 | Chosen Hero Shards | 選んだ英雄のかけら |
| 1102 | 신규 패스 ✔ | New Pass ✔ | 新ドラゴンパス ✔ |
| 1103 | 바하무트 ✔ | Bahamut ✔ | バハムート ✔ |
| 1104 | 전설 확정 해금 | Guaranteed Legendary | レジェンド確定解放 |
| 1105 | {0}% 가치 · 전설 확정 해금 | {0}% Value · Guaranteed Legendary | {0}%お得・レジェンド確定解放 |
| 1106 | 신규 패스<br>{0} | New Pass<br>{0} | 新ドラゴンパス<br>{0} |
| 1107 | 신규 드래곤 패스 Lv.{0} | New Dragon Pass Lv.{0} | 新ドラゴンパス Lv.{0} |
| 1108 | 신규 드래곤 패스 보상 | New Dragon Pass Rewards | 新ドラゴンパス報酬 |
| 1109 | 먼저 해금할 영웅을 골라 주세요 | Choose a hero to unlock first | 先に解放する英雄を選んでください |
| 1110 | 바하무트가 합류했어요! | Bahamut has joined you! | バハムートが仲間になりました！ |
| 1111 | 신규 패스가 열렸어요 | New Pass unlocked | 新ドラゴンパスが解放されました |
| 1112 | 시즌마다 레벨을 올려 무료 패스 보상을 받으세요 | Level up each season to claim free pass rewards | シーズンごとにレベルを上げて無料パス報酬を受け取りましょう |
| 1113 | 계정 레벨을 올려 무료 루비 보상을 받으세요 | Raise your account level to claim free ruby rewards | アカウントレベルを上げて無料ルビー報酬を受け取りましょう |
| 1114 | 토스 앱을 최신 버전으로 업데이트하면 유료 패스를 살 수 있어요 | Update the Toss app to the latest version to buy premium passes | Tossアプリを最新バージョンに更新すると有料パスを購入できます |
| 1115 | 토스 앱을 최신 버전으로 업데이트하면 루비 패스를 살 수 있어요 | Update the Toss app to the latest version to buy the Ruby Pass | Tossアプリを最新バージョンに更新するとルビーパスを購入できます |

**화면: 스킨**

| # | 한국어 | English | 日本語 |
|---|---|---|---|
| 1116 | 열쇠 {0}개, 받지 못한 칸은 초기화 때 사라져요 | {0} keys. Unclaimed slots vanish at reset | 鍵{0}個、受け取っていないマスはリセット時に消えます |
| 1117 | 다음 1번 확률, 지금 판 기준 | Odds of the next spin on this board | 次の1回の確率（現在のラウンド基準） |
| 1118 | 열쇠 1개로 1번 돌려요 | 1 key gives 1 spin | 鍵1個で1回まわせます |
| 1119 | 뽑힌 칸은 다시 나오지 않고, 남은 칸끼리 확률을 다시 나눠요 | A won slot never repeats; odds are re-split among the rest | 当たったマスは二度と出ず、残りのマスで確率を分け直します |
| 1120 | 열쇠 9개면 이 판의 9칸을 모두 받아요 | 9 keys win all 9 slots | 鍵が9個あれば、このラウンドの9マスをすべて受け取れます |
| 1121 | 매주 월요일 0시 한국 시간에 새 판이 와요 | A new board arrives every Monday 00:00 KST | 毎週月曜0時（韓国時間）に新ラウンドが始まります |
| 1122 | 남은 열쇠는 그대로, 받지 못한 칸은 사라져요 | Keys stay; unclaimed slots vanish | 残った鍵はそのまま、受け取っていないマスは消えます |
| 1123 | 가진 스킨이 판에 오면 그 칸은 루비 {0}개로 바뀌어요 | A skin you own becomes {0} rubies | 持っているスキンがラウンドに出ると、そのマスはルビー{0}個に変わります |
| 1124 | 영웅 정수는 영웅 드래곤 중 하나가 같은 확률로 나와요 | Epic essence picks one epic dragon at equal odds | エピックエッセンスは、エピックドラゴンのうち1体が同じ確率で出ます |
| 1125 | 그 드래곤이 없으면 해금, 있으면 조각이에요 | Unlocks it, or gives shards if owned | そのドラゴンがいなければ解放、いればかけらになります |
| 1126 | 추첨과 열쇠 수는 서버가 정해서 앱 저장을 되돌려도 같아요 | Draws and keys are kept on the server | 抽選と鍵の数はサーバーが決めるため、アプリのデータを戻しても変わりません |
| 1127 | 스킨은 꾸미기 전용이에요. 능력치는 없어요 | Skins are cosmetic only, with no stats | スキンは見た目専用です。能力値はありません |
| 1128 | 1회 뽑기 | Spin x1 | 1回まわす |
| 1129 | [개발용] 열쇠 +1 | [Dev] Key +1 | [開発用] 鍵 +1 |
| 1130 | {0} ({1} × {2}칸) | {0} ({1} × {2} slots) | {0}（{1} × {2}マス） |
| 1131 | 스킨 열쇠 | Skin Key | スキンの鍵 |
| 1132 | 열쇠가 없어요. 열쇠를 사면 돌릴 수 있어요 | No keys. Buy a key to spin | 鍵がありません。鍵を購入すると回せます |
| 1133 | 다음 주 새 판 | New Board Next Week | 来週新ラウンド |
| 1134 | 대표 망토 | Featured Cape | 注目のマント |
| 1135 | 루비 {0}(보유 스킨) | {0} Rubies (owned skin) | ルビー {0}（所持スキン） |
| 1136 | 루비(보유 스킨) | Rubies (Owned Skin) | ルビー（所持スキン） |
| 1137 | 룰렛 보상 | Roulette Reward | ルーレット報酬 |
| 1138 | 룰렛 서버 상태 확인 실패 | Couldn't check roulette server status | ルーレットサーバーの状態確認に失敗しました |
| 1139 | 룰렛 지급 확인 알림 실패(다음에 다시) | Roulette delivery confirmation failed (will retry) | ルーレットの受け取り確認通知に失敗しました（次回再試行） |
| 1140 | 룰렛 추첨 실패 | Roulette draw failed | ルーレットの抽選に失敗しました |
| 1141 | 보유 → 루비 | Owned → Rubies | 所持 → ルビー |
| 1142 | 서버에 연결하지 못했어요 — 열쇠는 쓰지 않았어요 | Couldn't reach the server — no Key was used | サーバーに接続できませんでした — 鍵は使用されていません |
| 1143 | 스킨 룰렛 확률 | Skin Roulette Odds | スキンルーレットの確率 |
| 1144 | 스킨 열쇠 {0} | Skin Key {0} | スキンの鍵 {0} |
| 1145 | 스킨 획득! | Skin Acquired! | スキン獲得！ |
| 1146 | 열쇠 1개 | 1 Key | 鍵1個 |
| 1147 | 이번 판을 다 받았어요 | All Claimed This Board | このラウンドはすべて受け取りました |
| 1148 | 이번 판은 모두 받았어요 | You've claimed everything on this board | このラウンドはすべて受け取りました |
| 1149 | 장비 개봉권 | Gear Chest Ticket | 装備開封券 |
| 1150 | 장비 개봉권 {0} | Gear Ticket {0} | 装備開封券 {0} |
| 1151 | 지급 확인 알림 실패(다음에 다시) | Delivery confirmation failed (will retry) | 付与確認の通知に失敗（次回に再試行） |
| 1152 | 지난 룰렛 보상을 받았어요 | Received last roulette's rewards | 前回のルーレット報酬を受け取りました |
| 1153 | 새 판까지 {0} | New board in {0} | 新ラウンドまで{0} |
| 1154 | 영웅 랜덤 정수 | Random Epic Essence | エピックランダムエッセンス |

**화면: 던전**

| # | 한국어 | English | 日本語 |
|---|---|---|---|
| 1155 | 레벨업 던전 | Level-Up Dungeon | レベルアップダンジョン |
| 1156 | 용의 하늘길 | Dragon Skyway | 竜の空路 |
| 1157 | 룬 던전 | Rune Dungeon | ルーンダンジョン |
| 1158 | 매일 자정·매주 월요일 0시(한국 시간) 초기화<br>다음 초기화까지 {0} · 주간 {1} | Resets daily at midnight and Mondays 00:00 (KST)<br>Next reset in {0} · Weekly {1} | 毎日0時・毎週月曜0時（韓国時間）にリセット<br>次のリセットまで {0}・週間 {1} |
| 1159 | {0}/{1}단계 열림{2} | Tiers open: {0}/{1}{2} | {0}/{1}段階 解放{2} |
| 1160 | 새로 열림 | NEW | NEW |
| 1161 | 오늘 횟수를 모두 썼어요 | No runs left today | 本日の回数をすべて使いました |
| 1162 | 이번 주 횟수를 모두 썼어요 | No runs left this week | 今週の回数をすべて使いました |
| 1163 | 들어갈 수 없어요 | You can't enter right now | 入場できません |
| 1164 | 대장간 담금질 연습 | Forge Tempering Practice | 鍛冶場の焼き入れ 練習 |
| 1165 | 초록 칸 위치가 두드릴 때마다 바뀌어요 | The green zone moves after every strike | 叩くたびに緑のゾーンの位置が変わります |
| 1166 | 초록 칸은 가운데에 있어요 | The green zone stays in the middle | 緑のゾーンは中央にあります |
| 1167 | 연습 판은 보상이 없어요 | Practice runs give no rewards | 練習では報酬はありません |
| 1168 | {0} 1개 확정 · 영웅 {1}% · 전설 {2}%<br>C 등급·실패면 일반 1개 | 1 guaranteed {0} · Epic {1}% · Legendary {2}%<br>Rank C or fail: 1 Common | {0}1個確定・エピック {1}%・レジェンド {2}%<br>Cランク・失敗ならコモン1個 |
| 1169 | 연습 시작 | Start Practice | 練習開始 |
| 1170 | {0}이 숨어 있어요!<br>덮개를 섞는 걸 잘 보고 룬이 든 덮개를 눌러요<br>맞히면 조각 +{1} · 틀리면 끝(맞힌 만큼 받아요)<br>{2}라운드 · 갈수록 빨라져요 | {0} is hidden!<br>Watch the cups shuffle, then tap the one hiding the rune<br>Correct: +{1} shards · Wrong: run ends (keep what you found)<br>{2} rounds · Gets faster each round | {0}が隠れています！<br>カップのシャッフルをよく見て、ルーンが入ったカップをタップしましょう<br>的中でかけら +{1}・はずれで終了（当てた分は獲得）<br>{2}ラウンド・だんだん速くなります |
| 1171 | 이번 판의 룬: {0} | This run's rune: {0} | 今回のルーン：{0} |
| 1172 | {0}/{1}라운드 · 맞힘 {2} · 조각 +{3} | Round {0}/{1} · Found {2} · Shards +{3} | {0}/{1}ラウンド・的中 {2}・かけら +{3} |
| 1173 | {0}을 넣어요 | Hiding {0} | {0}を入れます |
| 1174 | 잘 보세요! | Watch closely! | よく見てください！ |
| 1175 | 룬이 든 덮개를 눌러요 | Tap the cup with the rune | ルーンが入ったカップをタップ |
| 1176 | 맞혔어요! 조각 +{0} | Found it! Shards +{0} | 的中！かけら +{0} |
| 1177 | 꽝! 여기 있었어요 | Miss! It was here | はずれ！ここにありました |
| 1178 | {0}번 맞혔어요 ({1}번 중) | Found {0} times (out of {1}) | {0}回的中（{1}回中） |
| 1179 | 화면 왼쪽·오른쪽을 눌러 길을 바꿔요<br>카드 구슬을 줍고 바위와 번개를 피하세요<br>{0}초 · 하트 {1}개 · 구슬 {2}개 이상이면 S | Tap left or right to switch lanes<br>Grab card orbs, dodge rocks and lightning<br>{0}s · {1} hearts · {2}+ orbs for S | 画面の左・右をタップしてレーンを変えます<br>カードオーブを拾い、岩と雷を避けましょう<br>{0}秒・ハート{1}個・オーブ{2}個以上でS |
| 1180 | 화면을 누르면 바로 시작 | Tap to start now | タップですぐスタート |
| 1181 | 연습 판이에요 | This is a practice run | 練習プレイです |
| 1182 | 포기하면 이번 판은 실패로 끝나요<br>(행동력·횟수는 돌아오지 않아요) | Giving up ends this run as a fail<br>(Energy and runs are not refunded) | リタイアするとこのプレイは失敗になります<br>（スタミナ・回数は戻りません） |
| 1183 | 포기했어요 | You gave up | リタイアしました |
| 1184 | 연습 끝! | Practice over! | 練習終了！ |
| 1185 | 연습 판은 보상이 없어요<br>이제 행동력으로 도전해 보세요! | Practice runs give no rewards<br>Now try it for real with Energy! | 練習では報酬はありません<br>次はスタミナを使って挑戦してみましょう！ |
| 1186 | 이미 정산된 판이에요 | This run was already settled | すでに精算済みのプレイです |
| 1187 | 카드 구슬 {0}개{1} | Card orbs: {0}{1} | カードオーブ {0}個{1} |
| 1188 |  · 하트를 모두 잃어 한 등급 아래 |  · Lost all hearts: one rank lower | ・ハートをすべて失い1ランクダウン |
| 1189 | {0} Lv.40 — 골드 +{1} | {0} Lv.40 — Gold +{1} | {0} Lv.40 — ゴールド +{1} |
| 1190 | {0} — 골드 +{1} | {0} — Gold +{1} | {0} — ゴールド +{1} |
| 1191 | 업적 「{0}」 루비 +{1} | Achievement "{0}" Rubies +{1} | 実績「{0}」ルビー +{1} |
| 1192 | 출격: {0} | Deployed: {0} | 出撃：{0} |
| 1193 | 연습 · 무료 1회 | Practice · 1 free | 練習・無料1回 |

**화면: 공통 화면 부품**

| # | 한국어 | English | 日本語 |
|---|---|---|---|
| 1194 | 경험치 획득 | XP Gain | 経験値獲得 |
| 1195 | 공격 간격 | Attack Interval | 攻撃間隔 |
| 1196 | 그림자 늑대 | Shadow Wolf | 影狼 |
| 1197 | 독액탄 | Venom Bolt | 毒液弾 |
| 1198 | 둔화 세기 | Slow Strength | スローの強さ |
| 1199 | 물탄 | Water Bolt | 水弾 |

### 파트 7/16

**화면: 공통 화면 부품**

| # | 한국어 | English | 日本語 |
|---|---|---|---|
| 1200 | 바위탄 | Boulder Shot | 岩弾 |
| 1201 | 반사 광탄 | Ricochet Light Bolt | 反射光弾 |
| 1202 | 번개탄 | Lightning Bolt | 雷弾 |
| 1203 | 분광 빛살 | Prism Ray | 分光の光線 |
| 1204 | 빛탄 | Light Bolt | 光弾 |
| 1205 | 스킨 룰렛 열쇠 | Skin Roulette Key | スキンルーレットの鍵 |
| 1206 | 시곗바늘 화살 | Clock-Hand Arrow | 時計針の矢 |
| 1207 | 암흑탄 | Dark Bolt | 暗黒弾 |
| 1208 | 어려움 {0}단계 최초 클리어{1} | Hard Stage {0} First Clear{1} | ハード ステージ{0} 初クリア{1} |
| 1209 | 얼음의 심장 | Heart of Ice | 氷の心臓 |
| 1210 | 얼음탄 | Ice Bolt | 氷弾 |
| 1211 | 용의 눈 | Dragon's Eye | 竜の眼 |
| 1212 | 월광송곳니 | Moonfang | 月光の牙 |
| 1213 | 이동속도 | Move Speed | 移動速度 |
| 1214 | 중력 구슬 | Gravity Orb | 重力のオーブ |
| 1215 | 진홍 낫 | Crimson Scythe | 真紅の鎌 |
| 1216 | 철갑 멧돼지 | Ironclad Boar | 鉄甲猪 |
| 1217 | 철갑어미 | Ironclad Matriarch | 鉄甲の母 |
| 1218 | 플랫폼 초기화 일부 실패 | Some platform setup failed | プラットフォーム初期化の一部に失敗 |
| 1219 | 행동력 충전 선물 | Energy Refill Gift | スタミナ回復ギフト |
| 1220 | 혈기 | Bloodlust | 血気 |
| 1221 | 회색갈기 우두머리 | Greymane Alpha | 灰色たてがみの首領 |
| 1222 | 흡수 강화 | Pickup Boost | 吸収強化 |
| 1223 | 매우 어려움 {0}단계 최초 클리어{1} | Nightmare Stage {0} First Clear{1} | ナイトメア ステージ{0} 初回クリア{1} |
| 1224 | 나뭇가지 탄 | Branch Shot | 枝の弾 |
| 1225 | 수정 창 | Crystal Lance | 水晶の槍 |
| 1226 | 석화 | Petrify | 石化 |
| 1227 | 제어 | Control | 制御 |
| 1228 | 석화 {0} | Petrify {0} | 石化{0} |
| 1229 | 곡사 포병 | Mortar Gunner | 曲射砲兵 |
| 1230 | 태엽 병정 | Wind-up Soldier | ぜんまい兵隊 |
| 1231 | 사슬 망령 | Chain Wraith | 鎖の亡霊 |
| 1232 | 토스 앱을 최신 버전으로 업데이트하면 살 수 있어요 | Update the Toss app to the latest version to buy this | Tossアプリを最新バージョンに更新すると購入できます |
| 1233 | 다시 연결하고 있어요 | Reconnecting | 再接続しています |
| 1234 | 다시 연결하기 | Reconnect | 再接続する |
| 1235 | 연결이 안 됐어요 | Couldn't connect | 接続できませんでした |

**화면: 계정·저장·결제 안내**

| # | 한국어 | English | 日本語 |
|---|---|---|---|
| 1236 | 오늘 무료 횟수를 모두 썼어요 | You've used all free claims today | 本日の無料回数をすべて使いました |
| 1237 | 클라우드 저장됨 | Cloud saved | クラウドに保存済み |
| 1238 | {0}분 전 | {0} min ago | {0}分前 |
| 1239 |  특별 보상 |  Bonus Reward |  特別報酬 |
| 1240 | Apple 계정 전환 실패 | Apple account switch failed | Appleアカウントの切り替えに失敗しました |
| 1241 | Apple 연결 실패 | Apple link failed | Apple連携に失敗しました |
| 1242 | {0} Lv.40 — 카드 대신 | {0} Lv.40 — instead of Cards | {0} Lv.40 — カードの代わりに |
| 1243 | 기간이 지난 선물이에요 | This gift has expired | 期限切れのプレゼントです |
| 1244 | 누적 {0}회 보상: {1} + {2} 정수 | {0}-spin reward: {1} + {2} Essence | 累計{0}回報酬：{1}＋{2}エッセンス |
| 1245 | 누적 {0}회 보상: {1} | {0}-spin reward: {1} | 累計{0}回報酬：{1} |
| 1246 | 영웅 드래곤 하나, 없으면 해금 있으면 조각 | One Epic dragon, unlocks if new, Shards if owned | エピックドラゴン1体、未所持なら解放、所持済みならかけら |
| 1247 | 대지의 의지 | Will of the Earth | 大地の意志 |
| 1248 | 드래곤 3종 보유 | Own 3 dragons | ドラゴンを3種所持 |
| 1249 | 마력 증폭 | Arcane Amplify | 魔力増幅 |
| 1250 | 미지급 확인 실패(다음 실행 때 다시) | Pending delivery check failed (will retry next launch) | 未受け取りの確認に失敗しました（次回起動時に再試行） |
| 1251 | 반복 클리어 | Repeat Clear | 繰り返しクリア |
| 1252 | 선물을 찾을 수 없어요 | Gift not found | プレゼントが見つかりません |
| 1253 | 선택 반영 실패 | Couldn't apply choice | 選択の反映に失敗 |
| 1254 | 스킬 피해 | Skill Damage | スキルダメージ |
| 1255 | 오프라인 · 연결되면 저장해요 | Offline · Will save when connected | オフライン・接続されたら保存します |
| 1256 | 이 기기에만 저장 중 | Saving on this device only | この端末にのみ保存中 |
| 1257 | 이미 가지고 있어요 | Already owned | すでに所持しています |
| 1258 | 이미 받은 선물이에요 | Gift already claimed | 受け取り済みのプレゼントです |
| 1259 | 이번 기간에 살 수 있는 횟수를 모두 샀어요 | You've reached the purchase limit for this period | この期間の購入回数上限に達しました |
| 1260 | 저장 기록을 골라 주세요 | Choose a save | 保存データを選んでください |
| 1261 | 클라우드 연결 실패 | Cloud connection failed | クラウド接続失敗 |
| 1262 | 클라우드 연결 중… | Connecting to cloud… | クラウドに接続中… |
| 1263 | 클라우드 저장 대기 중 | Cloud save pending | クラウド保存待機中 |
| 1264 | 클라우드 저장 실패 | Cloud save failed | クラウド保存失敗 |
| 1265 | 클라우드 저장 실패 · 이 기기에는 저장했어요 | Cloud save failed · Saved on this device | クラウド保存失敗・この端末には保存しました |
| 1266 | 클라우드 저장 켜짐 | Cloud save on | クラウド保存オン |
| 1267 | 클라우드 저장됨 · {0} | Cloud saved · {0} | クラウド保存済み・{0} |
| 1268 | 특별 보상 | Bonus Reward | 特別報酬 |
| 1269 | {0} 클리어 축하 선물 | {0} clear gift | {0}クリアお祝いギフト |
| 1270 | 룬 상자 10회권 → 선물함 | 10 Rune Chest Tickets → Mailbox | ルーン宝箱10回券 → プレゼントボックス |
| 1271 | 판매 기간이 아니에요 | Not available right now | 販売期間外です |
| 1272 | 그림자 사슬 | Shadow Tether | 影の鎖 |
| 1273 | 석화의 눈길 | Petrifying Gaze | 石化の眼差し |
| 1274 | 용의 이빨 | Dragon Fang | 竜の牙 |
| 1275 | 떠도는 회오리 | Roaming Cyclone | 漂う竜巻 |
| 1276 | 도탄 구슬 | Ricochet Orb | 跳弾のオーブ |
| 1277 | 새끼 용 | Wyrmling | 子竜 |
| 1278 | 대지 균열 | Fault Line | 大地の亀裂 |
| 1279 | 역류 파동 | Reverse Wave | 逆流の波動 |
| 1280 | 역린 | Reverse Scale | 逆鱗 |
| 1281 | 무한 반사 | Endless Ricochet | 無限反射 |
| 1282 | 폭풍 군단 | Storm Legion | 嵐の軍団 |
| 1283 | 초당 피해 | DPS | 毎秒ダメージ |
| 1284 | 초당 피해 {0} | DPS {0} | 毎秒ダメージ {0} |
| 1285 | 새끼 | Wyrmlings | 子竜 |
| 1286 | 처형 | Execute | 処刑 |
| 1287 | 도탄 | Ricochet | 跳弾 |
| 1288 | 반지름 {0}, 초당 {1} | Radius {0}, {1}/s | 半径{0}、毎秒{1} |
| 1289 | 새끼 {0}마리 | {0} wyrmlings | 子竜{0}体 |
| 1290 | 이 기능을 쓰려면 토스 앱을 최신 버전으로 업데이트해 주세요 | Please update the Toss app to the latest version to use this | この機能を使うにはTossアプリを最新バージョンに更新してください |
| 1291 | 추천 코드 보상 | Promo code reward | 招待コード報酬 |
| 1292 | 폭풍 해협 | Storm Strait | 嵐の海峡 |
| 1293 | 신기루 사막 | Mirage Desert | 蜃気楼の砂漠 |
| 1294 | 균열의 핵 | Rift Core | 亀裂の核 |
| 1295 | 쉬움 20단계를 깨면 열려요 | Clear Easy Stage 20 to unlock | イージー ステージ20をクリアすると解放 |
| 1296 | 어려움 20단계를 깨면 열려요 | Clear Hard Stage 20 to unlock | ハード ステージ20をクリアすると解放 |
| 1297 | 매우 어려움 10단계를 깨면 열려요 | Clear Very Hard Stage 10 to unlock | ナイトメア ステージ10をクリアすると解放 |
| 1298 | 크리스마스 출석 보정 | Christmas Check-in Make-up | クリスマスログインボーナス補填 |
| 1299 | iOS 출시 전 지난 날 보상 ({0}일) | Rewards for days before the iOS launch ({0} days) | iOSリリース前の日の報酬（{0}日分） |
| 1300 | 토스 다시 연결 실패 | Toss reconnect failed | Toss再接続失敗 |
| 1301 | 연결이 안 됐어요. 다시 연결하고 있어요 | Couldn't connect. Reconnecting now | 接続できませんでした。再接続しています |
| 1302 | 토스 로그인 보상 실패 | Toss login reward failed | Tossログイン報酬失敗 |
| 1303 | 토스 로그인 창 실패·취소 | Toss login window failed or cancelled | Tossログイン画面 失敗・キャンセル |
| 1304 | 토스 로그인 첫 보상 | First Toss login reward | Toss初回ログイン報酬 |

**화면: 게임 데이터: 결제 상품**

| # | 한국어 | English | 日本語 |
|---|---|---|---|
| 1305 | 드래곤 패스 로열 | Dragon Pass Royal | ドラゴンパス ロイヤル |
| 1306 | 드래곤 패스 프리미엄 | Dragon Pass Premium | ドラゴンパス プレミアム |
| 1307 | 스킨 룰렛 열쇠 두 번째 | Skin Roulette Key (2nd this week) | スキンルーレットの鍵（2回目） |

**화면: 게임 데이터: 경제·상품·미션·업적**

| # | 한국어 | English | 日本語 |
|---|---|---|---|
| 1308 | 골드 +20 | Gold +20 | ゴールド+20 |
| 1309 | 30초 넘게 전투 1번 하기 | Fight 1 battle for 30s or more | 30秒以上の戦闘を1回行う |
| 1310 | 룬 조각 15종 | Rune Shards, 15 kinds | ルーンのかけら15種 |
| 1311 | 발톱 장식, 비늘 갑주, 목걸이, 반지 | Claw charms, scale armor, necklaces, rings | 爪飾り、鱗の鎧、<br>ネックレス、指輪 |
| 1312 | 쉬움 21~30단계 천공 균열 지대 정복 | Conquer the Sky Rift, Easy stages 21~30 | イージー ステージ21〜30 天空の亀裂地帯を制覇 |
| 1313 | 쉬움 31~35단계 태엽 성채 정복 | Conquer the Clockwork Citadel, Easy stages 31~35 | イージー ステージ31〜35 ぜんまい城塞を制覇 |
| 1314 | 연구소, 드래곤, 룬, 장비 중 아무거나 1번 강화 | Upgrade once: Lab, Dragon, Rune or Gear | 研究所、ドラゴン、ルーン、装備のいずれかを1回強化 |
| 1315 | 정수, 조각, 스킬 카드 | Essence, Shards, Skill Cards | エッセンス、かけら、スキルカード |
| 1316 | 레드 조각 | Red Shards | レッドのかけら |
| 1317 | 룬 성장 패키지 | Rune Growth Pack | ルーン成長パッケージ |
| 1318 | 마수 누적 1,000마리 처치 | Defeat 1,000 beasts in total | 魔獣を累計1,000体討伐 |
| 1319 | 마수 누적 10,000마리 처치 | Defeat 10,000 beasts in total | 魔獣を累計10,000体討伐 |
| 1320 | 몬스터 300마리 처치 | Defeat 300 monsters | モンスターを300体討伐 |
| 1321 | 스테이지 10회 클리어 | Clear 10 stages | ステージを10回クリア |
| 1322 | 스테이지 1회 클리어 | Clear 1 stage | ステージを1回クリア |
| 1323 | 스테이지 클리어 | Stage Clear | ステージクリア |
| 1324 | 엘리트 15마리 처치 | Defeat 15 Elites | エリートを15体撃破 |
| 1325 | 엘리트 3마리 처치 | Defeat 3 Elites | エリートを3体撃破 |
| 1326 | 엘리트 첫 처치 | First Elite Kill | エリート初撃破 |
| 1327 | 월간 소환 상자 | Monthly Summon Chest | マンスリー召喚宝箱 |
| 1328 | 월간 자원 상자 | Monthly Resource Chest | マンスリー資源宝箱 |
| 1329 | 일일 루비 꾸러미 | Daily Ruby Bundle | デイリールビーパック |
| 1330 | 일일 미션 20일 완료 | Complete Daily Missions on 20 days | デイリーミッションを20日達成 |
| 1331 | 일일 소환 꾸러미 | Daily Summon Bundle | デイリー召喚パック |
| 1332 | 장비 강화 패키지 | Gear Upgrade Pack | 装備強化パッケージ |
| 1333 | 전투 골드 | Battle Gold | 戦闘ゴールド |
| 1334 | 주간 성장 꾸러미 | Weekly Growth Bundle | ウィークリー成長パック |
| 1335 | 주간 소환 꾸러미 | Weekly Summon Bundle | ウィークリー召喚パック |
| 1336 | 첫 출격: 30초 이상 전투 | First Deploy: fight for 30s or more | 初出撃：30秒以上戦闘 |
| 1337 | 던전 10회 입장 | Enter dungeons 10 times | ダンジョンに10回入場 |
| 1338 | 쉬움 36~40단계 봉인의 심연 정복 | Conquer the Sealed Abyss, Easy stages 36~40 | イージー ステージ36〜40 封印の深淵を征服 |
| 1339 | 쉬움 40단계 클리어 1부 완결 | Clear Easy stage 40, Part 1 complete | イージー ステージ40クリア 第1部完結 |

**화면: 게임 데이터: 공격 모양**

| # | 한국어 | English | 日本語 |
|---|---|---|---|
| 1340 | 가시덩굴 길 | Thornvine Path | イバラの道 |
| 1341 | 검은 왕좌의 길 | Road to the Black Throne | 黒き玉座への道 |
| 1342 | 고목의 심장 | Heart of the Elderwood | 古木の心臓 |
| 1343 | 그림자 성당 | Shadow Cathedral | 影の大聖堂 |
| 1344 | 눈보라 고원 | Blizzard Highlands | 吹雪の高原 |
| 1345 | 망자의 거리 | Street of the Dead | 亡者の街 |
| 1346 | 버려진 사냥터 | Abandoned Hunting Grounds | 捨てられた狩り場 |
| 1347 | 별의 회랑 | Starlit Corridor | 星の回廊 |
| 1348 | 봉인의 중심 | Heart of the Seal | 封印の中心 |
| 1349 | 불멸의 성벽 | Undying Rampart | 不滅の城壁 |
| 1350 | 불타는 관문 | Burning Gate | 燃える関門 |
| 1351 | 붉은 병영 | Crimson Barracks | 紅の兵営 |
| 1352 | 수정 동굴 | Crystal Cavern | 水晶の洞窟 |
| 1353 | 얼어붙은 계곡 | Frozen Valley | 凍てつく渓谷 |
| 1354 | 영원의 빙궁 | Eternal Ice Palace | 永遠の氷宮 |
| 1355 | 용암 제련소 | Lava Smeltery | 溶岩の精錬所 |
| 1356 | 용의 제단 | Dragon Altar | 竜の祭壇 |
| 1357 | 저주받은 왕궁 | Cursed Palace | 呪われた王宮 |
| 1358 | 황금빛 폐허 | Golden Ruins | 黄金の廃墟 |

**화면: 게임 데이터: 기본 공격**

| # | 한국어 | English | 日本語 |
|---|---|---|---|
| 1359 | 2발 동시 발사(각 75%), 서로 다른 적 우선 | 2 shots at once (75% each), prefers different enemies | 2発同時発射（各75%）、別々の敵を優先 |
| 1360 | 3발 동시 발사(각 65%) | 3 shots at once (65% each) | 3発同時発射（各65%） |
| 1361 | 가장 가까운 적에게 추적 화염탄 1발 | 1 homing firebolt at the nearest enemy | 最も近い敵に追尾火炎弾1発 |
| 1362 | 기본공격 피해 +20% | Basic Attack damage +20% | 通常攻撃ダメージ+20% |
| 1363 | 발사 간격 −15% (1.02초) | Fire interval −15% (1.02s) | 発射間隔 −15%（1.02秒） |
| 1364 | 부여 | Applies | 付与 |
| 1365 | 진화 — 지옥 화염탄: 5번째 발사마다 반경 2.2m 폭발(160%) | Evolution — Hellfire Bolt: every 5th shot explodes in a 2.2m radius (160%) | 進化 — 地獄の火炎弾：5発目ごとに半径2.2mの爆発（160%） |
| 1366 | 피해 +20% | Damage +20% | ダメージ+20% |
| 1367 | 한 발 피해 | Shot Damage | 1発のダメージ |
| 1368 | 화상 부여: 초당 공격력 20%, 3초, 최대 3중첩 | Inflicts Burn: 20% ATK per second, 3s, stacks up to 3 | 火傷付与：毎秒攻撃力の20%、3秒、最大3スタック |

**화면: 게임 데이터: 기본 능력치**

| # | 한국어 | English | 日本語 |
|---|---|---|---|
| 1369 | 별의 마력 | Star Power | 星の魔力 |
| 1370 | 액티브 스킬 피해 | Active Skill Damage | アクティブスキルダメージ |
| 1371 | 용의 비늘 | Dragon's Scales | 竜の鱗 |
| 1372 | 이동 속도 | Move Speed | 移動速度 |
| 1373 | 치명타 확률 | Crit Chance | クリティカル率 |
| 1374 | 탐욕의 보석 | Greedy Gem | 強欲の宝石 |

**화면: 게임 데이터: 단계·적(2부)**

| # | 한국어 | English | 日本語 |
|---|---|---|---|
| 1375 | 소금 집게게 | Salt Pincer Crab | 塩ばさみガニ |
| 1376 | 떠돌이 해파리 | Drifting Jellyfish | 漂うクラゲ |
| 1377 | 작살 망령 해적 | Harpoon Wraith Pirate | 銛の亡霊海賊 |
| 1378 | 바위집게 | Rock Claw | 岩ばさみ |
| 1379 | 바다안개 마녀 | Sea-Mist Witch | 海霧の魔女 |
| 1380 | 닻의 선장 바르도르 | Anchor Captain Bardor | 錨の船長 バルドル |
| 1381 | 번개 장어 | Volt Eel | 雷ウナギ |
| 1382 | 물보라 정령 | Spray Spirit | しぶきの精霊 |
| 1383 | 따개비 골렘 | Barnacle Golem | フジツボゴーレム |
| 1384 | 해류 기사 | Current Knight | 海流の騎士 |
| 1385 | 소용돌이 무녀 | Vortex Priestess | 渦の巫女 |
| 1386 | 와류 해룡 넬라크 | Maelstrom Wyrm Nelrak | 渦潮の海竜 ネルラク |
| 1387 | 산호 덩어리 | Coral Lump | 珊瑚の塊 |
| 1388 | 가시 복어 | Spine Puffer | 棘フグ |
| 1389 | 등불 아귀 | Lantern Angler | 提灯アンコウ |
| 1390 | 산호 거북 수호자 | Coral Turtle Warden | 珊瑚亀の守護者 |
| 1391 | 진주 세이렌 | Pearl Siren | 真珠のセイレーン |
| 1392 | 산호 여제 마렌시아 | Coral Empress Marencia | 珊瑚の女帝 マレンシア |
| 1393 | 산호 새끼 | Coral Hatchling | 珊瑚の子 |
| 1394 | 피뢰침 병사 | Lightning-Rod Soldier | 避雷針兵 |
| 1395 | 폭풍 갈매기 | Storm Gull | 嵐のカモメ |
| 1396 | 번개 꼬마 정령 | Spark Sprite | 小さな雷の精霊 |
| 1397 | 등대 파수병 | Lighthouse Guard | 灯台の番兵 |
| 1398 | 폭풍새 여왕 | Stormbird Queen | 嵐鳥の女王 |
| 1399 | 폭풍 등대 거인 루멘하르트 | Storm Lighthouse Giant Lumenhart | 嵐の灯台巨人 ルーメンハルト |
| 1400 | 유리 풍뎅이 | Glass Scarab | 硝子のスカラベ |
| 1401 | 모래 잠행자 | Sand Lurker | 砂の潜伏者 |
| 1402 | 모래 투석병 | Sand Slinger | 砂の投石兵 |
| 1403 | 유리 골렘 | Glass Golem | 硝子ゴーレム |
| 1404 | 모래 암살자 | Sand Assassin | 砂の暗殺者 |
| 1405 | 유리 전갈왕 사이르카 | Glass Scorpion King Sairka | 硝子の蠍王 サイルカ |
| 1406 | 신기루 여우 | Mirage Fox | 蜃気楼の狐 |
| 1407 | 양탄자 주술사 | Carpet Shaman | 絨毯の呪術師 |
| 1408 | 모래 도깨비불 | Sand Wisp | 砂の鬼火 |
| 1409 | 짐꾼 골렘 | Porter Golem | 荷運びゴーレム |
| 1410 | 환영 무희 | Illusion Dancer | 幻影の踊り子 |
| 1411 | 시장 경비대장 | Market Captain | 市場の警備隊長 |
| 1412 | 신기루 왕 미라즈 | Mirage King Miraz | 蜃気楼の王 ミラズ |
| 1413 | 신기루 분신 | Mirage Clone | 蜃気楼の分身 |
| 1414 | 태양 사제 | Sun Priest | 太陽の司祭 |
| 1415 | 오벨리스크 보초 | Obelisk Sentry | オベリスクの歩哨 |

### 파트 8/16

**화면: 게임 데이터: 단계·적(2부)**

| # | 한국어 | English | 日本語 |
|---|---|---|---|
| 1416 | 그을린 들개 | Scorched Hound | 焦げた野犬 |
| 1417 | 해시계 집행관 | Sundial Executioner | 日時計の執行官 |
| 1418 | 태양 독수리 | Sun Eagle | 太陽の鷲 |
| 1419 | 해시계 수호자 솔라켄 | Sundial Guardian Solaken | 日時計の守護者 ソラケン |
| 1420 | 풍뎅이 사제 | Scarab Priest | スカラベの司祭 |
| 1421 | 풍뎅이 | Scarab | スカラベ |
| 1422 | 모래 정령 | Sand Spirit | 砂の精霊 |
| 1423 | 왕릉 석상 | Tomb Statue | 王陵の石像 |
| 1424 | 석관 수호상 | Sarcophagus Guardian | 石棺の守護像 |
| 1425 | 모래폭풍 술사 | Sandstorm Caster | 砂嵐の術師 |
| 1426 | 모래폭풍 군주 하샤드 | Sandstorm Lord Hashad | 砂嵐の君主 ハシャド |
| 1427 | 하늘 가오리 | Sky Ray | 空のエイ |
| 1428 | 떠도는 바위 정령 | Drifting Rock Spirit | 漂う岩の精霊 |
| 1429 | 균열 감시자 | Rift Watcher | 亀裂の監視者 |
| 1430 | 구름 고래 | Cloud Whale | 雲クジラ |
| 1431 | 균열 기사 | Rift Knight | 亀裂の騎士 |
| 1432 | 천공 거신 우르반 | Sky Colossus Urban | 天空の巨神 ウルバン |
| 1433 | 균열 새끼 | Rift Spawn | 亀裂の子 |
| 1434 | 꿈 나방 | Dream Moth | 夢の蛾 |
| 1435 | 균열 기사병 | Rift Trooper | 亀裂の騎兵 |
| 1436 | 꿈 파수꾼 | Dream Warden | 夢の番人 |
| 1437 | 균열 사도 | Rift Apostle | 亀裂の使徒 |
| 1438 | 꿈을 삼킨 용 솜니르 | Somnir, the Dream-Eater Dragon | 夢喰いの竜 ソムニル |
| 1439 | 난파선 해안 | Shipwreck Coast | 難破船の海岸 |
| 1440 | 소용돌이 해협 | Whirlpool Strait | 渦潮の海峡 |
| 1441 | 가라앉은 산호 신전 | Sunken Coral Temple | 沈んだ珊瑚の神殿 |
| 1442 | 폭풍의 등대 | Storm Lighthouse | 嵐の灯台 |
| 1443 | 유리 사막 | Glass Desert | 硝子の砂漠 |
| 1444 | 신기루 시장 | Mirage Bazaar | 蜃気楼の市場 |
| 1445 | 해시계 신전 | Sundial Temple | 日時計の神殿 |
| 1446 | 모래폭풍 왕릉 | Sandstorm Tomb | 砂嵐の王墓 |
| 1447 | 뒤집힌 하늘 | Inverted Sky | 逆さまの空 |
| 1448 | 균열의 심장 | Heart of the Rift | 亀裂の心臓 |
| 1449 | 균열이 닫혔다. 꿈을 삼킨 용이 잠들자 하늘이 제자리로 돌아온다. | The rift has closed. As the Dream-Eater sleeps, the sky returns to its place. | 亀裂が閉じた。夢を呑んだ竜が眠りにつき、空は元の場所へと戻っていく。 |
| 1450 | 성채의 심장 | Heart of the Citadel | 城塞の心臓 |
| 1451 | 태엽 쥐 | Clockwork Rat | ぜんまいネズミ |
| 1452 | 톱니 굴렁쇠 | Gear Roller | 歯車の輪転がし |
| 1453 | 놋쇠 경비병 | Brass Guard | 真鍮の警備兵 |
| 1454 | 증기 꼬마 로봇 | Little Steam Bot | 小さな蒸気ロボ |
| 1455 | 용광로 골렘 | Furnace Golem | 溶鉱炉ゴーレム |
| 1456 | 드릴 두더지 | Drill Mole | ドリルモグラ |
| 1457 | 석궁 자동인형 | Crossbow Automaton | 弩のオートマタ |
| 1458 | 시계 박쥐 | Clock Bat | 時計コウモリ |
| 1459 | 추 기사 | Pendulum Knight | 振り子の騎士 |
| 1460 | 시계 술사 | Clock Mage | 時計の術師 |
| 1461 | 증기 망치병 | Steam Hammerer | 蒸気ハンマー兵 |
| 1462 | 톱니 투척수 | Gear Thrower | 歯車投げ |
| 1463 | 보일러 거인 | Boiler Giant | ボイラー巨人 |
| 1464 | 증기 술사 | Steam Mage | 蒸気の術師 |
| 1465 | 병기고 지휘관 | Armory Chief | 兵器庫の指揮官 |
| 1466 | 쌍검 자동인형 | Twin-Blade Automaton | 双剣オートマタ |
| 1467 | 초침 검사 | Second-Hand Swordsman | 秒針の剣士 |
| 1468 | 종지기 | Bell Ringer | 鐘つき |
| 1469 | 톱니 기사 코그란 | Gear Knight Cogran | 歯車の騎士 コグラン |
| 1470 | 용광로 심장 보일락 | Furnace Heart Boilak | 溶鉱炉の心臓 ボイラク |
| 1471 | 병기 감독관 아르마 | Arms Overseer Arma | 兵器監督官 アルマ |
| 1472 | 시계탑 파수꾼 템포릭 | Clocktower Warden Tempolic | 時計塔の番人 テンポリック |
| 1473 | 태엽 거룡 브라스벨 | Clockwork Wyrm Brassbell | ぜんまい巨竜 ブラスベル |
| 1474 | 녹슨 톱니 광장 | Rusted Gear Plaza | 錆びた歯車の広場 |
| 1475 | 증기 용광로 | Steam Furnace | 蒸気の溶鉱炉 |
| 1476 | 태엽 병기고 | Clockwork Armory | ぜんまい兵器庫 |
| 1477 | 시계탑 회랑 | Clocktower Corridor | 時計塔の回廊 |
| 1478 | 성채의 심장이 멈췄다. 그러나 톱니 사이로 더 깊은 곳의 문이 보인다. | The Citadel's heart has stopped. Yet between the gears, a door to somewhere deeper appears. | 城塞の心臓が止まった。しかし歯車の隙間から、さらに深い場所への扉が見える。 |
| 1479 | 무너진 봉인문 | The Broken Seal Gate | 崩れた封印の門 |
| 1480 | 메아리 동굴 | Echo Cavern | こだまの洞窟 |
| 1481 | 흑요석 납골당 | Obsidian Ossuary | 黒曜石の納骨堂 |
| 1482 | 망각의 강 | River of Oblivion | 忘却の川 |
| 1483 | 봉인의 핵 | Core of the Seal | 封印の核 |
| 1484 | 마지막 봉인 | The Last Seal | 最後の封印 |
| 1485 | 흑요석 딱정벌레 | Obsidian Beetle | 黒曜石の甲虫 |
| 1486 | 봉인 도깨비불 | Seal Wisp | 封印の鬼火 |
| 1487 | 메아리 박쥐 | Echo Bat | 残響コウモリ |
| 1488 | 수정 가재 | Shard Crawler | 水晶ザリガニ |
| 1489 | 유령 등불 | Lantern Shade | 幽霊提灯 |
| 1490 | 흑요석 골렘 | Obsidian Golem | 黒曜石ゴーレム |
| 1491 | 저주 두개골 | Skull Caster | 呪いの髑髏 |
| 1492 | 망각 장어 | Lethe Eel | 忘却ウナギ |
| 1493 | 안개 유령 | Mist Ghost | 霧の幽霊 |
| 1494 | 사슬 물레 | Chain Reel | 鎖の糸車 |
| 1495 | 문지기 석상 | Gate Statue | 門番の石像 |
| 1496 | 사슬 사냥꾼 | Chain Hunter | 鎖の狩人 |
| 1497 | 동굴 직조자 | Cave Weaver | 洞窟の織り手 |
| 1498 | 석순 거인 | Stalagmite Brute | 石筍の巨人 |
| 1499 | 납골당 기사 | Crypt Knight | 納骨堂の騎士 |
| 1500 | 뼈 거인 | Bone Giant | 骨の巨人 |
| 1501 | 안개 뱃사공 | Mist Ferryman | 霧の渡し守 |
| 1502 | 잠긴 거인 | Drowned Titan | 沈んだ巨人 |
| 1503 | 사슬 간수장 그림워드 | Grimward, Chain Warden | 鎖の看守長 グリムワード |
| 1504 | 메아리 군주 레조나르 | Resonar, Lord of Echoes | 残響の君主 レゾナール |
| 1505 | 납골당 여왕 베스페라 | Vespera, Ossuary Queen | 納骨堂の女王 ヴェスペラ |
| 1506 | 망각의 큰뱀 오블리비아 | Oblivia, Serpent of Oblivion | 忘却の大蛇 オブリビア |
| 1507 | 봉인의 군주 아비소르 | Abyssor, Lord of the Seal | 封印の君主 アビソル |
| 1508 | 마지막 봉인이 부서졌다 | The last seal has shattered | 最後の封印が砕け散った |
| 1509 | 하늘의 균열도, 태엽 성채도 모두 이 날을 위한 것이었다 | The sky rift and the Clockwork Citadel all led to this day | 空の亀裂も、ぜんまい城塞も、すべてはこの日のためだった |
| 1510 | 드래곤 특공대는 마침내 하늘을 되찾았다 | The Dragon Force has finally reclaimed the sky | ドラゴン遊撃隊はついに空を取り戻した |
| 1511 | 그런데 무너진 심연 너머로 처음 보는 바다가 펼쳐진다 | Yet beyond the fallen abyss, an unknown sea stretches out | しかし崩れた深淵の向こうに、見たことのない海が広がっている |
| 1512 | 2부는 다음 업데이트에서 이어져요 | Part 2 continues in the next update | 第2部は次のアップデートで続きます |

**화면: 게임 데이터: 단계·적·챕터**

| # | 한국어 | English | 日本語 |
|---|---|---|---|
| 1513 | 가시 멧돼지 | Thorn Boar | 棘猪 |
| 1514 | 가시벌레 | Thorn Beetle | 棘虫 |
| 1515 | 가시뿔 트렌트 | Thornhorn Treant | 棘角トレント |
| 1516 | 검은 까마귀 | Black Raven | 黒いカラス |
| 1517 | 고대 대장 | Ancient Captain | 古代の隊長 |
| 1518 | 고대 수호병 | Ancient Guardian | 古代の守備兵 |
| 1519 | 고대 용병 | Ancient Mercenary | 古代の傭兵 |
| 1520 | 고대 용의 성역 | Ancient Dragon Sanctum | 古代竜の聖域 |
| 1521 | 고대 정령 | Ancient Spirit | 古代の精霊 |
| 1522 | 고대 창기사 | Ancient Lancer | 古代の槍騎士 |
| 1523 | 고목 거인 | Elder Giant | 古木の巨人 |
| 1524 | 고목 수호병 | Elderwood Guard | 古木の守備兵 |
| 1525 | 공간 추적자 | Rift Stalker | 空間の追跡者 |
| 1526 | 광전사 대장 | Berserker Captain | 狂戦士隊長 |
| 1527 | 광폭 늑대 | Rabid Wolf | 狂暴狼 |
| 1528 | 그림자 사냥꾼 | Shadow Hunter | 影の狩人 |
| 1529 | 그림자 사제 | Shadow Priest | 影の司祭 |
| 1530 | 그림자 표범 | Shadow Panther | 影豹 |
| 1531 | 기사단 지휘관 | Order Commander | 騎士団指揮官 |
| 1532 | 까마귀 떼 | Crow Swarm | カラスの群れ |
| 1533 | 나무 정령 | Wood Spirit | 木の精霊 |
| 1534 | 눈늑대 | Snow Wolf | 雪狼 |
| 1535 | 눈폭풍 정령 | Snowstorm Spirit | 吹雪の精霊 |
| 1536 | 달그림자 포식자 | Moonshadow Devourer | 月影の捕食者 |
| 1537 | 대장장이 망령 | Wraith Smith | 鍛冶屋の亡霊 |
| 1538 | 덩굴 사냥꾼 | Vine Hunter | 蔓の狩人 |
| 1539 | 덩굴 싹 | Vine Sprout | 蔓の芽 |
| 1540 | 덩굴 정령 | Vine Spirit | 蔓の精霊 |
| 1541 | 마력 거인 | Arcane Giant | 魔力の巨人 |
| 1542 | 마력 골렘 | Arcane Golem | 魔力のゴーレム |
| 1543 | 마력 궁수 | Arcane Archer | 魔力の弓兵 |
| 1544 | 마력 수호병 | Arcane Guard | 魔力の守備兵 |
| 1545 | 마력 정령 | Arcane Spirit | 魔力の精霊 |
| 1546 | 마수왕 베르칸 | Vercan, King of Beasts | 魔獣王 ベルカン |
| 1547 | 망령 기병 | Wraith Cavalry | 亡霊騎兵 |
| 1548 | 망령 기사 | Wraith Knight | 亡霊騎士 |
| 1549 | 망령 병사 | Wraith Soldier | 亡霊兵士 |
| 1550 | 망령 사냥꾼 | Wraith Hunter | 亡霊の狩人 |
| 1551 | 망령 장군 바르간 | Wraith General Bargan | 亡霊将軍 バルガン |
| 1552 | 방패 기사 | Shield Knight | 盾の騎士 |
| 1553 | 백설의 여왕 세리아 | Seria, the Snow Queen | 白雪の女王 セリア |
| 1554 | 별빛 정령 | Starlight Spirit | 星光の精霊 |
| 1555 | 별빛 집행관 | Starlight Executioner | 星光の執行官 |
| 1556 | 별의 감시자 루미엘 | Lumiel, Watcher of Stars | 星の監視者 ルミエル |
| 1557 | 봉인 수호룡 에이르곤 | Eirgon, Seal Guardian Dragon | 封印の守護竜 エイルゴン |
| 1558 | 봉인 수호병 | Seal Guard | 封印の守備兵 |
| 1559 | 봉인의 파수꾼 | Seal Sentinel | 封印の番人 |
| 1560 | 봉인이 흔들리기 시작했다. 아직 잠들어 있는 고대의 용들이 존재한다. | The seal has begun to waver. Ancient dragons still lie sleeping. | 封印が揺らぎ始めた。まだ眠り続ける古代の竜たちが存在する。 |
| 1561 | 불꽃 기사 발테리온 | Valterion, the Flame Knight | 炎の騎士 ヴァルテリオン |
| 1562 | 불꽃 박쥐 | Flame Bat | 炎のコウモリ |
| 1563 | 불타는 요새 | Burning Fortress | 燃える要塞 |
| 1564 | 빙결 마법사 | Frost Mage | 氷結の魔法使い |
| 1565 | 빙결 수호수 아이르 | Air, the Frozen Guardian Beast | 氷結の守護獣 アイル |
| 1566 | 빙궁 수호기사 | Ice Palace Knight | 氷宮の守護騎士 |
| 1567 | 서리 군주 발키르 | Valkir, the Frost Lord | 霜の君主 ヴァルキル |
| 1568 | 서리 마법사 | Rime Mage | 霜の魔法使い |
| 1569 | 서리 망령 | Frost Wraith | 霜の亡霊 |
| 1570 | 서리 분신 | Frost Clone | 霜の分身 |
| 1571 | 설원 맹수 | Snowfield Beast | 雪原の猛獣 |
| 1572 | 설원 사냥꾼 | Snowfield Hunter | 雪原の狩人 |
| 1573 | 설원 정령 | Snowfield Spirit | 雪原の精霊 |
| 1574 | 성벽 파괴자 | Wallbreaker | 城壁破壊者 |
| 1575 | 성역 집행관 | Sanctum Executioner | 聖域の執行官 |
| 1576 | 쇠갑옷 병사 | Ironclad Soldier | 鉄鎧の兵士 |
| 1577 | 수정 거미 | Crystal Spider | 水晶蜘蛛 |
| 1578 | 수정 거미 여왕 | Crystal Spider Queen | 水晶蜘蛛の女王 |
| 1579 | 수정 골렘 카르디온 | Kardion, the Crystal Golem | 水晶ゴーレム カルディオン |
| 1580 | 수정 박쥐 | Crystal Bat | 水晶のコウモリ |
| 1581 | 숲 궁수 | Forest Archer | 森の弓兵 |
| 1582 | 숲의 심장 모르칸 | Morkan, Heart of the Forest | 森の心臓 モルカン |
| 1583 | 썩은 정령 | Rotten Spirit | 腐った精霊 |
| 1584 | 암흑 마도사 | Dark Sorcerer | 暗黒の魔導士 |
| 1585 | 암흑 신도 | Dark Cultist | 暗黒の信徒 |
| 1586 | 암흑 주술왕 | Dark Witch King | 暗黒の呪術王 |
| 1587 | 암흑 집행관 | Dark Executioner | 暗黒の執行官 |
| 1588 | 얼음 거인 | Ice Giant | 氷の巨人 |
| 1589 | 얼음 골렘 | Ice Golem | 氷のゴーレム |
| 1590 | 얼음 기사 | Ice Knight | 氷の騎士 |
| 1591 | 얼음 늑대왕 | Ice Wolf King | 氷狼王 |
| 1592 | 얼음 박쥐 | Ice Bat | 氷のコウモリ |
| 1593 | 얼음 심판관 | Ice Arbiter | 氷の審判官 |
| 1594 | 얼음 창병 | Ice Spearman | 氷の槍兵 |
| 1595 | 영원의 설원 | Eternal Snowfield | 永遠の雪原 |
| 1596 | 영혼 병사 | Soul Soldier | 魂の兵士 |
| 1597 | 영혼 수확자 모르테 | Morte, the Soul Reaper | 魂の収穫者 モルテ |
| 1598 | 영혼 포식자 | Soul Devourer | 魂の捕食者 |
| 1599 | 왕궁 망령 | Palace Wraith | 王宮の亡霊 |
| 1600 | 왕궁 집행관 | Palace Executioner | 王宮の執行官 |
| 1601 | 용광로 거인 그라움 | Graum, the Furnace Giant | 溶鉱炉の巨人 グラウム |
| 1602 | 용암 골렘 | Lava Golem | 溶岩ゴーレム |
| 1603 | 용암 슬라임 | Lava Slime | 溶岩スライム |
| 1604 | 용암 투척병 | Lava Thrower | 溶岩投げ兵 |
| 1605 | 용의 사도 | Dragon Apostle | 竜の使徒 |
| 1606 | 용의 심판자 세르칸 | Serkan, Judge of Dragons | 竜の審判者 セルカン |
| 1607 | 용의 영혼 | Dragon Soul | 竜の魂 |
| 1608 | 저주 골렘 | Cursed Golem | 呪いのゴーレム |
| 1609 | 저주 임프 | Cursed Imp | 呪いのインプ |
| 1610 | 저주받은 사냥꾼 | Cursed Hunter | 呪われた狩人 |
| 1611 | 저주받은 수호병 | Cursed Guard | 呪われた守備兵 |
| 1612 | 저주받은 시민 | Cursed Citizen | 呪われた市民 |
| 1613 | 저주받은 왕국 | Cursed Kingdom | 呪われた王国 |
| 1614 | 저주술사 | Hexcaster | 呪術師 |
| 1615 | 저주왕 아르데온 | Ardeon, the Cursed King | 呪王 アルデオン |
| 1616 | 저주의 사제 | Priest of the Curse | 呪いの司祭 |
| 1617 | 차원 파수꾼 | Dimension Warden | 次元の番人 |
| 1618 | 창병 | Spearman | 槍兵 |
| 1619 | 철갑 거인 | Iron Giant | 鉄甲の巨人 |
| 1620 | 철혈 장군 드라반 | Ironblood General Draban | 鉄血将軍 ドラバン |
| 1621 | 타락한 대사제 노크스 | Nox, the Fallen High Priest | 堕ちた大司祭 ノクス |
| 1622 | 포자 괴물 | Spore Beast | 胞子の怪物 |
| 1623 | 포자 여왕 | Spore Queen | 胞子の女王 |
| 1624 | 포자 진드기 | Spore Mite | 胞子ダニ |
| 1625 | 폭발 임프 | Blast Imp | 爆発インプ |
| 1626 | 폭풍 주술사 | Storm Shaman | 嵐の呪術師 |
| 1627 | 화염 궁수 | Flame Archer | 炎の弓兵 |
| 1628 | 화염 돌격병 | Flame Charger | 炎の突撃兵 |
| 1629 | 화염 마도사 | Flame Sorcerer | 炎の魔導士 |
| 1630 | 화염 임프 | Flame Imp | 炎のインプ |
| 1631 | 화염 제련수 | Flame Forgebeast | 炎の精錬獣 |
| 1632 | 화염 집행관 | Flame Executioner | 炎の執行官 |
| 1633 | 환영 분신 | Phantom Clone | 幻影の分身 |
| 1634 | 황금 갑충 | Golden Beetle | 黄金の甲虫 |
| 1635 | 황금 수호자 아우렌 | Auren, the Golden Guardian | 黄金の守護者 アウレン |
| 1636 | 흑기사 대장 | Black Knight Captain | 黒騎士隊長 |

**화면: 게임 데이터: 던전**

| # | 한국어 | English | 日本語 |
|---|---|---|---|
| 1637 | 하루 3번, 출격 드래곤 카드를 받아요 | 3 times a day, earn cards for your deployed dragon | 1日3回、出撃ドラゴンのカードを獲得できます |
| 1638 | 하루 3번, 고른 부위의 장비를 받아요 | 3 times a day, earn gear for the slot you pick | 1日3回、選んだ部位の装備を獲得できます |
| 1639 | 한 주에 한 번, 룬 조각을 받아요 | Once a week, earn rune shards | 週に1回、ルーンのかけらを獲得できます |
| 1640 | 용의 하늘길 S 등급 | Dragon Skyway S rank | 竜の空路 Sランク |
| 1641 | 대장간 담금질 5단계 S 등급 | Forge Tempering Tier 5 S rank | 鍛冶場の焼き入れ 段階5 Sランク |
| 1642 | 룬 찾기 5번 모두 맞히기 | Rune Hunt: find it all 5 times | ルーン探し 5回すべて的中 |
| 1643 | 카드 획득 | Earn cards | カード獲得 |
| 1644 | 장비 획득 | Earn gear | 装備獲得 |
| 1645 | 룬 조각 획득 | Earn rune shards | ルーンのかけら獲得 |

**화면: 게임 데이터: 드래곤 스킬**

| # | 한국어 | English | 日本語 |
|---|---|---|---|
| 1646 | 운석 {0}개, 피해 {1}, 간격 {2} | {0} meteors, {1} damage, every {2} | 隕石{0}個、ダメージ{1}、間隔{2} |
| 1647 | 파편 {0}개, 피해 {1}, 둔화 {2} | {0} shards, {1} damage, {2} Slow | 破片{0}個、ダメージ{1}、スロー{2} |
| 1648 | 용왕의 턱 | Dragon King's Jaw | 竜王の顎 |
| 1649 | 메두사의 원 | Medusa Circle | メドゥーサの輪 |
| 1650 | 대협곡 | Great Rift | 大峡谷 |
| 1651 | 속박 사슬 | Binding Chains | 束縛の鎖 |
| 1652 | 역병의 길 | Plague Path | 疫病の道 |
| 1653 | 삼중 역류 | Triple Backflow | 三重逆流 |
| 1654 | 파편 피해 | Shard DMG | 破片ダメージ |
| 1655 | {0}마다 8m 안 적을 물어 {1} + 출혈(취약 8%, 4초) | Every {0}, bites an enemy within 8m for {1} + bleed (8% Vulnerable, 4s) | {0}ごとに8m内の敵に噛みついて{1} + 出血（脆弱8%、4秒） |

### 파트 9/16

**화면: 게임 데이터: 드래곤 스킬**

| # | 한국어 | English | 日本語 |
|---|---|---|---|
| 1656 | {0}마다 둘레를 도는 빛줄기, 맞은 일반 적 석화 {1}(취약 15%) + {2} | Every {0}, a beam sweeps around you: normal enemies hit are petrified for {1} (15% Vulnerable) + {2} | {0}ごとに周囲を回る光線、当たった通常の敵を{1}石化（脆弱15%）+ {2} |
| 1657 | {0}마다 반지름 {1} 고리가 안쪽으로 오므라들며 지나간 적 {2} | Every {0}, a {1} ring shrinks inward, dealing {2} to enemies it passes | {0}ごとに半径{1}の輪が内側へ縮み、通過した敵に{2} |
| 1658 | {0}마다 적 많은 방향으로 {1} 균열({2}), 끝에 돌기둥 + 밀쳐냄 | Every {0}, a {1} fissure toward the most enemies ({2}), ending in a rock pillar that knocks back | {0}ごとに敵の多い方向へ{1}の亀裂（{2}）、先端に石柱 + ノックバック |
| 1659 | {0}마다 적 많은 쪽으로 떠도는 회오리({1}), 초당 {2} + 끌어당김 | Every {0}, a cyclone ({1}) drifts toward crowds: {2}/s + pull | {0}ごとに敵の多い方へ漂う竜巻（{1}）、毎秒{2} + 引き寄せ |
| 1660 | {0}마다 적·벽에 튕기는 구슬(최대 {1}회, {2}) | Every {0}, an orb that bounces off enemies and walls (up to {1} hits, {2}) | {0}ごとに敵・壁で跳ね返るオーブ（最大{1}回、{2}） |
| 1661 | {0}마다 체력이 가장 많은 적과 사슬 연결(초당 {1}), 사슬에 닿은 적 초당 30% | Every {0}, tethers the highest-HP enemy ({1}/s); enemies touching the chain take 30%/s | {0}ごとに体力が最も多い敵と鎖でつながる（毎秒{1}）、鎖に触れた敵に毎秒30% |
| 1662 | {0}마다 최대 HP {1} 보호막, 깨지면 비늘 파편 {2}개({3}) | Every {0}, a shield of {1} Max HP; when it breaks, {2} scale shards ({3}) | {0}ごとに最大HP{1}のシールド、壊れると鱗の破片{2}個（{3}） |
| 1663 | 같은 엘리트·보스 3번째 물기마다 ×2, 준 피해 2% 흡혈(판당 최대 HP 30%까지) | Every 3rd bite on the same elite/boss deals ×2; heals 2% of damage dealt (up to 30% Max HP per run) | 同じエリート・ボスへの3回目の噛みつきごとに×2、与えたダメージの2%を吸収（1回のバトルで最大HP30%まで） |
| 1664 | 고리 {0}개({1} 간격), 피해 {2} | {0} rings ({1} apart), Damage {2} | 輪{0}個（{1}間隔）、ダメージ{2} |
| 1665 | 고리 2개(0.7초 간격), 피해 {0} | 2 rings (0.7s apart), Damage {0} | 輪2個（0.7秒間隔）、ダメージ{0} |
| 1666 | 고리 3개, 안쪽으로 갈수록 피해 증가(중심 최대 +50%) | 3 rings; more damage toward the center (up to +50%) | 輪3個、内側ほどダメージ増加（中心で最大+50%） |
| 1667 | 구슬 2개, 피해 {0} | 2 orbs, Damage {0} | オーブ2個、ダメージ{0} |
| 1668 | 균열 2갈래 | 2 fissures | 亀裂2本 |
| 1669 | 균열 3갈래, 끝 돌기둥이 3초 동안 적을 막음 | 3 fissures; end pillars block enemies for 3s | 亀裂3本、先端の石柱が3秒間敵をふさぐ |
| 1670 | 독 띠가 사라질 때 띠를 따라 차례로 독 폭발(100%) + 중독 | When the poison trail fades, it bursts along its path (100%) + Poison | 毒の帯が消えるとき、帯に沿って順に毒爆発（100%）+ 毒 |
| 1671 | 밀쳐낸 1초 뒤 다시 끌어당기며 2차 피해(100%) | 1s after the push, pulls enemies back in for a 2nd hit (100%) | ノックバックの1秒後に再び引き寄せて2回目のダメージ（100%） |
| 1672 | 반지름 {0}, 초당 {1}, 끝날 때 150% 폭발 | Radius {0}, {1}/s, 150% burst at the end | 半径{0}、毎秒{1}、終了時に150%の爆発 |
| 1673 | 범위 {0}, 석화 {1}, 취약 25%, 피해 {2} | Area {0}, Petrify {1}, 25% Vulnerable, Damage {2} | 範囲{0}、石化{1}、脆弱25%、ダメージ{2} |
| 1674 | 범위 {0}, 취약 20% | Area {0}, 20% Vulnerable | 範囲{0}、脆弱20% |
| 1675 | 보호막이 깨질 때 0.6초 무적 + 비늘 파편 2바퀴 | When the shield breaks: 0.6s invulnerable + 2 rings of shards | シールドが壊れると0.6秒無敵 + 鱗の破片2周 |
| 1676 | 브레스가 지나간 부채꼴에 2초 불바닥(초당 40%) | Breath leaves burning ground in its cone for 2s (40%/s) | ブレスが通った扇形に2秒間炎の床（毎秒40%） |
| 1677 | 빛줄기 2개, 피해 {0} | 2 beams, Damage {0} | 光線2本、ダメージ{0} |
| 1678 | 빛줄기가 두 바퀴, 석화 2.5초 | Beam sweeps twice, Petrify 2.5s | 光線が2周、石化2.5秒 |
| 1679 | 사슬 2줄 | 2 chains | 鎖2本 |
| 1680 | 사슬이 끊기지 않고, 끝날 때 대상 자리 2m 폭발(300%), 사슬에 닿은 일반 적 0.5초 속박 | Chains never break; 2m burst at the target when they end (300%); normal enemies touching a chain are rooted 0.5s | 鎖が切れず、終了時に対象の位置で2m爆発（300%）、鎖に触れた通常の敵を0.5秒拘束 |
| 1681 | 새끼 용 1마리가 {0}마다 날아가 물고 돌아옴({1}) | A wyrmling flies out every {0} to bite and returns ({1}) | 子竜1体が{0}ごとに飛んでいき、噛みついて戻る（{1}） |
| 1682 | 새끼 용 2마리 | 2 wyrmlings | 子竜2体 |
| 1683 | 새끼 용 3마리 | 3 wyrmlings | 子竜3体 |
| 1684 | 새끼 용이 함께 10마리 처치할 때마다 피해 +10%(최대 +50%) | +10% damage per 10 kills by wyrmlings (up to +50%) | 子竜が合計10体倒すたびにダメージ+10%（最大+50%） |
| 1685 | 연쇄 마지막 적 위에 2초 뇌운, 0.5초마다 낙뢰(80%) | A thundercloud over the last chained enemy for 2s, striking every 0.5s (80%) | 連鎖の最後の敵の上に2秒間雷雲、0.5秒ごとに落雷（80%） |
| 1686 | 운석이 떨어질 때 파편 6개가 사방으로 튐(각 60%) | On impact, 6 shards fly outward (60% each) | 隕石が落ちると破片6個が四方へ飛び散る（各60%） |
| 1687 | 움직인 길에 독 띠({0}), 띠 위 적 초당 {1} | Leaves a poison trail where you move ({0}); enemies on it take {1}/s | 移動した道に毒の帯（{0}）、帯の上の敵に毎秒{1} |
| 1688 | 유지 {0}, 밟은 적 중독 | Duration {0}, Poisons enemies on it | 持続{0}、踏んだ敵に毒 |
| 1689 | 체력 {0} 이하 일반 적 처형, 취약 12% | Executes normal enemies at {0} HP or less, 12% Vulnerable | 体力{0}以下の通常の敵を処刑、脆弱12% |
| 1690 | 초당 피해 {0}, 연결된 적 취약 10% | DPS {0}, tethered enemy 10% Vulnerable | 毎秒ダメージ{0}、つながった敵に脆弱10% |
| 1691 | 튕길 때마다 피해 +10%(최대 +50%), 충돌 최대 7회, 마지막에 가까운 적에게 한 번 더 | +10% damage per bounce (up to +50%), up to 7 hits, then one more bounce to a nearby enemy | 跳ね返るたびにダメージ+10%（最大+50%）、衝突最大7回、最後に近くの敵へもう1回 |
| 1692 | 파편이 2명 관통, 둔화된 적에 맞으면 파편 2개로 갈라짐(각 50%) | Shards pierce 2 enemies; on hitting a slowed enemy, split into 2 (50% each) | 破片が2体貫通、スローした敵に当たると破片2個に分裂（各50%） |
| 1693 | 피해 {0}, 0.3초 뒤 한 번 더, 처형 한 번에 2마리, 취약 15% | Damage {0}, bites again after 0.3s, executes up to 2 at once, 15% Vulnerable | ダメージ{0}、0.3秒後にもう1回、一度に2体まで処刑、脆弱15% |
| 1694 | 피해 {0}, 출격 드래곤 속성 상태이상 | Damage {0}, applies your dragon's element effect | ダメージ{0}、出撃ドラゴンの属性状態異常 |
| 1695 | 회오리 최대 3개, 둘이 닿으면 큰 회오리 하나로 합체 | Up to 3 cyclones; two that touch merge into one big cyclone | 竜巻最大3個、2つが触れると大きな竜巻1つに合体 |
| 1696 | 파편 피해 {0} | Shard DMG {0} | 破片ダメージ {0} |
| 1697 | 새끼 용 1마리가 {0}마다 날아가 물고 돌아옴 | A wyrmling flies out every {0} to bite and returns | 子竜1体が{0}ごとに飛んでいき、噛みついて戻ってくる |
| 1698 | 보호막 {0}, 파편 {1}개 {2} | Shield {0}, {1} shards {2} | シールド {0}、破片{1}個 {2} |
| 1699 | 피해 {0}, 2초 30% 둔화 | Damage {0}, 30% Slow for 2s | ダメージ {0}、2秒間30%スロー |

**화면: 게임 데이터: 드래곤 이름·특성**

| # | 한국어 | English | 日本語 |
|---|---|---|---|
| 1700 |  (1~4성 비활성) |  (inactive at 1–4★) |  （★1～4は無効） |
| 1701 |  (승급 강화 ×{0}) |  (Star Up bonus ×{0}) |  （昇級強化 ×{0}） |
| 1702 |  (활성) |  (active) |  （有効） |
| 1703 | (1~4성 비활성) | (inactive at 1–4★) | （★1～4は無効） |
| 1704 | (승급 강화 ×{0}) | (Star Up bonus ×{0}) | （昇級強化 ×{0}） |
| 1705 | (활성) | (active) | （有効） |
| 1706 | 2회 | x2 | 2回 |
| 1707 | 5성부터: 화상 상태 적에게 피해 +20% | From 5★: +20% damage to Burning enemies | ★5から：火傷状態の敵へのダメージ +20% |
| 1708 | HP 30% 이하인 적에게 기본 공격 피해 +20% | +20% Basic Attack damage to enemies at or below 30% HP | HP30%以下の敵への通常攻撃ダメージ +20% |
| 1709 | HP 70% 이상인 적에게 피해 +20% | +20% damage to enemies at or above 70% HP | HP70%以上の敵へのダメージ +20% |
| 1710 | 가장 가까운 적 쪽으로 모래 3발 부채꼴(각 45%, 짧은 사거리) + 약화(적 공격 피해 −15%, 2초) | 3-shot sand cone toward the nearest enemy (45% each, short range) + Weaken (enemy damage −15%, 2s) | 最も近い敵の方向へ砂を3発扇状に発射（各45%、短射程）+ 弱体化（敵の攻撃ダメージ −15%、2秒） |
| 1711 | 가장 가까운 적 쪽으로 반원 베기(3m, 110%) — 범위 안 모든 적 | Half-circle slash toward the nearest enemy (3m, 110%) — hits all enemies in range | 最も近い敵に向けて半円斬り（3m、110%）— 範囲内の敵すべてに命中 |
| 1712 | 가장 가까운 적에게 얼음탄 1발, 맞은 적 30% 둔화(1.5초) | 1 ice bolt at the nearest enemy; Slows it by 30% (1.5s) | 最も近い敵に氷弾1発、命中した敵を30%スロー（1.5秒） |
| 1713 | 감전: 맞은 적이 2초 동안 모든 피해를 10% 더 받음 | Shock: hit enemies take 10% more damage from all sources for 2s | 感電：命中した敵が2秒間すべてのダメージを10%多く受ける |
| 1714 | 고리 2겹(각 63%) | 2 rings (63% each) | リング2重（各63%） |
| 1715 | 고리 간격 1.3 → 1.15초 | Ring interval 1.3 → 1.15s | リング間隔 1.3 → 1.15秒 |
| 1716 | 고리 범위 3.8m | Ring range 3.8m | リング範囲3.8m |
| 1717 | 고유 특성: {0}{1} | Trait: {0}{1} | 固有特性：{0}{1} |
| 1718 | 관통 1회 | Pierce 1 | 貫通1回 |
| 1719 | 관통 3회 | Pierce 3 | 貫通3回 |
| 1720 | 관통 음파·광역 | Piercing Sonic AoE | 貫通音波・範囲 |
| 1721 | 관통·추가 피해 | Pierce · Bonus Damage | 貫通・追加ダメージ |
| 1722 | 관통·회복 | Pierce · Healing | 貫通・回復 |
| 1723 | 광탄 2발(각 78%) | 2 light bolts (78% each) | 光弾2発（各78%） |
| 1724 | 구슬 2개(각 100%) | 2 orbs (100% each) | オーブ2個（各100%） |
| 1725 | 구슬 크기 +15% · 관통 2회 | Orb size +15% · Pierce 2 | オーブのサイズ+15%・貫通2回 |
| 1726 | 그린 드래곤 | Green Dragon | グリーンドラゴン |
| 1727 | 근거리 산탄·약화 | Close-Range Spread · Weaken | 近距離散弾・弱体化 |
| 1728 | 근접 베기·흡수 | Melee Slash · Lifesteal | 近接斬り・吸収 |
| 1729 | 기본 공격 둔화 지속시간 +15% | Basic Attack Slow duration +15% | 通常攻撃のスロー持続時間+15% |
| 1730 | 기본 공격 재사용 대기시간 −10% | Basic Attack cooldown −10% | 通常攻撃の再使用待機時間−10% |
| 1731 | 기본 공격 처치 시 2% 확률로 최대 HP 1% 회복 | Basic Attack kills have a 2% chance to heal 1% max HP | 通常攻撃で倒すと2%の確率で最大HPの1%回復 |
| 1732 | 기절: 12% 확률로 0.8초 기절(엘리트·보스는 강한 둔화) | Stun: 12% chance to Stun for 0.8s (strong Slow on Elites/Bosses) | 気絶：12%の確率で0.8秒気絶（エリート・ボスは強いスロー） |
| 1733 | 넉백 강화 | Stronger Knockback | ノックバック強化 |
| 1734 | 넉백 강화: 맞은 적을 밀어냄 | Stronger Knockback: pushes hit enemies away | ノックバック強化：命中した敵を押し出す |
| 1735 | 넉백·방어 | Knockback · Defense | ノックバック・防御 |
| 1736 | 느리고 묵직한 중력 구슬 1개(130%), 관통 1회 | 1 slow, heavy gravity orb (130%), Pierce 1 | 遅く重い重力オーブ1個（130%）、貫通1回 |
| 1737 | 다중 투사체·연사 | Multi-Shot · Rapid Fire | 複数弾・連射 |
| 1738 | 던지는 간격 1.4 → 1.2초 | Throw interval 1.4 → 1.2s | 投げる間隔 1.4 → 1.2秒 |
| 1739 | 독 지속 +25% | Poison duration +25% | 毒の持続 +25% |
| 1740 | 독구름: 3번째 공격마다 적중 지점에 2.5초 독구름(0.5초마다 중독 1중첩) | Poison Cloud: every 3rd attack leaves a 2.5s poison cloud at the impact point (1 Poison stack every 0.5s) | 毒雲：3回目の攻撃ごとに命中地点に2.5秒の毒雲（0.5秒ごとに毒1スタック） |
| 1741 | 독액탄 1발(80%) + 중독(초당 8%, 3초, 최대 5중첩) | 1 venom bolt (80%) + Poison (8%/s, 3s, stacks up to 5) | 毒液弾1発（80%）+ 毒（毎秒8%、3秒、最大5スタック） |
| 1742 | 독액탄 2발(각 65%) | 2 venom bolts (65% each) | 毒液弾2発（各65%） |
| 1743 | 독액탄 3발(각 55%) | 3 venom bolts (55% each) | 毒液弾3発（各55%） |
| 1744 | 되돌아오는 원반 피해 +20% | Returning disc damage +20% | 戻ってくる円盤のダメージ +20% |
| 1745 | 되돌아오는 원반·관통 | Returning Disc · Pierce | 戻ってくる円盤・貫通 |
| 1746 | 둔화 강화: 45%, 2초 | Stronger Slow: 45%, 2s | スロー強化：45%、2秒 |
| 1747 | 둔화: 맞은 적 25% 느려짐(1.5초) | Slow: hit enemies are 25% slower (1.5s) | スロー：命中した敵が25%遅くなる（1.5秒） |
| 1748 | 둔화·감속 | Slow · Deceleration | スロー・減速 |
| 1749 | 둔화·빙결 | Slow · Freeze | スロー・凍結 |
| 1750 | 둔화된 적에게 추가 피해 +20% | +20% damage to Slowed enemies | スロー状態の敵への追加ダメージ +20% |
| 1751 | 드래곤 둘레로 퍼지는 음파 고리(3.2m, 85%): 닿은 모든 적에게 한 번씩(엘리트·보스 ×1.6) | Sonic ring spreading around the dragon (3.2m, 85%): hits every enemy it touches once (Elites/Bosses ×1.6) | ドラゴンの周囲に広がる音波の輪（3.2m、85%）：触れたすべての敵に1回ずつ（エリート・ボス ×1.6） |
| 1752 | 마력탄 2발(각 70%) | 2 arcane bolts (70% each) | 魔力弾2発（各70%） |
| 1753 | 마력탄 3발(각 60%) | 3 arcane bolts (60% each) | 魔力弾3発（各60%） |
| 1754 | 맞힌 자리 1.2m 중력 파편(40%) | 1.2m gravity shards at the impact point (40%) | 命中地点に1.2mの重力の破片（40%） |
| 1755 | 모래 4발(각 40%) | 4 sand shots (40% each) | 砂4発（各40%） |
| 1756 | 모래 5발(각 36%) | 5 sand shots (36% each) | 砂5発（各36%） |
| 1757 | 묵직한 구슬·블랙홀 | Heavy Orb · Black Hole | 重いオーブ・ブラックホール |
| 1758 | 묵직한 바위탄 1발(120%), 맞은 적을 밀어냄 | 1 heavy boulder shot (120%) that knocks hit enemies back | 重い岩弾1発（120%）、命中した敵を押し返す |
| 1759 | 물탄 1발 | 1 water bolt | 水弾1発 |
| 1760 | 물탄 2발(각 80%) | 2 water bolts (80% each) | 水弾2発（各80%） |
| 1761 | 미러 드래곤 | Mirror Dragon | ミラードラゴン |
| 1762 | 바위탄 2발(각 95%) | 2 boulder shots (95% each) | 岩弾2発（各95%） |
| 1763 | 받는 피해 −10% | Damage taken −10% | 被ダメージ −10% |
| 1764 | 번개탄 2발(각 80%) | 2 lightning bolts (80% each) | 雷弾2発（各80%） |
| 1765 | 범위 +20% | Range +20% | 範囲 +20% |
| 1766 | 범위 +20%: 더 큰 바위, 맞은 자리 1m 파편(40%) | Range +20%: bigger boulder, 1m shards at the impact point (40%) | 範囲 +20%：より大きな岩、命中地点に1mの破片（40%） |
| 1767 | 베기 간격 1.1 → 0.95초 | Slash interval 1.1 → 0.95s | 斬撃間隔 1.1 → 0.95秒 |
| 1768 | 베기 범위 3.6m | Slash range 3.6m | 斬撃範囲 3.6m |
| 1769 | 보이드 드래곤 | Void Dragon | ヴォイドドラゴン |
| 1770 | 부채꼴 넓어짐 + 피해 +40% | Wider cone + damage +40% | 扇状範囲拡大+ダメージ+40% |
| 1771 | 분열·추가 발동 | Split · Extra Trigger | 分裂・追加発動 |
| 1772 | 블랙 드래곤 | Black Dragon | ブラックドラゴン |
| 1773 | 빙하 드래곤 | Glacier Dragon | グレイシャードラゴン |
| 1774 | 블룸 드래곤 | Bloom Dragon | ブルームドラゴン |
| 1775 | 빙결: 10% 확률로 1초 얼림(엘리트·보스는 강한 둔화) | Freeze: 10% chance to Freeze for 1s (strong Slow on Elites/Bosses) | 氷結：10%の確率で1秒凍結（エリート・ボスは強いスロー） |
| 1776 | 빛살 3발(각 58%) | 3 rays (58% each) | 光線3発（各58%） |
| 1777 | 빛탄 1발 | 1 light bolt | 光弾1発 |
| 1778 | 빛탄 2발(각 80%) | 2 light bolts (80% each) | 光弾2発（各80%） |
| 1779 | 빠른 광탄 1발(95%): 맞힌 뒤 다른 적으로 2번 튕김(튕길 때마다 −15%) | 1 fast light bolt (95%): ricochets to 2 other enemies after hitting (−15% per bounce) | 高速の光弾1発（95%）：命中後、別の敵へ2回跳ね返る（跳ねるごとに−15%） |
| 1780 | 빠른 바람 칼날 1개(75%), 0.9초마다 | 1 fast wind blade (75%) every 0.9s | 高速の風の刃1つ（75%）、0.9秒ごと |
| 1781 | 빠른 번개탄 1발(105%) | 1 fast lightning bolt (105%) | 高速の雷弾1発（105%） |
| 1782 | 빠른 시곗바늘 화살 2발(각 55%) | 2 fast clock-hand arrows (55% each) | 高速の時計針の矢2発（各55%） |
| 1783 | 빠른 화살·시계 폭탄 | Fast Arrows · Clock Bomb | 高速の矢・時計爆弾 |

### 파트 10/16

**화면: 게임 데이터: 드래곤 이름·특성**

| # | 한국어 | English | 日本語 |
|---|---|---|---|
| 1784 | 샌드 드래곤 | Sand Dragon | サンドドラゴン |
| 1785 | 속박 1.5초 | Root 1.5s | 拘束1.5秒 |
| 1786 | 속박된 적에게 피해 +20% | +20% damage to Rooted enemies | 拘束された敵へのダメージ+20% |
| 1787 | 스톤 드래곤 | Stone Dragon | ストーンドラゴン |
| 1788 | 스틸 드래곤 | Steel Dragon | スチールドラゴン |
| 1789 | 신비 | Arcane | 神秘 |
| 1790 | 쏘는 간격 0.9 → 0.8초 | Fire interval 0.9 → 0.8s | 発射間隔 0.9 → 0.8秒 |
| 1791 | 씨앗 3개(각 55%) | 3 seeds (55% each) | 種3個（各55%） |
| 1792 | 씨앗 4개(각 48%) | 4 seeds (48% each) | 種4個（各48%） |
| 1793 | 아케인 드래곤 | Arcane Dragon | アルカナドラゴン |
| 1794 | 안정적인 범용 딜러 | Reliable All-Round Damage Dealer | 安定した万能アタッカー |
| 1795 | 암흑 파편 | Dark Shards | 暗黒の破片 |
| 1796 | 암흑 폭발 | Dark Burst | 暗黒爆発 |
| 1797 | 암흑탄 1발(105%) | 1 dark bolt (105%) | 暗黒弾1発（105%） |
| 1798 | 암흑탄 2발(각 80%) | 2 dark bolts (80% each) | 暗黒弾2発（各80%） |
| 1799 | 앞뒤로 두 번 베기 | Slashes twice, front and back | 前後に2回斬る |
| 1800 | 약화 강화 | Weaken Boost | 弱体化強化 |
| 1801 | 약화 강화: 적 공격 피해 −20%, 2.5초 | Stronger Weaken: enemy damage −20%, 2.5s | 弱体化強化：敵の攻撃ダメージ−20%、2.5秒 |
| 1802 | 약화된 적에게 받는 피해 −15% | Damage taken from Weakened enemies −15% | 弱体化した敵から受けるダメージ−15% |
| 1803 | 얼음탄 2발(각 75%) | 2 ice bolts (75% each) | 氷弾2発（各75%） |
| 1804 | 얼음탄 3발(각 65%) | 3 ice bolts (65% each) | 氷弾3発（各65%） |
| 1805 | 엘리트·보스에게 피해 +15% | +15% damage to Elites and Bosses | エリート・ボスへのダメージ+15% |
| 1806 | 연사 +15%(0.78초마다) | Fire rate +15% (every 0.78s) | 連射+15%（0.78秒ごと） |
| 1807 | 연쇄 1회: 맞은 적 근처(3.5m) 다른 적에게 튐(튈 때마다 피해 −30%) | Chain 1: jumps to another enemy within 3.5m of the target (−30% damage per jump) | 連鎖1回：命中した敵の近く（3.5m）の別の敵へ跳ぶ（跳ぶごとにダメージ−30%） |
| 1808 | 연쇄 2회 | Chain 2 | 連鎖2回 |
| 1809 | 연쇄 공격 | Chain Attack | 連鎖攻撃 |
| 1810 | 연쇄 공격 피해 감소율 20% 완화 | Chain damage falloff reduced by 20% | 連鎖攻撃のダメージ減衰率を20%緩和 |
| 1811 | 옐로 드래곤 | Yellow Dragon | イエロードラゴン |
| 1812 | 오로라 드래곤 | Aurora Dragon | オーロラドラゴン |
| 1813 | 워터 드래곤 | Water Dragon | ウォータードラゴン |
| 1814 | 원반 1개(60%): 적을 꿰뚫고 6m 날아간 뒤 되돌아오며 다시 맞힘 | 1 disc (60%): pierces enemies, flies 6m, then returns and hits again | 円盤1個（60%）：敵を貫通して6m飛んだ後、戻りながら再びヒット |
| 1815 | 원반 2개(각 50%) | 2 discs (50% each) | 円盤2個（各50%） |
| 1816 | 원반 크기 +40% | Disc size +40% | 円盤サイズ +40% |
| 1817 | 윈드 드래곤 | Wind Dragon | ウィンドドラゴン |
| 1818 | 음파 고리가 맞힌 적 1마리당 그 고리 피해 +2%(최대 +20%) | Each enemy hit by a sonic ring adds +2% to that ring's damage (up to +20%) | 音波リングが当たった敵1体につき、そのリングのダメージ +2%（最大 +20%） |
| 1819 | 이동속도 +10% | Move Speed +10% | 移動速度 +10% |
| 1820 | 적 발밑에 씨앗 2개(각 65%) → 0.6초 뒤 1.8m 꽃 폭발 + 속박 1초(이동 불가) | 2 seeds under enemies (65% each) → after 0.6s, a 1.8m flower burst + Root for 1s (can't move) | 敵の足元に種2個（各65%）→ 0.6秒後に1.8mの花の爆発 + 拘束1秒（移動不可） |
| 1821 | 적을 따라가는 빛살 2발(각 70%) | 2 enemy-tracking rays (70% each) | 敵を追う光線2発（各70%） |
| 1822 | 적을 쫓는 마력탄 1발(90%) | 1 enemy-seeking arcane bolt (90%) | 敵を追う魔力弾1発（90%） |
| 1823 | 적중 시 분열: 작은 마력탄 2개(각 30%)로 갈라짐 | Splits on hit: breaks into 2 small arcane bolts (30% each) | 命中時に分裂：小さな魔力弾2個（各30%）に分かれる |
| 1824 | 적중 시 작은 빛 2개로 갈라짐(각 30%) | Splits into 2 small lights on hit (30% each) | 命中時に小さな光2個に分かれる（各30%） |
| 1825 | 중독 강화: 초당 12% | Stronger Poison: 12% per second | 毒強化：毎秒12% |
| 1826 | 중독 지속시간 | Poison Duration | 毒の持続時間 |
| 1827 | 중독 지속시간 +30% | Poison duration +30% | 毒の持続時間 +30% |
| 1828 | 지연 폭발·속박 | Delayed Blast · Root | 遅延爆発・拘束 |
| 1829 | 진화 — 3번째 고리마다 일반 적 0.5초 기절 | Evolution — every 3rd ring Stuns normal enemies for 0.5s | 進化 — 3つ目のリングごとに通常の敵を0.5秒気絶 |
| 1830 | 진화 — 3번째 공격마다 2.2m 중력 폭발(140%) | Evolution — every 3rd attack triggers a 2.2m gravity blast (140%) | 進化 — 3回目の攻撃ごとに2.2mの重力爆発（140%） |
| 1831 | 진화 — 5번째마다 360° 회전 베기(×1.5) | Evolution — every 5th is a 360° spin slash (×1.5) | 進化 — 5回目ごとに360°回転斬り（×1.5） |
| 1832 | 진화 — 관통 3회 | Evolution — Pierce 3 | 進化 — 貫通3回 |
| 1833 | 진화 — 독 폭발: 중독된 적이 죽으면 주변 1.8m 폭발(80%) + 중독 전염 | Evolution — Toxic Burst: Poisoned enemies explode on death in a 1.8m radius (80%) + spread Poison | 進化 — 毒爆発：毒状態の敵が倒れると周囲1.8mに爆発（80%）+ 毒が感染 |
| 1834 | 진화 — 되돌아올 때 피해 ×1.5 | Evolution — damage ×1.5 on return | 進化 — 戻るときのダメージ ×1.5 |
| 1835 | 진화 — 모래 기둥: 5번째 공격마다 맞은 자리 1.6m 모래 폭발(120%) | Evolution — Sand Pillar: every 5th attack, a 1.6m sand blast at the impact point (120%) | 進化 — 砂柱：5回目の攻撃ごとに命中地点に1.6mの砂の爆発（120%） |
| 1836 | 진화 — 분열 + 추적: 3개(각 35%)로 갈라져 다른 적을 쫓음 | Evolution — Split + Homing: splits into 3 (35% each) that chase other enemies | 進化 — 分裂 + 追尾：3個（各35%）に分かれて別の敵を追う |
| 1837 | 진화 — 빙결 폭발: 얼어붙는 순간 주변 1.8m 얼음 폭발(120%) | Evolution — Frost Burst: a 1.8m ice blast (120%) the moment an enemy freezes | 進化 — 凍結爆発：凍りついた瞬間、周囲1.8mに氷の爆発（120%） |
| 1838 | 진화 — 빛 폭발: 4번째 공격마다 반경 2m 폭발(140%) | Evolution — Light Burst: every 4th attack explodes in a 2m radius (140%) | 進化 — 光の爆発：4回目の攻撃ごとに半径2mの爆発（140%） |
| 1839 | 진화 — 빛살 4발(각 50%) | Evolution — 4 rays (50% each) | 進化 — 光線4発（各50%） |
| 1840 | 진화 — 암흑 폭발: 5번째 공격마다 반경 2.2m 폭발(160%) | Evolution — Dark Burst: every 5th attack explodes in a 2.2m radius (160%) | 進化 — 暗黒爆発：5回目の攻撃ごとに半径2.2mの爆発（160%） |
| 1841 | 진화 — 연쇄 4회 | Evolution — Chain 4 | 進化 — 連鎖4回 |
| 1842 | 진화 — 충격파: 맞은 자리 1.8m 충격파(60%) + 밀쳐냄 | Evolution — Shockwave: 1.8m shockwave at the impact point (60%) + knockback | 進化 — 衝撃波：命中地点に1.8mの衝撃波（60%）+ ノックバック |
| 1843 | 진화 — 터진 자리에 꽃 3초: 드래곤이 닿으면 최대 HP 1% 회복(판당 20회) | Evolution — a flower blooms for 3s where it bursts: touching it heals 1% max HP (20 times per run) | 進化 — 弾けた場所に花が3秒：ドラゴンが触れると最大HPの1%回復（1プレイ20回まで） |
| 1844 | 진화 — 튕겨도 피해가 줄지 않음 | Evolution — no damage loss on ricochet | 進化 — 跳ね返ってもダメージが減らない |
| 1845 | 진화 — 파도: 4초마다 드래곤 주위 3.2m 파도(100%) + 둔화·밀쳐냄 | Evolution — Tidal Wave: every 4s, a 3.2m wave around the dragon (100%) + Slow & knockback | 進化 — 大波：4秒ごとにドラゴンの周囲3.2mに波（100%）+ スロー・ノックバック |
| 1846 | 진화 — 회전 칼날: 드래곤 주위를 도는 칼날 2개(45%) | Evolution — Spinning Blades: 2 blades orbit the dragon (45%) | 進化 — 回転刃：ドラゴンの周りを回る刃2個（45%） |
| 1847 | 처치 시 파편: 기본 공격으로 처치하면 암흑 파편 3개(각 50%) | Shards on kill: Basic Attack kills release 3 dark shards (50% each) | 撃破時の破片：通常攻撃で倒すと暗黒の破片3個（各50%） |
| 1848 | 천둥의 문장 | Thunder Crest | 雷の紋章 |
| 1849 | 추적 강화 | Homing Boost | 追尾強化 |
| 1850 | 추적 강화: 더 빠르고 날카롭게 꺾임 | Better Homing: faster, sharper turns | 追尾強化：より速く鋭く曲がる |
| 1851 | 추적 마력탄 | Homing Arcane Bolt | 追尾魔力弾 |
| 1852 | 추적 빛살·극광 휩쓸기 | Homing Rays · Aurora Sweep | 追尾光線・オーロラスイープ |
| 1853 | 충격파: 맞은 자리 1.2m 물보라(35%) + 둔화 | Shockwave: 1.2m splash at the impact point (35%) + Slow | 衝撃波：命中地点に1.2mの水しぶき（35%）+ スロー |
| 1854 | 칼날 2개(각 60%) | 2 blades (60% each) | 刃2個（各60%） |
| 1855 | 칼날 3개(각 52%) | 3 blades (52% each) | 刃3個（各52%） |
| 1856 | 칼날 4개(각 46%) | 4 blades (46% each) | 刃4個（各46%） |
| 1857 | 크로노 드래곤 | Chrono Dragon | クロノドラゴン |
| 1858 | 크림슨 드래곤 | Crimson Dragon | クリムゾンドラゴン |
| 1859 | 튕기는 탄 | Ricochet Shot | 跳弾 |
| 1860 | 튕긴 탄 피해 +15% | Ricochet damage +15% | 跳弾ダメージ+15% |
| 1861 | 튕김 3번 | 3 Ricochets | 跳ね返り3回 |
| 1862 | 튕김 4번 | 4 Ricochets | 跳ね返り4回 |
| 1863 | 폭발 범위 2.3m + 피해 +35% | Blast radius 2.3m + damage +35% | 爆発範囲2.3m＋ダメージ+35% |
| 1864 | 피해 +25% | Damage +25% | ダメージ+25% |
| 1865 | 피해 +30% | Damage +30% | ダメージ+30% |
| 1866 | 피해 +35% | Damage +35% | ダメージ+35% |
| 1867 | 하울 드래곤 | Howl Dragon | ハウルドラゴン |
| 1868 | 화살 3발(각 48%) | 3 arrows (48% each) | 矢3発（各48%） |
| 1869 | 화상 피해 | Burn Damage | 火傷ダメージ |
| 1870 | 화이트 드래곤 | White Dragon | ホワイトドラゴン |
| 1871 | 회복 확률 증가: 기본 공격 처치 시 4% 확률로 최대 HP 1% 회복 | Better Healing: Basic Attack kills have a 4% chance to heal 1% max HP | 回復確率アップ：通常攻撃で倒すと4%の確率で最大HPの1%回復 |
| 1872 | 흡수: 기본 공격 피해의 1%만큼 HP 회복(1초에 최대 HP 1%까지) | Lifesteal: heal HP equal to 1% of Basic Attack damage (up to 1% max HP per second) | 吸収：通常攻撃ダメージの1%分HP回復（1秒あたり最大HPの1%まで） |
| 1873 | 기계 | Machine | 機械 |
| 1874 | 발밑에 소형 포탑 설치(최대 2대, 8초) — 포탑이 0.9초마다 가까운 적에게 포탄(20%) | Deploys a mini turret at your feet (up to 2, 8s) — fires a shell at the nearest enemy every 0.9s (20%) | 足元に小型砲台を設置（最大2台、8秒）— 砲台が0.9秒ごとに近くの敵へ砲弾（20%） |
| 1875 | 포탑 최대 3대 | Up to 3 turrets | 砲台最大3台 |
| 1876 | 포탑 사격 간격 0.9 → 0.75초 | Turret fire interval 0.9 → 0.75s | 砲台の射撃間隔0.9 → 0.75秒 |
| 1877 | 포탑 최대 4대 · 9초 유지 | Up to 4 turrets · lasts 9s | 砲台最大4台・9秒持続 |
| 1878 | 진화 — 포탑이 2발씩 쏨 | Evolution — turrets fire 2 shells | 進化 — 砲台が2発ずつ発射 |
| 1879 | 쏘는 간격 1.0 → 0.85초 | Fire interval 1.0 → 0.85s | 発射間隔1.0 → 0.85秒 |
| 1880 | 대장장이 망치 | Smith's Hammer | 鍛冶屋のハンマー |
| 1881 | 망치 1개(90%) — 맞힌 자리에 1.6m 충격파(40%) | 1 hammer (90%) — 1.6m shockwave where it lands (40%) | ハンマー1個（90%）— 当たった場所に1.6mの衝撃波（40%） |
| 1882 | 망치 2개(각 90%) | 2 hammers (90% each) | ハンマー2個（各90%） |
| 1883 | 던지는 간격 1.3 → 1.1초 | Throw interval 1.3 → 1.1s | 投げる間隔1.3 → 1.1秒 |
| 1884 | 진화 — 충격파 2.4m(90%) + 밀쳐냄 | Evolution — 2.4m shockwave (90%) + knockback | 進化 — 衝撃波2.4m（90%）+ ノックバック |
| 1885 | 수정 창 1발(64%) — 적 2명 관통 | 1 crystal lance (64%) — pierces 2 enemies | 水晶の槍1発（64%）— 敵2体を貫通 |
| 1886 | 관통 4명 | Pierces 4 | 貫通4体 |
| 1887 | 수정 창 2발(각 70%) | 2 crystal lances (70% each) | 水晶の槍2発（各70%） |
| 1888 | 쏘는 간격 1.05 → 0.9초 | Fire interval 1.05 → 0.9s | 発射間隔1.05 → 0.9秒 |
| 1889 | 진화 — 거대한 수정 창: 8명 관통 · 크기 +40% | Evolution — giant crystal lance: pierces 8 · size +40% | 進化 — 巨大な水晶の槍：8体貫通・サイズ+40% |
| 1890 | 용왕의 브레스 | Dragon King's Breath | 竜王のブレス |
| 1891 | 전방 4.6m 부채꼴 에너지 브레스(145%) — 범위 안 모든 적 | 4.6m frontal cone energy breath (145%) — every enemy in range | 前方4.6mの扇形エネルギーブレス（145%）— 範囲内のすべての敵 |
| 1892 | 브레스 5.4m · 더 넓게 | Breath 5.4m · wider | ブレス5.4m・さらに広く |
| 1893 | 용왕의 열기: 맞은 적 화상 | Dragon King's Heat: Burns enemies hit | 竜王の熱気：当たった敵に火傷 |
| 1894 | 진화 — 4번째마다 360° 브레스(×1.5) | Evolution — 360° breath every 4th (×1.5) | 進化 — 4回ごとに360°ブレス（×1.5） |
| 1895 | 기어스 드래곤 | Gears Dragon | ギアーズドラゴン |
| 1896 | 포탑 설치·자동 공격 | Turrets · Auto Attack | 砲台設置・自動攻撃 |
| 1897 | 포탑 공격 속도 +15% | Turret attack speed +15% | 砲台の攻撃速度+15% |
| 1898 | 같은 적을 연속으로 맞힐 때마다 피해 +4%(최대 5번) | +4% damage each consecutive hit on the same enemy (up to 5) | 同じ敵に連続で当てるたびにダメージ+4%（最大5回） |
| 1899 | 포지 드래곤 | Forge Dragon | フォージドラゴン |
| 1900 | 망치 투척·충격파 | Hammer Throw · Shockwave | ハンマー投げ・衝撃波 |
| 1901 | 망치 충격파 피해 +25% | Hammer shockwave damage +25% | ハンマーの衝撃波ダメージ+25% |
| 1902 | 크리스탈 드래곤 | Crystal Dragon | クリスタルドラゴン |
| 1903 | 관통 수정 창 | Piercing Crystal Lance | 貫通する水晶の槍 |
| 1904 | 수정 창이 관통할 때마다 피해 +15% | +15% damage each time a crystal lance pierces | 水晶の槍が貫通するたびにダメージ+15% |
| 1905 | 바하무트 드래곤 | Bahamut Dragon | バハムートドラゴン |
| 1906 | 전방 광역 브레스 | Frontal Area Breath | 前方範囲ブレス |
| 1907 | 브레스가 같은 적을 연속으로 맞힐 때마다 피해 +5%(최대 5번) | +5% damage each consecutive breath hit on the same enemy (up to 5) | ブレスが同じ敵に連続で当たるたびにダメージ+5%（最大5回） |
| 1908 | 식물 소환·잎 발사 | Plant Summon · Leaf Shots | 植物召喚・葉の発射 |
| 1909 | 세계수 새싹 | World Tree Sprouts | 世界樹の新芽 |
| 1910 | 드래곤 곁에 식물 1개 소환 — 1초마다 가까운 적에게 잎(90%) | Summons 1 plant beside the dragon — fires a leaf at the nearest enemy every 1s (90%) | ドラゴンのそばに植物を1つ召喚 — 1秒ごとに近くの敵へ葉（90%） |
| 1911 | 식물 2개(잎 각 60%) | 2 plants (60% per leaf) | 植物2つ（葉 各60%） |
| 1912 | 잎 쏘는 간격 1.0 → 0.85초 | Leaf interval 1.0 → 0.85s | 葉の発射間隔1.0 → 0.85秒 |
| 1913 | 식물 3개(잎 각 45%) | 3 plants (45% per leaf) | 植物3つ（葉 各45%） |
| 1914 | 진화 — 큰 잎: 2명 관통 · 크기 +30% | Evolution — big leaves: pierce 2 · size +30% | 進化 — 大きな葉：2体貫通・サイズ+30% |
| 1915 | 고유 특성: {0} (승급 강화 ×{1}) | Trait: {0} (Star Up bonus ×{1}) | 固有特性：{0}（昇級強化×{1}） |
| 1916 | 고유 특성: {0} (1~4성 비활성) | Trait: {0} (inactive at 1–4★) | 固有特性：{0}（★1〜4は無効） |
| 1917 | 고유 특성: {0} (활성) | Trait: {0} (active) | 固有特性：{0}（有効） |
| 1918 | 충격파 2m(60%) | 2m shockwave (60%) | 衝撃波 2m（60%） |
| 1919 | 브레스 간격 0.9 → 0.78초 | Breath interval 0.9 → 0.78s | ブレス間隔 0.9 → 0.78秒 |

**화면: 게임 데이터: 드래곤 전용 스킬**

| # | 한국어 | English | 日本語 |
|---|---|---|---|
| 1920 | 가시 꽃이 다가온 적을 붙잡음 | Thorn blooms seize nearby enemies | トゲの花が近づいた敵を捕らえる |
| 1921 | 강철 검 | Steel Sword | 鋼鉄の剣 |
| 1922 | 거울 분신 3개가 함께 쏨 | 3 mirror clones fire with you | 鏡の分身3体が一緒に撃つ |
| 1923 | 기본 공격 10회마다 블랙홀로 끌어당김 | Pulls enemies into a black hole every 10 Basic Attacks | 通常攻撃10回ごとにブラックホールで引き寄せる |
| 1924 | 기본 공격 20회마다 바라보는 방향으로 극광이 휩쓺 | An aurora sweeps ahead every 20 Basic Attacks | 通常攻撃20回ごとに向いている方向へ極光が吹き荒れる |
| 1925 | 기본 공격 5회마다 시계를 던져 3초 뒤 폭발 | Throws a clock every 5 Basic Attacks; explodes after 3s | 通常攻撃5回ごとに時計を投げ、3秒後に爆発 |
| 1926 | 꽃 유지 | Bloom Duration | 花の持続 |

### 파트 11/16

**화면: 게임 데이터: 드래곤 전용 스킬**

| # | 한국어 | English | 日本語 |
|---|---|---|---|
| 1927 | 1.5초 동안 검 12자루가 적이 많은 곳에 떨어짐, 처음 3자루는 엘리트와 보스 먼저, 자루마다 1.2m, 모두 합쳐 초당 피해 {0}초치 | 12 swords fall where enemies gather over 1.5s, first 3 aim at elites and bosses, 1.2m each, {0}s of DPS in total | 1.5秒間で剣12本が敵の多い場所に降り注ぐ。最初の3本はエリートとボスを優先、1本ごとに1.2m、合計で秒間ダメージ{0}秒分 |
| 1928 | 3초 동안 포탑 3대가 엘리트와 보스 먼저 집중 포격, 모두 합쳐 초당 피해 {0}초치 | 3 turrets focus fire for 3s, elites and bosses first, {0}s of DPS in total | 3秒間、砲台3基がエリートとボスを優先して集中砲撃、合計で秒間ダメージ{0}秒分 |
| 1929 | 4초 동안 마력탄 10발, 엘리트와 보스 먼저, 모두 합쳐 초당 피해 {0}초치 | 10 arcane bolts over 4s, elites and bosses first, {0}s of DPS in total | 4秒間で魔力弾10発、エリートとボスを優先、合計で秒間ダメージ{0}秒分 |
| 1930 | 6초 동안 거울 분신 3개가 0.5초마다 가까운 적을 쏨, 엘리트와 보스 먼저, 모두 합쳐 초당 피해 {0}초치 | 3 mirror clones shoot the nearest enemy every 0.5s for 6s, elites and bosses first, {0}s of DPS in total | 6秒間、鏡の分身3体が0.5秒ごとに近くの敵を撃つ。エリートとボスを優先、合計で秒間ダメージ{0}秒分 |
| 1931 | HP 회복, 잠깐 받는 피해 감소 | Heal HP and take less damage for a moment | HP回復、短時間被ダメージ軽減 |
| 1932 | {0}초 동안 받는 피해 −{1}%, 주변 4m 밀쳐내며 적마다 초당 피해 {2}초치 | Take −{1}% damage for {0}s, push back enemies within 4m for {2}s of DPS each | {0}秒間被ダメージ−{1}%、周囲4mを押し返し敵ごとに秒間ダメージ{2}秒分 |
| 1933 | {0}초 동안 이동 속도 +{1}%, 주변 3.2m 회오리가 적마다 초당 피해 {2}초치 | Move speed +{1}% for {0}s, a 3.2m whirlwind deals {2}s of DPS to each enemy | {0}秒間移動速度+{1}%、周囲3.2mの竜巻が敵ごとに秒間ダメージ{2}秒分 |
| 1934 | 기본 공격 10회마다 적이 많은 곳에 3m 블랙홀 2.5초, 일반 적을 가운데로 끌어당기며 적마다 초당 피해 4초치, 엘리트와 보스는 안 끌려옴 | Every 10 basic attacks, a 3m black hole for 2.5s where enemies gather, pulls normal enemies in for 4s of DPS each, elites and bosses are not pulled | 通常攻撃10回ごとに敵の多い場所へ3mのブラックホールを2.5秒、通常の敵を中心へ引き寄せ敵ごとに秒間ダメージ4秒分、エリートとボスは引き寄せられない |
| 1935 | 기본 공격 20회마다 바라보는 쪽으로 길이 14m 폭 4.4m 극광, 적마다 초당 피해 6초치 | Every 20 basic attacks, an aurora 14m long and 4.4m wide sweeps ahead for 6s of DPS each | 通常攻撃20回ごとに向いている方向へ長さ14m・幅4.4mの極光、敵ごとに秒間ダメージ6秒分 |
| 1936 | 기본 공격 5회마다 적이 많은 곳에 시계 폭탄, 3초 뒤 2.6m 폭발, 적마다 초당 피해 2.5초치 | Every 5 basic attacks, a clock bomb where enemies gather explodes 3s later in 2.6m for 2.5s of DPS each | 通常攻撃5回ごとに敵の多い場所へ時計爆弾、3秒後に2.6m爆発、敵ごとに秒間ダメージ2.5秒分 |
| 1937 | 길이와 폭 | Length and Width | 長さと幅 |
| 1938 | 드래곤을 따라다니는 4.4m 독구름 5초, 머문 적마다 초당 피해 {0}초치, 중독까지 | A 4.4m poison cloud follows you for 5s, {0}s of DPS to each enemy inside, plus Poison | ドラゴンについてくる4.4mの毒雲を5秒、中にいる敵ごとに秒間ダメージ{0}秒分、さらに毒 |
| 1939 | 빨리 달리며 주변 공격 | Dash and hit nearby enemies | 素早く駆けながら周囲を攻撃 |
| 1940 | 연출 뒤 화면 속 일반 몬스터는 모두 처치, 엘리트와 보스는 피해 ×{0}, 재사용 {1}분 | Defeats all normal monsters on screen, elites and bosses take ×{0} damage, {1} min cooldown | 演出の後、画面内の通常モンスターはすべて撃破、エリートとボスはダメージ×{0}、再使用{1}分 |
| 1941 | 적이 가장 많은 쪽으로 길이 10m 폭 6m, 적마다 초당 피해 {0}초치, 2초 동안 30% 느리게 | Toward the most enemies, 10m long and 6m wide, {0}s of DPS each, 30% slow for 2s | 敵が最も多い方向に長さ10m・幅6m、敵ごとに秒間ダメージ{0}秒分、2秒間30%スロー |
| 1942 | 적이 가장 많은 쪽으로 길이 12m 폭 4.5m 관통, 적마다 초당 피해 {0}초치, 모두 합쳐 최대 {1}초치 | Pierces toward the most enemies, 12m long and 4.5m wide, {0}s of DPS each, up to {1}s in total | 敵が最も多い方向に長さ12m・幅4.5m貫通、敵ごとに秒間ダメージ{0}秒分、合計最大{1}秒分 |
| 1943 | 적이 가장 많은 쪽으로 길이 16m 폭 6.4m, 적마다 초당 피해 {0}초치, 화상까지 | Toward the most enemies, 16m long and 6.4m wide, {0}s of DPS each, plus Burn | 敵が最も多い方向に長さ16m・幅6.4m、敵ごとに秒間ダメージ{0}秒分、さらに火傷 |
| 1944 | 적이 가장 많은 쪽으로 길이 8.5m 폭 7.6m 파도, 적마다 초당 피해 {0}초치, 밀쳐내고 3초 동안 40% 느리게 | A wave toward the most enemies, 8.5m long and 7.6m wide, {0}s of DPS each, pushes back and slows 40% for 3s | 敵が最も多い方向に長さ8.5m・幅7.6mの波、敵ごとに秒間ダメージ{0}秒分、押し返して3秒間40%スロー |
| 1945 | 주변 4.5m 적마다 초당 피해 {0}초치, 준 피해의 10% 회복, 최대 HP 25%까지 | {0}s of DPS to each enemy within 4.5m, heal 10% of damage dealt, up to 25% max HP | 周囲4.5mの敵ごとに秒間ダメージ{0}秒分、与ダメージの10%回復、最大HPの25%まで |
| 1946 | 주변 4곳에 가시 꽃 8초, 다가온 적을 1.5초 묶고 꽃마다 3번까지 초당 피해 2초치 | 4 thorn flowers around you for 8s, root enemies for 1.5s and deal 2s of DPS, up to 3 times per flower | 周囲4か所に棘の花を8秒、近づいた敵を1.5秒拘束し、花ごとに3回まで秒間ダメージ2秒分 |
| 1947 | 주변 5.2m 음파 3겹, 적마다 3겹 합쳐 초당 피해 {0}초치, 일반 적은 1.5초 기절하고 밀려남, 엘리트와 보스는 3초 동안 30% 느리게 | 3 sound waves within 5.2m, {0}s of DPS each over all 3, normal enemies are stunned 1.5s and pushed back, elites and bosses slowed 30% for 3s | 周囲5.2mに音波3重、敵ごとに3重合わせて秒間ダメージ{0}秒分、通常の敵は1.5秒気絶して押し返される、エリートとボスは3秒間30%スロー |
| 1948 | 주변 5.5m 적마다 초당 피해 {0}초치, 밀쳐내고 나무 파편이 범위 밖 적에게도 튐 | {0}s of DPS to each enemy within 5.5m, pushes back, and wood shards fly to enemies outside | 周囲5.5mの敵ごとに秒間ダメージ{0}秒分、押し返し、木の破片が範囲外の敵にも飛ぶ |
| 1949 | 주변 5.6m 적마다 초당 피해 {0}초치, 일반 적은 2.5초 얼고 4초 동안 50% 느려짐 | {0}s of DPS to each enemy within 5.6m, normal enemies freeze 2.5s and slow 50% for 4s | 周囲5.6mの敵ごとに秒間ダメージ{0}秒分、通常の敵は2.5秒凍結し4秒間50%スロー |
| 1950 | 주변 5.8m 충격파, 적마다 초당 피해 {0}초치, 밀쳐냄 | A 5.8m shockwave, {0}s of DPS each, pushes back | 周囲5.8mに衝撃波、敵ごとに秒間ダメージ{0}秒分、押し返す |
| 1951 | 주변 5m 모래 늪 6초, 안의 적은 50% 느려지고 주는 피해 −20%, 머문 적마다 초당 피해 {0}초치 | A 5m quicksand for 6s, enemies inside slow 50% and deal −20% damage, {0}s of DPS each | 周囲5mに流砂を6秒、中の敵は50%スロー・与ダメージ−20%、中にいる敵ごとに秒間ダメージ{0}秒分 |
| 1952 | 주변 5m 적마다 초당 피해 {0}초치, 모두 합쳐 최대 {1}초치, 화상까지 | {0}s of DPS to each enemy within 5m, up to {1}s in total, plus Burn | 周囲5mの敵ごとに秒間ダメージ{0}秒分、合計最大{1}秒分、さらに火傷 |
| 1953 | 주변 6.2m 적마다 초당 피해 {0}초치, 3초 감전 | {0}s of DPS to each enemy within 6.2m, Shock for 3s | 周囲6.2mの敵ごとに秒間ダメージ{0}秒分、3秒感電 |
| 1954 | 주변을 느리게, 일반 적은 얼림 | Slow nearby enemies, freeze normal ones | 周囲をスローに、通常の敵は凍結 |
| 1955 | 최대 HP {0}% 회복, {1}초 동안 받는 피해 −{2}%, 주변 3m 밀쳐냄 | Heal {0}% max HP, take −{2}% damage for {1}s, push back within 3m | 最大HPの{0}%回復、{1}秒間被ダメージ−{2}%、周囲3mを押し返す |
| 1956 | 적이 많은 곳에 시계 폭탄, 3초 뒤 2.6m 폭발, 적마다 초당 피해 2.5초치 | A clock bomb where enemies gather explodes 3s later in 2.6m for 2.5s of DPS each | 敵の多い場所へ時計爆弾、3秒後に2.6m爆発、敵ごとに秒間ダメージ2.5秒分 |
| 1957 | 적이 많은 곳에 3m 블랙홀 2.5초, 일반 적을 가운데로 끌어당기며 적마다 초당 피해 4초치, 엘리트와 보스는 안 끌려옴 | A 3m black hole for 2.5s where enemies gather, pulls normal enemies in for 4s of DPS each, elites and bosses are not pulled | 敵の多い場所へ3mのブラックホールを2.5秒、通常の敵を中心へ引き寄せ敵ごとに秒間ダメージ4秒分、エリートとボスは引き寄せられない |
| 1958 | 바라보는 쪽으로 길이 14m 폭 4.4m 극광, 적마다 초당 피해 6초치 | An aurora 14m long and 4.4m wide sweeps ahead for 6s of DPS each | 向いている方向へ長さ14m・幅4.4mの極光、敵ごとに秒間ダメージ6秒分 |
| 1959 | 독의 영역 | Poison Domain | 毒の領域 |
| 1960 | 범위 내 연쇄 전격 | Chain lightning in range | 範囲内に連鎖電撃 |
| 1961 | 분신 유지 | Clone Duration | 分身持続 |
| 1962 | 블랙홀 유지 | Black Hole Duration | ブラックホール持続 |
| 1963 | 사방으로 퍼지는 포효 3겹 | 3 roars spreading in all directions | 四方に広がる咆哮3重 |
| 1964 | 암흑 빔 | Dark Beam | 暗黒ビーム |
| 1965 | 얼음 감옥 | Ice Prison | 氷の牢獄 |
| 1966 | 일시적 피해 감소 | Temporary DMG reduction | 一時的にダメージ軽減 |
| 1967 | 일정 시간 독구름 생성 | Spawns a poison cloud for a while | 一定時間毒の雲を生成 |
| 1968 | 전방 관통 광역 공격 | Piercing frontal AoE | 前方貫通範囲攻撃 |
| 1969 | 전방 넓은 파도 공격 | Wide frontal wave attack | 前方への広い波攻撃 |
| 1970 | 주변 광역 화염 피해 | AoE fire damage around you | 周囲に範囲炎ダメージ |
| 1971 | 주변 베기 + 준 피해만큼 회복 | Slash around you + heal for DMG dealt | 周囲を斬撃 + 与えたダメージ分回復 |
| 1972 | 주변에 모래 늪 | Sand mire around you | 周囲に砂の沼 |
| 1973 | 중력 붕괴 | Gravity Collapse | 重力崩壊 |
| 1974 | 질주 추가 | Extra Dash | ダッシュ追加 |
| 1975 | 짧은 시간 추가 마력탄 | Extra arcane bolts for a short time | 短時間、追加の魔力弾 |
| 1976 | 천둥 폭발 | Thunder Burst | 雷の爆発 |
| 1977 | 폭풍의 질주 | Storm Dash | 嵐の疾走 |
| 1978 | 하늘에서 강철 검이 떨어짐 | Steel swords fall from the sky | 空から鋼の剣が降り注ぐ |
| 1979 | 화염 폭풍 | Firestorm | 火炎の嵐 |
| 1980 | 넓은 충격 | Wide Shock | 広い衝撃 |
| 1981 | 포탑 여러 대가 집중 포격 | Several turrets focus fire | 複数の砲台が集中砲撃 |
| 1982 | 거대한 고목이 솟아 주변을 휩쓸고 파편을 흩뿌림 | A giant ancient tree rises, sweeping the area and scattering splinters | 巨大な古木がそびえ立ち、周囲をなぎ払って破片をまき散らす |
| 1983 | 망치로 바닥을 내리쳐 넓은 충격파 | Slams the ground with the hammer for a wide shockwave | ハンマーで地面を叩きつけ、広い衝撃波を起こす |
| 1984 | 전방 넓은 범위에 거대한 수정 기둥 | Giant crystal pillars across a wide area ahead | 前方の広範囲に巨大な水晶の柱 |

**화면: 게임 데이터: 레벨업 카드**

| # | 한국어 | English | 日本語 |
|---|---|---|---|
| 1985 | {0}마리 연쇄, 피해 {1} | Chains {0} enemies, DMG {1} | {0}体に連鎖、ダメージ {1} |
| 1986 | 경험치 획득량 +6% | XP gain +6% | 経験値獲得量+6% |
| 1987 | 공격 범위 +6% | Attack Range +6% | 攻撃範囲+6% |
| 1988 | 0.3초 뒤 화염 한 번 더 | One more blast 0.3s later | 0.3秒後にもう一度火炎 |
| 1989 | 가까운 적에게 얼음 파편, 피해 {0}, 맞으면 {1} 느려짐 | Ice shard at the nearest enemy, damage {0}, slows {1} on hit | 近くの敵に氷の破片、ダメージ{0}、命中すると{1}スロー |
| 1990 | 범위와 각도 +20% | Area and angle +20% | 範囲と角度+20% |
| 1991 | 스킬 재사용 대기 −5%, 기본 공격은 빼고 | Skill cooldown −5%, not Basic Attack | スキルの再使用待機−5%（通常攻撃を除く） |
| 1992 | 스킬 피해 +8%, 기본 공격은 빼고 | Skill damage +8%, not Basic Attack | スキルダメージ+8%（通常攻撃を除く） |
| 1993 | 적 {0}마리 사이를 튀는 번개, 피해 {1} | Lightning bounces between {0} enemies, damage {1} | 敵{0}体の間を跳ねる雷、ダメージ{1} |
| 1994 | 주위를 도는 보주 1개, 닿으면 피해 {0} | 1 orb circles you, damage {0} on touch | 周囲を回るオーブ1個、触れるとダメージ{0} |
| 1995 | 최대 HP +10%, 늘어난 만큼 회복 | Max HP +10%, heals the added amount | 最大HP+10%、増えた分を回復 |
| 1996 | 치명타 확률 +3%, 치명타는 150% 피해 | Crit chance +3%, crits deal 150% damage | クリティカル率+3%、クリティカルは150%ダメージ |
| 1997 | 피해 {0}, 범위와 밀쳐내기 증가, 간격 {1} | Damage {0}, more area and push, interval {1} | ダメージ{0}、範囲と押し返しが増加、間隔{1} |
| 1998 | 화상, 3초 동안 초당 공격력 20%, 3번까지 겹침 | Burn, 20% ATK per second for 3s, stacks up to 3 | 火傷、3秒間毎秒攻撃力の20%、3回まで重なる |
| 1999 | {0}마다 앞쪽으로 화염, 피해 {1} | Fire ahead every {0}, damage {1} | {0}ごとに前方へ火炎、ダメージ{1} |
| 2000 | {0}마다 적이 몰린 곳에 운석, 피해 {1} | Meteor where enemies gather every {0}, damage {1} | {0}ごとに敵が集まった場所へ隕石、ダメージ{1} |
| 2001 | {0}마다 주변 회오리로 적을 밀쳐냄, 피해 {1} | Whirlwind pushes nearby enemies every {0}, damage {1} | {0}ごとに周囲の竜巻で敵を押し返す、ダメージ{1} |
| 2002 | 받는 피해 −4% | Damage Taken −4% | 被ダメージ −4% |
| 2003 | 보주 {0}개, 피해 {1}, 더 빠르게 회전 | {0} orbs, {1} damage, faster spin | オーブ{0}個、ダメージ{1}、より速く回転 |
| 2004 | 용의 만찬 | Dragon's Feast | 竜の晩餐 |
| 2005 | 이동 속도 +5% | Move Speed +5% | 移動速度 +5% |
| 2006 | 체력 30% 회복 | Restore 30% HP | HP30%回復 |
| 2007 | 폭풍의 날개 | Storm Wings | 嵐の翼 |
| 2008 | 피해량 +20% | Damage +20% | ダメージ量+20% |

**화면: 게임 데이터: 룬**

| # | 한국어 | English | 日本語 |
|---|---|---|---|
| 2009 | HP 50% 이하일 때 피해 | Damage at ≤50% HP | HP50%以下のときのダメージ |
| 2010 | 스킬 재사용 대기시간 감소 | Skill Cooldown Reduction | スキル再使用待機時間減少 |
| 2011 | 액티브 스킬 추가 발동 확률 | Active Skill Extra Cast Chance | アクティブスキル追加発動確率 |
| 2012 | 연쇄 피해 감소 완화 | Chain Falloff Reduction | 連鎖ダメージ減衰緩和 |
| 2013 | 처치 시 HP 2% 회복 확률 | 2% HP heal chance on kill | 撃破時にHP2%回復する確率 |

**화면: 게임 데이터: 룬(특수 스킬)**

| # | 한국어 | English | 日本語 |
|---|---|---|---|
| 2014 | 10초마다 주변 3m 피해(공격력 150%) | Every 10s, 3m DMG around you (150% ATK) | 10秒ごとに周囲3mにダメージ（攻撃力150%） |
| 2015 | 15초마다 3초 동안 받는 피해 −40% | Every 15s, −40% DMG taken for 3s | 15秒ごとに3秒間、被ダメージ −40% |
| 2016 | 20초마다 6초 동안 공격력 +25% | Every 20s, +25% ATK for 6s | 20秒ごとに6秒間、攻撃力 +25% |
| 2017 | HP 50% 이하일 때 피해 +20% | +20% DMG at 50% HP or less | HP50%以下のときダメージ +20% |
| 2018 | 고대의 눈 | Ancient Eye | 古代の眼 |
| 2019 | 골드 획득 보너스 | Gold bonus | ゴールド獲得ボーナス |
| 2020 | 공격 주기 −8% | Attack cycle −8% | 攻撃周期−8% |
| 2021 | 낮은 HP에서 공격력 증가 | ATK up at low HP | HPが低いと攻撃力アップ |
| 2022 | 둔화 세기 +30% | Slow strength +30% | スローの強さ +30% |
| 2023 | 마력 폭발 | Arcane Burst | 魔力爆発 |
| 2024 | 맹독의 낙인 | Toxic Brand | 猛毒の烙印 |
| 2025 | 번개 연쇄 횟수 증가 | More lightning chains | 雷の連鎖回数増加 |
| 2026 | 스킬 쿨타임 감소 | Skill cooldown down | スキルクールタイム減少 |
| 2027 | 액티브 스킬 발동 시 15% 확률로 한 번 더 | 15% chance to trigger Active skills again | アクティブスキル発動時、15%の確率でもう一度発動 |
| 2028 | 액티브·전용 액티브 재사용 대기시간 −10% | Active · Signature cooldown −10% | アクティブ・専用アクティブの再使用待機時間 −10% |
| 2029 | 연쇄 공격 +1회 | Chain +1 | 連鎖攻撃+1回 |
| 2030 | 용의 분노 | Dragon's Fury | 竜の怒り |
| 2031 | 이동·공격속도 증가 | Move · attack speed up | 移動・攻撃速度アップ |
| 2032 | 이동속도 +8%, 기본 공격 주기 −8% | Move Speed +8%, Basic Attack interval −8% | 移動速度 +8%、通常攻撃の間隔 −8% |
| 2033 | 일부 스킬 추가 발동 | Some skills trigger extra | 一部スキルが追加発動 |
| 2034 | 일정 시간 공격력 증가 | ATK up for a duration | 一定時間攻撃力アップ |
| 2035 | 일정 확률 HP 회복 | Chance to restore HP | 一定確率でHP回復 |
| 2036 | 적 둔화 강화 | Stronger enemy Slow | 敵のスロー強化 |
| 2037 | 전투 골드 +10% | Battle Gold +10% | 戦闘ゴールド +10% |
| 2038 | 주변 광역 피해 | AoE damage around you | 周囲に範囲ダメージ |
| 2039 | 중독 시간 +50% | Poison duration +50% | 毒の時間 +50% |
| 2040 | 중독 지속시간 증가 | Longer Poison | 毒の持続時間アップ |
| 2041 | 짧은 시간 피해 감소 | Brief DMG reduction | 短時間ダメージ軽減 |
| 2042 | 처치 시 2% 확률로 최대 HP 2% 회복 | 2% chance on kill to restore 2% max HP | 撃破時2%の確率で最大HPの2%回復 |
| 2043 | 최대 HP +10%(드래곤은 밀려나지 않아 넉백 저항은 효과 없음) | Max HP +10% (dragons can't be knocked back, so knockback resist has no effect) | 最大HP +10%（ドラゴンは押し戻されないため、ノックバック耐性は効果なし） |

### 파트 12/16

**화면: 게임 데이터: 룬(특수 스킬)**

| # | 한국어 | English | 日本語 |
|---|---|---|---|
| 2044 | 최대 HP·넉백 저항 | Max HP · Knockback resist | 最大HP・ノックバック耐性 |
| 2045 | 치명타 확률 +8%p | Crit Rate +8%p | クリティカル率 +8%p |
| 2046 | 치명타 확률 증가 | Crit Rate up | クリティカル率アップ |
| 2047 | 쿨타임 감소 | Cooldown Reduction | クールタイム短縮 |
| 2048 | 폭풍의 축복 | Storm's Blessing | 嵐の祝福 |
| 2049 | 화상 피해 +50% | Burn damage +50% | 火傷ダメージ+50% |
| 2050 | 화상 피해 강화 | Stronger Burn | 火傷ダメージ強化 |

**화면: 게임 데이터: 매우 어려움 단계**

| # | 한국어 | English | 日本語 |
|---|---|---|---|
| 2051 | 보스 공격 범위 +10%(예고 시간 그대로) | Boss attack range +10% (same warning time) | ボスの攻撃範囲+10%（予告時間はそのまま） |
| 2052 | 검은 서막 | Black Prelude | 黒き序幕 |
| 2053 | 이중 협공 | Double Pincer | 二重の挟撃 |
| 2054 | 불타는 전장 | Burning Battlefield | 燃える戦場 |
| 2055 | 쌍둥이의 분노 | Wrath of the Twins | 双子の怒り |
| 2056 | 두 왕의 결투 | Duel of Two Kings | 二人の王の決闘 |
| 2057 | 끝없는 추격 | Endless Chase | 終わりなき追撃 |
| 2058 | 완전 포위 | Total Siege | 完全包囲 |
| 2059 | 재의 들판 | Fields of Ash | 灰の野 |
| 2060 | 붉은 오라 | Crimson Aura | 紅のオーラ |
| 2061 | 쌍왕 격돌 | Clash of Twin Kings | 双王激突 |
| 2062 | 조여 오는 벽 | Closing Walls | 迫りくる壁 |
| 2063 | 반격의 반격 | Counter to the Counter | 反撃の反撃 |
| 2064 | 생존 한계 | Survival Limit | 生存限界 |
| 2065 | 폭풍 쌍격 | Twin Tempest | 嵐の双撃 |
| 2066 | 광기의 전장 | Battlefield of Madness | 狂気の戦場 |
| 2067 | 메아리 지옥 | Echo Inferno | 残響地獄 |
| 2068 | 지휘관의 최후 | The Commanders' End | 指揮官の最期 |
| 2069 | 절망의 생존 | Survive the Despair | 絶望の生存 |
| 2070 | 마지막 관문 | The Last Gate | 最後の関門 |
| 2071 | + 보스 50% 가속 | + Boss speeds up at 50% | + ボス50%で加速 |
| 2072 | + 보스 범위 +10% | + Boss area +10% | + ボス範囲+10% |
| 2073 | + 엘리트 강화·보스 범위 +10% | + Elite enrage · Boss area +10% | + エリート強化・ボス範囲+10% |
| 2074 | + 보스 광폭화·엘리트 강화·범위 +10% | + Boss enrage · Elite enrage · Area +10% | + ボス狂暴化・エリート強化・範囲+10% |
| 2075 | 균열의 해안 | Rift Coast | 亀裂の海岸 |
| 2076 | 와류 지옥 | Maelstrom Inferno | 渦潮地獄 |
| 2077 | 심연의 쌍왕 | Twin Kings of the Abyss | 深淵の双王 |
| 2078 | 폭풍 회로 | Storm Circuit | 嵐の回路 |
| 2079 | 유리 지옥 | Glass Inferno | 硝子地獄 |
| 2080 | 거울 지옥 | Mirror Inferno | 鏡地獄 |
| 2081 | 정오의 지옥 | Noon Inferno | 正午の地獄 |
| 2082 | 모래 무덤 | Sand Grave | 砂の墓 |
| 2083 | 추락하는 하늘 | Falling Sky | 墜ちる空 |
| 2084 | 꿈의 끝 | Dream's End | 夢の終わり |
| 2085 | 녹슨 톱니 지옥 | Rusted Gear Inferno | 錆びた歯車地獄 |
| 2086 | 용광로 지옥 | Furnace Inferno | 溶鉱炉地獄 |
| 2087 | 병기고 지옥 | Armory Inferno | 兵器庫地獄 |
| 2088 | 시계탑 지옥 | Clocktower Inferno | 時計塔地獄 |
| 2089 | 멈춘 심장 | The Stopped Heart | 止まった心臓 |
| 2090 | 풀려난 사슬 | Unbound Chains | 解き放たれた鎖 |
| 2091 | 풀려난 사슬 지옥 | Unbound Chains Inferno | 解き放たれた鎖地獄 |
| 2092 | 납골당 지옥 | Ossuary Inferno | 納骨堂地獄 |
| 2093 | 망각의 강 지옥 | Oblivion River Inferno | 忘却の川地獄 |
| 2094 | 마지막 봉인 지옥 | Last Seal Inferno | 最後の封印地獄 |

**화면: 게임 데이터: 보스 2페이즈**

| # | 한국어 | English | 日本語 |
|---|---|---|---|
| 2095 | 가시뿌리 폭발(6방향 직선) | Thornroot Burst (6-way lines) | 棘根の爆発（6方向直線） |
| 2096 | 눈보라 강림(주변 7곳·둔화) | Blizzard Descent (7 spots around · Slow) | 吹雪降臨（周囲7か所・スロー） |
| 2097 | 달그림자 소용돌이(회전 탄막 3번) | Moonshadow Vortex (3 spinning barrages) | 月影の渦（回転弾幕3回） |
| 2098 | 마수왕의 포효(연속 고리 3번) | Beast King's Roar (3 rings in a row) | 魔獣王の咆哮（連続リング3回） |
| 2099 | 망령 진군(연속 고리 3번) | Wraith March (3 rings in a row) | 亡霊進軍（連続リング3回） |
| 2100 | 봉인 해방(연속 고리 4번) | Seal Release (4 rings in a row) | 封印解放（連続リング4回） |
| 2101 | 빙결 가시길(이어지는 얼음 가시 6곳·둔화) | Frost Spike Trail (6 ice spikes in a line · Slow) | 氷結の棘道（連なる氷の棘6か所・スロー） |
| 2102 | 서리 팔방검(8방향 직선) | Frost Eightfold Blade (8-way lines) | 霜の八方剣（8方向直線） |
| 2103 | 수정 공명(연속 고리 3번) | Crystal Resonance (3 rings in a row) | 水晶共鳴（連続リング3回） |
| 2104 | 영혼 소용돌이(회전 탄막 3번) | Soul Vortex (3 spinning barrages) | 魂の渦（回転弾幕3回） |
| 2105 | 용광로 분출(회전 탄막 3번, 12발) | Furnace Eruption (3 spinning barrages, 12 shots) | 溶鉱炉噴出（回転弾幕3回・12発） |
| 2106 | 용염 행진(이어지는 화염 7곳) | Dragonflame March (7 flames in a line) | 竜炎行進（連なる炎7か所） |
| 2107 | 유성우(주변 8곳) | Meteor Shower (8 spots around) | 流星雨（周囲8か所） |
| 2108 | 저주왕의 칙령(회전 탄막 3번) | Cursed King's Decree (3 spinning barrages) | 呪王の勅令（回転弾幕3回） |
| 2109 | 저주의 행렬(이어지는 저주 폭발 7곳) | Procession of Curses (7 curse blasts in a line) | 呪いの行列（連なる呪い爆発7か所） |
| 2110 | 전군 돌격(드래곤 쪽으로 이어지는 폭격 6곳) | All-Out Charge (6 strikes toward the dragon) | 全軍突撃（ドラゴンへ連なる爆撃6か所） |
| 2111 | 태양 광휘(8방향 빛줄기) | Solar Radiance (8-way light beams) | 太陽の光輝（8方向光線） |
| 2112 | 포자 대폭발(주변 6곳·둔화) | Spore Burst (6 spots around · Slow) | 胞子大爆発（周囲6か所・スロー） |
| 2113 | 피의 울부짖음(고리 충격파) | Blood Howl (ring shockwave) | 血の咆哮（リング衝撃波） |
| 2114 | 화염 팔방참(8방향 직선) | Flame Eightfold Slash (8-way lines) | 炎の八方斬（8方向直線） |
| 2115 | 엇갈린 닻(진자 5번) | Crossed Anchors (5 swings) | 交差する錨（振り子5回） |
| 2116 | 대와류(회전 탄막) | Great Maelstrom (spiral barrage) | 大渦潮（回転弾幕） |
| 2117 | 산란기(새끼 5) | Spawning Season (5 hatchlings) | 産卵期（子5体） |
| 2118 | 폭풍 회로(8방향 직선) | Storm Circuit (8-way lines) | 嵐の回路（8方向直線） |
| 2119 | 독침 폭우(흩어진 원 7) | Stinger Downpour (7 scattered circles) | 毒針の豪雨（散らばる円7） |
| 2120 | 거울의 미궁(분신) | Mirror Maze (clones) | 鏡の迷宮（分身） |
| 2121 | 정오의 심판(안전 원) | Noon Judgment (safe circle) | 正午の審判（安全円） |
| 2122 | 왕릉의 폭풍(이어지는 원 7) | Tomb Storm (7 chained circles) | 王陵の嵐（連なる円7） |
| 2123 | 역류하는 하늘(회전 탄막 4) | Reversing Sky (4 spiral waves) | 逆流する空（回転弾幕4） |
| 2124 | 꿈의 붕괴(3페이즈) | Dream Collapse (3 phases) | 夢の崩壊（第3形態） |
| 2125 | 톱니 팔방참(8방향 직선) | Gear Octaslash (8-way lines) | 歯車八方斬（8方向直線） |
| 2126 | 증기 분출(회전 탄막 3번) | Steam Burst (3 spinning barrages) | 蒸気噴出（回転弾幕3回） |
| 2127 | 포격 행진(이어지는 폭격 6곳) | Barrage March (6 chained blasts) | 砲撃行進（連なる爆撃6か所） |
| 2128 | 종소리(연속 고리 3번) | Toll of Bells (3 rings in a row) | 鐘の音（連続リング3回） |
| 2129 | 증기 팔방포(8방향 직선) | Steam Octacannon (8-way lines) | 蒸気八方砲（8方向直線） |
| 2130 | 봉인 말뚝(흩어진 원 5) | Seal Stakes (5 scattered circles) | 封印の杭（散らばる円5） |
| 2131 | 메아리 소용돌이(회전 탄막 4) | Echo Vortex (4 spinning barrages) | 残響の渦（回転弾幕4） |
| 2132 | 뼈 창 행렬(이어지는 직선 3) | Bone Spear March (3 chained lines) | 骨槍の行列（連なる直線3） |
| 2133 | 대잠행(솟구침 4번) | Great Burrow (4 eruptions) | 大潜行（噴き上がり4回） |
| 2134 | 봉인 붕괴(3페이즈) | Seal Collapse (phase 3) | 封印崩壊（第3形態） |

**화면: 게임 데이터: 선물 캠페인**

| # | 한국어 | English | 日本語 |
|---|---|---|---|
| 2135 | Dragon Force 출시 기념 선물 | Dragon Force Launch Gift | ドラゴン遊撃隊 リリース記念プレゼント |
| 2136 | [시험] 운영자 루비 선물 | [Test] Admin Ruby Gift | [テスト] 運営からのルビープレゼント |
| 2137 | [시험] 점검 보상 골드 | [Test] Maintenance Gold | [テスト] メンテナンス補償ゴールド |
| 2138 | [시험] 행동력 선물 | [Test] Energy Gift | [テスト] スタミナプレゼント |
| 2139 | 개발용 시험 선물입니다. | This is a test gift for development. | 開発用のテストプレゼントです。 |
| 2140 | 드래곤 특공대의 첫 모험을 함께해 주셔서 감사합니다! 출시 기념 루비 1,000개를 받아 주세요. | Thank you for joining Dragon Force on its first adventure! Please accept 1,000 Rubies to celebrate our launch. | ドラゴン遊撃隊の最初の冒険にご参加いただきありがとうございます！リリース記念のルビー1,000個をお受け取りください。 |

**화면: 게임 데이터: 스킨**

| # | 한국어 | English | 日本語 |
|---|---|---|---|
| 2141 | 그림자 발자국 | Shadow Steps | 影の足あと |
| 2142 | 꽃잎 발자국 | Petal Steps | 花びらの足あと |
| 2143 | 눈꽃 결정이 반짝이는 하늘빛 망토 | A sky-blue cape glittering with snow crystals | 雪の結晶がきらめく空色のマント |
| 2144 | 반짝이는 별가루가 흩날린다 | Sparkling stardust scatters | きらめく星屑が舞い散る |
| 2145 | 밤하늘처럼 별이 흐르는 망토 | A cape with stars flowing like the night sky | 夜空のように星が流れるマント |
| 2146 | 번개 발자국 | Lightning Steps | 雷の足あと |
| 2147 | 별가루 발자국 | Stardust Steps | 星屑の足あと |
| 2148 | 별빛 망토 | Starlight Cape | 星明かりのマント |
| 2149 | 보랏빛 연기가 남았다 사라진다 | Violet smoke lingers, then fades | 紫の煙が残って消える |
| 2150 | 분홍 꽃잎이 흩어진다 | Pink petals scatter | ピンクの花びらが舞い散る |
| 2151 | 불꽃 발자국 | Flame Steps | 炎の足あと |
| 2152 | 불꽃왕의 망토 | Flame King's Cape | 炎王のマント |
| 2153 | 서리 발자국 | Frost Steps | 霜の足あと |
| 2154 | 서리 왕관 망토 | Frost Crown Cape | 霜の王冠のマント |
| 2155 | 지나간 자리에 눈꽃이 피었다 녹는다 | Snowflakes bloom and melt in your wake | 通った跡に雪の花が咲いては溶ける |
| 2156 | 지나간 자리에 작은 불꽃이 남는다 | Small flames linger in your wake | 通った跡に小さな炎が残る |
| 2157 | 진홍 비단에 금실 불꽃 무늬 | Crimson silk with gold-thread flame patterns | 真紅の絹に金糸の炎模様 |
| 2158 | 푸른 전기 불꽃이 튄다 | Blue sparks crackle | 青い電気の火花が散る |
| 2159 | 성야의 망토 | Holy Night Cape | 聖夜のマント |
| 2160 | 극광 발자국 | Aurora Footprints | 極光の足あと |
| 2161 | 황금 종 발자국 | Golden Bell Footprints | 黄金の鈴の足あと |
| 2162 | 눈꽃 털 장식과 금빛 별이 수놓인 초록 벨벳 망토 | Green velvet cape with snowy fur trim and golden stars | 雪の毛皮飾りと金色の星を刺繍した緑のベルベットマント |
| 2163 | 초록·보랏빛 오로라가 물결친다 | Green and violet aurora ripples behind you | 緑と紫のオーロラが波打つ |
| 2164 | 반짝이는 금빛 종이 딸랑인다 | Shiny golden bells jingle as you fly | きらめく金色の鈴がチリンと鳴る |

**화면: 게임 데이터: 어려움 단계**

| # | 한국어 | English | 日本語 |
|---|---|---|---|
| 2165 | 강화 엘리트 | Empowered Elite | 強化エリート |
| 2166 | 광폭화 전투 | Berserk Battle | 狂暴化バトル |
| 2167 | 두 번째 엘리트 2마리(다른 위치·시간차) | Second Elite x2 (different spots, staggered) | 2番目のエリート2体（別の位置・時間差） |
| 2168 | 두 보스의 등장 | Twin Bosses Arrive | 2体のボスの登場 |
| 2169 | 보스 2마리 · 50% 강화 · 한 마리 처치 시 최종 광폭화 | 2 Bosses · Empowered at 50% · Final berserk when one falls | ボス2体・50%で強化・1体撃破時に最終暴走 |
| 2170 | 보스 2마리 · 한 마리 처치 시 남은 보스 공격속도 +10% | 2 Bosses · Survivor gains +10% attack speed when one falls | ボス2体・1体撃破時に残ったボスの攻撃速度 +10% |
| 2171 | 보스 2마리 서로 다른 패턴 · 한 마리 처치 시 +15% | 2 Bosses with different patterns · +15% when one falls | ボス2体がそれぞれ異なるパターン・1体撃破時 +15% |
| 2172 | 보스 2마리 패턴 번갈아 · 각 60% | 2 Bosses alternate patterns · 60% HP each | ボス2体が交互にパターン・各60% |
| 2173 | 보스 2마리(양쪽 등장, 공격 번갈아) · 각 체력 65% | 2 Bosses (both sides, alternating attacks) · 65% HP each | ボス2体（両側から登場、交互に攻撃）・各HP 65% |
| 2174 | 보스 2마리: 근거리 담당 · 원거리 담당 · 각 60% | 2 Bosses: melee · ranged · 60% HP each | ボス2体：近距離担当・遠距離担当・各60% |
| 2175 | 보스 HP 40% 이하 광폭화(공격속도 +15%) | Boss berserks at ≤40% HP (+15% attack speed) | ボスHP 40%以下で暴走（攻撃速度 +15%） |
| 2176 | 보스 HP 50% 이하 공격 간격 −10% | Boss attack interval −10% at ≤50% HP | ボスHP 50%以下で攻撃間隔 −10% |
| 2177 | 보스 HP 70%·35%에서 범위 공격(안전지대 있음) | Boss area attack at 70%·35% HP (safe zone provided) | ボスHP 70%・35%で範囲攻撃（安全地帯あり） |
| 2178 | 보스 공격 뒤 잠시 남는 위험 지대 | Boss attacks leave lingering danger zones | ボスの攻撃後、しばらく危険地帯が残る |
| 2179 | 보스 원거리 공격이 부채꼴로(+2발) | Boss ranged attacks fan out (+2 shots) | ボスの遠距離攻撃が扇状に（+2発） |
| 2180 | 보스 일부 공격 연속 2회 | Some boss attacks hit twice in a row | ボスの一部の攻撃が2連続 |
| 2181 | 생존의 시험 | Trial of Survival | 生存の試練 |
| 2182 | 쌍둥이 엘리트 | Twin Elites | 双子のエリート |
| 2183 | 압박의 시작 | The Pressure Begins | 圧迫の始まり |
| 2184 | 엘리트 2마리 좌우 협공(공격 간격 분리) | 2 Elites flank from left and right (staggered attacks) | エリート2体が左右から挟撃（攻撃間隔をずらす） |
| 2185 | 엘리트 2마리씩 · 한 마리 처치 시 남은 엘리트 +10% 속도 | 2 Elites each · Survivor gains +10% speed when one falls | エリート2体ずつ・1体撃破で残りのエリートの速度+10% |
| 2186 | 엘리트 HP 50% 이하 공격 주기 −10%(붉은 오라) | Elite attack cycle −10% at ≤50% HP (red aura) | エリートのHP50%以下で攻撃周期−10%（赤いオーラ） |
| 2187 | 엘리트 공격 뒤 짧은 지연 2차 공격 | Elite attacks followed by a delayed 2nd strike | エリートの攻撃後、少し遅れて2撃目 |
| 2188 | 엘리트 추격속도 +10% | Elite chase speed +10% | エリートの追跡速度+10% |
| 2189 | 엘리트가 번갈아 주기적 범위 공격 | Elites take turns with periodic area attacks | エリートが交互に定期的な範囲攻撃 |
| 2190 | 엘리트의 반격 | Elite Counterattack | エリートの反撃 |
| 2191 | 위험한 전장 | Perilous Battlefield | 危険な戦場 |
| 2192 | 이중 보스 격돌 | Double Boss Clash | ダブルボス激突 |
| 2193 | 좁아진 전장 | Shrinking Battlefield | 狭まった戦場 |
| 2194 | 지휘관의 협공 | Commanders' Pincer | 指揮官の挟撃 |
| 2195 | 첫 번째 시련 | The First Trial | 最初の試練 |
| 2196 | 최종 관문 | The Final Gate | 最終関門 |
| 2197 | 최후의 생존 | Last Survival | 最後の生存 |
| 2198 | 추격전 | The Chase | 追撃戦 |
| 2199 | 포위 공격 | Under Siege | 包囲攻撃 |
| 2200 | 폭풍 협공 | Storm Pincer | 嵐の挟撃 |
| 2201 | 협공의 시작 | The Pincer Begins | 挟撃の始まり |
| 2202 | 폭풍의 해안 | Storm Coast | 嵐の海岸 |
| 2203 | 소용돌이 협공 | Whirlpool Pincer | 渦潮の挟撃 |
| 2204 | 심해의 쌍왕 | Twin Kings of the Deep | 深海の双王 |
| 2205 | 번개의 공명 | Lightning Resonance | 雷の共鳴 |
| 2206 | 유리 관문 | Glass Gate | 硝子の関門 |
| 2207 | 신기루 쌍왕 | Twin Mirage Kings | 蜃気楼の双王 |
| 2208 | 정오의 가속 | Noon Acceleration | 正午の加速 |
| 2209 | 왕릉의 쌍둥이 | Twins of the Tomb | 王墓の双子 |
| 2210 | 뒤집힌 탄막 | Inverted Barrage | 逆さまの弾幕 |
| 2211 | 꿈의 종언 | End of the Dream | 夢の終焉 |
| 2212 | 보스 2마리: 근거리·원거리 · 한 마리 처치 시 +10% | 2 Bosses: Melee & Ranged · +10% when one falls | ボス2体：近距離・遠距離・1体撃破時 +10% |
| 2213 | 보스 HP 70%·40%에서 범위 공격(안전지대 있음) | Boss area attacks at 70% & 40% HP (safe zone included) | ボスのHP 70%・40%で範囲攻撃（安全地帯あり） |
| 2214 | 3페이즈 최종보스 · 엘리트 지연 2차 공격 | 3-phase final boss · Elites strike twice with a delay | 3形態の最終ボス・エリートの遅延2次攻撃 |
| 2215 | 녹슨 톱니의 시련 | Trial of Rusted Gears | 錆びた歯車の試練 |
| 2216 | 꺼지지 않는 용광로 | Undying Furnace | 消えない溶鉱炉 |
| 2217 | 병기고의 쌍왕 | Twin Lords of the Armory | 兵器庫の双王 |
| 2218 | 보스 2마리 · 엘리트 HP 50% 이하 공격 주기 −10% | 2 Bosses · Elites attack 10% faster below 50% HP | ボス2体・エリートのHP50%以下で攻撃間隔 −10% |
| 2219 | 시계탑 탄막 | Clocktower Barrage | 時計塔の弾幕 |
| 2220 | 엘리트 지연 2차 공격 | Elite delayed second strike | エリートの遅延2次攻撃 |
| 2221 | 울리는 동굴 | Resounding Cavern | 響く洞窟 |

### 파트 13/16

**화면: 게임 데이터: 어려움 단계**

| # | 한국어 | English | 日本語 |
|---|---|---|---|
| 2222 | 두 여왕의 납골당 | Ossuary of Two Queens | 二人の女王の納骨堂 |
| 2223 | 보스 2마리 서로 다른 패턴 · 한 마리 처치 시 +10% | 2 bosses with different patterns · +10% when one falls | ボス2体が異なるパターン・1体撃破時 +10% |
| 2224 | 망각의 물살 | Currents of Oblivion | 忘却の流れ |

**화면: 게임 데이터: 연구소 성장**

| # | 한국어 | English | 日本語 |
|---|---|---|---|
| 2225 | 경험치 흡수 강화 | XP Pickup Boost | 経験値吸収強化 |
| 2226 | 공격력 강화 | Attack Boost | 攻撃力強化 |
| 2227 | 기본 보상 | Base Reward | 基本報酬 |
| 2228 | 모든 공격 피해 | All Attack Damage | 全攻撃ダメージ |
| 2229 | 보석 획득 반경 | Gem Pickup Radius | ジェム獲得範囲 |
| 2230 | 비행속도 강화 | Flight Speed Boost | 飛行速度強化 |
| 2231 | 생존 보상({0}초) | Survival Reward ({0}s) | 生存報酬（{0}秒） |
| 2232 | 생존 보상(클리어: 전체) | Survival Reward (Clear: full) | 生存報酬（クリア：全体） |
| 2233 | 용의 보물 +{0}% | Dragon's Treasure +{0}% | 竜の宝+{0}% |
| 2234 | 주운 골드(일반 적 {0}마리) | Gold Picked Up ({0} normal enemies) | 拾ったゴールド（通常の敵{0}体） |

**화면: 게임 데이터: 영구 성장**

| # | 한국어 | English | 日本語 |
|---|---|---|---|
| 2235 | 1회 튕김 | Bounce x1 | 1回跳ね返る |
| 2236 | 3번째 공격마다 1.5m 독구름(2.5초) | Every 3rd attack: 1.5m poison cloud (2.5s) | 3回目の攻撃ごとに1.5mの毒雲（2.5秒） |
| 2237 | 4번째 공격마다 2.2m 강철 폭발(150%) | Every 4th attack: 2.2m steel blast (150%) | 4回目の攻撃ごとに2.2mの鋼鉄爆発（150%） |
| 2238 | 4번째 공격마다 2.2m 독 폭발(100%) + 중독 | Every 4th attack: 2.2m poison blast (100%) + Poison | 4回目の攻撃ごとに2.2mの毒爆発（100%）+ 毒 |
| 2239 | 4번째 공격마다 2.2m 마력 폭발(140%) | Every 4th attack: 2.2m arcane blast (140%) | 4回目の攻撃ごとに2.2mの魔力爆発（140%） |
| 2240 | 4번째 공격마다 2.2m 번개 폭발(130%) + 감전 | Every 4th attack: 2.2m lightning blast (130%) + Shock | 4回目の攻撃ごとに2.2mの雷爆発（130%）+ 感電 |
| 2241 | 4번째 공격마다 2.2m 빛 폭발(130%) | Every 4th attack: 2.2m light blast (130%) | 4回目の攻撃ごとに2.2mの光爆発（130%） |
| 2242 | 4번째 공격마다 2.2m 빛 폭발(150%) | Every 4th attack: 2.2m light blast (150%) | 4回目の攻撃ごとに2.2mの光爆発（150%） |
| 2243 | 4번째 공격마다 2.2m 시간 폭발(140%) | Every 4th attack: 2.2m time blast (140%) | 4回目の攻撃ごとに2.2mの時間爆発（140%） |
| 2244 | 4번째 공격마다 2.2m 얼음 폭발(120%) + 둔화 | Every 4th attack: 2.2m ice blast (120%) + Slow | 4回目の攻撃ごとに2.2mの氷爆発（120%）+ スロー |
| 2245 | 4번째 공격마다 2.2m 폭풍(110%) | Every 4th attack: 2.2m storm (110%) | 4回目の攻撃ごとに2.2mの嵐（110%） |
| 2246 | 4번째 공격마다 2.4m 극광 폭발(150%) | Every 4th attack: 2.4m aurora blast (150%) | 4回目の攻撃ごとに2.4mの極光爆発（150%） |
| 2247 | 4번째 공격마다 2.4m 꽃 폭발(150%) + 속박 | Every 4th attack: 2.4m flower blast (150%) + Root | 4回目の攻撃ごとに2.4mの花爆発（150%）+ 拘束 |
| 2248 | 4번째 공격마다 2.4m 대지 폭발(120%) + 밀쳐냄 | Every 4th attack: 2.4m earth blast (120%) + knockback | 4回目の攻撃ごとに2.4mの大地爆発（120%）+ ノックバック |
| 2249 | 4번째 공격마다 2.4m 암흑 폭발(150%) | Every 4th attack: 2.4m dark blast (150%) | 4回目の攻撃ごとに2.4mの暗黒爆発（150%） |
| 2250 | 4번째 공격마다 2.4m 진홍 폭발(160%) | Every 4th attack: 2.4m crimson blast (160%) | 4回目の攻撃ごとに2.4mの真紅爆発（160%） |
| 2251 | 4번째 공격마다 2.6m 음파 폭발(140%) | Every 4th attack: 2.6m sonic blast (140%) | 4回目の攻撃ごとに2.6mの音波爆発（140%） |
| 2252 | 4번째 공격마다 2.6m 중력 폭발(160%) | Every 4th attack: 2.6m gravity blast (160%) | 4回目の攻撃ごとに2.6mの重力爆発（160%） |
| 2253 | 4번째 공격마다 2.6m 해일(120%) + 둔화 | Every 4th attack: 2.6m tidal wave (120%) + Slow | 4回目の攻撃ごとに2.6mの津波（120%）+ スロー |
| 2254 | 4번째 공격마다 첫 적중 지점 2m 폭발(120%) + 화상 | Every 4th attack: 2m blast at first hit (120%) + Burn | 4回目の攻撃ごとに最初の命中地点で2mの爆発（120%）+ 火傷 |
| 2255 | 4초마다 3.4m 파도(100%) | Every 4s: 3.4m wave (100%) | 4秒ごとに3.4mの波（100%） |
| 2256 | 5번째 공격마다 2.4m 모래 폭발(160%) + 약화 | Every 5th attack: 2.4m sand blast (160%) + Weaken | 5回目の攻撃ごとに2.4mの砂爆発（160%）+ 弱体化 |
| 2257 | 5초마다 드래곤 주위 3m 파도(80%) | Every 5s: 3m wave around the dragon (80%) | 5秒ごとにドラゴンの周囲3mに波（80%） |
| 2258 | HP 30% 이하 적 추가 피해 +10%p | +10%p damage to enemies at ≤30% HP | HP30%以下の敵への追加ダメージ +10%p |
| 2259 | 감전 강화 | Shock Boost | 感電強化 |
| 2260 | 감전 배율 +50% | Shock multiplier +50% | 感電倍率+50% |
| 2261 | 감전 폭발 | Shock Burst | 感電爆発 |
| 2262 | 강철 갑주 | Steel Plating | 鋼鉄の鎧 |
| 2263 | 강철 폭풍 | Steel Storm | 鋼鉄の嵐 |
| 2264 | 거대 해일 | Great Tidal Wave | 大津波 |
| 2265 | 고리 간격 −8% | Ring interval −8% | リング間隔−8% |
| 2266 | 고리 범위 +15% | Ring range +15% | リング範囲+15% |
| 2267 | 고리에 맞은 적 6% 확률 0.8초 기절 | Ring hits: 6% chance to Stun 0.8s | リングに当たった敵を6%の確率で0.8秒気絶 |
| 2268 | 공격 간격 −8% | Attack interval −8% | 攻撃間隔−8% |
| 2269 | 공허 갑주 | Void Plating | 虚空の鎧 |
| 2270 | 관통 +1 | Pierce +1 | 貫通+1 |
| 2271 | 관통 +1회 | Pierce +1 | 貫通+1回 |
| 2272 | 관통 +2 | Pierce +2 | 貫通+2 |
| 2273 | 관통 강화 | Pierce Boost | 貫通強化 |
| 2274 | 관통 피해↑ | Pierce DMG↑ | 貫通ダメージ↑ |
| 2275 | 관통↑ | Pierce↑ | 貫通↑ |
| 2276 | 광탄 +1 | Light Shot +1 | 光弾+1 |
| 2277 | 광탄 +1발 | Light Shot +1 | 光弾+1発 |
| 2278 | 광탄 피해↑ | Light Shot DMG↑ | 光弾ダメージ↑ |
| 2279 | 구슬 +1 | Orb +1 | オーブ+1 |
| 2280 | 구슬 +1개 | Orb +1 | オーブ+1個 |
| 2281 | 구슬 피해↑ | Orb DMG↑ | オーブダメージ↑ |
| 2282 | 극광 몸 | Aurora Body | 極光の体 |
| 2283 | 극광 폭발 | Aurora Burst | 極光爆発 |
| 2284 | 기본 공격 피해 +10% | Basic Attack DMG +10% | 通常攻撃ダメージ+10% |
| 2285 | 기본 공격 피해 +15% | Basic Attack DMG +15% | 通常攻撃ダメージ+15% |
| 2286 | 기절 확률 | Stun Chance | 気絶確率 |
| 2287 | 기절 확률 +6%p(전 레벨에 0.8초 기절) | Stun chance +6%p (0.8s Stun at all levels) | 気絶確率+6%p（全レベルで0.8秒気絶） |
| 2288 | 기절 확률↑ | Stun Chance↑ | 気絶確率↑ |
| 2289 | 꽃의 생기 | Bloom Vitality | 花の生気 |
| 2290 | 넉백 +30% | Knockback +30% | ノックバック+30% |
| 2291 | 넉백↑ | Knockback↑ | ノックバック↑ |
| 2292 | 넓은 고리 | Wide Ring | 広いリング |
| 2293 | 넓은 덩굴 | Wide Vines | 広いツタ |
| 2294 | 넓은 베기 | Wide Slash | 広い斬撃 |
| 2295 | 넓은 파편 | Wide Shards | 広い破片 |
| 2296 | 대지 폭발 | Earth Burst | 大地爆発 |
| 2297 | 던지는 간격 −8% | Throw interval −8% | 投げる間隔 −8% |
| 2298 | 덩굴 피해↑ | Vine DMG↑ | ツルダメージ↑ |
| 2299 | 독 피해↑ | Poison DMG↑ | 毒ダメージ↑ |
| 2300 | 독 확산 | Poison Spread | 毒拡散 |
| 2301 | 독액탄 +1 | Venom Shot +1 | 毒液弾 +1 |
| 2302 | 독액탄 +1발 | Venom Shot +1 | 毒液弾 +1発 |
| 2303 | 둔화 세기 +20% | Slow strength +20% | スローの強さ +20% |
| 2304 | 둔화·빙결 시간 +30% | Slow·Freeze duration +30% | スロー・凍結時間 +30% |
| 2305 | 둔화↑ | Slow↑ | スロー↑ |
| 2306 | 드래곤 주위 회전 칼날 2개(40%) | 2 spinning blades around the dragon (40%) | ドラゴンの周りを回る刃2つ（40%） |
| 2307 | 마력 피해↑ | Arcane DMG↑ | 魔力ダメージ↑ |
| 2308 | 마력탄 +1 | Arcane Shot +1 | 魔力弾 +1 |
| 2309 | 마력탄 +1발 | Arcane Shot +1 | 魔力弾 +1発 |
| 2310 | 만화경 폭발 | Kaleidoscope Burst | 万華鏡爆発 |
| 2311 | 맞힌 뒤 3.5m 안 다른 적에게 1회 튕김 | On hit, bounces once to another enemy within 3.5m | 命中後、3.5m以内の別の敵に1回跳ね返る |
| 2312 | 맞힌 자리 1.2m 모래 파편(40%) | 1.2m sand shards at impact (40%) | 命中地点に1.2mの砂の破片（40%） |
| 2313 | 맞힌 자리 1.2m 빛 파동(35%) | 1.2m light pulse at impact (35%) | 命中地点に1.2mの光の波動（35%） |
| 2314 | 맞힌 자리 1.2m 충격파(40%) | 1.2m shockwave at impact (40%) | 命中地点に1.2mの衝撃波（40%） |
| 2315 | 맞힌 자리 1.2m 파편(35%) | 1.2m shards at impact (35%) | 命中地点に1.2mの破片（35%） |
| 2316 | 모든 레벨에 감전 부여(받는 피해 +10%, 2초) | Shock at all levels (+10% damage taken, 2s) | 全レベルで感電を付与（被ダメージ +10%、2秒） |
| 2317 | 모래 +1발 | Sand +1 | 砂 +1発 |
| 2318 | 모래 파편 | Sand Shards | 砂の破片 |
| 2319 | 모래 피해↑ | Sand DMG↑ | 砂ダメージ↑ |
| 2320 | 물보라·파도 범위 +20% | Splash·wave range +20% | しぶき・波の範囲 +20% |
| 2321 | 물탄 +1 | Water Shot +1 | 水弾 +1 |
| 2322 | 물탄 +1발 | Water Shot +1 | 水弾 +1発 |
| 2323 | 바위탄 +1 | Boulder +1 | 岩弾 +1 |
| 2324 | 바위탄 +1발 | Boulder +1 | 岩弾 +1発 |
| 2325 | 받는 피해 −5% | Damage taken −5% | 被ダメージ −5% |
| 2326 | 방어↑ | Defense↑ | 防御↑ |
| 2327 | 번개탄 +1 | Lightning Shot +1 | 雷弾 +1 |
| 2328 | 번개탄 +1발 | Lightning Shot +1 | 雷弾 +1発 |
| 2329 | 범위 +15% | Range +15% | 範囲 +15% |
| 2330 | 범위↑ | Range↑ | 範囲↑ |
| 2331 | 베기 간격 −8% | Slash interval −8% | 斬撃間隔 −8% |
| 2332 | 베기 범위 +12% | Slash range +12% | 斬撃範囲 +12% |
| 2333 | 베기 피해↑ | Slash DMG↑ | 斬撃ダメージ↑ |
| 2334 | 분열 2개(각 30%) | Splits into 2 (30% each) | 2つに分裂（各30%） |
| 2335 | 분열 3개(각 35%)가 다른 적 추적 | Splits into 3 (35% each) that seek other enemies | 3つに分裂（各35%）し、別の敵を追尾 |
| 2336 | 분열 강화 | Split Boost | 分裂強化 |
| 2337 | 분열 탄환 | Splitting Shot | 分裂弾 |
| 2338 | 분열 확률↑ | Split Chance↑ | 分裂確率↑ |
| 2339 | 붉은 달 | Blood Moon | 赤い月 |
| 2340 | 빙결 시간↑ | Freeze Duration↑ | 氷結時間↑ |
| 2341 | 빙결 확률 +5%p(전 레벨에 1초 빙결) | Freeze chance +5%p (1s Freeze at all levels) | 氷結確率+5%p（全レベルで1秒氷結） |
| 2342 | 빙결 확률↑ | Freeze Chance↑ | 氷結確率↑ |
| 2343 | 빛 파동 | Light Pulse | 光の波動 |
| 2344 | 빛살 +1 | Light Ray +1 | 光線+1 |
| 2345 | 빛살 +1발 | Light Ray +1 | 光線+1発 |
| 2346 | 빛살 피해↑ | Light Ray DMG↑ | 光線ダメージ↑ |
| 2347 | 빛탄 +1 | Light Bolt +1 | 光弾+1 |
| 2348 | 빛탄 +1발 | Light Bolt +1 | 光弾+1発 |
| 2349 | 빠른 낫 | Swift Scythe | 素早い鎌 |
| 2350 | 빠른 반사 | Swift Reflex | 素早い反射 |
| 2351 | 빠른 빛 | Swift Light | 素早い光 |
| 2352 | 빠른 성장 | Swift Growth | 急成長 |
| 2353 | 빠른 손 | Swift Hands | 素早い手 |
| 2354 | 빠른 시침 | Swift Hands of Time | 素早い時針 |
| 2355 | 빠른 울림 | Swift Echo | 素早い響き |
| 2356 | 사막 피부 | Desert Hide | 砂漠の皮膚 |
| 2357 | 사막의 분노 | Desert Fury | 砂漠の怒り |
| 2358 | 산바람 몸 | Mountain Wind Body | 山風の体 |
| 2359 | 속박 지속 +30% | Root duration +30% | 拘束持続+30% |
| 2360 | 속박 지속↑ | Root Duration↑ | 拘束持続↑ |
| 2361 | 시간 폭발 | Time Burst | 時間爆発 |
| 2362 | 신성 폭발 | Holy Burst | 神聖爆発 |
| 2363 | 쏘는 간격 −8% | Fire interval −8% | 発射間隔 −8% |
| 2364 | 씨앗 +1 | Seed +1 | 種+1 |
| 2365 | 씨앗 +1개 | Seed +1 | 種+1個 |
| 2366 | 씨앗 간격 −8% | Seed interval −8% | 種の間隔 −8% |
| 2367 | 암흑탄 +1 | Dark Shot +1 | 暗黒弾+1 |
| 2368 | 암흑탄 +1발 | Dark Shot +1 | 暗黒弾+1発 |
| 2369 | 약화 세기 +50% | Weaken strength +50% | 弱体化の強さ+50% |
| 2370 | 약화 지속 +40% | Weaken duration +40% | 弱体化持続+40% |
| 2371 | 약화 지속↑ | Weaken Duration↑ | 弱体化持続↑ |
| 2372 | 얼어붙는 순간 얼음 파편 3개(각 40%) | On Freeze: 3 ice shards (40% each) | 凍った瞬間に氷の破片3個（各40%） |
| 2373 | 얼음탄 +1 | Ice Shot +1 | 氷弾+1 |
| 2374 | 얼음탄 +1발 | Ice Shot +1 | 氷弾+1発 |
| 2375 | 역병 폭발 | Plague Burst | 疫病爆発 |
| 2376 | 연사↑ | Fire Rate↑ | 連射↑ |
| 2377 | 연쇄 +1 | Chain +1 | 連鎖+1 |
| 2378 | 연쇄 +1회 | Chain +1 | 連鎖+1回 |
| 2379 | 연쇄 감소율 15% 더 완화 | Chain falloff eased by 15% | 連鎖の減衰率をさらに15%緩和 |
| 2380 | 연쇄 거리 +25% | Chain distance +25% | 連鎖距離+25% |
| 2381 | 연쇄 범위↑ | Chain Range↑ | 連鎖範囲↑ |
| 2382 | 연쇄 피해↑ | Chain DMG↑ | 連鎖ダメージ↑ |
| 2383 | 원반 +1 | Disc +1 | 円盤 +1 |
| 2384 | 원반 +1개 | Disc +1 | 円盤 +1個 |
| 2385 | 원반 크기↑ | Disc Size↑ | 円盤サイズ↑ |
| 2386 | 원반 피해↑ | Disc DMG↑ | 円盤ダメージ↑ |
| 2387 | 음파 피해↑ | Sonic DMG↑ | 音波ダメージ↑ |
| 2388 | 이동속도 +5% | Move speed +5% | 移動速度 +5% |
| 2389 | 이동속도↑ | Move Speed↑ | 移動速度↑ |
| 2390 | 적중 시 작은 마력탄 1개(30%)로 분열 | On hit, splits into 1 small arcane shot (30%) | 命中時に小さな魔力弾1個（30%）に分裂 |
| 2391 | 중독 시간 +30% | Poison duration +30% | 毒の時間 +30% |
| 2392 | 중독 최대 중첩 +2 | Poison max stacks +2 | 毒の最大スタック +2 |
| 2393 | 중독 피해 +25% | Poison damage +25% | 毒ダメージ +25% |
| 2394 | 중독된 적이 죽으면 1.8m 폭발(60%) + 전염 | Poisoned enemies explode on death: 1.8m (60%) + spread | 毒状態の敵が倒れると1.8mの爆発（60%）+ 感染 |
| 2395 | 중첩 한도↑ | Stack Limit↑ | スタック上限↑ |
| 2396 | 지속시간↑ | Duration↑ | 持続時間↑ |
| 2397 | 진홍 폭발 | Crimson Burst | 真紅の爆発 |
| 2398 | 처치 시 암흑 파편 3개(각 40%) | On kill: 3 dark shards (40% each) | 撃破時に暗黒の破片3個（各40%） |
| 2399 | 처치 회복 확률 +2%p | Heal-on-kill chance +2%p | 撃破時の回復確率 +2%p |
| 2400 | 처치 회복량 +50% | Heal-on-kill amount +50% | 撃破時の回復量 +50% |
| 2401 | 처형 피해↑ | Execute DMG↑ | 処刑ダメージ↑ |
| 2402 | 추적 회전 +30% | Homing turn +30% | 追尾旋回 +30% |
| 2403 | 추적 회전 +50% | Homing turn +50% | 追尾旋回 +50% |
| 2404 | 추적력↑ | Homing↑ | 追尾力↑ |
| 2405 | 충격파 1.6m(60%) + 밀쳐냄 | 1.6m shockwave (60%) + knockback | 衝撃波1.6m（60%）+ ノックバック |
| 2406 | 충격파 강화 | Shockwave Boost | 衝撃波強化 |
| 2407 | 충격파↑ | Shockwave↑ | 衝撃波↑ |
| 2408 | 칼날 +1 | Blade +1 | 刃 +1 |
| 2409 | 칼날 +1개 | Blade +1 | 刃 +1個 |
| 2410 | 칼날 +1개(최대 5개) | Blade +1 (max 5) | 刃 +1個（最大5個） |
| 2411 | 칼날 관통 | Blade Pierce | 刃の貫通 |
| 2412 | 톱날 파편 | Saw Shards | ノコギリ破片 |
| 2413 | 톱니 갑주 | Serrated Plating | 歯車の鎧 |
| 2414 | 튕김 +1 | Bounce +1 | 跳ね返り+1 |
| 2415 | 튕김 +1번 | Bounce +1 | 跳ね返り+1回 |
| 2416 | 튕김 2회 | Bounce x2 | 跳ね返り2回 |
| 2417 | 파도 강화 | Wave Boost | 波強化 |
| 2418 | 파도 생성 | Wave Surge | 波生成 |
| 2419 | 파편 4개(각 55%) | 4 shards (55% each) | 破片4個（各55%） |
| 2420 | 파편 강화 | Shard Boost | 破片強化 |
| 2421 | 포효 폭발 | Roar Burst | 咆哮爆発 |
| 2422 | 폭발 범위 +20% | Blast range +20% | 爆発範囲+20% |
| 2423 | 폭풍 칼날 | Storm Blades | 嵐の刃 |
| 2424 | 한 번에 모래 +1발 | Sand +1 per volley | 1回に砂+1発 |
| 2425 | 한 번에 화염탄 +1발 | Fireball +1 per volley | 1回に火炎弾+1発 |
| 2426 | 화살 +1 | Arrow +1 | 矢+1 |
| 2427 | 화살 +1발 | Arrow +1 | 矢+1発 |
| 2428 | 화살 피해↑ | Arrow DMG↑ | 矢のダメージ↑ |
| 2429 | 화상 강화 | Burn Boost | 火傷強化 |
| 2430 | 화염 폭발 | Fire Burst | 火炎爆発 |
| 2431 | 화염 피해↑ | Fire DMG↑ | 火炎ダメージ↑ |
| 2432 | 화염탄 +1 | Fireball +1 | 火炎弾+1 |
| 2433 | 화염탄 +1발(최대 5발) | Fireball +1 (max 5) | 火炎弾+1発（最大5発） |
| 2434 | 회복 확률↑ | Heal Chance↑ | 回復確率↑ |
| 2435 | 회복량↑ | Heal Amount↑ | 回復量↑ |
| 2436 | 포탄 피해↑ | Shell DMG↑ | 砲弾ダメージ↑ |

### 파트 14/16

**화면: 게임 데이터: 영구 성장**

| # | 한국어 | English | 日本語 |
|---|---|---|---|
| 2437 | 빠른 조립 | Quick Assembly | 高速組立 |
| 2438 | 설치 간격 −8% | Deploy interval −8% | 設置間隔−8% |
| 2439 | 포탄 +1 | Shell +1 | 砲弾+1 |
| 2440 | 포탄 +1발 | +1 shell | 砲弾+1発 |
| 2441 | 장갑판 | Armor Plating | 装甲板 |
| 2442 | 관통 포탄 | Piercing Shells | 貫通砲弾 |
| 2443 | 포격 폭발 | Barrage Blast | 砲撃爆発 |
| 2444 | 4번째 공격마다 2.2m 포격 폭발(150%) | Every 4th attack: 2.2m barrage blast (150%) | 4回攻撃ごとに2.2mの砲撃爆発（150%） |
| 2445 | 가지 피해↑ | Branch DMG↑ | 枝ダメージ↑ |
| 2446 | 가지 +1 | Branch +1 | 枝+1 |
| 2447 | 나뭇가지 탄 +1발 | +1 branch shot | 枝の弾+1発 |
| 2448 | 뿌리 갑옷 | Root Armor | 根の鎧 |
| 2449 | 관통 가지 | Piercing Branch | 貫通する枝 |
| 2450 | 숲의 폭발 | Forest Burst | 森の爆発 |
| 2451 | 4번째 공격마다 2.4m 숲의 폭발(150%) | Every 4th attack: 2.4m forest burst (150%) | 4回攻撃ごとに2.4mの森の爆発（150%） |
| 2452 | 망치 피해↑ | Hammer DMG↑ | ハンマーダメージ↑ |
| 2453 | 대장간 갑주 | Forge Armor | 鍛冶場の甲冑 |
| 2454 | 용광 폭발 | Furnace Blast | 溶鉱爆発 |
| 2455 | 4번째 공격마다 2.6m 용광 폭발(160%) | Every 4th attack: 2.6m furnace blast (160%) | 4回攻撃ごとに2.6mの溶鉱爆発（160%） |
| 2456 | 수정 피해↑ | Crystal DMG↑ | 水晶ダメージ↑ |
| 2457 | 빠른 결정 | Quick Crystals | 高速結晶 |
| 2458 | 창 +1 | Lance +1 | 槍+1 |
| 2459 | 수정 창 +1발 | +1 crystal lance | 水晶の槍+1発 |
| 2460 | 수정 갑주 | Crystal Armor | 水晶の甲冑 |
| 2461 | 수정 폭발 | Crystal Burst | 水晶爆発 |
| 2462 | 4번째 공격마다 2.2m 수정 폭발(150%) | Every 4th attack: 2.2m crystal burst (150%) | 4回攻撃ごとに2.2mの水晶爆発（150%） |
| 2463 | 넓은 브레스 | Wide Breath | 広いブレス |
| 2464 | 용왕의 비늘 | Dragon King's Scales | 竜王の鱗 |
| 2465 | 빠른 숨결 | Quick Breath | 素早い息吹 |
| 2466 | 용왕 폭발 | Dragon King Blast | 竜王爆発 |
| 2467 | 4번째 공격마다 2.6m 용왕 폭발(160%) | Every 4th attack: 2.6m dragon king blast (160%) | 4回攻撃ごとに2.6mの竜王爆発（160%） |
| 2468 | 충격파 범위 +12% | Shockwave area +12% | 衝撃波範囲 +12% |
| 2469 | 브레스 피해↑ | Breath damage↑ | ブレスダメージ↑ |
| 2470 | 브레스 범위 +12% | Breath area +12% | ブレス範囲 +12% |
| 2471 | 브레스 간격 −8% | Breath interval −8% | ブレス間隔 −8% |

**화면: 게임 데이터: 이벤트**

| # | 한국어 | English | 日本語 |
|---|---|---|---|
| 2472 | 누적 출석 {0}일 | Total Check-ins: {0} days | 累計ログイン{0}日 |
| 2473 | 루비 20 | 20 Rubies | ルビー 20 |
| 2474 | 루비 40 | 40 Rubies | ルビー 40 |
| 2475 | 루비 50 | 50 Rubies | ルビー 50 |
| 2476 | 빙하 드래곤 정수 | Glacier Dragon Essence | グレイシャードラゴンのエッセンス |
| 2477 | 빙하 조각 5개 | 5 Glacier Shards | グレイシャーのかけら5個 |

**화면: 게임 데이터: 장비**

| # | 한국어 | English | 日本語 |
|---|---|---|---|
| 2478 | 기본 공격 피해의 {0}% 회복(1초에 최대 HP 1%까지) | Heals {0}% of Basic Attack damage (up to 1% max HP per second) | 通常攻撃ダメージの{0}%を回復（1秒に最大HPの1%まで） |
| 2479 | 돌풍 반지 | Gale Ring | 突風の指輪 |
| 2480 | 룬 목걸이 | Rune Necklace | ルーンのネックレス |
| 2481 | 불씨 반지 | Ember Ring | 火種の指輪 |
| 2482 | 송곳니 목걸이 | Fang Necklace | 牙のネックレス |
| 2483 | 용린 갑주 | Dragonscale Armor | 竜鱗の鎧 |
| 2484 | 용린 발톱 | Dragonscale Claw | 竜鱗の爪 |
| 2485 | 전투 경험치 +{0}% | Battle XP +{0}% | 戦闘経験値 +{0}% |
| 2486 | 치명타 피해 | Crit Damage | クリティカルダメージ |
| 2487 | 치명타 피해 +{0}%p | Crit Damage +{0}%p | クリティカルダメージ +{0}%p |
| 2488 | 화룡 갑주 | Fire Dragon Armor | 火竜の鎧 |
| 2489 | 화룡 발톱 | Fire Dragon Claw | 火竜の爪 |
| 2490 | 뇌명 발톱 | Thunder Claw | 雷鳴の爪 |
| 2491 | 흑요석 갑주 | Obsidian Mail | 黒曜石の鎧 |
| 2492 | 바람깃 갑주 | Galefeather Mail | 風羽の鎧 |
| 2493 | 별빛 목걸이 | Starlight Pendant | 星明かりのネックレス |
| 2494 | 심연 목걸이 | Abyss Pendant | 深淵のネックレス |
| 2495 | 서리 반지 | Frost Ring | 霜の指輪 |
| 2496 | 생명 반지 | Life Ring | 生命の指輪 |

**화면: 게임 데이터: 전장**

| # | 한국어 | English | 日本語 |
|---|---|---|---|
| 2497 | 가운데 바위 | Center Boulder | 中央の岩 |
| 2498 | 네 기둥 | Four Pillars | 四本の柱 |
| 2499 | 돌기둥 고리 | Stone Ring | 石柱の輪 |
| 2500 | 바위 광장 | Rock Plaza | 岩の広場 |
| 2501 | 사각 광장 | Square Plaza | 四角い広場 |
| 2502 | 세 갈래 길 | Three Paths | 三つの道 |
| 2503 | 유령 가로등 | Ghost lamp | 幽霊の街灯 |
| 2504 | 가고일 성당 | Gargoyle Cathedral | ガーゴイル大聖堂 |
| 2505 | 가시덤불 길 | Thornbush Path | イバラの小道 |
| 2506 | 고목의 뿌리 | Ancient Roots | 古木の根 |
| 2507 | 눈보라 토템 | Blizzard Totems | 吹雪のトーテム |
| 2508 | 마른 고목 숲 | Withered Woods | 枯れ木の森 |
| 2509 | 별의 오벨리스크 | Star Obelisks | 星のオベリスク |
| 2510 | 봉인 기둥 | Seal Pillars | 封印の柱 |
| 2511 | 불꽃 관문 | Flame Gate | 炎の関門 |
| 2512 | 빙궁 회랑 | Ice Palace Corridor | 氷宮の回廊 |
| 2513 | 사냥꾼의 토템 | Hunter's Totems | 狩人のトーテム |
| 2514 | 성벽 망루 | Wall Watchtowers | 城壁の望楼 |
| 2515 | 수정 군락 | Crystal Cluster | 水晶群 |
| 2516 | 얼음 능선 | Ice Ridge | 氷の尾根 |
| 2517 | 용 석상 제단 | Dragon Statue Altar | 竜の石像の祭壇 |
| 2518 | 용광로 통로 | Furnace Passage | 溶鉱炉の通路 |
| 2519 | 유령 가로등 거리 | Ghost Lamp Street | 幽霊街灯の通り |
| 2520 | 저주받은 왕좌의 방 | Cursed Throne Room | 呪われた玉座の間 |
| 2521 | 태양 거울 폐허 | Sun Mirror Ruins | 太陽の鏡の廃墟 |
| 2522 | 화로 고리 | Brazier Ring | 火鉢の輪 |
| 2523 | 흑기사 석상 길 | Black Knight Statue Road | 黒騎士の石像の道 |

**화면: 게임 데이터: 전장 장애물**

| # | 한국어 | English | 日本語 |
|---|---|---|---|
| 2524 | 가고일이 6초마다 랜덤 위치에 거미줄(둔화) | Gargoyles cast webs at random spots every 6s (Slow) | ガーゴイルが6秒ごとにランダムな位置にクモの巣（スロー） |
| 2525 | 가로등이 6초마다 영혼 파동 | Lamps release a spirit pulse every 6s | 街灯が6秒ごとに魂の波動 |
| 2526 | 가시덩굴이 엉킨 낮은 덤불 울타리 | Low hedge tangled with thorny vines | イバラが絡まった低い茂みの垣根 |
| 2527 | 거미줄에 덮인 가고일 석상 | Web-covered gargoyle statue | クモの巣に覆われたガーゴイル像 |
| 2528 | 그을린 성벽 망루 | Scorched wall watchtower | 焼け焦げた城壁の望楼 |
| 2529 | 눈 덮인 얼음 능선 | Snow-covered ice ridge | 雪に覆われた氷の尾根 |
| 2530 | 눈보라를 뿜는 얼어붙은 토템 | Frozen totem spewing blizzards | 吹雪を吐く凍ったトーテム |
| 2531 | 독가시 덤불 | Poison thorn bush | 毒トゲの茂み |
| 2532 | 무너진 왕궁 벽 | Collapsed palace wall | 崩れた王宮の壁 |
| 2533 | 병영의 깃발 무기 거치대 | Barracks banner weapon rack | 兵舎の旗付き武器掛け |
| 2534 | 봉인 기둥이 7초마다 따라오는 봉인 구슬 | Seal pillars fire a homing seal orb every 7s | 封印の柱が7秒ごとに追尾する封印のオーブ |
| 2535 | 불에 그을린 마른 고목 그루터기 | Charred dead tree stump | 焼け焦げた枯れ木の切り株 |
| 2536 | 불을 머금은 용 석상 | Fire-breathing dragon statue | 炎を宿した竜の石像 |
| 2537 | 불타는 쇠 화로 기둥 | Burning iron brazier pillar | 燃える鉄の火鉢の柱 |
| 2538 | 빛나는 거대 버섯 | Glowing giant mushroom | 光る巨大キノコ |
| 2539 | 빛나는 봉인 기둥 | Glowing seal pillar | 光る封印の柱 |
| 2540 | 빛나는 수정 군락 | Glowing crystal cluster | 光る水晶群 |
| 2541 | 사냥꾼의 녹슨 덫이 걸린 나무 토템 | Wooden totem hung with a hunter's rusty traps | 狩人の錆びた罠が掛かった木のトーテム |
| 2542 | 석상이 6초마다 발밑에 저주 폭발 3곳 | Statues trigger 3 curse blasts at your feet every 6s | 石像が6秒ごとに足元3か所で呪いの爆発 |
| 2543 | 쇳물이 흐르는 용광로 벽 | Furnace wall running with molten iron | 溶けた鉄が流れる溶鉱炉の壁 |
| 2544 | 쓰러진 고목 둥치 | Fallen old tree trunk | 倒れた古木の幹 |
| 2545 | 얼어붙은 바위 | Frozen rock | 凍った岩 |
| 2546 | 얼음 결정 벽 | Ice crystal wall | 氷の結晶の壁 |
| 2547 | 얼음 동상이 5초마다 고드름(둔화) | Ice statues drop icicles every 5s (Slow) | 氷の像が5秒ごとにつらら（スロー） |
| 2548 | 오벨리스크가 6초마다 별빛 6방향 | Obelisks fire starlight in 6 directions every 6s | オベリスクが6秒ごとに6方向へ星の光 |
| 2549 | 용 석상이 5초마다 화염구 | Dragon statues shoot a fireball every 5s | 竜の石像が5秒ごとに火の玉 |
| 2550 | 저주받은 왕의 석상 | Cursed king's statue | 呪われた王の石像 |
| 2551 | 창을 든 흑기사 석상 | Black Knight statue with a spear | 槍を持つ黒騎士の石像 |
| 2552 | 태양 거울 기둥 | Sun mirror pillar | 太陽の鏡の柱 |
| 2553 | 태양 거울이 5초마다 빛줄기(직선) | Sun mirrors fire a light beam every 5s (line) | 太陽の鏡が5秒ごとに光線（直線） |
| 2554 | 토템 근처는 동상 피해 · 6초마다 발밑에 눈더미(둔화) | Frostbite damage near totems · Snow pile at your feet every 6s (Slow) | トーテムの近くは凍傷ダメージ・6秒ごとに足元に雪だまり（スロー） |
| 2555 | 황금 부조 석벽 | Golden relief stone wall | 黄金のレリーフの石壁 |
| 2556 | 흑기사 석상이 6초마다 창 찌르기(직선) | Black Knight statues thrust a spear every 6s (line) | 黒騎士の石像が6秒ごとに槍で突く（直線） |

**화면: 게임 데이터: 전투력**

| # | 한국어 | English | 日本語 |
|---|---|---|---|
| 2557 | 권장 이상 | Above Recommended | 推奨以上 |
| 2558 | 성장 권장 | Level Up Advised | 成長推奨 |

**화면: 게임 데이터: 쿠폰**

| # | 한국어 | English | 日本語 |
|---|---|---|---|
| 2559 | 코드는 영문과 숫자 4~20자예요 | Codes are 4–20 letters and numbers | コードは英数字4〜20文字です |
| 2560 | 없는 코드예요. 다시 확인해 주세요 | That code doesn't exist. Please check it | 存在しないコードです。もう一度ご確認ください |
| 2561 | 지금은 쓸 수 없는 코드예요 | This code can't be used right now | 現在使用できないコードです |
| 2562 | 아직 쓸 수 없는 코드예요 | This code isn't available yet | まだ使用できないコードです |
| 2563 | 사용 기간이 끝난 코드예요 | This code has expired | 使用期間が終了したコードです |
| 2564 | 선착순이 모두 끝난 코드예요 | This code has run out | 先着分がすべて終了したコードです |
| 2565 | 이미 코드 보상을 받은 계정이에요(계정당 한 번) | This account already received a code reward (once per account) | すでにコード報酬を受け取ったアカウントです（アカウントごとに1回） |
| 2566 | 지금은 코드를 쓸 수 없어요. 잠시 뒤 다시 시도해 주세요 | Codes can't be used right now. Please try again later | 現在コードを使用できません。しばらくしてからもう一度お試しください |

**화면: 게임 데이터: 튜토리얼**

| # | 한국어 | English | 日本語 |
|---|---|---|---|
| 2567 | 게임 시작을 눌러 튜토리얼을 진행해 주세요! | Tap Start Game to begin the tutorial! | ゲームスタートをタップしてチュートリアルを進めてください！ |
| 2568 | 화면을 드래그해서 드래곤을 움직여요 | Drag the screen to move your dragon | 画面をドラッグしてドラゴンを動かします |
| 2569 | 쓰러진 적이 남긴 보석을 주우면 경험치가 올라요 | Pick up gems dropped by enemies to gain XP | 倒れた敵が落とした宝石を拾うと経験値が上がります |
| 2570 | 카드 3장 중 하나를 골라요 · 같은 표시끼리 모으면 조합 보너스 | Pick 1 of 3 cards · Matching tags give a combo bonus | カード3枚から1枚を選びます・同じマーク同士を集めるとコンボボーナス |
| 2571 | 경고가 뜨면 엘리트·보스가 와요 · 빨간 범위는 피하세요 | A warning means an Elite or Boss is coming · Avoid red areas | 警告が出たらエリート・ボスが来ます・赤い範囲は避けてください |
| 2572 | 물약은 체력 회복 · 자석은 보석을 한꺼번에 모아요 | Potions heal · Magnets pull in all gems | ポーションは体力回復・マグネットは宝石をまとめて集めます |

**화면: 게임 데이터: 활동·출석**

| # | 한국어 | English | 日本語 |
|---|---|---|---|
| 2573 | 드래곤 카드 {0}장(보유 드래곤 중 랜덤) | {0} Dragon Cards (random owned dragon) | ドラゴンカード{0}枚（所持ドラゴンからランダム） |

**화면: 공통 낱말·틀(여러 화면에서 조합)**

| # | 한국어 | English | 日本語 |
|---|---|---|---|
| 2574 | 총 획득({0}) | Total ({0}) | 合計獲得（{0}） |
| 2575 | 카드 +{0}장  ·  보유 {1}G | Cards +{0}  ·  Owned {1}G | カード +{0}枚  ・  所持 {1}G |
| 2576 | 보유한 드래곤의 정수는 조각으로 자동 변환: 일반 {0} · 희귀 {1} · 영웅 {2} · 전설 {3}개 | Essence of owned dragons auto-converts to Shards: Common {0} · Rare {1} · Epic {2} · Legendary {3} | 所持しているドラゴンのエッセンスはかけらに自動変換：コモン{0}・レア{1}・エピック{2}・レジェンド{3}個 |
| 2577 | 이미 보유 — {0} 정수를 또 얻으면 조각 {1}개로 자동 변환(승급에 사용) | Owned — extra {0} Essence auto-converts to {1} Shards (used for Star Up) | 所持済み — {0}エッセンスを再び入手すると、かけら{1}個に自動変換（昇級に使用） |
| 2578 | 받았어요 ✔ | Claimed ✔ | 受け取りました ✔ |
| 2579 | 지났어요 | Missed | 期限切れ |
| 2580 |  (대표) |  (Featured) |  （目玉） |
| 2581 |  — 출시 예정 |  — Coming Soon |  — 近日公開 |
| 2582 | (대표) | (Featured) | （目玉） |
| 2583 | +{0}장 | +{0} Cards | +{0}枚 |
| 2584 | 연출 뒤 화면 안 일반 몬스터 모두 처치 · 엘리트·보스 피해 ×{0} · 재사용 {1}분 | After the cutscene, kills all regular monsters on screen · Elite/Boss DMG ×{0} · Cooldown {1} min | 演出後、画面内の通常モンスターをすべて撃破・エリート・ボスへのダメージ ×{0}・再使用 {1}分 |
| 2585 | HP 회복·짧은 피해 감소 | HP restore · brief DMG reduction | HP回復・短時間の被ダメージ軽減 |
| 2586 | [장비 상자] 일반 {0}% · 희귀 {1}% · 영웅 {2}% · 전설 {3}% · 장비 8종 균등 | [Gear Chest] Common {0}% · Rare {1}% · Epic {2}% · Legendary {3}% · 8 gear types, equal odds | [装備宝箱] コモン {0}%・レア {1}%・エピック {2}%・レジェンド {3}%・装備8種均等 |
| 2587 | {0} / {1}회 | {0} / {1} | {0} / {1}回 |
| 2588 | {0} {1}개 · ▲ 강화 가능 | {0} ×{1} · ▲ Upgradable | {0} {1}個・▲ 強化可能 |
| 2589 | {0} 룬 | {0} Rune | {0} ルーン |
| 2590 | {0} 정수 → 조각 +{1} | {0} Essence → Shards +{1} | {0} エッセンス → かけら +{1} |
| 2591 | {0} 정수: 없으면 해금, 있으면 조각 {1}개 | {0} Essence: unlocks it if you don't have it; otherwise {1} Shards | {0} エッセンス：いなければ解放、いればかけら{1}個 |
| 2592 | {0}개 | {0} | {0}個 |
| 2593 | {0}초마다 앞쪽 부채꼴 화염 ({1}) | Frontal fire cone every {0}s ({1}) | {0}秒ごとに前方へ扇状の炎（{1}） |
| 2594 | {0}초마다 적 밀집 지점에 운석 ({1}) | Meteor on enemy clusters every {0}s ({1}) | {0}秒ごとに敵の密集地点へ隕石（{1}） |
| 2595 | {0}초마다 주변 회오리, 적을 밀쳐냄 ({1}) | Whirlwind every {0}s, knocks enemies back ({1}) | {0}秒ごとに周囲に竜巻、敵をノックバック（{1}） |
| 2596 | {0}발 | {0} shots | {0}発 |
| 2597 | {0}분 {1}초 | {0}m {1}s | {0}分{1}秒 |
| 2598 | {0}일 | Day {0} | {0}日 |
| 2599 | {0}장 | {0} Cards | {0}枚 |
| 2600 | {0}장{1} | {0} Cards{1} | {0}枚{1} |
| 2601 | {0}초 | {0}s | {0}秒 |
| 2602 | {0}회 | {0}x | {0}回 |
| 2603 | · 매주 월요일 0시(한국 시간)에 새 판으로 바뀝니다. 남은 열쇠는 그대로이고, 받지 못한 칸은 사라집니다. | · The board resets every Monday at 00:00 (KST). Unused keys stay; unclaimed slots are lost. | ・ 毎週月曜0時（韓国時間）に新ラウンドに切り替わります。残った鍵はそのままで、受け取っていないマスは消えます。 |
| 2604 | · 스킨은 꾸미기 전용이며 능력치는 없습니다. | · Skins are cosmetic only and grant no stats. | ・ スキンは見た目専用で、能力値はありません。 |
| 2605 | · 열쇠 9개면 이 판의 9칸을 모두 받습니다. | · With 9 Keys you get all 9 slots on this board. | ・ 鍵が9個あれば、このラウンドの9マスをすべて受け取れます。 |
| 2606 | · 영웅 드래곤 정수: 영웅 드래곤 중 하나(같은 확률). 없으면 해금, 있으면 조각. | · Epic Dragon Essence: one of the Epic dragons (equal chance). Unlocks it if you don't have it; otherwise gives Shards. | ・ エピックドラゴンエッセンス：エピックドラゴンのうち1体（同じ確率）。いなければ解放、いればかけら。 |
| 2607 | · 이미 가진 스킨이 판에 오면 그 칸은 루비 {0}로 바뀝니다. | · If a skin you already own is on the board, that slot becomes {0} Rubies. | ・ すでに持っているスキンがラウンドに出ると、そのマスはルビー{0}に変わります。 |
| 2608 | · 추첨과 열쇠 수는 서버에서 처리해요(앱 저장을 되돌려도 결과는 바뀌지 않아요). | · Draws and key counts are handled on the server (restoring app data won't change results). | ・ 抽選と鍵の数はサーバーで処理します（アプリのデータを戻しても結果は変わりません）。 |
| 2609 | — 출시 예정 | — Coming Soon | — 近日公開 |
| 2610 | 가까운 적에게 얼음 파편 ({0}), 맞으면 {1} 느려짐 | Ice shards at nearby enemies ({0}), slows by {1} on hit | 近くの敵にアイスシャード（{0}）、命中すると{1}スロー |
| 2611 | 강화 1회(연구소·드래곤·룬·장비) | 1 Upgrade (Lab · Dragon · Rune · Gear) | 強化1回（研究所・ドラゴン・ルーン・装備） |

### 파트 15/16

**화면: 공통 낱말·틀(여러 화면에서 조합)**

| # | 한국어 | English | 日本語 |
|---|---|---|---|
| 2612 | 같은 장비·같은 등급 재료가 모자라요(잠금·장착 제외) | Not enough matching gear of the same grade (locked/equipped excluded) | 同じ装備・同じ等級の素材が足りません（ロック・装備中を除く） |
| 2613 | 개 |  pcs | 個 |
| 2614 | 검은 일식 | Black Eclipse | 黒い日食 |
| 2615 | 겹 |  layers | 重 |
| 2616 | 경고 — 우두머리 둘이 다가온다 | Warning — Two bosses approach | 警告 — ボス2体が迫っている |
| 2617 | 경고 — 우두머리가 다가온다 | Warning — A boss approaches | 警告 — ボスが迫っている |
| 2618 | 공격력 {0} · HP {1} · 속도 {2} | ATK {0} · HP {1} · Speed {2} | 攻撃力{0}・HP{1}・速度{2} |
| 2619 | 광역: 적이 가장 많은 방향으로 12m·폭 4.5m 관통, 적마다 DPS×{0}초(합계 최대 {1}초) | AoE: 12m × 4.5m piercing toward the densest enemies, DPS×{0}s per enemy (max {1}s total) | 範囲：敵が最も多い方向に12m・幅4.5m貫通、敵ごとにDPS×{0}秒（合計最大{1}秒） |
| 2620 | 광역: 적이 가장 많은 방향으로 8.5m·폭 7.6m, 적마다 DPS×{0}초 + 밀쳐냄·40% 둔화 3초 | AoE: 8.5m × 7.6m toward the densest enemies, DPS×{0}s per enemy + knockback · 40% Slow 3s | 範囲：敵が最も多い方向に8.5m・幅7.6m、敵ごとにDPS×{0}秒＋吹き飛ばし・40%スロー3秒 |
| 2621 | 광역: 주변 4.5m, 적마다 DPS×{0}초 + 준 피해의 10% 회복(최대 HP 25%까지) | AoE: 4.5m around, DPS×{0}s per enemy + heal 10% of DMG dealt (up to 25% max HP) | 範囲：周囲4.5m、敵ごとにDPS×{0}秒＋与ダメージの10%回復（最大HPの25%まで） |
| 2622 | 광역: 주변 5.2m 음파 3겹, 적마다 DPS×{0}초(3겹 합) + 일반 적 1.5초 기절·밀쳐냄, 엘리트·보스 30% 둔화 3초 | AoE: 3 sonic rings 5.2m around, DPS×{0}s per enemy (all 3) + regular enemies 1.5s Stun · knockback, Elite/Boss 30% Slow 3s | 範囲：周囲5.2mに音波3重、敵ごとにDPS×{0}秒（3重合計）＋通常の敵は1.5秒気絶・吹き飛ばし、エリート・ボスは30%スロー3秒 |
| 2623 | 광역: 주변 5.6m, 적마다 DPS×{0}초 + 일반 적 2.5초 빙결·50% 둔화 4초 | AoE: 5.6m around, DPS×{0}s per enemy + regular enemies 2.5s Freeze · 50% Slow 4s | 範囲：周囲5.6m、敵ごとにDPS×{0}秒＋通常の敵は2.5秒凍結・50%スロー4秒 |
| 2624 | 광역: 주변 5m, 적마다 DPS×{0}초(합계 최대 {1}초) + 화상 | AoE: 5m around, DPS×{0}s per enemy (max {1}s total) + Burn | 範囲：周囲5m、敵ごとにDPS×{0}秒（合計最大{1}秒）＋火傷 |
| 2625 | 광역: 주변 6.2m, 적마다 DPS×{0}초 + 감전 3초 | AoE: 6.2m around, DPS×{0}s per enemy + Shock 3s | 範囲：周囲6.2m、敵ごとにDPS×{0}秒＋感電3秒 |
| 2626 | 권 |  Ticket | 枚 |
| 2627 | 극광 강림 | Aurora Descent | 極光降臨 |
| 2628 | 글자와 필살기 목소리 | Text and Ultimate voice | テキストと必殺技ボイス |
| 2629 | 기기 바꿔도 이어서 | Keep playing on any device | 機種変更しても引き継ぎ |
| 2630 | 길이·폭 | Length · Width | 長さ・幅 |
| 2631 | 꽃 | Flower | 花 |
| 2632 | 남은 룰렛 {0}회 · 다음까지 {1}판 | Spins left {0} · next in {1} battles | 残りルーレット{0}回・次まで{1}戦 |
| 2633 | 내일 보상: {0} | Tomorrow's Reward: {0} | 明日の報酬：{0} |
| 2634 | 누적 {0}회 보상 도착! | {0}-spin reward arrived! | 累計{0}回報酬が届きました！ |
| 2635 | {0}초마다 앞쪽으로 화염, 피해 {1} | Fire ahead every {0}s, damage {1} | {0}秒ごとに前方へ火炎、ダメージ{1} |
| 2636 | {0}초마다 적이 몰린 곳에 운석, 피해 {1} | Meteor where enemies gather every {0}s, damage {1} | {0}秒ごとに敵が集まった場所へ隕石、ダメージ{1} |
| 2637 | {0}초마다 주변 회오리로 적을 밀쳐냄, 피해 {1} | Whirlwind pushes nearby enemies every {0}s, damage {1} | {0}秒ごとに周囲の竜巻で敵を押し返す、ダメージ{1} |
| 2638 | 누적 보상은 도달하면 자동 지급 · 소환 천장과 별개 | Milestone rewards are sent automatically · separate from Chest Pity | 累計報酬は到達すると自動で付与・召喚の天井とは別 |
| 2639 | 다음 1회 확률(지금 판 기준) | Next Spin Odds (Current Board) | 次の1回の確率（現在のラウンド基準） |
| 2640 | 다음 Lv.{0}: {1} | Next Lv.{0}: {1} | 次のLv.{0}：{1} |
| 2641 | 단일+범위: 1.5초 동안 검 12자루가 적이 많은 곳에 떨어짐(처음 3자루는 엘리트·보스 우선), 자루마다 1.2m, 합계 DPS×{0}초 | Single+AoE: 12 swords fall on dense enemies over 1.5s (first 3 target Elite/Boss), 1.2m each, DPS×{0}s total | 単体+範囲：1.5秒間に剣12本が敵の多い場所に落下（最初の3本はエリート・ボス優先）、1本ごとに1.2m、合計DPS×{0}秒 |
| 2642 | 단일: 4초 동안 마력탄 10발, 엘리트·보스 우선, 합계 DPS×{0}초 | Single: 10 arcane bolts over 4s, Elite/Boss first, DPS×{0}s total | 単体：4秒間に魔力弾10発、エリート・ボス優先、合計DPS×{0}秒 |
| 2643 | 단일: 6초 동안 거울 분신 3개가 0.5초마다 가까운 적을 쏨(엘리트·보스 우선), 합계 DPS×{0}초 | Single: for 6s, 3 mirror clones shoot the nearest enemy every 0.5s (Elite/Boss first), DPS×{0}s total | 単体：6秒間、鏡の分身3体が0.5秒ごとに近くの敵を撃つ（エリート・ボス優先）、合計DPS×{0}秒 |
| 2644 | 대해일 | Great Tsunami | 大津波 |
| 2645 | 독 | Poison | 毒 |
| 2646 | 드래곤권 | Dragon Ticket | ドラゴン券 |
| 2647 | 룬 | Runes | ルーン |
| 2648 | 룬 {0} | Rune {0} | ルーン {0} |
| 2649 | 룬 조각(15종) | Rune Shards (15 types) | ルーンのかけら（15種） |
| 2650 | 룬권 | Rune Ticket | ルーン券 |
| 2651 | 마력 유성우 | Arcane Meteor Shower | 魔力の流星群 |
| 2652 | 모래 폭풍 | Sandstorm | 砂嵐 |
| 2653 | 무료 개봉권 10회 | Free Chest Ticket x10 | 無料開封券10回 |
| 2654 | 물 | Water | 水 |
| 2655 | {0}분마다, 성장 {1}/3 | Every {0} min, growth {1}/3 | {0}分ごと、成長 {1}/3 |
| 2656 | 받은 상자 {0}/{1} 단계를 처음 깰 때마다 상자 1개 5단계마다 특별 상자 | Chests {0}/{1} 1 chest for each first-time stage clear Special chest every 5 stages | 獲得済み宝箱 {0}/{1} ステージを初めてクリアするたびに宝箱1個 5ステージごとに特別宝箱 |
| 2657 | 받은 상자 {0} / {1} · 받을 상자 {2}개 | Chests {0} / {1} · Ready to claim: {2} | 獲得済み宝箱 {0} / {1}・受け取れる宝箱 {2}個 |
| 2658 | 받은 상자 {0} / {1} · 받을 상자 {2}개 단계를 처음 깰 때마다 상자 1개 5단계마다 특별 상자 | Chests {0} / {1} · Ready to claim: {2} 1 chest for each first-time stage clear Special chest every 5 stages | 獲得済み宝箱 {0} / {1}・受け取れる宝箱 {2}個 ステージを初めてクリアするたびに宝箱1個 5ステージごとに特別宝箱 |
| 2659 | 발톱 장식·비늘 갑주·목걸이·반지 | Claw · Armor · Neck · Ring | 爪飾り・鱗の鎧・ネックレス・指輪 |
| 2660 | 방어: {0}초 동안 받는 피해 −{1}% + 주변 4m 밀쳐내며 적마다 DPS×{2}초 | Defense: −{1}% DMG taken for {0}s + 4m knockback, DPS×{2}s per enemy | 防御：{0}秒間 被ダメージ −{1}% + 周囲4mを押し返し、敵ごとにDPS×{2}秒 |
| 2661 | 번 | x | 回 |
| 2662 | 범위·각도 +20% | Area & Angle +20% | 範囲・角度 +20% |
| 2663 | 블루 드래곤 | Blue Dragon | ブルードラゴン |
| 2664 | 빙하 강림 | Glacial Descent | 氷河降臨 |
| 2665 | 빛 | Light | 光 |
| 2666 | · 열쇠 1개로 1회. 뽑힌 칸은 다시 나오지 않고, 남은 칸의 가중치로 확률을 다시 나눕니다. | · 1 Key = 1 spin. Drawn slots won't appear again; odds are re-split across the remaining slots' weights. | ・鍵1個で1回。出たマスは再び出ず、残りのマスの重みで確率を再配分します。 |
| 2667 | 스킨은 꾸미기 전용(능력치 없음) · 모든 드래곤에 함께 적용 | Skins are cosmetic only (no stats) · apply to all dragons | スキンは見た目専用（能力値なし）・すべてのドラゴンに適用 |
| 2668 | 액티브 스킬 피해 +8% (기본공격 제외) | Active skill damage +8% (excl. Basic Attack) | アクティブスキルダメージ+8%（通常攻撃を除く） |
| 2669 | 액티브 재사용 대기시간 −5% (기본공격 제외) | Active cooldown −5% (excl. Basic Attack) | アクティブ再使用待機時間 −5%（通常攻撃を除く） |
| 2670 | 엘리트 등장 — {0}{1} | Elite Incoming — {0}{1} | エリート出現 — {0}{1} |
| 2671 | 열쇠 {0}개 · 받지 못한 칸은 초기화 때 사라져요 | {0} Keys · Unclaimed slots are lost on reset | 鍵{0}個・受け取っていないマスはリセット時に消えます |
| 2672 | 열쇠를 받았어요 | Key received | 鍵を受け取りました |
| 2673 | 오늘 출석 받기 | Check In Today | 本日のログインボーナスを受け取る |
| 2674 | 워터 드래곤 정수 | Water Dragon Essence | ウォータードラゴンのエッセンス |
| 2675 | 워터 조각 5개 | 5 Water Shards | ウォーターのかけら5個 |
| 2676 | 이 Apple ID에는 이미 저장된 기록이 있어요. 그 계정으로 바꿔 이어서 할까요? | This Apple ID already has saved progress. Switch to that account and continue? | このApple IDにはすでに保存データがあります。そのアカウントに切り替えて続けますか？ |
| 2677 | 이 기기와 서버의 저장 기록이 달라요. 이어서 할 기록을 골라 주세요. | This device and the server have different saves. Choose which save to continue. | この端末とサーバーの保存データが異なります。続けるデータを選んでください。 |
| 2678 | 이동 강화: {0}초 동안 이동속도 +{1}% + 주변 3.2m 회오리(적마다 총 DPS×{2}초) | Speed Boost: +{1}% Move Speed for {0}s + 3.2m whirlwind (DPS×{2}s total per enemy) | 移動強化：{0}秒間移動速度 +{1}% + 周囲3.2mの竜巻（敵ごとに合計DPS×{2}秒） |
| 2679 | 이동속도 강화·주변 공격 | Move Speed boost · nearby attack | 移動速度強化・周囲攻撃 |
| 2680 | 일괄 수령 ({0}) | Claim All ({0}) | 一括受け取り（{0}） |
| 2681 | 자동: 기본 공격 10회마다 적이 많은 곳에 3m 블랙홀 2.5초 — 일반 적을 가운데로 끌어당기며 적마다 총 DPS×4초(엘리트·보스는 끌리지 않음) | Auto: every 10 Basic Attacks, a 3m black hole for 2.5s on dense enemies — pulls regular enemies in, DPS×4s total per enemy (Elites/Bosses aren't pulled) | オート：通常攻撃10回ごとに敵が多い場所へ3mのブラックホールを2.5秒 — 通常の敵を中央へ引き寄せ、敵ごとに合計DPS×4秒（エリート・ボスは引き寄せられません） |
| 2682 | 자동: 기본 공격 20회마다 드래곤이 바라보는 방향 14m·폭 4.4m 극광 휩쓸기, 적마다 DPS×6초 | Auto: every 20 Basic Attacks, a 14m × 4.4m aurora sweep where the dragon faces, DPS×6s per enemy | オート：通常攻撃20回ごとにドラゴンの向いている方向へ長さ14m・幅4.4mのオーロラスイープ、敵ごとにDPS×6秒 |
| 2683 | 자동: 기본 공격 5회마다 적이 많은 곳에 시계 폭탄 → 3초 뒤 2.6m 폭발, 적마다 DPS×2.5초 | Auto: every 5 Basic Attacks, a clock bomb on dense enemies → 2.6m blast after 3s, DPS×2.5s per enemy | オート：通常攻撃5回ごとに敵が多い場所へ時計爆弾 → 3秒後に2.6mの爆発、敵ごとにDPS×2.5秒 |
| 2684 | 잠금·장착 중엔 합성 재료 제외 | Locked/equipped items aren't used for fusion | ロック・装備中は合成素材から除外 |
| 2685 | 잠금·장착 중인 장비는 합성할 수 없어요 | Locked or equipped gear can't be fused | ロック・装備中の装備は合成できません |
| 2686 | 장 |  | 枚 |
| 2687 | 장비권 | Gear Ticket | 装備券 |
| 2688 | 적 {0}마리 사이를 튀는 번개 ({1}) | Lightning that jumps between {0} enemies ({1}) | 敵{0}体の間を跳ねる雷（{1}） |
| 2689 | 전투 1회 출격(30초 이상) | Deploy in 1 battle (30s+) | 戦闘に1回出撃（30秒以上） |
| 2690 | 전투 {0}판마다 룰렛 1회 ({1}초 이상, 포기 제외) | 1 spin every {0} battles ({1}s or longer, Give Up excluded) | 戦闘{0}回ごとにルーレット1回（{1}秒以上、リタイアを除く） |
| 2691 | 정수·조각·카드 | Essence · Shards · Cards | エッセンス・かけら・カード |
| 2692 | 주변 둔화·일반 적 빙결 | Nearby Slow · Freeze regular enemies | 周囲をスロー・通常の敵を凍結 |
| 2693 | 주위를 도는 보주 1개 (닿은 적 {0}) | 1 orb circling you (hits deal {0}) | 周りを回るオーブ1個（触れた敵に{0}） |
| 2694 | 지속 피해: 드래곤을 따라다니는 4.4m 독구름 5초, 머문 적마다 총 DPS×{0}초 + 중독 | DoT: 4.4m poison cloud follows the dragon for 5s, DPS×{0}s total per enemy inside + Poison | 継続ダメージ：ドラゴンについて回る4.4mの毒の雲を5秒、中にいる敵ごとに合計DPS×{0}秒 + 毒 |
| 2695 | 지속: 주변 5m 모래 늪 6초, 안의 적 50% 둔화·약화(공격 피해 −20%) + 머문 적마다 총 DPS×{0}초 | DoT: 5m sand mire around you for 6s, enemies inside 50% Slow · Weaken (attack DMG −20%) + DPS×{0}s total per enemy inside | 継続：周囲5mに砂の沼を6秒、中の敵を50%スロー・弱体化（攻撃ダメージ −20%）+ 中にいる敵ごとに合計DPS×{0}秒 |
| 2696 | 첫 | First | 初 |
| 2697 | 최고 단계 — 모든 성장 효과 적용 중 | Top tier — all growth effects active | 最高段階 — すべての成長効果が適用中 |
| 2698 | 최고 이득 | Best Value | 一番お得 |
| 2699 | 최대 HP +10% (늘어난 만큼 회복) | Max HP +10% (heals the amount gained) | 最大HP +10%（増えた分を回復） |
| 2700 | 추가 화염 공격 (0.3초 뒤 한 번 더) | Extra fire attack (fires again 0.3s later) | 追加の炎攻撃（0.3秒後にもう一度） |
| 2701 | 치명타 확률 +3% (치명타 피해 150%) | Crit chance +3% (crit damage 150%) | クリティカル率 +3%（クリティカルダメージ150%） |
| 2702 | 프리미엄 줄 30칸 | Premium track: 30 slots | プレミアム列30マス |
| 2703 | 프리미엄 포함 + 로열 보상 | Includes Premium + Royal rewards | プレミアム込み＋ロイヤル報酬 |
| 2704 | 피해 {0}, 범위·밀쳐내기 증가, 간격 {1} | {0} damage, bigger area & knockback, every {1} | ダメージ{0}、範囲・ノックバック増加、間隔{1} |
| 2705 | 필살기 음성 | Ultimate Voice | 必殺技ボイス |
| 2706 | 필살기{0} {1} · 성장 {2}/3단계 · 재사용 {3}분 | Ultimate{0} {1} · Growth {2}/3 · Cooldown {3} min | 必殺技{0} {1}・成長{2}/3段階・再使用{3}分 |
| 2707 | 필살기를 쓸 때 외치는 목소리 언어 | Language of the voice shouting your Ultimate | 必殺技を使うときに叫ぶボイスの言語 |
| 2708 | 함정: 주변 4곳에 가시 꽃 8초, 다가온 적 속박 1.5초 + 피해(꽃마다 최대 3번, 한 번에 DPS×2초) | Trap: thorn blooms at 4 spots for 8s, Root nearby enemies 1.5s + DMG (up to 3 hits per bloom, DPS×2s each) | 罠：周囲4か所にトゲの花を8秒、近づいた敵を1.5秒拘束＋ダメージ（花ごとに最大3回、1回あたりDPS×2秒） |
| 2709 | 행운 룰렛: 전투 5판마다 1회 | Lucky Roulette: 1 spin every 5 battles | ラッキールーレット：バトル5回ごとに1回 |
| 2710 | 화상 부여 (초당 공격력 20%, 3초, 최대 3중첩) | Inflicts Burn (20% ATK/s, 3s, up to 3 stacks) | 火傷付与（毎秒攻撃力の20%、3秒、最大3スタック） |
| 2711 | 회복: 최대 HP {0}% 회복 + {1}초 동안 받는 피해 −{2}% + 주변 3m 밀쳐냄 | Heal: restore {0}% max HP + −{2}% DMG taken for {1}s + 3m knockback | 回復：最大HPの{0}%回復＋{1}秒間被ダメージ−{2}%＋周囲3mをノックバック |
| 2712 | 축하드립니다! 더 빠르게 강해지고 싶다면 지금이 기회예요 | Congratulations! Want to get stronger faster? Now's your chance | おめでとうございます！もっと早く強くなりたいなら今がチャンスです |
| 2713 | 축하드립니다! 여기까지 온 용사님께 드리는 특별 제안 | Congratulations! A special offer for a hero who made it this far | おめでとうございます！ここまで来た勇者様への特別なご提案 |
| 2714 | 축하드립니다! 🎉 | Congratulations! 🎉 | おめでとうございます！🎉 |
| 2715 | 받을 것 없음 | Nothing to claim | 受け取れるものなし |
| 2716 | 위아래로 밀어 보기 | Swipe up or down | 上下にスワイプして見る |
| 2717 | {0}주차 ({1}~{2}일) | Week {0} (Day {1}-{2}) | {0}週目（{1}～{2}日） |
| 2718 | 발동 기본 공격 {0}회마다 | Trigger: every {0} Basic Attacks | 発動：通常攻撃{0}回ごと |
| 2719 | 적이 많은 곳에 시계 폭탄 → 3초 뒤 2.6m 폭발, 적마다 DPS×2.5초 | A clock bomb on dense enemies → 2.6m blast after 3s, DPS×2.5s per enemy | 敵が多い場所に時計爆弾 → 3秒後に2.6mの爆発、敵ごとにDPS×2.5秒 |
| 2720 | 적이 많은 곳에 3m 블랙홀 2.5초 — 일반 적을 가운데로 끌어당기며 적마다 총 DPS×4초(엘리트·보스는 끌리지 않음) | A 3m black hole for 2.5s on dense enemies — pulls regular enemies in, DPS×4s total per enemy (Elites/Bosses aren't pulled) | 敵が多い場所に3mのブラックホールを2.5秒 — 通常の敵を中心へ引き寄せ、敵ごとに合計DPS×4秒（エリート・ボスは引き寄せられない） |
| 2721 | 드래곤이 바라보는 방향 14m·폭 4.4m 극광 휩쓸기, 적마다 DPS×6초 | A 14m × 4.4m aurora sweep where the dragon faces, DPS×6s per enemy | ドラゴンが向いている方向に長さ14m・幅4.4mのオーロラでなぎ払い、敵ごとにDPS×6秒 |
| 2722 | 처치 시 HP 2% 회복 확률 +{0}%p | 2% HP heal chance on kill +{0}%p | 撃破時HP2%回復の確率+{0}%p |
| 2723 | {0} 정수를 얻으면 바로 해금 · 해금 뒤 중복 정수는 조각 {1}개로 자동 변환 | Unlocks as soon as you get {0} Essence · Duplicate Essence after unlocking auto-converts to {1} Shards | {0}のエッセンスを入手するとすぐ解放・解放後の重複エッセンスはかけら{1}個に自動変換 |

### 파트 16/16

**화면: 공통 낱말·틀(여러 화면에서 조합)**

| # | 한국어 | English | 日本語 |
|---|---|---|---|
| 2724 | 레드 조각: 단계 상자·패스·미션에서 획득 → 승급에 사용 | Red Shards: from Stage Chests, Passes and Missions → used for Star Up | レッドのかけら：ステージ宝箱・パス・ミッションで入手 → 昇級に使用 |
| 2725 | 22일 개근 루비 5,650 · 그날 출석해야 그날 보상을 받아요<br>지난 날 보상은 받을 수 없어요 | 5,650 Rubies for all 22 days · Check in on the day to get that day's reward<br>Past days' rewards can't be claimed | 22日皆勤でルビー5,650・その日にログインするとその日の報酬を受け取れます<br>過ぎた日の報酬は受け取れません |
| 2726 | 숲 | Forest | 森 |
| 2727 | 나뭇가지 탄 1발(90%) — 같은 적을 3번 연속 맞히면 굵은 가지가 뻗어 추가 공격(90%) | 1 branch shot (90%) — hitting the same enemy 3 times in a row sprouts a thick branch for a bonus hit (90%) | 枝の弾1発（90%）— 同じ敵に3回連続で当てると太い枝が伸びて追加攻撃（90%） |
| 2728 | 나뭇가지 탄 2발(각 75%) | 2 branch shots (75% each) | 枝の弾2発（各75%） |
| 2729 | 2번 연속 맞히면 굵은 가지 | Thick branch after 2 hits in a row | 2回連続で当てると太い枝 |
| 2730 | 진화 — 굵은 가지 150% + 주변 1.5m까지 | Evolution — thick branch 150% + hits within 1.5m | 進化 — 太い枝150% + 周囲1.5mまで |
| 2731 | 연속 적중·추가 가지 | Combo Hits · Bonus Branch | 連続命中・追加の枝 |
| 2732 | 단일: 3초 동안 포탑 3대가 엘리트·보스 우선 집중 포격, 합계 DPS×{0}초 | Single: for 3s, 3 turrets focus fire (Elite/Boss first), DPS×{0}s total | 単体：3秒間、砲台3台がエリート・ボスを優先して集中砲撃、合計DPS×{0}秒 |
| 2733 | 광역: 주변 5.5m, 적마다 DPS×{0}초 + 밀쳐냄 + 나무 파편이 범위 밖 적에게 튐 | Area: 5.5m around, DPS×{0}s per enemy + knockback + splinters fly to enemies outside | 範囲：周囲5.5m、敵ごとにDPS×{0}秒 + ノックバック + 木の破片が範囲外の敵へ飛ぶ |
| 2734 | 광역: 주변 5.8m 충격파, 적마다 DPS×{0}초 + 밀쳐냄 | Area: 5.8m shockwave, DPS×{0}s per enemy + knockback | 範囲：周囲5.8mの衝撃波、敵ごとにDPS×{0}秒 + ノックバック |
| 2735 | 광역: 적이 가장 많은 방향으로 10m·폭 6m, 적마다 DPS×{0}초 + 30% 둔화 2초 | Area: 10m × 6m toward the most enemies, DPS×{0}s per enemy + 30% Slow for 2s | 範囲：敵が最も多い方向へ10m・幅6m、敵ごとにDPS×{0}秒 + 30%スロー2秒 |
| 2736 | 광역: 적이 가장 많은 방향으로 16m·폭 6.4m, 적마다 DPS×{0}초 + 화상 | Area: 16m × 6.4m toward the most enemies, DPS×{0}s per enemy + Burn | 範囲：敵が最も多い方向へ16m・幅6.4m、敵ごとにDPS×{0}秒 + 火傷 |
| 2737 | 남은 {0}일 · {1} 무료 해금 · 최대 {2}% 가치 | {0}d left · Free {1} unlock · Up to {2}% value | 残り{0}日・{1}無料解放・最大{2}%お得 |
| 2738 | 6.0초마다 체력이 가장 많은 적과 사슬 연결(초당 60%), 사슬에 닿은 적 초당 30% | Every 6.0s, tethers the highest-HP enemy (60%/s); enemies touching the chain take 30%/s | 6.0秒ごとに体力が最も多い敵と鎖でつながる（毎秒60%）、鎖に触れた敵に毎秒30% |
| 2739 | 12.0초마다 최대 HP 8% 보호막, 깨지면 비늘 파편 6개(80%) | Every 12.0s, a shield of 8% Max HP; when it breaks, 6 scale shards (80%) | 12.0秒ごとに最大HP8%のシールド、壊れると鱗の破片6個（80%） |
| 2740 | 5.0초마다 둘레를 도는 빛줄기, 맞은 일반 적 석화 1.0초(취약 15%) + 50% | Every 5.0s, a beam sweeps around you: normal enemies hit are petrified for 1.0s (15% Vulnerable) + 50% | 5.0秒ごとに周囲を回る光線、当たった通常の敵を1.0秒石化（脆弱15%）+ 50% |
| 2741 | 4.5초마다 8m 안 적을 물어 200% + 출혈(취약 8%, 4초) | Every 4.5s, bites an enemy within 8m for 200% + bleed (8% Vulnerable, 4s) | 4.5秒ごとに8m内の敵に噛みついて200% + 出血（脆弱8%、4秒） |
| 2742 | 8.0초마다 적 많은 쪽으로 떠도는 회오리(7.0초), 초당 60% + 끌어당김 | Every 8.0s, a cyclone (7.0s) drifts toward crowds: 60%/s + pull | 8.0秒ごとに敵の多い方へ漂う竜巻（7.0秒）、毎秒60% + 引き寄せ |
| 2743 | 4.0초마다 적·벽에 튕기는 구슬(최대 4회, 100%) | Every 4.0s, an orb that bounces off enemies and walls (up to 4 hits, 100%) | 4.0秒ごとに敵・壁で跳ね返るオーブ（最大4回、100%） |
| 2744 | 새끼 용 1마리가 3.0초마다 날아가 물고 돌아옴(70%) | A wyrmling flies out every 3.0s to bite and returns (70%) | 子竜1体が3.0秒ごとに飛んでいき、噛みついて戻る（70%） |
| 2745 | 4.0초마다 적 많은 방향으로 9.0m 균열(120%), 끝에 돌기둥 + 밀쳐냄 | Every 4.0s, a 9.0m fissure toward the most enemies (120%), ending in a rock pillar that knocks back | 4.0秒ごとに敵の多い方向へ9.0mの亀裂（120%）、先端に石柱 + ノックバック |
| 2746 | 6.0초마다 반지름 6.0m 고리가 안쪽으로 오므라들며 지나간 적 180% | Every 6.0s, a 6.0m ring shrinks inward, dealing 180% to enemies it passes | 6.0秒ごとに半径6.0mの輪が内側へ縮み、通過した敵に180% |
| 2747 | 움직인 길에 독 띠(2.0초), 띠 위 적 초당 40% | Leaves a poison trail where you move (2.0s); enemies on it take 40%/s | 移動した道に毒の帯（2.0秒）、帯の上の敵に毎秒40% |
| 2748 | 외 {0}개 | +{0} more | ほか{0}個 |
| 2749 | 폭 | Width | 幅 |
| 2750 | #독 | #Poison | #毒 |
| 2751 | #지속 | #Lingering | #持続 |
| 2752 | #빛 | #Light | #光 |
| 2753 | #제어 | #Control | #制御 |
| 2754 | #처형 | #Execute | #処刑 |
| 2755 | #소환 | #Summon | #召喚 |
| 2756 | #도탄 | #Ricochet | #跳弾 |
| 2757 | #파동 | #Wave | #波動 |
| 2758 | #진화 | #Evolution | #進化 |
| 2759 | 폭 {0} | Width {0} | 幅 {0} |
| 2760 | 보호막 최대 HP {0} | Shield {0} Max HP | シールド 最大HP {0} |
| 2761 | {0} · 왕국 정복 {1}% · 천공 균열 {2}/{3} | {0} · Kingdom Conquest {1}% · Sky Rift {2}/{3} | {0}・王国征服 {1}%・天空の亀裂 {2}/{3} |
| 2762 | 천공 균열 지대 정복(쉬움 21~30단계) | Conquer the Sky Rift (Easy Stages 21–30) | 天空の亀裂地帯を征服（イージー ステージ21〜30） |
| 2763 |  (다음 단계: 월요일) |  (next tier: Monday) | （次の段階：月曜日） |
| 2764 | 던전 🔒 | Dungeons 🔒 | ダンジョン 🔒 |
| 2765 | {0} {1}/{2} · ⚡ 행동력 {3} | {0} {1}/{2} · ⚡ Energy {3} | {0} {1}/{2}・⚡ スタミナ {3} |
| 2766 | 태엽 성채 정복(쉬움 31~35단계) | Conquer the Clockwork Citadel (Easy Stages 31–35) | ぜんまい城塞を征服（イージー ステージ31〜35） |
| 2767 | 같은 장비 3개를 합성하면 {0}가 돼요 | Fuse 3 of the same gear to get {0} | 同じ装備を3個合成すると{0}になります |
| 2768 | {0}줄 | {0} | {0}本 |
| 2769 | {0} {1}개 | {0} {1} | {0}{1}個 |
