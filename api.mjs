// No cookies, authentication headers or arbitrary origin supplied by the UI.
export async function api(path,signal){
 const res=await fetch('https://api.github.com/'+path,{credentials:'omit',referrerPolicy:'no-referrer',
  headers:{Accept:'application/vnd.github+json'},signal:signal?AbortSignal.any([signal,AbortSignal.timeout(15000)]):AbortSignal.timeout(15000)});
 if(!res.ok)throw Object.assign(new Error('GitHub HTTP '+res.status),{status:res.status});
 return res.json()
}
export function githubError(err,tr){
 if([403,429].includes(err.status))return tr('GitHub request limit reached. Try again later.','Лимит GitHub исчерпан. Попробуйте позже.');
 if([404,422].includes(err.status))return tr('GitHub could not find this account or resource.','Аккаунт или объект не найден на GitHub.');
 return tr('GitHub is unavailable. Try again.','GitHub недоступен. Повторите попытку.')
}
export const repoOK=value=>/^[\w.-]+\/[\w.-]+$/.test(value)&&value.split('/').every(s=>!/^\.+$/.test(s));
