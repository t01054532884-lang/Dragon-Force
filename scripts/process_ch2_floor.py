"""
챕터 2 전투 바닥 합치기(관리자팀 12/24): 새로 그린 바닥 그림 한 장을 받아 lobby-bg-<단계>.jpg의 지평선 아래만 바꾼다.
- 지평선 위(풍경)는 원래 그림 그대로. 지평선 아래 FADE(그림 높이 7%) 구간은 원래 그림에서 새 바닥으로 서서히 넘어감
- 새 그림은 가로 1080에 맞춰 키우고(바닥 칸을 다 덮게), 바닥 칸 높이보다 길면 위쪽(지평선 쪽)을 기준으로 아래를 자름
- 원래 그림은 처음 한 번 art-src/ch2-floor/orig/에 복사해 두고 늘 거기서 다시 만든다(여러 번 돌려도 같은 결과)
- 파일 크기는 원래의 1.1배 이하(JPEG 품질 78부터 내려 봄)
- 지평선 값은 src/ui/ch2StageBg.ts CH2_BG_RULES.horizon 과 같아야 한다(아래 HORIZON)

쓰는 법(통째 그림): py scripts/process_ch2_floor.py full <폴더> 31 32 …  (폴더에 <단계>.png, 원래 그림과 같은 구도 — 1080×1920으로 맞춰 지평선 아래 20px부터 새 그림)
쓰는 법(바닥만 그린 그림): py scripts/process_ch2_floor.py <단계> <새 바닥 그림 경로> [--top 0.0]
  --top: 새 그림에서 지평선에 맞출 줄(그림 높이 비율, 기본 0 = 그림 맨 위). 새 그림에 하늘·벽이 조금 그려져 있으면 그 아래 줄
예: py scripts/process_ch2_floor.py 31 "C:/…/floor31.png"
"""
import argparse
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
STAGE = ROOT / 'public/art/stage'
ORIG = ROOT / 'art-src/ch2-floor/orig'
HORIZON = {21: 0.5, 22: 0.5, 23: 0.5, 24: 0.5, 25: 0.47, 26: 0.47, 27: 0.45, 28: 0.47, 29: 0.46, 30: 0.46,
           31: 0.44, 32: 0.455, 33: 0.445, 34: 0.435, 35: 0.43, 36: 0.47, 37: 0.49, 38: 0.475, 39: 0.495, 40: 0.475}
FADE = 0.07  # 지평선 아래 이 비율(그림 높이)만큼 원래 그림 → 새 바닥


def merge_full(n: int, full_path: Path, fade_px: int = 20, offset_px: int = 0) -> Image.Image:
    """원래 그림과 같은 구도로 다시 그린 통째 그림(위 풍경 포함)을 1080×1920으로 맞춘 뒤 지평선 아래만 가져옴.
    지평선(HORIZON)+offset_px부터 fade_px 동안 원래 그림 → 새 그림으로 서서히(새 그림의 바닥 시작 줄에 맞춤)"""
    src = orig_of(n)
    im = Image.open(src).convert('RGB')
    W, H = im.size
    yh = int(HORIZON[n] * H) + offset_px
    nw = Image.open(full_path).convert('RGB').resize((W, H), Image.LANCZOS)  # 가로·세로 비 차이 0.5% 안쪽(재어 봄)
    O = np.asarray(im, dtype=np.float32)
    N = np.asarray(nw, dtype=np.float32)
    y = np.arange(H, dtype=np.float32)[:, None, None]
    w = np.clip((y - yh) / max(fade_px, 1), 0, 1)
    w = w * w * (3 - 2 * w)
    return Image.fromarray(np.clip(O * (1 - w) + N * w, 0, 255).astype(np.uint8))


def orig_of(n: int) -> Path:
    if not 21 <= n <= 40:
        raise SystemExit('챕터 2(21~40단계)만 — 챕터 1 그림은 건드리지 않음')
    ORIG.mkdir(parents=True, exist_ok=True)
    src = ORIG / f'lobby-bg-{n}.jpg'
    if not src.exists():
        src.write_bytes((STAGE / f'lobby-bg-{n}.jpg').read_bytes())
    return src


def save_capped(n: int, out: Image.Image) -> Path:
    src = orig_of(n)
    dst = STAGE / f'lobby-bg-{n}.jpg'
    limit = src.stat().st_size * 1.1
    for q in range(80, 55, -2):
        out.save(dst, 'JPEG', quality=q, optimize=True)
        if dst.stat().st_size <= limit:
            break
    print(f'{n}: {src.stat().st_size} -> {dst.stat().st_size} bytes (품질 {q})')
    return dst


def merge(n: int, floor_path: Path, top: float = 0.0) -> Path:
    if not 21 <= n <= 40:
        raise SystemExit('챕터 2(21~40단계)만 — 챕터 1 그림은 건드리지 않음')
    ORIG.mkdir(parents=True, exist_ok=True)
    src = ORIG / f'lobby-bg-{n}.jpg'
    if not src.exists():
        src.write_bytes((STAGE / f'lobby-bg-{n}.jpg').read_bytes())
    im = Image.open(src).convert('RGB')
    W, H = im.size
    yh = int(HORIZON[n] * H)
    fh = H - yh

    fl = Image.open(floor_path).convert('RGB')
    fl = fl.crop((0, int(top * fl.height), fl.width, fl.height))
    k = max(W / fl.width, fh / fl.height)  # 바닥 칸을 다 덮게
    fl = fl.resize((round(fl.width * k), round(fl.height * k)), Image.LANCZOS)
    x0 = (fl.width - W) // 2
    fl = fl.crop((x0, 0, x0 + W, fh))  # 가운데 맞춤, 위(지평선 쪽) 기준

    O = np.asarray(im, dtype=np.float32)
    N = O.copy()
    N[yh:] = np.asarray(fl, dtype=np.float32)
    y = np.arange(H, dtype=np.float32)[:, None, None]
    w = np.clip((y - yh) / (FADE * H), 0, 1)
    w = w * w * (3 - 2 * w)  # 부드럽게(smoothstep)
    out = Image.fromarray(np.clip(O * (1 - w) + N * w, 0, 255).astype(np.uint8))

    dst = STAGE / f'lobby-bg-{n}.jpg'
    limit = src.stat().st_size * 1.1
    for q in range(78, 59, -2):
        out.save(dst, 'JPEG', quality=q, optimize=True)
        if dst.stat().st_size <= limit:
            break
    print(f'{n}: {src.stat().st_size} -> {dst.stat().st_size} bytes (품질 {q})')
    return dst


if __name__ == '__main__':
    import sys
    if len(sys.argv) > 1 and sys.argv[1] == 'full':
        # py scripts/process_ch2_floor.py full <폴더(31.png …)> 31 32 34 …  — 통째 그림에서 지평선 아래만(12/24 관리자팀 Higgsfield 9장)
        folder = Path(sys.argv[2])
        for a in sys.argv[3:]:
            save_capped(int(a), merge_full(int(a), folder / f'{a}.png'))
        raise SystemExit
    ap = argparse.ArgumentParser()
    ap.add_argument('stage', type=int)
    ap.add_argument('floor', type=Path)
    ap.add_argument('--top', type=float, default=0.0)
    a = ap.parse_args()
    merge(a.stage, a.floor, a.top)
