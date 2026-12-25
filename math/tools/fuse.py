from PIL import Image, ImageDraw, ImageFilter
import numpy as np, sys, math, random
W,H=1700,1600;OF=300
SRC='/tmp/w/src/'
AL={'N':'x7','Na':'x11','Ne':'x10'}
def load(k): return Image.open(SRC+AL.get(k,k)+'.png').convert('RGBA')
def lum(a): return (a[...,:3]@np.array([.299,.587,.114]))/255
def hexc(h): return np.array([int(h[i:i+2],16) for i in(1,3,5)],float)
def ramp(l,st):
    p=[s[0] for s in st];c=np.array([hexc(s[1]) for s in st])
    return np.stack([np.interp(l,p,c[:,i]) for i in range(3)],-1)
def sat(a):
    mx=a[...,:3].max(-1);mn=a[...,:3].min(-1);return (mx-mn)/np.maximum(mx,1)
def recolor(im,st,keep=(.42,.6),k=1,eyes=(),st2=None,axis=None,gam=1,feat=False):
    """gradient-map luminance; keep strongly saturated pixels (eyes, mouth, cheeks) or ellipses."""
    a=np.array(im).astype(float);l=lum(a);c=ramp(l**gam,st)
    h,w=l.shape;yy,xx=np.mgrid[0:h,0:w]
    if st2:
        t=(xx/w*axis[0]+yy/h*axis[1]);t=np.clip((t-axis[2])/(axis[3]),0,1)[...,None];c=c*(1-t)+ramp(l**gam,st2)*t
    m=np.full(l.shape,float(k))
    if keep: s=sat(a);m*=1-np.clip((s-keep[0])/(keep[1]-keep[0]),0,1)
    for ex,ey,rx,ry in eyes:
        d=((xx-ex)/rx)**2+((yy-ey)/ry)**2;e=np.clip((d-.8)/.35,0,1)
        if feat:
            s0=sat(a);f=np.maximum(np.clip((s0-.2)/.15,0,1),np.maximum(np.clip((.3-l)/.1,0,1),np.clip((l-.88)/.06,0,1)));e=1-(1-e)*f
        m*=e
    a[...,:3]=a[...,:3]*(1-m[...,None])+c*m[...,None]
    return Image.fromarray(a.clip(0,255).astype('uint8'),'RGBA')
def cut(im,poly,f=6,sc=1):
    m=Image.new('L',im.size,0);ImageDraw.Draw(m).polygon([(x*sc,y*sc) for x,y in poly],fill=255);m=m.filter(ImageFilter.GaussianBlur(f))
    a=np.array(im);a[...,3]=(a[...,3]*(np.array(m)/255.)).astype('uint8');o=Image.fromarray(a);return o
def put(cv,im,cx,cy,s=1,rot=0,flip=False,op=1,anchor=None,sy=None):
    """anchor = point in source px which lands on (cx,cy) (default: centre)"""
    cx+=OF;cy+=OF
    ax,ay=anchor or (im.width/2,im.height/2)
    if flip: im=im.transpose(Image.FLIP_LEFT_RIGHT);ax=im.width-ax
    sy=sy or s
    r=math.radians(rot);c,sn=math.cos(r),math.sin(r)
    # inverse map
    A=(c/s,sn/s,ax-(c*cx+sn*cy)/s,-sn/sy,c/sy,ay-(-sn*cx+c*cy)/sy)
    pm=np.array(im).astype('float32');pm[...,:3]*=pm[...,3:]/255;pm=Image.fromarray(pm.clip(0,255).astype('uint8'),'RGBA')
    o=pm.transform((W,H),Image.AFFINE,A,Image.BICUBIC);a=np.array(o).astype('float32');al=np.maximum(a[...,3:],1);a[...,:3]=np.clip(a[...,:3]*255/al,0,255);a[...,3]*=op
    cv.alpha_composite(Image.fromarray(a.astype('uint8'),'RGBA'))
