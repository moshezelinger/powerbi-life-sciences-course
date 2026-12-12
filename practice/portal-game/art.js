// Pixel art drawn in code: tiles, people, rodents, props. Everything is cached on small canvases.
var T = {SAND:0,GRASS:1,BUSH:2,MESQ:3,CHOLLA:4,OCO:5,YUCCA:6,ROCK:7,CLIFF:8,WATER:9,GRAVEL:10,PATH:11,
  FENCE_C:12,FENCE_X:13,FENCE_R:14,GATE:15,PLOT:16,WALL:17,ROOF:18,DOOR:19,PINE:20,MEADOW:21,CREEK:22,
  SYC:23,BRIDGE:24,MOUND:25,FLOWER:26,WINDOW:27,CLIFFTOP:28,GATE_OPEN:29,ROOF2:30,BOARD:31};
var SOLID = {}; [2,3,4,5,6,7,8,9,12,13,14,15,17,18,19,20,22,23,27,28,30,31].forEach(function(t){SOLID[t]=1;});
var NTILES = 32, VARS = 4;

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

function groundSand(x,r){ R(x,0,0,16,16,PAL.sand); for (var i=0;i<14;i++){ P(x,(r()*16)|0,(r()*16)|0, r()<.5?PAL.sand2:PAL.sandL);} if (r()<.4){ P(x,(r()*14)|0,(r()*14)|0,PAL.sandD);} }
function drawTile(x,t,v){
  var r=rng(t*977+v*131+7);
  switch(t){
  case T.SAND: groundSand(x,r); break;
  case T.GRASS: groundSand(x,r); for (var i=0;i<9;i++){ var a=(r()*14)|0+1,b=(r()*12)|0+3; R(x,a,b,1,3,PAL.grass2); P(x,a,b-1,PAL.grassL); P(x,a+1,b+1,PAL.grass);} break;
  case T.BUSH: groundSand(x,r); oval(x,8,10,6,4,PAL.bushD); oval(x,8,8,6,5,PAL.bush); for(i=0;i<7;i++) P(x,3+(r()*10)|0,4+(r()*7)|0,PAL.bushL); P(x,6,6,'#e8d24a'); P(x,10,8,'#e8d24a'); break;
  case T.MESQ: groundSand(x,r); R(x,7,9,2,6,PAL.trunk); oval(x,8,6,7,5,'#55752f'); oval(x,8,5,6,4,'#6f9040'); for(i=0;i<8;i++) P(x,2+(r()*12)|0,2+(r()*7)|0,'#9cb85a'); break;
  case T.CHOLLA: groundSand(x,r); R(x,7,5,2,10,'#7f9a4a'); R(x,3,7,4,2,'#7f9a4a'); R(x,3,4,2,4,'#7f9a4a'); R(x,9,8,4,2,'#7f9a4a'); R(x,11,5,2,4,'#7f9a4a'); for(i=0;i<12;i++) P(x,3+(r()*10)|0,4+(r()*10)|0,'#f1ebc4'); P(x,4,3,'#e6c84a'); break;
  case T.OCO: groundSand(x,r); [[8,1],[5,3],[11,3],[3,5],[13,6]].forEach(function(q){ for(var k=q[1];k<15;k++){ P(x,Math.round(q[0]+(8-q[0])*(k-q[1])/(15-q[1])),k,'#5f5a36'); if(k%3==0) P(x,Math.round(q[0]+(8-q[0])*(k-q[1])/(15-q[1]))+1,k,'#86a04c'); } P(x,q[0],q[1]-1,'#e2553a'); }); break;
  case T.YUCCA: groundSand(x,r); R(x,7,9,2,6,'#7a6a4a'); for(i=0;i<9;i++){ var an=i/9*Math.PI*2; for(var k=1;k<6;k++) P(x,8+Math.round(Math.cos(an)*k),7+Math.round(Math.sin(an)*k*.7),k>3?'#8fae5c':'#5f7f3a'); } P(x,8,1,'#f6f0d0'); P(x,8,2,'#f6f0d0'); break;
  case T.ROCK: groundSand(x,r); oval(x,8,10,7,5,PAL.rockD); oval(x,7,8,6,5,PAL.rock); P(x,5,6,PAL.rockL); P(x,6,5,PAL.rockL); R(x,4,7,3,1,PAL.rockL); break;
  case T.CLIFF: R(x,0,0,16,16,PAL.cliff); for(i=0;i<4;i++){ R(x,0,i*4+3,16,1,PAL.cliffD); } for(i=0;i<10;i++) P(x,(r()*16)|0,(r()*16)|0,r()<.5?PAL.cliffL:PAL.cliffD); R(x,(r()*12)|0,0,1,16,PAL.cliffD); break;
  case T.CLIFFTOP: R(x,0,0,16,16,PAL.cliffL); R(x,0,10,16,6,PAL.cliff); R(x,0,10,16,1,'#f0a06a'); for(i=0;i<8;i++) P(x,(r()*16)|0,(r()*9)|0,'#c9a46a'); P(x,3,4,'#86a04c'); P(x,11,6,'#86a04c'); break;
  case T.WATER: R(x,0,0,16,16,PAL.water); for(i=0;i<5;i++){ var y=(r()*14)|0+1; R(x,(r()*10)|0,y,4+(r()*4)|0,1,v%2?PAL.waterL:PAL.waterD);} break;
  case T.GRAVEL: R(x,0,0,16,16,PAL.gravel); for(i=0;i<16;i++) P(x,(r()*16)|0,(r()*16)|0, r()<.5?'#b29c80':'#e4d3bb'); if(r()<.5) oval(x,(r()*10|0)+3,(r()*10|0)+3,1,1,'#a08a70'); break;
  case T.PATH: R(x,0,0,16,16,PAL.path); for(i=0;i<10;i++) P(x,(r()*16)|0,(r()*16)|0,r()<.6?PAL.pathD:'#e6b986'); break;
  case T.PLOT: R(x,0,0,16,16,'#e3c088'); for(i=0;i<10;i++) P(x,(r()*16)|0,(r()*16)|0,PAL.sandD); if(v==0){ R(x,7,6,2,5,'#f2f2f2'); R(x,7,6,2,1,'#9fb0bf'); } break;
  case T.FENCE_C: case T.FENCE_X: case T.FENCE_R:
    groundSand(x,r); R(x,0,6,16,6, t==T.FENCE_R?'#7d8288':'rgba(0,0,0,0)');
    if (t!=T.FENCE_R){ R(x,0,6,16,1,PAL.fence); R(x,0,11,16,1,PAL.fence); for(i=0;i<16;i+=2){ R(x,i,7,1,4, t==T.FENCE_X?PAL.fence:'rgba(0,0,0,0)'); } if(t==T.FENCE_X){ P(x,4,10,PAL.sand); P(x,5,10,PAL.sand); P(x,12,10,PAL.sand); P(x,13,10,PAL.sand);} if(t==T.FENCE_C){ R(x,0,8,16,1,PAL.fence);} }
    else { for(i=0;i<16;i+=4) R(x,i,6,1,6,'#9aa0a6'); }
    R(x,1,4,2,9,PAL.post); R(x,13,4,2,9,PAL.post); break;
  case T.GATE: groundSand(x,r); R(x,1,4,2,9,PAL.post); R(x,13,4,2,9,PAL.post); R(x,3,6,10,6,'#b06a3a'); R(x,3,8,10,1,'#7a4422'); R(x,7,7,2,4,'#e6c84a'); break;
  case T.GATE_OPEN: groundSand(x,r); R(x,1,4,2,9,PAL.post); R(x,13,4,2,9,PAL.post); R(x,3,6,2,6,'#b06a3a'); break;
  case T.WALL: R(x,0,0,16,16,PAL.wall); for(i=0;i<16;i+=5) R(x,0,i,16,1,PAL.wallD); R(x,0,15,16,1,'#a8926e'); break;
  case T.WINDOW: R(x,0,0,16,16,PAL.wall); R(x,0,15,16,1,'#a8926e'); R(x,3,3,10,8,'#5a4632'); R(x,4,4,8,6,'#9fd0e8'); R(x,8,4,1,6,'#5a4632'); R(x,4,7,8,1,'#5a4632'); P(x,5,5,'#ffffff'); break;
  case T.DOOR: R(x,0,0,16,16,PAL.wall); R(x,3,2,10,14,'#6b4426'); R(x,4,3,8,13,'#8a5a34'); P(x,10,9,'#e6c84a'); R(x,4,8,8,1,'#6b4426'); break;
  case T.ROOF: case T.ROOF2: var rc=t==T.ROOF?PAL.roof:PAL.roof2, rd=t==T.ROOF?PAL.roofD:PAL.roof2D; R(x,0,0,16,16,rc); for(i=0;i<16;i+=4){ R(x,0,i+3,16,1,rd);} for(i=0;i<6;i++) P(x,(r()*16)|0,(r()*16)|0,rd); break;
  case T.PINE: R(x,0,0,16,16,PAL.meadow); R(x,7,12,2,4,PAL.trunk); for(var k=0;k<4;k++){ oval(x,8,3+k*3,2+k,2,k%2?PAL.pine:PAL.pineD);} P(x,8,1,PAL.pineL); P(x,6,6,PAL.pineL); P(x,10,9,PAL.pineL); break;
  case T.MEADOW: R(x,0,0,16,16,PAL.meadow); for(i=0;i<12;i++) P(x,(r()*16)|0,(r()*16)|0,r()<.5?PAL.meadowD:'#a3c06a'); if(r()<.3){P(x,(r()*14)|0+1,(r()*14)|0+1,'#e86fa0');} break;
  case T.CREEK: R(x,0,0,16,16,PAL.creek); for(i=0;i<4;i++) R(x,(r()*10)|0,(r()*14)|0+1,4,1,v%2?'#a8d4ea':'#3f7ea3'); break;
  case T.SYC: R(x,0,0,16,16,PAL.meadow); R(x,7,8,2,8,PAL.bark); P(x,7,11,'#9b9480'); oval(x,8,5,7,5,PAL.sycD); oval(x,8,4,6,4,PAL.syc); for(i=0;i<6;i++) P(x,2+(r()*12)|0,1+(r()*7)|0,'#b5d27a'); break;
  case T.BRIDGE: R(x,0,0,16,16,PAL.creek); for(i=0;i<16;i+=3) R(x,0,i,16,2,'#a0754a'); R(x,0,0,16,1,'#6b4a2e'); R(x,0,15,16,1,'#6b4a2e'); break;
  case T.MOUND: groundSand(x,r); oval(x,8,10,7,4,'#cfa872'); oval(x,8,9,6,3,'#dcb985'); oval(x,5,10,1,1,'#5a4632'); oval(x,11,9,1,1,'#5a4632'); break;
  case T.FLOWER: R(x,0,0,16,16,PAL.meadow); for(i=0;i<6;i++){ var fx=(r()*14)|0+1, fy=(r()*14)|0+1; P(x,fx,fy, ['#f2d14a','#e86fa0','#ffffff','#e2553a'][i%4]); P(x,fx,fy+1,PAL.meadowD);} break;
  case T.BOARD: groundSand(x,r); R(x,2,12,2,4,PAL.trunk); R(x,12,12,2,4,PAL.trunk); R(x,1,2,14,10,'#7a5232'); R(x,2,3,12,8,'#d8c49a'); R(x,3,4,4,3,'#ffffff'); R(x,8,4,5,2,'#f2d14a'); R(x,8,7,5,3,'#ffffff'); R(x,3,8,4,2,'#9fd0e8'); break;
  }
}
var ATLAS = null;
function buildAtlas(){ ATLAS = mk(16*NTILES, 16*VARS); var x=ATLAS.getContext('2d');
  for (var t=0;t<NTILES;t++) for (var v=0;v<VARS;v++){ x.save(); x.translate(t*16,v*16); drawTile(x,t,v); x.restore(); } }

