// Scenery: the mountain range along the north, the ground of the whole valley baked once into one picture
// with soft, irregular edges between soils, and the painted backdrops under a full moon.
// Everything is drawn in code and cached. No image files. Winter colours: the story takes place in January.

/* ---------- small colour helpers ---------- */
var HEX = {};
function hx(c){ return HEX[c] || (HEX[c] = [parseInt(c.substr(1,2),16), parseInt(c.substr(3,2),16), parseInt(c.substr(5,2),16)]); }
function mixc(a, b, t){ var p=hx(a), q=hx(b); function f(i){ return Math.round(p[i]+(q[i]-p[i])*t); } return 'rgb('+f(0)+','+f(1)+','+f(2)+')'; }
var BAYER = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];
function bay(i, j){ return (BAYER[(j&3)*4+(i&3)]+.5)/16; }

// Smooth value noise on a lattice, sampled with (x,y). Returns a function with values in 0..1.
function latticeNoise(seed, cell, w, h){
  var rr=rng(seed), gw=Math.ceil(w/cell)+3, gh=Math.ceil(h/cell)+3, g=[], i;
  for (i=0;i<gw*gh;i++) g.push(rr());
  return function(px, py){
    var fx=px/cell, fy=py/cell, ix=Math.floor(fx), iy=Math.floor(fy), tx=fx-ix, ty=fy-iy;
    tx=tx*tx*(3-2*tx); ty=ty*ty*(3-2*ty); ix=Math.max(0,Math.min(gw-2,ix)); iy=Math.max(0,Math.min(gh-2,iy));
    var a=g[iy*gw+ix], b=g[iy*gw+ix+1], c=g[(iy+1)*gw+ix], d=g[(iy+1)*gw+ix+1];
    return a*(1-tx)*(1-ty)+b*tx*(1-ty)+c*(1-tx)*ty+d*tx*ty;
  };
}

