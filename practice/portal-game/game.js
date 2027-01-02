// Engine: loop, input, camera, actors, dialogue, encounters, menu, save.
var G = { f:{}, coins:0, score:0, lab:{}, unlocked:{}, guide:{}, marks:{}, cards:{}, party:[], obj:'', ch:0, px:62*16, py:52*16, dir:'d' };
var SAVE_KEY = 'portalQuest.v1';
var cv, cx, W=240, H=160, ZOOM=1;
var encCv, encCx, encCssScale=1;
var cam = {x:0, y:0, z:1, tz:1, target:null};
var keys = {}, pressed = {};
var mode = 'title';          // title | play
var busy = 0;                // >0 while a scene, puzzle or menu holds the player
var enc = null;              // active encounter
var t0 = 0, clock = 0, stepsSinceEnc = 0;
var ACT = {};                // actors on the map
var trail = [];              // player tiles, newest first, for followers
var player = {x:0,y:0,tx:0,ty:0,moving:false,dir:'d',step:0,stepT:0};
var night = 0, rain = 0, drops = [];

function $(id){ return document.getElementById(id); }
function esc(s){ return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];}); }
function sleep(ms){ return new Promise(function(r){ if (G.skip) return r(); setTimeout(r, ms); }); }

/* ---------- audio: one short blip per few letters, a pitch per character ---------- */
var AC=null, muted=false;
var VOICE = { noy:[620,'square',.05], tamar:[330,'triangle',.07], sahar:[240,'square',.06], dor:[440,'triangle',.06], gid:[170,'sawtooth',.05], kaf:[980,'square',.035], neta:[210,'triangle',.08], rosa:[480,'triangle',.06], eli:[300,'square',.06], nar:[0] };
function audio(){ if (!AC){ try { AC = new (window.AudioContext||window.webkitAudioContext)(); } catch(e){ AC=null; } } if (AC && AC.state==='suspended') AC.resume().catch(function(){}); }
function tone(f,type,len,vol){ if (!AC||muted||!f) return; try { var o=AC.createOscillator(), g=AC.createGain(); o.type=type; o.frequency.value=f*(0.95+Math.random()*.1); g.gain.value=vol||.04; g.gain.exponentialRampToValueAtTime(.0001, AC.currentTime+len); o.connect(g); g.connect(AC.destination); o.start(); o.stop(AC.currentTime+len); } catch(e){} }
function sfx(k){ if (k==='coin'){ tone(988,'square',.08,.05); setTimeout(function(){tone(1319,'square',.12,.05);},70); }
  else if (k==='bad'){ tone(160,'sawtooth',.18,.05); } else if (k==='ok'){ tone(660,'triangle',.1,.06); setTimeout(function(){tone(880,'triangle',.14,.06);},90); }
  else if (k==='enc'){ [520,660,520,780].forEach(function(f,i){ setTimeout(function(){tone(f,'square',.07,.05);}, i*70); }); }
  else if (k==='thunder'){ if (!AC||muted) return; try { var b=AC.createBuffer(1,AC.sampleRate*1.2,AC.sampleRate), d=b.getChannelData(0); for (var i=0;i<d.length;i++) d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,2); var s=AC.createBufferSource(), f=AC.createBiquadFilter(), g=AC.createGain(); f.type='lowpass'; f.frequency.value=300; g.gain.value=.5; s.buffer=b; s.connect(f); f.connect(g); g.connect(AC.destination); s.start(); } catch(e){} }
  else if (k==='beep'){ tone(1760,'square',.06,.05); setTimeout(function(){tone(1760,'square',.06,.05);},120); } }

/* ---------- actors ---------- */
var NAMES = { noy:'נוי', tamar:'ד"ר תמר רז', sahar:'סהר', dor:'דור', gid:'גדעון', kaf:'קפיץ', neta:'נטע', rosa:'רוזה', eli:'אלי', nar:'' };
function actor(id){ if (!ACT[id]) ACT[id] = {id:id, x:0, y:0, dir:'d', step:0, on:false, emo:null, talk:false, crit: id==='kaf'||id==='neta'}; return ACT[id]; }
function place(id, tx, ty, dir){ var a=actor(id); a.x=tx*16; a.y=ty*16; a.dir=dir||a.dir; a.on=true; return a; }
function hide(id){ actor(id).on=false; }
function face(id, toId){ var a=actor(id), b= toId==='noy'? {x:player.x,y:player.y} : actor(toId); var dx=b.x-a.x, dy=b.y-a.y; a.dir = Math.abs(dx)>Math.abs(dy)? (dx<0?'l':'r') : (dy<0?'u':'d'); }
function faceP(toId){ var b=actor(toId), dx=b.x-player.x, dy=b.y-player.y; player.dir = Math.abs(dx)>Math.abs(dy)? (dx<0?'l':'r') : (dy<0?'u':'d'); }
function walk(id, path, speed){ // path: [[tx,ty],...] moves in straight lines
  return new Promise(function(done){
    var a = id==='noy'? null : actor(id), i=0, sp=(speed||70)/1000;
    function tick(){
      if (i>=path.length || G.skip){ if (G.skip && path.length){ var e=path[path.length-1]; if (a){a.x=e[0]*16;a.y=e[1]*16;} else {player.x=e[0]*16;player.y=e[1]*16;player.tx=e[0];player.ty=e[1];} } return done(); }
      var o = a||player, tx=path[i][0]*16, ty=path[i][1]*16, dx=tx-o.x, dy=ty-o.y, d=Math.hypot(dx,dy), st=sp*16;
      if (d<=st){ o.x=tx; o.y=ty; i++; if (!a){ player.tx=path[i-1][0]; player.ty=path[i-1][1]; } }
      else { o.x+=dx/d*st; o.y+=dy/d*st; o.dir = Math.abs(dx)>Math.abs(dy)? (dx<0?'l':'r'):(dy<0?'u':'d'); o.stepT=(o.stepT||0)+1; o.step=((o.stepT/8)|0)%2; }
      requestAnimationFrame(tick);
    }
    tick();
  });
}
function partyJoin(id){ if (G.party.indexOf(id)<0) G.party.push(id); var a=actor(id); a.on=true; }
function partyLeave(id){ G.party = G.party.filter(function(p){return p!==id;}); }

/* ---------- dialogue ---------- */
var dlg = {on:false, text:'', shown:0, who:null, resolve:null, typing:false, choices:null};
function say(who, text, o){
  o = o||{};
  return new Promise(function(res){
    if (G.skip){ return res(); }
    var box=$('dlg'); box.hidden=false; box.className = 'dlg' + (o.off?' off':'') + (who==='nar'?' nar':'');
    $('dlgName').textContent = who==='nar' ? '' : (NAMES[who]||who) + (o.off? ' · מחוץ לתמונה':'');
    drawFace(who, o.off, o.emoOn&&o.emoOn!==who? '' : (o.mood||o.emo));
    Object.keys(ACT).forEach(function(k){ ACT[k].talk=false; });
    if (who!=='nar' && !o.off){ if (who==='noy') player.talk=true; else { actor(who).talk=true; }
      // listeners turn their heads to the speaker
      if (!o.noTurn) Object.keys(ACT).forEach(function(k){ var a=ACT[k]; if (a.on && k!==who && near(a, who)) face(k, who); });
      if (who!=='noy' && actor(who).on && near(actor(who),'noy') && !o.noTurn) { var b=actor(who), dx=b.x-player.x, dy=b.y-player.y; player.dir = Math.abs(dx)>Math.abs(dy)? (dx<0?'l':'r') : (dy<0?'u':'d'); }
    }
    if (o.emo){ var who2 = o.emoOn||who; if (who2==='noy') player.emo={e:o.emo,t:1.4}; else actor(who2).emo={e:o.emo,t:1.4}; }
    cam.target = o.look ? {x:o.look[0]*16+8, y:o.look[1]*16+8} : (o.keepLook? cam.target : null);
    if (o.zoom) cam.tz=o.zoom;
    dlg.on=true; dlg.text=text; dlg.shown=0; dlg.who=who; dlg.typing=true; dlg.resolve=res; dlg.acc=0;
    $('dlgText').textContent=''; $('dlgNext').hidden=true;
  });
}
function near(a, who){ var b = who==='noy'? player : actor(who); return Math.abs(a.x-b.x)+Math.abs(a.y-b.y) < 16*7; }
function dlgAdvance(){
  if (!dlg.on) return;
  if (dlg.typing){ dlg.shown=dlg.text.length; $('dlgText').textContent=dlg.text; dlg.typing=false; $('dlgNext').hidden=false; return; }
  if (dlg.choices) return;
  closeDlg(); var r=dlg.resolve; dlg.resolve=null; if (r) r();
}
function closeDlg(){ dlg.on=false; $('dlg').hidden=true; player.talk=false; Object.keys(ACT).forEach(function(k){ ACT[k].talk=false; }); }
function dlgTick(dt){
  if (!dlg.on || !dlg.typing) return;
  dlg.acc += dt*42; var n = Math.min(dlg.text.length, dlg.acc|0);
  if (n>dlg.shown){ if ((n>>1)!==(dlg.shown>>1) && VOICE[dlg.who] && dlg.text[n-1]!==' ') { var v=VOICE[dlg.who]; tone(v[0], v[1], v[2]); } dlg.shown=n; $('dlgText').textContent=dlg.text.slice(0,n); }
  if (n>=dlg.text.length){ dlg.typing=false; $('dlgNext').hidden=false; }
}
function choose(who, text, opts){
  return new Promise(function(res){
    if (G.skip){ G.skip=false; $('skip').hidden=true; }
    say(who, text, {}).then(function(){});
    dlg.shown=text.length; dlg.typing=false; $('dlgText').textContent=text;
    var box=$('choices'); box.hidden=false; dlg.choices=opts;
    box.innerHTML = opts.map(function(o,i){ return '<button data-i="'+i+'">'+esc(o)+'</button>'; }).join('');
    var bs = box.querySelectorAll('button'); bs[0].focus();
    bs.forEach(function(b){ b.onclick=function(){ var i=+b.getAttribute('data-i'); box.hidden=true; box.innerHTML=''; dlg.choices=null; closeDlg(); var r=dlg.resolve; dlg.resolve=null; if(r) r(); res(i); }; });
  });
}
function drawFace(who, off, mood){
  var c=$('face'), x=c.getContext('2d'); x.imageSmoothingEnabled=false; x.clearRect(0,0,48,48);
  if (who==='nar' || !NAMES[who]) { c.hidden=true; return; } c.hidden=false;
  x.globalAlpha = off? .55 : 1; x.drawImage(portrait(who,mood),0,0); x.globalAlpha=1;
}
// A whole scene: lines in a row. Each item: [who, text, opts] or a function returning a promise.
async function scene(lines){
  busy++; $('skip').hidden=false;
  for (var i=0;i<lines.length;i++){ var L=lines[i]; if (typeof L==='function') await L(); else await say(L[0], L[1], L[2]); }
  G.skip=false; $('skip').hidden=true; cam.target=null; cam.tz=1; busy--;
}

