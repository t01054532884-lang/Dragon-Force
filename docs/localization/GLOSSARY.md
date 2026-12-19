# 드래곤 특공대 용어집 (해외판, 2026-12-20 개발 2팀)

해외판 번역의 이름·용어는 이 파일 하나를 기준으로 맞춰요. 게임 안 사전(`src/i18n/*.ts`), 스토어 문구(기획팀 `docs/localization/zh-TW.md`·`ja.md`), 스크린샷 문구가 모두 같은 낱말을 써야 해요.

- 위쪽 "핵심 용어"와 "규칙"은 사람이 고쳐요. 바꾸면 사전도 같이 고쳐요.
- 아래 "자동 생성 이름표"는 `npm run i18n:glossary`가 게임 데이터(`src/data`)와 사전에서 다시 만들어요. 이름이 들어간 긴 문장이 다른 표기를 쓰면 "확인 결과"에 나와요(`-- --strict`는 그때 실패).
- 일본어(ja) 칸은 기획팀 `ja.md`(제작자 2026-12-19 확정 이름 ドラゴン遊撃隊)에서 옮긴 것과 초안이에요. 게임 일본어 사전(`src/i18n/ja.ts`)이 생기면 아래 이름표에도 ja 칸이 생겨요.

## 핵심 용어

| 한국어 | 영어 | 번체 중국어(zh-TW) | 일본어(ja) | 근거·메모 |
|---|---|---|---|---|
| 드래곤 특공대(게임 이름) | Dragon Force | 巨龍特攻隊 | ドラゴン遊撃隊 | 제작자 확정 2026-12-19. 일본어는 "特攻隊"를 쓰지 않음(기획팀 ja.md 사유) |
| 드래곤(일반 명사) | Dragon | 巨龍 | ドラゴン | 번체는 스토어 문구 "收集24種巨龍"에 맞춤. 종 이름은 "赤紅龍"처럼 X龍 그대로 |
| ○○ 드래곤(종 이름) | ○○ Dragon | ○○龍 | ○○ドラゴン | 아래 이름표 |
| 엘리트 | Elite | 精英 | エリート | 스토어 문구 |
| 보스 | Boss | 魔王 | ボス | 스토어 문구 "關卡魔王" |
| 2페이즈(보스) | Phase 2 | 第二階段 · 第 {0} 階段 | 第2形態 | 스토어 스크린샷 4번. "페이즈"는 階段 |
| 쉬움 / 어려움 / 매우 어려움 | Easy / Hard / Nightmare | 簡單 / 困難 / 噩夢 | イージー / ハード / ナイトメア | 스토어 문구 |
| 단계(스테이지) | Stage | 關卡 · 第{0}關 | ステージ | 스토어 "40關". 숫자가 붙으면 사전 엔진이 "3단계" → "第3關"으로 바꿈. 성장·미니게임의 "단계"는 階段 |
| 필살기 | Ultimate | 必殺技 | 必殺技 | 스토어 문구 |
| 기본 공격 | Basic Attack | 普通攻擊 | 通常攻撃 | |
| 액티브 / 패시브 | Active / Passive | 主動技能 / 被動技能 | アクティブ / パッシブ | |
| 화염 브레스 | Fire Breath | 火焰吐息 | ファイアブレス | 스토어 문구 |
| 번개 숨결 | Lightning Breath | 雷電吐息 | 雷のブレス | 스토어 문구 |
| 드래곤 메테오 | Dragon Meteor | 巨龍隕石 | ドラゴンメテオ | 스토어 문구 |
| 드래곤 오브 | Dragon Orb | 巨龍法球 | ドラゴンオーブ | |
| 얼음 파편 / 날개 폭풍 | Ice Shards / Wing Storm | 冰晶破片 / 羽翼風暴 | アイスシャード / ウィングストーム | |
| 연구소 | Lab | 研究所 | 研究所 | 스토어 문구 |
| 장비 / 룬 | Gear / Runes | 裝備 / 符文 | 装備 / ルーン | 스토어 문구 |
| 드래곤 패스 / 루비 패스 | Dragon Pass / Ruby Pass | 巨龍通行證 / 紅寶石通行證 | ドラゴンパス / ルビーパス | 스토어 문구 |
| 망토 / 발자국 / 스킨 | Cape / Footprints / Skins | 披風 / 足跡 / 外觀 | マント / 足あと / スキン | 스토어 문구 |
| 루비 / 골드 | Rubies / Gold | 紅寶石 / 金幣 | ルビー / ゴールド | |
| 행동력 | Energy | 體力 | スタミナ | |
| 정수 | Essence | 精華 | エッセンス | |
| 조각(드래곤 승급 재료) | Shards | 碎片 | かけら | |
| 범용 조각 | Universal Shards | 通用碎片 | 汎用かけら | |
| 파편(공격으로 날아가는 조각) | Shards | 破片 | 破片 | 번체는 재료 "碎片"과 구분해서 "破片" |
| 상자 / 개봉권 | Chest / Chest Ticket | 寶箱 / 開箱券 | 宝箱 / 開封券 | |
| 천장(보장) | Pity | 保底 | 天井 | 스토어 문구(번체 "保底規則", 일본어 "天井") |
| 스킨 룰렛 / 행운 룰렛 | Skin Roulette / Lucky Roulette | 外觀輪盤 / 幸運輪盤 | スキンルーレット / ラッキールーレット | 번체는 "轉盤" 말고 "輪盤"으로 통일 |
| 새 판(룰렛 교체) | new round | 新一輪 | 新ラウンド | |
| 선물함 | Mailbox | 禮物箱 | プレゼントボックス | |
| 검은 왕관 조각(이야기) | Black Crown Shard | 黑色王冠碎片 | 黒い王冠のかけら | 스토어 설명문 |
| 마수 / 성지(이야기) | Beasts / Holy Land | 魔獸 / 聖地 | 魔獣 / 聖地 | 스토어 설명문 |

