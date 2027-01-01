// ==UserScript==
// @name Everyone Draw Flower Overlay Guide
// @namespace sandys
// @version 7.0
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
// Koi pond detailed 120x57 full scene: hex digit = palette index, all 6840 pixels
const KOI_ROWS=["133333301133663311111333311111111111111111111111110111133311111111111136111331336101666333333636311111311111111111100111", "131333313334336631011313131111111111111111111111111101133331113101111112111630133301366bb6331363110113311111111110111111", "130131133333636663113131115155555111111111111111110001111131311321111110111333111111111633111111101131111111311111101010", "110111133133431333638484135555555116611151133111111111111111111121110013110016111331111111311111115511111111111011113011", "1011013313333333118dddd8d81535331118815511115111111111111111111001101101111110133333313316310166655111511111111111101111", "010011131134433326dddd88863311111114835511111111111111111111331111155111100110113636331111110366666313311111111103101101", "01131101101331112d884aa888d6555551134311388665511111111551311111115551551000100113333311111001155b6bb6111111111111311110", "103d303310033114848888888883555533311116ddd88631111151165511111111555533111111111131111000011155665663311113111110110100", "1011001331034313444488888dd655333333116888d88833111111366511111111113131111111111111111111136665515511113133131130011111", "000113113333433114844274484355533333113488888883115511365511111111111111111311311111111111116bb6b56111131111031011111111", "661028313333311114421024446833333333513444744831111511141111511151111111111111111111111111536bbbfbb631113101031001111101", "6d31133333115511110001318d8ddd6533115555342343555555111441115111111111113444331111151111116566b6666b61111111010011133103", "613d331133155111111111888d88dd663151555511155555555551134431515555511111134444a31111111555565665615131113111000111131113", "61363433315511111111103888a488d85551111111115555555551153a443155555511513331114a3111115555555555533111111111001111311111", "0333313333155551151111347888888335555555111555555555551153a44466555555511111153aa111556555555555151111111111011111111101", "3313333334355511551111884444888d4555553335555555533555511534adaa6555555555511134a311555555556655511111111111113331111111", "333466b644431511111111132244244355133333535555553333555511134aaa455555555555513aa45555555556db6b463111111111111331111111", "343433334633100111111111102831011113311135533333333355555566648aa6555555555543aaa355555564daad46666311115111111111111111", "333434666613311511111111110111133551111133313333333365555556336b8d6555555555aaea45555556dadbb635111361111111111111111113", "33633336311011555511111111115555533331111113333333365555555111116b6555555594aea44359956fbb666655111163111111553111111111", "333331131111115555555551551115333333331111133333335565555555511115556655553aaa44a459955611156655511166111135535111110000", "611111111333115555555555555511333333333111111111566555555555555555556b5555aa44355599955555551155511115111135511151111100", "333116313331111553555553155553333333333111133155555555555555999555556b65553411555595999999555555551111111111111111111111", "36b3168131111111111111115553533333333338b888d655555555555599999955555b55511155999956663334636655511111111111111111111111", "b6b613d311111111111111111556333333333868d88dd886555655555555599999596b555555999b6334446313346666515551111111111111111111", "66331344111111111551111111333333e33353d88aaa888555556555655555559996b6599959956a244aa43555536655511111111111511111111111", "311113331111631111111111111111333311116d8888886666655666655555559bbb65995995554a4a46635115113651111111115551111511113331", "1113311113338d36211111111111111111111648488888d83556565655555556bdb66595995554adda46311555555555511111115555115555313531", "1335111518d88d8d61111111111115111111124484444435555555565555bbbfffb5595555554aaab633155559999559556668631355551135153331", "1111111516dd88888b835111111111111111111143148355566566435555bdffd65559955556aa46648b666555555955668d8d884355533111133315", "111311166688aa488d8555155111111111111111111113666656443555554a8b66595999995bd63311663333355555558d8d88888111133111133313", "111115538d8884888815555555111111111111111111366653baa4555554aa86bbb5599999513311153333333535555568daaa884661111115133313", "11119555348488884455555555511551111113113366666664ad4355556da66336599999955515555333333333333558b88888888d65551535513134", "15551111134444448d83555555555555661111113363335644a46695995b611555999b999955555553335333355555538d8888888415555535113444", "5511111113223012333155555555555665111111115335534443bb559511115599999b9996955559533363333333355112444444215555553336bb63", "111111111101111115155555333555565551111155555634446566555515559999999bb9956655596133633363343511113421288655553553346bbb", "1111111111111111555555333335555665555555555556644655555555555559999999999966655551133333333366511113111333555531533136bb", "11111111111111113335333333355556b66666bb33555554455555559555555999995555996666551111111331166553311113311565553333133333", "1551115515511151553333333356551566b848d4aaa46553435555555559555665555555555564495111111111555556333313363555553333333431", "111555555551115555333331355565511666b84448a8d65136666699555956eeee555555515553333651111115555556666366633655553133343333", "13355555111551555555111565556666533666666b66b5555566659956b4ddeea6559995551155544466311555555555335333655555353334334433", "53311111155555555555333335555565366116bd311555555556659556eddea435559995555111564d436336b5555555555533555355331133333333", "1131111115555533355333333355556511136b61111155955555595554ddea4315555999995551155634aadda6555555555565553333111663336666", "11311111155555553533133333335555955661115555599999596955edaa46d3555555999995551156344d64aa655555555555535111311666bb6333", "33331351115555555353353333335555555553366555995995595556e4443333559999999999555111136b24aaa6559555555533331130116bb66333", "6343331111111111333333333363555555934aaab55559999995556d433555333359999959999555111664468aad65555555551103311113366bbbb3", "33333151111111113333333333635555556aaaa6655559b999b995d4355555333333995955595555556bd83366bdb99955685661113311131136b611", "311331551111111113333363331565555684446155555559999b6643535555333333599999999b659551111111369999688d8d811333111113111131", "311111155344446151133331113555556bb446355555999599666445535555333333599995996bb95555151111159968b8dd8dd68210133311331111", "11111153344333bb651111115555555146b36d555559bbb9953353365333533336435999999655555559995555599998d88aaa8d8111331310131010", "11111533333663666631111111555556461166599596b9555555355351133333333599995355555555599969999999968888a4884311111113113110", "1155513333336bb666b651111555556665555556696655555553553155511111133566955335535535556b6bb669968b88888888d811000113333331", "11155116636633366666355555566564655655555555555555555555335555335363335955533335366336bbb4399968844488444111113313033011", "5555533366666633436315555555556665555665555995555555553333555333553333355333313334333366b6333651124222443553311331311133", "5553333334bb66b33331155555555556666655555555955555553333336633333553333355331013343bb66633336611144303483133611310310311", "15536666633666310111115555555555666655595555513555533555316355635555335533313333113336636bbbbb35111111111331313101310130", "113336666663331101155555555555555555955555555513535533351533333355553551110013111110166b66666315511111133333611011113100"];
// Koi pond simple 72x34 full scene: hex digit = palette index, all 2448 pixels
const KOI_SIMPLE_ROWS=["555555555555555555555555555555555555555555555555555555555555555555555555", "555555555555555555555555555555555555555555555555555555555555555555555555", "555555555555555555555555555555555555555555555999655665555555555555555555", "555555555555555555555555555555555555555555559556866865655555555555555555", "5555555555555555555555555555555555555555555956b6888866865559999555555555", "555555555555555555555555555555555555555555555688888888855955555995555555", "5555555555555555555555555555555555555555555553888eea8d86555ccc5559555555", "55555555555555555555555555555555555555555555888d8ae8d87883cc55cc55955555", "555555555555555555555555555555555555555555556888d8d88888355555ccc5555555", "555555555555555555555555555999555555555555555367788878835555555555555555", "555555555555555555555555599555955555555555995568888886555555555555555555", "5555555555555555555555555555665555555555555955688238d855555555ccc5555555", "555555555555555555555555534aaa455555555555559555555366555555555555555555", "5555555555555555555563336aaaaaa65555555555555955555555555555555555555555", "5555555555555555553aaaaedaaaaa465555555555555599999555555555555555555555", "555555555555555555534addddaaa4555555555555555555555555555555555555555555", "555555555555555555553ddddddaa3555555555555555555555555555555555555555555", "55555555555555555555adaadada35555555555555555555555555555555555555555555", "5555555555555559555ae4aeda4455595555555555559555555555555555555555555555", "5555555555555595554d4aada44a45595555555555555555555555555555555555555555", "55555555555559956aa4aaa433aa45955555555555555555555555555555555555555555", "55555555555559554aaaa445554a59955555555555555555555555559955995555555555", "55555555555559553aaa34355533995555555555555555555555555955c5559555555555", "55555555555595554aa3335555995555555555555555555555555555ccc5cc5555555555", "5555555555559555aa3555555955555555555555555555555555555cc555555555555555", "5555555555555555a45555555555555555555555555555555555555c5555555555555555", "5555555555555554a3555595555555555555555555555555555555c55555555c55555555", "555555555555555ed4555555955555555555555555555555555595c55555555555555555", "555555555555556aaa455559555555555555555555555555555595555555555555555555", "5555555555555534aa445595555555555555555555555555555595555555555555555555", "55555555555555335a365555555555555555555555555555555559555555555555555555", "555555555555555555335555555555555555555555555555555555955555555555555555", "555555555555555555555555555555555555555555555555555555559555555555555555", "555555555555555555555555555555555555555555555555555555555555555555555555"];
const DESIGNS=[
 {id:'three',name:'Three flowers',w:56,h:36,origin:{x:147,y:563},rows:ROWS,order:ORDER,piOf:ch=>MAP[ch]},
 {id:'calla',name:'Calla lilies bundle',w:80,h:96,origin:{x:135,y:503},rows:CALLA_ROWS,order:[15,13,8,2,0,12,5],piOf:ch=>ch==='.'?undefined:parseInt(ch,16)},
 {id:'sunflower',name:'Sunflower field',w:120,h:57,origin:{x:115,y:542},rows:SUNFLOWER_ROWS,order:[9,15,11,1,14,10,4,12,5,0],piOf:ch=>parseInt(ch,16)},
 {id:'koi',name:'Koi pond detailed',w:120,h:57,origin:{x:115,y:542},rows:KOI_ROWS,order:[1,5,3,6,9,4,8,0,11,13,10,2,14,15,7],piOf:ch=>parseInt(ch,16)},
 {id:'koi-simple',name:'Koi pond simple',w:72,h:34,origin:{x:139,y:565},rows:KOI_SIMPLE_ROWS,order:[5,9,10,8,3,6,4,12,13,14,7,11,2],piOf:ch=>parseInt(ch,16)}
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

const PAL_RGB=PALETTE.map(c=>[parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16)]);
function nearestPalette(r,g,b){let best=0,bd=1e18;PAL_RGB.forEach((c,i)=>{const d=(r-c[0])**2+(g-c[1])**2+(b-c[2])**2;if(d<bd){bd=d;best=i}});return best}
// data = RGBA array; returns {rows,order,count} hex-digit rows, '.' = skipped
function pixelsToRows(data,w,h,skipDark){
 const rows=[],counts={};let count=0;
 for(let y=0;y<h;y++){let row='';
  for(let x=0;x<w;x++){const i=(y*w+x)*4,r=data[i],g=data[i+1],b=data[i+2],a=data[i+3];
   if(a<128||(skipDark&&(r+g+b)/3<25)){row+='.';continue}
   const pi=nearestPalette(r,g,b);row+=pi.toString(16);counts[pi]=(counts[pi]||0)+1;count++}
  rows.push(row)}
 const order=Object.keys(counts).map(Number).sort((a,b)=>counts[b]-counts[a]);
 return{rows,order,count};
}
function importedDesign(rec){return{id:rec.id,name:rec.name,w:rec.w,h:rec.h,origin:rec.origin,rows:rec.rows,order:rec.order,imported:true,piOf:ch=>ch==='.'?undefined:parseInt(ch,16)}}
if(typeof module!=='undefined'&&module.exports){module.exports={parseUrl,worldToScreen,screenToWorld,nextPixel,pixels,ORIGIN,PALETTE,wrapPhasePx,detectGridPhase,profileFromImageData,DESIGNS,buildPixels,CALLA_ROWS,SUNFLOWER_ROWS,KOI_ROWS,KOI_SIMPLE_ROWS,nearestPalette,pixelsToRows,importedDesign};return}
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
try{JSON.parse(localStorage.flowerOverlayImported||'[]').forEach(rec=>DESIGNS.push(importedDesign(rec)))}catch(e){}
design=DESIGNS.find(d=>d.id===localStorage.flowerOverlayDesign)||DESIGNS[0];
loadDesignState();
let phaseInfo='not checked yet';
let lastInteract=0, dragging=null;
const cv=document.createElement('canvas');
Object.assign(cv.style,{position:'fixed',left:'0',top:'0',zIndex:999998,pointerEvents:'none',opacity:.55,imageRendering:'pixelated'});
document.body.appendChild(cv);
const bar=document.createElement('div');
Object.assign(bar.style,{position:'fixed',left:'12px',bottom:'12px',zIndex:999999,background:'#121217',color:'#fff',border:'2px solid #e3ac1e',padding:'12px',font:'15px system-ui',width:'min(400px,92vw)',maxWidth:'400px',lineHeight:'1.4',boxSizing:'border-box'});
bar.innerHTML=`<div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><b style="font-size:18px;color:#e3ac1e">Flower overlay v7</b><button id=fg-min title="Minimize panel" style="background:#1a1a22;color:#fff;border:2px solid #e3ac1e;font-size:16px;padding:4px 12px;cursor:pointer">–</button></div>
<div id=fg-body>
<div style="margin:8px 0 4px;font-weight:bold;color:#e3ac1e">Designs</div>
<select id=fg-design style="display:block;width:100%;box-sizing:border-box;background:#1a1a22;color:#ffffff;border:2px solid #e3ac1e;border-radius:0;font-size:18px;font-weight:bold;padding:10px;cursor:pointer"></select>
<div id=fg-design-info style="margin-top:6px"></div><div id=fg-status></div><div id=fg-next style="font-size:17px"></div>
<div id=fg-colors></div>
Opacity <input id=fg-op type=range min=10 max=90 value=55>
Timeout sec <input id=fg-wait type=number value=5 style="width:55px"><br>
<button id=fg-done>Done (N)</button> <button id=fg-back>Back</button> <button id=fg-hide style="font-weight:bold">Hide overlay (H)</button> <button id=fg-reset>Reset</button> <button id=fg-align>Align</button> <button id=fg-auto>Auto-align lines</button><br>
<small>Flashing square = place that pixel yourself. Arrow = 1 cell. Shift+Arrow = 1 screen px fine tune. Auto-align lines fixes half-square offset.</small>
<hr><b>Import photo</b><br>
<small>Pick a photo, choose width in pixels, Convert. It becomes a design at lower pixel resolution, site colors only.</small><br>
<input id=fg-file type=file accept="image/*" style="max-width:100%"><br>
<img id=fg-preview style="max-width:160px;max-height:100px;display:none"><br>
Width <input id=fg-impw type=range min=24 max=160 value=72> <input id=fg-impwn type=number min=24 max=160 value=72 style="width:55px"> px<br>
<label><input id=fg-skipdark type=checkbox> Skip dark/transparent background</label><br>
<button id=fg-convert>Convert / Add design</button> <button id=fg-delimp>Delete imported design</button>
<div id=fg-impstatus></div>
</div>`;
document.body.appendChild(bar);
const $=id=>bar.querySelector('#'+id);
// fallback color buttons (used only if .swatch.active not found)
function buildColorButtons(){
 $('fg-colors').innerHTML='';
 design.order.forEach(pi=>{const b=document.createElement('button');b.textContent=PAL_NAMES[pi];b.style.background=PALETTE[pi];b.style.color=(pi===14||pi===15||pi===8||pi===13||pi===12)?'#000':'#fff';b.style.margin='2px';b.onclick=()=>{manualPi=pi;draw()};$('fg-colors').appendChild(b)});
}
function buildDesignDropdown(){
 $('fg-design').innerHTML='';
 DESIGNS.forEach(d=>{const o=document.createElement('option');o.value=d.id;o.textContent=`${d.name} ${d.w}x${d.h}`;o.style.background='#1a1a22';o.style.color='#ffffff';o.style.fontSize='18px';o.style.padding='10px';$('fg-design').appendChild(o)});
 $('fg-design').value=design.id;
}
buildDesignDropdown();
let importFile=null,importUrl=null;
$('fg-file').onchange=e=>{
 importFile=e.target.files[0]||null;
 if(importUrl)URL.revokeObjectURL(importUrl);
 if(importFile){importUrl=URL.createObjectURL(importFile);$('fg-preview').src=importUrl;$('fg-preview').style.display='block';$('fg-impstatus').textContent='Photo ready: '+importFile.name+'. Set width, press Convert.'}
};
$('fg-impw').oninput=e=>$('fg-impwn').value=e.target.value;
$('fg-impwn').oninput=e=>$('fg-impw').value=e.target.value;
$('fg-convert').onclick=()=>{
 if(!importFile){$('fg-impstatus').textContent='Pick a photo first.';return}
 const w=Math.max(24,Math.min(160,+$('fg-impwn').value||72));
 const img=new Image();
 img.onload=()=>{
  const h=Math.max(1,Math.min(220,Math.round(w*img.naturalHeight/img.naturalWidth)));
  const c=document.createElement('canvas');c.width=w;c.height=h;
  const ctx=c.getContext('2d');ctx.drawImage(img,0,0,w,h);
  let data;try{data=ctx.getImageData(0,0,w,h).data}catch(err){$('fg-impstatus').textContent='Could not read that photo.';return}
  const conv=pixelsToRows(data,w,h,$('fg-skipdark').checked);
  const rec={id:'imp-'+Date.now(),name:'Imported: '+importFile.name.replace(/\.[^.]+$/,'').slice(0,28),w,h,origin:{x:Math.round(175-w/2),y:599-h},rows:conv.rows,order:conv.order};
  let saved=[];try{saved=JSON.parse(localStorage.flowerOverlayImported||'[]')}catch(e){}
  saved.push(rec);
  try{localStorage.flowerOverlayImported=JSON.stringify(saved)}catch(e){$('fg-impstatus').textContent='Photo converted but too big to save in browser storage. Try smaller width.';return}
  draw();design=importedDesign(rec);DESIGNS.push(design);
  localStorage.flowerOverlayDesign=design.id;loadDesignState();buildDesignDropdown();buildColorButtons();phaseInfo='not checked yet';
  $('fg-impstatus').textContent=`Added ${rec.name} ${w}x${h}, ${conv.count} pixels. Bottom sits on black border. Arrow keys move it.`;
  draw();
 };
 img.onerror=()=>$('fg-impstatus').textContent='Could not open that photo.';
 img.src=importUrl;
};
$('fg-delimp').onclick=()=>{
 if(!design.imported){$('fg-impstatus').textContent='Current design is built-in, nothing to delete.';return}
 let saved=[];try{saved=JSON.parse(localStorage.flowerOverlayImported||'[]')}catch(e){}
 localStorage.flowerOverlayImported=JSON.stringify(saved.filter(r=>r.id!==design.id));
 const k=stateKeys(design.id);delete localStorage[k.done];delete localStorage[k.nudge];delete localStorage[k.phase];
 const i=DESIGNS.indexOf(design);if(i>=0)DESIGNS.splice(i,1);
 design=DESIGNS[0];localStorage.flowerOverlayDesign=design.id;loadDesignState();buildDesignDropdown();buildColorButtons();
 $('fg-impstatus').textContent='Imported design deleted.';draw();
};
$('fg-design').onchange=e=>{
 draw(); // persist current design state first
 design=DESIGNS.find(d=>d.id===e.target.value)||DESIGNS[0];
 localStorage.flowerOverlayDesign=design.id;
 loadDesignState();buildColorButtons();phaseInfo='not checked yet';draw();
};
buildColorButtons();
bar.querySelectorAll('button').forEach(b=>{if(b.id!=='fg-min'){b.style.background=b.style.background||'#1a1a22';b.style.color=b.style.color||'#fff';b.style.border='1px solid #e3ac1e';b.style.fontSize='15px';b.style.padding='6px 10px';b.style.margin='2px';b.style.cursor='pointer'}});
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
let overlayHidden=localStorage.flowerOverlayHidden==='1';
let panelMinimized=localStorage.flowerOverlayMinimized==='1';
function applyVisibility(){
 cv.style.display=overlayHidden?'none':'';
 $('fg-hide').textContent=overlayHidden?'Show overlay (H)':'Hide overlay (H)';
 $('fg-body').style.display=panelMinimized?'none':'';
 $('fg-min').textContent=panelMinimized?'+':'–';
 $('fg-min').title=panelMinimized?'Expand panel':'Minimize panel';
 localStorage.flowerOverlayHidden=overlayHidden?'1':'0';
 localStorage.flowerOverlayMinimized=panelMinimized?'1':'0';
}
function toggleOverlay(){overlayHidden=!overlayHidden;applyVisibility()}
$('fg-hide').onclick=toggleOverlay;
$('fg-min').onclick=()=>{panelMinimized=!panelMinimized;applyVisibility()};
applyVisibility();
$('fg-reset').onclick=()=>{done.clear();draw()};
$('fg-align').onclick=()=>{const u=parseUrl(location.pathname);if(u)cam=u;draw()};
$('fg-auto').onclick=autoAlign;
$('fg-op').oninput=e=>cv.style.opacity=e.target.value/100;
addEventListener('keydown',e=>{
 if(['INPUT','SELECT','TEXTAREA'].includes(e.target.tagName))return;
 if(e.key.toLowerCase()==='n')advance();
 if(e.key.toLowerCase()==='h'&&!e.ctrlKey&&!e.metaKey&&!e.altKey)toggleOverlay();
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
