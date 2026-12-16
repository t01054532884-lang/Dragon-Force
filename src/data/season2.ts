import { M } from './stats';
import type { EnemyDef, PatternSpec } from './enemies';
import { S1 } from './season1';

// 21~30단계 「천공 균열 지대」(기획팀 21~30단계 기획서 v0.3, 제작자 12/3: 1.0.7 쉬움 먼저).
// 이름·몬스터·보스 구성은 기획서 3장. 2~20단계와 같은 틀(공통 AI 5종 + 보스 패턴 모듈)을 쓰고,
// 새 패턴은 21·25·30 보스 중심(끌어당김·진자·회수 투척·낙인·모래 잠행·안전 원·3페이즈), 나머지는 기존 패턴 조합으로 근사.
// 능력치·패턴 수치는 1단계 기준(단계 배율은 stages.ts difficulty가 곱함) — 봇 측정으로 맞춘 임시값.
const { chase, fast, charge, ranged, tank, summoner, minion, elite, heavyElite, boss, P } = S1;

// ───────── 21~30 새 패턴(1단계 기준 피해) ─────────
const N = {
  /** 닻 끌어당김: 조준선 1초 → 1.5초 동안 보스 쪽으로 끌림 + 보스 주변 내려찍기(끌림을 거슬러 벗어나면 됨) */
  pull: (damage = 22, r = 2.6 * M): PatternSpec => ({ t: 'pull', at: 'self', count: 1, ms: 1500, speed: 105, r, damage }),
  /** 소용돌이: 드래곤 근처 1~2곳으로 끌림, 가운데 원 피해 */
  well: (count = 1, damage = 18): PatternSpec => ({ t: 'pull', at: 'near', count, ms: 2200, speed: 85, r: 1.4 * M, damage }),
  /** 진자 추: 보스 앞 반원을 좌우로 번갈아 쓸기(매번 1초 예고) */
  pendulum: (swings = 3, damage = 22, r = 5.5 * M): PatternSpec => ({ t: 'pendulum', swings, half: 0.75, r, damage }),
  /** 회수 투척: 무기가 나갔다가 같은 길로 돌아옴 */
  boomerang: (count = 3, damage = 15, spread = 0.7): PatternSpec => ({ t: 'boomerang', count, spread, speed: 380, range: 9 * M, damage }),
  /** 독침 낙인: 드래곤에 3초 표식 → 그 자리에 1초 예고 폭발(표식이 끝나기 전에 넓은 곳으로) */
  brand: (damage = 24, r = 2.5 * M): PatternSpec => ({ t: 'brand', ms: 3000, r, damage }),
  /** 모래 잠행: 땅속으로(받는 피해 −85%) → 드래곤 발밑에서 차례로 솟구침(0.9초 예고) */
  burrow: (strikes = 2, damage = 22, r = 1.8 * M): PatternSpec => ({ t: 'burrow', strikes, r, damage }),
  /** 균열 붕괴(안전 원): 드래곤 근처 안전 원 밖 전체 피해(2초 예고) */
  safe: (damage = 22, safe = 4 * M): PatternSpec => ({ t: 'safeCircle', safe, outer: 16 * M, ms: 2000, damage }),
};
// 기존 패턴으로 근사(기획서 2-1): 차오르는 웅덩이 = 둔화 지대 + 원, 순서대로 분수 = 이어 터지는 원, 피뢰 탑 그물 = 사방 직선,
// 따라오는 모래폭풍 = 느린 추적 구체, 공전 암석대 = 회전 탄막, 태양 폭발 = 퍼지는 고리, 기둥 낙하 = 흩어진 원
const tide: PatternSpec = { t: 'slowZone', r: 3 * M, ms: 5000, slow: 0.4 };
const geyser = (count = 6, damage = 18): PatternSpec => ({ t: 'march', count, r: 1.3 * M, gap: 1.6 * M, damage });
const pylon = (count = 6, damage = 20): PatternSpec => ({ t: 'lineRadial', count, width: 0.9 * M, length: 10 * M, damage });
const orbit = (waves = 3, count = 10, damage = 12): PatternSpec => ({ t: 'spiral', waves, count, speed: 230, damage, turn: 0.22 });
const sunburst = (count = 3, damage = 20): PatternSpec => ({ t: 'ringWaves', count, step: 2.6 * M, width: 1.4 * M, damage });
const pillars = (count = 4, damage = 20): PatternSpec => ({ t: 'area', count, at: 'scatter', r: 1.6 * M, damage, delayMs: 1200 });

