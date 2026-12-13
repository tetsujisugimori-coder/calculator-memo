'use strict';
const http=require('node:http'), fs=require('node:fs'), path=require('node:path');
const manifest={
 '/': ['Calculator-Memo-Storage-Generation-Lab.html','text/html;charset=utf-8'],
 '/Calculator-Memo-Storage-Generation-Lab.html':['Calculator-Memo-Storage-Generation-Lab.html','text/html;charset=utf-8'],
 '/generation-trial.mjs':['generation-trial.mjs','text/javascript;charset=utf-8'],
};
const server=http.createServer((req,res)=>{
 const file=Object.hasOwn(manifest,req.url)?manifest[req.url]:null;
 if(!file||req.method!=='GET'){res.writeHead(404).end('Not Found');return;}
 const body=fs.readFileSync(path.join(__dirname,file[0]));
 res.writeHead(200,{'Content-Type':file[1],'Content-Length':body.length,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}).end(body);
});
server.listen(0,'127.0.0.1',()=>console.log('Synthetic/local only: http://127.0.0.1:'+server.address().port+'/  (Ctrl+C to stop)'));
