"""
챕터 2 새 그림 48장(제작자 GPT, 2026-12-24) 1묶음 → 게임 그림.
사용: py scripts/process_art_ch2_48.py "<완성본_넣는곳 폴더>" [floors obstacles lobby cards]  (원본은 읽기만 함)

- floor-1~5(2048, 2×2: 왼위·오위·왼아래·오아래) → public/art/stage/floor-s<21~40>.webp 512 이음새 없는 무늬
  칸 경계가 섞이지 않게 칸마다 안쪽 INSET px를 버리고, 반 칸 밀어 겹친 그림과 섞어 이음새를 없앤다.
- pillar-1~5(투명, 2×2) → public/art/arena/obstacle-pillar-s<N>.webp 512×512(그림만 남기고 정사각형 가운데)
- wall-1·2(투명, 위→아래 줄) → public/art/arena/obstacle-rock-s<N>.webp 너비 768(가로로 긴 바위 자리). 22·24·29·36은 wall3()가 판정 비율 그림으로 덮어씀
- lobby-bg-33·34·35·37~40(1520×2688) → public/art/stage/lobby-bg-<N>.jpg 1080×1920
- card-01~12(흰 여백 있는 2×2) → public/art/card/up-<드래곤 id>-<1|2>.webp 256×256
"""
import sys
from pathlib import Path

from PIL import Image, ImageChops, ImageFilter

SRC = Path(sys.argv[1])
STAGE = Path('public/art/stage')
ARENA = Path('public/art/arena')
CARD = Path('public/art/card')
INSET = 18

FLOORS = {1: [21, 22, 23, 24], 2: [25, 26, 27, 28], 3: [29, 30, 31, 32], 4: [33, 34, 35, 36], 5: [37, 38, 39, 40]}
PILLARS = {1: [21, 22, 23, 24], 2: [25, 26, 28, 29], 3: [30, 31, 32, 33], 4: [34, 35, 36, 37], 5: [38, 39, 40]}
WALLS = {1: [22, 24, 27, 29], 2: [32, 36, 37]}
LOBBY = [33, 34, 35, 37, 38, 39, 40]
# 기획서 순서: 위 줄 = 앞 드래곤(왼쪽, 오른쪽), 아래 줄 = 뒤 드래곤. 각 줄의 왼쪽이 1번 칸(UNIQUE slot 1)
CARDS = {
    1: ('gears', 'arcane'), 2: ('aurora', 'chrono'), 3: ('void', 'bahamut'), 4: ('blue', 'forge'),
    5: ('crystal', 'crimson'), 6: ('wind', 'silva'), 7: ('mirror', 'bloom'), 8: ('howl', 'sand'),
    9: ('white', 'black'), 10: ('stone', 'water'), 11: ('steel', 'green'), 12: ('red', 'yellow'),
}
# 레드만 기획서 순서(화상, 지옥 화염탄)와 코드 1번 칸(UNIQUE_ONE red = red-blast 지옥 화염탄)이 반대
SWAP = {'red'}


