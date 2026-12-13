/* New review-center panels. No persistence, privileged APIs or network requests. */
const bp=JSON.parse(document.getElementById("bp-data").textContent);
const alphaLabels={
 read:"基準の照合",other:"別タブが先に保存",old:"非協調の旧版が書込み",conflict:"保存保留・候補を救済",
 recheck:"同一対象だけ確定",race:"再確認と書込みの間で変化",overwrite:"旧基準のまま上書き",
 reload:"保存通知と再読込みを照合",fresh:"最新性の独立情報なし",recovery:"隔離復旧",quota:"候補退避失敗"
};
const generations=[
 {id:"normal",title:"正常：同じ世代を確定",events:[["read",8,"g8"],["recheck",9,"g9"],["reload",9,"g9"]],status:"模型PASS",story:"同じ対象に限定して確定し、別経路でも同じ内容を読めた対照。"},
 {id:"tabs",title:"別タブが先に更新",events:[["read",8,"g8"],["other",9,"g9-B"],["conflict",9,"g9-B"]],status:"模型HOLD",story:"Bを勝手に消さず、Aの編集とBを別の候補として残す。"},
 {id:"old",title:"旧版が確定直前に書込み",events:[["read",8,"g8"],["old",7,"g7-old"],["conflict",7,"g7-old"]],status:"模型HOLD",story:"世代が古いだけで安全に置換できるとはいえない。どの書込みが実際に起きたかを分ける。"},
 {id:"race",title:"再照合の直後に別書込み",events:[["read",8,"g8"],["race",9,"g9-B"],["overwrite",9,"g9-A"]],status:"模型FAIL",story:"再照合のみの比較対照では、チェックと書込みの間に競合を差し込める。条件付更新か協調排他を検討。"},
 {id:"mismatch",title:"保存通知後に旧い世代を読戻す",events:[["read",8,"g8"],["recheck",9,"g9-A"],["reload",8,"g8"]],status:"模型FAIL",story:"「保存した」という通知と、読戻した内容は別。永続性・最新性を成功にしない。"},
 {id:"retry",title:"救済中に再競合",events:[["read",8,"g8"],["other",9,"g9-B"],["conflict",9,"g9-B"],["quota",10,"g10-C"]],status:"模型HOLD",story:"救済の書込みも独立して検査。既存候補や編集中テキストを消さず、再照合へ戻す。"},
 {id:"recovery",title:"復旧候補は真正でも最新版とは未確認",events:[["read",8,"g8"],["recovery",7,"g7"],["fresh",7,"g7"]],status:"最新性UNKNOWN",story:"復旧できること、内容が真正であること、最新版であることを別々に判定。"}
];
function calcStatus(){
 const a=article("開発状況","BP〜CE｜標準レビュー入口・非配信の確認版");a.id="development-status";
 for(const [k,v] of bp.overview){const box=e("div","",a);box.className="layer";e("strong",k,box);e("p",v,box)}
 const q=e("div","",a);q.className="row";
 btn("具体例：保存競合を見る",()=>show(cases.findIndex(x=>x[0]==="保存技術")),q);
 btn("数学M01：式を試す",()=>show(cases.findIndex(x=>x[0]==="数学・計算")),q);
 e("p","この入口から、現在使っているアプリ・保存領域・GitHub設定は変更できません。",a);
}
function bpStorage(){
 const a=article("世代競合・救済の時間順","合成模型：実ブラウザー保存や実機の代わりにはしません");
 const result=e("div","",a),p=e("div","",a);p.className="row";
 let scene=generations[0],step=0;
 const chooser=select("世代競合の対照",generations.map(x=>[x.id,x.title]),v=>{scene=generations.find(x=>x.id===v);step=0;paint();},a);
 chooser.id="bp-storage-case";a.insertBefore(chooser.parentNode,result);
 const advance=btn("次の時点",()=>{step=Math.min(scene.events.length-1,step+1);paint();},p);advance.id="bp-storage-next";
 btn("最初に戻す",()=>{step=0;paint();},p);
 function paint(){result.replaceChildren();const [event,seq,head]=scene.events[step];
 e("p",String(step+1)+"/"+scene.events.length+"　"+alphaLabels[event],result);
 e("strong","見えている世代 "+seq+" ／ "+head,result);
 e("p",step===scene.events.length-1?scene.status+"　"+scene.story:"途中状態です。保存・保全はこの時点では未確定。",result);
 advance.disabled=step===scene.events.length-1;}paint();
 const g=article("固定製品候補の実装試験","合成データを通す実ブラウザー試験。現用版・Safari実機を含まない");
 for(const [k,v] of bp.storage)e("p",k+"： "+v,g);
}
function bpMath(){
 const a=article("数学M01　現在の計算機能","実エンジンのオフライン試験。アプリの保存領域は開きません");
 e("p",bp.mathLead,a);
 const card=document.getElementById("bp-math-text").textContent;
 if(card){const frame=e("iframe","",a);frame.title="固定製品の計算エンジンを試す";frame.className="math-frame";frame.setAttribute("sandbox","allow-scripts");frame.srcdoc=JSON.parse(card);}
 else e("p","組込み実行は未成立です。固定対照の読取り結果は下で確認できます。",a);
 e("p","M02＝丸めと桁／M03〜M05＝演算子・括弧・角度／M06〜M07＝数の表現と例外／M08〜M10＝過程・履歴・検証。新機能実装は今回の範囲外です。",a);
}
function bpEvidence(){
 const a=article("原ZIPの区分と観測時刻","正式長期保全・EAMは別判定");
 for(const [k,v] of bp.evidence)e("p",k+"： "+v,a);
}
function bpRoute(){
 const a=article("公開経路の実効監査","設定変更・公開・旧Run再実行は未実施");
 for(const [k,v] of bp.route){const row=e("div","",a);row.className="layer";e("strong",k,row);e("p",v,row)}
}
function bpDevice(){
 const a=article("今回の優先試験：R1 / R2","通常Safari実機 NOT_TESTED／配信 HOLD");
 for(const [k,v] of bp.device)e("p",k+"： "+v,a);
}
