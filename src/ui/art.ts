import Phaser from 'phaser';
import { BOSS_P2_ART } from '../data/bossPhase2';
import { attackTheme, SHOT_KINDS } from '../data/attackThemes';
import { COLOR } from './theme';
import { fullH, offY } from './layout';
import { SHAPE_ART_KEYS } from '../battleArt';


// UI 그림 키와 임시 그림.
// 기획자가 만든 그림이 public/art/에 들어오면 ART_FILES에 파일명을 적는다 → preloadArt가 실제 그림을 읽는다.
// 아직 없는 그림은 makeArtPlaceholders가 도형으로 그린 임시 그림으로 채운다(키는 같아서 화면 코드는 그대로).
export const ART_KEYS = [
  'ui-gold', 'ui-ruby', 'ui-card', 'ui-essence', 'ui-fragment', 'ui-ticket',
  'chest-equipment', 'chest-dragon', 'chest-gold',
  'equip-weapon', 'equip-armor', 'equip-necklace', 'equip-ring',
  'nav-battle', 'nav-lab', 'ui-calendar', 'ui-mission',
] as const;
export type ArtKey = (typeof ART_KEYS)[number];

/** 장비 그림은 등급마다 색이 다르다(일반 구리·희귀 파랑·영웅 보라·전설 금·신화 무지개 다이아 — 제작자 12/22 1안). 기본 등급(starter)은 일반 그림을 쓴다. */
export const EQUIP_RARITIES = ['common', 'rare', 'epic', 'legendary', 'mythic'] as const;
export const equipIcon = (slot: 'weapon' | 'armor' | 'necklace' | 'ring', rarity: string) =>
  `equip-${slot}-${(EQUIP_RARITIES as readonly string[]).includes(rarity) ? rarity : 'common'}`;
/** 1.1.3 특화형 장비 8종: 종류마다 그림 1장(equip-item-<아이디>, 등급은 테두리·빛 색으로). 표준형은 부위 × 등급 그림 그대로 */
export const EQUIP_ITEM_ART = ['frost_claw', 'storm_claw', 'obsidian_mail', 'gale_mail', 'star_pendant', 'abyss_pendant', 'frost_ring', 'life_ring'] as const;
export const itemIcon = (itemId: string, slot: 'weapon' | 'armor' | 'necklace' | 'ring', rarity: string) =>
  (EQUIP_ITEM_ART as readonly string[]).includes(itemId) ? `equip-item-${itemId}` : equipIcon(slot, rarity);

/** 스킬 카드 아이콘(그림 요청서 3 ②). passive-greed는 아직 없음 → 그 자리는 도형 임시 그림 */
export const SKILL_ICONS = [
  'skill-basic', 'skill-breath', 'skill-ice', 'skill-lightning', 'skill-meteor', 'skill-orb', 'skill-wind',
  'passive-heart', 'passive-scale', 'passive-amp', 'passive-clock', 'passive-eye', 'passive-wings', 'passive-reach',
  // 1.0.5 전투 스킬 10종(제작자 GPT 그림 v2, scripts/process_art_skills10.py)
  'skill-venom', 'skill-chain', 'skill-aegis', 'skill-gaze', 'skill-fang', 'skill-cyclone', 'skill-ricochet', 'skill-wyrmling', 'skill-fault', 'skill-reverse',
] as const;

/**
 * public/art/ 안에 실제로 있는 그림(키 → 파일명). scripts/process_art.py가 기획자 그림(art-src/)을 가공해 만든다.
 * 2026-11-18 기획자 그림(GPT 이미지): 로비 배경, 상자 3종, 재화 6종, 드래곤 초상 10종(아틀라스), 스킬 아이콘 14, 장비 16, 탑다운 드래곤 4.
 * 아직 없음: passive-greed, 탑다운 드래곤 2종(스톤·워터). 적 5·보스 초상 3·바닥·날갯짓 프레임은 art-src에 받았고 가공 전.
 */
/**
 * 단계별 그림(그림 요청서 10, 2026-11-24): 받은 것만 번호·id를 적는다. 적으면 ART_FILES에 들어가고, 없으면 예전 그림·도형 그대로.
 * - lobby: 로비 드래곤 뒤 배경 `public/art/stage/lobby-bg-<단계>.jpg`(1080×1920). 그 단계를 고르면 바뀐다.
 * - floor: 전투 바닥 `public/art/stage/floor-s<단계>.webp`(512 이음새 없는 무늬). 없으면 챕터 바닥.
 * - enemy: 단계 → 그 단계에서 처음 나오는 적 id 목록. 그림 `public/art/enemy/art-e-<id>.webp`(옆모습, 머리 오른쪽).
 * 셋 다 크기가 커서 처음에 한꺼번에 읽지 않고 그 화면·그 단계에서만 읽는다(아이폰 메모리).
 */
