import { expect, it, vi } from 'vitest';
import { DRAGONS } from '../src/data/dragons';

vi.mock('phaser', () => ({ default: { GameObjects: {}, Math: {}, BlendModes: {}, Scene: class {} } }));

it('드래곤마다 속성색이 3개씩 있다(빠지면 챕터 2 연쇄 폭발에서 판이 멈춤)', async () => {
  const { PALETTE } = await import('../src/fx/BattleFx');
  for (const id of Object.keys(DRAGONS)) expect(PALETTE[id], id).toHaveLength(3);
});
