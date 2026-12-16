"""1.1.3 36~40단계 몬스터 그림 가공(개발 2팀, 2026-12-17).
원본: art-src/batch113/<아이디>.png — Higgsfield gpt_image_2_6 본 생성(1024x1024 투명, 요청서 docs/plan/36-40단계_Higgsfield그림요청서.md 4절)
결과: public/art/enemy/art-e-<아이디>.webp — 투명 여백을 잘라 정사각형 가운데 정렬. 보스 512 · 엘리트 384 · 일반 256(요청서 9절).
없는 원본은 건너뜀(묶음마다 고른 뒤 본 생성하므로 차례로 채워짐).
실행: py scripts/process_art_113.py
"""
from pathlib import Path
from PIL import Image

SRC = Path('art-src/batch113')
OUT = Path('public/art/enemy')
BOSS = ['grimward', 'resonar', 'vespera', 'oblivia', 'abyssor']
ELITE = ['gate_statue', 'chain_hunter', 'cave_weaver', 'stalagmite_brute', 'crypt_knight', 'bone_giant', 'mist_ferryman', 'drowned_titan']
NORMAL = ['chain_wraith', 'obsidian_beetle', 'seal_wisp', 'echo_bat', 'shard_crawler', 'lantern_shade',
          'bone_soldier', 'obsidian_golem', 'skull_caster', 'lethe_eel', 'mist_ghost', 'chain_reel']
SIZE = {**{n: 512 for n in BOSS}, **{n: 384 for n in ELITE}, **{n: 256 for n in NORMAL}}


def square_trim(im: Image.Image, size: int) -> Image.Image:
    # 거의 투명한 번짐(알파 8 이하)은 테두리 계산에서 뺀다
    alpha = im.getchannel('A').point(lambda a: 255 if a > 8 else 0)
    box = alpha.getbbox() or (0, 0, im.width, im.height)
    crop = im.crop(box)
    side = max(crop.width, crop.height)
    pad = int(side * 0.03)
    canvas = Image.new('RGBA', (side + pad * 2, side + pad * 2), (0, 0, 0, 0))
    canvas.alpha_composite(crop, ((canvas.width - crop.width) // 2, (canvas.height - crop.height) // 2))
    return canvas.resize((size, size), Image.LANCZOS)


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    for name, size in SIZE.items():
        p = SRC / f'{name}.png'
        if not p.exists():
            continue
        im = square_trim(Image.open(p).convert('RGBA'), size)
        dst = OUT / f'art-e-{name}.webp'
        im.save(dst, 'WEBP', quality=88, method=4)
        print(f'{dst} {size} {dst.stat().st_size // 1024}KB')


if __name__ == '__main__':
    main()
