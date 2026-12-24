# SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0 · Copyright 2026 Mechanacor3 (https://github.com/saltpine-isles)
"""Paint seven looping workshop surfaces. Run with Python, NumPy, SciPy and Pillow."""
from pathlib import Path

import numpy as np
from PIL import Image
from scipy.ndimage import map_coordinates, gaussian_filter

out = Path(__file__).resolve().parents[2] / 'art/workshop/masters'
out.mkdir(exist_ok=True, parents=True)
rng = np.random.default_rng(37293)
N = 1024
y, x = np.indices((N, N), dtype='f')


def wash(w, h=None, u=x, v=y):
    a, b = round(N / w), round(N / (h or w))
    return map_coordinates(rng.standard_normal((b, a)).astype('f'),
                           [v * (b/N), u * (a/N)], mode='grid-wrap', order=1)


def ramp(t):
    return np.clip(t, 0, 1)


def tone(color, value):
    return np.array(color, dtype='f') + value[..., None]


def mix(a, b, t):
    return a + (b - a) * ramp(t)[..., None]


def save(name, surface):
    # Scumbled edges, streaks of dry pigment, then the paper tooth.
    u = x + .85*wash(5) + .5*wash(2)
    v = y + .85*wash(5) + .5*wash(2)
    color = np.stack([map_coordinates(channel, [v, u], mode='grid-wrap', order=1)
                      for channel in surface.transpose(2, 0, 1)], axis=2)
    color = gaussian_filter(color, (.8, .8, 0), mode='wrap')
    color += (3*wash(4, 8) + 2.1*wash(1) + 3*wash(13, 16))[..., None]
    Image.fromarray(color.clip(15, 248).astype('uint8')).save(out / (name + '.png'))


def timber(name, count, base):
    horizontal = name in ('wall-log', 'wall-board')
    u, v = (y, x) if horizontal else (x, y)
    u = u + 3*wash(64, 160, u, v) + wash(18, 69, u, v)
    # Grain bends around oval knots. Distances wrap across the square.
    bent = u.copy()
    knots = np.zeros_like(u)
    for i in range(count or 9):
        for _ in range(rng.integers(1, 4)):
            cx = N*(i+rng.uniform(.25, .75))/(count or 9)
            cy = rng.uniform(0, N)
            left = int(cx)-45
            top = int(cy)-88
            idx = np.ix_(np.arange(top, top+176)%N, np.arange(left, left+90)%N)
            if horizontal:
                idx = idx[::-1]
            dx = (u[idx]-cx+512)%N-512
            dy = (v[idx]-cy+512)%N-512
            r = np.hypot(dx, dy*.48)/rng.uniform(5, 10)
            bent[idx] -= dx * np.exp(-r*r*.14)
            knots[idx] += (42*ramp((1-r)*3) + 20*np.sin(8*r)*ramp(2-r))
    grain = 8*wash(16, 136, bent, v) + 6*wash(5, 80, bent, v)
    grain += 4*wash(2, 28, bent, v) - 23*ramp(-wash(2, 55, bent, v)-.9)
    grain -= knots
    if not count:
        save(name, tone(base, grain))
        return
    width = N/count
    i = np.floor(u/width).astype(int)%count
    d = u%width
    end = width-d
    value = grain + rng.uniform(-12, 12, count).astype('f')[i]
    if name == 'wall-log':
        value += 30*np.sin(np.pi*(d/width)**.72)-20
        value -= 42*ramp((14-d)/9) + 32*ramp((12-end)/8)
        surface = mix(tone(base, value), tone([184, 149, 107], grain*.4),
                      (4+wash(14, 52, u, v)-np.minimum(d, end))/2)
    else:
        value -= 52*ramp(1-d/(18 if horizontal else 8)) + 36*ramp(1-end/4)
        value += 22*ramp(1-np.abs(end-6)/4)
        if not horizontal:
            # Iron pegs with small catches of light.
            height = N/3
            offset = rng.uniform(-6, 6, (count, 3))
            dy = (v+height/2)%height-height/2-offset[i, np.round(v/height).astype(int)%3]
            dx = np.minimum(d, end)-14
            value -= 66*ramp(5-np.hypot(dx, dy))
            value += 64*ramp(2.5-np.hypot(dx+1, dy+1))
        surface = tone(base, value)
    save(name, surface)


def masonry(brick):
    rows = 16 if brick else 9
    h = N/rows
    u = x + wash(40)*(1.8 if brick else 6) + wash(8)*1.5
    v = y + wash(65)*(2 if brick else 9) + wash(17)*(1 if brick else 4)
    row = np.floor(v/h).astype(int)%rows
    cols = np.full(rows, 8) if brick else rng.integers(5, 9, rows)
    w = N/cols[row]
    shift = (row%2)*64 if brick else rng.uniform(0, N, rows)[row]
    col = np.floor((u+shift)/w).astype(int)%cols[row]
    # Chamfered stones in gently meandering courses.
    dx = np.minimum((u+shift)%w, w-(u+shift)%w)
    dy = np.minimum(v%h, h-v%h)
    radius = rng.uniform(6, 13, (rows, 8))[row, col] * (1 if brick else 2.6)
    dist = np.minimum(np.minimum(dx, dy), (dx+dy-radius)*.7)
    palette = ([[171, 87, 61], [193, 108, 74], [176, 91, 69], [183, 96, 64]]
               if brick else [[144, 132, 112], [135, 129, 119], [158, 142, 116], [129, 126, 116]])
    base = np.array(palette)[rng.integers(4, size=(rows, 8))[row, col]]
    value = rng.uniform(-13, 13, (rows, 8))[row, col] + 7*wash(27) + 5*wash(11)
    value += np.where(v%h < h/2, 21, -26)*ramp((12-dist)/6)
    value += 12*ramp(wash(9, 17)-.7)
    mortar = tone([209, 187, 150], 8*wash(24)-25*ramp((5-dist)/4))
    save('wall-brick' if brick else 'wall-stone', mix(mortar, tone(base, value), (dist-2)/3))


def plaster():
    value = 5*wash(115)+5*wash(30)+4*wash(9, 30)
    value += 10*ramp(wash(16, 60, x+12*np.sin(y*np.pi/128)+wash(60)*3, y)-.6)
    # Short forked cracks through the plaster.
    for _ in range(7):
        cx, cy = rng.uniform(0, N, 2)
        angle = rng.uniform(0, 6.28)
        for branch in (0, 1, -1):
            px, py = cx, cy
            a = angle + branch*2
            for j in range(12 if branch == 0 else 6):
                a += rng.normal(0, .55)
                for _ in range(7):
                    px += np.cos(a)
                    py += np.sin(a)
                    value[round(py)%N, round(px)%N] -= 74-j*5
    save('wall-limewash', tone([229, 211, 173], value))


if __name__ == '__main__':
    timber('wall-plank', 14, [157, 103, 61])
    timber('wall-board', 12, [173, 123, 76])
    timber('wall-log', 10, [144, 91, 52])
    timber('mat-wood', 0, [174, 121, 72])
    masonry(True)
    masonry(False)
    plaster()
