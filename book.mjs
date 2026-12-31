// Draws the passport as one SVG string. The same function serves the page, the export and the GitHub Action,
// so everything here depends only on its arguments: the same data always gives the same file.
import {esc} from './ui.mjs';
import {faces,measure,MONO} from './fonts/embedded.mjs';
export const PER=6; // stamps on one spread
const W=596,H=732;
const hash=s=>{let h=2166136261;for(const c of s.toLowerCase())h=Math.imul(h^c.codePointAt(0),16777619);h^=h>>>13;h=Math.imul(h,1540483477);return (h^h>>>15)>>>0};
const random=seed=>()=>{seed=seed+0x6d2b79f5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296};
const r1=n=>Math.round(n*10)/10;
const range=(n,f)=>Array.from({length:n},(_,i)=>f(i));
const times=(n,f)=>range(n,f).join('');

export const leathers=[['#14505a','#0a2f37'],['#7a2233','#480f1c'],['#22386b','#101d3f'],['#24563f','#103022'],['#5a2a5e','#321236'],['#8a4a22','#4f2509']];
export const leather=user=>leathers[hash(user)%leathers.length];
const inks=['#1d3f9e','#b3262e','#0c6b4f','#6a2590','#a8430f','#0b6a86','#9c1f63','#33373f'];

const wave=(a,b,c)=>'M-20 0'+times(33,i=>{const x=i*20;return 'L'+x+' '+r1(a*Math.sin(x/b)+c*Math.sin(x/(b*.37)+1))});
const ring=(R,a,n,k=0)=>'M'+range(241,i=>{const t=i/240*Math.PI*2,r=R+a*Math.cos(n*t)+k*Math.cos(3*n*t);return r1(r*Math.cos(t))+' '+r1(r*Math.sin(t))}).join('L')+'Z';
const spin=(n,step,id)=>times(n,i=>'<use href="#'+id+'" transform="rotate('+r1(i*step)+')"/>');

// Ridge lines, back to front. Each one hides what is behind it, the way an engraver draws hills.
function hills(rnd){
 const f=range(7,i=>[.006+.008*i+rnd()*.004,rnd()*6.3,34/(1+i*.75)]);
 return times(24,k=>{
  const near=k/23,base=560+k*9.5;
  const pts=range(51,i=>{const x=i*12;let y=0;for(const [w,p,a] of f)y+=a*Math.sin(x*w+p+k*.13*(1+w*30));
   return x+' '+r1(base-(1-near*.75)*Math.max(-8,y+18+34*Math.exp(-(((x-190-rnd.shift)/120)**2))))});
  return '<path d="M'+pts.join('L')+'V'+(H+4)+'H0Z"/>'})
}
const fibres=rnd=>times(26,()=>{const x=20+rnd()*550,y=20+rnd()*690,a=rnd()*6.3,l=7+rnd()*9;
 return '<path stroke="'+['#c23b4e','#2f63b8','#2d8a63'][rnd()*3|0]+'" d="M'+r1(x)+' '+r1(y)+'q'+r1(l*Math.cos(a+.7))+' '+r1(l*Math.sin(a+.7))+' '+r1(l*2*Math.cos(a))+' '+r1(l*2*Math.sin(a))+'"/>'});

