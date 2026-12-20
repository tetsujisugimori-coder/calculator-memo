// Separate diagnostic protocol; NOT a replacement for storage-architecture-browser.mjs.
// Requires the repository's pinned Playwright install. Empty loopback origin, no app.
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { performance } from 'node:perf_hooks';
import { chromium, webkit } from './node_modules/playwright/index.mjs';
import { immediateObservation, observeReflection, PROBE_CASES, PROBE_REPEATS } from './storage-visibility-observation.mjs';
import { resolveImmediateAuthorityRead } from './storage-visibility-authority.mjs';

const source = await readFile(new URL('../tests/storage-architecture/poc.mjs', import.meta.url));
const out = new URL('../gui-evidence/visibility-authority-'+randomUUID()+'/',import.meta.url);
await mkdir(out,{recursive:true});
const rows=[];
const server=createServer((req,res)=>{
  res.setHeader('Cache-Control','no-store');
  if(req.url==='/poc.mjs'){res.setHeader('Content-Type','text/javascript');res.end(source);}
  else if(req.url==='/'){res.setHeader('Content-Type','text/html');res.end('<!doctype html><title>Isolated authority probe</title><script type="module">window.api=await import("/poc.mjs")</script>');}
  else{res.statusCode=404;res.end();}
});
await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve);});
const url='http://127.0.0.1:'+server.address().port+'/', key='stage3b2-test-legacy';
try {
  for(const [engine,type] of Object.entries({chromium,webkit})){
    let browser;
    try{
      browser=await type.launch({headless:true});
      for(const name of PROBE_CASES)for(let iteration=0;iteration<PROBE_REPEATS;iteration++){
        const contextId=randomUUID(), row={engine,version:browser.version(),name,iteration,contextId,pageerrors:[]};
        rows.push(row); let ctx;
        try{
          ctx=await browser.newContext();
          ctx.setDefaultTimeout(5000);ctx.setDefaultNavigationTimeout(5000);
          await ctx.route('**/*',r=>new URL(r.request().url()).origin===new URL(url).origin?r.continue():r.abort());
          const receiver=await ctx.newPage(),writer=await ctx.newPage();
          for(const p of [receiver,writer])p.on('pageerror',e=>row.pageerrors.push(e.message));
          await Promise.all([receiver.goto(url),writer.goto(url)]);
          await Promise.all([receiver.waitForFunction(()=>!!window.api),writer.waitForFunction(()=>!!window.api)]);
          const dbname='stage3b2-test-'+contextId;
          await receiver.evaluate(async({dbname,key})=>{
            const api=window.api;
            window.db=await api.openDatabase(dbname);
            const s=api.genesis('inc-'+dbname,'genesis');
            if(await api.bootstrap(window.db,s,true)!=='CREATED')throw Error('bootstrap refused');
            localStorage.setItem(key,'A');
          },{dbname,key});
          await writer.evaluate(async dbname=>{window.db=await window.api.openDatabase(dbname)},dbname);
          // A caller-predicted token is NOT an independently issued commit receipt.
          // Real transaction status is obtained from the unmodified PoC commit API.
          const values=name===PROBE_CASES[0]?['B']:['B','A'];
          if(name===PROBE_CASES[0]){
            await receiver.evaluate(()=>{
              window.held=false;
              window.lock=navigator.locks.request('stage3b2-test-write',async()=>{
                window.held=true;await new Promise(resolve=>window.release=resolve);
              });
            });
            await receiver.waitForFunction(()=>window.held);
          }
          const requested=await writer.evaluate(async({values,key})=>{
            const api=window.api, commits=[];
            for(const [i,raw] of values.entries()){
              const s=await api.readVault(window.db);
              if(api.inspect(s)!=='CONSISTENT')throw Error('writer authority inconsistent');
              const operation='diagnostic-'+i, expected=api.tokenOf(s);
              const token={incarnation:expected.incarnation,generation:expected.generation+1,operation};
              const r=await api.commit(window.db,expected,{operation,raw,kind:'ordinary',writer:'diagnostic',instance:'writer'});
              commits.push({status:r.status,token,requestedRaw:raw,tokenSource:'caller-prediction-not-independent-transaction-receipt'});
              if(r.status!=='COMMITTED_OBSERVED')throw Error('transaction not committed');
            }
            // Legacy writes are still non-cooperative. Same-task writer self-read is
            // an EXTRA diagnostic; this changes the baseline protocol, not its oracle.
            for(const raw of values)localStorage.setItem(key,raw);
            return {commits,writerSelfRead:localStorage.getItem(key)};
          },{key,values});
          const returned=performance.now();
          const actual=await receiver.evaluate(k=>localStorage.getItem(k),key);
          const immediate=immediateObservation(name,actual,performance.now()-returned);
          row.immediate=immediate;row.writer=requested;
          const checkpoint=new URL(engine+'-'+name+'-'+iteration+'-immediate.json',out);
          // Save raw evidence before any additional browser call.
          await writeFile(checkpoint,JSON.stringify({contextId,immediate,requested},null,2)+'\n',{flag:'wx'});
          const receipt=requested.commits.at(-1);
          const expectedToken=receipt.token;
          row.authority=await resolveImmediateAuthorityRead({immediate,committedReceipt:receipt,expectedToken,
            readAuthority:()=>receiver.evaluate(()=>window.api.readVault(window.db))});
          if(name===PROBE_CASES[0])await receiver.evaluate(async()=>{window.release();await window.lock;});
          // Separate late diagnostic starts AFTER authority read; never equate its
          // elapsed time with the old formal probe's sampling start.
          row.lateObservation=await observeReflection(immediate,async()=>{
            const [receiverValue,writerValue]=await Promise.all([receiver,writer].map(p=>p.evaluate(k=>localStorage.getItem(k),key)));
            return {receiver:receiverValue,writer:writerValue};
          });
          row.rawStatus=immediate.status;row.authorityStatus=row.authority.status;
          row.executionAllowed=false;row.HOLD=true;
        }catch(e){row.error=String(e?.message??e);}
        finally{
          await writeFile(new URL(engine+'-'+name+'-'+iteration+'.json',out),JSON.stringify(row,null,2)+'\n',{flag:'wx'});
          await ctx?.close();
        }
      }
    }catch(e){rows.push({engine,error:String(e?.message??e)});}
    finally{await browser?.close();}
  }
} finally {
  await new Promise(resolve=>server.close(resolve));
}
const complete=rows.length===2*PROBE_CASES.length*PROBE_REPEATS&&rows.every(r=>!r.error&&!r.pageerrors?.length);
const rawPass=complete&&rows.every(r=>r.rawStatus==='PASS');
const authorityPass=complete&&rows.every(r=>r.authorityStatus==='AUTHORITY_OBSERVED_READ_ONLY');
const summary={protocol:'separate diagnostic, NOT original oracle',rawPass,authorityPass,complete,executionAllowed:false,HOLD:true,rows};
await writeFile(new URL('summary.json',out),JSON.stringify(summary,null,2)+'\n',{flag:'wx'});
// Even a correctly observed authority can never hide a raw immediate FAIL.
assert.ok(rawPass && authorityPass,'raw/authority diagnostic failed or incomplete (separate statuses in summary)');
