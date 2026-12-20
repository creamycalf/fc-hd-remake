// Replays button input through the project's jsnes without a window. "Frame N" = the screen after N frames.
// node replay.mjs <game.nes> [--movie x.fm2] --at 600,1200-1500:60 --out dir     native screenshots
//   --ram 0x18,0x30 [--every 60]   table of RAM values     --diff 600,900   RAM bytes that differ between two frames
//   --hash 600                     RAM+VRAM hash every 600 frames, compare two builds with it
//   --save 5000                    save state to <out>/state-5000.json     --from state.json   continue from it
//   --patch file.mjs               module exporting (nes,bytes)=>void that loads a cartridge jsnes does not support
import fs from 'node:fs';import path from 'node:path';import {createHash} from 'node:crypto';import {pathToFileURL} from 'node:url';import {loadJsnes,options,readMovie,png} from './lib.mjs';
const o=options(process.argv.slice(2)),rom=o._[0];if(!rom){console.error(fs.readFileSync(new URL(import.meta.url),'utf8').split('\nimport')[0]);process.exit(2)}
const list=v=>new Set(!v?[]:String(v).split(',').flatMap(p=>{const m=/^(\d+)-(\d+)(?::(\d+))?$/.exec(p);if(!m)return[+p];const r=[];for(let i=+m[1];i<=+m[2];i+=+(m[3]||1))r.push(i);return r}));
const {NES}=await loadJsnes();let screen;
const nes=new NES({onFrame:b=>screen=b,onAudioSample(){},emulateSound:false}),bytes=fs.readFileSync(rom);
if(o.patch)await (await import(pathToFileURL(path.resolve(o.patch)).href)).default(nes,bytes);else nes.loadROM(bytes.toString('latin1'));
const movie=o.movie?readMovie(o.movie):[];let frame=0;
if(o.from){const s=JSON.parse(fs.readFileSync(o.from,'utf8'));nes.fromJSON(s.state);frame=s.frame}
const at=list(o.at),save=list(o.save),diff=[...list(o.diff)],watch=o.ram?String(o.ram).split(',').map(Number):[],every=+(o.every||60),hash=+(o.hash||0),out=o.out||'replay-out';
const end=Math.max(+(o.until||0),...at,...save,...diff,0)||movie.length;if(!end||[...at,...save,...diff].some(f=>!Number.isInteger(f)||f<frame)||watch.some(Number.isNaN)){console.error('请给出有效的帧号或内存地址（帧号不能早于存档）');process.exit(2)}
if(at.size||save.size)fs.mkdirSync(out,{recursive:true});
if(watch.length)console.log(['frame',...watch.map(a=>'$'+a.toString(16))].join('\t'));
const hex=(v,n=2)=>v.toString(16).padStart(n,'0'),kept=new Map();
function visit(){
 const m=nes.cpu.mem;
 if(at.has(frame)&&screen){const rgb=Buffer.alloc(256*240*3);for(let i=0;i<61440;i++){const c=screen[i];rgb[i*3]=c;rgb[i*3+1]=c>>8;rgb[i*3+2]=c>>16}fs.writeFileSync(path.join(out,String(frame).padStart(6,'0')+'.png'),png(256,240,rgb))}
 if(watch.length&&frame%every===0)console.log([frame,...watch.map(a=>hex(m[a]))].join('\t'));
 if(hash&&frame%hash===0)console.log(frame,createHash('sha256').update(Uint8Array.from(m.slice(0,0x800))).update(Uint8Array.from(nes.ppu.vramMem)).digest('hex').slice(0,16));
 if(save.has(frame))fs.writeFileSync(path.join(out,`state-${frame}.json`),JSON.stringify({frame,state:nes.toJSON()}));
 if(diff.includes(frame))kept.set(frame,Array.from(m.slice(0,0x800)));
}
let held=[0,0];visit();
while(frame<end){const want=movie[frame]||[0,0];
 for(let p=0;p<2;p++)for(let b=0;b<8;b++)if((want[p]^held[p])&1<<b)nes[want[p]&1<<b?'buttonDown':'buttonUp'](p+1,b);
 held=want;nes.frame();frame++;visit()}
if(diff.length===2){const [a,b]=diff.map(f=>kept.get(f));a.forEach((v,i)=>{if(v!==b[i])console.log('$'+hex(i,4),hex(v),'->',hex(b[i]))})}
console.error(`完成，到第 ${frame} 帧`);process.exit(0);
