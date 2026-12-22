/**
 * 챕터 2 방패병 표시(개발 2팀, 관리자팀 12/22): 방패가 있는 적(def.guard > 0 — 방패병 0.5 · 중갑 엘리트 0.2) 머리 위에 작은 방패(있는 그림 ic-shield).
 * 방패가 깨지면(1팀 판정 guardStopsPierce가 정면에서도 false — HP가 CH2_GUARD.breakAt 이하, 이때부터 관통이 지나감) 하늘색 조각(막힐 때와 같은 연출)과 함께 방패가 튀어 사라진다.
 * 처음 만나는 단계에서 한 번 안내 한 줄(있는 안내 방식: GameScene.banner + 설정의 한 번 본 안내).
 * 판정은 건드리지 않음 — 화면 표시만. 도형은 쓰지 않음.
 */
import type Phaser from 'phaser';
import type { Enemy } from '../objects/Enemy';
import { guardStopsPierce } from '../systems/ch2Wall';
import { markTip, tipSeen } from '../systems/Settings';
import { tr } from '../i18n';

type Any = any; // eslint-disable-line @typescript-eslint/no-explicit-any

const ICON = 'ic-shield';
/** 방패 크기: 적 그림 높이의 45%(먼 적은 작게), 26~44px */
const size = (h: number): number => Math.max(26, Math.min(44, h * 0.45));
/** 엘리트·보스: 막대 왼쪽 끝에 붙는 작은 방패 */
const ANCHOR_SIZE = 20;
/** 방패를 막 깨뜨린 순간과 같은 하늘색(1팀 pierceStop 연출 색) */
const SHARDS = [0x9be7ff, 0xe1f5fe, 0xffffff] as const;
/** 두 줄(한 줄이면 안내 글자가 화면 양옆으로 나감). 번역 사전은 줄마다 */
export const GUARD_TIP = '방패병은 관통 공격을 막아요\n방패를 먼저 깨세요';

export class GuardMarks {
  private readonly marks = new Map<Enemy, Phaser.GameObjects.Image>();
  /** 안내 글자 뒤 어두운 띠(관리자팀 12/22: 글자가 몬스터·피해 숫자 위에 겹침). 도형 대신 Phaser 기본 흰 그림에 색만 입힘 */
  private tipWait = false;
  private tipBand?: { band: Phaser.GameObjects.Image; text: Phaser.GameObjects.Text };

  constructor(private readonly s: Phaser.Scene, private readonly stage: number, private readonly quiet: boolean) {}

  /** 적이 나올 때(defense spawn) */
  track(e: Enemy): void {
    if (this.quiet || !((e.def as Any).guard > 0) || !this.s.textures.exists(ICON)) return;
    const img = this.s.add.image(e.x, e.y, ICON).setDepth(62);
    img.setDisplaySize(size(e.def.radius * 2), size(e.def.radius * 2));
    this.marks.set(e, img);
    if (this.stage && !tipSeen('ch2-guard')) {
      markTip('ch2-guard');
      (this.s as Any).banner?.(GUARD_TIP, '#9be7ff');
      this.tipWait = true; // 알림은 줄을 서서 늦게 뜰 수 있어 update에서 찾음
    }
  }

  /** 매 프레임: 머리 위로 따라가고, 깨지거나 죽으면 정리 */
  update(): void {
    if (this.tipWait || this.tipBand) this.updateTipBand();
    for (const [e, img] of this.marks) {
      if (!e.active || e.hp <= 0) {
        img.destroy();
        this.marks.delete(e);
        continue;
      }
      const skin = (e as Any).skin as Phaser.GameObjects.Image | undefined;
      const anchor = (e as Any).barAnchor as { x: number; y: number; a: number } | undefined;
      if (anchor) {
        // 엘리트·보스(관리자팀 12/22): 방패가 머리 위 막대와 %를 가리지 않게 막대 왼쪽 끝에 작게, 막대와 같이 숨고 나타남
        img.setDisplaySize(ANCHOR_SIZE, ANCHOR_SIZE).setPosition(anchor.x, anchor.y).setAlpha(anchor.a).setVisible(anchor.a > 0.01);
      } else {
        const top = skin ? skin.y - skin.displayHeight * 0.5 : e.y - e.def.radius;
        const sz = size(skin ? skin.displayHeight : e.def.radius * 2);
        img.setDisplaySize(sz, sz).setPosition(skin?.x ?? e.x, top + sz * 0.1).setAlpha(skin ? skin.alpha : 1);
      }
      if (!guardStopsPierce((e.def as Any).guard ?? 0, true, e.hp, e.maxHp)) this.breakOff(e, img);
    }
  }

  private updateTipBand(): void {
    if (this.tipWait) {
      const want = tr(GUARD_TIP);
      const text = ((this.s as Any).banners as Phaser.GameObjects.Text[] | undefined)?.find((b) => b.active && b.text === want);
      if (!text) return;
      this.tipWait = false;
      const band = this.s.add.image(360, text.y, '__WHITE').setScrollFactor(0).setDepth(text.depth - 0.1).setTint(0x10131f);
      this.tipBand = { band, text };
    }
    const tb = this.tipBand!;
    if (!tb.text.active) {
      tb.band.destroy();
      this.tipBand = undefined;
      return;
    }
    tb.band.setDisplaySize(720, tb.text.displayHeight + 28).setY(tb.text.y).setAlpha(tb.text.alpha * 0.6);
  }

  private breakOff(e: Enemy, img: Phaser.GameObjects.Image): void {
    this.marks.delete(e);
    (this.s as Any).fx?.burst?.(img.x, img.y, SHARDS, 8, 34, 12);
    this.s.tweens.add({ targets: img, y: img.y - 22, scale: img.scale * 1.5, alpha: 0, angle: 25, duration: 380, ease: 'Quad.easeOut', onComplete: () => img.destroy() });
  }

  destroy(): void {
    for (const img of this.marks.values()) img.destroy();
    this.marks.clear();
    this.tipBand?.band.destroy();
    this.tipBand = undefined;
    this.tipWait = false;
  }
}
