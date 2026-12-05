import Phaser from 'phaser';

/**
 * 앱인토스 전용 그리기 최적화(개발 2팀, 2026-12-03 토스 잡렉). main.ts가 VITE_PLATFORM === 'toss'일 때만 부른다
 * (다른 빌드에서는 호출이 상수로 빠져 이 파일도 묶음에 들어가지 않음 → iOS·안드로이드·웹 동작은 그대로).
 *
 * 원인(데스크톱 Chrome, CPU 4배 느리게 측정 — docs/TOSS_PERF.md):
 *  Phaser 4는 원·둥근 사각형을 그릴 때 크기와 상관없이 원 한 바퀴를 100조각으로 나눈다.
 *  - 도형(Arc: 필살기 버튼·일시정지 버튼·조이스틱·경고 원·효과 고리): 테두리 선을 매 프레임 100조각씩 다시 만들고(점 객체 100개 할당 → GC),
 *  - Graphics(전투 HUD 둥근 막대·전장 가장자리·메뉴 패널): 매 프레임 원호를 100조각으로 다시 나누고 삼각형 분할(earcut)까지 다시 함.
 *  전투 프레임 시간의 약 35%가 이 둘이었다(ArcWebGLRenderer 20.8% · GraphicsWebGLRenderer 14.1%).
 *
 * 고침: 조각 수를 반지름에 맞춘다 — 조각과 진짜 원의 최대 틈(활꼴 높이)이 0.3px 이하가 되는 가장 작은 수(24~100).
 *  반지름 16 → 24조각, 40 → 26, 150 → 50, 600 이상 → 100(그대로). 화면에서는 차이가 보이지 않는다(0.3px).
 */
const TOL = 0.3;
const TAU = Math.PI * 2;

/** 원 한 바퀴를 몇 조각으로 나눌지(반지름 px 기준) */
export function circleSegments(radius: number): number {
  const r = Math.abs(radius);
  if (!(r > TOL)) return 24;
  return Math.max(24, Math.min(100, Math.ceil(Math.PI / Math.acos(1 - TOL / r))));
}

let installed = false;

export function installTossPerf(): void {
  if (installed) return;
  installed = true;

  // 1) 도형 Arc: 기본 조각 간격(0.01 = 100조각)을 쓰는 것만 반지름에 맞춰 바꾼다(코드에서 setIterations로 직접 정한 것은 그대로)
  type ArcLike = { _iterations: number; geom: { radius: number }; __autoIter?: boolean };
  const A = Phaser.GameObjects.Arc.prototype as unknown as { updateData: (this: ArcLike) => unknown };
  const arcUpdate = A.updateData;
  A.updateData = function (this: ArcLike) {
    if (this._iterations === 0.01 || this.__autoIter) {
      this._iterations = 1 / circleSegments(this.geom.radius);
      this.__autoIter = true;
    }
    return arcUpdate.call(this);
  };

  // 2) Graphics.arc: ARC 명령(그릴 때마다 100조각) 대신 같은 점들을 lineTo로 기록 — 그리는 쪽(GraphicsWebGLRenderer)의
  //    ARC 처리와 같은 각도 정리·시작점·overshoot 규칙을 그대로 따른다. fillCircle·strokeCircle·fillRoundedRect 등이 모두 이것을 쓴다.
  const G = Phaser.GameObjects.Graphics.prototype as unknown as {
    arc: (this: Phaser.GameObjects.Graphics, x: number, y: number, radius: number, startAngle: number, endAngle: number, anticlockwise?: boolean, overshoot?: number) => Phaser.GameObjects.Graphics;
  };
  G.arc = function (x, y, radius, startAngle, endAngle, anticlockwise = false, overshoot = 0) {
    let sweep = endAngle - startAngle;
    if (anticlockwise) {
      if (sweep < -TAU) sweep = -TAU;
      else if (sweep > 0) sweep = -TAU + (sweep % TAU);
    } else if (sweep > TAU) sweep = TAU;
    else if (sweep < 0) sweep = TAU + (sweep % TAU);
    const n = Math.max(2, Math.ceil((circleSegments(radius) * Math.abs(sweep)) / TAU));
    const step = 1 / n;
    for (let i = 0; i * step < 1 + overshoot; i++) {
      const a = sweep * i * step + startAngle;
      this.lineTo(x + Math.cos(a) * radius, y + Math.sin(a) * radius);
    }
    const a = sweep + startAngle;
    return this.lineTo(x + Math.cos(a) * radius, y + Math.sin(a) * radius);
  };
}