/* ---------- the mountain range along the north edge of the map ---------- */
// A single strip drawn over the top rows of the map. Ridges come from a folded noise field,
// light falls from the upper left, and ordered dithering softens the steps between shades.
var MTN_BAND = null;
var MTN_ROWS = 3;
var MTN_WARM = ['#2f1a1f','#4d2527','#6e3329','#93472f','#b8643a','#dc8c4e','#f4b36e'];
var MTN_COOL = ['#22303a','#33474f','#4b6262','#6d8280','#9db0b4','#d3dfe8','#ffffff'];
// The range is drawn once as a strip over the top rows: sky, a hazy far ridge, then nearer peaks
// lit from the upper left (left faces bright, right faces dark), with ordered dithering between shades.
function buildMountains(westEnd){
  var w=MW*16, h=MTN_ROWS*16, c=mk(w,h), x=c.getContext('2d'), i, j, k, r=rng(31);
  var n3=latticeNoise(903,7,w,h), ne=latticeNoise(904,7,w,1), nb=latticeNoise(905,18,w,h), nj=latticeNoise(906,3,w,1);
  function edgeOf(i){ return i < westEnd*16? 27+ne(i,0)*4 : 43+ne(i,0)*5; }
  // sky and the far ridge
  var sg=x.createLinearGradient(0,0,0,h); sg.addColorStop(0,'#5f97cf'); sg.addColorStop(.55,'#a9cde6'); sg.addColorStop(1,'#e9ddc2'); x.fillStyle=sg; x.fillRect(0,0,w,h);
  for (i=0;i<9;i++){ var cxp=(r()*w)|0, cyp=3+(r()*10|0), cw=10+(r()*26|0); x.fillStyle='rgba(255,255,255,.55)'; x.fillRect(cxp,cyp,cw,1); x.fillRect(cxp+3,cyp-1,cw-8,1); }
  var far=ridgeProfile(w, 27, 16, 611, .0);
  paintRidge(x, w, far, h, {lit:'#a4b8d2', mid:'#8fa4c4', shade:'#7a8fb2', rim:'#d3deec', fog:'#d9e3ec'}, -1, 617);
  // nearer peaks, as a silhouette per column plus faceted shading
  var pr=rng(78), peaks=[], px0=-8; while (px0<w+40){ var wst=px0 < westEnd*16, big=pr()<.4, sm=pr()<.35;
    peaks.push({x:px0, y:(wst?4:2)+pr()*(wst?7:10)+(sm?6:0), w:(big?38:24)+pr()*24, v:(wst?30:46)+pr()*20, h:.6+pr()*.4, s:(big?.62:.9)+pr()*.4});
    px0+=(sm?14:30)+pr()*(big?44:26); }
  var top=[]; for (i=0;i<w;i++){ var t=1e9; for (k=0;k<peaks.length;k++){ var p=peaks[k], dd=Math.abs(i-p.x); if (dd>90) continue; t=Math.min(t, p.y+Math.pow(dd,.94)*p.s); } top.push(t+(nj(i,0)-.5)*4+(ne(i*1.7,0)-.5)*5); }
  function H(px, py){ var best=0, wob=(n3(px+400,py)-.5)*8, kk;
    for (kk=0;kk<peaks.length;kk++){ var p2=peaks[kk], ax=Math.abs(px+wob-p2.x)/p2.w; if (ax>1.4) continue; var dy=Math.max(0,py-p2.y)/p2.v, d=Math.pow(Math.pow(ax,1.5)+Math.pow(dy,1.5),1/1.5), hk=p2.h*(1-d*.78); if (hk>best) best=hk; }
    return best + .06*n3(px,py); }
  var img=x.createImageData(w,h), d=img.data, ink=hx('#2a1d14');
  for (i=0;i<w;i++){
    var west = i < westEnd*16, pal = west? MTN_COOL : MTN_WARM, edge=edgeOf(i), tp=Math.max(0,Math.round(top[i]));
    for (j=tp;j<Math.floor(edge);j++){
      var hc=H(i,j), sh=(H(i+1,j+1)-H(i-1,j-1))*5.2, v=.36+sh+hc*.36+(nb(i,j)-.5)*.08;
      if (!west) v += Math.sin(j*.7+n3(i,j)*6)*.035;
      var q=Math.max(0, Math.min(pal.length-1, Math.floor(v*pal.length + (bay(i,j)-.5)*.6)));
      var col=hx(pal[q]), o=(j*w+i)*4; d[o]=col[0]; d[o+1]=col[1]; d[o+2]=col[2]; d[o+3]=255;
    }
    // bright rim where the silhouette faces the light, snow-white tips on the tallest peaks
    if (tp<Math.floor(edge) && i>0 && top[i-1]>top[i]-.2){ var o3=(tp*w+i)*4, rc=hx(west?'#ffffff':'#ffdca8'); d[o3]=rc[0]; d[o3+1]=rc[1]; d[o3+2]=rc[2]; d[o3+3]=255; }
    // ink outline along the foot, then a soft shadow on the ground in front of it
    var ey=Math.floor(edge), o2=(ey*w+i)*4; d[o2]=ink[0]; d[o2+1]=ink[1]; d[o2+2]=ink[2]; d[o2+3]=255;
    for (k=1;k<=5;k++){ var oo=((ey+k)*w+i)*4; if (ey+k<h){ d[oo]=ink[0]; d[oo+1]=ink[1]; d[oo+2]=ink[2]; d[oo+3]=Math.round(70*(1-(k-1)/5)*(bay(i,ey+k)>.25?1:.6)); } }
  }
  var layer=mk(w,h); layer.getContext('2d').putImageData(img,0,0); x.drawImage(layer,0,0);
  // the shadow strip below the foot must not paint over the sky, so clear the sky below the foot
  var keep=x.getImageData(0,0,w,h), kd=keep.data;
  for (i=0;i<w;i++){ var e2=Math.floor(edgeOf(i)); for (j=e2+1;j<h;j++){ var ko=(j*w+i)*4, so=((j*w+i)*4), a0=d[so+3]; kd[ko]=ink[0]; kd[ko+1]=ink[1]; kd[ko+2]=ink[2]; kd[ko+3]=a0; } }
  x.putImageData(keep,0,0);
  // scrub and pines on the slopes
  for (i=0;i<w;i++){
    var west2 = i < westEnd*16, ed = west2? 27 : 43;
    if (i>0 && top[i]<ed-8 && r()<(west2?.06:.03)){
      var px=i, py=Math.round(Math.max(top[i]+5, ed-3-r()*(west2?8:14)));
      if (west2){ var hgt=4+(r()*3|0); for (k=0;k<hgt;k++){ R(x,px-Math.floor(k/2),py+k,1+Math.floor(k/2)*2,1,k<2?'#3f6b49':'#1f3f2a'); } P(x,px,py,'#8fb178'); }
      else { P(x,px,py,'#5d7a33'); P(x,px+1,py,'#3e5523'); P(x,px,py+1,'#3e5523'); }
    }
  }
  MTN_BAND=c; return c;
}

/* ---------- shadows where tiles meet a wall ---------- */
var WALLS = {}, SHADOWED = {};
function initScenery(){
  [T.CLIFF,T.MTN].forEach(function(t){ WALLS[t]=1; });
  [T.SAND,T.GRASS,T.GRAVEL,T.PATH,T.MEADOW,T.PLOT,T.MOUND,T.FLOWER,T.CLIFFTOP,T.PINE].forEach(function(t){ SHADOWED[t]=1; });
}
function shadeEdges(c, x, y, t, sx, sy){
  if (!SHADOWED[t]) return;
  var up=getT(x,y-1), lf=getT(x-1,y);
  if (WALLS[up] && up!==T.MTN){ c.fillStyle='rgba(42,29,20,.34)'; c.fillRect(sx,sy,16,2); c.fillStyle='rgba(42,29,20,.2)'; c.fillRect(sx,sy+2,16,2); c.fillStyle='rgba(42,29,20,.09)'; c.fillRect(sx,sy+4,16,2); }
  if (WALLS[lf]){ c.fillStyle='rgba(42,29,20,.26)'; c.fillRect(sx,sy,2,16); c.fillStyle='rgba(42,29,20,.12)'; c.fillRect(sx+2,sy,2,16); }
}

