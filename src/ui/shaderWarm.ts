import type Phaser from 'phaser';

/**
 * 그리기 셰이더 미리 만들기(2팀 ch2-perf3 12/24, 관리자팀 끊김 원인 추적).
 * Phaser 4는 한 묶음에 그림이 몇 장 들어가는지(1~최대 텍스처 수)마다 셰이더를 따로 만들고, 처음 그 수가 나올 때 만든다.
 * 챕터 2는 한 화면에 다른 그림이 많아 전투 시작 15~30초 · 53초에 새 셰이더를 만들며 150~220ms씩 멈췄다(CPU 4배 느리게).
 * 전투 준비(로딩) 때 모든 수의 셰이더를 한 번에 만들어 둔다. 만든 셰이더는 앱이 켜져 있는 동안 남으니 한 번만.
 * 그리는 결과는 같다(같은 셰이더를 먼저 만들 뿐). 렌더러 내부 이름이 바뀌어 없으면 조용히 건너뛴다.
 */
let warmed = false;
export function warmQuadShaders(game: Phaser.Game): number {
  if (warmed) return 0;
  warmed = true;
  let n = 0;
  try {
    const nodes = (game.renderer as unknown as { renderNodes?: { getNode(name: string): unknown } }).renderNodes;
    if (!nodes) return 0;
    for (const name of ['BatchHandlerQuad', 'BatchHandlerTileSprite']) {
      const node = nodes.getNode(name) as { maxTexturesPerBatch?: number; finalizeTextureCount?(c: number): void; programManager?: { getCurrentProgramSuite(): unknown } } | null;
      if (!node?.finalizeTextureCount || !node.programManager || !node.maxTexturesPerBatch) continue;
      for (let c = 1; c <= node.maxTexturesPerBatch; c++) {
        node.finalizeTextureCount(c);
        node.programManager.getCurrentProgramSuite();
        n++;
      }
    }
  } catch {
    /* 미리 만들기는 덤 — 실패해도 그릴 때 만든다 */
  }
  return n;
}
