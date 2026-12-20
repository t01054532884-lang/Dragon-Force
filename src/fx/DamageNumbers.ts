import Phaser from 'phaser';
import { BattleFx } from './BattleFx';
import { shownValue } from '../data/shown';
import { HIT_FEEL } from './hitFeel';
import { getLang } from '../i18n';

/**
 * 1.0.10 제작자: 맞힐 때마다 데미지 숫자, 치명타는 색·크기 다르게.
 *
 * 성능(31~35 FPS 22.5 이하로 더 떨어지지 않게):
 * - Text(글자마다 캔버스를 다시 그려 GPU에 올림) 대신 BitmapText. 숫자 글꼴 그림은 판 처음 한 번만 캔버스로 만든다.
 * - 글자 묶음은 풀에서 다시 씀(만들고 지우기 없음), 트윈 없이 update 루프 하나로 움직임.
 * - 일반 숫자는 한 프레임에 PER_FRAME개, 동시에 MAX_LIVE개까지만(넘으면 버림). 치명타는 늘 뜨고, 꽉 차면 가장 오래된 일반 숫자를 재활용.
 * - 전투가 무거워 BattleFx 품질이 내려가면(perfWatch) 일반 숫자는 절반만 · 치명타는 그대로.
 * - 지속 피해(화상 등 dot)는 숫자 없음(틱이 너무 잦음).
 */
const FONT = 'dmg-digits';
// 줄임 표기 글자(만·억은 화면 문장 검사에 안 걸리게 코드값으로)
const CHARS = '0123456789★.\uB9CC\uC5B5萬億KM';
const CW = 30;
const CH = 40;

/** 큰 수 줄임 표기(챕터 2 디펜스, 기획 v0.4 13절 f): 한국어 1.2만·3.4억, 번체 1.2萬, 그 밖 12.3K·1.2M */
export function abbrevNum(n: number, lang: string = getLang()): string {
  const fix = (v: number) => (v >= 100 ? String(Math.round(v)) : v.toFixed(1).replace(/\.0$/, ''));
  if (lang === 'ko' || lang === 'zh-TW') {
    if (n >= 1e8) return `${fix(n / 1e8)}${lang === 'ko' ? '억' : '億'}`;
    if (n >= 1e4) return `${fix(n / 1e4)}${lang === 'ko' ? '만' : '萬'}`;
    return String(n);
  }
  if (n >= 1e6) return `${fix(n / 1e6)}M`;
  if (n >= 1e4) return `${fix(n / 1e3)}K`;
  return String(n);
}

export class DamageNumbers {
  /** 챕터 2 디펜스가 켬: 1만 이상 줄임 표기 */
  static abbrev = false;
  /** 챕터 2 디펜스가 켬: 큰 수(burstAt 이상) 뒤에 터짐 그림, 동시에 maxBursts장 */
  static burstKey: string | null = null;
  static burstAt = 10000;
  static maxBursts = 4;
  private bursts: { im: Phaser.GameObjects.Image; age: number }[] = [];
  static readonly MAX_LIVE = HIT_FEEL.maxNumbers; // 타격감 P0: 한 화면 최대 30개(32 → 30)
  static readonly PER_FRAME = 5;
  private pool: Phaser.GameObjects.BitmapText[] = [];
  private live: { t: Phaser.GameObjects.BitmapText; age: number; life: number; y0: number; rise: number; crit: boolean; base: number; key?: object; sum?: number }[] = [];
  /** 챕터 2 디펜스가 켬(관리자팀 조사 12/21): 같은 적 일반 숫자를 mergeMs 안에 하나로 합산, 동시 표시 liveCap개 */
  static mergeMs = 0;
  static liveCap = 0;
  private get cap(): number {
    return DamageNumbers.liveCap || DamageNumbers.MAX_LIVE;
  }
  private spawned = 0;
  private skip = 0;

  constructor(private scene: Phaser.Scene) {
    DamageNumbers.ensureFont(scene);
  }

  /** 숫자 글꼴(흰 글자 + 검은 테두리, 색은 tint로)을 한 번만 만든다 */
  static ensureFont(scene: Phaser.Scene): void {
    if (scene.cache.bitmapFont.exists(FONT)) return;
    const adv: number[] = [];
    {
      const tex = scene.textures.exists(FONT) ? (scene.textures.get(FONT) as Phaser.Textures.CanvasTexture) : scene.textures.createCanvas(FONT, CW * CHARS.length, CH);
      if (!tex) return;
      tex.clear();
      const c = tex.getContext();
      c.font = `bold ${CH - 8}px sans-serif`;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.lineJoin = 'round';
      c.lineWidth = 6;
      c.strokeStyle = '#000';
      c.fillStyle = '#fff';
      [...CHARS].forEach((ch, i) => {
        const x = i * CW + CW / 2;
        c.strokeText(ch, x, CH / 2 + 1);
        c.fillText(ch, x, CH / 2 + 1);
        adv.push(Math.min(CW, Math.ceil(c.measureText(ch).width) + 3)); // 고정폭 칸 대신 글자 너비만큼(숫자 사이가 벌어져 보이지 않게)
      });
      tex.refresh();
    }
    const entry = Phaser.GameObjects.RetroFont.Parse(scene, { image: FONT, width: CW, height: CH, chars: CHARS, charsPerRow: CHARS.length, 'spacing.x': 0, 'spacing.y': 0, 'offset.x': 0, 'offset.y': 0, lineSpacing: 0 });
    const ent = entry as unknown as { data: { chars: Record<number, { xAdvance: number; xOffset: number }> } } | undefined; // 타입 정의와 달리 실제로는 { data, texture, frame }
    if (!ent) return;
    [...CHARS].forEach((ch, i) => {
      const g = ent.data.chars[ch.charCodeAt(0)];
      if (!g || !adv[i]) return;
      g.xAdvance = adv[i];
      g.xOffset = -Math.round((CW - adv[i]) / 2); // 칸 가운데 그린 글자를 앞으로 당김
    });
    scene.cache.bitmapFont.add(FONT, ent); // Parse가 { data, texture, frame } 묶음을 돌려줌
  }