/** 그림 번호 빌려 쓰기(단계 → 그림 단계). 31~35(1.0.9)·36~40(1.1.3)은 챕터당 1장이라 빌려 썼고, 12/24 새 그림으로 모두 단계 전용 */
export const STAGE_ART_ALIAS: Record<number, number> = {}; // 36~40(1.1.3)은 37~40이 36 것을 썼음 → 챕터 2 새 그림 48장(12/24)으로 21~40 바닥·로비가 모두 단계 전용이 되어 비움
const artStage = (n: number) => STAGE_ART_ALIAS[n] ?? n;
/** 로비·챕터 2 전투 배경은 단계 전용 그림이 생기면 그것을 씀(제작자 GPT 그림 12/23~, 12/24 새 그림으로 21~40 바닥 floor-s*도 단계 전용) */
export const LOBBY_OWN: readonly number[] = [32, 33, 34, 35, 37, 38, 39, 40]; // 33~35·37~40: 챕터 2 새 그림 48장(12/24, scripts/process_art_ch2_48.py)
const lobbyStage = (n: number) => (LOBBY_OWN.includes(n) ? n : artStage(n));
export const STAGE_ART_READY: { lobby: number[]; floor: number[]; enemy: Record<number, string[]> } = { lobby: Array.from({ length: 40 }, (_, i) => i + 1), floor: Array.from({ length: 40 }, (_, i) => i + 1) /* 21~30(1.0.7): 로비 = 기획팀 그림(art-src/lobby-21-30-1129), 바닥 = 코드로 새로 그린 512 무늬(1~20과 겹치지 않게, 제작자 12/3). 1~20: 2026-11-25 Higgsfield, 로비 배경을 참고 그림으로·이음새 없게 후처리·밝기 60~115로 맞춤 */, enemy: {
  // 2~20단계 몬스터 전부(2026-11-25, Higgsfield GPT Image 2.6 · 기준 그림 art-graymane, 원본 art-src/enemies/hf/):
  // 보스 19(512px) · 엘리트 38(384px) · 일반·소환물 63(256px). 각 단계: [보스, 엘리트 2, 일반 3, 소환물] — 게임 데이터(생성표·소환)에서 뽑은 목록
  2: ['thornhorn_treant', 'thorn_boar', 'vine_hunter', 'thorn_bug', 'vine_sprite', 'forest_archer', 'vine_sprout'],
  3: ['moonshadow_devourer', 'shadow_panther', 'cursed_hunter', 'rabid_wolf', 'crow', 'wraith_hunter'],
  4: ['morkan', 'spore_queen', 'oak_giant', 'rotten_spirit', 'oak_guard', 'spore_beast', 'oak_sprite', 'spore_mite'],
  5: ['verkan', 'flame_charger', 'lava_golem', 'fire_imp', 'flame_bat', 'iron_soldier'],
  6: ['dravan', 'berserker_captain', 'order_commander', 'spearman', 'shield_knight', 'flame_archer'],
  7: ['graum', 'forge_beast', 'iron_giant', 'lava_slime', 'smith_wraith', 'lava_thrower'],
  8: ['valterion', 'wall_breaker', 'flame_executioner', 'blast_imp', 'black_knight', 'fire_mage'],
  9: ['air', 'ice_wolf_king', 'frost_mage', 'snow_wolf', 'ice_bat', 'snow_spirit'],
  10: ['kardion', 'spider_queen', 'ice_giant', 'crystal_spider', 'crystal_bat', 'ice_golem'],
  11: ['seria', 'tundra_beast', 'storm_shaman', 'storm_spirit', 'ice_spearman', 'tundra_hunter', 'frost_clone'],
  12: ['valkir', 'palace_guard', 'ice_judge', 'frost_wraith', 'ice_knight', 'freeze_mage'],
  13: ['morte', 'wraith_knight', 'curse_priest', 'wraith_soldier', 'black_crow', 'cursed_citizen'],
  14: ['nox', 'dark_executioner', 'shadow_priest', 'dark_cultist', 'shadow_hunter', 'curse_caster', 'curse_imp'],
  15: ['bargan', 'black_knight_captain', 'soul_devourer', 'soul_soldier', 'black_knight', 'curse_golem', 'wraith_cavalry'],
  16: ['ardeon', 'palace_executioner', 'dark_witch_king', 'palace_wraith', 'cursed_guard', 'dark_mage', 'ardeon_clone'],
  17: ['auren', 'ancient_lancer', 'mana_giant', 'gold_beetle', 'ancient_guard', 'mana_spirit'],
  18: ['lumiel', 'star_executioner', 'dimension_warden', 'star_spirit', 'space_stalker', 'mana_archer'],
  19: ['serkan', 'dragon_apostle', 'ancient_captain', 'dragon_soul', 'ancient_merc', 'mana_guard'],
  20: ['eirgon', 'seal_warden', 'sanctum_executioner', 'ancient_spirit', 'mana_golem', 'seal_guard'],
  // 21~30(1.0.7, 제작자 12/3 "기존 몬스터 그림 색 바꿔 재사용 가능"): 1~20 그림을 단계 색으로 바꾼 것(scratchpad art_s2 — 원본 id는 docs/STAGES_21_30.md)
  21: ['bardor', 'rock_claw', 'mist_witch', 'drift_jelly', 'salt_crab', 'harpoon_pirate'],
  22: ['nelrak', 'current_knight', 'vortex_priestess', 'volt_eel', 'spray_spirit', 'barnacle_golem'],
  23: ['marencia', 'coral_turtle', 'pearl_siren', 'coral_lump', 'lantern_angler', 'spine_puffer', 'coral_hatchling'],
  24: ['lumenhart', 'lighthouse_guard', 'stormbird_queen', 'storm_gull', 'rod_soldier', 'spark_sprite'],
  25: ['sairka', 'glass_golem', 'sand_assassin', 'sand_lurker', 'glass_beetle', 'sand_slinger'],
  26: ['miraz', 'illusion_dancer', 'market_captain', 'mirage_fox', 'porter_golem', 'carpet_shaman', 'sand_wisp', 'miraz_clone'],
  27: ['solaken', 'sundial_executioner', 'sun_eagle', 'scorched_hound', 'obelisk_sentry', 'sun_priest'],
  28: ['hashad', 'sarcophagus_guard', 'sandstorm_caster', 'sand_spirit', 'tomb_statue', 'scarab_priest', 'scarab'],
  29: ['urban', 'cloud_whale', 'rift_knight', 'sky_ray', 'drift_rock', 'rift_watcher'],
  30: ['somnir', 'dream_warden', 'rift_apostle', 'rift_spawn', 'dream_moth', 'rift_trooper'],
  // 31~35 「태엽 성채」(1.0.9, 제작자 GPT 27장 art-src/gpt-31-35 → scripts/process_art_s31.py). 35는 같은 챕터 몹 재사용, 33 소환물은 태엽 병정 그림
  31: ['cogran', 'steam_hammer', 'gear_thrower', 'cog_rat', 'gear_roller', 'brass_guard'],
  32: ['boilak', 'boiler_giant', 'steam_mage', 'steam_bot', 'furnace_golem', 'mortar_gunner'],
  33: ['arma', 'armory_chief', 'twin_blade_doll', 'windup_soldier', 'drill_mole', 'crossbow_doll'],
  34: ['tempolic', 'second_hand', 'bell_ringer', 'clock_bat', 'pendulum_knight', 'clock_mage'],
  35: ['brassbell', 'boiler_giant', 'second_hand', 'brass_guard', 'gear_roller', 'mortar_gunner'],
  // 36~40 「봉인의 심연」(1.1.3, 2팀·기획팀 Higgsfield 그림 9d7af8a·74d8a71·f827bfc). 40은 같은 챕터 몹 재사용, 소환물은 뼈 병사·사슬 망령 그림
  36: ['grimward', 'gate_statue', 'chain_hunter', 'chain_wraith', 'obsidian_beetle', 'seal_wisp'],
  37: ['resonar', 'cave_weaver', 'stalagmite_brute', 'echo_bat', 'shard_crawler', 'lantern_shade'],
  38: ['vespera', 'crypt_knight', 'bone_giant', 'bone_soldier', 'obsidian_golem', 'skull_caster'],
  39: ['oblivia', 'mist_ferryman', 'drowned_titan', 'lethe_eel', 'mist_ghost', 'chain_reel'],
  40: ['abyssor', 'gate_statue', 'crypt_knight', 'chain_wraith', 'bone_soldier', 'lantern_shade'],
} };
/**
 * 단계 테마 장애물 그림(2026-11-25, src/data/obstacleThemes.ts): 단계 → 받은 모양. `public/art/arena/obstacle-<pillar|rock>-s<단계>.webp`.
 * 있으면 GameScene.drawObstacles가 챕터 그림·도형 대신 쓴다.
 */
export const OBSTACLE_ART_READY: Record<number, ('pillar' | 'rock' | 'zone')[]> = {
  // 2026-11-25 Higgsfield(로비 배경을 참고 그림으로), 원본 art-src/arena/hf/. 7단계는 벽만
  1: ['pillar'], 2: ['pillar', 'rock'], 3: ['pillar'], 4: ['pillar', 'rock'], 5: ['pillar'], 6: ['pillar'], 7: ['rock'], 8: ['pillar'], 9: ['pillar', 'rock'], 10: ['pillar'], 11: ['pillar', 'zone'], 12: ['pillar', 'rock'], 13: ['pillar'], 14: ['pillar', 'zone'], 15: ['pillar'], 16: ['pillar', 'rock'], 17: ['pillar', 'rock'], 18: ['pillar'], 19: ['pillar'], 20: ['pillar'],
  // 21~40 챕터 2 새 그림 48장(12/24 제작자 GPT, scripts/process_art_ch2_48.py): 둥근 = pillar-1~5, 긴 = wall-1·2. 배치는 1~20과 같아(arenaLayout) 27은 긴 것만
  21: ['pillar'], 22: ['pillar', 'rock'], 23: ['pillar'], 24: ['pillar', 'rock'], 25: ['pillar'], 26: ['pillar'], 27: ['rock'], 28: ['pillar'], 29: ['pillar', 'rock'], 30: ['pillar'],
  31: ['pillar'], 32: ['pillar', 'rock'], 33: ['pillar'], 34: ['pillar'], 35: ['pillar'], 36: ['pillar', 'rock'], 37: ['pillar', 'rock'], 38: ['pillar'], 39: ['pillar'], 40: ['pillar'],
};
// 보스 2페이즈 그림 목록은 src/data/bossPhase2.ts BOSS_P2_ART(테스트가 Phaser 없이 읽게)
/** 단계별 그림처럼 그때그때 읽는 키(preloadArt가 건너뜀) */
export const LAZY_ART = /^([a-z-]+-nd2[a-e]$|rl-|sk-(board-frame|cell|cell-main|banner)$|dg-(gauge-frame|needle)$|egg-|advent-|att-(path-board|stamp-paw|spot-empty)$|scrbg-|lobby-bg-\d+|floor-s\d+|art-e-|art-graymane-p2|atk-s\d+|shot-(thorn|moon|fire|ice|ghost|gold)$|obstacle-(pillar|rock)-s\d+|zone-s\d+)/;
/** 'zone'은 장애물이 깔아 두는 장판 그림(거미줄·눈더미) `arena/zone-s<단계>.webp` */
const obstacleArtKey = (k: 'pillar' | 'rock' | 'zone', s: number | string) => (k === 'zone' ? `zone-s${s}` : `obstacle-${k}-s${s}`);