/* ---------- coins, objectives, save ---------- */
// Coins are spent at the camp board; points only grow, and set the player's rank.
function coin(n, why, pts){ if (pts==null) pts=n*10; G.coins+=n; G.score=(G.score||0)+pts; sfx('coin');
  var parts=[]; if (n) parts.push('+'+n+' מטבעות'); if (pts) parts.push('+'+pts+' נקודות'); if (!parts.length) parts.push('בלי נקודות חדשות');
  toast(parts.join(' · ') + (why? ' · '+why:'')); hud(); save(); }
var RANKS = [[0,'מתנדבת בשטח'],[150,'עוזרת מחקר'],[400,'חוקרת שטח'],[800,'חוקרת'],[1300,'ראש צוות'],[2000,'שומרת העמק']];
function rank(){ var s=G.score||0, i=0; while (i+1<RANKS.length && s>=RANKS[i+1][0]) i++;
  var nx=RANKS[i+1]; return {name:RANKS[i][1], next: nx? nx[0] : null, nextName: nx? nx[1] : '', pct: nx? Math.round((s-RANKS[i][0])/(nx[0]-RANKS[i][0])*100) : 100}; }
function toast(t){ var e=$('toast'); e.textContent=t; e.hidden=false; e.classList.remove('show'); void e.offsetWidth; e.classList.add('show'); clearTimeout(toast.h); toast.h=setTimeout(function(){ e.hidden=true; }, 2600); }
function objective(t, ch){ var done = ch!=null && ch>G.ch && G.ch>=1 ? G.ch : 0; G.obj=t; if (ch!=null) G.ch=Math.max(G.ch,ch); hud(); save();
  if (done) setTimeout(function(){ coin(0, (CHAPTERS[done]||'פרק').split(':')[0]+' הושלם', 50); }, 2800); }
/* ---------- the calendar of the story: 17 January to 6 February 2027 ---------- */
// New moon 7 January 20:24 UTC, full moon 22 January 12:22 UTC, new moon 6 February 15:44 UTC. The surveys are held close to the new moon.
function today(){ var f=G.f; return (f.finaleDone||f.epilogue)? [6,2] : (f.ch5done? [22,1] : (f.ch4done? [21,1] : (f.ch3done? [20,1] : (f.ch2done? [19,1] : (f.started? [18,1] : [17,1]))))); }
function moonPhase(d){ d=d||today(); var n=(d[1]-1)*31+d[0]-1+.85; return ((n-6.85)/29.53)%1; }
function moonLight(){ return (1-Math.cos(moonPhase()*2*Math.PI))/2; }
function moonName(){ var d=today(); return d[1]===2? 'מולד' : (d[0]===22? 'ירח מלא' : (22-d[0]===1? 'ירח מלא מחר' : 'ירח מלא בעוד '+(22-d[0])+' ימים')); }
function hudMoon(){ var c=$('moonIco'); if (!c) return; var x=c.getContext('2d'); x.clearRect(0,0,18,18); drawMoon(x,9,9,7,Math.min(.999,moonPhase())); var d=today(); $('moonDay').textContent=d[0]+'.'+d[1]; $('moonBox').title=moonName(); $('moonBox').setAttribute('aria-label',d[0]+'.'+d[1]+'.2027, '+moonName()); }
function hud(){ hudMoon();  $('coins').textContent=G.coins; $('pts').textContent=(G.score||0).toLocaleString('en-US'); $('btnPts').title=rank().name+' · נקודות'; $('obj').textContent=G.obj||''; $('chap').textContent=CHAPTERS[G.ch]||''; }
function save(){ try { G.px=player.x; G.py=player.y; G.dir=player.dir; localStorage.setItem(SAVE_KEY, JSON.stringify({f:G.f,coins:G.coins,score:G.score,lab:G.lab,unlocked:G.unlocked,guide:G.guide,marks:G.marks,cards:G.cards,party:G.party,obj:G.obj,ch:G.ch,px:G.px,py:G.py,dir:G.dir})); } catch(e){} }
function load(){ try { var s=localStorage.getItem(SAVE_KEY); return s? JSON.parse(s) : null; } catch(e){ return null; } }

/* ---------- input ---------- */
// Directions live in a stack: the newest key or touch wins, and letting it go hands control back to the one still held.
// A short tap is queued, so it moves one tile even when it ends before the next frame or while a step is still running.
var held = [], queued = null, queuedA = false;
var DIRS = {u:1,d:1,l:1,r:1};
// e.code first, so WASD also works on a Hebrew keyboard layout; e.key as a fallback.
var CODEMAP = {ArrowUp:'u',ArrowDown:'d',ArrowLeft:'l',ArrowRight:'r',KeyW:'u',KeyS:'d',KeyA:'l',KeyD:'r',Space:'A',Enter:'A',NumpadEnter:'A',KeyZ:'A',KeyX:'B',Escape:'B',KeyM:'M'};
var KEYMAP = {ArrowUp:'u',ArrowDown:'d',ArrowLeft:'l',ArrowRight:'r',w:'u',s:'d',a:'l',d:'r',W:'u',S:'d',A:'l',D:'r',' ':'A',Enter:'A',z:'A',Z:'A',x:'B',X:'B',Escape:'B',Esc:'B',m:'M',M:'M'};
function keyOf(e){ return CODEMAP[e.code] || KEYMAP[e.key] || null; }
function press(k){ if (!keys[k]) pressed[k]=true; keys[k]=true;
  if (DIRS[k]){ held=held.filter(function(x){ return x!==k; }); held.push(k); queued=k; } }
function release(k){ keys[k]=false; if (DIRS[k]) held=held.filter(function(x){ return x!==k; }); }
function releaseAll(){ keys={}; held=[]; queued=null; queuedA=false; stickReset(); }
function heldDir(){ return held.length ? held[held.length-1] : null; }
window.addEventListener('blur', releaseAll);
document.addEventListener('visibilitychange', function(){ if (document.hidden) releaseAll(); });

// The open window, if any: answer buttons, a puzzle, the journal or a trap.
function overlay(){
  if (dlg.choices) return $('choices');
  if (!$('pz').hidden) return $('pz');
  if (!$('menu').hidden) return $('menu');
  if (!$('encPanel').hidden) return $('encPanel');
  return null;
}
function focusables(root){
  return Array.prototype.filter.call(root.querySelectorAll('button, summary, [tabindex]:not([tabindex="-1"])'), function(el){
    if (el.disabled) return false; var r=el.getBoundingClientRect(); return r.width>0 && r.height>0; });
}
// Arrow keys move the focus to the nearest button that way, so grids and lists both work.
function moveFocus(root, k){
  var els=focusables(root); if (!els.length) return;
  var cur=document.activeElement, i=els.indexOf(cur);
  if (i<0){ els[0].focus(); return; }
  var a=cur.getBoundingClientRect(), ax=a.left+a.width/2, ay=a.top+a.height/2, best=null, bs=1e9;
  els.forEach(function(el){ if (el===cur) return; var b=el.getBoundingClientRect(), dx=b.left+b.width/2-ax, dy=b.top+b.height/2-ay;
    var main = k==='u'? -dy : k==='d'? dy : k==='l'? -dx : dx, side = (k==='u'||k==='d')? Math.abs(dx) : Math.abs(dy);
    if (main<=2) return; var s=main+side*2; if (s<bs){ bs=s; best=el; } });
  if (!best && (k==='u'||k==='d')) best = els[(i + (k==='d'?1:-1) + els.length) % els.length];
  if (best){ best.focus(); if (best.scrollIntoView) best.scrollIntoView({block:'nearest'}); }
}
function typing(el){ return el && (el.tagName==='INPUT' || el.tagName==='TEXTAREA' || el.tagName==='SELECT' || el.isContentEditable); }

document.addEventListener('keydown', function(e){
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  audio(); if (typing(e.target)) return;
  var k=keyOf(e), ov=overlay();
  if (mode==='title'){
    if (k==='A' && (!document.activeElement || document.activeElement===document.body)){ e.preventDefault(); ($('btnCont').hidden? $('btnNew') : $('btnCont')).click(); }
    else if (k==='l'||k==='r'){ var tb=focusables($('title')); if (tb.length){ e.preventDefault(); moveFocus($('title'), k); } }
    return;
  }
  if (ov){
    // a digit picks the matching answer in a trap or a conversation
    if (/^[1-9]$/.test(e.key) && (ov===$('choices') || ov===$('encPanel'))){ var bl=focusables(ov), n=+e.key-1; if (bl[n]){ e.preventDefault(); bl[n].click(); } return; }
    if (!k) return;
    if (DIRS[k]){ e.preventDefault(); if (!keys[k]) moveFocus(ov, k); return; } // a key still held from walking does not jump around the window
    if ((k==='B'||k==='M') && ov===$('menu')){ e.preventDefault(); closeMenu(); return; }
    if (k==='A' && !ov.contains(document.activeElement)){ var f=focusables(ov)[0]; if (f){ e.preventDefault(); f.focus(); } }
    return; // Enter and Space press the focused button as usual
  }
  if (!k || mode!=='play') return;
  e.preventDefault();
  if (!e.repeat || !keys[k]) press(k);
});
document.addEventListener('keyup', function(e){ var k=keyOf(e); if (k) release(k);
  // the key may have been typed with one layout and released with another
  var k2=KEYMAP[e.key]; if (k2 && k2!==k) release(k2); });

