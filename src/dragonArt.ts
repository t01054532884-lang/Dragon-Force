import Phaser from 'phaser';
import { DRAGON_ORDER, DRAGONS, type DragonDef } from './data/dragons';

// 6단계 드래곤 10종 임시 그림(도형). 위에서 내려다본 모습, 머리가 위쪽.
// 색과 특징(얼음 결정·번개·독 반점·후광·암흑 불꽃·바위와 이끼·바람 소용돌이·지느러미·마법 결정)은
// 6단계 기획서의 콘셉트 아틀라스를 참고했다. 콘셉트 그림 자체는 게임 에셋으로 쓰지 않는다(제작자 확정 규칙).

const shade = (c: number, f: number) => {
  const col = Phaser.Display.Color.IntegerToColor(c);
  return Phaser.Display.Color.GetColor(Math.min(255, col.red * f), Math.min(255, col.green * f), Math.min(255, col.blue * f));
};

/** 크기 64×k 정사각형에 드래곤 한 마리 */
export function drawDragon(g: Phaser.GameObjects.Graphics, d: DragonDef, k: number): void {
  const p = (v: number) => v * k;
  const body = d.color;
  const wing = shade(d.color, 0.68);
  const id = d.id;
  g.clear();

  // 날개: 종류마다 모양을 조금씩
  if (id === 'white') {
    // 깃털 날개: 겹친 타원
    g.fillStyle(0xfffaf0);
    for (let i = 0; i < 3; i++) {
      g.fillEllipse(p(16 - i * 4), p(28 + i * 4), p(22), p(9));
      g.fillEllipse(p(48 + i * 4), p(28 + i * 4), p(22), p(9));
    }
    g.fillStyle(d.accent, 0.8).fillEllipse(p(8), p(36), p(10), p(5)).fillEllipse(p(56), p(36), p(10), p(5));
  } else if (id === 'wind') {
    // 길고 가는 날개
    g.fillStyle(wing).fillTriangle(p(32), p(30), p(0), p(8), p(14), p(40)).fillTriangle(p(32), p(30), p(64), p(8), p(50), p(40));
    g.fillStyle(d.accent, 0.7).fillTriangle(p(26), p(30), p(4), p(12), p(14), p(34)).fillTriangle(p(38), p(30), p(60), p(12), p(50), p(34));
  } else if (id === 'stone') {
    // 바위 날개(각진 판)
    g.fillStyle(wing).fillRect(p(4), p(18), p(18), p(20)).fillRect(p(42), p(18), p(18), p(20));
    g.fillStyle(shade(wing, 0.8)).fillRect(p(8), p(22), p(8), p(8)).fillRect(p(48), p(26), p(8), p(8));
  } else {
    g.fillStyle(wing).fillTriangle(p(32), p(30), p(2), p(14), p(10), p(42)).fillTriangle(p(32), p(30), p(62), p(14), p(54), p(42));
    if (id === 'water') g.fillStyle(d.accent, 0.8).fillTriangle(p(26), p(30), p(6), p(18), p(12), p(36)).fillTriangle(p(38), p(30), p(58), p(18), p(52), p(36));
    if (id === 'black') g.lineStyle(p(2), d.accent, 0.9).strokeTriangle(p(32), p(30), p(2), p(14), p(10), p(42)).strokeTriangle(p(32), p(30), p(62), p(14), p(54), p(42));
  }

  // 꼬리
  g.fillStyle(body).fillTriangle(p(26), p(48), p(38), p(48), p(32), p(63));
  if (id === 'red') g.fillStyle(0xffb347).fillCircle(p(32), p(61), p(3)); // 불꽃 꼬리 끝
  if (id === 'blue') g.fillStyle(d.accent).fillTriangle(p(29), p(56), p(35), p(56), p(32), p(64));

  // 몸통 + 배
  if (id === 'stone') {
    g.fillStyle(body).fillRoundedRect(p(20), p(22), p(24), p(30), p(6));
    g.fillStyle(shade(body, 1.2)).fillRect(p(23), p(28), p(8), p(8)).fillRect(p(33), p(38), p(8), p(8));
  } else {
    g.fillStyle(body).fillEllipse(p(32), p(36), p(22), p(30));
  }
  g.fillStyle(d.belly, 0.85).fillEllipse(p(32), p(38), p(9), p(20));

  // 머리
  g.fillStyle(shade(body, 1.12)).fillCircle(p(32), p(18), p(9));
  // 뿔
  const horn = id === 'blue' ? 0xe3f4ff : id === 'white' || id === 'yellow' ? 0xd9b44a : id === 'stone' ? 0x6e5a44 : 0x8a6a4a;
  g.fillStyle(horn).fillTriangle(p(25), p(14), p(28), p(12), p(23), p(4)).fillTriangle(p(39), p(14), p(36), p(12), p(41), p(4));
  // 눈
  const eye = { red: 0xffd34d, blue: 0x4fc3f7, yellow: 0xff8f00, green: 0xb388ff, white: 0xffc107, black: 0xd1a3ff, stone: 0xffb300, wind: 0x26a69a, water: 0x0277bd, arcane: 0xff80ab, sand: 0xff8f00, steel: 0xff6d00, bloom: 0xc2185b, howl: 0xe3f2fd, crimson: 0xffd54f, mirror: 0x4fc3f7, chrono: 0x7cf2c4, void: 0xbfe9ff, aurora: 0xff8de8, gears: 0x80cbc4, silva: 0xc5e1a5, forge: 0xff7043, crystal: 0xe1f5fe, bahamut: 0xffd54f , nd2a: 0xffd34d, nd2b: 0xffb300, nd2c: 0xc6e86a }[id]!;
  g.fillStyle(eye).fillCircle(p(28), p(17), p(2)).fillCircle(p(36), p(17), p(2));

  // 속성 장식
  switch (id) {
    case 'blue': // 등의 얼음 결정
      g.fillStyle(0xffffff, 0.9);
      for (let i = 0; i < 3; i++) g.fillTriangle(p(29), p(28 + i * 7), p(35), p(28 + i * 7), p(32), p(22 + i * 7));
      break;
    case 'yellow': // 날개의 번개 무늬
      g.lineStyle(p(2), 0xfffde7, 1);
      g.lineBetween(p(8), p(22), p(14), p(28)).lineBetween(p(14), p(28), p(10), p(32)).lineBetween(p(10), p(32), p(18), p(38));
      g.lineBetween(p(56), p(22), p(50), p(28)).lineBetween(p(50), p(28), p(54), p(32)).lineBetween(p(54), p(32), p(46), p(38));
      break;
    case 'green': // 보라 독 반점
      g.fillStyle(d.accent).fillCircle(p(27), p(32), p(2.5)).fillCircle(p(37), p(40), p(2.5)).fillCircle(p(30), p(46), p(2)).fillCircle(p(12), p(26), p(2.5)).fillCircle(p(52), p(26), p(2.5));
      break;
    case 'white': // 금빛 후광
      g.lineStyle(p(2), d.accent, 1).strokeCircle(p(32), p(18), p(12));
      break;
    case 'black': // 보랏빛 눈 주변 불꽃
      g.fillStyle(d.accent, 0.5).fillCircle(p(32), p(36), p(4));
      break;
    case 'stone': // 이끼
      g.fillStyle(d.accent).fillCircle(p(24), p(24), p(3)).fillCircle(p(42), p(30), p(2.5)).fillCircle(p(12), p(20), p(2.5)).fillCircle(p(52), p(36), p(2.5));
      g.fillStyle(0xffffff).fillCircle(p(25), p(23), p(1));
      break;
    case 'wind': // 소용돌이
      g.lineStyle(p(1.5), d.accent, 0.9);
      g.beginPath().arc(p(32), p(36), p(18), 0.4, 2.2).strokePath();
      g.beginPath().arc(p(32), p(36), p(18), 3.5, 5.3).strokePath();
      break;
    case 'water': // 물방울
      g.fillStyle(0xe1f5fe, 0.9).fillCircle(p(10), p(46), p(2.5)).fillCircle(p(54), p(48), p(2)).fillCircle(p(48), p(54), p(1.5));
      break;
    case 'sand': // 날개 끝 모래 알갱이 + 이마 고글
      g.fillStyle(0xf1e0c0, 0.9).fillCircle(p(4), p(16), p(1.6)).fillCircle(p(7), p(12), p(1.2)).fillCircle(p(60), p(16), p(1.6)).fillCircle(p(57), p(12), p(1.2));
      g.fillStyle(d.accent).fillRect(p(26), p(12), p(12), p(3));
      break;
    case 'steel': // 판갑 이음매(주황)와 꼬리 원반
      g.lineStyle(p(1.5), d.accent, 1).lineBetween(p(24), p(30), p(40), p(30)).lineBetween(p(24), p(38), p(40), p(38));
      g.fillStyle(0xc9d0d6).fillCircle(p(32), p(60), p(4));
      g.fillStyle(d.accent).fillCircle(p(32), p(60), p(1.5));
      break;
    case 'bloom': // 등의 꽃봉오리와 잎
      g.fillStyle(d.accent).fillEllipse(p(14), p(30), p(10), p(5)).fillEllipse(p(50), p(30), p(10), p(5));
      g.fillStyle(0xf8bbd0).fillCircle(p(32), p(34), p(5));
      g.fillStyle(0xfff59d).fillCircle(p(32), p(34), p(2));
      break;
    case 'howl': // 목의 은색 음파 무늬
      g.lineStyle(p(1.5), d.accent, 0.9);
      g.beginPath().arc(p(32), p(18), p(12), 0.3, 1.2).strokePath();
      g.beginPath().arc(p(32), p(18), p(12), 1.9, 2.8).strokePath();
      break;
    case 'crimson': // 검은 줄무늬와 금빛 초승달 꼬리
      g.lineStyle(p(1.5), 0x1a0a10, 0.8).lineBetween(p(24), p(32), p(40), p(32)).lineBetween(p(25), p(40), p(39), p(40));
      g.fillStyle(d.accent).fillCircle(p(32), p(60), p(3));
      break;
    case 'mirror': // 거울 조각 반짝임
      g.fillStyle(0xffffff, 0.9).fillTriangle(p(10), p(24), p(14), p(18), p(16), p(26)).fillTriangle(p(50), p(26), p(54), p(18), p(56), p(24));
      g.fillStyle(d.accent, 0.8).fillTriangle(p(29), p(16), p(32), p(10), p(35), p(16));
      break;
    case 'chrono': // 등의 톱니 고리
      g.lineStyle(p(2), d.accent, 1).strokeCircle(p(32), p(34), p(8));
      g.lineStyle(p(1.5), 0xe0a14a, 1).lineBetween(p(32), p(34), p(32), p(28)).lineBetween(p(32), p(34), p(36), p(35));
      break;
    case 'void': // 가슴 검은 구슬과 빛 고리
      g.fillStyle(0x000000).fillCircle(p(32), p(36), p(4));
      g.lineStyle(p(1.5), d.accent, 1).strokeEllipse(p(32), p(36), p(20), p(7));
      break;
    case 'aurora': // 날개 극광 띠
      g.fillStyle(0x7cf2c4, 0.8).fillTriangle(p(32), p(30), p(6), p(18), p(10), p(26)).fillTriangle(p(32), p(30), p(58), p(18), p(54), p(26));
      g.fillStyle(0xff8de8, 0.7).fillTriangle(p(32), p(32), p(8), p(26), p(12), p(32)).fillTriangle(p(32), p(32), p(56), p(26), p(52), p(32));
      break;
    // ── 신규 4묶음(2026-11-27, 그림이 오기 전 임시 도형) ──
    case 'gears': // 등의 톱니바퀴 두 개
      g.lineStyle(p(2), d.accent, 1).strokeCircle(p(26), p(34), p(5)).strokeCircle(p(38), p(36), p(4));
      g.fillStyle(0x5d4037).fillCircle(p(26), p(34), p(1.5)).fillCircle(p(38), p(36), p(1.2));
      break;
    case 'silva': // 머리의 나뭇가지 뿔과 잎
      g.lineStyle(p(1.5), 0x6d4c41, 1).lineBetween(p(28), p(12), p(24), p(4)).lineBetween(p(36), p(12), p(40), p(4));
      g.fillStyle(0x9ccc65).fillCircle(p(24), p(5), p(2)).fillCircle(p(40), p(5), p(2)).fillCircle(p(14), p(30), p(2.5)).fillCircle(p(50), p(30), p(2.5));
      break;
    case 'forge': // 꼬리 망치와 달아오른 가슴
      g.fillStyle(0x9e9e9e).fillRect(p(29), p(54), p(6), p(4));
      g.fillStyle(0x6d4c41).fillRect(p(31), p(48), p(2), p(7));
      g.fillStyle(d.accent, 0.9).fillCircle(p(32), p(36), p(3));
      break;
    case 'crystal': // 등의 수정 가시
      g.fillStyle(0xb2ebf2).fillTriangle(p(28), p(30), p(30), p(20), p(32), p(30)).fillTriangle(p(32), p(34), p(34), p(24), p(36), p(34));
      g.fillStyle(0xffffff, 0.8).fillTriangle(p(29), p(28), p(30), p(23), p(31), p(28));
      break;
    case 'bahamut': // 금빛 왕관 뿔과 가슴 빛
      g.fillStyle(d.accent).fillTriangle(p(28), p(10), p(30), p(2), p(32), p(10)).fillTriangle(p(32), p(10), p(34), p(2), p(36), p(10));
      g.fillStyle(0xfff59d, 0.9).fillCircle(p(32), p(36), p(3.5));
      break;
    case 'arcane': // 마법 결정과 고리
      g.lineStyle(p(1.5), d.accent, 0.9).strokeEllipse(p(32), p(36), p(44), p(14));
      g.fillStyle(0xe1bee7).fillTriangle(p(8), p(30), p(12), p(24), p(16), p(30)).fillTriangle(p(48), p(30), p(52), p(24), p(56), p(30));
      g.fillStyle(0xffffff).fillCircle(p(10), p(44), p(1.2)).fillCircle(p(54), p(44), p(1.2));
      break;
  }
}

