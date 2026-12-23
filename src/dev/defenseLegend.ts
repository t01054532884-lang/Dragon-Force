/**
 * 챕터 2 전설 시작 모양(기획 docs/plan/챕터2_드래곤개성_고유강화.md 2-1절 ②, 계수는 v0.3 7-3절) [수치 임시].
 * 챕터 2에서만, 챕터 1 데이터(DRAGONS)는 그대로. LevelUps가 판 시작 값(base · baseTraits)에 덧붙인다.
 * - 아케인: 맞히면 2갈래 분열(각 30%) + 갈라질 때 작은 마법진
 * - 오로라: 빛살에 짧은 꼬리 + 6초마다 좁은 극광 띠(50%) — 띠는 아래 AuroraBands(새 코드)
 * - 보이드: 4번째 공격마다 1.6m 작은 중력 폭발(100%) + 구슬 둘레 일그러짐 고리
 * - 크로노: 멈춘 초침(8-4절 안 A, 12/24) — 4번째 공격마다 화살 3발이 드래곤 앞 1m에 0.6초 멈췄다가 한꺼번에(한 발 55%, 관통 2).
 *   (멈추는 자리는 그림에 안 묻히게 앞 2m) 예전 시계 표식(엘리트 · 보스 +4% × 3)은 뺌 — 표식은 고유 ② 초읽기에만 남음. 첫 조절 값 = hold.pierce(2 → 모자라면 3)
 * "첫 조절 값"(7-3절): 보이드 = 시작 폭발 계수, 아케인 = 시작 분열 계수 — 다시 잰 뒤 이 값부터 움직임
 * - 바하무트: 그대로
 * 시작 모양을 더한 만큼 화력이 올라서 계수를 낮게 잡음. 총 화력이 전설 범위를 넘으면 이 계수를 먼저 낮춘다.
 */
import Phaser from 'phaser';
import type { BasicLevel, DragonId } from '../data/dragons';
import { M } from '../data/stats';
import type { BasicAttack } from '../systems/BasicAttack';
import { pickArt } from './ch2NewArt';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;

export const LEGEND_START = {
  arcane: { split: { count: 2, coef: 0.3, homing: Math.PI * 1.5 } },
  aurora: { band: { every: 6000, coef: 0.5, height: 1.0 * M } },
  void: { explodeEvery: 4, explosion: { radius: 1.6 * M, coef: 1.0, color: 0x7c4dff } },
  /**
   * 크로노 멈춘 초침: every번째 공격 · shots발 · 한 발 coef(지금 기본 공격 계수가 더 크면 그 값) · 관통 pierce · 멈춤 ms · 드래곤 앞 dist.
   * dist는 기획 "약 1m"였는데 챕터 2 드래곤 그림(약 1.5m 폭)에 화살이 묻혀서 2m(12/24 2팀 캡처 확인) — 멈춘 동안은 판정 없음
   */
  chrono: { hold: { every: 4, shots: 3, coef: 0.55, pierce: 2, ms: 600, dist: 2 * M } },
};

/** 판 시작 값에 전설 시작 모양을 덧붙임(그 밖의 드래곤은 그대로) */
export function applyLegendStart(id: DragonId, base: BasicLevel, _traits?: Any): boolean {
  if (id === 'arcane') base.split = { ...LEGEND_START.arcane.split };
  else if (id === 'aurora') base.band = { ...LEGEND_START.aurora.band };
  else if (id === 'void') {
    base.explodeEvery = LEGEND_START.void.explodeEvery;
    base.explosion = { ...LEGEND_START.void.explosion };
  } else if (id === 'chrono') base.hold = { ...LEGEND_START.chrono.hold };
  else return false;
  return true;
}

/** 극광 띠 그림 */
export const BAND_ART = 'ch2-aurora-band';

/**
 * 오로라 극광 띠: band.every마다, 사거리 안 가장 앞선 적의 높이에 화면 폭 가로 띠.
 * 띠 안 적에게 한 번씩 band.coef(기본 공격 피해 규칙 — 옆 칸이면 그 칸 배율 그대로). 그림은 적보다 아래 층.
 */
export class AuroraBands {
  private t = new Map<BasicAttack, number>();
  /** 측정용 */
  readonly stat = { bands: 0, hits: 0 };

  constructor(private s: Phaser.Scene, private list: () => { id: DragonId; ba: BasicAttack }[], private view: () => { x: number; width: number }) {}

  update(delta: number): void {
    for (const { ba } of this.list()) {
      const b = ba as Any;
      const L = b.L as BasicLevel;
      if (!L?.band) continue;
      const left = (this.t.get(ba) ?? 1200) - delta;
      if (left > 0) {
        this.t.set(ba, left);
        continue;
      }
      // 공격 속도 카드 · 가속 효과가 띠 주기에도(기본 공격 주기와 같은 배율)
      if (this.fire(ba, L)) this.t.set(ba, L.band.every * (b.traits?.intervalMult ?? 1) * (typeof b.hasteMult === 'number' ? b.hasteMult : 1));
      else this.t.set(ba, 300); // 사거리 안에 적이 없으면 0.3초 뒤 다시
    }
  }

  private fire(ba: BasicAttack, L: BasicLevel): boolean {
    const b = ba as Any;
    const h = b.h;
    const band = L.band!;
    const { x, y } = h.player;
    const range = ba.spec.range;
    let best: Any = null;
    for (const e of h.enemies()) {
      if (!e.active || Phaser.Math.Distance.Between(x, y, e.x, e.y) > range + e.def.radius) continue;
      if (!best || e.y > best.y) best = e;
    }
    if (!best) return false;
    const by = best.y;
    const half = band.height / 2;
    this.stat.bands++;
    for (const e of h.enemies()) {
      if (!e.active || Math.abs(e.y - by) > half + e.def.radius) continue;
      this.stat.hits++;
      h.hit(e, { source: 'basic', coef: band.coef, levelMod: L.levelMod, tag: 'basic-aurora-band' });
    }
    this.draw(by, band.height);
    return true;
  }

  private draw(y: number, height: number): void {
    const s = this.s;
    const v = this.view();
    const cx = v.x + v.width / 2;
    const art = pickArt(s, 'fx-aurora-band', BAND_ART);
    if (s.textures.exists(art)) {
      const im = s.add.image(cx - 40, y, art).setDepth(3.95).setDisplaySize(v.width * 1.15, height * 3).setAlpha(0).setBlendMode(Phaser.BlendModes.ADD);
      s.tweens.add({ targets: im, alpha: 1, x: cx, duration: 140, ease: 'Quad.Out' });
      s.tweens.add({ targets: im, alpha: 0, x: cx + 30, delay: 260, duration: 420, ease: 'Quad.In', onComplete: () => im.destroy() });
    }
    // 띠 위로 반짝이는 빛 입자(가장자리)
    if (!s.textures.exists('fx-dot')) return;
    const cols = [0x8affc1, 0x7fd8ff, 0xd59bff];
    for (let i = 0; i < 10; i++) {
      const px = v.x + (i + 0.5) * (v.width / 10) + (Math.random() - 0.5) * 30;
      const py = y + (Math.random() - 0.5) * height;
      const p = s.add.image(px, py, 'fx-dot').setTint(cols[i % 3]).setBlendMode(Phaser.BlendModes.ADD).setDepth(3.96).setScale(0.9).setAlpha(0.9);
      s.tweens.add({ targets: p, y: py - 18, alpha: 0, scale: 0.4, duration: 520, delay: i * 18, onComplete: () => p.destroy() });
    }
  }

  destroy(): void {
    this.t.clear();
  }
}