const motif=[
 '<path d="M21 14.5v-2L13.5 8V3.5a1.5 1.5 0 0 0-3 0V8L3 12.5v2l7.5-2.3V17l-2 1.5V20l3.5-1 3.5 1v-1.5l-2-1.5v-4.8z"/>',
 '<path fill-rule="evenodd" d="M12 1.5c3.8 2.7 5 6.2 5 9.7l3.4 3.6v4.4L16 17H8l-4.4 2.2v-4.4L7 11.2c0-3.500 1.200-7 5-9.700zM12 8a2.100 2.100 0 1 0 0 4.200A2.100 2.100 0 0 0 12 8zM9.800 18.200h4.400L12 22.500z"/>',
 '<circle cx="12" cy="12" r="6"/><ellipse cx="12" cy="12" rx="11.500" ry="3.200" transform="rotate(-24 12 12)" fill="none" stroke="currentColor" stroke-width="1.500"/>',
 '<path d="M3 14.500h18L18 20.500H6zM11 2.500h2v3.200l5 5v2.300H6v-2.300l5-5z"/>',
 '<path fill="none" stroke="currentColor" stroke-width="2.200" d="M6 7v10M6 8.500c0 5 5 5.500 9.500 5.500"/><circle cx="6" cy="5" r="2.900"/><circle cx="6" cy="19" r="2.900"/><circle cx="18" cy="14" r="2.900"/>',
 '<path fill-rule="evenodd" d="M7 2.500h10a3 3 0 0 1 3 3V16a3 3 0 0 1-3 3l2 2.500H5L7 19a3 3 0 0 1-3-3V5.500a3 3 0 0 1 3-3zM6.500 6v5h11V6zM8 14a1.400 1.400 0 1 0 0 2.800A1.400 1.400 0 0 0 8 14zm8 0a1.400 1.400 0 1 0 0 2.800 1.400 1.400 0 0 0 0-2.800z"/>',
 '<circle cx="12" cy="12" r="9.500" fill="none" stroke="currentColor" stroke-width="1.700"/><path d="M16.500 7.500l-2.700 6.300-6.300 2.700 2.700-6.300z"/>',
 '<path d="M12 2l2.900 6.500 7.100.7-5.300 4.700 1.500 7L12 17.300 5.800 20.900l1.500-7L2 9.200l7.100-.7z"/>'
].map(s=>s.replace(/(\.\d)00/g,'$1'));
const scallop='M'+range(145,i=>{const t=i/144*Math.PI*2,r=88+3.4*Math.cos(28*t);return r1(r*Math.cos(t))+' '+r1(r*Math.sin(t))}).join('L')+'Z';
// outline, room for the name, and the baselines: icon, owner, name, date, number
const shapes=[
 {d:'M-86 0a86 86 0 1 0 172 0a86 86 0 1 0-172 0Z',k:.9,w:138,y:[-62,-24,12,36,58],bar:1},
 {d:'M-104-70H104Q116-70 116-58V58Q116 70 104 70H-104Q-116 70-116 58V-58Q-116-70-104-70Z',k:.93,w:200,y:[-60,-22,13,36,56]},
 {d:'M-120 0a120 78 0 1 0 240 0a120 78 0 1 0-240 0Z',k:.92,w:186,y:[-63,-25,11,34,54]},
 {d:'M-80-74H80L124 0 80 74H-80L-124 0Z',k:.91,w:192,y:[-61,-24,12,35,55],bar:1},
 {d:'M-74-78H74L112-40V40L74 78H-74L-112 40V-40Z',k:.92,w:188,y:[-64,-25,12,36,58]},
 {d:'M-98-72H98A18 18 0 0 0 118-52V52A18 18 0 0 0 98 72H-98A18 18 0 0 0-118 52V-52A18 18 0 0 0-98-72Z',k:.92,w:194,y:[-61,-23,12,35,55],bar:1},
 {d:scallop,k:.87,w:134,y:[-61,-24,12,36,57]},
 {d:'M-106 70V-6C-106-52-58-82 0-82S106-52 106-6V70Z',k:.92,w:178,y:[-68,-28,10,34,55]}
];
const fit=(text,font,width,max)=>{const w=measure(text,font)||1;return Math.min(max,width/w)};
// A long login goes on two lines, broken at a hyphen when there is one near the middle.
function login(user){
 const mid=user.length/2,dash=[...user].reduce((best,c,i)=>c==='-'&&Math.abs(i+1-mid)<Math.abs(best-mid)?i+1:best,0);
 const at=Math.abs(dash-mid)<6?dash:Math.ceil(mid);
 const lines=fit(user,'display',292,32)>=17?[user]:[user.slice(0,at),user.slice(at)];
 const size=Math.min(...lines.map(l=>fit(l,'display',292,lines.length>1?24:32)));
 return lines.map((l,i)=>'<text x="269" y="'+r1((lines.length>1?128:124+size*.45)+i*size*1.12)+'" font-family="OspDisplay,Verdana,sans-serif" font-size="'+r1(size)+'">'+esc(l)+'</text>').join('')
}
const cut=(s,n)=>s.length>n?s.slice(0,n-1)+'…':s;

