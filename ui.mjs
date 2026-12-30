export const $=id=>document.getElementById(id);
export const ru= new URL(globalThis.location?.href ?? "https://example.org").searchParams.get('lang')==='ru';
export const tr=(en,rus)=>ru?rus:en;
export const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
export const icon=name=>'<svg aria-hidden="true" class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+({save:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',share:'M8 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0M22 5a3 3 0 1 1-6 0 3 3 0 1 1 6 0M22 19a3 3 0 1 1-6 0 3 3 0 1 1 6 0M8 11l8-5M8 13l8 5',go:'M14 3h7v7m0-7L10 14m0-9H4v15h15v-6',play:'M6 4v16l13-8z',doc:'M6 3h8l5 5v13H6z M14 3v6h5 M9 13h7M9 17h5',talk:'M21 11a9 8 0 1 1-16 5l-1 5 5-3'}[name]||'')+'"/></svg>';
export function shell(title,slug){
  document.documentElement.lang=ru?'ru':'en';
  $('brand').innerHTML='<div class="row"><img alt="" src="./icon.svg"><h1>'+title+'</h1></div><nav><button id="lang" aria-label="'+tr('Switch to Russian','Переключить на английский')+'">'+(ru?'EN / <u>RU</u>':'<u>EN</u> / RU')+'</button><a href="https://github.com/FounderByAI/'+slug+'" target="_blank" rel="noopener">'+tr('Source','Код')+' ↗</a></nav>';
  $('lang').onclick=()=>{const u=new URL(location.href);u.searchParams.set('lang',ru?'en':'ru');location.assign(u)};
}
export function status(message){$('status').textContent=message}
export function params(values){
 const url=new URL(location.href);
 for(const [k,v] of Object.entries(values))v==null?url.searchParams.delete(k):url.searchParams.set(k,v);
 history.replaceState(null,'',url);
}
export async function copy(value){
 try{await navigator.clipboard.writeText(value);status(tr('Copied to clipboard.','Скопировано.'))}
 catch{window.prompt(tr('Copy this text','Скопируйте текст'),value)}
}
export function download(data,type,filename){
 const url=URL.createObjectURL(new Blob([data],{type})),a=document.createElement('a');
 a.href=url;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),20000)
}
