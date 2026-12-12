// Scenery: the mountain range along the north, soft shadows at the foot of cliffs,
// and the two painted backdrops (title screen and the trap encounter).
// Everything is drawn in code, once, and cached. No image files.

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
var MTN_COOL = ['#1c2a2a','#2b3f36','#3e5642','#56714a','#778c58','#a0aa6e','#c8c98e'];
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
    if (tp<Math.floor(edge) && i>0 && top[i-1]>top[i]-.2){ var o3=(tp*w+i)*4, rc=hx(west?'#dfe8c0':'#ffdca8'); d[o3]=rc[0]; d[o3+1]=rc[1]; d[o3+2]=rc[2]; d[o3+3]=255; }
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
  [T.CLIFF,T.CLIFF_RIM,T.CLIFF_BASE,T.MTN].forEach(function(t){ WALLS[t]=1; });
  [T.SAND,T.GRASS,T.GRAVEL,T.PATH,T.MEADOW,T.PLOT,T.MOUND,T.FLOWER,T.CLIFFTOP,T.PINE].forEach(function(t){ SHADOWED[t]=1; });
}
// Picks the face, the base or the top lip of a cliff from its neighbours.
function surfaceTile(t, x, y){
  if (t!==T.CLIFF) return t;
  var up=getT(x,y-1), dn=getT(x,y+1);
  if (dn!==T.CLIFF && dn!==T.CLIFF_BASE && dn!==T.MTN) return T.CLIFF_BASE;
  if (!WALLS[up] && up!==T.CLIFFTOP) return T.CLIFF_RIM;
  return T.CLIFF;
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
var BD_ENC = null, BD_TITLE = null;
function duskLayers(seed, up){
  return [
    {seed:seed+1, apex:[30+up,40+up], v:50, w:[34,60], gap:[34,62], pal:ramp('#5b4a7e','#8d6c9f','#e0adb8'), fog:'#e08e6c', fogAmt:.9, rim:'#f0c0c0', lx:-1},
    {seed:seed+2, apex:[40+up,52+up], v:46, w:[26,50], gap:[26,54], pal:ramp('#47233f','#96484f','#f6a878'), fog:'#d8824f', fogAmt:.55, rim:'#ffd2a0', lx:-1},
    {seed:seed+3, apex:[56+up,62+up], v:34, w:[20,34], gap:[22,40], pal:ramp('#2c181b','#7e3b29','#e89150'), fog:'#b9653a', fogAmt:.3, rim:'#ffbe78', lx:-1}
  ];
}
function dusk(seed, sun, horizon){
  return {
    w:240, h:160, horizon:horizon, seed:seed, lx:-1,
    sky:[[0,'#141a40'],[.3,'#3c3067'],[.6,'#8a4b6e'],[.85,'#d27148'],[1,'#f2a15a']],
    sun:sun, sunCore:'#fbe4a0', sunHalo:'rgba(250,200,120,A)', cloudLit:'rgba(255,170,120,.5)', cloudDark:'rgba(70,40,90,.45)', stars:34,
    layers:duskLayers(seed, horizon-70),
    ground:['#d6a468','#b98a52'], duneLit:'rgba(246,214,150,.32)', duneDark:'rgba(134,86,44,.22)', scrub:['#5a5a2e','#7d8c46']
  };
}
function encBackdrop(){ return BD_ENC || (BD_ENC = paintLandscape(dusk(9, [188,50,8], 70))); }
function titleBackdrop(){
  if (BD_TITLE) return BD_TITLE;
  var o=dusk(41, [150,92,10], 96); o.stars=26; o.sky=[[0,'#141a40'],[.28,'#3a3068'],[.55,'#9c4d6a'],[.8,'#e07a48'],[1,'#f6b56a']];
  return BD_TITLE = paintLandscape(o);
}