def new(): return Image.new('RGBA',(W,H),(0,0,0,0))
def shade_under(cv,layer,off=(0,14),blur=16,col=(10,20,60),op=.45):
    """soft contact shadow of `layer` on what is already in cv (clipped to cv alpha)"""
    m=layer.getchannel('A').filter(ImageFilter.GaussianBlur(blur));m=m.transform((W,H),Image.AFFINE,(1,0,-off[0],0,1,-off[1]))
    ca=np.array(cv).astype(float);k=(np.array(m)/255.*op)[...,None];ca[...,:3]=ca[...,:3]*(1-k)+np.array(col)*k;return Image.fromarray(ca.astype('uint8'),'RGBA')
def over(cv,layer,**kw): cv=shade_under(cv,layer,**kw);cv.alpha_composite(layer);return cv
def glow(cv,col,r=20,op=.55):
    m=cv.getchannel('A').filter(ImageFilter.GaussianBlur(r));g=np.zeros((H,W,4),'uint8');g[...,:3]=col;g[...,3]=np.array(m)*op
    o=Image.fromarray(g,'RGBA');o.alpha_composite(cv);return o
def poly_grad(cv,pts,c0,c1,edge=None,ew=3,op=255):
    x0=min(p[0] for p in pts);x1=max(p[0] for p in pts);y0=min(p[1] for p in pts);y1=max(p[1] for p in pts)
    S=2;w,h=int(x1-x0)+8,int(y1-y0)+8
    m=Image.new('L',(w*S,h*S),0);q=[((x-x0+4)*S,(y-y0+4)*S) for x,y in pts];ImageDraw.Draw(m).polygon(q,fill=op)
    t=(np.mgrid[0:h*S,0:w*S][0]/(h*S)*.6+np.mgrid[0:h*S,0:w*S][1]/(w*S)*.4)[...,None]
    im=Image.fromarray(np.concatenate([hexc(c0)*(1-t)+hexc(c1)*t,np.array(m)[...,None]],-1).astype('uint8'),'RGBA')
    if edge: ImageDraw.Draw(im).line(q+[q[0]],fill=tuple(int(v) for v in hexc(edge))+(235,),width=int(ew*S),joint='curve')
    im=im.resize((w,h),Image.LANCZOS);cv.alpha_composite(im,(max(0,int(x0-4)),max(0,int(y0-4))))
def crystal(cv,x,y,l,w,ang,P):
    """hexagonal pointed prism growing from (x,y) in direction ang"""
    x+=OF;y+=OF
    r=math.radians(ang);ux,uy=math.cos(r),math.sin(r);vx,vy=-uy,ux
    f=lambda a,b:(x+ux*l*a+vx*w*b,y+uy*l*a+vy*w*b)
    poly_grad(cv,[f(0,-.5),f(.72,-.5),f(1,-.05),f(.7,-.12),f(0,-.12)],P[1],P[2])
    poly_grad(cv,[f(0,-.13),f(.7,-.13),f(1,-.05),f(.74,.24),f(0,.24)],P[0],P[1])
    poly_grad(cv,[f(0,.23),f(.74,.23),f(1,-.05),f(.7,.5),f(0,.5)],P[2],P[3])
    d=ImageDraw.Draw(cv)
    d.line([f(0,-.5),f(.72,-.5),f(1,-.05),f(.7,.5),f(0,.5)],fill=tuple(int(v) for v in hexc(P[3]))+(255,),width=4,joint='curve')
    d.line([f(.05,-.12),f(.7,-.12),f(1,-.05)],fill=(255,255,255,235),width=3);d.line([f(.05,.24),f(.74,.24),f(1,-.05)],fill=(255,255,255,130),width=2)
    d.line([f(.12,-.34),f(.55,-.34)],fill=(255,255,255,170),width=max(3,int(w*.07)))
def cube(cv,x,y,s,P):
    x+=OF;y+=OF
    a=s*.5;b=s*.29;h=s*.56
    poly_grad(cv,[(x,y-b),(x+a,y),(x,y+b),(x-a,y)],P[0],P[1])
    poly_grad(cv,[(x-a,y),(x,y+b),(x,y+b+h),(x-a,y+h)],P[1],P[2])
    poly_grad(cv,[(x+a,y),(x,y+b),(x,y+b+h),(x+a,y+h)],P[2],P[3])
    d=ImageDraw.Draw(cv);d.line([(x-a,y),(x,y-b),(x+a,y),(x+a,y+h),(x,y+b+h),(x-a,y+h),(x-a,y)],fill=tuple(int(v) for v in hexc(P[3]))+(255,),width=4,joint='curve')
    d.line([(x-a,y),(x,y+b),(x+a,y)],fill=(255,255,255,240),width=3);d.line([(x,y+b),(x,y+b+h)],fill=(255,255,255,200),width=3)
    d.line([(x-a*.72,y+h*.35),(x-a*.72,y+h*.8)],fill=(255,255,255,200),width=max(3,int(s*.05)))
