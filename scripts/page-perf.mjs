// Opens the game page without a visible window and measures real display-frame gaps, missing files and script errors.
// node page-perf.mjs <url | folder> [--path /index.html?mobile=1] [--seconds 12] [--mobile] [--cpu 2]
//   [--ready "js expression"] [--click "#story,#start"] [--after 5] [--hold ArrowRight,KeyZ] [--shot out.png]
// Only compare results taken the same way at the same time. It is not a phone measurement.
import fs from 'node:fs';import http from 'node:http';import path from 'node:path';import {loadPlaywright,browserPath,options} from './lib.mjs';
const o=options(process.argv.slice(2)),target=o._[0];if(!target){console.error(fs.readFileSync(new URL(import.meta.url),'utf8').split('\nimport')[0]);process.exit(2)}
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.svg':'image/svg+xml','.ogg':'audio/ogg','.wasm':'application/wasm'};
let server,url=target;
if(!/^https?:/.test(target)){const root=path.resolve(target);
 server=http.createServer((q,r)=>{let f=path.join(root,decodeURIComponent(new URL(q.url,'http://x').pathname));if(f.endsWith(path.sep))f+='index.html';
  if((f!==root&&!f.startsWith(root+path.sep))||!fs.existsSync(f)||!fs.statSync(f).isFile()){r.writeHead(404);return r.end()}
  r.writeHead(200,{'Content-Type':types[path.extname(f).toLowerCase()]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));url=`http://127.0.0.1:${server.address().port}${o.path||'/'}`}
const {chromium}=await loadPlaywright(),errors=[],missing=new Set();
const b=await chromium.launch({executablePath:browserPath(),headless:true,args:['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist','--disable-renderer-backgrounding','--disable-background-timer-throttling','--disable-backgrounding-occluded-windows','--mute-audio','--autoplay-policy=no-user-gesture-required']});
try{
 const p=await b.newPage(o.mobile?{viewport:{width:892,height:412},deviceScaleFactor:2.75,isMobile:true,hasTouch:true}:{viewport:{width:1920,height:1080}});
 p.on('pageerror',e=>errors.push(e.message.slice(0,200)));p.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('/favicon.ico'))missing.add(r.status()+' '+new URL(r.url()).pathname)});
 await p.goto(url,{waitUntil:'load',timeout:60000});
 if(o.ready)await p.waitForFunction(o.ready,null,{timeout:120000});
 for(const s of o.click?String(o.click).split(','):[])await p.click(s,{timeout:120000});
 await p.waitForTimeout(1000*(o.after??3));
 if(o.cpu)await(await p.context().newCDPSession(p)).send('Emulation.setCPUThrottlingRate',{rate:+o.cpu});
 for(const k of o.hold?String(o.hold).split(','):[])await p.keyboard.down(k);
 const r=await p.evaluate(ms=>new Promise(done=>{const t=[],from=performance.now();let last;requestAnimationFrame(function f(n){if(last)t.push(n-last);last=n;if(performance.now()-from<ms)requestAnimationFrame(f);else done(t)})}),1000*(o.seconds||12));
 if(o.shot)await p.screenshot({path:o.shot});
 const s=[...r].sort((x,y)=>x-y),q=v=>+s[Math.min(s.length-1,Math.floor(s.length*v))].toFixed(1),sum=r.reduce((x,y)=>x+y,0);
 console.log(JSON.stringify({frames:r.length,fps:+(1000*r.length/sum).toFixed(1),median:q(.5),p95:q(.95),p99:q(.99),longest:+s.at(-1).toFixed(1),over33:r.filter(v=>v>33.4).length,over50:r.filter(v=>v>50).length,over100:r.filter(v=>v>100).length,missing:[...missing],errors},null,1));
 if(missing.size||errors.length)process.exitCode=1;
}finally{await b.close();server?.close()}
