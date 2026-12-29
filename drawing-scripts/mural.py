# The brushed name, painted as a Kerala mural: flat pigment, line shading from the edges, then a lamp-black outline by hand.
import brush, os
from brush import *
from shapely.affinity import translate
from shapely.geometry import LineString
GOLD,RED,DEEP,GREEN,LEAFDARK,CREAM,INK='#f0ac2b','#c4271a','#b5401a','#5f7f33','#34501f','#fdf0d2','#1a1210'
r2=np.random.default_rng(5)
def rings(g):
    for q in ([g] if g.geom_type=='Polygon' else getattr(g,'geoms',[])):
        if q.geom_type=='Polygon':
            yield np.array(q.exterior.coords),1
            for i in q.interiors: yield np.array(i.coords),1
def outline(g,w=3): # the black line is drawn last and by hand: it swells, thins and wanders a little off the colour
    a=g.buffer(w*.62); return unary_union([a,translate(a,1.5,1.7),translate(g.buffer(w*.8),-.5,.6)])
def flick(x,y,dx,dy,l,w): # one hair-fine stroke, thick where it starts
    b=(r2.random()-.5)*.5; dx,dy=dx-dy*b,dy+dx*b; h=math.hypot(dx,dy); dx,dy=dx/h,dy/h; px,py=-dy*w/2,dx*w/2
    mx,my=x+dx*l*.5+px*1.2,y+dy*l*.5+py*1.2; return f'M{x-px:.1f} {y-py:.1f}Q{mx:.1f} {my:.1f} {x+dx*l:.1f} {y+dy*l:.1f}Q{mx:.1f} {my:.1f} {x+px:.1f} {y+py:.1f}Z'
FINE=1
def hairs(g,step,l,w,both): # leaf-vein shading: hair-fine strokes from the edge inward, close together, never the same length
    d=''; prev=.5
    for c,_ in rings(g.simplify(.3)):
        L=LineString(c); n=int(L.length/(step*FINE))
        for i in range(n):
            u=(i+r2.random()*.7)*step*FINE; p=L.interpolate(u); q=L.interpolate(min(u+1.5,L.length)); tx,ty=q.x-p.x,q.y-p.y; h=math.hypot(tx,ty)
            if h<.5: continue
            nx,ny=-ty/h,tx/h
            if not g.contains(Point(p.x+nx*1.5,p.y+ny*1.5)): nx,ny=-nx,-ny
            k=-(nx*.62+ny*.78); prev=prev*.7+r2.random()*.3; m=(.5+.5*k if k>0 else .34*both)
            if m<.3 or r2.random()<.05: continue
            d+=flick(p.x,p.y,nx+.35*tx/h,ny+.35*ty/h,(l[0]+(l[1]-l[0])*prev)*m,w*(1+.5*(FINE-1)))
    return d
P=lambda g,c,o='':f'<path fill="{c}"{o} fill-rule="evenodd" d="{path(g)}"/>'
ink=lambda c,w,d:f'<path fill="{c}" d="{d}"/>'
def paint(g,c,mid,dark,line=3,step=2.7,l=(5,17),w=1.5): # flat colour; a mid tone worked inward in lines; a darker one held to the edge; then black
    return P(outline(g,line),INK)+P(g,c)+ink(mid,w*1.25,hairs(g,step,l,w*1.25,1.5))+ink(dark,w,hairs(g,step*1.5,(l[0]*.7,l[1]*.62),w,0))
def leafy(l=34,w=13,bend=6): # one vine leaf: two presses of the brush and a vein
    return stroke(f'M 0 0 Q {bend} {-l*.5} {bend*.2} {-l}',w,thin=.92,start=.2,end=.03,ramp=(l*.5,l*.55))
def pearls(pts,r=2.7): return ''.join(P(Point(x+r2.normal(0,.35),y+r2.normal(0,.35)).buffer((r*(.86+.28*r2.random()))+1.5),INK)+P(Point(x,y).buffer(r*(.86+.2*r2.random())),CREAM) for x,y in pts)
def lotus(): # an opening bud: side petals behind, the middle one in front
    o=''
    for ang,l,w in((-52,34,15),(50,33,15),(-27,42,17),(25,41,17),(0,47,19)): o+=paint(put(leafy(l,w,2),0,0,1,ang),'#cf3420' if abs(ang)>30 else '#e8a08a','#a81c12' if abs(ang)>30 else '#cf3420','#6f0f0a',line=2.3,l=(4,14))
    return o
def initial(dx=0,dy=0,vine=1):
    A=[put(g,dx,dy-31) for g in akaram2()]; o=''
    for x,y,rot,s in((47,206,-104,1),(38,150,-62,.92),(338,120,52,.95)) if vine else (): o+=paint(put(leafy(),x+dx,y+dy,s*1.12,rot),'#7d9440',GREEN,LEAFDARK,line=2.4,l=(3,8))
    o+=paint(unary_union(A),GOLD,'#d97a1c','#a83a17')
    o+=pearls([(dx+215+.4*i,dy+128+13.5*i) for i in range(6)])
    o+=paint(unary_union([put(g,dx+232,dy+72,1.12,5) for g in leaf()]),'#cf3420','#a81c12','#6f0f0a',line=2.6,l=(4,12)); return o
