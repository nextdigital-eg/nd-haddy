import fs from 'node:fs';
let ws,id=0;const pending=new Map();
function send(m,p={}){const i=++id;ws.send(JSON.stringify({id:i,method:m,params:p}));return new Promise((res,rej)=>{pending.set(i,{res,rej});setTimeout(()=>{if(pending.has(i)){pending.delete(i);rej(new Error('t'))}},20000)})}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const l=await(await fetch('http://127.0.0.1:9222/json/list')).json();const pg=l.find(t=>t.type==='page');
ws=new WebSocket(pg.webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j});
ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&pending.has(m.id)){const q=pending.get(m.id);pending.delete(m.id);m.error?q.rej(new Error('e')):q.res(m.result)}};
await send('Page.enable');await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:3,mobile:true});
await send('Page.navigate',{url:'file:///workspace/haddy/index.html'});await sleep(900);
const box=await send('Runtime.evaluate',{expression:'JSON.stringify(document.querySelector(".chips").getBoundingClientRect())',returnByValue:true});
const b=JSON.parse(box.result.value);
const r=await send('Page.captureScreenshot',{format:'png',clip:{x:b.x-4,y:b.y-4,width:b.width+8,height:b.height+8,scale:1},captureBeyondViewport:true});
fs.writeFileSync('/workspace/haddy/chips.png',Buffer.from(r.data,'base64'));
console.log('chips',Math.round(b.width),Math.round(b.height));ws.close();
