import http from 'node:http';
import { readdir, stat, readFile, realpath } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here=path.dirname(fileURLToPath(import.meta.url));
const root=await realpath(path.resolve(here,'../../FY27'));
const port=Number(process.env.FY27_LIBRARY_PORT||4317);
const documents=new Set(['.html','.pdf','.md','.xlsx']);
const mime={'.html':'text/html; charset=utf-8','.pdf':'application/pdf','.md':'text/plain; charset=utf-8','.xlsx':'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.svg':'image/svg+xml','.css':'text/css','.ttf':'font/ttf','.woff':'font/woff','.woff2':'font/woff2'};
async function catalog(dir=root){
 const rows=[];
 for(const entry of await readdir(dir,{withFileTypes:true})){
  if(entry.name.startsWith('.')||entry.name==='__pycache__'||entry.isSymbolicLink())continue;
  const full=path.join(dir,entry.name);
  if(entry.isDirectory())rows.push(...await catalog(full));
  else if(documents.has(path.extname(entry.name).toLowerCase())){
   const info=await stat(full);const rel=path.relative(root,full).split(path.sep).join('/');
   rows.push({path:rel,name:entry.name,ext:path.extname(entry.name).slice(1).toUpperCase(),modified:info.mtime.toISOString(),size:info.size});
  }
 }
 return rows;
}
const server=http.createServer(async(req,res)=>{
 res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');
 if(!['localhost:'+port,'127.0.0.1:'+port].includes(req.headers.host)){res.writeHead(403);return res.end('Local access only');}
 if(!['GET','HEAD'].includes(req.method)){res.writeHead(405);return res.end();}
 try{
  const url=new URL(req.url,'http://localhost');let data,type;
  if(url.pathname==='/api/files'){data=JSON.stringify({files:await catalog()});type='application/json';}
  else if(url.pathname==='/'||url.pathname==='/index.html'){data=await readFile(path.join(here,'index.html'));type=mime['.html'];}
  else if(url.pathname.startsWith('/files/')){
   const rel=decodeURIComponent(url.pathname.slice(7));const target=await realpath(path.resolve(root,rel));
   if(!target.startsWith(root+path.sep)||!mime[path.extname(target).toLowerCase()]){res.writeHead(403);return res.end('File unavailable');}
   data=await readFile(target);type=mime[path.extname(target).toLowerCase()];
   if(type.startsWith('text/html'))res.setHeader('Content-Security-Policy',"sandbox allow-same-origin; default-src 'self' data:; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self' data:; script-src 'none'");
  }else{res.writeHead(404);return res.end('Not found');}
  res.writeHead(200,{'Content-Type':type,'Content-Length':Buffer.byteLength(data)});res.end(req.method==='HEAD'?undefined:data);
 }catch(e){res.writeHead(e.code==='ENOENT'?404:400);res.end('Unable to open this file.');}
});
server.on('error',e=>{console.error(e.code==='EADDRINUSE'?`Port ${port} is already in use. Open http://localhost:${port} or choose FY27_LIBRARY_PORT.`:e.message);process.exitCode=1;});
server.listen(port,'127.0.0.1',()=>console.log(`FY27 library: http://localhost:${port}\nRefresh the page to discover new files. Ctrl+C stops the library.`));
