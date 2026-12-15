"""Original icon art for The Bible Companion: open book under a soft warm light.
Run: python3 store/src/icon_art.py  (writes store/icon-1024.png, store/play-icon-512.png, assets/*)"""
import math, os
from PIL import Image, ImageDraw, ImageFilter
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
BG_TOP=(244,242,234); BG_BOT=(230,239,231)
INDIGO=(111,140,116); INDIGO_D=(86,114,93); WARM=(245,166,35); WARM_L=(255,214,140)  # INDIGO names kept; now sage
def lerp(a,b,t): return tuple(int(a[i]+(b[i]-a[i])*t) for i in range(len(a)))
def background(w,h=None):
    h=h or w; im=Image.new('RGB',(w,h)); d=ImageDraw.Draw(im)
    for y in range(h): d.line([(0,y),(w,y)],fill=lerp(BG_TOP,BG_BOT,y/h))
    return im
def foreground(size, scale=1.0, glow_strength=0.85):
    fg=Image.new('RGBA',(size,size),(0,0,0,0)); u=size/1024*scale; off=(1-scale)*size/2
    P=lambda x,y:(off+x*u, off+y*u)
    g=Image.new('L',(size,size),0); gd=ImageDraw.Draw(g); cx,cy=P(512,430); r=230*u
    gd.ellipse([cx-r,cy-r,cx+r,cy+r],fill=255); g=g.filter(ImageFilter.GaussianBlur(r*0.45))
    warm=Image.new('RGBA',(size,size),WARM_L+(0,)); warm.putalpha(g.point(lambda v:int(v*glow_strength)))
    fg=Image.alpha_composite(fg,warm); d=ImageDraw.Draw(fg)
    for ang in (-50,-25,0,25,50):
        a=math.radians(ang-90)
        x1,y1=P(512+math.cos(a)*300,520+math.sin(a)*300); x2,y2=P(512+math.cos(a)*190,520+math.sin(a)*190)
        d.line([(x2,y2),(x1,y1)],fill=WARM+(255,),width=int(26*u)); rr=13*u
        for (x,y) in ((x1,y1),(x2,y2)): d.ellipse([x-rr,y-rr,x+rr,y+rr],fill=WARM+(255,))
    def edge(s,w,ytop,ybot,dt,db,N=60):
        pts=[P(512+s*w*i/N, ytop-70*math.sin(math.pi*i/N*0.9)*0.6-30*i/N+dt) for i in range(N+1)]
        pts+=[P(512+s*w*i/N, ybot-40*math.sin(math.pi*i/N*0.9)*0.5-20*i/N+db) for i in range(N,-1,-1)]
        return pts
    for s in (-1,1): d.polygon(edge(s,322,600,760,20,34),fill=INDIGO+(255,))
    for s in (-1,1): d.polygon(edge(s,300,560,760,0,0),fill=(255,253,248,255))
    for s in (-1,1):
        for k in range(3):
            pts=[]
            for i in range(31):
                t=0.18+0.62*i/30
                pts.append(P(512+s*300*t, 620+k*40-70*math.sin(math.pi*t*0.9)*0.6*(1-k*0.25)-30*t+k*6))
            d.line(pts,fill=(201,221,206,255),width=int(12*u),joint='curve')
    d.line([P(512,548),P(512,770)],fill=INDIGO_D+(255,),width=int(10*u))
    return fg
if __name__=='__main__':
    S=4096
    full=Image.alpha_composite(background(S).convert('RGBA'),foreground(S)).resize((1024,1024),Image.LANCZOS).convert('RGB')
    full.save(f'{ROOT}/store/icon-1024.png'); full.resize((512,512),Image.LANCZOS).save(f'{ROOT}/store/play-icon-512.png')
    os.makedirs(f'{ROOT}/assets',exist_ok=True)
    full.save(f'{ROOT}/assets/icon-only.png')
    fgA=foreground(S,0.95).resize((1024,1024),Image.LANCZOS); fgA.save(f'{ROOT}/assets/icon-foreground.png')
    background(1024).save(f'{ROOT}/assets/icon-background.png')
    for name,bg in (("splash.png",(244,242,234)),("splash-dark.png",(18,26,22))):
        im=Image.new('RGBA',(2732,2732),bg+(255,)); f=foreground(S,1.0, 0.85 if bg[0]>100 else 0.35).resize((900,900),Image.LANCZOS)
        im.alpha_composite(f,((2732-900)//2,(2732-900)//2)); im.convert('RGB').save(f'{ROOT}/assets/{name}')
