// Pixel art drawn in code: tiles, people, rodents, props. Everything is cached on small canvases.
var T = {SAND:0,GRASS:1,BUSH:2,MESQ:3,CHOLLA:4,OCO:5,YUCCA:6,ROCK:7,CLIFF:8,WATER:9,GRAVEL:10,PATH:11,
  FENCE_C:12,FENCE_X:13,FENCE_R:14,GATE:15,PLOT:16,WALL:17,ROOF:18,DOOR:19,PINE:20,MEADOW:21,CREEK:22,
  SYC:23,BRIDGE:24,MOUND:25,FLOWER:26,WINDOW:27,CLIFFTOP:28,GATE_OPEN:29,ROOF2:30,BOARD:31,MTN:32};
var SOLID = {}; [2,3,4,5,6,7,8,9,12,13,14,15,17,18,19,20,22,23,27,28,30,31,32].forEach(function(t){SOLID[t]=1;});
var NTILES = 33, VARS = 4;

var PAL = {
  sand:'#e9c88f', sand2:'#dfb97c', sandD:'#c99d62', sandL:'#f4dcae',
  grass:'#c2b05c', grass2:'#a59443', grassL:'#dccb7a',
  bush:'#5d7a33', bushD:'#3e5523', bushL:'#86a04c',
  trunk:'#6b4a2e', rock:'#a88b6c', rockD:'#7b6249', rockL:'#c8ad8c',
  cliff:'#c4572c', cliffD:'#8c3518', cliffL:'#e07c46',
  water:'#4f7ea6', waterD:'#3a6288', waterL:'#8db8d8',
  gravel:'#cdb79a', path:'#d9a66a', pathD:'#c18e55',
  fence:'#8c9198', post:'#4d5156', wall:'#efe2c8', wallD:'#cdb999', roof:'#9c4a2c', roofD:'#73331d', roof2:'#5d6b74', roof2D:'#434e55',
  pine:'#2e5d3b', pineD:'#1d3f27', pineL:'#4c7e52', meadow:'#86a552', meadowD:'#6c8a3f',
  creek:'#5c9ec3', syc:'#8fb35a', sycD:'#62853a', bark:'#e7e0cf', ink:'#2a1d14'
};

function rng(seed){ var s = seed>>>0 || 1; return function(){ s ^= s<<13; s>>>=0; s ^= s>>17; s ^= s<<5; s>>>=0; return (s%10000)/10000; }; }
function mk(w,h){ var c=document.createElement('canvas'); c.width=w; c.height=h; var x=c.getContext('2d'); x.imageSmoothingEnabled=false; return c; }
function R(x,a,b,w,h,c){ x.fillStyle=c; x.fillRect(a,b,w,h); }
function P(x,a,b,c){ x.fillStyle=c; x.fillRect(a,b,1,1); }
function oval(x,cx,cy,rx,ry,c){ x.fillStyle=c; for (var j=-ry;j<=ry;j++){ var w=Math.round(rx*Math.sqrt(Math.max(0,1-(j*j)/((ry+.5)*(ry+.5))))); x.fillRect(Math.round(cx-w),Math.round(cy+j),w*2+1,1);} }

// Adds a dark outline around every opaque shape on a small canvas.
function outline(cv, col){
  var x=cv.getContext('2d'), w=cv.width, h=cv.height, d=x.getImageData(0,0,w,h), o=x.createImageData(w,h), a=d.data, b=o.data;
  var rgb=[parseInt(col.substr(1,2),16),parseInt(col.substr(3,2),16),parseInt(col.substr(5,2),16)];
  for (var y=0;y<h;y++) for (var i=0;i<w;i++){ var k=(y*w+i)*4; if (a[k+3]>0) continue;
    var n=false; [[1,0],[-1,0],[0,1],[0,-1]].forEach(function(q){ var X=i+q[0],Y=y+q[1]; if(X>=0&&Y>=0&&X<w&&Y<h&&a[(Y*w+X)*4+3]>200) n=true; });
    if (n){ b[k]=rgb[0]; b[k+1]=rgb[1]; b[k+2]=rgb[2]; b[k+3]=255; } }
  var t=mk(w,h); t.getContext('2d').putImageData(o,0,0); x.drawImage(t,0,0); return cv;
}

