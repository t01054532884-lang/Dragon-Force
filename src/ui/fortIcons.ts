import Phaser from 'phaser';

/**
 * 요새 강화 항목 아이콘 7종(2026-12-22, 관리자팀: 그림 도구 없이 코드 SVG).
 * 챕터 2 성벽 그림(연한 돌·진한 갈색 테두리)에 맞춘 색. 256×256, 투명 배경, 바닥 그림자 포함.
 * 장면 preload에서 preloadFortIcons → 텍스처 키 `fort-<id>`.
 */
/** 키는 data/fortress.ts FortId와 같음(1팀) */
export type FortIconId = 'wall' | 'repair' | 'plate' | 'lastScale' | 'depot' | 'map' | 'slot';

const INK = '#2a160c';
const OUT = `stroke="${INK}" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"`;
const SHADOW = '<ellipse cx="128" cy="232" rx="86" ry="12" fill="#000" opacity="0.35"/>';
const STONE = '<linearGradient id="stone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f1dfc6"/><stop offset="1" stop-color="#a98a6b"/></linearGradient>';
const STEEL = '<linearGradient id="steel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#eef3f8"/><stop offset="0.5" stop-color="#b6c2cf"/><stop offset="1" stop-color="#6d7a89"/></linearGradient>';
const WOOD = '<linearGradient id="wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9914f"/><stop offset="1" stop-color="#7a431d"/></linearGradient>';
const GOLD = '<linearGradient id="gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe58a"/><stop offset="1" stop-color="#c98612"/></linearGradient>';
const PLUS = (x: number, y: number) =>
  `<circle cx="${x}" cy="${y}" r="26" fill="#3fbf6a" ${OUT}/><path d="M${x - 12} ${y}h24M${x} ${y - 12}v24" stroke="#fff" stroke-width="8" stroke-linecap="round"/>`;

/** 비늘 무늬(방패 안) */
function scales(): string {
  let s = '';
  for (let r = 0; r < 7; r++) {
    const y = 74 + r * 24;
    for (let c = -1; c < 6; c++) {
      const x = 44 + c * 32 + (r % 2 ? 16 : 0);
      s += `<path d="M${x} ${y}a16 16 0 0 0 32 0" fill="none" stroke="#c9fbf3" stroke-width="4" opacity="0.55"/>`;
    }
  }
  return s;
}