def quads(im: Image.Image) -> list[Image.Image]:
    w, h = im.size
    return [im.crop((x, y, x + w // 2, y + h // 2)) for y in (0, h // 2) for x in (0, w // 2)]


def seamless(tile: Image.Image) -> Image.Image:
    w, h = tile.size
    rolled = ImageChops.offset(tile, w // 2, h // 2)
    # 가장자리로 갈수록 rolled(가운데가 이어진 그림)를 쓰는 마스크
    mask = Image.new('L', (w, h))
    px = mask.load()
    for y in range(h):
        dy = abs(y - h / 2) / (h / 2)
        for x in range(w):
            dx = abs(x - w / 2) / (w / 2)
            d = max(dx, dy)
            px[x, y] = int(255 * min(1.0, max(0.0, (d - 0.55) / 0.4)))
    return Image.composite(rolled, tile, mask)


def floors() -> None:
    for n, stages in FLOORS.items():
        for q, s in zip(quads(Image.open(SRC / f'floor-{n}.png').convert('RGB')), stages):
            w, h = q.size
            t = q.crop((INSET, INSET, w - INSET, h - INSET)).resize((512, 512), Image.LANCZOS)
            seamless(t).save(STAGE / f'floor-s{s}.webp', 'WEBP', quality=86, method=6)


def trim_alpha(im: Image.Image) -> Image.Image:
    a = im.getchannel('A').point(lambda v: 255 if v > 16 else 0)
    box = a.getbbox()
    return im.crop(box) if box else im


def fit_square(im: Image.Image, size: int, pad: float = 0.03) -> Image.Image:
    im = trim_alpha(im)
    side = int(max(im.size) * (1 + pad * 2))
    c = Image.new('RGBA', (side, side), (0, 0, 0, 0))
    c.alpha_composite(im, ((side - im.width) // 2, (side - im.height) // 2))
    return c.resize((size, size), Image.LANCZOS)


def obstacles() -> None:
    for n, stages in PILLARS.items():
        for q, s in zip(quads(Image.open(SRC / f'pillar-{n}.png').convert('RGBA')), stages):
            fit_square(q, 512).save(ARENA / f'obstacle-pillar-s{s}.webp', 'WEBP', quality=88, method=6)
    for n, stages in WALLS.items():
        im = Image.open(SRC / f'wall-{n}.png').convert('RGBA')
        # 줄 나누기: 알파가 있는 행 구간
        a = im.getchannel('A').point(lambda v: 255 if v > 16 else 0)
        rows = [a.crop((0, y, im.width, y + 1)).getbbox() is not None for y in range(im.height)]
        bands, start = [], None
        for y, on in enumerate(rows + [False]):
            if on and start is None:
                start = y
            elif not on and start is not None:
                if y - start > 40:
                    bands.append((start, y))
                start = None
        assert len(bands) == len(stages), (n, bands)
        for (y0, y1), s in zip(bands, stages):
            piece = trim_alpha(im.crop((0, y0, im.width, y1)))
            h = round(piece.height * 768 / piece.width)
            piece.resize((768, h), Image.LANCZOS).save(ARENA / f'obstacle-rock-s{s}.webp', 'WEBP', quality=88, method=6)


def lobby() -> None:
    for s in LOBBY:
        im = Image.open(SRC / f'lobby-bg-{s}.png').convert('RGB')
        w = round(im.width * 1920 / im.height)
        im = im.resize((w, 1920), Image.LANCZOS)
        x = (w - 1080) // 2
        im.crop((x, 0, x + 1080, 1920)).save(STAGE / f'lobby-bg-{s}.jpg', 'JPEG', quality=78, optimize=True, progressive=True)


def card_cells(im: Image.Image) -> list[Image.Image]:
    """흰 여백(칸 사이·둘레)을 뺀 네 칸"""
    g = im.convert('L')
    w, h = im.size

    def runs(profile: list[float]) -> list[tuple[int, int]]:
        out, start = [], None
        for i, v in enumerate(profile + [255]):
            dark = v < 235
            if dark and start is None:
                start = i
            elif not dark and start is not None:
                if i - start > w // 8:
                    out.append((start, i))
                start = None
        return out

    colp = [sum(g.crop((x, 0, x + 1, h)).resize((1, 64)).get_flattened_data()) / 64 for x in range(w)]
    rowp = [sum(g.crop((0, y, w, y + 1)).resize((64, 1)).get_flattened_data()) / 64 for y in range(h)]
    xs, ys = runs(colp), runs(rowp)
    assert len(xs) == 2 and len(ys) == 2, (xs, ys)
    m = 6  # 흰 테두리 섞인 가장자리 몇 px 버림
    return [im.crop((x0 + m, y0 + m, x1 - m, y1 - m)) for (y0, y1) in ys for (x0, x1) in xs]


def cards() -> None:
    CARD.mkdir(parents=True, exist_ok=True)
    for n, (a, b) in CARDS.items():
        cells = card_cells(Image.open(SRC / f'card-{n:02d}.png').convert('RGB'))
        for d, (l, r) in ((a, cells[0:2]), (b, cells[2:4])):
            one, two = (r, l) if d in SWAP else (l, r)
            for slot, c in ((1, one), (2, two)):
                side = min(c.size)
                c = c.crop(((c.width - side) // 2, (c.height - side) // 2, (c.width + side) // 2, (c.height + side) // 2))
                c.resize((256, 256), Image.LANCZOS).save(CARD / f'up-{d}-{slot}.webp', 'WEBP', quality=86, method=6)


# 2묶음: 챕터 2 전투에서만 읽는 효과 그림(src/dev/ch2NewArt.ts CH2_NEW_FX). 챕터 1에서도 보이는 fx-debris·fx-ricochet-orb·
# fx-sound-ring·sigil-*과 쓰는 곳이 없는 fx-enemy-shot은 넣지 않음(관리자팀 12/24)
FX = {'fx-clock-mark': 256, 'fx-turret-blast': 512, 'fx-anvil': 512, 'fx-blood-spin': 512, 'fx-vine-bind': 384}


def fx() -> None:
    out = Path('public/art/fx')
    for name, size in FX.items():
        fit_square(Image.open(SRC / f'{name}.png').convert('RGBA'), size).save(out / f'{name}.webp', 'WEBP', quality=88, method=6)
    band = trim_alpha(Image.open(SRC / 'fx-aurora-band.png').convert('RGBA'))  # 가로로 긴 띠: 비율 그대로 너비 768
    band.resize((768, round(band.height * 768 / band.width)), Image.LANCZOS).save(out / 'fx-aurora-band.webp', 'WEBP', quality=88, method=6)


# wall-3(12/24 관리자팀 새로 생성): 판정 비율에 맞춘 긴 장애물. 22·29 = 위·가운데 줄을 3.5:1로 맞춤, 24·36 = 아래 왼쪽·오른쪽 그대로
WALL3 = {22: (131, 260, 1787, 391), 29: (117, 816, 1816, 377), 24: (104, 1380, 852, 512), 36: (1037, 1386, 907, 506)}
WALL3_RATIO = {22: 3.5, 29: 3.5}


def wall3() -> None:
    im = Image.open(SRC / 'wall-3.png').convert('RGBA')
    for s, (x, y, w, h) in WALL3.items():
        m = 24  # 알려 준 상자 바깥 그림자·조각까지 조금 넉넉히 → 투명 가장자리 잘라 냄
        piece = trim_alpha(im.crop((max(0, x - m), max(0, y - m), min(im.width, x + w + m), min(im.height, y + h + m))))
        r = WALL3_RATIO.get(s, piece.width / piece.height)
        piece.resize((768, round(768 / r)), Image.LANCZOS).save(ARENA / f'obstacle-rock-s{s}.webp', 'WEBP', quality=88, method=6)


# 챕터 2 전용 이름으로 따로 둠(관리자팀 12/24): 챕터 1이 쓰는 fx-debris-1~4·fx-sound-ring 파일은 덮어쓰지 않음
# fx-enemy-shot 2×2(왼위 불 소용돌이, 오위 회색 바람, 왼아래 보라 어둠 구슬, 오아래 붉은 화살) → 오른쪽을 향한 탄, 너비 192(기존 shot-*과 같음)
SHOTS = ['ch2-shot-fire', 'ch2-shot-wind', 'ch2-shot-dark', 'ch2-shot-arrow']


def ch2fx() -> None:
    out = Path('public/art/fx')
    for i, q in enumerate(quads(Image.open(SRC / 'fx-debris.png').convert('RGBA'))):
        fit_square(q, 96, pad=0.02).save(out / f'ch2-debris-{i + 1}.webp', 'WEBP', quality=88, method=6)
    fit_square(Image.open(SRC / 'fx-sound-ring.png').convert('RGBA'), 256, pad=0.025).save(out / 'ch2-sound-ring.webp', 'WEBP', quality=88, method=6)
    for name, q in zip(SHOTS, quads(Image.open(SRC / 'fx-enemy-shot.png').convert('RGBA'))):
        q = trim_alpha(q)
        q.resize((192, round(q.height * 192 / q.width)), Image.LANCZOS).save(out / f'{name}.webp', 'WEBP', quality=88, method=6)


if __name__ == '__main__':
    parts = sys.argv[2:] or ['floors', 'obstacles', 'wall3', 'lobby', 'cards', 'fx', 'ch2fx']  # 일부만: ... lobby cards
    for name in parts:
        globals()[name]()
    print('done')
