#!/usr/bin/env python3
"""Render bento-card service videos (stage 11).

Plain white background, static distinct objects (no floating), and a UNIQUE
story-driven animation per service: something actually happens on/around the
device (cursor click, scan line, receipt printing, bulb turning on, typing
chat...) instead of one repeated dashed-line + bubbles template.
"""
import math, os, subprocess, sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W, H, FPS, DUR = 960, 720, 24, 6.0
BLUE, ORANGE, GREEN, INK, GREY = (11,79,216), (249,115,22), (22,163,74), (10,10,10), (100,116,139)
RED, AMBER, LINE = (220,38,38), (245,158,11), (226,232,240)
FONT_B = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
FONT_R = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
fb = lambda s: ImageFont.truetype(FONT_B, s)
fr = lambda s: ImageFont.truetype(FONT_R, s)

# objects: (path, cx, cy, width) — unchanged from stage 10 (Bao: images perfect)
OBJECTS = {
 "websites":        [("public/images/scenes/websites-monitor.webp",470,430,760)],
 "web-apps":        [("public/images/cutouts/web-apps.webp",480,450,780)],
 "android-apps":    [("public/images/cutouts/android-apps.webp",430,440,700)],
 "hosting":         [("public/images/cutouts/hosting.webp",470,460,780)],
 "vps-cloud":       [("public/images/cutouts/vps-cloud.webp",400,440,430)],
 "repairs-support": [("public/images/cutouts/repairs-support.webp",480,460,800)],
 "networks-cctv":   [("public/images/cutouts/networks-cctv.webp",330,430,520),
                     ("public/images/products/wifi-router.webp",730,520,380)],
 "business-software":[("public/images/scenes/business-pos.webp",470,450,780)],
 "automation":      [("public/images/cutouts/automation.webp",470,470,780)],
 "maintenance":     [("public/images/scenes/maintenance-toolkit.webp",470,460,800)],
 "other":           [("public/images/scenes/other-headset.webp",470,440,740)],
}

# ---------- easing / timing ----------
def cl(x): return max(0.0, min(1.0, x))
def seg(t, a, b): return cl((t-a)/(b-a))            # 0..1 across a..b
def eo(x): x=cl(x); return 1-(1-x)**3               # ease-out cubic
def eio(x): x=cl(x); return x*x*(3-2*x)             # smoothstep
def eob(x):                                          # ease-out back (pop)
    x=cl(x); c=1.70158; return 1+(c+1)*(x-1)**3+c*(x-1)**2
def bez(p1,c,p2,t):
    return ((1-t)**2*p1[0]+2*(1-t)*t*c[0]+t*t*p2[0],
            (1-t)**2*p1[1]+2*(1-t)*t*c[1]+t*t*p2[1])

def load_obj(path,w):
    im=Image.open(os.path.join(ROOT,path)).convert("RGBA")
    h=round(im.height*w/im.width)
    if h>470: w,h=round(w*470/h),470
    return im.resize((w,h),Image.LANCZOS)

# ---------- drawing helpers (all draw on RGBA overlay) ----------
def card(w,h,r=22,fill=(255,255,255,245)):
    """Floating glass UI card with soft shadow, returns RGBA image."""
    img=Image.new("RGBA",(w+40,h+40),(0,0,0,0))
    sh=Image.new("RGBA",img.size,(0,0,0,0)); sd=ImageDraw.Draw(sh)
    sd.rounded_rectangle([20,26,w+20,h+26],r,fill=(15,23,42,70))
    img.alpha_composite(sh.filter(ImageFilter.GaussianBlur(10)))
    d=ImageDraw.Draw(img)
    d.rounded_rectangle([20,20,w+20,h+20],r,fill=fill,outline=LINE+(255,),width=2)
    return img

def paste_card(base,img,cx,cy,alpha=1.0,scale=1.0):
    if scale!=1.0:
        img=img.resize((max(1,int(img.width*scale)),max(1,int(img.height*scale))),Image.LANCZOS)
    if alpha<1.0:
        img=img.copy(); img.putalpha(img.getchannel("A").point(lambda a:int(a*alpha)))
    base.alpha_composite(img,(int(cx-img.width/2),int(cy-img.height/2)))

def tick(d,cx,cy,s,colour,p,width=7):
    """Progressively drawn check mark."""
    pts=[(cx-0.42*s,cy+0.02*s),(cx-0.12*s,cy+0.34*s),(cx+0.46*s,cy-0.36*s)]
    total=sum(math.dist(pts[i],pts[i+1]) for i in range(2)); want=total*cl(p); done=0
    for i in range(2):
        seglen=math.dist(pts[i],pts[i+1])
        if done+seglen<=want:
            d.line([pts[i],pts[i+1]],fill=colour+(255,),width=width,joint="curve"); done+=seglen
        elif done<want:
            f=(want-done)/seglen
            d.line([pts[i],(pts[i][0]+(pts[i+1][0]-pts[i][0])*f,
                            pts[i][1]+(pts[i+1][1]-pts[i][1])*f)],
                   fill=colour+(255,),width=width,joint="curve"); break

