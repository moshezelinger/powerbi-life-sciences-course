// Living things: people on the map, their talking portraits, the two story rodents,
// and the eleven species of the field guide. All drawn in code and cached in SPR.
// Field marks follow the species: kangaroo rats hop on long hind feet and carry a tufted tail and a white hip stripe,
// the two larger pocket mice have a brush at the tip of the tail, grasshopper mice have a short thick tail,
// the cactus mouse has large ears, and the woodrat has a white throat.

/* ---------- shading helpers ---------- */
function toHex(v){ return ('0'+Math.max(0,Math.min(255,Math.round(v))).toString(16)).slice(-2); }
function shade(hex, k){ var c=hx(hex); return '#'+[0,1,2].map(function(i){ return toHex(k<0? c[i]*(1+k) : c[i]+(255-c[i])*k); }).join(''); }
function tones(c){ return [shade(c,-.52),shade(c,-.32),shade(c,-.13),c,shade(c,.2),shade(c,.42)]; }
// An ellipse of fur, lit from the upper left, with ordered dithering between tones.
// o.rot tilts it; o.belly paints the lower part with a second set of tones, from o.from (-1 top .. 1 bottom).
function fur(x, cx, cy, rx, ry, pal, o){
  o=o||{}; var r=Math.ceil(Math.max(rx,ry))+1, ca=Math.cos(o.rot||0), sa=Math.sin(o.rot||0), i, j;
  for (j=-r;j<=r;j++) for (i=-r;i<=r;i++){
    var u=(i*ca+j*sa)/rx, v=(-i*sa+j*ca)/ry, d=u*u+v*v; if (d>1) continue;
    var px=Math.round(cx+i), py=Math.round(cy+j), nx=i/r, ny=j/r, l=.62-ny*.42-nx*.18-(d>.72?.16:0)+(o.lift||0);
    var P2 = o.belly && (v+(o.lean||0)*u)>(o.from==null?.25:o.from) ? o.belly : pal;
    if (P2===o.belly) l+=.16;
    var q=Math.floor(l*P2.length+(bay(px,py)-.5)*.9); x.fillStyle=P2[Math.max(0,Math.min(P2.length-1,q))]; x.fillRect(px,py,1,1); }
}
// A line along a curve through points, thickness and colour can change along the way.
function stroke(x, pts, w, col){
  var n=pts.length-1, seen={};
  for (var s=0;s<=n*40;s++){ var t=s/40, k=Math.min(n-1,Math.floor(t)), f=t-k, a=pts[Math.max(0,k-1)], b=pts[k], c=pts[k+1], d=pts[Math.min(n,k+2)], f2=f*f, f3=f2*f, p=[0,1].map(function(q){
      return .5*((2*b[q])+(-a[q]+c[q])*f+(2*a[q]-5*b[q]+4*c[q]-d[q])*f2+(-a[q]+3*b[q]-3*c[q]+d[q])*f3); });
    var u=s/(n*40), ww=typeof w==='function'?w(u):w, X=Math.round(p[0]-ww/2), Y=Math.round(p[1]-ww/2), key=X+','+Y; if (seen[key]) continue; seen[key]=1;
    x.fillStyle=typeof col==='function'?col(u):col; x.fillRect(X,Y,Math.max(1,Math.round(ww)),Math.max(1,Math.round(ww))); }
}
function whiskers(x, a, b, len, dir, col){ [[-2,-.35],[0,0],[2,.35]].forEach(function(q){ for (var i=0;i<len;i++) P(x, Math.round(a+dir*i), Math.round(b+q[0]+i*q[1]), col||'rgba(255,255,255,.75)'); }); }
function bead(x, a, b, s){ oval(x,a,b,s,s,'#17100c'); P(x,a-1,b-1,'#ffffff'); if (s>1){ P(x,a,b-1,'#ffffff'); P(x,a+1,b+1,'#6d5a50'); } }

/* ---------- the eleven species, 96x80, facing right ---------- */
var FOOT_COL='#efd3b4', PINK='#e0a39a', GROUND=75;
var RGROUP = {DM:'kr',DO:'kr',DS:'kr',PP:'pm',PB:'pm',PF:'pm',OT:'gm',OL:'gm',PE:'cm',RM:'hm',NA:'wr'};
// Relative drawing size, from the cube root of the mean weight and softened so the smallest still shows its marks.
var RSIZE = {DS:1.2,DO:1.02,DM:.96,PB:.92,PP:.78,PF:.56,OT:.84,OL:.92,PE:.8,RM:.62,NA:1.24};
function rodentArt(sp){
  var key='r'+sp.c; if (SPR[key]) return SPR[key];
  var c=mk(96,80), x=c.getContext('2d'), g=RGROUP[sp.c]||'pm', k=RSIZE[sp.c]||.8;
  c.an = g==='kr' ? kratArt(x, sp, k) : mouseArt(x, sp, g, k);
  outline(c, PAL.ink); SPR[key]=c; return c;
}
function rodentAnchors(sp){ return rodentArt(sp).an; }

