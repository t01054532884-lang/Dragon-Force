/**
 * 챕터 2 옆자리 시너지(기획팀 12/21 세마리조작 1절) [임시].
 * - 자리 3칸, 이웃은 왼쪽–가운데·가운데–오른쪽. 가운데 드래곤은 시너지 최대 2개, 같은 이름은 한 번만(덱 포트리스 인접 규칙)
 * - 24종 → 계열 6개, 시너지 6개(공명·증기 폭발·전도·들불·지진대·룬 결속)
 * - 표시: 두 드래곤 사이 계열 색 빛줄기(ch2-syn-beam) + 시너지 배지(32px 이상) + 바뀌면 이름 0.8초
 * - 측정용: enabled 끔/켬, stat에 시너지별 발동 수
 */
import Phaser from 'phaser';
import type { Enemy } from '../objects/Enemy';
import type { BaseDragonId, DragonId } from '../data/dragons';
import { M } from '../data/stats';
import { text as ktext } from '../ui/kit';

export type Family = 'fire' | 'ice' | 'storm' | 'earth' | 'life' | 'mystic';
export type SynId = 'resonance' | 'steam' | 'conduct' | 'wildfire' | 'quake' | 'runebond';

const FAMILY0: Record<BaseDragonId, Family> = {
  red: 'fire', forge: 'fire', bahamut: 'fire',
  blue: 'ice', water: 'ice', crystal: 'ice',
  yellow: 'storm', wind: 'storm', howl: 'storm', aurora: 'storm',
  stone: 'earth', sand: 'earth', steel: 'earth', gears: 'earth',
  green: 'life', bloom: 'life', silva: 'life',
  white: 'mystic', black: 'mystic', arcane: 'mystic', mirror: 'mystic', chrono: 'mystic', void: 'mystic', crimson: 'mystic',
};
/** 신규 시제품 칸은 비슷한 드래곤 값을 임시로(출시 전 교체 — docs/plan/신규드래곤_임시그림_목록.md) */
export const FAMILY: Record<DragonId, Family> = { ...FAMILY0, nd2a: FAMILY0.forge, nd2b: FAMILY0.stone, nd2c: FAMILY0.silva };
export const FAMILY_COLOR: Record<Family, number> = { fire: 0xff4632, ice: 0x6ec8ff, storm: 0xffdc3c, earth: 0xb07a40, life: 0x5adc5a, mystic: 0xaa5aff };
export const SYN_NAME: Record<SynId, string> = { resonance: '공명', steam: '증기 폭발', conduct: '전도', wildfire: '들불', quake: '지진대', runebond: '룬 결속' };
const SYN_ICON: Record<SynId, string> = { resonance: 'ch2-syn-resonance', steam: 'ch2-syn-steam', conduct: 'ch2-syn-conduct', wildfire: 'ch2-syn-wildfire', quake: 'ch2-syn-quake', runebond: 'ch2-syn-runebond' };
export const SYN_ART: Record<string, string> = {
  ...Object.fromEntries(Object.values(SYN_ICON).map((k) => [k, `art/ch2/team/${k}.webp`])),
  'ch2-syn-beam': 'art/ch2/team/ch2-syn-beam.webp',
  'ch2-focus-mark': 'art/ch2/team/ch2-focus-mark.webp',
  'ch2-focus-arrow': 'art/ch2/team/ch2-focus-arrow.webp',
  // 고른 드래곤 발밑 고리(12/24 관리자팀: 단색 칠한 도형 → 그림. fx-reverse-ring 명암을 얼음빛으로 다시 칠함)
  'ch2-sel-ring': 'art/ch2/team/ch2-sel-ring.webp',
  'ch2-hint-finger': 'art/ch2/team/ch2-hint-finger.webp',
};

