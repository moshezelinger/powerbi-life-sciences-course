// Pixel art drawn in code: tiles, people, rodents, props. Everything is cached on small canvases.
var T = {SAND:0,GRASS:1,BUSH:2,MESQ:3,CHOLLA:4,OCO:5,YUCCA:6,ROCK:7,CLIFF:8,WATER:9,GRAVEL:10,PATH:11,
  FENCE_C:12,FENCE_X:13,FENCE_R:14,GATE:15,PLOT:16,WALL:17,ROOF:18,DOOR:19,PINE:20,MEADOW:21,CREEK:22,
  SYC:23,BRIDGE:24,MOUND:25,FLOWER:26,WINDOW:27,CLIFFTOP:28,GATE_OPEN:29,ROOF2:30,BOARD:31,CLIFF_RIM:32,CLIFF_BASE:33,MTN:34};
var SOLID = {}; [2,3,4,5,6,7,8,9,12,13,14,15,17,18,19,20,22,23,27,28,30,31,32,33,34].forEach(function(t){SOLID[t]=1;});
var NTILES = 35, VARS = 4;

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

function groundSand(x,r){ R(x,0,0,16,16,PAL.sand); for (var i=0;i<14;i++){ P(x,(r()*16)|0,(r()*16)|0, r()<.5?PAL.sand2:PAL.sandL);} if (r()<.4){ P(x,(r()*14)|0,(r()*14)|0,PAL.sandD);}
  if (r()<.55){ var rx=(r()*9)|0, ry=2+(r()*11|0), rl=3+(r()*4|0); R(x,rx,ry,rl,1,PAL.sand2); R(x,rx+1,ry-1,Math.max(1,rl-2),1,PAL.sandL); }
  if (r()<.3){ var px=1+(r()*13|0), py=1+(r()*13|0); P(x,px,py,PAL.sandD); P(x,px+1,py,PAL.sand2); P(x,px,py-1,PAL.sandL); } }
// A boulder lit from the upper left: dark underside, lit crown, a cast shadow on the sand.
function boulder(x,cx,cy,rx,ry,r){
  oval(x,cx+2,cy+ry-1,rx,2,'rgba(150,100,50,.45)');
  oval(x,cx,cy,rx,ry,PAL.rockD); oval(x,cx-1,cy-1,rx-1,ry-1,PAL.rock); oval(x,cx-2,cy-2,Math.max(1,rx-3),Math.max(1,ry-3),PAL.rockL);
  for (var i=0;i<4;i++) P(x,cx-rx+2+(r()*(rx*2-4)|0),cy-ry+2+(r()*(ry*2-3)|0),r()<.5?PAL.rockD:PAL.rockL);
  var kx=cx+(r()*3|0)-1; for (i=0;i<ry-1;i++) P(x,kx+(i>>1),cy-1+i,PAL.rockD);
  P(x,cx-rx+2,cy-ry+2,'#e3cdb0'); P(x,cx-rx+3,cy-ry+1,'#e3cdb0');
}