/** 투사체 그림: 오른쪽(+x)을 향하게 그린다(발사 방향으로 회전) */
function drawBolts(g: Phaser.GameObjects.Graphics): void {
  g.clear(); // 얼음탄: 결정
  g.fillStyle(0x8fd3ff).fillTriangle(0, 4, 0, 14, 24, 9);
  g.fillStyle(0xe6f7ff).fillTriangle(3, 7, 3, 11, 18, 9);
  g.generateTexture('bolt-ice', 24, 18);
  g.clear(); // 번개탄: 지그재그
  g.lineStyle(4, 0xfff176, 1).beginPath().moveTo(0, 9).lineTo(8, 3).lineTo(14, 13).lineTo(24, 7).strokePath();
  g.lineStyle(2, 0xffffff, 1).beginPath().moveTo(0, 9).lineTo(8, 3).lineTo(14, 13).lineTo(24, 7).strokePath();
  g.generateTexture('bolt-lightning', 24, 16);
  g.clear(); // 독액탄
  g.fillStyle(0x7cb342).fillCircle(10, 9, 8);
  g.fillStyle(0xb388ff).fillCircle(11, 8, 3.5);
  g.generateTexture('bolt-poison', 20, 18);
  g.clear(); // 빛탄
  g.fillStyle(0xfff3c4, 0.5).fillCircle(11, 11, 11);
  g.fillStyle(0xffffff).fillCircle(11, 11, 6);
  g.fillStyle(0xffd54f).fillRect(14, 10, 8, 2);
  g.generateTexture('bolt-light', 22, 22);
  g.clear(); // 암흑탄(1.0.5 제작자: 너무 작고 어두운 바닥에서 안 보임 → 20px → 44px, 밝은 보라 빛 + 연보라 테두리. 판정은 BasicAttack 9×scale 그대로)
  g.fillStyle(0xc39bff, 0.22).fillCircle(22, 22, 22); // 바깥 빛
  g.fillStyle(0xb388ff, 0.45).fillCircle(22, 22, 17);
  g.fillStyle(0x2a0f45, 1).fillCircle(22, 22, 12); // 어두운 핵
  g.lineStyle(3.5, 0xeedcff, 1).strokeCircle(22, 22, 12); // 밝은 테두리(어두운 바닥에서도 보이게)
  g.lineStyle(2.5, 0xc39bff, 1).beginPath().arc(22, 22, 7, -2.4, 0.6).strokePath(); // 소용돌이
  g.fillStyle(0xffffff, 1).fillCircle(26, 17, 3); // 반짝임
  g.generateTexture('bolt-dark', 44, 44);
  g.clear(); // 바위탄
  g.fillStyle(0x8d6e63).fillPoints([new Phaser.Math.Vector2(2, 8), new Phaser.Math.Vector2(8, 1), new Phaser.Math.Vector2(18, 3), new Phaser.Math.Vector2(21, 12), new Phaser.Math.Vector2(12, 19), new Phaser.Math.Vector2(3, 16)], true);
  g.fillStyle(0xbcaaa4).fillCircle(9, 7, 3);
  g.generateTexture('bolt-rock', 22, 20);
  g.clear(); // 바람 칼날: 초승달
  g.lineStyle(5, 0x5ed6b4, 1).beginPath().arc(4, 10, 13, -1.0, 1.0).strokePath();
  g.lineStyle(2, 0xe0fff6, 1).beginPath().arc(4, 10, 13, -0.9, 0.9).strokePath();
  g.generateTexture('bolt-wind', 20, 20);
  g.clear(); // 물탄: 물방울
  g.fillStyle(0x29b6f6).fillCircle(9, 9, 8).fillTriangle(9, 1, 9, 17, 24, 9);
  g.fillStyle(0xe1f5fe).fillCircle(7, 7, 3);
  g.generateTexture('bolt-water', 24, 18);
  g.clear(); // 마력탄: 별빛 구슬
  g.fillStyle(0xea80fc, 0.5).fillCircle(10, 10, 10);
  g.fillStyle(0xb388ff).fillCircle(10, 10, 6);
  g.fillStyle(0xffffff).fillTriangle(10, 4, 12, 10, 8, 10).fillTriangle(10, 16, 12, 10, 8, 10);
  g.generateTexture('bolt-arcane', 20, 20);
  // ── 신규 1묶음 ──
  g.clear(); // 모래 산탄: 작은 모래 알갱이 뭉치
  g.fillStyle(0xd8b27a).fillCircle(8, 7, 6);
  g.fillStyle(0xf1e0c0).fillCircle(13, 8, 3).fillCircle(5, 4, 2);
  g.fillStyle(0xc8643c).fillCircle(10, 10, 2);
  g.generateTexture('bolt-sand', 18, 14);
  g.clear(); // 강철 원반: 톱니 원판
  g.fillStyle(0x9aa3ad).fillCircle(12, 12, 11);
  g.fillStyle(0xc9d0d6).fillCircle(12, 12, 7);
  g.fillStyle(0xff8a2a).fillCircle(12, 12, 3);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    g.fillStyle(0x6d747c).fillTriangle(12 + Math.cos(a) * 9, 12 + Math.sin(a) * 9, 12 + Math.cos(a + 0.3) * 12, 12 + Math.sin(a + 0.3) * 12, 12 + Math.cos(a - 0.2) * 12, 12 + Math.sin(a - 0.2) * 12);
  }
  g.generateTexture('bolt-steel', 24, 24);
  g.clear(); // 씨앗: 분홍 꽃씨
  g.fillStyle(0x7cb342).fillEllipse(9, 9, 14, 10);
  g.fillStyle(0xf48fb1).fillCircle(9, 9, 4);
  g.generateTexture('bolt-seed', 18, 18);
  // ── 신규 2묶음 ──
  g.clear(); // 음파(카드 아이콘 대용)
  g.lineStyle(3, 0x8fa8ff, 1).strokeCircle(10, 10, 8);
  g.lineStyle(2, 0xffffff, 0.8).strokeCircle(10, 10, 4);
  g.generateTexture('bolt-sound', 20, 20);
  g.clear(); // 진홍 낫(초승달)
  g.lineStyle(5, 0xc2185b, 1).beginPath().arc(4, 12, 14, -1.1, 1.1).strokePath();
  g.lineStyle(2, 0xffd54f, 1).beginPath().arc(4, 12, 14, -0.9, 0.9).strokePath();
  g.generateTexture('bolt-crescent', 22, 24);
  g.clear(); // 반사 광탄(프리즘)
  g.fillStyle(0x9be7ff, 0.5).fillCircle(11, 11, 10);
  g.fillStyle(0xffffff).fillTriangle(11, 3, 18, 11, 11, 19).fillTriangle(11, 3, 4, 11, 11, 19);
  g.fillStyle(0xff80ab, 0.8).fillCircle(13, 9, 2);
  g.generateTexture('bolt-prism', 22, 22);
  // ── 신규 3묶음 ──
  g.clear(); // 시곗바늘 화살
  g.fillStyle(0xe0a14a).fillRect(0, 5, 18, 3);
  g.fillStyle(0x1f2d5c).fillTriangle(16, 1, 16, 11, 26, 6);
  g.generateTexture('bolt-clock', 26, 12);
  g.clear(); // 중력 구슬
  g.fillStyle(0x7c4dff, 0.5).fillCircle(12, 12, 12);
  g.fillStyle(0x0b0b12).fillCircle(12, 12, 8);
  g.lineStyle(2, 0xbfe9ff, 1).strokeCircle(12, 12, 8);
  g.generateTexture('bolt-void', 24, 24);
  g.clear(); // 분광 빛살
  g.fillStyle(0x7cf2c4, 0.6).fillEllipse(12, 7, 24, 10);
  g.fillStyle(0xff8de8, 0.8).fillEllipse(14, 7, 12, 5);
  g.fillStyle(0xffffff).fillCircle(18, 7, 2.5);
  g.generateTexture('bolt-aurora', 24, 14);
  // ── 신규 4묶음(2026-11-27) ──
  g.clear(); // 포탄(기어스, 청록·은 — 확정 초상 색): 은빛 탄 + 주황 불꼬리
  g.fillStyle(0xff9800, 0.55).fillEllipse(5, 8, 10, 6);
  g.fillStyle(0xcfd8dc).fillEllipse(12, 8, 10, 8);
  g.fillStyle(0xffffff).fillCircle(14, 6, 2);
  g.generateTexture('bolt-gear', 20, 16);
  g.clear(); // 소형 포탑(기어스): 청록 받침 + 은빛 포신(오른쪽) — 그림(turret-gear)이 오면 교체
  g.fillStyle(0x00695c).fillCircle(20, 20, 14);
  g.lineStyle(3, 0xcfd8dc, 1).strokeCircle(20, 20, 14);
  g.fillStyle(0xb0bec5).fillRect(20, 16, 18, 8);
  g.fillStyle(0x4db6ac).fillCircle(20, 20, 6);
  g.generateTexture('turret-gear', 40, 40);
  g.clear(); // 잎(실바 식물이 쏘는 잎)
  g.fillStyle(0x7cb342).fillEllipse(11, 6, 20, 9);
  g.fillStyle(0xc5e1a5).fillEllipse(13, 5, 10, 3);
  g.lineStyle(1, 0x33691e, 1).lineBetween(2, 6, 20, 6);
  g.generateTexture('bolt-leaf', 22, 12);
  g.clear(); // 식물(실바가 소환) — 그림(plant-silva)이 오면 교체
  g.fillStyle(0x000000, 0.25).fillEllipse(18, 33, 24, 7);
  g.fillStyle(0x6d4c41).fillRect(16, 16, 4, 17);
  g.fillStyle(0x7cb342).fillEllipse(10, 18, 14, 8).fillEllipse(26, 15, 14, 8);
  g.fillStyle(0x9ccc65).fillCircle(18, 10, 8);
  g.fillStyle(0xf8bbd0).fillCircle(18, 9, 3);
  g.generateTexture('plant-silva-shape', 36, 36);
  g.clear(); // 나뭇가지 탄(실바)
  g.fillStyle(0x6d4c41).fillRect(0, 5, 20, 4);
  g.fillStyle(0x9ccc65).fillEllipse(20, 7, 8, 6).fillEllipse(8, 3, 6, 4);
  g.generateTexture('bolt-branch', 24, 14);
  g.clear(); // 망치(포지)
  g.fillStyle(0x6d4c41).fillRect(0, 10, 16, 4);
  g.fillStyle(0x9e9e9e).fillRect(14, 2, 12, 20);
  g.fillStyle(0xff7043, 0.9).fillRect(24, 4, 2, 16);
  g.generateTexture('bolt-hammer', 28, 24);
  g.clear(); // 수정 창(크리스탈)
  g.fillStyle(0x4dd0e1).fillTriangle(0, 4, 0, 10, 30, 7);
  g.fillStyle(0xe1f5fe).fillTriangle(4, 6, 4, 8, 24, 7);
  g.generateTexture('bolt-crystal', 30, 14);
  g.clear(); // 브레스(바하무트, 카드 아이콘 대용)
  g.fillStyle(0xffd54f, 0.8).fillTriangle(0, 10, 22, 0, 22, 20);
  g.fillStyle(0xfff59d).fillTriangle(4, 10, 18, 5, 18, 15);
  g.generateTexture('bolt-breath', 24, 20);
}