export const SYN_RULES = {
  resonanceHaste: 0.08,
  steam: { r: 1 * M, coef: 0.2, perEnemyMs: 1000 },
  conduct: { r: 2.5 * M, coef: 0.3 },
  wildfire: { r: 1.2 * M, burnCoef: 0.3, ms: 2000 },
  quake: { knock: 0.3, strikeStopMs: 200, knockPx: 5 },
  /** 기획 7절 [임시]: ultButton이 꺼져 있어 게이지 효과는 0(다시 켜면 0.1 검토) */
  runebondUlt: 0,
  /** 기획 7절 [임시]: 룬 결속은 자리와 상관없이 두 드래곤 모두 3타 피해 +10% */
  runebondStrike: 0.1,
  badgePx: 36,
  nameMs: 800,
};

/** 이웃 두 계열 → 시너지(없으면 null) */
export function pairSyn(a: Family, b: Family): SynId | null {
  if (a === b) return 'resonance';
  const has = (x: Family, y: Family) => (a === x && b === y) || (a === y && b === x);
  if (has('fire', 'ice')) return 'steam';
  if (has('storm', 'ice')) return 'conduct';
  if (has('fire', 'life')) return 'wildfire';
  if (has('earth', 'storm')) return 'quake';
  if (a === 'mystic' || b === 'mystic') return 'runebond';
  return null;
}

export interface SynDragon {
  id: DragonId;
  x(): number;
  y(): number;
}

export class DefenseSynergy {
  enabled = true;
  /** 드래곤 순서(0 메인, 1·2 보조) → 받은 시너지 */
  readonly by: Set<SynId>[] = [new Set(), new Set(), new Set()];
  private pairs: { l: number; r: number; syn: SynId }[] = [];
  private vis: { beam?: Phaser.GameObjects.Image; badge?: Phaser.GameObjects.Image }[] = [];
  private steamAt = new WeakMap<Enemy, number>();
  readonly stat: Record<string, number> = { steam: 0, conduct: 0, wildfire: 0, quake: 0, swaps: 0 };

  constructor(
    private s: Phaser.Scene & { enemies: Phaser.GameObjects.Group; hitEnemy: (e: Enemy, spec: object) => boolean; time: Phaser.Time.Clock },
    private ds: SynDragon[],
  ) {}

  static preload(scene: Phaser.Scene, extra: string[]): void {
    for (const [k, f] of Object.entries(SYN_ART)) {
      if (scene.textures.exists(k)) continue;
      scene.load.image(k, f);
      extra.push(k);
    }
  }

  /** seg[i] = 드래곤 i의 칸(0 왼쪽 1 가운데 2 오른쪽). 바뀐 시너지 이름을 띄움 */
  recompute(seg: number[], announce = true): void {
    const at = [0, 1, 2].map((slot) => seg.indexOf(slot));
    const before = this.pairs.map((p) => `${p.l}-${p.r}-${p.syn}`).join('|');
    for (const b of this.by) b.clear();
    this.pairs = [];
    if (this.enabled) {
      for (const [a, b] of [[at[0], at[1]], [at[1], at[2]]]) {
        if (a < 0 || b < 0) continue;
        const syn = pairSyn(FAMILY[this.ds[a].id], FAMILY[this.ds[b].id]);
        if (!syn) continue;
        this.pairs.push({ l: a, r: b, syn });
        this.by[a].add(syn);
        this.by[b].add(syn);
      }
    }
    this.drawPairs();
    const after = this.pairs.map((p) => `${p.l}-${p.r}-${p.syn}`).join('|');
    if (announce && after !== before) for (const p of this.pairs) this.say(p);
  }

  private drawPairs(): void {
    for (const v of this.vis) {
      v.beam?.destroy();
      v.badge?.destroy();
    }
    this.vis = this.pairs.map((p) => {
      const col = FAMILY_COLOR[FAMILY[this.ds[p.l].id]];
      const beam = this.s.textures.exists('ch2-syn-beam') ? this.s.add.image(0, 0, 'ch2-syn-beam').setTint(col).setBlendMode(Phaser.BlendModes.ADD).setAlpha(0.7).setDepth(11.4) : undefined;
      const badge = this.s.textures.exists(SYN_ICON[p.syn]) ? this.s.add.image(0, 0, SYN_ICON[p.syn]).setDisplaySize(SYN_RULES.badgePx, SYN_RULES.badgePx).setDepth(11.7) : undefined;
      return { beam, badge };
    });
    this.update();
  }

