/**
 * 챕터 2 디펜스 시험 맵 — 2.5D 1단계 깊이감(요청서 3-5, 관리자팀 12/18: 챕터 2는 2.5D 확정, 기본 켬).
 * 끄기: ?flat=1 또는 ?depth=0 (평평한 2D 비교용).
 * - 원근 크기: 화면 위 끝 minScale → 방어선 1.0 (몬스터 그림·투사체·폭발)
 * - 화면상 속도 = 실제 속도 × 크기 배율(몬스터)
 * - 바닥 그림자: 2팀 ch2-shadow.webp(블러 처리된 타원 그림), 원근 배율 같이 곱함
 * - 깊이 정렬: 아래쪽(y 큰 것)이 앞
 * - 투사체 높이: 드래곤 기본 공격 탄·적 탄에 살짝 포물선(그림만 띄움, 판정 위치는 그대로)
 * - 배경: 2팀 ch2-bg(비스듬한 들판) + 방어선 성벽 ch2-wall(손상 단계 3장, 위기 빛)
 */
import type Phaser from 'phaser';
import type { Enemy } from '../objects/Enemy';
import { drawCh2BattleBg } from '../ui/ch2StageBg';
import { drawFortDeco, fortDecoArt } from '../ui/fortDeco';
import { Progress } from '../systems/Progress';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;

/** 정한 값(관리자팀: 보기 좋은 값으로 → dev.json·커밋에 남김) */
export const DEPTH_RULES = {
  /** 드래곤 최소 깊이(스킬 그림 위, UI 아래) */
  dragonFront: 11.6,
  /** 화면 위 끝 크기(요청서 0.6, 관리자팀 0.7 사이에서 0.65) */
  minScale: 0.65,
  /** 그림자: 폭 = 반지름 × 2.4 × 배율, 높이 = 폭 × 0.28, 투명도 */
  shadowW: 2.4,
  shadowH: 0.28,
  shadowAlpha: 0.5,
  /** 그림자를 발밑으로 내리는 정도(반지름 배) */
  shadowDrop: 0.75,
  /** 깊이 정렬 범위: 5(화면 위) ~ 6(화면 아래) — 기존 탄(9)·UI보다 아래 */
  sortBase: 5,
  /** 깊이 정렬 칸 수(화면 높이를 이 수로 나눔 — 약 20px마다 한 칸) */
  sortBands: 64,
  /** 탄 포물선 최고 높이(px, 방어선 기준 — 위로 갈수록 원근 배율만큼 작게) */
  arcPx: 26,
};

export const DEPTH_ART: Record<string, string> = {
  'ch2-bg': 'art/ch2/ch2-bg.jpg',
  'ch2-shadow': 'art/ch2/ch2-shadow.webp',
  'ch2-wall': 'art/ch2/ch2-wall.webp',
  'ch2-wall-dmg1': 'art/ch2/ch2-wall-dmg1.webp',
  'ch2-wall-dmg2': 'art/ch2/ch2-wall-dmg2.webp',
  'ch2-wall-dmg3': 'art/ch2/ch2-wall-dmg3.webp',
  'ch2-wall-danger': 'art/ch2/ch2-wall-danger.webp',
  'ch2-wall-debris': 'art/ch2/ch2-wall-debris.webp',
  // 신화 강림 패스 요새 꾸미기(2팀 12/24): 이 빌드에서 켠 것만(C2_DECO_READY) — 꺼져 있으면 아무것도 안 더함
  ...fortDecoArt(),
};

export function depthFromUrl(): boolean {
  const q = new URLSearchParams(location.search);
  return !(q.get('flat') === '1' || q.get('depth') === '0');
}

interface Lift {
  base: number;
  sx: number;
  sy: number;
  total: number;
  off: number;
}