def badge(base,cx,cy,r,colour,p,glyph=None):
    """Coloured circle badge popping in, with drawn tick or glyph."""
    if p<=0: return
    s=eob(p); rr=r*s
    glow=Image.new("RGBA",(W,H),(0,0,0,0)); gd=ImageDraw.Draw(glow)
    gd.ellipse([cx-rr*1.7,cy-rr*1.7,cx+rr*1.7,cy+rr*1.7],fill=colour+(60,))
    base.alpha_composite(glow.filter(ImageFilter.GaussianBlur(16)))
    d=ImageDraw.Draw(base)
    d.ellipse([cx-rr,cy-rr,cx+rr,cy+rr],fill=colour+(255,),outline=(255,255,255,255),width=4)
    if glyph: d.text((cx,cy),glyph,font=fb(int(r*0.95)),fill=(255,255,255,255),anchor="mm")
    else: tick(d,cx,cy,r*1.05,(255,255,255),seg(p,0.35,1.0),width=max(4,int(r*0.22)))

def ripple(d,cx,cy,t0,t,colour=BLUE,maxr=64):
    p=seg(t,t0,t0+0.9)
    if 0<p<1:
        for k in range(2):
            pp=cl(p*1.25-k*0.22)
            if pp<=0: continue
            r=8+pp*maxr; a=int(200*(1-pp))
            d.ellipse([cx-r,cy-r,cx+r,cy+r],outline=colour+(a,),width=4)

def glow_spot(base,cx,cy,r,colour,alpha):
    if alpha<=0: return
    g=Image.new("RGBA",(W,H),(0,0,0,0)); gd=ImageDraw.Draw(g)
    gd.ellipse([cx-r,cy-r,cx+r,cy+r],fill=colour+(int(150*alpha),))
    base.alpha_composite(g.filter(ImageFilter.GaussianBlur(r*0.55)))