// Touch: a joystick that comes to the finger. Put a finger anywhere on the picture and drag; a short tap is the action button.
// A touch that starts on the resting joystick uses it where it stands, so pressing its edge takes one step.
var padKey=null, stickPtr=null, stick={x:0,y:0,sx:0,sy:0,t:0,drag:false,rest:false}, STICK_R=46;
function padDir(k){
  if (k===padKey) return;
  if (padKey) release(padKey);
  padKey=k; if (k) press(k);
}
// Four directions. Near a diagonal the current direction is kept, so the walk does not flicker.
function stickDir(dx, dy, cur){
  var ax=Math.abs(dx), ay=Math.abs(dy); if (Math.max(ax,ay)<11) return null;
  var horiz = (cur==='l'||cur==='r')? ax*1.35>ay : ((cur==='u'||cur==='d')? ax>ay*1.35 : ax>ay);
  return horiz? (dx<0?'l':'r') : (dy<0?'u':'d');
}
function stickReset(){ stickPtr=null; padDir(null); var s=$('stick'); if (!s) return; s.style.cssText=''; s.firstChild.style.transform=''; s.classList.remove('on'); }
function bindPad(){
  var s=$('stick'), act=$('act'), scr=document.querySelector('.scr');
  function draw(e){ var dx=e.clientX-stick.x, dy=e.clientY-stick.y, d=Math.hypot(dx,dy), k=d>STICK_R? STICK_R/d : 1;
    if (d>STICK_R && !stick.rest){ stick.x+=dx*(1-k); stick.y+=dy*(1-k); placeStick(); } // the base follows a finger that went too far
    s.firstChild.style.transform='translate('+(dx*k).toFixed(1)+'px,'+(dy*k).toFixed(1)+'px)';
    padDir(stickDir(dx,dy,padKey)); }
  function placeStick(){ var r=scr.getBoundingClientRect(); s.style.left=(stick.x-r.left-62)+'px'; s.style.top=(stick.y-r.top-62)+'px'; s.style.bottom='auto'; }
  cv.addEventListener('pointerdown', function(e){
    if (e.pointerType==='mouse' || mode!=='play' || enc || stickPtr!==null) return;
    e.preventDefault(); audio();
    if (dlg.on){ press('A'); release('A'); return; }
    if (busy) return;
    stickPtr=e.pointerId; try { cv.setPointerCapture(e.pointerId); } catch(_){}
    var b=s.getBoundingClientRect(), cx0=b.left+b.width/2, cy0=b.top+b.height/2;
    stick.rest=b.width>0 && Math.hypot(e.clientX-cx0,e.clientY-cy0)<=b.width/2+8;
    stick.sx=e.clientX; stick.sy=e.clientY; stick.t=Date.now(); stick.drag=stick.rest;
    stick.x=stick.rest? cx0 : e.clientX; stick.y=stick.rest? cy0 : e.clientY;
    s.classList.add('on'); if (stick.rest) draw(e);
  });
  cv.addEventListener('pointermove', function(e){ if (e.pointerId!==stickPtr) return; e.preventDefault();
    if (!stick.drag){ if (Math.hypot(e.clientX-stick.sx,e.clientY-stick.sy)<9) return; stick.drag=true; placeStick(); }
    draw(e); });
  function end(e){ if (e.pointerId!==stickPtr) return; var tap=e.type==='pointerup' && !stick.drag && Date.now()-stick.t<350; stickReset(); if (tap && !busy){ press('A'); release('A'); } }
  ['pointerup','pointercancel','lostpointercapture'].forEach(function(ev){ cv.addEventListener(ev, end); });
  [cv,act].forEach(function(x){ x.addEventListener('contextmenu', function(e){ e.preventDefault(); }); });
  var ptr=null;
  act.addEventListener('pointerdown', function(e){ e.preventDefault(); audio(); ptr=e.pointerId; try { act.setPointerCapture(e.pointerId); } catch(_){} press('A'); act.classList.add('on'); });
  ['pointerup','pointercancel','lostpointercapture'].forEach(function(ev){ act.addEventListener(ev, function(e){ if (e.pointerId!==ptr) return; ptr=null; release('A'); act.classList.remove('on'); }); });
  // the answers sit above the dialogue, whatever its height
  if (window.ResizeObserver){ new ResizeObserver(function(){ scr.style.setProperty('--dh', $('dlg').offsetHeight+'px'); }).observe($('dlg')); new ResizeObserver(function(){ viewKey=''; }).observe(scr); }
}
// On a touch screen the picture takes all the space under the top bar, and shows as much of the valley as fits.
// The trap scene is always drawn 240 by 160.
var answersOpen=false, answersAt=0, viewKey='', VIEW_AREA=67600;
function viewSize(w, h){ var s=Math.sqrt(w*h/VIEW_AREA); return [Math.round(w/s), Math.round(h/s)]; }
function fitView(){
  var tp=mode==='play' && window.matchMedia('(hover:none),(pointer:coarse)').matches, scr=cv.parentNode, key=tp+'|'+!!enc+'|'+innerWidth+'x'+innerHeight;
  if (key!==viewKey){
    document.body.classList.toggle('tp',tp); scr.classList.toggle('enc',!!enc); if (tp) scrollTo(0,0);
    var v = tp && !enc && scr.clientWidth && scr.clientHeight? viewSize(scr.clientWidth, scr.clientHeight) : [240,160];
    if (cv.width!==v[0] || cv.height!==v[1]){ W=cv.width=v[0]; H=cv.height=v[1]; cx.imageSmoothingEnabled=false; NIGHT_CV=null; }
    viewKey=key;
  }
  var open=!$('encPanel').hidden || !$('choices').hidden; if (open && !answersOpen) answersAt=Date.now(); answersOpen=open;
  var free=tp && !enc && !busy && !dlg.on; $('act').hidden=!free; $('stick').hidden=!free && stickPtr===null;
  if (!free && stickPtr!==null && tp) stickReset();
  if (!tp && stickPtr!==null) $('stick').hidden=!stick.drag;
}
// The tap that skips the scene or finishes a line must not also pick an answer that has just appeared under the finger.
function guardAnswers(){ ['encPanel','choices'].forEach(function(id){ $(id).addEventListener('click', function(e){ if (e.detail && (!answersOpen || Date.now()-answersAt<400)){ e.stopPropagation(); e.preventDefault(); } }, true); }); }
function bindRest(){
  guardAnswers();
  $('dlg').addEventListener('click', function(){ audio(); dlgAdvance(); });
  $('skip').addEventListener('click', function(){ G.skip=true; if (dlg.on && !dlg.choices){ closeDlg(); var r=dlg.resolve; dlg.resolve=null; if(r) r(); } });
}

/* ---------- movement ---------- */
var DIRV = {u:[0,-1], d:[0,1], l:[-1,0], r:[1,0]};
function actorAt(tx,ty){ for (var k in ACT){ var a=ACT[k]; if (!a.on || G.party.indexOf(k)>=0) continue; if (Math.round(a.x/16)===tx && Math.round(a.y/16)===ty) return a; } return null; }
function markAt(tx,ty){ for (var i=0;i<MARKS.length;i++) if (MARKS[i].x===tx&&MARKS[i].y===ty) return MARKS[i]; return null; }
function updatePlayer(dt){
  if (player.moving){
    var sp = 90*dt, tx=player.tx*16, ty=player.ty*16, dx=tx-player.x, dy=ty-player.y, d=Math.abs(dx)+Math.abs(dy);
    if (d<=sp){ player.x=tx; player.y=ty; player.moving=false; onStep(); }
    else { player.x += Math.sign(dx)*Math.min(sp,Math.abs(dx)); player.y += Math.sign(dy)*Math.min(sp,Math.abs(dy)); }
    player.stepT += dt; player.step = ((player.stepT*7)|0)%2;
  }
  if (busy || dlg.on){ queued=null; queuedA=false; }
  else if (player.moving){ if (pressed.A) queuedA=true; }
  if (!player.moving && !busy && !dlg.on){
    var dir = heldDir() || queued; queued=null;
    if (dir){ player.dir=dir; var v=DIRV[dir], nx=player.tx+v[0], ny=player.ty+v[1];
      if (!isSolid(nx,ny) && !actorAt(nx,ny)){ trail.unshift([player.tx,player.ty]); if (trail.length>8) trail.pop(); player.tx=nx; player.ty=ny; player.moving=true; } }
    if (pressed.A || queuedA){ queuedA=false; if (!player.moving) interact(); }
    if (pressed.B || pressed.M) openMenu();
  }
}
function updateFollowers(dt){
  if (busy) return;
  G.party.forEach(function(id,i){ var a=actor(id), t=trail[i]; if (!t) return; var tx=t[0]*16, ty=t[1]*16, dx=tx-a.x, dy=ty-a.y, d=Math.hypot(dx,dy), sp=95*dt;
    if (d>48){ a.x=tx; a.y=ty; return; }
    if (d>0.5){ var m=Math.min(sp,d); a.x+=dx/d*m; a.y+=dy/d*m; a.dir=Math.abs(dx)>Math.abs(dy)?(dx<0?'l':'r'):(dy<0?'u':'d'); a.stepT=(a.stepT||0)+dt; a.step=((a.stepT*7)|0)%2; } });
}
function interact(){
  var v=DIRV[player.dir], fx=player.tx+v[0], fy=player.ty+v[1];
  var a=actorAt(fx,fy); if (a){ face(a.id,'noy'); STORY.talk(a.id); return; }
  for (var i=0;i<G.party.length;i++){ var p=actor(G.party[i]); if (Math.round(p.x/16)===fx && Math.round(p.y/16)===fy){ STORY.talk(p.id); return; } }
  var m=markAt(fx,fy)||markAt(player.tx,player.ty); if (m){ readMark(m); return; }
  var t=getT(fx,fy);
  if (t===T.BOARD){ openArchive(); return; }
  if (t===T.DOOR){ STORY.door(fx,fy); return; }
  if (t===T.GATE){ STORY.gate(fx,fy); return; }
  STORY.poke && STORY.poke(fx,fy);
}
async function readMark(m){
  busy++; for (var i=0;i<m.text.length;i++) await say('nar', (i===0? m.name+'. ':'')+m.text[i]);
  busy--; if (!G.marks[m.id]){ G.marks[m.id]=1; coin(1,'גילית: '+m.name); }
}
function onStep(){
  stepsSinceEnc++;
  STORY.step(player.tx, player.ty);
  if (getT(player.tx,player.ty)===T.GRASS && G.f.started && !busy && stepsSinceEnc>8 && Math.random()<.08) startEncounter();
}

