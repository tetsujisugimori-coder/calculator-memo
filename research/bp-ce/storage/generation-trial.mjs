// BP–CE CA: isolated synthetic IndexedDB experiment. No product key, migration or production writer.
const ROW = 'current';
const POSITIVE = /^(?:0|[1-9][0-9]{0,5})\+(?:0|[1-9][0-9]{0,5})$/;
const copy = x => structuredClone(x);
function valid(x) {
 if (!x || typeof x.memo!=='string' || !x.memo.startsWith('SYNTH ') || x.memo.length>2048 || !Array.isArray(x.history)||x.history.length!==1 || !POSITIVE.test(x.expression)) return false;
 const [a,b]=x.expression.split('+').map(Number), h=x.history[0];
 return x.result===a+b && h?.expression===x.expression && h?.result===x.result;
}
export function trialSnapshot(a,b,memo) {
 const expression=a+'+'+b, result=a+b;
 return {expression,result,memo:'SYNTH '+memo,history:[{expression,result}]};
}
export async function openGenerationTrial(trial) {
 if (!['127.0.0.1','localhost','[::1]'].includes(location.hostname) || !/^[a-f0-9-]{36}$/.test(trial)) throw Error('disposable loopback trial required');
 const req=indexedDB.open('cm-bpce-synth-'+trial,1);
 let db=await new Promise((yes,no)=>{
  req.onerror=()=>no(req.error);
  req.onupgradeneeded=()=>{req.result.createObjectStore('head');req.result.createObjectStore('rescue',{keyPath:'id'});};
  req.onsuccess=()=>yes(req.result);
 });
 const read=()=>new Promise((yes,no)=>{
  const tx=db.transaction('head'), r=tx.objectStore('head').get(ROW);
  tx.oncomplete=()=>yes(r.result??null);tx.onabort=()=>no(tx.error);
 });
 const listRescue=()=>new Promise((yes,no)=>{
  const tx=db.transaction('rescue'), r=tx.objectStore('rescue').getAll();
  tx.oncomplete=()=>yes(r.result);tx.onabort=()=>no(tx.error);
 });
 async function commit(expectedToken, candidate, injectAbort=false) {
  const proposed=copy(candidate); // detach redrivable UI model before any async operation
  if (!valid(proposed)) return {status:'INVALID',mutationAttempted:false};
  return new Promise((yes,no)=>{
   const tx=db.transaction(['head','rescue'],'readwrite');
   const h=tx.objectStore('head'), q=tx.objectStore('rescue');const read=h.get(ROW);
   let response;
   read.onsuccess=()=>{
    const prev=read.result??null;
    if ((prev?.token??null)!==expectedToken) {
      const id=crypto.randomUUID();
      q.add({id,expectedToken,against:prev?.token??null,proposed,note:'candidate; not latest or approved'});
      response={status:'CONFLICT_RESCUED', id, observedCurrent:prev?.token??null};
    } else {
      const token=crypto.randomUUID();
      h.put({generation:(prev?.generation??0)+1,token,prior:expectedToken,value:proposed},ROW);
      response={status:'COMMITTED',token};
    }
    if(injectAbort)tx.abort();
   };
   tx.oncomplete=()=>yes(response);
   tx.onabort=()=>yes({status:'ABORTED_OR_FAILED',error:tx.error?.name??null});
   tx.onerror=()=>{}; // transaction abort is the only failure path
  });
 }
 return {commit,listRescue,read,close:()=>db.close()};
}
