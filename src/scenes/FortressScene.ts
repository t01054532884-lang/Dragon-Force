import Phaser from 'phaser';
import { Progress } from '../systems/Progress';
import { preloadArt } from '../ui/art';
import { text } from '../ui/kit';
import { toast } from '../ui/screen';
import { COLOR, TYPE } from '../ui/theme';
import { upgradeStage, type Stage } from '../ui/upgradeStage';
import { preloadUi2, upgradeFx } from '../ui/upgradeFx';
import { preloadFortIcons } from '../ui/fortIcons';
import { FORT_ITEMS, FORT_MAX_SUM, FORT_RULES, fortItem, fortRecommended, fortSum, type FortId, type FortItem } from '../data/fortress';
import { buyFort, fortLevel, fortLevels, fortNextCost } from '../systems/fortress';
import { CH2_STAGEBG_RE, ch2BattleBgFiles, ch2BattleBgKey, ch2BgHorizon } from '../ui/ch2StageBg';
import { drawFortDeco, fortDecoArt, toggleFortDeco } from '../ui/fortDeco';
import { C2_DECO_READY } from '../data/ch2Pass';
import { FORT_DECO_SKIN, type FortDeco } from '../data/passDeco';
import { button } from '../ui/kit';

export const FORTRESS_KEY = 'fortress';

/**
 * 챕터 2 요새(방어선) 강화 화면(2026-12-22, 기획팀 문서 A 섹션 · 관리자팀 지시: 2팀 화면, 1팀 로직·저장).
 * 강화 무대(upgradeStage) 틀: 위 = 챕터 2 전장 + 성벽 받침 + 고른 항목 아이콘(코드 SVG), 아래 = 단계 ≫ 다음 단계 · 효과 지금 ▷ 다음 ·
 * 최대 값 · 골드 칸 + 큰 [강화], 맨 아래 = 항목 7칸 줄. 골드만 씀(루비 없음). 수치는 기획 문서의 [임시] 값.
 */
/** 화면용 짧은 효과 줄(라벨 + 값). 수치는 1팀 규칙(data/fortress.ts의 per · FORT_RULES)에서 계산 */
interface FortView {
  color: number;
  label: string;
  val: (lv: number) => string;
}
const pct = (id: FortId, lv: number) => +(lv * fortItem(id).per * 100).toFixed(1); // 단계당 0.2%처럼 작은 값도 보이게 소수 한 자리(1팀 9443732)
const CARD_TIER = ['없음', '일반 1장', '레어 이하 1장', '영웅 이하 1장'];
export const FORT_VIEW: Record<FortId, FortView> = {
  wall: { color: 0xf1dfc6, label: '방어선 최대 HP', val: (l) => `+${pct('wall', l)}%` },
  repair: { color: 0x7ee2a8, label: '웨이브마다 회복', val: (l) => `${pct('repair', l)}%` },
  plate: { color: 0x5fe0cf, label: '받는 피해', val: (l) => (l ? `−${pct('plate', l)}%` : '0%') },
  lastScale: { color: 0xffd34d, label: '무적 시간', val: (l) => `${(FORT_RULES.lastScaleBaseMs + l * fortItem('lastScale').per) / 1000}초` },
  depot: { color: 0xc9b4ff, label: '시작 전술 카드', val: (l) => CARD_TIER[Math.min(3, l)] },
  map: { color: 0xffb36b, label: '판당 무료 새로고침', val: (l) => `+${l}` },
  slot: { color: 0xff9a4a, label: '전술 카드 칸', val: (l) => `${FORT_RULES.baseSlots + l}칸` },
};

// 배경(관리자팀 12/22): 옛 풀밭 ch2-bg 대신 들어온 단계(fromStage)의 전투 배경, 단계 없이 들어오면 2-1
const ART: Record<string, string> = { 'ch2-wall': 'art/ch2/ch2-wall.webp' };

export class FortressScene extends Phaser.Scene {
  private layer: Phaser.GameObjects.GameObject[] = [];
  private sel: FortId = 'wall';
  private back: { key: string; data?: object } = { key: 'lobby' };
  /** 편대(디펜스 시작 전)에서 왔으면 그 단계 — 권장 요새 단계 표시 */
  private fromStage = 0;
  private fromDiff = 'easy';
  private stage: Stage | null = null;