/* ---------- painted backdrops ---------- */
// One layered ridge: pointed crests from folded noise, lit on the side that faces the sun,
// fading into the haze at its foot.
function ridgeProfile(w, base, amp, seed, mesa){
  var rr=rng(seed), oct=[[w/3.2,1],[w/7,.55],[w/15,.28],[w/33,.13]], tabs=[], ys=[], i, o;
  oct.forEach(function(q){ var a=[]; for (var n=0;n<Math.ceil(w/q[0])+3;n++) a.push(rr()); tabs.push(a); });
  for (i=0;i<w;i++){ var v=0, tot=0;
    for (o=0;o<oct.length;o++){ var f=i/oct[o][0], i0=Math.floor(f), t=f-i0, s=t*t*(3-2*t), nv=tabs[o][i0]*(1-s)+tabs[o][i0+1]*s; v+=(o<2? 1-Math.abs(2*nv-1) : nv)*oct[o][1]; tot+=oct[o][1]; }
    v/=tot; if (mesa) v=Math.min(v,mesa);
    ys.push(base-v*amp);
  }
  return ys;
}
function paintRidge(c, w, ys, bottom, pal, light, seed){
  var rr=rng(seed), i, j;
  for (i=0;i<w;i++){
    var y0=Math.round(ys[i]), sl=(ys[Math.min(w-1,i+1)]-ys[Math.max(0,i-1)])*light, kind = sl>.25? 2 : (sl<-.25? 0 : 1);
    var base = kind===2? pal.lit : (kind===0? pal.shade : pal.mid);
    for (j=y0;j<bottom;j++){
      var depth=(j-y0)/Math.max(1,bottom-y0), fog=Math.pow(depth,1.5)*.95;
      c.fillStyle = fog>bay(i,j)*.9+.05? pal.fog : base; c.fillRect(i,j,1,1);
    }
    if (kind===2){ c.fillStyle=pal.rim; c.fillRect(i,y0,1,1); }
  }
  // ravines running down the slopes, and a few strata lines
  for (i=0;i<w/12;i++){ var rx=(rr()*w)|0, ry=Math.round(ys[rx])+2, len=5+(rr()*14|0); c.fillStyle=pal.shade;
    for (j=0;j<len;j++){ var qx=rx+Math.round(j*.35), qy=ry+j; if (qy<bottom && qx<w) c.fillRect(qx,qy,1,1); } }
  for (i=0;i<w/14;i++){ var sx=(rr()*w)|0, sy=Math.round(ys[sx])+4+(rr()*10|0), sw=3+(rr()*6|0); if (sy<bottom-4){ c.fillStyle=pal.shade; c.fillRect(sx,sy,sw,1); c.fillStyle=pal.rim; c.fillRect(sx,sy-1,Math.max(1,sw-2),1); } }
}