// Shape, ink and motif come from the project name; neighbours on one page never repeat a shape or an ink.
export function place(stamps){
 const shape=new Set(),ink=new Set();
 const pick=(h,n,used)=>{let i=h%n;while(used.has(i))i=(i+3)%n;used.add(i);return i};
 return stamps.map((item,i)=>{
  const h=hash(item.repo),rnd=random(h^item.n);
  return {item,x:[163,432][i%2]+(rnd()-.5)*20,y:[168,378,590][i>>1]+(rnd()-.5)*22,turn:(rnd()-.5)*27,
   shape:pick(h,8,shape),ink:pick(h>>>8,8,ink),motif:(h>>>16)%8,rough:i%3}})
}
export function stamp({item,turn,shape,ink,motif:m,rough}){
 const s=shapes[shape],color=inks[ink],[owner,repo]=item.repo.split('/');
 const name=cut((repo??owner).toUpperCase(),24),size=fit(name,'stamp',s.w,s.bar?36:46),org=owner.toLowerCase()===repo?.toLowerCase()?'OPEN SOURCE':cut(owner.toUpperCase(),26);
 const text=(y,t,f,extra='')=>'<text y="'+r1(y)+'" font-size="'+r1(f)+'"'+extra+'>'+esc(t)+'</text>';
 const mid=s.y[2]-size*.35,bar=Math.min(s.w,measure(name,'stamp')*size+34);
 return '<g transform="rotate('+r1(turn)+')" filter="url(#ink'+rough+')" fill="'+color+'" color="'+color+'" text-anchor="middle" font-family="OspStamp,Impact,sans-serif" font-weight="700">'+
  '<g fill="none" stroke="'+color+'"><path d="'+s.d+'" stroke-width="4.500"/><path d="'+s.d+'" transform="scale('+s.k+')" stroke-width="1.500"/></g>'.replace(/(\.\d)00/g,'$1')+
  '<g transform="translate(-12 '+s.y[0]+')">'+motif[m]+'</g>'+
  text(s.y[1],org,fit(org,'stamp',s.w*.8,16),' letter-spacing=".6"')+
  (s.bar?'<path d="M'+r1(-bar/2)+' '+r1(mid-size*.35-6)+'h'+r1(bar)+'v'+r1(size*.7+12)+'h'+r1(-bar)+'z"/>':'')+
  text(s.y[2]+0,name,s.bar?size*.94:size,s.bar?' fill="#fbf7ec"':'')+
  text(s.y[3]+(s.bar?2:0),item.day.split('-').reverse().join('.'),20,' letter-spacing="1"')+
  text(s.y[4],'MERGED #'+item.n,16,' letter-spacing=".8"')+'</g>'
}

// Machine-readable zone in the layout of a real passport: two lines of 44 with 7-3-1 check digits.
export const digit=s=>[...s].reduce((sum,c,i)=>sum+(c==='<'?0:/\d/.test(c)?+c:c.charCodeAt()-55)*[7,3,1][i%3],0)%10;
export function mrz(user,id,day,total,projects){
 const pad=(v,n)=>String(v).slice(0,n).padEnd(n,'<'),num=pad(id||'',9),date=day.replaceAll('-','').slice(2),prs=String(Math.min(total,999999)).padStart(6,'0'),rest=pad(projects,14);
 const a=num+digit(num),b=date+digit(date),c=prs+digit(prs)+rest+digit(rest);
 return [pad('P<OSP'+user.toUpperCase().replaceAll('-','<'),44),a+'OSP'+b+'<'+c+digit(a+b+c)]
}
export const count=(total,projects,ru)=>ru?'Принято PR — '+total.toLocaleString('ru-RU')+' · Проектов — '+projects
 :total.toLocaleString('en-US')+' merged PR'+(total===1?'':'s')+' · '+projects+' project'+(String(projects)==='1'?'':'s');

