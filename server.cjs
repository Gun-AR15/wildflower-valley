const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const files = {'/':'index.html','/index.html':'index.html','/game.html':'game.html','/horse-meadow.svg':'horse-meadow.svg','/style.css':'style.css','/game.js':'game.js','/renderer.js':'renderer.js','/vendor/three.module.js':'vendor/three.module.js','/learn.html':'learn.html','/learn.css':'learn.css','/learn.js':'learn.js','/read-aloud.js':'read-aloud.js'};
for(const name of ['horse-catalog.js','care.html','care.css','care-game.js','care-state.js'])files['/'+name]=name;
const mime = {'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml'};
const port=Number(process.env.PORT)||4183;
http.createServer((req,res)=>{
  const name=files[new URL(req.url,'http://localhost').pathname];
  if(!name){res.writeHead(404);res.end('Not found');return;}
  fs.readFile(path.join(__dirname,name),(error,data)=>{
    if(error){res.writeHead(500);res.end('Unable to load game');return;}
    res.writeHead(200,{'Content-Type':mime[path.extname(name)],'Cache-Control':'no-store'});res.end(data);
  });
}).listen(port,()=>console.log(`Wildflower Valley: http://localhost:${port}`));
