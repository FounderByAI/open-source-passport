import test from 'node:test';
import assert from 'node:assert/strict';
import {query,validUser,normalize,stampOrder,firstRelease,holder,photo} from '../passport.mjs';
import {book,cover,place,mrz,digit,PER} from '../book.mjs';
import {example} from '../example.mjs';
import {generate,collect} from '../generate.mjs';
import {mkdtemp,readFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
test('validates names and excludes self-owned work',()=>{
 assert.ok(validUser('alice-1'));for(const name of ['','-abc','a b','a--b','alice/owner'])assert.throws(()=>query(name,1));
 const q=new URLSearchParams(query('alice',1).split('?')[1]).get('q');
 assert.ok(q.includes('-user:alice')&&q.includes('is:public'))
});
test('filters and deduplicates results',()=>{
 const make=(r)=>({repository_url:'https://api.github.com/repos/'+r,number:4,title:'Hi',user:{login:'Alice'},html_url:'https://github.com/'+r+'/pull/4',pull_request:{merged_at:'2026-12-03T00:00:00Z'}});
 const other=make('owner/repo');
 assert.equal(normalize([make('alice/repo'),make('../a'),other,other,{...other,html_url:'invalid'}],'alice').length,1)
});
test('one distinct project per stamp until all are represented',()=>{
 assert.deepEqual(stampOrder([{repo:'A'},{repo:'A'},{repo:'B'}]).map(x=>x.repo),['A','B','A']);
 const svg=book('demo',example,example.slice(0,4));assert.ok(svg.includes('demo')&&!svg.includes('<script'));
});
const at=n=>'2026-01-'+String(n).padStart(2,'0')+'T00:00:00Z';
function project(list,{merged=at(5),pages}={}){
 const calls=[];
 const api=async path=>{
  calls.push(path);
  if(path.includes('/pulls/'))return {merged_at:merged,merge_commit_sha:'f'.repeat(40)};
  if(path.includes('/releases?'))return pages?pages(+path.match(/&page=(\d+)/)[1]):list.map(([tag_name,day,,prerelease=false])=>({tag_name,published_at:at(day),prerelease}));
  const tag=decodeURIComponent(path.split('...')[1].split('?')[0]);
  return {status:list.find(x=>x[0]===tag)[2]}
 };
 return {api,calls}
}
const pr={repo:'org/project',n:1};
test('finds the first release with the merge, not the latest',async()=>{
 const {api,calls}=project([['v4',20,'ahead'],['v3',15,'ahead'],['v2.1-backport',10,'diverged'],['v2',4,'behind']]);
 const r=await firstRelease(pr,api);
 assert.deepEqual(r.found.map(x=>x.name),['v3']);assert.equal(r.partial,false);
 assert.equal(calls.filter(c=>c.includes('/compare/')).length,2)
});
test('a preview is followed by the first stable release',async()=>{
 const {api}=project([['v3',15,'ahead'],['v3-rc.2',9,'ahead',true],['v3-rc.1',8,'ahead',true]]);
 assert.deepEqual((await firstRelease(pr,api)).found.map(x=>[x.name,x.pre]),[['v3-rc.1',true],['v3',false]])
});
test('a monorepo with only package tags can report a preview and stable release',async()=>{
 const {api}=project([['tool@2.0.0',12,'ahead'],['tool@2.0.0-rc',10,'ahead',true]]);
 assert.deepEqual((await firstRelease(pr,api)).found.map(r=>r.name),['tool@2.0.0-rc','tool@2.0.0'])
});
test('empty or short API results do not overwrite a generated passport',async()=>{
 await assert.rejects(collect('alice',async()=>({total_count:0,items:[]})),/No merged/);
 const item={repository_url:'https://api.github.com/repos/team/a',user:{login:'alice'},title:'test',html_url:'https://github.com/team/a/pull/9',number:9,pull_request:{merged_at:at(2)}};
 await assert.rejects(collect('alice',async()=>({total_count:2,items:[item]})),/partial/)
});
test('prefers a release of the project over another package in a monorepo',async()=>{
 const list=[['v19.0.0',20,'ahead'],['eslint-plugin@5.0.0',10,'ahead'],['v18.3.0',8,'diverged']];
 assert.deepEqual((await firstRelease(pr,project(list).api)).found.map(x=>x.name),['v19.0.0']);
 assert.deepEqual((await firstRelease(pr,project(list.slice(1)).api)).found.map(x=>x.name),['eslint-plugin@5.0.0'])
});
test('separates unreleased, no releases and an incomplete check',async()=>{
 assert.deepEqual(await firstRelease(pr,project([['v1',2,'behind']]).api),{found:[],partial:false,published:true});
 assert.equal((await firstRelease(pr,project([]).api)).published,false);
 const many=project(Array.from({length:9},(_,i)=>['v'+i,10+i,'diverged']));
 assert.equal((await firstRelease(pr,many.api)).partial,true);
 const full=project([['new',20,'ahead']],{pages:()=>Array.from({length:100},()=>({tag_name:'new',published_at:at(20)}))});
 assert.equal((await firstRelease(pr,full.api)).partial,true);
 assert.equal(full.calls.filter(c=>c.includes('/releases?')).length,3)
});
test('shows the full count from GitHub, not only what was loaded',()=>{
 const svg=book('demo',example,example.slice(0,4),{total:2885});
 assert.ok(svg.includes('2,885 merged PRs · 7+ projects'));
 assert.ok(book('demo',example,[],{ru:true}).includes('Принято PR — 11 · Проектов — 7'));
 assert.ok(book('demo',example.slice(0,1),[]).includes('1 merged PR · 1 project"'))
});
test('pinned projects come first',()=>{
 assert.deepEqual(stampOrder([{repo:'a/a'},{repo:'b/b'},{repo:'a/a'},{repo:'c/c'}],['C/c']).map(x=>x.repo),['c/c','a/a','b/b','a/a'])
});
test('the generator reads every page, writes once and refuses partial data',async()=>{
 const item=n=>({repository_url:'https://api.github.com/repos/o/r'+n%3,number:n,title:'t',user:{login:'Alice',id:7},html_url:'https://github.com/o/r'+n%3+'/pull/'+n,pull_request:{merged_at:at(3)}});
 const api=async path=>{const page=+new URLSearchParams(path.split('?')[1]).get('page');return {total_count:150,incomplete_results:false,items:Array.from({length:page===1?100:50},(_,i)=>item(page*1000+i))}};
 const load=async()=>new Response(new Uint8Array([1,2,3]),{headers:{'content-type':'image/png'}});
 const output=join(await mkdtemp(join(tmpdir(),'passport-')),'img/passport.svg');
 assert.deepEqual(await generate({user:'alice',output,api,load}),{total:150,projects:3,changed:true});
 assert.equal((await generate({user:'alice',output,api,load})).changed,false);
 const before=await readFile(output,'utf8');
 assert.ok(before.includes('data:image/png;base64,AQID')&&before.includes('>Alice<'));
 await assert.rejects(generate({user:'alice',output,api:async()=>({total_count:1,incomplete_results:true,items:[]})}),/partial/);
 assert.equal(await readFile(output,'utf8'),before)
});
test('public snapshot and example artwork',()=>{
 assert.equal(example.length,11);assert.equal(new Set(example.map(x=>x.repo)).size,7);assert.equal(example.filter(x=>x.tags.length).length,4);
 assert.ok(book('user',example,[{...example[0],repo:'x/<title>'}]).includes('&lt;TITLE&gt;'))
})
test('the image needs no other files and no scripts',()=>{
 const svg=book('demo',example,stampOrder(example).slice(0,PER),{person:{id:7,photo:'data:image/png;base64,AQID'}});
 assert.ok(!/<script|\son\w+=|url\((?!#|data:)|href="(?!#|data:)/.test(svg));
 assert.equal(svg,book('demo',example,stampOrder(example).slice(0,PER),{person:{id:7,photo:'data:image/png;base64,AQID'}}));
 assert.ok(!cover('demo').includes('undefined')&&!/NaN|undefined/.test(svg))
});
test('neighbouring stamps never share a shape or an ink',()=>{
 for(let k=0;k<200;k++){
  const spots=place(Array.from({length:PER},(_,i)=>({repo:'o/r'+(k*7+i),n:i,day:'2026-01-01'})));
  assert.equal(new Set(spots.map(s=>s.shape)).size,PER);assert.equal(new Set(spots.map(s=>s.ink)).size,PER)
 }
});
test('machine-readable lines keep the passport layout',()=>{
 // Sample from ICAO Doc 9303: number L898902C3 has check digit 6, 740812 has 2.
 assert.equal(digit('L898902C3'),6);assert.equal(digit('740812'),2);
 for(const [user,id,total] of [['a',1,1],['x'.repeat(39),2147483647,12345678],['a-b',undefined,0]])
  for(const line of mrz(user,id,'2026-12-30',total,3))assert.match(line,/^[A-Z0-9<]{44}$/)
});
test('uses the account spelling and falls back to a silhouette',async()=>{
 assert.deepEqual(holder([{user:{login:'Alice',id:7}}],'alice'),{login:'Alice',id:7});
 assert.deepEqual(holder([],'bob'),{login:'bob'});
 const reply=(type,ok=200)=>async()=>new Response(new Uint8Array(3),{status:ok,headers:{'content-type':type}});
 assert.equal(await photo(7,reply('text/html')),'');assert.equal(await photo(7,reply('image/png',404)),'');
 assert.equal(await photo(7,async()=>{throw Error('offline')}),'');assert.ok((await photo(7,reply('image/png'))).startsWith('data:image/png'))
})
