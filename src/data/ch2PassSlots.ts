import * as DR from './dragons';
import type { DragonId } from './dragons';
import { CH2_PASS, type C2Slot } from './ch2Pass';

/**
 * 챕터 2 패스 새 드래곤 칸 A~E ↔ 코드 id nd2a~nd2e(2팀 ch2-pass-ui, 관리자팀 12/24 · 기획 v1.0 A=nd2a … E=nd2e).
 * - 드래곤이 공개되기 전에는 null → 그 칸은 "준비 중"(받을 수 없음, 새 드래곤 보너스도 없음).
 * - 공개 = 드래곤 표에 있고 화면 스위치가 켜짐(1팀 new-dragons의 dragonShown이 있으면 그것 — 신화는 MYTHIC_DRAGON.show까지,
 *   없으면 DRAGON_RELEASED). ?newdragons=1 시험 주소로 보이기만 하는 드래곤은 공개가 아님.
 * - CH2_PASS.slots에 직접 넣은 값이 있으면 그것을 먼저(시험 · 임시 지정용).
 * 서버 함수 묶음에 드래곤 표가 들어가지 않게 ch2Pass.ts와 따로 둔다(iap.ts → ch2Pass.ts만 읽음).
 */
export const C2_SLOT_IDS: Record<C2Slot, string> = { A: 'nd2a', B: 'nd2b', C: 'nd2c', D: 'nd2d', E: 'nd2e' };

const shownFn = (DR as unknown as { dragonShown?: (id: DragonId) => boolean }).dragonShown;
const table = DR.DRAGONS as Record<string, unknown>;
const released = DR.DRAGON_RELEASED as Record<string, boolean | undefined>;

/** 이 칸의 드래곤(공개 전이면 null) */
export function c2SlotDragon(slot: C2Slot): DragonId | null {
  const manual = CH2_PASS.slots[slot];
  if (manual) return manual;
  const code = C2_SLOT_IDS[slot];
  if (!(code in table)) return null;
  const shown = shownFn ? shownFn(code as DragonId) : released[code] === true;
  return shown ? (code as DragonId) : null;
}

/** 공개된 새 드래곤 id 목록(새 드래곤 보너스 판정용) */
export const c2NewDragons = (): DragonId[] =>
  (Object.keys(C2_SLOT_IDS) as C2Slot[]).map(c2SlotDragon).filter((x): x is DragonId => !!x);
