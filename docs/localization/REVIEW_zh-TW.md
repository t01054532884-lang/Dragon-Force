# 巨龍特攻隊 — 번체 중국어 번역 검수 자료

> 자동 생성: `npm run i18n:review -- zh-TW` (2026-12-21). 사전(`src/i18n/zh-TW.ts`)을 고친 뒤 다시 만든다. 직접 고치지 않는다.
> 문장 2,887개 = 결제·환불·약관 118개 + 나머지 2,769개.

## 쓰는 법
1. 아래 "검수 요청" 상자를 통째로 복사해 AI 대화창(GPT·Gemini 등)에 붙여 넣는다.
2. 이어서 "용어집" 표, 그다음 "파트 0 결제·환불·약관"을 붙여 넣는다.
3. 답을 받으면 "파트 1"부터 차례로 하나씩 붙여 넣는다(파트마다 한 번).
4. 고칠 문장은 개발 2팀에 그대로 넘기면 사전에 반영한다.

## 게임 소개
- 드래곤 한 마리를 손가락으로 끌어 날리며 몰려오는 마수를 자동 공격으로 쓸어 담는 한 손 로그라이크 서바이버 슈팅 게임(巨龍特攻隊).
- 레벨이 오를 때마다 스킬 카드 3장 중 하나를 골라 그 판만의 조합을 만들고, 엘리트와 단계 보스(2페이즈)를 쓰러뜨린다.
- 드래곤 24종 수집·육성, 40단계 × 난이도 3종(쉬움·어려움·매우 어려움), 장비·룬·연구소·패스·스킨으로 길게 키운다.

**대상:** 대만·홍콩, 10~30대 모바일 게임 이용자

**말투 기준:**
- 대만 표준 번체(正體字)와 대만 모바일 게임에서 흔히 쓰는 말투. 간체자·중국 본토 표현은 쓰지 않는다(예: 视频 X, 影片 O).
- 친근하고 짧게, 이용자는 你로 부른다. 지나치게 딱딱한 공문체나 인터넷 유행어는 피한다.
- 버튼·짧은 안내는 짧을수록 좋다(화면 칸이 좁음). 문장 부호는 전각(，。！？「」).
- 이름·용어는 아래 용어집을 따른다. 더 자연스러운 말이 있으면 바꾸지 말고 "제안"으로 적는다.
- 결제·환불·약관 문구는 뜻이 한 글자라도 달라지면 안 된다(금액·조건·기간·대상).

## 검수 요청 (이 상자를 그대로 복사해서 붙여 넣기)
```
당신은 대만·홍콩, 10~30대 모바일 게임 이용자를 잘 아는 모바일 게임 현지화 전문가입니다.
한국 모바일 게임 "巨龍特攻隊"(한 손 로그라이크 서바이버 슈팅, 드래곤 수집·육성)의 번체 중국어 번역을 검수해 주세요.

말투 기준:
- 대만 표준 번체(正體字)와 대만 모바일 게임에서 흔히 쓰는 말투. 간체자·중국 본토 표현은 쓰지 않는다(예: 视频 X, 影片 O).
- 친근하고 짧게, 이용자는 你로 부른다. 지나치게 딱딱한 공문체나 인터넷 유행어는 피한다.
- 버튼·짧은 안내는 짧을수록 좋다(화면 칸이 좁음). 문장 부호는 전각(，。！？「」).
- 이름·용어는 아래 용어집을 따른다. 더 자연스러운 말이 있으면 바꾸지 말고 "제안"으로 적는다.
- 결제·환불·약관 문구는 뜻이 한 글자라도 달라지면 안 된다(금액·조건·기간·대상).

곧 표를 여러 번에 나눠 붙여 넣습니다. 표의 열은 "한국어 | English | 中文(繁體)"이고, 결제 표에는 "역번역(번역문을 한국어로 되돌린 것)"이 더 있습니다.
한국어가 원문이고 English는 참고용입니다. 먼저 용어집을 받고, 그다음부터 이 형식으로 답해 주세요:

1) 고칠 문장만 표로: 번호 | 한국어 | 지금 中文(繁體) | 고친 中文(繁體) | 이유(뜻 오류 / 어색함 / 용어 불일치 / 너무 김)
2) 문제없는 문장은 적지 마세요. 표 끝에 "나머지 문제없음"만 적어 주세요.
3) {0} {1} 같은 자리표시자, <br>(줄바꿈), 숫자·기호는 그대로 두세요. 바꾸면 게임에서 깨집니다.
4) 결제·환불·약관 문장은 뜻(금액·조건·기간·대상)이 원문과 한 글자라도 다르면 반드시 지적해 주세요.
5) 용어집과 다른 표기를 쓰면 지적하되, 더 좋은 용어가 있으면 "용어 제안"으로 따로 적어 주세요.

준비되면 "준비됨"이라고만 답해 주세요.
```

## 용어집
이름·용어는 이 표를 기준으로 맞춰요(전체 이름표는 `docs/localization/GLOSSARY.md`).

| 한국어 | English | 中文(繁體) |
|---|---|---|
| 드래곤 특공대(게임 이름) | Dragon Force | 巨龍特攻隊 |
| 드래곤(일반 명사) | Dragon | 巨龍 |
| ○○ 드래곤(종 이름) | ○○ Dragon | ○○龍 |
| 엘리트 | Elite | 精英 |
| 보스 | Boss | 魔王 |
| 2페이즈(보스) | Phase 2 | 第二階段 · 第 {0} 階段 |
| 쉬움 / 어려움 / 매우 어려움 | Easy / Hard / Nightmare | 簡單 / 困難 / 噩夢 |
| 단계(스테이지) | Stage | 關卡 · 第{0}關 |
| 필살기 | Ultimate | 必殺技 |
| 기본 공격 | Basic Attack | 普通攻擊 |
| 액티브 / 패시브 | Active / Passive | 主動技能 / 被動技能 |
| 화염 브레스 | Fire Breath | 火焰吐息 |
| 번개 숨결 | Lightning Breath | 雷電吐息 |
| 드래곤 메테오 | Dragon Meteor | 巨龍隕石 |
| 드래곤 오브 | Dragon Orb | 巨龍法球 |
| 얼음 파편 / 날개 폭풍 | Ice Shards / Wing Storm | 冰晶破片 / 羽翼風暴 |
| 연구소 | Lab | 研究所 |
| 장비 / 룬 | Gear / Runes | 裝備 / 符文 |
| 드래곤 패스 / 루비 패스 | Dragon Pass / Ruby Pass | 巨龍通行證 / 紅寶石通行證 |
| 망토 / 발자국 / 스킨 | Cape / Footprints / Skins | 披風 / 足跡 / 外觀 |
| 루비 / 골드 | Rubies / Gold | 紅寶石 / 金幣 |
| 행동력 | Energy | 體力 |
| 정수 | Essence | 精華 |
| 조각(드래곤 승급 재료) | Shards | 碎片 |
| 범용 조각 | Universal Shards | 通用碎片 |
| 파편(공격으로 날아가는 조각) | Shards | 破片 |
| 상자 / 개봉권 | Chest / Chest Ticket | 寶箱 / 開箱券 |
| 천장(보장) | Pity | 保底 |
| 스킨 룰렛 / 행운 룰렛 | Skin Roulette / Lucky Roulette | 外觀輪盤 / 幸運輪盤 |
| 새 판(룰렛 교체) | new round | 新一輪 |
| 선물함 | Mailbox | 禮物箱 |
| 검은 왕관 조각(이야기) | Black Crown Shard | 黑色王冠碎片 |
| 마수 / 성지(이야기) | Beasts / Holy Land | 魔獸 / 聖地 |

## 파트 0 — 결제·환불·약관 (118개, 먼저 검수)
뜻이 틀리면 안 되는 문장이에요. 역번역은 번역문을 다시 한국어로 옮긴 것이라 원문과 뜻이 같은지 바로 비교할 수 있어요.

| # | 한국어 | English | 中文(繁體) | 역번역 |
|---|---|---|---|---|
| P1 | 결제·환불은 App Store 정책을 따라요<br>미성년자는 보호자 동의 후 구매해 주세요 | Payments and refunds follow App Store policy<br>Minors need guardian consent before purchasing | 付款與退款依照 App Store 政策<br>未成年人請在取得監護人同意後購買 | 결제와 환불은 App Store 정책에 따릅니다<br>미성년자는 보호자의 동의를 받은 후 구매해 주세요 |
| P2 | 결제·환불은 App Store 정책을 따라요 미성년자는 보호자 동의 후 구매해 주세요 | Payments and refunds follow App Store policy Minors need guardian consent before purchasing | 付款與退款依照 App Store 政策 未成年人請在取得監護人同意後購買 | 결제와 환불은 App Store 정책에 따릅니다 미성년자는 보호자의 동의를 받은 후 구매해 주세요 |
| P3 | 결제·환불은 App Store 정책을 따라요<br>미성년자는 보호자 동의 후 구매해 주세요<br> | Payments and refunds follow App Store policy<br>Minors need guardian consent before purchasing<br> | 付款與退款依照 App Store 政策<br>未成年人請在取得監護人同意後購買<br> | 결제와 환불은 App Store 정책에 따릅니다<br>미성년자는 보호자의 동의를 받은 후 구매해 주세요<br> |
| P4 | 결제·환불은 App Store 정책을 따라요 미성년자는 보호자 동의 후 구매해 주세요<br> | Payments and refunds follow App Store policy Minors need guardian consent before purchasing<br> | 付款與退款依照 App Store 政策 未成年人請在取得監護人同意後購買<br> | 결제와 환불은 App Store 정책에 따릅니다 미성년자는 보호자의 동의를 받은 후 구매해 주세요<br> |
| P5 | 결제·환불은 App Store 정책을 따라요<br>미성년자는 보호자 동의 후 구매해 주세요 받은 유료 상품을 쓰지 않았다면 7일 안에 청약철회를 요청할 수 있고, 쓰거나 연 상품은 철회가 제한돼요<br>유료 상품은 결제 서버 확인 뒤 지급돼요 | Payments and refunds follow App Store policy<br>Minors need guardian consent before purchasing. If you haven't used a paid item, you can request a withdrawal within 7 days; used or opened items can't be withdrawn<br>Paid items are delivered after server verification | 付款與退款依照 App Store 政策<br>未成年人請在取得監護人同意後購買。若尚未使用已收到的付費商品，可在7天內申請撤銷購買；已使用或已開啟的商品，撤銷會受到限制<br>付費商品將在付款伺服器確認後發放 | 결제와 환불은 App Store 정책에 따릅니다<br>미성년자는 보호자의 동의를 받은 후 구매해 주세요. 받은 유료 상품을 아직 사용하지 않았다면 7일 이내에 구매 철회를 신청할 수 있으며, 이미 사용했거나 연 상품은 철회가 제한됩니다<br>유료 상품은 결제 서버 확인 후 지급됩니다 |
| P6 | 결제·환불은 App Store 정책을 따라요 미성년자는 보호자 동의 후 구매해 주세요 받은 유료 상품을 쓰지 않았다면 7일 안에 청약철회를 요청할 수 있고, 쓰거나 연 상품은 철회가 제한돼요 유료 상품은 결제 서버 확인 뒤 지급돼요 | Payments and refunds follow App Store policy Minors need guardian consent before purchasing. If you haven't used a paid item, you can request a withdrawal within 7 days; used or opened items can't be withdrawn Paid items are delivered after server verification | 付款與退款依照 App Store 政策 未成年人請在取得監護人同意後購買。若尚未使用已收到的付費商品，可在7天內申請撤銷購買；已使用或已開啟的商品，撤銷會受到限制 付費商品將在付款伺服器確認後發放 | 결제와 환불은 App Store 정책에 따릅니다 미성년자는 보호자의 동의를 받은 후 구매해 주세요. 받은 유료 상품을 아직 사용하지 않았다면 7일 이내에 구매 철회를 신청할 수 있으며, 이미 사용했거나 연 상품은 철회가 제한됩니다 유료 상품은 결제 서버 확인 후 지급됩니다 |
| P7 | 받은 유료 상품을 쓰지 않았다면 7일 안에 청약철회를 요청할 수 있고,<br>쓰거나 연 상품은 철회가 제한돼요<br>유료 상품은 결제 서버 확인 뒤 지급돼요 | If you haven't used a paid item, you can request a withdrawal within 7 days;<br>used or opened items can't be withdrawn<br>Paid items are delivered after server verification | 若尚未使用已收到的付費商品，可在7天內申請撤銷購買；<br>已使用或已開啟的商品，撤銷會受到限制<br>付費商品將在付款伺服器確認後發放 | 받은 유료 상품을 아직 사용하지 않았다면 7일 이내에 구매 철회를 신청할 수 있으며,<br>이미 사용했거나 연 상품은 철회가 제한됩니다<br>유료 상품은 결제 서버 확인 후 지급됩니다 |
| P8 | 받은 유료 상품을 쓰지 않았다면 7일 안에 청약철회를 요청할 수 있고,<br>쓰거나 연 상품은 철회가 제한돼요 유료 상품은 결제 서버 확인 뒤 지급돼요 | If you haven't used a paid item, you can request a withdrawal within 7 days;<br>used or opened items can't be withdrawn Paid items are delivered after server verification | 若尚未使用已收到的付費商品，可在7天內申請撤銷購買；<br>已使用或已開啟的商品，撤銷會受到限制 付費商品將在付款伺服器確認後發放 | 받은 유료 상품을 아직 사용하지 않았다면 7일 이내에 구매 철회를 신청할 수 있으며,<br>이미 사용했거나 연 상품은 철회가 제한됩니다 유료 상품은 결제 서버 확인 후 지급됩니다 |
| P9 | 받은 유료 상품을 쓰지 않았다면 7일 안에 청약철회를 요청할 수 있고, 쓰거나 연 상품은 철회가 제한돼요<br>유료 상품은 결제 서버 확인 뒤 지급돼요 | If you haven't used a paid item, you can request a withdrawal within 7 days; used or opened items can't be withdrawn<br>Paid items are delivered after server verification | 若尚未使用已收到的付費商品，可在7天內申請撤銷購買；已使用或已開啟的商品，撤銷會受到限制<br>付費商品將在付款伺服器確認後發放 | 받은 유료 상품을 아직 사용하지 않았다면 7일 이내에 구매 철회를 신청할 수 있으며, 이미 사용했거나 연 상품은 철회가 제한됩니다<br>유료 상품은 결제 서버 확인 후 지급됩니다 |
| P10 | 받은 유료 상품을 쓰지 않았다면 7일 안에 청약철회를 요청할 수 있고, 쓰거나 연 상품은 철회가 제한돼요 유료 상품은 결제 서버 확인 뒤 지급돼요 | If you haven't used a paid item, you can request a withdrawal within 7 days; used or opened items can't be withdrawn Paid items are delivered after server verification | 若尚未使用已收到的付費商品，可在7天內申請撤銷購買；已使用或已開啟的商品，撤銷會受到限制 付費商品將在付款伺服器確認後發放 | 받은 유료 상품을 아직 사용하지 않았다면 7일 이내에 구매 철회를 신청할 수 있으며, 이미 사용했거나 연 상품은 철회가 제한됩니다 유료 상품은 결제 서버 확인 후 지급됩니다 |
| P11 | 쓰거나 연 상품은 철회가 제한돼요<br>유료 상품은 결제 서버 확인 뒤 지급돼요 | used or opened items can't be withdrawn<br>Paid items are delivered after server verification | 已使用或已開啟的商品，撤銷會受到限制<br>付費商品將在付款伺服器確認後發放 | 이미 사용했거나 연 상품은 철회가 제한됩니다<br>유료 상품은 결제 서버 확인 후 지급됩니다 |
| P12 | 쓰거나 연 상품은 철회가 제한돼요 유료 상품은 결제 서버 확인 뒤 지급돼요 | used or opened items can't be withdrawn Paid items are delivered after server verification | 已使用或已開啟的商品，撤銷會受到限制 付費商品將在付款伺服器確認後發放 | 이미 사용했거나 연 상품은 철회가 제한됩니다 유료 상품은 결제 서버 확인 후 지급됩니다 |
| P13 | 결제는 토스 인앱결제로 진행돼요<br>환불: iPhone은 Apple 고객센터, Android는 토스 앱 '환불받기'<br> | Payments use Toss in-app payments<br>Refunds: iPhone via Apple Support, Android via 'Get a refund' in the Toss app<br> | 透過 Toss App 內購付款<br>退款：iPhone 請洽 Apple 客服，Android 請至 Toss App 的「환불받기」（申請退款）<br> | 토스 앱 인앱결제로 결제해요<br>환불: iPhone은 Apple 고객센터에 문의, Android는 토스 앱의 '환불받기'(환불 신청)으로<br> |
| P14 | 결제는 토스 인앱결제로 진행돼요 환불: iPhone은 Apple 고객센터, Android는 토스 앱 '환불받기'<br> | Payments use Toss in-app payments Refunds: iPhone via Apple Support, Android via 'Get a refund' in the Toss app<br> | 透過 Toss App 內購付款 退款：iPhone 請洽 Apple 客服，Android 請至 Toss App 的「환불받기」（申請退款）<br> | 토스 앱 인앱결제로 결제해요 환불: iPhone은 Apple 고객센터에 문의, Android는 토스 앱의 '환불받기'(환불 신청)으로<br> |
| P15 | 미성년자는 보호자 동의 후 구매해 주세요<br>받은 유료 상품을 쓰지 않았다면 7일 안에<br>청약철회를 요청할 수 있고, 쓰거나 연 상품은 철회가 제한돼요 | Minors need guardian consent before purchasing<br>If you haven't used a paid item, you can request<br>a withdrawal within 7 days; used or opened items can't be withdrawn | 未成年人請在取得監護人同意後購買<br>若尚未使用已收到的付費商品，可在7天內<br>申請撤銷購買；已使用或已開啟的商品，撤銷會受到限制 | 미성년자는 보호자의 동의를 받은 후 구매해 주세요<br>받은 유료 상품을 아직 사용하지 않았다면 7일 이내에<br>구매 철회를 신청할 수 있으며, 이미 사용했거나 연 상품은 철회가 제한됩니다 |
| P16 | 미성년자는 보호자 동의 후 구매해 주세요 받은 유료 상품을 쓰지 않았다면 7일 안에<br>청약철회를 요청할 수 있고, 쓰거나 연 상품은 철회가 제한돼요 | Minors need guardian consent before purchasing If you haven't used a paid item, you can request<br>a withdrawal within 7 days; used or opened items can't be withdrawn | 未成年人請在取得監護人同意後購買 若尚未使用已收到的付費商品，可在7天內<br>申請撤銷購買；已使用或已開啟的商品，撤銷會受到限制 | 미성년자는 보호자의 동의를 받은 후 구매해 주세요 받은 유료 상품을 아직 사용하지 않았다면 7일 이내에<br>구매 철회를 신청할 수 있으며, 이미 사용했거나 연 상품은 철회가 제한됩니다 |
| P17 | 결제는 토스 인앱결제로 진행돼요<br>환불: iPhone은 Apple 고객센터, Android는 토스 앱 '환불받기'<br>미성년자는 보호자 동의 후 구매해 주세요<br>받은 유료 상품을 쓰지 않았다면 7일 안에<br>청약철회를 요청할 수 있고, 쓰거나 연 상품은 철회가 제한돼요 | Payments use Toss in-app payments<br>Refunds: iPhone via Apple Support, Android via 'Get a refund' in the Toss app<br>Minors need guardian consent before purchasing<br>If you haven't used a paid item, you can request<br>a withdrawal within 7 days; used or opened items can't be withdrawn | 透過 Toss App 內購付款<br>退款：iPhone 請洽 Apple 客服，Android 請至 Toss App 的「환불받기」（申請退款）<br>未成年人請在取得監護人同意後購買<br>若尚未使用已收到的付費商品，可在7天內<br>申請撤銷購買；已使用或已開啟的商品，撤銷會受到限制 | 토스 앱 인앱결제로 결제해요<br>환불: iPhone은 Apple 고객센터에 문의, Android는 토스 앱의 '환불받기'(환불 신청)으로<br>미성년자는 보호자의 동의를 받은 뒤 구매해 주세요<br>받은 유료 상품을 아직 쓰지 않았다면 7일 안에<br>구매 철회를 신청할 수 있고, 이미 쓰거나 연 상품은 철회가 제한돼요 |
| P18 | 결제는 토스 인앱결제로 진행돼요 환불: iPhone은 Apple 고객센터, Android는 토스 앱 '환불받기'<br>미성년자는 보호자 동의 후 구매해 주세요 받은 유료 상품을 쓰지 않았다면 7일 안에<br>청약철회를 요청할 수 있고, 쓰거나 연 상품은 철회가 제한돼요 | Payments use Toss in-app payments Refunds: iPhone via Apple Support, Android via 'Get a refund' in the Toss app<br>Minors need guardian consent before purchasing If you haven't used a paid item, you can request<br>a withdrawal within 7 days; used or opened items can't be withdrawn | 透過 Toss App 內購付款 退款：iPhone 請洽 Apple 客服，Android 請至 Toss App 的「환불받기」（申請退款）<br>未成年人請在取得監護人同意後購買 若尚未使用已收到的付費商品，可在7天內<br>申請撤銷購買；已使用或已開啟的商品，撤銷會受到限制 | 토스 앱 인앱결제로 결제해요 환불: iPhone은 Apple 고객센터에 문의, Android는 토스 앱의 '환불받기'(환불 신청)으로<br>미성년자는 보호자의 동의를 받은 뒤 구매해 주세요 받은 유료 상품을 아직 쓰지 않았다면 7일 안에<br>구매 철회를 신청할 수 있고, 이미 쓰거나 연 상품은 철회가 제한돼요 |
| P19 | 결제는 토스 인앱결제로 진행돼요<br>환불: iPhone은 Apple 고객센터, Android는 토스 앱 '환불받기' 미성년자는 보호자 동의 후 구매해 주세요<br>받은 유료 상품을 쓰지 않았다면 7일 안에 청약철회를 요청할 수 있고, 쓰거나 연 상품은 철회가 제한돼요 | Payments use Toss in-app payments<br>Refunds: iPhone via Apple Support, Android via 'Get a refund' in the Toss app Minors need guardian consent before purchasing<br>If you haven't used a paid item, you can request a withdrawal within 7 days; used or opened items can't be withdrawn | 透過 Toss App 內購付款<br>退款：iPhone 請洽 Apple 客服，Android 請至 Toss App 的「환불받기」（申請退款） 未成年人請在取得監護人同意後購買<br>若尚未使用已收到的付費商品，可在7天內申請撤銷購買；已使用或已開啟的商品，撤銷會受到限制 | 토스 앱 인앱결제로 결제해요<br>환불: iPhone은 Apple 고객센터에 문의, Android는 토스 앱의 '환불받기'(환불 신청)으로 미성년자는 보호자의 동의를 받은 뒤 구매해 주세요<br>받은 유료 상품을 아직 쓰지 않았다면 7일 안에 구매 철회를 신청할 수 있고, 이미 쓰거나 연 상품은 철회가 제한돼요 |
| P20 | 결제는 토스 인앱결제로 진행돼요 환불: iPhone은 Apple 고객센터, Android는 토스 앱 '환불받기' 미성년자는 보호자 동의 후 구매해 주세요 받은 유료 상품을 쓰지 않았다면 7일 안에 청약철회를 요청할 수 있고, 쓰거나 연 상품은 철회가 제한돼요 | Payments use Toss in-app payments Refunds: iPhone via Apple Support, Android via 'Get a refund' in the Toss app Minors need guardian consent before purchasing If you haven't used a paid item, you can request a withdrawal within 7 days; used or opened items can't be withdrawn | 透過 Toss App 內購付款 退款：iPhone 請洽 Apple 客服，Android 請至 Toss App 的「환불받기」（申請退款） 未成年人請在取得監護人同意後購買 若尚未使用已收到的付費商品，可在7天內申請撤銷購買；已使用或已開啟的商品，撤銷會受到限制 | 토스 앱 인앱결제로 결제해요 환불: iPhone은 Apple 고객센터에 문의, Android는 토스 앱의 '환불받기'(환불 신청)으로 미성년자는 보호자의 동의를 받은 뒤 구매해 주세요 받은 유료 상품을 아직 쓰지 않았다면 7일 안에 구매 철회를 신청할 수 있고, 이미 쓰거나 연 상품은 철회가 제한돼요 |
| P21 | 열쇠 가격은 이번 주 첫 번째 {0}원, 두 번째 {1}원, 세 번째부터 {2}원 | Key price this week: 1st {0}, 2nd {1}, 3rd and later {2} | 本週鑰匙價格：第1把{0}、第2把{1}、第3把起{2} | 이번 주 열쇠 가격: 1번째 {0}, 2번째 {1}, 3번째부터 {2} |
| P22 | 새 판이 오면 다시 첫 번째 가격부터예요 | A new board resets the price | 新一輪開始時，價格會從第1把重新計算 | 새 회차가 시작되면 가격은 1번째부터 다시 계산됩니다 |
| P23 | 행동력 구매 | Buy Energy | 購買體力 | 체력 구매 |
| P24 | 개인정보처리방침 | Privacy Policy | 隱私權政策 | 개인정보 보호정책 |
| P25 | 이용약관 | Terms of Service | 服務條款 | 서비스 약관 |
| P26 | Apple 연결은 App Store 앱에서 할 수 있어요 | Apple linking is available in the App Store app | 請在 App Store 版 App 中連結 Apple | App Store 버전 앱에서 Apple을 연결해 주세요 |
| P27 | [골드 구매] {0} | [Gold Purchase] {0} | [金幣購買] {0} | [금화 구매] {0} |
| P28 | {0}원 | {0} | {0} | {0} |
| P29 | · 열쇠 1개({0}원)로 1회. 뽑힌 칸은 다시 나오지 않고, 남은 칸의 가중치로 확률을 다시 나눕니다. | · 1 Key ({0}) per spin. Drawn slots won't appear again; odds are recalculated from the remaining slots' weights. | · 1把鑰匙（{0}）轉1次。抽中的格子不會再出現，機率會依剩餘格子的權重重新分配。 | · 열쇠 1개({0})로 1번 돌려요. 뽑힌 칸은 다시 나오지 않고, 확률은 남은 칸의 가중치로 다시 나뉘어요. |
| P30 | 결제 사용자 전환 실패 | Payment user switch failed | 付款使用者切換失敗 | 결제 사용자 전환 실패 |
| P31 | 결제 승인을 기다리는 중이에요. 승인되면 자동으로 지급돼요 | Payment pending approval. It will be delivered automatically once approved | 正在等待付款核准，核准後將自動發放 | 결제 승인을 기다리는 중입니다. 승인되면 자동으로 지급됩니다 |
| P32 | 결제 실패 | Payment Failed | 付款失敗 | 결제 실패 |
| P33 | 결제 준비 실패 | Payment setup failed | 付款準備失敗 | 결제 준비 실패 |
| P34 | 결제 확인이 늦어지고 있어요. 잠시 뒤 "구매 복원"을 눌러 주세요 | Payment confirmation is delayed. Please tap "Restore Purchases" shortly | 付款確認有所延遲。請稍後點選「恢復購買」 | 결제 확인이 지연되고 있습니다. 잠시 후 '구매 복원'을 눌러 주세요 |
| P35 | 결제·환불은 App Store 정책을 따라요 | Payments and refunds follow App Store policy | 付款與退款依照 App Store 政策辦理 | 결제와 환불은 App Store 정책에 따라 처리됩니다 |
| P36 | 결제·환불은 App Store 정책을 따라요 · 미성년자는 보호자 동의 후 구매해 주세요 | Payments and refunds follow App Store policy · Minors need guardian consent before purchasing | 付款與退款依照 App Store 政策 · 未成年人請在取得監護人同意後購買 | 결제와 환불은 App Store 정책에 따릅니다 · 미성년자는 보호자의 동의를 받은 후 구매해 주세요 |
| P37 | 결제·환불은 App Store 정책을 따라요 · 미성년자는 보호자 동의 후 구매해 주세요<br> | Payments and refunds follow App Store policy · Minors need guardian consent before purchasing<br> | 付款與退款依照 App Store 政策 · 未成年人請在取得監護人同意後購買<br> | 결제와 환불은 App Store 정책에 따릅니다 · 미성년자는 보호자의 동의를 받은 후 구매해 주세요<br> |
| P38 | 결제·환불은 App Store 정책을 따라요 · 미성년자는 보호자 동의 후 구매해 주세요 받은 유료 상품을 쓰지 않았다면 7일 안에 청약철회를 요청할 수 있고, 쓰거나 연 상품은 철회가 제한돼요 · 유료 상품은 결제 서버 확인 뒤 지급돼요 | Payments and refunds follow App Store policy · Minors need guardian consent before purchasing. If you haven't used a paid item, you can request a withdrawal within 7 days; used or opened items can't be withdrawn · Paid items are delivered after server verification | 付款與退款依照 App Store 政策 · 未成年人請在取得監護人同意後購買。若尚未使用已收到的付費商品，可在7天內申請撤銷購買；已使用或已開啟的商品，撤銷會受到限制 · 付費商品將在付款伺服器確認後發放 | 결제와 환불은 App Store 정책에 따릅니다 · 미성년자는 보호자의 동의를 받은 후 구매해 주세요. 받은 유료 상품을 아직 사용하지 않았다면 7일 이내에 구매 철회를 신청할 수 있으며, 이미 사용했거나 연 상품은 철회가 제한됩니다 · 유료 상품은 결제 서버 확인 후 지급됩니다 |
| P39 | 결제는 App Store 앱에서 할 수 있어요 | Purchases are available in the App Store app | 請在 App Store 版 App 中付款 | App Store 버전 앱에서 결제해 주세요 |
| P40 | 결제를 완료하지 못했어요. 잠시 뒤 다시 시도해 주세요 | Couldn't complete payment. Please try again shortly | 付款未完成，請稍後再試 | 결제가 완료되지 않았습니다. 잠시 후 다시 시도해 주세요 |
| P41 | 계속하려면 App Store에서 업데이트해 주세요 | Please update on the App Store to continue | 請前往 App Store 更新後繼續 | App Store에서 업데이트한 후 계속해 주세요 |
| P42 | 계정 삭제 | Delete Account | 刪除帳號 | 계정 삭제 |
| P43 | 계정 삭제 실패 | Account deletion failed | 帳號刪除失敗 | 계정 삭제 실패 |
| P44 | 계정을 삭제하면 드래곤·장비·골드·루비(구매한 루비 포함)와 | Deleting your account erases your dragons, gear, Gold, Rubies (including purchased Rubies) | 刪除帳號後，巨龍·裝備·金幣·紅寶石（含購買的紅寶石）與 | 계정을 삭제하면 드래곤·장비·골드·루비(구매한 루비 포함)와 |
| P45 | 계정을 삭제하면 드래곤·장비·골드·루비(구매한 루비 포함)와<br>모든 진행 기록이 지워지고 되돌릴 수 없어요. | Deleting your account erases your dragons, gear,<br>Gold, Rubies (including purchased Rubies)<br>and all progress. This can't be undone. | 刪除帳號後，巨龍·裝備·金幣·紅寶石（含購買的紅寶石）與<br>所有進度紀錄都會被清除，且無法復原。 | 계정을 삭제하면 드래곤·장비·골드·루비(구매한 루비 포함)와<br>모든 진행 기록이 지워지고 되돌릴 수 없어요. |
| P46 | 계정을 삭제하면 드래곤·장비·골드·루비(구매한 루비 포함)와 모든 진행 기록이 지워지고 되돌릴 수 없어요. | Deleting your account erases your dragons, gear, Gold, Rubies (including purchased Rubies) and all progress. This can't be undone. | 刪除帳號後，巨龍·裝備·金幣·紅寶石（含購買的紅寶石）與所有進度紀錄都會被清除，且無法復原。 | 계정을 삭제하면 드래곤·장비·골드·루비(구매한 루비 포함)와 모든 진행 기록이 지워지고 되돌릴 수 없어요. |
| P47 | 구매 가능 확인 실패 | Purchase availability check failed | 無法確認是否可購買 | 구매 가능 여부를 확인할 수 없음 |
| P48 | 구매 복원 | Restore Purchases | 恢復購買 | 구매 복원 |
| P49 | 구매 복원은 App Store 앱에서 할 수 있어요 | Restore purchases in the App Store app | 請在 App Store 版 App 中恢復購買 | App Store 버전 앱에서 구매를 복원해 주세요 |
| P50 | 구매 완료 | Purchase Complete | 購買完成 | 구매 완료 |
| P51 | 구매 완료! | Purchase Complete! | 購買完成！ | 구매 완료! |
| P52 | 구매함 ✔ | Purchased ✔ | 已購買 ✔ | 구매함 ✔ |
| P53 | 남은 구매 {0}/{1} | Left {0}/{1} | 剩餘購買次數 {0}/{1} | 남은 구매 횟수 {0}/{1} |
| P54 | 로열 패스를 구매하면 받을 수 있어요 | Purchase the Royal Pass to claim | 購買皇家通行證即可領取 | 로열 통행증을 구매하면 받을 수 있습니다 |
| P55 | 루비 구매 | Buy Rubies | 購買紅寶石 | 루비 구매 |
| P56 | 루비 구매는 App Store 앱에서 할 수 있어요 | Buy Rubies in the App Store app | 紅寶石可在 App Store 版 App 中購買 | 루비는 App Store 버전 앱에서 구매할 수 있습니다 |
| P57 | 루비는 게임 보상과 App Store 구매로 얻을 수 있어요. | Get Rubies from game rewards and App Store purchases. | 紅寶石可透過遊戲獎勵與 App Store 購買取得。 | 루비는 게임 보상과 App Store 구매를 통해 얻을 수 있습니다. |
| P58 | 미성년자는 보호자 동의 후 구매해 주세요 | Minors need guardian consent before purchasing | 未成年人請取得監護人同意後再購買 | 미성년자는 보호자의 동의를 받은 뒤에 구매해 주세요 |
| P59 | 받은 유료 상품을 쓰지 않았다면 7일 안에 청약철회를 요청할 수 있고, | If you haven't used a paid item, you can request a withdrawal within 7 days; | 若尚未使用已收到的付費商品，可在7天內申請撤銷購買； | 받은 유료 상품을 아직 사용하지 않았다면 7일 이내에 구매 철회를 신청할 수 있으며, |
| P60 | 받은 유료 상품을 쓰지 않았다면 7일 안에 청약철회를 요청할 수 있고,<br>쓰거나 연 상품은 철회가 제한돼요 · 유료 상품은 결제 서버 확인 뒤 지급돼요 | If you haven't used a paid item, you can request a withdrawal within 7 days;<br>used or opened items can't be withdrawn · Paid items are delivered after server verification | 若尚未使用已收到的付費商品，可在7天內申請撤銷購買；<br>已使用或已開啟的商品，撤銷會受到限制 · 付費商品將在付款伺服器確認後發放 | 받은 유료 상품을 아직 사용하지 않았다면 7일 이내에 구매 철회를 신청할 수 있으며,<br>이미 사용했거나 연 상품은 철회가 제한됩니다 · 유료 상품은 결제 서버 확인 후 지급됩니다 |
| P61 | 받은 유료 상품을 쓰지 않았다면 7일 안에 청약철회를 요청할 수 있고, 쓰거나 연 상품은 철회가 제한돼요 · 유료 상품은 결제 서버 확인 뒤 지급돼요 | If you haven't used a paid item, you can request a withdrawal within 7 days; used or opened items can't be withdrawn · Paid items are delivered after server verification | 若尚未使用已收到的付費商品，可在7天內申請撤銷購買；已使用或已開啟的商品，撤銷會受到限制 · 付費商品將在付款伺服器確認後發放 | 받은 유료 상품을 아직 사용하지 않았다면 7일 이내에 구매 철회를 신청할 수 있으며, 이미 사용했거나 연 상품은 철회가 제한됩니다 · 유료 상품은 결제 서버 확인 후 지급됩니다 |
| P62 | 복원 완료 | Restored | 恢復完成 | 복원 완료 |
| P63 | 복원 완료 · {0} | Restored · {0} | 恢復完成 · {0} | 복원 완료 · {0} |
| P64 | 복원하지 못했어요. 잠시 뒤 다시 시도해 주세요 | Couldn't restore. Please try again shortly | 恢復失敗，請稍後再試 | 복원에 실패했습니다. 잠시 후 다시 시도해 주세요 |
| P65 | 복원할 결제가 없어요 | No purchases to restore | 沒有可恢復的購買項目 | 복원할 구매 항목이 없어요 |
| P66 | 상품 | Product | 商品 | 상품 |
| P67 | 상품 정보 불러오기 실패 | Couldn't load product info | 商品資訊載入失敗 | 상품 정보 불러오기 실패 |
| P68 | 스킨 룰렛 열쇠 첫 구매 | Skin Roulette Key (1st this week) | 外觀輪盤鑰匙 首次購買 | 외형 룰렛 열쇠 첫 구매 |
| P69 | · 열쇠 가격은 이번 주 판에서 첫 번째 {0}원, 두 번째 {1}원, 세 번째부터 {2}원. 새 판이 오면 다시 첫 번째 가격부터. | · Key price on this week's board: 1st {0}, 2nd {1}, then {2} each. Resets to the 1st price when the board changes. | · 本週輪盤的鑰匙價格：第1把{0}、第2把{1}、第3把起每把{2}。新一輪開始時從第1把價格重新計算。 | · 이번 주 룰렛의 열쇠 가격: 1번째 {0}, 2번째 {1}, 3번째부터는 개당 {2}. 새 회차가 시작되면 1번째 가격부터 다시 계산합니다. |
| P70 | 열쇠 가격이 바뀌었어요. 다시 눌러 주세요 | The Key price changed. Please tap again | 鑰匙價格已變更，請再按一次 | 열쇠 가격이 변경되었습니다. 다시 한 번 눌러 주세요 |
| P71 | 이 가격의 열쇠는 준비 중이에요 | This Key price isn't available yet | 此價格的鑰匙準備中 | 이 가격의 열쇠는 준비 중입니다 |
| P72 | 스토어 복원 실패(서버 장부는 계속 확인) | Store restore failed (server records still checked) | 商店購買恢復失敗（仍會持續確認伺服器紀錄） | 스토어 구매 복원 실패(서버 기록은 계속 확인해요) |
| P73 | 스토어에 없는 상품: {0} | Product not in store: {0} | 商店中沒有此商品：{0} | 상점에 이 상품이 없음: {0} |
| P74 | 쓰거나 연 상품은 철회가 제한돼요 | used or opened items can't be withdrawn | 已使用或已開啟的商品，撤銷購買會受到限制 | 이미 사용했거나 연 상품은 구매 철회가 제한됩니다 |
| P75 | 쓰거나 연 상품은 철회가 제한돼요 · 유료 상품은 결제 서버 확인 뒤 지급돼요 | used or opened items can't be withdrawn · Paid items are delivered after server verification | 已使用或已開啟的商品，撤銷會受到限制 · 付費商品將在付款伺服器確認後發放 | 이미 사용했거나 연 상품은 철회가 제한됩니다 · 유료 상품은 결제 서버 확인 후 지급됩니다 |
| P76 | 열쇠 구매 | Buy Keys | 購買鑰匙 | 열쇠 구매 |
| P77 | 열쇠가 없어요 — 열쇠를 구매해 주세요 | No Keys — please buy a Key | 沒有鑰匙 — 請購買鑰匙 | 열쇠가 없습니다 — 열쇠를 구매해 주세요 |
| P78 | 열쇠는 App Store 앱에서 구매할 수 있어요 | Keys can be bought in the App Store app | 鑰匙可在 App Store 版 App 中購買 | 열쇠는 App Store 버전 앱에서 구매할 수 있습니다 |
| P79 | 유료 상품은 결제 서버 확인 뒤 지급돼요 | Paid items are delivered after server verification | 付費商品會在付款伺服器確認後發放 | 유료 상품은 결제 서버에서 확인된 후 지급됩니다 |
| P80 | 유료 패스는 구매한 시즌에만 적용돼요 | The paid pass only applies to the season it was bought for | 付費通行證僅適用於購買的賽季 | 유료 통행증은 구매한 시즌에만 적용됩니다 |
| P81 | 유료 패스는 구매한 시즌에만 적용돼요<br>{0} | The paid pass only applies to the season it was bought for<br>{0} | 付費通行證僅適用於購買的賽季<br>{0} | 유료 통행증은 구매한 시즌에만 적용됩니다<br>{0} |
| P82 | 유료 패스는 구매한 시즌에만 적용돼요 {0} | The paid pass only applies to the season it was bought for {0} | 付費通行證僅適用於購買的賽季 {0} | 유료 통행증은 구매한 시즌에만 적용됩니다 {0} |
| P83 | 프리미엄 패스를 구매하면 받을 수 있어요 | Purchase the Premium Pass to claim | 購買高級通行證即可領取 | 고급 통행증을 구매하면 받을 수 있습니다 |
| P84 | 루비 패스를 구매하면 받을 수 있어요 | Buy the Ruby Pass to claim this | 購買紅寶石通行證即可領取 | 루비 통행증을 구매하면 받을 수 있습니다 |
| P85 | 결제·환불은 Google Play 정책을 따라요 | Payments and refunds follow Google Play policy | 付款與退款依照 Google Play 政策辦理 | 결제와 환불은 Google Play 정책에 따라 처리됩니다 |
| P86 | {0} 선택 완료 (구매 전에는 바꿀 수 있어요) | {0} chosen (you can change it before buying) | 已選擇{0}（購買前仍可更換） | {0}을(를) 골랐어요(구매 전에는 바꿀 수 있어요) |
| P87 | 신규 패스를 구매하면 받을 수 있어요 | Buy the New Pass to claim this | 購買新巨龍通行證即可領取 | 신규 드래곤 패스를 구매하면 받을 수 있어요 |
| P88 | 신규 패스<br>{0}원 | New Pass<br>{0} | 新巨龍通行證<br>{0} | 신규 드래곤 패스<br>{0} |
| P89 | 바하무트 패스<br>{0}원 | Bahamut Pass<br>{0} | 巴哈姆特通行證<br>{0} | 바하무트 통행증<br>{0} |
| P90 | 구매 내역 | Purchase History | 購買紀錄 | 구매 기록 |
| P91 | 루비는 게임 보상과 토스 인앱결제로 얻을 수 있어요. | Rubies can be earned in-game or purchased with Toss in-app payments. | 紅寶石可透過遊戲獎勵與 Toss App 內購取得。 | 루비는 게임 보상과 토스 앱 인앱결제로 얻을 수 있어요. |
| P92 | 구매 내역이 없어요 | No purchases yet | 沒有購買紀錄 | 구매 기록이 없습니다 |
| P93 | 구매 내역을 불러오지 못했어요. 잠시 뒤 다시 시도해 주세요 | Couldn't load purchase history. Please try again later | 購買紀錄載入失敗，請稍後再試 | 구매 기록을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요 |
| P94 | 환불됨 | Refunded | 已退款 | 환불됨 |
| P95 | 지금은 결제할 수 없어요. 잠시 뒤 다시 시도해 주세요 | Payments aren't available right now. Please try again later | 目前無法付款，請稍後再試 | 지금은 결제할 수 없습니다. 잠시 후 다시 시도해 주세요 |
| P96 | 결제는 토스 인앱결제로 진행돼요 · 환불: iPhone은 Apple 고객센터, Android는 토스 앱 '환불받기'<br> | Payments use Toss in-app payments · Refunds: iPhone via Apple Support, Android via 'Get a refund' in the Toss app<br> | 透過 Toss App 內購付款 · 退款：iPhone 請洽 Apple 客服，Android 請至 Toss App 的「환불받기」（申請退款）<br> | 토스 앱 인앱결제로 결제해요 · 환불: iPhone은 Apple 고객센터에 문의, Android는 토스 앱의 '환불받기'(환불 신청)으로<br> |
| P97 | 미성년자는 보호자 동의 후 구매해 주세요 · 받은 유료 상품을 쓰지 않았다면 7일 안에<br>청약철회를 요청할 수 있고, 쓰거나 연 상품은 철회가 제한돼요 | Minors need guardian consent before purchasing · If you haven't used a paid item, you can request<br>a withdrawal within 7 days; used or opened items can't be withdrawn | 未成年人請在取得監護人同意後購買 · 若尚未使用已收到的付費商品，可在7天內<br>申請撤銷購買；已使用或已開啟的商品，撤銷會受到限制 | 미성년자는 보호자의 동의를 받은 후 구매해 주세요 · 받은 유료 상품을 아직 사용하지 않았다면 7일 이내에<br>구매 철회를 신청할 수 있으며, 이미 사용했거나 연 상품은 철회가 제한됩니다 |
| P98 | 결제는 토스 인앱결제로 진행돼요 · 환불: iPhone은 Apple 고객센터, Android는 토스 앱 '환불받기'<br>미성년자는 보호자 동의 후 구매해 주세요 · 받은 유료 상품을 쓰지 않았다면 7일 안에<br>청약철회를 요청할 수 있고, 쓰거나 연 상품은 철회가 제한돼요 | Payments use Toss in-app payments · Refunds: iPhone via Apple Support, Android via 'Get a refund' in the Toss app<br>Minors need guardian consent before purchasing · If you haven't used a paid item, you can request<br>a withdrawal within 7 days; used or opened items can't be withdrawn | 透過 Toss App 內購付款 · 退款：iPhone 請洽 Apple 客服，Android 請至 Toss App 的「환불받기」（申請退款）<br>未成年人請在取得監護人同意後購買 · 若尚未使用已收到的付費商品，可在7天內<br>申請撤銷購買；已使用或已開啟的商品，撤銷會受到限制 | 토스 앱 인앱결제로 결제해요 · 환불: iPhone은 Apple 고객센터에 문의, Android는 토스 앱의 '환불받기'(환불 신청)으로<br>미성년자는 보호자의 동의를 받은 뒤 구매해 주세요 · 받은 유료 상품을 아직 쓰지 않았다면 7일 안에<br>구매 철회를 신청할 수 있고, 이미 쓰거나 연 상품은 철회가 제한돼요 |
| P99 | 결제는 토스 인앱결제로 진행돼요 · 환불: iPhone은 Apple 고객센터, Android는 토스 앱 '환불받기' 미성년자는 보호자 동의 후 구매해 주세요 · 받은 유료 상품을 쓰지 않았다면 7일 안에 청약철회를 요청할 수 있고, 쓰거나 연 상품은 철회가 제한돼요 | Payments use Toss in-app payments · Refunds: iPhone via Apple Support, Android via 'Get a refund' in the Toss app Minors need guardian consent before purchasing · If you haven't used a paid item, you can request a withdrawal within 7 days; used or opened items can't be withdrawn | 透過 Toss App 內購付款 · 退款：iPhone 請洽 Apple 客服，Android 請至 Toss App 的「환불받기」（申請退款） 未成年人請在取得監護人同意後購買 · 若尚未使用已收到的付費商品，可在7天內申請撤銷購買；已使用或已開啟的商品，撤銷會受到限制 | 토스 앱 인앱결제로 결제해요 · 환불: iPhone은 Apple 고객센터에 문의, Android는 토스 앱의 '환불받기'(환불 신청)으로 미성년자는 보호자의 동의를 받은 뒤 구매해 주세요 · 받은 유료 상품을 아직 쓰지 않았다면 7일 안에 구매 철회를 신청할 수 있고, 이미 쓰거나 연 상품은 철회가 제한돼요 |
| P100 | {0}! 토스 포인트 {1}원을 받았어요 | {0}! You received {1} Toss points | {0}！獲得了₩{1}的Toss點數 | {0}! ₩{1}의 Toss 포인트를 받았습니다 |
| P101 | 결제를 준비하고 있어요. 잠시 뒤 다시 눌러 주세요 | Getting payments ready. Please tap again in a moment | 正在準備付款，請稍後再點一次 | 결제를 준비하고 있습니다. 잠시 후 다시 한 번 눌러 주세요 |
| P102 | 지금은 결제할 수 없어요 | Payments aren't available right now | 目前無法付款 | 지금은 결제할 수 없습니다 |
| P103 | 열쇠 가격은 이번 주 첫 번째 {0}, 두 번째 {1}, 세 번째부터 {2} | Key price this week: 1st {0}, 2nd {1}, 3rd and later {2} | 本週鑰匙價格：第1把{0}、第2把{1}、第3把起{2} | 이번 주 열쇠 가격: 첫 번째 {0}, 두 번째 {1}, 세 번째부터 {2} |
| P104 | 신규 지휘관 특가 | New Commander Deal | 新指揮官特惠 | 신규 지휘관 특가 |
| P105 | 출시 기념 | Launch Special | 上市紀念 | 출시 기념 |
| P106 | 가격 불러오는 중 | Loading price | 價格載入中 | 가격 불러오는 중 |
| P107 | 가격을 불러오는 중이에요. 잠시 뒤 다시 시도해 주세요 | Loading the price. Please try again in a moment | 正在載入價格，請稍後再試 | 가격을 불러오는 중이에요. 잠시 뒤 다시 시도해 주세요 |
| P108 | 영구 광고 생략권 | Permanent Ad Skip | 永久免廣告券 | 영구 광고 생략권 |
| P109 | 영구 | Forever | 永久 | 영구 |
| P110 | 광고 없이 바로 보상을 받아요 | Get rewards right away, no ads | 不看廣告直接領取獎勵 | 광고 없이 바로 보상 받기 |
| P111 | 횟수 제한은 그대로예요 | Usage limits stay the same | 次數限制不變 | 횟수 제한은 그대로예요 |
| P112 | 바로 부활 | Revive Now | 立即復活 | 바로 부활 |
| P113 | 바로 받기 | Claim Now | 立即領取 | 바로 받기 |
| P114 | 광고 없이 무료 | Free, no ad | 免看廣告 | 광고 안 봐도 돼요 |
| P115 | 적용 중 | Active | 生效中 | 적용 중 |
| P116 | 광고 생략권 적용 | Ad Skip active | 免廣告已生效 | 광고 생략 적용 중 |
| P117 | 이 구매는 여러 계정으로 옮겨져 더 복원할 수 없어요. 고객센터로 문의해 주세요 | This purchase has moved between too many accounts to restore again. Please contact support | 此購買已在多個帳號間轉移，無法再恢復。請聯絡客服 | 이 구매는 여러 계정으로 옮겨져 더 복원할 수 없어요. 고객센터로 문의해 주세요 |
| P118 | 광고 없이 체력을 가득 채워<br>이 자리에서 다시 싸울 수 있어요 | Get back up with full HP<br>right here, no ad needed | 不看廣告即可回滿生命值<br>在原地繼續戰鬥 | 광고 없이 체력을 가득 채워<br>이 자리에서 다시 싸울 수 있어요 |

**자체 역번역에서 이미 찾은 확인할 점** (AI에 붙여 넣을 때는 빼도 돼요):
- P13: 토스 메뉴 이름은 한국 토스 앱 표기 그대로 「환불받기」, 뒤에 번체 뜻 (申請退款)
- P14: 토스 메뉴 이름은 한국 토스 앱 표기 그대로 「환불받기」, 뒤에 번체 뜻 (申請退款)
- P17: 토스 메뉴 이름은 한국 토스 앱 표기 그대로 「환불받기」, 뒤에 번체 뜻 (申請退款)
- P18: 토스 메뉴 이름은 한국 토스 앱 표기 그대로 「환불받기」, 뒤에 번체 뜻 (申請退款)
- P19: 토스 메뉴 이름은 한국 토스 앱 표기 그대로 「환불받기」, 뒤에 번체 뜻 (申請退款)
- P20: 토스 메뉴 이름은 한국 토스 앱 표기 그대로 「환불받기」, 뒤에 번체 뜻 (申請退款)
- P21: {n} = 스토어 현지 가격 문자열(제작자 결정 2026-12-20)
- P28: {n} = 스토어 현지 가격 문자열(제작자 결정 2026-12-20)
- P29: {n} = 스토어 현지 가격 문자열(제작자 결정 2026-12-20)
- P69: {n} = 스토어 현지 가격 문자열(제작자 결정 2026-12-20)
- P88: {n} = 스토어 현지 가격 문자열(제작자 결정 2026-12-20)
- P89: {n} = 스토어 현지 가격 문자열(제작자 결정 2026-12-20)
- P96: 토스 메뉴 이름은 한국 토스 앱 표기 그대로 「환불받기」, 뒤에 번체 뜻 (申請退款)
- P98: 토스 메뉴 이름은 한국 토스 앱 표기 그대로 「환불받기」, 뒤에 번체 뜻 (申請退款)
- P99: 토스 메뉴 이름은 한국 토스 앱 표기 그대로 「환불받기」, 뒤에 번체 뜻 (申請退款)

## 나머지 문장 — 파트 1~15 (화면별)
각 파트는 12,000자 안팎이에요. 파트 하나씩 붙여 넣어 주세요.

| 파트 | 화면 | 문장 수 |
|---|---|---|
| 1 | 타이틀·처음 설정, 로비 | 215 |
| 2 | 로비, 전투 | 229 |
| 3 | 전투 | 290 |
| 4 | 전투, 드래곤, 상점, 장비·대장간 | 173 |
| 5 | 장비·대장간, 연구소, 보상·미션, 선물함, 이벤트, 패스 | 178 |
| 6 | 패스, 스킨, 던전, 공통 화면 부품, 계정·저장·결제 안내 | 173 |
| 7 | 계정·저장·결제 안내, 게임 데이터: 결제 상품, 게임 데이터: 경제·상품·미션·업적, 게임 데이터: 공격 모양, 게임 데이터: 기본 공격, 게임 데이터: 기본 능력치, 게임 데이터: 단계·적(2부) | 230 |
| 8 | 게임 데이터: 단계·적(2부), 게임 데이터: 단계·적·챕터, 게임 데이터: 던전, 게임 데이터: 드래곤 스킬 | 198 |
| 9 | 게임 데이터: 드래곤 스킬, 게임 데이터: 드래곤 이름·특성 | 148 |
| 10 | 게임 데이터: 드래곤 이름·특성, 게임 데이터: 드래곤 전용 스킬 | 113 |
| 11 | 게임 데이터: 드래곤 전용 스킬, 게임 데이터: 레벨업 카드, 게임 데이터: 룬, 게임 데이터: 룬(특수 스킬), 게임 데이터: 매우 어려움 단계, 게임 데이터: 보스 2페이즈 | 168 |
| 12 | 게임 데이터: 보스 2페이즈, 게임 데이터: 선물 캠페인, 게임 데이터: 스킨, 게임 데이터: 어려움 단계, 게임 데이터: 연구소 성장, 게임 데이터: 영구 성장 | 167 |
| 13 | 게임 데이터: 영구 성장, 게임 데이터: 이벤트, 게임 데이터: 장비, 게임 데이터: 전장, 게임 데이터: 전장 장애물 | 244 |
| 14 | 게임 데이터: 전장 장애물, 게임 데이터: 전투력, 게임 데이터: 쿠폰, 게임 데이터: 튜토리얼, 게임 데이터: 활동·출석, 공통 낱말·틀(여러 화면에서 조합) | 134 |
| 15 | 공통 낱말·틀(여러 화면에서 조합) | 109 |

### 파트 1/15

**화면: 타이틀·처음 설정**

| # | 한국어 | English | 中文(繁體) |
|---|---|---|---|
| 1 | Apple 계정 | Apple Account | Apple 帳號 |
| 2 | DEMO · 시험용 저장(실제 진행과 따로) | DEMO · Test save (separate from real progress) | DEMO · 測試用存檔（與實際進度分開） |
| 3 | {0} {1}단계 | {0} Stage {1} | {0} 第{1}關 |
| 4 | {0} 루비 | {0} Rubies | {0} 紅寶石 |
| 5 | {0}단계 {1} | Stage {0} {1} | 第{0}關 {1} |
| 6 | 간격 | Interval | 間隔 |
| 7 | 게스트 | Guest | 訪客 |
| 8 | 게임 정보 불러오는 중… {0}% | Loading game data… {0}% | 正在載入遊戲資料… {0}% |
| 9 | 계속하기 | Continue | 繼續 |
| 10 | 계정 | Account | 帳號 |
| 11 | 규칙 | Rules | 規則 |
| 12 | 나중에 | Later | 稍後 |
| 13 | 닫기 | Close | 關閉 |
| 14 | 드래곤 | Dragons | 巨龍 |
| 15 | 드래곤 {0} | Dragon {0} | 巨龍 {0} |
| 16 | 드래곤 특공대 | Dragon Force | 巨龍特攻隊 |
| 17 | 로비 | Lobby | 大廳 |
| 18 | 루비 | Rubies | 紅寶石 |
| 19 | 루비  | Rubies  | 紅寶石  |
| 20 | 루비 10 | Rubies 10 | 紅寶石 10 |
| 21 | 루비 {0} | {0} Rubies | 紅寶石 {0} |
| 22 | 바꾸기 | Switch | 切換 |
| 23 | 새 버전이 나왔어요 | A new version is out | 新版本推出了 |
| 24 | 새로운 드래곤과 기능이 기다리고 있어요 | New dragons and features await | 新的巨龍和功能正等著你 |
| 25 | 선물 | Gift | 禮物 |
| 26 | 선물함 | Mailbox | 禮物箱 |
| 27 | 설정 | Settings | 設定 |
| 28 | 소리 | Sound | 音效 |
| 29 | 업데이트 확인 중… | Checking for updates… | 正在檢查更新… |
| 30 | 업데이트가 필요해요 | Update Required | 需要更新 |
| 31 | 업데이트하기 | Update | 更新 |
| 32 | 없음 | None | 無 |
| 33 | 이름 | Name | 名稱 |
| 34 | 인터넷 연결을 확인해 주세요 | Please check your internet connection | 請確認網路連線 |
| 35 | 있음 | Yes | 有 |
| 36 | 지금 버전 v{0} → 새 버전 v{1} | Current v{0} → New v{1} | 目前版本 v{0} → 新版本 v{1} |
| 37 | 한국어 | Korean | 韓文 |
| 38 | 화면을 눌러 시작 | Tap to Start | 點擊畫面開始 |
| 39 | 확인 | OK | 確認 |
| 40 | 배경 음악 | Music | 背景音樂 |
| 41 | 불러오는 중… | Loading… | 載入中… |
| 42 | 안내 {0}/{1} | Tip {0}/{1} | 提示 {0}/{1} |
| 43 | 연결 | Link | 連結 |
| 44 | 연결 {0}, 간격 {1} | Link {0}, Interval {1} | 連結 {0}，間隔 {1} |
| 45 | 연결 {0} | Link {0} | 連結 {0} |
| 46 | 토스 | Toss | Toss |
| 47 | 단계 | Tier | 階段 |
| 48 | 계속 | Continue | 繼續 |
| 49 | 결과 | Result | 結果 |
| 50 | 토스로 로그인 | Toss login | 使用 Toss 登入 |
| 51 | Apple 로그인을 하지 못했어요. 게스트로 시작할 수 있어요 | Couldn't sign in with Apple. You can start as a guest | Apple 登入失敗。你可以用訪客身分開始 |
| 52 | Apple로 계속하기 | Continue with Apple | 使用 Apple 繼續 |
| 53 | 게스트는 이 기기에만 저장돼요<br>나중에 설정에서 Apple 계정을 연결할 수 있어요 | Guest progress is saved only on this device<br>You can link an Apple account later in Settings | 訪客進度只會儲存在這台裝置<br>之後可在設定中綁定 Apple 帳號 |
| 54 | 게스트로 시작하기 | Start as Guest | 以訪客身分開始 |
| 55 | 바로 시작하기 | Start Now | 立即開始 |
| 56 | 선물함에 루비 100을 넣었어요 | Added 100 Rubies to your Mailbox | 已將100顆紅寶石送至禮物箱 |
| 57 | 설정에서 언제든 바꿀 수 있어요 | You can change this anytime in Settings | 隨時可在設定中變更 |
| 58 | 시작하기 | Get Started | 開始 |
| 59 | 언어를 골라 주세요 | Choose your language | 請選擇語言 |
| 60 | 진행은 토스 계정에 저장돼요 | Progress is saved to your Toss account | 進度會儲存在 Toss 帳號 |
| 61 | 토스 로그인을 하지 못했어요. 바로 시작할 수 있어요 | Couldn't log in with Toss. You can start right away | Toss 登入失敗，你仍可直接開始 |
| 62 | 토스 앱을 최신 버전으로 업데이트하면 로그인할 수 있어요 | Update the Toss app to the latest version to log in | 將 Toss App 更新至最新版本即可登入 |
| 63 | 토스로 로그인하고 시작하기 | Log in with Toss and Start | 使用 Toss 登入並開始 |
| 64 | 토스로 로그인하면 루비 100을 선물함에 드려요<br>어느 쪽으로 시작해도 진행은 토스 계정에 저장돼요 | Log in with Toss to get 100 Rubies in your Mailbox<br>Either way, progress is saved to your Toss account | 用 Toss 登入即贈送紅寶石100到禮物箱<br>不論用哪種方式開始，進度都會儲存在 Toss 帳號 |
| 65 | 보호막 {0}, 간격 {1} | Shield {0}, interval {1} | 護盾 {0}，間隔 {1} |

**화면: 로비**

| # | 한국어 | English | 中文(繁體) |
|---|---|---|---|
| 66 | 상자 | Chest | 寶箱 |
| 67 | 오늘 보상 {0} | Today: {0} | 今日獎勵 {0} |
| 68 | 숫자가 커졌어요 | Bigger Numbers | 數字變大了 |
| 69 | 공격력, 체력, 전투력을 10배 큰 숫자로 보여 줘요 | Attack, HP and Power now show 10x bigger numbers. | 攻擊力、生命值、戰力將以 10 倍的數字顯示 |
| 70 | 실제 강함과 밸런스는 그대로예요 | Your real strength and game balance stay the same. | 實際強度與遊戲平衡不變 |
| 71 | 보유 행동력 {0} / {1}  (최대 {2}까지 보관) | Energy {0} / {1}  (holds up to {2}) | 目前體力 {0} / {1}（最多可儲存 {2}） |
| 72 | 오늘 남은 횟수: {0}/{1} | Left today: {0}/{1} | 今日剩餘次數：{0}/{1} |
| 73 | 내일 다시 | Tomorrow | 明天再來 |
| 74 | 선물함 열기 | Open Mailbox | 打開禮物箱 |
| 75 | 행동력 +{0} | Energy +{0} | 體力 +{0} |
| 76 | <br>입장 가능까지 {0} 남음 | <br>{0} until you can enter | <br>距離開放入場還有 {0} |
| 77 |  · 최고 {0}:{1} |  · Best {0}:{1} |  · 最佳 {0}:{1} |
| 78 |  개봉권 |  Chest Ticket |  開箱券 |
| 79 |  둘 다 |  Both |  兩者 |
| 80 | 10회 | x10 | 10次 |
| 81 | 1회 | x1 | 1次 |
| 82 | Apple 계정에 연결했어요 | Linked to your Apple Account | 已連結 Apple 帳號 |
| 83 | Apple 연결됨 | Apple Linked | 已連結 Apple |
| 84 | Apple로 연결 | Link with Apple | 以 Apple 連結 |
| 85 | [개발용] 진행 초기화 | [Dev] Reset Progress | [開發用] 重置進度 |
| 86 | {0} 1단계 권장 전투력 {1} | {0} Stage 1 Recommended Power {1} | {0} 第1關 建議戰力 {1} |
| 87 | {0} {1}단계 {2}% 상자 | {0} Stage {1} {2}% Chest | {0} 第{1}關 {2}%寶箱 |
| 88 | {0} {1}단계 돌파! 이제 {2} 1단계에 도전할 수 있어요 | {0} Stage {1} cleared! You can now challenge {2} Stage 1 | {0} 第{1}關突破！現在可以挑戰{2}第1關 |
| 89 | {0} {1}단계 상자 | {0} Stage {1} Chest | {0} 第{1}關寶箱 |
| 90 | {0} {1}단계를 깨면 열려요 | Opens after clearing {0} Stage {1} | 通關{0}第{1}關後解鎖 |
| 91 | {0} · Lv.{1} · 처치 {2} | {0} · Lv.{1} · Kills {2} | {0} · Lv.{1} · 擊殺 {2} |
| 92 | {0} · 왕국 정복 {1}/{2} ({3}%) | {0} · Kingdom Conquest {1}/{2} ({3}%) | {0} · 王國征服 {1}/{2}（{3}%） |
| 93 | {0} · 출시 예정 | {0} · Coming Soon | {0} · 即將推出 |
| 94 | {0} · 행동력 {1} | {0} · Energy {1} | {0} · 體力 {1} |
| 95 | {0} 개봉권 {1} | {0} Chest Ticket {1} | {0}開箱券 {1} |
| 96 | {0} 단계 상자 {1}개 | {0} Stage Chests x{1} | {0} 關卡寶箱 {1} 個 |
| 97 | {0} 모드 해금! | {0} Mode Unlocked! | {0}模式解鎖！ |
| 98 | {0} 조각 | {0} Shards | {0} 碎片 |
| 99 | {0} 조각 {1} | {0} Shards {1} | {0}碎片 {1} |
| 100 | {0} 조각 {1}{2} | {0} Shards {1}{2} | {0} 碎片 {1}{2} |
| 101 | {0} 최초 클리어 | {0} First Clear | {0} 首次通關 |
| 102 | {0} 카드 | {0} Cards | {0} 卡片 |
| 103 | {0} 해금! | {0} Unlocked! | {0} 已解鎖！ |
| 104 | {0} 후 +1 | +1 in {0} | {0}後 +1 |
| 105 | {0}{1} {2}{3} 받았어요 | Received {0}{1} {2}{3} | 已獲得 {0}{1} {2}{3} |
| 106 | {0}단계 · {1} | Stage {0} · {1} | 第{0}關 · {1} |
| 107 | {0}단계 · {1} · Lv.{2} · 처치 {3} | Stage {0} · {1} · Lv.{2} · Kills {3} | 第{0}關 · {1} · Lv.{2} · 擊殺 {3} |
| 108 | {0}단계 — {1} | Stage {0} — {1} | 第{0}關 — {1} |
| 109 | {0}단계 — {1}{2} | Stage {0} — {1}{2} | 第{0}關 — {1}{2} |
| 110 | {0}시간 {1}분 {2}초 | {0}h {1}m {2}s | {0}小時{1}分{2}秒 |
| 111 | {0}에 시작합니다 | Starts {0} | {0} 開始 |
| 112 | {0}일 {1}시간 {2}분 | {0}d {1}h {2}m | {0}天{1}小時{2}分 |
| 113 | {0}일 시즌 · {1}레벨 | {0}-day season · {1} levels | {0}天賽季 · {1}級 |
| 114 | {0}일차 | Day {0} | 第{0}天 |
| 115 | · 최고 {0}:{1} | · Best {0}:{1} | · 最佳 {0}:{1} |
| 116 | 행동력이 부족해요 (필요 {0} · 현재 {1}){2} | Not enough Energy (need {0} · have {1}){2} | 體力不足（需要 {0} · 目前 {1}）{2} |
| 117 | 행동력이 부족해요 (필요 {0} · 현재 {1}){2}<br>선물함에 받을 행동력이 있는지 확인해 보세요 | Not enough Energy (need {0} · have {1}){2}<br>Check your Mailbox for Energy to claim | 體力不足（需要{0} · 目前{1}）{2}<br>看看禮物箱裡有沒有可領取的體力 |
| 118 | 행동력이 부족해요 (필요 {0} · 현재 {1}){2} 선물함에 받을 행동력이 있는지 확인해 보세요 | Not enough Energy (need {0} · have {1}){2} Check your Mailbox for Energy to claim | 體力不足（需要{0} · 目前{1}）{2} 看看禮物箱裡有沒有可領取的體力 |
| 119 | 가득 | Full | 滿 |
| 120 | 가치 | Value | 價值 |
| 121 | 강화 | Upgrade | 強化 |
| 122 | 개봉권 | Chest Ticket | 開箱券 |
| 123 | 게임을 종료할까요? | Quit the game? | 要結束遊戲嗎？ |
| 124 | 겨울 축제 | Winter Festival | 冬日祭典 |
| 125 | 계정당 1회 | Once per account | 每個帳號1次 |
| 126 | 고르지 않은 기록은 지워지고 되돌릴 수 없어요 | The record you don't choose will be deleted and can't be restored | 未選擇的紀錄將被刪除且無法復原 |
| 127 | 골드 | Gold | 金幣 |
| 128 | 골드 {0} | Gold {0} | 金幣 {0} |
| 129 | 공격 | Attack | 攻擊 |
| 130 | 공격력 | ATK | 攻擊力 |
| 131 | 권장 {0} · 현재 {1} | Rec. {0} · Now {1} | 建議 {0} · 目前 {1} |
| 132 | 권장 전투력 {0} · 현재 {1} — {2} | Recommended Power {0} · Now {1} — {2} | 建議戰力 {0} · 目前 {1} — {2} |
| 133 | 그 계정으로 바꿔 이어서 할까요? | Switch to that account and continue? | 要切換到該帳號繼續嗎？ |
| 134 | 그린 | Green | 翠綠 |
| 135 | 꺼짐 | Off | 關 |
| 136 | 설정 앱에서 Game Center에 로그인하면 랭킹을 볼 수 있어요 | Sign in to Game Center in the Settings app to see the rankings | 在設定 App 登入 Game Center 即可查看排行榜 |
| 137 | 능력치 강화 | Stat Upgrades | 能力值強化 |
| 138 | 다른 단계에 받을 상자 {0}개 | {0} chests to claim in other stages | 其他關卡可領取寶箱{0}個 |
| 139 | 다음 업데이트에서 열려요 | Opens in the next update | 將在下次更新開放 |
| 140 | 달성 {0} / {1} | Done {0} / {1} | 達成 {0} / {1} |
| 141 | 도전하기 | Challenge | 挑戰 |
| 142 | 두 번째 | Second | 第二 |
| 143 | 둘 다 | Both | 兩者 |
| 144 | 드래곤 패스 | Dragon Pass | 巨龍通行證 |
| 145 | 레벨업 | Level Up | 升級 |
| 146 | 로열 | Royal | 皇家 |
| 147 | 로열 패스 | Royal Pass | 皇家通行證 |
| 148 | 룬 상자 | Rune Chest | 符文寶箱 |
| 149 | 룰렛 | Roulette | 輪盤 |
| 150 | 매우 어려움 | Nightmare | 噩夢 |
| 151 | 모든 진행 기록이 지워지고 되돌릴 수 없어요. | and all progress. This can't be undone. | 所有進度紀錄都會被清除，且無法復原。 |
| 152 | 무료 개봉권 | Free Chest Ticket | 免費開箱券 |
| 153 | 무료 개봉권 {0}장 | Free Chest Tickets x{0} | 免費開箱券 {0} 張 |
| 154 | 미션 | Missions | 任務 |
| 155 | 미션{0} | Missions{0} | 任務{0} |
| 156 | 바꾸면 이 기기 기록과 서버 기록 중 하나를 고를 수 있어요 | If you switch, you can choose between this device's save and the server save | 切換後，可在此裝置紀錄與伺服器紀錄之間擇一 |
| 157 | 바꾸지 못했어요. 잠시 뒤 다시 시도해 주세요 | Couldn't switch. Please try again shortly | 切換失敗，請稍後再試 |
| 158 | 바로 전투 | Battle Now | 立即戰鬥 |
| 159 | 받기 | Claim | 領取 |
| 160 | 필살기{0} {1} | Ultimate{0} {1} | 必殺技{0} {1} |
| 161 | 받을 수 없어요 | Can't claim | 無法領取 |
| 162 | 받음 | Claimed | 已領取 |
| 163 | 보상 | Rewards | 獎勵 |
| 164 | 보유 {0} / {1} | Owned {0} / {1} | 持有 {0} / {1} |
| 165 | 보유 {0}G | Owned {0}G | 持有 {0}G |
| 166 | 삭제 | Delete | 刪除 |
| 167 | 삭제 후에는 새 게스트로 처음부터 시작해요 | After deleting, you'll start over as a new Guest | 刪除後將以新訪客身分從頭開始 |
| 168 | 삭제하지 못했어요. 잠시 뒤 다시 시도해 주세요 | Couldn't delete. Please try again shortly | 刪除失敗，請稍後再試 |
| 169 | 상점 | Shop | 商店 |
| 170 | 서버 기록 | Server Save | 伺服器紀錄 |
| 171 | 선물함에 받을 행동력이 있는지 확인해 보세요 | Check your Mailbox for Energy to claim | 看看禮物箱裡有沒有可領取的體力 |
| 172 | 쉬움 | Easy | 簡單 |
| 173 | 쉬움 {0}단계 | Easy Stage {0} | 簡單 第{0}關 |
| 174 | 스킨 {0} | Skins {0} | 外觀 {0} |
| 175 | 스킨 룰렛 | Skin Roulette | 外觀輪盤 |
| 176 | 잠시 뒤 다시 시도해 주세요 | Please try again in a moment | 請稍後再試 |
| 177 | 승급 | Star Up | 升星 |
| 178 | 시간 | Time | 時間 |
| 179 | 시즌 {0} | Season {0} | 第{0}賽季 |
| 180 | 아직 받을 수 없어요 | Not available yet | 還不能領取 |
| 181 | 앱에서 | In App | 在 App 內 |
| 182 | 어려움 | Hard | 困難 |
| 183 | 어려움 {0} — {1} | Hard {0} — {1} | 困難 {0} — {1} |
| 184 | 어려움 {0}단계 | Hard Stage {0} | 困難 第{0}關 |
| 185 | 어려움 {0}단계 {1} | Hard Stage {0} {1} | 困難 第{0}關 {1} |
| 186 | 어려움 {0}단계 — {1} | Hard Stage {0} — {1} | 困難 第{0}關 — {1} |
| 187 | 어려움 {0}단계 — {1}<br>{2} | Hard Stage {0} — {1}<br>{2} | 困難 第{0}關 — {1}<br>{2} |
| 188 | 어려움 {0}단계 — {1} {2} | Hard Stage {0} — {1} {2} | 困難 第{0}關 — {1} {2} |
| 189 | 언어 / Language | Language | 語言 / Language |
| 190 | 업적 | Achievements | 成就 |
| 191 | 엘리트 | Elite | 精英 |
| 192 | 엘리트 {0} · {1} | Elite {0} · {1} | 精英 {0} · {1} |
| 193 | 엘리트 {0}마리 | {0} Elites | 精英 {0}隻 |
| 194 | 연결됨 | Linked | 已連結 |
| 195 | 연결하면 기기를 바꾸거나 앱을 다시 설치해도 이어서 할 수 있어요 | Link your account to keep playing after changing devices or reinstalling | 綁定後，更換裝置或重新安裝 App 也能繼續遊玩 |
| 196 | 연결하지 못했어요. 잠시 뒤 다시 시도해 주세요 | Couldn't link. Please try again shortly | 連結失敗，請稍後再試 |
| 197 | 연구소 | Lab | 研究所 |
| 198 | 영웅 | Epic | 史詩 |
| 199 | 오늘 | Today | 今天 |
| 200 | 오늘 보상: {0} | Today's Reward: {0} | 今日獎勵：{0} |
| 201 | 우편함 | Mailbox | 信箱 |
| 202 | 운영자 | Admin | 營運團隊 |
| 203 | 이 Apple ID에는 이미 저장된 기록이 있어요. | This Apple ID already has saved progress. | 此 Apple ID 已有儲存的紀錄。 |
| 204 | 이 Apple ID에는 이미 저장된 기록이 있어요.<br>그 계정으로 바꿔 이어서 할까요? | This Apple ID already has saved progress.<br>Switch to that account and continue? | 這個 Apple ID 已有存檔紀錄。<br>要切換到該帳號繼續遊玩嗎？ |
| 205 | 이 기기 기록 | This Device | 本裝置紀錄 |
| 206 | 이 기기와 서버의 저장 기록이 달라요. | This device and the server have different saves. | 此裝置與伺服器的存檔紀錄不同。 |
| 207 | 이 기기와 서버의 저장 기록이 달라요.<br>이어서 할 기록을 골라 주세요. | This device and the server have different saves.<br>Choose which save to continue. | 此裝置與伺服器的存檔不同。<br>請選擇要繼續的存檔。 |
| 208 | 이 단계를 클리어하면 열려요 | Unlocks when you clear this stage | 通關此關卡後解鎖 |
| 209 | 이 단계에서 {0} 엘리트를 처치하면 열려요 | Unlocks when you defeat the {0} Elite in this stage | 在本關擊敗{0}隻精英後開啟 |
| 210 | 이동 | Movement | 移動 |
| 211 | 이미 받은 상자예요 | Chest already claimed | 這個寶箱已經領過了 |
| 212 | 이벤트 | Event | 活動 |
| 213 | 이벤트(시험) | Event (Test) | 活動（測試） |
| 214 | 이어서 할 기록을 골라 주세요. | Choose which save to continue. | 請選擇要繼續的紀錄。 |
| 215 | 일시정지 | Paused | 暫停 |

### 파트 2/15

**화면: 로비**

| # | 한국어 | English | 中文(繁體) |
|---|---|---|---|
| 216 | 입장 가능까지 {0} 남음 | {0} until you can enter | 距離開放入場還有 {0} |
| 217 | 자동 | Auto | 自動 |
| 218 | 잠김 | Locked | 已鎖定 |
| 219 | 장비 | Gear | 裝備 |
| 220 | 장비 {0} | Gear {0} | 裝備 {0} |
| 221 | 재도전 | Retry | 再次挑戰 |
| 222 | 저장 기록 선택 | Choose Save | 選擇存檔紀錄 |
| 223 | 전투 | Combat | 戰鬥 |
| 224 | 전투 시작 | Start Battle | 開始戰鬥 |
| 225 | 전투력 {0} | Power {0} | 戰力 {0} |
| 226 | 정말 초기화할까요? 한 번 더 누르기 | Really reset? Tap once more | 確定要重設嗎？請再按一次 |
| 227 | 조각 | Shards | 碎片 |
| 228 | 조각 {0}/{1}{2} | Shards {0}/{1}{2} | 碎片 {0}/{1}{2} |
| 229 | 종료 | Quit | 結束 |
| 230 | 준비 중 | Coming Soon | 準備中 |
| 231 | 지금은 고를 수 없어요. 잠시 뒤 다시 시도해 주세요 | Can't choose right now. Please try again shortly | 目前無法選擇，請稍後再試 |
| 232 | 진행 상황은 저장돼 있어요 | Your progress is saved | 你的進度已儲存 |
| 233 | 진행도 | Progress | 進度 |
| 234 | 처치 {0} | Kills {0} | 擊倒 {0} |
| 235 | 첫 달성 때 한 번 | Once, on first completion | 僅限首次達成時領取一次 |
| 236 | 최초 클리어 | First Clear | 首次通關 |
| 237 | 추천 | Recommended | 推薦 |
| 238 | 축제 | Festival | 祭典 |
| 239 | 출격 | Deploy | 出擊 |
| 240 | 출석 | Check-in | 簽到 |
| 241 | 출석 {0} / {1}일 | Check-in {0} / {1} days | 簽到 {0} / {1} 天 |
| 242 | 출석 {0}일차 | Check-in Day {0} | 簽到第{0}天 |
| 243 | 취소 | Cancel | 取消 |
| 244 | 카드 | Cards | 卡片 |
| 245 | 카드 {0}/{1} · {2}G | Cards {0}/{1} · {2}G | 卡片 {0}/{1} · {2}G |
| 246 | 카드 {0}/{1}, {2}G | Cards {0}/{1}, {2}G | 卡片 {0}/{1}，{2}G |
| 247 | 켜짐 | On | 開 |
| 248 | 클리어 | Clear | 通關 |
| 249 | 클리어 {0} | Clear {0} | 通關 {0} |
| 250 | 패스 | Pass | 通行證 |
| 251 | 포기 {0} | Give Up {0} | 放棄 {0} |
| 252 | 하루 빠져도 이어서 받아요 | Miss a day? Keep going where you left off | 漏簽一天也能接著領 |
| 253 | 한정 | Limited | 限定 |
| 254 | 해금 | Unlock | 解鎖 |
| 255 | 해금! | Unlocked! | 解鎖！ |
| 256 | 행동력 | Energy | 體力 |
| 257 | 행동력 {0} → 선물함 | Energy {0} → Mailbox | 體力 {0} → 禮物箱 |
| 258 | 확률 | Odds | 機率 |
| 259 | 효과음 {0} · 배경 음악 {1} | SFX {0} · Music {1} | 音效 {0} · 背景音樂 {1} |
| 260 | 효과음 | Sound Effects | 音效 |
| 261 | 계정 레벨 {0} 달성! | Account Lv.{0} Reached! | 帳號等級達到 {0}！ |
| 262 | 최대 {0}% 가치 | Up to {0}% Value | 最高 {0}% 價值 |
| 263 | {0}% 가치 | {0}% Value | {0}% 價值 |
| 264 | 시즌마다 새 보상 | New rewards every season | 每個賽季都有新獎勵 |
| 265 | 보러 가기 | Take a Look | 去看看 |
| 266 | 레벨만 올려도<br>루비가 쏟아져요 | Rubies pour in<br>just by leveling up | 光是升級<br>紅寶石就源源不絕 |
| 267 | 계정당 1회 한정 | Once per account | 每個帳號限1次 |
| 268 | 28일 시즌 | 28-day season | 28天賽季 |
| 269 | 계정 레벨 보상 | Account level rewards | 帳號等級獎勵 |
| 270 | 무료 보상 {0}개가 기다리고 있어요! | {0} free rewards are waiting! | 有{0}個免費獎勵等著你！ |
| 271 | {0} 클리어! | {0} Cleared! | {0} 通關！ |
| 272 | {0} 클리어 보상으로<br>룬 상자 {1}회권을 선물함에 넣어드렸어요! | As a {0} clear reward,<br>we sent {1} Rune Chest tickets to your Mailbox! | 作為{0}通關獎勵，<br>已將符文寶箱{1}次券放進禮物箱！ |
| 273 | 선물함 가기 | Go to Mailbox | 前往禮物箱 |
| 274 | 계정 레벨 {0} / {1} | Account Lv.{0} / {1} | 帳號等級 {0} / {1} |
| 275 | 무료 | Free | 免費 |
| 276 | 루비 패스 | Ruby Pass | 紅寶石通行證 |
| 277 | 계정 레벨 {0}에 열려요 | Unlocks at Account Lv.{0} | 帳號等級 {0} 開放 |
| 278 | 스킨 | Skins | 外觀 |
| 279 | 룬 상자 10회권 | 10 Rune Chest Tickets | 符文寶箱10次券 |
| 280 | {0} 클리어 보상 | {0} clear reward | {0} 通關獎勵 |
| 281 | 28일 시즌 · 최대 {0}% 가치 | 28-day season · Up to {0}% Value | 28天賽季 · 最高{0}% 價值 |
| 282 | 계정 레벨 보상 · {0}% 가치 | Account level rewards · {0}% Value | 帳號等級獎勵 · {0}% 價值 |
| 283 | 더 빠르게 강해지고 싶다면 지금이 기회예요 | Want to get stronger faster? Now's your chance | 想更快變強？現在正是好機會 |
| 284 | 여기까지 온 용사님께 드리는 특별 제안 | A special offer for heroes who've come this far | 獻給一路闖關的勇者的特別優惠 |
| 285 | 받았어요 | Claimed | 已領取 |
| 286 | 축하드립니다! | Congratulations! | 恭喜！ |
| 287 | 매우 어려움 {0}단계 | Nightmare Stage {0} | 噩夢 第{0}關 |
| 288 | 매우 어려움 {0}단계 {1} | Nightmare Stage {0} {1} | 噩夢 第{0}關 {1} |
| 289 | 매우 어려움 {0}단계 — {1} | Nightmare Stage {0} — {1} | 噩夢 第{0}關 — {1} |
| 290 | 매우 어려움 {0} — {1} | Nightmare {0} — {1} | 噩夢 {0} — {1} |
| 291 | 룬 상자 {0}회권 | {0} Rune Chest Tickets | 符文寶箱 {0} 次券 |
| 292 | 기어스 | Gears | 齒輪 |
| 293 | 바하무트 | Bahamut | 巴哈姆特 |
| 294 | 신규 드래곤 패스 | New Dragon Pass | 新巨龍通行證 |
| 295 | 바하무트 패스 | Bahamut Pass | 巴哈姆特通行證 |
| 296 | 새 드래곤 5종 등장! | 5 New Dragons Have Arrived! | 5 種新巨龍登場！ |
| 297 | 바하무트 패스<br>{0} | Bahamut Pass<br>{0} | 巴哈姆特通行證<br>{0} |
| 298 | 바하무트 즉시 해금 | Instant Bahamut Unlock | 立即解鎖巴哈姆特 |
| 299 | 튜토리얼 건너뛰기 › | Skip tutorial › | 跳過教學 › |
| 300 | 쉬움 1단계 · 행동력 0 | Easy Stage 1 · Stamina 0 | 簡單 第1關 · 體力 0 |
| 301 | 게임 시작 | Start Game | 開始遊戲 |
| 302 | 다음 | Next | 下一步 |
| 303 | 건너뛰기 | Skip | 略過 |
| 304 | 새 드래곤 5종 등장! 남은 {0}일 | 5 new dragons are here! {0}d left | 5種新巨龍登場！剩餘{0}天 |
| 305 | {0} 무료 해금 · 영웅 1종 골라 해금 · 바하무트 즉시 해금 | Free {0} unlock · Pick 1 hero to unlock · Instant Bahamut | {0} 免費解鎖 · 任選1隻史詩巨龍解鎖 · 巴哈姆特立即解鎖 |
| 306 | 3일 동안 보지 않기 | Don't show for 3 days | 3 天內不再顯示 |
| 307 | 유지 | Duration | 持續 |
| 308 | 사슬 | Chains | 鎖鏈 |
| 309 | 사슬 {0}줄 | {0} chains | 鎖鏈 {0}條 |
| 310 | 유지 {0} | Duration {0} | 持續 {0} |
| 311 | 28일 시즌 · 레벨 보상 | 28-day season · Level rewards | 28天賽季 · 等級獎勵 |
| 312 | 남은 {0}일 · {1} 무료 해금{2} | {0}d left · Free {1} unlock{2} | 剩餘{0}天 · 免費解鎖{1}{2} |
| 313 | 랭킹 | Ranking | 排行榜 |
| 314 | 친구에게 공유 | Invite friends | 分享給朋友 |
| 315 | 드래곤 특공대에서 같이 드래곤을 키워요! | Let's raise dragons together in Dragon Force! | 一起在巨龍特攻隊培育巨龍吧！ |
| 316 | 코드 입력 | Enter code | 輸入代碼 |
| 317 | 추천 코드 입력 | Enter promo code | 輸入推薦碼 |
| 318 | {0} {1}개가 선물함에 도착했어요 | {1} {0} arrived in your Mailbox | {1}個{0}已送達禮物箱 |
| 319 | 추천 코드 {0} | Promo code {0} | 推薦碼 {0} |
| 320 | 확인하는 중… | Checking… | 確認中… |
| 321 |  · 천공 균열 {0}/{1} |  · Sky Rift {0}/{1} |  · 天穹裂隙 {0}/{1} |
| 322 | {0} · 천공 균열 지대 {1}/{2} | {0} · Sky Rift {1}/{2} | {0} · 天穹裂隙地帶 {1}/{2} |
| 323 | 쉬움 20단계 클리어 시 열려요 | Unlocks after clearing Easy Stage 20 | 通關簡單第20關時解鎖 |
| 324 | 룬 찾기 | Rune Hunt | 尋找符文 |
| 325 | 던전 | Dungeons | 地下城 |
| 326 | 지난 던전 판의 보상을 받았어요 | You received the rewards from your last dungeon run | 已領取上一場地下城的獎勵 |
| 327 | 연습 | Practice | 練習 |
| 328 | 입장 | Enter | 進入 |
| 329 | {0}단계 · {1}/{2}번째 · {3}점 | Tier {0} · Strike {1}/{2} · {3} pts | 第{0}階 · 第{1}/{2}擊 · {3}分 |
| 330 | 남은 {0}회 | {0} left | 剩餘{0}次 |
| 331 | {0}이 열렸어요! | {0} is now open! | {0}已開啟！ |
| 332 | 던전 {0}곳이 열렸어요! | {0} dungeons are now open! | 已開放{0}座地下城！ |
| 333 | 처음 한 번은 행동력 없이 연습할 수 있어요 | Your first run is a free practice (no Energy) | 第一次可以不消耗體力免費練習 |
| 334 | 바로 가기 | Go now | 立即前往 |
| 335 | 포기 | Give Up | 放棄 |
| 336 | 실패 | Fail | 失敗 |
| 337 | 이번 주 | This week | 本週 |
| 338 | 쉬움 20단계 | Easy Stage 20 | 簡單 第20關 |
| 339 | 행동력 0 | Energy 0 | 體力 0 |
| 340 | 천공 균열 지대 | Sky Rift | 天穹裂隙地帶 |
| 341 | 태엽 성채 | Clockwork Citadel | 發條城塞 |
| 342 | {0} · 태엽 성채 {1}/{2} | {0} · Clockwork Citadel {1}/{2} | {0} · 發條城塞 {1}/{2} |
| 343 |  · 태엽 성채 {0}/{1} |  · Clockwork Citadel {0}/{1} |  · 發條城塞 {0}/{1} |
| 344 | 봉인의 심연 | Sealed Abyss | 封印深淵 |
| 345 | {0} · 봉인의 심연 {1}/{2} | {0} · Sealed Abyss {1}/{2} | {0} · 封印深淵 {1}/{2} |
| 346 |  · 봉인의 심연 {0}/{1} |  · Sealed Abyss {0}/{1} |  · 封印深淵 {0}/{1} |
| 347 | 1부 완결 | Part 1 Complete | 第一部完結 |
| 348 | 화면을 누르면 보상을 받아요 | Tap the screen to get your rewards | 點擊畫面即可領取獎勵 |
| 349 | {0} {1}/{2} · 행동력 {3} | {0} {1}/{2} · Energy {3} | {0} {1}/{2} · 體力 {3} |
| 350 | 행동력 {0} | Energy {0} | 體力 {0} |
| 351 | {0} {1}% 가치 | {0} {1}% Value | {0} {1}% 價值 |
| 352 | {0}일 {1}시간 | {0}d {1}h | {0}天{1}小時 |
| 353 | {0}시간 | {0}h | {0}小時 |

**화면: 전투**

| # | 한국어 | English | 中文(繁體) |
|---|---|---|---|
| 354 | 보스가 등장합니다! | A boss is coming! | 魔王即將登場！ |
| 355 | 강한 적이 나타났어요 | A strong enemy appeared | 強敵出現了 |
| 356 | 남은 기회 {0}회 | {0} spins left | 剩餘機會 {0}次 |
| 357 |   ·  시즌 1 완료! |   ·  Season 1 Complete! |   ·  第 1 賽季完成！ |
| 358 |  (최대) |  (Max) | （最大） |
| 359 |  — 격노! |  — Enraged! |  — 狂怒！ |
| 360 |  — 분노 |  — Rage |  — 憤怒 |
| 361 |  분노 |  Rage |  憤怒 |
| 362 |  진화! |  Evolved! |  進化！ |
| 363 | (최대) | (Max) | （最大） |
| 364 | 30초 전 포기 0% | Gave up before 30s 0% | 30 秒內放棄 0% |
| 365 | 30초가 지나기 전에 포기하면 보상이 없어요 | Giving up before 30s gives no rewards | 30秒內放棄將沒有獎勵 |
| 366 | {0}<br>받는 골드 {1}G | {0}<br>Gold earned {1}G | {0}<br>獲得金幣 {1}G |
| 367 | {0}<br>효과:{1} | {0}<br>Effect:{1} | {0}<br>效果：{1} |
| 368 | {0} (최대) | {0} (Max) | {0}（最大） |
| 369 | {0} {1} (최대) | {0} {1} (Max) | {0} {1}（最大） |
| 370 | {0} — 광폭화! | {0} — Berserk! | {0} — 狂暴化！ |
| 371 | {0} — 대지 진동! 가까이 붙어 피하세요 | {0} — Quake! Get close to dodge | {0} — 大地震動！靠近即可閃避 |
| 372 | {0} — 보스 2페이즈! | {0} — Boss Phase 2! | {0} — 魔王第二階段！ |
| 373 | {0} — 분노! 공격이 빨라진다 | {0} — Fury! Attacks speed up | {0} — 憤怒！攻擊加快了 |
| 374 | {0} — 최종 광폭화! | {0} — Final Berserk! | {0} — 最終狂暴！ |
| 375 | {0} 레벨업 가능 (카드 {1} · {2}G) | {0} can level up (Cards {1} · {2}G) | {0}可升級（卡片 {1} · {2}G） |
| 376 | {0} 받는 골드 {1}G | {0} Gold earned {1}G | {0} 獲得金幣 {1}G |
| 377 | {0} 영구 성장 | {0} Growth | {0} 永久成長 |
| 378 | {0} 조각 +{1} | {0} Shards +{1} | {0}碎片 +{1} |
| 379 | {0} 카드({1}) | {0} Cards ({1}) | {0}卡片（{1}） |
| 380 | {0} 효과:{1} | {0} Effect:{1} | {0}效果：{1} |
| 381 | {0}{1}  영구 Lv.{2}/{3}{4} | {0}{1}  Lv.{2}/{3}{4} | {0}{1}  永久 Lv.{2}/{3}{4} |
| 382 | {0}{1} 처치! | {0}{1} defeated! | 擊敗{0}{1}！ |
| 383 | {0}가 없어요 | No {0} | 沒有{0} |
| 384 | {0} {1}{2} 획득 | Got {0} {1}{2} | 獲得 {0} {1}{2} |
| 385 | {0}단계 해금 (준비 중) | Stage {0} unlocked (coming soon) | 第{0}關解鎖（準備中） |
| 386 | {0}마리 | {0} enemies | {0}隻 |
| 387 | {0}필살기 · {1} | {0}Ultimate · {1} | {0}必殺技 · {1} |
| 388 | ·  시즌 1 완료! | ·  Season 1 Complete! | ·  第 1 賽季完成！ |
| 389 | — 격노! | — Enraged! | — 狂怒！ |
| 390 | — 분노 | — Rage | — 憤怒 |
| 391 | ▶ 다음 성장 목표 | ▶ Next Growth Goal | ▶ 下一個成長目標 |
| 392 | 가시 | Thorns | 尖刺 |
| 393 | 가시 꽃 | Thorn Bloom | 荊棘花 |
| 394 | 가시 정원 | Thorn Garden | 荊棘花園 |
| 395 | 각도 | Angle | 角度 |
| 396 | 갈래 |  forks | 道 |
| 397 | 강철 | Steel | 鋼鐵 |
| 398 | 강철 원반 | Steel Disc | 鋼鐵圓盤 |
| 399 | 강화! | Upgraded! | 強化！ |
| 400 | 거울 | Mirror | 鏡子 |
| 401 | 거울 분신 | Mirror Clone | 鏡像分身 |
| 402 | 거울 세계 | Mirror World | 鏡之世界 |
| 403 | 그림자 포식 | Shadow Devour | 暗影吞噬 |
| 404 | 겨울 축제 룰렛 — 남은 기회 {0}회, 다음까지 {1}판 | Winter Festival Roulette — {0} spins left, next in {1} battles | 冬日祭典輪盤 — 剩餘 {0} 次，距下次還要 {1} 場 |
| 405 | 겨울 축제: 포기했거나 60초 미만인 전투는 룰렛 횟수에 들어가지 않아요 | Winter Festival: battles you gave up or that lasted under 60s don't count toward Roulette | 冬日祭典：放棄或未滿60秒的戰鬥不計入輪盤次數 |
| 406 | 격노! 30초 안에 쓰러뜨려라 | Enrage! Defeat it within 30s | 狂怒！30秒內擊倒它 |
| 407 | 경험치 | XP | 經驗值 |
| 408 | 경험치 자석 | XP Magnet | 經驗值磁鐵 |
| 409 | 경험치 자석! | XP Magnet! | 經驗值磁鐵！ |
| 410 | 경험치 자석! 주우면 보석이 모두 날아와요 | XP Magnet! All gems fly to you | 經驗值磁鐵！撿起後所有寶石都會飛過來 |
| 411 | 고대의 보호막 | Ancient Shield | 遠古護盾 |
| 412 | 고대의 시계 | Ancient Clock | 遠古之鐘 |
| 413 | 골드 +{0} | Gold +{0} | 金幣 +{0} |
| 414 | 골드 {0} + 루비 {1} | Gold {0} + Rubies {1} | 金幣 {0} + 紅寶石 {1} |
| 415 | 골드 정산 | Gold Settlement | 金幣結算 |
| 416 | 골드로 강화! | Upgrade with Gold! | 用金幣強化！ |
| 417 | 공격 범위 | Attack Range | 攻擊範圍 |
| 418 | 공격은 가까운 적에게 자동으로 나가요 | Attacks fire automatically at nearby enemies | 會自動攻擊附近的敵人 |
| 419 | 관통 | Pierce | 貫穿 |
| 420 | ▶ 광고 | ▶ Ad | ▶ 廣告 |
| 421 | 쓰러졌어요! | You're Down! | 你倒下了！ |
| 422 | 광고를 보면 체력을 가득 채워<br>이 자리에서 다시 싸울 수 있어요 | Watch an ad to get back up<br>with full HP right here | 觀看廣告即可回滿生命值<br>在原地繼續戰鬥 |
| 423 | 한 판에 한 번 | Once per run | 每局一次 |
| 424 | ▶ 광고 보고 부활 | ▶ Watch Ad to Revive | ▶ 看廣告復活 |
| 425 | 지금 볼 수 있는 광고가 없어요. 잠시 뒤 다시 눌러 주세요 | No ad available right now. Tap again shortly | 目前沒有可觀看的廣告，請稍後再點一次 |
| 426 | 광고를 끝까지 봐야 부활해요 | Watch the whole ad to revive | 看完廣告才能復活 |
| 427 | 광고를 불러오지 못했어요. 잠시 뒤 다시 눌러 주세요 | Couldn't load the ad. Tap again shortly | 廣告載入失敗，請稍後再點一次 |
| 428 | 부활! | Revived! | 復活！ |
| 429 | 결과 보기 | See Results | 查看結果 |
| 430 | 극광 | Aurora | 極光 |
| 431 | 극광의 심판 | Aurora Judgment | 極光審判 |
| 432 | 극광의 장막 | Aurora Veil | 極光帷幕 |
| 433 | 근접 | Melee | 近戰 |
| 434 | 기둥 | Pillars | 石柱 |
| 435 | 기본 | Basic | 基本 |
| 436 | 기본 + 생존 보상 | Base + Survival Bonus | 基本 + 生存獎勵 |
| 437 | 기본 공격 | Basic Attack | 普通攻擊 |
| 438 | 기본 공격 {0} | Basic Attack {0} | 普通攻擊 {0} |
| 439 | 기본 공격 {0}회마다 | Every {0} Basic Attacks | 每 {0} 次普通攻擊 |
| 440 | 기본 공격: 드래곤의 기본 공격이 강해져요 | Basic Attack: your dragon's Basic Attack gets stronger | 普通攻擊：巨龍的普通攻擊變得更強 |
| 441 | 나를 때린 적에게 받은 피해의 {0}% 되돌림 | Reflects {0}% of damage taken back to the attacker | 將受到傷害的 {0}% 反彈給攻擊你的敵人 |
| 442 | 날개 폭풍 | Wing Storm | 羽翼風暴 |
| 443 | 남는 불길 | Lingering Flames | 殘留火焰 |
| 444 | 냉기 장판 | Frost Field | 冰霜地帶 |

### 파트 3/15

**화면: 전투**

| # | 한국어 | English | 中文(繁體) |
|---|---|---|---|
| 445 | 다음 단계 — {0} | Next Stage — {0} | 下一關 — {0} |
| 446 | 단계 ×{0} | Stage ×{0} | 關卡 ×{0} |
| 447 | 대지 | Earth | 大地 |
| 448 | 대지의 수호 | Earth's Guard | 大地守護 |
| 449 | 대폭풍 | Great Tempest | 大風暴 |
| 450 | 심해의 격류 | Abyssal Torrent | 深海激流 |
| 451 | 도전 가능 | Challenging | 可挑戰 |
| 452 | 독 폭발 | Poison Burst | 劇毒爆發 |
| 453 | 독구름 | Poison Cloud | 毒雲 |
| 454 | 독의 폭우 | Toxic Downpour | 劇毒暴雨 |
| 455 | 둔화 | Slow | 緩速 |
| 456 | 드래곤 메테오 | Dragon Meteor | 巨龍隕石 |
| 457 | 드래곤 보기 | View Dragon | 查看巨龍 |
| 458 | 드래곤 오브 | Dragon Orb | 巨龍法球 |
| 459 | 드래곤의 최종 시련 | The Dragon's Final Trial | 巨龍的最終試煉 |
| 460 | 드래곤의 최종 시련 정복! | The Dragon's Final Trial conquered! | 征服巨龍的最終試煉！ |
| 461 | 드래곤이 쓰러졌다 | Your dragon has fallen | 你的巨龍倒下了 |
| 462 | 랜덤 {0}{1} | Random {0}{1} | 隨機 {0}{1} |
| 463 | 레드 | Red | 赤紅 |
| 464 | 레드 드래곤 | Red Dragon | 赤紅龍 |
| 465 | 레벨 업! | Level Up! | 升級！ |
| 466 | 레벨 업! Lv.{0} | Level Up! Lv.{0} | 升級！Lv.{0} |
| 467 | 루비 +{0} | Rubies +{0} | 紅寶石 +{0} |
| 468 | 마력 강림 | Arcane Descent | 魔力降臨 |
| 469 | 마력 폭주 | Arcane Overload | 魔力暴走 |
| 470 | 마력 확장 | Arcane Expansion | 魔力擴展 |
| 471 | 마력탄 | Arcane Bolt | 魔力彈 |
| 472 | 만개 | Full Bloom | 盛放 |
| 473 | 천화의 만개 | Heavenly Bloom | 天華盛放 |
| 474 | 만화경 | Kaleidoscope | 萬花筒 |
| 475 | 망토 | Cape | 披風 |
| 476 | 메테오 | Meteor | 隕石 |
| 477 | 모든 단계 클리어! 로비로 | All Stages Cleared! To Lobby | 所有關卡已通關！返回大廳 |
| 478 | 모든 피해 +10% | All damage +10% | 所有傷害 +10% |
| 479 | 모래 | Sand | 沙 |
| 480 | 모래 늪 | Sand Mire | 流沙沼澤 |
| 481 | 모래 산탄 | Sand Spread | 沙塵散射 |
| 482 | 사막의 균열 | Desert Rift | 沙漠裂隙 |
| 483 | 미러 | Mirror | 明鏡 |
| 484 | 밀쳐내기 | Knockback | 擊退 |
| 485 | 바람 | Wind | 風 |
| 486 | 바람 칼날 | Wind Blade | 風之刃 |
| 487 | 바위 파동 | Rock Wave | 岩石波動 |
| 488 | 반지 | Ring | 戒指 |
| 489 | 받는 골드 {1}G | Gold earned {1}G | 獲得金幣 {1}G |
| 490 | 받는 피해 | Damage Taken | 受到傷害 |
| 491 | 받는 피해 감소 | Damage Taken Reduction | 受到傷害減免 |
| 492 | 발동 | Trigger | 觸發 |
| 493 | 발자국 | Footprints | 足跡 |
| 494 | 방금 | just now | 剛剛 |
| 495 | 방어! | Blocked! | 格擋！ |
| 496 | 번개 | Lightning | 閃電 |
| 497 | 번개 숨결 | Lightning Breath | 雷電吐息 |
| 498 | 범위 | Area | 範圍 |
| 499 | 보급 | Supplies | 補給 |
| 500 | 보물 더미 | Treasure Pile | 寶藏堆 |
| 501 | 보물 더미·용의 보물 | Treasure Piles · Dragon's Hoard | 寶藏堆·龍之寶藏 |
| 502 | 보스 | Boss | 魔王 |
| 503 | 보스 — {0}{1} | Boss — {0}{1} | 魔王 — {0}{1} |
| 504 | 보스 접근 중 | Boss Approaching | 魔王接近中 |
| 505 | 보스 처치 | Boss Defeated | 擊敗魔王 |
| 506 | 보유 스킬 중 하나를 골라 레벨을 올리세요 | Pick one of your skills to level up | 從擁有的技能中選擇一個提升等級 |
| 507 | 보이드 | Void | 虛空 |
| 508 | 보장 | Guaranteed | 保底 |
| 509 | 보주 | Orbs | 寶珠 |
| 510 | 보호막 | Shield | 護盾 |
| 511 | 분노 | Rage | 憤怒 |
| 512 | 분열 | Split | 分裂 |
| 513 | 불의 파도 | Wave of Flame | 火焰之浪 |
| 514 | 브레스 | Breath | 吐息 |
| 515 | 블랙 | Black | 暗黑 |
| 516 | 블루 | Blue | 蔚藍 |
| 517 | 빙하 | Glacier | 冰河 |
| 518 | 블룸 | Bloom | 花綻 |
| 519 | 빙결 | Freeze | 冰凍 |
| 520 | 빙결 파편 | Frost Shards | 冰凍破片 |
| 521 | 빙결 폭발 | Frost Burst | 冰凍爆發 |
| 522 | 절대영도 | Absolute Zero | 絕對零度 |
| 523 | 사건의 지평선 | Event Horizon | 事件視界 |
| 524 | 새 드래곤! | New Dragon! | 新的巨龍！ |
| 525 | 새 스킬! | New Skill! | 新技能！ |
| 526 | 새 패시브! | New Passive! | 新被動技能！ |
| 527 | 샌드 | Sand | 沙塵 |
| 528 | 생명력 강화 | Vitality Boost | 生命力強化 |
| 529 | 생존 | Survival | 生存 |
| 530 | 생존 {0} | Survived {0} | 存活 {0} |
| 531 | 성광의 기둥 | Pillar of Radiance | 聖光之柱 |
| 532 | 성장 | Growth | 成長 |
| 533 | 성장 연구소 | Growth Lab | 成長研究所 |
| 534 | 성지 탈환! | Sanctuary Reclaimed! | 奪回聖地！ |
| 535 | 스킬 강화 상자 | Skill Upgrade Chest | 技能強化寶箱 |
| 536 | 진화 보너스 | Evolution Bonus | 進化加成 |
| 537 | 진화 보너스: 새 스킬 선택 | Evolution bonus: pick a new skill | 進化加成：選擇新技能 |
| 538 | 진화 보너스: 액티브 칸이 다 차서 스킬 강화 | Evolution bonus: active slots full, upgrade a skill | 進化加成：主動技能欄已滿，改為強化技能 |
| 539 | 진화 보너스: 보물 | Evolution bonus: treasure | 進化加成：寶藏 |
| 540 | 스톤 | Stone | 岩石 |
| 541 | 스틸 | Steel | 鋼鐵 |
| 542 | 시간 정지 | Time Stop | 時間停止 |
| 543 | 시간 초과 | Time's Up | 時間到 |
| 544 | 시계 폭탄 | Clock Bomb | 時鐘炸彈 |
| 545 | 시드 {0} | Seed {0} | 種子 {0} |
| 546 | 시작 스킬 {0}/{1} | Starting Skills {0}/{1} | 初始技能 {0}/{1} |
| 547 | 신성한 가호 | Divine Blessing | 神聖庇護 |
| 548 | 신성한 빛 | Holy Light | 神聖之光 |
| 549 | 실패 50% | Failed 50% | 失敗 50% |
| 550 | 씨앗 폭탄 | Seed Bomb | 種子炸彈 |
| 551 | 아직 얻은 스킬이 없어요 | No skills gained yet | 還沒有獲得技能 |
| 552 | 아케인 | Arcane | 奧術 |
| 553 | 암흑 | Dark | 黑暗 |
| 554 | 암흑의 계약 | Dark Pact | 黑暗契約 |
| 555 | 액티브 | Active | 主動技能 |
| 556 | 액티브 강화 | Active Boost | 主動技能強化 |
| 557 | 액티브: 자동으로 나가는 공격 기술 · 패시브: 능력치 상승 | Active: attack skills that fire automatically · Passive: stat boosts | 主動技能：自動施放的攻擊招式 · 被動技能：提升能力值 |
| 558 | 어려움: 전투 전에 스킬을 하나씩 골라요 | Hard: pick skills one by one before battle | 困難：戰鬥前逐一選擇技能 |
| 559 | 얼음 | Ice | 冰 |
| 560 | 얼음 파편 | Ice Shards | 冰晶破片 |
| 561 | 엘리트 {0} · 보스 {1}{2} | Elite {0} · Boss {1}{2} | 精英 {0} · 魔王 {1}{2} |
| 562 | 엘리트·보스·클리어 | Elite · Boss · Clear | 精英·魔王·通關 |
| 563 | 엘리트를 쓰러뜨리면 다음 웨이브 | Defeat the Elite to advance | 擊倒精英即可進入下一波 |
| 564 | 연구소 {0} Lv.{1} 바로 가능 ({2}G) | Lab {0} Lv.{1} available now ({2}G) | 研究所 {0} Lv.{1} 可立即升級（{2}G） |
| 565 | 연구소 {0}까지 {1}G 더 모으기 | Collect {1}G more for Lab {0} | 再收集{1}G即可升級研究所{0} |
| 566 | 연사 | Rapid Fire | 連射 |
| 567 | 연쇄 | Chain | 連鎖 |
| 568 | 연쇄 번개 | Chain Lightning | 連鎖閃電 |
| 569 | 영혼의 공명 | Soul Resonance | 靈魂共鳴 |
| 570 | 옐로 | Yellow | 金黃 |
| 571 | 오로라 | Aurora | 極光 |
| 572 | 오브 | Orb | 法球 |
| 573 | 용의 보물 | Dragon's Treasure | 龍之寶藏 |
| 574 | 용의 수호막 | Dragon Shield | 龍之護盾 |
| 575 | 용의 수호막! | Dragon Shield! | 龍之護盾！ |
| 576 | 용의 심장 | Dragon's Heart | 龍之心 |
| 577 | 용의 포효 | Dragon's Roar | 龍之咆哮 |
| 578 | 운석 | Meteors | 隕石 |
| 579 | 운석 낙하 | Meteor Fall | 隕石墜落 |
| 580 | 워터 | Water | 流水 |
| 581 | 원형 투기장 | Round Arena | 圓形競技場 |
| 582 | 웨이브 {0} 돌파! | Wave {0} Cleared! | 突破第 {0} 波！ |
| 583 | 웨이브 {0}/3 · 처치 {1}/{2} | Wave {0}/3 · Kills {1}/{2} | 第 {0}/3 波 · 擊殺 {1}/{2} |
| 584 | 위험 지대 | Danger Zone | 危險地帶 |
| 585 | 윈드 | Wind | 疾風 |
| 586 | 음파 | Sonic | 音波 |
| 587 | 음파 고리 | Sonic Ring | 音波環 |
| 588 | 이번 판에 얻은 스킬 | Skills gained this run | 本局獲得的技能 |
| 589 | 일반 | Common | 普通 |
| 590 | 자루 |  swords | 把 |
| 591 | 잔존 엘리트: {0} | Remaining Elites: {0} | 剩餘精英：{0} |
| 592 | 장착 | Equip | 裝備 |
| 593 | 재사용 대기 | Cooldown | 冷卻時間 |
| 594 | 잿빛 숲 | Ashen Forest | 灰燼森林 |
| 595 | 전설 | Legendary | 傳說 |
| 596 | 전용 스킬 {0} | Signature Skill {0} | 專屬技能 {0} |
| 597 | 전투 기록 | Battle Log | 戰鬥紀錄 |
| 598 | 전투 포기 | Give Up Battle | 放棄戰鬥 |
| 599 | 전투력 부족 → 강화 필요 | Power too low → upgrade needed | 戰力不足 → 需要強化 |
| 600 | 정말 포기할까요? | Really give up? | 確定要放棄嗎？ |
| 601 | 조각 +{0} | Shards +{0} | 碎片 +{0} |
| 602 | 중독 | Poison | 中毒 |
| 603 | 중력 | Gravity | 重力 |
| 604 | 증가 | Increase | 增加 |
| 605 | 지금까지 모은 골드의 50%만 받아요 | You'll get only 50% of the Gold collected so far | 只能獲得目前收集金幣的50% |
| 606 | 지속 피해 | Damage over Time | 持續傷害 |
| 607 | 진홍의 갈증 | Crimson Thirst | 深紅渴望 |
| 608 | 진화 | Evolve | 進化 |
| 609 | 진화! | Evolved! | 進化！ |
| 610 | 처치 0 | Kills 0 | 擊殺 0 |
| 611 | 처치 골드 | Kill Gold | 擊殺金幣 |
| 612 | 처치! | Defeated! | 擊敗！ |
| 613 | 천 개의 검 | Thousand Blades | 千刃 |
| 614 | 천둥 그물 | Thunder Net | 雷霆之網 |
| 615 | 천지의 포효 | Roar of Heaven and Earth | 天地咆哮 |
| 616 | 총 획득{0} | Total{0} | 總獲得{0} |
| 617 | 최대 HP | Max HP | 最大 HP |
| 618 | 추적 | Homing | 追蹤 |
| 619 | 추적 화염탄 | Homing Firebolt | 追蹤火焰彈 |
| 620 | 충격파 | Shockwave | 衝擊波 |
| 621 | 치명 | Critical | 爆擊 |
| 622 | 치명타 | Crit Rate | 爆擊率 |
| 623 | 카드 하나를 골라 이번 판의 스킬을 키워요 | Pick a card to power up your skills this run | 選擇一張卡片，強化本場的技能 |
| 624 | 칼날 | Blades | 刀刃 |
| 625 | 칼날비 | Blade Rain | 刀刃雨 |
| 626 | 크로노 | Chrono | 時光 |
| 627 | 크림슨 | Crimson | 緋紅 |
| 628 | 큰 경험치! | Big XP! | 大量經驗值！ |
| 629 | 투사체 | Projectiles | 投射物 |
| 630 | 특성 | Trait | 特性 |
| 631 | 파도 | Tide | 波浪 |
| 632 | 파편 | Shards | 破片 |
| 633 | 패시브 | Passive | 被動技能 |
| 634 | 포기 확정 | Confirm Give Up | 確定放棄 |
| 635 | 포기하기 | Give Up | 放棄 |
| 636 | 포효 | Roar | 咆哮 |
| 637 | 폭발 | Explosion | 爆炸 |
| 638 | 피해 | Damage | 傷害 |
| 639 | 피해 +10% | Damage +10% | 傷害 +10% |
| 640 | 피해 +15% | Damage +15% | 傷害 +15% |
| 641 | 피해 감소 | Damage Reduction | 傷害減免 |
| 642 | 피해 비중 · 상위 3 | Damage Share · Top 3 | 傷害占比 · 前 3 名 |
| 643 | 핏빛 초승달 | Crimson Crescent | 血色新月 |
| 644 | 하울 | Howl | 咆哮 |
| 645 | 합성 {0}/3 | Fuse {0}/3 | 合成 {0}/3 |
| 646 | 해일 | Tidal Wave | 海嘯 |
| 647 | 화면을 눌러도 닫혀요 | Tap anywhere to close | 點擊畫面也能關閉 |
| 648 | 화면을 드래그해서 이동해요 | Drag the screen to move | 拖曳畫面來移動 |
| 649 | 화상 | Burn | 燒傷 |
| 650 | 화염 | Fire | 火焰 |
| 651 | 화염 브레스 | Fire Breath | 火焰吐息 |
| 652 | 화염의 인장 | Seal of Flame | 火焰印記 |
| 653 | 화염탄 | Fireball | 火焰彈 |
| 654 | 화이트 | White | 純白 |
| 655 | 회복 +{0} | Heal +{0} | 恢復 +{0} |
| 656 | 회복 물약 | Healing Potion | 回復藥水 |
| 657 | 회전 | Spin | 旋轉 |
| 658 | 회전 칼날 | Spinning Blades | 旋轉刀刃 |
| 659 | 획득 | GOT | 獲得 |
| 660 | 효과:{1} | Effect:{1} | 效果：{1} |
| 661 | 흑기사 | Black Knight | 黑騎士 |
| 662 | 흡수 | Absorbed | 吸收 |
| 663 | 흡혈 | Lifesteal | 吸血 |
| 664 | 희귀 | Rare | 稀有 |
| 665 | 카드 +{0}장 | Cards +{0} | 卡片 +{0}張 |
| 666 | 보유 스킬과 연계 · {0} | Synergy · {0} | 與已有技能連動 · {0} |
| 667 | 수호막 {0}초 | Shield {0}s | 護盾 {0}秒 |
| 668 | 일괄 수령 {0} | Claim All {0} | 一鍵領取 {0} |
| 669 | 장착<br>해제 | Un-<br>equip | 解除<br>裝備 |
| 670 | 냉기 장판 {0} | Frost Field {0} | 冰霜地帶 {0} |
| 671 | 얼음 동상 | Ice statue | 冰雕像 |
| 672 | + 호위 엘리트 {0} | + {0} Escort Elites | + 護衛精英 {0} |
| 673 | 반지 {0} | Ring {0} | 戒指 {0} |
| 674 | 효과:{0} | Effect: {0} | 效果：{0} |
| 675 | 매우 어려움: 전투 전에 스킬을 하나씩 골라요 | Nightmare: pick skills one by one before battle | 噩夢：戰鬥前逐一挑選技能 |
| 676 | 용의 종말 정복! 매우 어려움 완주! | Dragon's End conquered! Nightmare complete! | 征服龍之終焉！噩夢全破！ |
| 677 | 용의 종말 | Dragon's End | 龍之終焉 |
| 678 | 쓰러진 적이 작게 폭발해요!<br>빨간 원을 피하세요 | Defeated enemies explode!<br>Dodge the red circles | 倒下的敵人會引發小型爆炸！<br>快避開紅色圓圈 |
| 679 | 쓰러진 적이 작게 폭발해요! | Defeated enemies explode! | 倒下的敵人會引發小型爆炸！ |
| 680 | 빨간 원을 피하세요 | Dodge the red circles | 躲開紅色圓圈 |
| 681 | 수정 | Crystal | 水晶 |
| 682 | 용왕 | Dragon King | 龍王 |
| 683 | 소형 포탑 | Mini Turret | 小型砲塔 |
| 684 | 실바 | Silva | 森靈 |
| 685 | 포지 | Forge | 熔爐 |
| 686 | 크리스탈 | Crystal | 水晶 |
| 687 | 전술 포대 | Tactical Battery | 戰術砲台 |
| 688 | 세계수의 각성 | World Tree Awakening | 世界樹覺醒 |
| 689 | 대지 강타 | Earth Smash | 大地重擊 |
| 690 | 수정의 폭발 | Crystal Eruption | 水晶爆裂 |
| 691 | 용왕의 숨결 | Dragon King's Breath | 龍王之息 |
| 692 | 전장을 가로지르는 브레스 | A breath that sweeps across the battlefield | 橫掃戰場的吐息 |
| 693 | 포격 | Barrage | 砲擊 |
| 694 | 나무 파편 | Splinters | 木破片 |
| 695 | 수정 기둥 | Crystal Pillars | 水晶柱 |
| 696 | 액티브 = 자동 공격 기술 · 패시브 = 능력치 | Active = auto-attack skill · Passive = stat boost | 主動技能 = 自動攻擊招式 · 被動技能 = 能力值 |
| 697 | 맹독 궤적 | Venom Trail | 劇毒軌跡 |
| 698 | 비늘 방벽 | Scale Aegis | 鱗片屏障 |
| 699 | 용의 수호환 | Guardian Orbs | 龍之守護環 |
| 700 | 태풍의 눈 | Eye of the Storm | 颱風眼 |
| 701 | 유성 파편 | Meteor Shards | 流星破片 |
| 702 | 잔불 부채 | Ember Fan | 餘燼之扇 |
| 703 | 빙창 연사 | Ice Lance Volley | 冰槍連射 |
| 704 | 뇌운 | Thundercloud | 雷雲 |
| 705 | 취약 | Vulnerable | 易傷 |
| 706 | 회오리 | Cyclones | 旋風 |
| 707 | 반지름 | Radius | 半徑 |
| 708 | 구슬 | Orbs | 珠子 |
| 709 | 충돌 | Hits | 碰撞 |
| 710 | 길이 | Length | 長度 |
| 711 | 고리 | Rings | 環 |
| 712 | 빛줄기 | Beams | 光束 |
| 713 | 지속 | Lingering | 持續 |
| 714 | 소환 | Summon | 召喚 |
| 715 | 파동 | Wave | 波動 |
| 716 | 진화 재료 · {0} | Evolution material · {0} | 進化材料 · {0} |
| 717 | 길이 {0}, 피해 {1} | Length {0}, Damage {1} | 長度 {0}，傷害 {1} |
| 718 | 반지름 {0}, 피해 {1} | Radius {0}, Damage {1} | 半徑 {0}，傷害 {1} |
| 719 | 보주가 닿은 적 탄을 지움(보주마다 3초에 1발) | Orbs erase enemy shots they touch (1 per orb every 3s) | 寶珠會消除碰到的敵方子彈（每顆寶珠每 3 秒 1 發） |
| 720 | 석화 {0}, 피해 {1} | Petrify {0}, Damage {1} | 石化 {0}，傷害 {1} |
| 721 | 유지 {0}, 폭 {1} | Duration {0}, Width {1} | 持續 {0}，寬度 {1} |
| 722 | 피해 {0}, 최대 {1}회 | Damage {0}, up to {1} hits | 傷害 {0}，最多{1}次 |
| 723 | 회오리 2개 | 2 cyclones | 旋風2個 |
| 724 | 회오리 {0}개 | {0} cyclones | 旋風 {0}個 |
| 725 | 고리 {0}개 | {0} rings | 光環 {0}個 |
| 726 | 구슬 {0}개 | {0} orbs | 寶珠 {0}顆 |
| 727 | 충돌 {0}회 | {0} hits | 碰撞 {0}次 |
| 728 | 취약 {0} | Vulnerable {0} | 易傷 {0} |
| 729 | 반지름 {0} | Radius {0} | 半徑 {0} |
| 730 | 길이 {0} | Length {0} | 長度 {0} |
| 731 | 갈래 {0} | Branches {0} | 分支 {0} |
| 732 | 보호막 {0} | Shield {0} | 護盾 {0} |
| 733 | 파편 {0}개 | {0} shards | 破片 {0}個 |
| 734 | 튜토리얼 완료 | Tutorial complete | 新手教學完成 |

### 파트 4/15

**화면: 전투**

| # | 한국어 | English | 中文(繁體) |
|---|---|---|---|
| 735 | 드래곤 특공대 {0}{1}단계를 깼어요! 같이 해요 | I cleared {0}Stage {1} in Dragon Force! Play with me | 我在巨龍特攻隊通關了{0}第{1}關！一起來玩吧 |
| 736 | 자랑하기 | Share | 分享 |
| 737 | {0} — 최종 페이즈! | {0} — Final Phase! | {0} — 最終階段！ |
| 738 |   ·  천공 균열 지대 완료! |   ·  Sky Rift Complete! |   ·  天穹裂隙地帶 完成！ |
| 739 | 전투 스킬 | Combat Skill | 戰鬥技能 |
| 740 | 구슬 {0}   {1}{2}   {3}초 | Orbs {0}   {1}{2}   {3}s | 寶珠 {0}   {1}{2}   {3}秒 |
| 741 | {0} 카드 +{1} | {0} Cards +{1} | {0}卡片 +{1} |
| 742 |   ·  태엽 성채 완료! |   ·  Clockwork Citadel Complete! |   ·  發條城塞 完成！ |
| 743 |   ·  1부 완결! |   ·  Part 1 Complete! |   ·  第一部完結！ |
| 744 | 뼈 병사 | Bone Soldier | 骷髏士兵 |
| 745 | 서리 발톱 | Frost Claw | 冰霜之爪 |
| 746 | 최대 HP {0} | Max HP {0} | 最大HP {0} |
| 747 | 파편 {0}개, {1} | {0} shards, {1} | 破片 {0} 個，{1} |
| 748 | 피해 {0} | Damage {0} | 傷害 {0} |
| 749 | 간격 {0}, 피해 {1} | Interval {0}, damage {1} | 間隔 {0}，傷害 {1} |

**화면: 드래곤**

| # | 한국어 | English | 中文(繁體) |
|---|---|---|---|
| 750 | 조각 {0}/{1} +범용 {2} | Shards {0}/{1} +Universal {2} | 碎片 {0}/{1} +通用 {2} |
| 751 |  (미보유) |  (Not Owned) | （未擁有） |
| 752 |  ◀ 지금 |  ◀ Now |  ◀ 現在 |
| 753 | (미보유) | (Not Owned) | （未擁有） |
| 754 | 5성 이후에 교환할 수 있어요 | Can be exchanged after 5★ | 5星後才能兌換 |
| 755 | {0} 정수 | {0} Essence | {0} 精華 |
| 756 | {0} 정수{1} | {0} Essence{1} | {0} 精華{1} |
| 757 | ◀ 지금 | ◀ Now | ◀ 現在 |
| 758 | 골드가 부족해요({0}G) | Not enough Gold ({0}G) | 金幣不足（{0}G） |
| 759 | 레벨 MAX | Level MAX | 等級 MAX |
| 760 | {0}마다, 성장 {1}/3 | Every {0}, growth {1}/3 | 每{0}，成長 {1}/3 |
| 761 | {0}분 {1}초마다, 성장 {2}/3 | Every {0} min {1}s, growth {2}/3 | 每{0}分{1}秒，成長 {2}/3 |
| 762 | {0}초마다, 성장 {1}/3 | Every {0}s, growth {1}/3 | 每{0}秒，成長 {1}/3 |
| 763 | 조각은 단계 상자, 패스, 미션에서 모아요 | Get shards from stage chests, passes and missions | 碎片可從關卡寶箱、通行證、任務中收集 |
| 764 | {0} 정수를 또 얻으면 조각 {1}개가 돼요 | More {0} essence turns into {1} shards | 再獲得{0}精華會變成 {1} 個碎片 |
| 765 | {0} 정수를 얻으면 해금, 그다음은 조각 {1}개가 돼요 | {0} essence unlocks it, then turns into {1} shards | 獲得{0}精華即可解鎖，之後會變成 {1} 個碎片 |
| 766 | 범용 조각 | Universal Shards | 通用碎片 |
| 767 | 범용 조각 {0} | Universal Shards {0} | 通用碎片 {0} |
| 768 | 범용 조각 교환 | Exchange Universal Shards | 兌換通用碎片 |
| 769 | 보유하지 않은 드래곤이에요 | You don't own this dragon | 你尚未擁有這隻巨龍 |
| 770 | 승급! | Star Up! | 升星！ |
| 771 | 영구 성장표 | Growth Table | 永久成長表 |
| 772 | 이미 보유한 드래곤이에요 | You already own this dragon | 你已經擁有這隻巨龍了 |
| 773 | 이미 최대예요 | Already maxed | 已達上限 |
| 774 | 정수 | Essence | 精華 |
| 775 | 조각 {0} ({1}:1) | Shards {0} ({1}:1) | 碎片 {0}（{1}:1） |
| 776 | 조각 {0}/{1} → 정수로 해금 | Shards {0}/{1} → Unlock with Essence | 碎片 {0}/{1} → 用精華解鎖 |
| 777 | 조각이 부족해요 | Not enough Shards | 碎片不足 |
| 778 | 조각이 부족해요({0}개) | Not enough Shards ({0}) | 碎片不足（{0} 個） |
| 779 | 출격 선택 | Select to Deploy | 選擇出擊 |
| 780 | 출격 중 | Deployed | 出擊中 |
| 781 | 카드가 부족해요 | Not enough Cards | 卡片不足 |
| 782 | 할 수 없어요 | Can't do that | 無法執行 |
| 783 | (전설은 필요량의 {0}%까지) — 승급 버튼에 "+범용 N"으로 표시 | (Legendary: up to {0}% of the requirement) — shown as "+Universal N" on the Star Up button | （傳說最多可抵需求量的{0}%） — 升星按鈕會顯示「+通用 N」 |
| 784 | {0} 조각 {1} → 범용 {2} | {0} Shards {1} → Universal {2} | {0}碎片 {1} → 通用 {2} |
| 785 | · 쓰는 법: 승급할 때 조각이 모자라면 자동으로 채워요 | · How to use: automatically fills in when you're short on Shards for Star Up | · 用法：升星時碎片不足會自動補上 |
| 786 | · 얻는 법: 5성(최대 승급) 드래곤의 남은 조각을 교환 | · How to get: exchange leftover Shards from 5★ (max Star Up) dragons | · 取得方式：兌換 5 星（最高升星）巨龍的剩餘碎片 |
| 787 | 교환 | Exchange | 兌換 |
| 788 | 어느 드래곤 승급에나 쓰는 조각이에요. | Shards that work for any dragon's Star Up. | 可用於任何巨龍升星的碎片。 |
| 789 | 지금 교환할 수 있는 드래곤이 없어요 | No dragons can exchange right now | 目前沒有可兌換碎片的巨龍 |
| 790 | (5성을 달성한 뒤 남는 조각부터 교환돼요) | (Only Shards left over after reaching 5★ can be exchanged) | （達成 5 星後剩餘的碎片才能兌換） |
| 791 | +범용 {0} | +Universal {0} | +通用 {0} |
| 792 |    (전설은 필요량의 {0}%까지) — 승급 버튼에 "+범용 N"으로 표시 |    (Legendary: up to {0}% of the requirement) — shown as "+Universal N" on the Star Up button | （傳說最多可抵需求量的{0}%） — 升星按鈕會顯示「+通用 N」 |
| 793 | 범용 조각 {0}개 | {0} Universal Shards | 通用碎片 {0} 個 |
| 794 |    일반 {0}:1 · 희귀 {1}:1 · 영웅 {2}:1 · 전설 {3}:1 |    Common {0}:1 · Rare {1}:1 · Epic {2}:1 · Legendary {3}:1 |    普通 {0}:1 · 稀有 {1}:1 · 史詩 {2}:1 · 傳說 {3}:1 |
| 795 | 지금 교환할 수 있는 드래곤이 없어요<br>(5성을 달성한 뒤 남는 조각부터 교환돼요) | No dragons can be exchanged right now<br>(only shards left over after reaching 5★ can be exchanged) | 目前沒有可兌換碎片的巨龍<br>（達成5星後剩餘的碎片才能兌換） |
| 796 | 범용 조각 +{0} | Universal Shards +{0} | 通用碎片 +{0} |

**화면: 상점**

| # | 한국어 | English | 中文(繁體) |
|---|---|---|---|
| 797 | 대표 | Featured | 主打 |
| 798 |   보장: 매 {0}회째 희귀 이상 정수(희귀:영웅:전설 = {1}:{2}:{3}), {4}회째 전설 정수 — 그 회차 결과를 대신함 |   Guarantee: every {0}th pull gives Rare+ Essence (Rare:Epic:Legendary = {1}:{2}:{3}), every {4}th gives Legendary Essence — replaces that pull's result |   保底：每第{0}次必得稀有以上精華（稀有：史詩：傳說 = {1}:{2}:{3}），第{4}次必得傳說精華 — 取代該次結果 |
| 799 |   전설 정수의 상자 전체 확률은 {0} (정수 {1}% × 전설 {2}%) |   Overall chance of Legendary Essence per chest: {0} (Essence {1}% × Legendary {2}%) |   傳說精華的寶箱整體機率為{0}（精華{1}% × 傳說{2}%） |
| 800 |   정수 {0} {1}% → 상자 전체 {2} ({3} 각 {4}) |   Essence {0} {1}% → overall {2} ({3} each {4}) |   精華 {0} {1}% → 寶箱整體 {2}（{3} 各 {4}） |
| 801 |   중복 정수 → 조각 {0}/{1}/{2}/{3} · 레드는 정수·조각 대상 아님 |   Duplicate Essence → Shards {0}/{1}/{2}/{3} · Red is not eligible for Essence or Shards |   重複精華 → 碎片 {0}/{1}/{2}/{3} · 赤紅不適用精華·碎片 |
| 802 |   카드: 일반 {0}·희귀 {1}·영웅 {2}·전설 {3}장(레드 포함) · 조각(등급 공통): {4} |   Cards: Common {0} · Rare {1} · Epic {2} · Legendary {3} (incl. Red) · Shards (any rarity): {4} |   卡片：普通{0}·稀有{1}·史詩{2}·傳說{3}張（含赤紅） · 碎片（各稀有度通用）：{4} |
| 803 |  (보장) |  (Guaranteed) | （保底） |
| 804 |  특혜 |  Deal |  特惠 |
| 805 | (보장) | (Guaranteed) | （保底） |
| 806 | NEW 정수 | NEW Essence | NEW 精華 |
| 807 | NEW! 해금 | NEW! Unlocked | NEW！ 解鎖 |
| 808 | [개발용] 루비·골드·카드 + | [Dev] Rubies·Gold·Cards + | [開發用] 紅寶石·金幣·卡片 + |
| 809 | [드래곤·스킬 상자] 1차: 카드 {0}% · 조각 {1}% · 정수 {2}% | [Dragon·Skill Chest] Tier 1: Cards {0}% · Shards {1}% · Essence {2}% | [巨龍與技能寶箱] 第1層：卡片{0}% · 碎片{1}% · 精華{2}% |
| 810 | [룬 상자] 룬 조각 {0} (15종 균등) · 보장: 매 {1}회째 10개 이상({2}) | [Rune Chest] Rune Shards {0} (15 types, equal odds) · Guarantee: every {1}th pull gives 10+ ({2}) | [符文寶箱] 符文碎片{0}（15種機率相同） · 保底：每第{1}次10個以上（{2}） |
| 811 | {0}<br>루비 상자 확률은 상점의 "확률 · 보장 안내"에서 볼 수 있어요 | {0}<br>Ruby chest odds are in the Shop under "Odds · Guarantees" | {0}<br>紅寶石寶箱機率可在商店的「機率 · 保底說明」查看 |
| 812 | {0} 드래곤 정수 | {0} Dragon Essence | {0}巨龍精華 |
| 813 | {0} 루비 상자 확률은 상점의 "확률 · 보장 안내"에서 볼 수 있어요 | {0} Ruby chest odds are in the Shop under "Odds · Guarantees" | {0} 紅寶石寶箱機率可在商店的「機率 · 保底說明」查看 |
| 814 | {0} 충전 완료 | {0} added | {0} 已入帳 |
| 815 | {0}% 할인 | {0}% Off | 省下 {0}% |
| 816 | {0}: 루비 +{1} | {0}: Rubies +{1} | {0}：紅寶石 +{1} |
| 817 | 선물 받기 | Gift Claimed | 領取禮物 |
| 818 | 개봉 결과 | Results | 開箱結果 |
| 819 | 건너뛰기 ▶▶ | Skip ▶▶ | 略過 ▶▶ |
| 820 | 충전 완료! | Recharged! | 儲值完成！ |
| 821 | 광고 보상! | Ad Reward! | 廣告獎勵！ |
| 822 | 광고 보고 무료 | Free with Ad | 看廣告免費 |
| 823 | ▶ 광고 보기 | ▶ Watch Ad | ▶ 觀看廣告 |
| 824 | 광고 보고 루비 | Rubies for an Ad | 看廣告領紅寶石 |
| 825 | 루비 {0} · 하루 1번 | {0} Rubies · Once a day | 紅寶石 {0} · 每日 1 次 |
| 826 | 지금 볼 수 있는 광고가 없어요. 잠시 뒤 다시 시도해 주세요 | No ad available right now. Please try again shortly | 目前沒有可觀看的廣告，請稍後再試 |
| 827 | 광고를 불러오지 못했어요. 잠시 뒤 다시 시도해 주세요 | Couldn't load the ad. Please try again shortly | 廣告載入失敗，請稍後再試 |
| 828 | 기본 {0} + 보너스 {1} | Base {0} + Bonus {1} | 基本 {0} + 加成 {1} |
| 829 | 내일 또 | Back Tomorrow | 明天再來 |
| 830 | 드래곤 ×{0} | Dragon x{0} | 巨龍 ×{0} |
| 831 | 드래곤 개봉권 | Dragon Chest Ticket | 巨龍開箱券 |
| 832 | 드래곤 개봉권 {0} | Dragon Ticket {0} | 巨龍開箱券 {0} |
| 833 | 드래곤 상자 | Dragon Chest | 巨龍寶箱 |
| 834 | 드래곤·스킬 상자 | Dragon & Skill Chest | 巨龍與技能寶箱 |
| 835 | 루비 상자 확률은 상점의 "확률 · 보장 안내"에서 볼 수 있어요 | Ruby chest odds are in the Shop under "Odds · Guarantees" | 紅寶石寶箱機率可在商店的「機率 · 保底說明」查看 |
| 836 | 루비 충전 | Buy Rubies | 儲值紅寶石 |
| 837 | 루비가 부족해요 | Not enough Rubies | 紅寶石不足 |
| 838 | 루비로 바로 교환 | Trade with Rubies | 用紅寶石直接兌換 |
| 839 | 룬 ×{0} | Rune x{0} | 符文 ×{0} |
| 840 | 룬 개봉권 | Rune Chest Ticket | 符文開箱券 |
| 841 | 룬 개봉권 {0} | Rune Ticket {0} | 符文開箱券 {0} |
| 842 | 룬 조각 +{0} | Rune Shards +{0} | 符文碎片 +{0} |
| 843 | 룬 조각 {0} | Rune Shards {0} | 符文碎片 {0} |
| 844 | 룬 조각 {0} / {1} | Rune Shards {0} / {1} | 符文碎片 {0} / {1} |
| 845 | 매월 1일 초기화 | Resets on the 1st monthly | 每月1日重置 |
| 846 | 매일 0시 초기화 | Resets daily at midnight | 每日0點重置 |
| 847 | 매주 월요일 초기화 | Resets every Monday | 每週一重置 |
| 848 | 무료 1회 | Free x1 | 免費1次 |
| 849 | 무료 개봉권 1회 | Free Chest Ticket x1 | 免費開箱券 1次 |
| 850 | 무료 개봉권 1회 · {0}장 | Free Chest Ticket x1 · {0} left | 免費開箱券 1次 · {0}張 |
| 851 | {0}장 모두 열기 | Open All {0} | 全部開啟 {0} 張 |
| 852 | {0}장 열었어요 | Opened {0} | 已開啟 {0} 張 |
| 853 | 무료 받기 | Claim Free | 免費領取 |
| 854 | 무료 일일 선물 | Free Daily Gift | 免費每日禮物 |
| 855 | 가진 드래곤 정수는 조각이 돼요 | Essence of owned dragons becomes shards | 已擁有巨龍的精華會轉為碎片 |
| 856 | 정수 1개는 조각으로 일반 {0}개, 희귀 {1}개, 영웅 {2}개, 전설 {3}개 | 1 essence gives shards: Common {0}, Rare {1}, Epic {2}, Legendary {3} | 1個精華可換碎片：普通{0}個、稀有{1}個、史詩{2}個、傳說{3}個 |
| 857 | 보너스 +{0} | Bonus +{0} | 加碼 +{0} |
| 858 | 보너스 루비 포함 | Bonus Rubies Included | 含加碼紅寶石 |
| 859 | 보장: 매 {0}회째 희귀 이상 정수(희귀:영웅:전설 = {1}:{2}:{3}), {4}회째 전설 정수 — 그 회차 결과를 대신함 | Guarantee: every {0}th pull gives Rare+ Essence (Rare:Epic:Legendary = {1}:{2}:{3}), every {4}th gives Legendary Essence — replaces that pull's result | 保底：每第{0}次必得稀有以上精華（稀有：史詩：傳說 = {1}:{2}:{3}），第{4}次必得傳說精華 — 取代該次結果 |
| 860 | 성장 지원 패키지 | Growth Support Pack | 成長支援禮包 |
| 861 | 오늘은 이미 받았어요 | Already claimed today | 今天已經領過了 |
| 862 | 월간 | Monthly | 每月 |
| 863 | 월간 특혜 | Monthly Deal | 每月特惠 |
| 864 | 이미 받았어요 | Already claimed | 已經領取過了 |
| 865 | 일일 | Daily | 每日 |
| 866 | 일일 특혜 | Daily Deal | 每日特惠 |
| 867 | 일일{0} | Daily{0} | 每日{0} |
| 868 | 장비 ×{0} | Gear x{0} | 裝備 ×{0} |
| 869 | 장비 상자 | Gear Chest | 裝備寶箱 |
| 870 | 전설 정수 {0}/{1} | Legendary Essence {0}/{1} | 傳說精華 {0}/{1} |
| 871 | 전설 정수의 상자 전체 확률은 {0} (정수 {1}% × 전설 {2}%) | Overall chance of Legendary Essence per chest: {0} (Essence {1}% × Legendary {2}%) | 傳說精華的寶箱整體機率為{0}（精華{1}% × 傳說{2}%） |
| 872 | 정수 {0} {1}% → 상자 전체 {2} ({3} 각 {4}) | Essence {0} {1}% → overall {2} ({3} each {4}) | 精華 {0} {1}% → 寶箱整體 {2}（{3} 各 {4}） |
| 873 | 주간 | Weekly | 每週 |
| 874 | 주간 특혜 | Weekly Deal | 每週特惠 |
| 875 | 중복 정수 → 조각 {0}/{1}/{2}/{3} · 레드는 정수·조각 대상 아님 | Duplicate Essence → Shards {0}/{1}/{2}/{3} · Red is not eligible for Essence or Shards | 重複精華 → 碎片 {0}/{1}/{2}/{3} · 赤紅不適用精華·碎片 |
| 876 | 카드: 일반 {0}·희귀 {1}·영웅 {2}·전설 {3}장(레드 포함) · 조각(등급 공통): {4} | Cards: Common {0} · Rare {1} · Epic {2} · Legendary {3} (incl. Red) · Shards (any rarity): {4} | 卡片：普通{0}·稀有{1}·史詩{2}·傳說{3}張（含赤紅） · 碎片（各稀有度通用）：{4} |
| 877 | 특혜 | Deal | 特惠 |
| 878 | 패키지 · 특혜 | Packages · Deals | 禮包 · 特惠 |
| 879 | 확률 · 보장 안내 | Odds · Guarantees | 機率 · 保底說明 |
| 880 | 확률·보장 안내 | Odds·Guarantees | 機率·保底說明 |
| 881 | 희귀 이상 보장 | Rare+ Guaranteed | 保證獲得稀有以上 |
| 882 | 루비 또는 무료 개봉권 | Rubies or Free Chest Tickets | 紅寶石或免費開箱券 |
| 883 | {0}발 → {1}발 | {0} → {1} shots | {0} 發 → {1} 發 |
| 884 | 루비는 게임 보상으로 얻을 수 있어요. | Rubies can be earned as in-game rewards. | 紅寶石可透過遊戲獎勵獲得。 |
| 885 | 중복→조각 +{0} | Duplicate → Shards +{0} | 重複→碎片 +{0} |
| 886 | 최근 22건까지 보여요 | Showing the latest 22 purchases | 最多顯示最近 22 筆 |
| 887 | [장비 상자] 일반 {0}% · 희귀 {1}% · 영웅 {2}% · 전설 {3}% · 장비 {4}종 같은 확률 | [Gear Chest] Common {0}% · Rare {1}% · Epic {2}% · Legendary {3}% · {4} gear types, equal odds | [裝備寶箱] 普通{0}% · 稀有{1}% · 史詩{2}% · 傳說{3}% · 裝備{4}種機率相同 |
| 888 | 장비 · 룬 상자 | Gear · Rune Chest | 裝備 · 符文寶箱 |
| 889 | 무료 선물 | Free Gift | 免費禮物 |

**화면: 장비·대장간**

| # | 한국어 | English | 中文(繁體) |
|---|---|---|---|
| 890 | 공격력 +{0} | Attack +{0} | 攻擊力 +{0} |
| 891 | 전투력 +{0} | Power +{0} | 戰力 +{0} |
| 892 | 강화 MAX | Upgrade MAX | 強化 MAX |
| 893 | 등급순 | By Grade | 依稀有度 |
| 894 | 레벨순 | By Level | 依等級 |
| 895 | 목걸이 | Necklace | 項鍊 |
| 896 | 발톱 장식 | Claw Charm | 爪飾 |
| 897 | 비늘 갑주 | Scale Armor | 鱗甲 |
| 898 | 스킨 룰렛 가기 | Go to Skin Roulette | 前往外觀輪盤 |
| 899 | 스킨 룰렛에서 얻을 수 있어요 | Available from the Skin Roulette | 可從外觀輪盤獲得 |
| 900 | 잠금 | Lock | 鎖定 |
| 901 | 잠금 해제 | Unlock | 解除鎖定 |
| 902 | 장비를 눌러 보세요 | Tap a gear item | 點一下裝備看看 |
| 903 | 전투에서 보이는 모습 | In-battle look | 戰鬥中的樣子 |
| 904 | 정렬: {0} | Sort: {0} | 排序：{0} |
| 905 | 합성 불가 | Can't Fuse | 無法合成 |
| 906 | 합성! | Fused! | 合成！ |
| 907 | 해제 | Unequip | 卸下 |

### 파트 5/15

**화면: 장비·대장간**

| # | 한국어 | English | 中文(繁體) |
|---|---|---|---|
| 908 | 획득순 | By Newest | 依獲得順序 |
| 909 | 외형 스킨(능력치 없으며, 모든 드래곤에 적용됩니다) | Cosmetic skins (no stats, apply to every dragon) | 外觀（不提供能力值，套用於所有巨龍） |
| 910 | 없는 스킨은 스킨 룰렛에서 얻을 수 있어요 | Get missing skins from the Skin Roulette | 尚未擁有的外觀可從外觀輪盤獲得 |
| 911 | 발톱 장식이 없어요 | No Claw Charms | 沒有爪飾 |
| 912 | 비늘 갑주가 없어요 | No Scale Armor | 沒有鱗甲 |
| 913 | 목걸이가 없어요 | No Necklaces | 沒有項鍊 |
| 914 | 반지가 없어요 | No Rings | 沒有戒指 |
| 915 | 발톱 장식 {0} | Claw Charm {0} | 爪飾 {0} |
| 916 | 비늘 갑주 {0} | Scale Armor {0} | 鱗甲 {0} |
| 917 | 목걸이 {0} | Necklace {0} | 項鍊 {0} |
| 918 | 대장간 | Forge | 鐵匠鋪 |
| 919 | 장비 던전 | Gear Dungeon | 裝備地下城 |
| 920 | 대장간 담금질 | Forge Tempering | 鍛爐淬火 |
| 921 | 부위 | Slot | 部位 |
| 922 | 초록 칸 위치가 매번 바뀌어요 | The green zone moves every time | 綠色區塊位置每次都會改變 |
| 923 | 바늘 속도가 가운데에서 빨라져요 | The needle speeds up in the middle | 指針在中間會加速 |
| 924 | 2·4번째는 반대쪽에서 출발해요 | Strikes 2 and 4 start from the other side | 第2·4次會從另一側出發 |
| 925 | {0}단계 · 바늘이 초록 칸에 올 때 눌러요<br>초록 2점 · 노랑 1점 · {1}번 두드려 {2}점 이상이면 S{3} | Tier {0} · Tap when the needle is in the green<br>Green 2 pts · Yellow 1 pt · {1} strikes, {2}+ pts for S{3} | 第{0}階段 · 指針到綠色區時點擊<br>綠色2分 · 黃色1分 · 敲{1}次達{2}分以上為S{3} |
| 926 | 화면 아무 곳이나 눌러 두드려요 | Tap anywhere to strike | 點擊畫面任意處敲打 |
| 927 | 완벽! | Perfect! | 完美！ |
| 928 | 좋아요 | Good | 不錯 |
| 929 | 빗나감 | Miss | 未命中 |
| 930 | {0}점 / {1}점 ({2}) | {0} / {1} pts ({2}) | {0}分 / {1}分（{2}） |
| 931 | 일반·희귀 팔기 | Sell Common·Rare | 出售普通·稀有 |
| 932 | 판매 {0}G | Sell {0}G | 出售可得 {0}G |
| 933 | 판매 불가 | Can't sell | 無法出售 |
| 934 | 잠금·장착 중엔 합성·판매 불가 | Locked/equipped: no fusing or selling | 鎖定·裝備中無法合成·出售 |
| 935 | 장비 판매 | Sell Gear | 出售裝備 |
| 936 | 정말 팔까요? | Really sell this? | 確定要出售嗎？ |
| 937 | 판매가 {0}G | Price {0}G | 售價 {0}G |
| 938 | 팔기 | Sell | 出售 |
| 939 | 장비 한꺼번에 팔기 | Sell Gear in Bulk | 批次出售裝備 |
| 940 | 잠금·장착 중인 장비는 빼고 팔아요(되돌릴 수 없어요) | Locked and equipped gear is skipped (can't be undone) | 出售時會排除已鎖定或已裝備的裝備（無法復原） |
| 941 | 잠금·장착 중인 장비는 합성·판매할 수 없어요 | Locked or equipped gear can't be fused or sold | 鎖定或裝備中的裝備無法合成或出售 |
| 942 | 같은 부위 3개를 합성하면 {0}가 돼요 | Fuse 3 of the same slot to get {0} | 合成3件相同部位的裝備可獲得{0} |
| 943 | 같은 부위 같은 등급 재료가 모자라요 | Not enough gear of the same slot and grade | 相同部位、相同稀有度的材料不足 |
| 944 | 정말 팔까요?<br>판매가 {0}G | Really sell this?<br>Price {0}G | 確定要出售嗎？<br>售價 {0}G |
| 945 | {0}개 · {1}G | {0} · {1}G | {0}個 · {1}G |

**화면: 연구소**

| # | 한국어 | English | 中文(繁體) |
|---|---|---|---|
| 946 | 강화! Lv.{0} | Upgraded! Lv.{0} | 強化！Lv.{0} |
| 947 | 골드가 부족해요 (필요 {0}G) | Not enough Gold (need {0}G) | 金幣不足（需要 {0}G） |
| 948 | 룬 강화! Lv.{0} | Rune Upgraded! Lv.{0} | 符文強化！Lv.{0} |
| 949 | 룬 레벨 합계 {0} / {1} | Total Rune Levels {0} / {1} | 符文等級合計 {0} / {1} |
| 950 | 룬 조각 얻기 — 상점 룬 상자 | Get Rune Shards — Shop Rune Chest | 獲得符文碎片 — 商店符文寶箱 |
| 951 | 룬 조각이 부족해요({0}개) | Not enough Rune Shards ({0}) | 符文碎片不足（{0}個） |
| 952 | 룬 해금! | Rune Unlocked! | 符文解鎖！ |
| 953 | 먼저 해금하세요 | Unlock it first | 請先解鎖 |
| 954 | 이미 최대 레벨이에요 | Already at max level | 已達最高等級 |
| 955 | 최대 레벨이에요 | Max level | 已達最高等級 |
| 956 | 해금하면: {0} | When unlocked: {0} | 解鎖後：{0} |

**화면: 보상·미션**

| # | 한국어 | English | 中文(繁體) |
|---|---|---|---|
| 957 | {0}주차 도장판 | Week {0} Stamp Board | 第{0}週集章卡 |
| 958 | 빠져도 괜찮아요. 받은 날만큼 길을 나아가요 | Missed a day? No worries. Every check-in moves you along | 漏簽也沒關係，簽到幾天就前進幾步 |
| 959 | {0}일 중 {1}일 | {1} of {0} days | {1} / {0} 天 |
| 960 | 내일 보상 {0} | Tomorrow: {0} | 明日獎勵 {0} |
| 961 | 오늘 도장 찍기 | Stamp Today | 今天蓋章 |
| 962 |  — 잠김 |  — Locked |  — 已鎖定 |
| 963 | 5단계마다 특별 상자 | Special chest every 5 stages | 每 5 關特別寶箱 |
| 964 | {0} {1}단계를 모두 클리어하면 열립니다 | Unlocks after clearing all {0} Stage {1} | 通關{0}的全部{1}關後開放 |
| 965 | — 잠김 | — Locked | — 已鎖定 |
| 966 | 내일 또 만나요 | See you tomorrow | 明天見 |
| 967 | 다음 업데이트에서 열립니다 | Unlocks in the next update | 將在下次更新開放 |
| 968 | 단계를 처음 깰 때마다 상자 1개 | 1 chest for each first-time stage clear | 每個關卡首次通關可獲得1個寶箱 |
| 969 | 드래곤 상자 개봉권 | Dragon Chest Ticket | 巨龍寶箱開箱券 |
| 970 | 드래곤 상자 개봉권 {0}장 | Dragon Chest Tickets x{0} | 巨龍寶箱開箱券 {0}張 |
| 971 | 랜덤 조각 {0}개 | Random Shards x{0} | 隨機碎片 {0} 個 |
| 972 | 랜덤 카드 {0}장 | Random Cards x{0} | 隨機卡片 {0} 張 |
| 973 | 룬 상자 개봉권 | Rune Chest Ticket | 符文寶箱開箱券 |
| 974 | 모두 받기 | Claim All | 全部領取 |
| 975 | 모두 받기{0} | Claim All{0} | 全部領取{0} |
| 976 | 미션 {0}개 보상 | Rewards for {0} Missions | {0} 個任務的完成獎勵 |
| 977 | 미션 보상 | Mission Rewards | 任務獎勵 |
| 978 | 받은 상자 {0}/{1}<br>단계를 처음 깰 때마다 상자 1개<br>5단계마다 특별 상자 | Chests {0}/{1}<br>1 chest for each first-time stage clear<br>Special chest every 5 stages | 已領寶箱 {0}/{1}<br>每個關卡首次通關可得1個寶箱<br>每5關有特別寶箱 |
| 979 | 받은 상자 {0} / {1} · 받을 상자 {2}개<br>단계를 처음 깰 때마다 상자 1개<br>5단계마다 특별 상자 | Chests {0} / {1} · Ready to claim: {2}<br>1 chest for each first-time stage clear<br>Special chest every 5 stages | 已領寶箱 {0} / {1} · 可領寶箱 {2}個<br>每個關卡首次通關可得1個寶箱<br>每5關有特別寶箱 |
| 980 | 받을 상자가 없어요 | No chests to claim | 沒有可領取的寶箱 |
| 981 | 받을 수 있는 미션이 없어요 | No missions to claim | 沒有可領取的任務獎勵 |
| 982 | 받을 수 있는 보상 {0}개 | {0} rewards ready | 可領取獎勵 {0}個 |
| 983 | 상자 {0}개 받기 | Claim {0} Chests | 領取 {0} 個寶箱 |
| 984 | 수집 | Collection | 收集 |
| 985 | 오늘 활동 {0}점 상자 | Today's {0}-Point Activity Chest | 今日活躍 {0} 分寶箱 |
| 986 | 오늘 활동 점수 {0} / {1} | Today's Activity {0} / {1} | 今日活躍度 {0} / {1} |
| 987 | 이번 주 활동 {0}점 상자 | This Week's {0}-Point Activity Chest | 本週活躍度{0}分寶箱 |
| 988 | 이번 주 활동 점수 {0} / {1} | Weekly Activity {0} / {1} | 本週活躍度 {0} / {1} |
| 989 | 장비 상자 개봉권 | Gear Chest Ticket | 裝備寶箱開箱券 |
| 990 | 장비 상자 개봉권 {0}장 | Gear Chest Tickets x{0} | 裝備寶箱開箱券 {0} 張 |
| 991 | 주간·월간{0} | Weekly·Monthly{0} | 每週·每月{0} |
| 992 | 진행 중인 미션을 완료해 보세요 | Complete your active missions | 試著完成進行中的任務吧 |
| 993 | 출석 {0}일차 보상 | Check-in Day {0} Reward | 簽到第 {0} 天獎勵 |
| 994 | 활동 +20 | Activity +20 | 活躍 +20 |
| 995 | 활동 점수 | Activity Points | 活躍點數 |
| 996 | 랜덤 조각 | Random Shards | 隨機碎片 |
| 997 | 용의 둥지 | Dragon's Nest | 龍之巢 |

**화면: 선물함**

| # | 한국어 | English | 中文(繁體) |
|---|---|---|---|
| 998 | {0}개 받았어요 | Received {0} | 已獲得{0}個 |
| 999 | 남겨 둔 선물 {0}개: {1} | {0} gifts kept: {1} | 保留的禮物{0}個：{1} |
| 1000 | 선물 {0}개 받았어요 | Received {0} gifts | 領取了 {0} 個禮物 |
| 1001 | 루비 {0}개 획득 | Got {0} Rubies | 獲得紅寶石 {0} 個 |
| 1002 | {0}까지 · {1} | Until {0} · {1} | 至 {0} · {1} |
| 1003 | 기한 없음 | No Expiry | 無期限 |
| 1004 | 남겨 둔 선물 {0}개 | {0} gifts left | 剩餘禮物 {0} 個 |
| 1005 | 남겨 둔 선물 {0}개<br>{1}{2} | {0} gifts left<br>{1}{2} | 剩餘禮物{0}個<br>{1}{2} |
| 1006 | 남겨 둔 선물 {0}개 {1}{2} | {0} gifts left {1}{2} | 剩餘禮物{0}個 {1}{2} |
| 1007 | 룰렛 누적 {0}회 보상 | Roulette {0}-spin reward | 輪盤累積 {0} 次獎勵 |
| 1008 | 영웅 드래곤 정수: {0} 이미 있어서 조각 +{1} | Epic Dragon Essence: already own {0}, Shards +{1} | 史詩巨龍精華：已擁有{0}，碎片 +{1} |
| 1009 | 영웅 드래곤 정수: {0} 해금! | Epic Dragon Essence: {0} unlocked! | 史詩巨龍精華：{0} 解鎖！ |
| 1010 | 이미 있어서 조각 +{0} | Already owned → Shards +{0} | 已擁有，碎片 +{0} |
| 1011 | 받은 내역 | History | 領取紀錄 |
| 1012 | 받을 선물 | Gifts | 待領取禮物 |
| 1013 | 받을 선물이 없어요 | No gifts to claim | 沒有可領取的禮物 |
| 1014 | 받을 수 있는 선물이 없어요 | No gifts available to claim | 沒有可領取的禮物 |
| 1015 | 아직 받은 선물이 없어요 | No gifts received yet | 還沒有收到禮物 |
| 1016 | 영웅 드래곤 정수 | Epic Dragon Essence | 史詩巨龍精華 |
| 1017 | 최근 {0}건까지 보관 | Keeps the last {0} | 最多保留最近 {0} 筆 |
| 1018 | 행동력은 {0}을 초과할 수 없어요 | Energy can't go over {0} | 體力不能超過{0} |
| 1019 | 행동력은 {0}을 초과할 수 없어요 — 사용 후 받을 수 있어요 | Energy can't exceed {0} — claim after using some | 體力不能超過{0} — 用掉一些後再領取 |
| 1020 | {0}일 남음 | {0}d left | 剩餘{0}天 |
| 1021 | 실바 드래곤 | Silva Dragon | 森靈龍 |

**화면: 이벤트**

| # | 한국어 | English | 中文(繁體) |
|---|---|---|---|
| 1022 | 눈 덮인 마을 어드벤트 | Snowy Village Advent | 雪村聖誕倒數日曆 |
| 1023 | 칸 크기와 확률은 다를 수 있어요 | Slot size may differ from odds | 格子大小與機率可能不同 |
| 1024 | 정수: 드래곤이 없으면 해금, 있으면 조각 {0}개 | Essence: unlocks the dragon, or {0} shards if owned | 精華：未擁有該巨龍則解鎖，已擁有則換成 {0} 個碎片 |
| 1025 | {0}초 넘게 싸운 전투 {1}판마다 1번 | 1 spin per {1} battles longer than {0}s | 每進行{1}場超過{0}秒的戰鬥可轉1次 |
| 1026 | 포기한 판은 세지 않아요 | Abandoned battles do not count | 放棄的場次不計入 |
| 1027 | 누적 보상은 선물함으로 들어가요 | Milestone rewards go to your mailbox | 累計獎勵會送到禮物箱 |
| 1028 | 소환 천장과는 따로 세요 | Counted separately from summon pity | 與召喚保底分開計算 |
| 1029 | 다음 기회까지 {0}판 | {0} more battles to the next spin | 距離下次機會還有 {0} 場 |
| 1030 | {0}월 {1}일까지 | Until {0}/{1} | 至 {0}/{1} |
| 1031 | 모두 열면 루비 5,650<br>그날 와야 그날 창문이 열려요 | Open them all for 5,650 Rubies<br>Each window opens only on its own day | 全部打開可得紅寶石 5,650<br>每扇窗只在當天登入時開啟 |
| 1032 | 12/10(목) ~ 12/31(목) 22일 · 매일 루비 100~500<br>7일 보상 100·150·200·250·300·350·500 반복 · 22일 개근 루비 5,650<br>매일 접속해서 그날 보상을 받아 주세요<br>지난 일차 보상은 받을 수 없어요 | Dec 10 (Thu) – Dec 31 (Thu), 22 days · 100–500 Rubies daily<br>7-day rewards 100·150·200·250·300·350·500, repeating · 5,650 Rubies for all 22 days<br>Log in each day to claim that day's reward<br>Missed days can't be claimed | 12/10（四） ~ 12/31（四） 共22天 · 每天紅寶石100~500<br>7天獎勵100·150·200·250·300·350·500循環 · 全勤22天紅寶石5,650<br>請每天登入領取當天獎勵<br>無法領取過去日期的獎勵 |
| 1033 | + 영웅 정수 | + Epic Essence | + 史詩精華 |
| 1034 | 룰렛 누적 보상 | Roulette Milestone Rewards | 輪盤累計獎勵 |
| 1035 | 기회가 없어요 | No Spins | 次數已用完 |
| 1036 | 누적 {0}회 보상이 선물함에 도착했어요 | Your {0}-spin reward is in the Mailbox | 累計{0}次獎勵已送達禮物箱 |
| 1037 | 대박 당첨! | JACKPOT! | 大獎！ |
| 1038 | 행운 당첨! | Lucky Win! | 幸運中獎！ |
| 1039 | 드래곤의 겨울 축제 | Dragon Winter Festival | 巨龍之冬日祭典 |
| 1040 | 루비 30 | 30 Rubies | 紅寶石 30 |
| 1041 | 룰렛 돌리기 | Spin Roulette | 轉動輪盤 |
| 1042 | 룰렛 확률 | Roulette Odds | 輪盤機率 |
| 1043 | 송이 |  blooms | 朵 |
| 1044 | 오늘 출석 완료 | Checked in today | 今日已簽到 |
| 1045 | 이벤트가 끝났습니다. 받은 보상은 그대로 남아 있어요. | The event has ended. Rewards you received are kept. | 活動已結束，已領取的獎勵會保留。 |
| 1046 | 출석하고 {0} 받기 | Check in for {0} | 簽到領取 {0} |
| 1047 | 크리스마스 출석 | Christmas Check-in | 聖誕節簽到 |
| 1048 | 행운 룰렛 | Lucky Roulette | 幸運輪盤 |
| 1049 | 크리스마스 출석은 | Christmas Check-in | 聖誕簽到 |
| 1050 | {0}(목)부터 시작해요 | starts {0} (Thu) | {0}（四）開始 |
| 1051 | 크리스마스 출석은<br>{0}(목)부터 시작해요 | Christmas Check-in<br>starts {0} (Thu) | 聖誕節簽到<br>將於{0}（四）開始 |
| 1052 | 크리스마스 출석이 끝났어요 | Christmas Check-in has ended | 聖誕簽到已結束 |
| 1053 | 행운 룰렛(출시 ~ 12/31): 전투 5판마다 1회 | Lucky Roulette (launch ~ 12/31): 1 spin every 5 battles | 幸運輪盤（上線 ~ 12/31）：每 5 場戰鬥 1 次 |
| 1054 | 크리스마스 출석(12/10~12/31): 매일 루비 100~500 | Christmas Check-in (12/10~12/31): 100~500 Rubies daily | 聖誕簽到（12/10~12/31）：每天紅寶石100~500 |
| 1055 | 받은 보상 | Rewards | 獲得獎勵 |
| 1056 | 행운 룰렛(출시 ~ 12/31): 전투 5판마다 1회<br>크리스마스 출석(12/10~12/31): 매일 루비 100~500 | Lucky Roulette (launch ~ 12/31): 1 spin every 5 battles<br>Christmas Check-in (12/10~12/31): 100~500 Rubies daily | 幸運輪盤（上線 ~ 12/31）：每 5 場戰鬥 1 次<br>聖誕節簽到（12/10~12/31）：每天紅寶石 100~500 |

**화면: 패스**

| # | 한국어 | English | 中文(繁體) |
|---|---|---|---|
| 1057 | 시즌 없음 · 한 번 사면 계속 · 30레벨까지 | No season · Buy once, keep forever · Up to Lv.30 | 不分賽季 · 買一次永久有效 · 最高 Lv.30 |
| 1058 | {0} 패스가 열렸어요 | {0} Pass unlocked | {0} 通行證已開啟 |
| 1059 | 시즌 종료까지 {0}일 {1}시간 | Season ends in {0}d {1}h | 距賽季結束還有{0}天{1}小時 |
| 1060 | 다음 보상까지 | Next reward | 距離下個獎勵 |
| 1061 | 다음 보상까지<br>{0}P | Next reward<br>{0}P | 距離下個獎勵<br>{0}P |
| 1062 | 다음 보상까지 {0}P | Next reward {0}P | 距離下個獎勵 {0}P |
| 1063 | 모두 달성! | All Complete! | 全部達成！ |
| 1064 | 무료 패스 | Free Pass | 免費通行證 |
| 1065 | 받을 보상 없음 | No Rewards | 無可領取獎勵 |
| 1066 | 받을 보상이 없어요 | No rewards to claim | 沒有可領取的獎勵 |
| 1067 | 받음 ✔ | Claimed ✔ | 已領取 ✔ |
| 1068 | 패스 Lv.{0} 보상 | Pass Lv.{0} Reward | 通行證 Lv.{0} 獎勵 |
| 1069 | 패스 Lv.{0}에 열려요 | Unlocks at Pass Lv.{0} | 通行證 Lv.{0} 開放 |
| 1070 | 패스 보상 | Pass Rewards | 通行證獎勵 |
| 1071 | 프리미엄 | Premium | 高級 |
| 1072 | 프리미엄 패스 | Premium Pass | 高級通行證 |
| 1073 | 현재 Lv. {0} / {1} | Current Lv. {0} / {1} | 目前 Lv. {0} / {1} |
| 1074 | 계정 레벨을 올리면 루비가 쏟아져요! | Level up your account and rubies pour in! | 提升帳號等級，紅寶石大放送！ |
| 1075 | 루비 패스 전용 보상 총 {0}루비 | Ruby Pass rewards: {0} rubies in total | 紅寶石通行證專屬獎勵 共{0}紅寶石 |
| 1076 | 시즌 없음 | No season | 無賽季 |
| 1077 | 한 번 사면 계속 | Buy once, keep forever | 買一次永久有效 |
| 1078 | 30레벨까지 | Up to Lv.30 | 直到 Lv.30 |
| 1079 | 전투하면<br>경험치가 올라요 | Battle to<br>gain XP | 戰鬥就能<br>提升經驗值 |
| 1080 | 루비 패스는 계정당 한 번 살 수 있어요 | The Ruby Pass can be bought once per account | 紅寶石通行證每個帳號限購一次 |
| 1081 | 루비 패스가 열렸어요 | Ruby Pass unlocked! | 紅寶石通行證已開啟！ |
| 1082 | 루비 패스 Lv.{0} | Ruby Pass Lv.{0} | 紅寶石通行證 Lv.{0} |
| 1083 | 루비 패스 보상 | Ruby Pass Rewards | 紅寶石通行證獎勵 |
| 1084 | 루비 패스는 계정당 한 번 살 수 있어요<br>{0} | The Ruby Pass can be bought once per account<br>{0} | 紅寶石通行證每個帳號限購一次<br>{0} |
| 1085 | 신규 패스 | New Pass | 新巨龍通行證 |

### 파트 6/15

**화면: 패스**

| # | 한국어 | English | 中文(繁體) |
|---|---|---|---|
| 1086 | 20레벨까지 하면 {0} 무료 해금 | Reach Lv.20 to unlock {0} for free | 達到20級即可免費解鎖{0} |
| 1087 | 남은 기간 {0}일 · 신규 드래곤으로 싸우면 포인트 +50% | {0}d left · +50% points when fighting with a new dragon | 剩餘 {0}天 · 使用新巨龍戰鬥時點數 +50% |
| 1088 | 기간이 끝났어요 | This pass has ended | 期間已結束 |
| 1089 | 패스 레벨 {0} / {1} | Pass Level {0} / {1} | 通行證等級 {0} / {1} |
| 1090 | 전투하면<br>포인트가 올라요 | Battle to<br>earn points | 戰鬥就能<br>累積點數 |
| 1091 | 신규 패스·바하무트 패스는 계정당 한 번, 패스 기간에만 살 수 있어요. 랜덤 보상은 없어요.<br>{0} | The New Pass and Bahamut Pass can each be bought once per account, only during the pass period. No random rewards.<br>{0} | 新巨龍通行證、巴哈姆特通行證每個帳號限購一次，僅限通行證期間購買。沒有隨機獎勵。<br>{0} |
| 1092 | 기간 안에 레벨을 올려 무료 보상을 받으세요. 기간이 끝나면 받지 않은 보상은 사라져요. | Level up during the pass period to claim free rewards. Unclaimed rewards disappear when it ends. | 在期間內提升等級領取免費獎勵。期間結束後，未領取的獎勵將會消失。 |
| 1093 | 고른 영웅: {0} (변경 불가) | Chosen hero: {0} (can't be changed) | 已選擇的史詩巨龍：{0}（無法變更） |
| 1094 | 신규 패스로 해금할 영웅을 골라요 | Choose the hero to unlock with the New Pass | 選擇要用新巨龍通行證解鎖的史詩巨龍 |
| 1095 | 필살기 보기 | View Ultimate | 查看必殺技 |
| 1096 | 이미 고른 영웅은 바꿀 수 없어요 | Your chosen hero can't be changed | 已選擇的史詩巨龍無法更換 |
| 1097 | {0} 선택 완료 — 이제 바꿀 수 없어요 | {0} chosen — this can't be changed now | 已選擇{0} — 現在無法更換 |
| 1098 | 위에서 해금할 영웅을 먼저 골라 주세요 | Choose a hero to unlock above first | 請先在上方選擇要解鎖的史詩巨龍 |
| 1099 | 패스 레벨 {0}에 열려요 | Unlocks at Pass Level {0} | 通行證等級{0}解鎖 |
| 1100 | 패스 기간이 끝났어요 | The pass period has ended | 通行證期間已結束 |
| 1101 | 고른 영웅 조각 | Chosen Hero Shards | 自選史詩碎片 |
| 1102 | 신규 패스 ✔ | New Pass ✔ | 新巨龍通行證 ✔ |
| 1103 | 바하무트 ✔ | Bahamut ✔ | 巴哈姆特 ✔ |
| 1104 | 전설 확정 해금 | Guaranteed Legendary | 保證解鎖傳說巨龍 |
| 1105 | {0}% 가치 · 전설 확정 해금 | {0}% Value · Guaranteed Legendary | {0}% 價值 · 保證解鎖傳說巨龍 |
| 1106 | 신규 패스<br>{0} | New Pass<br>{0} | 新巨龍通行證<br>{0} |
| 1107 | 신규 드래곤 패스 Lv.{0} | New Dragon Pass Lv.{0} | 新巨龍通行證 Lv.{0} |
| 1108 | 신규 드래곤 패스 보상 | New Dragon Pass Rewards | 新巨龍通行證獎勵 |
| 1109 | 먼저 해금할 영웅을 골라 주세요 | Choose a hero to unlock first | 請先選擇要解鎖的史詩巨龍 |
| 1110 | 바하무트가 합류했어요! | Bahamut has joined you! | 巴哈姆特加入了！ |
| 1111 | 신규 패스가 열렸어요 | New Pass unlocked | 新巨龍通行證已開啟 |
| 1112 | 시즌마다 레벨을 올려 무료 패스 보상을 받으세요 | Level up each season to claim free pass rewards | 每個賽季提升等級，領取免費通行證獎勵 |
| 1113 | 계정 레벨을 올려 무료 루비 보상을 받으세요 | Raise your account level to claim free ruby rewards | 提升帳號等級，領取免費紅寶石獎勵 |
| 1114 | 토스 앱을 최신 버전으로 업데이트하면 유료 패스를 살 수 있어요 | Update the Toss app to the latest version to buy premium passes | 將 Toss App 更新至最新版本即可購買付費通行證 |
| 1115 | 토스 앱을 최신 버전으로 업데이트하면 루비 패스를 살 수 있어요 | Update the Toss app to the latest version to buy the Ruby Pass | 將 Toss App 更新至最新版本即可購買紅寶石通行證 |

**화면: 스킨**

| # | 한국어 | English | 中文(繁體) |
|---|---|---|---|
| 1116 | 열쇠 {0}개, 받지 못한 칸은 초기화 때 사라져요 | {0} keys. Unclaimed slots vanish at reset | 鑰匙 {0} 把，未領取的格子會在重置時消失 |
| 1117 | 다음 1번 확률, 지금 판 기준 | Odds of the next spin on this board | 下1次抽獎機率，以目前盤面為準 |
| 1118 | 열쇠 1개로 1번 돌려요 | 1 key gives 1 spin | 1 把鑰匙轉 1 次 |
| 1119 | 뽑힌 칸은 다시 나오지 않고, 남은 칸끼리 확률을 다시 나눠요 | A won slot never repeats; odds are re-split among the rest | 抽中的格子不會再出現，機率由剩餘格子重新分配 |
| 1120 | 열쇠 9개면 이 판의 9칸을 모두 받아요 | 9 keys win all 9 slots | 用9把鑰匙即可獲得本盤全部9格 |
| 1121 | 매주 월요일 0시 한국 시간에 새 판이 와요 | A new board arrives every Monday 00:00 KST | 每週一韓國時間0點更新新盤面 |
| 1122 | 남은 열쇠는 그대로, 받지 못한 칸은 사라져요 | Keys stay; unclaimed slots vanish | 剩下的鑰匙會保留，未領取的格子會消失 |
| 1123 | 가진 스킨이 판에 오면 그 칸은 루비 {0}개로 바뀌어요 | A skin you own becomes {0} rubies | 已擁有的外觀出現時，該格會換成 {0} 個紅寶石 |
| 1124 | 영웅 정수는 영웅 드래곤 중 하나가 같은 확률로 나와요 | Epic essence picks one epic dragon at equal odds | 史詩精華會從史詩巨龍中等機率抽出一種 |
| 1125 | 그 드래곤이 없으면 해금, 있으면 조각이에요 | Unlocks it, or gives shards if owned | 未擁有該巨龍則解鎖，已擁有則獲得碎片 |
| 1126 | 추첨과 열쇠 수는 서버가 정해서 앱 저장을 되돌려도 같아요 | Draws and keys are kept on the server | 抽選結果與鑰匙數量由伺服器決定，回復 App 存檔也不會改變 |
| 1127 | 스킨은 꾸미기 전용이에요. 능력치는 없어요 | Skins are cosmetic only, with no stats | 外觀僅供裝飾，不提供能力值 |
| 1128 | 1회 뽑기 | Spin x1 | 轉1次 |
| 1129 | [개발용] 열쇠 +1 | [Dev] Key +1 | [開發用] 鑰匙 +1 |
| 1130 | {0} ({1} × {2}칸) | {0} ({1} × {2} slots) | {0}（{1} × {2}格） |
| 1131 | 스킨 열쇠 | Skin Key | 外觀鑰匙 |
| 1132 | 열쇠가 없어요. 열쇠를 사면 돌릴 수 있어요 | No keys. Buy a key to spin | 沒有鑰匙。購買鑰匙即可轉動 |
| 1133 | 다음 주 새 판 | New Board Next Week | 下週新一輪 |
| 1134 | 대표 망토 | Featured Cape | 主打披風 |
| 1135 | 루비 {0}(보유 스킨) | {0} Rubies (owned skin) | 紅寶石 {0}（已擁有外觀） |
| 1136 | 루비(보유 스킨) | Rubies (Owned Skin) | 紅寶石（已擁有外觀） |
| 1137 | 룰렛 보상 | Roulette Reward | 輪盤獎勵 |
| 1138 | 룰렛 서버 상태 확인 실패 | Couldn't check roulette server status | 輪盤伺服器狀態確認失敗 |
| 1139 | 룰렛 지급 확인 알림 실패(다음에 다시) | Roulette delivery confirmation failed (will retry) | 輪盤發放確認通知失敗（下次再試） |
| 1140 | 룰렛 추첨 실패 | Roulette draw failed | 輪盤抽獎失敗 |
| 1141 | 보유 → 루비 | Owned → Rubies | 擁有 → 紅寶石 |
| 1142 | 서버에 연결하지 못했어요 — 열쇠는 쓰지 않았어요 | Couldn't reach the server — no Key was used | 無法連線至伺服器 — 鑰匙未被消耗 |
| 1143 | 스킨 룰렛 확률 | Skin Roulette Odds | 外觀輪盤機率 |
| 1144 | 스킨 열쇠 {0} | Skin Key {0} | 外觀鑰匙 {0} |
| 1145 | 스킨 획득! | Skin Acquired! | 獲得外觀！ |
| 1146 | 열쇠 1개 | 1 Key | 鑰匙1把 |
| 1147 | 이번 판을 다 받았어요 | All Claimed This Board | 本輪已全部領取 |
| 1148 | 이번 판은 모두 받았어요 | You've claimed everything on this board | 本輪已全部領取 |
| 1149 | 장비 개봉권 | Gear Chest Ticket | 裝備開箱券 |
| 1150 | 장비 개봉권 {0} | Gear Ticket {0} | 裝備開箱券 {0} |
| 1151 | 지급 확인 알림 실패(다음에 다시) | Delivery confirmation failed (will retry) | 發放確認通知失敗（下次再試） |
| 1152 | 지난 룰렛 보상을 받았어요 | Received last roulette's rewards | 已領取上次輪盤的獎勵 |
| 1153 | 새 판까지 {0} | New board in {0} | 距離新一輪 {0} |
| 1154 | 영웅 랜덤 정수 | Random Epic Essence | 隨機史詩精華 |

**화면: 던전**

| # | 한국어 | English | 中文(繁體) |
|---|---|---|---|
| 1155 | 레벨업 던전 | Level-Up Dungeon | 升級地下城 |
| 1156 | 용의 하늘길 | Dragon Skyway | 龍之天路 |
| 1157 | 룬 던전 | Rune Dungeon | 符文地下城 |
| 1158 | 매일 자정·매주 월요일 0시(한국 시간) 초기화<br>다음 초기화까지 {0} · 주간 {1} | Resets daily at midnight and Mondays 00:00 (KST)<br>Next reset in {0} · Weekly {1} | 每天午夜·每週一0點（韓國時間）重置<br>距離下次重置 {0} · 每週 {1} |
| 1159 | {0}/{1}단계 열림{2} | Tiers open: {0}/{1}{2} | 已開放階段 {0}/{1}{2} |
| 1160 | 새로 열림 | NEW | NEW |
| 1161 | 오늘 횟수를 모두 썼어요 | No runs left today | 今日次數已用完 |
| 1162 | 이번 주 횟수를 모두 썼어요 | No runs left this week | 本週次數已用完 |
| 1163 | 들어갈 수 없어요 | You can't enter right now | 現在無法進入 |
| 1164 | 대장간 담금질 연습 | Forge Tempering Practice | 鐵匠鋪淬火練習 |
| 1165 | 초록 칸 위치가 두드릴 때마다 바뀌어요 | The green zone moves after every strike | 每次敲擊後，綠色區域的位置都會改變 |
| 1166 | 초록 칸은 가운데에 있어요 | The green zone stays in the middle | 綠色區塊在正中間 |
| 1167 | 연습 판은 보상이 없어요 | Practice runs give no rewards | 練習場沒有獎勵 |
| 1168 | {0} 1개 확정 · 영웅 {1}% · 전설 {2}%<br>C 등급·실패면 일반 1개 | 1 guaranteed {0} · Epic {1}% · Legendary {2}%<br>Rank C or fail: 1 Common | {0} 1個確定 · 史詩{1}% · 傳說{2}%<br>C評價或失敗時為普通1個 |
| 1169 | 연습 시작 | Start Practice | 開始練習 |
| 1170 | {0}이 숨어 있어요!<br>덮개를 섞는 걸 잘 보고 룬이 든 덮개를 눌러요<br>맞히면 조각 +{1} · 틀리면 끝(맞힌 만큼 받아요)<br>{2}라운드 · 갈수록 빨라져요 | {0} is hidden!<br>Watch the cups shuffle, then tap the one hiding the rune<br>Correct: +{1} shards · Wrong: run ends (keep what you found)<br>{2} rounds · Gets faster each round | {0}藏起來了！<br>仔細看蓋子如何調換位置，點選藏有符文的蓋子<br>猜中碎片 +{1} · 猜錯就結束（保留已獲得的）<br>共{2}回合 · 越來越快 |
| 1171 | 이번 판의 룬: {0} | This run's rune: {0} | 本場符文：{0} |
| 1172 | {0}/{1}라운드 · 맞힘 {2} · 조각 +{3} | Round {0}/{1} · Found {2} · Shards +{3} | 第 {0}/{1} 回合 · 找到 {2} · 碎片 +{3} |
| 1173 | {0}을 넣어요 | Hiding {0} | 放入{0} |
| 1174 | 잘 보세요! | Watch closely! | 看仔細！ |
| 1175 | 룬이 든 덮개를 눌러요 | Tap the cup with the rune | 點擊藏有符文的蓋子 |
| 1176 | 맞혔어요! 조각 +{0} | Found it! Shards +{0} | 猜中了！碎片 +{0} |
| 1177 | 꽝! 여기 있었어요 | Miss! It was here | 沒中！在這裡 |
| 1178 | {0}번 맞혔어요 ({1}번 중) | Found {0} times (out of {1}) | 找到了{0}次（共{1}次） |
| 1179 | 화면 왼쪽·오른쪽을 눌러 길을 바꿔요<br>카드 구슬을 줍고 바위와 번개를 피하세요<br>{0}초 · 하트 {1}개 · 구슬 {2}개 이상이면 S | Tap left or right to switch lanes<br>Grab card orbs, dodge rocks and lightning<br>{0}s · {1} hearts · {2}+ orbs for S | 點擊畫面左側或右側切換路線<br>撿起卡片寶珠，閃避岩石與閃電<br>{0}秒 · 愛心{1}顆 · 寶珠{2}顆以上為S |
| 1180 | 화면을 누르면 바로 시작 | Tap to start now | 點擊畫面立即開始 |
| 1181 | 연습 판이에요 | This is a practice run | 這是練習局 |
| 1182 | 포기하면 이번 판은 실패로 끝나요<br>(행동력·횟수는 돌아오지 않아요) | Giving up ends this run as a fail<br>(Energy and runs are not refunded) | 放棄的話，這一局會以失敗結束<br>（體力與次數不會返還） |
| 1183 | 포기했어요 | You gave up | 你放棄了 |
| 1184 | 연습 끝! | Practice over! | 練習結束！ |
| 1185 | 연습 판은 보상이 없어요<br>이제 행동력으로 도전해 보세요! | Practice runs give no rewards<br>Now try it for real with Energy! | 練習局沒有獎勵<br>現在用體力正式挑戰吧！ |
| 1186 | 이미 정산된 판이에요 | This run was already settled | 這一局已經結算過了 |
| 1187 | 카드 구슬 {0}개{1} | Card orbs: {0}{1} | 卡片寶珠 {0} 顆{1} |
| 1188 |  · 하트를 모두 잃어 한 등급 아래 |  · Lost all hearts: one rank lower |  · 失去所有愛心，降低一個等級 |
| 1189 | {0} Lv.40 — 골드 +{1} | {0} Lv.40 — Gold +{1} | {0} Lv.40 — 金幣 +{1} |
| 1190 | {0} — 골드 +{1} | {0} — Gold +{1} | {0} — 金幣 +{1} |
| 1191 | 업적 「{0}」 루비 +{1} | Achievement "{0}" Rubies +{1} | 成就「{0}」紅寶石 +{1} |
| 1192 | 출격: {0} | Deployed: {0} | 出擊：{0} |
| 1193 | 연습 · 무료 1회 | Practice · 1 free | 練習 · 免費 1 次 |

**화면: 공통 화면 부품**

| # | 한국어 | English | 中文(繁體) |
|---|---|---|---|
| 1194 | 경험치 획득 | XP Gain | 經驗值獲得 |
| 1195 | 공격 간격 | Attack Interval | 攻擊間隔 |
| 1196 | 그림자 늑대 | Shadow Wolf | 暗影狼 |
| 1197 | 독액탄 | Venom Bolt | 毒液彈 |
| 1198 | 둔화 세기 | Slow Strength | 緩速強度 |
| 1199 | 물탄 | Water Bolt | 水彈 |
| 1200 | 바위탄 | Boulder Shot | 岩石彈 |
| 1201 | 반사 광탄 | Ricochet Light Bolt | 反射輝光彈 |
| 1202 | 번개탄 | Lightning Bolt | 閃電彈 |
| 1203 | 분광 빛살 | Prism Ray | 分光射線 |
| 1204 | 빛탄 | Light Bolt | 光彈 |
| 1205 | 스킨 룰렛 열쇠 | Skin Roulette Key | 外觀輪盤鑰匙 |
| 1206 | 시곗바늘 화살 | Clock-Hand Arrow | 時針之箭 |
| 1207 | 암흑탄 | Dark Bolt | 黑暗彈 |
| 1208 | 어려움 {0}단계 최초 클리어{1} | Hard Stage {0} First Clear{1} | 困難 第{0}關 首次通關{1} |
| 1209 | 얼음의 심장 | Heart of Ice | 冰之心 |
| 1210 | 얼음탄 | Ice Bolt | 冰彈 |
| 1211 | 용의 눈 | Dragon's Eye | 龍之眼 |
| 1212 | 월광송곳니 | Moonfang | 月光獠牙 |
| 1213 | 이동속도 | Move Speed | 移動速度 |
| 1214 | 중력 구슬 | Gravity Orb | 重力珠 |
| 1215 | 진홍 낫 | Crimson Scythe | 深紅鐮刀 |
| 1216 | 철갑 멧돼지 | Ironclad Boar | 鐵甲野豬 |
| 1217 | 철갑어미 | Ironclad Matriarch | 鐵甲之母 |
| 1218 | 플랫폼 초기화 일부 실패 | Some platform setup failed | 部分平台初始化失敗 |
| 1219 | 행동력 충전 선물 | Energy Refill Gift | 體力補充禮物 |
| 1220 | 혈기 | Bloodlust | 血氣 |
| 1221 | 회색갈기 우두머리 | Greymane Alpha | 灰鬃頭目 |
| 1222 | 흡수 강화 | Pickup Boost | 拾取強化 |
| 1223 | 매우 어려움 {0}단계 최초 클리어{1} | Nightmare Stage {0} First Clear{1} | 噩夢 第{0}關 首次通關{1} |
| 1224 | 나뭇가지 탄 | Branch Shot | 樹枝彈 |
| 1225 | 수정 창 | Crystal Lance | 水晶長槍 |
| 1226 | 석화 | Petrify | 石化 |
| 1227 | 제어 | Control | 控制 |
| 1228 | 석화 {0} | Petrify {0} | 石化 {0} |
| 1229 | 곡사 포병 | Mortar Gunner | 曲射砲兵 |
| 1230 | 태엽 병정 | Wind-up Soldier | 發條士兵 |
| 1231 | 사슬 망령 | Chain Wraith | 鎖鏈亡靈 |
| 1232 | 토스 앱을 최신 버전으로 업데이트하면 살 수 있어요 | Update the Toss app to the latest version to buy this | 將 Toss App 更新至最新版本即可購買 |
| 1233 | 다시 연결하고 있어요 | Reconnecting | 正在重新連線 |
| 1234 | 다시 연결하기 | Reconnect | 重新連線 |
| 1235 | 연결이 안 됐어요 | Couldn't connect | 無法連線 |

**화면: 계정·저장·결제 안내**

| # | 한국어 | English | 中文(繁體) |
|---|---|---|---|
| 1236 | 오늘 무료 횟수를 모두 썼어요 | You've used all free claims today | 今日免費次數已用完 |
| 1237 | 클라우드 저장됨 | Cloud saved | 已儲存至雲端 |
| 1238 | {0}분 전 | {0} min ago | {0}分鐘前 |
| 1239 |  특별 보상 |  Bonus Reward |  特別獎勵 |
| 1240 | Apple 계정 전환 실패 | Apple account switch failed | Apple 帳號切換失敗 |
| 1241 | Apple 연결 실패 | Apple link failed | Apple 連結失敗 |
| 1242 | {0} Lv.40 — 카드 대신 | {0} Lv.40 — instead of Cards | {0} Lv.40 — 以此取代卡片 |
| 1243 | 기간이 지난 선물이에요 | This gift has expired | 這個禮物已過期 |
| 1244 | 누적 {0}회 보상: {1} + {2} 정수 | {0}-spin reward: {1} + {2} Essence | 累計{0}次獎勵：{1} + {2}精華 |
| 1245 | 누적 {0}회 보상: {1} | {0}-spin reward: {1} | 累計{0}次獎勵：{1} |
| 1246 | 영웅 드래곤 하나, 없으면 해금 있으면 조각 | One Epic dragon, unlocks if new, Shards if owned | 史詩巨龍1隻，未擁有則解鎖，已擁有則獲得碎片 |
| 1247 | 대지의 의지 | Will of the Earth | 大地意志 |
| 1248 | 드래곤 3종 보유 | Own 3 dragons | 擁有3種巨龍 |
| 1249 | 마력 증폭 | Arcane Amplify | 魔力增幅 |
| 1250 | 미지급 확인 실패(다음 실행 때 다시) | Pending delivery check failed (will retry next launch) | 未發放項目確認失敗（下次啟動時再試） |
| 1251 | 반복 클리어 | Repeat Clear | 重複通關 |
| 1252 | 선물을 찾을 수 없어요 | Gift not found | 找不到禮物 |
| 1253 | 선택 반영 실패 | Couldn't apply choice | 無法套用選擇結果 |
| 1254 | 스킬 피해 | Skill Damage | 技能傷害 |
| 1255 | 오프라인 · 연결되면 저장해요 | Offline · Will save when connected | 離線中 · 連線後會儲存 |
| 1256 | 이 기기에만 저장 중 | Saving on this device only | 僅儲存在此裝置 |
| 1257 | 이미 가지고 있어요 | Already owned | 已經擁有了 |
| 1258 | 이미 받은 선물이에요 | Gift already claimed | 這份禮物已經領過了 |

### 파트 7/15

**화면: 계정·저장·결제 안내**

| # | 한국어 | English | 中文(繁體) |
|---|---|---|---|
| 1259 | 이번 기간에 살 수 있는 횟수를 모두 샀어요 | You've reached the purchase limit for this period | 本期可購買次數已達上限 |
| 1260 | 저장 기록을 골라 주세요 | Choose a save | 請選擇存檔紀錄 |
| 1261 | 클라우드 연결 실패 | Cloud connection failed | 雲端連線失敗 |
| 1262 | 클라우드 연결 중… | Connecting to cloud… | 正在連線雲端… |
| 1263 | 클라우드 저장 대기 중 | Cloud save pending | 等待雲端儲存中 |
| 1264 | 클라우드 저장 실패 | Cloud save failed | 雲端儲存失敗 |
| 1265 | 클라우드 저장 실패 · 이 기기에는 저장했어요 | Cloud save failed · Saved on this device | 雲端儲存失敗 · 已儲存在此裝置 |
| 1266 | 클라우드 저장 켜짐 | Cloud save on | 雲端儲存已開啟 |
| 1267 | 클라우드 저장됨 · {0} | Cloud saved · {0} | 已儲存至雲端 · {0} |
| 1268 | 특별 보상 | Bonus Reward | 特別獎勵 |
| 1269 | {0} 클리어 축하 선물 | {0} clear gift | {0} 通關祝賀禮物 |
| 1270 | 룬 상자 10회권 → 선물함 | 10 Rune Chest Tickets → Mailbox | 符文寶箱10次券 → 禮物箱 |
| 1271 | 판매 기간이 아니에요 | Not available right now | 目前不在販售期間 |
| 1272 | 그림자 사슬 | Shadow Tether | 暗影鎖鏈 |
| 1273 | 석화의 눈길 | Petrifying Gaze | 石化凝視 |
| 1274 | 용의 이빨 | Dragon Fang | 龍之牙 |
| 1275 | 떠도는 회오리 | Roaming Cyclone | 遊蕩旋風 |
| 1276 | 도탄 구슬 | Ricochet Orb | 彈射珠 |
| 1277 | 새끼 용 | Wyrmling | 幼龍 |
| 1278 | 대지 균열 | Fault Line | 大地裂痕 |
| 1279 | 역류 파동 | Reverse Wave | 逆流波動 |
| 1280 | 역린 | Reverse Scale | 逆鱗 |
| 1281 | 무한 반사 | Endless Ricochet | 無限反射 |
| 1282 | 폭풍 군단 | Storm Legion | 風暴軍團 |
| 1283 | 초당 피해 | DPS | 每秒傷害 |
| 1284 | 초당 피해 {0} | DPS {0} | 每秒傷害 {0} |
| 1285 | 새끼 | Wyrmlings | 幼龍 |
| 1286 | 처형 | Execute | 處決 |
| 1287 | 도탄 | Ricochet | 彈射 |
| 1288 | 반지름 {0}, 초당 {1} | Radius {0}, {1}/s | 半徑 {0}，每秒 {1} |
| 1289 | 새끼 {0}마리 | {0} wyrmlings | 幼龍 {0}隻 |
| 1290 | 이 기능을 쓰려면 토스 앱을 최신 버전으로 업데이트해 주세요 | Please update the Toss app to the latest version to use this | 請將 Toss App 更新至最新版本以使用此功能 |
| 1291 | 추천 코드 보상 | Promo code reward | 推薦碼獎勵 |
| 1292 | 폭풍 해협 | Storm Strait | 風暴海峽 |
| 1293 | 신기루 사막 | Mirage Desert | 蜃景沙漠 |
| 1294 | 균열의 핵 | Rift Core | 裂隙之核 |
| 1295 | 쉬움 20단계를 깨면 열려요 | Clear Easy Stage 20 to unlock | 通關簡單第20關後解鎖 |
| 1296 | 어려움 20단계를 깨면 열려요 | Clear Hard Stage 20 to unlock | 通關困難第20關後解鎖 |
| 1297 | 매우 어려움 10단계를 깨면 열려요 | Clear Very Hard Stage 10 to unlock | 通關噩夢第10關後解鎖 |
| 1298 | 크리스마스 출석 보정 | Christmas Check-in Make-up | 聖誕節簽到補發 |
| 1299 | iOS 출시 전 지난 날 보상 ({0}일) | Rewards for days before the iOS launch ({0} days) | iOS上市前已過天數的獎勵（{0}天） |
| 1300 | 토스 다시 연결 실패 | Toss reconnect failed | Toss 重新連線失敗 |
| 1301 | 연결이 안 됐어요. 다시 연결하고 있어요 | Couldn't connect. Reconnecting now | 連線失敗，正在重新連線 |
| 1302 | 토스 로그인 보상 실패 | Toss login reward failed | Toss 登入獎勵領取失敗 |
| 1303 | 토스 로그인 창 실패·취소 | Toss login window failed or cancelled | Toss 登入視窗失敗·取消 |
| 1304 | 토스 로그인 첫 보상 | First Toss login reward | Toss 登入首次獎勵 |

**화면: 게임 데이터: 결제 상품**

| # | 한국어 | English | 中文(繁體) |
|---|---|---|---|
| 1305 | 드래곤 패스 로열 | Dragon Pass Royal | 巨龍通行證 皇家版 |
| 1306 | 드래곤 패스 프리미엄 | Dragon Pass Premium | 巨龍通行證 高級版 |
| 1307 | 스킨 룰렛 열쇠 두 번째 | Skin Roulette Key (2nd this week) | 外觀輪盤鑰匙 第二次購買 |

**화면: 게임 데이터: 경제·상품·미션·업적**

| # | 한국어 | English | 中文(繁體) |
|---|---|---|---|
| 1308 | 골드 +20 | Gold +20 | 金幣 +20 |
| 1309 | 30초 넘게 전투 1번 하기 | Fight 1 battle for 30s or more | 進行1場超過30秒的戰鬥 |
| 1310 | 룬 조각 15종 | Rune Shards, 15 kinds | 符文碎片 15種 |
| 1311 | 발톱 장식, 비늘 갑주, 목걸이, 반지 | Claw charms, scale armor, necklaces, rings | 爪飾、鱗甲、項鍊、戒指 |
| 1312 | 쉬움 21~30단계 천공 균열 지대 정복 | Conquer the Sky Rift, Easy stages 21~30 | 征服簡單第21~30關 天穹裂隙地帶 |
| 1313 | 쉬움 31~35단계 태엽 성채 정복 | Conquer the Clockwork Citadel, Easy stages 31~35 | 征服簡單第31~35關 發條城塞 |
| 1314 | 연구소, 드래곤, 룬, 장비 중 아무거나 1번 강화 | Upgrade once: Lab, Dragon, Rune or Gear | 強化研究所、巨龍、符文、裝備任一項 1 次 |
| 1315 | 정수, 조각, 스킬 카드 | Essence, Shards, Skill Cards | 精華、碎片、技能卡片 |
| 1316 | 레드 조각 | Red Shards | 赤紅碎片 |
| 1317 | 룬 성장 패키지 | Rune Growth Pack | 符文成長禮包 |
| 1318 | 마수 누적 1,000마리 처치 | Defeat 1,000 beasts in total | 累計擊敗1,000隻魔獸 |
| 1319 | 마수 누적 10,000마리 처치 | Defeat 10,000 beasts in total | 累計擊敗10,000隻魔獸 |
| 1320 | 몬스터 300마리 처치 | Defeat 300 monsters | 擊敗 300 隻怪物 |
| 1321 | 스테이지 10회 클리어 | Clear 10 stages | 通關關卡 10 次 |
| 1322 | 스테이지 1회 클리어 | Clear 1 stage | 通關關卡 1 次 |
| 1323 | 스테이지 클리어 | Stage Clear | 關卡通關 |
| 1324 | 엘리트 15마리 처치 | Defeat 15 Elites | 擊敗 15 隻精英 |
| 1325 | 엘리트 3마리 처치 | Defeat 3 Elites | 擊敗 3 隻精英 |
| 1326 | 엘리트 첫 처치 | First Elite Kill | 首次擊敗精英 |
| 1327 | 월간 소환 상자 | Monthly Summon Chest | 每月召喚寶箱 |
| 1328 | 월간 자원 상자 | Monthly Resource Chest | 每月資源寶箱 |
| 1329 | 일일 루비 꾸러미 | Daily Ruby Bundle | 每日紅寶石禮包 |
| 1330 | 일일 미션 20일 완료 | Complete Daily Missions on 20 days | 完成每日任務 20 天 |
| 1331 | 일일 소환 꾸러미 | Daily Summon Bundle | 每日召喚禮包 |
| 1332 | 장비 강화 패키지 | Gear Upgrade Pack | 裝備強化禮包 |
| 1333 | 전투 골드 | Battle Gold | 戰鬥金幣 |
| 1334 | 주간 성장 꾸러미 | Weekly Growth Bundle | 每週成長禮包 |
| 1335 | 주간 소환 꾸러미 | Weekly Summon Bundle | 每週召喚禮包 |
| 1336 | 첫 출격: 30초 이상 전투 | First Deploy: fight for 30s or more | 首次出擊：戰鬥30秒以上 |
| 1337 | 던전 10회 입장 | Enter dungeons 10 times | 進入地下城10次 |
| 1338 | 쉬움 36~40단계 봉인의 심연 정복 | Conquer the Sealed Abyss, Easy stages 36~40 | 征服簡單第36~40關 封印深淵 |
| 1339 | 쉬움 40단계 클리어 1부 완결 | Clear Easy stage 40, Part 1 complete | 通關簡單第40關 第1部完結 |

**화면: 게임 데이터: 공격 모양**

| # | 한국어 | English | 中文(繁體) |
|---|---|---|---|
| 1340 | 가시덩굴 길 | Thornvine Path | 荊棘藤之路 |
| 1341 | 검은 왕좌의 길 | Road to the Black Throne | 黑色王座之路 |
| 1342 | 고목의 심장 | Heart of the Elderwood | 古木之心 |
| 1343 | 그림자 성당 | Shadow Cathedral | 暗影聖堂 |
| 1344 | 눈보라 고원 | Blizzard Highlands | 暴雪高原 |
| 1345 | 망자의 거리 | Street of the Dead | 亡者街道 |
| 1346 | 버려진 사냥터 | Abandoned Hunting Grounds | 廢棄獵場 |
| 1347 | 별의 회랑 | Starlit Corridor | 星之迴廊 |
| 1348 | 봉인의 중심 | Heart of the Seal | 封印中心 |
| 1349 | 불멸의 성벽 | Undying Rampart | 不滅城牆 |
| 1350 | 불타는 관문 | Burning Gate | 燃燒關口 |
| 1351 | 붉은 병영 | Crimson Barracks | 血紅兵營 |
| 1352 | 수정 동굴 | Crystal Cavern | 水晶洞窟 |
| 1353 | 얼어붙은 계곡 | Frozen Valley | 冰封峽谷 |
| 1354 | 영원의 빙궁 | Eternal Ice Palace | 永恆冰宮 |
| 1355 | 용암 제련소 | Lava Smeltery | 熔岩冶煉場 |
| 1356 | 용의 제단 | Dragon Altar | 龍之祭壇 |
| 1357 | 저주받은 왕궁 | Cursed Palace | 被詛咒的王宮 |
| 1358 | 황금빛 폐허 | Golden Ruins | 金色廢墟 |

**화면: 게임 데이터: 기본 공격**

| # | 한국어 | English | 中文(繁體) |
|---|---|---|---|
| 1359 | 2발 동시 발사(각 75%), 서로 다른 적 우선 | 2 shots at once (75% each), prefers different enemies | 同時發射 2 發（各 75%），優先瞄準不同敵人 |
| 1360 | 3발 동시 발사(각 65%) | 3 shots at once (65% each) | 同時發射3發（各65%） |
| 1361 | 가장 가까운 적에게 추적 화염탄 1발 | 1 homing firebolt at the nearest enemy | 向最近的敵人發射1發追蹤火焰彈 |
| 1362 | 기본공격 피해 +20% | Basic Attack damage +20% | 普通攻擊傷害 +20% |
| 1363 | 발사 간격 −15% (1.02초) | Fire interval −15% (1.02s) | 發射間隔 −15%（1.02秒） |
| 1364 | 부여 | Applies | 賦予 |
| 1365 | 진화 — 지옥 화염탄: 5번째 발사마다 반경 2.2m 폭발(160%) | Evolution — Hellfire Bolt: every 5th shot explodes in a 2.2m radius (160%) | 進化 — 地獄火焰彈：每第5次發射在半徑2.2m爆炸（160%） |
| 1366 | 피해 +20% | Damage +20% | 傷害 +20% |
| 1367 | 한 발 피해 | Shot Damage | 單發傷害 |
| 1368 | 화상 부여: 초당 공격력 20%, 3초, 최대 3중첩 | Inflicts Burn: 20% ATK per second, 3s, stacks up to 3 | 附加燒傷：每秒攻擊力 20%，3 秒，最多 3 層 |

**화면: 게임 데이터: 기본 능력치**

| # | 한국어 | English | 中文(繁體) |
|---|---|---|---|
| 1369 | 별의 마력 | Star Power | 星之魔力 |
| 1370 | 액티브 스킬 피해 | Active Skill Damage | 主動技能傷害 |
| 1371 | 용의 비늘 | Dragon's Scales | 龍之鱗片 |
| 1372 | 이동 속도 | Move Speed | 移動速度 |
| 1373 | 치명타 확률 | Crit Chance | 爆擊率 |
| 1374 | 탐욕의 보석 | Greedy Gem | 貪婪寶石 |

**화면: 게임 데이터: 단계·적(2부)**

| # | 한국어 | English | 中文(繁體) |
|---|---|---|---|
| 1375 | 소금 집게게 | Salt Pincer Crab | 鹽鉗蟹 |
| 1376 | 떠돌이 해파리 | Drifting Jellyfish | 漂流水母 |
| 1377 | 작살 망령 해적 | Harpoon Wraith Pirate | 魚叉亡靈海盜 |
| 1378 | 바위집게 | Rock Claw | 岩鉗蟹 |
| 1379 | 바다안개 마녀 | Sea-Mist Witch | 海霧女巫 |
| 1380 | 닻의 선장 바르도르 | Anchor Captain Bardor | 鐵錨船長 巴爾多 |
| 1381 | 번개 장어 | Volt Eel | 雷電鰻 |
| 1382 | 물보라 정령 | Spray Spirit | 浪花精靈 |
| 1383 | 따개비 골렘 | Barnacle Golem | 藤壺魔像 |
| 1384 | 해류 기사 | Current Knight | 海流騎士 |
| 1385 | 소용돌이 무녀 | Vortex Priestess | 漩渦巫女 |
| 1386 | 와류 해룡 넬라크 | Maelstrom Wyrm Nelrak | 漩渦海龍 奈拉克 |
| 1387 | 산호 덩어리 | Coral Lump | 珊瑚塊 |
| 1388 | 가시 복어 | Spine Puffer | 尖刺河豚 |
| 1389 | 등불 아귀 | Lantern Angler | 燈籠鮟鱇 |
| 1390 | 산호 거북 수호자 | Coral Turtle Warden | 珊瑚龜守護者 |
| 1391 | 진주 세이렌 | Pearl Siren | 珍珠賽蓮 |
| 1392 | 산호 여제 마렌시아 | Coral Empress Marencia | 珊瑚女帝 瑪倫西亞 |
| 1393 | 산호 새끼 | Coral Hatchling | 幼珊瑚 |
| 1394 | 피뢰침 병사 | Lightning-Rod Soldier | 避雷針士兵 |
| 1395 | 폭풍 갈매기 | Storm Gull | 風暴海鷗 |
| 1396 | 번개 꼬마 정령 | Spark Sprite | 小閃電精靈 |
| 1397 | 등대 파수병 | Lighthouse Guard | 燈塔守衛 |
| 1398 | 폭풍새 여왕 | Stormbird Queen | 風暴鳥女王 |
| 1399 | 폭풍 등대 거인 루멘하르트 | Storm Lighthouse Giant Lumenhart | 風暴燈塔巨人 盧門哈特 |
| 1400 | 유리 풍뎅이 | Glass Scarab | 玻璃聖甲蟲 |
| 1401 | 모래 잠행자 | Sand Lurker | 沙之潛行者 |
| 1402 | 모래 투석병 | Sand Slinger | 投石沙兵 |
| 1403 | 유리 골렘 | Glass Golem | 玻璃魔像 |
| 1404 | 모래 암살자 | Sand Assassin | 沙之刺客 |
| 1405 | 유리 전갈왕 사이르카 | Glass Scorpion King Sairka | 玻璃蠍王 賽爾卡 |
| 1406 | 신기루 여우 | Mirage Fox | 蜃景狐 |
| 1407 | 양탄자 주술사 | Carpet Shaman | 地毯術士 |
| 1408 | 모래 도깨비불 | Sand Wisp | 沙之鬼火 |
| 1409 | 짐꾼 골렘 | Porter Golem | 搬運魔像 |
| 1410 | 환영 무희 | Illusion Dancer | 幻影舞者 |
| 1411 | 시장 경비대장 | Market Captain | 市集警備隊長 |
| 1412 | 신기루 왕 미라즈 | Mirage King Miraz | 蜃樓之王 米拉茲 |
| 1413 | 신기루 분신 | Mirage Clone | 蜃景分身 |
| 1414 | 태양 사제 | Sun Priest | 太陽祭司 |
| 1415 | 오벨리스크 보초 | Obelisk Sentry | 方尖碑哨兵 |
| 1416 | 그을린 들개 | Scorched Hound | 焦灼野犬 |
| 1417 | 해시계 집행관 | Sundial Executioner | 日晷執行官 |
| 1418 | 태양 독수리 | Sun Eagle | 太陽鷹 |
| 1419 | 해시계 수호자 솔라켄 | Sundial Guardian Solaken | 日晷守護者 索拉肯 |
| 1420 | 풍뎅이 사제 | Scarab Priest | 聖甲蟲祭司 |
| 1421 | 풍뎅이 | Scarab | 聖甲蟲 |
| 1422 | 모래 정령 | Sand Spirit | 沙之精靈 |
| 1423 | 왕릉 석상 | Tomb Statue | 王陵石像 |
| 1424 | 석관 수호상 | Sarcophagus Guardian | 石棺守護像 |
| 1425 | 모래폭풍 술사 | Sandstorm Caster | 沙暴術士 |
| 1426 | 모래폭풍 군주 하샤드 | Sandstorm Lord Hashad | 沙暴君主 哈夏德 |
| 1427 | 하늘 가오리 | Sky Ray | 天空魟魚 |
| 1428 | 떠도는 바위 정령 | Drifting Rock Spirit | 漂泊岩石精靈 |
| 1429 | 균열 감시자 | Rift Watcher | 裂隙監視者 |
| 1430 | 구름 고래 | Cloud Whale | 雲鯨 |
| 1431 | 균열 기사 | Rift Knight | 裂隙騎士 |
| 1432 | 천공 거신 우르반 | Sky Colossus Urban | 天穹巨神 烏爾班 |
| 1433 | 균열 새끼 | Rift Spawn | 裂隙幼體 |
| 1434 | 꿈 나방 | Dream Moth | 夢之蛾 |
| 1435 | 균열 기사병 | Rift Trooper | 裂隙騎兵 |
| 1436 | 꿈 파수꾼 | Dream Warden | 夢之守望者 |
| 1437 | 균열 사도 | Rift Apostle | 裂隙使徒 |
| 1438 | 꿈을 삼킨 용 솜니르 | Somnir, the Dream-Eater Dragon | 吞夢之龍 索姆尼爾 |
| 1439 | 난파선 해안 | Shipwreck Coast | 沉船海岸 |
| 1440 | 소용돌이 해협 | Whirlpool Strait | 漩渦海峽 |
| 1441 | 가라앉은 산호 신전 | Sunken Coral Temple | 沉沒的珊瑚神殿 |
| 1442 | 폭풍의 등대 | Storm Lighthouse | 風暴燈塔 |
| 1443 | 유리 사막 | Glass Desert | 玻璃沙漠 |
| 1444 | 신기루 시장 | Mirage Bazaar | 蜃景市集 |
| 1445 | 해시계 신전 | Sundial Temple | 日晷神殿 |
| 1446 | 모래폭풍 왕릉 | Sandstorm Tomb | 沙暴王陵 |
| 1447 | 뒤집힌 하늘 | Inverted Sky | 顛倒天空 |
| 1448 | 균열의 심장 | Heart of the Rift | 裂隙之心 |
| 1449 | 균열이 닫혔다. 꿈을 삼킨 용이 잠들자 하늘이 제자리로 돌아온다. | The rift has closed. As the Dream-Eater sleeps, the sky returns to its place. | 裂隙已閉合。吞夢之龍沉睡後，天空回到了原位。 |
| 1450 | 성채의 심장 | Heart of the Citadel | 城塞之心 |
| 1451 | 태엽 쥐 | Clockwork Rat | 發條鼠 |
| 1452 | 톱니 굴렁쇠 | Gear Roller | 齒輪滾環 |
| 1453 | 놋쇠 경비병 | Brass Guard | 黃銅守衛 |
| 1454 | 증기 꼬마 로봇 | Little Steam Bot | 蒸汽小機器人 |
| 1455 | 용광로 골렘 | Furnace Golem | 熔爐魔像 |
| 1456 | 드릴 두더지 | Drill Mole | 鑽地鼴鼠 |
| 1457 | 석궁 자동인형 | Crossbow Automaton | 弩弓自動人偶 |
| 1458 | 시계 박쥐 | Clock Bat | 時鐘蝙蝠 |
| 1459 | 추 기사 | Pendulum Knight | 鐘擺騎士 |
| 1460 | 시계 술사 | Clock Mage | 時鐘術士 |
| 1461 | 증기 망치병 | Steam Hammerer | 蒸汽鎚兵 |
| 1462 | 톱니 투척수 | Gear Thrower | 齒輪投擲手 |
| 1463 | 보일러 거인 | Boiler Giant | 鍋爐巨人 |
| 1464 | 증기 술사 | Steam Mage | 蒸汽術士 |
| 1465 | 병기고 지휘관 | Armory Chief | 兵工廠指揮官 |
| 1466 | 쌍검 자동인형 | Twin-Blade Automaton | 雙劍自動人偶 |
| 1467 | 초침 검사 | Second-Hand Swordsman | 秒針劍士 |
| 1468 | 종지기 | Bell Ringer | 敲鐘人 |
| 1469 | 톱니 기사 코그란 | Gear Knight Cogran | 齒輪騎士 柯格蘭 |
| 1470 | 용광로 심장 보일락 | Furnace Heart Boilak | 熔爐之心 波伊拉克 |
| 1471 | 병기 감독관 아르마 | Arms Overseer Arma | 兵器監督官 阿瑪 |
| 1472 | 시계탑 파수꾼 템포릭 | Clocktower Warden Tempolic | 鐘樓守衛 坦波利克 |
| 1473 | 태엽 거룡 브라스벨 | Clockwork Wyrm Brassbell | 發條巨龍 布拉斯貝爾 |
| 1474 | 녹슨 톱니 광장 | Rusted Gear Plaza | 鏽蝕齒輪廣場 |
| 1475 | 증기 용광로 | Steam Furnace | 蒸汽熔爐 |
| 1476 | 태엽 병기고 | Clockwork Armory | 發條兵工廠 |
| 1477 | 시계탑 회랑 | Clocktower Corridor | 鐘樓迴廊 |
| 1478 | 성채의 심장이 멈췄다. 그러나 톱니 사이로 더 깊은 곳의 문이 보인다. | The Citadel's heart has stopped. Yet between the gears, a door to somewhere deeper appears. | 城塞之心停止運轉了。然而，從齒輪之間可以看見通往更深處的門。 |
| 1479 | 무너진 봉인문 | The Broken Seal Gate | 崩塌的封印之門 |
| 1480 | 메아리 동굴 | Echo Cavern | 回響洞窟 |
| 1481 | 흑요석 납골당 | Obsidian Ossuary | 黑曜石納骨堂 |
| 1482 | 망각의 강 | River of Oblivion | 遺忘之河 |
| 1483 | 봉인의 핵 | Core of the Seal | 封印之核 |
| 1484 | 마지막 봉인 | The Last Seal | 最後的封印 |
| 1485 | 흑요석 딱정벌레 | Obsidian Beetle | 黑曜石甲蟲 |
| 1486 | 봉인 도깨비불 | Seal Wisp | 封印鬼火 |
| 1487 | 메아리 박쥐 | Echo Bat | 回響蝙蝠 |
| 1488 | 수정 가재 | Shard Crawler | 水晶螯蝦 |

### 파트 8/15

**화면: 게임 데이터: 단계·적(2부)**

| # | 한국어 | English | 中文(繁體) |
|---|---|---|---|
| 1489 | 유령 등불 | Lantern Shade | 幽靈燈籠 |
| 1490 | 흑요석 골렘 | Obsidian Golem | 黑曜石魔像 |
| 1491 | 저주 두개골 | Skull Caster | 詛咒頭骨 |
| 1492 | 망각 장어 | Lethe Eel | 遺忘鰻 |
| 1493 | 안개 유령 | Mist Ghost | 迷霧幽靈 |
| 1494 | 사슬 물레 | Chain Reel | 鎖鏈紡車 |
| 1495 | 문지기 석상 | Gate Statue | 守門石像 |
| 1496 | 사슬 사냥꾼 | Chain Hunter | 鎖鏈獵人 |
| 1497 | 동굴 직조자 | Cave Weaver | 洞窟織者 |
| 1498 | 석순 거인 | Stalagmite Brute | 石筍巨人 |
| 1499 | 납골당 기사 | Crypt Knight | 納骨堂騎士 |
| 1500 | 뼈 거인 | Bone Giant | 骷髏巨人 |
| 1501 | 안개 뱃사공 | Mist Ferryman | 迷霧船夫 |
| 1502 | 잠긴 거인 | Drowned Titan | 沉沒巨人 |
| 1503 | 사슬 간수장 그림워드 | Grimward, Chain Warden | 鎖鏈獄長 格林沃德 |
| 1504 | 메아리 군주 레조나르 | Resonar, Lord of Echoes | 回音君主 雷佐納爾 |
| 1505 | 납골당 여왕 베스페라 | Vespera, Ossuary Queen | 納骨堂女王 薇絲佩菈 |
| 1506 | 망각의 큰뱀 오블리비아 | Oblivia, Serpent of Oblivion | 遺忘巨蛇 奧布莉維亞 |
| 1507 | 봉인의 군주 아비소르 | Abyssor, Lord of the Seal | 封印君主 阿比索爾 |
| 1508 | 마지막 봉인이 부서졌다 | The last seal has shattered | 最後的封印已破碎 |
| 1509 | 하늘의 균열도, 태엽 성채도 모두 이 날을 위한 것이었다 | The sky rift and the Clockwork Citadel all led to this day | 天穹裂隙與發條城塞，全都是為了這一天 |
| 1510 | 드래곤 특공대는 마침내 하늘을 되찾았다 | The Dragon Force has finally reclaimed the sky | 巨龍特攻隊終於奪回了天空 |
| 1511 | 그런데 무너진 심연 너머로 처음 보는 바다가 펼쳐진다 | Yet beyond the fallen abyss, an unknown sea stretches out | 然而崩塌的深淵彼端，一片從未見過的大海展開眼前 |
| 1512 | 2부는 다음 업데이트에서 이어져요 | Part 2 continues in the next update | 第2部將在下次更新中繼續 |

**화면: 게임 데이터: 단계·적·챕터**

| # | 한국어 | English | 中文(繁體) |
|---|---|---|---|
| 1513 | 가시 멧돼지 | Thorn Boar | 尖刺野豬 |
| 1514 | 가시벌레 | Thorn Beetle | 尖刺甲蟲 |
| 1515 | 가시뿔 트렌트 | Thornhorn Treant | 棘角樹人 |
| 1516 | 검은 까마귀 | Black Raven | 黑烏鴉 |
| 1517 | 고대 대장 | Ancient Captain | 遠古隊長 |
| 1518 | 고대 수호병 | Ancient Guardian | 遠古守衛 |
| 1519 | 고대 용병 | Ancient Mercenary | 遠古傭兵 |
| 1520 | 고대 용의 성역 | Ancient Dragon Sanctum | 遠古龍之聖域 |
| 1521 | 고대 정령 | Ancient Spirit | 遠古精靈 |
| 1522 | 고대 창기사 | Ancient Lancer | 遠古槍騎士 |
| 1523 | 고목 거인 | Elder Giant | 古木巨人 |
| 1524 | 고목 수호병 | Elderwood Guard | 古木守衛 |
| 1525 | 공간 추적자 | Rift Stalker | 空間追獵者 |
| 1526 | 광전사 대장 | Berserker Captain | 狂戰士隊長 |
| 1527 | 광폭 늑대 | Rabid Wolf | 狂暴狼 |
| 1528 | 그림자 사냥꾼 | Shadow Hunter | 暗影獵人 |
| 1529 | 그림자 사제 | Shadow Priest | 暗影祭司 |
| 1530 | 그림자 표범 | Shadow Panther | 暗影獵豹 |
| 1531 | 기사단 지휘관 | Order Commander | 騎士團指揮官 |
| 1532 | 까마귀 떼 | Crow Swarm | 烏鴉群 |
| 1533 | 나무 정령 | Wood Spirit | 樹木精靈 |
| 1534 | 눈늑대 | Snow Wolf | 雪狼 |
| 1535 | 눈폭풍 정령 | Snowstorm Spirit | 暴風雪精靈 |
| 1536 | 달그림자 포식자 | Moonshadow Devourer | 月影吞噬者 |
| 1537 | 대장장이 망령 | Wraith Smith | 鐵匠亡靈 |
| 1538 | 덩굴 사냥꾼 | Vine Hunter | 藤蔓獵人 |
| 1539 | 덩굴 싹 | Vine Sprout | 藤蔓新芽 |
| 1540 | 덩굴 정령 | Vine Spirit | 藤蔓精靈 |
| 1541 | 마력 거인 | Arcane Giant | 魔力巨人 |
| 1542 | 마력 골렘 | Arcane Golem | 魔力魔像 |
| 1543 | 마력 궁수 | Arcane Archer | 魔力弓手 |
| 1544 | 마력 수호병 | Arcane Guard | 魔力守衛 |
| 1545 | 마력 정령 | Arcane Spirit | 魔力精靈 |
| 1546 | 마수왕 베르칸 | Vercan, King of Beasts | 魔獸王 貝爾坎 |
| 1547 | 망령 기병 | Wraith Cavalry | 亡靈騎兵 |
| 1548 | 망령 기사 | Wraith Knight | 亡靈騎士 |
| 1549 | 망령 병사 | Wraith Soldier | 亡靈士兵 |
| 1550 | 망령 사냥꾼 | Wraith Hunter | 亡靈獵人 |
| 1551 | 망령 장군 바르간 | Wraith General Bargan | 亡靈將軍 巴爾甘 |
| 1552 | 방패 기사 | Shield Knight | 盾騎士 |
| 1553 | 백설의 여왕 세리아 | Seria, the Snow Queen | 白雪女王 賽莉亞 |
| 1554 | 별빛 정령 | Starlight Spirit | 星光精靈 |
| 1555 | 별빛 집행관 | Starlight Executioner | 星光執行官 |
| 1556 | 별의 감시자 루미엘 | Lumiel, Watcher of Stars | 星之守望者 盧米埃爾 |
| 1557 | 봉인 수호룡 에이르곤 | Eirgon, Seal Guardian Dragon | 封印守護龍 艾爾貢 |
| 1558 | 봉인 수호병 | Seal Guard | 封印守衛 |
| 1559 | 봉인의 파수꾼 | Seal Sentinel | 封印哨兵 |
| 1560 | 봉인이 흔들리기 시작했다. 아직 잠들어 있는 고대의 용들이 존재한다. | The seal has begun to waver. Ancient dragons still lie sleeping. | 封印開始動搖。仍有遠古巨龍尚未甦醒。 |
| 1561 | 불꽃 기사 발테리온 | Valterion, the Flame Knight | 烈焰騎士 瓦特里昂 |
| 1562 | 불꽃 박쥐 | Flame Bat | 火焰蝙蝠 |
| 1563 | 불타는 요새 | Burning Fortress | 燃燒要塞 |
| 1564 | 빙결 마법사 | Frost Mage | 冰凍法師 |
| 1565 | 빙결 수호수 아이르 | Air, the Frozen Guardian Beast | 冰封守護獸 艾爾 |
| 1566 | 빙궁 수호기사 | Ice Palace Knight | 冰宮守護騎士 |
| 1567 | 서리 군주 발키르 | Valkir, the Frost Lord | 冰霜君主 瓦爾基爾 |
| 1568 | 서리 마법사 | Rime Mage | 霜寒法師 |
| 1569 | 서리 망령 | Frost Wraith | 冰霜亡靈 |
| 1570 | 서리 분신 | Frost Clone | 冰霜分身 |
| 1571 | 설원 맹수 | Snowfield Beast | 雪原猛獸 |
| 1572 | 설원 사냥꾼 | Snowfield Hunter | 雪原獵人 |
| 1573 | 설원 정령 | Snowfield Spirit | 雪原精靈 |
| 1574 | 성벽 파괴자 | Wallbreaker | 破城者 |
| 1575 | 성역 집행관 | Sanctum Executioner | 聖域執行官 |
| 1576 | 쇠갑옷 병사 | Ironclad Soldier | 鐵甲士兵 |
| 1577 | 수정 거미 | Crystal Spider | 水晶蜘蛛 |
| 1578 | 수정 거미 여왕 | Crystal Spider Queen | 水晶蜘蛛女王 |
| 1579 | 수정 골렘 카르디온 | Kardion, the Crystal Golem | 水晶魔像 卡迪昂 |
| 1580 | 수정 박쥐 | Crystal Bat | 水晶蝙蝠 |
| 1581 | 숲 궁수 | Forest Archer | 森林弓手 |
| 1582 | 숲의 심장 모르칸 | Morkan, Heart of the Forest | 森林之心 莫爾坎 |
| 1583 | 썩은 정령 | Rotten Spirit | 腐朽精靈 |
| 1584 | 암흑 마도사 | Dark Sorcerer | 黑暗魔導士 |
| 1585 | 암흑 신도 | Dark Cultist | 黑暗信徒 |
| 1586 | 암흑 주술왕 | Dark Witch King | 黑暗巫王 |
| 1587 | 암흑 집행관 | Dark Executioner | 黑暗執行官 |
| 1588 | 얼음 거인 | Ice Giant | 冰巨人 |
| 1589 | 얼음 골렘 | Ice Golem | 冰魔像 |
| 1590 | 얼음 기사 | Ice Knight | 冰騎士 |
| 1591 | 얼음 늑대왕 | Ice Wolf King | 冰狼王 |
| 1592 | 얼음 박쥐 | Ice Bat | 冰蝙蝠 |
| 1593 | 얼음 심판관 | Ice Arbiter | 冰之審判官 |
| 1594 | 얼음 창병 | Ice Spearman | 冰槍兵 |
| 1595 | 영원의 설원 | Eternal Snowfield | 永恆雪原 |
| 1596 | 영혼 병사 | Soul Soldier | 靈魂士兵 |
| 1597 | 영혼 수확자 모르테 | Morte, the Soul Reaper | 靈魂收割者 莫爾特 |
| 1598 | 영혼 포식자 | Soul Devourer | 靈魂吞噬者 |
| 1599 | 왕궁 망령 | Palace Wraith | 王宮亡靈 |
| 1600 | 왕궁 집행관 | Palace Executioner | 王宮執行官 |
| 1601 | 용광로 거인 그라움 | Graum, the Furnace Giant | 熔爐巨人 格勞姆 |
| 1602 | 용암 골렘 | Lava Golem | 熔岩魔像 |
| 1603 | 용암 슬라임 | Lava Slime | 熔岩史萊姆 |
| 1604 | 용암 투척병 | Lava Thrower | 熔岩投擲兵 |
| 1605 | 용의 사도 | Dragon Apostle | 龍之使徒 |
| 1606 | 용의 심판자 세르칸 | Serkan, Judge of Dragons | 龍之審判者 瑟坎 |
| 1607 | 용의 영혼 | Dragon Soul | 龍之魂 |
| 1608 | 저주 골렘 | Cursed Golem | 詛咒魔像 |
| 1609 | 저주 임프 | Cursed Imp | 詛咒小惡魔 |
| 1610 | 저주받은 사냥꾼 | Cursed Hunter | 被詛咒的獵人 |
| 1611 | 저주받은 수호병 | Cursed Guard | 被詛咒的守衛 |
| 1612 | 저주받은 시민 | Cursed Citizen | 被詛咒的市民 |
| 1613 | 저주받은 왕국 | Cursed Kingdom | 被詛咒的王國 |
| 1614 | 저주술사 | Hexcaster | 詛咒術士 |
| 1615 | 저주왕 아르데온 | Ardeon, the Cursed King | 詛咒王 阿爾德翁 |
| 1616 | 저주의 사제 | Priest of the Curse | 詛咒祭司 |
| 1617 | 차원 파수꾼 | Dimension Warden | 次元守望者 |
| 1618 | 창병 | Spearman | 槍兵 |
| 1619 | 철갑 거인 | Iron Giant | 鐵甲巨人 |
| 1620 | 철혈 장군 드라반 | Ironblood General Draban | 鐵血將軍 德拉班 |
| 1621 | 타락한 대사제 노크스 | Nox, the Fallen High Priest | 墮落大祭司 諾克斯 |
| 1622 | 포자 괴물 | Spore Beast | 孢子怪物 |
| 1623 | 포자 여왕 | Spore Queen | 孢子女王 |
| 1624 | 포자 진드기 | Spore Mite | 孢子蟎 |
| 1625 | 폭발 임프 | Blast Imp | 爆破小惡魔 |
| 1626 | 폭풍 주술사 | Storm Shaman | 風暴巫師 |
| 1627 | 화염 궁수 | Flame Archer | 火焰弓手 |
| 1628 | 화염 돌격병 | Flame Charger | 火焰突擊兵 |
| 1629 | 화염 마도사 | Flame Sorcerer | 火焰魔導士 |
| 1630 | 화염 임프 | Flame Imp | 火焰小惡魔 |
| 1631 | 화염 제련수 | Flame Forgebeast | 火焰冶煉獸 |
| 1632 | 화염 집행관 | Flame Executioner | 火焰執行官 |
| 1633 | 환영 분신 | Phantom Clone | 幻影分身 |
| 1634 | 황금 갑충 | Golden Beetle | 黃金甲蟲 |
| 1635 | 황금 수호자 아우렌 | Auren, the Golden Guardian | 黃金守護者 奧倫 |
| 1636 | 흑기사 대장 | Black Knight Captain | 黑騎士隊長 |

**화면: 게임 데이터: 던전**

| # | 한국어 | English | 中文(繁體) |
|---|---|---|---|
| 1637 | 하루 3번, 출격 드래곤 카드를 받아요 | 3 times a day, earn cards for your deployed dragon | 每天3次，領取出擊巨龍的卡片 |
| 1638 | 하루 3번, 고른 부위의 장비를 받아요 | 3 times a day, earn gear for the slot you pick | 每天3次，領取所選部位的裝備 |
| 1639 | 한 주에 한 번, 룬 조각을 받아요 | Once a week, earn rune shards | 每週一次，領取符文碎片 |
| 1640 | 용의 하늘길 S 등급 | Dragon Skyway S rank | 龍之天路 S 評級 |
| 1641 | 대장간 담금질 5단계 S 등급 | Forge Tempering Tier 5 S rank | 鐵匠鋪淬火 第5階 S評價 |
| 1642 | 룬 찾기 5번 모두 맞히기 | Rune Hunt: find it all 5 times | 尋找符文 5次全部猜中 |
| 1643 | 카드 획득 | Earn cards | 獲得卡片 |
| 1644 | 장비 획득 | Earn gear | 獲得裝備 |
| 1645 | 룬 조각 획득 | Earn rune shards | 獲得符文碎片 |

**화면: 게임 데이터: 드래곤 스킬**

| # | 한국어 | English | 中文(繁體) |
|---|---|---|---|
| 1646 | 운석 {0}개, 피해 {1}, 간격 {2} | {0} meteors, {1} damage, every {2} | 隕石{0}顆，傷害{1}，間隔{2} |
| 1647 | 파편 {0}개, 피해 {1}, 둔화 {2} | {0} shards, {1} damage, {2} Slow | 破片{0}個，傷害{1}，緩速{2} |
| 1648 | 용왕의 턱 | Dragon King's Jaw | 龍王之顎 |
| 1649 | 메두사의 원 | Medusa Circle | 梅杜莎之環 |
| 1650 | 대협곡 | Great Rift | 大峽谷 |
| 1651 | 속박 사슬 | Binding Chains | 束縛鎖鏈 |
| 1652 | 역병의 길 | Plague Path | 瘟疫之路 |
| 1653 | 삼중 역류 | Triple Backflow | 三重逆流 |
| 1654 | 파편 피해 | Shard DMG | 破片傷害 |
| 1655 | {0}마다 8m 안 적을 물어 {1} + 출혈(취약 8%, 4초) | Every {0}, bites an enemy within 8m for {1} + bleed (8% Vulnerable, 4s) | 每{0}咬住8m內的敵人造成{1} + 流血（易傷8%，4秒） |
| 1656 | {0}마다 둘레를 도는 빛줄기, 맞은 일반 적 석화 {1}(취약 15%) + {2} | Every {0}, a beam sweeps around you: normal enemies hit are petrified for {1} (15% Vulnerable) + {2} | 每{0}發出環繞周身的光束，命中的普通敵人石化{1}（易傷15%） + {2} |
| 1657 | {0}마다 반지름 {1} 고리가 안쪽으로 오므라들며 지나간 적 {2} | Every {0}, a {1} ring shrinks inward, dealing {2} to enemies it passes | 每{0}半徑{1}的光環向內收縮，對經過的敵人造成{2}傷害 |
| 1658 | {0}마다 적 많은 방향으로 {1} 균열({2}), 끝에 돌기둥 + 밀쳐냄 | Every {0}, a {1} fissure toward the most enemies ({2}), ending in a rock pillar that knocks back | 每{0}朝敵人最多的方向產生{1}裂隙（{2}），末端升起石柱 + 擊退 |
| 1659 | {0}마다 적 많은 쪽으로 떠도는 회오리({1}), 초당 {2} + 끌어당김 | Every {0}, a cyclone ({1}) drifts toward crowds: {2}/s + pull | 每{0}朝敵人多的地方放出飄移龍捲風（{1}），每秒{2} + 吸引 |
| 1660 | {0}마다 적·벽에 튕기는 구슬(최대 {1}회, {2}) | Every {0}, an orb that bounces off enemies and walls (up to {1} hits, {2}) | 每 {0} 發射會在敵人·牆壁間反彈的珠子（最多 {1} 次，{2}） |
| 1661 | {0}마다 체력이 가장 많은 적과 사슬 연결(초당 {1}), 사슬에 닿은 적 초당 30% | Every {0}, tethers the highest-HP enemy ({1}/s); enemies touching the chain take 30%/s | 每{0}與生命值最高的敵人以鎖鏈連結（每秒{1}），碰到鎖鏈的敵人每秒30% |
| 1662 | {0}마다 최대 HP {1} 보호막, 깨지면 비늘 파편 {2}개({3}) | Every {0}, a shield of {1} Max HP; when it breaks, {2} scale shards ({3}) | 每{0}獲得最大HP {1}的護盾，破碎時射出鱗片破片{2}個（{3}） |
| 1663 | 같은 엘리트·보스 3번째 물기마다 ×2, 준 피해 2% 흡혈(판당 최대 HP 30%까지) | Every 3rd bite on the same elite/boss deals ×2; heals 2% of damage dealt (up to 30% Max HP per run) | 對同一精英·魔王每第3次咬擊 ×2，回復所造成傷害的2%（每局最多回復最大HP的30%） |
| 1664 | 고리 {0}개({1} 간격), 피해 {2} | {0} rings ({1} apart), Damage {2} | {0}道光環（間隔{1}），傷害{2} |
| 1665 | 고리 2개(0.7초 간격), 피해 {0} | 2 rings (0.7s apart), Damage {0} | 2道光環（間隔0.7秒），傷害{0} |
| 1666 | 고리 3개, 안쪽으로 갈수록 피해 증가(중심 최대 +50%) | 3 rings; more damage toward the center (up to +50%) | 3 道光環，越靠內傷害越高（中心最多 +50%） |
| 1667 | 구슬 2개, 피해 {0} | 2 orbs, Damage {0} | 寶珠 2 顆，傷害 {0} |
| 1668 | 균열 2갈래 | 2 fissures | 裂痕2道 |
| 1669 | 균열 3갈래, 끝 돌기둥이 3초 동안 적을 막음 | 3 fissures; end pillars block enemies for 3s | 裂出 3 道地縫，末端石柱阻擋敵人 3 秒 |
| 1670 | 독 띠가 사라질 때 띠를 따라 차례로 독 폭발(100%) + 중독 | When the poison trail fades, it bursts along its path (100%) + Poison | 毒帶消失時沿著毒帶依序毒爆（100%） + 中毒 |
| 1671 | 밀쳐낸 1초 뒤 다시 끌어당기며 2차 피해(100%) | 1s after the push, pulls enemies back in for a 2nd hit (100%) | 擊退 1 秒後再將敵人拉回，造成第二次傷害（100%） |
| 1672 | 반지름 {0}, 초당 {1}, 끝날 때 150% 폭발 | Radius {0}, {1}/s, 150% burst at the end | 半徑 {0}，每秒 {1}，結束時 150% 爆炸 |
| 1673 | 범위 {0}, 석화 {1}, 취약 25%, 피해 {2} | Area {0}, Petrify {1}, 25% Vulnerable, Damage {2} | 範圍 {0}，石化 {1}，易傷 25%，傷害 {2} |
| 1674 | 범위 {0}, 취약 20% | Area {0}, 20% Vulnerable | 範圍 {0}，易傷 20% |
| 1675 | 보호막이 깨질 때 0.6초 무적 + 비늘 파편 2바퀴 | When the shield breaks: 0.6s invulnerable + 2 rings of shards | 護盾破裂時無敵 0.6 秒 + 鱗片破片環繞 2 圈 |
| 1676 | 브레스가 지나간 부채꼴에 2초 불바닥(초당 40%) | Breath leaves burning ground in its cone for 2s (40%/s) | 吐息掃過的扇形區域留下 2 秒火焰地面（每秒 40%） |
| 1677 | 빛줄기 2개, 피해 {0} | 2 beams, Damage {0} | 光束2道，傷害 {0} |
| 1678 | 빛줄기가 두 바퀴, 석화 2.5초 | Beam sweeps twice, Petrify 2.5s | 光束旋轉兩圈，石化2.5秒 |
| 1679 | 사슬 2줄 | 2 chains | 鎖鏈2條 |
| 1680 | 사슬이 끊기지 않고, 끝날 때 대상 자리 2m 폭발(300%), 사슬에 닿은 일반 적 0.5초 속박 | Chains never break; 2m burst at the target when they end (300%); normal enemies touching a chain are rooted 0.5s | 鎖鏈不會斷開，結束時在目標處2m爆炸（300%），碰到鎖鏈的普通敵人定身0.5秒 |
| 1681 | 새끼 용 1마리가 {0}마다 날아가 물고 돌아옴({1}) | A wyrmling flies out every {0} to bite and returns ({1}) | 1 隻幼龍每 {0} 飛出咬擊後返回（{1}） |
| 1682 | 새끼 용 2마리 | 2 wyrmlings | 幼龍2隻 |
| 1683 | 새끼 용 3마리 | 3 wyrmlings | 幼龍3隻 |
| 1684 | 새끼 용이 함께 10마리 처치할 때마다 피해 +10%(최대 +50%) | +10% damage per 10 kills by wyrmlings (up to +50%) | 幼龍每共同擊殺10隻，傷害 +10%（最多 +50%） |
| 1685 | 연쇄 마지막 적 위에 2초 뇌운, 0.5초마다 낙뢰(80%) | A thundercloud over the last chained enemy for 2s, striking every 0.5s (80%) | 連鎖最後一個敵人上方出現雷雲 2 秒，每 0.5 秒落雷（80%） |
| 1686 | 운석이 떨어질 때 파편 6개가 사방으로 튐(각 60%) | On impact, 6 shards fly outward (60% each) | 隕石落下時 6 塊破片四散飛濺（各 60%） |

### 파트 9/15

**화면: 게임 데이터: 드래곤 스킬**

| # | 한국어 | English | 中文(繁體) |
|---|---|---|---|
| 1687 | 움직인 길에 독 띠({0}), 띠 위 적 초당 {1} | Leaves a poison trail where you move ({0}); enemies on it take {1}/s | 移動路徑留下毒帶（{0}），毒帶上的敵人每秒受到 {1} |
| 1688 | 유지 {0}, 밟은 적 중독 | Duration {0}, Poisons enemies on it | 持續 {0}，踩到的敵人中毒 |
| 1689 | 체력 {0} 이하 일반 적 처형, 취약 12% | Executes normal enemies at {0} HP or less, 12% Vulnerable | 處決生命值 {0} 以下的普通敵人，易傷 12% |
| 1690 | 초당 피해 {0}, 연결된 적 취약 10% | DPS {0}, tethered enemy 10% Vulnerable | 每秒傷害{0}，連結的敵人易傷10% |
| 1691 | 튕길 때마다 피해 +10%(최대 +50%), 충돌 최대 7회, 마지막에 가까운 적에게 한 번 더 | +10% damage per bounce (up to +50%), up to 7 hits, then one more bounce to a nearby enemy | 每次彈跳傷害 +10%（最多 +50%），最多碰撞7次，最後再彈向附近敵人一次 |
| 1692 | 파편이 2명 관통, 둔화된 적에 맞으면 파편 2개로 갈라짐(각 50%) | Shards pierce 2 enemies; on hitting a slowed enemy, split into 2 (50% each) | 破片貫穿2個敵人，命中緩速中的敵人時分裂成2個（各50%） |
| 1693 | 피해 {0}, 0.3초 뒤 한 번 더, 처형 한 번에 2마리, 취약 15% | Damage {0}, bites again after 0.3s, executes up to 2 at once, 15% Vulnerable | 傷害{0}，0.3秒後再咬一次，一次處決2隻，易傷15% |
| 1694 | 피해 {0}, 출격 드래곤 속성 상태이상 | Damage {0}, applies your dragon's element effect | 傷害{0}，附加出擊巨龍的屬性異常狀態 |
| 1695 | 회오리 최대 3개, 둘이 닿으면 큰 회오리 하나로 합체 | Up to 3 cyclones; two that touch merge into one big cyclone | 最多 3 道旋風，兩道相碰會合體成一道大旋風 |
| 1696 | 파편 피해 {0} | Shard DMG {0} | 破片傷害 {0} |
| 1697 | 새끼 용 1마리가 {0}마다 날아가 물고 돌아옴 | A wyrmling flies out every {0} to bite and returns | 1 隻幼龍每 {0} 飛出咬擊後返回 |
| 1698 | 보호막 {0}, 파편 {1}개 {2} | Shield {0}, {1} shards {2} | 護盾 {0}，破片 {1} 個 {2} |
| 1699 | 피해 {0}, 2초 30% 둔화 | Damage {0}, 30% Slow for 2s | 傷害 {0}，緩速30% 2秒 |

**화면: 게임 데이터: 드래곤 이름·특성**

| # | 한국어 | English | 中文(繁體) |
|---|---|---|---|
| 1700 |  (1~4성 비활성) |  (inactive at 1–4★) | （1~4★ 未啟用） |
| 1701 |  (승급 강화 ×{0}) |  (Star Up bonus ×{0}) | （升星強化 ×{0}） |
| 1702 |  (활성) |  (active) | （生效中） |
| 1703 | (1~4성 비활성) | (inactive at 1–4★) | （1~4星未啟用） |
| 1704 | (승급 강화 ×{0}) | (Star Up bonus ×{0}) | （升星強化 ×{0}） |
| 1705 | (활성) | (active) | （生效中） |
| 1706 | 2회 | x2 | 2次 |
| 1707 | 5성부터: 화상 상태 적에게 피해 +20% | From 5★: +20% damage to Burning enemies | 5星起：對燒傷中的敵人傷害 +20% |
| 1708 | HP 30% 이하인 적에게 기본 공격 피해 +20% | +20% Basic Attack damage to enemies at or below 30% HP | 對 HP 30% 以下的敵人，普通攻擊傷害 +20% |
| 1709 | HP 70% 이상인 적에게 피해 +20% | +20% damage to enemies at or above 70% HP | 對HP 70%以上的敵人傷害 +20% |
| 1710 | 가장 가까운 적 쪽으로 모래 3발 부채꼴(각 45%, 짧은 사거리) + 약화(적 공격 피해 −15%, 2초) | 3-shot sand cone toward the nearest enemy (45% each, short range) + Weaken (enemy damage −15%, 2s) | 朝最近的敵人扇形射出沙彈3發（各45%，射程短） + 虛弱（敵人攻擊傷害 −15%，2秒） |
| 1711 | 가장 가까운 적 쪽으로 반원 베기(3m, 110%) — 범위 안 모든 적 | Half-circle slash toward the nearest enemy (3m, 110%) — hits all enemies in range | 朝最近的敵人半圓斬擊（3m，110%） — 範圍內所有敵人 |
| 1712 | 가장 가까운 적에게 얼음탄 1발, 맞은 적 30% 둔화(1.5초) | 1 ice bolt at the nearest enemy; Slows it by 30% (1.5s) | 對最近的敵人發射冰彈1發，命中的敵人緩速30%（1.5秒） |
| 1713 | 감전: 맞은 적이 2초 동안 모든 피해를 10% 더 받음 | Shock: hit enemies take 10% more damage from all sources for 2s | 感電：被命中的敵人 2 秒內受到的所有傷害 +10% |
| 1714 | 고리 2겹(각 63%) | 2 rings (63% each) | 光環 2 層（各 63%） |
| 1715 | 고리 간격 1.3 → 1.15초 | Ring interval 1.3 → 1.15s | 環形間隔 1.3 → 1.15秒 |
| 1716 | 고리 범위 3.8m | Ring range 3.8m | 光環範圍 3.8m |
| 1717 | 고유 특성: {0}{1} | Trait: {0}{1} | 固有特性：{0}{1} |
| 1718 | 관통 1회 | Pierce 1 | 貫穿1次 |
| 1719 | 관통 3회 | Pierce 3 | 貫穿3次 |
| 1720 | 관통 음파·광역 | Piercing Sonic AoE | 貫穿音波·範圍 |
| 1721 | 관통·추가 피해 | Pierce · Bonus Damage | 貫穿·額外傷害 |
| 1722 | 관통·회복 | Pierce · Healing | 貫穿·回復 |
| 1723 | 광탄 2발(각 78%) | 2 light bolts (78% each) | 光彈 2 發（各 78%） |
| 1724 | 구슬 2개(각 100%) | 2 orbs (100% each) | 寶珠 2 顆（各 100%） |
| 1725 | 구슬 크기 +15% · 관통 2회 | Orb size +15% · Pierce 2 | 寶珠大小 +15% · 貫穿2次 |
| 1726 | 그린 드래곤 | Green Dragon | 翠綠龍 |
| 1727 | 근거리 산탄·약화 | Close-Range Spread · Weaken | 近距離散射·虛弱 |
| 1728 | 근접 베기·흡수 | Melee Slash · Lifesteal | 近戰斬擊·吸收 |
| 1729 | 기본 공격 둔화 지속시간 +15% | Basic Attack Slow duration +15% | 普通攻擊緩速持續時間 +15% |
| 1730 | 기본 공격 재사용 대기시간 −10% | Basic Attack cooldown −10% | 普通攻擊冷卻時間 −10% |
| 1731 | 기본 공격 처치 시 2% 확률로 최대 HP 1% 회복 | Basic Attack kills have a 2% chance to heal 1% max HP | 普通攻擊擊殺時有 2% 機率回復 1% 最大 HP |
| 1732 | 기절: 12% 확률로 0.8초 기절(엘리트·보스는 강한 둔화) | Stun: 12% chance to Stun for 0.8s (strong Slow on Elites/Bosses) | 暈眩：12% 機率暈眩 0.8 秒（精英·魔王改為強力緩速） |
| 1733 | 넉백 강화 | Stronger Knockback | 擊退強化 |
| 1734 | 넉백 강화: 맞은 적을 밀어냄 | Stronger Knockback: pushes hit enemies away | 擊退強化：擊退命中的敵人 |
| 1735 | 넉백·방어 | Knockback · Defense | 擊退·防禦 |
| 1736 | 느리고 묵직한 중력 구슬 1개(130%), 관통 1회 | 1 slow, heavy gravity orb (130%), Pierce 1 | 1 顆緩慢沉重的重力球（130%），貫穿 1 次 |
| 1737 | 다중 투사체·연사 | Multi-Shot · Rapid Fire | 多重彈幕·連射 |
| 1738 | 던지는 간격 1.4 → 1.2초 | Throw interval 1.4 → 1.2s | 投擲間隔 1.4 → 1.2秒 |
| 1739 | 독 지속 +25% | Poison duration +25% | 中毒持續 +25% |
| 1740 | 독구름: 3번째 공격마다 적중 지점에 2.5초 독구름(0.5초마다 중독 1중첩) | Poison Cloud: every 3rd attack leaves a 2.5s poison cloud at the impact point (1 Poison stack every 0.5s) | 毒雲：每第3次攻擊在命中處留下2.5秒毒雲（每0.5秒疊加1層中毒） |
| 1741 | 독액탄 1발(80%) + 중독(초당 8%, 3초, 최대 5중첩) | 1 venom bolt (80%) + Poison (8%/s, 3s, stacks up to 5) | 毒液彈1發（80%） + 中毒（每秒8%，3秒，最多疊加5層） |
| 1742 | 독액탄 2발(각 65%) | 2 venom bolts (65% each) | 毒液彈 2 發（各 65%） |
| 1743 | 독액탄 3발(각 55%) | 3 venom bolts (55% each) | 毒液彈 3 發（各 55%） |
| 1744 | 되돌아오는 원반 피해 +20% | Returning disc damage +20% | 迴旋圓盤傷害 +20% |
| 1745 | 되돌아오는 원반·관통 | Returning Disc · Pierce | 迴旋圓盤·貫穿 |
| 1746 | 둔화 강화: 45%, 2초 | Stronger Slow: 45%, 2s | 緩速強化：45%，2 秒 |
| 1747 | 둔화: 맞은 적 25% 느려짐(1.5초) | Slow: hit enemies are 25% slower (1.5s) | 緩速：被擊中的敵人減速25%（1.5秒） |
| 1748 | 둔화·감속 | Slow · Deceleration | 緩速·減速 |
| 1749 | 둔화·빙결 | Slow · Freeze | 緩速·冰凍 |
| 1750 | 둔화된 적에게 추가 피해 +20% | +20% damage to Slowed enemies | 對緩速的敵人額外傷害 +20% |
| 1751 | 드래곤 둘레로 퍼지는 음파 고리(3.2m, 85%): 닿은 모든 적에게 한 번씩(엘리트·보스 ×1.6) | Sonic ring spreading around the dragon (3.2m, 85%): hits every enemy it touches once (Elites/Bosses ×1.6) | 向巨龍周圍擴散的音波環（3.2m，85%）：對碰到的每個敵人命中一次（精英·魔王 ×1.6） |
| 1752 | 마력탄 2발(각 70%) | 2 arcane bolts (70% each) | 魔力彈 2 發（各 70%） |
| 1753 | 마력탄 3발(각 60%) | 3 arcane bolts (60% each) | 魔力彈 3 發（各 60%） |
| 1754 | 맞힌 자리 1.2m 중력 파편(40%) | 1.2m gravity shards at the impact point (40%) | 命中處產生1.2m重力破片（40%） |
| 1755 | 모래 4발(각 40%) | 4 sand shots (40% each) | 沙彈 4 發（各 40%） |
| 1756 | 모래 5발(각 36%) | 5 sand shots (36% each) | 沙彈 5 發（各 36%） |
| 1757 | 묵직한 구슬·블랙홀 | Heavy Orb · Black Hole | 沉重光球·黑洞 |
| 1758 | 묵직한 바위탄 1발(120%), 맞은 적을 밀어냄 | 1 heavy boulder shot (120%) that knocks hit enemies back | 1 發沉重岩彈（120%），擊退命中的敵人 |
| 1759 | 물탄 1발 | 1 water bolt | 水彈1發 |
| 1760 | 물탄 2발(각 80%) | 2 water bolts (80% each) | 水彈 2 發（各 80%） |
| 1761 | 미러 드래곤 | Mirror Dragon | 明鏡龍 |
| 1762 | 바위탄 2발(각 95%) | 2 boulder shots (95% each) | 岩石彈 2 發（各 95%） |
| 1763 | 받는 피해 −10% | Damage taken −10% | 受到傷害 −10% |
| 1764 | 번개탄 2발(각 80%) | 2 lightning bolts (80% each) | 閃電彈 2 發（各 80%） |
| 1765 | 범위 +20% | Range +20% | 範圍 +20% |
| 1766 | 범위 +20%: 더 큰 바위, 맞은 자리 1m 파편(40%) | Range +20%: bigger boulder, 1m shards at the impact point (40%) | 範圍 +20%：更大的岩石，命中處 1m 破片（40%） |
| 1767 | 베기 간격 1.1 → 0.95초 | Slash interval 1.1 → 0.95s | 斬擊間隔 1.1 → 0.95秒 |
| 1768 | 베기 범위 3.6m | Slash range 3.6m | 斬擊範圍 3.6m |
| 1769 | 보이드 드래곤 | Void Dragon | 虛空龍 |
| 1770 | 부채꼴 넓어짐 + 피해 +40% | Wider cone + damage +40% | 扇形範圍擴大 + 傷害 +40% |
| 1771 | 분열·추가 발동 | Split · Extra Trigger | 分裂·額外觸發 |
| 1772 | 블랙 드래곤 | Black Dragon | 暗黑龍 |
| 1773 | 빙하 드래곤 | Glacier Dragon | 冰河龍 |
| 1774 | 블룸 드래곤 | Bloom Dragon | 花綻龍 |
| 1775 | 빙결: 10% 확률로 1초 얼림(엘리트·보스는 강한 둔화) | Freeze: 10% chance to Freeze for 1s (strong Slow on Elites/Bosses) | 冰凍：10% 機率冰凍 1 秒（精英·魔王改為強力緩速） |
| 1776 | 빛살 3발(각 58%) | 3 rays (58% each) | 光線 3 發（各 58%） |
| 1777 | 빛탄 1발 | 1 light bolt | 光彈1發 |
| 1778 | 빛탄 2발(각 80%) | 2 light bolts (80% each) | 光彈 2 發（各 80%） |
| 1779 | 빠른 광탄 1발(95%): 맞힌 뒤 다른 적으로 2번 튕김(튕길 때마다 −15%) | 1 fast light bolt (95%): ricochets to 2 other enemies after hitting (−15% per bounce) | 快速光彈1發（95%）：命中後彈向其他敵人2次（每次彈跳 −15%） |
| 1780 | 빠른 바람 칼날 1개(75%), 0.9초마다 | 1 fast wind blade (75%) every 0.9s | 每0.9秒發射1道快速風刃（75%） |
| 1781 | 빠른 번개탄 1발(105%) | 1 fast lightning bolt (105%) | 高速閃電彈1發（105%） |
| 1782 | 빠른 시곗바늘 화살 2발(각 55%) | 2 fast clock-hand arrows (55% each) | 2發快速時針之箭（各55%） |
| 1783 | 빠른 화살·시계 폭탄 | Fast Arrows · Clock Bomb | 快速箭矢·時鐘炸彈 |
| 1784 | 샌드 드래곤 | Sand Dragon | 沙塵龍 |
| 1785 | 속박 1.5초 | Root 1.5s | 束縛 1.5秒 |
| 1786 | 속박된 적에게 피해 +20% | +20% damage to Rooted enemies | 對束縛的敵人傷害 +20% |
| 1787 | 스톤 드래곤 | Stone Dragon | 岩石龍 |
| 1788 | 스틸 드래곤 | Steel Dragon | 鋼鐵龍 |
| 1789 | 신비 | Arcane | 神秘 |
| 1790 | 쏘는 간격 0.9 → 0.8초 | Fire interval 0.9 → 0.8s | 射擊間隔 0.9 → 0.8秒 |
| 1791 | 씨앗 3개(각 55%) | 3 seeds (55% each) | 種子 3 顆（各 55%） |
| 1792 | 씨앗 4개(각 48%) | 4 seeds (48% each) | 種子 4 顆（各 48%） |
| 1793 | 아케인 드래곤 | Arcane Dragon | 奧術龍 |
| 1794 | 안정적인 범용 딜러 | Reliable All-Round Damage Dealer | 穩定的全能輸出 |
| 1795 | 암흑 파편 | Dark Shards | 黑暗破片 |
| 1796 | 암흑 폭발 | Dark Burst | 黑暗爆發 |
| 1797 | 암흑탄 1발(105%) | 1 dark bolt (105%) | 黑暗彈 1 發（105%） |
| 1798 | 암흑탄 2발(각 80%) | 2 dark bolts (80% each) | 黑暗彈 2 發（各 80%） |
| 1799 | 앞뒤로 두 번 베기 | Slashes twice, front and back | 前後各斬一次 |
| 1800 | 약화 강화 | Weaken Boost | 虛弱強化 |
| 1801 | 약화 강화: 적 공격 피해 −20%, 2.5초 | Stronger Weaken: enemy damage −20%, 2.5s | 虛弱強化：敵人攻擊傷害 −20%，2.5 秒 |
| 1802 | 약화된 적에게 받는 피해 −15% | Damage taken from Weakened enemies −15% | 受到虛弱敵人的傷害 −15% |
| 1803 | 얼음탄 2발(각 75%) | 2 ice bolts (75% each) | 冰彈 2 發（各 75%） |
| 1804 | 얼음탄 3발(각 65%) | 3 ice bolts (65% each) | 冰彈 3 發（各 65%） |
| 1805 | 엘리트·보스에게 피해 +15% | +15% damage to Elites and Bosses | 對精英·魔王傷害 +15% |
| 1806 | 연사 +15%(0.78초마다) | Fire rate +15% (every 0.78s) | 射速 +15%（每0.78秒） |
| 1807 | 연쇄 1회: 맞은 적 근처(3.5m) 다른 적에게 튐(튈 때마다 피해 −30%) | Chain 1: jumps to another enemy within 3.5m of the target (−30% damage per jump) | 連鎖1次：彈跳至目標附近（3.5m）的其他敵人（每次彈跳傷害 −30%） |
| 1808 | 연쇄 2회 | Chain 2 | 連鎖2次 |
| 1809 | 연쇄 공격 | Chain Attack | 連鎖攻擊 |
| 1810 | 연쇄 공격 피해 감소율 20% 완화 | Chain damage falloff reduced by 20% | 連鎖攻擊傷害遞減率降低20% |
| 1811 | 옐로 드래곤 | Yellow Dragon | 金黃龍 |
| 1812 | 오로라 드래곤 | Aurora Dragon | 極光龍 |
| 1813 | 워터 드래곤 | Water Dragon | 流水龍 |
| 1814 | 원반 1개(60%): 적을 꿰뚫고 6m 날아간 뒤 되돌아오며 다시 맞힘 | 1 disc (60%): pierces enemies, flies 6m, then returns and hits again | 圓盤1個（60%）：貫穿敵人飛行6m後返回並再次命中 |
| 1815 | 원반 2개(각 50%) | 2 discs (50% each) | 圓盤 2 個（各 50%） |
| 1816 | 원반 크기 +40% | Disc size +40% | 圓盤大小 +40% |
| 1817 | 윈드 드래곤 | Wind Dragon | 疾風龍 |
| 1818 | 음파 고리가 맞힌 적 1마리당 그 고리 피해 +2%(최대 +20%) | Each enemy hit by a sonic ring adds +2% to that ring's damage (up to +20%) | 音波環每命中1個敵人，該環傷害 +2%（最多 +20%） |
| 1819 | 이동속도 +10% | Move Speed +10% | 移動速度 +10% |
| 1820 | 적 발밑에 씨앗 2개(각 65%) → 0.6초 뒤 1.8m 꽃 폭발 + 속박 1초(이동 불가) | 2 seeds under enemies (65% each) → after 0.6s, a 1.8m flower burst + Root for 1s (can't move) | 在敵人腳下種下種子2顆（各65%） → 0.6秒後1.8m花爆 + 定身1秒（無法移動） |
| 1821 | 적을 따라가는 빛살 2발(각 70%) | 2 enemy-tracking rays (70% each) | 2道追蹤敵人的光線（各70%） |
| 1822 | 적을 쫓는 마력탄 1발(90%) | 1 enemy-seeking arcane bolt (90%) | 追蹤敵人的魔力彈1發（90%） |
| 1823 | 적중 시 분열: 작은 마력탄 2개(각 30%)로 갈라짐 | Splits on hit: breaks into 2 small arcane bolts (30% each) | 命中時分裂：分成 2 顆小魔力彈（各 30%） |
| 1824 | 적중 시 작은 빛 2개로 갈라짐(각 30%) | Splits into 2 small lights on hit (30% each) | 命中時分裂成 2 道小光束（各 30%） |
| 1825 | 중독 강화: 초당 12% | Stronger Poison: 12% per second | 中毒強化：每秒 12% |
| 1826 | 중독 지속시간 | Poison Duration | 中毒持續時間 |
| 1827 | 중독 지속시간 +30% | Poison duration +30% | 中毒持續時間 +30% |
| 1828 | 지연 폭발·속박 | Delayed Blast · Root | 延遲爆炸·束縛 |
| 1829 | 진화 — 3번째 고리마다 일반 적 0.5초 기절 | Evolution — every 3rd ring Stuns normal enemies for 0.5s | 進化 — 每第 3 道光環使普通敵人暈眩 0.5 秒 |
| 1830 | 진화 — 3번째 공격마다 2.2m 중력 폭발(140%) | Evolution — every 3rd attack triggers a 2.2m gravity blast (140%) | 進化 — 每第 3 次攻擊引發 2.2m 重力爆炸（140%） |
| 1831 | 진화 — 5번째마다 360° 회전 베기(×1.5) | Evolution — every 5th is a 360° spin slash (×1.5) | 進化 — 每第 5 次為 360° 迴旋斬（×1.5） |
| 1832 | 진화 — 관통 3회 | Evolution — Pierce 3 | 進化 — 貫穿 3 次 |
| 1833 | 진화 — 독 폭발: 중독된 적이 죽으면 주변 1.8m 폭발(80%) + 중독 전염 | Evolution — Toxic Burst: Poisoned enemies explode on death in a 1.8m radius (80%) + spread Poison | 進化 — 毒爆：中毒的敵人死亡時在周圍1.8m爆炸（80%） + 傳染中毒 |
| 1834 | 진화 — 되돌아올 때 피해 ×1.5 | Evolution — damage ×1.5 on return | 進化 — 返回時傷害 ×1.5 |

### 파트 10/15

**화면: 게임 데이터: 드래곤 이름·특성**

| # | 한국어 | English | 中文(繁體) |
|---|---|---|---|
| 1835 | 진화 — 모래 기둥: 5번째 공격마다 맞은 자리 1.6m 모래 폭발(120%) | Evolution — Sand Pillar: every 5th attack, a 1.6m sand blast at the impact point (120%) | 進化 — 沙柱：每第5次攻擊在命中處產生1.6m沙爆（120%） |
| 1836 | 진화 — 분열 + 추적: 3개(각 35%)로 갈라져 다른 적을 쫓음 | Evolution — Split + Homing: splits into 3 (35% each) that chase other enemies | 進化 — 分裂 + 追蹤：分成3個（各35%）追擊其他敵人 |
| 1837 | 진화 — 빙결 폭발: 얼어붙는 순간 주변 1.8m 얼음 폭발(120%) | Evolution — Frost Burst: a 1.8m ice blast (120%) the moment an enemy freezes | 進化 — 冰凍爆發：敵人冰凍瞬間在周圍1.8m產生冰爆（120%） |
| 1838 | 진화 — 빛 폭발: 4번째 공격마다 반경 2m 폭발(140%) | Evolution — Light Burst: every 4th attack explodes in a 2m radius (140%) | 進化 — 光之爆發：每第 4 次攻擊在半徑 2m 爆炸（140%） |
| 1839 | 진화 — 빛살 4발(각 50%) | Evolution — 4 rays (50% each) | 進化 — 光芒4道（各50%） |
| 1840 | 진화 — 암흑 폭발: 5번째 공격마다 반경 2.2m 폭발(160%) | Evolution — Dark Burst: every 5th attack explodes in a 2.2m radius (160%) | 進化 — 黑暗爆發：每第5次攻擊在半徑2.2m爆炸（160%） |
| 1841 | 진화 — 연쇄 4회 | Evolution — Chain 4 | 進化 — 連鎖 4 次 |
| 1842 | 진화 — 충격파: 맞은 자리 1.8m 충격파(60%) + 밀쳐냄 | Evolution — Shockwave: 1.8m shockwave at the impact point (60%) + knockback | 進化 — 衝擊波：命中處1.8m衝擊波（60%） + 擊退 |
| 1843 | 진화 — 터진 자리에 꽃 3초: 드래곤이 닿으면 최대 HP 1% 회복(판당 20회) | Evolution — a flower blooms for 3s where it bursts: touching it heals 1% max HP (20 times per run) | 進化 — 爆開處綻放花朵3秒：巨龍碰到時回復最大HP 1%（每局20次） |
| 1844 | 진화 — 튕겨도 피해가 줄지 않음 | Evolution — no damage loss on ricochet | 進化 — 彈射時傷害不減 |
| 1845 | 진화 — 파도: 4초마다 드래곤 주위 3.2m 파도(100%) + 둔화·밀쳐냄 | Evolution — Tidal Wave: every 4s, a 3.2m wave around the dragon (100%) + Slow & knockback | 進化 — 海浪：每4秒在巨龍周圍3.2m掀起海浪（100%） + 緩速·擊退 |
| 1846 | 진화 — 회전 칼날: 드래곤 주위를 도는 칼날 2개(45%) | Evolution — Spinning Blades: 2 blades orbit the dragon (45%) | 進化 — 旋轉刀刃：2 把環繞巨龍旋轉的刀刃（45%） |
| 1847 | 처치 시 파편: 기본 공격으로 처치하면 암흑 파편 3개(각 50%) | Shards on kill: Basic Attack kills release 3 dark shards (50% each) | 擊殺破片：用普通攻擊擊殺時產生3個黑暗破片（各50%） |
| 1848 | 천둥의 문장 | Thunder Crest | 雷霆紋章 |
| 1849 | 추적 강화 | Homing Boost | 追蹤強化 |
| 1850 | 추적 강화: 더 빠르고 날카롭게 꺾임 | Better Homing: faster, sharper turns | 追蹤強化：轉向更快更靈敏 |
| 1851 | 추적 마력탄 | Homing Arcane Bolt | 追蹤魔力彈 |
| 1852 | 추적 빛살·극광 휩쓸기 | Homing Rays · Aurora Sweep | 追蹤光線·極光橫掃 |
| 1853 | 충격파: 맞은 자리 1.2m 물보라(35%) + 둔화 | Shockwave: 1.2m splash at the impact point (35%) + Slow | 衝擊波：命中處 1.2m 水花（35%） + 緩速 |
| 1854 | 칼날 2개(각 60%) | 2 blades (60% each) | 刀刃 2 把（各 60%） |
| 1855 | 칼날 3개(각 52%) | 3 blades (52% each) | 刀刃 3 把（各 52%） |
| 1856 | 칼날 4개(각 46%) | 4 blades (46% each) | 刀刃 4 把（各 46%） |
| 1857 | 크로노 드래곤 | Chrono Dragon | 時光龍 |
| 1858 | 크림슨 드래곤 | Crimson Dragon | 緋紅龍 |
| 1859 | 튕기는 탄 | Ricochet Shot | 彈射彈 |
| 1860 | 튕긴 탄 피해 +15% | Ricochet damage +15% | 反彈子彈傷害 +15% |
| 1861 | 튕김 3번 | 3 Ricochets | 彈射3次 |
| 1862 | 튕김 4번 | 4 Ricochets | 彈射4次 |
| 1863 | 폭발 범위 2.3m + 피해 +35% | Blast radius 2.3m + damage +35% | 爆炸範圍2.3m + 傷害 +35% |
| 1864 | 피해 +25% | Damage +25% | 傷害 +25% |
| 1865 | 피해 +30% | Damage +30% | 傷害 +30% |
| 1866 | 피해 +35% | Damage +35% | 傷害 +35% |
| 1867 | 하울 드래곤 | Howl Dragon | 咆哮龍 |
| 1868 | 화살 3발(각 48%) | 3 arrows (48% each) | 箭矢 3 發（各 48%） |
| 1869 | 화상 피해 | Burn Damage | 燒傷傷害 |
| 1870 | 화이트 드래곤 | White Dragon | 純白龍 |
| 1871 | 회복 확률 증가: 기본 공격 처치 시 4% 확률로 최대 HP 1% 회복 | Better Healing: Basic Attack kills have a 4% chance to heal 1% max HP | 回復機率提升：普通攻擊擊殺時有4%機率回復最大HP 1% |
| 1872 | 흡수: 기본 공격 피해의 1%만큼 HP 회복(1초에 최대 HP 1%까지) | Lifesteal: heal HP equal to 1% of Basic Attack damage (up to 1% max HP per second) | 吸收：回復普通攻擊傷害1%的HP（每秒最多最大HP 1%） |
| 1873 | 기계 | Machine | 機械 |
| 1874 | 발밑에 소형 포탑 설치(최대 2대, 8초) — 포탑이 0.9초마다 가까운 적에게 포탄(20%) | Deploys a mini turret at your feet (up to 2, 8s) — fires a shell at the nearest enemy every 0.9s (20%) | 在腳下設置小型砲塔（最多2座，8秒） — 砲塔每0.9秒向最近的敵人發射砲彈（20%） |
| 1875 | 포탑 최대 3대 | Up to 3 turrets | 砲塔最多3座 |
| 1876 | 포탑 사격 간격 0.9 → 0.75초 | Turret fire interval 0.9 → 0.75s | 砲塔射擊間隔 0.9 → 0.75秒 |
| 1877 | 포탑 최대 4대 · 9초 유지 | Up to 4 turrets · lasts 9s | 砲塔最多4座 · 持續9秒 |
| 1878 | 진화 — 포탑이 2발씩 쏨 | Evolution — turrets fire 2 shells | 進化 — 砲塔每次發射2發 |
| 1879 | 쏘는 간격 1.0 → 0.85초 | Fire interval 1.0 → 0.85s | 射擊間隔 1.0 → 0.85秒 |
| 1880 | 대장장이 망치 | Smith's Hammer | 鐵匠之鎚 |
| 1881 | 망치 1개(90%) — 맞힌 자리에 1.6m 충격파(40%) | 1 hammer (90%) — 1.6m shockwave where it lands (40%) | 1 把鐵鎚（90%） — 命中處產生 1.6m 衝擊波（40%） |
| 1882 | 망치 2개(각 90%) | 2 hammers (90% each) | 鐵鎚 2 把（各 90%） |
| 1883 | 던지는 간격 1.3 → 1.1초 | Throw interval 1.3 → 1.1s | 投擲間隔 1.3 → 1.1秒 |
| 1884 | 진화 — 충격파 2.4m(90%) + 밀쳐냄 | Evolution — 2.4m shockwave (90%) + knockback | 進化 — 2.4m 衝擊波（90%） + 擊退 |
| 1885 | 수정 창 1발(64%) — 적 2명 관통 | 1 crystal lance (64%) — pierces 2 enemies | 1發水晶長槍（64%）— 貫穿2名敵人 |
| 1886 | 관통 4명 | Pierces 4 | 貫穿4名 |
| 1887 | 수정 창 2발(각 70%) | 2 crystal lances (70% each) | 水晶長槍2發（各70%） |
| 1888 | 쏘는 간격 1.05 → 0.9초 | Fire interval 1.05 → 0.9s | 射擊間隔 1.05 → 0.9秒 |
| 1889 | 진화 — 거대한 수정 창: 8명 관통 · 크기 +40% | Evolution — giant crystal lance: pierces 8 · size +40% | 進化 — 巨大水晶長槍：貫穿 8 個敵人 · 大小 +40% |
| 1890 | 용왕의 브레스 | Dragon King's Breath | 龍王吐息 |
| 1891 | 전방 4.6m 부채꼴 에너지 브레스(145%) — 범위 안 모든 적 | 4.6m frontal cone energy breath (145%) — every enemy in range | 前方4.6m扇形能量吐息（145%） — 範圍內所有敵人 |
| 1892 | 브레스 5.4m · 더 넓게 | Breath 5.4m · wider | 吐息 5.4m · 範圍更廣 |
| 1893 | 용왕의 열기: 맞은 적 화상 | Dragon King's Heat: Burns enemies hit | 龍王之熱：命中的敵人陷入燒傷 |
| 1894 | 진화 — 4번째마다 360° 브레스(×1.5) | Evolution — 360° breath every 4th (×1.5) | 進化 — 每第 4 次釋放 360° 吐息（×1.5） |
| 1895 | 기어스 드래곤 | Gears Dragon | 齒輪龍 |
| 1896 | 포탑 설치·자동 공격 | Turrets · Auto Attack | 設置砲塔·自動攻擊 |
| 1897 | 포탑 공격 속도 +15% | Turret attack speed +15% | 砲塔攻擊速度 +15% |
| 1898 | 같은 적을 연속으로 맞힐 때마다 피해 +4%(최대 5번) | +4% damage each consecutive hit on the same enemy (up to 5) | 每次連續命中同一敵人傷害 +4%（最多 5 次） |
| 1899 | 포지 드래곤 | Forge Dragon | 熔爐龍 |
| 1900 | 망치 투척·충격파 | Hammer Throw · Shockwave | 投擲戰鎚·衝擊波 |
| 1901 | 망치 충격파 피해 +25% | Hammer shockwave damage +25% | 鎚擊衝擊波傷害 +25% |
| 1902 | 크리스탈 드래곤 | Crystal Dragon | 水晶龍 |
| 1903 | 관통 수정 창 | Piercing Crystal Lance | 貫穿水晶長槍 |
| 1904 | 수정 창이 관통할 때마다 피해 +15% | +15% damage each time a crystal lance pierces | 水晶長槍每貫穿一次，傷害 +15% |
| 1905 | 바하무트 드래곤 | Bahamut Dragon | 巴哈姆特龍 |
| 1906 | 전방 광역 브레스 | Frontal Area Breath | 前方範圍吐息 |
| 1907 | 브레스가 같은 적을 연속으로 맞힐 때마다 피해 +5%(최대 5번) | +5% damage each consecutive breath hit on the same enemy (up to 5) | 吐息連續命中同一敵人時，每次傷害 +5%（最多5次） |
| 1908 | 식물 소환·잎 발사 | Plant Summon · Leaf Shots | 召喚植物·發射葉片 |
| 1909 | 세계수 새싹 | World Tree Sprouts | 世界樹新芽 |
| 1910 | 드래곤 곁에 식물 1개 소환 — 1초마다 가까운 적에게 잎(90%) | Summons 1 plant beside the dragon — fires a leaf at the nearest enemy every 1s (90%) | 在巨龍身旁召喚1株植物 — 每1秒向最近的敵人射出葉片（90%） |
| 1911 | 식물 2개(잎 각 60%) | 2 plants (60% per leaf) | 植物2株（每片葉60%） |
| 1912 | 잎 쏘는 간격 1.0 → 0.85초 | Leaf interval 1.0 → 0.85s | 射葉間隔 1.0 → 0.85秒 |
| 1913 | 식물 3개(잎 각 45%) | 3 plants (45% per leaf) | 植物3株（每片葉45%） |
| 1914 | 진화 — 큰 잎: 2명 관통 · 크기 +30% | Evolution — big leaves: pierce 2 · size +30% | 進化 — 巨葉：貫穿 2 個敵人 · 大小 +30% |
| 1915 | 고유 특성: {0} (승급 강화 ×{1}) | Trait: {0} (Star Up bonus ×{1}) | 固有特性：{0}（升星強化 ×{1}） |
| 1916 | 고유 특성: {0} (1~4성 비활성) | Trait: {0} (inactive at 1–4★) | 固有特性：{0}（1~4星未啟用） |
| 1917 | 고유 특성: {0} (활성) | Trait: {0} (active) | 固有特性：{0}（啟用） |
| 1918 | 충격파 2m(60%) | 2m shockwave (60%) | 衝擊波2m（60%） |
| 1919 | 브레스 간격 0.9 → 0.78초 | Breath interval 0.9 → 0.78s | 吐息間隔 0.9 → 0.78秒 |

**화면: 게임 데이터: 드래곤 전용 스킬**

| # | 한국어 | English | 中文(繁體) |
|---|---|---|---|
| 1920 | 가시 꽃이 다가온 적을 붙잡음 | Thorn blooms seize nearby enemies | 荊棘花纏住靠近的敵人 |
| 1921 | 강철 검 | Steel Sword | 鋼鐵劍 |
| 1922 | 거울 분신 3개가 함께 쏨 | 3 mirror clones fire with you | 3 個鏡像分身一同射擊 |
| 1923 | 기본 공격 10회마다 블랙홀로 끌어당김 | Pulls enemies into a black hole every 10 Basic Attacks | 每10次普通攻擊，以黑洞吸引敵人 |
| 1924 | 기본 공격 20회마다 바라보는 방향으로 극광이 휩쓺 | An aurora sweeps ahead every 20 Basic Attacks | 每 20 次普通攻擊，極光朝面向方向橫掃 |
| 1925 | 기본 공격 5회마다 시계를 던져 3초 뒤 폭발 | Throws a clock every 5 Basic Attacks; explodes after 3s | 每 5 次普通攻擊擲出時鐘，3 秒後爆炸 |
| 1926 | 꽃 유지 | Bloom Duration | 花朵持續 |
| 1927 | 1.5초 동안 검 12자루가 적이 많은 곳에 떨어짐, 처음 3자루는 엘리트와 보스 먼저, 자루마다 1.2m, 모두 합쳐 초당 피해 {0}초치 | 12 swords fall where enemies gather over 1.5s, first 3 aim at elites and bosses, 1.2m each, {0}s of DPS in total | 1.5秒內12把劍落在敵人密集處，前3把優先精英與魔王，每把1.2m，合計DPS×{0}秒 |
| 1928 | 3초 동안 포탑 3대가 엘리트와 보스 먼저 집중 포격, 모두 합쳐 초당 피해 {0}초치 | 3 turrets focus fire for 3s, elites and bosses first, {0}s of DPS in total | 3秒內3座砲塔優先集中轟擊精英與魔王，合計DPS×{0}秒 |
| 1929 | 4초 동안 마력탄 10발, 엘리트와 보스 먼저, 모두 합쳐 초당 피해 {0}초치 | 10 arcane bolts over 4s, elites and bosses first, {0}s of DPS in total | 4秒內發射魔力彈10發，優先精英與魔王，合計DPS×{0}秒 |
| 1930 | 6초 동안 거울 분신 3개가 0.5초마다 가까운 적을 쏨, 엘리트와 보스 먼저, 모두 합쳐 초당 피해 {0}초치 | 3 mirror clones shoot the nearest enemy every 0.5s for 6s, elites and bosses first, {0}s of DPS in total | 6秒內3個鏡像分身每0.5秒射擊最近的敵人，優先精英與魔王，合計DPS×{0}秒 |
| 1931 | HP 회복, 잠깐 받는 피해 감소 | Heal HP and take less damage for a moment | 回復HP，短暫降低受到的傷害 |
| 1932 | {0}초 동안 받는 피해 −{1}%, 주변 4m 밀쳐내며 적마다 초당 피해 {2}초치 | Take −{1}% damage for {0}s, push back enemies within 4m for {2}s of DPS each | {0}秒內受到傷害 −{1}%，擊退周圍4m並對每個敵人造成DPS×{2}秒 |
| 1933 | {0}초 동안 이동 속도 +{1}%, 주변 3.2m 회오리가 적마다 초당 피해 {2}초치 | Move speed +{1}% for {0}s, a 3.2m whirlwind deals {2}s of DPS to each enemy | {0}秒內移動速度 +{1}%，周圍3.2m旋風對每個敵人造成DPS×{2}秒 |
| 1934 | 기본 공격 10회마다 적이 많은 곳에 3m 블랙홀 2.5초, 일반 적을 가운데로 끌어당기며 적마다 초당 피해 4초치, 엘리트와 보스는 안 끌려옴 | Every 10 basic attacks, a 3m black hole for 2.5s where enemies gather, pulls normal enemies in for 4s of DPS each, elites and bosses are not pulled | 每10次普通攻擊在敵人密集處產生3m黑洞2.5秒，將普通敵人吸向中心並對每個敵人造成DPS×4秒，精英與魔王不會被吸入 |
| 1935 | 기본 공격 20회마다 바라보는 쪽으로 길이 14m 폭 4.4m 극광, 적마다 초당 피해 6초치 | Every 20 basic attacks, an aurora 14m long and 4.4m wide sweeps ahead for 6s of DPS each | 每20次普通攻擊朝面向方向放出長14m、寬4.4m的極光，對每個敵人造成DPS×6秒 |
| 1936 | 기본 공격 5회마다 적이 많은 곳에 시계 폭탄, 3초 뒤 2.6m 폭발, 적마다 초당 피해 2.5초치 | Every 5 basic attacks, a clock bomb where enemies gather explodes 3s later in 2.6m for 2.5s of DPS each | 每5次普通攻擊在敵人密集處放置時鐘炸彈，3秒後2.6m爆炸，對每個敵人造成DPS×2.5秒 |
| 1937 | 길이와 폭 | Length and Width | 長度與寬度 |
| 1938 | 드래곤을 따라다니는 4.4m 독구름 5초, 머문 적마다 초당 피해 {0}초치, 중독까지 | A 4.4m poison cloud follows you for 5s, {0}s of DPS to each enemy inside, plus Poison | 跟隨巨龍的4.4m毒雲持續5秒，對停留其中的每個敵人造成DPS×{0}秒，並附加中毒 |
| 1939 | 빨리 달리며 주변 공격 | Dash and hit nearby enemies | 快速衝刺並攻擊周圍 |
| 1940 | 연출 뒤 화면 속 일반 몬스터는 모두 처치, 엘리트와 보스는 피해 ×{0}, 재사용 {1}분 | Defeats all normal monsters on screen, elites and bosses take ×{0} damage, {1} min cooldown | 演出後擊敗畫面中所有普通怪物，精英與魔王受到傷害 ×{0}，冷卻{1}分鐘 |
| 1941 | 적이 가장 많은 쪽으로 길이 10m 폭 6m, 적마다 초당 피해 {0}초치, 2초 동안 30% 느리게 | Toward the most enemies, 10m long and 6m wide, {0}s of DPS each, 30% slow for 2s | 朝敵人最多的方向放出長10m、寬6m的攻擊，每個敵人DPS×{0}秒，2秒內減速30% |
| 1942 | 적이 가장 많은 쪽으로 길이 12m 폭 4.5m 관통, 적마다 초당 피해 {0}초치, 모두 합쳐 최대 {1}초치 | Pierces toward the most enemies, 12m long and 4.5m wide, {0}s of DPS each, up to {1}s in total | 朝敵人最多的方向發出長12m、寬4.5m的貫穿攻擊，每個敵人受到DPS×{0}秒，合計上限DPS×{1}秒 |
| 1943 | 적이 가장 많은 쪽으로 길이 16m 폭 6.4m, 적마다 초당 피해 {0}초치, 화상까지 | Toward the most enemies, 16m long and 6.4m wide, {0}s of DPS each, plus Burn | 朝敵人最多的方向放出長16m、寬6.4m的攻擊，每個敵人DPS×{0}秒，並附加燒傷 |
| 1944 | 적이 가장 많은 쪽으로 길이 8.5m 폭 7.6m 파도, 적마다 초당 피해 {0}초치, 밀쳐내고 3초 동안 40% 느리게 | A wave toward the most enemies, 8.5m long and 7.6m wide, {0}s of DPS each, pushes back and slows 40% for 3s | 朝敵人最多的方向掀起長8.5m、寬7.6m的海浪，每個敵人DPS×{0}秒，擊退並在3秒內減速40% |
| 1945 | 주변 4.5m 적마다 초당 피해 {0}초치, 준 피해의 10% 회복, 최대 HP 25%까지 | {0}s of DPS to each enemy within 4.5m, heal 10% of damage dealt, up to 25% max HP | 對周圍4.5m的每個敵人造成DPS×{0}秒，回復造成傷害的10%，最多最大HP 25% |
| 1946 | 주변 4곳에 가시 꽃 8초, 다가온 적을 1.5초 묶고 꽃마다 3번까지 초당 피해 2초치 | 4 thorn flowers around you for 8s, root enemies for 1.5s and deal 2s of DPS, up to 3 times per flower | 在周圍4處種下荊棘花8秒，定身靠近的敵人1.5秒並造成DPS×2秒，每朵花最多3次 |
| 1947 | 주변 5.2m 음파 3겹, 적마다 3겹 합쳐 초당 피해 {0}초치, 일반 적은 1.5초 기절하고 밀려남, 엘리트와 보스는 3초 동안 30% 느리게 | 3 sound waves within 5.2m, {0}s of DPS each over all 3, normal enemies are stunned 1.5s and pushed back, elites and bosses slowed 30% for 3s | 周圍5.2m音波3層，每個敵人3層合計DPS×{0}秒，普通敵人暈眩1.5秒並被擊退，精英與魔王3秒內減速30% |

### 파트 11/15

**화면: 게임 데이터: 드래곤 전용 스킬**

| # | 한국어 | English | 中文(繁體) |
|---|---|---|---|
| 1948 | 주변 5.5m 적마다 초당 피해 {0}초치, 밀쳐내고 나무 파편이 범위 밖 적에게도 튐 | {0}s of DPS to each enemy within 5.5m, pushes back, and wood shards fly to enemies outside | 對周圍5.5m的每個敵人造成DPS×{0}秒，擊退並讓木破片飛向範圍外的敵人 |
| 1949 | 주변 5.6m 적마다 초당 피해 {0}초치, 일반 적은 2.5초 얼고 4초 동안 50% 느려짐 | {0}s of DPS to each enemy within 5.6m, normal enemies freeze 2.5s and slow 50% for 4s | 對周圍5.6m的每個敵人造成DPS×{0}秒，普通敵人冰凍2.5秒並在4秒內減速50% |
| 1950 | 주변 5.8m 충격파, 적마다 초당 피해 {0}초치, 밀쳐냄 | A 5.8m shockwave, {0}s of DPS each, pushes back | 周圍 5.8m 衝擊波，對每個敵人造成 DPS×{0}秒並擊退 |
| 1951 | 주변 5m 모래 늪 6초, 안의 적은 50% 느려지고 주는 피해 −20%, 머문 적마다 초당 피해 {0}초치 | A 5m quicksand for 6s, enemies inside slow 50% and deal −20% damage, {0}s of DPS each | 周圍5m流沙持續6秒，其中的敵人減速50%、造成傷害 −20%，停留的每個敵人DPS×{0}秒 |
| 1952 | 주변 5m 적마다 초당 피해 {0}초치, 모두 합쳐 최대 {1}초치, 화상까지 | {0}s of DPS to each enemy within 5m, up to {1}s in total, plus Burn | 對周圍5m的每個敵人造成DPS×{0}秒，合計上限DPS×{1}秒，並附加燒傷 |
| 1953 | 주변 6.2m 적마다 초당 피해 {0}초치, 3초 감전 | {0}s of DPS to each enemy within 6.2m, Shock for 3s | 對周圍 6.2m 內每個敵人造成 DPS×{0}秒，感電 3 秒 |
| 1954 | 주변을 느리게, 일반 적은 얼림 | Slow nearby enemies, freeze normal ones | 使周圍敵人緩速，並冰凍普通敵人 |
| 1955 | 최대 HP {0}% 회복, {1}초 동안 받는 피해 −{2}%, 주변 3m 밀쳐냄 | Heal {0}% max HP, take −{2}% damage for {1}s, push back within 3m | 回復最大HP {0}%，{1}秒內受到傷害 −{2}%，擊退周圍3m |
| 1956 | 적이 많은 곳에 시계 폭탄, 3초 뒤 2.6m 폭발, 적마다 초당 피해 2.5초치 | A clock bomb where enemies gather explodes 3s later in 2.6m for 2.5s of DPS each | 在敵人密集處放置時鐘炸彈，3秒後2.6m爆炸，對每個敵人造成DPS×2.5秒 |
| 1957 | 적이 많은 곳에 3m 블랙홀 2.5초, 일반 적을 가운데로 끌어당기며 적마다 초당 피해 4초치, 엘리트와 보스는 안 끌려옴 | A 3m black hole for 2.5s where enemies gather, pulls normal enemies in for 4s of DPS each, elites and bosses are not pulled | 在敵人密集處產生3m黑洞2.5秒，將普通敵人吸向中心並對每個敵人造成DPS×4秒，精英與魔王不會被吸入 |
| 1958 | 바라보는 쪽으로 길이 14m 폭 4.4m 극광, 적마다 초당 피해 6초치 | An aurora 14m long and 4.4m wide sweeps ahead for 6s of DPS each | 朝面向方向放出長14m、寬4.4m的極光，對每個敵人造成DPS×6秒 |
| 1959 | 독의 영역 | Poison Domain | 劇毒領域 |
| 1960 | 범위 내 연쇄 전격 | Chain lightning in range | 範圍內連鎖電擊 |
| 1961 | 분신 유지 | Clone Duration | 分身持續 |
| 1962 | 블랙홀 유지 | Black Hole Duration | 黑洞持續 |
| 1963 | 사방으로 퍼지는 포효 3겹 | 3 roars spreading in all directions | 向四方擴散的咆哮 3 層 |
| 1964 | 암흑 빔 | Dark Beam | 黑暗光束 |
| 1965 | 얼음 감옥 | Ice Prison | 冰之牢獄 |
| 1966 | 일시적 피해 감소 | Temporary DMG reduction | 暫時減傷 |
| 1967 | 일정 시간 독구름 생성 | Spawns a poison cloud for a while | 一段時間內產生毒雲 |
| 1968 | 전방 관통 광역 공격 | Piercing frontal AoE | 前方貫穿範圍攻擊 |
| 1969 | 전방 넓은 파도 공격 | Wide frontal wave attack | 前方大範圍波浪攻擊 |
| 1970 | 주변 광역 화염 피해 | AoE fire damage around you | 對周圍造成大範圍火焰傷害 |
| 1971 | 주변 베기 + 준 피해만큼 회복 | Slash around you + heal for DMG dealt | 斬擊周圍 + 依造成傷害回復 |
| 1972 | 주변에 모래 늪 | Sand mire around you | 周圍形成流沙沼澤 |
| 1973 | 중력 붕괴 | Gravity Collapse | 重力崩塌 |
| 1974 | 질주 추가 | Extra Dash | 額外衝刺 |
| 1975 | 짧은 시간 추가 마력탄 | Extra arcane bolts for a short time | 短時間內追加魔力彈 |
| 1976 | 천둥 폭발 | Thunder Burst | 雷霆爆發 |
| 1977 | 폭풍의 질주 | Storm Dash | 風暴疾馳 |
| 1978 | 하늘에서 강철 검이 떨어짐 | Steel swords fall from the sky | 鋼鐵之劍從天而降 |
| 1979 | 화염 폭풍 | Firestorm | 火焰風暴 |
| 1980 | 넓은 충격 | Wide Shock | 寬廣衝擊 |
| 1981 | 포탑 여러 대가 집중 포격 | Several turrets focus fire | 多座砲塔集中砲擊 |
| 1982 | 거대한 고목이 솟아 주변을 휩쓸고 파편을 흩뿌림 | A giant ancient tree rises, sweeping the area and scattering splinters | 巨大古樹拔地而起，橫掃周圍並四散破片 |
| 1983 | 망치로 바닥을 내리쳐 넓은 충격파 | Slams the ground with the hammer for a wide shockwave | 用鐵鎚重擊地面，發出大範圍衝擊波 |
| 1984 | 전방 넓은 범위에 거대한 수정 기둥 | Giant crystal pillars across a wide area ahead | 前方大範圍升起巨大水晶柱 |

**화면: 게임 데이터: 레벨업 카드**

| # | 한국어 | English | 中文(繁體) |
|---|---|---|---|
| 1985 | {0}마리 연쇄, 피해 {1} | Chains {0} enemies, DMG {1} | 連鎖{0}隻，傷害 {1} |
| 1986 | 경험치 획득량 +6% | XP gain +6% | 經驗值獲得量 +6% |
| 1987 | 공격 범위 +6% | Attack Range +6% | 攻擊範圍 +6% |
| 1988 | 0.3초 뒤 화염 한 번 더 | One more blast 0.3s later | 0.3秒後再噴一次火焰 |
| 1989 | 가까운 적에게 얼음 파편, 피해 {0}, 맞으면 {1} 느려짐 | Ice shard at the nearest enemy, damage {0}, slows {1} on hit | 向最近的敵人射出冰晶破片，傷害 {0}，命中時減速 {1} |
| 1990 | 범위와 각도 +20% | Area and angle +20% | 範圍與角度 +20% |
| 1991 | 스킬 재사용 대기 −5%, 기본 공격은 빼고 | Skill cooldown −5%, not Basic Attack | 技能冷卻 −5%，不含普通攻擊 |
| 1992 | 스킬 피해 +8%, 기본 공격은 빼고 | Skill damage +8%, not Basic Attack | 技能傷害 +8%，不含普通攻擊 |
| 1993 | 적 {0}마리 사이를 튀는 번개, 피해 {1} | Lightning bounces between {0} enemies, damage {1} | 在 {0} 個敵人間彈跳的閃電，傷害 {1} |
| 1994 | 주위를 도는 보주 1개, 닿으면 피해 {0} | 1 orb circles you, damage {0} on touch | 1顆環繞你的寶珠，碰到造成{0}傷害 |
| 1995 | 최대 HP +10%, 늘어난 만큼 회복 | Max HP +10%, heals the added amount | 最大HP +10%，並回復增加的量 |
| 1996 | 치명타 확률 +3%, 치명타는 150% 피해 | Crit chance +3%, crits deal 150% damage | 爆擊率 +3%，爆擊造成150%傷害 |
| 1997 | 피해 {0}, 범위와 밀쳐내기 증가, 간격 {1} | Damage {0}, more area and push, interval {1} | 傷害 {0}，範圍與擊退提升，間隔 {1} |
| 1998 | 화상, 3초 동안 초당 공격력 20%, 3번까지 겹침 | Burn, 20% ATK per second for 3s, stacks up to 3 | 燒傷，3 秒內每秒造成攻擊力 20%，最多疊加 3 層 |
| 1999 | {0}마다 앞쪽으로 화염, 피해 {1} | Fire ahead every {0}, damage {1} | 每{0}向前方噴火，傷害{1} |
| 2000 | {0}마다 적이 몰린 곳에 운석, 피해 {1} | Meteor where enemies gather every {0}, damage {1} | 每 {0} 往敵人密集處降下隕石，傷害 {1} |
| 2001 | {0}마다 주변 회오리로 적을 밀쳐냄, 피해 {1} | Whirlwind pushes nearby enemies every {0}, damage {1} | 每 {0} 以周圍旋風擊退敵人，傷害 {1} |
| 2002 | 받는 피해 −4% | Damage Taken −4% | 受到傷害 −4% |
| 2003 | 보주 {0}개, 피해 {1}, 더 빠르게 회전 | {0} orbs, {1} damage, faster spin | 寶珠 {0} 顆，傷害 {1}，旋轉更快 |
| 2004 | 용의 만찬 | Dragon's Feast | 龍之盛宴 |
| 2005 | 이동 속도 +5% | Move Speed +5% | 移動速度 +5% |
| 2006 | 체력 30% 회복 | Restore 30% HP | 恢復30%生命值 |
| 2007 | 폭풍의 날개 | Storm Wings | 風暴之翼 |
| 2008 | 피해량 +20% | Damage +20% | 傷害量 +20% |

**화면: 게임 데이터: 룬**

| # | 한국어 | English | 中文(繁體) |
|---|---|---|---|
| 2009 | HP 50% 이하일 때 피해 | Damage at ≤50% HP | HP 50%以下時傷害 |
| 2010 | 스킬 재사용 대기시간 감소 | Skill Cooldown Reduction | 技能冷卻時間縮短 |
| 2011 | 액티브 스킬 추가 발동 확률 | Active Skill Extra Cast Chance | 主動技能額外發動機率 |
| 2012 | 연쇄 피해 감소 완화 | Chain Falloff Reduction | 減緩連鎖傷害衰減 |
| 2013 | 처치 시 HP 2% 회복 확률 | 2% HP heal chance on kill | 擊敗時有機率回復2% HP |

**화면: 게임 데이터: 룬(특수 스킬)**

| # | 한국어 | English | 中文(繁體) |
|---|---|---|---|
| 2014 | 10초마다 주변 3m 피해(공격력 150%) | Every 10s, 3m DMG around you (150% ATK) | 每10秒對周圍3m造成傷害（攻擊力150%） |
| 2015 | 15초마다 3초 동안 받는 피해 −40% | Every 15s, −40% DMG taken for 3s | 每15秒，3秒內受到的傷害 −40% |
| 2016 | 20초마다 6초 동안 공격력 +25% | Every 20s, +25% ATK for 6s | 每20秒，6秒內攻擊力 +25% |
| 2017 | HP 50% 이하일 때 피해 +20% | +20% DMG at 50% HP or less | HP 50%以下時傷害 +20% |
| 2018 | 고대의 눈 | Ancient Eye | 遠古之眼 |
| 2019 | 골드 획득 보너스 | Gold bonus | 金幣獲得加成 |
| 2020 | 공격 주기 −8% | Attack cycle −8% | 攻擊週期 −8% |
| 2021 | 낮은 HP에서 공격력 증가 | ATK up at low HP | 低 HP 時攻擊力提升 |
| 2022 | 둔화 세기 +30% | Slow strength +30% | 緩速強度 +30% |
| 2023 | 마력 폭발 | Arcane Burst | 魔力爆發 |
| 2024 | 맹독의 낙인 | Toxic Brand | 劇毒烙印 |
| 2025 | 번개 연쇄 횟수 증가 | More lightning chains | 閃電連鎖次數增加 |
| 2026 | 스킬 쿨타임 감소 | Skill cooldown down | 技能冷卻縮短 |
| 2027 | 액티브 스킬 발동 시 15% 확률로 한 번 더 | 15% chance to trigger Active skills again | 主動技能發動時有 15% 機率再發動一次 |
| 2028 | 액티브·전용 액티브 재사용 대기시간 −10% | Active · Signature cooldown −10% | 主動技能·專屬主動技能冷卻時間 −10% |
| 2029 | 연쇄 공격 +1회 | Chain +1 | 連鎖攻擊 +1次 |
| 2030 | 용의 분노 | Dragon's Fury | 龍之憤怒 |
| 2031 | 이동·공격속도 증가 | Move · attack speed up | 移動·攻擊速度提升 |
| 2032 | 이동속도 +8%, 기본 공격 주기 −8% | Move Speed +8%, Basic Attack interval −8% | 移動速度 +8%，普通攻擊間隔 −8% |
| 2033 | 일부 스킬 추가 발동 | Some skills trigger extra | 部分技能額外觸發 |
| 2034 | 일정 시간 공격력 증가 | ATK up for a duration | 一段時間內攻擊力提升 |
| 2035 | 일정 확률 HP 회복 | Chance to restore HP | 一定機率恢復 HP |
| 2036 | 적 둔화 강화 | Stronger enemy Slow | 對敵人的緩速效果強化 |
| 2037 | 전투 골드 +10% | Battle Gold +10% | 戰鬥金幣 +10% |
| 2038 | 주변 광역 피해 | AoE damage around you | 對周圍造成範圍傷害 |
| 2039 | 중독 시간 +50% | Poison duration +50% | 中毒時間 +50% |
| 2040 | 중독 지속시간 증가 | Longer Poison | 延長中毒時間 |
| 2041 | 짧은 시간 피해 감소 | Brief DMG reduction | 短時間減傷 |
| 2042 | 처치 시 2% 확률로 최대 HP 2% 회복 | 2% chance on kill to restore 2% max HP | 擊殺時有2%機率回復2%最大HP |
| 2043 | 최대 HP +10%(드래곤은 밀려나지 않아 넉백 저항은 효과 없음) | Max HP +10% (dragons can't be knocked back, so knockback resist has no effect) | 最大HP +10%（巨龍不會被推開，因此擊退抗性無效） |
| 2044 | 최대 HP·넉백 저항 | Max HP · Knockback resist | 最大 HP·擊退抗性 |
| 2045 | 치명타 확률 +8%p | Crit Rate +8%p | 爆擊率 +8%p |
| 2046 | 치명타 확률 증가 | Crit Rate up | 爆擊機率提升 |
| 2047 | 쿨타임 감소 | Cooldown Reduction | 冷卻縮減 |
| 2048 | 폭풍의 축복 | Storm's Blessing | 風暴祝福 |
| 2049 | 화상 피해 +50% | Burn damage +50% | 燒傷傷害 +50% |
| 2050 | 화상 피해 강화 | Stronger Burn | 燒傷傷害強化 |

**화면: 게임 데이터: 매우 어려움 단계**

| # | 한국어 | English | 中文(繁體) |
|---|---|---|---|
| 2051 | 보스 공격 범위 +10%(예고 시간 그대로) | Boss attack range +10% (same warning time) | 魔王攻擊範圍 +10%（預警時間不變） |
| 2052 | 검은 서막 | Black Prelude | 黑色序幕 |
| 2053 | 이중 협공 | Double Pincer | 雙重夾擊 |
| 2054 | 불타는 전장 | Burning Battlefield | 燃燒戰場 |
| 2055 | 쌍둥이의 분노 | Wrath of the Twins | 雙子之怒 |
| 2056 | 두 왕의 결투 | Duel of Two Kings | 雙王決鬥 |
| 2057 | 끝없는 추격 | Endless Chase | 無盡追擊 |
| 2058 | 완전 포위 | Total Siege | 完全包圍 |
| 2059 | 재의 들판 | Fields of Ash | 灰燼原野 |
| 2060 | 붉은 오라 | Crimson Aura | 深紅氣場 |
| 2061 | 쌍왕 격돌 | Clash of Twin Kings | 雙王激戰 |
| 2062 | 조여 오는 벽 | Closing Walls | 逼近的牆壁 |
| 2063 | 반격의 반격 | Counter to the Counter | 反擊的反擊 |
| 2064 | 생존 한계 | Survival Limit | 生存極限 |
| 2065 | 폭풍 쌍격 | Twin Tempest | 風暴雙擊 |
| 2066 | 광기의 전장 | Battlefield of Madness | 瘋狂戰場 |
| 2067 | 메아리 지옥 | Echo Inferno | 回響煉獄 |
| 2068 | 지휘관의 최후 | The Commanders' End | 指揮官的末路 |
| 2069 | 절망의 생존 | Survive the Despair | 絕望生存 |
| 2070 | 마지막 관문 | The Last Gate | 最後關口 |
| 2071 | + 보스 50% 가속 | + Boss speeds up at 50% | + 魔王 50% 時加速 |
| 2072 | + 보스 범위 +10% | + Boss area +10% | + 魔王範圍 +10% |
| 2073 | + 엘리트 강화·보스 범위 +10% | + Elite enrage · Boss area +10% | + 精英強化·魔王範圍 +10% |
| 2074 | + 보스 광폭화·엘리트 강화·범위 +10% | + Boss enrage · Elite enrage · Area +10% | + 魔王暴走·精英強化·範圍 +10% |
| 2075 | 균열의 해안 | Rift Coast | 裂隙海岸 |
| 2076 | 와류 지옥 | Maelstrom Inferno | 漩渦煉獄 |
| 2077 | 심연의 쌍왕 | Twin Kings of the Abyss | 深淵雙王 |
| 2078 | 폭풍 회로 | Storm Circuit | 風暴迴路 |
| 2079 | 유리 지옥 | Glass Inferno | 玻璃煉獄 |
| 2080 | 거울 지옥 | Mirror Inferno | 鏡之煉獄 |
| 2081 | 정오의 지옥 | Noon Inferno | 正午煉獄 |
| 2082 | 모래 무덤 | Sand Grave | 沙之墓 |
| 2083 | 추락하는 하늘 | Falling Sky | 墜落的天空 |
| 2084 | 꿈의 끝 | Dream's End | 夢之盡頭 |
| 2085 | 녹슨 톱니 지옥 | Rusted Gear Inferno | 鏽蝕齒輪煉獄 |
| 2086 | 용광로 지옥 | Furnace Inferno | 熔爐煉獄 |
| 2087 | 병기고 지옥 | Armory Inferno | 兵工廠煉獄 |
| 2088 | 시계탑 지옥 | Clocktower Inferno | 鐘樓煉獄 |
| 2089 | 멈춘 심장 | The Stopped Heart | 停止的心臟 |
| 2090 | 풀려난 사슬 | Unbound Chains | 解放之鎖 |
| 2091 | 풀려난 사슬 지옥 | Unbound Chains Inferno | 解放鎖鏈地獄 |
| 2092 | 납골당 지옥 | Ossuary Inferno | 納骨堂煉獄 |
| 2093 | 망각의 강 지옥 | Oblivion River Inferno | 遺忘之河煉獄 |
| 2094 | 마지막 봉인 지옥 | Last Seal Inferno | 最後封印地獄 |

**화면: 게임 데이터: 보스 2페이즈**

| # | 한국어 | English | 中文(繁體) |
|---|---|---|---|
| 2095 | 가시뿌리 폭발(6방향 직선) | Thornroot Burst (6-way lines) | 荊棘根爆發（6方向直線） |
| 2096 | 눈보라 강림(주변 7곳·둔화) | Blizzard Descent (7 spots around · Slow) | 暴風雪降臨（周圍7處·緩速） |
| 2097 | 달그림자 소용돌이(회전 탄막 3번) | Moonshadow Vortex (3 spinning barrages) | 月影漩渦（旋轉彈幕3次） |
| 2098 | 마수왕의 포효(연속 고리 3번) | Beast King's Roar (3 rings in a row) | 魔獸王咆哮（連續環形攻擊3次） |
| 2099 | 망령 진군(연속 고리 3번) | Wraith March (3 rings in a row) | 亡靈進軍（連續環形攻擊3次） |
| 2100 | 봉인 해방(연속 고리 4번) | Seal Release (4 rings in a row) | 封印解放（連續環形攻擊4次） |
| 2101 | 빙결 가시길(이어지는 얼음 가시 6곳·둔화) | Frost Spike Trail (6 ice spikes in a line · Slow) | 冰凍荊棘路（連成一線的 6 根冰刺·緩速） |
| 2102 | 서리 팔방검(8방향 직선) | Frost Eightfold Blade (8-way lines) | 冰霜八方劍（8 方向直線） |
| 2103 | 수정 공명(연속 고리 3번) | Crystal Resonance (3 rings in a row) | 水晶共鳴（連續環形攻擊3次） |
| 2104 | 영혼 소용돌이(회전 탄막 3번) | Soul Vortex (3 spinning barrages) | 靈魂漩渦（旋轉彈幕3次） |
| 2105 | 용광로 분출(회전 탄막 3번, 12발) | Furnace Eruption (3 spinning barrages, 12 shots) | 熔爐噴發（旋轉彈幕3次，12發） |
| 2106 | 용염 행진(이어지는 화염 7곳) | Dragonflame March (7 flames in a line) | 龍焰行進（連續火焰7處） |
| 2107 | 유성우(주변 8곳) | Meteor Shower (8 spots around) | 流星雨（周圍 8 處） |
| 2108 | 저주왕의 칙령(회전 탄막 3번) | Cursed King's Decree (3 spinning barrages) | 詛咒王敕令（旋轉彈幕3次） |
| 2109 | 저주의 행렬(이어지는 저주 폭발 7곳) | Procession of Curses (7 curse blasts in a line) | 詛咒行列（連續7處詛咒爆炸） |
| 2110 | 전군 돌격(드래곤 쪽으로 이어지는 폭격 6곳) | All-Out Charge (6 strikes toward the dragon) | 全軍突擊（朝巨龍連續轟炸 6 處） |
| 2111 | 태양 광휘(8방향 빛줄기) | Solar Radiance (8-way light beams) | 太陽光輝（8 方向光束） |
| 2112 | 포자 대폭발(주변 6곳·둔화) | Spore Burst (6 spots around · Slow) | 孢子大爆發（周圍6處·緩速） |
| 2113 | 피의 울부짖음(고리 충격파) | Blood Howl (ring shockwave) | 血之嚎叫（環形衝擊波） |
| 2114 | 화염 팔방참(8방향 직선) | Flame Eightfold Slash (8-way lines) | 火焰八方斬（8 方向直線） |
| 2115 | 엇갈린 닻(진자 5번) | Crossed Anchors (5 swings) | 交錯之錨（擺盪 5 次） |

### 파트 12/15

**화면: 게임 데이터: 보스 2페이즈**

| # | 한국어 | English | 中文(繁體) |
|---|---|---|---|
| 2116 | 대와류(회전 탄막) | Great Maelstrom (spiral barrage) | 大漩渦（旋轉彈幕） |
| 2117 | 산란기(새끼 5) | Spawning Season (5 hatchlings) | 產卵期（5隻幼體） |
| 2118 | 폭풍 회로(8방향 직선) | Storm Circuit (8-way lines) | 風暴迴路（8 方向直線） |
| 2119 | 독침 폭우(흩어진 원 7) | Stinger Downpour (7 scattered circles) | 毒刺暴雨（分散圓圈7） |
| 2120 | 거울의 미궁(분신) | Mirror Maze (clones) | 鏡之迷宮（分身） |
| 2121 | 정오의 심판(안전 원) | Noon Judgment (safe circle) | 正午審判（安全圈） |
| 2122 | 왕릉의 폭풍(이어지는 원 7) | Tomb Storm (7 chained circles) | 王陵風暴（連續圓圈7） |
| 2123 | 역류하는 하늘(회전 탄막 4) | Reversing Sky (4 spiral waves) | 逆流之天（旋轉彈幕4） |
| 2124 | 꿈의 붕괴(3페이즈) | Dream Collapse (3 phases) | 夢境崩塌（3 階段） |
| 2125 | 톱니 팔방참(8방향 직선) | Gear Octaslash (8-way lines) | 齒輪八方斬（8方向直線） |
| 2126 | 증기 분출(회전 탄막 3번) | Steam Burst (3 spinning barrages) | 蒸氣噴發（旋轉彈幕3次） |
| 2127 | 포격 행진(이어지는 폭격 6곳) | Barrage March (6 chained blasts) | 砲擊行進（連續轟炸6處） |
| 2128 | 종소리(연속 고리 3번) | Toll of Bells (3 rings in a row) | 鐘聲（連續光環 3 次） |
| 2129 | 증기 팔방포(8방향 직선) | Steam Octacannon (8-way lines) | 蒸氣八方砲（8方向直線） |
| 2130 | 봉인 말뚝(흩어진 원 5) | Seal Stakes (5 scattered circles) | 封印樁（分散圓圈5） |
| 2131 | 메아리 소용돌이(회전 탄막 4) | Echo Vortex (4 spinning barrages) | 回音漩渦（旋轉彈幕4） |
| 2132 | 뼈 창 행렬(이어지는 직선 3) | Bone Spear March (3 chained lines) | 骨矛行列（連續直線3） |
| 2133 | 대잠행(솟구침 4번) | Great Burrow (4 eruptions) | 大潛行（噴發 4 次） |
| 2134 | 봉인 붕괴(3페이즈) | Seal Collapse (phase 3) | 封印崩毀（第 3 階段） |

**화면: 게임 데이터: 선물 캠페인**

| # | 한국어 | English | 中文(繁體) |
|---|---|---|---|
| 2135 | Dragon Force 출시 기념 선물 | Dragon Force Launch Gift | 巨龍特攻隊 上市紀念禮物 |
| 2136 | [시험] 운영자 루비 선물 | [Test] Admin Ruby Gift | [測試] 營運團隊紅寶石禮物 |
| 2137 | [시험] 점검 보상 골드 | [Test] Maintenance Gold | [測試] 維護補償金幣 |
| 2138 | [시험] 행동력 선물 | [Test] Energy Gift | [測試] 體力禮物 |
| 2139 | 개발용 시험 선물입니다. | This is a test gift for development. | 這是開發用的測試禮物。 |
| 2140 | 드래곤 특공대의 첫 모험을 함께해 주셔서 감사합니다! 출시 기념 루비 1,000개를 받아 주세요. | Thank you for joining Dragon Force on its first adventure! Please accept 1,000 Rubies to celebrate our launch. | 感謝你和巨龍特攻隊一起展開第一場冒險！請收下上線紀念紅寶石1,000個。 |

**화면: 게임 데이터: 스킨**

| # | 한국어 | English | 中文(繁體) |
|---|---|---|---|
| 2141 | 그림자 발자국 | Shadow Steps | 暗影足跡 |
| 2142 | 꽃잎 발자국 | Petal Steps | 花瓣足跡 |
| 2143 | 눈꽃 결정이 반짝이는 하늘빛 망토 | A sky-blue cape glittering with snow crystals | 雪花結晶閃耀的天藍色披風 |
| 2144 | 반짝이는 별가루가 흩날린다 | Sparkling stardust scatters | 閃耀的星塵四處飄散 |
| 2145 | 밤하늘처럼 별이 흐르는 망토 | A cape with stars flowing like the night sky | 星光如夜空般流動的披風 |
| 2146 | 번개 발자국 | Lightning Steps | 閃電足跡 |
| 2147 | 별가루 발자국 | Stardust Steps | 星塵足跡 |
| 2148 | 별빛 망토 | Starlight Cape | 星光披風 |
| 2149 | 보랏빛 연기가 남았다 사라진다 | Violet smoke lingers, then fades | 紫色煙霧殘留後消散 |
| 2150 | 분홍 꽃잎이 흩어진다 | Pink petals scatter | 粉紅花瓣四散飄落 |
| 2151 | 불꽃 발자국 | Flame Steps | 火焰足跡 |
| 2152 | 불꽃왕의 망토 | Flame King's Cape | 火焰王披風 |
| 2153 | 서리 발자국 | Frost Steps | 冰霜足跡 |
| 2154 | 서리 왕관 망토 | Frost Crown Cape | 霜冠披風 |
| 2155 | 지나간 자리에 눈꽃이 피었다 녹는다 | Snowflakes bloom and melt in your wake | 走過的地方會綻放雪花再融化 |
| 2156 | 지나간 자리에 작은 불꽃이 남는다 | Small flames linger in your wake | 經過之處留下小火焰 |
| 2157 | 진홍 비단에 금실 불꽃 무늬 | Crimson silk with gold-thread flame patterns | 深紅絲綢繡上金線火焰紋 |
| 2158 | 푸른 전기 불꽃이 튄다 | Blue sparks crackle | 藍色電光四濺 |
| 2159 | 성야의 망토 | Holy Night Cape | 聖夜披風 |
| 2160 | 극광 발자국 | Aurora Footprints | 極光足跡 |
| 2161 | 황금 종 발자국 | Golden Bell Footprints | 金鐘足跡 |
| 2162 | 눈꽃 털 장식과 금빛 별이 수놓인 초록 벨벳 망토 | Green velvet cape with snowy fur trim and golden stars | 綴有雪花造型毛飾與金色星星刺繡的綠色絲絨披風 |
| 2163 | 초록·보랏빛 오로라가 물결친다 | Green and violet aurora ripples behind you | 綠紫色極光如波浪起伏 |
| 2164 | 반짝이는 금빛 종이 딸랑인다 | Shiny golden bells jingle as you fly | 閃亮的金鈴叮噹作響 |

**화면: 게임 데이터: 어려움 단계**

| # | 한국어 | English | 中文(繁體) |
|---|---|---|---|
| 2165 | 강화 엘리트 | Empowered Elite | 強化精英 |
| 2166 | 광폭화 전투 | Berserk Battle | 狂暴化戰鬥 |
| 2167 | 두 번째 엘리트 2마리(다른 위치·시간차) | Second Elite x2 (different spots, staggered) | 第二波精英2隻（不同位置·錯開時間） |
| 2168 | 두 보스의 등장 | Twin Bosses Arrive | 兩位魔王登場 |
| 2169 | 보스 2마리 · 50% 강화 · 한 마리 처치 시 최종 광폭화 | 2 Bosses · Empowered at 50% · Final berserk when one falls | 魔王 2 隻 · 50% 時強化 · 擊敗其中一隻時最終狂暴 |
| 2170 | 보스 2마리 · 한 마리 처치 시 남은 보스 공격속도 +10% | 2 Bosses · Survivor gains +10% attack speed when one falls | 魔王 2 隻 · 擊敗其中一隻時，剩下的魔王攻擊速度 +10% |
| 2171 | 보스 2마리 서로 다른 패턴 · 한 마리 처치 시 +15% | 2 Bosses with different patterns · +15% when one falls | 魔王 2 隻，招式各不相同 · 擊敗其中一隻時 +15% |
| 2172 | 보스 2마리 패턴 번갈아 · 각 60% | 2 Bosses alternate patterns · 60% HP each | 2隻魔王輪流使用招式 · 各60% |
| 2173 | 보스 2마리(양쪽 등장, 공격 번갈아) · 각 체력 65% | 2 Bosses (both sides, alternating attacks) · 65% HP each | 魔王 2 隻（兩側登場，輪流攻擊） · 各 65% 生命值 |
| 2174 | 보스 2마리: 근거리 담당 · 원거리 담당 · 각 60% | 2 Bosses: melee · ranged · 60% HP each | 魔王 2 隻：近戰 · 遠程 · 各 60% HP |
| 2175 | 보스 HP 40% 이하 광폭화(공격속도 +15%) | Boss berserks at ≤40% HP (+15% attack speed) | 魔王 HP 40% 以下狂暴化（攻擊速度 +15%） |
| 2176 | 보스 HP 50% 이하 공격 간격 −10% | Boss attack interval −10% at ≤50% HP | 魔王HP 50%以下時攻擊間隔 −10% |
| 2177 | 보스 HP 70%·35%에서 범위 공격(안전지대 있음) | Boss area attack at 70%·35% HP (safe zone provided) | 魔王 HP 70%·35% 時發動範圍攻擊（有安全區） |
| 2178 | 보스 공격 뒤 잠시 남는 위험 지대 | Boss attacks leave lingering danger zones | 魔王攻擊後會短暫留下危險區域 |
| 2179 | 보스 원거리 공격이 부채꼴로(+2발) | Boss ranged attacks fan out (+2 shots) | 魔王遠程攻擊呈扇形（+2發） |
| 2180 | 보스 일부 공격 연속 2회 | Some boss attacks hit twice in a row | 魔王部分攻擊連續 2 次 |
| 2181 | 생존의 시험 | Trial of Survival | 生存試煉 |
| 2182 | 쌍둥이 엘리트 | Twin Elites | 雙子精英 |
| 2183 | 압박의 시작 | The Pressure Begins | 壓迫開始 |
| 2184 | 엘리트 2마리 좌우 협공(공격 간격 분리) | 2 Elites flank from left and right (staggered attacks) | 2隻精英從左右夾擊（攻擊時間錯開） |
| 2185 | 엘리트 2마리씩 · 한 마리 처치 시 남은 엘리트 +10% 속도 | 2 Elites each · Survivor gains +10% speed when one falls | 精英每次2隻 · 擊敗一隻時剩下的精英速度 +10% |
| 2186 | 엘리트 HP 50% 이하 공격 주기 −10%(붉은 오라) | Elite attack cycle −10% at ≤50% HP (red aura) | 精英 HP 50% 以下攻擊間隔 −10%（紅色光環） |
| 2187 | 엘리트 공격 뒤 짧은 지연 2차 공격 | Elite attacks followed by a delayed 2nd strike | 精英攻擊後短暫延遲發動第2次攻擊 |
| 2188 | 엘리트 추격속도 +10% | Elite chase speed +10% | 精英追擊速度 +10% |
| 2189 | 엘리트가 번갈아 주기적 범위 공격 | Elites take turns with periodic area attacks | 精英輪流發動週期性範圍攻擊 |
| 2190 | 엘리트의 반격 | Elite Counterattack | 精英的反擊 |
| 2191 | 위험한 전장 | Perilous Battlefield | 危險戰場 |
| 2192 | 이중 보스 격돌 | Double Boss Clash | 雙魔王激戰 |
| 2193 | 좁아진 전장 | Shrinking Battlefield | 縮小的戰場 |
| 2194 | 지휘관의 협공 | Commanders' Pincer | 指揮官的夾擊 |
| 2195 | 첫 번째 시련 | The First Trial | 第一道試煉 |
| 2196 | 최종 관문 | The Final Gate | 最終關口 |
| 2197 | 최후의 생존 | Last Survival | 最後的生存 |
| 2198 | 추격전 | The Chase | 追擊戰 |
| 2199 | 포위 공격 | Under Siege | 包圍攻擊 |
| 2200 | 폭풍 협공 | Storm Pincer | 風暴夾擊 |
| 2201 | 협공의 시작 | The Pincer Begins | 夾擊開始 |
| 2202 | 폭풍의 해안 | Storm Coast | 風暴海岸 |
| 2203 | 소용돌이 협공 | Whirlpool Pincer | 漩渦夾擊 |
| 2204 | 심해의 쌍왕 | Twin Kings of the Deep | 深海雙王 |
| 2205 | 번개의 공명 | Lightning Resonance | 閃電共鳴 |
| 2206 | 유리 관문 | Glass Gate | 玻璃關口 |
| 2207 | 신기루 쌍왕 | Twin Mirage Kings | 蜃景雙王 |
| 2208 | 정오의 가속 | Noon Acceleration | 正午加速 |
| 2209 | 왕릉의 쌍둥이 | Twins of the Tomb | 王陵雙子 |
| 2210 | 뒤집힌 탄막 | Inverted Barrage | 顛倒彈幕 |
| 2211 | 꿈의 종언 | End of the Dream | 夢之終焉 |
| 2212 | 보스 2마리: 근거리·원거리 · 한 마리 처치 시 +10% | 2 Bosses: Melee & Ranged · +10% when one falls | 魔王 2 隻：近戰·遠程 · 擊敗其中一隻時 +10% |
| 2213 | 보스 HP 70%·40%에서 범위 공격(안전지대 있음) | Boss area attacks at 70% & 40% HP (safe zone included) | 魔王 HP 70%·40% 時發動範圍攻擊（有安全區） |
| 2214 | 3페이즈 최종보스 · 엘리트 지연 2차 공격 | 3-phase final boss · Elites strike twice with a delay | 3 階段最終魔王 · 精英延遲發動第二次攻擊 |
| 2215 | 녹슨 톱니의 시련 | Trial of Rusted Gears | 鏽蝕齒輪的試煉 |
| 2216 | 꺼지지 않는 용광로 | Undying Furnace | 永不熄滅的熔爐 |
| 2217 | 병기고의 쌍왕 | Twin Lords of the Armory | 兵工廠雙王 |
| 2218 | 보스 2마리 · 엘리트 HP 50% 이하 공격 주기 −10% | 2 Bosses · Elites attack 10% faster below 50% HP | 魔王 2 隻 · 精英 HP 50% 以下攻擊間隔 −10% |
| 2219 | 시계탑 탄막 | Clocktower Barrage | 鐘樓彈幕 |
| 2220 | 엘리트 지연 2차 공격 | Elite delayed second strike | 精英延遲二次攻擊 |
| 2221 | 울리는 동굴 | Resounding Cavern | 迴盪洞窟 |
| 2222 | 두 여왕의 납골당 | Ossuary of Two Queens | 雙后納骨堂 |
| 2223 | 보스 2마리 서로 다른 패턴 · 한 마리 처치 시 +10% | 2 bosses with different patterns · +10% when one falls | 魔王 2 隻，招式各不相同 · 擊敗其中一隻時 +10% |
| 2224 | 망각의 물살 | Currents of Oblivion | 遺忘激流 |

**화면: 게임 데이터: 연구소 성장**

| # | 한국어 | English | 中文(繁體) |
|---|---|---|---|
| 2225 | 경험치 흡수 강화 | XP Pickup Boost | 經驗值吸收強化 |
| 2226 | 공격력 강화 | Attack Boost | 攻擊力強化 |
| 2227 | 기본 보상 | Base Reward | 基本獎勵 |
| 2228 | 모든 공격 피해 | All Attack Damage | 所有攻擊傷害 |
| 2229 | 보석 획득 반경 | Gem Pickup Radius | 寶石拾取半徑 |
| 2230 | 비행속도 강화 | Flight Speed Boost | 飛行速度強化 |
| 2231 | 생존 보상({0}초) | Survival Reward ({0}s) | 生存獎勵（{0} 秒） |
| 2232 | 생존 보상(클리어: 전체) | Survival Reward (Clear: full) | 生存獎勵（通關：全額） |
| 2233 | 용의 보물 +{0}% | Dragon's Treasure +{0}% | 龍之寶藏 +{0}% |
| 2234 | 주운 골드(일반 적 {0}마리) | Gold Picked Up ({0} normal enemies) | 撿到的金幣（普通敵人{0}隻） |

**화면: 게임 데이터: 영구 성장**

| # | 한국어 | English | 中文(繁體) |
|---|---|---|---|
| 2235 | 1회 튕김 | Bounce x1 | 彈射1次 |
| 2236 | 3번째 공격마다 1.5m 독구름(2.5초) | Every 3rd attack: 1.5m poison cloud (2.5s) | 每第3次攻擊產生1.5m毒雲（2.5秒） |
| 2237 | 4번째 공격마다 2.2m 강철 폭발(150%) | Every 4th attack: 2.2m steel blast (150%) | 每第 4 次攻擊：2.2m 鋼鐵爆炸（150%） |
| 2238 | 4번째 공격마다 2.2m 독 폭발(100%) + 중독 | Every 4th attack: 2.2m poison blast (100%) + Poison | 每第 4 次攻擊：2.2m 毒爆（100%） + 中毒 |
| 2239 | 4번째 공격마다 2.2m 마력 폭발(140%) | Every 4th attack: 2.2m arcane blast (140%) | 每第 4 次攻擊：2.2m 魔力爆炸（140%） |
| 2240 | 4번째 공격마다 2.2m 번개 폭발(130%) + 감전 | Every 4th attack: 2.2m lightning blast (130%) + Shock | 每第 4 次攻擊：2.2m 閃電爆炸（130%） + 感電 |
| 2241 | 4번째 공격마다 2.2m 빛 폭발(130%) | Every 4th attack: 2.2m light blast (130%) | 每第4次攻擊引發2.2m光爆（130%） |
| 2242 | 4번째 공격마다 2.2m 빛 폭발(150%) | Every 4th attack: 2.2m light blast (150%) | 每第4次攻擊引發2.2m光爆（150%） |
| 2243 | 4번째 공격마다 2.2m 시간 폭발(140%) | Every 4th attack: 2.2m time blast (140%) | 每第 4 次攻擊：2.2m 時間爆炸（140%） |
| 2244 | 4번째 공격마다 2.2m 얼음 폭발(120%) + 둔화 | Every 4th attack: 2.2m ice blast (120%) + Slow | 每第 4 次攻擊：2.2m 冰霜爆炸（120%） + 緩速 |
| 2245 | 4번째 공격마다 2.2m 폭풍(110%) | Every 4th attack: 2.2m storm (110%) | 每第4次攻擊引發2.2m風暴（110%） |
| 2246 | 4번째 공격마다 2.4m 극광 폭발(150%) | Every 4th attack: 2.4m aurora blast (150%) | 每第 4 次攻擊：2.4m 極光爆炸（150%） |
| 2247 | 4번째 공격마다 2.4m 꽃 폭발(150%) + 속박 | Every 4th attack: 2.4m flower blast (150%) + Root | 每第 4 次攻擊：2.4m 花爆（150%） + 束縛 |
| 2248 | 4번째 공격마다 2.4m 대지 폭발(120%) + 밀쳐냄 | Every 4th attack: 2.4m earth blast (120%) + knockback | 每第 4 次攻擊：2.4m 大地爆炸（120%） + 擊退 |
| 2249 | 4번째 공격마다 2.4m 암흑 폭발(150%) | Every 4th attack: 2.4m dark blast (150%) | 每第 4 次攻擊：2.4m 黑暗爆發（150%） |
| 2250 | 4번째 공격마다 2.4m 진홍 폭발(160%) | Every 4th attack: 2.4m crimson blast (160%) | 每第 4 次攻擊：2.4m 緋紅爆炸（160%） |
| 2251 | 4번째 공격마다 2.6m 음파 폭발(140%) | Every 4th attack: 2.6m sonic blast (140%) | 每第 4 次攻擊：2.6m 音波爆炸（140%） |
| 2252 | 4번째 공격마다 2.6m 중력 폭발(160%) | Every 4th attack: 2.6m gravity blast (160%) | 每第 4 次攻擊：2.6m 重力爆炸（160%） |
| 2253 | 4번째 공격마다 2.6m 해일(120%) + 둔화 | Every 4th attack: 2.6m tidal wave (120%) + Slow | 每第 4 次攻擊：2.6m 海嘯（120%） + 緩速 |
| 2254 | 4번째 공격마다 첫 적중 지점 2m 폭발(120%) + 화상 | Every 4th attack: 2m blast at first hit (120%) + Burn | 每第 4 次攻擊：首次命中處 2m 爆炸（120%） + 燒傷 |
| 2255 | 4초마다 3.4m 파도(100%) | Every 4s: 3.4m wave (100%) | 每4秒 3.4m 波浪（100%） |
| 2256 | 5번째 공격마다 2.4m 모래 폭발(160%) + 약화 | Every 5th attack: 2.4m sand blast (160%) + Weaken | 每第 5 次攻擊：2.4m 沙塵爆炸（160%） + 虛弱 |
| 2257 | 5초마다 드래곤 주위 3m 파도(80%) | Every 5s: 3m wave around the dragon (80%) | 每5秒在巨龍周圍掀起3m浪潮（80%） |
| 2258 | HP 30% 이하 적 추가 피해 +10%p | +10%p damage to enemies at ≤30% HP | 對HP 30%以下的敵人額外傷害 +10%p |
| 2259 | 감전 강화 | Shock Boost | 感電強化 |
| 2260 | 감전 배율 +50% | Shock multiplier +50% | 感電倍率 +50% |
| 2261 | 감전 폭발 | Shock Burst | 感電爆發 |
| 2262 | 강철 갑주 | Steel Plating | 鋼鐵甲冑 |
| 2263 | 강철 폭풍 | Steel Storm | 鋼鐵風暴 |
| 2264 | 거대 해일 | Great Tidal Wave | 巨大海嘯 |
| 2265 | 고리 간격 −8% | Ring interval −8% | 光環間隔 −8% |
| 2266 | 고리 범위 +15% | Ring range +15% | 光環範圍 +15% |
| 2267 | 고리에 맞은 적 6% 확률 0.8초 기절 | Ring hits: 6% chance to Stun 0.8s | 被光環擊中的敵人有6%機率暈眩0.8秒 |
| 2268 | 공격 간격 −8% | Attack interval −8% | 攻擊間隔 −8% |
| 2269 | 공허 갑주 | Void Plating | 虛空甲冑 |
| 2270 | 관통 +1 | Pierce +1 | 貫穿 +1 |
| 2271 | 관통 +1회 | Pierce +1 | 貫穿 +1次 |
| 2272 | 관통 +2 | Pierce +2 | 貫穿 +2 |
| 2273 | 관통 강화 | Pierce Boost | 貫穿強化 |
| 2274 | 관통 피해↑ | Pierce DMG↑ | 貫穿傷害↑ |
| 2275 | 관통↑ | Pierce↑ | 貫穿↑ |
| 2276 | 광탄 +1 | Light Shot +1 | 輝光彈 +1 |
| 2277 | 광탄 +1발 | Light Shot +1 | 輝光彈 +1發 |
| 2278 | 광탄 피해↑ | Light Shot DMG↑ | 輝光彈傷害↑ |
| 2279 | 구슬 +1 | Orb +1 | 珠子 +1 |
| 2280 | 구슬 +1개 | Orb +1 | 珠子 +1 |
| 2281 | 구슬 피해↑ | Orb DMG↑ | 珠子傷害↑ |
| 2282 | 극광 몸 | Aurora Body | 極光之軀 |

### 파트 13/15

**화면: 게임 데이터: 영구 성장**

| # | 한국어 | English | 中文(繁體) |
|---|---|---|---|
| 2283 | 극광 폭발 | Aurora Burst | 極光爆發 |
| 2284 | 기본 공격 피해 +10% | Basic Attack DMG +10% | 普通攻擊傷害 +10% |
| 2285 | 기본 공격 피해 +15% | Basic Attack DMG +15% | 普通攻擊傷害 +15% |
| 2286 | 기절 확률 | Stun Chance | 暈眩機率 |
| 2287 | 기절 확률 +6%p(전 레벨에 0.8초 기절) | Stun chance +6%p (0.8s Stun at all levels) | 暈眩機率 +6%p（所有等級暈眩 0.8 秒） |
| 2288 | 기절 확률↑ | Stun Chance↑ | 暈眩機率↑ |
| 2289 | 꽃의 생기 | Bloom Vitality | 花之生機 |
| 2290 | 넉백 +30% | Knockback +30% | 擊退 +30% |
| 2291 | 넉백↑ | Knockback↑ | 擊退↑ |
| 2292 | 넓은 고리 | Wide Ring | 寬廣光環 |
| 2293 | 넓은 덩굴 | Wide Vines | 寬廣藤蔓 |
| 2294 | 넓은 베기 | Wide Slash | 寬幅斬擊 |
| 2295 | 넓은 파편 | Wide Shards | 寬幅破片 |
| 2296 | 대지 폭발 | Earth Burst | 大地爆發 |
| 2297 | 던지는 간격 −8% | Throw interval −8% | 投擲間隔 −8% |
| 2298 | 덩굴 피해↑ | Vine DMG↑ | 藤蔓傷害↑ |
| 2299 | 독 피해↑ | Poison DMG↑ | 毒素傷害↑ |
| 2300 | 독 확산 | Poison Spread | 毒素擴散 |
| 2301 | 독액탄 +1 | Venom Shot +1 | 毒液彈 +1 |
| 2302 | 독액탄 +1발 | Venom Shot +1 | 毒液彈 +1發 |
| 2303 | 둔화 세기 +20% | Slow strength +20% | 緩速強度 +20% |
| 2304 | 둔화·빙결 시간 +30% | Slow·Freeze duration +30% | 緩速·冰凍時間 +30% |
| 2305 | 둔화↑ | Slow↑ | 緩速↑ |
| 2306 | 드래곤 주위 회전 칼날 2개(40%) | 2 spinning blades around the dragon (40%) | 巨龍周圍環繞2把旋轉刀刃（40%） |
| 2307 | 마력 피해↑ | Arcane DMG↑ | 魔力傷害↑ |
| 2308 | 마력탄 +1 | Arcane Shot +1 | 魔力彈 +1 |
| 2309 | 마력탄 +1발 | Arcane Shot +1 | 魔力彈 +1發 |
| 2310 | 만화경 폭발 | Kaleidoscope Burst | 萬花筒爆發 |
| 2311 | 맞힌 뒤 3.5m 안 다른 적에게 1회 튕김 | On hit, bounces once to another enemy within 3.5m | 命中後彈向3.5m內的另一名敵人1次 |
| 2312 | 맞힌 자리 1.2m 모래 파편(40%) | 1.2m sand shards at impact (40%) | 命中處產生1.2m沙塵破片（40%） |
| 2313 | 맞힌 자리 1.2m 빛 파동(35%) | 1.2m light pulse at impact (35%) | 命中處產生1.2m光波（35%） |
| 2314 | 맞힌 자리 1.2m 충격파(40%) | 1.2m shockwave at impact (40%) | 命中處產生1.2m衝擊波（40%） |
| 2315 | 맞힌 자리 1.2m 파편(35%) | 1.2m shards at impact (35%) | 命中處產生1.2m破片（35%） |
| 2316 | 모든 레벨에 감전 부여(받는 피해 +10%, 2초) | Shock at all levels (+10% damage taken, 2s) | 所有等級附加感電（受到傷害 +10%，2 秒） |
| 2317 | 모래 +1발 | Sand +1 | 沙彈 +1發 |
| 2318 | 모래 파편 | Sand Shards | 沙塵破片 |
| 2319 | 모래 피해↑ | Sand DMG↑ | 沙塵傷害↑ |
| 2320 | 물보라·파도 범위 +20% | Splash·wave range +20% | 水花·波浪範圍 +20% |
| 2321 | 물탄 +1 | Water Shot +1 | 水彈 +1 |
| 2322 | 물탄 +1발 | Water Shot +1 | 水彈 +1發 |
| 2323 | 바위탄 +1 | Boulder +1 | 岩石彈 +1 |
| 2324 | 바위탄 +1발 | Boulder +1 | 岩石彈 +1發 |
| 2325 | 받는 피해 −5% | Damage taken −5% | 受到傷害 −5% |
| 2326 | 방어↑ | Defense↑ | 防禦↑ |
| 2327 | 번개탄 +1 | Lightning Shot +1 | 閃電彈 +1 |
| 2328 | 번개탄 +1발 | Lightning Shot +1 | 閃電彈 +1發 |
| 2329 | 범위 +15% | Range +15% | 範圍 +15% |
| 2330 | 범위↑ | Range↑ | 範圍↑ |
| 2331 | 베기 간격 −8% | Slash interval −8% | 斬擊間隔 −8% |
| 2332 | 베기 범위 +12% | Slash range +12% | 斬擊範圍 +12% |
| 2333 | 베기 피해↑ | Slash DMG↑ | 斬擊傷害↑ |
| 2334 | 분열 2개(각 30%) | Splits into 2 (30% each) | 分裂 2 個（各 30%） |
| 2335 | 분열 3개(각 35%)가 다른 적 추적 | Splits into 3 (35% each) that seek other enemies | 分裂為3個（各35%）追蹤其他敵人 |
| 2336 | 분열 강화 | Split Boost | 分裂強化 |
| 2337 | 분열 탄환 | Splitting Shot | 分裂彈 |
| 2338 | 분열 확률↑ | Split Chance↑ | 分裂機率↑ |
| 2339 | 붉은 달 | Blood Moon | 血月 |
| 2340 | 빙결 시간↑ | Freeze Duration↑ | 冰凍時間↑ |
| 2341 | 빙결 확률 +5%p(전 레벨에 1초 빙결) | Freeze chance +5%p (1s Freeze at all levels) | 冰凍機率 +5%p（所有等級冰凍1秒） |
| 2342 | 빙결 확률↑ | Freeze Chance↑ | 冰凍機率↑ |
| 2343 | 빛 파동 | Light Pulse | 光之波動 |
| 2344 | 빛살 +1 | Light Ray +1 | 光束 +1 |
| 2345 | 빛살 +1발 | Light Ray +1 | 光束 +1發 |
| 2346 | 빛살 피해↑ | Light Ray DMG↑ | 光束傷害↑ |
| 2347 | 빛탄 +1 | Light Bolt +1 | 光彈 +1 |
| 2348 | 빛탄 +1발 | Light Bolt +1 | 光彈 +1發 |
| 2349 | 빠른 낫 | Swift Scythe | 迅捷鐮刀 |
| 2350 | 빠른 반사 | Swift Reflex | 迅捷反射 |
| 2351 | 빠른 빛 | Swift Light | 迅捷之光 |
| 2352 | 빠른 성장 | Swift Growth | 快速成長 |
| 2353 | 빠른 손 | Swift Hands | 迅捷之手 |
| 2354 | 빠른 시침 | Swift Hands of Time | 迅捷時針 |
| 2355 | 빠른 울림 | Swift Echo | 迅捷回響 |
| 2356 | 사막 피부 | Desert Hide | 沙漠之膚 |
| 2357 | 사막의 분노 | Desert Fury | 沙漠之怒 |
| 2358 | 산바람 몸 | Mountain Wind Body | 山風之軀 |
| 2359 | 속박 지속 +30% | Root duration +30% | 束縛持續 +30% |
| 2360 | 속박 지속↑ | Root Duration↑ | 束縛持續↑ |
| 2361 | 시간 폭발 | Time Burst | 時間爆發 |
| 2362 | 신성 폭발 | Holy Burst | 神聖爆發 |
| 2363 | 쏘는 간격 −8% | Fire interval −8% | 射擊間隔 −8% |
| 2364 | 씨앗 +1 | Seed +1 | 種子 +1 |
| 2365 | 씨앗 +1개 | Seed +1 | 種子 +1 |
| 2366 | 씨앗 간격 −8% | Seed interval −8% | 種子間隔 −8% |
| 2367 | 암흑탄 +1 | Dark Shot +1 | 黑暗彈 +1 |
| 2368 | 암흑탄 +1발 | Dark Shot +1 | 黑暗彈 +1發 |
| 2369 | 약화 세기 +50% | Weaken strength +50% | 虛弱強度 +50% |
| 2370 | 약화 지속 +40% | Weaken duration +40% | 虛弱持續 +40% |
| 2371 | 약화 지속↑ | Weaken Duration↑ | 虛弱持續↑ |
| 2372 | 얼어붙는 순간 얼음 파편 3개(각 40%) | On Freeze: 3 ice shards (40% each) | 冰凍瞬間產生3個冰晶破片（各40%） |
| 2373 | 얼음탄 +1 | Ice Shot +1 | 冰彈 +1 |
| 2374 | 얼음탄 +1발 | Ice Shot +1 | 冰彈 +1發 |
| 2375 | 역병 폭발 | Plague Burst | 瘟疫爆發 |
| 2376 | 연사↑ | Fire Rate↑ | 射速↑ |
| 2377 | 연쇄 +1 | Chain +1 | 連鎖 +1 |
| 2378 | 연쇄 +1회 | Chain +1 | 連鎖 +1次 |
| 2379 | 연쇄 감소율 15% 더 완화 | Chain falloff eased by 15% | 連鎖衰減再減緩15% |
| 2380 | 연쇄 거리 +25% | Chain distance +25% | 連鎖距離 +25% |
| 2381 | 연쇄 범위↑ | Chain Range↑ | 連鎖範圍↑ |
| 2382 | 연쇄 피해↑ | Chain DMG↑ | 連鎖傷害↑ |
| 2383 | 원반 +1 | Disc +1 | 圓盤 +1 |
| 2384 | 원반 +1개 | Disc +1 | 圓盤 +1 |
| 2385 | 원반 크기↑ | Disc Size↑ | 圓盤尺寸↑ |
| 2386 | 원반 피해↑ | Disc DMG↑ | 圓盤傷害↑ |
| 2387 | 음파 피해↑ | Sonic DMG↑ | 音波傷害↑ |
| 2388 | 이동속도 +5% | Move speed +5% | 移動速度 +5% |
| 2389 | 이동속도↑ | Move Speed↑ | 移動速度↑ |
| 2390 | 적중 시 작은 마력탄 1개(30%)로 분열 | On hit, splits into 1 small arcane shot (30%) | 命中時分裂出1個小型魔力彈（30%） |
| 2391 | 중독 시간 +30% | Poison duration +30% | 中毒時間 +30% |
| 2392 | 중독 최대 중첩 +2 | Poison max stacks +2 | 中毒最大疊加 +2 |
| 2393 | 중독 피해 +25% | Poison damage +25% | 中毒傷害 +25% |
| 2394 | 중독된 적이 죽으면 1.8m 폭발(60%) + 전염 | Poisoned enemies explode on death: 1.8m (60%) + spread | 中毒的敵人死亡時 1.8m 爆炸（60%） + 傳染 |
| 2395 | 중첩 한도↑ | Stack Limit↑ | 疊加上限↑ |
| 2396 | 지속시간↑ | Duration↑ | 持續時間↑ |
| 2397 | 진홍 폭발 | Crimson Burst | 深紅爆發 |
| 2398 | 처치 시 암흑 파편 3개(각 40%) | On kill: 3 dark shards (40% each) | 擊殺時產生3個黑暗破片（各40%） |
| 2399 | 처치 회복 확률 +2%p | Heal-on-kill chance +2%p | 擊殺回復機率 +2%p |
| 2400 | 처치 회복량 +50% | Heal-on-kill amount +50% | 擊殺回復量 +50% |
| 2401 | 처형 피해↑ | Execute DMG↑ | 處決傷害↑ |
| 2402 | 추적 회전 +30% | Homing turn +30% | 追蹤轉向 +30% |
| 2403 | 추적 회전 +50% | Homing turn +50% | 追蹤轉向 +50% |
| 2404 | 추적력↑ | Homing↑ | 追蹤力↑ |
| 2405 | 충격파 1.6m(60%) + 밀쳐냄 | 1.6m shockwave (60%) + knockback | 衝擊波1.6m（60%）+ 擊退 |
| 2406 | 충격파 강화 | Shockwave Boost | 衝擊波強化 |
| 2407 | 충격파↑ | Shockwave↑ | 衝擊波↑ |
| 2408 | 칼날 +1 | Blade +1 | 刀刃 +1 |
| 2409 | 칼날 +1개 | Blade +1 | 刀刃 +1 |
| 2410 | 칼날 +1개(최대 5개) | Blade +1 (max 5) | 刀刃 +1 把（最多 5 把） |
| 2411 | 칼날 관통 | Blade Pierce | 刀刃貫穿 |
| 2412 | 톱날 파편 | Saw Shards | 鋸齒破片 |
| 2413 | 톱니 갑주 | Serrated Plating | 鋸齒甲冑 |
| 2414 | 튕김 +1 | Bounce +1 | 彈射 +1 |
| 2415 | 튕김 +1번 | Bounce +1 | 彈射 +1 |
| 2416 | 튕김 2회 | Bounce x2 | 彈射2次 |
| 2417 | 파도 강화 | Wave Boost | 波浪強化 |
| 2418 | 파도 생성 | Wave Surge | 波浪湧現 |
| 2419 | 파편 4개(각 55%) | 4 shards (55% each) | 破片 4 個（各 55%） |
| 2420 | 파편 강화 | Shard Boost | 破片強化 |
| 2421 | 포효 폭발 | Roar Burst | 咆哮爆發 |
| 2422 | 폭발 범위 +20% | Blast range +20% | 爆炸範圍 +20% |
| 2423 | 폭풍 칼날 | Storm Blades | 風暴刀刃 |
| 2424 | 한 번에 모래 +1발 | Sand +1 per volley | 每次沙彈 +1 發 |
| 2425 | 한 번에 화염탄 +1발 | Fireball +1 per volley | 每次火焰彈 +1 發 |
| 2426 | 화살 +1 | Arrow +1 | 箭矢 +1 |
| 2427 | 화살 +1발 | Arrow +1 | 箭矢 +1 |
| 2428 | 화살 피해↑ | Arrow DMG↑ | 箭矢傷害↑ |
| 2429 | 화상 강화 | Burn Boost | 燒傷強化 |
| 2430 | 화염 폭발 | Fire Burst | 火焰爆發 |
| 2431 | 화염 피해↑ | Fire DMG↑ | 火焰傷害↑ |
| 2432 | 화염탄 +1 | Fireball +1 | 火焰彈 +1 |
| 2433 | 화염탄 +1발(최대 5발) | Fireball +1 (max 5) | 火焰彈 +1 發（最多 5 發） |
| 2434 | 회복 확률↑ | Heal Chance↑ | 回復機率↑ |
| 2435 | 회복량↑ | Heal Amount↑ | 回復量↑ |
| 2436 | 포탄 피해↑ | Shell DMG↑ | 砲彈傷害↑ |
| 2437 | 빠른 조립 | Quick Assembly | 快速組裝 |
| 2438 | 설치 간격 −8% | Deploy interval −8% | 設置間隔 −8% |
| 2439 | 포탄 +1 | Shell +1 | 砲彈 +1 |
| 2440 | 포탄 +1발 | +1 shell | 砲彈 +1 |
| 2441 | 장갑판 | Armor Plating | 裝甲板 |
| 2442 | 관통 포탄 | Piercing Shells | 貫穿砲彈 |
| 2443 | 포격 폭발 | Barrage Blast | 砲擊爆炸 |
| 2444 | 4번째 공격마다 2.2m 포격 폭발(150%) | Every 4th attack: 2.2m barrage blast (150%) | 每第 4 次攻擊：2.2m 砲擊爆炸（150%） |
| 2445 | 가지 피해↑ | Branch DMG↑ | 樹枝傷害↑ |
| 2446 | 가지 +1 | Branch +1 | 樹枝 +1 |
| 2447 | 나뭇가지 탄 +1발 | +1 branch shot | 樹枝彈 +1 發 |
| 2448 | 뿌리 갑옷 | Root Armor | 樹根鎧甲 |
| 2449 | 관통 가지 | Piercing Branch | 貫穿樹枝 |
| 2450 | 숲의 폭발 | Forest Burst | 森林爆發 |
| 2451 | 4번째 공격마다 2.4m 숲의 폭발(150%) | Every 4th attack: 2.4m forest burst (150%) | 每第 4 次攻擊：2.4m 森林爆炸（150%） |
| 2452 | 망치 피해↑ | Hammer DMG↑ | 鐵鎚傷害↑ |
| 2453 | 대장간 갑주 | Forge Armor | 鐵匠甲冑 |
| 2454 | 용광 폭발 | Furnace Blast | 熔光爆發 |
| 2455 | 4번째 공격마다 2.6m 용광 폭발(160%) | Every 4th attack: 2.6m furnace blast (160%) | 每第 4 次攻擊：2.6m 熔光爆發（160%） |
| 2456 | 수정 피해↑ | Crystal DMG↑ | 水晶傷害↑ |
| 2457 | 빠른 결정 | Quick Crystals | 快速結晶 |
| 2458 | 창 +1 | Lance +1 | 長槍 +1 |
| 2459 | 수정 창 +1발 | +1 crystal lance | 水晶長槍 +1發 |
| 2460 | 수정 갑주 | Crystal Armor | 水晶甲冑 |
| 2461 | 수정 폭발 | Crystal Burst | 水晶爆發 |
| 2462 | 4번째 공격마다 2.2m 수정 폭발(150%) | Every 4th attack: 2.2m crystal burst (150%) | 每第 4 次攻擊：2.2m 水晶爆炸（150%） |
| 2463 | 넓은 브레스 | Wide Breath | 寬廣吐息 |
| 2464 | 용왕의 비늘 | Dragon King's Scales | 龍王之鱗 |
| 2465 | 빠른 숨결 | Quick Breath | 迅捷吐息 |
| 2466 | 용왕 폭발 | Dragon King Blast | 龍王爆發 |
| 2467 | 4번째 공격마다 2.6m 용왕 폭발(160%) | Every 4th attack: 2.6m dragon king blast (160%) | 每第 4 次攻擊：2.6m 龍王爆炸（160%） |
| 2468 | 충격파 범위 +12% | Shockwave area +12% | 衝擊波範圍 +12% |
| 2469 | 브레스 피해↑ | Breath damage↑ | 吐息傷害↑ |
| 2470 | 브레스 범위 +12% | Breath area +12% | 吐息範圍 +12% |
| 2471 | 브레스 간격 −8% | Breath interval −8% | 吐息間隔 −8% |

**화면: 게임 데이터: 이벤트**

| # | 한국어 | English | 中文(繁體) |
|---|---|---|---|
| 2472 | 누적 출석 {0}일 | Total Check-ins: {0} days | 累計簽到 {0} 天 |
| 2473 | 루비 20 | 20 Rubies | 紅寶石 20 |
| 2474 | 루비 40 | 40 Rubies | 紅寶石 40 |
| 2475 | 루비 50 | 50 Rubies | 紅寶石 50 |
| 2476 | 빙하 드래곤 정수 | Glacier Dragon Essence | 冰河龍精華 |
| 2477 | 빙하 조각 5개 | 5 Glacier Shards | 冰河碎片5個 |

**화면: 게임 데이터: 장비**

| # | 한국어 | English | 中文(繁體) |
|---|---|---|---|
| 2478 | 기본 공격 피해의 {0}% 회복(1초에 최대 HP 1%까지) | Heals {0}% of Basic Attack damage (up to 1% max HP per second) | 回復普通攻擊傷害的 {0}%（每秒最多 1% 最大 HP） |
| 2479 | 돌풍 반지 | Gale Ring | 狂風戒指 |
| 2480 | 룬 목걸이 | Rune Necklace | 符文項鍊 |
| 2481 | 불씨 반지 | Ember Ring | 火種戒指 |
| 2482 | 송곳니 목걸이 | Fang Necklace | 獠牙項鍊 |
| 2483 | 용린 갑주 | Dragonscale Armor | 龍鱗甲冑 |
| 2484 | 용린 발톱 | Dragonscale Claw | 龍鱗之爪 |
| 2485 | 전투 경험치 +{0}% | Battle XP +{0}% | 戰鬥經驗值 +{0}% |
| 2486 | 치명타 피해 | Crit Damage | 爆擊傷害 |
| 2487 | 치명타 피해 +{0}%p | Crit Damage +{0}%p | 爆擊傷害 +{0}%p |
| 2488 | 화룡 갑주 | Fire Dragon Armor | 火龍甲冑 |
| 2489 | 화룡 발톱 | Fire Dragon Claw | 火龍之爪 |
| 2490 | 뇌명 발톱 | Thunder Claw | 雷鳴之爪 |
| 2491 | 흑요석 갑주 | Obsidian Mail | 黑曜石甲冑 |
| 2492 | 바람깃 갑주 | Galefeather Mail | 風羽甲冑 |
| 2493 | 별빛 목걸이 | Starlight Pendant | 星光項鍊 |
| 2494 | 심연 목걸이 | Abyss Pendant | 深淵項鍊 |
| 2495 | 서리 반지 | Frost Ring | 冰霜戒指 |
| 2496 | 생명 반지 | Life Ring | 生命戒指 |

**화면: 게임 데이터: 전장**

| # | 한국어 | English | 中文(繁體) |
|---|---|---|---|
| 2497 | 가운데 바위 | Center Boulder | 中央巨石 |
| 2498 | 네 기둥 | Four Pillars | 四柱 |
| 2499 | 돌기둥 고리 | Stone Ring | 石柱之環 |
| 2500 | 바위 광장 | Rock Plaza | 岩石廣場 |
| 2501 | 사각 광장 | Square Plaza | 方形廣場 |
| 2502 | 세 갈래 길 | Three Paths | 三岔路 |
| 2503 | 유령 가로등 | Ghost lamp | 幽靈路燈 |
| 2504 | 가고일 성당 | Gargoyle Cathedral | 石像鬼聖堂 |
| 2505 | 가시덤불 길 | Thornbush Path | 荊棘叢之路 |
| 2506 | 고목의 뿌리 | Ancient Roots | 古木之根 |
| 2507 | 눈보라 토템 | Blizzard Totems | 暴雪圖騰 |
| 2508 | 마른 고목 숲 | Withered Woods | 枯木森林 |
| 2509 | 별의 오벨리스크 | Star Obelisks | 星之方尖碑 |
| 2510 | 봉인 기둥 | Seal Pillars | 封印石柱 |
| 2511 | 불꽃 관문 | Flame Gate | 火焰關口 |
| 2512 | 빙궁 회랑 | Ice Palace Corridor | 冰宮迴廊 |
| 2513 | 사냥꾼의 토템 | Hunter's Totems | 獵人圖騰 |
| 2514 | 성벽 망루 | Wall Watchtowers | 城牆瞭望塔 |
| 2515 | 수정 군락 | Crystal Cluster | 水晶群落 |
| 2516 | 얼음 능선 | Ice Ridge | 冰之山脊 |
| 2517 | 용 석상 제단 | Dragon Statue Altar | 龍像祭壇 |
| 2518 | 용광로 통로 | Furnace Passage | 熔爐通道 |
| 2519 | 유령 가로등 거리 | Ghost Lamp Street | 幽靈街燈大道 |
| 2520 | 저주받은 왕좌의 방 | Cursed Throne Room | 受詛咒的王座廳 |
| 2521 | 태양 거울 폐허 | Sun Mirror Ruins | 太陽鏡廢墟 |
| 2522 | 화로 고리 | Brazier Ring | 火爐之環 |
| 2523 | 흑기사 석상 길 | Black Knight Statue Road | 黑騎士石像之路 |

**화면: 게임 데이터: 전장 장애물**

| # | 한국어 | English | 中文(繁體) |
|---|---|---|---|
| 2524 | 가고일이 6초마다 랜덤 위치에 거미줄(둔화) | Gargoyles cast webs at random spots every 6s (Slow) | 石像鬼每 6 秒在隨機位置放出蛛網（緩速） |
| 2525 | 가로등이 6초마다 영혼 파동 | Lamps release a spirit pulse every 6s | 路燈每6秒釋放靈魂波動 |
| 2526 | 가시덩굴이 엉킨 낮은 덤불 울타리 | Low hedge tangled with thorny vines | 纏滿荊棘藤蔓的低矮樹籬 |

### 파트 14/15

**화면: 게임 데이터: 전장 장애물**

| # | 한국어 | English | 中文(繁體) |
|---|---|---|---|
| 2527 | 거미줄에 덮인 가고일 석상 | Web-covered gargoyle statue | 覆滿蛛網的石像鬼雕像 |
| 2528 | 그을린 성벽 망루 | Scorched wall watchtower | 焦黑城牆瞭望塔 |
| 2529 | 눈 덮인 얼음 능선 | Snow-covered ice ridge | 積雪的冰稜 |
| 2530 | 눈보라를 뿜는 얼어붙은 토템 | Frozen totem spewing blizzards | 噴出暴風雪的冰凍圖騰 |
| 2531 | 독가시 덤불 | Poison thorn bush | 毒刺灌木 |
| 2532 | 무너진 왕궁 벽 | Collapsed palace wall | 倒塌的王宮牆 |
| 2533 | 병영의 깃발 무기 거치대 | Barracks banner weapon rack | 兵營旗幟與武器架 |
| 2534 | 봉인 기둥이 7초마다 따라오는 봉인 구슬 | Seal pillars fire a homing seal orb every 7s | 封印柱每7秒發射追蹤封印珠 |
| 2535 | 불에 그을린 마른 고목 그루터기 | Charred dead tree stump | 被火燒焦的枯木樹樁 |
| 2536 | 불을 머금은 용 석상 | Fire-breathing dragon statue | 口含烈火的龍石像 |
| 2537 | 불타는 쇠 화로 기둥 | Burning iron brazier pillar | 燃燒的鐵火盆柱 |
| 2538 | 빛나는 거대 버섯 | Glowing giant mushroom | 發光巨型蘑菇 |
| 2539 | 빛나는 봉인 기둥 | Glowing seal pillar | 發光封印石柱 |
| 2540 | 빛나는 수정 군락 | Glowing crystal cluster | 發光水晶群 |
| 2541 | 사냥꾼의 녹슨 덫이 걸린 나무 토템 | Wooden totem hung with a hunter's rusty traps | 掛著獵人生鏽陷阱的木製圖騰 |
| 2542 | 석상이 6초마다 발밑에 저주 폭발 3곳 | Statues trigger 3 curse blasts at your feet every 6s | 石像每6秒在你腳下引發3處詛咒爆炸 |
| 2543 | 쇳물이 흐르는 용광로 벽 | Furnace wall running with molten iron | 流淌鐵水的熔爐牆 |
| 2544 | 쓰러진 고목 둥치 | Fallen old tree trunk | 倒下的古木樹幹 |
| 2545 | 얼어붙은 바위 | Frozen rock | 冰凍岩石 |
| 2546 | 얼음 결정 벽 | Ice crystal wall | 冰晶牆 |
| 2547 | 얼음 동상이 5초마다 고드름(둔화) | Ice statues drop icicles every 5s (Slow) | 冰雕每5秒落下冰柱（緩速） |
| 2548 | 오벨리스크가 6초마다 별빛 6방향 | Obelisks fire starlight in 6 directions every 6s | 方尖碑每6秒向6個方向射出星光 |
| 2549 | 용 석상이 5초마다 화염구 | Dragon statues shoot a fireball every 5s | 龍石像每 5 秒噴出火球 |
| 2550 | 저주받은 왕의 석상 | Cursed king's statue | 受詛咒的國王石像 |
| 2551 | 창을 든 흑기사 석상 | Black Knight statue with a spear | 持槍黑騎士石像 |
| 2552 | 태양 거울 기둥 | Sun mirror pillar | 太陽鏡柱 |
| 2553 | 태양 거울이 5초마다 빛줄기(직선) | Sun mirrors fire a light beam every 5s (line) | 太陽鏡每5秒射出光束（直線） |
| 2554 | 토템 근처는 동상 피해 · 6초마다 발밑에 눈더미(둔화) | Frostbite damage near totems · Snow pile at your feet every 6s (Slow) | 圖騰附近會受到凍傷傷害 · 每 6 秒腳下出現雪堆（緩速） |
| 2555 | 황금 부조 석벽 | Golden relief stone wall | 黃金浮雕石牆 |
| 2556 | 흑기사 석상이 6초마다 창 찌르기(직선) | Black Knight statues thrust a spear every 6s (line) | 黑騎士石像每6秒刺出長槍（直線） |

**화면: 게임 데이터: 전투력**

| # | 한국어 | English | 中文(繁體) |
|---|---|---|---|
| 2557 | 권장 이상 | Above Recommended | 達到建議戰力以上 |
| 2558 | 성장 권장 | Level Up Advised | 建議培養 |

**화면: 게임 데이터: 쿠폰**

| # | 한국어 | English | 中文(繁體) |
|---|---|---|---|
| 2559 | 코드는 영문과 숫자 4~20자예요 | Codes are 4–20 letters and numbers | 兌換碼為4~20個英文字母與數字 |
| 2560 | 없는 코드예요. 다시 확인해 주세요 | That code doesn't exist. Please check it | 兌換碼不存在，請再確認一次 |
| 2561 | 지금은 쓸 수 없는 코드예요 | This code can't be used right now | 此兌換碼目前無法使用 |
| 2562 | 아직 쓸 수 없는 코드예요 | This code isn't available yet | 此兌換碼尚無法使用 |
| 2563 | 사용 기간이 끝난 코드예요 | This code has expired | 此兌換碼已過期 |
| 2564 | 선착순이 모두 끝난 코드예요 | This code has run out | 此兌換碼已被領完 |
| 2565 | 이미 코드 보상을 받은 계정이에요(계정당 한 번) | This account already received a code reward (once per account) | 此帳號已領取過兌換碼獎勵（每個帳號限一次） |
| 2566 | 지금은 코드를 쓸 수 없어요. 잠시 뒤 다시 시도해 주세요 | Codes can't be used right now. Please try again later | 目前無法使用兌換碼，請稍後再試 |

**화면: 게임 데이터: 튜토리얼**

| # | 한국어 | English | 中文(繁體) |
|---|---|---|---|
| 2567 | 게임 시작을 눌러 튜토리얼을 진행해 주세요! | Tap Start Game to begin the tutorial! | 點擊「開始遊戲」進行教學吧！ |
| 2568 | 화면을 드래그해서 드래곤을 움직여요 | Drag the screen to move your dragon | 拖曳畫面來移動你的巨龍 |
| 2569 | 쓰러진 적이 남긴 보석을 주우면 경험치가 올라요 | Pick up gems dropped by enemies to gain XP | 撿起敵人掉落的寶石就能獲得經驗值 |
| 2570 | 카드 3장 중 하나를 골라요 · 같은 표시끼리 모으면 조합 보너스 | Pick 1 of 3 cards · Matching tags give a combo bonus | 從3張卡片中選1張 · 收集相同標記可獲得組合加成 |
| 2571 | 경고가 뜨면 엘리트·보스가 와요 · 빨간 범위는 피하세요 | A warning means an Elite or Boss is coming · Avoid red areas | 出現警告代表精英或魔王來襲 · 請避開紅色範圍 |
| 2572 | 물약은 체력 회복 · 자석은 보석을 한꺼번에 모아요 | Potions heal · Magnets pull in all gems | 藥水回復生命值 · 磁鐵一次吸取所有寶石 |

**화면: 게임 데이터: 활동·출석**

| # | 한국어 | English | 中文(繁體) |
|---|---|---|---|
| 2573 | 드래곤 카드 {0}장(보유 드래곤 중 랜덤) | {0} Dragon Cards (random owned dragon) | 巨龍卡片{0}張（從擁有的巨龍中隨機） |

**화면: 공통 낱말·틀(여러 화면에서 조합)**

| # | 한국어 | English | 中文(繁體) |
|---|---|---|---|
| 2574 | 총 획득({0}) | Total ({0}) | 總獲得（{0}） |
| 2575 | 카드 +{0}장  ·  보유 {1}G | Cards +{0}  ·  Owned {1}G | 卡片 +{0}張  ·  持有 {1}G |
| 2576 | 보유한 드래곤의 정수는 조각으로 자동 변환: 일반 {0} · 희귀 {1} · 영웅 {2} · 전설 {3}개 | Essence of owned dragons auto-converts to Shards: Common {0} · Rare {1} · Epic {2} · Legendary {3} | 已擁有的巨龍的精華自動轉換為碎片：普通{0} · 稀有{1} · 史詩{2} · 傳說{3}個 |
| 2577 | 이미 보유 — {0} 정수를 또 얻으면 조각 {1}개로 자동 변환(승급에 사용) | Owned — extra {0} Essence auto-converts to {1} Shards (used for Star Up) | 已擁有 — 再獲得{0}精華時自動轉換為碎片{1}個（用於升星） |
| 2578 | 받았어요 ✔ | Claimed ✔ | 已領取 ✔ |
| 2579 | 지났어요 | Missed | 已錯過 |
| 2580 |  (대표) |  (Featured) | （主打） |
| 2581 |  — 출시 예정 |  — Coming Soon |  — 即將推出 |
| 2582 | (대표) | (Featured) | （主打） |
| 2583 | +{0}장 | +{0} Cards | +{0}張 |
| 2584 | 연출 뒤 화면 안 일반 몬스터 모두 처치 · 엘리트·보스 피해 ×{0} · 재사용 {1}분 | After the cutscene, kills all regular monsters on screen · Elite/Boss DMG ×{0} · Cooldown {1} min | 演出後擊敗畫面內所有普通怪物 · 精英·魔王傷害 ×{0} · 冷卻{1}分鐘 |
| 2585 | HP 회복·짧은 피해 감소 | HP restore · brief DMG reduction | 回復 HP·短暫減傷 |
| 2586 | [장비 상자] 일반 {0}% · 희귀 {1}% · 영웅 {2}% · 전설 {3}% · 장비 8종 균등 | [Gear Chest] Common {0}% · Rare {1}% · Epic {2}% · Legendary {3}% · 8 gear types, equal odds | [裝備寶箱] 普通{0}% · 稀有{1}% · 史詩{2}% · 傳說{3}% · 裝備8種機率相同 |
| 2587 | {0} / {1}회 | {0} / {1} | {0} / {1}次 |
| 2588 | {0} {1}개 · ▲ 강화 가능 | {0} ×{1} · ▲ Upgradable | {0} {1}個 · ▲ 可強化 |
| 2589 | {0} 룬 | {0} Rune | {0} 符文 |
| 2590 | {0} 정수 → 조각 +{1} | {0} Essence → Shards +{1} | {0} 精華 → 碎片 +{1} |
| 2591 | {0} 정수: 없으면 해금, 있으면 조각 {1}개 | {0} Essence: unlocks it if you don't have it; otherwise {1} Shards | {0}精華：未擁有則解鎖，已擁有則換成 {1} 個碎片 |
| 2592 | {0}개 | {0} | {0}個 |
| 2593 | {0}초마다 앞쪽 부채꼴 화염 ({1}) | Frontal fire cone every {0}s ({1}) | 每{0}秒向前方扇形噴火（{1}） |
| 2594 | {0}초마다 적 밀집 지점에 운석 ({1}) | Meteor on enemy clusters every {0}s ({1}) | 每{0}秒對敵人密集處降下隕石（{1}） |
| 2595 | {0}초마다 주변 회오리, 적을 밀쳐냄 ({1}) | Whirlwind every {0}s, knocks enemies back ({1}) | 每 {0} 秒在周圍颳起旋風，擊退敵人（{1}） |
| 2596 | {0}발 | {0} shots | {0}發 |
| 2597 | {0}분 {1}초 | {0}m {1}s | {0}分{1}秒 |
| 2598 | {0}일 | Day {0} | 第{0}天 |
| 2599 | {0}장 | {0} Cards | {0}張 |
| 2600 | {0}장{1} | {0} Cards{1} | {0}張{1} |
| 2601 | {0}초 | {0}s | {0}秒 |
| 2602 | {0}회 | {0}x | {0}次 |
| 2603 | · 매주 월요일 0시(한국 시간)에 새 판으로 바뀝니다. 남은 열쇠는 그대로이고, 받지 못한 칸은 사라집니다. | · The board resets every Monday at 00:00 (KST). Unused keys stay; unclaimed slots are lost. | · 每週一0點（韓國時間）換成新轉盤。剩餘鑰匙會保留，未獲得的格子將會消失。 |
| 2604 | · 스킨은 꾸미기 전용이며 능력치는 없습니다. | · Skins are cosmetic only and grant no stats. | · 外觀僅供裝扮，不提供任何能力值。 |
| 2605 | · 열쇠 9개면 이 판의 9칸을 모두 받습니다. | · With 9 Keys you get all 9 slots on this board. | · 有 9 把鑰匙就能領取本輪全部 9 格。 |
| 2606 | · 영웅 드래곤 정수: 영웅 드래곤 중 하나(같은 확률). 없으면 해금, 있으면 조각. | · Epic Dragon Essence: one of the Epic dragons (equal chance). Unlocks it if you don't have it; otherwise gives Shards. | · 史詩巨龍精華：史詩巨龍中的一隻（機率相同）。未擁有則解鎖，已擁有則換成碎片。 |
| 2607 | · 이미 가진 스킨이 판에 오면 그 칸은 루비 {0}로 바뀝니다. | · If a skin you already own is on the board, that slot becomes {0} Rubies. | · 若轉盤上出現你已擁有的外觀，該格會換成紅寶石{0}。 |
| 2608 | · 추첨과 열쇠 수는 서버에서 처리해요(앱 저장을 되돌려도 결과는 바뀌지 않아요). | · Draws and key counts are handled on the server (restoring app data won't change results). | · 抽獎與鑰匙數量由伺服器處理（還原 App 存檔也不會改變結果）。 |
| 2609 | — 출시 예정 | — Coming Soon | — 即將推出 |
| 2610 | 가까운 적에게 얼음 파편 ({0}), 맞으면 {1} 느려짐 | Ice shards at nearby enemies ({0}), slows by {1} on hit | 向附近敵人射出冰晶破片（{0}），命中時減速 {1} |
| 2611 | 강화 1회(연구소·드래곤·룬·장비) | 1 Upgrade (Lab · Dragon · Rune · Gear) | 強化1次（研究所·巨龍·符文·裝備） |
| 2612 | 같은 장비·같은 등급 재료가 모자라요(잠금·장착 제외) | Not enough matching gear of the same grade (locked/equipped excluded) | 相同裝備·相同稀有度的素材不足（不含已鎖定·已裝備） |
| 2613 | 개 |  pcs | 個 |
| 2614 | 검은 일식 | Black Eclipse | 黑色日蝕 |
| 2615 | 겹 |  layers | 層 |
| 2616 | 경고 — 우두머리 둘이 다가온다 | Warning — Two bosses approach | 警告 — 兩名魔王逼近中 |
| 2617 | 경고 — 우두머리가 다가온다 | Warning — A boss approaches | 警告 — 魔王逼近中 |
| 2618 | 공격력 {0} · HP {1} · 속도 {2} | ATK {0} · HP {1} · Speed {2} | 攻擊力 {0} · HP {1} · 速度 {2} |
| 2619 | 광역: 적이 가장 많은 방향으로 12m·폭 4.5m 관통, 적마다 DPS×{0}초(합계 최대 {1}초) | AoE: 12m × 4.5m piercing toward the densest enemies, DPS×{0}s per enemy (max {1}s total) | 範圍：朝敵人最密集的方向12m·寬4.5m貫穿，每個敵人DPS×{0}秒（合計上限DPS×{1}秒） |
| 2620 | 광역: 적이 가장 많은 방향으로 8.5m·폭 7.6m, 적마다 DPS×{0}초 + 밀쳐냄·40% 둔화 3초 | AoE: 8.5m × 7.6m toward the densest enemies, DPS×{0}s per enemy + knockback · 40% Slow 3s | 範圍：朝敵人最密集的方向8.5m·寬7.6m，每個敵人DPS×{0}秒 + 擊退·緩速40% 3秒 |
| 2621 | 광역: 주변 4.5m, 적마다 DPS×{0}초 + 준 피해의 10% 회복(최대 HP 25%까지) | AoE: 4.5m around, DPS×{0}s per enemy + heal 10% of DMG dealt (up to 25% max HP) | 範圍：周圍4.5m，每個敵人DPS×{0}秒 + 回復造成傷害的10%（最多最大HP 25%） |
| 2622 | 광역: 주변 5.2m 음파 3겹, 적마다 DPS×{0}초(3겹 합) + 일반 적 1.5초 기절·밀쳐냄, 엘리트·보스 30% 둔화 3초 | AoE: 3 sonic rings 5.2m around, DPS×{0}s per enemy (all 3) + regular enemies 1.5s Stun · knockback, Elite/Boss 30% Slow 3s | 範圍：周圍5.2m音波3層，每個敵人DPS×{0}秒（3層合計） + 普通敵人暈眩1.5秒·擊退，精英·魔王緩速30% 3秒 |
| 2623 | 광역: 주변 5.6m, 적마다 DPS×{0}초 + 일반 적 2.5초 빙결·50% 둔화 4초 | AoE: 5.6m around, DPS×{0}s per enemy + regular enemies 2.5s Freeze · 50% Slow 4s | 範圍：周圍5.6m，每個敵人DPS×{0}秒 + 普通敵人冰凍2.5秒·緩速50% 4秒 |
| 2624 | 광역: 주변 5m, 적마다 DPS×{0}초(합계 최대 {1}초) + 화상 | AoE: 5m around, DPS×{0}s per enemy (max {1}s total) + Burn | 範圍：周圍5m，每個敵人DPS×{0}秒（合計上限DPS×{1}秒） + 燒傷 |
| 2625 | 광역: 주변 6.2m, 적마다 DPS×{0}초 + 감전 3초 | AoE: 6.2m around, DPS×{0}s per enemy + Shock 3s | 範圍：周圍 6.2m，每個敵人 DPS×{0} 秒 + 感電 3 秒 |
| 2626 | 권 |  Ticket | 券 |
| 2627 | 극광 강림 | Aurora Descent | 極光降臨 |
| 2628 | 글자와 필살기 목소리 | Text and Ultimate voice | 文字與必殺技語音 |
| 2629 | 기기 바꿔도 이어서 | Keep playing on any device | 換裝置也能接著玩 |
| 2630 | 길이·폭 | Length · Width | 長度·寬度 |
| 2631 | 꽃 | Flower | 花 |
| 2632 | 남은 룰렛 {0}회 · 다음까지 {1}판 | Spins left {0} · next in {1} battles | 剩餘輪盤{0}次 · 距離下次還差{1}場 |
| 2633 | 내일 보상: {0} | Tomorrow's Reward: {0} | 明日獎勵：{0} |
| 2634 | 누적 {0}회 보상 도착! | {0}-spin reward arrived! | 累積 {0} 次獎勵已送達！ |
| 2635 | {0}초마다 앞쪽으로 화염, 피해 {1} | Fire ahead every {0}s, damage {1} | 每{0}秒向前方噴火，傷害{1} |
| 2636 | {0}초마다 적이 몰린 곳에 운석, 피해 {1} | Meteor where enemies gather every {0}s, damage {1} | 每 {0} 秒往敵人密集處降下隕石，傷害 {1} |
| 2637 | {0}초마다 주변 회오리로 적을 밀쳐냄, 피해 {1} | Whirlwind pushes nearby enemies every {0}s, damage {1} | 每 {0} 秒以周圍旋風擊退敵人，傷害 {1} |
| 2638 | 누적 보상은 도달하면 자동 지급 · 소환 천장과 별개 | Milestone rewards are sent automatically · separate from Chest Pity | 累積獎勵達成後自動發放 · 與召喚保底分開計算 |
| 2639 | 다음 1회 확률(지금 판 기준) | Next Spin Odds (Current Board) | 下1次抽獎機率（以目前盤面為準） |
| 2640 | 다음 Lv.{0}: {1} | Next Lv.{0}: {1} | 下一級 Lv.{0}：{1} |
| 2641 | 단일+범위: 1.5초 동안 검 12자루가 적이 많은 곳에 떨어짐(처음 3자루는 엘리트·보스 우선), 자루마다 1.2m, 합계 DPS×{0}초 | Single+AoE: 12 swords fall on dense enemies over 1.5s (first 3 target Elite/Boss), 1.2m each, DPS×{0}s total | 單體+範圍：1.5秒內12把劍落在敵人密集處（前3把優先精英·魔王），每把1.2m，合計DPS×{0}秒 |
| 2642 | 단일: 4초 동안 마력탄 10발, 엘리트·보스 우선, 합계 DPS×{0}초 | Single: 10 arcane bolts over 4s, Elite/Boss first, DPS×{0}s total | 單體：4秒內發射魔力彈10發，優先精英·魔王，合計DPS×{0}秒 |
| 2643 | 단일: 6초 동안 거울 분신 3개가 0.5초마다 가까운 적을 쏨(엘리트·보스 우선), 합계 DPS×{0}초 | Single: for 6s, 3 mirror clones shoot the nearest enemy every 0.5s (Elite/Boss first), DPS×{0}s total | 單體：6秒內3個鏡像分身每0.5秒射擊最近的敵人（優先精英·魔王），合計DPS×{0}秒 |
| 2644 | 대해일 | Great Tsunami | 大海嘯 |
| 2645 | 독 | Poison | 毒 |
| 2646 | 드래곤권 | Dragon Ticket | 巨龍券 |
| 2647 | 룬 | Runes | 符文 |
| 2648 | 룬 {0} | Rune {0} | 符文 {0} |
| 2649 | 룬 조각(15종) | Rune Shards (15 types) | 符文碎片（15種） |
| 2650 | 룬권 | Rune Ticket | 符文券 |
| 2651 | 마력 유성우 | Arcane Meteor Shower | 魔力流星雨 |
| 2652 | 모래 폭풍 | Sandstorm | 沙塵暴 |
| 2653 | 무료 개봉권 10회 | Free Chest Ticket x10 | 免費開箱券 10 次 |
| 2654 | 물 | Water | 水 |
| 2655 | {0}분마다, 성장 {1}/3 | Every {0} min, growth {1}/3 | 每{0}分鐘，成長 {1}/3 |
| 2656 | 받은 상자 {0}/{1} 단계를 처음 깰 때마다 상자 1개 5단계마다 특별 상자 | Chests {0}/{1} 1 chest for each first-time stage clear Special chest every 5 stages | 已領寶箱 {0}/{1} 每個關卡首次通關可得1個寶箱 每5關有特別寶箱 |
| 2657 | 받은 상자 {0} / {1} · 받을 상자 {2}개 | Chests {0} / {1} · Ready to claim: {2} | 已領寶箱 {0} / {1} · 可領寶箱 {2} 個 |
| 2658 | 받은 상자 {0} / {1} · 받을 상자 {2}개 단계를 처음 깰 때마다 상자 1개 5단계마다 특별 상자 | Chests {0} / {1} · Ready to claim: {2} 1 chest for each first-time stage clear Special chest every 5 stages | 已領寶箱 {0} / {1} · 可領寶箱 {2}個 每個關卡首次通關可得1個寶箱 每5關有特別寶箱 |
| 2659 | 발톱 장식·비늘 갑주·목걸이·반지 | Claw · Armor · Neck · Ring | 爪飾·鱗甲·項鍊·戒指 |
| 2660 | 방어: {0}초 동안 받는 피해 −{1}% + 주변 4m 밀쳐내며 적마다 DPS×{2}초 | Defense: −{1}% DMG taken for {0}s + 4m knockback, DPS×{2}s per enemy | 防禦：{0}秒內受到傷害 −{1}% + 擊退周圍4m，每個敵人DPS×{2}秒 |

### 파트 15/15

**화면: 공통 낱말·틀(여러 화면에서 조합)**

| # | 한국어 | English | 中文(繁體) |
|---|---|---|---|
| 2661 | 번 | x | 次 |
| 2662 | 범위·각도 +20% | Area & Angle +20% | 範圍·角度 +20% |
| 2663 | 블루 드래곤 | Blue Dragon | 蔚藍龍 |
| 2664 | 빙하 강림 | Glacial Descent | 冰河降臨 |
| 2665 | 빛 | Light | 光 |
| 2666 | · 열쇠 1개로 1회. 뽑힌 칸은 다시 나오지 않고, 남은 칸의 가중치로 확률을 다시 나눕니다. | · 1 Key = 1 spin. Drawn slots won't appear again; odds are re-split across the remaining slots' weights. | · 1把鑰匙轉1次。抽中的格子不會再出現，機率會依剩餘格子的權重重新分配。 |
| 2667 | 스킨은 꾸미기 전용(능력치 없음) · 모든 드래곤에 함께 적용 | Skins are cosmetic only (no stats) · apply to all dragons | 外觀僅供裝扮（無能力值） · 套用於所有巨龍 |
| 2668 | 액티브 스킬 피해 +8% (기본공격 제외) | Active skill damage +8% (excl. Basic Attack) | 主動技能傷害 +8%（不含普通攻擊） |
| 2669 | 액티브 재사용 대기시간 −5% (기본공격 제외) | Active cooldown −5% (excl. Basic Attack) | 主動技能冷卻時間 −5%（不含普通攻擊） |
| 2670 | 엘리트 등장 — {0}{1} | Elite Incoming — {0}{1} | 精英登場 — {0}{1} |
| 2671 | 열쇠 {0}개 · 받지 못한 칸은 초기화 때 사라져요 | {0} Keys · Unclaimed slots are lost on reset | 鑰匙 {0} 把 · 未領取的格子會在重置時消失 |
| 2672 | 열쇠를 받았어요 | Key received | 已收到鑰匙 |
| 2673 | 오늘 출석 받기 | Check In Today | 領取今日簽到獎勵 |
| 2674 | 워터 드래곤 정수 | Water Dragon Essence | 流水龍精華 |
| 2675 | 워터 조각 5개 | 5 Water Shards | 流水碎片5個 |
| 2676 | 이 Apple ID에는 이미 저장된 기록이 있어요. 그 계정으로 바꿔 이어서 할까요? | This Apple ID already has saved progress. Switch to that account and continue? | 這個 Apple ID 已有存檔紀錄。要切換到該帳號繼續遊玩嗎？ |
| 2677 | 이 기기와 서버의 저장 기록이 달라요. 이어서 할 기록을 골라 주세요. | This device and the server have different saves. Choose which save to continue. | 此裝置與伺服器的存檔不同。請選擇要繼續的存檔。 |
| 2678 | 이동 강화: {0}초 동안 이동속도 +{1}% + 주변 3.2m 회오리(적마다 총 DPS×{2}초) | Speed Boost: +{1}% Move Speed for {0}s + 3.2m whirlwind (DPS×{2}s total per enemy) | 移動強化：{0}秒內移動速度 +{1}% + 周圍3.2m旋風（每個敵人總計DPS×{2}秒） |
| 2679 | 이동속도 강화·주변 공격 | Move Speed boost · nearby attack | 移動速度提升·攻擊周圍 |
| 2680 | 일괄 수령 ({0}) | Claim All ({0}) | 全部領取（{0}） |
| 2681 | 자동: 기본 공격 10회마다 적이 많은 곳에 3m 블랙홀 2.5초 — 일반 적을 가운데로 끌어당기며 적마다 총 DPS×4초(엘리트·보스는 끌리지 않음) | Auto: every 10 Basic Attacks, a 3m black hole for 2.5s on dense enemies — pulls regular enemies in, DPS×4s total per enemy (Elites/Bosses aren't pulled) | 自動：每10次普通攻擊在敵人密集處產生3m黑洞2.5秒 — 將普通敵人吸向中心，每個敵人總計DPS×4秒（精英·魔王不會被吸入） |
| 2682 | 자동: 기본 공격 20회마다 드래곤이 바라보는 방향 14m·폭 4.4m 극광 휩쓸기, 적마다 DPS×6초 | Auto: every 20 Basic Attacks, a 14m × 4.4m aurora sweep where the dragon faces, DPS×6s per enemy | 自動：每20次普通攻擊朝巨龍面向的方向以14m·寬4.4m的極光橫掃，每個敵人DPS×6秒 |
| 2683 | 자동: 기본 공격 5회마다 적이 많은 곳에 시계 폭탄 → 3초 뒤 2.6m 폭발, 적마다 DPS×2.5초 | Auto: every 5 Basic Attacks, a clock bomb on dense enemies → 2.6m blast after 3s, DPS×2.5s per enemy | 自動：每5次普通攻擊在敵人密集處放置時鐘炸彈 → 3秒後2.6m爆炸，每個敵人DPS×2.5秒 |
| 2684 | 잠금·장착 중엔 합성 재료 제외 | Locked/equipped items aren't used for fusion | 鎖定·裝備中的道具不會作為合成材料 |
| 2685 | 잠금·장착 중인 장비는 합성할 수 없어요 | Locked or equipped gear can't be fused | 已鎖定或裝備中的裝備無法合成 |
| 2686 | 장 |  | 張 |
| 2687 | 장비권 | Gear Ticket | 裝備券 |
| 2688 | 적 {0}마리 사이를 튀는 번개 ({1}) | Lightning that jumps between {0} enemies ({1}) | 在{0}名敵人之間彈跳的閃電（{1}） |
| 2689 | 전투 1회 출격(30초 이상) | Deploy in 1 battle (30s+) | 出擊戰鬥1次（30秒以上） |
| 2690 | 전투 {0}판마다 룰렛 1회 ({1}초 이상, 포기 제외) | 1 spin every {0} battles ({1}s or longer, Give Up excluded) | 每 {0} 場戰鬥可轉輪盤 1 次（{1} 秒以上，不含放棄） |
| 2691 | 정수·조각·카드 | Essence · Shards · Cards | 精華·碎片·卡片 |
| 2692 | 주변 둔화·일반 적 빙결 | Nearby Slow · Freeze regular enemies | 周圍緩速·冰凍普通敵人 |
| 2693 | 주위를 도는 보주 1개 (닿은 적 {0}) | 1 orb circling you (hits deal {0}) | 1顆環繞你的寶珠（碰到的敵人受{0}） |
| 2694 | 지속 피해: 드래곤을 따라다니는 4.4m 독구름 5초, 머문 적마다 총 DPS×{0}초 + 중독 | DoT: 4.4m poison cloud follows the dragon for 5s, DPS×{0}s total per enemy inside + Poison | 持續傷害：跟隨巨龍的4.4m毒雲持續5秒，停留的每個敵人總計DPS×{0}秒 + 中毒 |
| 2695 | 지속: 주변 5m 모래 늪 6초, 안의 적 50% 둔화·약화(공격 피해 −20%) + 머문 적마다 총 DPS×{0}초 | DoT: 5m sand mire around you for 6s, enemies inside 50% Slow · Weaken (attack DMG −20%) + DPS×{0}s total per enemy inside | 持續：周圍5m流沙持續6秒，其中的敵人緩速50%·虛弱（攻擊傷害 −20%） + 停留的每個敵人總計DPS×{0}秒 |
| 2696 | 첫 | First | 首次 |
| 2697 | 최고 단계 — 모든 성장 효과 적용 중 | Top tier — all growth effects active | 最高階段 — 所有成長效果生效中 |
| 2698 | 최고 이득 | Best Value | 最划算 |
| 2699 | 최대 HP +10% (늘어난 만큼 회복) | Max HP +10% (heals the amount gained) | 最大HP +10%（回復增加的量） |
| 2700 | 추가 화염 공격 (0.3초 뒤 한 번 더) | Extra fire attack (fires again 0.3s later) | 額外火焰攻擊（0.3秒後再發射一次） |
| 2701 | 치명타 확률 +3% (치명타 피해 150%) | Crit chance +3% (crit damage 150%) | 爆擊機率 +3%（爆擊傷害 150%） |
| 2702 | 프리미엄 줄 30칸 | Premium track: 30 slots | 高級獎勵列 30 格 |
| 2703 | 프리미엄 포함 + 로열 보상 | Includes Premium + Royal rewards | 含高級 + 皇家獎勵 |
| 2704 | 피해 {0}, 범위·밀쳐내기 증가, 간격 {1} | {0} damage, bigger area & knockback, every {1} | 傷害 {0}，範圍·擊退提升，間隔 {1} |
| 2705 | 필살기 음성 | Ultimate Voice | 必殺技語音 |
| 2706 | 필살기{0} {1} · 성장 {2}/3단계 · 재사용 {3}분 | Ultimate{0} {1} · Growth {2}/3 · Cooldown {3} min | 必殺技{0} {1} · 成長 {2}/3階 · 冷卻 {3}分鐘 |
| 2707 | 필살기를 쓸 때 외치는 목소리 언어 | Language of the voice shouting your Ultimate | 施放必殺技時喊聲的語言 |
| 2708 | 함정: 주변 4곳에 가시 꽃 8초, 다가온 적 속박 1.5초 + 피해(꽃마다 최대 3번, 한 번에 DPS×2초) | Trap: thorn blooms at 4 spots for 8s, Root nearby enemies 1.5s + DMG (up to 3 hits per bloom, DPS×2s each) | 陷阱：在周圍4處種下荊棘花8秒，定身靠近的敵人1.5秒 + 傷害（每朵花最多3次，每次DPS×2秒） |
| 2709 | 행운 룰렛: 전투 5판마다 1회 | Lucky Roulette: 1 spin every 5 battles | 幸運輪盤：每5場戰鬥1次 |
| 2710 | 화상 부여 (초당 공격력 20%, 3초, 최대 3중첩) | Inflicts Burn (20% ATK/s, 3s, up to 3 stacks) | 附加燒傷（每秒攻擊力 20%，3 秒，最多 3 層） |
| 2711 | 회복: 최대 HP {0}% 회복 + {1}초 동안 받는 피해 −{2}% + 주변 3m 밀쳐냄 | Heal: restore {0}% max HP + −{2}% DMG taken for {1}s + 3m knockback | 回復：回復最大HP {0}% + {1}秒內受到傷害 −{2}% + 擊退周圍3m |
| 2712 | 축하드립니다! 더 빠르게 강해지고 싶다면 지금이 기회예요 | Congratulations! Want to get stronger faster? Now's your chance | 恭喜！想更快變強的話，現在就是好機會 |
| 2713 | 축하드립니다! 여기까지 온 용사님께 드리는 특별 제안 | Congratulations! A special offer for a hero who made it this far | 恭喜！獻給一路走到這裡的勇者的特別優惠 |
| 2714 | 축하드립니다! 🎉 | Congratulations! 🎉 | 恭喜你！🎉 |
| 2715 | 받을 것 없음 | Nothing to claim | 無可領取項目 |
| 2716 | 위아래로 밀어 보기 | Swipe up or down | 上下滑動查看 |
| 2717 | {0}주차 ({1}~{2}일) | Week {0} (Day {1}-{2}) | 第{0}週（第{1}~{2}天） |
| 2718 | 발동 기본 공격 {0}회마다 | Trigger: every {0} Basic Attacks | 發動：每{0}次普通攻擊 |
| 2719 | 적이 많은 곳에 시계 폭탄 → 3초 뒤 2.6m 폭발, 적마다 DPS×2.5초 | A clock bomb on dense enemies → 2.6m blast after 3s, DPS×2.5s per enemy | 在敵人密集處放置時鐘炸彈 → 3秒後2.6m爆炸，每個敵人DPS×2.5秒 |
| 2720 | 적이 많은 곳에 3m 블랙홀 2.5초 — 일반 적을 가운데로 끌어당기며 적마다 총 DPS×4초(엘리트·보스는 끌리지 않음) | A 3m black hole for 2.5s on dense enemies — pulls regular enemies in, DPS×4s total per enemy (Elites/Bosses aren't pulled) | 在敵人密集處產生3m黑洞2.5秒 — 將普通敵人吸向中心，每個敵人總計DPS×4秒（精英·魔王不會被吸入） |
| 2721 | 드래곤이 바라보는 방향 14m·폭 4.4m 극광 휩쓸기, 적마다 DPS×6초 | A 14m × 4.4m aurora sweep where the dragon faces, DPS×6s per enemy | 朝巨龍面向的方向以14m·寬4.4m的極光橫掃，每個敵人DPS×6秒 |
| 2722 | 처치 시 HP 2% 회복 확률 +{0}%p | 2% HP heal chance on kill +{0}%p | 擊殺時回復2% HP的機率 +{0}%p |
| 2723 | {0} 정수를 얻으면 바로 해금 · 해금 뒤 중복 정수는 조각 {1}개로 자동 변환 | Unlocks as soon as you get {0} Essence · Duplicate Essence after unlocking auto-converts to {1} Shards | 獲得{0}精華即可立即解鎖 · 解鎖後的重複精華自動轉換為碎片{1}個 |
| 2724 | 레드 조각: 단계 상자·패스·미션에서 획득 → 승급에 사용 | Red Shards: from Stage Chests, Passes and Missions → used for Star Up | 赤紅碎片：從關卡寶箱·通行證·任務取得 → 用於升星 |
| 2725 | 22일 개근 루비 5,650 · 그날 출석해야 그날 보상을 받아요<br>지난 날 보상은 받을 수 없어요 | 5,650 Rubies for all 22 days · Check in on the day to get that day's reward<br>Past days' rewards can't be claimed | 全勤22天可得紅寶石5,650 · 需在當天簽到才能領取當天獎勵<br>無法領取過去日期的獎勵 |
| 2726 | 숲 | Forest | 森林 |
| 2727 | 나뭇가지 탄 1발(90%) — 같은 적을 3번 연속 맞히면 굵은 가지가 뻗어 추가 공격(90%) | 1 branch shot (90%) — hitting the same enemy 3 times in a row sprouts a thick branch for a bonus hit (90%) | 樹枝彈1發（90%） — 連續3次命中同一敵人時長出粗枝追加攻擊（90%） |
| 2728 | 나뭇가지 탄 2발(각 75%) | 2 branch shots (75% each) | 樹枝彈2發（各75%） |
| 2729 | 2번 연속 맞히면 굵은 가지 | Thick branch after 2 hits in a row | 連續命中2次會射出粗樹枝 |
| 2730 | 진화 — 굵은 가지 150% + 주변 1.5m까지 | Evolution — thick branch 150% + hits within 1.5m | 進化 — 粗枝 150% + 波及周圍 1.5m |
| 2731 | 연속 적중·추가 가지 | Combo Hits · Bonus Branch | 連續命中·額外分枝 |
| 2732 | 단일: 3초 동안 포탑 3대가 엘리트·보스 우선 집중 포격, 합계 DPS×{0}초 | Single: for 3s, 3 turrets focus fire (Elite/Boss first), DPS×{0}s total | 單體：3秒內3座砲塔優先集中轟擊精英·魔王，合計DPS×{0}秒 |
| 2733 | 광역: 주변 5.5m, 적마다 DPS×{0}초 + 밀쳐냄 + 나무 파편이 범위 밖 적에게 튐 | Area: 5.5m around, DPS×{0}s per enemy + knockback + splinters fly to enemies outside | 範圍：周圍5.5m，每個敵人DPS×{0}秒 + 擊退 + 木破片飛向範圍外的敵人 |
| 2734 | 광역: 주변 5.8m 충격파, 적마다 DPS×{0}초 + 밀쳐냄 | Area: 5.8m shockwave, DPS×{0}s per enemy + knockback | 範圍：周圍5.8m衝擊波，每個敵人DPS×{0}秒 + 擊退 |
| 2735 | 광역: 적이 가장 많은 방향으로 10m·폭 6m, 적마다 DPS×{0}초 + 30% 둔화 2초 | Area: 10m × 6m toward the most enemies, DPS×{0}s per enemy + 30% Slow for 2s | 範圍：朝敵人最多的方向10m·寬6m，每個敵人DPS×{0}秒 + 緩速30% 2秒 |
| 2736 | 광역: 적이 가장 많은 방향으로 16m·폭 6.4m, 적마다 DPS×{0}초 + 화상 | Area: 16m × 6.4m toward the most enemies, DPS×{0}s per enemy + Burn | 範圍：朝敵人最多的方向16m·寬6.4m，每個敵人DPS×{0}秒 + 燒傷 |
| 2737 | 남은 {0}일 · {1} 무료 해금 · 최대 {2}% 가치 | {0}d left · Free {1} unlock · Up to {2}% value | 剩餘 {0} 天 · 免費解鎖{1} · 最高 {2}% 價值 |
| 2738 | 6.0초마다 체력이 가장 많은 적과 사슬 연결(초당 60%), 사슬에 닿은 적 초당 30% | Every 6.0s, tethers the highest-HP enemy (60%/s); enemies touching the chain take 30%/s | 每6.0秒與生命值最高的敵人以鎖鏈連結（每秒60%），碰到鎖鏈的敵人每秒30% |
| 2739 | 12.0초마다 최대 HP 8% 보호막, 깨지면 비늘 파편 6개(80%) | Every 12.0s, a shield of 8% Max HP; when it breaks, 6 scale shards (80%) | 每12.0秒獲得最大HP 8%的護盾，破碎時射出鱗片破片6個（80%） |
| 2740 | 5.0초마다 둘레를 도는 빛줄기, 맞은 일반 적 석화 1.0초(취약 15%) + 50% | Every 5.0s, a beam sweeps around you: normal enemies hit are petrified for 1.0s (15% Vulnerable) + 50% | 每5.0秒發出環繞周身的光束，命中的普通敵人石化1.0秒（易傷15%） + 50% |
| 2741 | 4.5초마다 8m 안 적을 물어 200% + 출혈(취약 8%, 4초) | Every 4.5s, bites an enemy within 8m for 200% + bleed (8% Vulnerable, 4s) | 每4.5秒咬住8m內的敵人造成200% + 流血（易傷8%，4秒） |
| 2742 | 8.0초마다 적 많은 쪽으로 떠도는 회오리(7.0초), 초당 60% + 끌어당김 | Every 8.0s, a cyclone (7.0s) drifts toward crowds: 60%/s + pull | 每8.0秒朝敵人多的地方放出飄移龍捲風（7.0秒），每秒60% + 吸引 |
| 2743 | 4.0초마다 적·벽에 튕기는 구슬(최대 4회, 100%) | Every 4.0s, an orb that bounces off enemies and walls (up to 4 hits, 100%) | 每 4.0 秒發射會在敵人·牆壁間反彈的珠子（最多 4 次，100%） |
| 2744 | 새끼 용 1마리가 3.0초마다 날아가 물고 돌아옴(70%) | A wyrmling flies out every 3.0s to bite and returns (70%) | 1 隻幼龍每 3.0 秒飛出咬擊後返回（70%） |
| 2745 | 4.0초마다 적 많은 방향으로 9.0m 균열(120%), 끝에 돌기둥 + 밀쳐냄 | Every 4.0s, a 9.0m fissure toward the most enemies (120%), ending in a rock pillar that knocks back | 每4.0秒朝敵人最多的方向產生9.0m裂隙（120%），末端升起石柱 + 擊退 |
| 2746 | 6.0초마다 반지름 6.0m 고리가 안쪽으로 오므라들며 지나간 적 180% | Every 6.0s, a 6.0m ring shrinks inward, dealing 180% to enemies it passes | 每6.0秒半徑6.0m的光環向內收縮，對經過的敵人造成180%傷害 |
| 2747 | 움직인 길에 독 띠(2.0초), 띠 위 적 초당 40% | Leaves a poison trail where you move (2.0s); enemies on it take 40%/s | 移動路徑留下毒帶（2.0 秒），毒帶上的敵人每秒受到 40% |
| 2748 | 외 {0}개 | +{0} more | 等另外{0}個 |
| 2749 | 폭 | Width | 寬度 |
| 2750 | #독 | #Poison | #毒 |
| 2751 | #지속 | #Lingering | #持續 |
| 2752 | #빛 | #Light | #光 |
| 2753 | #제어 | #Control | #控制 |
| 2754 | #처형 | #Execute | #處決 |
| 2755 | #소환 | #Summon | #召喚 |
| 2756 | #도탄 | #Ricochet | #彈射 |
| 2757 | #파동 | #Wave | #波動 |
| 2758 | #진화 | #Evolution | #進化 |
| 2759 | 폭 {0} | Width {0} | 寬度 {0} |
| 2760 | 보호막 최대 HP {0} | Shield {0} Max HP | 護盾 最大 HP {0} |
| 2761 | {0} · 왕국 정복 {1}% · 천공 균열 {2}/{3} | {0} · Kingdom Conquest {1}% · Sky Rift {2}/{3} | {0} · 王國征服 {1}% · 天穹裂隙 {2}/{3} |
| 2762 | 천공 균열 지대 정복(쉬움 21~30단계) | Conquer the Sky Rift (Easy Stages 21–30) | 征服天穹裂隙地帶（簡單第21~30關） |
| 2763 |  (다음 단계: 월요일) |  (next tier: Monday) | （下一階段：星期一） |
| 2764 | 던전 🔒 | Dungeons 🔒 | 地下城 🔒 |
| 2765 | {0} {1}/{2} · ⚡ 행동력 {3} | {0} {1}/{2} · ⚡ Energy {3} | {0} {1}/{2} · ⚡ 體力 {3} |
| 2766 | 태엽 성채 정복(쉬움 31~35단계) | Conquer the Clockwork Citadel (Easy Stages 31–35) | 征服發條城塞（簡單第31~35關） |
| 2767 | 같은 장비 3개를 합성하면 {0}가 돼요 | Fuse 3 of the same gear to get {0} | 合成3件相同裝備可獲得{0} |
| 2768 | {0}줄 | {0} | {0}條 |
| 2769 | {0} {1}개 | {0} {1} | {0} {1}個 |
