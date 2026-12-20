// Before publishing. Read-only; never prints a found secret, only where it is.
// node release-scan.mjs git <repo> [origin/main]    everything a push would send, plus staged changes
// node release-scan.mjs files <package> ...         size limit and SHA256
import fs from 'node:fs';import path from 'node:path';import readline from 'node:readline';import {createHash} from 'node:crypto';import {spawn,spawnSync} from 'node:child_process';
const [,,mode,...rest]=process.argv;let bad=0;const report=s=>{bad++;console.log('问题:',s)};
if(mode==='files'&&rest.length){
 for(const f of rest){const size=fs.statSync(f).size,h=createHash('sha256');for await(const c of fs.createReadStream(f))h.update(c);console.log(h.digest('hex'),size,path.basename(f));if(size>=2**31)report(`${path.basename(f)} 达到 GitHub 单文件 2GiB 上限`)}
}else if(mode==='git'&&rest[0]){
 const [repo,base]=rest,git=(...a)=>{const r=spawnSync('git',['-C',repo,'-c','core.quotepath=false',...a],{encoding:'utf8',maxBuffer:2**30});if(r.status)throw Error(r.stderr.trim());return r.stdout};
 const range=base?`${base}..HEAD`:'HEAD',names=/\.(nes|unf|fds|apk|aab|exe|zip|7z|jks|keystore|p12|pem|pass)$|(^|\/)\.env(\.(?!example$)[^/]*)?$|(^|\/)(id_rsa|id_ed25519|credentials\.json|auth\.json)$/i,media=/\.(png|jpe?g|webp|ogg|wav|mp3|flac|mp4|webm|psd)$/i;
 const secrets=[['私钥',/-----BEGIN [A-Z ]*PRIVATE KEY/],['GitHub 令牌',/\bgh[pousr]_[A-Za-z0-9]{30,}|\bgithub_pat_[A-Za-z0-9_]{30,}/],['API 密钥',/\bsk-[A-Za-z0-9_-]{24,}|\bAKIA[0-9A-Z]{16}\b/],['写死的口令',/(password|passwd|storepass|keypass|ks-pass|secret|token)["']?\s*[:= ]\s*["']?(pass:)?(?!file:|env:|null|undefined|true|false|process\.|\$|<|\{)[A-Za-z0-9_!@#%^&*-]{8,}["']/i]];
 const objects=git('rev-list','--objects',range).split('\n').filter(l=>l.includes(' ')).map(l=>l.slice(41)),staged=git('diff','--cached','--name-only').split('\n').filter(Boolean);
 const files=new Set([...objects,...staged]);let pics=0;for(const f of files){if(names.test(f))report(f);else if(media.test(f))pics++}
 const hits=new Set();
 for(const args of [['log','-p','-U0','--no-color','--no-ext-diff','--format=commit %h',range],['diff','--cached','-U0','--no-color','--no-ext-diff']]){
  const c=spawn('git',['-C',repo,'-c','core.quotepath=false',...args],{stdio:['ignore','pipe','pipe']});let file='',commit='暂存区',err='';c.stderr.on('data',d=>err+=d);const done=new Promise(r=>c.on('close',r));
  for await(const l of readline.createInterface({input:c.stdout})){if(l.startsWith('commit '))commit=l.slice(7);else if(l.startsWith('+++ '))file=l.slice(6);else if(l[0]==='+'&&l.length<20000)for(const [k,re] of secrets)if(re.test(l))hits.add(`${k}: ${file} (${commit})`)}
  if(await done)throw Error(err.trim());
 }
 for(const h of hits)report(h);
 console.log(`查了 ${files.size} 个路径（${range} 和暂存区）。图片音视频 ${pics} 个${pics?'，请确认项目规则允许入库':''}。未跟踪文件不在推送范围，没有查。`);
}else{console.error('用法: node release-scan.mjs git <仓库> [origin/main] | files <安装包...>');process.exit(2)}
console.log(bad?`发现 ${bad} 处，先处理或请用户判断，不要推送`:'没有发现问题');process.exit(bad?1:0);