const grain=(id,seed)=>'<filter id="'+id+'" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".62" numOctaves="3" seed="'+seed+'"/><feDiffuseLighting surfaceScale=".75" lighting-color="#fff" result="l"><feDistantLight azimuth="235" elevation="58"/></feDiffuseLighting><feComponentTransfer><feFuncR type="linear" slope="1.17"/><feFuncG type="linear" slope="1.17"/><feFuncB type="linear" slope="1.17"/></feComponentTransfer></filter>';
const hide='<filter id="hide" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".16" numOctaves="3" seed="2"/><feDiffuseLighting surfaceScale="2.4" lighting-color="#fff"><feDistantLight azimuth="235" elevation="52"/></feDiffuseLighting><feComposite in2="SourceGraphic" operator="in" result="t"/><feBlend in="SourceGraphic" in2="t" mode="multiply"/></filter>';
const inkFilter=i=>'<filter id="ink'+i+'" x="-.06" y="-.08" width="1.12" height="1.16" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".09" numOctaves="2" seed="'+(i+3)+'" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2.2" xChannelSelector="R" yChannelSelector="G" result="d"/><feTurbulence type="fractalNoise" baseFrequency=".018 .03" numOctaves="4" seed="'+(i*7+11)+'"/><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 6 -1.3"/><feComponentTransfer result="p"><feFuncA type="table" tableValues=".5 1"/></feComponentTransfer><feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="2" seed="'+(i+20)+'"/><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 6 -1.35"/><feComponentTransfer result="s"><feFuncA type="table" tableValues=".25 1"/></feComponentTransfer><feComposite in="d" in2="p" operator="in"/><feComposite in2="s" operator="in"/></filter>';

const silhouette='<rect width="208" height="262" fill="#d5dcd7"/><path fill="#8fa09b" d="M104 52c31 0 48 24 48 55 0 24-10 45-25 56v18c0 8 6 12 16 16 32 12 50 26 57 65H8c7-39 25-53 57-65 10-4 16-8 16-16v-18c-15-11-25-32-25-56 0-31 17-55 48-55z"/>';

