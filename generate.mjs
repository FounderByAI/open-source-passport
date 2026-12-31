// Writes the passport SVG from the command line or from the GitHub Action.
// node generate.mjs <user> [output.svg]   env: GITHUB_TOKEN, PASSPORT_PIN, PASSPORT_LANG
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {dirname} from 'node:path';
import {pathToFileURL} from 'node:url';
import {query,normalize,stampOrder,link,holder,photo} from './passport.mjs';
import {book,PER} from './book.mjs';
export async function collect(user,api){
 const prs=new Map();let total=0,who={login:user};
 for(let page=1;page<=10;page++){
  const data=await api(query(user,page));
  // A partial answer would shrink the passport until the next run.
  if(data.incomplete_results)throw Error('GitHub returned partial results. Run again later.');
  total=data.total_count;
  if(page===1)who=holder(data.items,user);
  for(const p of normalize(data.items,user))prs.set(link(p),p);
  if(page*100>=total)break
 }
 // Refuse to replace an existing card with a blank or truncated search page.
 if(!total || !prs.size)throw Error('No merged public PRs found. Existing file left unchanged.');
 if(prs.size<Math.min(total,1000))throw Error('GitHub returned partial results. Run again later.');
 return {prs:[...prs.values()],total,who}
}
export async function generate({user,output='passport.svg',pin='',lang='en',api,load}){
 const {prs,total,who}=await collect(user,api);
 const pins=pin.split(',').map(s=>s.trim()).filter(Boolean);
 const svg=book(who.login,prs,stampOrder(prs,pins).slice(0,PER),{ru:lang==='ru',total,person:{...who,photo:await photo(who.id,load)}})+'\n';
 const before=await readFile(output,'utf8').catch(()=>null);
 if(before!==svg){await mkdir(dirname(output),{recursive:true});await writeFile(output,svg)}
 return {total,projects:new Set(prs.map(p=>p.repo)).size,changed:before!==svg}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const token=process.env.GITHUB_TOKEN;
 const api=async path=>{
  const res=await fetch('https://api.github.com/'+path,{signal:AbortSignal.timeout(20000),
   headers:{Accept:'application/vnd.github+json',...(token?{Authorization:'Bearer '+token}:{})}});
  if(!res.ok)throw Error('GitHub HTTP '+res.status);
  return res.json()
 };
 try{
  const [user,output]=process.argv.slice(2);
  if(!user)throw Error('Usage: node generate.mjs <user> [output.svg]');
  const r=await generate({user,output:output||undefined,pin:process.env.PASSPORT_PIN,lang:process.env.PASSPORT_LANG,api});
  console.log(user+': '+r.total+' merged PRs, '+r.projects+' projects, '+(r.changed?'updated':'no changes'))
 }catch(err){console.error(err.message);process.exitCode=1}
}