// A 7-step colour ramp, dark to light, through a middle colour.
function ramp(dark, mid, light){ var out=[], n; for (n=0;n<7;n++){ var t=n/6; out.push(t<.5? mixc(dark,mid,t*2) : mixc(mid,light,(t-.5)*2)); } return out.map(function(c){ var m=c.match(/\d+/g); return '#'+m.map(function(v){ return ('0'+(+v).toString(16)).slice(-2); }).join(''); }); }
// One row of faceted peaks for the backdrops. Light comes from the side given by lx (+1 left, -1 right).
function paintPeaks(x, w, o){
  var pr=rng(o.seed), peaks=[], px0=-20, i, j, k, n3=latticeNoise(o.seed+5,6,w,o.foot+20), nb=latticeNoise(o.seed+6,16,w,o.foot+20), nj=latticeNoise(o.seed+7,3,w,1), pal=o.pal;
  while (px0<w+40){ var big=pr()<.4; peaks.push({x:px0, y:o.apex[0]+pr()*(o.apex[1]-o.apex[0]), w:(big?o.w[1]:o.w[0])*(.8+pr()*.5), v:o.v*(.8+pr()*.5), h:.6+pr()*.4, s:(big?.6:.85)+pr()*.35}); px0+=o.gap[0]+pr()*(o.gap[1]-o.gap[0])*(big?1.4:1); }
  var top=[]; for (i=0;i<w;i++){ var t=1e9; for (k=0;k<peaks.length;k++){ var p=peaks[k], dd=Math.abs(i-p.x); if (dd>110) continue; t=Math.min(t, p.y+Math.pow(dd,.94)*p.s); } top.push(t+(nj(i,0)-.5)*3); }
  function H(px, py){ var best=0, wob=(n3(px+300,py)-.5)*8, kk;
    for (kk=0;kk<peaks.length;kk++){ var q=peaks[kk], ax=Math.abs(px+wob-q.x)/q.w; if (ax>1.4) continue; var dy=Math.max(0,py-q.y)/q.v, d=Math.pow(Math.pow(ax,1.5)+Math.pow(dy,1.5),1/1.5), hk=q.h*(1-d*.78); if (hk>best) best=hk; }
    return best + .06*n3(px,py); }
  var fogc=hx(o.fog);
  for (i=0;i<w;i++){
    var tp=Math.max(0,Math.round(top[i]));
    for (j=tp;j<o.foot;j++){
      var sh=(H(i+o.lx,j+1)-H(i-o.lx,j-1))*5.2, v=.36+sh+H(i,j)*.36+(nb(i,j)-.5)*.08;
      var q2=Math.max(0, Math.min(pal.length-1, Math.floor(v*pal.length + (bay(i,j)-.5)*.6)));
      var col=pal[q2], depth=(j-tp)/Math.max(1,o.foot-tp), fogT=Math.floor((Math.pow(depth,1.4)*o.fogAmt)*4 + bay(i,j)*.95)/4;
      x.fillStyle = fogT>0? mixc(col, o.fog, Math.min(.85,fogT)) : col; x.fillRect(i,j,1,1);
    }
    if (top[Math.max(0,Math.min(w-1,i-o.lx))]>top[i]){ x.fillStyle=o.rim; x.fillRect(i,tp,1,1); }
  }
}
function pixelSun(c, sx, sy, r, core, halo){
  for (var k=4;k>=1;k--){ c.fillStyle=halo.replace('A', (.07*k).toFixed(2)); c.beginPath(); c.arc(sx,sy,r+k*5,0,7); c.fill(); }
  c.fillStyle=core; c.beginPath(); c.arc(sx,sy,r,0,7); c.fill();
}
// o: {w,h,horizon,seed,sky:[[stop,color]],sun:[x,y,r]|null,moon:bool,layers:[{base,amp,seed,pal,mesa}],ground:[top,bottom],stars}
function paintLandscape(o){
  var c=mk(o.w,o.h), x=c.getContext('2d'), r=rng(o.seed), i, j;
  var g=x.createLinearGradient(0,0,0,o.horizon); o.sky.forEach(function(s){ g.addColorStop(s[0],s[1]); }); x.fillStyle=g; x.fillRect(0,0,o.w,o.horizon+1);
  for (i=0;i<o.stars;i++){ var sx=(r()*o.w)|0, sy=(r()*o.horizon*.5)|0; x.fillStyle='rgba(255,255,255,'+(.3+r()*.7).toFixed(2)+')'; x.fillRect(sx,sy,1,1); if (r()<.1){ x.fillRect(sx+1,sy,1,1); x.fillRect(sx,sy+1,1,1); } }
  if (o.moon) drawMoon(x, o.moon[0], o.moon[1], o.moon[2], o.moon[3], 1);
  if (o.sun) pixelSun(x, o.sun[0], o.sun[1], o.sun[2], o.sunCore, o.sunHalo);
  // thin clouds lit from below
  for (i=0;i<6;i++){ var cxp=(r()*o.w)|0, cyp=8+(r()*(o.horizon*.5))|0, cw=14+(r()*34|0); x.fillStyle=o.cloudLit; x.fillRect(cxp,cyp,cw,1); x.fillStyle=o.cloudDark; x.fillRect(cxp+3,cyp+1,cw-8,1); }
  o.layers.forEach(function(L){ L.lx=o.lx; L.foot=o.horizon+1; paintPeaks(x, o.w, L); });
  // ground: sand with dune swells, wisps, pebbles and a low line of scrub at the horizon
  var gg=x.createLinearGradient(0,o.horizon,0,o.h); gg.addColorStop(0,o.ground[0]); gg.addColorStop(1,o.ground[1]); x.fillStyle=gg; x.fillRect(0,o.horizon,o.w,o.h-o.horizon);
  for (j=0;j<3;j++){ var dy=o.horizon+10+j*((o.h-o.horizon-14)/3)|0, amp2=2+j*.9, ph=r()*6;
    for (i=0;i<o.w;i++){ var yy=Math.round(dy+Math.sin(i/(18+j*6)+ph)*amp2); x.fillStyle=o.duneLit; x.fillRect(i,yy,1,1); x.fillStyle=o.duneDark; x.fillRect(i,yy+1,1,1); } }
  for (i=0;i<o.w*.9;i++){ var wx=(r()*o.w)|0, wy=o.horizon+3+(r()*(o.h-o.horizon-3)|0); x.fillStyle= r()<.5? o.duneDark : o.duneLit; x.fillRect(wx,wy,1+(r()*3|0),1); }
  for (i=0;i<o.w;i+=1){ if (r()<.22){ var bh=1+(r()*3|0), bw=1+(r()*3|0); x.fillStyle=o.scrub[0]; x.fillRect(i,o.horizon-bh+1,bw,bh); x.fillStyle=o.scrub[1]; x.fillRect(i,o.horizon-bh+1,bw,1); } }
  return c;
}

