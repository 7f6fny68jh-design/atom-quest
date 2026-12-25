from PIL import Image
import numpy as np, glob
D='/mnt/project-files/sansu-drill/characters/new-art/'
M={'O':'19c0bb92-Designer__8_','F':'4fd83fba-Designer__9_','C':'60bf09c0-Designer__6_','Be':'8d8b2daa-Designer__4_','x7':'b9bf7168-Designer__7_','x10':'bcfc10bd-Designer__10_','x11':'e3f4e3b8-Designer__11_'}
for k in ['H','Cl','Mg','Fe','Al','Si','Ca','Ti','S','Cu','K','Ag']: M[k]=k
out={}
for k,f in M.items():
    im=Image.open(D+f+'.png').convert('RGBA');a=np.array(im);al=a[...,3].astype(float)
    m=al.max();al=np.clip((al-12)/(np.percentile(al[al>100],50)-20),0,1);a[...,3]=(al*255).astype('uint8')
    im=Image.fromarray(a);
    # largest bbox ignoring specks
    b=al>.5;ys=np.where(b.sum(1)>3)[0];xs=np.where(b.sum(0)>3)[0]
    im=im.crop((max(xs[0]-6,0),max(ys[0]-6,0),xs[-1]+7,ys[-1]+7));im.save(f'/tmp/w/src/{k}.png');out[k]=im;print(k,im.size,m)
S=Image.new('RGB',(5*380,4*380),(40,40,80))
from PIL import ImageDraw
d=ImageDraw.Draw(S)
for i,(k,im) in enumerate(out.items()):
    t=im.copy();t.thumbnail((370,370));S.paste(t,(i%5*380,i//5*380),t);d.text((i%5*380+5,i//5*380+5),f'{k} {im.size}',fill='yellow')
S.save('/tmp/w/src.png')
