# SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0 · Copyright 2026 Mechanacor3 (https://github.com/saltpine-isles)
"""Paint the four workshop ground materials. Run with numpy, scipy and Pillow."""
from pathlib import Path
import math
import random
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import gaussian_filter, map_coordinates
from scipy.spatial import cKDTree

out = Path(__file__).resolve().parents[2] / 'art/workshop/masters'
out.mkdir(exist_ok=True, parents=True)
N = 1024
y, x = np.indices((N, N), dtype=float)
rng = np.random.default_rng(715)
r = random.Random(715)
u = r.uniform


def noise(size, stretch=1):
    h, w = round(N / size), round(N / (size * stretch))
    return map_coordinates(rng.standard_normal((h, w)), (y*h/N, x*w/N), mode='grid-wrap')


def wash():
    return 7*noise(68) + 5*noise(22, 1.6) + 3*noise(7, 2.5)


def canvas(color):
    global paper, draw
    paper = Image.fromarray(np.clip(color, 1, 254).astype('uint8'))
    draw = ImageDraw.Draw(paper)


def finish(name):
    # Scumble across edges with a broken brush, then add paper tooth.
    a = np.asarray(paper, dtype=float)
    pos = (y + noise(5, 2)*.85 + noise(2)*.42, x + noise(5)*.8)
    b = np.stack([map_coordinates(channel, pos, order=1, mode='grid-wrap')
                  for channel in a.transpose(2, 0, 1)], axis=2)
    b = gaussian_filter(b, (.65, .65, 0), mode='wrap')
    b += (noise(3, 3)*3 + noise(1)*2.7 + noise(10)*2)[..., None]
    Image.fromarray(np.clip(b, 12, 248).astype('uint8')).save(out / f'ground-{name}.png')


def poly(px, py, points, color):
    px, py = px % N, py % N
    c = tuple(max(1, min(254, round(v))) for v in color)
    for tx in [px, px + N if px < 40 else px - N] if min(px, N-px)<40 else [px]:
        for ty in [py, py + N if py < 40 else py - N] if min(py, N-py)<40 else [py]:
            draw.polygon([(round(tx+i), round(ty+j)) for i,j in points], c)


def stroke(px, py, a, length, width, color):
    dx, dy = math.cos(a)*length, math.sin(a)*length
    bx, by = -math.sin(a)*width, math.cos(a)*width
    poly(px, py, [(0,0), (.3*dx+bx, .3*dy+by), (dx,dy),
                  (.45*dx-bx, .45*dy-by)], color)


def pebbles(count, size, tint):
    for _ in range(count):
        px, py = u(0,N), u(0,N)
        w = u(.28,1)*size
        h = w*u(.5,1)
        a = u(0,6.28)
        points = [(w*math.cos(a+i)*u(.7,1.2), h*math.sin(a+i)*u(.75,1.25)) for i in range(6)]
        c = np.array(tint) + u(-34,35) + np.array([5,1,-8])*u(-1,1)
        poly(px, py, points, c-40)
        poly(px, py, [(i*.92,j*.83-h*.11) for i,j in points], c)
        poly(px, py, [(i*.65,j*.5-h*.32) for i,j in points], c+u(8,24))


canvas([176,133,87] + wash()[...,None])
for _ in range(1350):
    stroke(u(0,N),u(0,N),u(0,6.28),u(4,26),u(1,4),np.array([175,131,83])+u(-20,20))
pebbles(310, 10, [175,143,104])
for _ in range(94):
    stroke(u(0,N),u(0,N),u(0,6.28),u(10,33),1.6,[223,181,104])
finish('earth')

canvas([157,142,118]+wash()[...,None])
pebbles(19000, 6, [184,168,143])
pebbles(6100, 10, [191,175,152])
pebbles(5000, 4, [182,167,144])
finish('gravel')


def grass(px, py, c):
    a = u(0,6.28)
    for i in range(5):
        stroke(px+u(-3,3), py+u(-3,3), a+u(-1,1), u(6,17), u(1,3),
               np.array(c)+u(-18,18)+i*6)


# A jittered seven by seven grid on a torus, weathered at each joint.
seeds = (np.indices((7,7)).reshape(2,-1).T + rng.uniform(.11,.89,(49,2))) * N/7
pos = np.stack([(p + 3*noise(26) + 1.4*noise(6)) % N for p in (x,y)], axis=2)
dist, idx = cKDTree(seeds, boxsize=N).query(pos, k=3)
edge = (dist[...,1]-dist[...,0])*.5 - np.maximum(0,18-(dist[...,2]-dist[...,1]))*.32
tone = rng.uniform(-17,17,49)[idx[...,0]]
stone = [197,181,151] + (tone + wash() + 14*np.exp(-((edge-9)/3)**2)
                         - 35*np.clip((9-edge)/6,0,1))[...,None]
joint = [103,100,62] + wash()[...,None]
canvas(np.where((edge<4)[...,None], joint, stone))
for py, px in r.sample(np.argwhere(edge<3).tolist(), 1150):
    grass(px,py,[104,117,46])
finish('paving')

field = wash() + 6*noise(120)
canvas([115,144,62]+field[...,None])
for _ in range(12400):
    px,py = r.randrange(N),r.randrange(N)
    grass(px,py,field[py,px]+[104,133,51])
for _ in range(170):
    px,py = u(0,N),u(0,N)
    tint = np.array(r.choice([[241,231,178],[245,195,64],[234,225,180],[217,155,108]]))
    for k in range(r.randint(3,9)):
        cx,cy = px+r.gauss(0,19),py+r.gauss(0,19)
        size = u(3,8)
        a = u(0,6.28)
        stroke(cx-size,cy+2,0,size*2,size,[87,110,46])
        for j in range(5):
            stroke(cx,cy,a+math.tau*j/5,size,size*.42,tint+u(-22,12))
        stroke(cx-2,cy,0,4,2,[204,126,40])
finish('flowers')