// Rock wall: wide vertical flutes, each lit on its left edge and dark on its right, a few ledges
// and one crack. Flutes always start and end on the tile edge, so neighbours line up.
// mode 0 = middle of the wall, 1 = top lip with a shadow under it, 2 = foot with fallen stones.
function cliffFace(x,r,v,mode){
  var i, j, plans=[[8,8],[5,6,5],[6,4,6],[4,8,4]], plan=plans[v%4], a=0;
  var tone=['#d9672f','#c4572c','#b84f27'];
  R(x,0,0,16,16,PAL.cliff);
  plan.forEach(function(w,n){ var base=tone[(n+v)%3];
    R(x,a,0,w,16,base); R(x,a,0,1,16,'#ec9158'); R(x,a+1,0,1,16,'#dc7a43'); R(x,a+w-2,0,1,16,'#a8421f'); R(x,a+w-1,0,1,16,PAL.cliffD); a+=w; });
  var ly=3+((v*5)%9); R(x,0,ly,16,1,'#a8421f'); R(x,0,ly+1,16,1,'#e8955c'); P(x,(v*4+3)%16,ly+1,PAL.cliffD);
  var ky=2+(r()*5|0), kx=2+(r()*11|0); for (j=0;j<5;j++) P(x,kx+(j>>1),ky+j+(ly>ky?0:2),'#6e2a12');
  if (mode===1){ R(x,0,0,16,2,'#f6bb84'); R(x,0,2,16,1,'#e8955c'); R(x,0,3,16,2,PAL.cliffD); R(x,0,5,16,1,'#a8421f'); for (i=0;i<4;i++) P(x,(r()*16)|0,(r()*2)|0,'#86a04c'); }
  if (mode===2){ R(x,0,11,16,5,PAL.cliffD); for (i=0;i<16;i++) P(x,i,11+((i*7+v)%3),PAL.cliff); R(x,0,15,16,1,'#5e230f');
    boulder(x,4+(v%2)*6,14,3,2,r); P(x,13-(v%3)*3,13,PAL.rock); P(x,14-(v%3)*3,13,PAL.rockD); P(x,10,15,PAL.rockD); }
}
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
  case T.ROCK: groundSand(x,r);
    if (v===0){ boulder(x,8,9,7,5,r); }
    else if (v===1){ boulder(x,5,10,4,3,r); boulder(x,11,7,4,4,r); }
    else if (v===2){ oval(x,9,13,7,2,'rgba(150,100,50,.45)'); R(x,2,10,12,3,PAL.rockD); R(x,2,8,12,3,PAL.rock); R(x,3,7,10,1,PAL.rockL); R(x,2,10,12,1,PAL.rockD); R(x,4,6,6,2,PAL.rock); R(x,4,6,6,1,PAL.rockL); P(x,7,9,PAL.rockD); P(x,8,10,PAL.rockD); }
    else { boulder(x,8,8,5,6,r); boulder(x,12,13,3,2,r); } break;
  case T.CLIFF: cliffFace(x,r,v,0); break;
  case T.CLIFF_RIM: cliffFace(x,r,v,1); break;
  case T.CLIFF_BASE: cliffFace(x,r,v,2); break;
  case T.CLIFFTOP: R(x,0,0,16,16,PAL.cliffL); for(i=0;i<22;i++) P(x,(r()*16)|0,(r()*12)|0,r()<.5?'#efa569':'#c9885a'); for(i=0;i<3;i++) R(x,(r()*10)|0,1+(r()*9|0),3+(r()*3|0),1,'#d2814e');
    R(x,0,12,16,1,'#b4622f'); R(x,0,13,16,2,PAL.cliff); R(x,0,15,16,1,PAL.cliffD); P(x,3,5,'#86a04c'); P(x,4,5,'#6c8a3f'); P(x,11,7,'#86a04c'); P(x,12,7,'#6c8a3f'); break;
  case T.MTN: R(x,0,0,16,16,'#7d3b2f'); for(i=0;i<9;i++){ var mx=(r()*16)|0, my=(r()*14)|0; R(x,mx,my,1,3,'#a1523a'); R(x,mx+1,my+1,1,3,'#4d2527'); } for(i=0;i<8;i++) P(x,(r()*16)|0,(r()*16)|0,'#c4723f'); break;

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

// Encounter rodent, 48x40, facing right. Each group has its own body plan (issue #12):
// kangaroo rats stand on huge hind feet with a long tufted tail; pocket mice are low with a cheek pouch
// and a thin tail; grasshopper mice are round with a short thick tail; the cactus mouse has big ears;
// the harvest mouse is tiny with a tail longer than its body; the woodrat is big with a white throat.
var RGROUP = {DM:'kr',DO:'kr',DS:'kr',PP:'pm',PB:'pm',PF:'pm',OT:'gm',OL:'gm',PE:'cm',RM:'hm',NA:'wr'};
function shade(hex, k){ var n=parseInt(hex.slice(1),16), r=n>>16, g=n>>8&255, b=n&255; function f(v){ return Math.max(0,Math.min(255,Math.round(k<0? v*(1+k) : v+(255-v)*k))); } return '#'+((1<<24)+(f(r)<<16)+(f(g)<<8)+f(b)).toString(16).slice(1); }
function curve(x, pts, w, col){ // quadratic bezier through 3 points, w px thick
  var a=pts[0], b=pts[1], c=pts[2]; for (var i=0;i<=40;i++){ var t=i/40, u=1-t, px=u*u*a[0]+2*u*t*b[0]+t*t*c[0], py=u*u*a[1]+2*u*t*b[1]+t*t*c[1]; x.fillStyle=typeof col==='function'? col(t) : col; x.fillRect(Math.round(px), Math.round(py), w, w); } }