export const ART_FILES: Record<string, string> = {
  'lobby-bg': 'lobby-bg.jpg',
  // 1.1.0 로비 화로(2026-12-10 Higgsfield, scripts/process_art_110c.py) — 없으면 kit2.torch 도형
  'lobby-brazier': 'ui/lobby-brazier.webp',
  ...Object.fromEntries(STAGE_ART_READY.lobby.map((n) => [`lobby-bg-${n}`, `stage/lobby-bg-${lobbyStage(n)}.jpg`])),
  ...Object.fromEntries(STAGE_ART_READY.floor.map((n) => [`floor-s${n}`, `stage/floor-s${artStage(n)}.webp`])),
  ...Object.fromEntries(Object.values(STAGE_ART_READY.enemy).flat().map((id) => [`art-e-${id}`, `enemy/art-e-${id}.webp`])),
  ...Object.fromEntries(Object.values(BOSS_P2_ART).map((t) => [`art-${t}-p2`, `enemy/art-${t}-p2.webp`])),
  // 맵 테마 공격 효과(B안 2026-11-25, src/data/attackThemes.ts): 바닥 효과 20장·탄 6종
  ...Object.fromEntries(Array.from({ length: 20 }, (_, i) => [`atk-s${i + 1}`, `fx/atk-s${i + 1}.webp`])),
  ...Object.fromEntries(SHOT_KINDS.map((k) => [`shot-${k}`, `fx/shot-${k}.webp`])),
  ...Object.fromEntries(Object.entries(OBSTACLE_ART_READY).flatMap(([s, kinds]) => kinds.map((k) => [obstacleArtKey(k, s), `arena/${obstacleArtKey(k, s)}.webp`]))),
  'chest-equipment': 'chest-equipment.webp',
  'chest-dragon': 'chest-dragon.webp',
  'chest-gold': 'chest-gold.webp',
  // 상자 개봉 연출용 본체·뚜껑(4차분 2026-11-19, scripts/process_art_batch4.py): 600×600 같은 캔버스, 겹치면 닫힌 상자
  ...Object.fromEntries((['dragon', 'equipment', 'gold'] as const).flatMap((b) => (['body', 'lid'] as const).map((part) => [`chest-${b}-${part}`, `chest/chest-${b}-${part}.webp`]))),
  'ui-gold': 'ui-gold.webp',
  'ui-ruby': 'ui-ruby.webp',
  'ui-card': 'ui-card.webp',
  'ui-essence': 'ui-essence.webp',
  'ui-fragment': 'ui-fragment.webp',
  'ui-ticket': 'ui-ticket.webp',
  // 16차분(2026-11-23): 장비·룬 상자 무료 개봉권 아이콘
  'ui-ticket-equip': 'ui-ticket-equip.webp',
  'ui-ticket-rune': 'ui-ticket-rune.webp',
  // 드래곤 초상 10종: 6단계 기획서 v1.0 아틀라스에서 잘라 냄(v1.2 31쪽: 도감·소환 결과·상세·선택 카드 사용 가능)
  ...Object.fromEntries(['red', 'blue', 'yellow', 'green', 'white', 'black', 'stone', 'wind', 'water', 'arcane'].map((id) => [`portrait-${id}`, `portrait-${id}.webp`])),
  // 신규 1묶음 초상(확정본, scripts/process_art_batch14.py) — 나머지 6종은 코드에 들어갈 때 여기에 추가
  ...Object.fromEntries(['sand', 'steel', 'bloom', 'howl', 'crimson', 'mirror', 'chrono', 'void', 'aurora'].map((id) => [`portrait-${id}`, `portrait-${id}.webp`])),
  ...Object.fromEntries(['sand', 'steel', 'bloom', 'howl', 'crimson', 'mirror', 'chrono', 'void', 'aurora'].map((id) => [`top-${id}`, `top/top-${id}.webp`])), // 전투 탑다운(확정)
  ...Object.fromEntries(['sand', 'steel', 'bloom', 'howl', 'crimson', 'mirror', 'chrono', 'void', 'aurora'].map((id) => [`sig-${id}`, `sig/sig-${id}.webp`])), // 전용 스킬 배지(확정)
  // 신규 4묶음(2026-11-27, 1.0.4): 제작자 ChatGPT 확정 초상·필살기 아이콘(scripts/process_art_newdragons.py). 스틸 아이콘도 둥근 사각형 금테로 교체
  ...Object.fromEntries(['gears', 'silva', 'forge', 'crystal', 'bahamut'].map((id) => [`portrait-${id}`, `portrait-${id}.webp`])),
  // 챕터 2 신규 시제품 그림(관리자팀 12/24 — 저장소에는 아직 안 올림). 파일이 없으면 ART_FALLBACK의 빌린 그림, 메뉴에서는 미리 안 읽음(LAZY_ART)
  ...Object.fromEntries((['nd2b', 'nd2c'] as const).flatMap((id) => [[`portrait-${id}`, `portrait-${id}.webp`], [`top-${id}`, `top/top-${id}.webp`], [`sig-${id}`, `sig/sig-${id}.webp`], [`basic-${id}`, `skill/basic-${id}.webp`], [`sigart-${id}`, `sigfx/sigart-${id}.webp`], [`sigil-${id}`, `sigil/sigil-${id}.webp`]])),
  ...Object.fromEntries(['gears', 'silva', 'forge', 'crystal', 'bahamut'].map((id) => [`sig-${id}`, `sig/sig-${id}.webp`])),
  // 게임용 세트(2026-11-28 Higgsfield, scripts/process_art_newdragons_hf.py): 전투 탑다운·기본 공격 아이콘·전용 스킬 효과·해금 마법진(속성 이름)
  ...Object.fromEntries(['gears', 'silva', 'forge', 'crystal', 'bahamut'].map((id) => [`top-${id}`, `top/top-${id}.webp`])),
  ...Object.fromEntries(['gears', 'silva', 'forge', 'crystal', 'bahamut'].map((id) => [`basic-${id}`, `skill/basic-${id}.webp`])),
  ...Object.fromEntries(['gears', 'silva', 'forge', 'crystal', 'bahamut'].map((id) => [`sigart-${id}`, `sigfx/sigart-${id}.webp`])),
  ...Object.fromEntries(['machine', 'forest', 'forge', 'crystal', 'dragonking'].map((el) => [`sigil-${el}`, `sigil/sigil-${el}.webp`])),
  ...Object.fromEntries(['sand', 'steel', 'bloom'].map((el) => [`sigil-${el}`, `sigil/sigil-${el}.webp`])), // 해금 마법진(합본에서 잘라 냄, 속성 이름 = 드래곤 이름)
  // 2묶음: 속성 이름(음파·혈기·거울) → 드래곤 이름 파일
  'sigil-sound': 'sigil/sigil-howl.webp',
  'sigil-blood': 'sigil/sigil-crimson.webp',
  'sigil-mirror': 'sigil/sigil-mirror.webp',
  // 3묶음: 시간·중력·극광
  'sigil-time': 'sigil/sigil-chrono.webp',
  'sigil-gravity': 'sigil/sigil-void.webp',
  'sigil-aurora': 'sigil/sigil-aurora.webp',
  // UI 아이콘(임시): 기획자 UI 시안 6장에서 타일 바탕을 지우고 떼어 낸 것. 깨끗한 아이콘 묶음이 오면 교체
  ...Object.fromEntries(
    ['ic-banner', 'ic-book', 'ic-cal-star', 'ic-calendar', 'ic-cards', 'ic-chest', 'ic-crystal', 'ic-dragon', 'ic-egg', 'ic-gear', 'ic-gift', 'ic-heart',
      'ic-laurel', 'ic-mission', 'ic-portal', 'ic-scroll', 'ic-shield', 'ic-shop', 'ic-swords', 'ic-target', 'ic-trophy', 'ic-upgrade', 'ic-energy'].map((k) => [k, `ui/${k}.webp`]),
  ),
  // 2차분(2026-11-18 오후, scripts/process_art_batch2.py): 스킬 아이콘 14 · 장비 4슬롯×4등급 · 전투용 탑다운 드래곤 4
  ...Object.fromEntries(SKILL_ICONS.map((k) => [k, `skill/${k}.webp`])),
  // 15차분(scripts/process_art_batch15.py): 드래곤별 기본 공격 카드 아이콘 14종(레드는 skill-basic) · 전용 스킬 시전 연출 4종
  ...Object.fromEntries(['blue', 'yellow', 'green', 'white', 'black', 'stone', 'wind', 'water', 'arcane', 'sand', 'steel', 'bloom', 'howl', 'crimson', 'mirror', 'chrono', 'void', 'aurora'].map((id) => [`basic-${id}`, `skill/basic-${id}.webp`])), // 신규 4종은 18차분(11/24)
  ...Object.fromEntries(['blue', 'yellow', 'wind', 'white'].map((id) => [`sigfx-${id}`, `fx/sigfx-${id}.webp`])),
  ...Object.fromEntries(
    (['weapon', 'armor', 'necklace', 'ring'] as const).flatMap((s) => EQUIP_RARITIES.map((r) => [`equip-${s}-${r}`, `equip/equip-${s}-${r}.webp`])),
  ),
  ...Object.fromEntries(EQUIP_ITEM_ART.map((id) => [`equip-item-${id}`, `equip/equip-item-${id}.webp`])), // 1.1.3 특화형 8종(66a7c9e)
  // 탑다운 드래곤: 2차분 4종 + 3차분 4종(scripts/process_art_batch3.py, 보라 번개 = 블랙 — 제작자 확인 2026-11-19). 남은 것: 스톤·워터
  ...Object.fromEntries(['red', 'blue', 'wind', 'arcane', 'black', 'yellow', 'green', 'white', 'stone', 'water'].map((id) => [`top-${id}`, `top/top-${id}.webp`])),
  // 5차분(8단계 v2.0 묶음 2026-11-19, scripts/process_art_batch5.py): 선물함·행동력·탐욕, 로고, 타이틀 장식, 겨울 배너, 스톤·워터 탑다운, 상자 안쪽 빛
  'ui-mailbox': 'ui/ui-mailbox.webp',
  'ui-energy': 'ui/ui-energy.webp',
  // 행동력 구매 창(2026-11-26, Higgsfield): 행동력 묶음 · 무료 선물
  'stamina-pack': 'ui/stamina-pack.webp',
  'stamina-free': 'ui/stamina-free.webp',
  'passive-greed': 'skill/passive-greed.webp',
  'logo-ko': 'logo-ko.webp',
  'title-deco': 'title-deco.webp',
  'event-winter': 'event-winter.webp',
  // 영어판(2026-11-25, Higgsfield 글자만 바꾼 편집, scripts/process_art_en.py): 영어 모드에서 logo-ko·event-winter 대신
  'logo-en': 'logo-en.webp',
  // 해외판 현지 로고(2026-12-20 제작자 결정, Higgsfield로 영어 로고 글자만 바꿈): 번체 巨龍特攻隊 · 일본어 ドラゴン遊撃隊
  'logo-zh-TW': 'logo-zh-TW.webp',
  'logo-ja': 'logo-ja.webp',
  'event-winter-en': 'event-winter-en.webp',
  // 1단계 적 5종·얼굴 3·잿빛 바닥(scripts/process_art_batch7.py, 기획자 요청 5)
  ...Object.fromEntries(['wolf', 'boar', 'moonfang', 'matriarch', 'graymane'].map((k) => [`art-${k}`, `enemy/art-${k}.webp`])),
  ...Object.fromEntries(['graymane', 'moonfang', 'matriarch'].map((k) => [`face-${k}`, `enemy/face-${k}.webp`])),
  'floor-ash': 'floor-ash.webp',
  ...Object.fromEntries(['blue', 'purple', 'gold'].map((c) => [`chest-inner-${c}`, `chest/chest-inner-${c}.webp`])),
  // 8차분(2026-11-21, 그림·소리 요청서 5 A-1, scripts/process_art_batch8.py): 전용 스킬 전투 효과 10장 512×512
  ...Object.fromEntries(
    ['fx-fireball', 'fx-meteor-rock', 'fx-ice-shard', 'fx-arcane-orb', 'fx-wind-blade', 'fx-fire-ground', 'fx-ice-crystal', 'fx-lightning-arc', 'fx-poison-cloud', 'fx-rock-wave', 'fx-light-shield', 'fx-shadow-orb', 'fx-wave', 'fx-arcane-bolt'].map((k) => [k, `fx/${k}.webp`]),
  ),
  // 9차분(2026-11-21, 그림 요청서 6 ①, scripts/process_art_batch6.py): 드래곤 전용 스킬 아이콘 10장 256×256(금테 둥근 배지)
  ...Object.fromEntries(['red', 'blue', 'yellow', 'green', 'white', 'black', 'stone', 'wind', 'water', 'arcane'].map((id) => [`sig-${id}`, `sig/sig-${id}.webp`])),
  // 룬(특수 스킬) 아이콘 15장(2026-11-21): 10장은 요청서 6 ③(공유 링크), 5장(holyLight·ancientEye·starMana·treasure·resonance)은 v1.2 3차 묶음
  ...Object.fromEntries(
    ['rage', 'aegis', 'burst', 'flameSeal', 'iceHeart', 'thunderCrest', 'venomMark', 'darkPact', 'stormBless', 'earthWill', 'holyLight', 'ancientEye', 'starMana', 'treasure', 'resonance']
      .map((id) => [`sp-${id}`, `special/sp-${id}.webp`]),
  ),
  // v1.2 3차 묶음(scripts/process_art_batch10.py): 룬 조각·룬 상자(닫힌 상자만 — 여는 연출 body·lid는 아직)·골드 구매 3종
  'ui-rune-fragment': 'ui/ui-rune-fragment.webp',
  'chest-rune': 'chest-rune.webp',
  // v1.2 4차 묶음(scripts/process_art_batch11.py): 룬 상자 여는 연출 본체·뚜껑 600×600, 새 드래곤 해금 마법진 8장(water·arcane 없음 → 도형)
  'chest-rune-body': 'chest/chest-rune-body.webp',
  'chest-rune-lid': 'chest/chest-rune-lid.webp',
  ...Object.fromEntries(['fire', 'ice', 'lightning', 'poison', 'light', 'dark', 'earth', 'wind', 'water', 'arcane'].map((el) => [`sigil-${el}`, `sigil/sigil-${el}.webp`])),
  // 12차분(공유 링크, scripts/process_art_batch12.py): water·arcane 마법진(위 목록), 빛줄기, 보상 테두리 4등급, 어려움 오라 2·위험 지대
  'fx-unlock-rays': 'fx/fx-unlock-rays.webp',
  ...Object.fromEntries(['common', 'rare', 'epic', 'legendary'].map((g) => [`frame-${g}`, `frame/frame-${g}.webp`])),
  // 신화 장비 칸(제작자 12/22 1안 무지개 다이아): 테두리(384 정사각, 가운데 투명) + 칸 바탕. 쓰는 곳은 src/ui/mythicFrame.ts
  'frame-mythic': 'frame/frame-mythic.webp',
  'slot-mythic': 'frame/slot-mythic.webp',
  ...Object.fromEntries(['aura-enrage', 'aura-elite', 'zone-danger'].map((k) => [k, `hard/${k}.webp`])),
  // 13차분(v1.2 마지막 묶음, scripts/process_art_batch13.py): 어려움 배지·최초 클리어 카드 테두리·20단계 왕관·폭죽·보스 2마리 막대 틀
  ...Object.fromEntries(['badge-hard', 'badge-extreme', 'fx-death-burst', 'fx-death-warn', 'frame-hard', 'hard-clear-crown', 'fx-confetti', 'ui-boss-bar'].map((k) => [k, `hard/${k}.webp`])),
  ...Object.fromEntries(['s', 'm', 'l'].map((k) => [`gold-pack-${k}`, `shop/gold-pack-${k}.webp`])),
  // UI 묶음(2026-11-26 Higgsfield, scripts/process_art_uiset.py): 루비 상품 5 · 연구소 메뉴 아이콘 · 업적 메달 4 · 우편 봉투 · 패스 받침대 · 결과 배너 2
  ...Object.fromEntries([1, 2, 3, 4, 5].map((k) => [`ruby-pack-${k}`, `shop/ruby-pack-${k}.webp`])),
  'ic-lab': 'ui/ic-lab.webp',
  ...Object.fromEntries(['bronze', 'silver', 'gold', 'diamond'].map((k) => [`medal-${k}`, `ui/medal-${k}.webp`])),
  'mail-open': 'ui/mail-open.webp',
  'pass-pedestal': 'ui/pass-pedestal.webp',
  'res-victory': 'ui/res-victory.webp',
  'res-defeat': 'ui/res-defeat.webp',
  'rubypass-hero': 'ui/rubypass-hero.webp',
  'lvup-crest': 'ui/lvup-crest.webp',
  'rune-reward-pop': 'ui/rune-reward-pop.webp',
  ...Object.fromEntries(['dragon', 'gear', 'rune', 'mega'].map((k) => [`pkg-${k}`, `shop/pkg-${k}.webp`])), // 패키지 그림(16차분)
  ...Object.fromEntries(['free', 'premium', 'royal'].map((k) => [`pass-${k}`, `pass/pass-${k}.webp`])), // 드래곤 패스 상자(17차분)
  // 19차분(2026-11-24, 그림 요청서 7 ②, scripts/process_art_batch19.py): 신규 9종 기본 공격 탄·고리·베기 256px — dragonArt.applyProjectileArt가 bolt-* 로 바꿔 씀
  // 24차분(2026-11-24, 요청서 8 ③④): 스킨 룰렛 열쇠 아이콘 · 룰렛 판 배경(원본 art-src/roulette)
  'ui-skinkey': 'ui/ui-skinkey.webp',
  'skin-board-bg': 'ui/skin-board-bg.webp',
  // 출석 큰 보상 강조(2026-11-25 Higgsfield, scripts/process_art_attbig.py): 금테 카드·빛살·루비 보물 더미
  'att-big-frame': 'ui/att-big-frame.webp',
  'att-rays': 'ui/att-rays.webp',
  'att-ruby-hoard': 'ui/att-ruby-hoard.webp',
  // 화면 배경 7장(2026-11-25 Higgsfield, scripts/process_art_scrbg.py): 그 화면에 들어갈 때만 읽음(LAZY_ART, src/ui/screen.ts)
  ...Object.fromEntries(['missions', 'gifts', 'pass', 'attendance', 'achievements', 'shop', 'lab', 'dragons', 'equip', 'event'].map((k) => [`scrbg-${k}`, `bg/scrbg-${k}.webp`])),
  // 23차분(2026-11-24, scripts/process_art_batch23.py, 요청서 8): 장비 등급 오라 3(512) · 장비 궤도 받침 4(192) — EquipScene.drawAura·drawOrbit
  ...Object.fromEntries(['rare', 'epic', 'legendary', 'mythic'].map((r) => [`aura-equip-${r}`, `equip/aura-equip-${r}.webp`])),
  ...Object.fromEntries(['common', 'rare', 'epic', 'legendary', 'mythic'].map((r) => [`equip-orb-${r}`, `equip/equip-orb-${r}.webp`])),
  // 22차분(2026-11-24, scripts/process_art_batch22.py): 스킨 망토 3·발자국 6·아이콘 9 — 키가 있으면 skinArt.ts 도형 그림 대신 씀
  ...Object.fromEntries(['cape-ember-king', 'cape-frost-crown', 'cape-starlight', 'cape-holy-night'].flatMap((id) => [[`skin-cape-${id}`, `skin/skin-cape-${id}.webp`], [`skin-icon-${id}`, `skin/skin-icon-${id}.webp`]])),
  ...Object.fromEntries(['flame', 'frost', 'star', 'petal', 'spark', 'shadow', 'aurora', 'bell'].flatMap((t) => [[`skin-trail-${t}`, `skin/skin-trail-${t}.webp`], [`skin-icon-trail-${t}`, `skin/skin-icon-trail-${t}.webp`]])),
  // 21차분(2026-11-24, scripts/process_art_batch21.py): 진화·적중 효과 6장 256px(BasicAttack.flashArt)
  ...Object.fromEntries(['fx-aurora-split', 'fx-mirror-bounce', 'fx-void-burst', 'fx-sand-pillar', 'fx-bloom-burst', 'fx-heal-flower'].map((k) => [k, `fx/${k}.webp`])),
  // 1.0.5 전투 스킬 10종 효과(제작자 GPT 그림 v2): 전투에서만 읽고 로비로 돌아오면 내림(fx-)
  ...Object.fromEntries(['fx-venom-trail', 'fx-shadow-chain', 'fx-scale-shard', 'fx-fang-jaw', 'fx-cyclone', 'fx-wyrmling', 'fx-fault-crack', 'fx-rock-pillar', 'fx-ricochet-orb', 'fx-thundercloud', 'fx-reverse-ring', 'fx-breath-nova'].map((k) => [k, `fx/${k}.webp`])),
  // 타격감 P0 사망 파편(2팀 7507bd1, 흰색·연회색 → 속성색으로 물들여 씀)
  ...Object.fromEntries(['fx-debris-1', 'fx-debris-2', 'fx-debris-3', 'fx-debris-4'].map((k) => [k, `fx/${k}.webp`])),
  // 20차분(2026-11-24, scripts/process_art_batch20.py): 탄 수정본(아래 같은 파일 덮어씀) + 신규 9종 전용 스킬 전투 연출 512px(Signature.ts SIGART)
  ...Object.fromEntries(['aurora', 'void', 'chrono', 'mirror', 'howl', 'crimson', 'sand', 'steel', 'bloom'].map((id) => [`sigart-${id}`, `sigfx/sigart-${id}.webp`])),
  ...Object.fromEntries(['proj-aurora', 'proj-mirror', 'proj-chrono', 'proj-void', 'proj-sand', 'proj-steel', 'proj-bloom', 'fx-sound-ring', 'fx-crimson-slash'].map((k) => [k, `proj/${k}.webp`])),
  // 1.1.0 AI 티 줄이기(2026-12-10 Higgsfield, 기획팀 그림 요청 25장, scripts/process_art_110.py):
  // 재질 판 3(9칸 늘이기, ui/material.ts가 mat-* 대신 씀) · 리본 2 · 금속 버튼 · 그림 아이콘 6(이모지 대신) · 자물쇠 깨짐 연출
  ...Object.fromEntries(['ui-panel-wood', 'ui-panel-stone', 'ui-panel-parchment', 'ui-ribbon-wood', 'ui-ribbon-stone', 'ui-button-metal',
    'ic-check', 'ic-arrow', 'ic-lock', 'ic-snowflake', 'ic-star', 'ic-info', 'fx-lock-break'].map((k) => [k, `ui/${k}.webp`])),
  // 출석 도장판 · 알 부화 · 어드벤트 마을: 그 화면에 들어갈 때만 읽음(LAZY_ART)
  ...Object.fromEntries(['att-path-board', 'att-stamp-paw', 'att-spot-empty', 'egg-nest', 'egg-winter', 'egg-basic', 'egg-crack', 'egg-shell', 'egg-baby',
    'advent-village', 'advent-window-closed', 'advent-window-open'].map((k) => [k, `ui/${k}.webp`])),
  // 1.1.0 도형 → 그림(Higgsfield 본 생성, scripts/process_art_110b.py): 아이템·보석·동전·탄 8·적 탄 2를 b110-<키>로 읽고
  // battleArt.ts가 같은 키의 도형 자리에 원래 크기로 다시 그림(그림이 없으면 도형 그대로)
  ...Object.fromEntries(SHAPE_ART_KEYS.map((k) => [`b110-${k}`, `b110/${k}.webp`])),
  // 1.1.0 공통 UI 부품(기획팀 재질 요청): 나무 탭·진행 막대 틀·채움·닫기·알림 점
  ...Object.fromEntries(['ui-tab', 'ui-bar-frame', 'ui-bar-fill', 'ui-close', 'ui-alert-dot'].map((k) => [k, `b110/${k}.webp`])),
  // 룰렛판 그림(행운 룰렛 rl-·스킨 룰렛 sk-)·담금질 게이지(dg-): 그 화면에서만 읽음(LAZY_ART)
  ...Object.fromEntries(['rl-wheel-rim', 'rl-slice-ice', 'rl-slice-snow', 'rl-pointer', 'rl-hub', 'sk-board-frame', 'sk-cell', 'sk-cell-main', 'sk-banner', 'dg-gauge-frame', 'dg-needle'].map((k) => [k, `b110/${k}.webp`])),
  // 신규 5종 전투 이펙트(2026-11-28): 포탄·포탑·쌍포·잎·식물·망치·수정 창 + 바하무트 브레스(fx-breath, BasicAttack이 직접 씀)
  ...Object.fromEntries(['proj-red', 'proj-blue', 'proj-arcane', 'proj-gears', 'proj-turret', 'proj-turret2', 'proj-silva', 'proj-plant', 'proj-forge', 'proj-crystal', 'fx-breath'].map((k) => [k, `proj/${k}.webp`])),
};