export class Depth {
  private shadows = new Map<Phaser.GameObjects.GameObject, Phaser.GameObjects.Image>();
  private lifts = new Map<Phaser.GameObjects.Image, Lift>();
  private seen = new Set<Phaser.GameObjects.GameObject>();
  private wall?: Phaser.GameObjects.Image;
  private danger?: Phaser.GameObjects.Image;
  private wallKey = '';

  constructor(private s: Any, private top: number, private lineY: number, private laneY: number) {}

  /** y에 따른 원근 배율 */
  k(y: number): number {
    const t = Math.min(1, Math.max(0, (y - this.top) / (this.lineY - this.top)));
    return DEPTH_RULES.minScale + (1 - DEPTH_RULES.minScale) * t;
  }

  private sort(y: number): number {
    const H = this.s.scale.height as number;
    // 대량 몬스터 성능(시험 A~F): 깊이를 sortBands 칸으로 끊어서, 칸이 바뀔 때만 다시 정렬되게(매 프레임 전체 정렬 방지)
    const t = Math.min(1, Math.max(0, (y - this.top) / H));
    return DEPTH_RULES.sortBase + Math.round(t * DEPTH_RULES.sortBands) / DEPTH_RULES.sortBands;
  }

  /** 배경·성벽(장면 만들 때 한 번) */
  setup(viewX: number, stage?: number): void {
    const s = this.s;
    const H = s.scale.height;
    // 2팀 12/22(제작자 확정): 2-n 단계 그림(lobby-bg-(20+n))을 바닥으로 — 없으면 기존 ch2-bg
    if (!drawCh2BattleBg(s, stage, H) && s.textures.exists('ch2-bg')) s.add.image(360, H / 2, 'ch2-bg').setScrollFactor(0).setDisplaySize(720, H).setDepth(0.5);
    if (s.textures.exists('ch2-wall')) {
      // 성벽 그림: 드래곤 받침 중심이 그림 위에서 약 72px → 드래곤 줄(laneY)에 맞춤
      this.wall = s.add.image(viewX + 360, this.laneY - 72, 'ch2-wall').setOrigin(0.5, 0).setDepth(4.6);
      this.wallKey = 'ch2-wall';
      drawFortDeco(s, Progress.load(), viewX + 360, this.laneY - 72, 4.6); // 패스 요새 꾸미기(가졌고 켰을 때만, 2팀 12/24)
      if (s.textures.exists('ch2-wall-danger')) {
        this.danger = s.add.image(viewX + 360, this.laneY - 72, 'ch2-wall-danger').setOrigin(0.5, 0).setDepth(4.7).setVisible(false);
        s.tweens.add({ targets: this.danger, alpha: { from: 0.4, to: 1 }, duration: 520, yoyo: true, repeat: -1 });
      }
    }
  }

  get hasWall(): boolean {
    return !!this.wall;
  }

  /** 방어선 HP 비율 → 성벽 손상 그림(75·50·25%), 25% 아래 위기 빛 */
  wallState(r: number): void {
    if (!this.wall) return;
    const key = r > 0.75 ? 'ch2-wall' : r > 0.5 ? 'ch2-wall-dmg1' : r > 0.25 ? 'ch2-wall-dmg2' : 'ch2-wall-dmg3';
    if (key !== this.wallKey && this.s.textures.exists(key)) {
      this.wall.setTexture(key);
      this.wallKey = key;
    }
    this.danger?.setVisible(r <= 0.25);
  }

  /** 성벽 맞은 자리 파편 */
  debris(x: number, y: number): void {
    const s = this.s;
    if (!s.textures.exists('ch2-wall-debris')) return;
    // 12/22 새 어두운 석재 성벽: 밝은 사암색 파편 그림을 청회색으로 물들임(그림은 그대로)
    const im = s.add.image(x, y, 'ch2-wall-debris').setDepth(6.5).setDisplaySize(40, 40).setRotation(Math.random() * 6).setTint(0xa6b0c4);
    s.tweens.add({ targets: im, displayWidth: 110, displayHeight: 110, alpha: 0, duration: 420, ease: 'Cubic.Out', onComplete: () => im.destroy() });
  }