function kratArt(x, sp, k){
  var B=tones(sp.look.body), W=tones('#f4ead8'), D=shade(sp.look.body,-.5), ds=sp.c==='DS', ord=sp.c==='DO';
  var bx=46, by=GROUND-6-17*k, tl=ord?.88:1;
  // tail: dark along the top, white along the side, a brush at the end (white tip on the banner-tail)
  var T0=[bx-13*k,by+10*k], T=[T0,[bx-30*k*tl,GROUND-3],[bx-39*k*tl,by+2],[bx-33*k*tl,by-20*k*tl]];
  stroke(x,T,function(u){ return 3.4-1.2*u; },'#f4ead8');
  stroke(x,T.map(function(p){ return [p[0]-1,p[1]-.4]; }),function(u){ return 2-.4*u; },D);
  var tip=T[3], tuft=[[tip[0]-2,tip[1]+8*k],[tip[0]+1,tip[1]],[tip[0]+7*k,tip[1]-8*k]];
  stroke(x,tuft,function(u){ return 2.4+4.6*k*Math.sin(Math.PI*Math.min(1,u*.75+.15)); }, ds? function(u){ return u<.42?'#2a1d14':'#fbf7ee'; } : function(u){ return u<.8? shade(D,-.15) : D; });
  // far foot
  R(x,Math.round(bx-4*k),GROUND-3,Math.round(20*k),3,'#c9a98a');
  // body, leaning forward over the feet
  fur(x,bx,by,15.5*k,17*k,B,{rot:.55,belly:W,from:.5,lean:.75});
  // haunch and the white hip stripe that runs to the tail
  fur(x,bx-4*k,by+8*k,11*k,9.5*k,B,{rot:-.25,lift:.04});
  stroke(x,[[bx+4*k,by+3*k],[bx-6*k,by+5*k],[bx-15*k,by+10*k]],2.4*k,'#fbf5e8');
  // the long hind foot flat on the ground, heel to toes. Merriam's has four toes, Ord's has five.
  var hx1=Math.round(bx-9*k), fl=Math.round((ds?26:(ord?20.5:21.5))*k), hx2=hx1+fl;
  stroke(x,[[bx-5*k,by+14*k],[hx1+2,GROUND-3]],4*k,FOOT_COL); R(x,hx1,GROUND-4,fl,4,FOOT_COL); R(x,hx1,GROUND-1,fl,1,'#cfa888'); R(x,hx1+2,GROUND-4,Math.round(fl*.55),1,'#fff6e8');
  for (var i=0;i<(ord?5:4);i++) P(x,hx2-1-i*2,GROUND-3+(i%2),'#b98b6c');
  // small front paws held under the chin
  stroke(x,[[bx+10*k,by-1*k],[bx+15*k,by+5*k],[bx+18*k,by+3*k]],2,FOOT_COL); P(x,Math.round(bx+19*k),Math.round(by+3*k),'#b98b6c');
  // head: large, short neck, high eyes
  var ex=bx+13*k, ey=by-15*k, hr=11.5*k;
  oval(x,Math.round(ex-6*k),Math.round(ey-10*k),Math.round(3*k),Math.round(4*k),shade(sp.look.body,-.3));
  fur(x,ex,ey,hr,9.4*k,B,{rot:.25,belly:W,from:.38});
  fur(x,ex+9*k,ey+3.4*k,6*k,4.4*k,B,{rot:.3,belly:W,from:.1});
  oval(x,Math.round(ex-2*k),Math.round(ey-9.5*k),Math.round(3*k),Math.round(4*k),B[3]); oval(x,Math.round(ex-2*k),Math.round(ey-9*k),Math.max(1,Math.round(1.4*k)),Math.round(2.4*k),PINK);
  // white spots above the eye and behind the ear, a dark patch where the whiskers start
  oval(x,Math.round(ex-7.5*k),Math.round(ey-3*k),2,1,'#fbf5e8'); R(x,Math.round(ex+2*k),Math.round(ey-6*k),Math.round(4*k),2,'#fbf5e8');
  oval(x,Math.round(ex+9*k),Math.round(ey+2*k),2,1,shade(sp.look.body,-.55));
  fur(x,ex+2*k,ey+5.6*k,5*k,3*k,W);
  bead(x,Math.round(ex+4*k),Math.round(ey-1*k),ds?3:2);
  R(x,Math.round(ex+15*k),Math.round(ey+4*k),2,2,'#b56a66'); whiskers(x,ex+12*k,ey+6*k,Math.round(9*k),1);
  return {base:GROUND, bx:bx, by:by, top:by-26*k, rx:16*k, foot:{x1:hx1,x2:hx2,y:GROUND}, tail:{x1:T0[0],y1:T0[1],x2:tip[0],y2:tip[1],midx:T[2][0],midy:T[2][1]}, ear:{x:ex-2*k,y:ey-10*k}, back:{x:bx-2*k,y:by-10*k}, belly:{x:bx+2*k,y:by+12*k}, head:{x:ex+4*k,y:ey}};
}