// A boulder lit from the upper left: dark underside, lit crown, a cast shadow on the sand.
function boulder(x,cx,cy,rx,ry,r){
  oval(x,cx+2,cy+ry-1,rx,2,'rgba(150,100,50,.45)');
  oval(x,cx,cy,rx,ry,PAL.rockD); oval(x,cx-1,cy-1,rx-1,ry-1,PAL.rock); oval(x,cx-2,cy-2,Math.max(1,rx-3),Math.max(1,ry-3),PAL.rockL);
  for (var i=0;i<4;i++) P(x,cx-rx+2+(r()*(rx*2-4)|0),cy-ry+2+(r()*(ry*2-3)|0),r()<.5?PAL.rockD:PAL.rockL);
  var kx=cx+(r()*3|0)-1; for (i=0;i<ry-1;i++) P(x,kx+(i>>1),cy-1+i,PAL.rockD);
  P(x,cx-rx+2,cy-ry+2,'#e3cdb0'); P(x,cx-rx+3,cy-ry+1,'#e3cdb0');
}

// Tiles that repeat: the bridge, and streaks that move over the water.
// Soils and cliffs are painted in scenery.js, and everything that stands is an object below.
function drawTile(x,t,v){
  var r=rng(t*977+v*131+7), i;
  switch(t){
  case T.WATER: for (i=0;i<4;i++){ var y=((r()*4|0)*4+v*4)%16, a=(r()*11)|0; R(x,a,y,1,4+(r()*3|0),'rgba(222,200,166,.5)'); R(x,a+1,y+2,1,3,'rgba(74,56,40,.35)'); } if (v%2) R(x,(r()*10)|0,(r()*14)|0,3,1,'rgba(240,226,200,.6)'); break;
  case T.CREEK: for (i=0;i<3;i++){ var y2=((r()*4|0)*4+v*4)%16; R(x,2+(r()*11)|0,y2,1,3+(r()*2|0),'rgba(214,240,250,.6)'); } break;
  case T.BRIDGE: for (i=0;i<16;i+=4){ R(x,i,1,4,14,'#a87c4e'); R(x,i,1,1,14,'#6b4a2e'); R(x,i+1,1,1,14,'#c79a68'); P(x,i+2,4+((i*3+v)%8),'#8a6238'); } R(x,0,0,16,2,'#7a5432'); R(x,0,14,16,2,'#5a3b22'); R(x,0,0,16,1,'#c79a68'); break;
  }
}
var SPR = {};  // every finished drawing, by key
var ATLAS = null;
function buildAtlas(){ ATLAS = mk(16*NTILES, 16*VARS); var x=ATLAS.getContext('2d');
  for (var t=0;t<NTILES;t++) for (var v=0;v<VARS;v++){ x.save(); x.translate(t*16,v*16); drawTile(x,t,v); x.restore(); } }


