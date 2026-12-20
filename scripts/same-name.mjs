// node same-name.mjs <shared source dir> <platform dir> : same-named files whose content differs.
// Packaging that copies one over the other silently breaks a platform (a phone build once lost all music this way).
import fs from 'node:fs';import path from 'node:path';
const [,,a,b]=process.argv;if(!a||!b){console.error('用法: node same-name.mjs <共用源码目录> <平台专用目录>');process.exit(2)}
const all=d=>fs.readdirSync(d,{recursive:true,withFileTypes:true}).filter(e=>e.isFile()).map(e=>path.join(e.parentPath||e.path,e.name));
const byName=new Map();for(const f of all(a))byName.set(path.basename(f),[...(byName.get(path.basename(f))||[]),f]);
let n=0;for(const f of all(b))for(const g of byName.get(path.basename(f))||[])if(!fs.readFileSync(f).equals(fs.readFileSync(g))){console.log(path.relative(b,f),'<->',path.relative(a,g));n++}
console.log(n?`${n} 对同名但内容不同：打包时必须明确用哪一份`:'没有同名不同内容的文件');