def progress(d,x,y,w,h,p,colour=BLUE):
    d.rounded_rectangle([x,y,x+w,y+h],h//2,fill=(226,232,240,255))
    if p>0: d.rounded_rectangle([x,y,x+max(h,w*cl(p)),y+h],h//2,fill=colour+(255,))

def pill(base,cx,cy,text,colour,p,sub=None):
    if p<=0: return
    tw=fb(30).getlength(text); w=int(tw+96); h=88 if sub else 68
    img=card(w,h,r=h//2); d=ImageDraw.Draw(img)
    d.ellipse([36,h/2-2,h-4+20,h-16+20] if False else [38,20+h/2-24,86,20+h/2+24],fill=colour+(255,))
    tick(d,62,20+h/2,30,(255,255,255),seg(p,0.3,0.9),width=6)
    d.text((100,20+h/2-(14 if sub else 0)),text,font=fb(30),fill=INK+(255,),anchor="lm")
    if sub: d.text((100,20+h/2+20),sub,font=fr(21),fill=GREY+(255,),anchor="lm")
    paste_card(base,img,cx,cy+ (1-eo(p))*26,alpha=min(1,p*2),scale=0.85+0.15*eob(p))

# ---------- per-service animations ----------
def anim_websites(base,t):
    d=ImageDraw.Draw(base)
    # section highlights reveal on the monitor as the visitor scrolls
    boxes=[((205,250,585,360),BLUE,1.9),((205,375,400,485),ORANGE,2.35),((415,375,585,485),GREEN,2.8)]
    for (x1,y1,x2,y2),col,a in boxes:
        p=seg(t,a,a+0.45)
        if p>0:
            d.rounded_rectangle([x1,y1,x1+(x2-x1)*eo(p),y2],14,outline=col+(int(220*min(1,p*2)),),width=4)
    # cursor travels across the monitor and clicks the button
    if t<2.6:
        p=eio(seg(t,0.35,1.65))
        x,y=bez((255,285),(430,300),(252,392),p)
        if t>1.65: x,y=252,392
        ripple(d,252,392,1.7,t)
        cur=[(x,y),(x,y+34),(x+10,y+25),(x+16,y+40),(x+23,y+37),(x+17,y+22),(x+30,y+22)]
        d.polygon(cur,fill=(255,255,255,255),outline=INK+(255,))
    # phone notification slides down
    p=seg(t,3.15,3.75)
    if p>0:
        img=card(300,92,r=20); dd=ImageDraw.Draw(img)
        dd.ellipse([38,38,82,82],fill=ORANGE+(255,)); dd.text((60,60),"✉",font=fb(26),fill=(255,255,255,255),anchor="mm")
        dd.text((96,48),"New enquiry",font=fb(27),fill=INK+(255,),anchor="lm")
        dd.text((96,80),"via your website",font=fr(21),fill=GREY+(255,),anchor="lm")
        paste_card(base,img,715,120+eo(p)*70,alpha=min(1,p*2))
    pill(base,330,655,"WhatsApp reply sent",GREEN,seg(t,4.25,4.85))

def anim_web_apps(base,t):
    d=ImageDraw.Draw(base)
    # live chart card: bars grow, trend line draws
    p=seg(t,0.35,0.9)
    if p>0:
        img=card(330,210); dd=ImageDraw.Draw(img)
        dd.text((44,52),"Live sales",font=fb(27),fill=INK+(255,),anchor="lm")
        heights=[52,86,64,112,92,138]
        for i,hh in enumerate(heights):
            bp=eo(seg(t,0.6+i*0.16,1.25+i*0.16)); bh=hh*bp
            x=52+i*46; col=ORANGE if i==5 else BLUE
            dd.rounded_rectangle([x,196-bh,x+30,196],7,fill=col+(255,))
        lp=seg(t,1.2,2.2); pts=[(67+i*46,196-h-16) for i,h in enumerate(heights)]
        n=max(2,int(lp*len(pts))+ (1 if lp>0 else 0))
        if lp>0: dd.line(pts[:min(n,len(pts))],fill=GREEN+(255,),width=5,joint="curve")
        paste_card(base,img,215,140-(1-eo(p))*40,alpha=min(1,p*2))
    # counter card counts up
    p=seg(t,1.5,2.0)
    if p>0:
        img=card(300,120); dd=ImageDraw.Draw(img)
        val=int(1248*eo(seg(t,1.7,3.2)))
        dd.text((44,58),f"{val:,}",font=fb(44),fill=BLUE+(255,),anchor="lm")
        dd.text((44,104),"orders today",font=fr(22),fill=GREY+(255,),anchor="lm")
        paste_card(base,img,745,115-(1-eo(p))*40,alpha=min(1,p*2))
    # sync spinner over tablet -> tick
    cx,cy=725,430
    if 2.6<t<4.1:
        a0=(t-2.6)*540
        d.ellipse([cx-46,cy-46,cx+46,cy+46],fill=(255,255,255,235),outline=LINE+(255,),width=2)
        d.arc([cx-30,cy-30,cx+30,cy+30],a0,a0+250,fill=BLUE+(255,),width=9)
        d.text((cx,cy+72),"Syncing…",font=fb(24),fill=INK+(255,),anchor="mm")
    badge(base,cx,cy,42,GREEN,seg(t,4.1,4.6))
    # report card slides out at the bottom
    p=seg(t,4.35,4.95)
    if p>0:
        img=card(360,92,r=20); dd=ImageDraw.Draw(img)
        dd.rounded_rectangle([40,40,78,92],8,fill=RED+(255,)); dd.text((59,66),"PDF",font=fb(17),fill=(255,255,255,255),anchor="mm")
        dd.text((96,52),"Weekly report",font=fb(27),fill=INK+(255,),anchor="lm")
        dd.text((96,84),"ready to download",font=fr(21),fill=GREY+(255,),anchor="lm")
        paste_card(base,img,480,700-(eo(p))*55,alpha=min(1,p*2))

def anim_android(base,t):
    d=ImageDraw.Draw(base)
    # tap ripple on the phone screen
    ripple(d,470,360,0.55,t,maxr=78); ripple(d,470,360,1.15,t,colour=ORANGE,maxr=58)
    d.ellipse([456,346,484,374],fill=(255,255,255,180),outline=BLUE+(255,),width=3) if t<1.8 else None
    # order progress card slides up: steps fill one by one
    p=seg(t,1.55,2.15)
    if p>0:
        img=card(430,190); dd=ImageDraw.Draw(img)
        dd.text((44,52),"Your order",font=fb(28),fill=INK+(255,),anchor="lm")
        steps=["Placed","Packed","On the way"]; xs=[80,215,350]
        fillp=eo(seg(t,2.2,4.0))
        dd.line([(xs[0],116),(xs[2],116)],fill=LINE+(255,),width=7)
        if fillp>0: dd.line([(xs[0],116),(xs[0]+(xs[2]-xs[0])*fillp,116)],fill=GREEN+(255,),width=7)
        for i,(x,label) in enumerate(zip(xs,steps)):
            on=seg(t,2.2+i*0.75,2.55+i*0.75)
            dd.ellipse([x-24,92,x+24,140],fill=(GREEN if on>0.5 else (203,213,225))+(255,),
                       outline=(255,255,255,255),width=4)
            if on>0.5: tick(dd,x,116,26,(255,255,255),seg(on,0.5,1),width=6)
            dd.text((x,168),label,font=fb(22),fill=INK+(255,),anchor="mm")
        paste_card(base,img,470,700-eo(p)*95,alpha=min(1,p*2))
    # notification banner drops from top
    p=seg(t,3.3,3.85)
    if p>0:
        img=card(420,88,r=20); dd=ImageDraw.Draw(img)
        dd.ellipse([36,36,80,80],fill=BLUE+(255,)); dd.text((58,58),"♪",font=fb(26),fill=(255,255,255,255),anchor="mm")
        dd.text((94,48),"Driver is nearby",font=fb(27),fill=INK+(255,),anchor="lm")
        dd.text((94,78),"Arriving in 5 minutes",font=fr(21),fill=GREY+(255,),anchor="lm")
        paste_card(base,img,480,60+eo(p)*55,alpha=min(1,p*2))
    badge(base,805,300,52,GREEN,seg(t,4.35,4.9))
    d.text((805,382),"Payment\nconfirmed",font=fb(24),fill=INK+(255,),anchor="mm",align="center") if t>4.7 else None

def anim_hosting(base,t):
    d=ImageDraw.Draw(base)
    # LED chase along the server front
    for i in range(9):
        x=315+i*42; y=492
        phase=(t*2.2-i*0.35)%2.2
        on=phase<0.9
        col=GREEN if i%3 else ORANGE
        if on: glow_spot(base,x,y,26,col,0.55)
        d.ellipse([x-8,y-8,x+8,y+8],fill=(col if on else (203,213,225))+(255,),
                  outline=(255,255,255,255),width=2)
    # uptime line draws in a card
    p=seg(t,0.4,0.95)
    if p>0:
        img=card(340,190); dd=ImageDraw.Draw(img)
        dd.text((44,50),"99.9% uptime",font=fb(30),fill=INK+(255,),anchor="lm")
        pts=[(50+i*38,150-([0,14,8,26,20,38,46][i])) for i in range(7)]
        lp=seg(t,0.9,2.4); n=1+lp*6
        drawn=[]
        for i in range(7):
            if i<=n: drawn.append(pts[i])
            elif i-1<n:
                f=n-(i-1); drawn.append((pts[i-1][0]+(pts[i][0]-pts[i-1][0])*f,
                                          pts[i-1][1]+(pts[i][1]-pts[i-1][1])*f)); break
        if len(drawn)>1: dd.line(drawn,fill=GREEN+(255,),width=6,joint="curve")
        if drawn: dd.ellipse([drawn[-1][0]-8,drawn[-1][1]-8,drawn[-1][0]+8,drawn[-1][1]+8],
                             fill=GREEN+(255,),outline=(255,255,255,255),width=3)
        paste_card(base,img,225,140-(1-eo(p))*40,alpha=min(1,p*2))
    # SSL lock: shackle closes, then glows
    p=seg(t,2.3,3.1)
    if p>0:
        cx,cy=765,150
        glow_spot(base,cx,cy,95,GREEN,0.5*seg(t,3.0,3.6))
        d.ellipse([cx-58,cy-58,cx+58,cy+58],fill=(255,255,255,245),outline=LINE+(255,),width=2)
        shackle=seg(t,2.5,3.05)
        d.arc([cx-24,cy-42,cx+24,cy+6],180,180+180*eio(shackle),fill=GREEN+(255,),width=10)
        d.rounded_rectangle([cx-34,cy-8,cx+34,cy+40],10,fill=GREEN+(255,))
        d.ellipse([cx-8,cy+6,cx+8,cy+22],fill=(255,255,255,255))
        d.line([(cx,cy+16),(cx,cy+30)],fill=(255,255,255,255),width=6)
        if t>3.15: d.text((cx,cy+88),"SSL secured",font=fb(25),fill=INK+(255,),anchor="mm")
    # backup progress fills at the bottom
    p=seg(t,3.7,4.2)
    if p>0:
        img=card(460,110,r=20); dd=ImageDraw.Draw(img)
        pct=int(100*eo(seg(t,3.9,5.2)))
        dd.text((44,52),"Daily backup",font=fb(27),fill=INK+(255,),anchor="lm")
        dd.text((456,52),f"{pct}%",font=fb(27),fill=BLUE+(255,),anchor="rm")
        progress(dd,44,84,412,16,eo(seg(t,3.9,5.2)),BLUE)
        paste_card(base,img,480,700-eo(p)*58,alpha=min(1,p*2))

def anim_vps(base,t):
    d=ImageDraw.Draw(base)
    # cloud outline draws itself top-right
    cx,cy=745,190
    cp=seg(t,0.4,1.6)
    if cp>0:
        arcs=[([cx-105,cy-45,cx-15,cy+45],90,270),([cx-70,cy-95,cx+40,cy+15],180,340),
              ([cx+5,cy-70,cx+105,cy+30],250,90),([cx-15,cy+5,cx+105,cy+55],0,90)]
        for box,a1,a2 in arcs:
            span=(a2-a1)%360; end=a1+span*cl(cp*1.15)
            d.arc(box,a1,end,fill=BLUE+(255,),width=8)
        d.line([(cx-60,cy+50),(cx-60+125*cl(cp*1.3-0.3),cy+50)],fill=BLUE+(255,),width=8)
    # server nodes scale up inside the cloud, one after another
    for i,(nx,ny) in enumerate([(690,185),(762,150),(805,215)]):
        p=seg(t,1.5+i*0.55,2.0+i*0.55)
        if p<=0: continue
        s=eob(p); w,h=86*s,58*s
        d.rounded_rectangle([nx-w/2,ny-h/2,nx+w/2,ny+h/2],10,fill=(255,255,255,248),
                            outline=BLUE+(255,),width=3)
        for r in range(2):
            yy=ny-h/4+r*h/2
            d.line([(nx-w/2+12,yy),(nx+w/2-26,yy)],fill=GREY+(255,),width=5)
            d.ellipse([nx+w/2-20,yy-6,nx+w/2-8,yy+6],fill=GREEN+(255,))
        if i==2 and t>2.9:
            d.text((nx,ny+58),"New server",font=fb(23),fill=INK+(255,),anchor="mm")
    # CPU gauge needle sweeps and settles
    p=seg(t,2.9,3.4)
    if p>0:
        img=card(290,190); dd=ImageDraw.Draw(img)
        gx,gy,gr=165,140,86
        dd.arc([gx-gr,gy-gr,gx+gr,gy+gr],180,360,fill=LINE+(255,),width=16)
        frac=0.18+0.5*eio(seg(t,3.2,4.3))+0.05*math.sin(t*3)*seg(t,4.3,4.8)
        dd.arc([gx-gr,gy-gr,gx+gr,gy+gr],180,180+180*frac,fill=ORANGE+(255,),width=16)
        ang=math.radians(180+180*frac)
        dd.line([(gx,gy),(gx+62*math.cos(ang),gy+62*math.sin(ang))],fill=INK+(255,),width=7)
        dd.ellipse([gx-11,gy-11,gx+11,gy+11],fill=INK+(255,))
        dd.text((gx,gy+34),f"CPU {int(frac*100)}%",font=fb(26),fill=INK+(255,),anchor="mm")
        paste_card(base,img,760,445,alpha=min(1,p*2),scale=0.85+0.15*eob(p))
    # snapshot: frame corners capture the rack with a flash
    p=seg(t,4.35,4.9)
    if p>0:
        flash=seg(t,4.55,4.7)*(1-seg(t,4.7,5.05))
        if flash>0:
            fl=Image.new("RGBA",(W,H),(255,255,255,int(120*flash))); base.alpha_composite(fl)
        x1,y1,x2,y2=195,185,605,695; L=54*eo(p)
        for (x,y,dx,dy) in [(x1,y1,1,1),(x2,y1,-1,1),(x1,y2,1,-1),(x2,y2,-1,-1)]:
            d.line([(x,y),(x+dx*L,y)],fill=BLUE+(255,),width=9)
            d.line([(x,y),(x,y+dy*L)],fill=BLUE+(255,),width=9)
    pill(base,720,645,"Snapshot saved",GREEN,seg(t,4.85,5.35))

def anim_repairs(base,t):
    d=ImageDraw.Draw(base)
    # diagnostic scan line sweeps across the motherboard
    sp=seg(t,0.45,2.3)
    if 0<sp<1:
        x=210+560*eio(sp)
        band=Image.new("RGBA",(W,H),(0,0,0,0)); bd=ImageDraw.Draw(band)
        bd.rectangle([x-46,360,x+46,625],fill=BLUE+(52,))
        base.alpha_composite(band.filter(ImageFilter.GaussianBlur(18)))
        d.line([(x,355),(x,630)],fill=BLUE+(235,),width=5)
        d.polygon([(x-14,338),(x+14,338),(x,358)],fill=BLUE+(255,))
    # fault spot pulses red where the scan found it
    if t>1.55:
        fx,fy=535,478; pulse=0.5+0.5*math.sin(t*6)
        glow_spot(base,fx,fy,58,RED,0.35+0.4*pulse*seg(t,1.55,2.0))
        r=26+8*pulse
        d.ellipse([fx-r,fy-r,fx+r,fy+r],outline=RED+(255,),width=5)
        d.text((fx,fy),"!",font=fb(34),fill=RED+(255,),anchor="mm")
        if t>2.0:
            img=card(250,76,r=18); dd=ImageDraw.Draw(img)
            dd.text((145,58),"Fault found",font=fb(27),fill=RED+(255,),anchor="mm")
            paste_card(base,img,fx,300,alpha=min(1,seg(t,2.0,2.4)*2))
    # fan starts spinning (rotating blades over the fan housing)
    if t>3.0:
        fx,fy=725,505; speed=eo(seg(t,3.0,3.9))
        ang=(t-3.0)*300*speed
        d.ellipse([fx-52,fy-52,fx+52,fy+52],fill=(15,23,42,60))
        for k in range(5):
            a=math.radians(ang+k*72)
            d.line([(fx,fy),(fx+44*math.cos(a),fy+44*math.sin(a))],
                   fill=(226,232,240,220),width=13)
        d.ellipse([fx-13,fy-13,fx+13,fy+13],fill=(71,85,105,255))
        if t>3.9: d.text((fx,fy+82),"Fan running",font=fb(23),fill=INK+(255,),anchor="mm")
    badge(base,215,215,50,GREEN,seg(t,4.35,4.9))
    if t>4.75: d.text((215,292),"Test passed",font=fb(25),fill=INK+(255,),anchor="mm")

def anim_networks(base,t):
    d=ImageDraw.Draw(base)
    # REC indicator blinks
    if (t%1.2)<0.75:
        d.ellipse([52,52,84,84],fill=RED+(255,))
    d.text((96,68),"REC",font=fb(30),fill=INK+(255,),anchor="lm")
    # IR LEDs glow around the camera lens
    lx,ly=205,468
    ir=seg(t,0.4,1.1)*(0.75+0.25*math.sin(t*4))
    for k in range(8):
        a=math.radians(k*45+12); x,y=lx+62*math.cos(a),ly+62*math.sin(a)
        glow_spot(base,x,y,22,RED,0.65*ir)
        d.ellipse([x-7,y-7,x+7,y+7],fill=RED+(int(255*cl(ir)),),outline=(255,255,255,255),width=2)
    # motion-detection box tracks across the scene
    mp=seg(t,1.1,3.1)
    if mp>0:
        bx,by=bez((330,430),(520,330),(665,470),eio(mp))
        bw,bh=170,150
        col=ORANGE if mp<1 else GREEN
        for (x,y,dx,dy) in [(bx-bw/2,by-bh/2,1,1),(bx+bw/2,by-bh/2,-1,1),
                            (bx-bw/2,by+bh/2,1,-1),(bx+bw/2,by+bh/2,-1,-1)]:
            d.line([(x,y),(x+dx*36,y)],fill=col+(255,),width=7)
            d.line([(x,y),(x,y+dy*36)],fill=col+(255,),width=7)
        label="Motion" if mp<1 else "Tracked ✓"
        tw=fb(24).getlength(label)+30
        d.rounded_rectangle([bx-tw/2,by-bh/2-46,bx+tw/2,by-bh/2-8],9,fill=col+(255,))
        d.text((bx,by-bh/2-27),label,font=fb(24),fill=(255,255,255,255),anchor="mm")
    # alert pulse travels camera -> router, wifi arcs light up
    ap=seg(t,3.15,3.95)
    if 0<ap<1:
        x,y=bez((300,420),(560,300),(725,455),eio(ap))
        glow_spot(base,x,y,40,ORANGE,0.8)
        d.ellipse([x-11,y-11,x+11,y+11],fill=ORANGE+(255,),outline=(255,255,255,255),width=3)
    if t>3.9:
        for i,r in enumerate([34,58,82]):
            p=seg(t,3.9+i*0.22,4.35+i*0.22)
            if p>0:
                d.arc([730-r,470-r,730+r,470+r],215,325,fill=BLUE+(int(255*min(1,p*2)),),width=9)
    # phone alert card + shield
    p=seg(t,4.15,4.7)
    if p>0:
        img=card(320,92,r=20); dd=ImageDraw.Draw(img)
        dd.ellipse([38,38,82,82],fill=ORANGE+(255,)); dd.text((60,60),"!",font=fb(28),fill=(255,255,255,255),anchor="mm")
        dd.text((96,48),"Phone alert",font=fb(27),fill=INK+(255,),anchor="lm")
        dd.text((96,80),"Live view opened",font=fr(21),fill=GREY+(255,),anchor="lm")
        paste_card(base,img,745,140-(1-eo(p))*46,alpha=min(1,p*2))
    badge(base,180,640,44,GREEN,seg(t,4.8,5.3))

def anim_business(base,t):
    d=ImageDraw.Draw(base)
    # barcode card + red laser sweep
    p=seg(t,0.35,0.85)
    if p>0:
        img=card(300,170); dd=ImageDraw.Draw(img)
        dd.text((44,48),"Scan item",font=fb(26),fill=INK+(255,),anchor="lm")
        widths=[5,2,8,3,3,9,2,5,7,3,2,8,4,6]
        x=48
        for wdt in widths:
            dd.rectangle([x,78,x+wdt*2,168],fill=INK+(255,)); x+=wdt*2+7
        paste_card(base,img,215,140-(1-eo(p))*40,alpha=min(1,p*2))
        lp=seg(t,0.9,2.0)
        if 0<lp<1:
            lx=105+220*eio(lp)
            glow_spot(base,lx,150,60,RED,0.35)
            d.line([(lx,95),(lx,205)],fill=RED+(255,),width=5)
        if t>2.05: badge(base,345,105,34,GREEN,seg(t,2.05,2.45))
    # receipt prints out of the printer, growing downward with lines
    rp=eo(seg(t,2.2,4.1))
    if rp>0:
        x1,x2,y1=528,718,400; h=235*rp
        sh=Image.new("RGBA",(W,H),(0,0,0,0)); sd=ImageDraw.Draw(sh)
        sd.rounded_rectangle([x1+6,y1+10,x2+6,y1+h+10],8,fill=(15,23,42,60))
        base.alpha_composite(sh.filter(ImageFilter.GaussianBlur(8)))
        d.rounded_rectangle([x1,y1,x2,y1+h],8,fill=(255,255,255,252),outline=LINE+(255,),width=2)
        if h>44: d.text(((x1+x2)/2,y1+28),"RECEIPT",font=fb(22),fill=INK+(255,),anchor="mm")
        lines=[("Coffee ×2","1.200"),("Cake","0.800"),("Total","2.000 OMR")]
        for i,(a,b) in enumerate(lines):
            ly=y1+66+i*40
            if ly<y1+h-18:
                d.text((x1+14,ly),a,font=fr(19),fill=GREY+(255,),anchor="lm")
                d.text((x2-14,ly),b,font=fb(19),fill=INK+(255,),anchor="rm")
        # zigzag tear edge
        if rp>0.25:
            pts=[(x1+i*15.5,y1+h+(9 if i%2 else 0)) for i in range(11)]
            d.line(pts,fill=GREY+(255,),width=3)
    # stock counter decrements
    p=seg(t,3.1,3.6)
    if p>0:
        img=card(290,120); dd=ImageDraw.Draw(img)
        stock=48-(1 if t>3.9 else 0)
        dd.text((44,58),str(stock),font=fb(46),fill=ORANGE+(255,),anchor="lm")
        dd.text((130,48),"in stock",font=fb(25),fill=INK+(255,),anchor="lm")
        dd.text((130,82),"auto-updated",font=fr(21),fill=GREY+(255,),anchor="lm")
        paste_card(base,img,770,140-(1-eo(p))*40,alpha=min(1,p*2))
    pill(base,300,655,"Invoice sent",GREEN,seg(t,4.5,5.05))

def anim_automation(base,t):
    d=ImageDraw.Draw(base)
    # voice waveform rises from the speaker
    if t>0.35:
        for i in range(7):
            x=150+i*30
            amp=max(8,(14+30*abs(math.sin(t*5.2+i*0.9)))*seg(t,0.35,0.9)*(1-seg(t,2.2,2.7)))
            d.rounded_rectangle([x-7,300-amp,x+7,300+amp],7,fill=BLUE+(235,))
        if t<2.4: d.text((240,215),"“Lights on”",font=fb(27),fill=INK+(255,),anchor="mm")
    # bulb turns on with warm glow
    bp=seg(t,1.55,2.15)
    if bp>0:
        glow_spot(base,795,520,150,AMBER,0.85*bp)
        glow_spot(base,795,520,70,(255,214,120),0.9*bp)
        for k in range(8):
            a=math.radians(k*45+20); r1,r2=88,88+30*bp
            d.line([(795+r1*math.cos(a),520+r1*math.sin(a)),
                    (795+r2*math.cos(a),520+r2*math.sin(a))],
                   fill=AMBER+(int(230*bp),),width=7)
    # camera wakes: lens ring lights
    cp=seg(t,2.35,2.95)
    if cp>0:
        glow_spot(base,770,360,52,GREEN,0.55*cp)
        d.ellipse([748,338,792,382],outline=GREEN+(int(255*cp),),width=6)
        d.ellipse([762,352,778,368],fill=GREEN+(int(255*cp),))
    # workflow steps light in sequence across the top
    steps=[("Trigger",BLUE),("Workflow",ORANGE),("Alert",GREEN)]
    for i,(label,col) in enumerate(steps):
        if t<2.8: break
        p=seg(t,3.0+i*0.55,3.45+i*0.55); cx=300+i*185; cy=110
        if i>0:
            lp=seg(t,2.85+i*0.55,3.3+i*0.55)
            d.line([(cx-185+62,cy),(cx-185+62+62*lp,cy)],fill=col+(255,),width=7)
        on=p>0.4
        d.ellipse([cx-34,cy-34,cx+34,cy+34],fill=(col if on else (255,255,255))+(255,),
                  outline=(col if on else LINE)+(255,),width=4)
        if on: tick(d,cx,cy,34,(255,255,255),seg(p,0.4,1),width=7)
        d.text((cx,cy+58),label,font=fb(23),fill=INK+(255,),anchor="mm")
    # WhatsApp bubble pops from the phone
    p=seg(t,4.65,5.15)
    if p>0:
        img=card(360,96,r=24,fill=(220,248,198,250)); dd=ImageDraw.Draw(img)
        dd.text((44,50),"WhatsApp alert ✓✓",font=fb(28),fill=INK+(255,),anchor="lm")
        dd.text((44,84),"Automation done",font=fr(21),fill=GREY+(255,),anchor="lm")
        paste_card(base,img,430,655,alpha=min(1,p*2),scale=0.8+0.2*eob(p))

def anim_maintenance(base,t):
    d=ImageDraw.Draw(base)
    # checklist card: items tick one by one (pen stroke)
    p=seg(t,0.35,0.9)
    if p>0:
        img=card(350,300); dd=ImageDraw.Draw(img)
        dd.text((44,52),"Monthly check",font=fb(29),fill=INK+(255,),anchor="lm")
        items=["Updates installed","Backup verified","Wi-Fi tested","CCTV recording"]
        for i,label in enumerate(items):
            y=108+i*52; tp=seg(t,0.95+i*0.62,1.4+i*0.62)
            dd.rounded_rectangle([44,y-19,82,y+19],9,fill=(GREEN if tp>0.6 else (255,255,255))+(255,),
                                 outline=(GREEN if tp>0.6 else LINE)+(255,),width=3)
            if tp>0: tick(dd,63,y,26,(255,255,255) if tp>0.6 else GREEN,tp,width=6)
            dd.text((100,y),label,font=fr(25),fill=INK+(255,),anchor="lm")
        paste_card(base,img,735,235-(1-eo(p))*44,alpha=min(1,p*2))
    # cable-tester LEDs run in sequence
    for i in range(8):
        x=205+i*36; y=655
        on=seg(t,2.6+i*0.18,2.85+i*0.18)
        col=GREEN if i<7 else ORANGE
        if on>0: glow_spot(base,x,y,24,col,0.5*on)
        d.ellipse([x-10,y-10,x+10,y+10],fill=(col if on>0.5 else (203,213,225))+(255,),
                  outline=(255,255,255,255),width=2)
    if t>2.5: d.text((330,612),"Cable test",font=fb(23),fill=INK+(255,),anchor="mm")
    # health gauge fills green
    p=seg(t,3.9,4.4)
    if p>0:
        img=card(300,200); dd=ImageDraw.Draw(img)
        gx,gy,gr=170,145,88
        dd.arc([gx-gr,gy-gr,gx+gr,gy+gr],180,360,fill=LINE+(255,),width=18)
        frac=eo(seg(t,4.15,5.25))*0.98
        if frac>0.01: dd.arc([gx-gr,gy-gr,gx+gr,gy+gr],180,180+180*frac,fill=GREEN+(255,),width=18)
        dd.text((gx,gy-6),f"{int(frac*100)}%",font=fb(40),fill=GREEN+(255,),anchor="mm")
        dd.text((gx,gy+38),"system health",font=fr(22),fill=GREY+(255,),anchor="mm")
        paste_card(base,img,225,180,alpha=min(1,p*2),scale=0.85+0.15*eob(p))

def anim_other(base,t):
    d=ImageDraw.Draw(base)
    # chat card: customer message, typing dots, reply types in
    p=seg(t,0.35,0.9)
    if p>0:
        img=card(430,300,r=26); dd=ImageDraw.Draw(img)
        dd.ellipse([40,34,88,82],fill=BLUE+(255,)); dd.text((64,58),"?",font=fb(28),fill=(255,255,255,255),anchor="mm")
        dd.text((102,58),"Customer",font=fb(27),fill=INK+(255,),anchor="lm")
        # incoming bubble
        bp=seg(t,0.8,1.25)
        if bp>0:
            dd.rounded_rectangle([44,104,44+300*bp,164],18,fill=(241,245,249,255))
            if bp>0.7: dd.text((66,134),"My Wi-Fi is down 😟",font=fr(25),fill=INK+(255,),anchor="lm")
        # typing dots
        if 1.7<t<2.9:
            dd.rounded_rectangle([240,182,370,238],18,fill=(220,248,198,255))
            for i in range(3):
                bounce=abs(math.sin(t*6-i*0.9))*8
                dd.ellipse([272+i*34,204-bounce,290+i*34,222-bounce],fill=GREY+(255,))
        # reply types in character by character
        rp=seg(t,2.95,4.15)
        if rp>0:
            dd.rounded_rectangle([170,182,426,252],18,fill=(220,248,198,255))
            msg="Fixed! Router restarted ✓"
            shown=msg[:max(1,int(len(msg)*rp))]
            dd.text((192,217),shown,font=fr(24),fill=INK+(255,),anchor="lm")
        paste_card(base,img,665,225-(1-eo(p))*44,alpha=min(1,p*2))
    # mic waveform by the headset
    if t>1.2:
        for i in range(6):
            x=150+i*28
            amp=max(7,(10+24*abs(math.sin(t*6.4+i*1.1)))*seg(t,1.2,1.7)*(1-seg(t,4.4,4.9)*0.8))
            d.rounded_rectangle([x-6,520-amp,x+6,520+amp],6,fill=ORANGE+(235,))
        if t<4.5: d.text((220,448),"On call",font=fb(24),fill=INK+(255,),anchor="mm")
    pill(base,330,655,"Issue resolved",GREEN,seg(t,4.55,5.1),sub="Customer happy")

ANIM = {"websites":anim_websites,"web-apps":anim_web_apps,"android-apps":anim_android,
        "hosting":anim_hosting,"vps-cloud":anim_vps,"repairs-support":anim_repairs,
        "networks-cctv":anim_networks,"business-software":anim_business,
        "automation":anim_automation,"maintenance":anim_maintenance,"other":anim_other}

def frame(slug,t,objs):
    img=Image.new("RGB",(W,H),(255,255,255))
    sh=Image.new("RGBA",(W,H),(0,0,0,0)); sd=ImageDraw.Draw(sh)
    for (_,cx,cy,_),o in zip(OBJECTS[slug],objs):
        sd.ellipse([cx-o.width*0.36,cy+o.height*0.40,cx+o.width*0.36,cy+o.height*0.52],fill=(15,23,42,46))
    img.paste(Image.alpha_composite(img.convert("RGBA"),sh.filter(ImageFilter.GaussianBlur(14))).convert("RGB"),(0,0))
    for (_,cx,cy,_),o in zip(OBJECTS[slug],objs):   # objects perfectly still
        img.paste(o,(int(cx-o.width/2),int(cy-o.height/2)),o)
    overlay=Image.new("RGBA",(W,H),(0,0,0,0))
    ANIM[slug](overlay,t)
    fade=min(seg(t,0,0.3),1-seg(t,5.55,6.0))        # gentle loop fade
    if fade<1.0:
        overlay.putalpha(overlay.getchannel("A").point(lambda a:int(a*fade)))
    img.paste(overlay,(0,0),overlay)
    return img

def render(slug):
    objs=[load_obj(p,w) for p,_,_,w in OBJECTS[slug]]
    out=os.path.join(ROOT,"public/videos/services",slug+".mp4")
    poster=os.path.join(ROOT,"public/videos/services",slug+"-poster.jpg")
    frame(slug,4.9,objs).save(poster,quality=80)
    proc=subprocess.Popen(["ffmpeg","-y","-f","rawvideo","-pix_fmt","rgb24","-s",f"{W}x{H}",
        "-r",str(FPS),"-i","-","-an","-c:v","libx264","-pix_fmt","yuv420p","-crf","27",
        "-preset","medium","-movflags","+faststart",out],
        stdin=subprocess.PIPE,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
    for i in range(int(FPS*DUR)):
        proc.stdin.write(frame(slug,i/FPS,objs).tobytes())
    proc.stdin.close(); proc.wait()
    print(slug,round(os.path.getsize(out)/1024),"KB poster",round(os.path.getsize(poster)/1024),"KB",flush=True)

if __name__=="__main__":
    for slug in (sys.argv[1:] or list(OBJECTS)): render(slug)