function mouseArt(x, sp, g, k){
  var L=sp.look, B=tones(L.body), white=(g==='gm'||g==='wr'), W=tones(white?'#fbf6ee':L.belly), D=shade(L.body,-.42), c=sp.c;
  var M={ pm:{rx:17,ry:11.5,head:10,hh:8.6,sn:5.4,ear:3,tail:34,tw:1.7,foot:11,up:4}, gm:{rx:17.5,ry:12.5,head:11,hh:10,sn:5,ear:4.2,tail:c==='OL'?12:16,tw:4,foot:9,up:5},
    cm:{rx:16,ry:10,head:9.4,hh:8.4,sn:5.4,ear:6,tail:40,tw:1.6,foot:9.5,up:7}, hm:{rx:14.5,ry:9.8,head:9,hh:8,sn:4.6,ear:4.6,tail:40,tw:1.5,foot:8,up:5}, wr:{rx:20,ry:14,head:12,hh:10.6,sn:6.8,ear:5.8,tail:30,tw:4.2,foot:12,up:8} }[g];
  var bx=g==='wr'?51:46, by=GROUND-3-M.ry*k, hx=bx+(M.rx+3)*k, hy=by-M.up*k, T0=[bx-(M.rx-2)*k,by+3*k], tl=M.tail*k;
  // tail
  var T = g==='gm' ? [T0,[T0[0]-tl*.6,T0[1]+1],[T0[0]-tl,T0[1]-4*k]] : (g==='wr' ? [T0,[T0[0]-tl*.5,GROUND-3],[T0[0]-tl,GROUND-7]] : [T0,[T0[0]-tl*.34,GROUND-2],[T0[0]-tl*.72,GROUND-6*k],[T0[0]-tl*.86,by-10*k]]);
  T=T.map(function(p){ return [Math.max(3,p[0]),p[1]]; });
  var two = g==='gm'||g==='wr'||g==='cm';
  if (two) stroke(x,T.map(function(p){ return [p[0],p[1]+1.2]; }),M.tw*k,'#f1e6d6');
  stroke(x,T,function(u){ return Math.max(1,M.tw*k*(1-u*(g==='gm'?.25:.35))); }, g==='gm'? function(u){ return u>.72?'#fbf6ee':D; } : D);
  var tip=T[T.length-1];
  // Chaetodipus: a brush of longer hairs toward the tip. The silky pocket mouse has none.
  if (c==='PP'||c==='PB') stroke(x,[[tip[0]+2*k,tip[1]+13*k],[tip[0]-.5,tip[1]+6*k],[tip[0]+1,tip[1]-1]],function(u){ return 1.6+2.4*k*Math.sin(Math.PI*Math.min(1,u+.12)); },shade(D,-.1));
  // far legs
  R(x,Math.round(bx+9*k),GROUND-2,Math.round(6*k),2,'#c9a98a');
  // body with a humped back, then the haunch
  fur(x,bx,by,M.rx*k,M.ry*k,B,{belly:W,from:white?.2:.42,rot:-.06});
  if (g==='pm') fur(x,bx-6*k,by-1.5*k,11*k,10.4*k,B,{belly:W,from:.72});
  fur(x,bx-8*k,by+3.4*k,8.6*k,7.4*k,B,{lift:.03,belly:W,from:.86});
  if (c==='RM'||c==='PF'||c==='PE'){ for (var q=0;q<14*k;q++) P(x,Math.round(bx-8*k+q*1.6),Math.round(by-M.ry*k+1+Math.abs(q-7*k)*.22),D); }
  // hind foot on the ground
  var fx1=Math.round(bx-12*k), fl=Math.round(M.foot*k), fx2=fx1+fl;
  R(x,fx1,GROUND-3,fl,3,white?'#fff3e6':FOOT_COL); R(x,fx1,GROUND-1,fl,1,'#cfa888'); P(x,fx2-1,GROUND-3,'#b98b6c'); P(x,fx2-3,GROUND-2,'#b98b6c');
  // front leg
  stroke(x,[[bx+12*k,by+6*k],[bx+14*k,GROUND-2]],Math.max(2,2.6*k),FOOT_COL); R(x,Math.round(bx+12*k),GROUND-2,Math.round(6*k),2,FOOT_COL);
  // far ear, head, muzzle, near ear
  function ear(ex,ey,s,far){ var rx=Math.max(1,Math.round(M.ear*.78*k*s)), ry=Math.max(2,Math.round(M.ear*k*s)); oval(x,Math.round(ex),Math.round(ey),rx,ry,far?B[1]:B[2]); if (!far) oval(x,Math.round(ex+.5),Math.round(ey+.6),Math.max(1,rx-2),Math.max(1,ry-2),PINK); }
  ear(hx+2.4*k,hy-(M.hh*.72+M.ear*.5)*k,.86,true);
  fur(x,hx,hy,M.head*k,M.hh*k,B,{rot:.18,belly:W,from:(white||g==='cm')?.34:.5});
  fur(x,hx+(M.head*.78)*k,hy+3*k,M.sn*k,(M.sn*.78)*k,B,{rot:.25,belly:W,from:.12});
  if (g==='wr'||g==='gm') fur(x,hx+1*k,hy+M.hh*.82*k,(M.head*.72)*k,3.4*k,W);
  ear(hx-3.4*k,hy-(M.hh*.66+M.ear*.5)*k,1,false);
  if (g==='pm'){ // the fur-lined cheek pouch opens on the outside of the cheek
    fur(x,hx+2.6*k,hy+4.6*k,4.2*k,3.2*k,W); stroke(x,[[hx-1*k,hy+2.6*k],[hx+.4*k,hy+6*k],[hx+4*k,hy+7.6*k]],1,D); }
  if (c==='PF'){ oval(x,Math.round(hx-4*k),Math.round(hy-2.6*k),2,2,'#f7dfa0'); }
  bead(x,Math.round(hx+4.4*k),Math.round(hy-1.4*k),(g==='wr'||k>.85)?2:(g==='cm'?2:1));
  var nx=Math.round(hx+(M.head*.78+M.sn)*k); R(x,nx,Math.round(hy+2.6*k),2,2,'#b56a66'); whiskers(x,nx-3,hy+4.6*k,Math.round((g==='wr'?12:9)*k),1,'rgba(255,255,255,.7)');
  return {base:GROUND, bx:bx, by:by, top:hy-(M.hh+M.ear*1.6)*k, rx:M.rx*k, foot:{x1:fx1,x2:fx2,y:GROUND}, tail:{x1:T0[0],y1:T0[1],x2:tip[0],y2:tip[1],midx:T[1][0],midy:T[1][1]}, ear:{x:hx-3.4*k,y:hy-(M.hh*.66+M.ear)*k}, back:{x:bx-3*k,y:by-M.ry*k+3}, belly:{x:bx,y:by+M.ry*k*.8}, head:{x:hx+4*k,y:hy}};
}