  // ───────── 탄 높이: 그리기 직전에 띄우고(postupdate) 다음 프레임 계산 전에 되돌림(preupdate) ─────────
  pre(): void {
    for (const [img, l] of this.lifts) {
      if (!img.active) {
        this.lifts.delete(img);
        continue;
      }
      img.y += l.off;
      img.setScale(l.base);
      l.off = 0;
    }
  }

  private lift(img: Phaser.GameObjects.Image, tx?: number, ty?: number): void {
    if (!img.active || !img.visible) return;
    let l = this.lifts.get(img);
    if (!l) {
      const total = tx != null && ty != null ? Math.max(120, Math.hypot(tx - img.x, ty - img.y)) : 320;
      l = { base: img.scaleX, sx: img.x, sy: img.y, total, off: 0 };
      this.lifts.set(img, l);
    }
    const k = this.k(img.y);
    const t = Math.min(1, Math.hypot(img.x - l.sx, img.y - l.sy) / l.total);
    l.off = DEPTH_RULES.arcPx * k * Math.sin(Math.PI * t);
    img.y -= l.off;
    img.setScale(l.base * k);
  }

  /** 전투 개선 P0-3: 등급별 그림 크기 배율(디펜스가 넣음) */
  rankScale: Record<string, number> = {};

  // ───────── 그리기 직전 ─────────
  post(dragons: Phaser.GameObjects.Image[], basics: Any[]): void {
    const s = this.s;
    this.seen.clear();
    for (const e of s.enemies.getChildren() as Enemy[]) {
      if (!e.active) continue;
      const k = this.k(e.y);
      e.viewScale = k * (this.rankScale[e.def.rank] ?? 1) * ((e as unknown as { sizeMult?: number }).sizeMult ?? 1);
      const top = (e.skin ?? e) as Phaser.GameObjects.Image;
      const dz = this.sort(e.y);
      if (top.depth !== dz) top.setDepth(dz);
      this.shadow(e, e.x, e.y, e.def.radius, k * (this.rankScale[e.def.rank] ?? 1));
    }
    for (const d of dragons) if (d?.active) {
      // 관리자팀 12/21: 보호막·얼음 등 스킬 그림(깊이 8~11)이 드래곤을 가리지 않게, 드래곤은 늘 그 위(UI 아래)
      const dz = Math.max(this.sort(d.y) + 0.001, DEPTH_RULES.dragonFront);
      if (d.depth !== dz) d.setDepth(dz);
      this.shadow(d, d.x, d.y, 34, this.k(d.y));
    }
    // 안 보이는 것의 그림자 정리
    for (const [o, sh] of this.shadows) {
      if (!this.seen.has(o)) {
        sh.destroy();
        this.shadows.delete(o);
      }
    }
    for (const b of basics) for (const bu of (b?.bullets ?? []) as Any[]) this.lift(bu.img, bu.target?.x, bu.target?.y);
    for (const sh of (s.enemyShots ?? []) as Any[]) this.lift(sh.img);
  }

  private shadow(o: Phaser.GameObjects.GameObject, x: number, y: number, r: number, k: number): void {
    const s = this.s;
    this.seen.add(o);
    let sh = this.shadows.get(o);
    if (!sh) {
      if (!s.textures.exists('ch2-shadow')) return;
      sh = s.add.image(x, y, 'ch2-shadow').setDepth(4.9).setAlpha(DEPTH_RULES.shadowAlpha) as Phaser.GameObjects.Image;
      this.shadows.set(o, sh);
    }
    const w = r * DEPTH_RULES.shadowW * k;
    sh.setPosition(x, y + r * DEPTH_RULES.shadowDrop * k).setDisplaySize(w, w * DEPTH_RULES.shadowH);
  }

  destroy(): void {
    for (const sh of this.shadows.values()) sh.destroy();
    this.shadows.clear();
    this.lifts.clear();
  }
}
