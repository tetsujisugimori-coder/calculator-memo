#!/usr/bin/env python3
import argparse,json,hashlib,re
from pathlib import Path
p=argparse.ArgumentParser()
for name in ("base","data","out"):p.add_argument("--"+name,type=Path,required=True)
p.add_argument("--math",type=Path);a=p.parse_args()
b=a.base.read_text();d=json.loads(a.data.read_text());src=Path(__file__).with_name("center-extension.js").read_text()
def one(s,t,r):
 if s.count(t)!=1: raise ValueError("unexpected baseline view anchor: "+t[:50])
 return s.replace(t,r,1)
def safe(x):return json.dumps(x,ensure_ascii=False,separators=(",",":")).replace("<","\\u003c").replace("\u2028","\\u2028").replace("\u2029","\\u2029")
b=one(b,"Calculator Memo · BA〜BO","Calculator Memo · BP〜CE")
b=re.sub(r"<p>まず「保存技術」で.*?</p>",r"<p>最初は「開発状況」。保存競合の時間順、iPhone R1/R2、数学M01をここから比べられます。</p>",b,count=1)
b=one(b,"</style>",'label{grid-template-columns:minmax(0,1fr);min-width:0;width:100%} label>select,label>input{min-width:0;width:100%} .layer,.row>*,details{min-width:0;max-width:100%;overflow-wrap:anywhere}.math-frame{width:100%;height:min(72vh,650px);min-height:340px;border:1px solid var(--edge);border-radius:10px;background:var(--card)} @media (max-width:410px){.math-frame{height:72vh}}\n</style>')
b=one(b,'<script id="data" type="application/json">','<script id="bp-data" type="application/json">'+safe(d)+'</script><script id="bp-math-text" type="application/json">'+(safe(a.math.read_text()) if a.math else '')+'</script><script id="data" type="application/json">')
b=one(b,'const cases=[["製品比較",fixed],["保存技術",storage],["故障対照",faults],["iPhone試験",iphone],["品質と証拠",evidence],["公開管理",route],["数学・計算",math]];',src+'\nconst cases=[["製品比較",fixed],["保存技術",()=>{bpStorage();storage()}],["故障対照",faults],["iPhone試験",()=>{bpDevice();iphone()}],["品質と証拠",()=>{bpEvidence();evidence()}],["公開管理",()=>{bpRoute();route()}],["数学・計算",()=>{bpMath();math()}],["開発状況",calcStatus]];')
b=one(b,"show(1);\n</script>",'show(Math.max(0,cases.findIndex(x=>x[0]===d.bpStart)));\n</script>')
b=one(b,'const d=JSON.parse(document.querySelector("#data").textContent),tabs=', 'const d=JSON.parse(document.querySelector("#data").textContent); d.bpStart=JSON.parse(document.querySelector("#bp-data").textContent).defaultTab; const tabs=')
a.out.parent.mkdir(parents=True,exist_ok=True);a.out.write_text(b)
print(a.out.name,len(a.out.read_bytes()),hashlib.sha256(a.out.read_bytes()).hexdigest())