/* ---------- people on the map: 16 wide, 23 tall, on a 20x26 sheet ---------- */
// Field clothes for a January night in the desert: jackets, long trousers and closed boots. Gideon came from the office.
var LOOKS = {
  noy:   {skin:'#e8b48a', hair:'#4a2c1a', style:'pony',  shirt:'#2f8f86', trim:'#f2c14a', pants:'#41506b', boots:'#5a3a22', hat:'#ead9ae', band:'#c4572c', acc:'pack'},
  tamar: {skin:'#d9a27a', hair:'#a39c95', style:'bun',   shirt:'#c46a2c', trim:'#efe0c0', pants:'#5a4a3a', boots:'#3f2c1e', hat:'', acc:'glasses', scarf:'#7a3b5a'},
  sahar: {skin:'#b07a52', hair:'#1f1a17', style:'short', shirt:'#5f7a8c', trim:'#8a6f38', pants:'#4a4a3c', boots:'#3a2a1c', hat:'', acc:'vest', beard:1},
  dor:   {skin:'#f0c39c', hair:'#b5652e', style:'curly', shirt:'#3e6fa8', trim:'#d9e4ef', pants:'#4a4438', boots:'#6b4a2e', hat:'', acc:'reader'},
  gid:   {skin:'#e2b08e', hair:'#cfc9bf', style:'bald',  shirt:'#3b4458', trim:'#f4f1ea', pants:'#2c3440', boots:'#1d1a18', hat:'', acc:'tie'},
  rosa:  {skin:'#a8714c', hair:'#2a1a12', style:'long',  shirt:'#b8486a', trim:'#f2c14a', pants:'#4a3b52', boots:'#4a2e20', hat:'', acc:''},
  eli:   {skin:'#e7b995', hair:'#8b7a66', style:'short', shirt:'#7c8a54', trim:'#59643a', pants:'#5b5040', boots:'#3f2c1e', hat:'#66743f', band:'#48532b', acc:'bino', beard:2}
};
function person(id, dir, step, talk){
  var key=id+dir+step+(talk?1:0); if (SPR[key]) return SPR[key];
  var L=LOOKS[id], c=mk(20,26), x=c.getContext('2d'), sd=dir==='l'||dir==='r', up=dir==='u';
  var S=L.skin, S2=shade(S,-.16), H=L.hair, H2=shade(H,-.3), H3=shade(H,.18), J=L.shirt, J2=shade(J,-.24), J3=shade(J,.16), N=L.pants, N2=shade(N,-.25), BT=L.boots;
  x.save(); if (dir==='l'){ x.translate(20,0); x.scale(-1,1); }
  x.translate(2,2);
  if (!sd){
    // legs, one boot forward when walking
    var a=step?1:0; R(x,4,17,3,3+(a?0:1),N); R(x,9,17,3,3+(a?1:0),N); R(x,6,17,1,3,N2); R(x,9,17,1,3,N2);
    R(x,4,20-(a?1:0),3,2,BT); R(x,9,20-(a?0:0)+(a?0:-0),3,2,BT); if (!a) R(x,4,20,3,2,BT);
    // jacket and arms
    R(x,3,11,10,6,J); R(x,4,10,8,1,J); R(x,3,16,10,1,J2); R(x,4,11,1,5,J3); R(x,11,11,1,5,J2);
    R(x,2,11,1,4,J); R(x,13,11,1,4,J2); R(x,2,15,1,2,S); if (!talk) R(x,13,15,1,2,S2); else { R(x,13,8,2,3,J); R(x,13,6,2,2,S); R(x,13,11,1,4,J2); }
    if (!up){
      R(x,7,10,2,7,L.trim); R(x,7,10,2,1,S2);
      if (L.acc==='vest'){ R(x,3,11,3,5,L.trim); R(x,10,11,3,5,L.trim); R(x,4,13,1,1,shade(L.trim,-.3)); R(x,11,13,1,1,shade(L.trim,-.3)); R(x,7,10,2,7,J); }
      if (L.acc==='tie'){ R(x,6,10,4,4,L.trim); R(x,7,11,2,5,'#8a2f3a'); R(x,7,10,2,1,'#6e222c'); }
      if (L.acc==='pack'){ R(x,4,10,1,6,'#c9862e'); R(x,11,10,1,6,'#c9862e'); }
      if (L.acc==='bino'){ R(x,5,13,6,2,'#26221f'); R(x,7,13,2,1,'#4d5156'); P(x,5,14,'#7fb0cf'); P(x,10,14,'#7fb0cf'); }
      if (L.scarf){ R(x,4,10,8,2,L.scarf); R(x,9,12,2,2,L.scarf); }
      if (L.acc==='reader' && !talk){ R(x,11,14,4,2,'#f2c14a'); R(x,14,13,1,4,'#2a1d14'); }
    } else if (L.acc==='pack'){ R(x,4,10,8,7,'#c9862e'); R(x,4,10,8,1,'#e0a34c'); R(x,5,13,6,3,'#a86c20'); R(x,7,12,2,1,'#5a3a18'); }
    else if (L.scarf) R(x,4,10,8,1,L.scarf);
    // head
    R(x,3,3,10,6,S); R(x,4,2,8,8,S); R(x,4,9,8,1,S2); R(x,2,5,1,2,S); R(x,13,5,1,2,S2);
    if (!up){
      R(x,5,5,1,2,'#241712'); R(x,10,5,1,2,'#241712'); P(x,5,5,'#5a4438'); P(x,10,5,'#5a4438'); P(x,4,7,shade(S,-.06)); R(x,7,8,2,1,'#a8553f'); P(x,4,7,'#e8957c'); P(x,11,7,'#e8957c');
      if (L.beard){ R(x,4,8,8,2,L.beard===2?H:H2); R(x,3,7,1,2,L.beard===2?H:H2); R(x,12,7,1,2,L.beard===2?H:H2); R(x,7,8,2,1,'#a8553f'); }
      if (L.acc==='glasses'){ R(x,4,5,3,1,'#3a2f2a'); R(x,9,5,3,1,'#3a2f2a'); R(x,4,7,3,1,'#3a2f2a'); R(x,9,7,3,1,'#3a2f2a'); P(x,4,6,'#3a2f2a'); P(x,6,6,'#cfe6f2'); P(x,9,6,'#cfe6f2'); P(x,11,6,'#3a2f2a'); R(x,7,5,2,1,'#3a2f2a'); }
    }
    hairFront(x,L,H,H2,H3,up);
  } else {
    var b=step?1:0;
    R(x,6,17,4,3,N); R(x,6,17,1,3,N2); if (b){ R(x,4,18,3,2,N2); R(x,9,18,3,2,N); R(x,3,20,3,2,BT); R(x,10,20,4,2,BT); } else { R(x,6,20,5,2,BT); }
    R(x,5,10,6,7,J); R(x,5,16,6,1,J2); R(x,5,11,1,5,J2); R(x,9,10,2,6,J3);
    if (L.acc==='vest'){ R(x,5,11,6,4,L.trim); R(x,9,13,1,1,shade(L.trim,-.3)); }
    if (L.acc==='tie'){ R(x,9,10,2,4,L.trim); R(x,10,11,1,4,'#8a2f3a'); }
    if (L.acc==='pack'){ R(x,1,10,4,6,'#c9862e'); R(x,1,10,4,1,'#e0a34c'); R(x,1,13,3,2,'#a86c20'); R(x,6,10,1,5,'#a86c20'); }
    if (L.scarf){ R(x,5,10,6,1,L.scarf); R(x,4,11,2,2,L.scarf); }
    // near arm swings
    if (talk){ R(x,9,9,3,2,J2); R(x,12,7,2,2,S); } else { var ax=step?8:7; R(x,ax,11,2,4,J2); R(x,ax,15,2,2,S); if (L.acc==='reader'){ R(x,ax,15,5,2,'#f2c14a'); R(x,ax+5,14,1,4,'#2a1d14'); } }
    if (L.acc==='bino'){ R(x,9,12,3,2,'#26221f'); P(x,11,12,'#7fb0cf'); }
    R(x,3,3,10,6,S); R(x,4,2,8,8,S); R(x,4,9,8,1,S2); P(x,13,6,S); P(x,13,7,S);
    R(x,10,5,1,2,'#241712'); P(x,10,5,'#5a4438'); R(x,11,8,2,1,'#a8553f'); P(x,9,7,'#e8957c');
    if (L.beard){ R(x,6,8,6,2,L.beard===2?H:H2); R(x,11,8,2,1,'#a8553f'); }
    if (L.acc==='glasses'){ R(x,9,5,4,1,'#3a2f2a'); R(x,9,7,4,1,'#3a2f2a'); P(x,9,6,'#3a2f2a'); P(x,12,6,'#cfe6f2'); R(x,6,5,3,1,'#3a2f2a'); }
    hairSide(x,L,H,H2,H3);
  }
  x.restore(); outline(c, PAL.ink); SPR[key]=c; return c;
}
function hatShape(x,L,cx,up){ var h=L.hat, d=shade(h,-.22), l=shade(h,.25); // a wide brim that shades the face, with a dented crown
  R(x,4,0,8,3,h); R(x,5,-1,6,1,h); R(x,5,-1,3,1,l); R(x,4,2,8,1,L.band); R(x,0,3,16,1,h); R(x,1,3,8,1,l); R(x,1,4,14,1,d); }