## 규칙

1. **새 이름은 한국어·영어·번체 세 칸을 같이** 넣어요. 사전에 한 칸이라도 없으면 `npm run i18n:check`와 `npm run i18n:glossary`가 알려 줘요.
2. **이름은 뜻으로 옮겨요(음역보다 의역).** 영어는 뜻을 살린 영어 이름(잿빛 숲 → Ashen Forest), 번체는 그 뜻의 한자 이름(灰燼森林). 외래어 고유명(바하무트)만 음역(巴哈姆特 · バハムート).
3. **같은 낱말은 어디서나 같은 표기.** 이름이 긴 문장 안에 들어갈 때도 이름표와 똑같이 써요(예: 태엽 성채 = 發條城塞, "城寨" 아님).
4. 번체는 대만식 한자·표현(簡體字 금지). 숫자 단위는 사전 엔진이 바꿔요("3단계" → "第3關").
5. 결제·스토어·약관 문구는 `src/i18n/zh-TW.ts`의 "검수 전 초안" 아래에 두고, 원어민 검수가 끝나면 그 표시를 지워요. 2차 자체 검수(역번역) 결과는 공유 노트 `zh-tw/BACKTRANSLATION_REVIEW.md`(2026-12-20: 뜻 오류 0건, 표기 통일 2건 반영).
6. 게임 안 가격 표시(₩ 또는 스토어 현지 가격)는 제작자 결정 전이라 바꾸지 않아요.

## 2026-12-20 정리한 것

- 번체 일반 명사 "드래곤" 69곳: 龍 → 巨龍(스토어 문구에 맞춤). 예: 龍通行證 → 巨龍通行證, 史詩龍精華 → 史詩巨龍精華.
- 태엽 성채: 發條城寨 → 發條城塞(5곳, 요새라는 뜻에 맞춤). 1부 완결: 第1部 → 第一部.
- 유리 풍뎅이: Glass Beetle → Glass Scarab, 玻璃甲蟲 → 玻璃聖甲蟲(풍뎅이 = Scarab · 聖甲蟲에 맞춤).
- 스킨 룰렛 안내: 轉盤 → 輪盤, 新盤面 → 新一輪(2차 검수 제안).

<!-- 아래는 npm run i18n:glossary 가 만든다. 직접 고치지 말 것 -->

## 자동 생성 이름표

만든 날: 2026-12-19 · 언어: en, ja, zh-TW · 사전에 없는 칸은 비어 있음

### 드래곤 (24)

| 한국어 | 구분 | en | ja | zh-TW |
|---|---|---|---|---|
| 레드 드래곤 |  | Red Dragon | レッドドラゴン | 赤紅龍 |
| 빙하 드래곤 |  | Glacier Dragon | グレイシャードラゴン | 冰河龍 |
| 옐로 드래곤 |  | Yellow Dragon | イエロードラゴン | 金黃龍 |
| 그린 드래곤 |  | Green Dragon | グリーンドラゴン | 翠綠龍 |
| 화이트 드래곤 |  | White Dragon | ホワイトドラゴン | 純白龍 |
| 블랙 드래곤 |  | Black Dragon | ブラックドラゴン | 暗黑龍 |
| 스톤 드래곤 |  | Stone Dragon | ストーンドラゴン | 岩石龍 |
| 윈드 드래곤 |  | Wind Dragon | ウィンドドラゴン | 疾風龍 |
| 워터 드래곤 |  | Water Dragon | ウォータードラゴン | 流水龍 |
| 샌드 드래곤 |  | Sand Dragon | サンドドラゴン | 沙塵龍 |
| 스틸 드래곤 |  | Steel Dragon | スチールドラゴン | 鋼鐵龍 |
| 블룸 드래곤 |  | Bloom Dragon | ブルームドラゴン | 花綻龍 |
| 하울 드래곤 |  | Howl Dragon | ハウルドラゴン | 咆哮龍 |
| 크림슨 드래곤 |  | Crimson Dragon | クリムゾンドラゴン | 緋紅龍 |
| 미러 드래곤 |  | Mirror Dragon | ミラードラゴン | 明鏡龍 |
| 크로노 드래곤 |  | Chrono Dragon | クロノドラゴン | 時光龍 |
| 보이드 드래곤 |  | Void Dragon | ヴォイドドラゴン | 虛空龍 |
| 오로라 드래곤 |  | Aurora Dragon | オーロラドラゴン | 極光龍 |
| 아케인 드래곤 |  | Arcane Dragon | アルカナドラゴン | 奧術龍 |
| 기어스 드래곤 |  | Gears Dragon | ギアーズドラゴン | 齒輪龍 |
| 실바 드래곤 |  | Silva Dragon | シルバドラゴン | 森靈龍 |
| 포지 드래곤 |  | Forge Dragon | フォージドラゴン | 熔爐龍 |
| 크리스탈 드래곤 |  | Crystal Dragon | クリスタルドラゴン | 水晶龍 |
| 바하무트 드래곤 |  | Bahamut Dragon | バハムートドラゴン | 巴哈姆特龍 |

