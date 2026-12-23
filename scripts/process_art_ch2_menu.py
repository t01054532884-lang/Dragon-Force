"""
챕터 2 새 그림 48장 3묶음(12/24 제작자 GPT): 메뉴 아이콘 menu-1~3(투명, 2×2) → public/art/ui/ic-*.webp 256×256.
챕터 1 화면(로비·상점·결과)도 바뀌므로 브랜치 ch2-art-menu에서만, 제작자 확인 전 합치지 않음.
사용: py scripts/process_art_ch2_menu.py "<완성본_넣는곳 폴더>"  (원본은 읽기만 함)
기존 아이콘처럼 그림이 칸의 약 89%를 차지하게 가운데 둔다.
"""
import sys
from pathlib import Path

from PIL import Image

SRC = Path(sys.argv[1])
OUT = Path('public/art/ui')
# 왼위·오위·왼아래·오아래
MENUS = {
    1: ['ic-gift', 'ic-heart', 'ic-energy', 'ic-gear'],
    2: ['ic-calendar', 'ic-cal-star', 'ic-banner', 'ic-crystal'],
    3: ['ic-mission', 'ic-target', 'ic-trophy', 'ic-portal'],
}
FILL = 0.89


def main() -> None:
    for n, keys in MENUS.items():
        im = Image.open(SRC / f'menu-{n}.png').convert('RGBA')
        w, h = im.size
        for (x, y), key in zip([(0, 0), (w // 2, 0), (0, h // 2), (w // 2, h // 2)], keys):
            q = im.crop((x, y, x + w // 2, y + h // 2))
            box = q.getchannel('A').point(lambda v: 255 if v > 16 else 0).getbbox()
            q = q.crop(box)
            side = round(max(q.size) / FILL)
            c = Image.new('RGBA', (side, side), (0, 0, 0, 0))
            c.alpha_composite(q, ((side - q.width) // 2, (side - q.height) // 2))
            c.resize((256, 256), Image.LANCZOS).save(OUT / f'{key}.webp', 'WEBP', quality=90, method=6)
    print('done')


if __name__ == '__main__':
    main()