/* ---------- encounters: a rodent in a trap, identified from its measurements ---------- */
function gauss(){ return (Math.random()+Math.random()+Math.random()+Math.random()-2)/1.2; }
function startEncounter(){
  stepsSinceEnc=0;
  var tx=player.tx, ty=player.ty, pool=[];
  // January odds from the class file. The rare species get a small push, so the field guide can be completed.
  SPECIES.forEach(function(s){ var w = s.jan || 0;
    if (tx<23 && (s.c==='NA'||s.c==='PE')) w*=6;
    if (s.c==='DS') w = (tx>=23&&tx<38&&ty>=48) ? 40 : 0;
    if (s.c==='PF'||s.c==='OL') w+=14;
    if (w>0) pool.push([s,w]); });
  var tot=pool.reduce(function(a,b){return a+b[1];},0), r=Math.random()*tot, sp=pool[0][0];
  for (var i=0;i<pool.length;i++){ r-=pool[i][1]; if (r<=0){ sp=pool[i][0]; break; } }
  var wgt = Math.max(4, Math.round(sp.w + gauss()*sp.ws*.8)), hfl = Math.max(10, Math.round(sp.h + gauss()*sp.hs));
  // two other options: the closest species by mean weight
  var others = SPECIES.filter(function(s){ return s!==sp && !s.rare; }).sort(function(a,b){ return Math.abs(a.w-sp.w)+Math.abs(a.h-sp.h)*2 - (Math.abs(b.w-sp.w)+Math.abs(b.h-sp.h)*2); }).slice(0,2);
  var opts=[sp].concat(others).sort(function(){ return Math.random()-.5; });
  enc = {sp:sp, wgt:wgt, hfl:hfl, tail:sp.tail, sex:Math.random()<.5?'M':'F', tag:encTag(), snd:{}, opts:opts, t:0, phase:'in'}; busy++; sfx('enc');
  var g=G.guide[sp.c]||{seen:0,ok:0}; g.seen++; G.guide[sp.c]=g;
  // the scene advances in drawEncounter: in, then measure (lift out, weigh, foot, tail, sex, tag), then ask
}
// The measured row comes first, and every candidate is a row under it: number against number in the same column.
function showEncPanel(){
  var e=enc, p=$('encPanel'); p.hidden=false; document.querySelector('.scr').classList.add('ask'); $('game').classList.add('asking');
  var toes=TOES[e.sp.c]? TOES[e.sp.c]+' אצבעות, ' : '';
  p.innerHTML = '<div class="enc-r hd"><p class="enc-h">מלכודת אימון. מי זה?</p><span>משקל, גרם</span><span>כף רגל, מ"מ</span><span class="mk">סימן מזהה</span></div>'+
    '<div class="enc-r me"><b>מה מדדת</b><span>'+e.wgt+'</span><span>'+e.hfl+'</span><span class="mk">'+toes+'זנב '+esc(e.tail)+'</span></div>'+
    '<p class="enc-avg">המינים האפשריים, לפי ממוצע בעמק:</p>'+
    e.opts.map(function(s,i){ return '<button class="enc-r" data-i="'+i+'"><span class="nm"><b>'+esc(s.he)+'</b><bdi class="en" dir="ltr">'+esc(spEn(s.c))+', '+s.c+'</bdi></span><span>'+s.w+'</span><span>'+s.h+'</span><span class="mk">'+esc(s.marks)+'</span></button>'; }).join('');
  var bs=p.querySelectorAll('button'); bs[0].focus({preventScroll:true});
  bs.forEach(function(b){ b.onclick=function(){ pickEnc(+b.getAttribute('data-i')); }; });
  encInView();
}
// On a small screen the scene and the rows may not fit under the header: bring them into view once.
function encInView(){ var s=document.querySelector('.scr'), r=s.getBoundingClientRect(); s.scrollTop=0; if (r.bottom>innerHeight || r.top<0) s.scrollIntoView({block: r.height>innerHeight-20? 'start' : 'end'}); }
function closeEncPanel(){ $('encPanel').hidden=true; document.querySelector('.scr').classList.remove('ask'); $('game').classList.remove('asking'); }
// The capture as it would be written in the class file. A walk between traps is not one of the official surveys, so its period is negative.
function encRow(e){
  return '<div class="scroll"><table class="row1"><tr><th>period</th><th>species</th><th>sex</th><th>hfl</th><th>wgt</th><th>tag</th></tr><tr><td class="hot">שלילי</td><td>'+e.sp.c+'</td><td>'+e.sex+'</td><td>'+e.hfl+'</td><td>'+e.wgt+'</td><td>'+e.tag+'</td></tr></table></div>';
}
function pickEnc(i){
  var e=enc, s=e.opts[i], ok = s===e.sp, p=$('encPanel'), g=G.guide[e.sp.c];
  var first = ok && !g.ok;
  if (ok){ g.ok++; sfx('ok'); } else sfx('bad');
  var close = !ok && Math.abs(s.w-e.sp.w) < e.sp.ws*1.2 && Math.abs(s.h-e.sp.h) < 3;
  p.innerHTML = '<p class="enc-h">'+(ok?'נכון! ':(close?'כמעט. המשקל והאורך חופפים, ולכן מחפשים סימן נוסף. ':'לא הפעם. '))+esc(e.sp.he)+', <bdi>'+esc(spEn(e.sp.c))+' ('+e.sp.c+')</bdi>.</p>'+
    '<p class="enc-m"><b>סימן מזהה:</b> '+esc(e.sp.marks)+'.</p><p class="enc-m">'+esc(e.sp.fact)+'</p>'+
    '<p class="enc-m small">כך הלכידה נרשמת. הלילה אינו סבב רשמי, ולכן מספר הסבב (period) שלילי:</p>'+encRow(e)+'<button class="go" id="encGo">שחרור</button>';
  $('encGo').focus({preventScroll:true}); encInView();
  $('encGo').onclick=function(){ closeEncPanel(); blur(); enc.phase='out'; enc.t=0; setTimeout(function(){ enc=null; busy--; if (ok) coin(first?2:1, first?'מין חדש במגדיר':'זיהוי'); else save(); }, 700); };
}
function drawEncounter(dt){
  prepareEncLabels();
  var e=enc; e.t+=dt;
  if (e.phase==='in' && e.t>=.9){ e.phase='measure'; e.t=0; }
  else if (e.phase==='measure' && e.t>=ENC_T.end) finishMeasure();
  if (e.phase==='measure'){ ['weigh','foot','tail','sex','tag'].forEach(function(k,i){ if (e.t>=ENC_T[k][0] && !e.snd[k]){ e.snd[k]=1; tone(520+i*110,'square',.07,.045); } }); }
  cx.drawImage(encBackdrop(),0,0);
  drawEncScene(e);
}