// 색
const SEA = 0x1e88e5, FOAM = 0xe0f7fa, KELP = 0x2e7d32, CORAL = 0xff7f6e, PEARL = 0xfff3e0, STORM = 0x5c6bc0, BOLT = 0xffee58;
const BRASS = 0xc9a24a, COPPER = 0xd08a3c, BRONZE = 0x6d5a3a, STEAM = 0x4dd0c4, IRON = 0x78756f;
// 36~40 봉인의 심연: 흑요석·은빛 사슬·뼈 + 연둣빛 유령 불꽃(기획서 1-0)
const OBSID = 0x16181f, CHAIN = 0xbfc8d6, STONE3 = 0x2a2e3a, GHOST = 0x8ef07a, BONE = 0xe8e0c8;
const SAND = 0xd7b56d, GLASS = 0x80deea, DUNE = 0xa1887f, SUN = 0xffca28, TOMB = 0x6d4c41, RIFT = 0x7c4dff, DREAM = 0xea80fc, VOID = 0x1a1033;

/** 21~30단계 적(아이디 → 정의). 텍스처 = e-<아이디> */
export const SEASON2_ENEMIES: Record<string, EnemyDef> = {
  // ── 21 난파선 해안 ──
  salt_crab: tank('소금 집게게', ['insect', 0xb0bec5, CORAL], { guard: 0.4 }),
  drift_jelly: fast('떠돌이 해파리', ['spirit', 0x80d8ff, FOAM]),
  harpoon_pirate: ranged('작살 망령 해적', ['archer', 0x546e7a, FOAM], { shot: { every: 3000, speed: 300, damage: 8, count: 1, spread: 0 } }),
  rock_claw: heavyElite('바위집게', ['insect', 0x795548, CORAL], [N.boomerang(2), P.dash(1, P.shock(3 * M, 22))]),
  mist_witch: elite('바다안개 마녀', ['mage', 0x4db6ac, FOAM], [N.well(1), tide, P.fan(3, 0.3, 15)], { keep: 6 * M }),
  bardor: boss('닻의 선장 바르도르', ['knight', 0x37474f, 0x4dd0e1], [N.pull(), N.pendulum(3), N.boomerang(3)], [N.pendulum(5, 22), N.pull(24), N.boomerang(4), P.line(1, 1.3 * M)]),
  // ── 22 소용돌이 해협 ──
  volt_eel: fast('번개 장어', ['beast', 0x283593, BOLT]),
  spray_spirit: ranged('물보라 정령', ['spirit', SEA, FOAM]),
  barnacle_golem: tank('따개비 골렘', ['golem', 0x607d8b, 0xcfd8dc]),
  current_knight: elite('해류 기사', ['knight', SEA, FOAM], [N.boomerang(3), P.area(2, 'player', 1.8 * M, 20)]),
  vortex_priestess: elite('소용돌이 무녀', ['mage', 0x00838f, FOAM], [N.well(1), geyser(5)], { keep: 6 * M }),
  nelrak: boss('와류 해룡 넬라크', ['dragon', 0x0277bd, 0x80deea], [N.well(2), tide, P.area(3, 'scatter', 1.6 * M, 20), N.boomerang(3)], [orbit(3, 10), N.well(2), tide, N.boomerang(4)]),
  // ── 23 가라앉은 산호 신전 ──
  coral_lump: chase('산호 덩어리', ['slime', CORAL, PEARL], { hp: 16, speed: 95 }),
  spine_puffer: ranged('가시 복어', ['slime', 0xffb74d, 0x6d4c41], { shot: { every: 3400, speed: 220, damage: 7, count: 5, spread: 1.2 } }),
  lantern_angler: charge('등불 아귀', ['beast', 0x263238, BOLT]),
  coral_turtle: heavyElite('산호 거북 수호자', ['golem', 0x00695c, CORAL], [pillars(3), P.shield(true, 2500)]),
  pearl_siren: elite('진주 세이렌', ['mage', PEARL, 0xf48fb1], [geyser(5), N.boomerang(2)], { keep: 6 * M }),
  marencia: boss('산호 여제 마렌시아', ['mage', 0xf06292, PEARL], [P.sum('coral_hatchling', 3), geyser(6), P.line(1, 1.2 * M)], [P.sum('coral_hatchling', 5), geyser(8), P.line(2, 1.2 * M, 11 * M, 22, { sequential: true })]),
  coral_hatchling: minion('산호 새끼', ['insect', CORAL, PEARL], { hp: 8 }),
  // ── 24 폭풍의 등대 ──
  rod_soldier: tank('피뢰침 병사', ['knight', 0x78909c, BOLT]),
  storm_gull: fast('폭풍 갈매기', ['flyer', 0xeceff1, STORM]),
  spark_sprite: ranged('번개 꼬마 정령', ['spirit', BOLT, STORM]),
  lighthouse_guard: elite('등대 파수병', ['knight', 0x455a64, BOLT], [pylon(4), N.pendulum(2, 20)]),
  stormbird_queen: elite('폭풍새 여왕', ['flyer', STORM, BOLT], [P.orbs(2), N.boomerang(3)], { keep: 6 * M }),
  lumenhart: boss('폭풍 등대 거인 루멘하르트', ['golem', 0x37474f, BOLT], [pylon(6), P.orbs(2, 16), P.line(2, 1.1 * M, 11 * M, 22, { cross: true })], [pylon(8), orbit(3, 8, 12), P.orbs(3, 16), P.line(2, 1.1 * M, 11 * M, 22, { cross: true })]),
  // ── 25 유리 사막(마일스톤) ──
  glass_beetle: charge('유리 풍뎅이', ['insect', GLASS, 0xffffff]),
  sand_lurker: fast('모래 잠행자', ['beast', SAND, DUNE]),
  sand_slinger: ranged('모래 투석병', ['humanoid', DUNE, SAND], { shot: { every: 3200, speed: 240, damage: 9, count: 1, spread: 0 } }),
  glass_golem: heavyElite('유리 골렘', ['golem', GLASS, 0xe0f7fa], [pillars(3), P.line(1, 1.2 * M)]),
  sand_assassin: elite('모래 암살자', ['humanoid', 0x8d6e63, SAND], [N.burrow(1, 20), P.dash(2)], { speed: 110 }),
  sairka: boss('유리 전갈왕 사이르카', ['insect', 0x4dd0e1, SAND], [N.brand(), N.burrow(2), pillars(4)], [pillars(7, 18), N.brand(26), N.burrow(3, 22), P.claw(1.0, 4 * M, 24)], { hp: 2700 }),
  // ── 26 신기루 시장 ──
  mirage_fox: fast('신기루 여우', ['beast', 0xffb74d, 0xfff3e0]),
  carpet_shaman: summoner('양탄자 주술사', ['mage', 0x8e24aa, SUN], 'sand_wisp'),
  sand_wisp: minion('모래 도깨비불', ['spirit', SAND, 0xffffff]),
  porter_golem: tank('짐꾼 골렘', ['golem', DUNE, 0xffcc80]),
  illusion_dancer: elite('환영 무희', ['humanoid', DREAM, 0xfff3e0], [P.tp, P.claw(1.0, 3.6 * M)], { speed: 105 }),
  market_captain: elite('시장 경비대장', ['knight', 0xbf8f3a, 0x6d4c41], [N.boomerang(3), N.pendulum(2, 20)]),
  miraz: boss('신기루 왕 미라즈', ['mage', 0xffb300, DREAM], [P.tp, P.area(1, 'self', 2.5 * M, 24), P.line(3, 1, 11 * M, 20, { sequential: true }), N.boomerang(3)], [P.sum('miraz_clone', 2), P.tp, P.area(1, 'self', 2.5 * M, 24), pylon(6), N.boomerang(4)]),
  miraz_clone: minion('신기루 분신', ['mage', 0xffe082, DREAM], { hp: 40, speed: 105, contactDamage: 12, radius: 28, lifeMs: 9000 }),
  // ── 27 해시계 신전 ──
  sun_priest: ranged('태양 사제', ['mage', SUN, 0xfff8e1]),
  obelisk_sentry: tank('오벨리스크 보초', ['golem', 0x8d6e63, SUN]),
  scorched_hound: chase('그을린 들개', ['beast', 0x5d4037, 0xff7043], { speed: 135 }),
  sundial_executioner: elite('해시계 집행관', ['knight', 0xa1887f, SUN], [N.pendulum(3, 20), pillars(3)]),
  sun_eagle: elite('태양 독수리', ['flyer', SUN, 0xff7043], [P.fan(5, 0.5), tide], { keep: 6 * M }),
  solaken: boss('해시계 수호자 솔라켄', ['golem', 0xffa000, 0xfff8e1], [sunburst(3), pillars(4), N.pendulum(3)], [N.safe(22, 4.2 * M), N.pendulum(4), sunburst(4), pillars(5)]),
  // ── 28 모래폭풍 왕릉 ──
  scarab_priest: summoner('풍뎅이 사제', ['insect', 0x00897b, SUN], 'scarab'),
  scarab: minion('풍뎅이', ['insect', 0x004d40, SUN]),
  sand_spirit: chase('모래 정령', ['spirit', SAND, 0xfff3e0]),
  tomb_statue: tank('왕릉 석상', ['golem', TOMB, SAND], { guard: 0.55 }),
  sarcophagus_guard: heavyElite('석관 수호상', ['golem', TOMB, SUN], [P.shield(false, 3000, 0.5), pillars(3)]),
  sandstorm_caster: elite('모래폭풍 술사', ['mage', DUNE, SAND], [P.orbs(2), geyser(5)], { keep: 6 * M }),
  hashad: boss('모래폭풍 군주 하샤드', ['humanoid', 0x6d4c41, SAND], [P.orbs(2, 16), P.shield(false, 3000, 0.5), N.burrow(2)], [geyser(7), N.burrow(3), P.orbs(3, 16), P.shield(false, 2500, 0.5)]),
  // ── 29 뒤집힌 하늘 ──
  sky_ray: fast('하늘 가오리', ['flyer', 0x4fc3f7, RIFT]),
  drift_rock: charge('떠도는 바위 정령', ['golem', 0x78909c, 0xb3e5fc]),
  rift_watcher: ranged('균열 감시자', ['spirit', RIFT, 0xb3e5fc], { shot: { every: 3000, speed: 280, damage: 9, count: 2, spread: 0.2 } }),
  cloud_whale: heavyElite('구름 고래', ['beast', 0xcfd8dc, 0x4fc3f7], [N.well(1, 16), tide]),
  rift_knight: elite('균열 기사', ['knight', RIFT, 0xe1f5fe], [P.line(2, 1.1 * M, 11 * M, 20, { sequential: true }), N.boomerang(3)]),
  urban: boss('천공 거신 우르반', ['golem', 0x546e7a, 0x80d8ff], [orbit(3, 10), pillars(4), N.well(2)], [orbit(4, 12), N.well(2), pylon(6), pillars(5)]),
  // ── 30 균열의 심장(마일스톤·최종보스 3페이즈) ──
  rift_spawn: chase('균열 새끼', ['slime', RIFT, DREAM], { hp: 15 }),
  dream_moth: fast('꿈 나방', ['flyer', DREAM, 0xfff3e0]),
  rift_trooper: tank('균열 기사병', ['knight', VOID, RIFT]),
  dream_warden: elite('꿈 파수꾼', ['knight', 0x4a148c, DREAM], [P.tp, N.pendulum(3, 20)]),
  rift_apostle: elite('균열 사도', ['mage', VOID, DREAM], [P.sum('rift_spawn', 3), pylon(4)], { keep: 6 * M }),
  somnir: boss('꿈을 삼킨 용 솜니르', ['dragon', 0x311b92, DREAM],
    // ① 소용돌이·낙인·사방 직선 → 66% 보호막 → ② 순간이동 폭발·웅덩이·알 → 33% → ③ 안전 원·회전 탄막·기둥 + 퍼지는 고리
    [N.well(2), N.brand(), pylon(6)],
    [P.shield(false, 3000, 0.5), P.tp, P.area(1, 'self', 2.6 * M, 24), tide, P.area(3, 'scatter', 1.6 * M, 20), P.sum('rift_spawn', 4)],
    { hp: 2600, phaseAt: 0.66, phase3At: 0.33, patterns3: [N.safe(24), orbit(3, 10, 13), pillars(5), sunburst(3, 22)] }),

  // ═════════ 31~35 「태엽 성채」(1.0.9, 기획팀 31-35단계 기획서 v1.0 — 수치 임시, 봇으로 맞춤) ═════════
  // 일반 몹(공통 AI 프리셋). 곡사(lob) = 드래곤 자리에 1초 원 예고 뒤 폭발(Enemy.ts LOB)
  cog_rat: fast('태엽 쥐', ['beast', BRASS, STEAM], { contactDamage: 5 }), // 6 → 5(봇 4배 기준)
  gear_roller: charge('톱니 굴렁쇠', ['golem', COPPER, BRASS], { contactDamage: 4 }), // 접촉 12 → 4(1.0.9 봇: 일반 몹 한 종이 한 판 최대 체력 4배 넘지 않게)
  brass_guard: tank('놋쇠 경비병', ['knight', BRASS, COPPER], { guard: 0.4, contactDamage: 3 }), // 접촉 12 → 3(봇 4배 기준 — 쉬움 35에서 한 판 13배)
  steam_bot: chase('증기 꼬마 로봇', ['golem', IRON, STEAM], { contactDamage: 6 }), // 8 → 6(봇 4배 기준)
  furnace_golem: tank('용광로 골렘', ['golem', BRONZE, 0xff7043], { contactDamage: 5 }), // 12 → 5(봇: 쉬움 32에서 한 판 9배)
  mortar_gunner: ranged('곡사 포병', ['humanoid', BRONZE, COPPER], { shot: { every: 5000, speed: 0, damage: 5, count: 1, spread: 0, lob: true } }), // 기획서 3.6초·9 → 봇: 한 판 최대 체력 18~21배라 5초·5 + 화면에 한 번에 1개(Enemy.LOB)
  windup_soldier: charge('태엽 병정', ['knight', COPPER, STEAM], { contactDamage: 3 }), // 12 → 3(봇: 쉬움 33에서 한 판 16배)
  windup_minion: minion('태엽 병정', ['knight', COPPER, STEAM], { hp: 12, speed: 120, contactDamage: 8, radius: 15 }), // 33 보스·지휘관 소환물(보상 없음, 그림은 windup_soldier)
  drill_mole: fast('드릴 두더지', ['beast', 0x8d6e63, IRON]),
  crossbow_doll: ranged('석궁 자동인형', ['archer', BRASS, IRON], { shot: { every: 3200, speed: 300, damage: 5, count: 1, spread: 0 } }), // 7 → 5(봇 4배 기준)
  clock_bat: fast('시계 박쥐', ['flyer', BRONZE, BRASS]),
  pendulum_knight: tank('추 기사', ['knight', IRON, BRASS], { contactDamage: 8 }), // 12 → 8(봇 4배 기준)
  clock_mage: ranged('시계 술사', ['mage', STEAM, BRASS], { shot: { every: 5000, speed: 0, damage: 5, count: 1, spread: 0, lob: true } }),
  // 엘리트
  steam_hammer: heavyElite('증기 망치병', ['golem', IRON, STEAM], [P.dash(2), P.shock()]),
  gear_thrower: elite('톱니 투척수', ['humanoid', COPPER, BRASS], [N.boomerang(3), P.fan(3, 0.3, 15)], { keep: 6 * M }),
  boiler_giant: heavyElite('보일러 거인', ['golem', BRONZE, 0xff7043], [P.area(3, 'scatter'), tide]),
  steam_mage: elite('증기 술사', ['mage', STEAM, 0xe0f7fa], [geyser(5), N.well(1)], { keep: 6 * M }),
  armory_chief: elite('병기고 지휘관', ['knight', IRON, COPPER], [P.sum('windup_minion', 3), P.line(1)]),
  twin_blade_doll: elite('쌍검 자동인형', ['humanoid', BRASS, STEAM], [P.dash(3), P.claw()], { speed: 105 }),
  second_hand: elite('초침 검사', ['knight', 0xcfd8dc, BRASS], [N.pendulum(3, 20), P.dash(2)]),
  bell_ringer: heavyElite('종지기', ['golem', BRASS, 0xfff3e0], [sunburst(2), P.shock()]),
  // 보스(2페이즈 목록 맨 앞 = 전환 직후 전용 공격)
  cogran: boss('톱니 기사 코그란', ['knight', COPPER, BRASS], [N.pendulum(3), N.boomerang(3), P.line(2, 1.1 * M, 11 * M, 22, { cross: true })], [pylon(8), N.pendulum(5, 22), N.boomerang(4)]),
  boilak: boss('용광로 심장 보일락', ['golem', BRONZE, 0xff7043], [geyser(6), P.radial(10), tide], [orbit(3, 12), geyser(8), tide, P.shock()]),
  arma: boss('병기 감독관 아르마', ['knight', IRON, 0xb0bec5], [P.sum('windup_minion', 3), N.pull(), P.line(3, 1, 11 * M, 20, { sequential: true })], [geyser(6, 20), N.pull(24), pillars(5), P.sum('windup_minion', 4)]),
  tempolic: boss('시계탑 파수꾼 템포릭', ['mage', STEAM, BRASS], [N.pendulum(4), sunburst(3), P.tp], [sunburst(3, 22), N.safe(22, 4.2 * M), N.pendulum(5, 22), sunburst(4)]),
  brassbell: boss('태엽 거룡 브라스벨', ['dragon', BRASS, 0xffd54f], [N.brand(), pylon(6), orbit(3, 10), P.breath()], [pylon(8, 22), N.safe(22, 4.2 * M), N.burrow(3, 22), pylon(8), sunburst(4)]),

  // ═════════ 36~40 「봉인의 심연」(1.1.3, 기획팀 1.1.1 업데이트 기획서 v1.0 1장 — 수치 임시, 봇으로 맞춤) ═════════
  // 일반 몹(공통 AI 프리셋). 접촉 피해는 31~35 구현값 범위 3~8. 뼈 병사만 새 코드 "다시 일어남"(revive, Enemy.ts·GameScene)
  chain_wraith: chase('사슬 망령', ['spirit', CHAIN, GHOST], { contactDamage: 6 }),
  obsidian_beetle: tank('흑요석 딱정벌레', ['insect', OBSID, CHAIN], { guard: 0.4, contactDamage: 4 }),
  seal_wisp: fast('봉인 도깨비불', ['spirit', GHOST, 0xffffff], { contactDamage: 5 }),
  echo_bat: fast('메아리 박쥐', ['flyer', STONE3, GHOST], { contactDamage: 5 }),
  shard_crawler: charge('수정 가재', ['insect', 0x9fa8da, CHAIN], { contactDamage: 4 }),
  lantern_shade: ranged('유령 등불', ['spirit', GHOST, OBSID], { shot: { every: 5000, speed: 0, damage: 5, count: 1, spread: 0, lob: true } }),
  bone_soldier: charge('뼈 병사', ['knight', BONE, GHOST], { contactDamage: 4, revive: { hp: 0.3, ms: 1500 } }),
  bone_minion: minion('뼈 병사', ['knight', BONE, GHOST], { hp: 12, speed: 120, contactDamage: 8, radius: 15 }), // 38 보스 소환물(다시 일어남 없음, 그림 bone_soldier)
  obsidian_golem: tank('흑요석 골렘', ['golem', OBSID, GHOST], { contactDamage: 5 }),
  skull_caster: ranged('저주 두개골', ['spirit', BONE, GHOST], { shot: { every: 3200, speed: 300, damage: 5, count: 1, spread: 0 } }),
  lethe_eel: fast('망각 장어', ['beast', 0x37474f, GHOST], { contactDamage: 5 }),
  mist_ghost: chase('안개 유령', ['spirit', 0xb0bec5, GHOST], { contactDamage: 6 }),
  chain_reel: ranged('사슬 물레', ['golem', STONE3, CHAIN], { shot: { every: 5000, speed: 0, damage: 5, count: 1, spread: 0, lob: true } }),
  chain_minion: minion('사슬 망령', ['spirit', CHAIN, GHOST], { hp: 12, speed: 120, contactDamage: 8, radius: 15 }), // 40 보스 소환물(그림 chain_wraith)
  // 엘리트
  gate_statue: heavyElite('문지기 석상', ['golem', STONE3, CHAIN], [P.shock(), pillars(3)]),
  chain_hunter: elite('사슬 사냥꾼', ['humanoid', OBSID, CHAIN], [N.pull(18), P.fan(3, 0.3, 15)], { keep: 6 * M }),
  cave_weaver: elite('동굴 직조자', ['insect', 0x5c6bc0, GHOST], [N.well(1), N.boomerang(2)], { keep: 6 * M }),
  stalagmite_brute: heavyElite('석순 거인', ['golem', 0x546e7a, CHAIN], [pillars(4), P.dash(2)]),
  crypt_knight: elite('납골당 기사', ['knight', OBSID, BONE], [N.pendulum(3, 20), P.claw()]),
  bone_giant: heavyElite('뼈 거인', ['golem', BONE, GHOST], [P.area(3, 'scatter'), P.shock()]),
  mist_ferryman: elite('안개 뱃사공', ['mage', 0x455a64, GHOST], [P.tp, orbit(2, 8)], { keep: 6 * M }),
  drowned_titan: heavyElite('잠긴 거인', ['golem', 0x263238, GHOST], [tide, geyser(5)]),
  // 보스(2페이즈 목록 맨 앞 = 전환 직후 전용 공격, bossPhase2.ts 이름)
  grimward: boss('사슬 간수장 그림워드', ['knight', OBSID, CHAIN], [N.pull(), N.pendulum(3), P.dash(2)], [pillars(5), N.pull(24), N.pendulum(5, 22)]),
  resonar: boss('메아리 군주 레조나르', ['mage', STONE3, GHOST], [sunburst(3), orbit(3, 10), P.tp], [orbit(4, 12), sunburst(4), P.radial(10)]),
  vespera: boss('납골당 여왕 베스페라', ['mage', BONE, GHOST], [P.sum('bone_minion', 3), N.brand(), P.fan(3, 0.3, 15)], [P.line(3, 1, 11 * M, 20, { sequential: true }), P.sum('bone_minion', 4), geyser(6, 20), N.brand()]),
  oblivia: boss('망각의 큰뱀 오블리비아', ['dragon', 0x263238, GHOST], [N.burrow(3), tide, N.boomerang(3)], [N.burrow(4, 22), N.safe(22, 4.2 * M), orbit(3, 10)]),
  abyssor: boss('봉인의 군주 아비소르', ['mage', OBSID, GHOST],
    // ① 끌어당김·사방 직선·고리·낙인 → 66% → ② 봉인 붕괴(회전 탄막 4)·기둥·잠행·분수 → 33% → ③ 마지막 봉인(안전 원)·사방 직선·진자·회전 탄막·사슬 망령
    [N.pull(), pylon(6), sunburst(3), N.brand()],
    [orbit(4, 12), pillars(5), N.burrow(3, 22), geyser(6)],
    { hp: 2600, phaseAt: 0.66, phase3At: 0.33, patterns3: [N.safe(22, 4.2 * M), pylon(8, 22), N.pendulum(5, 22), orbit(3, 10), P.sum('chain_minion', 4)] }),
};
for (const [id, d] of Object.entries(SEASON2_ENEMIES)) {
  d.texture = `e-${id}`;
  // 21~30 일반 몬스터 경험치 +1(기획서 v0.3 4장 조정 수단 3 — 판 안 성장)
  if (d.rank === 'normal' && !d.noReward) d.xp += 1;
}
SEASON2_ENEMIES.windup_minion.texture = 'e-windup_soldier'; // 소환물은 일반 몹 그림 그대로
SEASON2_ENEMIES.bone_minion.texture = 'e-bone_soldier';
SEASON2_ENEMIES.chain_minion.texture = 'e-chain_wraith';

