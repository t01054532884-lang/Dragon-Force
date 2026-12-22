/**
 * 챕터 2 단계 성격 한 줄(관리자팀 12/22): 편대 화면 위쪽 "← 2-n" 아래. 단계 정보는 위, 편대 정보는 가운데.
 * 성격은 1팀 Ch2Stage.style(7ebeaca: kill 처치형 · hold 버팀형 · mix 혼합). 추천 역할은 거르기 칸과 같은 이름 · 아이콘.
 */
import type { Ch2Style, Ch2Tag } from '../data/chapter2';

export const CH2_STYLE_HINT: Record<Ch2Style, { text: string; rec: Ch2Tag[] }> = {
  kill: { text: '약한 적이 떼로 몰려와요', rec: ['광역'] },
  hold: { text: '단단한 적이 와요', rec: ['단일', '방패 깨기'] },
  mix: { text: '여러 적이 번갈아 와요', rec: [] },
};