  /** key(맞은 적)마다 일반 숫자는 NORMAL_GAP ms에 한 번(번개·연쇄처럼 한꺼번에 여러 번 맞는 공격이 숫자 더미가 되지 않게) */
  static readonly NORMAL_GAP = 120;
  private lastAt = new WeakMap<object, number>();
  private clock = 0;

  add(x: number, y: number, amount: number, crit: boolean, key?: object, tint?: number): void {
    if (!crit && key && DamageNumbers.mergeMs > 0) {
      // 합산: 같은 적의 살아 있는 일반 숫자가 mergeMs 안이면 거기에 더하고 살짝 튐
      const l = this.live.find((o) => o.key === key && !o.crit && o.age < DamageNumbers.mergeMs);
      if (l) {
        l.sum = (l.sum ?? 0) + amount;
        const n = Math.max(1, shownValue(l.sum));
        l.t.setText(DamageNumbers.abbrev ? abbrevNum(n) : `${n}`).setScale(l.base * 1.25);
        return;
      }
    }
    if (!crit) {
      if (this.spawned >= DamageNumbers.PER_FRAME || this.live.length >= this.cap) return;
      if (key && DamageNumbers.mergeMs <= 0) {
        const last = this.lastAt.get(key);
        if (last !== undefined && this.clock - last < DamageNumbers.NORMAL_GAP) return;
        this.lastAt.set(key, this.clock);
      }
      if (BattleFx.quality < 1 && ++this.skip % 2) return;
    } else if (this.live.length >= this.cap) {
      const i = this.live.findIndex((l) => !l.crit);
      if (i < 0) return;
      this.release(this.live.splice(i, 1)[0].t);
    }
    this.spawned++;
    const n = Math.max(1, shownValue(amount)); // 1.1.3 표기 ×10(공격력과 같은 단위)
    const t = this.pool.pop() ?? this.scene.add.bitmapText(0, 0, FONT, '').setOrigin(0.5).setDepth(50);
    const s = DamageNumbers.abbrev ? abbrevNum(n) : `${n}`;
    t.setText(crit ? `★${s}` : s);
    const bk = DamageNumbers.burstKey;
    if (bk && n >= DamageNumbers.burstAt && this.bursts.length < DamageNumbers.maxBursts && this.scene.textures.exists(bk)) {
      const im = this.scene.add.image(x, y - 18, bk).setDepth(49).setDisplaySize(110, 110).setBlendMode(Phaser.BlendModes.ADD);
      this.bursts.push({ im, age: 0 });
    }
    const base = crit ? 0.8 * HIT_FEEL.critScale : 0.8; // 타격감 P0: 치명타만 1.4배(1.2 → 1.12)
    const jx = (Math.random() - 0.5) * 22;
    t.setPosition(x + jx, y - 18).setTint(tint ?? (crit ? 0xffb02e : 0xffffff)).setScale(crit ? base * 1.5 : base).setAlpha(1).setVisible(true).setActive(true);
    t.setDepth(crit ? 51 : 50);
    this.live.push({ t, age: 0, life: crit ? 720 : 520, y0: y - 18, rise: crit ? 40 : 28, crit, base, key, sum: amount });
  }

  update(dt: number): void {
    this.spawned = 0;
    this.clock += dt;
    for (let i = this.bursts.length - 1; i >= 0; i--) {
      const b = this.bursts[i];
      b.age += dt;
      const k = b.age / 360;
      if (k >= 1) {
        b.im.destroy();
        this.bursts.splice(i, 1);
        continue;
      }
      b.im.setScale((b.im.getData('s0') ?? (b.im.setData('s0', b.im.scaleX), b.im.scaleX)) * (0.7 + 0.6 * k)).setAlpha(1 - k);
    }
    for (let i = this.live.length - 1; i >= 0; i--) {
      const l = this.live[i];
      l.age += dt;
      const k = l.age / l.life;
      if (k >= 1) {
        this.release(l.t);
        this.live[i] = this.live[this.live.length - 1];
        this.live.pop();
        continue;
      }
      const e = 1 - (1 - k) * (1 - k); // Quad.Out
      l.t.y = l.y0 - l.rise * e;
      l.t.alpha = k < 0.55 ? 1 : 1 - (k - 0.55) / 0.45;
      if (l.crit) l.t.setScale(l.base * (l.age < 120 ? 1.5 - 0.5 * (l.age / 120) : 1)); // 치명타: 크게 튀어나왔다 줄어듦
    }
  }

  private release(t: Phaser.GameObjects.BitmapText): void {
    if (this.pool.length < 48) this.pool.push(t.setVisible(false).setActive(false));
    else t.destroy();
  }

  /** 지금 떠 있는 숫자 수(측정용) */
  get count(): number {
    return this.live.length;
  }
}