### 지역(챕터) (10)

| 한국어 | 구분 | en | ja | zh-TW |
|---|---|---|---|---|
| 잿빛 숲 | 챕터 1 | Ashen Forest | 灰の森 | 灰燼森林 |
| 불타는 요새 | 챕터 2 | Burning Fortress | 燃える要塞 | 燃燒要塞 |
| 영원의 설원 | 챕터 3 | Eternal Snowfield | 永遠の雪原 | 永恆雪原 |
| 저주받은 왕국 | 챕터 4 | Cursed Kingdom | 呪われた王国 | 被詛咒的王國 |
| 고대 용의 성역 | 챕터 5 | Ancient Dragon Sanctum | 古代竜の聖域 | 遠古龍之聖域 |
| 폭풍 해협 | 챕터 6 | Storm Strait | 嵐の海峡 | 風暴海峽 |
| 신기루 사막 | 챕터 7 | Mirage Desert | 蜃気楼の砂漠 | 蜃景沙漠 |
| 균열의 핵 | 챕터 8 | Rift Core | 亀裂の核 | 裂隙之核 |
| 태엽 성채 | 챕터 9 | Clockwork Citadel | ぜんまい城塞 | 發條城塞 |
| 봉인의 심연 | 챕터 10 | Sealed Abyss | 封印の深淵 | 封印深淵 |

### 던전 (3)

| 한국어 | 구분 | en | ja | zh-TW |
|---|---|---|---|---|
| 레벨업 던전 |  | Level-Up Dungeon | レベルアップダンジョン | 升級地下城 |
| 장비 던전 |  | Gear Dungeon | 装備ダンジョン | 裝備地下城 |
| 룬 던전 |  | Rune Dungeon | ルーンダンジョン | 符文地下城 |

### 적·엘리트·보스 (239)