// `total` is GitHub's own count. Projects are only known for loaded PRs, hence the plus sign.
// `person` is {id, photo}, with the photo as a data URI: an image in a README cannot load other files.
export function book(user,prs,stamps,{ru=false,stack=false,total=prs.length,person={},sheet=0,bare=false}={}){
 const projects=new Map();for(const p of prs)projects.set(p.repo,(projects.get(p.repo)||0)+1);
 const known=projects.size+(total>prs.length?'+':'');
 const top=[...projects].sort((a,b)=>b[1]-a[1]).slice(0,5);
 const day=prs.reduce((d,p)=>p.day>d?p.day:d,''),h=hash(user),rnd=random(h);rnd.shift=rnd()*220;
 const [c1,c2]=leather(user),tone=h%3;
 const print=[['#0f7f86','#b8506a','#c08a2b','#2c6aa8'],['#3b6fb0','#2f8f77','#c46a4a','#8a4f9c'],['#8a4f9c','#2b86a0','#4f9360','#c2604f']][tone];
 const [line1,line2]=mrz(user,person.id,day,total,projects.size);
 const t=(en,rus)=>ru?rus:en,no=person.id?String(person.id):'';
 const vw=stack?636:1240,vh=stack?1512:780,ink='#1b2b33';
 const label=(x,y,s,a='')=>'<text x="'+x+'" y="'+y+'" font-size="15" fill="#4d6468"'+a+'>'+s+'</text>';
 const face=person.photo?'<image href="'+esc(person.photo)+'" width="208" height="262" preserveAspectRatio="xMidYMid slice"/>':silhouette;
 // On a phone the spine is horizontal, so each page is shaded towards its lower or upper edge instead.
 const fold=(id,first)=>{const v=stack?(first?'x1="0" y1="0" x2="0" y2="1"':'x1="0" y1="1" x2="0" y2="0"'):(first?'':'x1="1" x2="0"');
  return '<linearGradient id="'+id+'" '+v+'><stop stop-color="#3a2a14" stop-opacity=".14"/><stop offset=".03" stop-color="#3a2a14" stop-opacity="0"/><stop offset="'+(stack?.86:.7)+'" stop-color="#fff" stop-opacity="0"/><stop offset="'+(stack?.93:.89)+'" stop-color="#fff" stop-opacity=".26"/><stop offset="'+(stack?.965:.945)+'" stop-color="#4a3418" stop-opacity=".07"/><stop offset="'+(stack?.985:.975)+'" stop-color="#3a2710" stop-opacity=".2"/><stop offset="1" stop-color="#2b1c0a" stop-opacity="'+(first?.5:.38)+'"/></linearGradient>'};
 const outline=first=>stack
  ?(first?'M0 732V20Q0 0 20 0H576Q596 0 596 20V732Z':'M0 0V712Q0 732 20 732H576Q596 732 596 712V0Z')
  :(first?'M596 0H20Q0 0 0 20V712Q0 732 20 732H596Z':'M0 0H576Q596 0 596 20V712Q596 732 576 732H0Z');
 // Turned pages pile up on the first side.
 const pile=first=>{const n=first?Math.min(6,2+sheet):Math.max(3,7-sheet);
  return times(n,i=>{const o=(n-i)*1.5;return '<path d="'+outline(first)+'" transform="translate('+(stack?0:first?-o:o)+' '+(stack?(first?-o:o):o*.55)+')" fill="'+(i%2?'#e9e1cd':'#d8ceb6')+'" stroke="#a89a7b" stroke-width=".4"/>'})};
 const paper=(first)=>pile(first)+'<path d="'+outline(first)+'" fill="url(#paper)"/><g fill="none" stroke-width=".9" opacity=".5">'+fibres(rnd)+'</g>';
 const finish=(first)=>'<g clip-path="url(#'+(first?'c1':'c2')+')" style="mix-blend-mode:multiply" opacity=".75"><rect width="596" height="732" filter="url(#'+(first?'g1':'g2')+')"/></g><path d="'+outline(first)+'" fill="url(#'+(first?'f1':'f2')+')"/>';
 const holes=(s,x,y)=>'<text x="'+x+'" y="'+y+'" text-anchor="end" font-size="21" letter-spacing="2" fill="none" stroke="#6b5a3a" stroke-width="2.6" stroke-linecap="round" stroke-dasharray=".1 3.6">'+s+'</text>';
 const micro='OPENSOURCEPASSPORT'.repeat(9);
 const identity='<g transform="translate('+(stack?'20 24':'24 24')+')">'+paper(true)+
  '<g clip-path="url(#c1)"><rect width="596" height="732" fill="url(#w1)" opacity=".5"/><rect width="596" height="732" fill="url(#w2)" opacity=".42"/>'+
  '<g transform="translate(330 420)" fill="none" stroke="url(#print)" stroke-width=".7" opacity=".55">'+spin(14,360/14/9,'r1')+spin(10,360/10/12,'r2')+spin(8,360/8/7,'r3')+'</g>'+
  '<path d="M0 614H596V732H0Z" fill="#fdfaf1" opacity=".82"/></g>'+
  '<text x="34" y="51" font-family="OspDisplay,Verdana,sans-serif" font-size="18.5" fill="'+c1+'">'+t('Open Source Passport','Open Source Passport')+'</text>'+holes(no,562,51)+
  '<text x="34" y="66" font-size="4.6" textLength="528" fill="'+c1+'" opacity=".8">'+micro+'</text>'+
  '<g transform="translate(34 84)"><g clip-path="url(#cp)"><g id="face">'+face+'</g><rect width="208" height="262" fill="url(#w1)" opacity=".28"/><rect width="208" height="262" fill="url(#gloss)"/></g><rect width="208" height="262" rx="10" fill="none" stroke="#fff" stroke-width="2.5" opacity=".85"/><rect x="-1" y="-1" width="210" height="264" rx="11" fill="none" stroke="#5d5136" stroke-opacity=".45"/></g>'+
  '<g fill="'+ink+'" font-family="OspData,Menlo,monospace">'+
  label(270,102,t('Username','Логин'))+login(user)+
  label(270,190,t('Merged PRs','Принято PR'))+'<text x="268" y="230" font-family="OspDisplay,Verdana,sans-serif" font-size="'+r1(fit(total.toLocaleString('en-US'),'display',150,34))+'">'+total.toLocaleString(ru?'ru-RU':'en-US')+'</text>'+
  label(440,190,t('Projects','Проекты'))+'<text x="438" y="230" font-family="OspDisplay,Verdana,sans-serif" font-size="34">'+known+'</text>'+
  label(270,284,t('Latest merge','Последний PR'))+'<text x="270" y="310" font-size="21">'+(day?day.split('-').reverse().join('.'):'')+'</text>'+
  (top.length?label(34,400,total>prs.length?t('Most stamps, latest '+prs.length+' PRs','Чаще всего в последних '+prs.length+' PR'):t('Most stamps','Больше всего штампов'))+top.map(([repo,n],i)=>{const y=428+i*30,s=cut(repo.split('/')[1],25);
   return '<text x="34" y="'+y+'" font-size="18">'+esc(s)+'</text><path d="M'+r1(42+s.length*18*MONO)+' '+(y-3)+'H'+r1(382-String(n).length*18*MONO)+'" stroke="'+ink+'" stroke-width="1.6" stroke-linecap="round" stroke-dasharray=".1 5.4" opacity=".7"/><text x="390" y="'+y+'" font-size="18" text-anchor="end">'+n+'</text>'}).join(''):'')+
  '<g font-size="20" xml:space="preserve"><text x="34" y="660" textLength="528">'+esc(line1)+'</text><text x="34" y="696" textLength="528">'+esc(line2)+'</text></g></g>'+
  '<g transform="translate(474 252) scale(.42)" opacity=".62"><g clip-path="url(#cp)" filter="url(#ghost)">'+(person.photo?'<use href="#face"/>':silhouette)+'</g></g>'+
  '<g transform="translate(490 482)"><g clip-path="url(#ck)"><circle r="66" fill="url(#k1)"/><g fill="none" stroke="#fff" stroke-width=".8" opacity=".75">'+spin(9,360/9/12,'r4')+'</g><circle r="36" fill="#fff" opacity=".42"/><g transform="scale(3.500) translate(-12 -12)" fill="url(#k2)" color="#fff" stroke-linecap="round">'.replace('3.500','3.5')+
   '<path fill="none" stroke="url(#k2)" stroke-width="2.4" d="M7 7v10M7 8.5c0 5 5 5.500 9.500 5.500"/>'.replaceAll('.500','.5')+'<circle cx="7" cy="5" r="2.900"/><circle cx="7" cy="19" r="2.900"/><circle cx="18" cy="14" r="2.900"/>'.replaceAll('.900','.9')+'</g></g><circle r="66" fill="none" stroke="#fff" stroke-width="1.500" opacity=".9"/><circle r="67.500" fill="none" stroke="#7a6a9a" stroke-width=".5"/></g>'.replaceAll('.500','.5')+
  finish(true)+'</g>';
 const spots=place(stamps);
 const visas='<g transform="translate('+(stack?'20 756':'620 24')+')">'+paper(false)+
  '<g clip-path="url(#c2)"><rect width="596" height="732" fill="url(#w2)" opacity=".42"/>'+
  '<g transform="translate(298 330)" fill="none" stroke="url(#print)" stroke-width=".7" opacity=".5">'+spin(14,360/14/9,'r1')+spin(10,360/10/12,'r2')+spin(8,360/8/7,'r3')+'</g>'+
  '<g fill="#f6f1e3" stroke="url(#print2)" stroke-width=".95" stroke-opacity=".72">'+hills(rnd)+'</g></g>'+
  '<text x="34" y="51" font-family="OspDisplay,Verdana,sans-serif" font-size="'+(ru?16:18.5)+'" fill="'+c1+'">'+(ru?'':'Stamps')+'</text>'+(ru?'<text x="34" y="51" font-size="19" fill="'+c1+'">Штампы</text>':'')+holes(no,stack?562:556,51)+
  '<text x="34" y="66" font-size="4.6" textLength="528" fill="'+c1+'" opacity=".8">'+micro+'</text>'+
  '<text x="562" y="712" font-size="15" text-anchor="end" fill="#4d6468">'+(sheet+1)+'</text>'+
  (bare?'':'<g id="stamps" style="mix-blend-mode:multiply">'+spots.map(s=>'<g transform="translate('+r1(s.x)+' '+r1(s.y)+')">'+stamp(s)+'</g>').join('')+'</g>')+
  finish(false)+'</g>';
 const stitch=stack?'M44 756H592':'M620 48V732';
 return '<svg xmlns="http://www.w3.org/2000/svg" width="'+vw+'" height="'+vh+'" viewBox="0 0 '+vw+' '+vh+'" role="img" aria-label="'+esc(user)+' · '+count(total,known,ru)+'" font-family="OspData,Menlo,monospace">'+
 '<style>'+faces+'</style><defs>'+
 '<linearGradient id="paper" x2=".3" y2="1"><stop stop-color="#fbf7ec"/><stop offset=".6" stop-color="#f7f2e4"/><stop offset="1" stop-color="#f1ead8"/></linearGradient>'+
 '<linearGradient id="print" gradientUnits="userSpaceOnUse" x1="-300" y1="-300" x2="300" y2="300">'+print.map((c,i)=>'<stop offset="'+r1(i/3)+'" stop-color="'+c+'"/>').join('')+'</linearGradient>'+
 '<linearGradient id="print2" gradientUnits="userSpaceOnUse" x1="0" y1="520" x2="596" y2="732">'+print.map((c,i)=>'<stop offset="'+r1(i/3)+'" stop-color="'+c+'"/>').join('')+'</linearGradient>'+
 '<linearGradient id="wide" gradientUnits="userSpaceOnUse" x2="596">'+print.toReversed().map((c,i)=>'<stop offset="'+r1(i/3)+'" stop-color="'+c+'"/>').join('')+'</linearGradient>'+
 '<pattern id="w1" width="596" height="7" patternUnits="userSpaceOnUse">'+times(5,i=>'<path d="'+wave(9,47,4)+'" transform="translate(0 '+(i*7-14)+')" fill="none" stroke="url(#wide)" stroke-width=".6"/>')+'</pattern>'+
 '<pattern id="w2" width="596" height="8" patternUnits="userSpaceOnUse">'+times(7,i=>'<path d="'+wave(-14,71,3)+'" transform="translate(0 '+(i*8-24)+')" fill="none" stroke="url(#wide)" stroke-width=".6"/>')+'</pattern>'+
 '<path id="r1" d="'+ring(170,46,9,8)+'"/><path id="r2" d="'+ring(108,22,12,5)+'"/><path id="r3" d="'+ring(52,24,7,4)+'"/><path id="r4" d="'+ring(40,24,12)+'"/>'+
 '<clipPath id="c1"><path d="'+outline(true)+'"/></clipPath><clipPath id="c2"><path d="'+outline(false)+'"/></clipPath><clipPath id="cp"><rect width="208" height="262" rx="10"/></clipPath><clipPath id="ck"><circle r="66"/></clipPath>'+
 fold('f1',true)+fold('f2',false)+
 '<linearGradient id="gloss" x2="1" y2="1"><stop stop-color="#fff" stop-opacity=".3"/><stop offset=".35" stop-color="#fff" stop-opacity="0"/><stop offset=".62" stop-color="#bff1ff" stop-opacity=".14"/><stop offset=".72" stop-color="#ffd0ec" stop-opacity=".16"/><stop offset=".85" stop-color="#fff" stop-opacity="0"/></linearGradient>'+
 '<linearGradient id="k1" x1="0" y1="0" x2="1" y2="1">'+['#8fd6ee','#b9b1f3','#f3a9d6','#ffd49a','#a9ecc4','#8bcff5','#c7b0f5','#ffb7c9'].map((c,i)=>'<stop offset="'+r1(i/7)+'" stop-color="'+c+'"/>').join('')+'</linearGradient>'+
 '<linearGradient id="k2" gradientUnits="userSpaceOnUse" x1="22" y1="2" x2="4" y2="22">'+['#fff7d6','#5a8fe0','#d45fb0','#ff9a5a','#3fae8c'].map((c,i)=>'<stop offset="'+i/4+'" stop-color="'+c+'"/>').join('')+'</linearGradient>'+
 '<linearGradient id="skin" x2="1" y2="1"><stop stop-color="'+c1+'"/><stop offset="1" stop-color="'+c2+'"/></linearGradient>'+
 grain('g1',4)+grain('g2',9)+times(3,inkFilter)+
 '<filter id="ghost" color-interpolation-filters="sRGB"><feColorMatrix values="0 0 0 0 .16 0 0 0 0 .3 0 0 0 0 .38 -.35 -.6 -.15 0 1.02"/></filter>'+
 hide+
 '<filter id="soft" x="-.05" y="-.05" width="1.1" height="1.12"><feGaussianBlur stdDeviation="7"/></filter></defs>'+
 '<rect x="'+(stack?12:16)+'" y="20" width="'+(vw-(stack?24:32))+'" height="'+(vh-32)+'" rx="26" fill="#04141a" opacity=".42" filter="url(#soft)"/>'+
 '<rect x="'+(stack?7:9)+'" y="10" width="'+(vw-(stack?14:18))+'" height="'+(vh-20)+'" rx="27" fill="url(#skin)" filter="url(#hide)"/><rect x="'+(stack?8:10)+'" y="11" width="'+(vw-(stack?16:20))+'" height="'+(vh-22)+'" rx="26" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="1.2"/>'+
 identity+visas+
 '<path d="'+stitch+'" fill="none" stroke="#2b1c0a" stroke-opacity=".5" stroke-width="3.2" stroke-dasharray="24 13" transform="translate(1 1)"/><path d="'+stitch+'" fill="none" stroke="#efe6cf" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="22 15"/></svg>'
}