// People: 16x16, four directions, two steps, an arm up when speaking.
var LOOKS = {
  noy:   {skin:'#e8b48a', hair:'#3b2416', style:'pony', shirt:'#2f8f86', pants:'#41506b', hat:'#e9d7a8', acc:'pack'},
  tamar: {skin:'#d9a27a', hair:'#7a7470', style:'bun', shirt:'#c46a2c', pants:'#5a4a3a', hat:'#cbb98a', acc:'glasses'},
  sahar: {skin:'#b07a52', hair:'#1f1a17', style:'short', shirt:'#6f7f3a', pants:'#3b3b40', hat:'', acc:'vest'},
  dor:   {skin:'#f0c39c', hair:'#b5652e', style:'curly', shirt:'#3e6fa8', pants:'#4a4438', hat:'', acc:'reader'},
  gid:   {skin:'#e2b08e', hair:'#bdb7ae', style:'bald', shirt:'#f2f0ea', pants:'#2c3440', hat:'', acc:'tie'},
  rosa:  {skin:'#a8714c', hair:'#2a1a12', style:'long', shirt:'#b8486a', pants:'#4a3b52', hat:'', acc:''},
  eli:   {skin:'#e7b995', hair:'#6b5a48', style:'short', shirt:'#7c8a54', pants:'#5b5040', hat:'#7c8a54', acc:'bino'}
};
var SPR = {};
function person(id, dir, step, talk){
  var key=id+dir+step+(talk?1:0); if (SPR[key]) return SPR[key];
  var L=LOOKS[id], c=mk(16,16), x=c.getContext('2d');
  var side = dir==='l'||dir==='r';
  // legs
  var lg = step? 1:0;
  R(x,5,13,2,2+(side?lg:0),L.pants); R(x,9,13,2,2+(side?1-lg:0),L.pants);
  if (!side){ R(x,5,14+lg,2,1,'#3a2a20'); R(x,9,15-lg,2,1,'#3a2a20'); } else { R(x,5,15,2,1,'#3a2a20'); R(x,9,15,2,1,'#3a2a20'); }
  // body
  R(x,4,8,8,5,L.shirt); R(x,4,12,8,1,'rgba(0,0,0,.25)');
  if (L.acc==='vest'){ R(x,4,8,2,5,'#a07a3a'); R(x,10,8,2,5,'#a07a3a'); }
  if (L.acc==='tie' && dir!=='u'){ R(x,7,8,2,4,'#2f4a7a'); }
  if (L.acc==='pack' && dir!=='d'){ R(x,dir==='u'?5:(dir==='l'?9:3),8,dir==='u'?6:4,5,'#c9862e'); }
  // arms
  if (talk){ R(x,dir==='l'?3:12,5,1,4,L.skin); R(x,dir==='l'?3:12,8,1,2,L.shirt); } else { R(x,3,9,1,3,L.skin); R(x,12,9,1,3,L.skin); }
  if (!talk && side){ R(x,dir==='l'?3:12,9,1,3,L.shirt); }
  // head
  R(x,4,2,8,6,L.skin);
  var hc=L.hair;
  if (L.style!=='bald'){ R(x,4,1,8,2,hc); if (dir==='u'){ R(x,4,1,8,6,hc);} else if (side){ R(x, dir==='l'?8:4,1,4,4,hc); } else { R(x,4,2,1,3,hc); R(x,11,2,1,3,hc); } }
  else { R(x,4,3,1,2,hc); R(x,11,3,1,2,hc); }
  if (L.style==='pony' && dir!=='d'){ R(x, dir==='l'?11:(dir==='r'?3:7),4,2,4,hc); }
  if (L.style==='bun'){ R(x,6,0,4,2,hc); }
  if (L.style==='long'){ R(x,3,2,1,7,hc); R(x,12,2,1,7,hc); }
  if (L.style==='curly'){ R(x,3,1,10,2,hc); P(x,3,3,hc); P(x,12,3,hc); }
  if (L.hat){ R(x,3,1,10,1,L.hat); R(x,5,0,6,1,L.hat); }
  // face
  if (dir==='d'){ P(x,6,5,PAL.ink); P(x,9,5,PAL.ink); P(x,7,7,'#b5654a'); P(x,8,7,'#b5654a'); if(L.acc==='glasses'){ R(x,5,4,3,1,'#333'); R(x,8,4,3,1,'#333'); } }
  if (dir==='l'){ P(x,5,5,PAL.ink); P(x,4,7,'#b5654a'); if(L.acc==='glasses') R(x,4,4,3,1,'#333'); }
  if (dir==='r'){ P(x,10,5,PAL.ink); P(x,11,7,'#b5654a'); if(L.acc==='glasses') R(x,9,4,3,1,'#333'); }
  if (L.acc==='reader' && dir==='d' && !talk){ R(x,11,10,3,3,'#e6c84a'); P(x,12,11,'#d33'); }
  if (L.acc==='bino' && dir==='d'){ R(x,6,9,4,2,'#333'); }
  outline(c, PAL.ink); SPR[key]=c; return c;
}
// The two talking rodents of the story, 16x16.
function critter(id, dir, step){
  var key='c'+id+dir+step; if (SPR[key]) return SPR[key];
  var c=mk(16,16), x=c.getContext('2d'), flip = dir==='l';
  x.save(); if (flip){ x.translate(16,0); x.scale(-1,1); }
  if (id==='kaf'){
    var hop = step? -2:0;
    for (var i=0;i<7;i++) P(x,1+i,11-Math.round(i*.6)+(i>4?1:0),'#8a6a40'); R(x,0,6,2,2,'#2a1d14'); P(x,0,5,'#fff');
    oval(x,8,10+hop,4,3,'#d9a660'); oval(x,8,11+hop,3,2,'#fff6e0');
    R(x,7,13+hop,5,2,'#e8c48f'); R(x,10,14+hop,3,1,'#fff6e0');
    oval(x,12,7+hop,3,3,'#d9a660'); P(x,13,6+hop,PAL.ink); P(x,15,8+hop,'#f0a0a0'); R(x,11,3+hop,2,2,'#c98e52'); P(x,12,8+hop,'#fff'); P(x,11,9+hop,'#fff');
    if (dir==='u'){ x.restore(); x.clearRect(0,0,16,16); oval(x,8,9,4,4,'#d9a660'); R(x,7,2,2,6,'#8a6a40'); R(x,6,1,4,2,'#2a1d14'); R(x,5,6,2,2,'#c98e52'); R(x,9,6,2,2,'#c98e52'); x.save(); }
  } else {
    oval(x,7,10,5,3,'#8f8a84'); oval(x,7,11,4,2,'#bdb7ae'); for (i=0;i<6;i++) R(x,0+i,10+(i>3?1:0),1,2,'#6f6a64');
    oval(x,12,8,3,3,'#8f8a84'); R(x,12,10,3,2,'#ffffff'); P(x,13,7,PAL.ink); R(x,10,4,3,3,'#a7a19a'); P(x,11,5,'#e8b4b0'); P(x,15,9,'#e8b4b0'); R(x,4,13,2,2,'#e8e0d8'); R(x,9,13,2,2,'#e8e0d8');
    if (dir==='u'){ x.restore(); x.clearRect(0,0,16,16); oval(x,8,9,5,5,'#8f8a84'); R(x,7,13,2,3,'#6f6a64'); R(x,4,3,3,3,'#a7a19a'); R(x,9,3,3,3,'#a7a19a'); x.save(); }
  }
  x.restore(); outline(c, PAL.ink); SPR[key]=c; return c;
}

