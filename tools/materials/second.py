# SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0 · Copyright 2026 Mechanacor3 (https://github.com/saltpine-isles)
"""The second Saltpine workshop set. Run with Python, NumPy, SciPy and Pillow."""
from pathlib import Path

import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, map_coordinates

out = Path(__file__).resolve().parents[2] / 'art/workshop/masters'
N = 1024
y, x = np.indices((N, N), dtype=float)
rng = np.random.default_rng(72)


def wash(nx, ny=None):
    ny = ny or nx
    return map_coordinates(rng.normal(size=(ny, nx)), [y*ny/N, x*nx/N], mode='grid-wrap')


def finish(name, pigment):
    pigment = gaussian_filter(pigment.astype(float), (.7, .7, 0), mode='wrap')
    pigment += (1.7*wash(280)+rng.normal(0, 1.6, x.shape))[..., None]
    Image.fromarray(np.clip(pigment, 9, 248).astype('uint8')).save(out/(name+'.png'))


def water():
    # Broken reflections gather along the contours of a gently moving surface.
    flow = wash(4) + .22*wash(9) + .035*wash(28)
    value = 10*flow + 5*wash(8) + 2*wash(29, 61)
    for level in (-.83, .28, 1.31):
        distance = flow-level
        value += (14+17*np.clip(wash(7), 0, 1))*np.exp(-(distance/.11)**2)
        value -= 6*np.exp(-((distance-.2)/.19)**2)
    finish('mat-water', [73, 177, 174] + value[..., None]*[1.32, 1, .72])


def brass():
    # Broad polish over shallow, softly rimmed hammer marks.
    from scipy.spatial import cKDTree
    sites = rng.uniform(0, N, (420, 2))
    coords = np.stack((x+2*wash(24), y+2*wash(24)), -1)%N
    d, idx = cKDTree(sites, boxsize=N).query(coords)
    q = d/rng.uniform(6, 21, len(sites))[idx]
    marks = (7*np.exp(-((q-1)/.36)**2)-16*np.exp(-q*q))*rng.random(len(sites))[idx]
    polish = wash(6)+.45*wash(12)
    value = marks + 9*polish + 13*np.exp(-((polish-.8)/.55)**2)
    value += 3*wash(40)+2*wash(22, 330)
    finish('mat-brass', [186, 141, 69]+value[..., None]*[1, 1, .85])




def deck():
    width = N / 12
    v = y + 1.2*wash(8, 24) + .4*wash(62, 52)
    row = np.floor(v/width).astype(int) % 12
    # Two boards per course, with staggered joints and a pair of opposing nails.
    shifts = (np.arange(12)%2)*N/4 + rng.uniform(-69,69,12)
    u = x - shifts[row] + .65*wash(25,42)
    col = np.floor(u/(N/2)).astype(int) % 2
    joint = np.abs((u+N/4)%(N/2)-N/4)
    d = np.minimum(joint, np.abs((v+width/2)%width-width/2))
    grain = 7*wash(5,81) + 5*wash(11,226) + 3*wash(39,472)
    grain -= 19*np.maximum(0, wash(7,183)-1.1)
    tone = grain + rng.uniform(-12,12,(12,2))[row,col]
    tone += 15*np.exp(-((d-5)/2.1)**2)
    tone -= 85*np.exp(-(d/2.8)**4)
    rgb = [157,133,110] + tone[...,None]*[1,.94,.87]
    nail = np.hypot(joint-20, v%width-width/2 + 1.5*wash(9,14))
    alpha = np.clip((6-nail)*1.5,0,1)
    iron = 59 + 49*np.exp(-((nail-3)/1.1)**2)
    finish('ground-deck', rgb*(1-alpha[...,None]) + (iron*alpha)[...,None])


