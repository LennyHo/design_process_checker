// node check/pairs.mjs   Measures each Vue part beside its React twin, in a clean Chrome. Needs both Storybooks running (6006 and 6007).
import { spawn } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new','--remote-debugging-port=9334',`--user-data-dir=${mkdtempSync(join(tmpdir(),'pairs-'))}`,'--force-device-scale-factor=2','--window-size=1000,800','--no-first-run','about:blank'],{stdio:'ignore'});
const wait=(ms)=>new Promise(r=>setTimeout(r,ms));
const R=(id,args='')=>`http://localhost:6006/iframe.html?viewMode=story&id=components-${id}&globals=${G}${args&&'&args='+args}`;
const V=(id,args='')=>`http://localhost:6007/iframe.html?viewMode=story&id=${id}&globals=${G}${args&&'&args='+args}`;
let G='theme:rea;device:phone';
let bad=0,n=0;const results=[];
try{
 let page;for(let i=0;i<40&&!page;i++){await wait(250);page=await fetch('http://127.0.0.1:9334/json').then(r=>r.json()).then(l=>l.find(t=>t.type==='page')).catch(()=>null)}
 const ws=new WebSocket(page.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
 let id=0;const open=new Map();ws.onmessage=m=>{const d=JSON.parse(m.data);open.get(d.id)?.(d)};
 const send=(method,params={})=>new Promise((r,no)=>{open.set(++id,r);setTimeout(()=>no(new Error('No answer from Chrome: '+method)),20000).unref();ws.send(JSON.stringify({id,method,params}))});
 const run=async e=>(await send('Runtime.evaluate',{expression:e,returnByValue:true,awaitPromise:true})).result?.result?.value;
 const look=async(url,sel,state)=>{
  await send('Page.navigate',{url});
  for(let i=0;i<75;i++){await wait(200);if(await run(`!!document.querySelector(${JSON.stringify('#storybook-root '+sel)})`))break}
  await run('document.fonts.ready.then(()=>1)');await wait(500);
  await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:900,y:700});await run(`document.activeElement?.blur()`);
  const box=await run(`(()=>{const r=document.querySelector(${JSON.stringify('#storybook-root '+sel)}).getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}})()`);
  if(state==='hover')await send('Input.dispatchMouseEvent',{type:'mouseMoved',...box});
  if(state==='focus'){await run('document.activeElement?.blur();getSelection().removeAllRanges()');await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Tab',code:'Tab',windowsVirtualKeyCode:9});}
  await wait(400);
  return run(`(()=>{const c=document.createElement('canvas').getContext('2d',{willReadFrequently:true});const rgb=v=>{c.clearRect(0,0,1,1);c.fillStyle=v;c.fillRect(0,0,1,1);return [...c.getImageData(0,0,1,1).data].join()};
   const e=document.querySelector(${JSON.stringify('#storybook-root '+sel)}),s=getComputedStyle(e),r=e.getBoundingClientRect();const f=document.activeElement===e;
   const sh=s.boxShadow.split(/,(?![^(]*\\))/).filter(x=>x.trim()!=='none'&&!/ 0px 0px 0px 0px( inset)?$/.test(x)).map(x=>x.trim()).join();
   return {text:e.textContent.trim(),w:+r.width.toFixed(1),h:+r.height.toFixed(1),font:s.fontFamily,size:s.fontSize,weight:s.fontWeight,line:s.lineHeight,color:rgb(s.color),bg:rgb(s.backgroundColor),padding:s.padding,radius:s.borderTopLeftRadius,border:s.borderTopWidth+' '+(s.borderTopWidth==='0px'?'':rgb(s.borderTopColor)),opacity:s.opacity,shadow:sh,cursor:s.cursor,...(${JSON.stringify(state||'')}==='focus'?{focused:f,outline:s.outlineWidth+s.outlineStyle+rgb(s.outlineColor)+s.outlineOffset}:{})}})()`);
 };
 const pair=async(name,a,b,state)=>{const x=await look(a[0],a[1],state),y=await look(b[0],b[1],state);const d=Object.keys(x).filter(k=>x[k]!==y[k]);n+=Object.keys(x).length;bad+=d.length;results.push({name,state:state??'',values:Object.keys(x).length,differences:d.map(k=>({spec:k,react:x[k],vue:y[k]}))});console.log((d.length?'DIFF ':'same ')+name+(state?' / '+state:'')+' "'+x.text.slice(0,24)+'" '+x.w+'x'+x.h+d.map(k=>`\n     ${k}: react ${x[k]} | vue ${y[k]}`).join(''))};
 const bs='[data-slot=base]';
 for(const size of ['sm','md'])for(const [r,v] of [['neutral','neutral'],['accent','info'],['success','success'],['warning','warning'],['danger','error']])
  await pair(`badge ${r} ${size}`,[R('badge--'+r,'size:'+size),'span'],[V('badge--default',`size:${size};color:${v};label:`+({neutral:'Vegetarian',accent:'New',success:'Open',warning:'Spicy',danger:'Closed'})[r]),bs]);
 const btn={primary:['primary','solid','Place+order'],secondary:['neutral','outline','Add+note'],ghost:['primary','ghost','View+menu'],danger:['error','solid',null]};
 for(const r in btn){const [c,va]=btn[r];
  const label=encodeURIComponent((await look(R('button--'+r),'button')).text).replace(/%20/g,'+');
  for(const size of ['sm','md','lg'])await pair(`button ${r} ${size}`,[R('button--'+r,'size:'+size),'button'],[V('button--outline',`size:${size};color:${c};variant:${va};label:${label}`),'button']);
  for(const st of ['hover','focus'])await pair(`button ${r} md`,[R('button--'+r),'button'],[V('button--outline',`color:${c};variant:${va};label:${label}`),'button'],st);
  await pair(`button ${r} disabled`,[R('button--'+r,'disabled:!true'),'button'],[V('button--outline',`disabled:!true;color:${c};variant:${va};label:${label}`),'button']);}
 for(const [n,r,v] of [['filled','filled','soft'],['title only','title-only','title-only']])for(const [part,a,b] of [['','[class*=root]','[data-slot=root]'],[' title','[class*=title]','[data-slot=title]'],...(r==='filled'?[[' text','[class*=subtitle]','[data-slot=description]']]:[])])
  await pair(`card ${n}${part}`,[R('card--'+r),a],[V('card--'+v),b]);
 for(const d of ['none','up','down'])await pair('change badge '+d,[R('change-badge--'+d),'span'],[V('changebadge--'+d),bs]);
 await pair('photo tag',[R('photo-tag--default'),'span'],[V('phototag--default'),bs]);
 await pair('photo tag new',[R('photo-tag--new'),'span'],[V('phototag--new'),bs]);
 for(const st of ['hover','focus'])await pair('launch card',[R('launch-card--live-match'),'a'],[V('launchcard--default'),'a'],st);
 for(const s of ['no-sales-data','price-up'])await pair('launch card '+s,[R('launch-card--'+s),'a'],[V('launchcard--'+s),'a']);
 G='theme:rea;device:desktop';await pair('launch card desktop',[R('launch-card--live-match'),'a'],[V('launchcard--default'),'a']);
 ws.close();
}finally{chrome.kill()}
console.log(`${n} values, ${bad} different`);writeFileSync(new URL('./pairs.json',import.meta.url),JSON.stringify({takenOn:new Date().toISOString().slice(0,10),results},null,1)+'\n');process.exit(0);
