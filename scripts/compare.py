"""py compare.py <native dir> <hd dir> <out dir> [--per 8] [--gray]
Pairs images by frame number (or name) and makes side-by-side sheets, small enough for an agent to view.
--gray adds the readability test: grey, at original size, actors and platform edges must still stand out."""
import argparse,re,sys
from pathlib import Path
from PIL import Image,ImageDraw
a=argparse.ArgumentParser();a.add_argument('native');a.add_argument('hd');a.add_argument('out');a.add_argument('--per',type=int,default=8);a.add_argument('--gray',action='store_true');a=a.parse_args()
def files(d):
    r={}
    for p in sorted(Path(d).iterdir()):
        if p.suffix.lower() in('.png','.jpg','.jpeg','.webp'):
            n=re.findall(r'\d+',p.stem);k=int(n[-1]) if n else p.stem
            if k in r:sys.exit(f'帧号重复: {r[k].name} 和 {p.name}')
            r[k]=p
    return r
n,h=files(a.native),files(a.hd);keys=sorted(n.keys()&h.keys(),key=str if any(isinstance(k,str) for k in n) else int)
if not keys:sys.exit('两个文件夹里没有能配对的图')
for k in sorted(n.keys()^h.keys(),key=str):print('没有配对:',k)
out=Path(a.out);out.mkdir(parents=True,exist_ok=True);H=270
def fit(im,smooth):
    return im.resize((max(1,round(im.width*H/im.height)),H),Image.LANCZOS if smooth else Image.NEAREST)
rows=[]
for k in keys:
    x,y=Image.open(n[k]).convert('RGB'),Image.open(h[k]).convert('RGB');parts=[fit(x,False),fit(y,True)]
    if a.gray:parts.append(fit(y.convert('L').resize((round(y.width*240/y.height),240),Image.BOX).convert('RGB'),False))
    row=Image.new('RGB',(sum(p.width for p in parts)+4*(len(parts)-1),H+16),(20,20,20));at=0
    for p in parts:row.paste(p,(at,16));at+=p.width+4
    ImageDraw.Draw(row).text((4,2),str(k),fill=(255,230,80));rows.append(row)
for i in range(0,len(rows),a.per):
    g=rows[i:i+a.per];cols=2 if len(g)>2 else 1;w=max(r.width for r in g)+6;s=Image.new('RGB',(w*cols,(H+20)*((len(g)+cols-1)//cols)))
    for j,r in enumerate(g):s.paste(r,(j%cols*w,j//cols*(H+20)))
    f=out/f'sheet-{i//a.per+1:02}.jpg';s.save(f,quality=88);print(f,s.size)
