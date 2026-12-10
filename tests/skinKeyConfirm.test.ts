import { describe, expect, it } from 'vitest';
import { confirmSkinKeyProduct } from '../src/systems/Skins';

// 1.1.0 12/11: 서버는 4,900원(skin_key_1)을 늘 통과시키므로, 앱이 4,900원이면 결제 전에 서버 개수로 단계를 다시 고름
describe('열쇠 결제 직전 단계 확인', () => {
  const never = async (): Promise<number | undefined> => {
    throw new Error('부르면 안 됨');
  };

  it('900·1,900 단계는 서버를 묻지 않고 그대로', async () => {
    expect(await confirmSkinKeyProduct('skin_key_900', never)).toEqual({ productId: 'skin_key_900' });
    expect(await confirmSkinKeyProduct('skin_key_1900', never)).toEqual({ productId: 'skin_key_1900' });
  });

  it('로컬이 4,900원이어도 서버 개수가 적으면(환불·오래된 저장) 싼 단계로', async () => {
    expect(await confirmSkinKeyProduct('skin_key_1', async () => 0)).toEqual({ productId: 'skin_key_900' });
    expect(await confirmSkinKeyProduct('skin_key_1', async () => 1)).toEqual({ productId: 'skin_key_1900' });
    expect(await confirmSkinKeyProduct('skin_key_1', async () => 2)).toEqual({ productId: 'skin_key_1' });
    expect(await confirmSkinKeyProduct('skin_key_1', async () => 7)).toEqual({ productId: 'skin_key_1' });
  });

  it('서버 확인 실패·옛 서버(weekBought 없음)·이상한 값이면 4,900원으로 진행하지 않음', async () => {
    expect(await confirmSkinKeyProduct('skin_key_1', async () => Promise.reject(new Error('offline')))).toEqual({ retry: true });
    expect(await confirmSkinKeyProduct('skin_key_1', async () => undefined)).toEqual({ retry: true });
    expect(await confirmSkinKeyProduct('skin_key_1', async () => -1)).toEqual({ retry: true });
    expect(await confirmSkinKeyProduct('skin_key_1', async () => 1.5)).toEqual({ retry: true });
  });
});
