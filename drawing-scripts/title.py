# "Anandu Wall": the title letters, drawn from nothing for this site. Each letter is a path; an oval nib, held at a slight slant,
# sweeps along it and swells a little where a stroke begins and ends. Units: baseline 0, x-height 500, capitals 690, 1000 to the em.
import numpy as np, math, sys, os
from svgpathtools import parse_path
from shapely.geometry import Polygon, MultiPoint
from shapely.ops import unary_union
from shapely.affinity import translate, scale
from shapely.geometry.polygon import orient
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
A=np.linspace(0,2*math.pi,41)[:-1]
def nib(a,b,rot=.26): c,s=math.cos(rot),math.sin(rot); X,Y=a*np.cos(A),b*np.sin(A); return np.c_[X*c-Y*s,X*s+Y*c]
def sweep(d,w=1.0,flare=.2,reach=150,a=60,b=39):
    out=[]
    for sub in parse_path(d).continuous_subpaths():
        closed=abs(sub.start-sub.end)<1; P=[sub.start]
        for q in sub: k=max(1 if type(q).__name__=='Line' and q.length()<20 else 2,int(q.length()/14)); P+=[q.point(i/k) for i in range(1,k+1)]
        n=len(P)-1; S=np.r_[0,np.cumsum(np.abs(np.diff(P)))]; L=S[-1]
        def blob(i):
            s=S[i]; f=0 if closed else flare*(max(0,1-s/reach)**1.6+max(0,1-(L-s)/reach)**1.6); return nib(a*w*(1+f),b*w*(1+f))+[P[i].real,P[i].imag]
        B=[blob(i) for i in range(n+1)]; out+=[MultiPoint(np.r_[B[i],B[i+1]]).convex_hull for i in range(n)]
    return unary_union(out)
