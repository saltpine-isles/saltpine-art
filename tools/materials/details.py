# SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0 · Copyright 2026 Mechanacor3 (https://github.com/saltpine-isles)
"""Original periodic brushwork for Saltpine's workshop accessories and ivy."""
from pathlib import Path
import math
import random
import numpy as np
from scipy.ndimage import map_coordinates, gaussian_filter
from PIL import Image, ImageDraw

out = Path(__file__).resolve().parents[2] / 'art/workshop/masters'
out.mkdir(exist_ok=True, parents=True)
N = 1024
y, x = np.indices((N, N), dtype=float)
rng = np.random.default_rng(71)
r = random.Random(71).uniform


def wash(nx, ny=None):
    ny = ny or nx
    return map_coordinates(rng.normal(size=(ny, nx)), [y*ny/N, x*nx/N], mode='grid-wrap')


def tint(base, value, weights=(1, .88, .65)):
    return np.array(base) + np.array(weights)*np.asarray(value)[..., None]


def finish(name, pigment, wobble, weights=(1, .88, .65)):
    paper = 3*wash(45) + 2*wash(198) + rng.normal(0, 2, x.shape)
    def drift():
        return wobble*(wash(28) + .38*wash(112) + .16*wash(384))
    coords = [y+drift(), x+drift()]
    channels = []
    for c, weight in enumerate(weights):
        wet = gaussian_filter(pigment[:, :, c].astype(float), .82, mode='wrap')
        channels.append(map_coordinates(wet, coords, mode='grid-wrap', order=1)+paper*weight)
    Image.fromarray(np.clip(np.stack(channels, -1), 8, 248).astype('uint8')).save(out/(name+'.png'))


def canvas(base):
    # Paint whole motifs into the bleed on both sides of every join.
    image = Image.new('RGB', (N, N), base)
    draw = ImageDraw.Draw(image)
    def stamp(cx, cy, angle, parts):
        a, b = math.cos(angle), math.sin(angle)
        for dx in (cx, cx-N if cx>N/2 else cx+N):
            for dy in (cy, cy-N if cy>N/2 else cy+N):
                if min(dx, dy)<-130 or max(dx, dy)>N+130:
                    continue
                for shape, color in parts:
                    draw.polygon([(round(dx+a*u-b*v), round(dy+b*u+a*v)) for u,v in shape], color)
    return image, stamp


def foliage(ivy):
    image, stamp = canvas((53, 76, 40))
    clusters = wash(10)
    for i in range(2250 if ivy else 3400):
        cx, cy = r(0,N), r(0,N)
        h = r(20,32) if ivy else r(15,29)
        w = h*r(.75,1.06) if ivy else h*r(.39,.72)
        v = r(-22,23)+12*clusters[int(cy),int(cx)]+(24 if r(0,1)<.08 else 0)
        def green(k):
            return tuple(np.clip(tint((91,124,57), v+k, (1,.86,.42)), 15,218).astype(int))
        tip = (r(-4,4),h)
        def side(s):
            edge = [(.55,-.76),(.98,-.24),(.69,-.17),(.92,.32),(.46,.24)] if ivy else [(.72,-.65),(1,-.15),(.85,.32),(.55,.65)]
            return [(0,-.57*h if ivy else -h)]+[(s*u*w,t*h) for u,t in edge]+[tip]
        left, right = side(-1), side(1)
        outline = left+right[::-1]
        parts = [([(u*1.09,t*1.09+2) for u,t in outline],green(-46)),
                 (outline, green(-7)), (left,green(8)),
                 ([left[0],(-1,0),(.6,h*.82),(1,0)],green(30))]
        for s in (-1,1):
            parts.append(([(0,-h*.32),(s*w*.73,h*.08),(0,-h*.21)],green(18)))
        stamp(cx,cy,r(-1.35,1.35) if ivy else r(0,6.283),parts)
    finish('wall-ivy' if ivy else 'mat-leaves', np.asarray(image), 1.25)


def hay():
    image, stamp = canvas((148,101,46))
    for i in range(12000):
        h,w = r(14,78),r(1.3,4.4)
        bend = r(-7,7)
        v = r(-46,37)
        def gold(k):
            return tuple(np.clip(tint((202,156,78),v+k),20,246).astype(int))
        stamp(r(0,N),r(0,N),r(0,math.tau),[
            ([(-h,-w),(0,bend-w),(h,0),(0,bend+w+2),(-h,w)],gold(-28)),
            ([(-h,-w),(0,bend-w),(h,0),(0,bend+w),(-h,w*.4)],gold(0)),
            ([(-h,-w),(0,bend-w),(h*.6,bend*.4),(0,bend-w*.48)],gold(29))])
    finish('mat-hay',np.asarray(image),1)


def weave(linen):
    n = 128 if linen else 16
    def strand(u, v, phase):
        t = (u*n/N)%1 - .5
        curve = np.sqrt(np.maximum(0,1-(t/.486)**2))
        over = np.cos(math.pi*(u*n/N-.5))*np.cos(math.pi*(v*n/N-.5))
        reeds = 0 if linen else 5*np.cos(30*t)+2*np.cos(71*t)
        return curve*42 + phase*over*19 + reeds - 45
    grain = wash(510,14)
    other = wash(14,510)
    a = strand(x,y,1)+grain*5
    b = strand(y,x,-1)+other*5
    level = np.maximum(a,b)+wash(9)*4
    if linen:
        finish('mat-cloth',tint((219,205,173),level*.78),.47)
    else:
        finish('mat-wicker',tint((178,120,65),level*1.48),1.88)


def iron():
    # Toroidal hammered facets with short, dull glints at the lips.
    from scipy.spatial import cKDTree
    sites = rng.uniform(0,N,(840,2))
    d, index = cKDTree(sites, boxsize=N).query(np.stack((x,y),-1),k=2)
    edge = d[:,:,1]-d[:,:,0]
    value = rng.normal(0,7,len(sites))[index[:,:,0]]
    value += 17*np.exp(-edge/5)-10*np.exp(-d[:,:,0]/12)
    value += 6*wash(9)+4*wash(52)+3*wash(110,22)
    finish('mat-metal', tint((72,77,78),value,(1,1,.98)),2.2,(1,1,1))


if __name__ == '__main__':
    foliage(True)
    foliage(False)
    hay()
    weave(True)
    weave(False)
    iron()
