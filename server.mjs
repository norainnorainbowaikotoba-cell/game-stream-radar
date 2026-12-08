import http from 'node:http';
import {readFile,writeFile,mkdir,rename,open} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import radar from './src/radar.mjs';

const PORT=Number(process.env.PORT||8787);
const origin='http://127.0.0.1:'+PORT;
const root=path.join(path.dirname(fileURLToPath(import.meta.url)),'data');
await mkdir(root,{recursive:true,mode:0o700});
const filename=key=>path.join(root,Buffer.from(key).toString('base64url'));
const bucket={
 async get(key){try{const b=await readFile(filename(key));return {text:async()=>b.toString(),json:async()=>JSON.parse(b.toString())};}catch(e){if(e.code==='ENOENT')return null;throw e;}},
 async put(key,value,opts={}){const f=filename(key);if(opts.onlyIf?.etagDoesNotMatch==='*'){try{const h=await open(f,'wx',0o600);try{await h.writeFile(value);}finally{await h.close();}return {};}catch(e){if(e.code==='EEXIST')return null;throw e;}}const temp=f+'.tmp';await writeFile(temp,value,{mode:0o600});await rename(temp,f);return {};}
};
const env={BUCKET:bucket};
let queue=Promise.resolve();
function serialized(fn){const next=queue.then(fn);queue=next.catch(()=>{});return next;}
const server=http.createServer(async(req,res)=>{
 try{
  if(req.headers.host!=='127.0.0.1:'+PORT||(req.headers.origin&&req.headers.origin!==origin)||req.headers['sec-fetch-site']==='cross-site'){res.writeHead(403);res.end('Forbidden');return;}
  const url=new URL(req.url,origin);
  if(url.pathname==='/mcp'||url.pathname==='/api/tick'){res.writeHead(404);res.end();return;}
  if(req.method==='POST'&&req.headers.origin!==origin){res.writeHead(403);res.end('Forbidden');return;}
  let body; if(req.method==='POST'){const chunks=[];let total=0;for await(const c of req){total+=c.length;if(total>65536){res.writeHead(413);res.end();return;}chunks.push(c);}body=Buffer.concat(chunks);}
  const request=new Request(url,{method:req.method,headers:req.headers,body});
  const result=await serialized(()=>radar.fetch(request,env));
  res.writeHead(result.status,Object.fromEntries(result.headers));res.end(Buffer.from(await result.arrayBuffer()));
 }catch{if(!res.headersSent)res.writeHead(500);res.end('Local server error');}
});
server.listen(PORT,'127.0.0.1',()=>console.log('ゲーム配信レーダー: '+origin));
let ticking=false;
async function tick(){if(ticking)return;ticking=true;try{await serialized(async()=>{
 const r=await radar.fetch(new Request(origin+'/api/tick',{method:'POST',headers:{origin,'content-type':'application/json'},body:'{}'}),env);
 if(!r.ok)return;
 const d=await r.json();const notices=d.results?.flatMap(x=>x.notifications||[])||[];
 if(notices.length){const old=await bucket.get('local-notices.json');const rows=old?await old.json():[];await bucket.put('local-notices.json',JSON.stringify([...rows,...notices].slice(-200)));for(const n of notices)console.log('[ライブ通知]',n.game,n.title,n.url);}
 });}catch{console.error('定期検索エラー');}finally{ticking=false;}}
setInterval(tick,60000).unref();tick();
