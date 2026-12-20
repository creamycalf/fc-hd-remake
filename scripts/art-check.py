"""py art-check.py <art.png> --native-width W [--mask solid.png] [--far] [--reference key.png]
Mechanical checks before a person looks. art covers the same area as mask; mask is native size, white = solid.
The foot-line check needs an RGBA layer whose empty space is transparent. Passing here is not visual approval."""
import argparse,json,sys
import numpy as np
from PIL import Image
a=argparse.ArgumentParser();a.add_argument('art');a.add_argument('--native-width',type=float,required=True);a.add_argument('--mask');a.add_argument('--far',action='store_true');a.add_argument('--reference');a=a.parse_args()
im=Image.open(a.art);rgba=np.asarray(im.convert('RGBA')).astype(np.float32);rgb,al=rgba[...,:3],rgba[...,3];h,w=al.shape
need=2 if a.far else 4.5;r={'size':[w,h],'density':round(w/a.native_width,2),'need':need};bad=[]
if r['density']<need:bad.append('像素密度不够')
L=rgb@np.array([.299,.587,.114],np.float32);solid=al>250
if not solid.any():sys.exit('整张图没有不透明像素')
# Upscaled pictures lose almost nothing when halved and restored.
half=Image.fromarray(L.astype(np.uint8)).resize((max(1,w//2),max(1,h//2)),Image.BOX).resize((w,h),Image.BICUBIC)
r['fineDetail']=round(float(np.abs(L-np.asarray(half))[solid].mean()),2)
if r['fineDetail']<.6:bad.append('几乎没有细节，疑似放大图（天空、雾等平滑画面除外）')
def tone(x,m):
    v=x[m];hi,lo=v.max(1),v.min(1);return float((v@np.array([.299,.587,.114])).mean()),float(((hi-lo)/np.maximum(hi,1)).mean())
r['brightness'],r['saturation']=[round(v,2) for v in tone(rgb,solid)]
if a.reference:
    k=np.asarray(Image.open(a.reference).convert('RGBA')).astype(np.float32);b,s=tone(k[...,:3],k[...,3]>250)
    r['reference']={'brightness':round(b,2),'saturation':round(s,2)}
    if not .8<=r['brightness']/max(b,1)<=1.2:bad.append('亮度偏离关键屏超过两成')
    if r['saturation']<.8*s:bad.append('比关键屏灰')
edge=(al>20)&(al<235)
if edge.sum()>200:
    r['edgeBrightness']=round(float(L[edge].mean()),1)
    if r['edgeBrightness']<.45*r['brightness']:bad.append('半透明边缘发黑，可能有黑边')
if a.mask:
    m=np.asarray(Image.open(a.mask).convert('L'))>127;mh,mw=m.shape;sy,sx=h/mh,w/mw
    if abs(sx/sy-1)>.02:bad.append('画稿和遮罩比例不同，不能拉伸使用')
    if solid.all():bad.append('画稿没有透明区域，无法量落脚线')
    else:
        op=al>127;off=[];lost=0
        for x in range(mw):
            c=op[:,min(w-1,int((x+.5)*sx))];tops=np.flatnonzero(c&~np.r_[False,c[:-1]])
            for y in np.flatnonzero(m[1:,x]&~m[:-1,x])+1:
                d=tops/sy-y if len(tops) else np.array([99.]);d=d[np.abs(d).argmin()]
                if abs(d)>12:lost+=1
                else:off.append(abs(float(d)))
        r['foot']={'columns':len(off)+lost,'missing':lost,'p95':round(float(np.percentile(off,95)),2) if off else None,'max':round(max(off),2) if off else None}
        if not off and not lost:bad.append('遮罩里没有可量的平台顶边')
        elif lost or max(off)>1:bad.append('落脚线偏差超过 1 个原版像素或找不到')
r['problems']=bad;print(json.dumps(r,ensure_ascii=False,indent=1));sys.exit(bool(bad))
