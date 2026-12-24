import type Phaser from 'phaser';
import { ART_FILES, LAZY_ART } from './art';
import { noteCh2Skipped } from './lazyArt';

/**
 * 전투 중 메모리 줄이기(2026-11-25 제작자 요청 "렉이 안 걸리게").
 * 첫 화면이 그림 300여 장(GPU 약 160MB 추정)을 한꺼번에 읽어 둔다. 전투에서는 쓰지 않는 큰 그림
 * (상자 개봉·속성 문양·초상·다른 드래곤 탑다운·로비 배경·타이틀·장비·패스·이벤트·패키지·로고·스킨 아이콘)을
 * 전투가 시작될 때 GPU에서 내린다. 로비·메뉴 장면은 preload에서 preloadArt가 없는 그림만 다시 읽으므로
 * 돌아가면 저절로 다시 올라온다(브라우저 캐시라 빠름).
 * 내리는 것은 ART_FILES에 있는 실제 그림 파일만 — 도형으로 만든 대체 그림은 건드리지 않는다.
 */
const BATTLE_UNUSED = /^(scrbg-|att-|rubypass-|lvup-|rune-reward-|medal-|ruby-pack-|mail-open|lobby-bg|title-deco|skin-board-bg|chest-|sigil-|portrait-|equip-|pass-|event-|pkg-|logo-|skin-icon-)/;

/**
 * 드래곤마다 하나씩 있는 그림(2026-11-27 1.0.3 메모리 최적화): 전투에서는 출격 드래곤 것만 쓴다
 * — 전용 스킬 그림(sigart-)·전용 스킬 효과(sigfx-)·필살기 버튼 아이콘(sig-)·기본 공격 카드 아이콘(basic-)
 */
const PER_DRAGON = /^(sigart|sigfx|sig|basic)-([a-z]+)$/;
/** 전투에서 안 쓰는 그림 더(2026-11-27): 룬 아이콘(연구소·상점·보상), 로비 단계 배경(로비가 돌아오면 다시 읽음) */
const BATTLE_UNUSED_MORE = /^(sp-|lobby-bg-\d+$)/;

/**
 * 챕터 2 보조 드래곤(2팀 ch2-perf3 12/24): 방어전은 세 마리가 같이 싸우는데 releaseLobbyArt가 출격(메인) 것 말고는 내려서,
 * 판이 시작된 뒤 보조 2마리 탑다운 · 카드 그림을 다시 받아 올렸다(측정: 전투 첫 몇 초에 130~2,200ms 멈춤).
 * 방어전 preload가 이번 판 세 마리를 알려 두면 그 판 releaseLobbyArt는 세 마리 것을 모두 남긴다(한 번 쓰면 지움 — 챕터 1 판에는 안 남음).
 */
let keepExtra: readonly string[] = [];
export function keepBattleDragons(ids: readonly string[]): void {
  keepExtra = [...ids];
}
const kept = (id: string, dragonId: string) => id === dragonId || keepExtra.includes(id);

/**
 * 해금 축하 깨지는 자물쇠(2팀 12/24 관리자팀 승인): 메뉴 preload는 MENU_LAZY(fx-)라 안 읽고, 전투가 읽은 것도 로비 복귀 때 내려서
 * 로비 해금 축하에서 늘 대체 모양이었다. → 전투에서는 읽지 않고, 로비는 해금 축하가 있을 때만 읽고 내리지 않는다.
 */
export const LOCK_BREAK = 'fx-lock-break';
export function preloadUnlockArt(scene: Phaser.Scene, pending: boolean): void {
  const file = ART_FILES[LOCK_BREAK];
  if (pending && file && !scene.textures.exists(LOCK_BREAK)) scene.load.image(LOCK_BREAK, `art/${file}`);
}

/** 전투에서 안 쓰는 그림인가(탑다운은 출격 드래곤과 블랙 — 다른 드래곤 필살기 연출이 빌려 씀 — 만 씀) */
function battleUnused(key: string, dragonId: string): boolean {
  if (key === LOCK_BREAK) return true; // 메뉴 전용(해금 축하) — 전투에서 읽지 않고 내림
  if (key.startsWith('top-')) return !kept(key.slice(4), dragonId) && key !== 'top-black';
  const per = PER_DRAGON.exec(key);
  if (per) return !kept(per[2], dragonId);
  return BATTLE_UNUSED.test(key) || BATTLE_UNUSED_MORE.test(key);
}

