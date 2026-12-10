# 1.1.0 Higgsfield 25장(2026-12-10): 투명 가장자리 잘라내기 → 용도별 최대 크기 → WebP(품질 86). 사용: python -I scripts/process_art_110.py <원본 png 폴더> public/art/ui
import sys, os
from PIL import Image
src, out = sys.argv[1], sys.argv[2]
size = {'ui-panel':512,'ui-ribbon':768,'ui-button':512,'ic-':256,'fx-':384,'att-path':720,'att-':256,'egg-nest':768,'egg-':384,'advent-village':0,'advent-window':192}
for f in sorted(os.listdir(src)):
    if not (f.endswith('.png') and f[:2].isdigit()): continue
    name = f[3:-4]
    im = Image.open(os.path.join(src, f)).convert('RGBA')
    if name != 'advent-village':
        bb = im.getchannel('A').point(lambda a: 255 if a > 8 else 0).getbbox()
        if bb: im = im.crop(bb)
    m = next(v for k, v in size.items() if name.startswith(k))
    if m and max(im.size) > m:
        im.thumbnail((m, m), Image.LANCZOS)
    if name == 'advent-village':
        im = im.convert('RGB').resize((720, 1287), Image.LANCZOS)
    im.save(os.path.join(out, name + '.webp'), 'WEBP', quality=86, method=6)
    print(name, im.size, os.path.getsize(os.path.join(out, name + '.webp')))