/* ---------- the trap scene: lift the animal out in a bag, weigh it, measure the hind foot, look at the tail, record sex, scan the PIT tag ---------- */
// Seconds from the moment the animal is lifted out. Press Enter, A or tap the screen to skip.
var ENC_T = {carry:[0,.8], weigh:[.8,2.4], settle:[2.4,2.9], foot:[2.9,4], tail:[4,5], sex:[5,5.7], tag:[5.7,7], end:7.4};
// Hind toes, where they settle the question between look-alikes.
var TOES = {DM:4, DO:5, DS:4};
function encSeg(t,a,b){ return t<=a?0:(t>=b?1:(t-a)/(b-a)); }
function encEase(p){ return p*p*(3-2*p); }
function encLerp(a,b,p){ return a+(b-a)*p; }
function encTag(){ var h='0123456789ABCDEF', s=''; for (var i=0;i<6;i++) s+=h.charAt((Math.random()*16)|0); return s; }
function skipMeasure(){ if (enc && enc.phase==='measure') enc.t=ENC_T.end; }
function finishMeasure(){ if (!enc || enc.phase!=='measure') return; enc.phase='ask'; showEncPanel(); }
// Keep the world pixelated, but render encounter lettering at the display's resolution.
function prepareEncLabels(){
  encCv.hidden=false;
  var width=cv.clientWidth, height=cv.clientHeight, dpr=window.devicePixelRatio||1;
  var bw=Math.max(1,Math.round(width*dpr)), bh=Math.max(1,Math.round(height*dpr));
  if (encCv.width!==bw || encCv.height!==bh){ encCv.width=bw; encCv.height=bh; }
  encCssScale=Math.max(1/4,width/W);
  encCx.setTransform(bw/W,0,0,bh/H,0,0);
  encCx.clearRect(0,0,W,H);
}
function encFont(size){ return Math.max(size,12/encCssScale); }
// A ruler drawn pixel by pixel, from (x1,y1) towards (x2,y2), p = how much of it is drawn.
function encRuler(x1,y1,x2,y2,p){
  if (p<=0) return;
  var dx=x2-x1, dy=y2-y1, d=Math.hypot(dx,dy)||1, ux=dx/d, uy=dy/d, nx=-uy, ny=ux, L=d*p;
  [['#2a1d14',1],['#f2c14a',0]].forEach(function(c){ var o=c[1], s, m; cx.fillStyle=c[0];
    for (s=0;s<=L;s++) cx.fillRect(Math.round(x1+ux*s)+o, Math.round(y1+uy*s)+o, 1, 1);
    for (s=0;s<=L+.01;s+=5){ var k=s===0?3:1; for (m=-k;m<=k;m++) cx.fillRect(Math.round(x1+ux*s+nx*m)+o, Math.round(y1+uy*s+ny*m)+o, 1, 1); }
    for (m=-3;m<=3;m++) cx.fillRect(Math.round(x1+ux*L+nx*m)+o, Math.round(y1+uy*L+ny*m)+o, 1, 1); });
}
function encChip(x,y,txt){
  var c=encCx, f=encFont(8), h=f+4, tr=cx.getTransform();
  c.save(); c.transform(tr.a,tr.b,tr.c,tr.d,tr.e,tr.f);
  c.font='700 '+f+'px Rubik, sans-serif'; c.direction=/[א-ת]/.test(txt)?'rtl':'ltr';
  var w=Math.ceil(c.measureText(txt).width)+6;
  x=Math.max(2,Math.min(W-w-2,Math.round(x))); y=Math.max(2-tr.f,Math.min(H-h-2-tr.f,Math.round(y)));
  c.fillStyle='#2a1d14'; c.fillRect(x,y,w,h); c.fillStyle='#f2c14a'; c.textAlign='left'; c.textBaseline='middle'; c.fillText(txt,x+3,y+h/2);
  c.restore();
}
// Spring scales (Pesola): the smallest range that fits the animal, as a field biologist would pick.
function encMax(w){ var r=[10,30,60,100,300,500]; for (var i=0;i<r.length;i++) if (r[i]>=w*1.2) return r[i]; return 500; }
// A flat measuring tray with a printed ruler along its edge.
function encTray(sx,feet,al){
  cx.globalAlpha=al; cx.fillStyle='rgba(0,0,0,.2)'; cx.beginPath(); cx.ellipse(sx,feet+18,44,4,0,0,7); cx.fill();
  cx.fillStyle='#2a1d14'; cx.fillRect(sx-43,feet,86,16);
  cx.fillStyle='#d9dde1'; cx.fillRect(sx-42,feet+1,84,14); cx.fillStyle='#ffffff'; cx.fillRect(sx-42,feet+1,84,1); cx.fillStyle='#9aa0a6'; cx.fillRect(sx-42,feet+13,84,2);
  cx.fillStyle='#5a5f66'; for (var i=0;i<=40;i++) cx.fillRect(sx-40+i*2,feet+2,1,i%5===0?3:2);
  cx.globalAlpha=1;
}
// The spring scale: a ring held in the hand, a tube with a scale, a marker that drops as the spring stretches, a hook.
function encPesola(sx,st,cur,mx){
  var i, my=Math.round(24+cur/mx*22);
  cx.strokeStyle='#2a1d14'; cx.lineWidth=2; cx.beginPath(); cx.ellipse(sx,16,3,3.5,0,0,7); cx.stroke();
  cx.fillStyle='#2a1d14'; cx.fillRect(sx-5,20,10,31);
  cx.fillStyle='#e8ecef'; cx.fillRect(sx-4,21,8,29); cx.fillStyle='#ffffff'; cx.fillRect(sx-4,21,2,29); cx.fillStyle='#b9bfc6'; cx.fillRect(sx+2,21,2,29);
  cx.fillStyle='#fbf1dc'; for (i=0;i<=10;i++) cx.fillRect(sx-9,Math.round(24+i*2.2),i%5===0?4:2,1);
  cx.fillStyle='#e2553a'; cx.fillRect(sx-5,my,10,2);
  cx.fillStyle='#2a1d14'; cx.fillRect(sx-2,51,4,Math.round(5+st)); cx.fillStyle='#9aa0a6'; cx.fillRect(sx-1,51,2,Math.round(4+st));
  cx.fillStyle='#4d5156'; cx.fillRect(sx-2,Math.round(55+st),1,3); cx.fillRect(sx-2,Math.round(57+st),4,1); cx.fillRect(sx+1,Math.round(56+st),1,2);
  encChip(sx+7,4,mx+' g');
}
// A cloth bag around the animal, gathered at the top into the hook.
function encBag(kx,ky,bt,bb,hw,al){
  if (al<=0) return;
  cx.globalAlpha=al*.55; cx.fillStyle='#efe3c4';
  cx.beginPath(); cx.moveTo(kx,ky); cx.lineTo(kx-hw,bt); cx.lineTo(kx-hw,bb-5); cx.quadraticCurveTo(kx-hw,bb,kx-hw+6,bb); cx.lineTo(kx+hw-6,bb); cx.quadraticCurveTo(kx+hw,bb,kx+hw,bb-5); cx.lineTo(kx+hw,bt); cx.closePath(); cx.fill();
  cx.globalAlpha=al; cx.strokeStyle='#2a1d14'; cx.lineWidth=1; cx.stroke();
  cx.fillStyle='#8a6a40'; cx.fillRect(kx-2,ky-1,4,3); cx.globalAlpha=1;
}
function encHand(x,y){
  y=Math.max(12,Math.round(y));
  cx.fillStyle='#2a1d14'; cx.fillRect(x-6,-2,12,y-6);
  cx.fillStyle='#2f8f86'; cx.fillRect(x-5,-2,10,y-8);
  cx.fillStyle='#2a1d14'; cx.fillRect(x-6,y-9,12,5);
  cx.fillStyle='#e8e0d0'; cx.fillRect(x-5,y-8,10,3);
  oval(cx,x,y-1,7,4,'#2a1d14'); oval(cx,x,y-1,6,3,'#e8b48a'); cx.fillStyle='#d49a72'; cx.fillRect(x-4,y+1,8,1);
}
// The list of measurements, filled in as each one is taken.
function encCard(e,t){
  var a=encSeg(t,.8,1.1); if (a<=0) return;
  var rows=[['משקל',e.wgt,' גרם',ENC_T.weigh],['כף רגל',e.hfl,' מ"מ',ENC_T.foot],['זנב',e.tail,'',ENC_T.tail],['זוויג',e.sex==='M'?'זכר':'נקבה','',ENC_T.sex],['תג',e.tag,'',ENC_T.tag]];
  var c=encCx, f=encFont(8), rowH=Math.max(12,f+4), w=Math.max(100,f*12.5), h=rowH*5+6;
  c.save(); c.globalAlpha=a; c.fillStyle='#2a1d14'; c.fillRect(3,3,w,h); c.fillStyle='#fbf1dc'; c.fillRect(4,4,w-2,h-2);
  rows.forEach(function(r,i){ var y=6+i*rowH, st=r[3], p=encSeg(t,st[0],st[1]), cur=t>=st[0]&&t<st[1];
    if (cur){ c.fillStyle='#f2c14a'; c.fillRect(5,y,w-4,rowH-1); }
    c.textBaseline='middle'; c.fillStyle='#2a1d14'; c.font='700 '+f+'px Rubik, sans-serif'; c.direction='rtl'; c.textAlign='right'; c.fillText(r[0],w-2,y+rowH/2);
    c.direction='ltr'; c.textAlign='left'; c.font='700 '+f+'px Rubik, sans-serif';
    var v = p<=0? '···' : (typeof r[1]==='string'? r[1].slice(0,Math.ceil(p*r[1].length)) : Math.round(r[1]*encEase(p))+r[2]);
    c.fillStyle = p>=1? '#14605a' : '#2a1d14'; if (/[א-ת]/.test(v)) c.direction='rtl'; c.fillText(v,8,y+rowH/2); });
  c.restore();
}
// A round magnifier with a piece of the animal, three times larger. (sx,sy) is the centre in the drawing.
function encLens(art, sx, sy, lx, ly, r, p){
  if (p<=0) return; r=Math.round(r*Math.min(1,p*1.6)); if (r<3) return; var z=3;
  oval(cx,lx+1,ly+2,r+2,r+2,'rgba(10,10,30,.35)'); oval(cx,lx,ly,r+2,r+2,'#2a1d14'); oval(cx,lx,ly,r+1,r+1,'#c9ced4'); oval(cx,lx,ly,r,r,'#e9dcc0');
  cx.save(); cx.beginPath(); cx.arc(lx+.5,ly+.5,r,0,7); cx.clip(); cx.drawImage(art,Math.round(lx-sx*z),Math.round(ly-sy*z),96*z,80*z); cx.restore();
  cx.fillStyle='rgba(255,255,255,.55)'; cx.fillRect(lx-Math.round(r*.55),ly-Math.round(r*.7),Math.max(2,r>>2),2);
}
// The handheld PIT reader. The tag is a tiny capsule under the skin, and the reader shows its code.
function encReader(x, y, lit, code){
  R(cx,x-1,y-1,50,17,'#2a1d14'); R(cx,x,y,48,15,'#e0b83a'); R(cx,x,y,48,2,'#f8dc7e'); R(cx,x,y+13,48,2,'#a8801c'); R(cx,x+13,y+3,32,9,'#1d2a22'); R(cx,x+14,y+4,30,7,lit?'#8fd07a':'#3d5a44');
  R(cx,x+4,y+5,5,5,'#2a1d14'); R(cx,x+5,y+6,3,3,lit?'#ff6b4a':'#7a2a1c'); oval(cx,x-6,y+7,6,6,'#2a1d14'); oval(cx,x-6,y+7,4,4,'#4d5156'); oval(cx,x-6,y+7,2,2,lit?'#ffd9a0':'#1d1a18');
  if (code){ var c=encCx, f=encFont(7); c.save(); c.font='700 '+f+'px Rubik, sans-serif'; c.direction='ltr'; c.textAlign='center'; c.textBaseline='middle'; c.fillStyle='#14301c'; c.fillText(code,x+29,y+8); c.restore(); }
}
function drawEncScene(e){
  var Q=ENC_T, ph=e.phase, t= ph==='in' ? -1 : (ph==='measure' ? e.t : Q.end);
  var TX=2, TY=78, TFEET=TY+61, FEET=100, SCX=158, TCX=TX+58;
  var A=e.an||(e.an=rodentAnchors(e.sp)), art=rodentArt(e.sp), AW=48;
  var carry=encEase(encSeg(t,Q.carry[0],Q.carry[1])), drop=encEase(encSeg(t,Q.settle[0],Q.settle[1]));
  var hangFeet=70+(A.base-A.top), mx=encMax(e.wgt), tau=t-Q.weigh[0], cur=0;
  // the spring stretches, bounces and settles on the weight
  if (t>=Q.settle[0]) cur=e.wgt; else if (t>=Q.weigh[0]) cur= tau>1.4? e.wgt : e.wgt*(1-Math.exp(-3.2*tau)*Math.cos(14*tau));
  var stretch=cur/mx*10, bodyCx, feetY;
  if (ph==='out'){ bodyCx=SCX-e.t*280; feetY=FEET+8-Math.abs(Math.sin(e.t*14))*14; }
  else if (ph==='in'){ bodyCx=TCX+Math.max(0,1-e.t/.6)*170; feetY=TFEET; }
  else { bodyCx=encLerp(TCX,SCX,carry); feetY=encLerp(encLerp(TFEET,hangFeet,carry)-Math.sin(carry*Math.PI)*34+stretch, FEET, drop); }
  cx.drawImage(propArt('trapBig'),TX,TY);
  if (t>=Q.settle[0]) encTray(SCX,FEET,encSeg(t,Q.settle[0],Q.settle[0]+.3));
  var X=Math.round(bodyCx-AW), Y=Math.round(feetY-A.base);
  cx.drawImage(art,X,Y);
  if (ph==='in' || (ph==='measure' && t<.3)){ cx.globalAlpha= ph==='in'? 1 : 1-encSeg(t,0,.3); cx.drawImage(propArt('trapFront'),TX,TY); cx.globalAlpha=1; }
  if (t>=0 && drop<1){
    // weighing: a hand holds the spring scale, the animal hangs from it in a light bag
    var kx=SCX, scOff=Math.round(-70*(1-encEase(encSeg(t,.1,.6)))-96*drop);
    cx.save(); cx.translate(0,scOff);
    encBag(kx,58+stretch,Y+A.top-2,feetY+4,42,encSeg(t,.6,.8)*(1-encSeg(t,Q.settle[0],Q.settle[0]+.25)));
    encPesola(kx,stretch,cur,mx);
    encHand(kx,12);
    if (t>=Q.weigh[0]) encChip(kx+10,24+cur/mx*22-5,Math.round(cur)+' g');
    cx.restore();
  }
  if (t>0 && t<1.3) encHand(X+A.back.x, Y+A.back.y-2 - 40*(1-encEase(encSeg(t,0,.25))) - 46*encEase(encSeg(t,Q.weigh[0],1.25)));
  if (ph==='out' || ph==='ask') return; // the table under the scene holds the measurements
  function active(k){ return t>=Q[k][0] && t<Q[k][1]+(k==='tag'?0:.12); }
  function prog(k){ return encEase(encSeg(t,Q[k][0],Q[k][0]+(Q[k][1]-Q[k][0])*.7)); }
  if (active('foot')){
    var fp=prog('foot'), fx1=X+A.foot.x1, fx2=X+A.foot.x2;
    cx.fillStyle='rgba(242,193,74,.55)'; cx.fillRect(fx1-1,FEET-5,fx2-fx1+2,6);
    encRuler(fx1,FEET+5,fx2,FEET+5,fp); encLens(art,(A.foot.x1+A.foot.x2)/2,A.base-3,206,134,21,encSeg(t,Q.foot[0],Q.foot[0]+.4)); encChip(TOES[e.sp.c]?116:150,128,Math.round(e.hfl*fp)+' מ"מ'+(TOES[e.sp.c]&&fp>.9? ', '+TOES[e.sp.c]+' אצבעות' : ''));
  }
  if (active('tail')){
    var tp=prog('tail'), lx=A.tail.x1+(A.tail.midx-A.tail.x1)*Math.min(1,tp*2), ly=A.tail.y1+(A.tail.midy-A.tail.y1)*Math.min(1,tp*2);
    if (tp>.5){ lx=A.tail.midx+(A.tail.x2-A.tail.midx)*(tp*2-1); ly=A.tail.midy+(A.tail.y2-A.tail.midy)*(tp*2-1); }
    cx.strokeStyle='#f2c14a'; cx.lineWidth=1; cx.beginPath(); cx.arc(X+lx,Y+ly,8,0,7); cx.stroke();
    encLens(art,lx,ly,206,134,21,encSeg(t,Q.tail[0],Q.tail[0]+.25)); if (tp>.6) encChip(110,128,e.tail);
  }
  if (active('sex')) encChip(X+A.belly.x-14,FEET+20,e.sex==='M'?'זכר':'נקבה');
  if (t>=Q.tag[0]){
    var sw=encEase(encSeg(t,Q.tag[0],Q.tag[0]+.6)), lit=t>=Q.tag[0]+.65, rx=X+A.back.x+14, ry=Y+A.back.y-26+26*0-18*(1-sw);
    if (ph==='measure'){ encReader(Math.min(188,rx),Math.max(2,Math.round(ry)),lit,lit? e.tag.slice(0,Math.max(1,Math.ceil(encSeg(t,Q.tag[0]+.65,Q.tag[1]-.2)*6))) : '');
      if (lit && t<Q.tag[0]+1.1){ cx.strokeStyle='rgba(255,217,160,.9)'; cx.lineWidth=1; for (var q=1;q<4;q++){ cx.beginPath(); cx.arc(X+A.back.x+6,Y+A.back.y+2,q*4+((clock*20)%4),2.2,4.1); cx.stroke(); } if (!e.snd.beep){ e.snd.beep=1; sfx('beep'); } } }
  }
  encCard(e,t);
  if (ph==='measure'){
    var c=encCx, ht='Enter או הקשה: לדלג', f=encFont(8), hh=f+5;
    c.save(); c.font='500 '+f+'px Rubik, sans-serif'; c.direction='rtl'; var hw=Math.ceil(c.measureText(ht).width)+8;
    c.fillStyle='#2a1d14'; c.fillRect(4,H-hh-3,hw,hh); c.fillStyle='#fbf1dc'; c.textAlign='center'; c.textBaseline='middle'; c.fillText(ht,4+hw/2,H-3-hh/2);
    c.restore();
  }
}