def bubble(cv,x,y,r,col):
    x+=OF;y+=OF
    S=3;n=int(r*2+6)*S;yy,xx=np.mgrid[0:n,0:n];c=n/2;R=r*S;d=np.hypot(xx-c,yy-c)/R;d2=np.hypot(xx-c+R*.3,yy-c+R*.35)/R
    a=np.where(d<1,np.clip(.18+.75*d**4,0,.95),np.clip(1-(d-1)*R/3,0,1)*.95);w=np.clip(1-d2*2.6,0,1);C=hexc(col)
    rgb=C[None,None]*(1-w[...,None])+255*w[...,None];rgb=rgb+(255-rgb)*np.clip((.75-d),0,1)[...,None]*.5;a=np.maximum(a,w*.95)
    im=Image.fromarray(np.concatenate([rgb,(a*255)[...,None]],-1).clip(0,255).astype('uint8'),'RGBA').resize((n//S,n//S),Image.LANCZOS);cv.alpha_composite(im,(max(0,int(x-r-3)),max(0,int(y-r-3))))
# ---- parts
Clus=lambda:cut(load('S'),[(-5,-5),(150,-5),(250,60),(262,130),(215,170),(120,190),(60,200),(-5,190)],4,844/365)
CA=(150*844/365,170*844/365)
kO=960/366;kF=867/365;kNa=970/365;kH=928/365;kN=817/365;kS=844/365
Owing=lambda:cut(load('O'),[(-5,-5),(60,-5),(165,70),(196,150),(178,190),(60,190),(-5,60)],10,kO)
OA=(172*kO,140*kO)
Fear=lambda:cut(load('F'),[(-5,-5),(45,-5),(150,118),(124,140),(112,200),(50,170),(-5,60)],5,kF)
FA=(122*kF,150*kF)
Ntail=lambda:cut(load('Na'),[(204,92),(212,60),(240,20),(370,-5),(370,40),(290,95),(235,100)],5,kNa)
TA=(216*kNa,86*kNa)
Hears=lambda:cut(load('H'),[(115,20),(240,-5),(300,-5),(345,105),(322,112),(300,108),(282,122),(255,122),(120,50)],4,kH)
EA=(305*kH,118*kH)
Htail=lambda:cut(load('H'),[(-5,100),(160,100),(150,215),(250,225),(300,180),(330,240),(200,335),(-5,335)],8,kH)
HA=(290*kH,215*kH)
Antl=lambda:cut(load('N'),[(20,-5),(365,-5),(370,180),(300,190),(272,182),(240,192),(225,186),(100,160)],3,kN)
AA=(258*kN,186*kN)
def L(im,*a,**k): n=new();put(n,im,*a,**k);return n
ICE=[(0,'#0b1d55'),(.35,'#3a6fd0'),(.65,'#9fd4ff'),(1,'#ffffff')]
random.seed(3)
R={}
def h2o():
    sea=[(0,'#04164f'),(.3,'#0a4fc0'),(.6,'#2fa8f5'),(.82,'#a6ecff'),(1,'#ffffff')]
    cv=new();w=recolor(Owing(),sea,keep=None,k=.55)
    put(cv,w,640,520,.98,rot=-6,anchor=OA);put(cv,w,770,520,.72,rot=12,flip=True,anchor=OA)
    b=recolor(load('H'),sea,keep=(.75,.9),k=.72,eyes=[(763,342,38,44),(873,318,28,40),(845,365,34,34)])
    cv=over(cv,L(b,500,520,.98))
    for x,y,r in[(120,330,26),(180,250,14),(970,760,30),(1020,680,16),(300,900,20),(90,800,12),(880,860,14)]:bubble(cv,x,y,r,'#2f9df5')
    return glow(cv,(70,170,255))
def nacl():
    P=['#ffffff','#e4f2ff','#a9c9f2','#5b83c9'];st=[(0,'#1b2c66'),(.3,'#5f86cf'),(.55,'#b9d6fb'),(.8,'#f2f9ff'),(1,'#ffffff')]
    cv=new()
    tl=recolor(Ntail(),[(0,'#04363f'),(.4,'#0fa3a8'),(.7,'#7ff0e0'),(1,'#ffffff')],keep=None,gam=1.2)
    put(cv,tl,700,430,1.15,rot=-42,anchor=TA);put(cv,tl,740,470,1.1,rot=34,anchor=TA)
    f=recolor(load('Na'),st,keep=None,eyes=[(74,462,20,27),(195,455,29,29),(125,500,23,15)],gam=1.25)
    cv=over(cv,L(f,520,560,1.02))
    for x,y,s in[(150,330,120),(290,225,74),(930,730,132),(800,850,84),(300,880,70),(1080,600,54)]:cube(cv,x,y,s,P)
    return glow(cv,(150,200,255))
def co2():
    st=[(0,'#122347'),(.18,'#35588f'),(.4,'#86b7e8'),(.65,'#dbf1ff'),(1,'#ffffff')]
    cv=new();w=recolor(Owing(),[(0,'#123a6a'),(.5,'#7fc8f5'),(1,'#ffffff')],keep=None,k=.5)
    put(cv,w,500,440,.98,rot=22,anchor=OA);put(cv,w,650,420,.78,rot=-24,flip=True,anchor=OA)
    b=recolor(load('C'),st,keep=(.45,.62),eyes=[(622,200,36,44)],gam=.95);cv=over(cv,L(b,540,620,.98))
    for x,y,r in[(110,760,30),(60,690,16),(1010,520,24),(1045,620,14),(330,930,18),(700,950,14)]:bubble(cv,x,y,r,'#a9dcff')
    return glow(cv,(190,228,255))
def nh3():
    st=[(0,'#240b5e'),(.35,'#6a35cf'),(.62,'#b58cf7'),(.84,'#efe0ff'),(1,'#ffffff')]
    cv=new();put(cv,recolor(Htail(),st,keep=None,k=.8),640,650,.95,rot=0,anchor=HA)
    n=recolor(load('N'),st,keep=(.8,.95),eyes=[(536,470,34,38),(637,464,22,32),(600,497,24,24),(505,505,24,14)],k=.88);cv=over(cv,L(n,590,520,1.1),col=(60,20,130),op=.35)
    for x,y,r in[(120,240,22),(170,180,12),(960,800,26),(1010,720,14),(1000,890,12)]:bubble(cv,x,y,r,'#a678f5')
    return glow(cv,(170,120,255))
def ch4():
    fl=[(0,'#04125e'),(.35,'#0b45e0'),(.6,'#22a7ff'),(.82,'#9df3ff'),(1,'#ffffff')]
    cv=new();t=recolor(Ntail(),fl,keep=None,gam=1.3)
    for x,y,s,r,f in[(250,560,1.0,-75,0),(330,470,1.25,-62,0),(440,410,1.45,-48,0),(570,390,1.35,-34,0),(680,420,1.0,-18,0),(200,650,.8,-100,0)]:put(cv,t,x,y,s,rot=r,flip=bool(f),anchor=TA)
    b=recolor(load('C'),[(0,'#070b22'),(.3,'#26345f'),(.55,'#5b78b5'),(.8,'#b7dcff'),(1,'#ffffff')],keep=(.4,.6),eyes=[(622,200,36,44)],k=.85);cv=over(cv,L(b,540,650,.98),col=(0,10,60))
    return glow(cv,(40,130,255))
def mgo():
    g=[(0,'#5e3a08'),(.35,'#c98a1c'),(.62,'#ffd769'),(.85,'#fff6cf'),(1,'#ffffff')]
    cv=new();w=recolor(Owing(),g,keep=None,k=1)
    put(cv,w,370,560,1.15,rot=24,anchor=OA);put(cv,w,730,560,1.15,rot=-24,flip=True,anchor=OA);put(cv,w,370,640,.8,rot=-6,anchor=OA);put(cv,w,730,640,.8,rot=6,flip=True,anchor=OA)
    b=recolor(load('Mg'),[(0,'#3b2a3a'),(.4,'#a08aa0'),(.7,'#efe3e6'),(1,'#ffffff')],keep=(.3,.5),k=.55,eyes=[(355,322,60,62),(588,290,44,58),(487,372,58,58)]);cv=over(cv,L(b,550,540,.98),col=(120,70,0),op=.4)
    return glow(cv,(255,215,110),r=30,op=.75)
def fe2o3():
    st=[(0,'#2a0505'),(.25,'#7c1710'),(.5,'#cf4420'),(.72,'#ff9a55'),(1,'#fff0d8')]
    cv=new();w=recolor(Owing(),[(0,'#3b0606'),(.35,'#b3210f'),(.62,'#ff6a1f'),(.84,'#ffd27a'),(1,'#ffffff')],keep=None)
    put(cv,w,470,430,1.12,rot=34,anchor=OA);put(cv,w,640,420,.95,rot=-34,flip=True,anchor=OA)
    b=recolor(load('Fe'),st,keep=None,gam=.92,eyes=[(560,350,54,54),(793,362,28,46),(665,455,62,56)],feat=True);cv=over(cv,L(b,560,620,1.02),col=(50,0,0))
    return glow(cv,(255,90,40))
def al2o3():
    st=[(0,'#3a0220'),(.3,'#a80742'),(.55,'#f0265f'),(.78,'#ff9dba'),(1,'#ffffff')];P=['#ffd3df','#ff5f8a','#cf0f4b','#6d0430']
    cv=new();w=recolor(Owing(),st,keep=None,k=.95)
    put(cv,w,560,600,.9,rot=-34,anchor=OA);put(cv,w,680,600,.72,rot=36,flip=True,anchor=OA)
    c=recolor(Clus(),st,keep=None,gam=1.25);put(cv,c,690,560,.6,rot=10,flip=True,anchor=CA);put(cv,c,590,560,.75,rot=20,anchor=CA)
    b=recolor(load('Al'),st,keep=(.55,.75),gam=1.5,eyes=[(605,372,28,30),(700,352,20,28),(660,395,24,22)],feat=True);cv=over(cv,L(b,555,560,1.08),col=(70,0,30))
    return glow(cv,(255,60,120))
def caf2():
    a=[(0,'#1d0a52'),(.35,'#6b35c9'),(.65,'#b995f5'),(.88,'#f0e6ff'),(1,'#ffffff')];g=[(0,'#033c39'),(.35,'#0fa287'),(.65,'#6fe9bf'),(.88,'#e2fff2'),(1,'#ffffff')];P=['#e6fff5','#7fe9c6','#7a58d8','#2f1a7a']
    cv=new();e=recolor(Fear(),a,keep=None,st2=g,axis=(0,1,.1,.55),gam=1.6)
    put(cv,e,640,560,.95,rot=20,anchor=FA);put(cv,e,760,560,.95,rot=0,flip=True,anchor=FA)
    b=recolor(load('Ca'),a,keep=None,gam=2.1,st2=g,axis=(.35,.75,.35,.45),eyes=[(142,240,38,44),(273,254,44,48),(178,310,44,40),(178,268,24,14)]);cv=over(cv,L(b,520,560,1.08),col=(30,0,80),op=.3)
    c=recolor(Clus(),g,keep=None,gam=1.3,st2=a,axis=(0,-1,-.4,.4));lay=L(c,735,610,.42,rot=30,anchor=CA);cv=over(cv,lay,op=.3)
    return glow(cv,(140,240,210))
def sio2():
    P=['#ffffff','#e3f4ff','#a9c4f7','#5a6fc4'];Q=['#fff3ff','#e9c9ff','#b48bf0','#5e3fb0']
    cv=new()
    q=[(0,'#2b2a78'),(.35,'#6f7fd6'),(.6,'#bcd2ff'),(.82,'#f2f7ff'),(1,'#ffffff')];am=[(0,'#2e0f66'),(.35,'#8b4fd8'),(.6,'#cda6ff'),(.82,'#f6ebff'),(1,'#ffffff')]
    c=recolor(Clus(),q,keep=None,gam=1.3,st2=am,axis=(1,0,.1,.5));put(cv,c,440,560,1.15,rot=-2,anchor=CA);put(cv,c,690,540,1.0,rot=2,flip=True,anchor=CA);put(cv,c,560,470,.95,rot=38,anchor=CA)
    b=load('Si');cv=over(cv,L(b,540,680,1.05),op=.35)
    return glow(cv,(200,200,255))
def tio2():
    cv=new();w=recolor(Owing(),[(0,'#0d2a5a'),(.4,'#4f9be0'),(.7,'#c9ecff'),(1,'#ffffff')],keep=None)
    put(cv,w,420,470,1.05,rot=30,anchor=OA);put(cv,w,640,440,1.0,rot=-26,flip=True,anchor=OA)
    b=recolor(load('Ti'),[(0,'#243056'),(.35,'#8ea3cf'),(.6,'#e4ecfb'),(.8,'#ffffff'),(1,'#ffffff')],keep=(.42,.6),eyes=[(512,470,40,46),(666,468,22,42),(595,540,40,28)],feat=True);cv=over(cv,L(b,560,600,1.02))
    return glow(cv,(170,215,255))
def hcl():
    ac=[(0,'#143a05'),(.35,'#4c9a10'),(.62,'#a8e62e'),(.85,'#f0ffb0'),(1,'#ffffff')]
    cv=new();put(cv,recolor(Hears(),ac,keep=None,k=.9),775,492,.85,rot=-8,anchor=EA)
    b=recolor(load('Cl'),ac,keep=None,k=.9,eyes=[(554,116,26,30),(661,84,18,27),(650,180,38,20)]);cv=over(cv,L(b,610,560,1.08),col=(10,50,0))
    for x,y,r in[(960,720,30),(1010,640,16),(880,800,18),(90,430,18),(150,350,28)]:bubble(cv,x,y,r,'#a8e62e')
    return glow(cv,(170,240,60))
def agcl():
    st=[(0,'#1d2140'),(.35,'#7480b0'),(.62,'#ccd6f2'),(.85,'#ffffff'),(1,'#ffffff')];vi=[(0,'#241152'),(.35,'#6d45c4'),(.62,'#bfa2f7'),(.85,'#f3eaff'),(1,'#ffffff')]
    cv=new();t=recolor(Ntail(),[(0,'#04363f'),(.4,'#0fa3a8'),(.7,'#7ff0e0'),(1,'#ffffff')],keep=None,gam=1.2)
    for x,y,s,r,f in[(700,640,1.25,-30,0),(720,690,1.2,4,0),(690,730,1.05,38,0)]:put(cv,t,x,y,s,rot=r,flip=bool(f),anchor=TA)
    b=recolor(load('Ag'),st,keep=(.42,.6),st2=vi,axis=(-.5,.9,.05,.6),eyes=[(355,405,54,48),(520,407,38,46)]);cv=over(cv,L(b,540,560,1.15),col=(30,10,80))
    return glow(cv,(190,170,255))
F=dict(agcl=agcl,h2o=h2o,nacl=nacl,co2=co2,nh3=nh3,ch4=ch4,mgo=mgo,fe2o3=fe2o3,al2o3=al2o3,caf2=caf2,sio2=sio2,tio2=tio2,hcl=hcl)
import os;os.makedirs('/tmp/w/out',exist_ok=True)
ks=sys.argv[1:] or list(F)
for k in ks:
    im=F[k]();b=im.getchannel('A').point(lambda v:255*(v>10)).getbbox();im=im.crop(b);im.thumbnail((900,820),Image.LANCZOS);im.save(f'/tmp/w/out/{k}.png',compress_level=1)
S=Image.new('RGB',(4*480,((len(ks)+3)//4)*436),(24,38,92));d=ImageDraw.Draw(S)
for i,k in enumerate(ks):
    im=Image.open(f'/tmp/w/out/{k}.png');im.thumbnail((470,430));S.paste(im,(i%4*480,i//4*436),im);d.text((i%4*480+6,i//4*436+6),k,fill='yellow')
S.save('/tmp/w/fuse.png')
