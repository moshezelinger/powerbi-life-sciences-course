// The valley map, built in code. Layout (stylised, not to scale):
// north-west the sky island, west the canyon and the village, the wash down the middle,
// east the 24 plots and the camp.
var MW=84, MH=64, MAP=new Array(MW*MH), VAR=new Array(MW*MH);
function inb(x,y){ return x>=0&&y>=0&&x<MW&&y<MH; }
function setT(x,y,t){ if (inb(x,y)) MAP[y*MW+x]=t; }
function getT(x,y){ return inb(x,y)? MAP[y*MW+x] : T.CLIFF; }
function rectT(x,y,w,h,t){ for (var j=0;j<h;j++) for (var i=0;i<w;i++) setT(x+i,y+j,t); }
var GRID = {x:52, y:8};
function plotPos(n){ var c=(n-1)%6, r=((n-1)/6)|0; return {x:GRID.x+c*5, y:GRID.y+r*5}; }
function gateOf(n){ var p=plotPos(n); return {x:p.x+1, y:p.y+3}; }
function washX(y){ return 44+Math.round(2*Math.sin(y/6)); }
var PROPS = [];  // {kind,x,y (px), solid:[[tx,ty]], show:fn}

var BUILDINGS = [];
function building(x,y,w,h,door,roof){
  BUILDINGS.push({x:x,y:y,w:w,h:h,door:door,roof:roof||T.ROOF});
  rectT(x,y,w,h-1,roof||T.ROOF);
  for (var i=0;i<w;i++) setT(x+i,y+h-1,(i%2)?T.WINDOW:T.WALL);
  setT(door,y+h-1,T.DOOR);
}
function pathLine(x0,y0,x1,y1){ var x=x0,y=y0; setT(x,y,T.PATH); while(x!==x1||y!==y1){ if (x!==x1) x+=x1>x?1:-1; else y+=y1>y?1:-1; if (getT(x,y)!==T.BRIDGE && getT(x,y)!==T.CREEK) setT(x,y,T.PATH); else setT(x,y,T.BRIDGE);} }

function noise(seed){ var r=rng(seed), g=[]; for (var i=0;i<(MW/6+2)*(MH/6+2);i++) g.push(r());
  var gw=(MW/6|0)+2; return function(x,y){ var fx=x/6, fy=y/6, ix=fx|0, iy=fy|0, tx=fx-ix, ty=fy-iy;
    function v(a,b){ return g[b*gw+a]||0; } var s=function(t){return t*t*(3-2*t);}; tx=s(tx); ty=s(ty);
    return v(ix,iy)*(1-tx)*(1-ty)+v(ix+1,iy)*tx*(1-ty)+v(ix,iy+1)*(1-tx)*ty+v(ix+1,iy+1)*tx*ty; }; }