/* ---------- rendering ---------- */
function render(dt){
  if (enc){ drawEncounter(dt); return; }
  encCv.hidden=true;
  var z=cam.z, vw=W/z, vh=H/z;
  var fx = cam.target? cam.target.x : player.x+8, fy = cam.target? cam.target.y : player.y+8;
  var k = Math.min(1, dt*(cam.target?3:10));
  cam.x += (fx-cam.x)*k; cam.y += (fy-cam.y)*k; cam.z += (cam.tz-cam.z)*Math.min(1,dt*3);
  var ox = Math.round(Math.max(0, Math.min(MW*16-vw, cam.x - vw/2))), oy = Math.round(Math.max(0, Math.min(MH*16-vh, cam.y - vh/2)));
  cx.setTransform(z,0,0,z,0,0); cx.imageSmoothingEnabled=false;
  cx.fillStyle='#2a1d14'; cx.fillRect(0,0,vw+1,vh+1);
  var x0=(ox/16)|0, y0=(oy/16)|0, x1=Math.min(MW-1, ((ox+vw)/16)|0), y1=Math.min(MH-1, ((oy+vh)/16)|0);
  cx.drawImage(GROUND_CV, ox, oy, Math.ceil(vw), Math.ceil(vh), 0, 0, Math.ceil(vw), Math.ceil(vh));
  var flow = ((clock*5)|0)%4, list=[];
  for (var y=y0;y<=Math.min(MH-1,y1+3);y++) for (var x=Math.max(0,x0-1);x<=Math.min(MW-1,x1+1);x++){
    var t=MAP[y*MW+x], v=VAR[y*MW+x];
    if (t===T.WATER||t===T.CREEK){ var rf=(flow+v*3)%4; if (t===T.CREEK || (getT(x-1,y)===T.WATER&&getT(x+1,y)===T.WATER)) cx.drawImage(ATLAS, t*16, ((4-flow+v)%4)*16, 16,16, x*16-ox, y*16-oy, 16,16); continue; }
    if (t===T.GATE && G.f.gate20 && x===gateOf(20).x && y===gateOf(20).y) t=T.GATE_OPEN;
    if (STANDS[t]) (function(o,x,y){ list.push({y:y*16+14, d:function(){ cx.drawImage(o.c, x*16+o.ox-ox, y*16+o.oy-oy); }}); })(standing(t,v,x,y),x,y);
  }
  // signs
  MARKS.forEach(function(m){ if (m.x<x0-1||m.x>x1+1||m.y<y0-1||m.y>y1+2) return; list.push({y:m.y*16+13, d:function(){ var sx=m.x*16-ox, sy=m.y*16-oy;
    cx.fillStyle='rgba(60,38,20,.28)'; cx.fillRect(sx+3,sy+14,12,2); cx.drawImage(signArt(),sx,sy-4);
    if (!G.marks[m.id]){ var s=((clock*4)|0)%4; cx.fillStyle='#fff6b0'; cx.fillRect(sx+13,sy-7+(s%2),1,3); cx.fillRect(sx+12,sy-6+(s%2),3,1); if (s>1) cx.fillRect(sx+2,sy-5,1,1); } }}); });
  // props, actors and the player, sorted by depth
  PROPS.forEach(function(p){ if (p.show && !p.show()) return; var img=propArt(p.kind, clock*8), at=PROP_AT[p.kind]||[0,0]; if (!img) return; var fy=p.solid.length? (p.solid[p.solid.length-1][1]+1)*16-2 : p.y+at[1]+img.height;
    list.push({y:fy, d:function(){ if (p.kind!=='car'){ cx.fillStyle='rgba(60,38,20,.25)'; cx.fillRect(p.x+at[0]+3-ox, p.y+at[1]+img.height-3-oy, img.width-4, 3); } cx.drawImage(img, p.x+at[0]-ox, p.y+at[1]-oy); }}); });
  STORY.items().forEach(function(it){ list.push({y:it.y*16, d:function(){ var s=((clock*5)|0)%4, sx=it.x*16-ox, sy=it.y*16-oy; cx.fillStyle='#f3efe0'; cx.fillRect(sx+4,sy+7,8,6); cx.fillStyle='#9fb0bf'; cx.fillRect(sx+4,sy+9,8,1); cx.fillStyle='#fff6b0'; cx.fillRect(sx+2+s,sy+3,2,2); }}); });
  Object.keys(ACT).forEach(function(k){ var a=ACT[k]; if (!a.on) return; list.push({y:a.y+16, d:function(){ drawActor(a, a.x-ox, a.y-oy); }}); });
  list.push({y:player.y+16.5, d:function(){ drawPerson(person('noy', player.dir, player.moving?player.step:0, player.talk), player, player.x-ox, player.y-oy); }});
  list.sort(function(a,b){ return a.y-b.y; }).forEach(function(o){ o.d(); });
  cx.setTransform(1,0,0,1,0,0);
  if (night>0) nightLight(ox,oy,z);
  if (rain>0){ if (drops.length<120) for (var i=0;i<6;i++) drops.push([Math.random()*W, -5, 140+Math.random()*60]);
    cx.strokeStyle='rgba(190,215,240,'+(.5*rain)+')'; cx.beginPath(); drops.forEach(function(d){ d[1]+=d[2]*dt; d[0]-=d[2]*dt*.25; cx.moveTo(d[0],d[1]); cx.lineTo(d[0]+2,d[1]-6); }); cx.stroke(); drops=drops.filter(function(d){ return d[1]<H+6; }); }
  if (G.flash>0){ cx.fillStyle='rgba(255,255,255,'+G.flash+')'; cx.fillRect(0,0,W,H); G.flash-=dt*2.5; }
  if (G.fade!=null){ cx.fillStyle='rgba(20,12,8,'+G.fade+')'; cx.fillRect(0,0,W,H); }
}
var NIGHT_CV=null;
// Night is a dark layer with holes of light: the camp fire, and the head lamps of whoever is out. A full moon keeps the desert readable, a new moon does not.
function nightLight(ox,oy,z){
  if (!NIGHT_CV) NIGHT_CV=mk(W,H); var n=NIGHT_CV.getContext('2d'), a=Math.min(.86,night*(.92-.42*moonLight()));
  n.globalCompositeOperation='source-over'; n.clearRect(0,0,W,H); n.fillStyle='rgba(14,20,58,'+a.toFixed(3)+')'; n.fillRect(0,0,W,H);
  n.globalCompositeOperation='destination-out';
  function hole(px,py,r,s){ var X=(px-ox)*z, Y=(py-oy)*z; r*=z; if (X<-r||Y<-r||X>W+r||Y>H+r) return; var g=n.createRadialGradient(X,Y,1,X,Y,r); g.addColorStop(0,'rgba(0,0,0,'+s+')'); g.addColorStop(.5,'rgba(0,0,0,'+(s*.55)+')'); g.addColorStop(1,'rgba(0,0,0,0)'); n.fillStyle=g; n.fillRect(X-r,Y-r,r*2,r*2); }
  var fl=Math.sin(clock*9)*2+Math.sin(clock*23), fire=PROPS.filter(function(p){ return p.kind==='fire'; })[0];
  if (fire && !(rain>.7)) hole(fire.x+8,fire.y+6,62+fl,.95); hole(player.x+8,player.y+4,34,.75);
  Object.keys(ACT).forEach(function(k){ var q=ACT[k]; if (q.on && !q.crit) hole(q.x+8,q.y+4,26,.6); });
  cx.drawImage(NIGHT_CV,0,0);
  if (fire && !(rain>.7)){ var FX=(fire.x+8-ox)*z, FY=(fire.y+6-oy)*z, gg=cx.createRadialGradient(FX,FY,1,FX,FY,56*z); gg.addColorStop(0,'rgba(255,170,80,'+(.3*night).toFixed(3)+')'); gg.addColorStop(1,'rgba(255,140,60,0)'); cx.fillStyle=gg; cx.fillRect(FX-56*z,FY-56*z,112*z,112*z); }
}
function drawPerson(img, a, sx, sy){ var bob = a.talk? (((clock*6)|0)%2) : 0; cx.fillStyle='rgba(60,38,20,.28)'; cx.fillRect(Math.round(sx+3),Math.round(sy+14),11,2); cx.fillRect(Math.round(sx+5),Math.round(sy+16),7,1); cx.drawImage(img, Math.round(sx-2), Math.round(sy-8-bob)); drawOver(a, sx, sy, a===player?'noy':a.id); }
function drawActor(a, sx, sy){
  if (!a.crit) return drawPerson(person(a.id, a.dir, a.step, a.talk), a, sx, sy);
  cx.fillStyle='rgba(60,38,20,.28)'; cx.fillRect(Math.round(sx+1),Math.round(sy+14),14,2);
  cx.drawImage(critter(a.id, a.dir, a.step), Math.round(sx-4), Math.round(sy-8-(a.talk? (((clock*6)|0)%2) : 0))); drawOver(a, sx, sy, a.id);
}
function drawOver(a, sx, sy, id){
  var up = a.crit? 19 : 23;
  if (a.talk) cx.drawImage(emoteArt('t'), Math.round(sx+4), Math.round(sy-up));
  else if (a.emo && a.emo.t>0) cx.drawImage(emoteArt(a.emo.e), Math.round(sx+4), Math.round(sy-up-(a.emo.t>1.2?1:0)));
}