  constructor() {
    super(FORTRESS_KEY);
  }

  init(data: { from?: string; stage?: number; diff?: string }): void {
    this.fromStage = data?.stage ?? 0;
    this.fromDiff = data?.diff === 'hard' ? 'hard' : 'easy';
    // 편대로 돌아갈 때 난이도도 그대로(12/22 어려움)
    this.back = data?.from ? { key: data.from, data: data.stage ? { stage: data.stage, diff: data.diff } : undefined } : { key: 'lobby' };
  }

  preload(): void {
    preloadArt(this);
    preloadUi2(this);
    preloadFortIcons(this);
    for (const [k, f] of Object.entries({ ...ART, ...ch2BattleBgFiles(this.bgStage), ...fortDecoArt() })) if (!this.textures.exists(k)) this.load.image(k, f);
  }

  private get bgStage(): number {
    return this.fromStage || 1;
  }

  onPlatformBack(): boolean {
    this.leave();
    return true;
  }

  private leave(): void {
    // 단계 배경은 편대 → 전투가 이어 쓰고 전투가 끝날 때 내림. 로비로 바로 가면 여기서 내림(1080×1920 한 장)
    const bg = ch2BattleBgKey(this.bgStage);
    if (this.back.key === 'lobby' && bg) this.events.once('shutdown', () => this.textures.exists(bg) && this.textures.remove(bg));
    this.scene.start(this.back.key, this.back.data);
  }

  create(): void {
    // 다른 단계 배경이 남아 있으면 내림(한 장만)
    const bgKey = ch2BattleBgKey(this.bgStage);
    for (const k of this.textures.getTextureKeys()) if (CH2_STAGEBG_RE.test(k) && k !== bgKey) this.textures.remove(k);
    this.layer = [];
    this.input.keyboard?.on('keydown-ESC', () => this.onPlatformBack());
    this.refresh();
  }

  private refresh(): void {
    this.layer.forEach((o) => o.destroy());
    this.layer = [];
    const p = Progress.load();
    const it = fortItem(this.sel);
    const v = FORT_VIEW[it.id];
    const lv = fortLevel(p, it.id);
    const max = lv >= it.max;
    const cost = max ? null : fortNextCost(p, it.id);
    const sum = fortSum(fortLevels(p));
    // 이름 아래 줄: 요새 단계 합 / 28, 편대에서 왔으면 그 단계 권장(2-n 권장 = n [임시])
    const rec = this.fromStage ? fortRecommended(this.fromStage) : 0;
    const sub = !rec ? `요새 단계 ${sum}/${FORT_MAX_SUM}` : this.fromDiff === 'hard' ? `요새 단계 ${sum}/${FORT_MAX_SUM}  어려움 2-${this.fromStage} 권장 ${rec}` : `요새 단계 ${sum}/${FORT_MAX_SUM}  2-${this.fromStage} 권장 ${rec}`;
    const stage = upgradeStage(this, {
      title: '요새 강화',
      // 단계 배경을 화면 폭에 맞추고, 그림 속 지평선이 성벽(받침 y 470) 조금 위에 오게
      bg: { key: ch2BattleBgKey(this.bgStage) ?? '', top: Math.round(430 - ch2BgHorizon(this.bgStage) * 1280) },
      pedestal: { key: 'ch2-wall', y: 470, w: 720, h: 309 },
      hero: { key: `fort-${it.id}`, y: 330, size: 230 },
      name: it.name,
      nameColor: v.color, // 금테 대신 항목 색(룬 무대처럼)
      nameY: 600,
      sub,
      lvFrom: `Lv.${lv}`,
      lvTo: max ? null : `Lv.${lv + 1}`,
      compare: { label: v.label, now: v.val(lv), next: max ? null : v.val(lv + 1) },
      maxLine: max ? null : `Lv.${it.max} 최대 값: ${v.val(it.max)}`,
      mat: { icon: 'ui-gold', label: '골드', have: p.gold, need: cost },
      btn: { label: max ? '강화 MAX' : '강화', kind: 'growth', enabled: !max && cost !== null && p.gold >= cost, onClick: () => this.act(it) },
      onBack: () => this.leave(),
    }, this.layer);
    this.stage = stage;
    // 신화 강림 패스 요새 꾸미기(2팀 12/24): 받침 성벽 위에 겹침 + 가진 것만 켜기 · 끄기 단추(⚠ 자리는 12/25 화면 확인에서 맞춤)
    for (const o of drawFortDeco(this, p, 360, 470 - 309 / 2, 0)) stage.add(o, 3);
    this.decoToggles(stage, p);
    this.strip(stage);
  }