def akaram2(): return [stroke(d,w,dry=0,thin=.3,**k) for d,w,k in AK]
AK=[('M 84 250 C 50 236 30 206 34 176 C 39 138 74 113 112 118 C 142 122 163 140 163 160 C 163 176 151 184 136 186',29,dict(start=.45,end=.5)),
    ('M 132 183 C 156 180 172 194 171 212 C 170 233 152 246 132 242 C 106 237 92 212 95 184 C 99 146 132 114 168 118 C 201 122 215 146 215 178 C 215 200 214 224 219 246',29,dict(start=.5,end=.6,ramp=(20,30))),
    ('M 213 186 C 218 146 244 115 280 117 C 322 120 349 152 346 192 C 343 226 322 247 297 244 C 272 241 256 220 260 195 C 264 172 283 157 304 160 C 318 162 329 169 337 178',29,dict(start=.55,end=.3))]
def word():
    brush.rng=np.random.default_rng(11); o=initial(); x=396; real=brush.stroke; brush.stroke=lambda d,w=25,**k:real(d,w+1.5,**{**k,'dry':0,'thin':.27}); G=[]
    try:
        for f,adv,dy,rot in((lambda:n(0),109,0,-.6),(lambda:a(0),115,1.5,.5),(lambda:n(1),110,-1,.8),(d,114,.5,-.4),(u,0,-.5,.6)): G.append((f,[put(g,x,dy,1,rot) for g in f()],x)); x+=adv
    finally: brush.stroke=real
    ux,dx=G[-1][2],G[-2][2]
    for px,py,rot,s in((ux+158,176,118,.86),(ux+146,184,-14,.8)): o+=paint(put(leafy(),px,py,s*1.05,rot),'#7d9440',GREEN,LEAFDARK,line=2.4,l=(3,8))
    o+=f'<g transform="translate({ux+171} 150) rotate(14) scale(.8)">'+lotus()+'</g>'
    o+=paint(unary_union([g for _,l,_ in G for g in l]),GOLD,'#d97a1c','#a83a17')
    fl=[(-56,33,12),(53,34,12),(1,47,16)]; X,Y=dx+92,38
    for ang,l,w in fl: o+=paint(put(leafy(l,w,9 if ang>10 else -9 if ang<-10 else 1),X,Y,1,ang),'#cf3420','#a81c12','#6f0f0a',line=2.4,l=(4,12))
    o+=pearls([(X-8,Y+3),(X,Y+4.5),(X+8,Y+3)],2.5)
    return o
def fresh(fine): 
    global FINE,r2; FINE=fine; brush.TOL=.32 if fine==1 else .6; r2=np.random.default_rng(5); brush.rng=np.random.default_rng(11)
def wrap(vb,body): return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}"><title>Anandu</title>{body}</svg>'
def dots(cx,cy,r,n,s): return pearls([(cx+r*math.cos(2*math.pi*i/n),cy+r*math.sin(2*math.pi*i/n)) for i in range(n)],s)
def disc(cx,cy,r,c): # a painted round, not a compass one
    t=np.linspace(0,2*math.pi,120,endpoint=False); q=r*(1+.004*np.sin(3*t+1)+.003*np.sin(7*t)); return P(Polygon(np.c_[cx+q*np.cos(t),cy+q*np.sin(t)]),c)
if __name__=='__main__':
    os.makedirs('mural',exist_ok=True); sv=lambda f,x:(open(f,'w').write(x),print(f,len(x)))
    VB='4 -26 1068 268'
    fresh(1); sv('mural/anandu-name.svg',wrap(VB,word()))
    cx,cy=192,116; bg=lambda R:disc(cx,cy,R,INK)+disc(cx,cy,R-5,GOLD)+disc(cx,cy,R-15,INK)+dots(cx,cy,R-24,64,4.4)+disc(cx,cy,R-33,INK)+disc(cx,cy,R-37,'#17393e')
    fresh(1); sv('mural/anandu-profile-picture.svg',wrap(f'{cx-262} {cy-262} 524 524',f'<path fill="#8f1a10" d="M{cx-262} {cy-262}h524v524h-524z"/>'+bg(252)+initial()))
    fresh(3); sv('mural/anandu-initial.svg',wrap(f'{cx-196} {cy-196} 392 392',disc(cx,cy,195,INK)+disc(cx,cy,190,'#17393e')+initial(vine=0)))
    open('../mural/logo.svg','w').write(open('mural/anandu-initial.svg').read())
    for a,b in(('one-colour-light',)*2,('one-colour-dark',)*2): open(f'mural/anandu-name-{a}.svg','w').write(open(f'hand/anandu-name-{b}.svg').read())
