import fs from 'node:fs';
const t=fs.readFileSync("math-template.html","utf8"), b=fs.readFileSync("m01-browser.js","utf8");
if(t.split("__M01_ENGINE__").length!==2||/<\/script/i.test(b))throw Error("Unsafe bundle boundary");
fs.writeFileSync("Calculator-Memo-M01-Math-Research.html",t.replace("__M01_ENGINE__",()=>b));