// Encounter rodent: drawn from the species' look, 48x40, scaled up on screen.
function rodentArt(sp){
  var key='r'+sp.c; if (SPR[key]) return SPR[key];
  var L=sp.look, c=mk(48,40), x=c.getContext('2d'), s=L.size, by=L.upright?24:28;
  var bx=26, rx=Math.round(11*s), ry=Math.round(8*s);
  // tail
  var tl=Math.round(20*L.tail*s);
  for (var i=0;i<tl;i++){ var tx=bx-rx+2-i, ty=by+3-Math.round(Math.sin(i/tl*2.2)*6*(L.upright?1.4:0.6)); if (tx<1) break; R(x,tx,ty,1,2,L.tuft?'#8a6a40':L.body); }
  if (L.tuft){ var ex=Math.max(1,bx-rx+2-tl); R(x,ex-2,by-6,5,4,L.tuft==2?'#ffffff':'#2a1d14'); if (L.tuft==2) R(x,ex+2,by-5,3,2,'#2a1d14'); }
  // body and belly
  oval(x,bx,by,rx,ry,L.body); oval(x,bx+1,by+Math.round(ry*.45),Math.round(rx*.8),Math.round(ry*.5),L.belly);
  if (L.stripe){ R(x,bx-rx+3,by,rx,1,'#ffffff'); }
  // feet
  var fl=Math.round(5*L.feet*s)+2; R(x,bx-2,by+ry-1,fl,2,'#f2dcc0'); R(x,bx+rx-6,by+ry-1,3,2,'#f2dcc0');
  // head
  var hx=bx+rx-1, hy=by-Math.round(ry*.6), hr=Math.round(6*s)+1;
  oval(x,hx,hy,hr,hr-1,L.body);
  if (L.throat){ oval(x,hx,hy+hr-1,hr-2,2,'#ffffff'); }
  if (L.pouch){ oval(x,hx-1,hy+2,2,2,L.belly); }
  if (L.stripe){ R(x,hx-2,hy+1,4,1,'#ffffff'); }
  var er=Math.max(2,Math.round(5*L.ear*s)); oval(x,hx-2,hy-hr+1,Math.round(er*.7),er,L.body); oval(x,hx-2,hy-hr+1,Math.max(1,Math.round(er*.4)),Math.max(1,er-2),'#e8b4b0');
  R(x,hx+1,hy-1,2,2,PAL.ink); P(x,hx+1,hy-1,'#ffffff'); P(x,hx+hr,hy+1,'#d98a8a');
  for (i=0;i<3;i++) R(x,hx+hr-1,hy+i,4,1,'rgba(255,255,255,.7)');
  outline(c, PAL.ink); SPR[key]=c; return c;
}

