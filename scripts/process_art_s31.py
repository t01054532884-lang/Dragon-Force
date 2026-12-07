"""31~35 「태엽 성채」 그림 27장(2026-12-07, 제작자 GPT 납품: art-src/gpt-31-35).
보스 512 · 엘리트 384 · 일반 256(투명 여백을 잘라 가장 긴 변을 꽉 채움, 21~30과 같은 규칙), 로비 1080×1920 jpg, 바닥 512 webp.
실행: py -I scripts/process_art_s31.py <원본 폴더>
"""
import sys
from pathlib import Path
from PIL import Image

SRC = Path(sys.argv[1])
ROOT = Path(__file__).resolve().parent.parent
ENEMY = ROOT / 'public' / 'art' / 'enemy'
STAGE = ROOT / 'public' / 'art' / 'stage'
BOSS = {'cogran', 'boilak', 'arma', 'tempolic', 'brassbell'}
ELITE = {'steam_hammer', 'gear_thrower', 'boiler_giant', 'steam_mage', 'armory_chief', 'twin_blade_doll', 'second_hand', 'bell_ringer'}

def sprite(f, size):
    pad = max(4, size * 7 // 512)
    im = Image.open(f).convert('RGBA')
    a = im.split()[-1].point(lambda v: 0 if v < 12 else v)
    im.putalpha(a)
    im = im.crop(a.getbbox())
    s = (size - pad * 2) / max(im.size)
    im = im.resize((max(1, round(im.width * s)), max(1, round(im.height * s))), Image.LANCZOS)
    out = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    out.paste(im, ((size - im.width) // 2, (size - im.height) // 2), im)
    return out

for f in sorted(SRC.glob('art-e-*.png')):
    id = f.stem[len('art-e-'):]
    size = 512 if id in BOSS else 384 if id in ELITE else 256
    sprite(f, size).save(ENEMY / f'art-e-{id}.webp', 'WEBP', quality=88, method=6)
    print(id, size)
Image.open(SRC / 'lobby-bg-31.png').convert('RGB').resize((1080, 1920), Image.LANCZOS).save(STAGE / 'lobby-bg-31.jpg', 'JPEG', quality=82, optimize=True)
Image.open(SRC / 'floor-s31.png').convert('RGB').resize((512, 512), Image.LANCZOS).save(STAGE / 'floor-s31.webp', 'WEBP', quality=88, method=6)
print('lobby, floor ok')