/* ---------- loop ---------- */
function frame(ts){
  var dt = Math.min(.05, (ts - (t0||ts))/1000); t0=ts; clock+=dt;
  if (mode==='play'){
    fitView();
    if (enc && enc.phase==='measure' && pressed.A) skipMeasure();
    var wasDlg=dlg.on; updatePlayer(dt); updateFollowers(dt); dlgTick(dt);
    if (pressed.A && wasDlg && dlg.on) dlgAdvance();
    Object.keys(ACT).forEach(function(k){ var a=ACT[k]; if (a.emo) { a.emo.t-=dt; if (a.emo.t<=0) a.emo=null; } });
    if (player.emo){ player.emo.t-=dt; if (player.emo.t<=0) player.emo=null; }
    render(dt);
  }
  pressed={};
  requestAnimationFrame(frame);
}

/* ---------- menu: objective, field guide, archive, map ---------- */
var CHAPTERS = ['פתיחה: ערב של מלכודות','פרק 1: השורות הרטובות','פרק 2: המים שנראו רדודים','פרק 3: תגים בקניון','פרק 4: החלקה עם החורים הקטנים','פרק 5: מה קרה בעמק, ובאיזה סדר?','סיום: הלוח של כולם','אחרי הסוף'];
function openMenu(tab){ busy++; $('menu').hidden=false; menuTab(tab||'obj'); var sel=document.querySelector('#menuTabs [aria-selected=true]'); if (sel) sel.focus({preventScroll:true}); }
function closeMenu(){ $('menu').hidden=true; busy--; blur(); }
function blur(){ if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); }
function menuTab(t){
  document.querySelectorAll('#menuTabs button').forEach(function(b){ b.setAttribute('aria-selected', b.getAttribute('data-t')===t); });
  var body=$('menuBody'), h='';
  if (t==='obj'){
    h = '<h3>'+esc(CHAPTERS[G.ch]||'')+'</h3><p class="big">'+esc(G.obj||'')+'</p>'+
      '<p>מטבעות ידע: <b>'+G.coins+'</b>. מקבלים אותם על חידות, על זיהוי מכרסמים במלכודות ועל שלטים בנוף. בלוח הסוגיות שבמחנה הם פותחים סיפורים, סוגיות ותרחישים.</p>'+
      '<p>נקודות: <b>'+(G.score||0).toLocaleString('en-US')+'</b> · '+esc(rank().name)+'. נקודות לא מבזבזים: הן מצטברות על כל פרק, חידה, זיהוי ושלט.</p>'+
      '<p>חברי הצוות איתך: '+(G.party.length? G.party.map(function(p){return esc(NAMES[p]);}).join(', ') : 'אף אחד עדיין')+'.</p>'+
      '<p class="keys for-touch">גררי את הג׳ויסטיק, או כל מקום על המסך: הליכה · הקשה קצרה או ״פעולה״: דיבור והבא</p>'+
      '<p class="keys for-keys">חצים או WASD: הליכה · רווח או Enter: דיבור והבא · X או Esc: היומן · בחלונות: חצים כדי לעבור בין כפתורים, Enter לבחירה, ומספר בוחר תשובה</p>';
  } else if (t==='guide'){
    var seen=SPECIES.filter(function(s){ return G.guide[s.c]; });
    if (!G.guide[guideSel]) guideSel=null;
    h = '<div class="guide"><div class="g-list"><h3>נצפו '+seen.length+' מתוך '+SPECIES.length+' מינים</h3><div class="g-grid">'+SPECIES.map(function(s){ var on=G.guide[s.c];
      return '<'+(on? 'button type="button" data-g="'+s.c+'"' : 'div')+' class="g-sp'+(on?'':' unk')+'"><canvas data-sp="'+s.c+'" width="96" height="80" aria-hidden="true"></canvas><span>'+(on? esc(s.he) : 'עוד לא נצפה')+'</span></'+(on?'button':'div')+'>'; }).join('')+'</div></div><div class="g-side"></div></div>';
  } else if (t==='arch'){
    var own = ARCHIVE.filter(function(a){ return G.unlocked[a.id]; });
    h = '<h3>הארכיון שלך: '+own.length+' מתוך '+ARCHIVE.length+'</h3><p>פותחים פריטים חדשים בלוח הסוגיות שבמחנה, ליד בניין התחנה.</p>'+
      (own.length? '<div class="arch">'+own.map(function(a){ return '<button data-a="'+a.id+'">'+esc(a.title)+'</button>'; }).join('')+'</div>' : '');
  } else if (t==='map'){
    h = '<h3>מפת העמק</h3><canvas id="mini" width="'+MW*3+'" height="'+MH*3+'"></canvas><p class="small">הנקודה האדומה: את. הצהובות: שלטים שעוד לא קראת. המפה מסוגננת ואינה בקנה מידה.</p>';
  } else if (t==='lab'){
    h = labTab();
  } else if (t==='skills'){
    h = skillsTab();
  } else if (t==='opt'){
    h = '<h3>הגשה למורה</h3><p>היומן רושם בדפדפן הזה כל רמז, טעות והצלחה, והוא לא נמחק בהתחלה מחדש. כדי להגיש, כתבו את שמכם והורידו קובץ.</p>'+
      '<div class="submit"><label for="optName">שם להגשה</label><input id="optName" autocomplete="name" maxlength="60"><button class="go" id="optExport">הורדת היומן</button></div><p id="optExported" aria-live="polite"></p>'+
      '<h3>הגדרות</h3><div class="plain"><button id="optMute">'+(muted?'הפעלת קולות':'השתקת קולות')+'</button><button id="optReset">התחלה מחדש</button></div><p class="small">המשחק נשמר בדפדפן הזה בלבד.</p>';
  }
  body.innerHTML=h; body.scrollTop=0; body.className='body tab-'+t;
  body.querySelectorAll('canvas[data-sp]').forEach(paintSpecies);
  if (t==='guide') guideBind(body);
  body.querySelectorAll('[data-a]').forEach(function(b){ b.onclick=function(){ readArchive(b.getAttribute('data-a')); }; });
  body.querySelectorAll('[data-lab]').forEach(function(b){ b.onclick=function(){ var id=b.getAttribute('data-lab'); closeMenu(); labOpen(id).then(function(){ openMenu('lab'); }); }; });
  if (t==='map') drawMini();
  if (t==='opt'){ $('optExport').onclick=function(){ var n=$('optName').value.trim(); if (!n){ $('optExported').textContent='כתבו קודם שם.'; $('optName').focus(); return; } $('optExported').textContent='הורד קובץ עם '+TRACK.exportFile(n)+' רשומות.'; }; $('optMute').onclick=function(){ muted=!muted; menuTab('opt'); }; $('optReset').onclick=function(){ $('optReset').textContent='בטוח? לחצי שוב'; $('optReset').onclick=function(){ try{localStorage.removeItem(SAVE_KEY);}catch(e){} location.reload(); }; }; }
}
// A species that was not seen yet is drawn as a silhouette.
function paintSpecies(c){
  var s=speciesBy(c.getAttribute('data-sp')), x=c.getContext('2d'); x.imageSmoothingEnabled=false; x.drawImage(rodentArt(s),0,0);
  if (!G.guide[s.c]){ x.globalCompositeOperation='source-in'; x.fillStyle='#8b7a5e'; x.fillRect(0,0,c.width,c.height); x.globalCompositeOperation='source-over'; }
}
// The field guide: every species in one grid. Details open at the side, or under the tapped row on a phone.
var guideSel=null, guideWide=null;
function guideBind(body){
  guideWide = window.matchMedia('(min-width:900px),(orientation:landscape) and (min-width:640px)').matches;
  if (!guideSel && guideWide){ var f=SPECIES.filter(function(s){ return G.guide[s.c]; })[0]; if (f) guideSel=f.c; }
  body.querySelectorAll('[data-g]').forEach(function(b){ b.onclick=function(){ var c=b.getAttribute('data-g'); guideSel = (!guideWide && guideSel===c)? null : c; guideShow(body, true); }; });
  guideShow(body);
}
function guideShow(body, move){
  var old=body.querySelector('.g-info'), side=body.querySelector('.g-side'); if (old) old.remove();
  body.querySelectorAll('[data-g]').forEach(function(b){ b.setAttribute('aria-pressed', b.getAttribute('data-g')===guideSel); });
  if (!guideSel){ side.innerHTML='<p class="g-none">מין שתמצאי במלכודת אימון יופיע כאן בצבע, עם המידות והסימנים שלו.</p>'; return; }
  side.innerHTML='';
  var s=speciesBy(guideSel), g=G.guide[guideSel], d=document.createElement('div'); d.className='g-info'; d.setAttribute('aria-live','polite');
  function row(k,v){ return '<div><dt>'+k+'</dt><dd>'+v+'</dd></div>'; }
  d.innerHTML='<canvas data-sp="'+s.c+'" width="96" height="80" aria-hidden="true"></canvas><div class="g-tx"><h3>'+esc(s.he)+'</h3><p class="g-en"><bdi dir="ltr">'+esc(spEn(s.c))+', '+s.c+'</bdi><bdi dir="ltr"><em>'+esc(s.sci)+'</em></bdi></p><dl>'+
    row('משקל ממוצע', s.w+' גרם')+row('כף רגל אחורית', s.h+' מ"מ')+row('לכידות, 2016 עד 2026', s.n.toLocaleString('en-US'))+row('זיהית נכון', g.ok+' מתוך '+g.seen)+'</dl>'+
    '<p><b>סימן מזהה:</b> '+esc(s.marks)+'.</p><p>'+esc(s.fact)+'</p></div>';
  if (guideWide) side.appendChild(d); else { var b=body.querySelector('[data-g="'+guideSel+'"]'); b.parentNode.insertBefore(d, b.nextSibling); }
  paintSpecies(d.querySelector('canvas'));
  if (move && !guideWide) d.scrollIntoView({block:'nearest'});
}
window.addEventListener('resize', function(){ var b=document.querySelector('#menuBody.tab-guide'); if (b && !$('menu').hidden && b.querySelector('.guide')) guideBind(b); });
function drawMini(){
  var c=$('mini'), x=c.getContext('2d'), col={};
  col[T.SAND]='#e9c88f'; col[T.GRASS]='#c2b05c'; col[T.WATER]='#4f7ea6'; col[T.GRAVEL]='#cdb79a'; col[T.PATH]='#d9a66a'; col[T.CLIFF]='#c4572c'; col[T.CLIFFTOP]='#e07c46'; col[T.PINE]='#2e5d3b'; col[T.MEADOW]='#86a552'; col[T.FLOWER]='#86a552'; col[T.CREEK]='#5c9ec3'; col[T.SYC]='#62853a';
  col[T.ROOF]='#9c4a2c'; col[T.ROOF2]='#5d6b74'; col[T.WALL]='#efe2c8'; col[T.WINDOW]='#efe2c8'; col[T.DOOR]='#6b4426'; col[T.PLOT]='#e3c088'; col[T.MOUND]='#cfa872'; col[T.BRIDGE]='#a0754a';
  for (var y=0;y<MH;y++) for (var i=0;i<MW;i++){ var t=MAP[y*MW+i]; x.fillStyle = col[t] || (t>=12&&t<=15?'#5c5f63': (t===T.BUSH||t===T.MESQ||t===T.CHOLLA||t===T.OCO||t===T.YUCCA)?'#9aa25a':(t===T.ROCK?'#a88b6c':'#e9c88f')); x.fillRect(i*3,y*3,3,3); }
  MARKS.forEach(function(m){ if (!G.marks[m.id]){ x.fillStyle='#f2d14a'; x.fillRect(m.x*3-1,m.y*3-1,5,5);} });
  x.fillStyle='#d32'; x.fillRect(player.tx*3-2, player.ty*3-2, 7,7);
}

