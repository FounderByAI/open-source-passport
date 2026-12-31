import {$,esc,tr,ru,copy,status as say,shell,icon,params,download} from './ui.mjs';
import {api,githubError} from './api.mjs';
import {link,validUser,stampOrder,normalize,query,firstRelease,holder,photo} from './passport.mjs';
import {book,cover,stamp,place,PER} from './book.mjs';
import {example,person as owner} from './example.mjs';
shell('Open Source Passport','open-source-passport');
const labels={
 find:tr('Find PRs','Найти PR'),share:icon('share')+tr('Share','Ссылка'),heading:tr('Merged pull requests','Принятые правки'),
 save:icon('save')+tr('Save SVG','Скачать SVG'),embed:icon('doc')+'README',copy:tr('Copy Markdown','Копировать Markdown'),auto:tr('Update it automatically with a GitHub Action','Обновлять автоматически через GitHub Action')+' ↗',
 more:tr('Load more','Загрузить ещё'),steps:tr('Save this page as an SVG. Add the file beside your README and paste the following Markdown. The image is a snapshot.','Скачайте SVG, положите рядом с README и вставьте этот Markdown. Картинка статичная.'),
 note:tr('Each spread holds six stamps. Find release looks for the first release whose history has the merge commit.','На развороте до шести штампов. «Найти релиз» ищет первый выпуск, в истории которого есть коммит слияния.'),
 privacy:tr('Public PRs outside your own repositories · No sign-in','Публичные PR в чужих репозиториях · Без входа')};
for(const [id,value] of Object.entries(labels))$(id).innerHTML=value;
if(ru)$('login').placeholder='логин';
let prs=[],user='',person={},sheet=0,page=1,total=0,controller,snapshot=true,ordered=[],opened=false,turn=0;
const small=matchMedia('(max-width:540px)'),still=matchMedia('(prefers-reduced-motion:reduce)');
const root=new URL(location.href).searchParams;
const pins=(root.get('pin')||'').split(',').map(s=>s.trim()).filter(Boolean);
const filename=()=>user+'-passport-'+(sheet+1)+'.svg';
const url=()=>{const u=new URL(location.href);u.searchParams.set('user',user);u.searchParams.set('sheet',sheet+1);return u.href};
const light=state=>{$('gate').dataset.state=state};
const status=(text,state)=>{say(text);if(state)light(state)};
const shown=()=>ordered.slice(PER*sheet,PER*sheet+PER);
const art=(stack=small.matches)=>book(user,prs,shown(),{ru,stack,total,person,sheet});