/* ---------- things that stand on the ground: drawn taller than a tile and sorted by depth ---------- */
// Each returns {c, ox, oy}: a small canvas and where to put it relative to the tile's corner.
// Plants look the way they do in January: ocotillo without flowers, mesquite and sycamore almost bare, dry yucca stalks, snow on the pines.
var OBJ = {};
var STANDS = {}; [T.BUSH,T.MESQ,T.CHOLLA,T.OCO,T.YUCCA,T.ROCK,T.PINE,T.SYC,T.BOARD,T.FENCE_C,T.FENCE_X,T.FENCE_R,T.GATE,T.GATE_OPEN].forEach(function(t){ STANDS[t]=1; });
function twig(x, x0, y0, x1, y1, w, c){ var n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0),1); for (var i=0;i<=n;i++) R(x, Math.round(x0+(x1-x0)*i/n), Math.round(y0+(y1-y0)*i/n), w, 1, c); }
function objArt(t, v){
  var key=t*8+v; if (OBJ[key]) return OBJ[key];
  var r=rng(t*577+v*199+3), c, x, i, k, ox=0, oy=0;
  if (t===T.BUSH){ // creosote: many thin stems from one base, small resinous leaves
    c=mk(22,20); x=c.getContext('2d'); ox=-3; oy=-4;
    for (i=0;i<7;i++) twig(x,11,18,3+i*2.7,6+Math.abs(i-3)*1.6,1,'#5a4a36');
    for (i=0;i<70;i++){ var an=r()*Math.PI*2, q=Math.sqrt(r()), px=11+Math.cos(an)*q*8.6, py=8+Math.sin(an)*q*5.6; var lit=(px+py*1.4)<18+r()*5; R(x,Math.round(px),Math.round(py),2,1,lit?(r()<.5?'#9bab4e':'#83963f'):(r()<.5?'#5f7332':'#4a5c28')); }
    for (i=0;i<9;i++) P(x,4+(r()*12|0),3+(r()*6|0),'#c3cd74'); outline(c,'#33401d'); }
  else if (t===T.MESQ){ // bare in winter, a few yellow leaves left
    c=mk(28,30); x=c.getContext('2d'); ox=-6; oy=-14; R(x,13,20,3,9,'#5b4230'); R(x,13,20,1,9,'#7d5f45');
    [[14,21,5,9],[14,21,9,5],[14,20,14,3],[15,20,20,5],[15,21,24,10],[9,14,3,13],[19,13,25,14],[14,14,11,6],[15,13,18,3]].forEach(function(b){ twig(x,b[0],b[1],b[2],b[3],b[1]>18?2:1,'#6b4e38'); });
    for (i=0;i<34;i++){ var a2=r()*Math.PI*2, q2=Math.sqrt(r()); P(x,Math.round(14+Math.cos(a2)*q2*12),Math.round(9+Math.sin(a2)*q2*7),r()<.5?'#8a6b4c':(r()<.5?'#c9a845':'#8c9a4a')); } outline(c,'#33241a'); }
  else if (t===T.CHOLLA){ c=mk(20,24); x=c.getContext('2d'); ox=-2; oy=-9;
    [[9,8,3,15],[4,9,3,7],[13,6,3,8],[6,14,5,3],[11,12,4,3],[9,3,3,6]].forEach(function(b){ R(x,b[0],b[1],b[2],b[3],'#8aa055'); R(x,b[0]+b[2]-1,b[1],1,b[3],'#667d3c'); });
    for (i=0;i<40;i++){ var u=(r()*20)|0, w2=(r()*23)|0; if (x.getImageData(u,w2,1,1).data[3]) P(x,u,w2,r()<.6?'#f6efcf':'#d9cf9c'); }
    P(x,5,8,'#d9b944'); P(x,14,5,'#d9b944'); P(x,10,2,'#d9b944'); outline(c,'#3c4a22'); }
  else if (t===T.OCO){ c=mk(26,32); x=c.getContext('2d'); ox=-5; oy=-17;
    [[2,8],[6,3],[10,1],[14,2],[19,4],[23,9]].forEach(function(b,n){ for (k=0;k<=28;k++){ var f=k/28, X=12+(b[0]-12)*Math.pow(f,.8), Y=30-(30-b[1])*f; P(x,Math.round(X),Math.round(Y),n%2?'#75705a':'#8c8668'); if (k%3===0) P(x,Math.round(X)+(k%2?1:-1),Math.round(Y),'#5b5646'); if (k%5===0 && v%2) P(x,Math.round(X)+1,Math.round(Y),'#7f9a4a'); } });
    outline(c,'#3b3628'); }
  else if (t===T.YUCCA){ c=mk(24,34); x=c.getContext('2d'); ox=-4; oy=-19;
    twig(x,12,16,12+(v%2?1:-1),2,1,'#a08a5e'); for (i=0;i<6;i++){ P(x,11+(i%2)*2,3+i,'#c7ad78'); P(x,10+(i%3)*2,2+i,'#8a7448'); }
    R(x,10,20,4,13,'#8a7350'); for (i=0;i<7;i++) R(x,9+(i%2),21+i*2,6,1,'#b59b6c');
    for (i=0;i<11;i++){ var an2=Math.PI*(1.36*i/10-.18), L2=i%2?10.5:9; twig(x,12,18,12+Math.cos(an2)*L2*1.04,18-Math.sin(an2)*L2,1,i%2?'#a4bb78':'#6f8f4e'); } oval(x,12,18,3,2,'#6f8f4e'); outline(c,'#36421f'); }
  else if (t===T.ROCK){ c=mk(20,20); x=c.getContext('2d'); ox=-2; oy=-4;
    if (v===0) boulder(x,10,12,7,6,r); else if (v===1){ boulder(x,6,14,4,4,r); boulder(x,13,11,5,6,r); } else if (v===2){ boulder(x,9,13,8,4,r); boulder(x,12,9,5,3,r); } else { boulder(x,9,10,5,7,r); boulder(x,15,15,3,2,r); } outline(c,'#4a3626'); }
  else if (t===T.PINE){ c=mk(22,32); x=c.getContext('2d'); ox=-3; oy=-17; R(x,10,26,3,5,'#5a3d28'); R(x,10,26,1,5,'#7d5a3c');
    for (k=0;k<4;k++){ var cy=8+k*6, hw=4+k*1.8; for (i=0;i<=7;i++){ var ww=Math.round(hw*(i+1)/8); R(x,11-ww,cy-6+i,ww*2+1,1,i>5?'#1f4230':(k%2?'#2f6143':'#2a573c')); R(x,11-ww,cy-6+i,Math.max(1,ww>>1),1,'#477a56'); } for (i=0;i<hw*2;i+=2) P(x,Math.round(11-hw+i),cy+2,'#1f4230'); }
    for (k=0;k<4;k++){ var n2=2+k; for (i=0;i<n2;i++) if (r()<.6) R(x,Math.round(11-(3+k*1.7)+i*2),7+k*6-(i>>1)+1,2,1,r()<.7?'#f4f9ff':'#c9d8ec'); } R(x,10,1,2,1,'#f4f9ff'); outline(c,'#132a1f'); }
  else if (t===T.SYC){ c=mk(32,42); x=c.getContext('2d'); ox=-8; oy=-26;
    var bk='#efe9dc', bs='#b9b0a0'; R(x,14,22,4,19,bk); R(x,17,22,1,19,bs); R(x,15,27,2,2,'#a39a86'); R(x,14,34,2,1,'#a39a86');
    [[15,24,5,12,2],[16,24,26,11,2],[15,22,13,8,2],[17,20,21,6,1],[8,15,2,9,1],[8,15,8,6,1],[22,14,29,8,1],[23,13,24,4,1],[14,12,10,4,1],[14,12,17,3,1],[5,12,1,14,1],[26,11,31,14,1]].forEach(function(b){ twig(x,b[0],b[1],b[2],b[3],b[4],bk); });
    for (i=0;i<26;i++){ var a3=r()*Math.PI*2, q3=Math.sqrt(r()); R(x,Math.round(16+Math.cos(a3)*q3*14),Math.round(11+Math.sin(a3)*q3*9),2,r()<.4?2:1,['#d09a3a','#b8722c','#e0b85a','#9c5a26'][(r()*4)|0]); } outline(c,'#54483a'); }
  else if (t===T.BOARD){ c=mk(22,24); x=c.getContext('2d'); ox=-3; oy=-8; R(x,3,16,2,8,'#5a3d28'); R(x,17,16,2,8,'#5a3d28'); R(x,0,2,22,15,'#7a5232'); R(x,1,3,20,13,'#d9bd8a'); R(x,0,1,22,2,'#a8522f');
    R(x,3,5,5,4,'#fffdf5'); R(x,4,6,3,1,'#c4572c'); R(x,10,5,8,5,'#fffdf5'); R(x,11,8,1,1,'#1f7f78'); R(x,13,7,1,2,'#1f7f78'); R(x,15,6,1,3,'#1f7f78'); R(x,4,11,6,4,'#f2d98a'); R(x,12,12,6,3,'#bfe0ea'); P(x,5,5,'#d33'); P(x,14,5,'#d33'); outline(c,PAL.ink); }
  return OBJ[key]={c:c,ox:ox,oy:oy};
}
// A plot fence, joined to its neighbours. Wire mesh below, a smooth metal strip on top that rodents cannot climb.
// Control plots have large openings at the ground, kangaroo-rat exclosures have small ones, removal plots have none.
function fenceArt(t, n){ // n: bits 1 up, 2 right, 4 down, 8 left
  var key='fc'+t+'_'+n; if (OBJ[key]) return OBJ[key];
  var c=mk(16,20), x=c.getContext('2d'), i, j, wire='#878d94', wd='#5f656c', strip='#d7dde2', sh='#9aa1a8', solid=t===T.FENCE_R;
  function mesh(a,w){ for (j=9;j<17;j++) for (i=a;i<a+w;i++) if ((i+j)%3===0||(i-j+30)%3===0) P(x,i,j,(i+j)%2?wire:wd); R(x,a,16,w,1,wd); R(x,a,5,w,4,strip); R(x,a,5,w,1,'#f6f9fb'); R(x,a,8,w,1,sh); }
  var a=(n&8)?0:7, b=(n&2)?16:9;
  if (n&10){ mesh(a,b-a);
    if (!solid){ var big=t===T.FENCE_C; [3,11].forEach(function(p){ if (p<a||p>b-3) return; if (big){ R(x,p-1,12,4,5,'#2a1d14'); R(x,p-1,11,4,1,strip); } else { R(x,p,14,2,3,'#2a1d14'); R(x,p,13,2,1,strip); } }); } }
  if (n&5){ var y0=(n&1)?0:5, y1=(n&4)?20:9; R(x,6,y0,4,y1-y0,sh); R(x,7,y0,2,y1-y0,strip); R(x,7,y0,1,y1-y0,'#f6f9fb'); R(x,10,y0+1,1,y1-y0-1,'rgba(60,38,20,.3)'); }
  if ((n&10)&&(n&5) || n===5&&0){ R(x,6,3,4,14,'#3f444a'); R(x,6,3,1,14,'#6b7178'); R(x,6,2,4,1,'#c9ced4'); }
  return OBJ[key]={c:c,ox:0,oy:-4};
}
function gateArt(open){
  var key='gate'+(open?1:0); if (OBJ[key]) return OBJ[key];
  var c=mk(16,20), x=c.getContext('2d'); [0,13].forEach(function(p){ R(x,p,2,3,15,'#3f444a'); R(x,p,2,1,15,'#6b7178'); R(x,p,1,3,1,'#c9ced4'); });
  if (open){ R(x,3,5,3,12,'#8a5a34'); R(x,3,5,1,12,'#b98150'); } else { R(x,3,5,10,12,'#a8703f'); R(x,3,5,10,1,'#d09a62'); for (var i=0;i<10;i+=3) R(x,3+i,6,1,11,'#7a4a28'); R(x,3,10,10,1,'#7a4a28'); R(x,10,9,2,3,'#f2c14a'); }
  return OBJ[key]={c:c,ox:0,oy:-4};
}
function isFence(t){ return (t>=T.FENCE_C&&t<=T.GATE)||t===T.GATE_OPEN; }
function standing(t, v, x, y){
  if (t===T.GATE||t===T.GATE_OPEN) return gateArt(t===T.GATE_OPEN);
  if (isFence(t)) return fenceArt(t, (isFence(getT(x,y-1))?1:0)|(isFence(getT(x+1,y))?2:0)|(isFence(getT(x,y+1))?4:0)|(isFence(getT(x-1,y))?8:0));
  return objArt(t, v);
}