/** 필요한 그림만 읽는다(키가 ART_FILES에 없거나 이미 읽었으면 건너뜀). 화면별 preload()에서 쓴다 */
/** 그림 파일이 아직 없을 수 있는 키 → 대신 읽을 그림(챕터 2 신규 시제품: B ← 스톤, C ← 실바). 출시 전 지움 */
export const ART_FALLBACK: Record<string, string> = Object.fromEntries(
  ([['nd2b', 'stone'], ['nd2c', 'silva']] as const).flatMap(([id, from]) => [
    [`portrait-${id}`, `portrait-${from}.webp`], [`top-${id}`, `top/top-${from}.webp`], [`sig-${id}`, `sig/sig-${from}.webp`],
    [`basic-${id}`, `skill/basic-${from}.webp`], [`sigart-${id}`, `sigfx/sigart-${from}.webp`], [`sigil-${id}`, `sigil/sigil-${from}.webp`],
  ]),
);
const fallbackHooked = new WeakSet<Phaser.Loader.LoaderPlugin>();

export function preloadKeys(scene: Phaser.Scene, keys: readonly string[]): void {
  for (const key of keys) {
    const file = ART_FILES[key];
    if (!file || scene.textures.exists(key)) continue;
    scene.load.image(key, `art/${file}`);
    if (ART_FALLBACK[key] && !fallbackHooked.has(scene.load)) {
      fallbackHooked.add(scene.load);
      // 파일이 없으면(신규 시제품 그림이 저장소에 없을 때) 같은 키로 빌린 그림을 한 번 더
      scene.load.on('loaderror', (f: Phaser.Loader.File) => {
        const fb = ART_FALLBACK[f.key];
        if (fb && f.src !== `art/${fb}` && !f.url?.toString().endsWith(fb)) scene.load.image(f.key, `art/${fb}`);
      });
    }
  }
}

