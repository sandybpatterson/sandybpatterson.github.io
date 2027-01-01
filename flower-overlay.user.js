// ==UserScript==
// @name Everyone Draw Flower Overlay Guide
// @namespace sandys
// @version 2.0
// @description One-time manual overlay for Trenton's three flowers. You place every pixel yourself; no auto drawing.
// @match https://everyonedraw.com/*
// @grant none
// ==/UserScript==
(function(){
'use strict';
// ---- hardcoded one-time design/spot ----
const ORIGIN={x:147,y:563}; // design top-left world cell; bottom row y=598, black border y=599
const ROWS=["........................................................", ".......................YW.........Y.....................", "...W..................yWWWY.yY.YYYyY....................", "..WWW..P..........P....yWY.YyYYYYyY...............W.....", "...W..p.P.P.pP.PPPpP..Y.y.YYYYYYyYY....W.........WWW....", ".......p.P.PpPPPPpW....Y.y.OOOYyYYY...WWW.U.uU.UUUWU....", "......P.p.PPPPPPpWWW....YYoooDOYYY.....W.U.UuUUUUuU.....", ".......P.p.YYYPpPPW...YYYOoooOOOYYY...U.u.UUUUUUuUU.....", "........PPyyyDYPPP....yyyOooDOOOYyy....U.u.WWWUuUUU.....", "......PPPYyyyYYYPPP....YYODOOODOYY......UUYYYDWUUU......", "......pppYyyDYYYPpp....YYYODOOO.Y.Y...UUUWYYYWWWUUU.....", ".......PPYDYYYDYPP.....YYyYOOOYy.Y....uuuWYYDWWWUuu.....", ".......PPPYDYYY.P.P...YYyYYYyYY.y.Y....UUWDWWWDWUU......", ".......PPpPYYYPp.P....YyYYYYyY.Y.y.Y...UUUWDWWW.U.U.....", "......PPpPPPpPP.p.P...yYY...yY..Y.y....UUuUWWWUu.U......", "......PpPPPPpP.P.p.P........Gg........UUuUUUuUU.u.U.....", "......pPP...pP..P.pppp......Gg........UuUUUUuU.U.u.U....", "............Gg....ppppp.....Gg........uUU...uU..U.u.....", "............Gg....ppWpp.....Gg.....BBB......Gg..........", "............Gg....ppppp.....Gg....BBBBB.....Gg..........", "....YYY.....Gg.....ppp......Gg....BBWBB.....Gg..........", "...YYYYY....Gg......G.......Gg....BBBBB.....Gg....ppp...", "...YYWYY....Gg......G.......Gg.....BBB......Gg...ppppp..", "...YYYYY....Gg......G.......Gg......G.......Gg...ppWpp..", "....YYY.....Gg......G.......Gg......G.......Gg...ppppp..", ".....GLL....Gg......G.LL....Gg......G.LL....Gg....ppp...", ".....GGGLL..Gg......G.GGLL..Gg......G.GGLL..Gg.....G....", ".....G..GGLLGg....LLG...GGLLGg....LLG...GGLLGg....LG....", ".....G....GGGg..LLGGG.....GGGg..LLGGG.....GGGg..LLGG....", ".....G......GgLLGG..G.......GgLLGG..G.......GgLLGG.G....", ".....G......GgGG....G.......GgGG....G.......GgGG...G....", ".....G......Gg......G.......Gg......G.......Gg.....G....", ".....G......Gg......G.......Gg......G.......Gg.....G....", "L...L...L...L...L...L...L...L...L...L...L...L...L...L...", "LGGLGGLGGLGGLGGLGGLGGLGGLGGLGGLGGLGGLGGLGGLGGLGGLGGLGGLG", "gggggggggggggggggggggggggggggggggggggggggggggggggggggggg"];
// site web palette (16 colors), verified from site JS: .swatch.active, --color
const PALETTE=['#000000','#1D2B53','#7E2553','#5F574F','#AB5236','#008751','#83769C','#FF004D','#FF77A8','#29ADFF','#FFA300','#C2C3C7','#00E436','#FFCCAA','#FFEC27','#FFF1E8'];
const PAL_NAMES=['black','dark blue','maroon purple','grey','brown','dark green','lavender purple','red-pink','light pink','blue','orange','light grey','bright green','peach','yellow','cream white'];
const MAP={P:7,p:8,Y:14,y:14,U:2,u:6,O:4,D:4,o:10,W:15,G:12,L:12,g:5,B:9};
const ORDER=[7,8,14,2,6,4,10,15,9,12,5]; // color by color
const pixels=[];
ORDER.forEach(pi=>ROWS.forEach((r,y)=>[...r].forEach((ch,x)=>{if(MAP[ch]===pi)pixels.push({x,y,pi,wx:ORIGIN.x+x,wy:ORIGIN.y+y})})));
// ---- pure mapping (tested in node) ----
function parseUrl(path){const m=String(path).match(/^\/(\d+(?:\.\d+)?)\/(-?\d+)\/(-?\d+)\/?$/);return m?{zoom:+m[1],cx:+m[2],cy:+m[3]}:null}
function worldToScreen(wx,wy,cam,rect){return{x:rect.left+rect.width/2+(wx-cam.cx)*cam.zoom,y:rect.top+rect.height/2+(wy-cam.cy)*cam.zoom}}
function screenToWorld(sx,sy,cam,rect){return{x:cam.cx+(sx-rect.left-rect.width/2)/cam.zoom,y:cam.cy+(sy-rect.top-rect.height/2)/cam.zoom}}
function nextPixel(done,selectedPi){let first=null;for(let k=0;k<pixels.length;k++){if(done.has(k))continue;if(!first)first=k;if(pixels[k].pi===selectedPi)return k}return first}
if(typeof module!=='undefined'&&module.exports){module.exports={parseUrl,worldToScreen,screenToWorld,nextPixel,pixels,ORIGIN,PALETTE};return}
// ---- state ----
let done=new Set(JSON.parse(localStorage.flowerOverlayDone||'[]'));
let manualPi=7, detectedPi=null, flashOn=true, waitingUntil=0;
let cam=parseUrl(location.pathname)||{zoom:31,cx:182,cy:563};
let nudge=JSON.parse(localStorage.flowerOverlayNudge||'{"x":0,"y":0}');
let lastInteract=0, dragging=null;
const cv=document.createElement('canvas');
Object.assign(cv.style,{position:'fixed',left:'0',top:'0',zIndex:999998,pointerEvents:'none',opacity:.55,imageRendering:'pixelated'});
document.body.appendChild(cv);
const bar=document.createElement('div');
Object.assign(bar.style,{position:'fixed',left:'12px',bottom:'12px',zIndex:999999,background:'#121217',color:'#fff',border:'2px solid #e3ac1e',padding:'10px',font:'14px system-ui',maxWidth:'380px',lineHeight:'1.35'});
bar.innerHTML=`<b>Flower overlay v2</b><div id=fg-status></div><div id=fg-next style="font-size:17px"></div>
<div id=fg-colors></div>
Opacity <input id=fg-op type=range min=10 max=90 value=55>
Timeout sec <input id=fg-wait type=number value=5 style="width:55px"><br>
<button id=fg-done>Done (N)</button> <button id=fg-back>Back</button> <button id=fg-hide>Hide</button> <button id=fg-reset>Reset</button> <button id=fg-align>Align</button><br>
<small>Flashing square = place that pixel yourself. Arrow keys nudge overlay 1 cell if off. Scroll/zoom: overlay follows.</small>`;
document.body.appendChild(bar);
const $=id=>bar.querySelector('#'+id);
// fallback color buttons (used only if .swatch.active not found)
ORDER.forEach(pi=>{const b=document.createElement('button');b.textContent=PAL_NAMES[pi];b.style.background=PALETTE[pi];b.style.color=(pi===14||pi===15||pi===8)?'#000':'#fff';b.style.margin='2px';b.onclick=()=>{manualPi=pi;draw()};$('fg-colors').appendChild(b)});
function canvasRect(){
 let best=null,bestArea=0;
 document.querySelectorAll('canvas').forEach(c=>{const r=c.getBoundingClientRect();const a=r.width*r.height;if(a>bestArea&&r.width>200){bestArea=a;best=r}});
 return best||{left:0,top:0,width:innerWidth,height:innerHeight};
}
function detectColor(){
 const el=document.querySelector('.swatch.active');
 if(!el){detectedPi=null;return}
 const raw=(el.style.getPropertyValue('--color')||getComputedStyle(el).getPropertyValue('--color')||'').trim().toUpperCase();
 const idx=PALETTE.findIndex(c=>c.toUpperCase()===raw);
 detectedPi=idx>=0?idx:null;
}
function selectedPi(){return detectedPi===null?manualPi:detectedPi}
function draw(){
 detectColor();
 const rect=canvasRect();
 cv.width=innerWidth;cv.height=innerHeight;
 const ctx=cv.getContext('2d');ctx.clearRect(0,0,cv.width,cv.height);
 const sel=selectedPi(), nk=nextPixel(done,sel), np=nk===null?null:pixels[nk];
 pixels.forEach((p,k)=>{
  const s=worldToScreen(p.wx+nudge.x,p.wy+nudge.y,cam,rect);
  if(s.x<-cam.zoom||s.y<-cam.zoom||s.x>innerWidth||s.y>innerHeight)return;
  ctx.fillStyle=done.has(k)?'rgba(0,0,0,.65)':PALETTE[p.pi];
  ctx.fillRect(s.x,s.y,cam.zoom,cam.zoom);
 });
 if(np){
  const s=worldToScreen(np.wx+nudge.x,np.wy+nudge.y,cam,rect);
  if(flashOn){ctx.fillStyle='#ffffff';ctx.fillRect(s.x,s.y,cam.zoom,cam.zoom);ctx.fillStyle=PALETTE[np.pi];const inset=Math.max(2,cam.zoom*.22);ctx.fillRect(s.x+inset,s.y+inset,cam.zoom-2*inset,cam.zoom-2*inset)}
  ctx.strokeStyle=flashOn?'#ffffff':'#000000';ctx.lineWidth=3;ctx.strokeRect(s.x+1,s.y+1,cam.zoom-2,cam.zoom-2);
  ctx.strokeStyle=flashOn?'#000000':'#ffffff';ctx.lineWidth=1;ctx.strokeRect(s.x+4,s.y+4,Math.max(1,cam.zoom-8),Math.max(1,cam.zoom-8));
 }
 const waitLeft=Math.max(0,Math.ceil((waitingUntil-Date.now())/1000));
 $('fg-status').textContent=`Zoom ${Math.round(cam.zoom)} · cell ${Math.round(cam.zoom)}px · center (${Math.round(cam.cx)},${Math.round(cam.cy)}) · anchor (${ORIGIN.x+nudge.x},${ORIGIN.y+nudge.y}) · ${done.size}/${pixels.length} done`;
 $('fg-next').innerHTML=np?(np.pi===sel?
   `Selected: <b>${PAL_NAMES[sel]}</b>${detectedPi===null?' (tap color below if wrong)':''}<br>Place flashing pixel at world (${np.wx+nudge.x},${np.wy+nudge.y})${waitLeft?' · wait '+waitLeft+'s':''}`:
   `Selected: <b>${PAL_NAMES[sel]}</b> — switch to <b>${PAL_NAMES[np.pi]}</b> in right palette`):
   'Finished!';
 localStorage.flowerOverlayDone=JSON.stringify([...done]);
 localStorage.flowerOverlayNudge=JSON.stringify(nudge);
}
function advance(){
 const nk=nextPixel(done,selectedPi());if(nk===null)return;
 done.add(nk);waitingUntil=Date.now()+(+$('fg-wait').value||0)*1000;draw();
}
$('fg-done').onclick=advance;
$('fg-back').onclick=()=>{const a=[...done];if(a.length)done.delete(a[a.length-1]);draw()};
$('fg-hide').onclick=()=>{cv.style.display=cv.style.display==='none'?'':'none'};
$('fg-reset').onclick=()=>{done.clear();draw()};
$('fg-align').onclick=()=>{const u=parseUrl(location.pathname);if(u)cam=u;draw()};
$('fg-op').oninput=e=>cv.style.opacity=e.target.value/100;
addEventListener('keydown',e=>{
 if(e.target.tagName==='INPUT')return;
 if(e.key.toLowerCase()==='n')advance();
 const step={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
 if(step){nudge.x+=step[0];nudge.y+=step[1];e.preventDefault();draw()}
});
// follow pan/zoom between debounced URL updates
addEventListener('wheel',e=>{
 if(e.target.closest&&e.target.closest('#fg-colors'))return;
 const rect=canvasRect(), before=screenToWorld(e.clientX,e.clientY,cam,rect);
 const nz=Math.max(1,cam.zoom-0.01*e.deltaY), ratio=nz/cam.zoom;
 cam={zoom:nz,cx:before.x-(before.x-cam.cx)/ratio,cy:before.y-(before.y-cam.cy)/ratio};
 lastInteract=Date.now();draw();
},{passive:true});
addEventListener('mousedown',e=>{if(!bar.contains(e.target))dragging={x:e.clientX,y:e.clientY,moved:false}});
addEventListener('mousemove',e=>{
 if(!dragging)return;
 const dx=e.clientX-dragging.x,dy=e.clientY-dragging.y;
 if(Math.abs(dx)+Math.abs(dy)>3)dragging.moved=true;
 if(dragging.moved){cam.cx-=dx/cam.zoom;cam.cy-=dy/cam.zoom;dragging.x=e.clientX;dragging.y=e.clientY;lastInteract=Date.now();draw()}
});
addEventListener('mouseup',e=>{
 const wasDrag=dragging&&dragging.moved;dragging=null;
 if(wasDrag||bar.contains(e.target))return;
 // his manual click: auto-advance only if it landed on flashing cell with right color
 const nk=nextPixel(done,selectedPi());if(nk===null)return;const np=pixels[nk];
 if(np.pi!==selectedPi())return;
 const w=screenToWorld(e.clientX,e.clientY,cam,canvasRect());
 if(Math.floor(w.x)===np.wx+nudge.x&&Math.floor(w.y)===np.wy+nudge.y)setTimeout(advance,350);
});
addEventListener('popstate',()=>{const u=parseUrl(location.pathname);if(u)cam=u;draw()});
setInterval(()=>{
 flashOn=!flashOn;
 const u=parseUrl(location.pathname);
 if(u&&Date.now()-lastInteract>1300&&(Math.abs(u.cx-cam.cx)>0.6||Math.abs(u.cy-cam.cy)>0.6||Math.abs(u.zoom-cam.zoom)>0.6))cam=u;
 draw();
},400);
draw();
})();
