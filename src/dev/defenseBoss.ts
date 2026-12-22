/**
 * 챕터 2 보스 패턴 가볍게(외부 피드백 12/21 P1-7, 관리자팀: 출시 전 "예고 1개 + 소환 1개"면 됨).
 * 모든 보스(중간 보스 포함)에 같은 틀, 번갈아:
 * - 지면 강타 예고: 방어선 세 칸 중 한 칸에 금 간 땅 그림이 2초 동안 짙어짐 → 강타. 그 칸에 있는 드래곤은 공격 봉쇄 2.5초.
 *   자리를 바꾸면 피할 수 있음(자리 바꿀 이유). 강타 직후 보스 약점 노출 2.5초(받는 피해 ×1.5)
 * - 부하 소환: 보스 주변에 잡몹 무리
 * 조작하지 않아도 깰 수 있게: 봉쇄는 한 칸·짧게, 방어선 피해 없음. 값은 모두 [임시]
 */
import Phaser from 'phaser';
import type { Enemy } from '../objects/Enemy';
import { playSfx } from '../systems/Sfx';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;

export const BOSS_RULES = {
  /** 첫 패턴까지(등장 뒤 ms) */
  firstMs: 4000,
  /** 패턴 간격: 최종 보스 · 중간 보스 */
  everyMs: 8000,
  midEveryMs: 10000,
  warnMs: 2000,
  stunMs: 2500,
  weakMs: 2500,
  weakMult: 1.5,
  summon: 6,
  midSummon: 4,
};

export const BOSS_ART: Record<string, string> = {
  'ch2-fx-urban-crack-warn': 'art/ch2/boss/ch2-fx-urban-crack-warn.webp',
  'ch2-fx-urban-slam': 'art/ch2/boss/ch2-fx-urban-slam.webp',
  'ch2-fx-urban-weakpoint': 'art/ch2/boss/ch2-fx-urban-weakpoint.webp',
};

export interface BossHost {
  s: Phaser.Scene & Any;
  t: () => number;
  lineY: () => number;
  view: () => { x: number; width: number };
  /** 드래곤 i(0 메인, 1·2 보조)의 화면 x */
  dragonX: (i: number) => number;
  stop: (i: number, ms: number) => void;
  /** 보스 자리 근처에 잡몹 n마리 */
  summon: (x: number, y: number, n: number) => void;
}

interface Track {
  next: number;
  turn: number;
  weakUntil: number;
  mark?: Phaser.GameObjects.Image;
  /** 예고 중인 강타(게임 시간 t로 떨어짐 — 봇 headlessStep에서도 같게) */
  slam?: { at: number; x: number; y: number; segW: number; warn?: Phaser.GameObjects.Image; fill?: Phaser.GameObjects.Image };
}

export class DefenseBoss {
  private tr = new Map<Enemy, Track>();
  private live: Phaser.GameObjects.GameObject[] = [];
  readonly stat = { slams: 0, stunned: 0, summons: 0, weakHits: 0 };

  constructor(private h: BossHost) {}

  /** 매 프레임: 살아 있는 보스들(rank boss) */
  update(bosses: { e: Enemy; mid: boolean }[]): void {
    const t = this.h.t();
    // 쓰러지거나 물러난 보스: 예고·약점 표시 지움
    for (const [e, k] of this.tr) {
      if (e.active) continue;
      k.slam?.warn?.destroy();
      k.slam?.fill?.destroy();
      k.mark?.destroy();
      this.tr.delete(e);
    }
    for (const { e, mid } of bosses) {
      if (!e.active) continue;
      let k = this.tr.get(e);
      if (!k) this.tr.set(e, (k = { next: t + BOSS_RULES.firstMs, turn: 0, weakUntil: 0 }));
      if (k.mark) {
        if (t >= k.weakUntil) {
          k.mark.destroy();
          k.mark = undefined;
        } else k.mark.setPosition(e.x, e.y - e.def.radius * 0.2);
      }
      if (k.slam && t >= k.slam.at) this.land(e, k);
      if (t < k.next) continue;
      // 어려움: 보스 공격 간격 배율(patternSpeed)을 강타 · 소환에도. 쉬움은 1
      k.next = t + (mid ? BOSS_RULES.midEveryMs : BOSS_RULES.everyMs) / (e.patternSpeed || 1);
      if (k.turn++ % 2 === 0) this.slam(e, k);
      else this.summon(e, mid);
    }
  }

