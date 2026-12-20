// node rom-info.mjs <game.nes> : header, hash and whether the project's jsnes can run this cartridge type.
// Run it from the project folder so that the installed jsnes is found.
import fs from 'node:fs';import {createHash} from 'node:crypto';import {loadJsnes} from './lib.mjs';
const file=process.argv[2];if(!file){console.error('用法: node rom-info.mjs <game.nes>');process.exit(2)}
const b=fs.readFileSync(file);
if(b.toString('latin1',0,4)!=='NES\x1a'){console.error('不是 iNES 格式的 ROM');process.exit(1)}
const nes2=(b[7]&12)===8,mapper=(b[6]>>4)|(b[7]&0xf0)|(nes2?(b[8]&15)<<8:0);
const info={sha256:createHash('sha256').update(b).digest('hex'),bytes:b.length,format:nes2?'NES 2.0':'iNES',mapper,prgKB:b[4]*16,chrKB:b[5]*8,
 chr:b[5]?'CHR-ROM':'CHR-RAM（图块由程序写入，不能只靠 ROM 偏移认图）',mirroring:b[6]&8?'四屏':b[6]&1?'垂直':'水平',battery:!!(b[6]&2),trainer:!!(b[6]&4)};
try{
 const {NES}=await loadJsnes();
 const nes=new NES({onFrame(){},onAudioSample(){},emulateSound:false});
 nes.loadROM(b.toString('latin1'));for(let i=0;i<120;i++)nes.frame();info.jsnes='能载入并运行 120 帧（画面和声音仍要和别的模拟器核对）';
}catch(e){info.jsnes='不能直接运行: '+String(e.message||e).slice(0,200)}
console.log(JSON.stringify(info,null,1));
