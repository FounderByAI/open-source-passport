import {$,esc,tr,ru,copy,status,shell,icon,params,download} from './ui.mjs';
import {api,githubError} from './api.mjs';
import {link,validUser,stampOrder,normalize,query,releases} from './passport.mjs';
import {book} from './book.mjs';
import {example} from './example.mjs';
shell('Open Source Passport','open-source-passport');
const labels={
 find:tr('Find PRs','Найти PR'),share:icon('share')+tr('Share','Ссылка'),heading:tr('Merged pull requests','Принятые правки'),
 export:tr('Export','Экспорт'),save:icon('save')+tr('Save SVG','Скачать SVG'),embed:icon('doc')+'README',copy:tr('Copy Markdown','Копировать Markdown'),
 more:tr('Load more','Загрузить ещё'),steps:tr('Save this page as an SVG. Add the file beside your README and paste the following Markdown. The image is a snapshot.','Скачайте SVG, положите рядом с README и вставьте этот Markdown. Картинка статичная.'),
 note:tr('Each page holds four PRs. Check a PR to look for its merge commit in up to four recent releases. Inclusion does not prove usage or downloads.','На странице до четырёх PR. Проверка ищет коммит слияния в четырёх недавних выпусках. Это не число пользователей или скачиваний.'),
 privacy:tr('Public PRs outside your own repositories · No sign-in','Публичные PR в чужих репозиториях · Без входа')};