function eye(x, ex, ey, big){ R(x,ex,ey,big?3:2,big?3:2,PAL.ink); P(x,ex,ey,'#ffffff'); }
function rodentArt(sp){
  var key='r'+sp.c; if (SPR[key]) return SPR[key];
  var L=sp.look, c=mk(48,40), x=c.getContext('2d'), B=L.body, Be=L.belly, D=shade(B,-.3), Li=shade(B,.18), foot='#f2dcc0', pink='#e8a4a0', g=RGROUP[sp.c]||'pm', k, i;
  if (g==='kr'){ // upright, enormous hind feet, white hip stripe, long tail with a tuft
    k = sp.c==='DS'? 1.15 : (sp.c==='DO'? 1.02 : .95);
    var bx=22, by=Math.round(31-8*k);
    curve(x, [[bx-7,by+5],[4,38],[2,Math.round(16-4*k)]], 2, function(t){ return t<.78? D : (sp.c==='DS'? (t<.88?'#2a1d14':'#ffffff') : '#2a1d14'); });
    curve(x, [[2,Math.round(16-4*k)],[1,Math.round(13-4*k)],[3,Math.round(10-4*k)]], 3, sp.c==='DS'?'#ffffff':'#2a1d14');
    R(x, bx-6, 35, Math.round(17*k), 3, foot); R(x, bx-6, 35, Math.round(17*k), 1, shade(foot,-.15));
    oval(x, bx, by, Math.round(8*k), Math.round(9*k), B); oval(x, bx+2, by+3, Math.round(5*k), Math.round(6*k), Be);
    for (i=0;i<Math.round(7*k);i++) P(x, bx-6+i, by+6-i, '#ffffff');
    var hx=bx+Math.round(8*k), hy=by-Math.round(8*k); oval(x, hx, hy, Math.round(6*k), Math.round(5*k), B); oval(x, hx+5, hy+2, 3, 2, B);
    oval(x, hx-3, hy-5, 2, 3, B); P(x, hx-3, hy-5, pink); eye(x, hx+1, hy-2, true); R(x, hx-2, hy+2, 3, 1, '#ffffff'); P(x, hx+8, hy+2, '#d98a8a');
    R(x, hx+1, hy+6, 3, 2, foot);
    if (sp.c==='DS'){ R(x, bx-2, by-6, 5, 1, D); }
  } else if (g==='pm'){ // low and long, cheek pouch, thin long tail
    k = sp.c==='PB'? 1.15 : (sp.c==='PF'? .72 : .95);
    var rx=Math.round(10*k), ry=Math.round(6*k), cx0=24, cy0=36-ry;
    curve(x, [[cx0-rx+1,cy0+2],[cx0-rx-10*k,cy0+5],[Math.max(1,cx0-rx-20*k),cy0-1]], 1, D);
    if (sp.c==='PB') R(x, Math.max(1,Math.round(cx0-rx-20*k)), cy0-3, 3, 3, D);
    oval(x, cx0, cy0, rx, ry, B); oval(x, cx0+1, cy0+Math.round(ry*.5), rx-2, Math.max(1,Math.round(ry*.45)), Be);
    if (sp.c==='PP') for (i=0;i<5;i++) R(x, cx0-rx+3+i*2, cy0-ry+1, 1, 2, '#3a2a20');
    var px=cx0+rx-2, py=cy0-Math.round(2*k); oval(x, px, py, Math.round(5*k), Math.round(4*k), B); P(x, px+Math.round(5*k)+1, py+1, '#d98a8a');
    oval(x, px, py+Math.round(2*k), Math.max(1,Math.round(2*k)), Math.max(1,Math.round(2*k)), Li);
    oval(x, px-2, py-Math.round(4*k), Math.max(1,Math.round(1.6*k)), Math.max(1,Math.round(1.6*k)), B);
    if (sp.c==='PF') oval(x, px-4, py-1, 1, 1, '#f6e2a0');
    eye(x, px, py-1, false); R(x, cx0+2, 36, 3, 1, foot); R(x, cx0-rx+2, 36, 4, 1, foot);
  } else if (g==='gm'){ // round and stocky, white belly, short thick tail with a white tip
    k = sp.c==='OL'? 1.12 : 1;
    var gx=23, gy=Math.round(37-8*k), grx=Math.round(10*k), gry=Math.round(8*k);
    var tl = sp.c==='OL'? 5 : 8; R(x, gx-grx-tl+2, gy+1, tl, 3, D); R(x, gx-grx-tl+1, gy+1, 2, 3, '#ffffff');
    oval(x, gx, gy, grx, gry, B); oval(x, gx+1, gy+Math.round(gry*.45), grx-1, Math.round(gry*.55), '#ffffff');
    var ghx=gx+grx-1, ghy=gy-Math.round(3*k); oval(x, ghx, ghy, Math.round(6*k), Math.round(5*k), B); oval(x, ghx+1, ghy+3, Math.round(5*k), 2, '#ffffff');
    oval(x, ghx-2, ghy-Math.round(5*k), 2, 2, B); P(x, ghx-2, ghy-Math.round(5*k), pink); eye(x, ghx+1, ghy-1, false); P(x, ghx+Math.round(6*k)+1, ghy+1, '#d98a8a');
    R(x, gx+3, 36, 4, 2, foot); R(x, gx-grx+2, 36, 4, 2, foot);
  } else if (g==='cm'){ // slender, very big ears, long tail curving up
    curve(x, [[14,30],[2,36],[3,14]], 1, D);
    oval(x, 22, 30, 9, 6, B); oval(x, 23, 33, 7, 3, Be);
    oval(x, 31, 25, 5, 5, B); P(x, 36, 26, '#d98a8a');
    oval(x, 28, 17, 4, 5, B); oval(x, 28, 17, 2, 3, pink); oval(x, 33, 18, 3, 4, B); oval(x, 33, 18, 1, 2, pink);
    eye(x, 31, 23, true); R(x, 25, 36, 3, 1, foot); R(x, 15, 36, 4, 1, foot);
  } else if (g==='hm'){ // tiny, tail much longer than the body, curling
    curve(x, [[18,32],[4,38],[4,24]], 1, D); curve(x, [[4,24],[4,16],[10,18]], 1, D);
    oval(x, 24, 32, 6, 4, B); R(x, 19, 29, 9, 1, D); oval(x, 25, 34, 4, 2, Be);
    oval(x, 30, 29, 4, 3, B); P(x, 34, 30, '#d98a8a'); oval(x, 28, 25, 2, 2, B); P(x, 28, 25, pink); eye(x, 30, 28, false); R(x, 26, 36, 2, 1, foot);
  } else { // woodrat: big, big round ears, white throat and belly, furry tail
    curve(x, [[10,30],[2,34],[3,22]], 3, '#7a756f');
    oval(x, 21, 27, 13, 9, B); oval(x, 23, 31, 10, 5, '#ffffff');
    oval(x, 35, 20, 7, 6, B); oval(x, 36, 24, 5, 3, '#ffffff'); P(x, 42, 21, '#d98a8a');
    oval(x, 31, 13, 4, 4, B); oval(x, 31, 13, 2, 2, pink); eye(x, 36, 18, true);
    for (i=0;i<3;i++) R(x, 40, 22+i, 5, 1, 'rgba(255,255,255,.7)');
    R(x, 28, 35, 4, 2, foot); R(x, 12, 35, 5, 2, foot);
  }
  outline(c, PAL.ink); SPR[key]=c; return c;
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
  else if (kind==='trap'){ c=mk(16,16); x=c.getContext('2d'); R(x,3,7,10,5,'#c9ced4'); R(x,3,7,10,1,'#f2f4f6'); R(x,12,7,1,5,'#8c9198'); }
  if (c){ if (kind!=='car'&&kind!=='fire') outline(c, PAL.ink); SPR[key]=c; }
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