function hairFront(x,L,H,H2,H3,up){
  if (up && L.style!=='bald'){ R(x,3,2,10,6,H); R(x,4,1,8,8,H); R(x,4,8,8,1,H2); R(x,5,2,4,1,H3); }
  if (L.style==='bald'){ R(x,2,4,1,3,H); R(x,13,4,1,3,H); if (up){ R(x,3,5,10,4,H); R(x,4,9,8,0,H2); } else { R(x,3,4,1,3,H); R(x,12,4,1,3,H); R(x,5,2,3,1,shade(L.skin,.3)); R(x,5,4,2,1,H2); R(x,9,4,2,1,H2); } return; }
  if (!up){ R(x,4,1,8,2,H); R(x,3,2,10,2,H); R(x,3,4,1,3,H); R(x,12,4,1,3,H); R(x,5,1,4,1,H3); }
  if (L.style==='pony'){ if (up){ R(x,7,6,3,6,H); R(x,7,6,3,1,L.band||H2); R(x,9,8,1,4,H2); } else { R(x,2,5,1,4,H); R(x,13,5,1,4,H2); R(x,4,4,2,1,H); R(x,11,4,1,1,H); } }
  if (L.style==='bun'){ R(x,5,-1,6,3,H); R(x,6,-2,4,1,H); R(x,6,-1,2,1,H3); R(x,5,1,6,1,H2); if (!up) R(x,4,3,3,1,H); }
  if (L.style==='short' && !up){ R(x,4,4,3,1,H); }
  if (L.style==='long'){ R(x,2,3,1,9,H); R(x,13,3,1,9,H2); if (!up){ R(x,3,5,1,7,H); R(x,12,5,1,7,H2); R(x,4,3,4,1,H); } else { R(x,3,8,10,5,H); R(x,5,9,1,4,H2); R(x,10,9,1,4,H2); } }
  if (L.style==='curly'){ R(x,2,2,12,3,H); R(x,3,0,10,2,H); R(x,4,-1,3,1,H); R(x,8,-1,4,1,H); R(x,2,4,2,3,H); R(x,12,4,2,3,H2); [[3,1],[6,0],[9,0],[12,2],[4,3],[8,2]].forEach(function(p){ P(x,p[0],p[1],H3); }); [[5,2],[10,1],[12,3],[3,4]].forEach(function(p){ P(x,p[0],p[1],H2); }); }
  if (L.hat) hatShape(x,L,8,up);
}
function hairSide(x,L,H,H2,H3){
  if (L.style==='bald'){ R(x,3,4,4,4,H); R(x,3,7,3,1,H2); R(x,6,2,3,1,shade(L.skin,.3)); R(x,9,4,2,1,H2); return; }
  R(x,4,1,8,2,H); R(x,3,2,8,2,H); R(x,3,4,4,4,H); R(x,3,7,3,1,H2); R(x,5,1,4,1,H3); R(x,7,5,2,2,shade(L.skin,-.1));
  if (L.style==='pony'){ R(x,1,5,3,3,H); R(x,0,7,3,5,H); R(x,0,11,2,1,H2); R(x,3,5,1,2,L.band||H2); }
  if (L.style==='bun'){ R(x,1,0,5,4,H); R(x,2,-1,3,1,H); R(x,2,0,2,1,H3); }
  if (L.style==='long'){ R(x,2,3,4,10,H); R(x,2,11,3,1,H2); }
  if (L.style==='curly'){ R(x,2,1,10,3,H); R(x,3,-1,8,2,H); R(x,2,4,4,4,H); [[4,0],[8,0],[3,3],[10,2]].forEach(function(p){ P(x,p[0],p[1],H3); }); [[6,1],[9,1],[4,5]].forEach(function(p){ P(x,p[0],p[1],H2); }); }
  if (L.hat) hatShape(x,L,8,false);
}