/** 상자 개봉 연출 그림(본체·뚜껑 3종) */
export const CHEST_LAYER_KEYS = [
  ...(['dragon', 'equipment', 'gold', 'rune'] as const).flatMap((b) => [`chest-${b}-body`, `chest-${b}-lid`]),
  'chest-inner-blue', 'chest-inner-purple', 'chest-inner-gold',
];

/**
 * 메뉴(타이틀·로비·드래곤·상점 등)에서는 미리 읽지 않는 그림(1.0.5 메모리: 로비 텍스처 추정 206~238MB → 180MB 이하 목표).
 * - 전투 전용: 전용 스킬 그림(sigart-)·효과(sigfx-)·전투 효과 그림(fx-, 해금 빛줄기만 메뉴에서 씀) — 전투 preload가 출격 드래곤 것만 읽음
 * - 속성 문양(sigil-, 24장 약 25MB): 새 드래곤 해금 축하에서만 씀 → 축하 직전에 그 한 장만 읽음(dragonUnlock)
 * - 위에서 본 전투 그림(top-, 24장 약 14MB): 메뉴에서는 장비 화면 스킨 미리 보기의 출격 드래곤 한 장만 씀 → EquipScene이 그 한 장만 읽음
 * 투사체 그림(proj-)은 첫 화면에서 탄 그림(bolt-)으로 바꿔 쓰므로 그대로 미리 읽는다.
 */
