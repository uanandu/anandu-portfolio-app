# The name, painted. Each stroke is a path of the hand; the brush gives it thick and thin, pressure, a slight tremble and dry ends.
import numpy as np, math, sys
from svgpathtools import parse_path
from shapely.geometry import Polygon, Point
from shapely.ops import unary_union
from shapely.affinity import affine_transform
rng=np.random.default_rng(11)
def drift(n,step,amp,every):  # slow wandering, the way a hand wanders
    k=max(3,int(n*step/every)+3); c=rng.normal(0,amp,k); x=np.linspace(0,k-1.001,n); i=x.astype(int); f=x-i; f=f*f*(3-2*f); return c[i]*(1-f)+c[np.minimum(i+1,k-1)]*f
def stroke(d,w=25,thin=.36,nib=-38,start=.5,end=.25,ramp=(26,46),dry=0,press=None):
    p=parse_path(d); L=p.length(); n=max(24,int(L/2.2)); ts=[p.ilength(L*i/(n-1)) if 0<i<n-1 else (0 if i==0 else 1) for i in range(n)]; z=np.array([p.point(t) for t in ts]); x,y=z.real+drift(n,2.2,1.1,70),z.imag+drift(n,2.2,1.1,70); q=np.ones(7)/7; x[3:-3],y[3:-3]=np.convolve(x,q,'valid'),np.convolve(y,q,'valid')
    dx,dy=np.gradient(x),np.gradient(y); h=np.hypot(dx,dy); a=np.arctan2(dy,dx); a=np.unwrap(a); a=np.convolve(np.pad(a,7,'edge'),np.ones(15)/15,'valid'); s=np.linspace(0,L,n)
    W=w*(thin+(1-thin)*np.abs(np.sin(a-math.radians(nib)))**1.15); W*=1+drift(n,2.2,.055,60)
    r0,r1=min(ramp[0],L*.4),min(ramp[1],L*.45); W*=start+(1-start)*np.clip(s/r0,0,1)**.7; W*=end+(1-end)*np.clip((L-s)/r1,0,1)**.62
    if press: W*=np.interp(s/L,*zip(*press))
    nx,ny=-np.sin(a),np.cos(a); e1,e2=drift(n,2.2,.5,34)+drift(n,2.2,.16,9),drift(n,2.2,.5,34)+drift(n,2.2,.16,9)
    l=np.c_[x+nx*(W/2+e1),y+ny*(W/2+e1)]; r=np.c_[x-nx*(W/2+e2),y-ny*(W/2+e2)]
    parts=[Polygon([l[i],l[i+1],r[i+1],r[i]]).buffer(.05) for i in range(n-1)]+[Point(x[0],y[0]).buffer(W[0]/2),Point(x[-1],y[-1]).buffer(W[-1]/2)]; g=unary_union([q.buffer(0) for q in parts])
    # where the paint runs out, the hairs part
    for k in range(dry):
        i0=int(n*(.52+.34*rng.random())); m=int(n*(.10+.12*rng.random())); i1=min(n-3,i0+m); o=(rng.random()-.5)*.62; j=np.arange(i0,i1)
        if len(j)<5: continue
        t=np.sin(np.linspace(0,math.pi,len(j)))*(.55+.8*rng.random()); c=np.c_[x[j]+nx[j]*W[j]*o,y[j]+ny[j]*W[j]*o]; g=g.difference(Polygon(np.r_[c+np.c_[nx[j]*t,ny[j]*t],(c-np.c_[nx[j]*t,ny[j]*t])[::-1]]).buffer(0))
    return g
def put(g,dx=0,dy=0,s=1,rot=0):
    c,q=math.cos(math.radians(rot))*s,math.sin(math.radians(rot))*s; return affine_transform(g,[c,-q,q,c,dx,dy])
TOL=.32
def path(g):
    out=''
    for q in ([g] if g.geom_type=='Polygon' else g.geoms):
        if q.area<3: continue
        for ring in [q.exterior,*q.interiors]:
            if Polygon(ring).area<1.6: continue
            c=np.array(ring.simplify(TOL).coords)[:-1]; m=(c+np.roll(c,-1,0))/2; out+=f'M{m[-1][0]:.1f} {m[-1][1]:.1f}'+''.join(f'Q{c[i][0]:.1f} {c[i][1]:.1f} {m[i][0]:.1f} {m[i][1]:.1f}' for i in range(len(c)))+'Z'
    return out
# ---- the letters, as the hand moves
def akaram():
    return [stroke('M 84 250 C 50 236 30 206 34 176 C 39 138 74 113 112 118 C 142 122 163 140 163 160 C 163 176 151 184 136 186',27,start=.45,end=.4,dry=2),
            stroke('M 132 183 C 156 180 172 194 171 212 C 170 233 152 246 132 242 C 106 237 92 212 95 184 C 99 146 132 114 168 118 C 201 122 215 146 215 178 C 215 200 214 224 219 246',27,start=.5,end=.5,ramp=(20,30),dry=2),
            stroke('M 213 186 C 218 146 244 115 280 117 C 322 120 349 152 346 192 C 343 226 322 247 297 244 C 272 241 256 220 260 195 C 264 172 283 157 304 160 C 318 162 329 169 337 178',27,start=.55,end=.22,dry=3)]
