import Phaser from 'phaser';
import { PLATFORM } from '../platform';
import { APP_VERSION, canDeferRequired, deferRequired, storeUrl, SUPPORT_MAIL, type VersionCheck } from '../systems/Version';
import { button, modal, text } from './kit';
import { COLOR, TYPE } from './theme';

/**
 * 업데이트 안내 창(시작 화면 · 로비 공용, ch2-global 12/24). 필수 업데이트는 닫기 없음.
 * 스토어 주소가 없는 플랫폼(웹 · 토스)에서는 부르지 않는다(checkVersion이 늘 ok).
 */
export function showUpdatePrompt(scene: Phaser.Scene, v: VersionCheck, onLater: () => void = () => {}, depth?: number): () => void {
  const required = v.status === 'required';
  const m = modal(scene, 600, 520, required ? '업데이트가 필요해요' : '새 버전이 나왔어요', { closeOnBackdrop: false, ribbonColor: COLOR.violet, depth });
  const fallback = required ? (PLATFORM === 'android' ? '계속하려면 Google Play에서 업데이트해 주세요' : '계속하려면 App Store에서 업데이트해 주세요') : '새로운 드래곤과 기능이 기다리고 있어요';
  m.body(text(scene, 0, -80, `지금 버전 v${APP_VERSION} → 새 버전 v${v.latest}`, TYPE.caption, COLOR.text, true, true).setOrigin(0.5));
  m.body(text(scene, 0, -20, v.notice || fallback, TYPE.tiny, COLOR.textSub, true).setOrigin(0.5).setWordWrapWidth(520).setAlign('center'));
  const url = storeUrl();
  // 1.2.0((다), 관리자팀 12/24): 판매를 내린 나라 등 스토어에서 못 받는 사람을 위해 문의 메일 + 하루 1번 "나중에"(version.json hard면 없음)
  const later = !required || canDeferRequired(v);
  if (required) m.body(text(scene, 0, 50, `스토어에서 받을 수 없나요? ${SUPPORT_MAIL}`, 15, COLOR.textSub, true).setOrigin(0.5).setWordWrapWidth(520).setAlign('center'));
  m.body(button(scene, later ? -130 : 0, 130, 240, 72, '업데이트하기', () => url && window.open(url, '_system'), { kind: 'cta', size: TYPE.body }).root);
  if (later) m.body(button(scene, 130, 130, 220, 72, '나중에', () => (required && deferRequired(), m.close(), onLater()), { kind: 'secondary', size: TYPE.body }).root);
  return m.close;
}