/** 21~30단계 구성: [단계, 이름, 일반 3종, 엘리트 1·2, 보스] */
type Row = [number, string, [string, string, string], [string, string], string];
export const SEASON2_STAGE_ROWS: Row[] = [
  [21, '난파선 해안', ['drift_jelly', 'salt_crab', 'harpoon_pirate'], ['rock_claw', 'mist_witch'], 'bardor'],
  [22, '소용돌이 해협', ['volt_eel', 'spray_spirit', 'barnacle_golem'], ['current_knight', 'vortex_priestess'], 'nelrak'],
  [23, '가라앉은 산호 신전', ['coral_lump', 'lantern_angler', 'spine_puffer'], ['coral_turtle', 'pearl_siren'], 'marencia'],
  [24, '폭풍의 등대', ['storm_gull', 'rod_soldier', 'spark_sprite'], ['lighthouse_guard', 'stormbird_queen'], 'lumenhart'],
  [25, '유리 사막', ['sand_lurker', 'glass_beetle', 'sand_slinger'], ['glass_golem', 'sand_assassin'], 'sairka'],
  [26, '신기루 시장', ['mirage_fox', 'porter_golem', 'carpet_shaman'], ['illusion_dancer', 'market_captain'], 'miraz'],
  [27, '해시계 신전', ['scorched_hound', 'obelisk_sentry', 'sun_priest'], ['sundial_executioner', 'sun_eagle'], 'solaken'],
  [28, '모래폭풍 왕릉', ['sand_spirit', 'tomb_statue', 'scarab_priest'], ['sarcophagus_guard', 'sandstorm_caster'], 'hashad'],
  [29, '뒤집힌 하늘', ['sky_ray', 'drift_rock', 'rift_watcher'], ['cloud_whale', 'rift_knight'], 'urban'],
  [30, '균열의 심장', ['rift_spawn', 'dream_moth', 'rift_trooper'], ['dream_warden', 'rift_apostle'], 'somnir'],
  // 31~35 「태엽 성채」(기획서 v1.0 2절). 35는 같은 챕터 몹·엘리트 재사용
  [31, '녹슨 톱니 광장', ['cog_rat', 'gear_roller', 'brass_guard'], ['steam_hammer', 'gear_thrower'], 'cogran'],
  [32, '증기 용광로', ['steam_bot', 'furnace_golem', 'mortar_gunner'], ['boiler_giant', 'steam_mage'], 'boilak'],
  [33, '태엽 병기고', ['windup_soldier', 'drill_mole', 'crossbow_doll'], ['armory_chief', 'twin_blade_doll'], 'arma'],
  [34, '시계탑 회랑', ['clock_bat', 'pendulum_knight', 'clock_mage'], ['second_hand', 'bell_ringer'], 'tempolic'],
  [35, '성채의 심장', ['brass_guard', 'gear_roller', 'mortar_gunner'], ['boiler_giant', 'second_hand'], 'brassbell'],
  // 36~40 「봉인의 심연」(1.1.3 기획서 1-1). 40은 36·38·37 몹과 36·38 엘리트 재사용
  [36, '무너진 봉인문', ['chain_wraith', 'obsidian_beetle', 'seal_wisp'], ['gate_statue', 'chain_hunter'], 'grimward'],
  [37, '메아리 동굴', ['echo_bat', 'shard_crawler', 'lantern_shade'], ['cave_weaver', 'stalagmite_brute'], 'resonar'],
  [38, '흑요석 납골당', ['bone_soldier', 'obsidian_golem', 'skull_caster'], ['crypt_knight', 'bone_giant'], 'vespera'],
  [39, '망각의 강', ['lethe_eel', 'mist_ghost', 'chain_reel'], ['mist_ferryman', 'drowned_titan'], 'oblivia'],
  [40, '봉인의 핵', ['chain_wraith', 'bone_soldier', 'lantern_shade'], ['gate_statue', 'crypt_knight'], 'abyssor'],
];
// 엘리트 체력: 2~20단계와 같은 틀(엘리트 1 = 520, 엘리트 2 = 850). 35·40은 재사용이라 원래 단계 값 그대로
for (const [id, , , [e1, e2]] of SEASON2_STAGE_ROWS) {
  if (id === 35 || id === 40) continue;
  SEASON2_ENEMIES[e1].hp = 520;
  SEASON2_ENEMIES[e2].hp = 850;
}

