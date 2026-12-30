import test from 'node:test';
import assert from 'node:assert/strict';
import {query,validUser,normalize,stampOrder,releases} from '../passport.mjs';
import {book} from '../book.mjs';
import {example} from '../example.mjs';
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
test('only tags containing a merge qualify, previews are distinct',async()=>{
 const api=async path=>path.includes('/pulls/')?{merged_at:'2025',merge_commit_sha:'f'.repeat(40)}:path.includes('/releases?')?
 ['ahead','diverged','identical','behind'].map(status=>({tag_name:status,published_at:'2026',prerelease:status==='identical'})):
 {status:path.split('...')[1].split('?')[0]};
 assert.deepEqual(await releases({repo:'org/project',n:1},api),[{name:'ahead',pre:false},{name:'identical',pre:true}])
});
test('public snapshot and example artwork',()=>{
 assert.equal(example.length,11);assert.equal(new Set(example.map(x=>x.repo)).size,7);assert.equal(example.filter(x=>x.tags.length).length,4);
 assert.ok(book('user',example,[{...example[0],repo:'x/<title>'}]).includes('&lt;TITLE&gt;'))
})
