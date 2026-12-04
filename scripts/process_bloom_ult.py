"""블룸 필살기(천화의 만개) 새 연출 그림 처리(1.0.7, 관리자팀 승인 12/4).
drafts/bloom-ult/<고른 것>.png(Higgsfield 투명 PNG 1024) → 여백 잘라 크기 맞춰 public/art/ult/bloom/*.webp
가지 위 꽃 자리(BRANCH_SPOTS)는 가지 그림 불투명 픽셀에서 고르게 뽑아 출력 → src/ui/ultFx14.ts에 붙여 넣음.
사용: py scripts/process_bloom_ult.py [고른 파일 이름들 기본: 1b 2b 3a 4b 5b 6a 7a]
"""
import sys, os, json, math, random
from PIL import Image
SRC = os.environ.get('BLOOM_SRC', 'drafts/bloom-ult/final')
OUT = 'public/art/ult/bloom'
PICK = dict(zip(['branch', 'flowerBig', 'flower', 'bud', 'petal', 'petalCurl', 'petalGlow'], (sys.argv[1:] or ['1b', '2b', '3a', '4b', '5b', '6a', '7a'])))
SIZE = {'branch': 900, 'flowerBig': 384, 'flower': 192, 'bud': 128, 'petal': 96, 'petalCurl': 96, 'petalGlow': 160}
os.makedirs(OUT, exist_ok=True)
def find(prefix):
    for f in sorted(os.listdir(SRC)):
        if f.startswith(prefix) and f.endswith('.png'): return os.path.join(SRC, f)
    raise SystemExit('없음: ' + prefix)
spots = None
for k, pre in PICK.items():
    im = Image.open(find(pre)).convert('RGBA')
    im = im.crop(im.getchannel('A').point(lambda a: 255 if a > 8 else 0).getbbox())
    s = SIZE[k] / max(im.size)
    im = im.resize((max(1, round(im.width * s)), max(1, round(im.height * s))), Image.LANCZOS)
    im.save(f'{OUT}/ult-bloom-{k}.webp', 'WEBP', quality=88, method=6)
    print(k, pre, im.size, os.path.getsize(f'{OUT}/ult-bloom-{k}.webp'))
    if k == 'branch':
        a = im.getchannel('A'); W, H = im.size
        pts = [(x, y) for y in range(0, H, 3) for x in range(0, W, 3) if a.getpixel((x, y)) > 200]
        # 밑동 = 가장 왼쪽 아래(그림 기준), 거기서 먼 순으로 고르게(가장 먼 점 뽑기)
        base = min(pts, key=lambda p: p[0] - p[1])
        random.seed(7); chosen = [max(pts, key=lambda p: math.dist(p, base))]
        while len(chosen) < 16:
            chosen.append(max(random.sample(pts, min(4000, len(pts))), key=lambda p: min(math.dist(p, c) for c in chosen + [base])))
        chosen.sort(key=lambda p: math.dist(p, base))
        spots = [[round(x / W, 3), round(y / H, 3)] for x, y in chosen]
print('BRANCH_SPOTS', json.dumps(spots))
