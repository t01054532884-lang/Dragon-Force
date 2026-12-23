/**
 * 챕터 2 전투 배경 단계별(제작자 확정 12/22, 개발 2팀) — 2-n은 이름을 빌려 쓰는 20+n단계 로비 그림(lobby-bg-21~40)을 쓴다.
 * 로비 그림은 지평선이 그림 높이 43~50%라 그대로 쓰면 적이 하늘에서 내려온다 →
 * 그림을 키우고 위로 올려 지평선을 화면 위 CH2_BG_RULES.horizonAt에 두고, 그 아래는 모두 바닥(적은 화면 위 끝에서 나옴).
 * 몬스터·투사체·위험 표시·성벽이 잘 보이게 바닥을 조금 어둡게(단계별 tint). 판정·밸런스 값은 건드리지 않는다(그림만).
 * 그림이 없거나 읽기에 실패하면 null → 호출하는 쪽이 기존 ch2-bg를 그린다. 배경은 단계마다 한 장만 메모리에.
 * 텍스처 키는 ch2-stagebg-<20+n>(같은 파일): GameScene.create의 releaseLobbyArt가 lobby-bg-*를 내리므로 이름을 따로 둔다.
 */
import type Phaser from 'phaser';
import { ART_FILES } from './art';

export const CH2_BG_RULES = {
  /** 지평선을 둘 화면 높이 비율(위에서) */
  horizonAt: 0.15,
  /**
   * 두 겹(12/22 관리자팀: 키우면서 등대·난파선이 잘림): 위 겹 = 그림 전체를 화면 폭에 맞춰(덜 키움) 하늘·풍경,
   * 아래 겹 = 지금처럼 키운 바닥을 지평선부터 잘라 덮음. 이음매는 지평선(바다·성벽 끝 ↔ 바닥)이라 그림 내용이 바뀌는 줄
   */
  twoLayer: true,
  /** 두 겹일 때 지평선 위치 */
  horizonAtTwo: 0.18,
  /** 그림 속 지평선(바닥이 시작하는 줄) — 그림 높이 비율. 원본 그림 번호(STAGE_ART_ALIAS 적용 뒤) 기준, 눈으로 잰 값 */
  horizon: { 21: 0.5, 22: 0.5, 23: 0.5, 24: 0.5, 25: 0.47, 26: 0.47, 27: 0.45, 28: 0.47, 29: 0.46, 30: 0.46, 31: 0.44, 32: 0.455, 33: 0.445, 34: 0.435, 35: 0.43, 36: 0.47, 37: 0.49, 38: 0.475, 39: 0.495, 40: 0.475 } as Record<number, number>,
  defaultHorizon: 0.47,
  /** 바닥 어둡게(곱하는 색). 밝은 사막·붉은 바닥은 더 어둡게, 원래 어두운 바닥은 그대로 */
  tint: { 24: 0xd8d8d8, 30: 0xd8d8d8, 25: 0x8e8e8e, 26: 0x969696, 27: 0x8e8e8e, 28: 0x9a9a9a, 31: 0xe6e6e6, 32: 0xffffff, 33: 0xe6e6e6, 34: 0xffffff, 35: 0xc8c8c8, 36: 0xffffff, 37: 0xb0b0b0, 38: 0xb0b0b0, 39: 0x9a9a9a, 40: 0xc0c0c0 } as Record<number, number>,
  defaultTint: 0xb8b8b8,
  /**
   * 바닥 베일(12/22 관리자팀: 2-6 바닥이 여우와 같은 주황·붉은색 → 조금 어둡고 채도 낮게, 2-5·2-7·2-8 같이).
   * 곱하는 tint로는 채도가 안 내려가서, 지평선 아래에만 옅은 회청색 사각형 한 장을 덮어 섞음. [색, 투명도]
   * 2-2는 반대로 짙은 남색 몬스터(전기뱀장어 늑대·초롱아귀)가 짙은 파란 바닥에 묻혀서 밝은 회청색으로 바닥을 조금 띄움.
   * 12/24 새 바닥(관리자팀 Higgsfield 9장, 2-11 · 12 · 14~20): 2-15 올리브 바닥의 청동 몬스터가 묻히지 않게 c8, 2-19 밝은 회색 바닥에서 흰 글자 · 흰 몬스터가 보이게 9a,
   * 2-20 초록 틈이 위험 표시로 헷갈리지 않게 c0로 어둡게(tint 표). 2-14는 짙은 남색이라 그대로
   * 12/24(녹화팀 화면 확인 → 관리자팀): 2-2 · 2-4 짙은 남색 몬스터, 2-10 보라 바닥의 보라 몬스터가 묻혀서 2-2는 베일을 조금 더 밝게,
   * 2-4 · 2-10은 덜 어둡게(tint d8) + 회청 · 회보라 베일로 바닥만 밝히고 채도를 낮춤(몬스터 색은 그대로, 베일은 몬스터 아래 깊이)
   * 2-8은 원래 어두운 바닥이라 어둡게 하지 않고 회색으로 채도만 낮춤(어두운 석상 몬스터가 묻히지 않게)
   */
  /** 베일 위쪽 끝을 서서히(12/22 관리자팀: 2-8 지평선에서 풍경과 바닥이 가로줄로 끊겨 보임) — 화면 px(720 기준) */
  veilFadePx: 56,
  floorVeil: { 22: [0x8a94a4, 0.3], 24: [0x8a92a0, 0.22], 30: [0x8c8894, 0.24], 25: [0x242834, 0.34], 26: [0x242834, 0.36], 27: [0x242834, 0.28], 28: [0x5a5a60, 0.22] } as Record<number, [number, number]>,
};