// Props bigger than one tile. PROP_AT shifts a drawing from its map position, so taller art keeps the same footprint.
var PROP_AT = {car:[-3,-9], jeep:[-3,-9], truck:[-4,-10], tent:[-4,-8], fire:[-2,-6], tower:[-6,-22], midden:[-4,-8], pine_down:[-6,-6], trap:[-1,2]};
function wheels(x, a, b, y){ [a,b].forEach(function(p){ oval(x,p,y,3,3,'#1d1a18'); oval(x,p,y,1,1,'#aeb4ba'); }); }
function propArt(kind, t){
  var fr=(t|0)%4, key='p'+kind+(kind==='fire'?fr:''); if (SPR[key]) return SPR[key];
  var c, x, i, j, rr;
  if (kind==='car'||kind==='jeep'){ // Gideon's rented jeep, with a mud line after the flood
    c=mk(40,30); x=c.getContext('2d'); R(x,3,13,34,10,'#e4ded2'); R(x,3,13,34,2,'#f7f3ea'); R(x,3,20,34,3,'#b9b1a2'); R(x,8,4,20,10,'#d8d1c3'); R(x,8,3,20,2,'#f7f3ea'); R(x,10,6,7,6,'#7fb0cc'); R(x,19,6,8,6,'#7fb0cc'); R(x,10,6,7,2,'#b9dcec'); R(x,19,6,8,2,'#b9dcec'); R(x,18,5,1,15,'#a49c8c'); R(x,15,15,2,1,'#6d675c'); R(x,34,15,3,3,'#f7dc7a'); R(x,3,15,2,3,'#c4452c'); R(x,1,21,38,2,'#5d5a55'); R(x,12,1,12,2,'#5d5a55');
    wheels(x,10,30,24); if (kind==='car'){ outline(c,PAL.ink); for (i=0;i<40;i++) for (j=17+((i*3)%4===0?1:0);j<30;j++) P(x,i,j, j===17+((i*3)%4===0?1:0)? '#e6d6ba' : ((i+j*3)%7===0?'#a08667':'rgba(120,98,72,.92)')); }
    else for (i=0;i<30;i++) P(x,3+((i*13)%34),18+((i*7)%5),'#a08056'); }
  else if (kind==='truck'){ c=mk(42,30); x=c.getContext('2d'); R(x,2,13,38,10,'#3f6f5a'); R(x,2,13,38,2,'#5d9179'); R(x,2,20,38,3,'#2b5141'); R(x,22,4,14,10,'#3f6f5a'); R(x,22,3,14,2,'#5d9179'); R(x,24,6,10,6,'#7fb0cc'); R(x,24,6,10,2,'#b9dcec'); R(x,3,8,18,6,'#2b5141'); R(x,4,7,7,5,'#b98a5a'); R(x,12,6,8,6,'#c9ced4'); R(x,12,6,8,1,'#f2f4f6'); R(x,14,8,1,4,'#8c9198'); R(x,17,8,1,4,'#8c9198'); R(x,37,15,3,3,'#f7dc7a'); R(x,2,15,2,3,'#c4452c'); R(x,1,21,40,2,'#5d5a55'); wheels(x,10,32,24); }
  else if (kind==='fire'){ c=mk(20,24); x=c.getContext('2d'); [[4,20],[8,22],[13,22],[17,20],[2,18],[18,17]].forEach(function(p,n){ oval(x,p[0],p[1],2,1,n%2?'#8d8478':'#a89d8e'); });
    twig(x,4,20,15,17,2,'#5a3d28'); twig(x,5,17,16,20,2,'#7a5638'); var hh=[0,2,1,3][fr], sw=[0,1,0,-1][fr];
    for (j=0;j<12+hh;j++){ var w=Math.round(5.4*Math.sin(Math.PI*Math.min(1,(j+2)/(13+hh)))*(1-j/(20+hh))), cx0=10+Math.round(sw*j/8); R(x,cx0-w,18-j,w*2+1,1,'#e2553a'); if (j<9+hh/2) R(x,cx0-Math.max(0,w-2),18-j,Math.max(0,w-2)*2+1,1,'#f49a35'); if (j<6) R(x,cx0-Math.max(0,w-4),18-j,Math.max(0,w-4)*2+1,1,'#fbe58a'); }
    P(x,6+fr,5-(fr%2)*2,'#f7b04a'); P(x,14-fr,3+fr,'#f49a35'); }
  else if (kind==='tower'){ // weather station: mast, solar panel, rain gauge, cups
    c=mk(28,54); x=c.getContext('2d'); R(x,13,8,2,44,'#aeb4ba'); R(x,13,8,1,44,'#e2e6ea'); twig(x,13,30,5,52,1,'#7d838a'); twig(x,14,30,23,52,1,'#7d838a'); R(x,3,14,22,1,'#8c9198'); oval(x,3,12,2,1,'#f2f0ea'); oval(x,8,12,1,1,'#f2f0ea'); R(x,5,10,1,4,'#5d6268'); R(x,20,8,6,2,'#c4572c'); R(x,18,9,3,1,'#5d6268'); R(x,8,20,8,8,'#efece4'); for (i=0;i<4;i++) R(x,8,21+i*2,8,1,'#bdb7ab'); for (i=0;i<7;i++) R(x,16+i,24+i,8-(i>>1),1,i%2?'#2c4a7a':'#3f66a0'); R(x,11,3,6,5,'#f2f0ea'); R(x,11,3,6,1,'#7d838a'); }
  else if (kind==='midden'){ // a woodrat house: sticks, cholla joints, and shiny things
    c=mk(42,30); x=c.getContext('2d'); rr=rng(5); oval(x,21,20,18,8,'#4a3324'); oval(x,20,15,13,7,'#5c4230'); var cols=['#8a6a40','#a7865a','#6b4a2e','#c0a070'];
    for (i=0;i<110;i++){ var ang=rr()*Math.PI*2, q=Math.sqrt(rr()), px=21+Math.cos(ang)*q*17, py=17+Math.sin(ang)*q*9, l=3+(rr()*5|0), up=rr()<.5; for (j=0;j<l;j++) P(x,Math.round(px+j-l/2),Math.round(py+(up?-j:j)*.4),cols[(i*7)%4]); }
    for (i=0;i<12;i++){ var gx=6+(rr()*29|0), gy=9+(rr()*15|0); R(x,gx,gy,3,2,'#8aa055'); P(x,gx,gy,'#f1ebc4'); P(x,gx+2,gy+1,'#f1ebc4'); } oval(x,21,23,4,3,'#1d130d'); oval(x,21,22,3,1,'#33231a'); R(x,29,13,3,2,'#f2c14a'); P(x,30,12,'#fff6c8'); R(x,11,18,2,2,'#cfd6dc'); P(x,11,18,'#ffffff'); }
  else if (kind==='pine_down'){ c=mk(46,26); x=c.getContext('2d'); R(x,4,12,32,6,'#5a3d28'); R(x,4,12,32,2,'#7d5a3c'); for (i=0;i<9;i++) R(x,6+i*3,15,1,2,'#432c1c'); oval(x,4,15,3,4,'#432c1c'); oval(x,4,15,1,2,'#a87c4e'); [[1,9],[0,18],[2,22],[6,8]].forEach(function(p){ twig(x,5,15,p[0],p[1],1,'#5a3d28'); }); for (i=0;i<6;i++){ oval(x,24+i*3,14-(i%2)*3,5,7-(i>>1),i%2?'#2f6143':'#1f4230'); oval(x,23+i*3,11-(i%2)*3,2,1,i%3?'#477a56':'#f4f9ff'); } }
  else if (kind==='tent'){ c=mk(42,32); x=c.getContext('2d'); for (i=0;i<22;i++){ R(x,20-Math.round(i*.86),7+i,Math.round(i*.86)+1,1,i%7===6?'#c9683a':'#e8924a'); R(x,21,7+i,Math.round(i*.86)+1,1,i%7===6?'#a5522a':'#c97538'); } for (i=0;i<15;i++) R(x,21-(i>>2),14+i,1+(i>>1),1,'#4a2614'); R(x,19,5,3,3,'#6b4a2e'); twig(x,20,8,1,30,1,'#efe0c0'); twig(x,21,8,40,30,1,'#efe0c0'); R(x,2,29,38,2,'#8f4a26'); R(x,25,24,5,4,'#f7dc7a'); }
  else if (kind==='trap'){ c=mk(20,14); x=c.getContext('2d'); trapBox(x,4,2,15,8); }
  // The trap in the encounter: a folding aluminium box trap, with its near side cut away so the animal shows. 'trapFront' is the frame drawn over it.
  else if (kind==='trapBig'||kind==='trapFront'){ var front=kind==='trapFront'; c=mk(112,70); x=c.getContext('2d');
    if (!front){ oval(x,60,66,50,3,'rgba(10,10,30,.35)'); R(x,20,8,84,54,'#7d858d'); for (i=0;i<84;i++) for (j=0;j<54;j++) if (bay(i,j)<.35-(j/54)*.3) P(x,20+i,8+j,'#9aa2aa'); R(x,20,54,84,8,'#626a72'); for (i=26;i<104;i+=13) R(x,i,8,1,46,'#6c747c'); for (i=24;i<102;i+=6){ P(x,i,13,'#4d545b'); P(x,i,19,'#4d545b'); }
      R(x,64,58,24,3,'#c9ced4'); R(x,64,58,24,1,'#eef1f4'); for (i=0;i<16;i++) P(x,90+((i*7)%11),57+((i*3)%4),['#e3c07a','#c99a4a','#f2dfa8'][i%3]); // treadle and millet seed
      for (i=0;i<18;i++) R(x,18-i,58+(i>>2),2,3,i%5===4?'#8c949c':'#c3c9cf'); }
    R(x,18,4,88,5,'#d9dee3'); R(x,18,4,88,1,'#ffffff'); R(x,18,8,88,1,'#8c949c'); R(x,18,61,88,4,'#aeb5bc'); R(x,18,61,88,1,'#e2e6ea'); R(x,18,4,3,60,'#c3c9cf'); R(x,103,4,3,60,'#8c949c'); [22,60,98].forEach(function(q){ R(x,q,5,2,2,'#6c747c'); R(x,q,62,2,2,'#6c747c'); });
    if (!front){ R(x,86,1,14,6,'#d3542c'); R(x,87,2,12,1,'#f08a5a'); } }
  if (c){ if (kind!=='car'&&kind!=='fire'&&kind!=='trapFront') outline(c, PAL.ink); SPR[key]=c; }
  return c;
}
function trapBox(x,a,b,w,h){ R(x,a,b,w,h,'#aeb5bc'); R(x,a,b,w,2,'#eef1f4'); R(x,a,b+h-2,w,2,'#7d858d'); R(x,a,b+2,3,h-3,'#2b3036'); R(x,a-3,b+h-2,4,1,'#d9dee3'); for (var i=a+5;i<a+w-1;i+=3) P(x,i,b+3,'#7d858d'); }
function signArt(){ if (SPR.sign) return SPR.sign; var c=mk(16,20), x=c.getContext('2d'); R(x,7,9,2,10,'#5a3d28'); R(x,1,2,14,8,'#d9bd8a'); R(x,1,2,14,1,'#f0dcb0'); R(x,1,9,14,1,'#a8804c'); R(x,3,4,9,1,'#6b4a2e'); R(x,3,6,7,1,'#6b4a2e'); P(x,2,3,'#6b4a2e'); P(x,13,3,'#6b4a2e'); outline(c,PAL.ink); return SPR.sign=c; }
// Small bubbles above heads: ! ? . a heart, and a talk mark.
function emoteArt(e){
  var key='e'+e; if (SPR[key]) return SPR[key];
  var c=mk(14,14), x=c.getContext('2d'); R(x,2,1,10,9,'#fffdf5'); R(x,1,2,12,7,'#fffdf5'); R(x,5,10,3,1,'#fffdf5'); R(x,5,11,2,1,'#fffdf5');
  if (e==='!'){ R(x,6,2,2,4,'#d3402c'); R(x,6,7,2,2,'#d3402c'); }
  else if (e==='?'){ R(x,5,2,4,1,'#2f5d9a'); R(x,8,3,2,2,'#2f5d9a'); R(x,6,5,2,1,'#2f5d9a'); R(x,6,7,2,2,'#2f5d9a'); R(x,4,3,2,1,'#2f5d9a'); }
  else if (e==='h'){ R(x,3,3,3,2,'#e2557a'); R(x,8,3,3,2,'#e2557a'); R(x,3,4,8,2,'#e2557a'); R(x,4,6,6,1,'#e2557a'); R(x,5,7,4,1,'#e2557a'); R(x,6,8,2,1,'#e2557a'); P(x,4,3,'#f9b0c2'); }
  else if (e==='.'){ R(x,3,5,2,2,'#5a5048'); R(x,6,5,2,2,'#5a5048'); R(x,9,5,2,2,'#5a5048'); }
  else if (e==='t'){ R(x,3,3,8,1,'#5a5048'); R(x,3,5,6,1,'#5a5048'); R(x,3,7,7,1,'#5a5048'); }
  outline(c, PAL.ink); SPR[key]=c; return c;
}