export const MENU_LAZY = /^(sigart-|sigfx-|sigil-|top-|fx-(?!unlock-rays$))/;

export function preloadArt(scene: Phaser.Scene): void {
  for (const [key, file] of Object.entries(ART_FILES)) {
    if (LAZY_ART.test(key)) continue; // 단계별 그림은 그 단계에서만(preloadStageArt)
    if (MENU_LAZY.test(key)) continue; // 전투 전용·해금 축하 전용 그림은 쓸 때만
    if (file && !scene.textures.exists(key)) scene.load.image(key, `art/${file}`);
  }
}

/** 전투 preload: 이 단계의 바닥·적 그림만 읽는다(받은 것만) */
/** 단계마다 다른 그림(적·2페이즈·바닥·공격 예고·장애물·위험 지대·적 탄) */
const STAGE_ONLY = /^(art-e-|art-.+-p2$|floor-s\d+$|atk-s\d+$|obstacle-(pillar|rock)-s\d+$|zone-s\d+$|shot-(thorn|moon|fire|ice|ghost|gold)$)/;

export function preloadStageArt(scene: Phaser.Scene, stageId: number): void {
  const keys = [
    `floor-s${stageId}`,
    ...(STAGE_ART_READY.enemy[stageId] ?? []).map((id) => `art-e-${id}`),
    ...(OBSTACLE_ART_READY[stageId] ?? []).map((k) => obstacleArtKey(k, stageId)),
    ...(BOSS_P2_ART[stageId] ? [`art-${BOSS_P2_ART[stageId]}-p2`] : []),
    `atk-s${((stageId - 1) % 20) + 1}`,
    `shot-${attackTheme(stageId).shot}`,
  ];
  // 1.1.3 메모리: "다음 단계"·재도전은 로비를 거치지 않아(releaseBattleArt 안 탐) 지난 단계 적·바닥 그림이 단계마다 약 3~4MB씩 쌓였음.
  // 이 단계에서 안 쓰는 단계 그림을 먼저 내린다(preload 때라 지난 판 오브젝트는 이미 없음, 파일 그림만).
  const keep = new Set(keys);
  for (const k of scene.textures.getTextureKeys()) {
    if (!STAGE_ONLY.test(k) || keep.has(k) || !ART_FILES[k]) continue;
    if (scene.textures.get(k).getSourceImage() instanceof HTMLImageElement) scene.textures.remove(k);
  }
  preloadKeys(scene, keys);
}