def tarred():
    width = N / 12
    v = y + 1.7*wash(6,19) + .55*wash(70,83)
    row = np.floor(v/width).astype(int)%12
    d = v % width
    tone = rng.uniform(-6,6,12)[row] + 4*wash(7,91) + 3*wash(13,282)
    tone += 3*wash(30,53) - 26*np.exp(-d/10) - 15*np.exp(-(d/3)**2)
    wear = np.clip(.68+.38*wash(19,85),0,1)
    wear *= np.exp(-((width-d-4)/4.5)**2)
    pigment = [75,59,47] + tone[...,None]*[1,.86,.71] + wear[...,None]*[68,43,23]
    finish('wall-tarred', np.maximum(pigment, [32,26,22]))


def copper():
    width = N / 8
    u = x + 1.1*wash(18,7) + .38*wash(70,56)
    sheet = np.floor(u/width).astype(int)%8
    d = (u+width/2)%width-width/2
    patina = rng.uniform(-9,9,8)[sheet] + 6*wash(17,9) + 4*wash(69,17)
    patina += 3*wash(171,12) + 3*wash(44,51)
    # Narrow folded ribs with a dull glint at the crown.
    patina += 36*np.exp(-((d+1)/2.8)**2) - 40*np.exp(-((np.abs(d)-6)/3.5)**2)
    patina -= 14*np.exp(-((d-10)/7)**2)
    streak = np.clip(.9*wash(103,5)+.4*wash(39,6)-1.03,0,1)
    finish('roof-copper', [95,164,148]+patina[...,None]+streak[...,None]*[54,-39,-66])




