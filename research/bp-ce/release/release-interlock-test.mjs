import assert from 'node:assert/strict';
import test from 'node:test';
// Reference implementation for a single in-memory synthetic coordinator.
// It is not code for GitHub Actions, locking, deployment or GitHub permission.
export function admission(intent,r,current,at){
 if(!current.legacyRouteClosed || !current.externalInventoryComplete) return 'HOLD_ROUTE';
 if(intent.kind!=='owner-dispatch' || intent.actor!=='owner' || intent.attempt!==1) return 'REJECT_TRIGGER';
 if(!r || r.used || r.expires<=at || r.operation!==intent.operation) return 'HOLD_APPROVAL';
 for(const k of ['head','tree','target','artifactId','digest','routeEpoch','expectedCurrent']){
  if(!r[k] || !intent[k] || r[k]!==intent[k]) return 'HOLD_IDENTITY';
 }
 if(r.routeEpoch!==current.routeEpoch || r.expectedCurrent!==current.published) return 'HOLD_STALE';
 if(!current.verified.has(r.artifactId+':'+r.digest)) return 'HOLD_UNVERIFIED';
 if(current.pending) return 'HOLD_RECONCILE';
 return 'READY';
}
export function attempt(intent,r,current,at,outcome){
 const status=admission(intent,r,current,at);
 if(status!=='READY') return status;
 // This one-object mutation is serialization *only in this fixture*.
 r.used=true;
 if(outcome==='timeout'){current.pending={artifactId:intent.artifactId,digest:intent.digest};return 'HOLD_RECONCILE'}
 if(outcome!=='verified-success') return 'FAILED_OLD_REMAINS';
 current.published=intent.digest;return 'PASS_FIXTURE';
}
function shaped(){
 const c={legacyRouteClosed:true,externalInventoryComplete:true,routeEpoch:'cutover-1',published:'digest-old',verified:new Set(['A:digest-new','O:digest-old'])};
 const i={kind:'owner-dispatch',actor:'owner',attempt:1,operation:'deploy',head:'new-head',tree:'new-tree',target:'github-pages',artifactId:'A',digest:'digest-new',routeEpoch:'cutover-1',expectedCurrent:'digest-old'};
 const r={...i,expires:10,used:false};return [i,r,c];
}
for(const [name,mut,expected] of [
 ['legacy route unknown', ([i,r,c])=>c.legacyRouteClosed=false, 'HOLD_ROUTE'],
 ['external inventory incomplete', ([i,r,c])=>c.externalInventoryComplete=false, 'HOLD_ROUTE'],
 ['main update only',([i])=>i.kind='push','REJECT_TRIGGER'],
 ['old rerun',([i])=>i.attempt=2,'REJECT_TRIGGER'],
 ['external bot',([i])=>i.actor='external[bot]','REJECT_TRIGGER'],
 ['receipt expired',([i,r])=>r.expires=1,'HOLD_APPROVAL'],
 ['artifact changed',([i])=>i.artifactId='OTHER','HOLD_IDENTITY'],
 ['head changed',([i])=>i.head='different','HOLD_IDENTITY'],
 ['digest changed',([i])=>i.digest='different','HOLD_IDENTITY'],
 ['environment changed',([i])=>i.target='another','HOLD_IDENTITY'],
 ['route configuration changed',([i,r,c])=>c.routeEpoch='cutover-2','HOLD_STALE'],
 ['published changed while checking',([i,r,c])=>c.published='another','HOLD_STALE'],
 ['verified artifact removed',([i,r,c])=>c.verified.clear(),'HOLD_UNVERIFIED'],
]) test(name,()=>{const a=shaped();mut(a); assert.equal(attempt(...a,1,'verified-success'),expected);assert.equal(a[1].used,false)});
test('early failure keeps old site and cannot reuse the consumed approval',()=>{const a=shaped();assert.equal(attempt(...a,1,'failure'),'FAILED_OLD_REMAINS');assert.equal(a[2].published,'digest-old');assert.equal(attempt(...a,2,'verified-success'),'HOLD_APPROVAL')});
test('indeterminate remote result forbids even a new request before reconciliation',()=>{const a=shaped();assert.equal(attempt(...a,1,'timeout'),'HOLD_RECONCILE');assert.equal(a[2].published,'digest-old');assert.equal(attempt(a[0],{...a[1],used:false},a[2],2,'verified-success'),'HOLD_RECONCILE')});
test('approved release and separately approved rollback use immutable old artifact',()=>{const a=shaped();assert.equal(attempt(...a,1,'verified-success'),'PASS_FIXTURE');assert.equal(a[2].published,'digest-new');const i={...a[0],operation:'rollback',head:'old-head',tree:'old-tree',artifactId:'O',digest:'digest-old',expectedCurrent:'digest-new'};assert.equal(attempt(i,a[1],a[2],2,'verified-success'),'HOLD_APPROVAL');const r={...i,expires:10,used:false};assert.equal(attempt(i,r,a[2],2,'verified-success'),'PASS_FIXTURE');assert.equal(a[2].published,'digest-old')});