/** 실제 그림이 없는 키만 도형 임시 그림을 만든다 */
export function makeArtPlaceholders(scene: Phaser.Scene): void {
  const g = scene.add.graphics();
  const make = (key: string, size: number, draw: () => void) => {
    if (scene.textures.exists(key)) return;
    g.clear();
    draw();
    g.generateTexture(key, size, size);
  };

  // 골드: 겹친 금화 세 닢
  make('ui-gold', 128, () => {
    for (const [x, y] of [[44, 78], [84, 78], [64, 50]]) {
      g.fillStyle(0xb7791f).fillCircle(x, y + 4, 30);
      g.fillStyle(COLOR.gold).fillCircle(x, y, 30);
      g.fillStyle(0xfff1b8).fillCircle(x - 8, y - 9, 8);
      g.lineStyle(4, 0xd69e2e).strokeCircle(x, y, 21);
    }
  });

  // 루비: 깎인 보석
  make('ui-ruby', 128, () => {
    g.fillStyle(0x9b1239).fillTriangle(64, 116, 14, 52, 114, 52);
    g.fillStyle(COLOR.ruby).fillTriangle(64, 108, 24, 54, 104, 54);
    g.fillStyle(0xff8fab).fillTriangle(34, 52, 50, 22, 94, 52).fillTriangle(50, 22, 78, 22, 94, 52);
    g.fillStyle(0xffffff, 0.8).fillTriangle(50, 28, 60, 28, 44, 48);
  });

  // 드래곤 카드: 금테 카드 + 용 머리 실루엣
  make('ui-card', 128, () => {
    g.fillStyle(0x000000, 0.3).fillRoundedRect(30, 16, 74, 104, 10);
    g.fillStyle(0x3b2a5e).fillRoundedRect(26, 10, 74, 104, 10);
    g.lineStyle(5, COLOR.gold).strokeRoundedRect(26, 10, 74, 104, 10);
    g.fillStyle(COLOR.ember).fillCircle(63, 56, 18).fillTriangle(50, 44, 40, 26, 58, 40).fillTriangle(76, 44, 86, 26, 68, 40);
    g.fillStyle(0xffd34d).fillCircle(57, 54, 3).fillCircle(69, 54, 3);
    g.fillStyle(COLOR.gold).fillRect(40, 92, 46, 6);
  });

  // 정수: 빛나는 구슬
  make('ui-essence', 128, () => {
    g.fillStyle(COLOR.violet, 0.25).fillCircle(64, 64, 56);
    g.fillStyle(COLOR.violet, 0.45).fillCircle(64, 64, 44);
    g.fillStyle(0xb69cff).fillCircle(64, 64, 32);
    g.fillStyle(0xffffff, 0.85).fillCircle(54, 52, 10);
    g.lineStyle(4, 0xffffff, 0.6).strokeCircle(64, 64, 32);
  });

  // 조각: 깨진 비늘 세 개
  make('ui-fragment', 128, () => {
    g.fillStyle(0x0e7490).fillTriangle(30, 96, 58, 30, 70, 90);
    g.fillStyle(0x22d3ee).fillTriangle(62, 100, 92, 36, 104, 96);
    g.fillStyle(0x67e8f9).fillTriangle(46, 108, 70, 70, 84, 112);
    g.fillStyle(0xffffff, 0.6).fillTriangle(58, 40, 62, 40, 54, 70);
  });

  // 무료 개봉권: 톱니 가장자리 티켓
  make('ui-ticket', 128, () => {
    g.fillStyle(0xd8b4fe).fillRoundedRect(14, 34, 100, 60, 10);
    g.fillStyle(COLOR.bg).fillCircle(14, 64, 10).fillCircle(114, 64, 10);
    g.lineStyle(3, 0x7c3aed).lineBetween(44, 40, 44, 88);
    g.fillStyle(0x7c3aed).fillCircle(80, 64, 14);
    g.fillStyle(0xffffff).fillCircle(80, 64, 6);
  });

  // 상자 3종: 같은 모양, 색과 문양만 다르게
  const chest = (key: string, body: number, band: number, gem: number, glow: number) =>
    make(key, 256, () => {
      g.fillStyle(glow, 0.18).fillCircle(128, 136, 118);
      g.fillStyle(0x000000, 0.35).fillEllipse(128, 214, 200, 30);
      g.fillStyle(body).fillRoundedRect(42, 112, 172, 96, 14); // 몸통
      g.fillStyle(Phaser.Display.Color.IntegerToColor(body).darken(20).color).fillRoundedRect(42, 168, 172, 40, { tl: 0, tr: 0, bl: 14, br: 14 });
      g.fillStyle(Phaser.Display.Color.IntegerToColor(body).brighten(15).color).fillRoundedRect(36, 64, 184, 60, { tl: 40, tr: 40, bl: 6, br: 6 }); // 뚜껑
      g.fillStyle(band).fillRect(62, 64, 18, 144).fillRect(176, 64, 18, 144).fillRect(36, 112, 184, 12);
      g.fillStyle(band).fillRoundedRect(108, 104, 40, 50, 8); // 자물쇠
      g.fillStyle(gem).fillCircle(128, 128, 11);
      g.fillStyle(0xffffff, 0.7).fillCircle(124, 124, 4);
      g.fillStyle(0xffffff, 0.12).fillRoundedRect(46, 70, 170, 18, 9);
    });
  chest('chest-equipment', 0x7a4a2a, 0x9aa3b5, 0x60a5fa, 0x60a5fa);
  chest('chest-dragon', 0x4c2a85, COLOR.gold, COLOR.ruby, COLOR.violet);
  chest('chest-gold', 0xb7791f, 0xfde68a, COLOR.ember, COLOR.gold);

  // 장비 4종(등급 색은 슬롯 테두리로)
  // 발톱 장식(공격력): 금판 + 칼날 발톱 세 개
  make('equip-weapon', 128, () => {
    for (const [x, tip] of [[38, 10], [64, 4], [90, 10]] as const) {
      g.fillStyle(0xe5e7eb).fillTriangle(x, tip, x - 12, 70, x + 12, 70);
      g.fillStyle(0x9ca3af).fillTriangle(x, tip, x, 70, x + 12, 70);
    }
    g.fillStyle(COLOR.gold).fillRoundedRect(20, 66, 88, 40, 16);
    g.fillStyle(COLOR.ruby).fillCircle(64, 86, 10);
    g.fillStyle(0xffffff, 0.6).fillCircle(60, 82, 3);
  });
  // 비늘 갑주(최대 HP·피해 감소): 비늘을 겹친 둥근 가슴판 + 금테
  make('equip-armor', 128, () => {
    g.fillStyle(COLOR.gold).fillRoundedRect(22, 20, 84, 94, { tl: 30, tr: 30, bl: 40, br: 40 });
    g.fillStyle(0xb91c1c).fillRoundedRect(28, 26, 72, 82, { tl: 26, tr: 26, bl: 36, br: 36 });
    for (let row = 0; row < 4; row++)
      for (let c = 0; c < 3; c++) {
        const x = 40 + c * 24 + (row % 2) * 12 - (row % 2 ? 6 : 0);
        g.fillStyle(row % 2 ? 0xdc2626 : 0xef4444).fillCircle(x, 40 + row * 17, 11);
      }
    g.fillStyle(COLOR.ember).fillCircle(64, 66, 10);
  });
  make('equip-necklace', 128, () => {
    g.lineStyle(6, COLOR.gold).beginPath().arc(64, 40, 38, 0.2, Math.PI - 0.2).strokePath();
    g.fillStyle(COLOR.gold).fillCircle(64, 86, 22);
    g.fillStyle(0x38bdf8).fillCircle(64, 86, 14);
    g.fillStyle(0xffffff, 0.8).fillCircle(59, 81, 5);
  });
  make('equip-ring', 128, () => {
    g.lineStyle(12, COLOR.gold).strokeCircle(64, 76, 30);
    g.fillStyle(COLOR.ruby).fillTriangle(64, 22, 46, 46, 82, 46).fillTriangle(46, 46, 82, 46, 64, 60);
    g.fillStyle(0xffffff, 0.8).fillCircle(58, 38, 4);
  });

  // 하단 탭·바로가기 아이콘
  make('nav-battle', 128, () => {
    for (const s of [1, -1]) {
      const x0 = 64 - s * 40;
      g.fillStyle(0xe5e7eb).fillTriangle(x0, 18, x0 + s * 10, 18, 64 + s * 30, 96);
      g.fillStyle(0x9ca3af).fillTriangle(x0 + s * 10, 18, 64 + s * 30, 96, 64 + s * 22, 100);
      g.fillStyle(COLOR.ember).fillRoundedRect(64 + s * 22 - 14, 90, 28, 10, 4);
      g.fillStyle(0x7c2d12).fillCircle(64 + s * 36, 112, 8);
    }
  });
  make('nav-lab', 128, () => {
    g.fillStyle(0x7dd3fc, 0.35).fillCircle(64, 84, 36);
    g.fillStyle(0xe0f2fe).fillRect(52, 14, 24, 40);
    g.fillStyle(0x22d3ee).fillTriangle(30, 110, 98, 110, 64, 40);
    g.fillStyle(0xe0f2fe).fillRoundedRect(46, 10, 36, 10, 4);
    g.fillStyle(0xffffff, 0.8).fillCircle(56, 92, 6).fillCircle(72, 80, 4);
  });
  make('ui-calendar', 128, () => {
    g.fillStyle(0xf3e6c8).fillRoundedRect(16, 28, 96, 88, 12);
    g.fillStyle(COLOR.danger).fillRoundedRect(16, 28, 96, 28, { tl: 12, tr: 12, bl: 0, br: 0 });
    g.fillStyle(0x6b7280).fillRect(38, 16, 10, 24).fillRect(80, 16, 10, 24);
    g.fillStyle(COLOR.ok).fillTriangle(42, 82, 56, 96, 92, 62).fillTriangle(42, 82, 50, 74, 56, 86);
  });
  make('ui-mission', 128, () => {
    g.fillStyle(0xf3e6c8).fillRoundedRect(24, 14, 80, 100, 10);
    g.fillStyle(0x8b6b3d).fillRoundedRect(44, 8, 40, 16, 6);
    for (let i = 0; i < 3; i++) {
      g.fillStyle(COLOR.ok).fillCircle(42, 46 + i * 24, 6);
      g.fillStyle(0x9ca3af).fillRect(54, 42 + i * 24, 36, 8);
    }
  });

  g.destroy();
}

