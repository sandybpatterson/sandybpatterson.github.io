// ==UserScript==
// @name Everyone Draw Flower Overlay Guide
// @namespace sandys
// @version 4.0
// @description Manual overlay designs for Trenton's flowers. You place every pixel yourself; no auto drawing.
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
// Calla bundle 80x96: hex digit = palette index, '.' = skip background (3771 pixels)
const CALLA_ROWS=["................................................................................", "................................................................................", "................................................................................", "................................................................................", "................................................................................", "................................................................................", ".......................................52225....................................", "..................................2228dfffdd822..........0555...................", "...............................22ddffffdfddffdd2.......05ccc....................", ".............................58dffffdddfddff82582....05cccc0....................", "..............0............28dfffddddddddff82...52..5ccc5cc.....................", "...............228ddc2....5dffffdddd8ddddff2......05cc555c5.....................", "..............cfffffff22.28ffdfd8dd8888ddfd2.50..05ccc55cc5.....................", "...........22dffffffffff22dfddd88888888dff8.050.05cc555ccc.....22...............", ".........28fffffffffffffffddddd8888888dfff2.c5.0555c555c50..252222252.....2.....", ".......5dffffffffffffffffff88d8888222dfff8.5c5.5555555c5..22222222222252522.....", ".......8fffffffffffffffffffd88888828fffd2.5c500555555cc5.28222222222222222......", ".......8dffffffffffffffffff8888228fffd88..550055c5555c5028222222222222222.......", ".......5dfffffff88dffffffff82828ffd88882.5552dffffd8555028222222525522222.......", "........dfffffff888ddfffff88828888888882055dfffffffff25.282525255552222225......", "........dfffffffd888dddff88888888ddddd8505dffdddddddff2.5822225528c25222222.....", "........dffffffff8888dfdd22dfd88ddddd8852fffddddddddffd222852222c8c252222222....", "........8ffffddddd288fddfc.22ddd8dddd888ffdddddd88dddfffd2282222885255222225....", "........5fffffffffd8dddff800.28dd8ddd8dffddddd8828d8dffff22822258c2225222222....", ".........5dffffffffffffdfd550288dd8dd8ffddd88828828dddddff52222c852225522222....", "...0.......5552ddddddddddd55502dddd8d8ffd8282228828d8ddfff22222cc222252222222...", "...55..........5ddddddddddc550288dd8888fd222222822828dffff522222222522222225....", "....cc55cc5500..5dfddffffd8555528cf8cc5df822228822228dfff8222222288822222552....", ".....ccccccc5555.5dddddffdd55cc58c88cc02dfd222882222dfffd22252222222225222......", "......5c5555c5555cdffdddddd55505ccc8550022dd2282228fffff2.55255252222...........", "......055c5555cdffffffffdd855500555555050222d88dffffffd2525222222522............", ".......055555dfffffffffffdc50cc5288d855005888ddfffdd825552222222222.............", "........55cdffffffffffffff85008dfffffdd825822222222200550222222222.....000555...", "........2dffffffffffffffffd552dfdddfffffd228888882255c55025222225.055555cccc5...", "........8fffffffffffffffffd52dffdddddfffff88dddd88205555255222250555c5c5ccc5....", ".......2ffffffffdffdffffff82dddddd88ddddffd2dddd8205552525522520555c5cc5cc5.....", ".......8fffffffd88dfddddff88ddfd8d888ddddff88dd822288dfdd2522225555c5c5ccc0.....", "......cfffffffff8888dddff88ddd8dd888888ddff88dd828fddd8ddd82500555555555c5......", "......dfffffffffd8888ddfd88d8dd888888888dff88d88dd828888ddddd255555555ccc5......", ".....5fffffffffdd88888fddd8dd88888882888df82828d88222888d8dddd8555555cc55.......", ".....2fffffffffddd8cc8fddd8dfd888228222df25222fd2222228288dddddd555555550.......", ".....dfffffffffdd888dffddd88ffd8222cc2dd825cc2f82222228828888ddd8555c555........", ".....dffffffffffdffffdddddd2dffffd888888850cc2f222222288228888ddd2555555........", ".....dfd8fffffffffffdddffdfc58ddffdd8888805555dd222228822222888ddd555550........", ".....8d..58fffffffdddddfffdd50588888888880505.2f822228c222228888dd25555.........", ".....5d5...58dd2cc8ddddfffffc55288ddddd82.5050.2f8228822222288888885555.........", "......52........5558ddfffffd85502dddddd88205500228228c252228dfffd28550..........", "..........55555505558ddffdddd55058ddffdd8555550222dd8222288ddddd8285............", "........55c5555555005cddfdddcc55.2ddfffd8c555052222dfffddddddd82052200..........", "......05cccc555c5c5055cdddd8c505558ddfddc5055222222222ddfffdd85555255c5.........", ".....0cccc55555c5555055cc888c50555c8ddd8c5.55228882222222882255555555cc5........", ".....cccccccc555555c55c555ccc50c50528d88c055552888822222.00005555555c5cc0.......", "....5ccccc55cc5555555c555505c5.5505c88cc5055cc288882225000555555555ccccc5.......", "....550.....0cc55555555555505c5.c555ccc500550c28888225000555555555555cccc.......", "...05........0cccc555555555505c055005cc5.055052882225.005555555cccccc55cc0......", "..............5cccccc55555555.c50c5505c5005555c282225ccc505555ccccccccc5c5......", "..............0ccccccc555555500c55c550c500c555c22255555555555555ccc555ccc5......", "...............0ccccc55555555505c0c550c505c555cc550000555555555c50......c5......", "................0555555555555550c55c505c0550555c50000055555555c0.........5......", "....................55555c5555505c5c555c05c05555.555555555555c0.................", "...................05555ccc555550c55c50c55c555c0550555555555c5..................", "....................0555c555c55505c5c50c55555c505555555cccccc...................", ".....................5555c5cccc550c55c05c5555c0055555555cccc0...................", "......................5cccccc555555c5c55c555cc0550005555555.....................", "........................0555...0500c55c5c555c50505555...........................", "................................5505c5c5c505c0555550............................", ".................................550c5c5cc0cc05550..............................", "..................................55555c5c5c5555................................", "..................................555c5c5c5c055.................................", "...................................55c5c5c5500.5cc2.............................", "...................................055c55555.58dd85.............................", "...................................2c5c55555c88dd8c.............................", "....................................c8ccccc88c8dd8c2............................", "....................................588c8885c88cccc5............................", "....................................c88cccc5c55cccc5............................", "....................................5ccc555cc852555.............................", "....................................c8ccc8c2cc85................................", "..................................2c88ccd8c528c82...............................", "..................................c88cc8d8c5.c888...............................", ".................................cc8855c8cc50.88dc..............................", "................................c888200555055.c88d5.............................", "..............................2ddd85055c5c555.288d8.............................", "..............................8fdd2.55555c5550.cd8885...........................", ".............................5ddd5..555555c555..88c88c2...2.....................", ".............................8888...c555c5c555..288cc88ccc5.....................", "............................28885..0c5c5c5cc5c0..588ccc8c5......................", "............................28885..5c5c5c55c555...2888c.........................", "............................28c8c..555c55c5c500....2c885........................", "............................2c.c8....5c55c55c.........5c2.......................", "................................cc....500c500...................................", ".................................c5......0......................................", "..................................2.............................................", "................................................................................", "................................................................................", "................................................................................", "................................................................................"];
const DESIGNS=[
 {id:'three',name:'Three flowers',w:56,h:36,origin:{x:147,y:563},rows:ROWS,order:ORDER,piOf:ch=>MAP[ch]},
 {id:'calla',name:'Calla lilies bundle',w:80,h:96,origin:{x:135,y:503},rows:CALLA_ROWS,order:[15,13,8,2,0,12,5],piOf:ch=>ch==='.'?undefined:parseInt(ch,16)}
];
function buildPixels(design){
 const out=[];
 design.order.forEach(pi=>design.rows.forEach((r,y)=>[...r].forEach((ch,x)=>{if(design.piOf(ch)===pi)out.push({x,y,pi,wx:design.origin.x+x,wy:design.origin.y+y})})));
 return out;
}
let design=DESIGNS[0];
let pixels=buildPixels(design);
// ---- pure mapping (tested in node) ----
function parseUrl(path){const m=String(path).match(/^\/(\d+(?:\.\d+)?)\/(-?\d+)\/(-?\d+)\/?$/);return m?{zoom:+m[1],cx:+m[2],cy:+m[3]}:null}
function worldToScreen(wx,wy,cam,rect){return{x:rect.left+rect.width/2+(wx-cam.cx)*cam.zoom,y:rect.top+rect.height/2+(wy-cam.cy)*cam.zoom}}
function screenToWorld(sx,sy,cam,rect){return{x:cam.cx+(sx-rect.left-rect.width/2)/cam.zoom,y:cam.cy+(sy-rect.top-rect.height/2)/cam.zoom}}
function nextPixel(done,selectedPi,pix){pix=pix||pixels;let first=null;for(let k=0;k<pix.length;k++){if(done.has(k))continue;if(first===null)first=k;if(pix[k].pi===selectedPi)return k}return first}
// phase: fractional cell offset (survives zoom); display px = frac*zoom
function wrapPhasePx(d,period){if(!period)return 0;d=((d%period)+period)%period;return d>period/2?d-period:d}
// scores: 1D brightness profile; find offset (0..period-1) maximizing sum at grid lines
function detectGridPhase(profile,period){
 period=Math.round(period); if(period<4||profile.length<period*3)return null;
 const sums=new Array(period).fill(0),counts=new Array(period).fill(0);
 for(let i=0;i<profile.length;i++){const k=i%period;sums[k]+=profile[i];counts[k]++}
 const avg=sums.map((v,k)=>v/Math.max(1,counts[k]));
 let best=0;for(let k=1;k<period;k++)if(avg[k]>avg[best])best=k;
 const sorted=[...avg].sort((a,b)=>a-b),med=sorted[Math.floor(sorted.length/2)]||0;
 const conf=med>0?avg[best]/med:0;
 return{phase:best,peak:avg[best],median:med,confidence:conf};
}
function profileFromImageData(data,w,h,axis){
 const n=axis==='x'?w:h,out=new Array(n).fill(0),cnt=axis==='x'?h:w;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=(y*w+x)*4,r=data[i],g=data[i+1],b=data[i+2];
  const bright=Math.min(r,g,b); // white grid lines high in all channels; pink/black low min
  out[axis==='x'?x:y]+=bright/cnt;
 }
 return out;
}
if(typeof module!=='undefined'&&module.exports){module.exports={parseUrl,worldToScreen,screenToWorld,nextPixel,pixels,ORIGIN,PALETTE,wrapPhasePx,detectGridPhase,profileFromImageData,DESIGNS,buildPixels,CALLA_ROWS};return}
// ---- state ----
let manualPi=7, detectedPi=null, flashOn=true, waitingUntil=0;
let cam=parseUrl(location.pathname)||{zoom:31,cx:182,cy:563};
// per-design state; 'three' keeps legacy keys so existing progress is preserved
function stateKeys(id){return id==='three'?{done:'flowerOverlayDone',nudge:'flowerOverlayNudge',phase:'flowerOverlayPhase'}:{done:'flowerOverlayDone-'+id,nudge:'flowerOverlayNudge-'+id,phase:'flowerOverlayPhase-'+id}}
let done,nudge,phase;
function loadDesignState(){
 const k=stateKeys(design.id);
 done=new Set(JSON.parse(localStorage[k.done]||'[]'));
 nudge=JSON.parse(localStorage[k.nudge]||'{"x":0,"y":0}');
 phase=JSON.parse(localStorage[k.phase]||'{"x":0,"y":0}'); // fractional cells
 pixels=buildPixels(design);
 if(!design.order.includes(manualPi))manualPi=design.order[0];
}
design=DESIGNS.find(d=>d.id===localStorage.flowerOverlayDesign)||DESIGNS[0];
loadDesignState();
let phaseInfo='not checked yet';
let lastInteract=0, dragging=null;
const cv=document.createElement('canvas');
Object.assign(cv.style,{position:'fixed',left:'0',top:'0',zIndex:999998,pointerEvents:'none',opacity:.55,imageRendering:'pixelated'});
document.body.appendChild(cv);
const bar=document.createElement('div');
Object.assign(bar.style,{position:'fixed',left:'12px',bottom:'12px',zIndex:999999,background:'#121217',color:'#fff',border:'2px solid #e3ac1e',padding:'10px',font:'14px system-ui',maxWidth:'380px',lineHeight:'1.35'});
bar.innerHTML=`<b>Flower overlay v4</b><div>Designs: <select id=fg-design></select></div><div id=fg-design-info></div><div id=fg-status></div><div id=fg-next style="font-size:17px"></div>
<div id=fg-colors></div>
Opacity <input id=fg-op type=range min=10 max=90 value=55>
Timeout sec <input id=fg-wait type=number value=5 style="width:55px"><br>
<button id=fg-done>Done (N)</button> <button id=fg-back>Back</button> <button id=fg-hide>Hide</button> <button id=fg-reset>Reset</button> <button id=fg-align>Align</button> <button id=fg-auto>Auto-align lines</button><br>
<small>Flashing square = place that pixel yourself. Arrow = 1 cell. Shift+Arrow = 1 screen px fine tune. Auto-align lines fixes half-square offset.</small>`;
document.body.appendChild(bar);
const $=id=>bar.querySelector('#'+id);
// fallback color buttons (used only if .swatch.active not found)
function buildColorButtons(){
 $('fg-colors').innerHTML='';
 design.order.forEach(pi=>{const b=document.createElement('button');b.textContent=PAL_NAMES[pi];b.style.background=PALETTE[pi];b.style.color=(pi===14||pi===15||pi===8||pi===13||pi===12)?'#000':'#fff';b.style.margin='2px';b.onclick=()=>{manualPi=pi;draw()};$('fg-colors').appendChild(b)});
}
DESIGNS.forEach(d=>{const o=document.createElement('option');o.value=d.id;o.textContent=`${d.name} ${d.w}x${d.h}`;$('fg-design').appendChild(o)});
$('fg-design').value=design.id;
$('fg-design').onchange=e=>{
 draw(); // persist current design state first
 design=DESIGNS.find(d=>d.id===e.target.value)||DESIGNS[0];
 localStorage.flowerOverlayDesign=design.id;
 loadDesignState();buildColorButtons();phaseInfo='not checked yet';draw();
};
buildColorButtons();
function canvasEl(){
 let best=null,bestArea=0;
 document.querySelectorAll('canvas').forEach(c=>{if(c===cv)return;const r=c.getBoundingClientRect();const a=r.width*r.height;if(a>bestArea&&r.width>200){bestArea=a;best=c}});
 return best;
}
function canvasRect(){
 const c=canvasEl();const r=c?c.getBoundingClientRect():null;
 return r||{left:0,top:0,width:innerWidth,height:innerHeight};
}
function autoAlign(){
 const c=canvasEl();if(!c){phaseInfo='no canvas found - Shift+Arrow fine tune';draw();return}
 const rect=c.getBoundingClientRect();
 try{
  const ctx=c.getContext('2d',{willReadFrequently:true});
  const sx=c.width/rect.width, sy=c.height/rect.height;
  const cw=Math.min(c.width,Math.round(700*sx)), ch=Math.min(c.height,Math.round(500*sy));
  const x0=Math.max(0,Math.round((c.width-cw)/2)), y0=Math.max(0,Math.round((c.height-ch)/2));
  const img=ctx.getImageData(x0,y0,cw,ch);
  const px=detectGridPhase(profileFromImageData(img.data,cw,ch,'x'),cam.zoom*sx);
  const py=detectGridPhase(profileFromImageData(img.data,cw,ch,'y'),cam.zoom*sy);
  if(!px||!py||px.confidence<1.15||py.confidence<1.15){phaseInfo='grid lines unclear - Shift+Arrow fine tune';draw();return}
  // grid line screen positions: rect.left + (x0+px.phase)/sx (+ k*zoom)
  // overlay boundary for world ORIGIN+nudge+phase:
  const o=worldToScreen(design.origin.x+nudge.x+phase.x,design.origin.y+nudge.y+phase.y,cam,rect);
  const gx=rect.left+(x0+px.phase)/sx, gy=rect.top+(y0+py.phase)/sy;
  const dx=wrapPhasePx(gx-o.x,cam.zoom), dy=wrapPhasePx(gy-o.y,cam.zoom);
  phase.x+=dx/cam.zoom; phase.y+=dy/cam.zoom;
  phaseInfo=`auto aligned (${dx.toFixed(1)},${dy.toFixed(1)}px, confidence ${Math.min(px.confidence,py.confidence).toFixed(2)}x)`;
 }catch(err){phaseInfo='canvas read blocked - Shift+Arrow fine tune'}
 draw();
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
  const s=worldToScreen(p.wx+nudge.x+phase.x,p.wy+nudge.y+phase.y,cam,rect);
  if(s.x<-cam.zoom||s.y<-cam.zoom||s.x>innerWidth||s.y>innerHeight)return;
  ctx.fillStyle=done.has(k)?'rgba(0,0,0,.65)':PALETTE[p.pi];
  ctx.fillRect(s.x,s.y,cam.zoom,cam.zoom);
 });
 if(np){
  const s=worldToScreen(np.wx+nudge.x+phase.x,np.wy+nudge.y+phase.y,cam,rect);
  if(flashOn){ctx.fillStyle='#ffffff';ctx.fillRect(s.x,s.y,cam.zoom,cam.zoom);ctx.fillStyle=PALETTE[np.pi];const inset=Math.max(2,cam.zoom*.22);ctx.fillRect(s.x+inset,s.y+inset,cam.zoom-2*inset,cam.zoom-2*inset)}
  ctx.strokeStyle=flashOn?'#ffffff':'#000000';ctx.lineWidth=3;ctx.strokeRect(s.x+1,s.y+1,cam.zoom-2,cam.zoom-2);
  ctx.strokeStyle=flashOn?'#000000':'#ffffff';ctx.lineWidth=1;ctx.strokeRect(s.x+4,s.y+4,Math.max(1,cam.zoom-8),Math.max(1,cam.zoom-8));
 }
 const waitLeft=Math.max(0,Math.ceil((waitingUntil-Date.now())/1000));
 $('fg-design-info').textContent=`${design.name} · ${design.w}x${design.h} · ${pixels.length} pixels`;
 $('fg-status').textContent=`Zoom ${Math.round(cam.zoom)} · cell ${Math.round(cam.zoom)}px · center (${Math.round(cam.cx)},${Math.round(cam.cy)}) · anchor (${design.origin.x+nudge.x},${design.origin.y+nudge.y}) · phase (${(phase.x*cam.zoom).toFixed(1)},${(phase.y*cam.zoom).toFixed(1)})px · ${phaseInfo} · ${done.size}/${pixels.length} done`;
 $('fg-next').innerHTML=np?(np.pi===sel?
   `Selected: <b>${PAL_NAMES[sel]}</b>${detectedPi===null?' (tap color below if wrong)':''}<br>Place flashing pixel at world (${np.wx+nudge.x},${np.wy+nudge.y})${waitLeft?' · wait '+waitLeft+'s':''}`:
   `Selected: <b>${PAL_NAMES[sel]}</b> — switch to <b>${PAL_NAMES[np.pi]}</b> in right palette`):
   'Finished!';
 const k=stateKeys(design.id);
 localStorage[k.done]=JSON.stringify([...done]);
 localStorage[k.nudge]=JSON.stringify(nudge);localStorage[k.phase]=JSON.stringify(phase);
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
$('fg-auto').onclick=autoAlign;
$('fg-op').oninput=e=>cv.style.opacity=e.target.value/100;
addEventListener('keydown',e=>{
 if(e.target.tagName==='INPUT')return;
 if(e.key.toLowerCase()==='n')advance();
 const step={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
 if(step){if(e.shiftKey){phase.x+=step[0]/cam.zoom;phase.y+=step[1]/cam.zoom;phaseInfo='manual fine tune'}else{nudge.x+=step[0];nudge.y+=step[1]}e.preventDefault();draw()}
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
 if(Math.floor(w.x-phase.x)===np.wx+nudge.x&&Math.floor(w.y-phase.y)===np.wy+nudge.y)setTimeout(advance,350);
});
addEventListener('popstate',()=>{const u=parseUrl(location.pathname);if(u)cam=u;draw()});
let lastAutoZoom=0;
setInterval(()=>{
 flashOn=!flashOn;
 if(Date.now()-lastInteract>1500&&Math.abs(cam.zoom-lastAutoZoom)>0.5){lastAutoZoom=cam.zoom;autoAlign()}
 const u=parseUrl(location.pathname);
 if(u&&Date.now()-lastInteract>1300&&(Math.abs(u.cx-cam.cx)>0.6||Math.abs(u.cy-cam.cy)>0.6||Math.abs(u.zoom-cam.zoom)>0.6))cam=u;
 draw();
},400);
draw();
})();
