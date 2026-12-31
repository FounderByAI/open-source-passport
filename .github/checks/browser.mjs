import {chromium, firefox, webkit} from 'playwright-core';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
const name=process.env.BROWSER || 'chromium';
const engine={chromium,firefox,webkit}[name];
console.log('Browser:',name);
const browser=await engine.launch({executablePath:name==='chromium'?process.env.CHROME_PATH:undefined,headless:true});
await mkdir('views',{recursive:true});
try {
 for(const width of [1240,375]){
  const page=await browser.newPage({viewport:{width,height:900},locale:'en-US',colorScheme:width===375?'dark':'light',acceptDownloads:true});
  const errors=[];
  page.on('pageerror',err=>errors.push(err.message));
  page.on('console',msg=>{if(['warning','error'].includes(msg.type()))errors.push(msg.text())});
  const element=id=>page.locator('#'+id);
  const click=id=>element(id).click({timeout:4000});
  async function shot(view){
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1),'page overflow');
    await page.screenshot({path:'views/'+name+'-'+width+'-'+view+'.png'});
  }
  async function exportFile(id,pattern){
    const download=page.waitForEvent('download',{timeout:5000});
    await click(id);const file=await download;
    assert.match(file.suggestedFilename(),pattern);
    assert.equal(await file.failure(),null);
  }
  page.setDefaultTimeout(12000);
  await page.route('https://api.github.com/**',r=>r.fulfill({json:{total_count:1,items:[{user:{login:'test-app',id:1},repository_url:'https://api.github.com/repos/example/example',number:5,html_url:'https://github.com/example/example/pull/5',title:'Demo PR',pull_request:{merged_at:'2026-01-02T00:00:00Z'}}]}}));
  await page.route('https://avatars.githubusercontent.com/**',r=>r.fulfill({contentType:'image/png',headers:{'access-control-allow-origin':'*'},body:Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==','base64')}));
  await page.goto('http://127.0.0.1:8147/');
  assert.equal(await page.title(),'Open Source Passport');
  // The cover opens, then the stamps land.
  const settled=()=>page.waitForFunction(()=>{const b=document.getElementById('book');return b.children.length===1&&b.querySelector('.base')&&!b.querySelector('.drop')});
  await settled();
  await shot('home');
  await click('next');assert.match(await element('counter').innerText(),/2 \/ 2/);await settled();
  await exportFile('save',/passport-2\.svg$/);
  await click('embed');assert.ok((await element('snippet').inputValue()).includes('-2.svg'));
  await page.keyboard.press('Escape');
  await element('login').fill('test-app');await click('find');
  await page.getByText('example/example #5',{exact:false}).first().waitFor();
  await settled();await shot('lookup');
  await click('lang');await page.locator('html[lang=ru]').waitFor();
  assert.deepEqual(errors,[]);
  console.log(width+'px: '+await page.title()+' OK');
  await page.close()
 }
} finally { await browser.close() }
