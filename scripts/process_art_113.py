"""1.1.3 36~40단계 몬스터 그림 가공(개발 2팀, 2026-12-17).
원본: art-src/batch113/<아이디>.png — Higgsfield gpt_image_2_6 본 생성(1024x1024 투명, 요청서 docs/plan/36-40단계_Higgsfield그림요청서.md 4절)
결과: public/art/enemy/art-e-<아이디>.webp — 투명 여백을 잘라 정사각형 가운데 정렬. 보스 512 · 엘리트 384 · 일반 256(요청서 9절).
배경: art-src/batch113/floor-s36.png(1024 이음새 없는 타일) → public/art/stage/floor-s36.webp 512,
      art-src/batch113/lobby-bg-36.png(모델이 9:16이 없어 2:3, 688x1024) → 높이 1920에 맞춰 키우고 가운데 1080만 잘라 lobby-bg-36.jpg
      (양옆 약 105px씩 잘림 — 봉인문은 안쪽이라 남음. 기존 lobby-bg-30·31과 같은 1080x1920 JPG)
장비: art-src/batch113/equip/<아이디>.png(1024 투명) → public/art/equip/equip-item-<아이디>.webp 256(기존 equip-*-<등급> 아이콘과 같은 크기)
엔딩: art-src/batch113/ending-part1.png(688x1024) → 로비와 같은 방법으로 public/art/ending-part1.jpg 1080x1920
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


def backgrounds() -> None:
    stage = Path('public/art/stage')
    p = SRC / 'floor-s36.png'
    if p.exists():
        dst = stage / 'floor-s36.webp'
        Image.open(p).convert('RGB').resize((512, 512), Image.LANCZOS).save(dst, 'WEBP', quality=86, method=4)
        print(f'{dst} {dst.stat().st_size // 1024}KB')
    for name, dst in (('lobby-bg-36', stage / 'lobby-bg-36.jpg'), ('ending-part1', Path('public/art/ending-part1.jpg'))):
        p = SRC / f'{name}.png'
        if not p.exists():
            continue
        im = Image.open(p).convert('RGB')
        w = round(im.width * 1920 / im.height)
        im = im.resize((w, 1920), Image.LANCZOS)
        x = (w - 1080) // 2
        im.crop((x, 0, x + 1080, 1920)).save(dst, 'JPEG', quality=84, optimize=True, progressive=True)
        print(f'{dst} {dst.stat().st_size // 1024}KB')


def equipment() -> None:
    out = Path('public/art/equip')
    for p in sorted((SRC / 'equip').glob('*.png')):
        dst = out / f'equip-item-{p.stem}.webp'
        square_trim(Image.open(p).convert('RGBA'), 256).save(dst, 'WEBP', quality=88, method=4)
        print(f'{dst} {dst.stat().st_size // 1024}KB')


def main() -> None:
    backgrounds()
    equipment()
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
