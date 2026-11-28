"""1.0.5 전투 스킬 10종 그림(제작자 GPT 초안 v2, art-src/combat-skills-1129/combat-skills-20-assets-v2.zip) → public/art.

사용: py -3 scripts/process_art_skills10.py <압축을 푼 폴더>
- 아이콘 10장: 투명 여백을 잘라 정사각형(여백 2px)으로 맞춘 뒤 256 WebP → public/art/skill/skill-<게임 아이디>.webp
  (배지 크기가 그림마다 달라 — 회오리·균열이 작음 — 잘라서 같은 크기로)
- 효과 10장: 투명 여백을 잘라 쓰는 크기에 맞춰 줄임 → public/art/fx/<키>.webp (띠·사슬·균열은 가로로 긴 그림)
"""
import sys
from pathlib import Path
from PIL import Image

SRC = Path(sys.argv[1])
OUT = Path(__file__).resolve().parent.parent / 'public' / 'art'

ICONS = {  # 요청서 파일 이름 → 게임 아이디
    'skill-venom_trail': 'venom', 'skill-shadow_tether': 'chain', 'skill-scale_aegis': 'aegis', 'skill-petrify_gaze': 'gaze',
    'skill-fang_snap': 'fang', 'skill-roaming_cyclone': 'cyclone', 'skill-ricochet_orb': 'ricochet', 'skill-wyrmling': 'wyrmling',
    'skill-fault_line': 'fault', 'skill-reverse_wave': 'reverse',
}
# 효과: (긴 변 최대 px) — 화면에서 쓰는 크기의 2배 안쪽
FX = {
    'fx-venom-trail': 512, 'fx-shadow-chain': 512, 'fx-fault-crack': 512,
    'fx-cyclone': 256, 'fx-fang-jaw': 256, 'fx-rock-pillar': 256, 'fx-thundercloud': 256,
    'fx-scale-shard': 128, 'fx-ricochet-orb': 128, 'fx-wyrmling': 160,
}


def trim(im: Image.Image) -> Image.Image:
    a = im.getchannel('A').point(lambda v: 255 if v > 8 else 0)
    box = a.getbbox()
    return im.crop(box) if box else im


def square(im: Image.Image, size: int, pad: int) -> Image.Image:
    w, h = im.size
    s = max(w, h)
    canvas = Image.new('RGBA', (s, s), (0, 0, 0, 0))
    canvas.paste(im, ((s - w) // 2, (s - h) // 2))
    inner = size - pad * 2
    canvas = canvas.resize((inner, inner), Image.LANCZOS)
    out = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    out.paste(canvas, (pad, pad))
    return out


def fit(im: Image.Image, longest: int) -> Image.Image:
    w, h = im.size
    k = longest / max(w, h)
    return im.resize((max(1, round(w * k)), max(1, round(h * k))), Image.LANCZOS) if k < 1 else im


(OUT / 'skill').mkdir(parents=True, exist_ok=True)
(OUT / 'fx').mkdir(parents=True, exist_ok=True)
for src, gid in ICONS.items():
    im = trim(Image.open(SRC / 'icons' / f'{src}.png').convert('RGBA'))
    square(im, 256, 2).save(OUT / 'skill' / f'skill-{gid}.webp', 'WEBP', quality=90, method=6)
    print('icon', gid)
for key, longest in FX.items():
    im = trim(Image.open(SRC / 'fx' / f'{key}.png').convert('RGBA'))
    out = fit(im, longest)
    out.save(OUT / 'fx' / f'{key}.webp', 'WEBP', quality=88, method=6)
    print('fx', key, out.size)