/** 일반 화면 배경: 보랏빛→어두운 남색 그라데이션만(목록·상점처럼 정보가 많은 화면은 배경을 조용하게) */
export function drawScreenBackdrop(scene: Phaser.Scene): Phaser.GameObjects.Graphics {
  const g = scene.add.graphics();
  const steps = 32;
  for (let i = 0; i < steps; i++) {
    const c = Phaser.Display.Color.Interpolate.ColorWithColor(
      Phaser.Display.Color.IntegerToColor(COLOR.bgTop),
      Phaser.Display.Color.IntegerToColor(COLOR.bg),
      steps,
      i,
    );
    g.fillStyle(Phaser.Display.Color.GetColor(c.r, c.g, c.b)).fillRect(0, -offY(scene) + (fullH(scene) / steps) * i, 720, fullH(scene) / steps + 1); // 세로가 긴 화면은 위아래 끝까지
  }
  return g;
}

/** 로비 배경 임시 그림: 보랏빛→어두운 남색 그라데이션 + 용암 지평선 + 별 */
export function drawLobbyBackdrop(scene: Phaser.Scene, stageId?: number): Phaser.GameObjects.GameObject {
  // 세로가 긴 화면: 비율을 지킨 채 높이에 맞춰 키움(양옆은 조금 잘림 — 빈 띠 대신)
  const fit = (img: Phaser.GameObjects.Image) => img.setDisplaySize((720 * fullH(scene)) / 1280, fullH(scene));
  // 단계별 배경(그림 요청서 10): 받은 단계면 그 그림. 처음이면 공통 배경을 먼저 보이고 다 읽히면 바꿔 끼운다.
  const stageKey = stageId && ART_FILES[`lobby-bg-${stageId}`] ? `lobby-bg-${stageId}` : '';
  if (stageKey) {
    // 다른 단계 배경은 메모리에서 내린다(1080×1920 한 장이 약 8MB). 챕터 2 전투 기본 배경 ch2-bg도 로비에선 내림(전투가 다시 읽음).
    // 전투 단계 배경 ch2-stagebg-N은 전투가 끝날 때 전투(defense release)가 내림 — 여기서 내리면 쓰는 중인 그림을 지울 수 있어 안 건드림
    for (const k of scene.textures.getTextureKeys()) if ((/^lobby-bg-\d+$/.test(k) || k === 'ch2-bg') && k !== stageKey) scene.textures.remove(k);
    if (scene.textures.exists(stageKey)) return fit(scene.add.image(360, 640, stageKey));
    const img = fit(scene.add.image(360, 640, scene.textures.exists('lobby-bg') ? 'lobby-bg' : '__DEFAULT'));
    scene.load.image(stageKey, `art/${ART_FILES[stageKey]}`);
    scene.load.once(`filecomplete-image-${stageKey}`, () => {
      if (img.active) fit(img.setTexture(stageKey));
    });
    scene.load.start();
    return img;
  }
  if (scene.textures.exists('lobby-bg')) return fit(scene.add.image(360, 640, 'lobby-bg'));
  const g = scene.add.graphics();
  const steps = 32;
  for (let i = 0; i < steps; i++) {
    const c = Phaser.Display.Color.Interpolate.ColorWithColor(
      Phaser.Display.Color.IntegerToColor(COLOR.bgTop),
      Phaser.Display.Color.IntegerToColor(COLOR.bg),
      steps,
      i,
    );
    g.fillStyle(Phaser.Display.Color.GetColor(c.r, c.g, c.b)).fillRect(0, -offY(scene) + (fullH(scene) / steps) * i, 720, fullH(scene) / steps + 1); // 세로가 긴 화면은 위아래 끝까지
  }
  const rnd = new Phaser.Math.RandomDataGenerator(['lobby']);
  for (let i = 0; i < 60; i++) g.fillStyle(0xffffff, rnd.realInRange(0.2, 0.7)).fillCircle(rnd.between(0, 720), rnd.between(0, 520), rnd.realInRange(1, 2.4));
  // 멀리 무너진 성지 실루엣
  g.fillStyle(0x0b0d18);
  for (const [x, w, h] of [[40, 70, 260], [150, 50, 200], [520, 60, 240], [620, 80, 300]]) g.fillRect(x, 760 - h, w, h + 40);
  g.fillRect(0, 760, 720, 520);
  // 용암 지평선 빛
  g.fillStyle(COLOR.ember, 0.22).fillEllipse(360, 770, 900, 120);
  g.fillStyle(COLOR.ember, 0.12).fillEllipse(360, 770, 1100, 260);
  return g;
}