/* ---------- the moon ---------- */
// p: 0 new, .5 full. In the first half of the cycle the lit side is on the right.
function drawMoon(c, mx, my, r, p, glow){
  if (glow) for (var k=5;k>=1;k--){ c.fillStyle='rgba(222,232,255,'+(.035*k*glow).toFixed(3)+')'; c.beginPath(); c.arc(mx,my,r+k*r*.55,0,7); c.fill(); }
  for (var j=-r;j<=r;j++) for (var i=-r;i<=r;i++){ if (i*i+j*j>r*r+r*.6) continue;
    var w=Math.sqrt(Math.max(0,r*r-j*j)), t=Math.cos(p*2*Math.PI)*w, lit = p<=.5 ? i>=t-.3 : i<=-t+.3;
    var seas=(Math.pow((i+r*.28)/(r*.42),2)+Math.pow((j+r*.2)/(r*.5),2)<1)||(Math.pow((i-r*.34)/(r*.3),2)+Math.pow((j-r*.3)/(r*.28),2)<1);
    c.fillStyle = lit? (seas? '#d9d2b4' : ((i*i+j*j>r*r*.72)? '#efe8cc' : '#fbf6e0')) : '#3a4468'; c.fillRect(mx+i,my+j,1,1); }
}
/* ---------- the two painted backdrops ---------- */
var BD_ENC = null, BD_TITLE = null;
function nightLayers(seed, up){
  return [
    {seed:seed+1, apex:[30+up,40+up], v:50, w:[34,60], gap:[34,62], pal:ramp('#2a335e','#4a5a8e','#98a9d6'), fog:'#6f7fb0', fogAmt:.9, rim:'#c6d4f4', lx:1},
    {seed:seed+2, apex:[40+up,52+up], v:46, w:[26,50], gap:[26,54], pal:ramp('#1d2244','#4a4470','#a98fb4'), fog:'#5b5f92', fogAmt:.55, rim:'#e0cfe6', lx:1},
    {seed:seed+3, apex:[56+up,62+up], v:34, w:[20,34], gap:[22,40], pal:ramp('#15162c','#473650','#b07f7c'), fog:'#4f4a6e', fogAmt:.3, rim:'#e8b9a0', lx:1}
  ];
}
function moonNight(seed, moon, horizon){
  return { w:240, h:160, horizon:horizon, seed:seed, lx:1,
    sky:[[0,'#0c1130'],[.35,'#1b2554'],[.7,'#3b4a83'],[1,'#7f86b4']], moon:moon,
    cloudLit:'rgba(200,212,250,.35)', cloudDark:'rgba(20,26,60,.4)', stars:46,
    layers:nightLayers(seed, horizon-70),
    ground:['#8f86a0','#5f5a7c'], duneLit:'rgba(214,220,250,.25)', duneDark:'rgba(28,28,64,.26)', scrub:['#2c3348','#56627c'] };
}
function encBackdrop(){ return BD_ENC || (BD_ENC = paintLandscape(moonNight(9, [196,20,9,.44], 70))); }
function titleBackdrop(){ return BD_TITLE || (BD_TITLE = paintLandscape(moonNight(41, [66,66,12,.5], 112))); }

/* ---------- the ground, baked once ---------- */
var GROUND_CV = null, GC = {SAND:0,PATH:1,DRYGRASS:2,ALPINE:3,GRAVEL:4,FLOOD:5,CREEK:6,SOIL:7,HARD:8,ROCKFACE:9,ROCKTOP:10};
var GPAL = [
  ['#cfa163','#dbb176','#e6c389','#eed09b','#f4ddb0'],
  ['#b07c49','#c08b55','#cd9a64','#d8a972','#e2b883'],
  ['#8a8446','#a09752','#b4a75f','#c5b770','#d6c885'],
  ['#4f6a3d','#5f7a47','#708a53','#829a62','#97ab76'],
  ['#a38e72','#b5a084','#c7b395','#d6c5a7','#e4d5bb'],
  ['#5f4b38','#715a43','#84694e','#97795b','#ab8d6d'],
  ['#2c6383','#3b7a9e','#4f92b6','#69aacb','#93c8de'],
  ['#c39a60','#cfa76d','#dab57c','#e3c28c','#ebce9c'] ].map(function(p){ return p.map(hx); });
