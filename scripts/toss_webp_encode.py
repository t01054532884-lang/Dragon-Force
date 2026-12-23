# 토스 빌드 전용(scripts/toss_jpg_webp.mjs가 부름): jpg 한 장을 webp로. 메모리를 적게 쓰게 한 번에 한 장만.
#   python toss_webp_encode.py <입력.jpg> <출력.webp> <화질>
import sys
from PIL import Image

src, dst, q = sys.argv[1], sys.argv[2], int(sys.argv[3])
with Image.open(src) as im:
    im.convert('RGB').save(dst, 'WEBP', quality=q, method=6)
