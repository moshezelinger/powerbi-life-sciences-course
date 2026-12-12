// Effects: particles in the world, night light around the fire, screen shake,
// chapter title cards, and confetti over a solved puzzle. Everything is cheap and skipped with reduced motion.
var PARTS = [], FX_CALM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
function puff(wx, wy, kind, n){
  if (FX_CALM) return;
  for (var i=0;i<(n||4);i++){
    var p={x:wx, y:wy, k:kind, t:0, life:.5+Math.random()*.4, vx:(Math.random()-.5)*20, vy:-6-Math.random()*10, s:1+(Math.random()*2|0)};
    if (kind==='spark'){ p.vx=(Math.random()-.5)*60; p.vy=-20-Math.random()*40; p.life=.7; }
    if (kind==='splash'){ p.vx=(Math.random()-.5)*30; p.vy=-15-Math.random()*15; p.life=.35; p.s=1; }
    PARTS.push(p);
  }
}
var FLIES = [];
function fxDraw(dt, ox, oy){
  // fireflies around the camera at night
  if (night>.3 && !FX_CALM){ while (FLIES.length<10) FLIES.push({x:ox+Math.random()*W/cam.z, y:oy+Math.random()*H/cam.z, ph:Math.random()*6, sp:.6+Math.random()});
    FLIES.forEach(function(f){ f.ph+=dt*f.sp; f.x+=Math.cos(f.ph*1.3)*dt*8; f.y+=Math.sin(f.ph)*dt*6; if (f.x<ox-10||f.x>ox+W/cam.z+10||f.y<oy-10||f.y>oy+H/cam.z+10){ f.x=ox+Math.random()*W/cam.z; f.y=oy+Math.random()*H/cam.z; }
      var a=(Math.sin(f.ph*3)+1)/2; cx.fillStyle='rgba(255,240,150,'+(.25+a*.65)+')'; cx.fillRect(Math.round(f.x-ox), Math.round(f.y-oy), 1, 1); if (a>.7){ cx.fillStyle='rgba(255,240,150,.25)'; cx.fillRect(Math.round(f.x-ox)-1, Math.round(f.y-oy)-1, 3, 3); } });
  } else FLIES.length=0;
  PARTS = PARTS.filter(function(p){ p.t+=dt; if (p.t>p.life) return false; p.x+=p.vx*dt; p.y+=p.vy*dt; p.vy+= (p.k==='dust'? 10 : 120)*dt;
    var a=1-p.t/p.life, col = p.k==='dust'? 'rgba(201,157,98,'+(a*.8)+')' : (p.k==='spark'? 'rgba(255,226,110,'+a+')' : 'rgba(190,215,240,'+a+')');
    cx.fillStyle=col; cx.fillRect(Math.round(p.x-ox), Math.round(p.y-oy), p.s, p.s); return true; });
}
// Night: a dark layer with holes of light around the fire, the lantern of the player and the station windows.
var LIGHT=null;
function fxNight(ox, oy, z){
  if (night<=0) return;
  if (!LIGHT){ LIGHT=document.createElement('canvas'); LIGHT.width=W; LIGHT.height=H; }
  var l=LIGHT.getContext('2d'); l.globalCompositeOperation='source-over'; l.clearRect(0,0,W,H);
  l.fillStyle='rgba(16,18,52,'+(night*.72)+')'; l.fillRect(0,0,W,H);
  l.globalCompositeOperation='destination-out';
  var flick = 1 + Math.sin(clock*9)*.04 + Math.sin(clock*23)*.03;
  function hole(wx, wy, r, k){ var sx=(wx-ox)*z, sy=(wy-oy)*z, g=l.createRadialGradient(sx,sy,0,sx,sy,r*z); g.addColorStop(0,'rgba(0,0,0,'+k+')'); g.addColorStop(1,'rgba(0,0,0,0)'); l.fillStyle=g; l.fillRect(sx-r*z, sy-r*z, r*2*z, r*2*z); }
  hole(60*16+8, 50*16+8, 46*flick, .95);
  hole(player.x+8, player.y+8, 30, .7);
  [[56,44],[60,44],[58,31],[34,28]].forEach(function(w){ hole(w[0]*16+8, w[1]*16+8, 18, .5); });
  cx.drawImage(LIGHT,0,0);
  // warm glow of the fire
  var fx=(60*16+8-ox)*z, fy=(50*16+8-oy)*z, g=cx.createRadialGradient(fx,fy,0,fx,fy,40*z*flick);
  g.addColorStop(0,'rgba(255,150,60,'+(.28*night)+')'); g.addColorStop(1,'rgba(255,150,60,0)');
  cx.globalCompositeOperation='lighter'; cx.fillStyle=g; cx.fillRect(fx-40*z, fy-40*z, 80*z, 80*z); cx.globalCompositeOperation='source-over';
}
function fxShake(t){ if (!FX_CALM) G.shake=Math.max(G.shake||0, t); }

/* ---------- DOM effects ---------- */
function fxConfetti(){
  sfx('win'); if (FX_CALM) return; var host=$('pzSheet'); if (!host) return;
  var box=document.createElement('div'); box.className='confetti'; var cols=['#c4572c','#1f7f78','#f2c14a','#257de0','#e24d8b','#6a4ce2'];
  for (var i=0;i<46;i++){ var s=document.createElement('i'); s.style.left=(Math.random()*100)+'%'; s.style.background=cols[i%cols.length]; s.style.animationDelay=(Math.random()*.35)+'s'; s.style.setProperty('--dx', ((Math.random()-.5)*160)+'px'); s.style.setProperty('--r', (Math.random()*720-360)+'deg'); box.appendChild(s); }
  host.appendChild(box); setTimeout(function(){ box.remove(); }, 2200);
}
function fxSparkPanel(){ var s=$('pzSheet'); if (!s || FX_CALM) return; s.classList.remove('glow'); void s.offsetWidth; s.classList.add('glow'); }
// A title card when a chapter begins.
function chapterCard(n){
  var t=CHAPTERS[n]; if (!t) return; var parts=t.split(': '), c=$('chapCard');
  c.innerHTML='<span>'+esc(parts.length>1? parts[0] : '')+'</span><b>'+esc(parts.length>1? parts[1] : parts[0])+'</b>';
  c.hidden=false; c.classList.remove('show'); void c.offsetWidth; c.classList.add('show');
  tone(392,'triangle',.25,.05); setTimeout(function(){ tone(523,'triangle',.3,.05); },180); setTimeout(function(){ tone(659,'triangle',.45,.05); },360);
  clearTimeout(chapterCard.h); chapterCard.h=setTimeout(function(){ c.hidden=true; }, 3200);
}