E=lambda cx,cy,rx,ry:f'M {cx-rx} {cy} A {rx} {ry} 0 1 1 {cx+rx} {cy} A {rx} {ry} 0 1 1 {cx-rx} {cy}'
BB='M 104 330 C 130 425 205 468 282 468 C 392 468 442 370 442 250 C 442 130 392 32 282 32 C 205 32 130 75 104 170'
DB='M 430 330 C 404 425 329 468 252 468 C 142 468 92 370 92 250 C 92 130 142 32 252 32 C 329 32 404 75 430 170'
G={
'a':(['M 100 398 C 132 452 184 470 246 468 C 350 464 392 410 392 318 L 392 140 C 392 64 412 34 462 42','M 392 286 C 250 292 90 270 90 146 C 90 66 140 32 206 32 C 300 32 368 88 392 176'],506),
'b':(['M 104 690 L 104 40',BB],534),'c':(['M 418 372 C 390 440 338 468 274 468 C 150 468 92 370 92 250 C 92 130 150 32 274 32 C 340 32 394 60 424 124'],458),
'd':(['M 430 690 L 430 140 C 430 64 450 34 500 42',DB],544),'e':(['M 98 262 L 430 262 C 432 396 368 468 268 468 C 150 468 92 370 92 250 C 92 122 152 32 276 32 C 344 32 396 56 426 108'],514),
'f':(['M 318 676 C 220 704 152 664 152 556 L 152 40','M 40 462 L 300 462'],318),'g':(['M 430 462 L 430 -40 C 430 -140 364 -176 268 -176 C 200 -176 142 -160 104 -118',DB],534),
'h':(['M 104 690 L 104 40','M 104 300 C 128 410 206 468 284 468 C 380 468 418 402 418 306 L 418 40'],522),'i':(['M 104 462 L 104 40'],208),'ı':(['M 104 462 L 104 40'],208),'j':(['M 118 462 L 118 -52 C 118 -140 60 -172 -14 -158'],222),
'k':(['M 104 690 L 104 40','M 398 462 L 112 206','M 214 296 L 412 40'],454),'l':(['M 104 690 L 104 150 C 104 66 132 30 196 40'],232),
'm':(['M 104 462 L 104 40','M 104 300 C 126 410 192 468 260 468 C 344 468 376 402 376 306 L 376 40','M 376 300 C 398 410 466 468 534 468 C 618 468 650 402 650 306 L 650 40'],754),
'n':(['M 104 462 L 104 40','M 104 300 C 128 410 206 468 284 468 C 380 468 418 402 418 306 L 418 40'],522),'o':([E(266,250,174,218)],532),
'p':(['M 104 462 L 104 -170',BB],534),'q':(['M 430 462 L 430 -170',DB],534),'r':(['M 104 462 L 104 40','M 104 280 C 124 400 194 476 296 462'],334),
's':(['M 356 390 C 332 446 286 468 230 468 C 154 468 106 430 106 368 C 106 292 176 274 236 254 C 304 232 374 214 374 136 C 374 68 318 32 236 32 C 170 32 112 56 86 112'],452),
't':(['M 158 610 L 158 156 C 158 66 194 32 252 32 C 286 32 314 42 334 62','M 40 462 L 310 462'],362),
'u':(['M 104 462 L 104 194 C 104 98 146 32 236 32 C 318 32 394 90 418 200','M 418 462 L 418 140 C 418 64 438 34 488 42'],532),'v':(['M 58 462 L 238 44 L 418 462'],476),
'w':(['M 58 462 L 206 44 L 350 440 L 494 44 L 642 462'],700),'x':(['M 68 462 L 406 40','M 406 462 L 68 40'],474),'y':(['M 58 462 C 96 330 160 160 240 60','M 420 462 L 214 -34 C 178 -130 130 -174 52 -158'],478),
'z':(['M 74 462 L 388 462 L 78 38 L 402 38'],474),
'A':(['M 58 40 L 306 650 L 554 40','M 150 214 L 462 214'],612),'B':(['M 114 650 L 114 40','M 114 650 L 268 650 C 372 650 416 600 416 522 C 416 438 356 380 258 380 L 114 380','M 258 380 C 396 380 456 310 456 212 C 456 102 378 38 258 38 L 114 38'],546),
'C':(['M 556 528 C 514 618 446 656 358 656 C 190 656 96 520 96 345 C 96 170 190 34 358 34 C 448 34 518 74 562 160'],610),'D':(['M 114 650 L 114 40','M 114 650 L 244 650 C 448 650 550 520 550 345 C 550 170 448 38 244 38 L 114 38'],646),
'E':(['M 114 650 L 114 40','M 114 650 L 426 650','M 114 354 L 386 354','M 114 38 L 436 38'],486),'F':(['M 114 650 L 114 40','M 114 650 L 426 650','M 114 344 L 382 344'],462),
'G':(['M 556 538 C 514 622 446 656 358 656 C 190 656 96 520 96 345 C 96 170 190 34 358 34 C 456 34 526 66 566 122 L 566 318 L 390 318'],662),'H':(['M 114 650 L 114 40','M 522 650 L 522 40','M 114 354 L 522 354'],636),'I':(['M 114 650 L 114 40'],228),
'J':(['M 298 650 L 298 190 C 298 84 250 34 166 34 C 104 34 62 64 44 124'],410),'K':(['M 114 650 L 114 40','M 488 650 L 122 290','M 242 408 L 514 40'],554),'L':(['M 114 650 L 114 40','M 114 38 L 412 38'],448),
'M':(['M 114 40 L 114 650 L 392 200 L 670 650 L 670 40'],784),'N':(['M 114 40 L 114 650 L 536 40 L 536 650'],650),'O':([E(352,345,256,311)],704),
'P':(['M 114 650 L 114 40','M 114 650 L 278 650 C 398 650 454 584 454 490 C 454 392 398 326 278 326 L 114 326'],512),'Q':([E(352,345,256,311),'M 404 178 L 586 -30'],704),
'R':(['M 114 650 L 114 40','M 114 650 L 278 650 C 398 650 454 588 454 498 C 454 404 398 342 278 342 L 114 342','M 286 342 L 484 40'],538),
'S':(['M 436 548 C 404 626 344 656 272 656 C 168 656 104 600 104 514 C 104 412 190 386 278 360 C 376 330 470 300 470 188 C 470 88 390 34 278 34 C 182 34 106 74 78 158'],546),
'T':(['M 278 650 L 278 40','M 44 650 L 512 650'],556),'U':(['M 110 650 L 110 256 C 110 110 192 34 316 34 C 440 34 522 110 522 256 L 522 650'],632),'V':(['M 58 650 L 304 44 L 550 650'],608),
'W':(['M 58 650 L 242 44 L 426 620 L 610 44 L 794 650'],852),'X':(['M 72 650 L 512 40','M 512 650 L 72 40'],584),'Y':(['M 58 650 L 282 326 L 506 650','M 282 326 L 282 40'],564),'Z':(['M 78 650 L 494 650 L 82 38 L 508 38'],580),
'0':([E(278,345,186,311)],556),'1':(['M 92 530 L 264 650 L 264 40'],404),'2':(['M 92 500 C 104 606 172 656 262 656 C 366 656 432 594 432 500 C 432 356 236 222 92 38 L 454 38'],532),
'3':(['M 90 552 C 126 626 184 656 260 656 C 360 656 420 602 420 518 C 420 424 350 366 246 362 C 372 360 444 300 444 200 C 444 96 368 34 256 34 C 168 34 104 70 74 144'],526),
'4':(['M 356 650 L 74 218 L 492 218','M 380 420 L 380 40'],552),'5':(['M 420 650 L 152 650 L 126 360 C 170 396 220 414 270 414 C 384 414 452 338 452 226 C 452 104 372 34 256 34 C 174 34 112 66 78 136'],530),
'6':(['M 410 612 C 230 640 96 500 96 260 C 96 110 170 34 280 34 C 392 34 458 112 458 214 C 458 324 390 392 286 392 C 196 392 122 338 98 240'],546),'7':(['M 72 650 L 446 650 L 196 40'],494),
'8':([E(270,504,146,152),E(270,192,184,158)],540),'9':(['M 136 78 C 316 50 450 190 450 430 C 450 580 376 656 266 656 C 154 656 88 578 88 476 C 88 366 156 298 260 298 C 350 298 424 352 448 450'],546),
'-':(['M 70 256 L 254 256'],324),'–':(['M 60 256 L 440 256'],500),'/':(['M 320 720 L 60 -60'],380),"(":(['M 226 760 C 70 600 70 100 226 -70'],280),")":(['M 54 760 C 210 600 210 100 54 -70'],280),
'!':(['M 104 650 L 104 226'],208),'?':(['M 70 536 C 92 622 152 656 228 656 C 330 656 390 602 390 520 C 390 400 236 388 236 226'],440),
'&':(['M 566 300 C 540 130 430 34 288 34 C 162 34 88 96 88 192 C 88 340 372 380 372 536 C 372 610 326 656 258 656 C 188 656 142 612 142 544 C 142 430 330 250 560 40'],600),
'+':(['M 278 480 L 278 90','M 84 285 L 472 285'],556),
}
DOT=lambda x,y,r=62:translate(Polygon(nib(r,r*.96)),x,y)
def tick(x,y,d=1): return sweep(f'M {x+6} {y+26} L {x-34} {y-104}',w=.92,flare=0)
X={'.':[(DOT(98,58),)],':':[(DOT(98,58),),(DOT(98,404),)],',':[(DOT(98,58,58),),(sweep('M 116 40 C 112 -30 90 -76 48 -112',w=.55,flare=0),)],'’':[(DOT(98,636,56),),(sweep('M 116 620 C 112 556 90 512 50 480',w=.55,flare=0),)],"'":[(sweep('M 98 670 L 98 520',w=.8),)],'·':[(DOT(98,280),)],'‘':[(DOT(98,524,56),),(sweep('M 80 540 C 84 604 106 648 146 680',w=.55,flare=0),)]}
ADV={'.':196,':':196,',':196,'’':196,"'":196,'·':196,'‘':196}
sh={k:unary_union([sweep(d) for d in v[0]]) for k,v in G.items()}; adv={k:v[1] for k,v in G.items()}
for k,v in X.items(): sh[k]=unary_union([q[0] for q in v]); adv[k]=ADV[k]
sh['i']=unary_union([sh['i'],DOT(104,644)]); sh['j']=unary_union([sh['j'],DOT(118,644)])
for k in '!?': sh[k]=unary_union([sh[k],DOT(104 if k=='!' else 236,58)])
AC={'´':'M -34 568 L 62 694','`':'M 34 568 L -62 694','^':'M -104 580 L 0 690 L 104 580','¸':'M 6 10 L -12 -58 C 70 -66 78 -176 -46 -164'}
ac={k:sweep(d,w=.72,flare=.05) for k,d in AC.items()}; ac['¨']=unary_union([DOT(-84,640,50),DOT(84,640,50)])
for ch,b,a,x in [('é','e','´',268),('è','e','`',262),('ê','e','^',266),('ë','e','¨',266),('à','a','`',238),('â','a','^',246),('ù','u','`',252),('û','u','^',262),('ü','u','¨',262),('ô','o','^',266),('ö','o','¨',266),('î','ı','^',104),('ï','ı','¨',104),('ç','c','¸',276),('É','E','´',276),('È','E','`',270),('Ê','E','^',276),('À','A','`',300),('Â','A','^',306),('Ç','C','¸',362),('Î','I','^',114),('Ô','O','^',352)]:
    sh[ch]=unary_union([sh[b],translate(ac[a],x,190 if b in 'EAIO' else 0)]); adv[ch]=adv[b]