  private say(p: { l: number; r: number; syn: SynId }): void {
    const x = (this.ds[p.l].x() + this.ds[p.r].x()) / 2;
    const y = Math.min(this.ds[p.l].y(), this.ds[p.r].y()) - 70;
    const t = ktext(this.s, x, y, SYN_NAME[p.syn], 26, 0xffffff, true, true).setOrigin(0.5).setDepth(12);
    this.s.tweens.add({ targets: t, y: y - 30, alpha: { from: 1, to: 0 }, delay: SYN_RULES.nameMs * 0.6, duration: SYN_RULES.nameMs * 0.6, onComplete: () => t.destroy() });
  }

  update(): void {
    this.pairs.forEach((p, i) => {
      const v = this.vis[i];
      if (!v) return;
      const ax = this.ds[p.l].x();
      const bx = this.ds[p.r].x();
      const y = (this.ds[p.l].y() + this.ds[p.r].y()) / 2 + 8;
      v.beam?.setPosition((ax + bx) / 2, y).setDisplaySize(Math.max(20, Math.abs(bx - ax) - 60), 22).setAlpha(0.55 + 0.2 * Math.sin(this.s.time.now / 200));
      v.badge?.setPosition((ax + bx) / 2, y);
    });
  }

  has(i: number, syn: SynId): boolean {
    return this.enabled && !!this.by[i]?.has(syn);
  }

  /** 공격 간격 배율(공명 = 공속 +8%) */
  haste(i: number): number {
    return this.has(i, 'resonance') ? 1 / (1 + SYN_RULES.resonanceHaste) : 1;
  }

  /** 필살기 주기 배율(룬 결속 게이지, 지금은 runebondUlt 0) */
  ultCd(i: number): number {
    return this.has(i, 'runebond') ? 1 / (1 + SYN_RULES.runebondUlt) : 1;
  }

  /** 3타 피해 배율(룬 결속, 자리 무관) */
  runeStrike(i: number): number {
    return this.has(i, 'runebond') ? 1 + SYN_RULES.runebondStrike : 1;
  }

  private near(x: number, y: number, r: number, skip?: Enemy): Enemy[] {
    return (this.s.enemies.getChildren() as Enemy[]).filter((e) => e.active && e !== skip && Math.hypot(e.x - x, e.y - y) <= r + e.def.radius);
  }

  private beamFx(x1: number, y1: number, x2: number, y2: number, tint: number): void {
    if (!this.s.textures.exists('ch2-syn-beam')) return;
    const b = this.s.add.image((x1 + x2) / 2, (y1 + y2) / 2, 'ch2-syn-beam').setTint(tint).setBlendMode(Phaser.BlendModes.ADD).setDepth(8.9)
      .setDisplaySize(Math.hypot(x2 - x1, y2 - y1), 18).setRotation(Math.atan2(y2 - y1, x2 - x1));
    this.s.tweens.add({ targets: b, alpha: 0, duration: 220, onComplete: () => b.destroy() });
  }

  private puff(x: number, y: number, key: string, tint: number, px: number): void {
    if (!this.s.textures.exists(key)) return;
    const p = this.s.add.image(x, y, key).setTint(tint).setDepth(8.7).setAlpha(0.9).setDisplaySize(px * 0.4, px * 0.4);
    this.s.tweens.add({ targets: p, displayWidth: px, displayHeight: px, alpha: 0, duration: 360, ease: 'Cubic.Out', onComplete: () => p.destroy() });
  }