def n(k): 
    v=[0,3,-2][k]; return [stroke(f'M -12 134 C -3 118 7 108 13 114 C 19 121 13 {166+v} 11 {214+v}',24,start=.35,end=.7,ramp=(18,14)), stroke(f'M 12 178 C 22 138 {46+v} 106 {66+v} 111 C {83+v} 116 {75-v} 158 {73+v} 186 C 72 210 86 217 104 197',24,start=.3,end=.16,dry=1+k%2)]
def a(k): return [stroke('M 76 124 C 58 101 22 112 9 148 C -3 184 10 216 34 212 C 57 208 72 168 78 124',24,start=.5,end=.6,ramp=(16,20)), stroke('M 80 113 C 77 148 69 182 74 203 C 79 219 96 211 110 194',24,start=.6,end=.16,ramp=(10,40),dry=1)]
def d(): return [stroke('M 78 128 C 60 102 23 111 9 149 C -4 186 11 218 36 213 C 60 208 76 164 81 118',24,start=.5,end=.6,ramp=(16,20)), stroke('M 92 36 C 88 78 77 142 75 184 C 74 214 88 219 110 196',25,start=.42,end=.16,ramp=(40,44),dry=2)]
def u(): return [stroke('M -10 132 C -2 116 8 107 12 114 C 17 124 4 158 5 184 C 6 212 24 217 40 206 C 60 192 71 154 76 116',24,start=.35,end=.7,ramp=(18,14)), stroke('M 78 112 C 74 146 66 180 72 200 C 79 222 110 218 138 190 C 152 176 163 160 172 142',24,start=.6,end=.07,ramp=(10,96),dry=3)]
def fleur(): # three loose flicks off the top of the d, uneven on purpose
    return [stroke('M 1 8 C -5 -8 -1 -24 9 -42',17,thin=.75,start=.4,end=.03,ramp=(16,30)), stroke('M -2 9 C -8 -3 -18 -13 -30 -9 C -36 -6 -35 1 -29 3',11,thin=.6,start=.45,end=.12,ramp=(14,16)), stroke('M 4 8 C 12 -4 24 -10 35 -3 C 39 1 37 6 32 7',10,thin=.6,start=.45,end=.12,ramp=(14,16))]
def leaf(): # a maple leaf in five presses of the brush and a stem
    o=[]
    for ang,l,w in((-92,60,21),(-150,47,18),(-31,49,18),(-196,27,13),(16,28,13)):
        r=math.radians(ang); ex,ey=math.cos(r)*l,math.sin(r)*l; bx,by=-math.sin(r)*3,math.cos(r)*3; o.append(stroke(f'M {math.cos(r)*3:.1f} {math.sin(r)*3:.1f} Q {ex*.5+bx:.1f} {ey*.5+by:.1f} {ex:.1f} {ey:.1f}',w,thin=.9,start=.42,end=.02,ramp=(l*.42,l*.62)))
        for sd in(-1,1):
            if l<40: continue
            q=r+sd*.62; sx,sy=math.cos(r)*l*.42,math.sin(r)*l*.42; o.append(stroke(f'M {sx:.1f} {sy:.1f} L {sx+math.cos(q)*l*.36:.1f} {sy+math.sin(q)*l*.36:.1f}',w*.62,thin=.9,start=.8,end=.03,ramp=(4,l*.3)))
    o.append(stroke('M 0 -2 C 2 10 0 20 5 31',5.5,thin=.8,start=.9,end=.4,ramp=(4,8))); return o
def word():
    ink=[put(g,0,-31) for g in akaram()]; x=392
    for f,adv,dy,rot in((lambda:n(0),107,0,-.6),(lambda:a(0),113,1.5,.5),(lambda:n(1),108,-1,.8),(d,112,.5,-.4),(u,0,-.5,.6)):
        ink+=[put(g,x,dy,1,rot) for g in f()]; 
        if f is d: ink+=[put(g,x+92,30,1,4) for g in fleur()]
        x+=adv
    return unary_union(ink),unary_union([put(g,232,72,1.02,5) for g in leaf()])
def svg(ink,lf,ci,cl): 
    b=unary_union([ink,lf]).bounds; m=10; vb=f'{b[0]-m:.0f} {b[1]-m:.0f} {b[2]-b[0]+2*m:.0f} {b[3]-b[1]+2*m:.0f}'; return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}"><title>Anandu</title><path fill="{ci}" fill-rule="evenodd" d="{path(ink)}"/><path fill="{cl}" fill-rule="evenodd" d="{path(lf)}"/></svg>'
if __name__=='__main__':
    import os; os.makedirs('hand',exist_ok=True); ink,lf=word()
    for f,ci,cl in(('on-dark','#fbf1dc','#e4502f'),('on-light','#1a1210','#c4271a')): open(f'hand/anandu-name-{f}.svg','w').write(svg(ink,lf,ci,cl))
    print(os.path.getsize('hand/anandu-name-on-dark.svg'))
