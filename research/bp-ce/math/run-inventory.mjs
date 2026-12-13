import {buildInventory} from "./observer.mjs";import fs from "node:fs";
const a=buildInventory(); fs.writeFileSync("Calculator-Memo-Math-Function-Inventory.json",JSON.stringify(a,null,2)+"\n");
for(const c of a.cases) console.log(c.id,c.status,JSON.stringify(c.observed.value),c.observed.resultText??c.observed.error);
console.log(JSON.stringify(a.summary));
if(a.summary.counts.PASS!==33||a.summary.counts.PARTIAL!==3)process.exitCode=1;
