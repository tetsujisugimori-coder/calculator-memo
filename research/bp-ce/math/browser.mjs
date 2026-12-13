import {buildInventory,evaluate} from "./observer.mjs";
const inventory=buildInventory(), q=id=>document.getElementById(id);
const entries=inventory.cases;
const picker=q("case"), expression=q("expression");
const add=(tag,text,into)=>{const elem=document.createElement(tag);elem.textContent=text;into.append(elem);return elem};
add("option","自由入力（独立期待値なし）",picker).value="";
for(const c of entries) add("option",[c.id,c.expression].join("："),picker).value=c.id;
const fraction = d => d ? d.exact ? "0（厳密一致）" : d.signedNumerator+"/"+d.denominator : "未算定";
function render(result){
 q("actual").replaceChildren();
 const item = (k,v)=>{add("dt",k,q("actual"));add("dd",String(v),q("actual"));};
 const o=result.observed;
 item("判定",result.status+" | "+result.note);
 item("入力式",result.expression);
 item("数学・仕様上の期待値",result.expected?.label??"未設定");
 item("独立に整理した計算手順",result.expected?.steps??"任意式の内部評価トレースは未採取");
 item("製品エンジンの内部値",o.value===null?"なし":o.negativeZero?"-0":o.value);
 item("製品書式関数の表示値",o.resultText??"なし");
 item("内部値−厳密期待値（有理数）",fraction(result.difference));
 item("合成履歴JSONに入る数値／表示値",o.historyRecord?JSON.stringify([o.serializedResult,o.serializedDisplay]):"なし");
 item("実ストレージ", "NOT_TESTED（開かない・書かない）");
 if(o.error)item("エラー内容",o.error);
}
q("form").addEventListener("submit",event=>{event.preventDefault();render(evaluate(expression.value,picker.value));});
picker.addEventListener("change",()=>{const c=entries.find(x=>x.id===picker.value);if(c){expression.value=c.expression;render(c);}});
expression.addEventListener("input",()=>{picker.value="";});
for(const f of inventory.features){
 const tr=add("tr","",q("features"));for(const value of [f.name,f.state,f.testState,f.limits,f.priority])add("td",value,tr);
}
for(const c of entries){
 const tr=add("tr","",q("cases")); for(const value of [c.id,c.expression,c.expected.label,c.observed.error??c.observed.value,c.observed.resultText??"—",c.status])add("td",String(value),tr);
}
for(const [id,p,n] of inventory.followup)add("li",id+" "+p+"："+n,q("next"));
q("count").textContent=Object.entries(inventory.summary.counts).map(([k,v])=>k+" "+v).join(" / ");
picker.value="M01-07";expression.value="0.1+0.2";render(entries.find(c=>c.id==="M01-07"));

