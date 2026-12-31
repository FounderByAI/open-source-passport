import {repoOK} from './api.mjs';
export const validUser=s=>/^[a-z0-9](?:[a-z0-9-]{0,37}[a-z0-9])?$/i.test(s)&&!s.includes('--');
export const link=pr=>'https://github.com/'+pr.repo+'/pull/'+pr.n;
export function query(user,page){
 if(!validUser(user)||!Number.isInteger(page)||page<1||page>10)throw Error('Invalid search');
 const q='is:public is:merged is:pr author:'+user+' -user:'+user;
 return 'search/issues?'+new URLSearchParams({q,sort:'updated',order:'desc',per_page:100,page})
}
export function normalize(items,user,known=[]){
 const lookup=new Map(known.map(p=>[link(p),p]));
 const out=new Map();
 for(const x of items){
   const repo=x.repository_url?.replace(/^https:\/\/api\.github\.com\/repos\//,'');
   const merged=x.pull_request?.merged_at;
   if(!repoOK(repo||'')||!Number.isSafeInteger(x.number)||!merged||!Number.isFinite(Date.parse(merged)))continue;
   if(repo.split('/')[0].toLowerCase()===user.toLowerCase()||x.user?.login?.toLowerCase()!==user.toLowerCase())continue;
   const pr={repo,n:x.number,title:String(x.title),day:merged.slice(0,10),tags:[]};
   if(x.html_url!==link(pr))continue;
   const saved=lookup.get(link(pr));
   if(saved?.day===pr.day)pr.tags=saved.tags.slice();
   out.set(link(pr),pr);
 }
 return [...out.values()]
}
// The account as GitHub spells it, with the numeric id that gives the passport its number and photo.
export function holder(items,user){
 const u=items.find(x=>x.user?.login?.toLowerCase()===user.toLowerCase())?.user;
 return u&&Number.isSafeInteger(u.id)?{login:u.login,id:u.id}:{login:u?.login??user}
}
// A README image cannot load other files, so the avatar goes inside the SVG. Without it a silhouette is drawn.
export async function photo(id,load=fetch){
 if(!id)return '';
 try{
  const res=await load('https://avatars.githubusercontent.com/u/'+id+'?s=240&v=4',{signal:AbortSignal.timeout(8000),credentials:'omit',referrerPolicy:'no-referrer'});
  const type=res.headers.get('content-type')?.split(';')[0];
  if(!res.ok||!/^image\/(png|jpeg|gif|webp)$/.test(type))return '';
  const bytes=new Uint8Array(await res.arrayBuffer());if(bytes.length>400000)return '';
  let s='';for(let i=0;i<bytes.length;i+=8192)s+=String.fromCharCode(...bytes.subarray(i,i+8192));
  return 'data:'+type+';base64,'+btoa(s)
 }catch{return ''}
}
// Pinned projects come first, then one stamp per project, then the rest.
export function stampOrder(prs,pins=[]){
 const seen=new Set(),first=[],rest=[];
 for(const item of prs){
  const key=item.repo.toLowerCase();
  (seen.has(key)?rest:first).push(item);seen.add(key)
 }
 const rank=pins.map(p=>p.toLowerCase());
 const place=p=>{const i=rank.indexOf(p.repo.toLowerCase());return i<0?rank.length:i};
 return first.sort((a,b)=>place(a)-place(b)).concat(rest)
}
const PAGES=3,COMPARES=6;
// Oldest release after the merge whose history has the merge commit. A later date alone proves nothing.
// `partial` means older releases or candidates were left unchecked, so an earlier match is possible.
export async function firstRelease(pr,api,signal){
 if(!repoOK(pr.repo)||!Number.isSafeInteger(pr.n))throw Error('Invalid PR');
 const base='repos/'+pr.repo;
 const item=await api(base+'/pulls/'+pr.n,signal);
 if(!item.merged_at||!/^[a-f0-9]{40}$/.test(item.merge_commit_sha))throw Error('Missing merge commit');
 const merged=Date.parse(item.merged_at),all=[];
 let partial=false;
 for(let page=1;;page++){
  const batch=await api(base+'/releases?per_page=100&page='+page,signal);
  all.push(...batch);
  // The list is not strictly sorted by date, so stop only when a whole page is older than the merge.
  if(batch.length<100||batch.every(r=>Date.parse(r.published_at)<merged))break;
  if(page===PAGES){partial=true;break}
 }
 const later=all.filter(r=>!r.draft&&typeof r.tag_name==='string'&&!/^\.{0,2}$/.test(r.tag_name)&&Date.parse(r.published_at)>=merged)
  .sort((a,b)=>Date.parse(a.published_at)-Date.parse(b.published_at));
 // In a monorepo, name@1.0.0 may be an unrelated package, so tags of the project itself go first.
 const own=r=>!/[@/]/.test(r.tag_name);
 const found=[];
 let checked=0;
 let previewIsProject=false;
 for(const r of [...later.filter(own),...later.filter(r=>!own(r))]){
  if(previewIsProject&&!own(r))break;
  // Once a preview matched, only a stable release adds information.
  if(found.length&&r.prerelease)continue;
  if(checked===COMPARES){partial=true;break}
  checked++;
  const match=await api(base+'/compare/'+item.merge_commit_sha+'...'+encodeURIComponent(r.tag_name)+'?per_page=1',signal);
  if(match.status!=='ahead'&&match.status!=='identical')continue;
  found.push({name:r.tag_name,pre:!!r.prerelease,day:r.published_at.slice(0,10)});
  if(!r.prerelease)break;
  previewIsProject=own(r)
 }
 return {found,partial,published:all.length>0}
}
