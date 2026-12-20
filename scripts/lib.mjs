// Shared helpers. Dependencies are taken from the project the command is run in, not bundled here.
import fs from 'node:fs';import path from 'node:path';import zlib from 'node:zlib';import {createRequire} from 'node:module';import {pathToFileURL} from 'node:url';
export function options(argv){const o={_:[]};for(let i=0;i<argv.length;i++){const a=argv[i];if(!a.startsWith('--'))o._.push(a);else if(argv[i+1]===undefined||argv[i+1].startsWith('--'))o[a.slice(2)]=true;else o[a.slice(2)]=argv[++i]}return o}
async function dependency(name,given){
 const req=createRequire(path.join(process.cwd(),'package.json'));let file;
 try{file=given?createRequire(path.join(path.resolve(given),'package.json')).resolve(path.resolve(given)):req.resolve(name)}
 catch{throw Error(`当前目录找不到 ${name}，请在已安装它的项目目录运行`+(name==='playwright'?'，或设置环境变量 PLAYWRIGHT_DIR':''))}
 const m=await import(pathToFileURL(file).href);return m.default&&Object.keys(m.default).length?m.default:m;
}
export const loadJsnes=()=>dependency('jsnes',process.env.JSNES_DIR);
export const loadPlaywright=()=>dependency('playwright',process.env.PLAYWRIGHT_DIR);
export function browserPath(){
 const list=[process.env.BROWSER_EXE,'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','C:/Program Files/Google/Chrome/Application/chrome.exe'];
 return list.find(f=>f&&fs.existsSync(f));
}
// One button byte per frame: A B Select Start Up Down Left Right = bits 0..7, the order jsnes uses.
export function readMovie(file){
 const rows=fs.readFileSync(file,'utf8').split(/\r?\n/).filter(l=>l.startsWith('|')).map(l=>l.split('|'));
 const pad=s=>[...(s||'')].reduce((m,c,i)=>m|(c!=='.'&&c!==' '?1<<(7-i):0),0);
 if(rows.some(r=>+r[1]))console.error('注意: 录像里有重置等命令，本工具不执行，结果可能对不上');
 return rows.map(r=>[pad(r[2]),pad(r[3])]);
}
export function png(width,height,rgb){
 const raw=Buffer.alloc((width*3+1)*height);for(let y=0;y<height;y++)rgb.copy(raw,y*(width*3+1)+1,y*width*3,(y+1)*width*3);
 const part=(type,data)=>{const b=Buffer.alloc(data.length+12);b.writeUInt32BE(data.length);b.write(type,4,'latin1');data.copy(b,8);b.writeUInt32BE(crc(b.subarray(4,-4)),data.length+8);return b};
 const head=Buffer.alloc(13);head.writeUInt32BE(width);head.writeUInt32BE(height,4);head.set([8,2,0,0,0],8);
 return Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),part('IHDR',head),part('IDAT',zlib.deflateSync(raw)),part('IEND',Buffer.alloc(0))]);
}
const table=Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=n&1?0xedb88320^(n>>>1):n>>>1;return n>>>0});
function crc(b){let c=0xffffffff;for(const v of b)c=table[(c^v)&255]^(c>>>8);return(c^0xffffffff)>>>0}
