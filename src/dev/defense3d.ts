/**
 * 챕터 2 디펜스 시험 맵: Tripo 3D 렌더 스프라이트(public/art/ch2/3d, 제작자 12/18 "시험 맵에 넣어")
 * - 원본 PNG 512px → 투명 여백을 잘라 높이 256px webp로 줄임(12장 1.5MB → 약 0.23MB)
 * - 적은 역할로 고름: 앞을 막는 적 = 방패병, 원거리 = 궁수, 마법(소환) = 마법사, 엘리트 = 공성 거인, 나머지(잡몹·돌진·졸개) = 흑기사
 * - 드래곤은 바하무트만 뒷모습 렌더가 있어서, 바하무트가 메인이든 보조든 그 자리만 바꿈(뒷모습이라 돌리지 않음)
 * - 화면 높이: 기존 2D 적 그림은 칸(반지름 × 3.6)의 약 78%를 채움 → 같은 높이, 가로는 그림 비율대로
 * - 끄기: ?art3d=0 (기존 2D 그림 비교)
 */
import type Phaser from 'phaser';
import type { Enemy } from '../objects/Enemy';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;

export const ART3D_RULES = {
  /** 적: 기본 3/4 각도(관리자팀 요청), 'front'로 바꾸면 정면 */
  enemyView: 'q34' as 'q34' | 'front',
  /** 적 그림 화면 높이 = 반지름 × 3.6 × 이 값(기존 2D 그림이 채우는 비율) */
  enemyFill: 0.78,
  /** 드래곤 그림 화면 높이 = 기존 정사각 칸 × 이 값 */
  dragonFill: 0.85,
  /** 공성 거인: 기본 3/4, 'side'면 옆모습 */
  siegeView: 'q34' as 'q34' | 'side',
  /** 2팀 12/22 오류 수정(모든 단계가 같은 Tripo 기사로 보이던 것): 적은 단계 전용 그림(art-e-*)이 읽혔으면 그대로, Tripo는 전용 그림이 없을 때만(바하무트 뒷모습은 그대로) */
  ownArtFirst: true,
};

const NAMES = ['archer', 'knight', 'mage', 'shield'];
export const ART3D: Record<string, string> = Object.fromEntries([
  ...NAMES.flatMap((n) => [`${n}_front`, `${n}_q34`]),
  'siege_q34',
  'siege_side',
  'dragon_back',
  'dragon_back34',
].map((n) => [`ch2-3d-${n}`, `art/ch2/3d/${n}.webp`]));

export function art3dFromUrl(): boolean {
  return new URLSearchParams(location.search).get('art3d') !== '0';
}

const ENEMY_ART_SCALE = 3.6;

function enemyKey(e: Enemy): string | null {
  // 보스(중간 보스 포함)는 자기 그림 그대로: 등장 배너 초상(art-e-*)과 실제 모습이 같아야 함(외부 피드백 12/21: 우르반 배너는 파란 골렘인데 실제는 황금 공성 거인)
  if (e.def.rank === 'boss') return null;
  if (ART3D_RULES.ownArtFirst && e.skin?.texture.key === `art-${e.def.texture}`) return null;
  if (e.def.rank !== 'normal') return `ch2-3d-siege_${ART3D_RULES.siegeView}`;
  const b = e.def.behavior;
  const role = b === 'tank' ? 'shield' : b === 'ranged' ? 'archer' : b === 'summoner' ? 'mage' : 'knight';
  return `ch2-3d-${role}_${ART3D_RULES.enemyView}`;
}

export class Art3d {
  private done = new WeakSet<object>();

  constructor(private s: Any) {}

  /** 그리기 직전(postupdate): 새로 나온 적 그림 바꿔 끼우기 + 바하무트 뒷모습 유지 */
  post(dragons: { id: string; img: Phaser.GameObjects.Image | null | undefined; size: number }[]): void {
    const s = this.s;
    for (const e of s.enemies.getChildren() as Enemy[]) {
      if (!e.active || !e.skin || this.done.has(e)) continue;
      this.done.add(e);
      const key = enemyKey(e);
      if (!key || !s.textures.exists(key)) continue;
      const src = s.textures.get(key).getSourceImage() as { width: number; height: number };
      const h = e.def.radius * ENEMY_ART_SCALE * ART3D_RULES.enemyFill;
      e.skin.setTexture(key).setDisplaySize((h * src.width) / src.height, h);
      e.skin.setData('bs', e.skin.scaleX);
    }
    for (const d of dragons) {
      const img = d.img;
      if (!img?.active || d.id !== 'bahamut' || !s.textures.exists('ch2-3d-dragon_back')) continue;
      // 메인 그림은 GameScene이 매 프레임 크기를 다시 정해서(정사각 기준) 여기서도 매 프레임 맞춤
      if (img.texture.key !== 'ch2-3d-dragon_back') img.setTexture('ch2-3d-dragon_back');
      const src = img.texture.getSourceImage() as { width: number; height: number };
      const h = d.size * ART3D_RULES.dragonFill;
      img.setDisplaySize((h * src.width) / src.height, h).setRotation(0);
    }
  }
}