/** 웨이브 목표(쉬움, 기획서 v0.3 4장) */
export const SEASON2_WAVES: Record<number, [number, number, number]> = {
  21: [50, 70, 85], 22: [50, 75, 95], 23: [55, 80, 100], 24: [60, 85, 110], 25: [65, 95, 115],
  26: [70, 100, 125], 27: [75, 105, 130], 28: [80, 115, 140], 29: [85, 120, 145], 30: [90, 125, 155],
  31: [95, 130, 160], 32: [100, 135, 165], 33: [105, 140, 170], 34: [110, 145, 175], 35: [115, 150, 180],
  36: [120, 155, 185], 37: [125, 160, 190], 38: [130, 165, 195], 39: [135, 170, 200], 40: [140, 175, 205],
};

/** 솜니르 처치 메시지 */
export const SEASON2_FINALE = '균열이 닫혔다. 꿈을 삼킨 용이 잠들자 하늘이 제자리로 돌아온다.';
/** 브라스벨 처치 메시지(35단계, 36~40으로 이어짐) */
export const SEASON3_FINALE = '성채의 심장이 멈췄다. 그러나 톱니 사이로 더 깊은 곳의 문이 보인다.';
/** 아비소르 처치(40단계, 1부 마지막) — 1부 엔딩 화면 글 4줄 + 2부 예고 한 줄(기획서 1-7, 문구 규칙: 가운데 점·대시·괄호 없음) */
export const PART1_ENDING = {
  title: '1부 완결',
  lines: ['마지막 봉인이 부서졌다', '하늘의 균열도, 태엽 성채도 모두 이 날을 위한 것이었다', '드래곤 특공대는 마침내 하늘을 되찾았다', '그런데 무너진 심연 너머로 처음 보는 바다가 펼쳐진다'],
  next: '2부는 다음 업데이트에서 이어져요',
} as const;
/** 1부 엔딩은 40단계를 난이도마다 처음 깼을 때 한 번(피날레 → 엔딩 → 결과·보상) */
export const shouldShowPart1Ending = (stageId: number, clearedBefore: readonly number[]) => stageId === 40 && !clearedBefore.includes(40);