// Where the body parts sit inside the 48x40 rodent sprite, for the measuring scene.
function rodentAnchors(sp){
  var L=sp.look, s=L.size, by=L.upright?24:28, bx=26, rx=Math.round(11*s), ry=Math.round(8*s);
  var tl=Math.round(20*L.tail*s), tb=bx-rx+2, te=Math.max(1,tb-tl), fl=Math.round(5*L.feet*s)+2;
  var hx=bx+rx-1, hy=by-Math.round(ry*.6), hr=Math.round(6*s)+1;
  return { bx:bx, by:by, rx:rx, ry:ry, base:by+ry+1,
    foot:{x1:bx-2, x2:bx-2+fl, y:by+ry},
    tail:{x1:tb, y1:by+3, x2:te, y2:by+3-Math.round(Math.sin(2.2)*6*(L.upright?1.4:.6))},
    thigh:{x1:bx-rx*.55, y1:by-ry*.35, x2:bx-rx*.2, y2:by+ry*.8},
    ear:{x:hx-2, y:hy-hr+1} };
}

// Props bigger than one tile.
function propArt(kind, t){
  var key='p'+kind+(kind==='fire'?(t|0)%3:''); if (SPR[key]) return SPR[key];
  var c, x;
  if (kind==='car'){ c=mk(32,20); x=c.getContext('2d'); R(x,2,6,28,9,'#d8d3c8'); R(x,6,1,16,6,'#d8d3c8'); R(x,8,2,6,4,'#8fc3dd'); R(x,15,2,6,4,'#8fc3dd'); R(x,2,10,28,1,'#9a948a'); R(x,26,8,3,2,'#f2d14a'); R(x,4,14,6,5,'#2a2a2a'); R(x,22,14,6,5,'#2a2a2a'); R(x,0,15,32,5,'rgba(79,126,166,.85)'); R(x,3,15,8,1,'#8db8d8'); R(x,19,16,9,1,'#8db8d8'); }
  else if (kind==='jeep'){ c=mk(32,20); x=c.getContext('2d'); R(x,2,6,28,9,'#d8d3c8'); R(x,6,1,16,6,'#d8d3c8'); R(x,8,2,6,4,'#8fc3dd'); R(x,15,2,6,4,'#8fc3dd'); R(x,2,10,28,1,'#9a948a'); R(x,4,14,6,5,'#2a2a2a'); R(x,22,14,6,5,'#2a2a2a'); R(x,26,8,3,2,'#f2d14a'); }
  else if (kind==='truck'){ c=mk(32,20); x=c.getContext('2d'); R(x,1,7,30,8,'#3f6f5a'); R(x,18,2,12,6,'#3f6f5a'); R(x,20,3,8,4,'#8fc3dd'); R(x,1,7,16,2,'#2f5544'); R(x,3,14,6,5,'#2a2a2a'); R(x,23,14,6,5,'#2a2a2a'); R(x,4,4,10,3,'#b8a07a'); }
  else if (kind==='fire'){ c=mk(16,16); x=c.getContext('2d'); R(x,2,12,12,3,'#6b4a2e'); R(x,4,11,8,2,'#7a5a3a'); var f=(t|0)%3; oval(x,8,8+(f==1?1:0),4,4,'#e2553a'); oval(x,8,9,3,3-(f==2?1:0),'#f2a33a'); oval(x,8,10,1,2,'#f8e27a'); }
  else if (kind==='tower'){ c=mk(16,32); x=c.getContext('2d'); R(x,7,6,2,26,'#8c9198'); R(x,3,30,10,2,'#6c7076'); for(var i=8;i<30;i+=6){ R(x,4,i,8,1,'#8c9198'); } R(x,4,3,8,2,'#c4572c'); R(x,2,1,3,3,'#f2f0ea'); R(x,11,1,3,3,'#f2f0ea'); R(x,7,0,2,3,'#f2f0ea'); }
  else if (kind==='midden'){ c=mk(32,20); x=c.getContext('2d'); oval(x,16,13,14,6,'#6b4a2e'); var rr=rng(5); for(i=0;i<46;i++){ var px=3+(rr()*26)|0, py=7+(rr()*11)|0; R(x,px,py,3+(rr()*4)|0,1,rr()<.5?'#8a6a40':'#a7865a'); } for(i=0;i<8;i++) P(x,6+(rr()*20)|0,9+(rr()*8)|0,'#9cb85a'); oval(x,16,16,3,2,'#2a1d14'); P(x,22,9,'#e6c84a'); }
  else if (kind==='pine_down'){ c=mk(32,16); x=c.getContext('2d'); R(x,2,8,26,4,'#6b4a2e'); R(x,2,8,26,1,'#8a6a40'); for(i=0;i<5;i++) oval(x,22+i,8,3+i%2,5,i%2?PAL.pine:PAL.pineD); oval(x,3,10,2,2,'#4a3220'); }
  else if (kind==='tent'){ c=mk(32,24); x=c.getContext('2d'); for(i=0;i<14;i++) R(x,16-i-1,6+i,(i+1)*2,1,i%3==0?'#d97a3a':'#e8924a'); R(x,14,10,4,10,'#6b3a1a'); R(x,0,20,32,1,'#a05a2a'); }
  else if (kind==='trap'){ c=mk(16,16); x=c.getContext('2d');
    var q,w;
    R(x,3,7,11,6,'rgba(58,61,66,.45)');
    for (q=7;q<13;q++) for (w=3;w<14;w++) if ((q+w)%3===0) P(x,w,q,'#8c9198');
    R(x,3,6,11,1,'#3a3d42'); R(x,3,13,11,1,'#3a3d42'); R(x,3,6,1,8,'#3a3d42'); R(x,13,6,1,8,'#3a3d42');
    R(x,1,7,2,1,'#3a3d42'); P(x,0,8,'#3a3d42'); P(x,8,5,'#aeb4ba'); P(x,10,5,'#aeb4ba'); }
  // A wire-mesh live trap seen from the side, door open at the left. 'trapFront' is the same cage drawn again over the animal while it is still inside.
  else if (kind==='trapBig'||kind==='trapFront'){ var fr=kind==='trapFront'; c=mk(52,26); x=c.getContext('2d'); var j,k;
    if (!fr){ oval(x,29,24,24,1,'rgba(0,0,0,.28)'); R(x,10,5,38,17,'rgba(58,61,66,.4)'); }
    for (j=5;j<22;j++) for (k=10;k<48;k++) if ((j+k)%4===0 || (((j-k)%4)+4)%4===0) P(x,k,j, fr?'rgba(120,126,134,.5)':'#7d838a');
    R(x,8,3,42,2,'#3a3d42'); R(x,8,22,42,2,'#3a3d42'); R(x,8,3,2,21,'#3a3d42'); R(x,48,3,2,21,'#3a3d42'); R(x,8,3,42,1,'#79808a');
    if (!fr){
      R(x,28,5,1,17,'#4d5156');
      for (k=0;k<9;k++) R(x,8-k,4+(k>>1),2,2,'#3a3d42');
      P(x,2,6,'#8c9198'); P(x,4,7,'#8c9198'); P(x,6,5,'#8c9198');
      for (k=0;k<26;k++) P(x,14+k,k%2?1:2,'#aeb4ba');
      R(x,34,20,9,2,'#9aa0a6'); R(x,36,17,4,3,'#f2d14a'); P(x,37,18,'#c9a82a');
    } }
  if (c){ if (kind!=='car'&&kind!=='fire'&&kind!=='trapFront') outline(c, PAL.ink); SPR[key]=c; }
  return c;
}
// Small icons above heads: ! ? … and a talk mark.
function emoteArt(e){
  var key='e'+e; if (SPR[key]) return SPR[key];
  var c=mk(10,10), x=c.getContext('2d'); R(x,0,0,10,9,'#ffffff'); R(x,1,9,2,1,'#ffffff');
  if (e==='!'){ R(x,4,1,2,5,'#d33'); R(x,4,7,2,1,'#d33'); }
  else if (e==='?'){ R(x,3,1,4,1,'#2f5d9a'); R(x,6,2,1,2,'#2f5d9a'); R(x,4,4,2,1,'#2f5d9a'); R(x,4,5,1,1,'#2f5d9a'); R(x,4,7,1,1,'#2f5d9a'); }
  else if (e==='h'){ R(x,2,3,2,2,'#e2557a'); R(x,6,3,2,2,'#e2557a'); R(x,2,4,6,2,'#e2557a'); R(x,3,6,4,1,'#e2557a'); R(x,4,7,2,1,'#e2557a'); }
  else if (e==='.'){ P(x,2,5,'#555'); P(x,5,5,'#555'); P(x,8,5,'#555'); }
  else if (e==='t'){ R(x,2,3,6,1,'#555'); R(x,2,5,4,1,'#555'); }
  outline(c, PAL.ink); SPR[key]=c; return c;
}