/* ---------- archive: the board at the camp ---------- */
function openArchive(){
  busy++; $('menu').hidden=false; document.querySelectorAll('#menuTabs button').forEach(function(b){ b.setAttribute('aria-selected','false'); });
  var body=$('menuBody'); body.className='body tab-arch'; body.scrollTop=0; var kinds={story:'סיפור',issue:'סוגיה',scenario:'תרחיש'};
  body.innerHTML = '<h3>לוח הסוגיות והסיפורים</h3><p>יש לך <b>'+G.coins+'</b> מטבעות ידע. כל פריט שפותחים נשמר בארכיון, ואפשר לחזור אליו מהיומן.</p><div class="board">'+
    ARCHIVE.map(function(a){ var own=G.unlocked[a.id];
      return '<button data-b="'+a.id+'" class="'+(own?'own':'')+'"><span class="kind">'+kinds[a.kind]+'</span><b>'+esc(a.title)+'</b><span>'+(own?'פתוח · לקריאה':'עולה '+a.cost+' מטבעות')+'</span></button>'; }).join('')+'</div>';
  body.querySelectorAll('[data-b]').forEach(function(b){ b.onclick=function(){ var a=ARCHIVE.filter(function(q){return q.id===b.getAttribute('data-b');})[0];
    if (!G.unlocked[a.id]){ if (G.coins<a.cost){ toast('חסרים '+(a.cost-G.coins)+' מטבעות. שלטים, מלכודות וחידות מביאים עוד.'); sfx('bad'); return; } G.coins-=a.cost; G.unlocked[a.id]=1; sfx('coin'); hud(); save(); }
    readArchive(a.id); }; });
}
function readArchive(id){
  var a=ARCHIVE.filter(function(q){return q.id===id;})[0], body=$('menuBody');
  body.innerHTML = '<h3>'+esc(a.title)+'</h3>'+a.text.map(function(p){ return '<p>'+esc(p)+'</p>'; }).join('')+(a.chart? chartHTML(a.chart):'')+
    '<div class="q"><p><b>'+esc(a.q.ask)+'</b></p>'+a.q.opts.map(function(o,i){ return '<button data-q="'+i+'">'+esc(o)+'</button>'; }).join('')+'<p class="fb" id="qfb" aria-live="polite"></p></div>';
  body.querySelectorAll('[data-q]').forEach(function(b){ b.onclick=function(){ var i=+b.getAttribute('data-q'); $('qfb').textContent=a.q.fb[i];
    if (a.q.ok<0 || i===a.q.ok){ sfx('ok'); b.classList.add('ok'); if (!G.f['q_'+a.id]){ G.f['q_'+a.id]=1; coin(1,'שאלת ארכיון'); } } else { sfx('bad'); b.classList.add('no'); } }; });
  body.scrollTop=0;
}
function chartHTML(kind){
  var rows=[], max=1, unit='';
  if (kind==='ds'){ [1977,1978,1980,1982,1985,1988,1990,1994,1998,2008,2016,2024].forEach(function(y){ rows.push([y, DATA.ds[y]]); }); unit='לכידות של '+spName('DS'); }
  if (kind==='pb'){ Object.keys(DATA.pb).forEach(function(y){ rows.push([y, DATA.pb[y]]); }); unit='לכידות של '+spName('PB'); }
  if (kind==='long'){ [1977,1982,1987,1994,1997,2003,2007,2010,2015,2019,2020,2023,2024,2025].forEach(function(y){ rows.push([y, DATA.long[y], y==2025?'low':(y==2010?'low2':'')]); }); unit='לכידות לסבב (מספר הלכידות בשנה חלקי מספר הסבבים)'; }
  if (kind==='season'){ ['ינו','פבר','מרץ','אפר','מאי','יוני','יולי','אוג','ספט','אוק','נוב','דצמ'].forEach(function(m,i){ rows.push([m, DATA.dmMonth[i], '', DATA.ppMonth[i]]); }); unit='ממוצע לכידות לסבב לפי חודש: '+spLabel('DM')+' (כתום), '+spLabel('PP')+' (כחול)'; }
  rows.forEach(function(r){ max=Math.max(max, r[1], r[3]||0); });
  return '<div class="chart"><p class="small"><bdi>'+esc(unit)+'</bdi></p>'+rows.map(function(r){ return '<div class="row"><span>'+r[0]+'</span><div><i class="'+(r[2]||'')+'" style="width:'+(r[1]/max*100).toFixed(1)+'%"></i>'+(r[3]!=null?'<i class="b2" style="width:'+(r[3]/max*100).toFixed(1)+'%"></i>':'')+'</div><b>'+(kind==='long'? r[1].toFixed(1) : r[1])+(r[3]!=null?' · '+r[3]:'')+'</b></div>'; }).join('')+'</div>';
}

/* ---------- start ---------- */
function start(cont){
  audio(); $('title').hidden=true; $('game').classList.add('playing'); mode='play';
  var s = cont? load() : null;
  if (s){ ['f','coins','score','lab','unlocked','guide','marks','cards','party','obj','ch'].forEach(function(k){ if (s[k]!=null) G[k]=s[k]; }); G.px=s.px; G.py=s.py; G.dir=s.dir; }
  buildWorld(!G.f.ch2done);
  player.x=G.px; player.y=G.py; player.tx=Math.round(G.px/16); player.ty=Math.round(G.py/16); player.dir=G.dir||'d';
  cam.x=player.x; cam.y=player.y; hud();
  STORY.restore();
  G.party.forEach(function(id,i){ var a=actor(id); a.on=true; a.x=player.x; a.y=player.y; });
  if (!G.f.started) STORY.prologue();
}
window.addEventListener('load', function(){
  cv=$('screen'); cx=cv.getContext('2d'); cx.imageSmoothingEnabled=false; buildAtlas(); bindPad(); bindRest();
  encCv=$('encLabels'); encCx=encCv.getContext('2d');
  cv.addEventListener('pointerdown', function(){ skipMeasure(); });
  var s=load(); if (s && s.f && s.f.started){ $('btnCont').hidden=false; }
  $('btnNew').onclick=function(){ try{ if (!$('btnCont').hidden && !confirmNew()) return; }catch(e){} G={ f:{}, coins:0, score:0, lab:{}, unlocked:{}, guide:{}, marks:{}, cards:{}, party:[], obj:'', ch:0, px:62*16, py:52*16, dir:'d' }; start(false); };
  $('btnCont').onclick=function(){ start(true); };
  document.querySelectorAll('#menuTabs button').forEach(function(b){ b.onclick=function(){ menuTab(b.getAttribute('data-t')); }; });
  $('menuClose').onclick=closeMenu;
  $('btnMenu').onclick=function(){ if (mode==='play' && !busy) openMenu(); };
  $('btnPts').onclick=function(){ if (mode==='play' && !busy) openMenu('lab'); };
  hud(); drawTitleArt();
  requestAnimationFrame(frame);
});
var newArmed=false;
function confirmNew(){ if (newArmed) return true; newArmed=true; $('btnNew').textContent='המשחק השמור יימחק. לחצי שוב'; return false; }
function drawTitleArt(){
  var c=$('titleArt'), x=c.getContext('2d'); x.imageSmoothingEnabled=false; x.drawImage(titleBackdrop(),0,0);
  function put(o,a,b){ x.drawImage(o.c,a+o.ox,b+o.oy); }
  put(objArt(T.OCO,1),16,122); put(objArt(T.YUCCA,0),208,120); put(objArt(T.BUSH,1),40,112); put(objArt(T.CHOLLA,2),186,112); put(objArt(T.BUSH,3),2,140); put(objArt(T.ROCK,1),222,138);
  [80,102,124,146].forEach(function(p){ x.fillStyle='rgba(16,18,46,.4)'; x.fillRect(p-7,144,16,3); });
  x.drawImage(person('sahar','r',0,false),70,122); x.drawImage(person('tamar','d',0,false),92,120); x.drawImage(person('noy','d',0,true),114,122); x.drawImage(person('dor','l',0,false),136,122);
  x.drawImage(critter('kaf','l',0),160,124); x.drawImage(critter('neta','r',0),44,126); x.drawImage(propArt('trap'),188,138);
}