def glyph(g):
    pen=TTGlyphPen(None)
    if g is not None:
        for q in ([g] if g.geom_type=='Polygon' else g.geoms):
            if q.area<200: continue
            q=orient(q,-1)
            for r in [q.exterior,*q.interiors]:
                c=np.array(r.simplify(1.1).coords)[:-1]; P=[tuple(map(round,p)) for p in c]; m=[(round((a[0]+b[0])/2),round((a[1]+b[1])/2)) for a,b in zip(P,P[1:]+P[:1])]; pen.moveTo(m[-1])
                for p,e in zip(P,m): pen.qCurveTo(p,e)
                pen.closePath()
    return pen.glyph()
N=lambda ch:f'u{ord(ch):04X}'; order=['.notdef','space','nbsp']+[N(c) for c in adv]; gl={k:glyph(None) for k in order[:3]}; mt={'.notdef':(400,0),'space':(212,0),'nbsp':(212,0)}
for c in adv: gl[N(c)]=glyph(sh[c]); mt[N(c)]=(adv[c],0)
fb=FontBuilder(1000,isTTF=True); fb.setupGlyphOrder(order); fb.setupCharacterMap({32:'space',160:'nbsp',**{ord(c):N(c) for c in adv}}); fb.setupGlyf(gl); g=fb.font['glyf']
fb.setupHorizontalMetrics({k:(w,g[k].xMin if g[k].numberOfContours else 0) for k,(w,_) in mt.items()}); fb.setupHorizontalHeader(ascent=930,descent=-250)
fb.setupNameTable({'familyName':'Anandu Wall','styleName':'Bold','copyright':'(c) 2026 Ananda Narayanan Udayakumar'}); fb.setupOS2(sTypoAscender=930,sTypoDescender=-250,sTypoLineGap=0,usWinAscent=980,usWinDescent=260,usWeightClass=700,sxHeight=500,sCapHeight=690); fb.setupPost()
K=lambda s:'['+' '.join(N(c) for c in s if c in adv)+']'
fb.addOpenTypeFeatures(f'feature kern {{ pos {K("TVWYF")} {K("aàâceéèêëdgoôqsumnpr")} -52; pos {K("LRA")} {K("TVWY’")} -46; pos {K("rf")} {K("aàâceéèêdgoôq.,")} -16; pos {K("vwy")} {K("aceéèêdoôq.,")} -16; pos {K("oôebpé")} {K("vwyx")} -10; pos {K("kx")} {K("eéèocdqa")} -14; pos {K("P")} {K("aeo.,")} -30; }} kern;')
fb.save('anandu-wall.ttf'); fb.font.flavor='woff2'; fb.font.save('anandu-wall.woff2'); print(len(order),os.path.getsize('anandu-wall.woff2'))