/**
 * 로비·메뉴에서 안 쓰는 전투 전용 그림·영상(2026-11-27 1.0.3 메모리 최적화).
 * 전투 preload(preloadBattleArt·preloadUlt)가 없는 것만 다시 읽으므로 내려도 다음 전투에 저절로 올라온다.
 * - 적 그림(art-), 어려움 오라·위험 지대, 처치 시 폭발 그림, 필살기 배경·효과 그림
 * - 필살기 영상·소리 캐시(드래곤을 바꿔 가며 싸우면 드래곤마다 쌓이던 것)
 */
// 1.0.5: 전투 전용 스킬 그림·효과 그림과 해금 축하용 속성 문양도 로비로 돌아오면 내린다(메뉴 preload는 MENU_LAZY라 다시 안 읽음)
// 1.1.3: 1부 엔딩 그림(1080×1920)은 엔딩이 닫힐 때 내리지만, 닫히기 전에 전투를 떠나면 로비에서 내림
// 1.0.5: 단계별 바닥·공격 예고·장애물·위험 지대·적 탄 그림도(단계마다 약 2.5MB가 로비에 쌓이던 것 — 전투 preloadStageArt가 그 단계 것만 다시 읽음)
const LOBBY_UNUSED = /^(ending-part1$|art-|aura-enrage$|aura-elite$|zone-danger$|fx-(?!unlock-rays$|lock-break$)|ult-bg$|ult-fx-|ult-bloom-|ultx-|sigart-|sigfx-|sigil-|top-|floor-s\d+$|atk-s\d+$|obstacle-(pillar|rock)-s\d+$|zone-s\d+$|shot-(thorn|moon|fire|ice|ghost|gold)$)/;
export function releaseBattleArt(scene: Phaser.Scene): number {
  let n = 0;
  for (const key of scene.textures.getTextureKeys()) {
    // 파일에서 읽은 그림만(도형으로 만든 대체 그림은 다시 만들 수 없으니 건드리지 않음)
    if (!LOBBY_UNUSED.test(key) || !(scene.textures.get(key).getSourceImage() instanceof HTMLImageElement)) continue;
    scene.textures.remove(key);
    n++;
  }
  for (const key of scene.cache.video.getKeys()) if (key.startsWith('ult-')) (scene.cache.video.remove(key), n++);
  for (const key of scene.cache.audio.getKeys()) if (/^ult-.+-(sfx|ko|en)$/.test(key)) (scene.cache.audio.remove(key), n++);
  return n;
}

/** 전투 preload: 전투에서 쓰는 그림 중 아직 없는 것만(다시 도전할 때 내린 그림을 또 읽지 않게) */
/**
 * 챕터 2(방어전)에서 쓰지 않는 전투 그림(2팀 로딩 줄이기 12/24, 사용처 조사 기준):
 * - 챕터 1 레벨업 스킬 그림(방어전은 카드가 따로 — defenseLevelUp): 파이어볼 · 그림자 사슬 · 비늘 파편 · 송곳니 · 새끼 용 · 튕김 구슬 · 뇌운
 * - 매우 어려움 · 마지막 단계 전용(방어전은 난이도 효과 없음): 죽음 폭발 · 죽음 예고 · 색종이 · 엘리트/격노 오라(StageDirector 전용)
 * - 메뉴 전용: 깨지는 자물쇠(해금 축하)
 * 모두 쓰는 곳이 textures.exists로 막혀 있어, 혹시 쓰여도 기존 대체 모양이 나온다. 바위 기둥 · 역행 고리처럼 방어전이 쓰는 것은 여기 없음.
 */