for(const [id,value] of Object.entries(labels))$(id).innerHTML=value;
let prs=[],user='',sheet=0,page=1,total=0,controller,snapshot=true,ordered=[];
const small=matchMedia('(max-width:540px)');
const root=new URL(location.href).searchParams;
const savedName='FounderByAI';
const filename=()=>user+'-passport-'+(sheet+1)+'.svg';
const url=()=>{const u=new URL(location.href);u.searchParams.set('user',user);u.searchParams.set('sheet',sheet+1);return u.href};
function draw(){
 if(!prs.length)return;
 const pages=Math.ceil(prs.length/4);
 sheet=Math.max(0,Math.min(pages-1,sheet));
 $('book').innerHTML=book(user,prs,ordered.slice(4*sheet,4*sheet+4),ru,small.matches);
 $('prev').disabled=!sheet;$('next').disabled=sheet===pages-1;$('pager').hidden=pages===1;
 $('counter').textContent=tr('Stamps','Штампы')+' '+(sheet+1)+' / '+pages;
}
small.addEventListener('change',draw);
function render(){
 ordered=stampOrder(prs);
 $('results').hidden=!prs.length;$('share').disabled=!prs.length;
 $('count').textContent=(snapshot?tr('Public snapshot · 30 Dec 2026','Снимок · 30 дек 2026'):tr('GitHub search','Поиск GitHub'))+' · '+prs.length+' / '+total+tr(' loaded',' загружено');
 $('more').hidden=snapshot||page>=10||page*100>=total;
 $('list').replaceChildren();
 for(const p of prs){
   const line=document.createElement('div');line.className='pr';
   line.innerHTML='<a target="_blank" rel="noopener" href="'+link(p)+'"><strong>'+esc(p.repo)+' #'+p.n+' ↗</strong><span class="small">'+esc(p.title)+' · '+p.day+'</span></a><div class="tags"></div>';
   const panel=line.lastElementChild;
   function paint(){
     panel.replaceChildren();
     for(const tag of p.tags){
       const a=document.createElement('a');a.textContent=tag+(/(?:alpha|beta|rc)/i.test(tag)||p.preview?.includes(tag)?tr(' · preview',' · предварительный'):'')+' ↗';
       a.href='https://github.com/'+p.repo+'/releases/tag/'+encodeURIComponent(tag);a.target='_blank';a.rel='noopener';panel.append(a)
     }
     if(!p.tags.length){
       const btn=document.createElement('button');btn.textContent=p.checked?tr('No match · retry','Не найдено · ещё'):tr('Check releases','Проверить релизы');
       btn.onclick=async()=>{
         const signal=controller.signal;btn.disabled=true;btn.textContent=tr('Checking…','Проверяю…');
         try{
           const list=await releases(p,api,signal);if(signal.aborted)return;
           p.tags=list.map(x=>x.name);p.preview=list.filter(x=>x.pre).map(x=>x.name);p.checked=true;paint();
           status(p.tags.length?tr('Merge commit found in release history.','Слияние найдено в истории релиза.'):tr('No matching recent release found. Backports may use a different commit.','В проверенных выпусках совпадения нет. У перенесённых правок может быть другой коммит.'))
         }catch(err){if(!signal.aborted){status(githubError(err,tr));paint()}}
       };
       panel.append(btn)
     }
   }
   paint();$('list').append(line)
 }
 draw()
}
function showSample(){
 const names=['pnpm','mapshaper','ultralytics','jc'];
 const priority=p=>{const i=names.indexOf(p.repo.split('/')[1]);return i<0?5:i};
 prs=structuredClone(example).sort((a,b)=>priority(a)-priority(b));user=savedName;snapshot=true;page=1;total=prs.length;
 sheet=Math.max(0,(parseInt(root.get('sheet'),10)||1)-1);$('login').value=user;render();
}
async function search(more=false,initial=false){
 const name=more?user:$('login').value.trim().replace(/^@/,'');
 if(!validUser(name)){status(tr('Enter a valid GitHub username.','Введите логин GitHub.'));return}
 controller?.abort();controller=new AbortController();const signal=controller.signal;
 const targetPage=more?page+1:1;
 if(!more){prs=[];render()}
 $('more').disabled=true;status(tr('Searching public pull requests…','Ищу открытые данные о PR…'));
 try{
   const data=await api(query(name,targetPage),signal);if(signal.aborted)return;
   const added=normalize(data.items,name,example);
   prs=[...new Map([...prs,...added].map(p=>[link(p),p])).values()];
   page=targetPage;total=data.total_count;user=name;snapshot=false;
   if(!more)sheet=initial?(parseInt(root.get('sheet'),10)||1)-1:0;
   render();params({user:name,sheet:sheet+1});
   status(!prs.length?tr('No merged public PRs in other repositories found.','Принятых публичных PR в чужих проектах не найдено.'):
     data.incomplete_results||total>1000?tr('Partial results. Search returns at most 1,000 PRs.','Частичный результат. Поиск выдаёт до 1 000 PR.'):'')
 }catch(err){
   if(signal.aborted)return;
   if(!more&&name.toLowerCase()===savedName.toLowerCase()){showSample();params({user:null,sheet:null})}
   else render();
   status(githubError(err,tr)+(snapshot&&prs.length?tr(' Showing saved example.',' Показываем сохранённый пример.'):''))
 }finally{if(!signal.aborted)$('more').disabled=false}
}
$('search').onsubmit=e=>{e.preventDefault();search()};
$('more').onclick=()=>search(true);
for(const [id,delta] of [['prev',-1],['next',1]])$(id).onclick=()=>{sheet+=delta;draw();params({sheet:sheet+1})};
$('save').onclick=()=>download(book(user,prs,ordered.slice(sheet*4,sheet*4+4),ru),'image/svg+xml',filename());
$('share').onclick=()=>copy(url());
$('embed').onclick=()=>{$('snippet').value='[![Open Source Passport — '+user+'](./'+filename()+')]('+url()+')';$('guide').showModal()};
$('copy').onclick=()=>{copy($('snippet').value);$('guide').close()};
controller=new AbortController();
if(root.has('user')){$('login').value=root.get('user');search(false,true)}
else {showSample();status(tr('Saved example · Search any GitHub username for live results.','Пример · Введите логин GitHub для актуального поиска.'))}
