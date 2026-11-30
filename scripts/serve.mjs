import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
const files=new Map([['/','index.html'],['/index.html','index.html'],['/app.mjs','app.mjs'],['/styles.css','styles.css']]);
const contentType={'index.html':'text/html','app.mjs':'text/javascript','styles.css':'text/css'};
const args=process.argv.slice(2);
const port=Number(process.env.PORT||args[args.indexOf('--port')+1]||4173);
const dist=args.includes('--dist');
const server=createServer(async (req,res)=>{
 const filename=files.get((req.url||'/').split('?')[0]);
 if(!filename){res.writeHead(404).end();return}
 try{const bytes=await readFile(new URL('../'+(dist?'dist/':'')+filename,import.meta.url));res.writeHead(200,{'Content-Type':contentType[filename]+'; charset=utf-8','X-Content-Type-Options':'nosniff'}).end(bytes)}catch{res.writeHead(404).end()}
});
server.listen(port,'0.0.0.0',()=>console.log('City Pulse prototype serving port '+server.address().port));
