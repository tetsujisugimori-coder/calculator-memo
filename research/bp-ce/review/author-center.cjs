const assert=require('node:assert/strict'), {pathToFileURL}=require('node:url');
const {chromium,webkit}=require(process.env.PW);
const pth=pathToFileURL(require('node:path').resolve(process.argv[2])).href;
(async()=>{let total=0;
 for(const [engine,p,w] of [[chromium,process.env.CHROMIUM,320],[chromium,process.env.CHROMIUM,390],[chromium,process.env.CHROMIUM,1280],[webkit,process.env.WEBKIT,320],[webkit,process.env.WEBKIT,390]]){
  const app=await engine.launch({headless:true,executablePath:p,args:engine===chromium?['--no-sandbox']:[]});let n=0;
  try{const page=await app.newPage({viewport:{width:w,height:900}});const net=[],errors=[];page.on('request',r=>{if(/^https?:/.test(r.url()))net.push(r.url())});page.on('pageerror',e=>errors.push(e.message));
   const ok=(a)=>{assert.ok(a); n++};const eq=(a,b)=>{assert.equal(a,b); n++};
   await page.goto(pth);ok(await page.locator('#development-status').isVisible());eq(await page.locator('#tabs button').count(),8);
   for(const label of ['製品比較','保存技術','故障対照','iPhone試験','品質と証拠','公開管理','数学・計算','開発状況']){
    await page.getByRole('button',{name:label,exact:true}).click();
    eq(await page.evaluate(()=>document.documentElement.scrollWidth),w);
    eq(await page.getByRole('button',{name:label,exact:true}).getAttribute('aria-pressed'),'true');
    if(label==='保存技術'){await page.locator('#bp-storage-case').selectOption('race');await page.locator('#bp-storage-next').click();await page.locator('#bp-storage-next').click();ok((await page.locator('#panel').innerText()).includes('模型FAIL'));}
    if(label==='公開管理'){ok((await page.locator('#panel').innerText()).includes('実効監査'));}
    if(label==='数学・計算'){const frame=page.frameLocator('iframe.math-frame');ok(await frame.locator('h1').isVisible());ok((await frame.locator('body').innerText()).includes('9b83e54'));if(process.env.SCREEN&&w!==320)await page.screenshot({path:process.env.SCREEN+'/'+engine.name()+'-'+w+'.png'});}
   }eq(net.length,0);eq(errors.length,0);total+=n;console.log(engine.name(),app.version(),w,n,'PASS');
  }finally{await app.close()}
 }
 console.log(total,'PASS');
})().catch(e=>{console.error(e);process.exitCode=1});