function buildWorld(flooded){
  BUILDINGS=[];
  var r=rng(2026), n=noise(77);
  for (var i=0;i<MW*MH;i++){ MAP[i]=T.SAND; VAR[i]=(r()*4)|0; }
  var x,y;
  // valley vegetation
  for (y=0;y<MH;y++) for (x=0;x<MW;x++){
    if (n(x,y)>.6) setT(x,y,T.GRASS);
    var q=r();
    if (x<40){ if (q<.03) setT(x,y,T.CHOLLA); else if (q<.045) setT(x,y,T.OCO); else if (q<.07) setT(x,y,T.BUSH); else if (q<.075) setT(x,y,T.YUCCA); }
    else { if (q<.05) setT(x,y,T.BUSH); else if (q<.056) setT(x,y,T.YUCCA); else if (q<.062) setT(x,y,T.MESQ); }
  }
  // rocky hills along the north of the valley
  for (y=3;y<7;y++) for (x=41;x<MW;x++) if (r()<.34-(y-3)*.08) setT(x,y,T.ROCK);
  // sky island
  for (y=1;y<17;y++) for (x=1;x<39;x++){ var q2=r(); setT(x,y, q2<.33?T.PINE:(q2<.38?T.FLOWER:T.MEADOW)); }
  rectT(0,17,40,2,T.CLIFF); rectT(39,0,2,19,T.CLIFF); rectT(0,16,40,1,T.CLIFFTOP);
  // canyon
  for (y=19;y<42;y++) for (x=1;x<23;x++){ if (getT(x,y)!==T.CHOLLA && r()<.5) setT(x,y,T.MEADOW); }
  rectT(1,19,3,23,T.CLIFF); rectT(19,19,4,13,T.CLIFF);
  for (y=19;y<32;y++){ setT(4,y,T.CLIFFTOP); }
  for (y=19;y<45;y++){ var cx=13+Math.round(Math.sin(y/3)); setT(cx,y,T.CREEK); setT(cx+1,y,T.CREEK);
    if (r()<.45) setT(cx-1,y,T.SYC); if (r()<.45) setT(cx+2,y,T.SYC); }
  for (y=20;y<25;y++) for (x=5;x<10;x++) if (r()<.4) setT(x,y,T.ROCK);
  // the village
  for (y=25;y<37;y++) for (x=24;x<38;x++) if (SOLID[getT(x,y)]) setT(x,y,T.SAND);
  building(25,26,5,3,27); building(32,26,4,3,33,T.ROOF2);
  // old banner-tail mounds
  for (y=48;y<61;y++) for (x=23;x<38;x++){ var q3=r(); if (q3<.07) setT(x,y,T.MOUND); else if (q3<.25) setT(x,y,T.GRASS); }
  // the wash
  for (y=0;y<MH;y++){ var wx=washX(y); for (x=wx-2;x<=wx+1;x++) setT(x,y, flooded?T.WATER:T.GRAVEL);
    if (r()<.3) setT(wx-3,y,T.MESQ); if (r()<.3) setT(wx+2,y,T.MESQ); }
  // the grid of plots
  for (y=GRID.y-1;y<GRID.y+21;y++) for (x=GRID.x-1;x<GRID.x+31;x++) setT(x,y, (y-GRID.y)%5===4||(x-GRID.x)%5===4? T.PATH : T.SAND);
  for (var p=1;p<=24;p++){ var pp=plotPos(p), tr=DATA.plots[p-1], ft= tr==='control'?T.FENCE_C:(tr==='exclosure'?T.FENCE_X:T.FENCE_R);
    for (i=0;i<4;i++){ setT(pp.x+i,pp.y,ft); setT(pp.x+i,pp.y+3,ft); setT(pp.x,pp.y+i,ft); setT(pp.x+3,pp.y+i,ft); }
    rectT(pp.x+1,pp.y+1,2,2,T.PLOT); VAR[(pp.y+1)*MW+pp.x+1]=0; VAR[(pp.y+2)*MW+pp.x+2]=1; VAR[(pp.y+1)*MW+pp.x+2]=1; VAR[(pp.y+2)*MW+pp.x+1]=2;
    setT(pp.x+1,pp.y+3,T.GATE); }
  // Sahar's shed below the grid
  for (y=28;y<33;y++) for (x=55;x<66;x++) setT(x,y,T.SAND);
  building(57,29,4,3,58);
  // the camp
  for (y=40;y<57;y++) for (x=53;x<74;x++){ var edge = x<55||x>71||y>54; if (SOLID[getT(x,y)] && !(edge && getT(x,y)===T.YUCCA)) setT(x,y, r()<.3?T.GRASS:T.SAND); }
  building(55,41,7,4,58);
  setT(64,45,T.BOARD);
  // roads
  pathLine(62,27,62,47); pathLine(62,47,58,47); pathLine(58,45,58,47); pathLine(53,48,62,48);
  var cx48=washX(48); pathLine(cx48+2,48,53,48); pathLine(30,48,cx48-3,48); pathLine(30,48,30,31); pathLine(24,31,cx48-3,31); pathLine(27,29,27,31); pathLine(33,29,33,31);
  pathLine(10,34,30,34); pathLine(30,34,30,31); pathLine(10,19,10,34); pathLine(7,31,10,31); pathLine(51,27,51,10); pathLine(51,27,62,27); pathLine(58,32,58,33); pathLine(58,33,62,33);
  pathLine(10,17,10,12); pathLine(10,12,20,12); pathLine(20,12,20,8); pathLine(20,8,26,8); pathLine(26,8,26,6);
  // Dor's tag hut and Neta's midden
  building(5,28,4,3,6,T.ROOF2); pathLine(6,31,7,31);
  // borders
  for (x=0;x<MW;x++){ setT(x,0,T.MTN); setT(x,MH-1,T.ROCK); } for (y=0;y<MH;y++){ setT(0,y,T.CLIFF); setT(MW-1,y,T.ROCK); }
  // no tree right below a path on the sky island, so the walkers stay in sight
  for (y=2;y<16;y++) for (x=1;x<39;x++) if (getT(x,y)===T.PATH) for (i=-1;i<2;i++) if (getT(x+i,y+1)===T.PINE) setT(x+i,y+1,T.FLOWER);
  // the mountain range along the north: two rows over the sky island, three over the valley
  rectT(1,1,38,1,T.MTN); rectT(41,1,MW-42,2,T.MTN);
  // keep a free square in front of each place people stand
  [[58,46],[58,32],[59,32],[27,29],[33,29],[6,31],[7,31],[64,46],[26,6],[27,6],[26,7],[7,22],[8,22],[9,22],[8,23],[9,23],[8,21]].forEach(function(q){ if (getT(q[0],q[1])!==T.PATH) setT(q[0],q[1],T.SAND); });
  setT(10,17,T.PATH); setT(10,18,T.PATH);
  MARKS.forEach(function(m){ if (SOLID[getT(m.x,m.y)]) setT(m.x,m.y,T.SAND); });

  PROPS = [
    {kind:'fire', x:60*16, y:50*16, solid:[[60,50]]},
    {kind:'tent', x:66*16, y:48*16-8, solid:[[66,49],[67,49]]},
    {kind:'truck', x:55*16, y:48*16+12, solid:[[55,49],[56,49]]},
    {kind:'car', x:(washX(47)-1)*16, y:47*16-4, solid:[], show:function(){ return !G.f.ch2done; }},
    {kind:'jeep', x:68*16, y:52*16, solid:[[68,53],[69,53]], show:function(){ return G.f.ch2done; }},
    {kind:'midden', x:5*16, y:22*16-4, solid:[[5,22],[6,22]]},
    {kind:'tower', x:26*16, y:2*16, solid:[[26,3],[26,4]]},
    {kind:'pine_down', x:9*16, y:17*16-6, solid:[[9,17],[10,17]], show:function(){ return !G.f.skyOpen; }},
    {kind:'trap', x:70*16, y:44*16, solid:[[70,44]]}
  ];
  if (!MTN_BAND){ initScenery(); buildMountains(39); }
  if (GROUND_CV) bakeGround(38,50); else bakeGround();
}
function isSolid(x,y){
  var t=getT(x,y); if (SOLID[t]) { if (t===T.GATE && G.f.gate20 && x===gateOf(20).x && y===gateOf(20).y) return false; return true; }
  for (var i=0;i<PROPS.length;i++){ var p=PROPS[i]; if (p.show && !p.show()) continue; for (var j=0;j<p.solid.length;j++) if (p.solid[j][0]===x&&p.solid[j][1]===y) return true; }
  return false;
}