  /** 요새 꾸미기 켜기 · 끄기(가진 것 · 이 빌드에서 켠 것만 보임) */
  private decoToggles(stage: Stage, p: ReturnType<typeof Progress.load>): void {
    const list = (['wallDeco', 'fortFlag'] as FortDeco[]).filter((w) => C2_DECO_READY[w] && p.skins.owned.includes(FORT_DECO_SKIN[w]));
    list.forEach((w, i) => {
      const on = p.skins[w] === FORT_DECO_SKIN[w];
      const label = `${w === 'wallDeco' ? '성벽 장식' : '요새 깃발'} ${on ? '켜짐' : '꺼짐'}`;
      const b = button(this, 600, 250 + i * 60, 220, 48, label, () => {
        Progress.save(toggleFortDeco(Progress.load(), w));
        this.refresh();
      }, { kind: on ? 'growth' : 'secondary', size: TYPE.tiny });
      stage.add(b.root, 8);
    });
  }

  /** 맨 아래 항목 7칸(아이콘 + 단계). 고른 칸은 밝은 테두리(금테는 화면당 한 곳 규칙이라 흰 테), 올릴 수 있으면 초록 점 */
  private strip(stage: Stage): void {
    const p = Progress.load();
    const STEP = 100;
    const y = stage.stripY - 6;
    FORT_ITEMS.forEach((it, i) => {
      const x = 60 + i * STEP;
      const lv = fortLevel(p, it.id);
      const on = it.id === this.sel;
      const full = lv >= it.max;
      const g = stage.add(this.add.graphics(), 7);
      g.fillStyle(on ? 0x2a2f45 : 0x1c1410, 0.95).fillRoundedRect(x - 44, y - 62, 88, 124, 14);
      g.lineStyle(on ? 4 : 2, on ? 0xf4ecdc : 0x6b5640, 1).strokeRoundedRect(x - 44, y - 62, 88, 124, 14);
      if (!full && p.gold >= fortNextCost(p, it.id)) g.fillStyle(COLOR.ok, 1).fillCircle(x + 34, y - 52, 8).lineStyle(2, 0x0b0810, 1).strokeCircle(x + 34, y - 52, 8);
      if (this.textures.exists(`fort-${it.id}`)) stage.add(this.add.image(x, y - 14, `fort-${it.id}`).setDisplaySize(72, 72), 8);
      stage.add(text(this, x, y + 42, full ? 'MAX' : `${lv}/${it.max}`, TYPE.tiny, full ? COLOR.gold : COLOR.text, true, true).setOrigin(0.5), 8);
      const hit = stage.add(this.add.zone(x, y, 92, 128).setInteractive({ useHandCursor: true }), 9);
      hit.on('pointerdown', () => {
        if (this.sel === it.id) return;
        this.sel = it.id;
        this.refresh();
      });
    });
  }

  /** 강화(골드 차감·저장은 1팀 buyFort) → 무대 연출(효과 지금 → 다음 롤업) */
  private act(it: FortItem): void {
    const v = FORT_VIEW[it.id];
    const r = buyFort(it.id);
    if (!r.ok) {
      const msg = { max: '이미 최대예요', gold: `골드가 부족해요(${r.cost.toLocaleString()}G)`, locked: '아직 열리지 않았어요' }[r.reason];
      toast(this, msg, COLOR.danger);
      return;
    }
    this.refresh();
    upgradeFx(this, {
      stage: { x: 360, y: 330, hero: this.stage?.hero },
      kind: 'level', art: `fort-${it.id}`, rarity: 'rare', key: `fort:${it.id}`,
      title: `${it.name} Lv.${r.level}`,
      rows: [{ label: v.label, from: r.level - 1, to: r.level, fmt: (n) => v.val(Math.ceil(n - 1e-6)) }], // 단계는 정수라 굴리는 동안 바로 다음 값
    });
  }
}
