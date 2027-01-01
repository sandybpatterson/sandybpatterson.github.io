// ==UserScript==
// @name Everyone Draw Flower Overlay Guide
// @namespace sandys
// @version 1.0
// @description Manual overlay guide. You place every pixel yourself.
// @match https://everyonedraw.com/*
// @grant none
// ==/UserScript==
(function(){
const rows=["........................................................", ".......................YW.........Y.....................", "...W..................yWWWY.yY.YYYyY....................", "..WWW..P..........P....yWY.YyYYYYyY...............W.....", "...W..p.P.P.pP.PPPpP..Y.y.YYYYYYyYY....W.........WWW....", ".......p.P.PpPPPPpW....Y.y.OOOYyYYY...WWW.U.uU.UUUWU....", "......P.p.PPPPPPpWWW....YYoooDOYYY.....W.U.UuUUUUuU.....", ".......P.p.YYYPpPPW...YYYOoooOOOYYY...U.u.UUUUUUuUU.....", "........PPyyyDYPPP....yyyOooDOOOYyy....U.u.WWWUuUUU.....", "......PPPYyyyYYYPPP....YYODOOODOYY......UUYYYDWUUU......", "......pppYyyDYYYPpp....YYYODOOO.Y.Y...UUUWYYYWWWUUU.....", ".......PPYDYYYDYPP.....YYyYOOOYy.Y....uuuWYYDWWWUuu.....", ".......PPPYDYYY.P.P...YYyYYYyYY.y.Y....UUWDWWWDWUU......", ".......PPpPYYYPp.P....YyYYYYyY.Y.y.Y...UUUWDWWW.U.U.....", "......PPpPPPpPP.p.P...yYY...yY..Y.y....UUuUWWWUu.U......", "......PpPPPPpP.P.p.P........Gg........UUuUUUuUU.u.U.....", "......pPP...pP..P.pppp......Gg........UuUUUUuU.U.u.U....", "............Gg....ppppp.....Gg........uUU...uU..U.u.....", "............Gg....ppWpp.....Gg.....BBB......Gg..........", "............Gg....ppppp.....Gg....BBBBB.....Gg..........", "....YYY.....Gg.....ppp......Gg....BBWBB.....Gg..........", "...YYYYY....Gg......G.......Gg....BBBBB.....Gg....ppp...", "...YYWYY....Gg......G.......Gg.....BBB......Gg...ppppp..", "...YYYYY....Gg......G.......Gg......G.......Gg...ppWpp..", "....YYY.....Gg......G.......Gg......G.......Gg...ppppp..", ".....GLL....Gg......G.LL....Gg......G.LL....Gg....ppp...", ".....GGGLL..Gg......G.GGLL..Gg......G.GGLL..Gg.....G....", ".....G..GGLLGg....LLG...GGLLGg....LLG...GGLLGg....LG....", ".....G....GGGg..LLGGG.....GGGg..LLGGG.....GGGg..LLGG....", ".....G......GgLLGG..G.......GgLLGG..G.......GgLLGG.G....", ".....G......GgGG....G.......GgGG....G.......GgGG...G....", ".....G......Gg......G.......Gg......G.......Gg.....G....", ".....G......Gg......G.......Gg......G.......Gg.....G....", "L...L...L...L...L...L...L...L...L...L...L...L...L...L...", "LGGLGGLGGLGGLGGLGGLGGLGGLGGLGGLGGLGGLGGLGGLGGLGGLGGLGGLG", "gggggggggggggggggggggggggggggggggggggggggggggggggggggggg"];
const cols={P:'#e11d48',p:'#fb7185',Y:'#facc15',y:'#fde047',U:'#a855f7',u:'#d8b4fe',O:'#92400e',o:'#d97706',W:'#ffffff',G:'#16a34a',g:'#15803d',L:'#22c55e',B:'#60a5fa',D:'#5a3200'};
const names={P:'dark pink/red',p:'light pink',Y:'yellow',y:'light yellow',U:'purple',u:'light purple',O:'brown',o:'orange',W:'white',G:'green',g:'dark green',L:'bright green',B:'blue',D:'dark brown'};
const order=['P','p','Y','y','U','u','O','o','W','B','D','G','g','L'];
let pixels=[];order.forEach(ch=>rows.forEach((r,y)=>[...r].forEach((c,x)=>{if(c===ch)pixels.push({x,y,c})})));
let i=+localStorage.flowerOverlayI||0, scale=27, ox=innerWidth/2-28*scale, oy=innerHeight-36*scale-90;
const cv=document.createElement('canvas');cv.width=56*scale;cv.height=36*scale;
Object.assign(cv.style,{position:'fixed',left:ox+'px',top:oy+'px',zIndex:999998,pointerEvents:'none',opacity:.55,imageRendering:'pixelated'});
document.body.appendChild(cv);
const bar=document.createElement('div');
Object.assign(bar.style,{position:'fixed',left:'12px',bottom:'12px',zIndex:999999,background:'#121217',color:'#fff',border:'2px solid #e3ac1e',padding:'10px',font:'14px system-ui',maxWidth:'360px'});
bar.innerHTML=`<b>Flower overlay</b> <span id=fg-next></span><br>
Scale <input id=fg-scale type=range min=8 max=60 value=27> Opacity <input id=fg-op type=range min=10 max=90 value=55><br>
Timeout sec <input id=fg-wait type=number value=5 style="width:55px">
<button id=fg-done>Done (N)</button> <button id=fg-back>Back</button> <button id=fg-hide>Hide</button><br>
<small>Drag overlay with Alt+drag. You click canvas pixels yourself.</small>`;
document.body.appendChild(bar);
const $=id=>bar.querySelector('#'+id);
function draw(){
 cv.width=56*scale;cv.height=36*scale;cv.style.left=ox+'px';cv.style.top=oy+'px';
 const ctx=cv.getContext('2d');ctx.clearRect(0,0,cv.width,cv.height);
 rows.forEach((r,y)=>[...r].forEach((ch,x)=>{if(ch!=='.'){ctx.fillStyle=cols[ch];ctx.fillRect(x*scale,y*scale,scale,scale)}}));
 pixels.slice(0,i).forEach(p=>{ctx.fillStyle='rgba(0,0,0,.65)';ctx.fillRect(p.x*scale,p.y*scale,scale,scale)});
 const p=pixels[i];
 if(p){ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.strokeRect(p.x*scale+1,p.y*scale+1,scale-2,scale-2);ctx.strokeStyle='#000';ctx.lineWidth=1;ctx.strokeRect(p.x*scale+4,p.y*scale+4,scale-8,scale-8)}
 $('fg-next').textContent=p?`Next ${names[p.c]} x=${p.x} y=${p.y} (${i}/${pixels.length})`:'Finished';
 localStorage.flowerOverlayI=i;
}
let timer;
function done(){i++;draw();let left=+$('fg-wait').value;$('fg-done').disabled=true;
 timer=setInterval(()=>{left--;if(left<=0){clearInterval(timer);$('fg-done').disabled=false;draw()}else $('fg-next').textContent+=' wait '+left+'s'},1000)}
$('fg-done').onclick=done;
$('fg-back').onclick=()=>{i=Math.max(0,i-1);draw()};
$('fg-hide').onclick=()=>{cv.style.display=cv.style.display==='none'?'':'none'};
$('fg-scale').oninput=e=>{scale=+e.target.value;draw()};
$('fg-op').oninput=e=>cv.style.opacity=e.target.value/100;
addEventListener('keydown',e=>{if(e.key.toLowerCase()==='n'&&!$('fg-done').disabled)done()});
let drag=null;
addEventListener('mousedown',e=>{if(e.altKey)drag={x:e.clientX-ox,y:e.clientY-oy}});
addEventListener('mousemove',e=>{if(drag){ox=e.clientX-drag.x;oy=e.clientY-drag.y;draw()}});
addEventListener('mouseup',()=>drag=null);
draw();
})();