/** 드래곤 한 종만 쓰는 효과 그림(2차 12/24): 전투 preload는 챕터 2에서 모두 건너뛰고, 방어전 preload가 출전 드래곤 것만 읽는다(src/ui/ch2ArtNeed.ts) */
export const CH2_PER_DRAGON: readonly string[] = [
  'fx-ice-shard', 'fx-cyclone', 'fx-arcane-orb', 'fx-sand-pillar', 'fx-mirror-bounce', 'fx-meteor-rock',
  'fx-bloom-burst', 'fx-aurora-split', 'fx-heal-flower', 'fx-venom-trail', 'fx-crimson-slash',
];
export const CH2_SKIP_ART: ReadonlySet<string> = new Set([
  ...CH2_PER_DRAGON,
  'fx-fireball', 'fx-shadow-chain', 'fx-scale-shard', 'fx-fang-jaw', 'fx-wyrmling', 'fx-ricochet-orb', 'fx-thundercloud',
  'fx-death-burst', 'fx-death-warn', 'fx-confetti', 'aura-elite', 'aura-enrage',
  'fx-lock-break',
]);

/** 이 전투가 챕터 2(방어전)인가: scene.start('game', { defense })로 들어온 판 */
export const isDefenseBattle = (scene: Phaser.Scene): boolean => !!(scene.sys.settings.data as { defense?: unknown } | undefined)?.defense;

export function preloadBattleArt(scene: Phaser.Scene, dragonId: string, ch2: boolean = isDefenseBattle(scene)): void {
  if (!ch2) noteCh2Skipped({}); // 챕터 1 판: 앞 챕터 2 판에서 빼 둔 기록을 지움(방어전 preload가 그 판 목록을 다시 적음)
  for (const [key, file] of Object.entries(ART_FILES)) {
    if (!file || LAZY_ART.test(key) || battleUnused(key, dragonId) || (ch2 && CH2_SKIP_ART.has(key)) || scene.textures.exists(key)) continue;
    scene.load.image(key, `art/${file}`);
  }
}

/** 전투 create 끝에서: 전투에서 안 쓰는 그림을 GPU에서 내린다. 내린 개수를 돌려준다 */
export function releaseLobbyArt(scene: Phaser.Scene, dragonId: string): number {
  const tm = scene.textures;
  let n = 0;
  for (const key of Object.keys(ART_FILES)) {
    if ((LAZY_ART.test(key) && !key.startsWith('scrbg-') && !/^lobby-bg-\d+$/.test(key)) || !tm.exists(key) || !battleUnused(key, dragonId)) continue; // 화면 배경·로비 단계 배경은 따로 읽지만 전투에선 내림
    tm.remove(key);
    n++;
  }
  keepExtra = [];
  return n;
}

/** 필살기 영상 · 소리 · 그림 키가 어느 드래곤 것인가(아니면 null) */
export function ultOwner(key: string): string | null {
  if (key.startsWith('ult-bloom-')) return 'bloom';
  const x = /^ultx-([a-z0-9]+)-/.exec(key) ?? /^ult-fx-([a-z0-9]+)$/.exec(key) ?? /^ult-([a-z0-9]+)(?:-(?:sfx|ko|en))?$/.exec(key);
  return x && x[1] !== 'bg' && x[1] !== 'fx' ? x[1] : null;
}

/**
 * 챕터 2 메모리(2팀 ch2-perf 12/24): "다음 단계" · "편성" · "다시 하기"는 로비를 거치지 않아(releaseBattleArt 안 탐)
 * 출격 드래곤을 바꿀 때마다 앞 드래곤의 필살기 영상 · 영상 소리(디코딩된 소리 약 2~4MB) · 목소리 · 효과 그림이 쌓였다.
 * 전투 preload에서 이번 출격 드래곤 것이 아닌 필살기 캐시만 내린다(지난 판 오브젝트는 이미 없음). 내린 개수를 돌려준다.
 */
export function releaseOtherUlt(scene: Phaser.Scene, keepId: string): number {
  let n = 0;
  const other = (k: string) => {
    const o = ultOwner(k);
    return o !== null && o !== keepId;
  };
  for (const key of scene.cache.video.getKeys()) if (other(key)) (scene.cache.video.remove(key), n++);
  for (const key of scene.cache.audio.getKeys()) if (other(key)) (scene.cache.audio.remove(key), n++);
  for (const key of scene.textures.getTextureKeys()) if (other(key)) (scene.textures.remove(key), n++);
  return n;
}