| 한국어 | 구분 | en | ja | zh-TW |
|---|---|---|---|---|
| 가시뿔 트렌트 | 보스 | Thornhorn Treant |  | 棘角樹人 |
| 달그림자 포식자 | 보스 | Moonshadow Devourer |  | 月影吞噬者 |
| 숲의 심장 모르칸 | 보스 | Morkan, Heart of the Forest |  | 森林之心 莫爾坎 |
| 마수왕 베르칸 | 보스 | Vercan, King of Beasts |  | 獸王貝爾坎 |
| 철혈 장군 드라반 | 보스 | Ironblood General Draban |  | 鐵血將軍 德拉班 |
| 용광로 거인 그라움 | 보스 | Graum, the Furnace Giant |  | 熔爐巨人 格勞姆 |
| 불꽃 기사 발테리온 | 보스 | Valterion, the Flame Knight |  | 烈焰騎士 瓦特里昂 |
| 빙결 수호수 아이르 | 보스 | Air, the Frozen Guardian Beast |  | 冰封守護獸 艾爾 |
| 수정 골렘 카르디온 | 보스 | Kardion, the Crystal Golem |  | 水晶魔像 卡迪昂 |
| 백설의 여왕 세리아 | 보스 | Seria, the Snow Queen |  | 白雪女王 賽莉亞 |
| 서리 군주 발키르 | 보스 | Valkir, the Frost Lord |  | 冰霜君主 瓦爾基爾 |
| 영혼 수확자 모르테 | 보스 | Morte, the Soul Reaper |  | 靈魂收割者 莫爾特 |
| 타락한 대사제 노크스 | 보스 | Nox, the Fallen High Priest |  | 墮落大祭司 諾克斯 |
| 망령 장군 바르간 | 보스 | Wraith General Bargan |  | 亡靈將軍 巴爾甘 |
| 저주왕 아르데온 | 보스 | Ardeon, the Cursed King |  | 詛咒王阿爾德翁 |
| 황금 수호자 아우렌 | 보스 | Auren, the Golden Guardian |  | 黃金守護者 奧倫 |
| 별의 감시자 루미엘 | 보스 | Lumiel, Watcher of Stars |  | 星之守望者 盧米埃爾 |
| 용의 심판자 세르칸 | 보스 | Serkan, Judge of Dragons |  | 龍之審判者 瑟坎 |
| 봉인 수호룡 에이르곤 | 보스 | Eirgon, Seal Guardian Dragon |  | 封印守護龍 艾爾貢 |
| 닻의 선장 바르도르 | 보스 | Anchor Captain Bardor |  | 鐵錨船長 巴爾多 |
| 와류 해룡 넬라크 | 보스 | Maelstrom Wyrm Nelrak |  | 漩渦海龍 奈拉克 |
| 산호 여제 마렌시아 | 보스 | Coral Empress Marencia |  | 珊瑚女帝 瑪倫西亞 |
| 폭풍 등대 거인 루멘하르트 | 보스 | Storm Lighthouse Giant Lumenhart |  | 風暴燈塔巨人 盧門哈特 |
| 유리 전갈왕 사이르카 | 보스 | Glass Scorpion King Sairka |  | 玻璃蠍王 賽爾卡 |
| 신기루 왕 미라즈 | 보스 | Mirage King Miraz |  | 蜃樓之王 米拉茲 |
| 해시계 수호자 솔라켄 | 보스 | Sundial Guardian Solaken |  | 日晷守護者 索拉肯 |
| 모래폭풍 군주 하샤드 | 보스 | Sandstorm Lord Hashad |  | 沙暴君主 哈夏德 |
| 천공 거신 우르반 | 보스 | Sky Colossus Urban |  | 天穹巨神 烏爾班 |
| 꿈을 삼킨 용 솜니르 | 보스 | Somnir, the Dream-Eater Dragon |  | 吞夢之龍 索姆尼爾 |
| 톱니 기사 코그란 | 보스 | Gear Knight Cogran |  | 齒輪騎士 柯格蘭 |
| 용광로 심장 보일락 | 보스 | Furnace Heart Boilak |  | 熔爐之心 波伊拉克 |
| 병기 감독관 아르마 | 보스 | Arms Overseer Arma |  | 兵器監督官 阿瑪 |
| 시계탑 파수꾼 템포릭 | 보스 | Clocktower Warden Tempolic |  | 鐘樓守衛 坦波利克 |
| 태엽 거룡 브라스벨 | 보스 | Clockwork Wyrm Brassbell |  | 發條巨龍 布拉斯貝爾 |
| 사슬 간수장 그림워드 | 보스 | Grimward, Chain Warden |  | 鎖鏈獄長 格林沃德 |
| 메아리 군주 레조나르 | 보스 | Resonar, Lord of Echoes |  | 回音君主 雷佐納爾 |
| 납골당 여왕 베스페라 | 보스 | Vespera, Ossuary Queen |  | 骸骨堂女王 薇絲佩菈 |
| 망각의 큰뱀 오블리비아 | 보스 | Oblivia, Serpent of Oblivion |  | 遺忘巨蛇 奧布莉維亞 |
| 봉인의 군주 아비소르 | 보스 | Abyssor, Lord of the Seal |  | 封印君主 阿比索爾 |
| 가시 멧돼지 | 엘리트 | Thorn Boar |  | 尖刺野豬 |
| 덩굴 사냥꾼 | 엘리트 | Vine Hunter |  | 藤蔓獵人 |
| 그림자 표범 | 엘리트 | Shadow Panther |  | 暗影獵豹 |
| 저주받은 사냥꾼 | 엘리트 | Cursed Hunter |  | 被詛咒的獵人 |
| 포자 여왕 | 엘리트 | Spore Queen |  | 孢子女王 |
| 고목 거인 | 엘리트 | Elder Giant |  | 古木巨人 |
| 화염 돌격병 | 엘리트 | Flame Charger |  | 火焰突擊兵 |
| 용암 골렘 | 엘리트 | Lava Golem |  | 熔岩魔像 |
| 광전사 대장 | 엘리트 | Berserker Captain |  | 狂戰士隊長 |
| 기사단 지휘관 | 엘리트 | Order Commander |  | 騎士團指揮官 |
| 화염 제련수 | 엘리트 | Flame Forgebeast |  | 火焰冶煉獸 |
| 철갑 거인 | 엘리트 | Iron Giant |  | 鐵甲巨人 |
| 성벽 파괴자 | 엘리트 | Wallbreaker |  | 破城者 |
| 화염 집행관 | 엘리트 | Flame Executioner |  | 火焰執行官 |
| 얼음 늑대왕 | 엘리트 | Ice Wolf King |  | 冰狼王 |
| 서리 마법사 | 엘리트 | Rime Mage |  | 霜寒法師 |
| 수정 거미 여왕 | 엘리트 | Crystal Spider Queen |  | 水晶蜘蛛女王 |
| 얼음 거인 | 엘리트 | Ice Giant |  | 冰巨人 |
| 설원 맹수 | 엘리트 | Snowfield Beast |  | 雪原猛獸 |
| 폭풍 주술사 | 엘리트 | Storm Shaman |  | 風暴巫師 |
| 빙궁 수호기사 | 엘리트 | Ice Palace Knight |  | 冰宮守護騎士 |
| 얼음 심판관 | 엘리트 | Ice Arbiter |  | 冰之審判官 |
| 망령 기사 | 엘리트 | Wraith Knight |  | 亡靈騎士 |
| 저주의 사제 | 엘리트 | Priest of the Curse |  | 詛咒祭司 |
| 암흑 집행관 | 엘리트 | Dark Executioner |  | 黑暗執行官 |
| 그림자 사제 | 엘리트 | Shadow Priest |  | 暗影祭司 |
| 흑기사 대장 | 엘리트 | Black Knight Captain |  | 黑騎士隊長 |
| 영혼 포식자 | 엘리트 | Soul Devourer |  | 靈魂吞噬者 |
| 왕궁 집행관 | 엘리트 | Palace Executioner |  | 王宮執行官 |
| 암흑 주술왕 | 엘리트 | Dark Witch King |  | 黑暗巫王 |
| 고대 창기사 | 엘리트 | Ancient Lancer |  | 遠古槍騎士 |
| 마력 거인 | 엘리트 | Arcane Giant |  | 魔力巨人 |
| 별빛 집행관 | 엘리트 | Starlight Executioner |  | 星光執行官 |
| 차원 파수꾼 | 엘리트 | Dimension Warden |  | 次元守望者 |
| 용의 사도 | 엘리트 | Dragon Apostle |  | 龍之使徒 |
| 고대 대장 | 엘리트 | Ancient Captain |  | 遠古隊長 |
| 봉인의 파수꾼 | 엘리트 | Seal Sentinel |  | 封印哨兵 |
| 성역 집행관 | 엘리트 | Sanctum Executioner |  | 聖域執行官 |
| 바위집게 | 엘리트 | Rock Claw |  | 岩鉗蟹 |
| 바다안개 마녀 | 엘리트 | Sea-Mist Witch |  | 海霧女巫 |
| 해류 기사 | 엘리트 | Current Knight |  | 海流騎士 |
| 소용돌이 무녀 | 엘리트 | Vortex Priestess |  | 漩渦巫女 |
| 산호 거북 수호자 | 엘리트 | Coral Turtle Warden |  | 珊瑚龜守護者 |
| 진주 세이렌 | 엘리트 | Pearl Siren |  | 珍珠賽蓮 |
| 등대 파수병 | 엘리트 | Lighthouse Guard |  | 燈塔守衛 |
| 폭풍새 여왕 | 엘리트 | Stormbird Queen |  | 風暴鳥女王 |
| 유리 골렘 | 엘리트 | Glass Golem |  | 玻璃魔像 |
| 모래 암살자 | 엘리트 | Sand Assassin |  | 沙之刺客 |
| 환영 무희 | 엘리트 | Illusion Dancer |  | 幻影舞者 |
| 시장 경비대장 | 엘리트 | Market Captain |  | 市集警備隊長 |
| 해시계 집행관 | 엘리트 | Sundial Executioner |  | 日晷執行官 |
| 태양 독수리 | 엘리트 | Sun Eagle |  | 太陽鷹 |
| 석관 수호상 | 엘리트 | Sarcophagus Guardian |  | 石棺守護像 |
| 모래폭풍 술사 | 엘리트 | Sandstorm Caster |  | 沙暴術士 |
| 구름 고래 | 엘리트 | Cloud Whale |  | 雲鯨 |
| 균열 기사 | 엘리트 | Rift Knight |  | 裂隙騎士 |
| 꿈 파수꾼 | 엘리트 | Dream Warden |  | 夢之守望者 |
| 균열 사도 | 엘리트 | Rift Apostle |  | 裂隙使徒 |
| 증기 망치병 | 엘리트 | Steam Hammerer |  | 蒸汽鎚兵 |
| 톱니 투척수 | 엘리트 | Gear Thrower |  | 齒輪投擲手 |
| 보일러 거인 | 엘리트 | Boiler Giant |  | 鍋爐巨人 |
| 증기 술사 | 엘리트 | Steam Mage |  | 蒸汽術士 |
| 병기고 지휘관 | 엘리트 | Armory Chief |  | 兵工廠指揮官 |
| 쌍검 자동인형 | 엘리트 | Twin-Blade Automaton |  | 雙劍自動人偶 |
| 초침 검사 | 엘리트 | Second-Hand Swordsman |  | 秒針劍士 |
| 종지기 | 엘리트 | Bell Ringer |  | 敲鐘人 |
| 문지기 석상 | 엘리트 | Gate Statue |  | 守門石像 |
| 사슬 사냥꾼 | 엘리트 | Chain Hunter |  | 鎖鏈獵人 |
| 동굴 직조자 | 엘리트 | Cave Weaver |  | 洞窟織者 |
| 석순 거인 | 엘리트 | Stalagmite Brute |  | 石筍巨人 |
| 납골당 기사 | 엘리트 | Crypt Knight |  | 納骨堂騎士 |
| 뼈 거인 | 엘리트 | Bone Giant |  | 骷髏巨人 |
| 안개 뱃사공 | 엘리트 | Mist Ferryman |  | 迷霧船夫 |
| 잠긴 거인 | 엘리트 | Drowned Titan |  | 沉沒巨人 |
| 그림자 늑대 | 1단계 | Shadow Wolf |  | 暗影狼 |
| 철갑 멧돼지 | 1단계 | Ironclad Boar |  | 鐵甲野豬 |
| 월광송곳니 | 1단계 | Moonfang |  | 月光獠牙 |
| 철갑어미 | 1단계 | Ironclad Matriarch |  | 鐵甲之母 |
| 회색갈기 우두머리 | 1단계 | Greymane Alpha |  | 灰鬃頭目 |
| 가시벌레 | 일반 | Thorn Beetle |  | 尖刺甲蟲 |
| 덩굴 정령 | 일반 | Vine Spirit |  | 藤蔓精靈 |
| 덩굴 싹 | 일반 | Vine Sprout |  | 藤蔓新芽 |
| 숲 궁수 | 일반 | Forest Archer |  | 森林弓手 |
| 광폭 늑대 | 일반 | Rabid Wolf |  | 狂暴狼 |
| 망령 사냥꾼 | 일반 | Wraith Hunter |  | 亡靈獵人 |
| 까마귀 떼 | 일반 | Crow Swarm |  | 烏鴉群 |
| 썩은 정령 | 일반 | Rotten Spirit |  | 腐朽精靈 |
| 포자 괴물 | 일반 | Spore Beast |  | 孢子怪物 |
| 고목 수호병 | 일반 | Elderwood Guard |  | 古木守衛 |
| 포자 진드기 | 일반 | Spore Mite |  | 孢子蟎 |
| 나무 정령 | 일반 | Wood Spirit |  | 樹木精靈 |
| 화염 임프 | 일반 | Flame Imp |  | 火焰小惡魔 |
| 쇠갑옷 병사 | 일반 | Ironclad Soldier |  | 鐵甲士兵 |
| 불꽃 박쥐 | 일반 | Flame Bat |  | 火焰蝙蝠 |
| 창병 | 일반 | Spearman |  | 槍兵 |
| 화염 궁수 | 일반 | Flame Archer |  | 火焰弓手 |
| 방패 기사 | 일반 | Shield Knight |  | 盾騎士 |
| 용암 슬라임 | 일반 | Lava Slime |  | 熔岩史萊姆 |
| 대장장이 망령 | 일반 | Wraith Smith |  | 鐵匠亡靈 |
| 용암 투척병 | 일반 | Lava Thrower |  | 熔岩投擲兵 |
| 흑기사 | 일반 | Black Knight |  | 黑騎士 |
| 화염 마도사 | 일반 | Flame Sorcerer |  | 火焰魔導士 |
| 폭발 임프 | 일반 | Blast Imp |  | 爆破小惡魔 |
| 눈늑대 | 일반 | Snow Wolf |  | 雪狼 |
| 얼음 박쥐 | 일반 | Ice Bat |  | 冰蝙蝠 |
| 설원 정령 | 일반 | Snowfield Spirit |  | 雪原精靈 |
| 수정 거미 | 일반 | Crystal Spider |  | 水晶蜘蛛 |
| 얼음 골렘 | 일반 | Ice Golem |  | 冰魔像 |
| 수정 박쥐 | 일반 | Crystal Bat |  | 水晶蝙蝠 |
| 눈폭풍 정령 | 일반 | Snowstorm Spirit |  | 暴風雪精靈 |
| 설원 사냥꾼 | 일반 | Snowfield Hunter |  | 雪原獵人 |
| 얼음 창병 | 일반 | Ice Spearman |  | 冰槍兵 |
| 서리 분신 | 일반 | Frost Clone |  | 冰霜分身 |
| 얼음 기사 | 일반 | Ice Knight |  | 冰騎士 |
| 빙결 마법사 | 일반 | Frost Mage |  | 冰凍法師 |
| 서리 망령 | 일반 | Frost Wraith |  | 冰霜亡靈 |
| 망령 병사 | 일반 | Wraith Soldier |  | 亡靈士兵 |
| 저주받은 시민 | 일반 | Cursed Citizen |  | 被詛咒的市民 |
| 검은 까마귀 | 일반 | Black Raven |  | 黑烏鴉 |
| 암흑 신도 | 일반 | Dark Cultist |  | 黑暗信徒 |
| 그림자 사냥꾼 | 일반 | Shadow Hunter |  | 暗影獵人 |
| 저주술사 | 일반 | Hexcaster |  | 詛咒術士 |
| 저주 임프 | 일반 | Cursed Imp |  | 詛咒小惡魔 |
| 영혼 병사 | 일반 | Soul Soldier |  | 靈魂士兵 |
| 저주 골렘 | 일반 | Cursed Golem |  | 詛咒魔像 |
| 망령 기병 | 일반 | Wraith Cavalry |  | 亡靈騎兵 |
| 왕궁 망령 | 일반 | Palace Wraith |  | 王宮亡靈 |
| 암흑 마도사 | 일반 | Dark Sorcerer |  | 黑暗魔導士 |
| 저주받은 수호병 | 일반 | Cursed Guard |  | 被詛咒的守衛 |
| 환영 분신 | 일반 | Phantom Clone |  | 幻影分身 |
| 고대 수호병 | 일반 | Ancient Guardian |  | 遠古守衛 |
| 마력 정령 | 일반 | Arcane Spirit |  | 魔力精靈 |
| 황금 갑충 | 일반 | Golden Beetle |  | 黃金甲蟲 |
| 별빛 정령 | 일반 | Starlight Spirit |  | 星光精靈 |
| 마력 궁수 | 일반 | Arcane Archer |  | 魔力弓手 |
| 공간 추적자 | 일반 | Rift Stalker |  | 空間追獵者 |
| 고대 용병 | 일반 | Ancient Mercenary |  | 遠古傭兵 |
| 용의 영혼 | 일반 | Dragon Soul |  | 龍之魂 |
| 마력 수호병 | 일반 | Arcane Guard |  | 魔力守衛 |
| 봉인 수호병 | 일반 | Seal Guard |  | 封印守衛 |
| 마력 골렘 | 일반 | Arcane Golem |  | 魔力魔像 |
| 고대 정령 | 일반 | Ancient Spirit |  | 遠古精靈 |
| 소금 집게게 | 일반 | Salt Pincer Crab |  | 鹽鉗蟹 |
| 떠돌이 해파리 | 일반 | Drifting Jellyfish |  | 漂流水母 |
| 작살 망령 해적 | 일반 | Harpoon Wraith Pirate |  | 魚叉亡靈海盜 |
| 번개 장어 | 일반 | Volt Eel |  | 雷電鰻 |
| 물보라 정령 | 일반 | Spray Spirit |  | 浪花精靈 |
| 따개비 골렘 | 일반 | Barnacle Golem |  | 藤壺魔像 |
| 산호 덩어리 | 일반 | Coral Lump |  | 珊瑚塊 |
| 가시 복어 | 일반 | Spine Puffer |  | 尖刺河豚 |
| 등불 아귀 | 일반 | Lantern Angler |  | 燈籠鮟鱇 |
| 산호 새끼 | 일반 | Coral Hatchling |  | 幼珊瑚 |
| 피뢰침 병사 | 일반 | Lightning-Rod Soldier |  | 避雷針士兵 |
| 폭풍 갈매기 | 일반 | Storm Gull |  | 風暴海鷗 |
| 번개 꼬마 정령 | 일반 | Spark Sprite |  | 小閃電精靈 |
| 유리 풍뎅이 | 일반 | Glass Scarab |  | 玻璃聖甲蟲 |
| 모래 잠행자 | 일반 | Sand Lurker |  | 沙之潛行者 |
| 모래 투석병 | 일반 | Sand Slinger |  | 投石沙兵 |
| 신기루 여우 | 일반 | Mirage Fox |  | 蜃景狐 |
| 양탄자 주술사 | 일반 | Carpet Shaman |  | 地毯術士 |
| 모래 도깨비불 | 일반 | Sand Wisp |  | 沙之鬼火 |
| 짐꾼 골렘 | 일반 | Porter Golem |  | 搬運魔像 |
| 신기루 분신 | 일반 | Mirage Clone |  | 蜃景分身 |
| 태양 사제 | 일반 | Sun Priest |  | 太陽祭司 |
| 오벨리스크 보초 | 일반 | Obelisk Sentry |  | 方尖碑哨兵 |
| 그을린 들개 | 일반 | Scorched Hound |  | 焦灼野犬 |
| 풍뎅이 사제 | 일반 | Scarab Priest |  | 聖甲蟲祭司 |
| 풍뎅이 | 일반 | Scarab |  | 聖甲蟲 |
| 모래 정령 | 일반 | Sand Spirit |  | 沙之精靈 |
| 왕릉 석상 | 일반 | Tomb Statue |  | 王陵石像 |
| 하늘 가오리 | 일반 | Sky Ray |  | 天空魟魚 |
| 떠도는 바위 정령 | 일반 | Drifting Rock Spirit |  | 漂泊岩石精靈 |
| 균열 감시자 | 일반 | Rift Watcher |  | 裂隙監視者 |
| 균열 새끼 | 일반 | Rift Spawn |  | 裂隙幼體 |
| 꿈 나방 | 일반 | Dream Moth |  | 夢之蛾 |
| 균열 기사병 | 일반 | Rift Trooper |  | 裂隙騎兵 |
| 태엽 쥐 | 일반 | Clockwork Rat |  | 發條鼠 |
| 톱니 굴렁쇠 | 일반 | Gear Roller |  | 齒輪滾環 |
| 놋쇠 경비병 | 일반 | Brass Guard |  | 黃銅守衛 |
| 증기 꼬마 로봇 | 일반 | Little Steam Bot |  | 蒸汽小機器人 |
| 용광로 골렘 | 일반 | Furnace Golem |  | 熔爐魔像 |
| 곡사 포병 | 일반 | Mortar Gunner |  | 曲射砲兵 |
| 태엽 병정 | 일반 | Wind-up Soldier |  | 發條士兵 |
| 드릴 두더지 | 일반 | Drill Mole |  | 鑽地鼴鼠 |
| 석궁 자동인형 | 일반 | Crossbow Automaton |  | 弩弓自動人偶 |
| 시계 박쥐 | 일반 | Clock Bat |  | 時鐘蝙蝠 |
| 추 기사 | 일반 | Pendulum Knight |  | 鐘擺騎士 |
| 시계 술사 | 일반 | Clock Mage |  | 時鐘術士 |
| 사슬 망령 | 일반 | Chain Wraith |  | 鎖鏈亡靈 |
| 흑요석 딱정벌레 | 일반 | Obsidian Beetle |  | 黑曜石甲蟲 |
| 봉인 도깨비불 | 일반 | Seal Wisp |  | 封印鬼火 |
| 메아리 박쥐 | 일반 | Echo Bat |  | 回響蝙蝠 |
| 수정 가재 | 일반 | Shard Crawler |  | 水晶螯蝦 |
| 유령 등불 | 일반 | Lantern Shade |  | 幽靈燈籠 |
| 뼈 병사 | 일반 | Bone Soldier |  | 骷髏士兵 |
| 흑요석 골렘 | 일반 | Obsidian Golem |  | 黑曜石魔像 |
| 저주 두개골 | 일반 | Skull Caster |  | 詛咒頭骨 |
| 망각 장어 | 일반 | Lethe Eel |  | 遺忘鰻 |
| 안개 유령 | 일반 | Mist Ghost |  | 迷霧幽靈 |
| 사슬 물레 | 일반 | Chain Reel |  | 鎖鏈紡車 |

