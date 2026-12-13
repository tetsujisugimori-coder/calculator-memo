import {calculateExpression,calculateVariableExpression} from "./calculator";
import {createHistoryEntry} from "./history";
import {definitions, controls, followup} from "./controls.mjs";
export const scope={head:"9b83e54c7c1096d6cf64d592e940e044aef60a76",tree:"2017d75f9ff391929f90145282801d2245fbd00a",mathjs:"15.2.0",
engine:"lib/calculator.ts: validate → normalize + % expand → mathjs parse → allowlisted postorder → IEEE 754 finite real number → lib/format.ts",history:"lib/history.ts:createHistoryEntry",persistence:"NOT_TESTED; JSON serialized replay data only. The harness never opens or writes the product's storage."};
const gcd=(a,b)=>{a=a<0n?-a:a;while(b){[a,b]=[b,a%b]}return a||1n;};
function binary64(x) {
 const v=new DataView(new ArrayBuffer(8));v.setFloat64(0,x,false);const bits=v.getBigUint64(0,false);
 const sign=(bits>>63n)?-1n:1n;const e=Number((bits>>52n)&2047n);const frac=bits&((1n<<52n)-1n);const p=e?e-1075:-1074;
 const m=sign*(e?frac+(1n<<52n):frac);
 let a=p>=0?m<<BigInt(p):m,b=p>=0?1n:1n<<BigInt(-p);const g=gcd(a,b);return [a/g,b/g];
}
function difference(value, expected){
 if(!expected?.rational||!Number.isFinite(value)) return null;
 const [a,b]=binary64(value),[c,d]=expected.rational.map(BigInt);const n=a*d-c*b,k=b*d,g=gcd(n,k);
 return {signedNumerator:String(n/g),denominator:String(k/g),exact:n===0n};
}
function observe(expression,vars){
 try{
 const r=vars?calculateVariableExpression(expression,new Map(Object.entries(vars))):calculateExpression(expression);
 const hist=vars?null:createHistoryEntry(expression,"m01-synthetic","2026-12-13T00:00:00.000Z");
 return {value:r.value,binary64:binary64(r.value).map(String),negativeZero:Object.is(r.value,-0),resultText:r.resultText,displayExpression:r.displayExpression,
 historyRecord:hist,serializedResult:hist?JSON.parse(JSON.stringify(hist)).result:null, serializedDisplay:hist?JSON.parse(JSON.stringify(hist)).resultText:null,error:null};
 }catch(e){return {value:null,resultText:null,displayExpression:null,historyRecord:null,serializedResult:null,error:e instanceof Error?e.message:String(e)}}
}
export function evaluate(expression, knownId){
 const k=controls.find(x=>x.id===knownId&&x.expression===expression)??controls.find(x=>!x.scope&&x.expression===expression);
 const expected=k?.expected??null;
 const observed=observe(expression,k?.scope);
 const dx=difference(observed.value,expected);
 let status="NOT_TESTED",note="独立した期待値のない任意入力。評価結果は示すが正しさを自動判定しない。";
 if(expected?.kind==="reject"){status=observed.error&&new RegExp(expected.errorPattern).test(observed.error)?"PASS":"FAIL";note="製品仕様上の拒否を判定。";}
 else if(expected){
 const want=expected.approx, value=observed.value;
 const near=Math.abs(value-want)<=8*Number.EPSILON*Math.abs(want);
 const known={"M01-19":0,"M01-20":0,"M01-23":Number.EPSILON/4};
 if(value!==null&&Object.hasOwn(known,k.id)&&Object.is(known[k.id],value)){
 status="PARTIAL";
 note={"M01-19":"安全整数上限は最終結果だけを検査。二つのリテラルが同じNumberになり、真値1を0にする。","M01-20":"数学上は正だがbinary64の表現域を下回り0。","M01-23":"数学上は0。小数の表現誤差が差に現れる。"}[k.id];
 }else{
 const displayOK=expected.display===undefined||expected.display===observed.resultText;
 status=value!==null&&near&&displayOK?"PASS":"FAIL";
 note="独立期待値と比較。PASSは観測した近似/書式条件の範囲。厳密誤差は別欄。";
 }
 }
 return {id:k?.id??null,feature:k?.feature??null,expression,scope:k?.scope??null,expected,observed,difference:dx,status,note};
}
export function buildInventory(){
 const cases=controls.map(x=>evaluate(x.expression,x.id));
 const counts=cases.reduce((a,x)=>(a[x.status]=(a[x.status]??0)+1,a),{});
 return {scope,features:definitions.map(([id,name,definition,input,state,limits,research,priority])=>{const cs=cases.filter(x=>x.feature===id);return {id,name,definition,input,expected:cs.map(x=>x.expected.label),observed:cs.map(x=>x.status),numericalRepresentation:"IEEE 754 binary64 Number, unless rejected or absent",state,testState:cs.length?"ISOLATED_ENGINE":"STATIC_ONLY",limits,research,priority};}),
 cases,summary:{cases:cases.length,counts,rejectionCases:cases.filter(x=>x.expected.kind==="reject").length,method:"Independent rational references and known constants; no real storage"},followup};
}

