import {spawn} from "node:child_process";
import {mkdtemp,rm,readFile,writeFile} from "node:fs/promises";
import {tmpdir} from "node:os";
import {join,resolve} from "node:path";
import assert from "node:assert/strict";
const base=(process.env.TEST_URL || "http://localhost:5173").replace(/\/$/,"")+"/";
const profile=await mkdtemp(join(tmpdir(),"claw-skeleton-test-"));
const chrome=spawn(process.env.CHROME_BIN || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",["--headless=new","--disable-gpu","--remote-debugging-port=0","--no-first-run","--user-data-dir="+profile,"about:blank"],{stdio:"ignore"});
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function till(fn){for(let i=0;i<240;i++){try{const v=await fn();if(v)return v}catch{}await wait(50)}throw Error("Timeout")}
let socket;let n=0;const jobs=new Map();
try{
const port=(await till(()=>readFile(join(profile,"DevToolsActivePort"),"utf8"))).split("\n")[0];
const pages=await (await fetch("http://127.0.0.1:"+port+"/json/list")).json();
socket=new WebSocket(pages.find(p=>p.type==="page").webSocketDebuggerUrl);
await new Promise((ok,fail)=>{socket.onopen=ok;socket.onerror=fail});
socket.onmessage=({data})=>{const m=JSON.parse(data);if(jobs.has(m.id)){const {ok,fail}=jobs.get(m.id);jobs.delete(m.id);m.error?fail(Error(JSON.stringify(m.error))):ok(m.result)}};
const call=(method,params={})=>new Promise((ok,fail)=>{jobs.set(++n,{ok,fail});socket.send(JSON.stringify({id:n,method,params}))});
async function ev(expression){const r=await call("Runtime.evaluate",{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result.value;}
async function size(width,height=900){await call("Emulation.setDeviceMetricsOverride",{width,height,deviceScaleFactor:1,mobile:false});await till(()=>ev("innerWidth==="+width));await wait(120);}
async function go(path,selector){await call("Page.navigate",{url:base+path});await till(()=>ev("location.href === "+JSON.stringify(base+path)+" && document.readyState==='complete' && !!document.querySelector("+JSON.stringify(selector)+")"));}
const sel=s=> "document.querySelector("+JSON.stringify(s)+")";
const click=s=>ev(sel(s)+".click()");
const count=s=>ev("document.querySelectorAll("+JSON.stringify(s)+").length");
await call("Page.enable");await call("DOM.enable");
let checks=0;
const widths=[360,475,600,768,900,1000,1280,1366,1440,1600,1920,2500];
let lightBackground;
for(const theme of ['light','dark']){
 await call("Emulation.setEmulatedMedia",{features:[{name:"prefers-color-scheme",value:theme},{name:"prefers-reduced-motion",value:"no-preference"}]});
 await size(1440,900);
 await go("components/skeleton.html",".skeleton");await wait(300);
 assert.equal(await ev("getComputedStyle(document.documentElement).colorScheme"),theme);checks++;
 const color=await ev("getComputedStyle(document.querySelector('.skeleton')).backgroundColor");
 if(theme==="light")lightBackground=color;else assert.notEqual(color,lightBackground);
 assert.ok(color!=="rgba(0, 0, 0, 0)"&&color!=="transparent");checks++;
 assert.equal(await ev("getComputedStyle(document.querySelector('.skeleton-wave'),'::after').animationName"),"claw-skeleton-wave");checks++;
 for(const width of widths){
  await size(width);
  assert.ok(await ev("document.documentElement.scrollWidth<=innerWidth+1"),theme+" "+width+" horizontal overflow");
  const rects=await ev("Array.from(document.querySelectorAll('.skeleton')).map(e=>{const r=e.getBoundingClientRect();return {w:r.width,h:r.height,hidden:!!e.closest('[aria-hidden=true]'),tab:e.tabIndex}})");
  assert.ok(rects.length>20&&rects.every(r=>r.w>0&&r.h>0&&r.hidden&&r.tab===-1),theme+" "+width+" invalid shape");
  assert.ok(await ev("[...document.querySelectorAll('.skeleton-circle')].every(e=>{const r=e.getBoundingClientRect();return Math.abs(r.width-r.height)<1})"));
  assert.equal(await ev("getComputedStyle(document.querySelector('.skeleton')).height"),"72px");
  assert.ok(await ev("[...document.querySelectorAll('.skeleton')].every(e=>!!e.closest('[aria-busy=true]'))"));
  checks+=5;
 }
 await size(1440,900);
 assert.ok(await ev("(()=>{const e=document.querySelector('.skeleton-text.w-80'),p=e.parentElement,s=getComputedStyle(p);return Math.abs(e.getBoundingClientRect().width-(p.clientWidth-parseFloat(s.paddingLeft)-parseFloat(s.paddingRight))*.8)<2})()"));checks++;
 const a=await ev("getComputedStyle(document.querySelector('.skeleton-wave'),'::after').transform");await wait(300);
 assert.notEqual(await ev("getComputedStyle(document.querySelector('.skeleton-wave'),'::after').transform"),a);checks++;
 const custom=await ev("(()=>{const e=document.createElement('div');e.className='skeleton';e.style.cssText='--skeleton-width: 90px; --skeleton-height: 25px; --skeleton-background-color: rgb(30, 40, 50)';document.body.append(e);const r=e.getBoundingClientRect(),s=getComputedStyle(e),result={w:r.width,h:r.height,c:s.backgroundColor};e.remove();return result})()");
 assert.deepEqual(custom,{w:90,h:25,c:"rgb(30, 40, 50)"});checks++;
 await call("Emulation.setEmulatedMedia",{features:[{name:"prefers-color-scheme",value:theme},{name:"prefers-reduced-motion",value:"reduce"}]});
 assert.equal(await ev("getComputedStyle(document.querySelector('.skeleton-wave'),'::after').animationName"),"none");
 assert.equal(await ev("getComputedStyle(document.querySelector('.skeleton-wave'),'::after').display"),"none");checks+=2;
 if(process.env.QA_SCREENSHOTS){
  for(const [w,id] of [[1440,"product"],[1440,"profile"],[360,"product"],[360,"table"]]){
   await size(w);await ev("document.getElementById("+JSON.stringify(id)+").scrollIntoView({block:'start',behavior:'instant'})");await wait(300);
   const png=await call("Page.captureScreenshot",{format:"png"});
   await writeFile(join(process.env.QA_SCREENSHOTS,"claw-skeleton-"+theme+"-"+w+"-"+id+".png"),Buffer.from(png.data,"base64"));
  }
 }
}
await size(1440,900);await go("components/index.html","aside");
assert.ok(await ev("!!document.querySelector('aside a[href=\"./skeleton.html\"]')"));
await click('aside a[href="./skeleton.html"]');await till(()=>ev("location.pathname.endsWith('/components/skeleton.html')&&!!document.querySelector('.skeleton')"));checks+=2;
console.log("PASS",checks,"Skeleton browser checks");
}finally{socket?.close();chrome.kill();await wait(150);await rm(profile,{recursive:true,force:true}).catch(()=>{});}
