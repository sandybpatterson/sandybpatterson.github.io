// ==UserScript==
// @name Everyone Draw Flower Overlay Guide
// @namespace sandys
// @version 5.0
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
// Sunflower field 120x57 full scene: hex digit = palette index, all 6840 pixels
const SUNFLOWER_ROWS=["99999999bbbfffffffffffffff9999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999", "99999999bbbffffbffffffffff9999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999", "999999999bbfffbbffffffffff9999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999", "999999999bbfffbbfffffffffff999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999", "99999999bbbbfffbffffffffffff99999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999", "b99999999bbbbfffbfffffffffffff99999bff9999999999999999999999999999999999999999999999999999999999999999999999999999999999", "bb99999999bbbfffbbfffffffffffb9999bfffff99999999999999999999999999999999999999999999999991999999999999999999999999999999", "bfff99999bbbbbbbbbffffffffffffb999bbbbbf999999999999999999999999999999999999999999999999999199999999999bffbb999999999999", "bbff99999bbb99bbfbfbffffbfffffff99999999999999999999999999999999999999999999999999999999999999999999999ffffffb9999999999", "9999b9999bb99bbfffbbfffbbfffffffb99999999999999999fff99999999999999999999999999999999999999999999999999bfffffffb99999999", "999bbbb999999bbbfff9bbfbbbfffffffff99999999999999fffffbfb999999999999999999999999999999999999999999bffbbffbffffff9999999", "9999b999999999bbbb99bbbb99bffbbfffff999999999bb9bffffffff99999999999999999999999999999999999999999bb9fbbbffbffbbf9999999", "fb9999999999999999999999999bb9bbfffffff99999bfffbffffffff999999999999999999999bf999999999999999999999999bb99999999999999", "ffb99999999999999999999999999999b99bb99999bbbffffbffffffffbfff999999bb9999999bbffff99999999999bf999999999999999999999999", "fffbbb999999999999999999999999bb999999999bbfbbbffbbfffffffffff99999bfff99999999bb9bb999999999bffff999999999999fb99999999", "fffffffb9999999999999999999999bbb999999999bbb9bffbbfffffffffffbbfbbbffffb99999999999999999999bffffff999999999ffffb999999", "ffffbffffb999999999999999999999b9999999b9b9bb99bbbbfffbbffbffffffffbbfffff9bfb9999999999999999bffffff99999999bfffffffb99", "bbbbbb999999999999999999999999999999999bbbb999999bbbbb9bfffbffffbfffbffffffbffb999999999999ffbbfbfffff99999b99fffffffff9", "bbbbb9999999999999999999999999999bbb999bbbbb99999bb99999bfb99bbfbbfffbbfffffbffffb9999999bbbfbbb9bbbbfb9999bffbfffbffbfb", "9999999999ccc9e999999999999999999999999999999999999999999999999b99bbb9bbbfbfbbbbfffb999999999999999999999999b999bb9bb999", "9999999991cccccc999999cce999999999999999999999999999999999999999999999999999999999999999999999999999999b9999999999999999", "991111ce91555c5c91ce915ccc9999999999999999999999999999999999999bbbb999999999999999999ff999999999999e999e9999999999999999", "111cccccccc5555ceccc1155ce9e999999999999999999999999999999999bbeeeebb9999999999999999bbbb999999ce95ce9999999eb9999999999", "55555e5cccccccc5c55cccc5ceeeeee999999999999999999999999999999beeeeeeeb99999999999999999999c99915cc1cc9999999eb9999999999", "eeeeeeeeeeeeeee5e5c5cc5eeeeeeeecc11c111c19999991999999999999beeeaaaeeeb99999999999999199915c1cc5ccceae9115e1eec1cc1eeee1", "aaaaaaeaeeeeeeeeeeeeeeeeeaaaeeeeeeeee5cccccc111111119111111eeee44a5aeee9999999ee91c1111cc1cecccc5e5eeeec5a55eeeeeccccccc", "aaaa55555ea5aaaaaaaaaeeea44aaeeeaeeeeeeeeeeeeeeeecccceeeeeceaea44444aeeeeeeeeeeeeceeeeeeeeeeeeeeeeeeeeeeeeeeeeeeccc5c555", "e55a55a5aa555aa55a5a5aea44444aeeeaaaaaaeeeeeeeeeeeeeeeeeeeeeae544444aeeeeeeeeeeeeeeeeeeee5aeeeeeeeeeeeeeeeeeeeaeeeeeeeee", "a5a5eaaeaa55e5aaeaaaaaa4440444aeea5aaae555aaaaaaaeaeeeeeeeea4a4444444eeeeeeeeeeeeeeeeaaeeaeeeeeeaeeaeeeeeeeeaeeeeaaeeaaa", "5a55a44aa55aaaeaaaaa5aa4444444aeeaeaa5a5aea5ae5aaeaa5eaaaaaa4aa44444aeeaaaaaeaaaaeaaaeaaaaaaaaaeaaeaaeeeeaa5eae55aeeeeaa", "ea55a55ac55555a4a5c555a5444444aeeeaaae5aaaa55aeeea55aaa55a5555ea4444eeeaeeea5aaea555a5aaa5eaa5aaa55aeeaeeea55aa5eeeeeeaa", "4accc5eceeca555555ccc5aa40444aeee55eaaec5aeea5a4aeaae4ea55eec5aaa44aeaaeeeee5555a55aa5555aae5aa55aaeea44aee55c55eea5aeea", "5555cceaeeee5a5c5aa5cc5aa4444aee555aeae5c5a4a5a4aa5eeeeeea544555aaaaeaaeaaaee5c5cc555ea55a4a5a55a5aea4444aaee55aea444aea", "5c5ae5eeeeeeee5c545ae5c4eaaaaea55eeeeeeecca4a555aa5eeeeeee5aa5c04aaa55ea444ae5cccc555a4ac5555a5c454aa4444eeeeeeeea4444ea", "5c5ceeeaaaaeeae5c5e5c5c554a5aac555eeeaeeac555c5c5aeaeaaeeee5cca5cc55c5e54444eaccc4555a4accccccccccc5a444aaeaaaeeea4444ae", "c555aea4444aeeecccaaaea455cc5cc4aeeaaaaee5ccc5ccc4ea444aaee55544555e5caa4444eac554ccc5545c5ccc5ccc5caa4aeea444aeea4444ea", "5caeea444444aeeec54444555cc55e554ea4444ee5ccccc5aaa44444aeee45544555e55a444ae54544c55c55c5caeeaac5cc4aaaaa44444aeea44aa5", "55aaa44440444ee55c54554555555e545e44444ae5cc54c55ee444044ae5cccc45ca555aaaaea45444ccc55ccc5eeeee5555544aa4440444eeaaaa5c", "45aee44400444aeac5ae5a444555ee505a44444ae45544c554a4440445eeac55c5aaec55aaa54444445ec545caac44aeea55c54ae4444444aa4545cc", "4c5aa44444444aeea4eeeee44c5eee504a54444ae555a55c5aa4444444e55cccccc5a5c444c544455454ccc545455c4aee555c04aa44444ae55c5e5e", "cc5aa40444444aaaeeeeeeeee4c555c5aae4444ea545445c4aa404444aee500c5c555c5c455554445445445555400554ae5cc554aa44444ee555a5cc", "54aaa5404444aaeeaea4aaeea555c55444a444aeac55c55c555e4044aeaac5c55c5554c5555555aaaa54c55a5c50c5555ec4c55e5aaa4aaeec555eee", "5554aaa4444aaaeeea4444aeee5c5e5500eeaaea4555555c05aeaaaaeea05455cc55e554c555555eea5555555c5cc0554aacce55c05aaaa5cc4c5eaa", "54c5aaaaaaaaaaaea444044ee055cc550444aa5a555545ea4044aaaaaa550500445455cc55545555545aea55554c5055aa445eac50054445c555c5cc", "5555444aaaaa45aaa440044aee55555545c04ac555445a4a555054aa555555c555450555cc55c555555aeea55ccc0504aa55e555c405055cc5aaac5c", "55cc540a4a4505aa5444444aea5550c5ccc55c5555544555554050555055555555055ccc555e545555c545555555544aa55c0004c555555c405ea444", "555c5c04045c554aa444444ee5055545cc55cc55544445555555c005c555500550555c4555eea55c55c55555c555544445055c5c00505c55c54a4044", "55c50005c5cc544aaaa444ae540005554445ee55544455505555555cc5550005555cccc554cc5eec5554c5c544c55c5005005e5ccc5055554c4a0004", "5005504550055c404aaaaaa54055000555c4455e555555555454505ceeee000055cc555455555ce455cc45cc55555cec0005e555e5550555c0444400", "540045550555045544aaa4a00555550050540444545555555504000055ccc00055c55554455555c5cc5ccc55ccc5005c45ccee55c5055ccee4044444", "45000055555555455040500005555550005cc45c4055555555055500000000000555555c55550545ccc454055cc45c00ccccc0000055ccceee44c444", "00000055555c550555500c00005555504005455c55555045005555c5400500000005c5555c504405c0545555c540540555c5000000055ceeaa4ec0c5", "550000555555555505000cc5500055004c05444440505404055cc5cee00000000440045500c5554c5555445555ee405c5cc0555c50000c55554ce544", "5050500055555555050cc555000055550a50445450000050005555c5540004000005055505c5444e445005c555cecc5c055005ccccc0004544455544", "555555000555550000055e505c0004e4044045c5550005500005ccc5e4005e4c0000000500004544450005555550cc5c50500cc5c5c500444545545e", "555555000000505c00050550cc0005400004045c4405550005005555e4400cccc540040040455c0555550cc050c5c5555c50555c5c50005444505c45", "55055005c00000ce50000000000055500504445c55055550550005555040055504a40440445555555550c4500045500cc50055555500055404500404"];
const DESIGNS=[
 {id:'three',name:'Three flowers',w:56,h:36,origin:{x:147,y:563},rows:ROWS,order:ORDER,piOf:ch=>MAP[ch]},
 {id:'calla',name:'Calla lilies bundle',w:80,h:96,origin:{x:135,y:503},rows:CALLA_ROWS,order:[15,13,8,2,0,12,5],piOf:ch=>ch==='.'?undefined:parseInt(ch,16)},
 {id:'sunflower',name:'Sunflower field',w:120,h:57,origin:{x:115,y:542},rows:SUNFLOWER_ROWS,order:[9,15,11,1,14,10,4,12,5,0],piOf:ch=>parseInt(ch,16)}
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
if(typeof module!=='undefined'&&module.exports){module.exports={parseUrl,worldToScreen,screenToWorld,nextPixel,pixels,ORIGIN,PALETTE,wrapPhasePx,detectGridPhase,profileFromImageData,DESIGNS,buildPixels,CALLA_ROWS,SUNFLOWER_ROWS};return}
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
bar.innerHTML=`<b>Flower overlay v5</b><div>Designs: <select id=fg-design></select></div><div id=fg-design-info></div><div id=fg-status></div><div id=fg-next style="font-size:17px"></div>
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