// The passport on the glass. `base` is the open spread. A leaf is a cover or a page in mid-turn.
const layer=(name,html)=>{const el=document.createElement('div');el.className=name;el.innerHTML=html;return el};
const spin=deg=>small.matches?'rotateX('+-deg+'deg)':'rotateY('+deg+'deg)';
const closedShift=()=>small.matches?'translateY(-25%)':'translateX(-25%)';
const slow=(el,frames,duration,easing='cubic-bezier(.45,.05,.25,1)')=>el.animate(frames,{duration,easing,fill:'forwards'}).finished;
const paint=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
const pages=()=>Math.max(1,Math.ceil(prs.length/PER));
function pager(){
 sheet=Math.max(0,Math.min(pages()-1,sheet));
 $('prev').disabled=!prs.length||!sheet;$('next').disabled=!prs.length||sheet===pages()-1;$('pager').hidden=!prs.length;
 $('counter').textContent=tr('Stamps','Штампы')+' '+(sheet+1)+' / '+pages();
 for(const id of ['share','save','embed'])$(id).disabled=!prs.length
}
const spread=()=>{const el=layer('base',art());el.append(layer('holo','<i></i>'));return el};
const rest=()=>{const el=layer('front',cover(user,small.matches));return el};
function settle(){turn++;$('book').getAnimations().forEach(a=>a.cancel());$('book').replaceChildren(prs.length?spread():rest());$('book').style.transform=prs.length?'':closedShift();opened=!!prs.length}
async function show(kind){
 const me=++turn,stage=$('book');pager();
 if(still.matches||!prs.length&&!opened||!kind){settle();return}
 const mine=()=>me===turn;
 if(kind==='close'){
   const base=stage.querySelector('.base'),leaf=layer('leaf','');
   if(!base){opened=false;return}
  const back=base.cloneNode(true);back.className='b';leaf.append(rest(),back);base.classList.add('a');
  stage.replaceChildren(base,leaf);leaf.style.transform=spin(-180);opened=false;await paint();
  await Promise.all([slow(leaf,[{transform:spin(-180)},{transform:spin(0)}],620),slow(stage,[{transform:'none'},{transform:closedShift()}],620)]).catch(()=>{});
  if(mine()){stage.getAnimations().forEach(a=>a.cancel());$('book').replaceChildren(rest());stage.style.transform=closedShift()}
  return
 }
 const base=spread(),leaf=layer('leaf',''),marks=base.querySelector('#stamps');
 const landing=kind!=='prev';if(landing)marks.style.opacity=0;
 const half=(node,side)=>{const c=node.cloneNode(true);c.className=side;return c};
 let from=0,to=-180;
 if(kind==='open'){leaf.append(rest(),half(base,'b'));base.classList.add('a')}
 else{
  const old=stage.querySelector('.base');if(!old||old.classList.contains('a')){settle();return}
  old.querySelectorAll('.drop').forEach(el=>el.remove());old.querySelector('#stamps').style.opacity='';
  if(kind==='next')leaf.append(half(old,'a'),half(base,'b'));
  else{leaf.append(half(base,'a'),half(old,'b'));[from,to]=[to,from];
   const under=half(old,'a');base.classList.add('b');base.style.transform='none';stage.replaceChildren(under,base,leaf)}
 }
 if(kind!=='prev')stage.replaceChildren(base,leaf);
 leaf.style.transform=spin(from);await paint();if(!mine())return;
 const time=kind==='open'?1050:760;
 const moves=[slow(leaf,[{transform:spin(from)},{transform:spin(to)}],time)];
 if(kind==='open')moves.push(slow(stage,[{transform:closedShift()},{transform:'none'}],time));
 await Promise.all(moves).catch(()=>{});if(!mine())return;
 stage.style.transform='';stage.getAnimations().forEach(a=>a.cancel());
 base.className='base';base.style.transform='';stage.replaceChildren(base);opened=true;
 if(!landing)return;
 // Stamps land one by one above the page and are then swapped for the printed ones.
 const drops=place(shown()).map(s=>{
  const el=document.createElementNS('http://www.w3.org/2000/svg','svg');el.setAttribute('viewBox','-135 -105 270 210');el.setAttribute('class','drop');el.innerHTML=stamp(s);
  el.style.left=(small.matches?(20+s.x)/636:(620+s.x)/1240)*100+'%';el.style.top=(small.matches?(756+s.y)/1512:(24+s.y)/780)*100+'%';el.style.opacity=0;return el});
 base.append(...drops);await paint();
 await Promise.all(drops.map((el,i)=>el.animate([{opacity:0,transform:'translate(-50%,-50%) scale(1.7)'},{opacity:1,transform:'translate(-50%,-50%) scale(.96)',offset:.7},{opacity:1,transform:'translate(-50%,-50%) scale(1)'}],{duration:330,delay:i*95,easing:'cubic-bezier(.5,0,.9,.5)',fill:'forwards'}).finished)).catch(()=>{});
 if(!mine())return;
 marks.style.opacity='';await paint();drops.forEach(el=>el.remove())
}
small.addEventListener('change',settle);
if(matchMedia('(hover:hover)').matches&&!still.matches)$('glass').addEventListener('pointermove',e=>{
 const r=$('glass').getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
 $('book').style.setProperty('--mx',(x*2+y).toFixed(3));
 if(opened)$('book').style.transform='rotateX('+(-y*3.2).toFixed(2)+'deg) rotateY('+(x*3.6).toFixed(2)+'deg)'
});
$('glass').addEventListener('pointerleave',()=>{if(opened)$('book').style.transform=''});