### 보스 2페이즈 패턴 (40)

| 한국어 | 구분 | en | ja | zh-TW |
|---|---|---|---|---|
| 엇갈린 닻(진자 5번) |  | Crossed Anchors (5 swings) |  | 交錯之錨(擺盪 5 次) |
| 대와류(회전 탄막) |  | Great Maelstrom (spiral barrage) |  | 大漩渦（旋轉彈幕） |
| 산란기(새끼 5) |  | Spawning Season (5 hatchlings) |  | 產卵期（幼體5） |
| 폭풍 회로(8방향 직선) |  | Storm Circuit (8-way lines) |  | 風暴迴路(8 方向直線) |
| 독침 폭우(흩어진 원 7) |  | Stinger Downpour (7 scattered circles) |  | 毒刺暴雨(分散圓圈7) |
| 거울의 미궁(분신) |  | Mirror Maze (clones) |  | 鏡之迷宮（分身） |
| 정오의 심판(안전 원) |  | Noon Judgment (safe circle) |  | 正午審判(安全圈) |
| 왕릉의 폭풍(이어지는 원 7) |  | Tomb Storm (7 chained circles) |  | 王陵風暴(連續圓圈7) |
| 역류하는 하늘(회전 탄막 4) |  | Reversing Sky (4 spiral waves) |  | 逆流之天(旋轉彈幕4) |
| 꿈의 붕괴(3페이즈) |  | Dream Collapse (3 phases) |  | 夢境崩塌（3 階段） |
| 톱니 팔방참(8방향 직선) |  | Gear Octaslash (8-way lines) |  | 齒輪八方斬(8方向直線) |
| 증기 분출(회전 탄막 3번) |  | Steam Burst (3 spinning barrages) |  | 蒸氣噴發(旋轉彈幕3次) |
| 포격 행진(이어지는 폭격 6곳) |  | Barrage March (6 chained blasts) |  | 砲擊行進(連續轟炸6處) |
| 종소리(연속 고리 3번) |  | Toll of Bells (3 rings in a row) |  | 鐘聲(連續光環 3 次) |
| 증기 팔방포(8방향 직선) |  | Steam Octacannon (8-way lines) |  | 蒸氣八方砲(8方向直線) |
| 봉인 말뚝(흩어진 원 5) |  | Seal Stakes (5 scattered circles) |  | 封印樁(分散圓圈5) |
| 메아리 소용돌이(회전 탄막 4) |  | Echo Vortex (4 spinning barrages) |  | 回音漩渦(旋轉彈幕4) |
| 뼈 창 행렬(이어지는 직선 3) |  | Bone Spear March (3 chained lines) |  | 骨矛行列(連續直線3) |
| 대잠행(솟구침 4번) |  | Great Burrow (4 eruptions) |  | 大潛行(噴發 4 次) |
| 봉인 붕괴(3페이즈) |  | Seal Collapse (phase 3) |  | 封印崩毀(第 3 階段) |
| 피의 울부짖음(고리 충격파) |  | Blood Howl (ring shockwave) |  | 血之嚎叫(環形衝擊波) |
| 가시뿌리 폭발(6방향 직선) |  | Thornroot Burst (6-way lines) |  | 荊棘根爆發(6方向直線) |
| 달그림자 소용돌이(회전 탄막 3번) |  | Moonshadow Vortex (3 spinning barrages) |  | 月影漩渦（旋轉彈幕3次） |
| 포자 대폭발(주변 6곳·둔화) |  | Spore Burst (6 spots around · Slow) |  | 孢子大爆發(周圍6處·緩速) |
| 마수왕의 포효(연속 고리 3번) |  | Beast King's Roar (3 rings in a row) |  | 魔獸王咆哮(連續環形3次) |
| 전군 돌격(드래곤 쪽으로 이어지는 폭격 6곳) |  | All-Out Charge (6 strikes toward the dragon) |  | 全軍突擊(朝巨龍連續轟炸 6 處) |
| 용광로 분출(회전 탄막 3번, 12발) |  | Furnace Eruption (3 spinning barrages, 12 shots) |  | 熔爐噴發（旋轉彈幕3次，12發） |
| 화염 팔방참(8방향 직선) |  | Flame Eightfold Slash (8-way lines) |  | 火焰八方斬(8 方向直線) |
| 빙결 가시길(이어지는 얼음 가시 6곳·둔화) |  | Frost Spike Trail (6 ice spikes in a line · Slow) |  | 冰凍荊棘路(連成一線的 6 根冰刺·緩速) |
| 수정 공명(연속 고리 3번) |  | Crystal Resonance (3 rings in a row) |  | 水晶共鳴(連續環形3次) |
| 눈보라 강림(주변 7곳·둔화) |  | Blizzard Descent (7 spots around · Slow) |  | 暴風雪降臨(周圍7處·緩速) |
| 서리 팔방검(8방향 직선) |  | Frost Eightfold Blade (8-way lines) |  | 冰霜八方劍(8 方向直線) |
| 영혼 소용돌이(회전 탄막 3번) |  | Soul Vortex (3 spinning barrages) |  | 靈魂漩渦(旋轉彈幕3次) |
| 저주의 행렬(이어지는 저주 폭발 7곳) |  | Procession of Curses (7 curse blasts in a line) |  | 詛咒行列（連續7處詛咒爆炸） |
| 망령 진군(연속 고리 3번) |  | Wraith March (3 rings in a row) |  | 亡靈進軍(連續環形3次) |
| 저주왕의 칙령(회전 탄막 3번) |  | Cursed King's Decree (3 spinning barrages) |  | 詛咒王敕令(旋轉彈幕3次) |
| 태양 광휘(8방향 빛줄기) |  | Solar Radiance (8-way light beams) |  | 太陽光輝(8 方向光束) |
| 유성우(주변 8곳) |  | Meteor Shower (8 spots around) |  | 流星雨（周圍 8 處） |
| 용염 행진(이어지는 화염 7곳) |  | Dragonflame March (7 flames in a line) |  | 龍焰行進(連續火焰7處) |
| 봉인 해방(연속 고리 4번) |  | Seal Release (4 rings in a row) |  | 封印解放(連續環形4次) |

### 확인 결과

- 빠진 이름·표기 차이 없음
- [ja] 초안: 이름 279개 아직 번역 안 됨(빈칸)