// Places to look at. Each gives one knowledge coin the first time.
var MARKS = [
  {id:'m1977', x:50, y:28, name:'השלט של 1977', text:['"Portal Project. כאן סופרים מכרסמים מאז יולי 1977."','20 הקטר בעמק, בגובה של כ-1,300 מטר. 24 חלקות, ובכל אחת 49 יתדות.']},
  {id:'mholes', x:58, y:12, name:'הגדר עם החורים', text:['חלקה 2: גדר עם חורים קטנים בתחתית.','עכבר כיס עובר בקלות. חולדת קנגורו גדולה מדי.']},
  {id:'msolid', x:50, y:9, name:'הגדר בלי שערים', text:['חלקה 1: גדר בלי שערי כניסה למכרסמים.','מכרסמים עשויים להיכנס בכל זאת; את מי שנלכד בחלקה מוציאים ממנה. כך בודקים מה קורה לצמחים כשהם מורחקים.']},
  {id:'mcreo', x:70, y:34, name:'ריח הגשם', text:['שיח קריאוזוט. אחרי גשם הוא מפיץ ריח חריף.','אנשים כאן קוראים לו פשוט "ריח המדבר אחרי הגשם".']},
  {id:'mgauge', x:70, y:45, name:'מד הגשם', text:['מד הגשם של התחנה. הוא רושם כל שעה, מאז 1989.','בחורף יורד כאן בדרך כלל גשם שקט. ב-24 בינואר 2026 ירדו ביום אחד 32 מ"מ, וזה חריג.','בקיץ מגיעות סופות רעמים קצרות וחזקות, ואחריהן הוואדי עלול להציף.','בסופה קשה המכשיר נכבה לפעמים. אז נשארים ביומן חודשים בלי מדידה.']},
  {id:'mmoon', x:63, y:46, name:'לוח השנה של סהר', text:['סביב כל מולד מצויר עיגול אדום. לידו כתוב: "סבב".','סביב הירח המלא אין אף עיגול.']},
  {id:'mmound', x:30, y:54, name:'תלים ריקים', text:['תלים גדולים של חולדת הקנגורו בעלת זנב הדגל.','ב-1978 היו כאן הרבה כאלה פעילים. היום רובם ריקים.']},
  {id:'moco', x:36, y:41, name:'האוקוטיו', text:['גבעולים ארוכים וקוצניים. בינואר הם נראים מתים, אבל הם חיים.','אחרי גשם הם מתכסים עלים ירוקים תוך ימים, ובאביב נפתחים בקצה פרחים אדומים.']},
  {id:'mfeed', x:34, y:30, name:'מאכילי יונקי הדבש', text:['בכפר הקטן תלויים מאכילים עם מי סוכר.','באביב ובקיץ מגיעים אליהם יונקי דבש מכמה מינים, וצפרים מגיעים אחריהם. בינואר שקט כאן.']},
  {id:'mcliff', x:18, y:33, name:'צוקי הקניון', text:['צוקים כתומים ואדומים של סלע ריוליט.','הסלע נוצר מאפר של התפרצויות געשיות לפני מיליוני שנים.']},
  {id:'msyc', x:16, y:22, name:'הדולבים', text:['דולבים אריזוניים עם קליפה לבנה, לאורך הנחל. בינואר כמעט כל העלים כבר נשרו.','כאן יש מים זורמים גם כשהעמק למטה יבש.']},
  {id:'mnodata', x:16, y:12, name:'כאן אין נתונים', text:['"מכאן והלאה המחקר לא מודד."','אין נתונים זה לא אומר שאין חיות. זה רק אומר שאף אחד לא ספר.']},
  {id:'msky', x:31, y:9, name:'האי בשמיים', text:['למעלה יער אורנים, ולמטה מדבר.','ההרים האלה עומדים לבד מעל העמק, כמו אי בים של חול.']}
];