const SVG: Record<FortIconId, string> = {
  // 성벽 보강: 성가퀴가 있는 돌벽 + 빨간 하트(최대 HP)
  wall: `<defs>${STONE}<linearGradient id="hp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff7a86"/><stop offset="1" stop-color="#c81e35"/></linearGradient></defs>${SHADOW}
    <path d="M36 100h26v-26h28v26h22v-26h28v26h22v-26h28v26h26v126H36z" fill="url(#stone)" ${OUT}/>
    <path d="M40 138h176M40 176h176M40 212h176M84 100v38M146 100v38M60 138v38M114 138v38M174 138v38M86 176v36M150 176v36" stroke="#7d6249" stroke-width="4" fill="none"/>
    <path d="M196 104C160 82 158 52 178 48c9-2 15 4 18 10 3-6 9-12 18-10 20 4 18 34-18 56z" fill="url(#hp)" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
    <path d="M176 60c4-4 10-4 12 0" stroke="#ffd0d5" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  // 수리 도구: 망치 + 스패너 엇갈림 + 초록 더하기
  repair: `<defs>${STEEL}${WOOD}<mask id="nut"><rect width="256" height="256" fill="#fff"/><rect x="-14" y="-40" width="28" height="44" fill="#000" transform="translate(128 128) rotate(45) translate(0 -62)"/></mask></defs>${SHADOW}
    <g transform="rotate(45 128 128)"><rect x="114" y="80" width="28" height="140" rx="14" fill="url(#steel)" ${OUT}/>
      <g mask="url(#nut)"><circle cx="128" cy="66" r="38" fill="url(#steel)" ${OUT}/></g></g>
    <g transform="rotate(-45 128 128)"><rect x="116" y="84" width="24" height="140" rx="10" fill="url(#wood)" ${OUT}/>
      <rect x="74" y="44" width="108" height="48" rx="12" fill="url(#steel)" ${OUT}/><path d="M86 56h80" stroke="#fff" stroke-width="5" opacity="0.7" stroke-linecap="round"/></g>
    ${PLUS(196, 196)}`,
  // 비늘 갑판: 청록 비늘 방패(받는 피해 감소)
  plate: `<defs><linearGradient id="sh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5fe0cf"/><stop offset="1" stop-color="#1c5f7a"/></linearGradient>
    <clipPath id="shc"><path d="M128 30l84 30v70c0 52-40 84-84 102-44-18-84-50-84-102V60z"/></clipPath>${GOLD}</defs>${SHADOW}
    <path d="M128 30l84 30v70c0 52-40 84-84 102-44-18-84-50-84-102V60z" fill="url(#sh)"/>
    <g clip-path="url(#shc)">${scales()}</g>
    <path d="M128 30l84 30v70c0 52-40 84-84 102-44-18-84-50-84-102V60z" fill="none" stroke="url(#gold)" stroke-width="12"/>
    <path d="M128 30l84 30v70c0 52-40 84-84 102-44-18-84-50-84-102V60z" fill="none" ${OUT}/>
    <path d="M70 70l58-20" stroke="#fff" stroke-width="6" opacity="0.5" stroke-linecap="round"/>`,
  // 최후의 비늘: 빛나는 금빛 비늘 한 장 + 반짝임
  lastScale: `<defs><radialGradient id="glow"><stop offset="0" stop-color="#fff3a8" stop-opacity="0.8"/><stop offset="1" stop-color="#ffb020" stop-opacity="0"/></radialGradient>
    <radialGradient id="sc" cx="0.4" cy="0.3" r="0.8"><stop offset="0" stop-color="#fff6c4"/><stop offset="0.45" stop-color="#f4b62c"/><stop offset="1" stop-color="#a8590a"/></radialGradient></defs>
    <circle cx="128" cy="124" r="112" fill="url(#glow)"/>${SHADOW}
    <path d="M128 34c58 0 86 56 68 116-14 46-46 72-68 82-22-10-54-36-68-82-18-60 10-116 68-116z" fill="url(#sc)" ${OUT}/>
    <path d="M128 60v150M128 92l-36 30M128 92l36 30M128 136l-30 28M128 136l30 28" stroke="#9a5208" stroke-width="5" fill="none" stroke-linecap="round" opacity="0.7"/>
    <path d="M92 70c10-10 24-14 36-14" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" opacity="0.8"/>
    <path d="M206 44l6 14 14 6-14 6-6 14-6-14-14-6 14-6z" fill="#fff8d0" stroke="${INK}" stroke-width="3"/>
    <path d="M48 176l4 10 10 4-10 4-4 10-4-10-10-4 10-4z" fill="#fff8d0" stroke="${INK}" stroke-width="3"/>`,
  // 전술 창고: 나무 상자 + 위로 튀어나온 전술 카드
  depot: `<defs>${WOOD}${GOLD}<linearGradient id="cd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7c6cff"/><stop offset="1" stop-color="#3a2a9a"/></linearGradient></defs>${SHADOW}
    <g transform="rotate(-12 128 90)"><rect x="92" y="26" width="76" height="104" rx="10" fill="url(#cd)" stroke="url(#gold)" stroke-width="8"/>
      <rect x="92" y="26" width="76" height="104" rx="10" fill="none" ${OUT}/>
      <path d="M130 52l8 18 20 2-15 13 4 20-17-10-17 10 4-20-15-13 20-2z" fill="#ffe58a" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/></g>
    <path d="M40 120c0-24 18-34 40-34h96c22 0 40 10 40 34z" fill="url(#wood)" ${OUT}/>
    <rect x="40" y="118" width="176" height="104" rx="10" fill="url(#wood)" ${OUT}/>
    <path d="M40 150h176" stroke="${INK}" stroke-width="6"/>
    <rect x="62" y="118" width="20" height="104" fill="url(#gold)" ${OUT}/><rect x="174" y="118" width="20" height="104" fill="url(#gold)" ${OUT}/>
    <rect x="110" y="138" width="36" height="40" rx="8" fill="url(#gold)" ${OUT}/><circle cx="128" cy="156" r="6" fill="${INK}"/>`,
  // 작전 지도: 양 끝이 말린 양피지 + 점선 길 + 빨간 X
  map: `<defs><linearGradient id="pa" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbedc6"/><stop offset="1" stop-color="#d7b276"/></linearGradient>${WOOD}</defs>${SHADOW}
    <path d="M52 62c26 8 50-8 76 0s50-8 76 0v136c-26-8-50 8-76 0s-50 8-76 0z" fill="url(#pa)" ${OUT}/>
    <path d="M70 176c20-18 30-40 56-44s34-30 42-56" stroke="#8a4b1e" stroke-width="6" stroke-dasharray="4 14" fill="none" stroke-linecap="round"/>
    <path d="M158 62l26 26M184 62l-26 26" stroke="#d2283c" stroke-width="12" stroke-linecap="round"/>
    <path d="M158 62l26 26M184 62l-26 26" stroke="${INK}" stroke-width="3" stroke-linecap="round" opacity="0.4"/>
    <circle cx="70" cy="176" r="10" fill="#3fbf6a" ${OUT}/>
    <path d="M96 110l8-18 8 18-8 6z" fill="#d2283c" stroke="${INK}" stroke-width="3"/>
    <rect x="36" y="52" width="24" height="156" rx="12" fill="url(#wood)" ${OUT}/><rect x="196" y="52" width="24" height="156" rx="12" fill="url(#wood)" ${OUT}/>`,
  // 카드 칸: 부채꼴 카드 3장 + 초록 더하기
  slot: `<defs>${GOLD}<linearGradient id="c1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a5d8c"/><stop offset="1" stop-color="#1f2742"/></linearGradient>
    <linearGradient id="c2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff9a4a"/><stop offset="1" stop-color="#b8361a"/></linearGradient></defs>${SHADOW}
    <g transform="rotate(-22 128 214)"><rect x="90" y="64" width="76" height="112" rx="10" fill="url(#c1)" ${OUT}/></g>
    <g transform="rotate(22 128 214)"><rect x="90" y="64" width="76" height="112" rx="10" fill="url(#c1)" ${OUT}/></g>
    <rect x="88" y="54" width="80" height="118" rx="10" fill="url(#c2)" stroke="url(#gold)" stroke-width="8"/>
    <rect x="88" y="54" width="80" height="118" rx="10" fill="none" ${OUT}/>
    <path d="M128 78c14 14 22 26 14 44-4 10-12 16-14 26-2-10-10-16-14-26-8-18 0-30 14-44z" fill="#ffe58a" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    ${PLUS(194, 194)}`,
};

export const FORT_ICON_IDS = Object.keys(SVG) as FortIconId[];

/** SVG 문자열(테스트·확인용) */
export function fortIconSvg(id: FortIconId): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256">${SVG[id]}</svg>`;
}

export function preloadFortIcons(scene: Phaser.Scene): void {
  for (const id of FORT_ICON_IDS) {
    const key = `fort-${id}`;
    if (scene.textures.exists(key)) continue;
    const b64 = btoa(unescape(encodeURIComponent(fortIconSvg(id))));
    scene.load.svg(key, `data:image/svg+xml;base64,${b64}`, { width: 256, height: 256 });
  }
}