var SNOW = ['#a9bcd8','#cfdcec','#e8f0f8','#ffffff'].map(hx);
function groundClass(x,y){
  var t=getT(x,y);
  if (t===T.PATH) return GC.PATH; if (t===T.BRIDGE||t===T.CREEK) return GC.CREEK; if (t===T.WATER) return GC.FLOOD; if (t===T.GRAVEL) return GC.GRAVEL;
  if (t===T.MEADOW||t===T.PINE||t===T.SYC||t===T.FLOWER) return y<18? GC.ALPINE : GC.DRYGRASS;
  if (t===T.PLOT) return GC.SOIL;
  if (t===T.CLIFF) return GC.ROCKFACE; if (t===T.CLIFFTOP) return GC.ROCKTOP;
  if (t===T.MTN||t===T.WALL||t===T.WINDOW||t===T.DOOR||t===T.ROOF||t===T.ROOF2) return GC.HARD;
  return y<18&&x<39? GC.ALPINE : GC.SAND;
}
// Paints columns x0..x1 (tiles) of the map. The flood uses this to repaint only the wash.
function bakeGround(x0, x1){
  var Wp=MW*16, Hp=MH*16, first=!GROUND_CV; if (first){ GROUND_CV=mk(Wp,Hp); x0=0; x1=MW-1; }
  if (x0==null){ x0=0; x1=MW-1; } x0=Math.max(0,x0); x1=Math.min(MW-1,x1);
  var X0=x0*16, w=(x1-x0+1)*16, g=GROUND_CV.getContext('2d'), img=g.createImageData(w,Hp), d=img.data, cls=new Uint8Array(w*Hp), i, j, x, y;
  var tc=[]; for (y=0;y<MH;y++) for (x=0;x<MW;x++) tc.push(groundClass(x,y));
  var jx=latticeNoise(51,6,Wp,Hp), jy=latticeNoise(52,6,Wp,Hp), n1=latticeNoise(53,46,Wp,Hp), n2=latticeNoise(54,9,Wp,Hp), n3=latticeNoise(55,3,Wp,Hp), ns=latticeNoise(56,26,Wp,Hp), nf=latticeNoise(57,5,Wp,Hp), jb=latticeNoise(58,15,Wp,Hp), jc=latticeNoise(59,15,Wp,Hp), RP=MTN_WARM.map(hx);
  // rhyolite walls: upright columns lit from the left, broken by a few level ledges; flat, dusty rock on top
  function rockPixel(k,qx,j){
    var ty=j>>4, tx=qx>>4, b=bay(qx,j), v, a, dpt, below;
    if (k===GC.ROCKTOP){ v=.74+(n2(qx,j)-.5)*.3+(n3(qx,j)-.5)*.2; below=ty<MH-1?tc[(ty+1)*MW+tx]:k; if (below!==GC.ROCKTOP && (j&15)>12) v=.95; return RP[Math.max(0,Math.min(6,Math.floor(v*7+(b-.5)*.8)))]; }
    a=nf(qx*1.15,3+j*.045); v=.5+(a-nf(qx*1.15+2.2,3+j*.045))*1.5+(a-.5)*.55+(n3(qx,j*.5)-.5)*.16;
    var ledge=(j+Math.round((n2(qx,j)-.5)*7)+(n1(qx,j)*30|0))%27; if (ledge===0) v-=.34; else if (ledge===1) v+=.22;
    if (ty>0 && tc[(ty-1)*MW+tx]!==GC.ROCKFACE){ dpt=j&15; if (dpt<2) return RP[6]; if (dpt<5) v-=.16; }
    if (ty<MH-1 && tc[(ty+1)*MW+tx]!==GC.ROCKFACE){ dpt=15-(j&15); if (dpt===0) return hx('#2a1d14'); if (dpt<6) v-=.05*(6-dpt); }
    return RP[Math.max(0,Math.min(5,Math.floor(v*7+(b-.5)*.8)))];
  }
  for (j=0;j<Hp;j++) for (i=0;i<w;i++){
    var px=X0+i, own=tc[(j>>4)*MW+(px>>4)], c=own;
    if (own<GC.SOIL){
      var sx=Math.max(0,Math.min(Wp-1,Math.round(px+(jb(px,j)-.5)*11+(jx(px,j)-.5)*4))), sy=Math.max(0,Math.min(Hp-1,Math.round(j+(jc(px,j)-.5)*11+(jy(px,j)-.5)*4))), o=tc[(sy>>4)*MW+(sx>>4)];
      if (o<GC.SOIL) c=o; }
    cls[j*w+i]=c;
  }
  for (j=0;j<Hp;j++) for (i=0;i<w;i++){
    var k=cls[j*w+i], qx=X0+i, b=bay(qx,j), col, v; if (k===GC.HARD) k=GC.SAND;
    if (k>=GC.ROCKFACE){ col=rockPixel(k,qx,j); var p0=(j*w+i)*4; d[p0]=col[0]; d[p0+1]=col[1]; d[p0+2]=col[2]; d[p0+3]=255; continue; }
    if (k===GC.FLOOD||k===GC.CREEK) v=.46+(nf(qx*1.7+40*Math.sin(j/60),j*.32)-.5)*1.1; // water: long streaks along the flow
    else v=.5+(n1(qx,j)-.5)*.75+(n2(qx,j)-.5)*.34+(n3(qx,j)-.5)*.22;
    var up=j>0?cls[(j-1)*w+i]:k, up2=j>1?cls[(j-2)*w+i]:k, dn=j<Hp-1?cls[(j+1)*w+i]:k, lf=i>0?cls[j*w+i-1]:k, rt=i<w-1?cls[j*w+i+1]:k;
    var wet=k===GC.FLOOD||k===GC.CREEK, pal=GPAL[k];
    if (wet){ if (up!==k && up!==GC.HARD) v=-.2; else if (up2!==k) v-=.3; else if (lf!==k) v-=.25; else if (dn!==k||rt!==k) v=1.1; }
    else if (k===GC.PATH||k===GC.GRAVEL){ if (up!==k) v-=.42; else if (dn!==k) v+=.32; else if (lf!==k||rt!==k) v-=.16; }
    else if (up===GC.PATH||up===GC.GRAVEL) v+=.18;
    col=pal[Math.max(0,Math.min(4,Math.floor(v*5+(b-.5)*.95)))];
    if (k===GC.ALPINE){ var s=ns(qx,j)+(n3(qx,j)-.5)*.16; if (s>.6){ col = s<.625? SNOW[0] : SNOW[Math.min(3,1+Math.floor((s-.62)*9+b*.9))]; } }
    var p=(j*w+i)*4; d[p]=col[0]; d[p+1]=col[1]; d[p+2]=col[2]; d[p+3]=255;
  }
  g.putImageData(img,X0,0);
  // small things that lie on the ground, then hard surfaces
  g.save(); g.beginPath(); g.rect(X0,0,w,Hp); g.clip(); g.translate(0,0);
  for (y=0;y<MH;y++) for (x=x0-1;x<=x1+1;x++) if (inb(x,y)) groundDetail(g,x,y);
  for (y=0;y<MH;y++) for (x=x0-1;x<=x1+1;x++) if (inb(x,y)) hardTile(g,x,y);
  if (MTN_BAND) g.drawImage(MTN_BAND,0,0);
  BUILDINGS.forEach(function(q){ paintBuilding(g,q); });
  g.restore(); return GROUND_CV;
}
function tuft(g, x, y, r, a, b, c){ var n=3+(r()*3|0); for (var i=0;i<n;i++){ var h=3+(r()*4|0), dx=i-(n>>1); for (var k=0;k<h;k++) P(g, x+dx*(1)+Math.round(dx*k*.22), y-k, k>h-2? c : (i%2?a:b)); } P(g,x-1,y+1,'rgba(90,60,30,.35)'); P(g,x,y+1,'rgba(90,60,30,.35)'); P(g,x+1,y+1,'rgba(90,60,30,.35)'); }
function groundDetail(g,x,y){
  var t=getT(x,y), r=rng(x*733+y*1931+17), X=x*16, Y=y*16, i, k, a, b;
  if (t===T.GRASS){ for (i=0;i<5;i++) tuft(g, X+2+(r()*12|0), Y+6+(r()*9|0), r, '#b7953f','#97782f','#ead593'); }
  else if (t===T.SAND||t===T.PLOT||t===T.PATH){
    if (t!==T.PLOT && r()<.22){ a=X+3+(r()*10|0); b=Y+3+(r()*10|0); R(g,a,b,2,1,'#a98255'); P(g,a,b-1,'#e9d3ab'); P(g,a+2,b+1,'rgba(90,60,30,.3)'); }
    if (t===T.SAND && r()<.1) tuft(g, X+3+(r()*10|0), Y+8+(r()*6|0), r, '#b7953f','#97782f','#ead593');
    if (t===T.SAND && r()<.05){ for (k=0;k<3;k++){ a=X+2+k*5; b=Y+4+k*3; R(g,a,b,1,2,'rgba(122,82,44,.5)'); R(g,a+2,b,1,2,'rgba(122,82,44,.5)'); } } // paired hind prints: something hopped here
  }
  else if (t===T.MEADOW||t===T.FLOWER){ if (y<18){ if (r()<.5) tuft(g, X+3+(r()*10|0), Y+8+(r()*7|0), r, '#6c8a3f','#4f6a3d','#a9bb7d'); if (t===T.FLOWER){ for (i=0;i<3;i++) tuft(g, X+2+(r()*12|0), Y+6+(r()*9|0), r, '#a88b4a','#7f6a38','#d8c48b'); } }
    else if (r()<.75) for (i=0;i<2;i++) tuft(g, X+2+(r()*12|0), Y+7+(r()*8|0), r, '#a88f3e','#86743a','#e2cd86');
    if (y>=18 && r()<.3){ for (i=0;i<3;i++) R(g,X+(r()*14|0),Y+(r()*14|0),2,1,['#c9862e','#a8602a','#dba94a'][i]); } } // sycamore leaves on the ground
  else if (t===T.GRAVEL){ for (i=0;i<4;i++){ a=X+(r()*13|0); b=Y+2+(r()*12|0); var s=1+(r()*3|0); R(g,a,b,s+1,s>1?2:1,'#8f7a60'); R(g,a,b-1,s+1,1,'#e9dcc4'); } }
  else if (t===T.MOUND){ oval(g,X+8,Y+11,8,5,'#b88d55'); oval(g,X+7,Y+9,7,4,'#d3ab70'); oval(g,X+6,Y+8,4,2,'#e4c48f'); [[4,10],[11,9],[8,13]].forEach(function(q){ oval(g,X+q[0],Y+q[1],1,1,'#4a3422'); P(g,X+q[0]-1,Y+q[1]-1,'#f0d6a6'); }); for (i=0;i<5;i++) P(g,X+2+(r()*12|0),Y+7+(r()*7|0),'#8f6b3f'); }
  if (t===T.PLOT && getT(x-1,y)!==T.PLOT && getT(x,y-1)!==T.PLOT){ // 49 numbered stakes: 7 by 7, as in the field
    for (a=0;a<7;a++) for (b=0;b<7;b++){ var sx=X+2+a*4+(a>3?1:0), sy=Y+2+b*4+(b>3?1:0); P(g,sx,sy+1,'rgba(90,60,30,.45)'); P(g,sx,sy,'#fbf6ea'); P(g,sx,sy-1,'#d3542c'); } }
  // a soft shadow under everything that stands
  var sh={}; sh[T.BUSH]=[8,14,7,2]; sh[T.MESQ]=[9,15,8,2]; sh[T.CHOLLA]=[9,15,6,1]; sh[T.OCO]=[10,15,6,1]; sh[T.YUCCA]=[9,15,6,2]; sh[T.ROCK]=[9,14,7,2]; sh[T.PINE]=[9,15,8,3]; sh[T.SYC]=[9,15,8,2]; sh[T.BOARD]=[9,15,7,1];
  if (sh[t]) oval(g,X+sh[t][0],Y+sh[t][1],sh[t][2],sh[t][3],'rgba(70,44,24,.26)');
}
function hardTile(g,x,y){
  var t=getT(x,y), X=x*16, Y=y*16, v=VAR[y*MW+x];
  if (t===T.CLIFF||t===T.CLIFFTOP) return;
  if (t===T.BRIDGE) g.drawImage(ATLAS,t*16,v*16,16,16,X,Y,16,16);
  else shadeEdges(g,x,y,t,X,Y);
}
// Adobe and board houses with overhanging roofs. q: {x,y,w,h,door,roof}
function paintBuilding(g,q){
  var X=q.x*16, Y=q.y*16, w=q.w*16, h=q.h*16, blue=q.roof===T.ROOF2, wl=blue?'#e6dcc6':'#e3c39a', wd=shade(wl,-.18), wx=shade(wl,.25), rf=blue?'#6a7d88':'#a8522f', rd=shade(rf,-.25), rl=shade(rf,.22), i, j, wy=Y+h-19;
  R(g,X+2,Y+h,w-1,3,'rgba(60,38,20,.3)'); R(g,X+w,Y+10,3,h-8,'rgba(60,38,20,.22)');
  R(g,X,wy,w,19,wl); R(g,X,wy+17,w,2,wd); for (i=0;i<w;i+=2) if ((i*7+q.x)%5===0) R(g,X+i,wy+5+(i*3)%10,3,1,wd);
  R(g,X,wy,1,19,PAL.ink); R(g,X+w-1,wy,1,19,PAL.ink); R(g,X,Y+h-1,w,1,PAL.ink);
  // roof: rows of tiles, a ridge, a shadow under the eave
  var ry=Y+2, rh=h-20; R(g,X-2,ry,w+4,rh,rf);
  for (j=0;j<rh;j+=4){ R(g,X-2,ry+j+3,w+4,1,rd); for (i=((j/4)%2)*4;i<w+4;i+=8) R(g,X-2+i,ry+j,1,3,rd); for (i=((j/4)%2)*4+2;i<w+4;i+=8) R(g,X-2+i,ry+j,3,1,rl); }
  R(g,X-2,ry,w+4,2,rl); R(g,X-3,ry-1,w+6,1,PAL.ink); R(g,X-3,ry,1,rh+1,PAL.ink); R(g,X+w+2,ry,1,rh+1,PAL.ink); R(g,X-3,ry+rh,w+6,1,PAL.ink); R(g,X,ry+rh+1,w,2,'rgba(60,38,20,.42)');
  // chimney
  var cx=X+w-14; R(g,cx-1,Y-5,9,10,PAL.ink); R(g,cx,Y-4,7,8,'#b98a6a'); R(g,cx,Y-4,7,2,'#d9b090'); R(g,cx+5,Y-2,2,6,'#8f6448');
  // door and windows
  for (i=0;i<q.w;i++){ var a=X+i*16; if (q.x+i===q.door){ R(g,a+2,wy+2,12,17,PAL.ink); R(g,a+3,wy+3,10,16,'#8a5a34'); R(g,a+3,wy+3,10,1,'#b98150'); R(g,a+7,wy+4,1,15,'#6b4426'); P(g,a+11,wy+11,'#f2c14a'); R(g,a+1,Y+h-1,14,2,'#c9b08a'); }
    else if (i%2){ R(g,a+2,wy+4,12,10,PAL.ink); R(g,a+3,wy+5,10,8,'#7fb4d0'); R(g,a+3,wy+5,10,2,'#5a8dab'); R(g,a+7,wy+5,2,8,'#f3e6cc'); R(g,a+3,wy+8,10,1,'#f3e6cc'); P(g,a+4,wy+7,'#eaf6fb'); P(g,a+10,wy+7,'#eaf6fb'); R(g,a+1,wy+14,14,1,shade(wl,.4)); } }
}