/** 드래곤 64px(전투) · 192px(UI 초상) + 투사체 */
export function makeDragonTextures(scene: Phaser.Scene): void {
  const g = scene.add.graphics();
  for (const id of DRAGON_ORDER) {
    drawDragon(g, DRAGONS[id], 1);
    g.generateTexture(`dragon-${id}`, 64, 64);
    // 초상은 기획자 그림(public/art/portrait-*.webp)을 먼저 읽었으면 그대로 쓰고, 없을 때만 도형으로
    if (!scene.textures.exists(`portrait-${id}`)) {
      drawDragon(g, DRAGONS[id], 3);
      g.generateTexture(`portrait-${id}`, 192, 192);
    }
  }
  drawBolts(g);
  g.destroy();
  applyProjectileArt(scene);
}

/**
 * 신규 7종 탄 그림(19차분, public/art/proj/, 256px)이 읽혀 있으면 같은 키(bolt-*)의 도형 그림을 그 그림으로 바꾼다.
 * 크기: 그림에 빛 꼬리·잔광까지 들어 있어 예전 도형보다 크게 만들어야 본체가 비슷하게 보인다(화면 크기·충돌 판정은 그대로).
 * 하울 고리·크림슨 베기는 BasicAttack이 fx-sound-ring·fx-crimson-slash를 직접 쓴다.
 */