def turf():
    from PIL import Image, ImageDraw
    field = 10*wash(9) + 8*wash(36, 21) + 5*wash(220, 56)
    base = [72, 103, 43] + field[..., None]
    im = Image.fromarray(base.clip(8, 200).astype('uint8'))
    draw = ImageDraw.Draw(im)
    wind = wash(12)
    u = rng.uniform
    for i, (cx, cy) in enumerate(rng.integers(N, size=(9000, 2))):
        lean = wind[cy, cx]*5 + u(-5, 5)
        blades = [(j*5, lean+j*6, u(15, 38), int(field[cy,cx]+u(-15,24))) for j in (-1,0,1)]
        # Wrap the entire tuft together to keep overpainting order at joins.
        for px in (cx, cx+N if cx<N/2 else cx-N):
            for py in (cy, cy-N):
                if px < -65 or px > N+65 or py < -55:
                    continue
                for dx, bend, h, v in blades:
                    a = px+dx
                    tip = (a+bend, py+h)
                    mid = (a+bend*.32, py+h*.53)
                    draw.polygon([(a-4,py),(mid[0]-4,mid[1]),tip,(mid[0]+4,mid[1]),(a+3,py)],
                                 (78+v,116+v,46+v//2))
                    draw.polygon([(a,py+5),mid,tip,(mid[0]+2,mid[1])],(105+v,137+v,55+v//2))
                if i>8800:
                    a,b = px+lean, py+34
                    draw.line((px,py,a,b), (167,174,83), 2)
                    if i%3:
                        for k in range(4):
                            d = 3*(-1)**k
                            draw.line((a,b-k*3,a+d,b-k*3+4),(198,181,94), 2)
                    else:
                        for dx,dy in ((0,3),(3,0),(0,-3),(-3,0)):
                            draw.ellipse((a+dx-2,b+dy-2,a+dx+2,b+dy+2),(227,222,158))
                        draw.ellipse((a-2,b-2,a+2,b+2),(220,158,52))
    finish('roof-turf', np.asarray(im, dtype=float))


def sand():
    from PIL import Image, ImageDraw
    phase = 2*np.pi*(14*y+2*x)/N + 1.3*wash(5, 4) + .25*wash(16, 8)
    ripple = (np.sin(phase)+.48*np.sin(2*phase))*np.clip(5+3*wash(6), 0, 9)
    grain = 6*wash(5)+3*wash(48)+rng.normal(0, 7, x.shape)
    base = [226,201,145] + (grain+ripple)[...,None]
    im = Image.fromarray(base.clip(50,247).astype('uint8'))
    draw = ImageDraw.Draw(im)
    for cx,cy in rng.integers(N, size=(180,2)):
        w = rng.uniform(1,5)
        v = int(rng.uniform(-24,8))
        for px in (cx,cx+N if cx<N/2 else cx-N):
            for py in (cy,cy+N if cy<N/2 else cy-N):
                draw.ellipse((px-w,py-w*.6,px+w,py+w),(179+v,146+v,96+v))
                draw.polygon([(px-w,py),(px,py-w),(px+w,py-1),(px+1,py+w*.5)],
                             (239+v,225+v,184+v))
    finish('ground-sand', np.asarray(im, dtype=float))




def ashlar():
    u = (x + .85*wash(23) + .46*wash(148))*5/N
    v = (y + .76*wash(18) + .41*wash(158))*8/N
    row = np.floor(v).astype(int) % 8
    u += .5*(row % 2)
    col = np.floor(u).astype(int) % 5
    dx = (.5 - abs(u%1-.5))*N/5
    dy = (.5 - abs(v%1-.5))*N/8
    # Slightly chipped corners and a narrow bevel around the dressed face.
    d = np.minimum(np.minimum(dx,dy), (dx+dy-5)*.71)
    d += .7*wash(210)
    tone = rng.uniform(-10,10,(8,5))[row,col]
    tone += 4*wash(24,48) + 3*wash(70,175) + 2*wash(330)
    tone -= 60*np.clip((3.2-d)/2,0,1) + 12*np.exp(-abs(d)/8)
    tone += 19*np.exp(-((d-5)/2.4)**2)
    finish('wall-ashlar', [207,192,161] + tone[...,None]*[1,.96,.87])


def cobble():
    from scipy.spatial import cKDTree
    j,i = np.indices((14,14))
    centers = np.stack((i+.5*(j%2),j),-1).reshape(-1,2)
    centers = (centers+rng.uniform(-.29,.29,centers.shape))*(N/14) % N
    coords = np.stack([(a + 2*wash(23) + .84*wash(88))%N for a in (x,y)],-1)
    dist, ids = cKDTree(centers,boxsize=N).query(coords,k=4)
    # Blend the closest three boundaries into a rounded shoulder.
    gap = (dist[:,:,1:]-dist[:,:,:1])*.5
    d = -6*np.log(np.exp(-gap/6).sum(axis=2)) + .68*wash(210)
    tone = rng.uniform(-21,21,196)[ids[:,:,0]]
    tone += 5*wash(48)+4*wash(125)+3*wash(310)
    tone += 12 - 41*np.exp(-np.maximum(0,d)/8)
    tone += 10*np.exp(-((d-8)/4)**2)
    rock = [164,151,132] + tone[...,None]*[1,.96,.92]
    moss = np.clip((wash(17)+.46*wash(83)+.29*wash(215)-.62)*2,0,1)
    bed = [142,119,85] + (11*wash(276)-24*np.exp(-abs(d-2)/3))[...,None]
    bed -= moss[...,None]*[55,15,29]
    mask = np.clip((d-1.4-moss*2)/2,0,1)[...,None]
    finish('ground-cobble', bed + mask*(rock-bed))


def screen():
    def rail(a, panes):
        q = a*12/N
        gap = np.abs(q-np.round(q))*N/12
        width = np.where(np.round(q)%panes == 0, 8.5, 3.5)
        return gap-width

    dx,dy = rail(x+.5+.22*wash(37),3),rail(y+.5+.22*wash(37),4)
    d = np.minimum(dx,dy)
    paper = 3*wash(13)+2*wash(89)+2*wash(280,65)
    paper -= 28*np.exp(-np.maximum(0,d)/5)
    wood = 6*np.where(dx<0,wash(268,9),wash(9,268))
    wood += 19*np.exp(-((d+2)/1.2)**2)-16*np.exp(-(d/1.1)**2)
    frame = [87,56,37] + wood[...,None]*[1,.82,.61]
    pane = [227,211,175] + paper[...,None]
    finish('wall-screen', frame + np.clip(d+.5,0,1)[...,None]*(pane-frame))


if __name__ == '__main__':
    out.mkdir(parents=True, exist_ok=True)
    for paint in (water, deck, ashlar, turf, tarred, cobble, sand, copper, brass, screen):
        paint()