/** 그림 번호(ART_FILES 경로에서 읽음, 빌려 쓰는 단계가 있으면 그 번호) */
const artNo = (key: string): number => Number(/lobby-bg-(\d+)\.jpg$/.exec(ART_FILES[key] ?? '')?.[1] ?? 0);

const lobbyKey = (stage?: number): string | null => (stage && ART_FILES[`lobby-bg-${20 + stage}`] ? `lobby-bg-${20 + stage}` : null);
const VEIL_FADE = 'ch2-veil-fade';
export const CH2_STAGEBG_RE = /^ch2-stagebg-\d+$/;

/** 2-n 전투 배경 텍스처 키(그림이 없으면 null) */
export function ch2BattleBgKey(stage?: number): string | null {
  return lobbyKey(stage) ? `ch2-stagebg-${20 + stage!}` : null;
}

/** 그림 속 지평선(그림 높이 비율) — 요새 화면이 성벽을 바닥에 맞출 때 */
export function ch2BgHorizon(stage?: number): number {
  const lk = lobbyKey(stage);
  return (lk && CH2_BG_RULES.horizon[artNo(lk)]) || CH2_BG_RULES.defaultHorizon;
}

/** 전투 preload에 더할 파일(키 → 경로) */
export function ch2BattleBgFiles(stage?: number): Record<string, string> {
  const lk = lobbyKey(stage);
  return lk ? { [ch2BattleBgKey(stage)!]: `art/${ART_FILES[lk]}` } : {};
}

/** 단계 배경을 그린다(화면 고정, 깊이 0.5). 그릴 수 없으면 null */
export function drawCh2BattleBg(s: Phaser.Scene, stage: number | undefined, H: number): Phaser.GameObjects.Image | null {
  const key = ch2BattleBgKey(stage);
  if (!key || !s.textures.exists(key)) return null;
  // 다른 단계 배경·기본 ch2-bg는 내림(한 장만)
  for (const k of s.textures.getTextureKeys()) if ((CH2_STAGEBG_RE.test(k) && k !== key) || k === 'ch2-bg') s.textures.remove(k);
  const n = artNo(lobbyKey(stage)!);
  const hz = CH2_BG_RULES.horizon[n] ?? CH2_BG_RULES.defaultHorizon;
  const src = s.textures.get(key).getSourceImage() as { width: number; height: number };
  const tint = CH2_BG_RULES.tint[n] ?? CH2_BG_RULES.defaultTint;
  const at = CH2_BG_RULES.twoLayer ? CH2_BG_RULES.horizonAtTwo : CH2_BG_RULES.horizonAt;
  const veil = CH2_BG_RULES.floorVeil[n];
  if (veil) {
    // 위쪽 fade 구간 = 흰 세로 그라데이션 그림 한 장(1×64)에 베일 색을 곱함, 그 아래는 사각형 한 장
    const f = CH2_BG_RULES.veilFadePx;
    if (!s.textures.exists(VEIL_FADE)) {
      const tex = s.textures.createCanvas(VEIL_FADE, 1, 64);
      if (tex) {
        const ctx = tex.getContext();
        const g = ctx.createLinearGradient(0, 0, 0, 64);
        g.addColorStop(0, 'rgba(255,255,255,0)');
        g.addColorStop(1, 'rgba(255,255,255,1)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, 1, 64);
        tex.refresh();
      }
    }
    if (s.textures.exists(VEIL_FADE)) s.add.image(360, H * at, VEIL_FADE).setOrigin(0.5, 0).setDisplaySize(720, f).setTint(veil[0]).setAlpha(veil[1]).setScrollFactor(0).setDepth(0.51);
    s.add.rectangle(360, H * at + f, 720, H * (1 - at) - f, veil[0], veil[1]).setOrigin(0.5, 0).setScrollFactor(0).setDepth(0.51);
  }
  // 바닥(그림의 1-hz)이 화면의 (1-at)를 채우는 높이 — 가로가 720보다 좁아지지 않게
  const dispH = Math.max((H * (1 - at)) / (1 - hz), (720 * src.height) / src.width);
  const dispW = (dispH * src.width) / src.height;
  const top = H * at - hz * dispH;
  const ground = s.add.image(360, top, key).setOrigin(0.5, 0).setDisplaySize(dispW, dispH).setScrollFactor(0).setDepth(0.5).setTint(tint);
  if (!CH2_BG_RULES.twoLayer) return ground;
  // 위 겹: 화면 폭 720에 맞춘 그림 전체, 지평선을 같은 줄에. 아래 겹은 그림의 지평선 줄부터만 보이게 잘라 그 위를 덮음
  const skyH = (720 * src.height) / src.width;
  s.add.image(360, H * at - hz * skyH, key).setOrigin(0.5, 0).setDisplaySize(720, skyH).setScrollFactor(0).setDepth(0.49).setTint(tint);
  const cutY = Math.floor(hz * src.height);
  ground.setCrop(0, cutY, src.width, src.height - cutY);
  return ground;
}
