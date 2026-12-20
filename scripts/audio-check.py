"""py audio-check.py <track> [--loop START END]   (loop points are sample numbers, END not included)
Loudness, peak and loop seam. Needs ffmpeg. It cannot judge whether the music is good: a person must listen."""
import argparse,json,re,subprocess,sys
import numpy as np
a=argparse.ArgumentParser();a.add_argument('track');a.add_argument('--loop',nargs=2,type=int);a=a.parse_args()
def run(*c):
    p=subprocess.run(['ffmpeg','-nostdin','-hide_banner',*c],capture_output=True)
    if p.returncode:sys.exit(p.stderr.decode(errors='replace')[-400:])
    return p
t=run('-i',a.track,'-af','ebur128=peak=true','-f','null','-').stderr.decode(errors='replace');s=t[t.rfind('Summary:'):]
rate=int(re.search(r'(\d+) Hz',t)[1]);x=np.frombuffer(run('-loglevel','error','-i',a.track,'-ac','1','-f','f32le','-').stdout,np.float32)
r={'rate':rate,'samples':len(x),'seconds':round(len(x)/rate,2),'LUFS':float(re.search(r'I:\s+(-?[\d.]+)',s)[1]),'peak dBFS':float(re.search(r'Peak:\s+(-?[\d.]+)',s)[1])};bad=[]
if r['peak dBFS']>-.5:bad.append('峰值过高，可能破音')
if a.loop:
    p,q=a.loop
    if not 0<=p<q<=len(x):sys.exit('循环点超出音频长度')
    n=min(rate//20,q-p);near=np.abs(np.diff(x[max(0,q-n):q]));jump=abs(float(x[p]-x[q-1]))
    r['seam']={'jump':round(jump,4),'typicalMax':round(float(near.max()),4)}
    if jump>max(.02,2*float(near.max())):bad.append('循环接缝有跳变，会听到爆音')
r['problems']=bad;print(json.dumps(r,ensure_ascii=False,indent=1));sys.exit(bool(bad))
