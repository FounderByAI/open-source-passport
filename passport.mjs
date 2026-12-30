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
export function stampOrder(prs){
 const seen=new Set(),first=[],rest=[];
 for(const item of prs){
  const key=item.repo.toLowerCase();
  (seen.has(key)?rest:first).push(item);seen.add(key)
 }
 return first.concat(rest)
}
// A later release date alone says nothing about commit ancestry.
export async function releases(pr,api,signal){
 if(!repoOK(pr.repo)||!Number.isSafeInteger(pr.n))throw Error('Invalid PR');
 const base='repos/'+pr.repo;
 const item=await api(base+'/pulls/'+pr.n,signal);
 if(!item.merged_at||!/^[a-f0-9]{40}$/.test(item.merge_commit_sha))throw Error('Missing merge commit');
 const recent=await api(base+'/releases?per_page=10',signal);
 const results=[];
 for(const tag of recent.filter(t=>!t.draft&&t.published_at>=item.merged_at&&typeof t.tag_name==='string').slice(0,4)){
   const v=tag.tag_name;
   if(!v||v==='.'||v==='..')continue;
   const match=await api(base+'/compare/'+item.merge_commit_sha+'...'+encodeURIComponent(v)+'?per_page=1',signal);
   if(match.status==='ahead'||match.status==='identical')results.push({name:v,pre:!!tag.prerelease})
 }
 return results
}