// The closed passport, drawn over the second half of the spread so that it lines up when it opens.
export function cover(user='',stack=false){
 const [c1,c2]=leather(user),x=stack?0:620,y=stack?756:0,w=stack?636:620,h=stack?756:780;
 const d=stack?'M7 0H629V719Q629 746 602 746H34Q7 746 7 719Z':'M0 10H584Q611 10 611 37V743Q611 770 584 770H0Z';
 const gold=(size,yy,s,font='OspDisplay,Unbounded,Verdana,sans-serif')=>'<text x="'+(w/2-4)+'" y="'+yy+'" font-size="'+size+'" font-family="'+font+'">'+s+'</text>';
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+x+' '+y+' '+w+' '+h+'" aria-hidden="true"><defs><linearGradient id="cskin" x2="1" y2="1"><stop stop-color="'+c1+'"/><stop offset="1" stop-color="'+c2+'"/></linearGradient>'+
 '<linearGradient id="foil" gradientUnits="userSpaceOnUse" x1="60" y1="90" x2="540" y2="640"><stop stop-color="#f9e7b4"/><stop offset=".2" stop-color="#c99a45"/><stop offset=".38" stop-color="#fff3cf"/><stop offset=".55" stop-color="#b98634"/><stop offset=".74" stop-color="#f6dc9b"/><stop offset="1" stop-color="#a8762b"/></linearGradient>'+
 '<linearGradient id="sheen" x2="1" y2=".7"><stop offset=".1" stop-color="#fff" stop-opacity="0"/><stop offset=".32" stop-color="#fff" stop-opacity=".2"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></linearGradient>'+
 '<linearGradient id="hinge"'+(stack?' x2="0" y2="1"':'')+'><stop stop-color="#000" stop-opacity=".4"/><stop offset=".035" stop-color="#fff" stop-opacity=".12"/><stop offset=".07" stop-color="#000" stop-opacity=".26"/><stop offset=".1" stop-color="#000" stop-opacity="0"/></linearGradient>'+hide.replace('"hide"','"chide"')+
 '<path id="ray" d="'+ring(150,9,24)+'"/></defs><g transform="translate('+x+' '+y+')"><path d="'+d+'" fill="url(#cskin)" filter="url(#chide)"/><path d="'+d+'" fill="url(#hinge)"/>'+
 '<g fill="url(#foil)" text-anchor="middle">'+gold(40,136,'Open Source')+
 '<g transform="translate('+(w/2-4)+' 366)"><g fill="none" stroke="url(#foil)" stroke-width="1.6">'+times(3,i=>'<use href="#ray" transform="rotate('+i*5+') scale('+(1-i*.06)+')"/>')+'<circle r="112" stroke-width="3"/><circle r="104"/></g>'+
 times(24,i=>'<path d="M0-98l2.4 12h-4.8z" transform="rotate('+i*15+')"/>')+
 '<g transform="scale(6.2) translate(-12 -12)"><path fill="none" stroke="url(#foil)" stroke-width="2.2" d="M7 7v10M7 8.5c0 5 5 5.5 9.5 5.5"/><circle cx="7" cy="5" r="2.9"/><circle cx="7" cy="19" r="2.9"/><circle cx="18" cy="14" r="2.9"/></g></g>'+
 gold(46,612,'Passport')+
 '<g transform="translate('+(w/2-4)+' 672)" fill="none" stroke="url(#foil)" stroke-width="3.4"><rect x="-27" y="-17" width="54" height="34" rx="5"/><circle r="9"/><path d="M-27 0h18M9 0h18"/></g></g><path d="'+d+'" fill="url(#sheen)"/><path d="'+d+'" fill="none" stroke="#fff" stroke-opacity=".25"/></g></svg>'
}