export const PROJECTILE_ART: [bolt: string, art: string, size: number, h?: number][] = [
  // 12/23 제작자: 도형으로 남아 있던 3종(레드 화염탄·빙하·아케인). 있던 전투 그림(fx-fireball·fx-ice-shard·fx-arcane-bolt)을 탄 크기로 잘라 씀
  ['fireball', 'proj-red', 44, 26],
  ['bolt-ice', 'proj-blue', 44, 30],
  ['bolt-arcane', 'proj-arcane', 46, 24],
  ['bolt-aurora', 'proj-aurora', 44],
  ['bolt-prism', 'proj-mirror', 40],
  ['bolt-clock', 'proj-chrono', 46],
  ['bolt-void', 'proj-void', 42],
  ['bolt-sand', 'proj-sand', 32],
  ['bolt-steel', 'proj-steel', 34],
  ['bolt-seed', 'proj-bloom', 34],
  // 신규 5종 전투 이펙트(2026-11-28 제작자 ChatGPT, scripts/process_art_newdragons_fx.py). 포탑·식물은 탄이 아니지만 같은 방식으로 작은 그림을 만든다
  ['bolt-gear', 'proj-gears', 30],
  ['turret-gear', 'proj-turret', 50],
  ['turret-gear-2', 'proj-turret2', 56],
  ['bolt-leaf', 'proj-silva', 32],
  ['plant-silva', 'proj-plant', 48],
  ['bolt-hammer', 'proj-forge', 42],
  ['bolt-crystal', 'proj-crystal', 44],
];

export function applyProjectileArt(scene: Phaser.Scene): void {
  for (const [bolt, art, size, h = size] of PROJECTILE_ART) {
    if (!scene.textures.exists(art)) continue;
    const src = scene.textures.get(art).getSourceImage() as CanvasImageSource;
    if (scene.textures.exists(bolt)) scene.textures.remove(bolt);
    const tex = scene.textures.createCanvas(bolt, size, h);
    if (!tex) continue;
    const ctx = tex.getContext();
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(src, 0, 0, size, h);
    tex.refresh();
  }
}