  /** 적중(지속 피해·시너지 자체 피해 제외): i = 때린 드래곤 */
  onHit(i: number, e: Enemy, amount: number, tag: string, colors: readonly number[] | undefined): void {
    // 시너지 피해는 계기가 된 드래곤 몫으로 기록(결과 피해 비중, 기획팀 12/21 13절 3안): 메인은 태그 그대로, 보조는 sub n:
    const who = i > 0 ? `sub${i - 1}:` : '';
    if (!this.enabled || i < 0 || !e.active && amount <= 0) return;
    const fam = FAMILY[this.ds[i].id];
    // 증기 폭발: 둔화된 적이 화염 피해를 받으면(적마다 1초 1번)
    if (fam === 'fire' && this.has(i, 'steam') && e.slowed) {
      const now = this.s.time.now;
      if (now - (this.steamAt.get(e) ?? -1e9) >= SYN_RULES.steam.perEnemyMs) {
        this.steamAt.set(e, now);
        this.stat.steam++;
        const x = e.x;
        const y = e.y;
        for (const t of this.near(x, y, SYN_RULES.steam.r)) this.s.hitEnemy(t, { source: 'active', coef: 0, flat: amount * SYN_RULES.steam.coef, tag: who + 'syn:steam', colors: [0xffffff, 0xddf6ff] });
        this.puff(x, y, 'fx-poison-cloud', 0xffffff, SYN_RULES.steam.r * 2.4);
      }
    }
    // 전도: 둔화된 적에게 맞힌 공격이 가까운 적 1마리에(30%)
    if (this.has(i, 'conduct') && e.slowed) {
      let best: Enemy | null = null;
      let bd = Infinity;
      for (const t of this.near(e.x, e.y, SYN_RULES.conduct.r, e)) {
        const d = Math.hypot(t.x - e.x, t.y - e.y);
        if (d < bd) {
          bd = d;
          best = t;
        }
      }
      if (best) {
        this.stat.conduct++;
        this.beamFx(e.x, e.y, best.x, best.y, 0xffdc3c);
        this.s.hitEnemy(best, { source: 'active', coef: 0, flat: amount * SYN_RULES.conduct.coef, tag: who + 'syn:conduct', colors: [0xffdc3c, 0x6ec8ff] });
      }
    }
    // 지진대: 넉백 +30%, 3타에 0.2초 멈춤
    if (this.has(i, 'quake') && e.active) {
      if (e.def.rank === 'normal') e.y -= SYN_RULES.quake.knockPx * SYN_RULES.quake.knock * 2;
      if (tag.endsWith('strike')) {
        e.freeze(SYN_RULES.quake.strikeStopMs);
        this.stat.quake++;
        this.puff(e.x, e.y + e.def.radius * 0.6, 'fx-rock-wave', 0xd9b27a, 90);
      }
    }
    void colors;
  }

  /** 처치: i = 마지막에 때린 드래곤. 들불 = 중독·화상 적 처치 시 주변 1.2m 화상 2초 */
  onKill(i: number, e: Enemy): void {
    if (!this.enabled || i < 0 || !this.has(i, 'wildfire')) return;
    const st = e as Enemy & { burning?: boolean; poisoned?: boolean };
    if (!st.burning && !st.poisoned) return;
    this.stat.wildfire++;
    for (const t of this.near(e.x, e.y, SYN_RULES.wildfire.r, e)) t.burn(SYN_RULES.wildfire.burnCoef, SYN_RULES.wildfire.ms, 1);
    for (let k = 0; k < 4; k++) this.puff(e.x + (Math.random() - 0.5) * 50, e.y + (Math.random() - 0.5) * 30, 'shot-thorn', 0xff7a2a, 40);
    this.puff(e.x, e.y, 'fx-fire-ground', 0xffffff, SYN_RULES.wildfire.r * 2);
  }

  summary(): { pairs: string[]; stat: Record<string, number>; enabled: boolean } {
    return { pairs: this.pairs.map((p) => `${this.ds[p.l].id}+${this.ds[p.r].id}:${p.syn}`), stat: { ...this.stat }, enabled: this.enabled };
  }

  destroy(): void {
    for (const v of this.vis) {
      v.beam?.destroy();
      v.badge?.destroy();
    }
    this.vis = [];
  }
}