  /** 약점 노출 중이면 받는 피해 배율 */
  dmgMult(e: Enemy): number {
    const k = this.tr.get(e);
    if (!k || this.h.t() >= k.weakUntil) return 1;
    this.stat.weakHits++;
    return BOSS_RULES.weakMult;
  }

  private slam(e: Enemy, k: Track): void {
    const h = this.h;
    const s = h.s;
    const v = h.view();
    const segW = v.width / 3;
    const seg = Math.floor(Math.random() * 3);
    const x = v.x + segW * (seg + 0.5);
    const y = h.lineY() - 40;
    this.stat.slams++;
    s.banner('강타 주의!', '#ff8a65'); // 12/21 외부 피드백: 가운데 문구 짧게, 자리는 바닥 표시로
    playSfx(s, 'sfx-warn');
    k.slam = { at: h.t() + BOSS_RULES.warnMs, x, y, segW };
    if (!s.textures.exists('ch2-fx-urban-crack-warn')) return;
    const w = s.add.image(x, y, 'ch2-fx-urban-crack-warn').setDepth(6.5).setDisplaySize(segW * 0.95, segW * 0.5).setAlpha(0.4);
    k.slam.warn = w;
    this.live.push(w);
    s.tweens.add({ targets: w, alpha: { from: 0.4, to: 0.9 }, duration: 250, yoyo: true, repeat: Math.floor(BOSS_RULES.warnMs / 500) - 1 });
    // 떨어질 때까지 남은 시간: 같은 그림이 가운데에서 구역 끝까지 차오름(붉게)
    const fill = s.add.image(x, y, 'ch2-fx-urban-crack-warn').setDepth(6.6).setTint(0xff5a3c).setAlpha(0.75).setDisplaySize(segW * 0.95, segW * 0.5);
    const sx = fill.scaleX;
    const sy = fill.scaleY;
    fill.setScale(0.05 * sx, 0.05 * sy);
    k.slam.fill = fill;
    this.live.push(fill);
    s.tweens.add({ targets: fill, scaleX: sx, scaleY: sy, duration: BOSS_RULES.warnMs, ease: 'Linear' });
  }

  private land(e: Enemy, k: Track): void {
    const h = this.h;
    const s = h.s;
    const { x, y, segW, warn, fill } = k.slam!;
    k.slam = undefined;
    warn?.destroy();
    fill?.destroy();
    {
      // 그 칸에 있는 드래곤: 공격 봉쇄
      for (let i = 0; i < 3; i++) {
        if (Math.abs(h.dragonX(i) - x) < segW / 2) {
          h.stop(i, BOSS_RULES.stunMs);
          this.stat.stunned++;
        }
      }
      s.cameras.main.shake(160, 0.006);
      playSfx(s, 'sfx-explode');
      if (s.textures.exists('ch2-fx-urban-slam')) {
        const im = s.add.image(x, y, 'ch2-fx-urban-slam').setDepth(8.4).setDisplaySize(segW * 0.5, segW * 0.5);
        s.tweens.add({ targets: im, displayWidth: segW * 1.0, displayHeight: segW * 1.0, alpha: 0, duration: 380, ease: 'Quad.Out', onComplete: () => im.destroy() });
      }
      // 강타 직후 약점 노출
      k.weakUntil = h.t() + BOSS_RULES.weakMs;
      if (s.textures.exists('ch2-fx-urban-weakpoint') && !k.mark) {
        const m = s.add.image(e.x, e.y, 'ch2-fx-urban-weakpoint').setDepth(8.6).setDisplaySize(e.def.radius * 1.2, e.def.radius * 1.2);
        k.mark = m;
        s.tweens.add({ targets: m, scale: m.scale * 1.15, duration: 300, yoyo: true, repeat: -1 });
      }
    }
  }

  private summon(e: Enemy, mid: boolean): void {
    const s = this.h.s;
    this.stat.summons++;
    s.banner('부하 소환!', '#ffb74d');
    playSfx(s, 'sfx-warn');
    this.h.summon(e.x, e.y + e.def.radius, mid ? BOSS_RULES.midSummon : BOSS_RULES.summon);
  }

  destroy(): void {
    for (const o of this.live) o.destroy();
    for (const k of this.tr.values()) k.mark?.destroy();
    this.tr.clear();
  }
}
