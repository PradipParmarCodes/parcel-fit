const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve('dist');
const server=http.createServer((req,res)=>{
 let file=path.join(root,new URL(req.url,'http://localhost').pathname);
 if(!file.startsWith(root+'/')&&file!==root){res.writeHead(403);return res.end()}
 if(fs.statSync(file,{throwIfNoEntry:false})?.isDirectory())file+='/index.html';
 if(!fs.existsSync(file)){res.writeHead(404);return res.end()}
 res.setHeader('content-type',({'.png':'image/png','.css':'text/css','.html':'text/html','.js':'application/javascript'})[path.extname(file)]||'text/plain');
 fs.createReadStream(file).pipe(res);
});
server.listen(0,'127.0.0.1',async()=>{
 const base='http://127.0.0.1:'+server.address().port;
 let browser;
 try{
 browser=await chromium.launch({channel:'chrome'});
 for(const route of ['/','/play/']){
 const p=await browser.newPage(),types=new Set(),errors=[];
 await p.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
 p.on('response',r=>{if(r.status()===200)types.add(r.headers()['content-type'])});p.on('pageerror',e=>errors.push(e));
 await p.goto(base+route+'?ads=off');await p.click('#home-play',{timeout:5000});await p.waitForSelector('#board',{timeout:3000});
 assert(await p.isVisible('#instruction'));assert.deepEqual(errors,[]);assert.equal(p.url(),base+'/?ads=off');
 for(const t of ['text/css','application/javascript','image/png'])assert(types.has(t));
 console.log('PASS',route,'→ Play → board',...types);await p.close();
 }
 }catch(e){console.error(e);process.exitCode=1}finally{await browser?.close();server.close()}
});
