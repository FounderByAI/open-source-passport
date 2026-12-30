import {esc} from './ui.mjs';
const ink=['#194725','#ad351f','#653077','#165984'];
function seal(item,i,x,y){
 const color=ink[i],t=item.repo.split('/')[1].toUpperCase(),date=item.day.replaceAll('-',' · ');
 const mark=i%2===0?'★':'✈';
 const border=['<circle r="82"/>','<path d="M-102-56H102Q102-40 118-40V40Q102 40 102 56H-102Q-102 40-118 40V-40Q-102-40-102-56Z"/>','<path d="M0-82 119 0 0 82-119 0Z"/>','<ellipse rx="109" ry="78"/>'][i];
 const len=Math.min(i===0?135:176,t.length*16);
 return '<g transform="translate('+x+' '+y+') rotate('+[-9,-12,-4,7][i]+')" fill="'+color+'" text-anchor="middle" font-family="Georgia,serif" font-weight="bold">'+
 '<g fill="none" stroke="'+color+'" stroke-width="3">'+border+'<g transform="scale(.935)" stroke-dasharray="4 1" stroke-width="1.25">'+border+'</g></g>'+
 '<text y="'+(i===2?5:-20)+'" font-size="24" textLength="'+len+'" lengthAdjust="spacingAndGlyphs">'+esc(t)+'</text>'+
 '<text y="'+(i===2?-24:13)+'" font-size="24">'+mark+'</text>'+
 '<text y="'+(i===2?25:38)+'" font-size="'+(i===2?12:14)+'" font-family="monospace">'+date+'</text>'+
 '<text y="'+(i===2?44:54)+'" font-size="12">#'+item.n+'</text></g>'
}
const grid=Array.from({length:13},(_,i)=>'<path d="M0 '+i*5+' Q170 '+(65+i*6)+' 260 '+i*4+' T540 '+(40+i*3)+'"/>').join('');
const emblem=Array.from({length:20},(_,i)=>'<ellipse rx="46" ry="30" transform="rotate('+i*9+')"/>').join('');
export function book(user,prs,stamps,ru=false,stack=false){
 const count=new Set(prs.map(p=>p.repo)).size;
 const left=user.toUpperCase().padEnd(28,'<');
 const id='PR<<'+prs.length+'<<PROJ<<'+count;
 return `<svg xmlns="http://www.w3.org/2000/svg" width="${stack?560:1120}" height="${stack?760:380}" viewBox="0 0 ${stack?560:1120} ${stack?760:380}" role="img" aria-label="${esc(user)} · ${prs.length} PR · ${count}">
 <defs>
 <linearGradient id="spine"><stop stop-color="#dfc99e"/><stop offset=".045" stop-color="#fff5da"/><stop offset=".78" stop-color="#fff7e2"/><stop offset=".98" stop-color="#e8d5b5"/><stop offset="1" stop-color="#c1aa84"/></linearGradient>
 <g id="sheet"><path d="M0 26Q0 3 28 3H472Q516 3 555 17V370Q496 356 471 356H24Q0 355 0 334Z" fill="url(#spine)" stroke="#bfa678" stroke-width="1.7"/>
 <g stroke="#829477" stroke-width=".75" opacity=".58" fill="none" transform="translate(9 9) scale(.978 .72)">${grid}</g>
 <g stroke="#829477" stroke-width=".65" opacity=".52" fill="none" transform="translate(8 343) scale(.98 -.68)">${grid}</g>
 <path d="M13 25Q13 15 26 15H452Q521 15 544 28V350Q510 342 452 342H25Q13 342 13 330Z" stroke="#958457" stroke-opacity=".6" stroke-dasharray="2 3" fill="none"/></g>
 </defs>
 <g transform="translate(5 0)"><use href="#sheet" y="9"/><use href="#sheet" y="5"/><use href="#sheet"/>
 <g transform="translate(276 89)" stroke="#59765f" fill="none" stroke-width=".85">${emblem}
 <g stroke="#143f35" stroke-width="2.1"><circle r="25" fill="#fff5d8"/><ellipse rx="12" ry="25"/><path d="M-25 0h50M-21-13q21 6 42 0M-21 13q21-6 42 0"/></g></g>
 <g text-anchor="middle" fill="#0c352c" font-family="Georgia,serif">
 <text x="275" y="190" font-size="${Math.min(57,810/user.length)}" font-weight="bold">${esc(user)}</text>
 <text x="275" y="236" font-size="24">${ru?'Принято PR — '+prs.length+' · Проектов — '+count:prs.length+' merged PR'+(prs.length===1?'':'s')+' · '+count+' project'+(count===1?'':'s')}</text>
 <g font-size="15" font-family="monospace" letter-spacing="3">
 <text x="275" y="288">${esc(('OSP<<'+left).slice(0,33))}</text><text x="275" y="311">${esc(id.padEnd(33,'<'))}</text></g></g></g>
 <g transform="translate(${stack?'0 380':'560 0'})"><g transform="translate(555 0) scale(-1 1)"><use href="#sheet" y="9"/><use href="#sheet" y="5"/><use href="#sheet"/></g>
 ${stamps.map((item,i)=>seal(item,i,[145,404,145,410][i],[98,96,270,267][i])).join('')}
 </g></svg>`
}
