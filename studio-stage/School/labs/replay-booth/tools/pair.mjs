#!/usr/bin/env node
// Optional two-device race. Nothing is stored. Without an address this stays on loopback.
import {createServer} from "node:http";
import {readFile} from "node:fs/promises";
import {once} from "node:events";
import {isIPv4} from "node:net";
import {extname,resolve} from "node:path";
import {fileURLToPath} from "node:url";

const types = {
  ".js":"text/javascript; charset=utf-8",".zip":"application/zip",
  ".mjs":"text/javascript; charset=utf-8",".css":"text/css",".svg":"image/svg+xml",
  ".html":"text/html; charset=utf-8",".md":"text/plain; charset=utf-8",
  ".ttf":"font/ttf",".woff2":"font/woff2",".txt":"text/plain; charset=utf-8",
  ".json":"application/json", ".ipynb":"application/x-ipynb+json", ".py":"text/plain; charset=utf-8"
};

const base=new URL("../",import.meta.url);
const allowed=/^(?:index\.html|mark\.svg|reply\/(?:index\.html|studio\.css|local-view\.js)|decisions\/(?:README\.md|missing_reply\.(?:py|ipynb))|relay\.html|lantern-cup\.zip|relay\/(?:cup\.css|local-app\.js|compare\.js)|README\.md|practice\.mjs|more\.css|replay-booth\.zip|practice\/(?:practice\.css|index\.html|material\.js|practice\.js|runner\.html)|(?:lab|fonts|starter)\/[\w.-]+|lessons\/(?:\d\d\.md|figures\/[\w-]+\.svg))$/;
const kinds=new Set(["hello","welcome","ready","begin","frame","stroke","seen","recording","bye"]);

export function localAddress(address) {
  if(!isIPv4(address)) return false;
  const [a,b] = address.split(".").map(Number);
  return address==="127.0.0.1" || a===10 || (a===192 && b===168) || (a===172 && b>=16 && b<=31);
}

async function asset(path,res) {
  const file=path.slice(1) || "index.html";
  const type=types[extname(file)];
  if (!type || !allowed.test(file)) return res.writeHead(404).end();
  try {
    const bytes=await readFile(new URL(file,base));
    res.writeHead(200,{"Content-Type":type}).end(bytes);
  }catch{
    res.writeHead(404).end();
  }
}

// The paired scoring exercise has no notes, chat or file fields. Its messages
// carry only a printed replay setting and a player's numbered choice.
function decision(data) {
  return data?.kind==="decision" && Object.keys(data).length===5 &&
    ["runner","scorer"].includes(data.seat) &&
    ["hello","state","call","bye"].includes(data.intent) &&
    typeof data.setup==="string" && /^(?:OWL1-[CG][SD][LI][EPR]|DESK1-[CG][SD][LI]T)[0-3]$/.test(data.setup) &&
    (data.point===null || (Number.isInteger(data.point) && data.point>=0 && data.point<=3));
}

async function relay(req,res,listeners) {
  if(req.headers["content-type"]!=="application/json") return res.writeHead(415).end();
  let text="";
  req.setEncoding("utf8");
  for await (const part of req) {
    text+=part;
    if(text.length>140000) return res.writeHead(413).end();
  }
  const data=JSON.parse(text);
  if (!kinds.has(data?.kind) && !decision(data)) return res.writeHead(400).end();
  for (const listener of listeners) listener.write("data: "+JSON.stringify(data)+"\n\n");
  res.writeHead(204).end();
}

export async function serve({address="127.0.0.1",port=0}={}) {
  if(!localAddress(address)) throw Error("Use 127.0.0.1 or one local IPv4 address from your private network.");
  if(!Number.isInteger(port) || port<0 || port>65535) throw Error("Choose a valid port.");
  const rooms=new Map();
  const server=createServer(async(req,res)=>{
    res.setHeader("Cache-Control","no-store");
    res.setHeader("X-Content-Type-Options","nosniff");
    const host=address+":"+server.address().port;
    if(req.headers.host!==host || (req.headers.origin && req.headers.origin!=="http://"+host)) return res.writeHead(403).end();
    try {
      const url=new URL(req.url,"http://"+host);
      const code=url.pathname.match(/^\/room\/([A-Z2-9]{6})$/)?.[1];
      if(!code) {
        if (req.method!=="GET") return res.writeHead(405).end();
        return await asset(url.pathname,res);
      }
      const listeners=rooms.get(code) ?? new Set();
      if(req.method==="POST") return await relay(req,res,listeners);
      if(req.method!=="GET") return res.writeHead(405).end();
      if(listeners.size>=2 || (!rooms.has(code) && rooms.size>=16)) return res.writeHead(409).end();
      rooms.set(code,listeners);
      listeners.add(res);
      res.writeHead(200,{"Content-Type":"text/event-stream","Connection":"keep-alive"});
      res.write(": ready\n\n");
      res.on("close",()=>{
        listeners.delete(res);
        if(!listeners.size) rooms.delete(code);
      });
    } catch {
      if(!res.headersSent) res.writeHead(400);
      res.end();
    }
  });
  server.listen(port,address);
  await once(server,"listening");
  const url="http://"+address+":"+server.address().port+"/?relay=1";
  function close() {
    for(const listeners of rooms.values()) for(const client of listeners) client.end();
    server.close();
    server.closeAllConnections();
  }
  return {url,close};
}

if(process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  const [address="127.0.0.1",port="8460"]=process.argv.slice(2);
  try {
    const room=await serve({address,port:Number(port)});
    console.log("Open "+room.url+"#race on both screens. Choose Two screens.");
    console.log("The missing reply · "+new URL("/reply/index.html?relay=1#pair/OWL1-GDLE3",room.url));
    console.log("The relay is for a trusted private network. Stop it with Ctrl+C.");
  } catch(e) {
    console.error(e.message);
    process.exitCode=1;
  }
}