function render(){
 ordered=stampOrder(prs,pins);
 $('results').hidden=!prs.length;
 $('count').textContent=(snapshot?tr('Public snapshot · 30 Dec 2026','Снимок · 30 дек 2026'):tr('GitHub search','Поиск GitHub'))+' · '+prs.length+' / '+total+tr(' loaded',' загружено');
 $('more').hidden=snapshot||page>=10||page*100>=total;
 $('list').replaceChildren(...prs.map(p=>{
   const line=document.createElement('div');line.className='pr';
   const day=p.day.split('-').reverse();
   line.innerHTML='<time datetime="'+p.day+'" aria-label="'+day.join('.')+'">'+day.map(x=>'<b>'+x+'</b>').join('')+'</time><a target="_blank" rel="noopener" href="'+link(p)+'"><strong>'+esc(p.repo)+' #'+p.n+' ↗</strong><span>'+esc(p.title)+'</span></a><div class="tags"></div>';
   const panel=line.lastElementChild;
   function fill(){
     panel.replaceChildren();
     for(const tag of p.tags){
       const a=document.createElement('a');a.textContent=tag+(/(?:alpha|beta|rc)/i.test(tag)||p.preview?.includes(tag)?tr(' · preview',' · предварительный'):'')+' ↗';
       a.href='https://github.com/'+p.repo+'/releases/tag/'+encodeURIComponent(tag);a.target='_blank';a.rel='noopener';panel.append(a)
     }
     if(!p.tags.length){
       const btn=document.createElement('button');btn.textContent=p.checked?tr('Not found · retry','Не найдено · ещё'):tr('Find release','Найти релиз');
       btn.onclick=async()=>{
         const signal=controller.signal;btn.disabled=true;btn.textContent=tr('Checking…','Проверяю…');light('busy');
         try{
           const {found,partial,published}=await firstRelease(p,api,signal);if(signal.aborted)return;
           p.tags=found.map(x=>x.name);p.preview=found.filter(x=>x.pre).map(x=>x.name);p.checked=true;fill();
           const day=found.at(-1)?.day;
           answer(found.length?partial?tr('In '+p.tags.at(-1)+' ('+day+'). An earlier release may have it too.','Есть в '+p.tags.at(-1)+' ('+day+'). Возможно, вышло и раньше.')
             :tr('First shipped in '+p.tags.join(', then ')+' ('+day+').','Впервые вышло в '+p.tags.join(', затем ')+' ('+day+').')
             :!published?tr('This project publishes no GitHub releases.','Проект не публикует релизы на GitHub.')
             :partial?tr('Not found in the releases checked.','В проверенных релизах не найдено.')
             :tr('Not released yet, or released from a different commit.','Ещё не выпущено или выпущено другим коммитом.'),'ok')
         }catch(err){if(!signal.aborted){fill();answer(githubError(err,tr),'error')}}
       };
       panel.append(btn)
     }
   }
   // The status line may be off screen by now, so the answer also stays in the row.
   function answer(text,state){status(text,state);line.querySelector('.answer')?.remove();const el=document.createElement('p');el.className='answer';el.textContent=text;line.append(el)}
   fill();return line
 }))
}
function showSample(){
 prs=structuredClone(example);user=owner.login;person=owner;snapshot=true;page=1;total=prs.length;
 sheet=Math.max(0,(parseInt(root.get('sheet'),10)||1)-1);render()
}
async function search(more=false,initial=false){
 const name=more?user:$('login').value.trim().replace(/^@/,'');
 if(!validUser(name)){status(tr('Enter a valid GitHub username.','Введите логин GitHub.'),'error');if(!prs.length)show();return}
 controller?.abort();controller=new AbortController();const signal=controller.signal;
 const targetPage=more?page+1:1;
 $('more').disabled=true;status(tr('Searching public pull requests…','Ищу открытые данные о PR…'),'busy');
 let closing;
 if(!more){if(opened)closing=show('close');prs=[];render();pager();if(!opened&&!closing)settle()}
 try{
   const data=await api(query(name,targetPage),signal);if(signal.aborted)return;
   const added=normalize(data.items,name,example);
   if(!more){const who=holder(data.items,name);const face=added.length?await photo(who.id):'';if(signal.aborted)return;person={...who,photo:face};user=who.login}
   await closing;if(signal.aborted)return;
   prs=[...new Map([...prs,...added].map(p=>[link(p),p])).values()];
   page=targetPage;total=data.total_count;snapshot=false;
   if(!more)sheet=initial?(parseInt(root.get('sheet'),10)||1)-1:0;
   // A shared spread may include projects from later search pages.
   const wantedPages=Math.min(10,Math.ceil(total/100),Number(root.get('pages'))||1);
   if(initial)while(page<wantedPages){
     const extra=await api(query(name,page+1),signal);if(signal.aborted)return;
     prs=[...new Map([...prs,...normalize(extra.items,name,example)].map(p=>[link(p),p])).values()];
     page++;if(extra.incomplete_results){data.incomplete_results=true;break}
   }
   render();show(more?'':'open');params({user,sheet:sheet+1,pages:page>1?page:null});
   if(!prs.length)status(tr('No merged public PRs in other repositories found.','Принятых публичных PR в чужих проектах не найдено.'),'idle');
   else if(data.incomplete_results)status(tr('GitHub returned partial results. Search again for the full count.','GitHub ответил частично. Повторите поиск для точного числа.'),'error');
   else status(total.toLocaleString(ru?'ru-RU':'en-US')+tr(total===1?' merged PR outside own repositories.':' merged PRs outside own repositories.',' принятых PR в чужих проектах.'),'ok')
 }catch(err){
   await closing;if(signal.aborted)return;
   if(!more&&name.toLowerCase()===owner.login.toLowerCase()){showSample();show('open');params({user:null,sheet:null})}
   else{render();pager();settle()}
   status(githubError(err,tr)+(snapshot&&prs.length?tr(' Showing saved example.',' Показываем сохранённый пример.'):''),'error')
 }finally{if(!signal.aborted)$('more').disabled=false}
}
$('search').onsubmit=e=>{e.preventDefault();$('login').blur();search()};
$('more').onclick=()=>search(true);
for(const [id,delta] of [['prev',-1],['next',1]])$(id).onclick=()=>{sheet+=delta;show(id);params({sheet:sheet+1})};
$('save').onclick=()=>download(art(false),'image/svg+xml',filename());
$('share').onclick=()=>copy(url());
$('embed').onclick=()=>{$('snippet').value='[![Open Source Passport — '+user+'](./'+filename()+')]('+url()+')';$('guide').showModal()};
$('copy').onclick=()=>{copy($('snippet').value);$('guide').close()};
controller=new AbortController();
if(root.has('user')){$('login').value=root.get('user');search(false,true)}
else{showSample();status(tr('This is an example. Enter your GitHub username to see your own passport.','Это пример. Введите логин GitHub, чтобы увидеть свой паспорт.'),'idle');show('open')}