/* ---------- the two rodents of the story on the map, 24x26 sheet ---------- */
function critter(id, dir, step){
  var key='c'+id+dir+step; if (SPR[key]) return SPR[key];
  var c=mk(24,26), x=c.getContext('2d'), kaf=id==='kaf', up=dir==='u', dn=dir==='d', y=(kaf&&step)?-3:0, i;
  x.save(); if (dir==='l'){ x.translate(24,0); x.scale(-1,1); }
  x.translate(0,3);
  if (kaf){ // Merriam's kangaroo rat: upright, long hind feet, tufted tail
    var B='#d69f58', B2='#b27c3c', B3='#ecc084', W='#fff6e4', D='#5c4023';
    if (up||dn){
      stroke(x, up? [[12,18+y],[9,21],[5,19],[4,14+y]] : [[14,17+y],[19,19],[21,14+y],[20,8+y]], 1.4, D); var tx=up?4:20, ty=up?12:6; R(x,tx-1,ty+y,3,4,'#2a1d14');
      oval(x,12,14+y,5,5,B); R(x,8,17+y,3,3,W); R(x,14,17+y,3,3,W); oval(x,12,8+y,5,4,B); R(x,8,3+y,2,3,B2); R(x,15,3+y,2,3,B2);
      R(x,9,5+y,3,1,B3);
      if (dn){ oval(x,12,15+y,3,4,W); oval(x,12,10+y,3,2,W); R(x,8,7+y,2,2,'#17100c'); R(x,15,7+y,2,2,'#17100c'); P(x,8,7+y,'#fff'); P(x,15,7+y,'#fff'); P(x,12,9+y,'#b56a66'); R(x,10,13+y,2,2,B3); R(x,13,13+y,2,2,B3); }
      else { R(x,7,14+y,2,1,W); R(x,16,14+y,2,1,W); P(x,8,7+y,W); P(x,16,7+y,W); }
    } else {
      stroke(x,[[7,16+y],[3,19+(step?-2:0)],[1,13+y],[3,6+y]],1.5,D); R(x,1,3+y,4,5,'#2a1d14'); R(x,2,2+y,3,2,'#2a1d14'); P(x,2,4+y,'#6b4a2e');
      R(x,step?5:8,19+(step?-1:0),9,2,W); R(x,step?5:8,20+(step?-1:0),9,1,'#d9b48c');
      oval(x,10,13+y,5,5,B); oval(x,9,16+y,4,3,B2); oval(x,9,15+y,4,3,B); oval(x,13,14+y,2,4,W); for (i=0;i<6;i++) P(x,4+i,16+y-(i>>1),W);
      oval(x,16,8+y,4,4,B); oval(x,20,10+y,2,1,B); oval(x,17,11+y,3,1,W); R(x,12,3+y,3,4,B2); R(x,13,4+y,1,2,'#e0a39a'); R(x,14,5+y,3,1,B3);
      R(x,17,6+y,3,3,'#17100c'); P(x,17,6+y,'#fff'); P(x,14,9+y,W); P(x,22,9+y,'#b56a66'); R(x,15,14+y,3,1,B3); P(x,17,13+y,W);
    }
  } else { // white-throated woodrat: heavier, large ears, white throat and feet
    var G='#8f8278', G2='#6d625a', G3='#b3a699', Wh='#fbf6ee';
    if (up||dn){
      if (up) stroke(x,[[12,17],[9,21],[4,20]],2.4,G2); oval(x,12,14,7,6,G); oval(x,6,5,3,3,G2); oval(x,18,5,3,3,G2); if (dn){ oval(x,6,5,1,1,'#e0a39a'); oval(x,18,5,1,1,'#e0a39a'); }
      oval(x,12,9,6,5,G); R(x,9,4,5,1,G3); if (dn){ oval(x,12,16,5,4,Wh); oval(x,12,12,3,2,Wh); R(x,7,8,3,3,'#17100c'); R(x,15,8,3,3,'#17100c'); P(x,7,8,'#fff'); P(x,15,8,'#fff'); R(x,12,11,1,1,'#b56a66'); }
      R(x,6+(step?1:0),19,4,2,Wh); R(x,14-(step?1:0),19,4,2,Wh);
    } else {
      stroke(x,[[6,16],[3,19],[0,17]],2.6,G2); oval(x,9,13,7,6,G); oval(x,7,14,5,5,G); R(x,5,8,7,1,G3); oval(x,10,17,5,2,Wh);
      R(x,5+(step?1:0),19,4,2,Wh); R(x,13-(step?1:0),19,4,2,Wh);
      oval(x,14,4,3,3,G2); oval(x,17,10,5,4,G); oval(x,21,12,2,1,G); oval(x,17,14,4,1,Wh); oval(x,13,5,3,3,G); oval(x,13,5,1,1,'#e0a39a'); R(x,18,8,3,3,'#17100c'); P(x,18,8,'#fff'); P(x,23,12,'#b56a66');
    }
  }
  x.restore(); outline(c, PAL.ink); SPR[key]=c; return c;
}

