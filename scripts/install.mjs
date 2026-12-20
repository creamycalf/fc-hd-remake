// node install.mjs [--check] [--force] [--to <skills folder>]
// Copies this skill to every supported agent found for the current user. Edit the master copy, then run it again.
// A copy that was changed after installation, or a different skill with this name, is left alone unless --force is given.
import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import {createHash} from 'node:crypto';import {fileURLToPath} from 'node:url';
const argv=process.argv.slice(2),has=f=>argv.includes(f),to=has('--to')?argv[argv.indexOf('--to')+1]:null;
if(has('--to')&&!to){console.error('--to 后面要写 skills 文件夹');process.exit(2)}
const src=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),name='fc-hd-remake',home=process.env.SKILL_HOME||os.homedir(),mark='.installed';
const hermes=process.env.HERMES_HOME||(process.platform==='win32'?path.join(process.env.SKILL_HOME?path.join(home,'AppData/Local'):process.env.LOCALAPPDATA||path.join(home,'AppData/Local'),'hermes'):path.join(home,'.hermes'));
// [label, folder that shows the agent is present, skills folder]
const agents=to?[['指定位置',null,path.resolve(to)]]:[
 ['通用位置（Codex 及支持 .agents 的 agent）',null,path.join(home,'.agents/skills')],
 ['Claude Code',path.join(home,'.claude'),path.join(home,'.claude/skills')],
 ['Hermes',hermes,path.join(hermes,'skills')],
 ...[['WorkBuddy','.workbuddy'],['ZCode','.zcode'],['千问','.qwenworkcn'],['T3 Pi','.t3/pi-agent']].map(([n,d])=>[n,path.join(home,d,'skills'),path.join(home,d,'skills')])];
const list=d=>fs.readdirSync(d,{recursive:true}).map(f=>f.replaceAll('\\','/')).filter(f=>f!==mark&&!/(^|\/)(\.git|__pycache__)(\/|$)/.test(f)&&fs.statSync(path.join(d,f)).isFile()).sort();
const digest=d=>{const h=createHash('sha256');for(const f of list(d))h.update(f+'\0').update(fs.readFileSync(path.join(d,f))).update('\0');return h.digest('hex')};
const want=digest(src);let failed=0;
for(const [label,present,root] of agents){
 if(present&&!fs.existsSync(present))continue;
 const out=path.join(root,name);let state='未安装';
 if(path.resolve(out)===src){console.log(label,'就是原件，跳过');continue}
 if(fs.existsSync(out)){
  const now=digest(out),old=fs.existsSync(path.join(out,mark))?fs.readFileSync(path.join(out,mark),'utf8').trim():'';
  state=now===want?'已是最新':now===old?'旧版':'被改过';
 }
 if(has('--check')||state==='已是最新'){console.log(`${state}  ${label}  ${out}`);if(state!=='已是最新')failed++;continue}
 if(state==='被改过'&&!has('--force')){console.log(`跳过  ${label}：这份被改过，先看看改动要不要并回原件  ${out}`);failed++;continue}
 try{
  if(fs.existsSync(out))fs.rmSync(out,{recursive:true});
  for(const f of list(src)){const p=path.join(out,f);fs.mkdirSync(path.dirname(p),{recursive:true});fs.copyFileSync(path.join(src,f),p)}
  if(digest(out)!==want)throw Error('复制后内容不一致');
  fs.writeFileSync(path.join(out,mark),want);console.log(`已安装  ${label}  ${out}`);
 }catch(e){failed++;console.log(`失败  ${label}  ${e.message}`)}
}
process.exit(failed?1:0);
