import './build.mjs'
import {createServer} from 'node:http'
import {readFileSync, mkdirSync} from 'node:fs'
import {DatabaseSync} from 'node:sqlite'
import {extname} from 'node:path'
mkdirSync('data',{recursive:true})
const sqlite=new DatabaseSync('data/diary.sqlite')
sqlite.exec('CREATE TABLE IF NOT EXISTS care(owner TEXT PRIMARY KEY,revision INTEGER NOT NULL,data TEXT NOT NULL)')
const port=8787,host='127.0.0.1:'+port
const mime={'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.webp':'image/webp','.gz':'application/octet-stream','.json':'application/json','.webmanifest':'application/manifest+json'}
createServer(async(req,res)=>{
 const send=(code,data)=>{res.writeHead(code,{'content-type':'application/json','cache-control':'no-store'});res.end(JSON.stringify(data))}
 try{
 if(req.headers.host!==host||(req.headers.origin&&req.headers.origin!=='http://'+host))return send(403,{})
 const path=new URL(req.url,'http://'+host).pathname
 if(path.startsWith('/api/')){
 let raw=''
 req.setEncoding('utf8')
 for await(const chunk of req){raw+=chunk;if(raw.length>4400000)return send(413,{})}
 if(req.method==='POST'&&req.headers['x-glyco']!=='1')return send(403,{})
 if(path!=='/api/care')return send(404,{})
 const user='demo'
 const row=sqlite.prepare('SELECT * FROM care WHERE owner=?').get(user)
 if(req.method==='GET')return send(200,{revision:row?.revision||0,data:row?JSON.parse(row.data):null})
 const {revision,data}=JSON.parse(raw)
 if(!data?.profile||revision!==(row?.revision||0))return send(409,{})
 sqlite.prepare('INSERT OR REPLACE INTO care VALUES(?,?,?)').run(user,revision+1,JSON.stringify(data))
 return send(200,{revision:revision+1})
 }
 const file=path==='/'?'/index.html':path
 if(!/^\/[\w.-]+(?:\/[\w.-]+)*$/.test(file)||file.includes('..')||!mime[extname(file)])return send(404,{})
 const bytes=readFileSync('dist'+file)
 res.writeHead(200,{'content-type':mime[extname(file)],'x-content-type-options':'nosniff','cache-control':'no-cache'})
 res.end(bytes)
 }catch(e){send(e.code==='ENOENT'?404:400,{error:'Request failed'})}
}).listen(port,'127.0.0.1',()=>console.log('GlycoSaathi running at http://'+host))