/* ---------- talking portraits, 48x48. mood: '' calm, '!' surprised, '?' curious, '.' low, 'h' warm ---------- */
var FACE_BG = {noy:['#bfe0d6','#8fc3b6'],tamar:['#f3d9b4','#e0b884'],sahar:['#d9ddb6','#b3ba84'],dor:['#cfdcee','#9fb9d8'],gid:['#dcdce4','#b2b4c4'],rosa:['#f4cfc9','#dda39a'],eli:['#dfe6c6','#b7c48f'],kaf:['#f9e2b0','#eec47e'],neta:['#d8cfe0','#ab9bb8']};
function portrait(id, mood){
  mood=mood||''; var key='f'+id+mood; if (SPR[key]) return SPR[key];
  var c=mk(48,48), x=c.getContext('2d'), bg=FACE_BG[id]||FACE_BG.noy, i, j;
  for (j=0;j<48;j++) for (i=0;i<48;i++) P(x,i,j, bay(i,j)<(j/48)*.95? bg[1] : bg[0]);
  var f=mk(48,48), y=f.getContext('2d');
  if (id==='kaf') kafFace(y,mood); else if (id==='neta') netaFace(y,mood); else humanFace(y,id,mood);
  outline(f, PAL.ink); x.drawImage(f,0,0); SPR[key]=c; return c;
}
function skinOval(x,cx,cy,rx,ry,S){ var pal=[shade(S,-.3),shade(S,-.15),S,shade(S,.1),shade(S,.2)]; for (var j=-ry;j<=ry;j++) for (var i=-rx;i<=rx;i++){ if (Math.pow(Math.abs(i)/(rx+.4),2.5)+Math.pow(Math.abs(j)/(ry+.4),2.5)>1) continue; var l=.62-(i/rx)*.22-(j/ry)*.16-(i>rx*.62?.18:0), q=Math.floor(l*5+(bay(cx+i,cy+j)-.5)*.5); P(x,cx+i,cy+j,pal[Math.max(0,Math.min(4,q))]); } }
function humanFace(x,id,mood){
  var L=LOOKS[id], S=L.skin, S2=shade(S,-.22), H=L.hair, H2=shade(H,-.32), H3=shade(H,.22), J=L.shirt, J2=shade(J,-.25), J3=shade(J,.15), i;
  // hair behind the head
  if (L.style==='long'){ oval(x,24,24,16,17,H2); R(x,8,24,32,20,H2); R(x,8,24,4,20,H); }
  if (L.style==='pony'){ oval(x,38,30,4,9,H2); oval(x,37,29,3,8,H); }
  if (L.style==='bun'){ oval(x,24,5,8,5,H); oval(x,22,3,4,2,H3); R(x,17,8,14,2,H2); }
  // shoulders and neck
  oval(x,24,49,20,9,J2); oval(x,23,49,19,8,J); R(x,8,44,3,4,J3); R(x,20,34,9,8,S2); 
  if (L.acc==='tie'){ R(x,17,41,15,7,'#f4f1ea'); R(x,22,41,5,7,'#8a2f3a'); R(x,21,41,7,2,'#6e222c'); R(x,14,42,4,6,J2); R(x,31,42,4,6,J2); }
  else { R(x,18,40,4,3,L.trim); R(x,27,40,4,3,L.trim); R(x,24,43,1,5,J2); }
  if (L.acc==='vest'){ R(x,8,43,9,5,L.trim); R(x,32,43,9,5,L.trim); R(x,10,45,5,1,shade(L.trim,-.3)); R(x,34,45,5,1,shade(L.trim,-.3)); }
  if (L.acc==='pack'){ R(x,12,41,3,7,'#c9862e'); R(x,34,41,3,7,'#c9862e'); }
  if (L.scarf){ oval(x,24,41,10,3,L.scarf); R(x,28,43,5,5,L.scarf); R(x,16,40,14,1,shade(L.scarf,.2)); }
  if (L.acc==='bino'){ R(x,15,44,7,4,'#26221f'); R(x,27,44,7,4,'#26221f'); R(x,22,45,5,2,'#4d5156'); R(x,16,45,3,2,'#7fb0cf'); R(x,28,45,3,2,'#7fb0cf'); }
  // ears and head
  oval(x,11,25,2,4,S2); oval(x,37,25,2,4,S2); skinOval(x,24,23,13,14,S);
  // eyes
  var wide=mood==='!', low=mood==='.', warm=mood==='h', ey=24, eh=wide?6:(low?3:4);
  [17,29].forEach(function(ex,n){ if (warm){ R(x,ex,ey+1,4,1,'#241712'); P(x,ex-1,ey+2,'#241712'); P(x,ex+4,ey+2,'#241712'); return; }
    R(x,ex-1,ey-(wide?2:0),6,eh+1,'#fdf8f0'); R(x,ex+1,ey-(wide?1:0),3,eh,'#33211a'); R(x,ex+1,ey-(wide?1:0),1,2,'#ffffff'); R(x,ex-1,ey-1-(wide?2:0),6,1,'#33211a'); });
  // brows: up when surprised, one up when curious, slanted when low
  var br=L.style==='bald'?shade(H,-.25):H2;
  [[15,0],[28,1]].forEach(function(b){ var up=wide?-3:(mood==='?'&&b[1]?-2:0), a=low?(b[1]?1:-1):0; for (i=0;i<6;i++) R(x,b[0]+i,20+up+Math.round((b[1]? i : 5-i)*(low?.35:0)),1,2,br); });
  // nose, cheeks, mouth
  R(x,23,27,2,3,shade(S,-.12)); R(x,23,30,3,1,S2); R(x,14,30,3,2,shade('#e8957c',.1)); R(x,32,30,3,2,shade('#e8957c',.05));
  if (L.beard){ var bc=L.beard===2?H:H2; for (i=-11;i<=11;i++){ var h0=31+Math.round((1-Math.abs(i)/12)*-0), h1=Math.round(37-Math.pow(Math.abs(i)/11,3)*8); if (Math.abs(i)<9 || true) for (var jj=Math.abs(i)>8?27:32; jj<=h1; jj++) if (bay(24+i,jj)<.93) P(x,24+i,jj,(jj>35||i>6)?shade(bc,-.15):bc); } R(x,19,31,11,1,bc); }
  if (wide){ oval(x,24,34,2,2,'#6d2a22'); } else if (low){ R(x,21,34,6,1,'#8a3f33'); P(x,20,35,'#8a3f33'); P(x,27,35,'#8a3f33'); } else if (warm){ R(x,20,33,9,1,'#8a3f33'); R(x,21,34,7,1,'#fdf8f0'); R(x,22,35,5,1,'#8a3f33'); } else { R(x,21,34,6,1,'#a8553f'); P(x,27,33,'#a8553f'); P(x,20,33,'#a8553f'); }
  // hair in front
  if (L.style==='pony'){ hairCap(x,H,H2,H3,9); R(x,10,16,3,14,H); R(x,36,16,3,12,H2); R(x,13,14,9,3,H); R(x,13,17,5,2,H); }
  if (L.style==='bun'){ hairCap(x,H,H2,H3,8); R(x,11,15,2,8,H); R(x,36,15,2,8,H2); for (i=0;i<9;i++) R(x,13+i,14+((i*i)>>4),1,3,H); }
  if (L.style==='short'){ hairCap(x,H,H2,H3,9); R(x,10,14,3,8,H); R(x,36,14,3,8,H2); R(x,14,13,8,3,H); }
  if (L.style==='long'){ hairCap(x,H,H2,H3,9); R(x,9,14,4,26,H); R(x,36,14,4,26,H2); for (i=0;i<10;i++) R(x,14+i,13,1,Math.max(1,6-(i>>1)),H); }
  if (L.style==='curly'){ [[13,12],[18,8],[24,6],[30,7],[35,11],[11,18],[37,18],[21,11],[28,11],[15,16],[33,15]].forEach(function(p,n){ oval(x,p[0],p[1],4,4,n%2?H:shade(H,-.12)); oval(x,p[0]-1,p[1]-1,1,1,H3); }); }
  if (L.style==='bald'){ R(x,9,18,3,8,H); R(x,37,18,3,8,H2); oval(x,19,12,4,2,shade(S,.32)); }
  if (L.acc==='glasses'){ [14,27].forEach(function(gx){ R(x,gx,22,9,1,'#3a2f2a'); R(x,gx,30,9,1,'#3a2f2a'); R(x,gx-1,23,1,7,'#3a2f2a'); R(x,gx+9,23,1,7,'#3a2f2a'); P(x,gx+7,23,'#ffffff'); P(x,gx+6,24,'#ffffff'); }); R(x,23,25,3,1,'#3a2f2a'); }
  if (L.hat){ var h=L.hat, d=shade(h,-.2), l=shade(h,.28); oval(x,24,7,12,6,h); R(x,12,7,25,5,h); oval(x,20,4,6,2,l); R(x,12,10,25,3,L.band); oval(x,24,14,20,2,h); R(x,6,13,18,1,l); oval(x,24,16,18,1,d); R(x,12,17,25,1,shade(S,-.28)); }
}
function hairCap(x,H,H2,H3,t){ for (var j=t;j<=16;j++){ var w=Math.round(15*Math.sqrt(Math.max(0,1-Math.pow((17-j)/(17-t+.5),2)))); if (w<1) continue; R(x,24-w,j,w*2+1,1,j<14?H:H); } oval(x,18,t+3,6,2,H3); R(x,33,t+4,4,4,H2); }
function kafFace(x,mood){
  var B=tones('#d69f58'), W=tones('#fbf1de'), wide=mood==='!', low=mood==='.';
  stroke(x,[[6,47],[2,36],[4,22],[8,14]],3,'#6b4a2a'); stroke(x,[[4,20],[6,12],[11,5]],function(u){ return 3+5*Math.sin(Math.PI*Math.min(1,u*.8+.15)); },'#3a2818');
  fur(x,21,43,15,12,B,{belly:W,from:-.2,lean:-.9});
  oval(x,15,13-(low?-3:0),3,5,B[1]); fur(x,24,25,14,11.5,B,{rot:.15,belly:W,from:.42}); fur(x,36,30,7.5,5.4,B,{rot:.25,belly:W,from:.05});
  oval(x,21,11-(low?-3:0),4,6,B[3]); oval(x,21,12-(low?-3:0),2,4,PINK);
  oval(x,13,21,3,2,'#fdf6e8'); R(x,25,15,7,3,'#fdf6e8'); oval(x,36,28,3,1,'#6b4526'); fur(x,26,34,7,4,W);
  var s=wide?5:4; oval(x,28,24,s,s,'#17100c'); oval(x,27,22,1,1,'#ffffff'); P(x,30,26,'#8a7468'); if (low) R(x,23,19,10,2,B[3]);
  R(x,42,29,3,3,'#b56a66'); if (wide) oval(x,38,36,1,1,'#6d2a22'); else R(x,36,35,4,1,'#7a4a32'); whiskers(x,38,33,9,1,'#fffaf0');
  stroke(x,[[25,41],[31,43],[35,39]],2.4,'#f0d9b8');
}
function netaFace(x,mood){
  var B=tones('#94877c'), W=tones('#fbf6ee'), wide=mood==='!', low=mood==='.';
  fur(x,20,45,18,13,B,{belly:W,from:-.1,lean:-.8}); oval(x,29,9,7,7,B[1]); fur(x,24,26,15,12.5,B,{rot:.12,belly:W,from:.36}); fur(x,37,31,7.5,6,B,{rot:.2,belly:W,from:.05});
  oval(x,14,12,8,8,B[2]); oval(x,14,13,5,5,PINK); oval(x,16,15,3,3,shade(PINK,-.12)); fur(x,25,38,11,5,W);
  var s=wide?5:4; oval(x,29,24,s,s,'#17100c'); oval(x,28,22,1,1,'#ffffff'); if (!wide) R(x,24,19+(low?1:0),11,2,B[3]);
  R(x,43,30,3,3,'#b56a66'); if (wide) oval(x,39,38,1,1,'#6d2a22'); else R(x,37,37,5,1,'#5a4238'); whiskers(x,38,34,10,1,'#ffffff');
}
