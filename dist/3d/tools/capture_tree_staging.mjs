#!/usr/bin/env node
import fs from "node:fs/promises";
import path from "node:path";
import http from "node:http";
import { fileURLToPath } from "node:url";

const scriptDir=path.dirname(fileURLToPath(import.meta.url));
const distRoot=path.resolve(process.env.SALEM_DIST_ROOT||path.join(scriptDir,"../.."));
const configPath=path.join(scriptDir,"tree_capture_spots.json");
const outputDir=path.resolve(process.env.SALEM_TREE_CAPTURE_DIR||path.join(process.cwd(),"tree-captures"));
const port=Number(process.env.SALEM_CAPTURE_PORT||4173);
const mime={".html":"text/html",".js":"text/javascript",".mjs":"text/javascript",".json":"application/json",".css":"text/css",".png":"image/png",".jpg":"image/jpeg",".jpeg":"image/jpeg",".webp":"image/webp",".glb":"model/gltf-binary",".bin":"application/octet-stream",".wasm":"application/wasm"};
const config=JSON.parse(await fs.readFile(configPath,"utf8"));
await fs.mkdir(outputDir,{recursive:true});

async function startStaticServer(){
  const server=http.createServer(async(req,res)=>{
    try{
      const pathname=decodeURIComponent(new URL(req.url,"http://127.0.0.1").pathname);
      const target=path.resolve(distRoot,"."+pathname);
      if(target!==distRoot&&!target.startsWith(distRoot+path.sep)){res.writeHead(403).end("forbidden");return;}
      const st=await fs.stat(target),file=st.isDirectory()?path.join(target,"index.html"):target;
      const body=await fs.readFile(file);res.writeHead(200,{"content-type":mime[path.extname(file)]||"application/octet-stream","cache-control":"no-store"});res.end(body);
    }catch{res.writeHead(404).end("not found");}
  });
  await new Promise((resolve,reject)=>server.listen(port,"127.0.0.1",resolve).once("error",reject));
  return server;
}

let browser,server,page;
const result={startedAt:new Date().toISOString(),baseURL:process.env.SALEM_BASE_URL||null,distRoot,shots:[],errors:[],walk:null,proofKind:"correctness/renderer telemetry only; not a Shadow PC performance certification"};
try{
  const {chromium}=await import("playwright");
  if(process.env.SALEM_CDP_URL){
    browser=await chromium.connectOverCDP(process.env.SALEM_CDP_URL);
    const context=browser.contexts()[0]||await browser.newContext({viewport:{width:1920,height:1080}});
    page=context.pages().find(candidate=>candidate.url()!=="about:blank")||context.pages()[0]||await context.newPage();
  }else{
    if(!process.env.SALEM_BASE_URL)server=await startStaticServer();
    const launch={headless:process.env.SALEM_HEADLESS!=="0",args:["--enable-webgl","--ignore-gpu-blocklist","--disable-dev-shm-usage"]};
    if(process.env.SALEM_CHROME_PATH)launch.executablePath=process.env.SALEM_CHROME_PATH;
    browser=await chromium.launch(launch);
    const context=await browser.newContext({viewport:{width:1920,height:1080},deviceScaleFactor:1});page=await context.newPage();
  }
  page.on("pageerror",error=>result.errors.push({stage:"page",message:String(error)}));
  const baseURL=process.env.SALEM_BASE_URL||(process.env.SALEM_CDP_URL?page.url():`http://127.0.0.1:${port}/3d/index.html`);
  result.baseURL=baseURL;
  if(!process.env.SALEM_CDP_URL||process.env.SALEM_BASE_URL)await page.goto(baseURL,{waitUntil:"domcontentloaded",timeout:90000});
  await page.waitForTimeout(1500);
  const hasBridge=await page.evaluate(()=>!!window.__salemTreeCapture);
  if(!hasBridge){
    result.errors.push({stage:"integration",message:"window.__salemTreeCapture is absent. The maintainer integration hook must expose gotoSpot, setSeason, renderer, and treeRenderer."});
    result.finishedAt=new Date().toISOString();
    await fs.writeFile(path.join(outputDir,"tree-capture-report.json"),JSON.stringify(result,null,2));
    console.error(result.errors.at(-1).message);
    process.exitCode=2;
  }else{
    const seasons=config.seasons;
    for(const season of seasons){
      await page.evaluate(async value=>await window.__salemTreeCapture.setSeason(value),season);
      await page.waitForTimeout(400);
      for(const spot of config.spots){
        for(const view of spot.views){
          const capture={season:season.id,spot:spot.id,view:view.id};
          try{
            await page.evaluate(async({spot,view})=>await window.__salemTreeCapture.gotoSpot(spot,view),{spot,view});
            await page.waitForTimeout(700);
            const stem=[season.id,spot.id,view.id].join("-").replace(/[^a-z0-9-]+/gi,"-").toLowerCase();
            await page.screenshot({path:path.join(outputDir,stem+".png"),fullPage:false});
            capture.telemetry=await page.evaluate(()=>{
              const bridge=window.__salemTreeCapture,render=bridge.renderer?.info?.render||{};
              return {renderer:{calls:render.calls??null,triangles:render.triangles??null,points:render.points??null,lines:render.lines??null},treeRenderer:bridge.treeRenderer?.stats?.()??null};
            });
            capture.status="captured";
          }catch(error){capture.status="failed";capture.error=String(error);result.errors.push({stage:"capture",...capture});}
          result.shots.push(capture);
        }
      }
    }
    const canWalk=await page.evaluate(()=>typeof window.__salemTreeCapture.walk==="function");
    if(canWalk){
      try{
        result.walk=await page.evaluate(async()=>{
          const b=window.__salemTreeCapture,start=performance.now();
          await b.walk({distanceMeters:300,direction:"east",durationSeconds:45});
          return {durationMs:performance.now()-start,renderer:b.renderer?.info?.render||null,treeRenderer:b.treeRenderer?.stats?.()||null};
        });
      }catch(error){result.errors.push({stage:"walk",message:String(error)});}
    }else result.walk={status:"not-run",reason:"integration bridge did not expose walk()"};
    result.finishedAt=new Date().toISOString();
    await fs.writeFile(path.join(outputDir,"tree-capture-report.json"),JSON.stringify(result,null,2));
    console.log(JSON.stringify(result,null,2));
  }
}catch(error){
  result.errors.push({stage:"launcher",message:String(error)});result.finishedAt=new Date().toISOString();
  await fs.writeFile(path.join(outputDir,"tree-capture-report.json"),JSON.stringify(result,null,2));
  console.error(String(error));process.exitCode=1;
}finally{
  if(page)await page.close().catch(()=>{});
  if(browser&&!process.env.SALEM_CDP_URL)await browser.close().catch(()=>{});
  if(server)await new Promise(resolve=>server.close(resolve));
}

/*
Shadow PC run (PowerShell):
  $env:SALEM_CDP_URL = "http://127.0.0.1:9222"
  node .\dist\3d\tools\capture_tree_staging.mjs

For local correctness-only Chromium, omit SALEM_CDP_URL. Set SALEM_CHROME_PATH if
Playwright's bundled Chromium is unavailable. The script records renderer counters
and tree budgets; an actual Epic FPS/frame-time walk must be measured on the Shadow PC.
*/
