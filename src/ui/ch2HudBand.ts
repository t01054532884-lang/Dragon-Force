/**
 * 챕터 2 전투 위쪽 글자 띠(2팀 12/22, 관리자팀: 몬스터가 몰리면 단계 이름·"Lv.3"이 묻힘).
 * 글자 뒤에 옅은 어두운 띠 한 장 — 위아래가 흐려져 풍경이 비쳐 보인다. 그림 한 장(캔버스 1×64)을 늘려 써서
 * 매 프레임 Graphics 명령이 없다(토스 안드로이드 렉 대응과 같은 방식). 띠는 몬스터·효과보다 앞, 글자 바로 뒤.
 */
import type Phaser from 'phaser';

export const HUD_BAND_RULES = {
  /** 띠 위·아래(720 기준 화면 y): 단계 이름 74 · Lv/웨이브 104 · 처치 40을 덮음 */
  top: 14,
  bottom: 134,
  /** 가운데 진하기(0~1) */
  alpha: 0.42,
  /** 위·아래 흐려지는 비율 */
  fade: 0.28,
};

const KEY = 'ch2-hud-band';

export function drawCh2HudBand(s: Phaser.Scene, depth: number): Phaser.GameObjects.Image | null {
  const R = HUD_BAND_RULES;
  if (!s.textures.exists(KEY)) {
    const tex = s.textures.createCanvas(KEY, 1, 64);
    if (!tex) return null;
    const ctx = tex.getContext();
    const g = ctx.createLinearGradient(0, 0, 0, 64);
    g.addColorStop(0, 'rgba(8,10,20,0)');
    g.addColorStop(R.fade, `rgba(8,10,20,${R.alpha})`);
    g.addColorStop(1 - R.fade, `rgba(8,10,20,${R.alpha})`);
    g.addColorStop(1, 'rgba(8,10,20,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1, 64);
    tex.refresh();
  }
  return s.add.image(360, R.top, KEY).setOrigin(0.5, 0).setDisplaySize(720, R.bottom - R.top).setScrollFactor(0).setDepth(depth);
}
