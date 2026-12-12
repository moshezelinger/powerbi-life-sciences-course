/* Lilot Malkodet: the species card in the field guide.
   A small stage where the animal moves the way its group moves, its measurements,
   and four questions about it, each answered with a real chart from the cube. */
var SPA = null;
function spStop(){ if (SPA){ cancelAnimationFrame(SPA.raf); SPA=null; } }

var SP_BEH = {
  kr: 'מתקדמת בקפיצות על הרגליים האחוריות, והזנב הארוך שומר על שיווי המשקל. לחצי עליה.',
  pm: 'מתרוצץ קרוב לקרקע ועוצר לרחרח זרעים. לחצי עליו.',
  gm: 'טורף קטן. עכברי חגבים מייללים בלילה, ממש כמו זאבים קטנים. לחצי עליו.',
  cm: 'רץ בין השיחים ועוצר להקשיב. לחצי עליו.',
  hm: 'קטן וקל, זז בריצות קצרות. לחצי עליו.',
  wr: 'גדולה ואיטית יותר, ובודקת כל דבר בדרך. לחצי עליה.'
};

/* ---------- the stage ---------- */
function spStage(cv, s){
  spStop();
  var x=cv.getContext('2d'), art=rodentArt(s), grp=RGROUP[s.c]||'pm', W=cv.width, H=cv.height, GY=H-7;
  var a={ x:W/2-24, y:0, vy:0, vx:0, dir:1, st:'rest', t:.8, hops:0, bob:0, clock:0, dust:[], notes:[] };
  var speed = grp==='wr'? 20 : (grp==='hm'? 46 : 36), bg=spStageBg(W,H,GY);
  x.imageSmoothingEnabled=false;
  function dust(n){ for (var i=0;i<n;i++) a.dust.push({x:a.x+24+(Math.random()-.5)*20, y:GY-1, vx:(Math.random()-.5)*30, vy:-Math.random()*18, t:.5}); }
  function leap(big){ a.st='air'; a.vy=-(big? 92 : 70); a.vx=a.dir*(big? 60 : 48);
    if (a.x+a.vx*1.4<2 || a.x+a.vx*1.4>W-50){ a.dir*=-1; a.vx*=-1; } }
  function next(){
    if (FX_CALM){ a.st='rest'; a.t=99; return; }
    if (grp==='kr'){ a.hops=1+Math.floor(Math.random()*3); if (Math.random()<.5) a.dir*=-1; leap(false); return; }
    if (Math.random()<.3){ a.st='sniff'; a.t=.8+Math.random()*.8; return; }
    a.st='run'; a.tx=4+Math.random()*(W-56); a.dir = a.tx>a.x? 1 : -1;
  }
  cv.onclick=function(){ audio();
    if (grp==='gm'){ a.st='howl'; a.t=1.3; a.y=0; sfx('howl'); for (var i=0;i<3;i++) a.notes.push({x:a.x+(a.dir>0?36:6), y:GY-40, t:1.2+i*.25, d:i*.25}); return; }
    if (grp==='kr'){ a.hops=1; sfx('hop'); leap(true); return; }
    sfx('squeak'); a.st='air'; a.vy=-55; a.vx=0;
  };
  function update(dt){
    a.clock+=dt;
    if (a.st==='rest' || a.st==='sniff'){ a.t-=dt; a.bob = a.st==='sniff'? (Math.sin(a.clock*22)>0?1:0) : 0; if (a.t<=0) next(); }
    else if (a.st==='run'){ a.x+=a.dir*speed*dt; a.bob=Math.sin(a.clock*34)>0?1:0; if ((a.dir>0 && a.x>=a.tx) || (a.dir<0 && a.x<=a.tx)){ a.st='rest'; a.t=.5+Math.random()*1.2; a.bob=0; } }
    else if (a.st==='air'){ a.vy+=260*dt; a.y+=a.vy*dt; a.x=Math.max(2,Math.min(W-50,a.x+a.vx*dt));
      if (a.y>=0){ a.y=0; dust(grp==='kr'?5:2); if (grp==='kr' && Math.abs(a.vy)>85) sfx('land');
        if (grp==='kr' && --a.hops>0){ a.st='pause'; a.t=.12; } else { a.st='rest'; a.t=.6+Math.random()*1.4; } } }
    else if (a.st==='pause'){ a.t-=dt; if (a.t<=0) leap(false); }
    else if (a.st==='howl'){ a.t-=dt; if (a.t<=0){ a.st='rest'; a.t=.8; } }
    a.dust=a.dust.filter(function(p){ p.t-=dt; p.x+=p.vx*dt; p.y+=p.vy*dt; p.vy+=40*dt; return p.t>0; });
    a.notes=a.notes.filter(function(n){ if (n.d>0){ n.d-=dt; return true; } n.t-=dt; n.y-=14*dt; n.x+=Math.sin(n.t*8)*.4; return n.t>0; });
  }
  function draw(){
    x.drawImage(bg,0,0);
    var lift=-a.y, sw=Math.max(10, 30-lift*.35);
    x.fillStyle='rgba(60,35,20,.28)'; x.beginPath(); x.ellipse(Math.round(a.x+24), GY+1, sw/2, 2.5, 0, 0, Math.PI*2); x.fill();
    var px=Math.round(a.x), py=Math.round(GY-37+a.y-a.bob);
    x.save();
    if (a.dir<0){ x.translate(px+48,0); x.scale(-1,1); px=0; }
    if (a.st==='howl'){ x.translate(px+12, py+38); x.rotate(-.42); x.drawImage(art, -12, -38); }
    else x.drawImage(art, px, py);
    x.restore();
    x.fillStyle='#e9c88f'; a.dust.forEach(function(p){ x.globalAlpha=Math.min(1,p.t*2); x.fillRect(Math.round(p.x),Math.round(p.y),2,2); }); x.globalAlpha=1;
    x.fillStyle='#fff6e0'; x.font='bold 11px Rubik, sans-serif'; a.notes.forEach(function(n){ if (n.d>0) return; x.globalAlpha=Math.min(1,n.t); x.fillText('♪', Math.round(n.x), Math.round(n.y)); }); x.globalAlpha=1;
  }
  var last=performance.now();
  function frame(now){ if (!SPA || !document.body.contains(cv)){ spStop(); return; } var dt=Math.min(.05,(now-last)/1000); last=now; update(dt); draw(); SPA.raf=requestAnimationFrame(frame); }
  SPA={ raf:requestAnimationFrame(frame) }; draw();
}
function spStageBg(W,H,GY){
  var c=mk(W,H), x=c.getContext('2d'), g=x.createLinearGradient(0,0,0,GY);
  g.addColorStop(0,'#2b2550'); g.addColorStop(.7,'#8a4a5c'); g.addColorStop(1,'#e08a52'); x.fillStyle=g; x.fillRect(0,0,W,GY);
  var r=mseed(7); x.fillStyle='#fff6e0'; for (var i=0;i<22;i++) x.fillRect(Math.floor(r()*W), Math.floor(r()*GY*.55), 1, 1);
  x.fillStyle='#6d3a3e'; x.beginPath(); x.moveTo(0,GY-10); for (var k=0;k<=W;k+=8) x.lineTo(k, GY-10-Math.round(Math.abs(Math.sin(k*.035))*9+r()*3)); x.lineTo(W,GY); x.lineTo(0,GY); x.fill();
  x.fillStyle='#d9b27a'; x.fillRect(0,GY-2,W,H-GY+2); x.fillStyle='#e9c88f'; x.fillRect(0,GY-2,W,1);
  x.fillStyle='#b8925c'; for (i=0;i<26;i++) x.fillRect(Math.floor(r()*W), GY+1+Math.floor(r()*(H-GY-1)), 2, 1);
  x.fillStyle='#6f7d3c'; [[14,GY-2],[W-22,GY-2],[W*.55|0,GY-2]].forEach(function(p){ x.fillRect(p[0],p[1]-5,1,5); x.fillRect(p[0]-2,p[1]-3,1,3); x.fillRect(p[0]+2,p[1]-4,1,4); });
  return c;
}

/* ---------- the card ---------- */
var SPQ = [
  { id:'year',  he:'באילו שנים?', st:{v:'rate', x:'year', vis:'col'},
    note:'שיעור ולא ספירה: כך שנה עם פחות לילות לכידה לא נראית חלשה סתם. ומה קרה בשנה הגבוהה? הגרף לא יודע. בשביל זה צריך עוד נתון, כמו גשם.' },
  { id:'month', he:'באיזו עונה?', st:{v:'rate', x:'month', vis:'col'},
    note:'כל השנים יחד. האם זה אותו דפוס בכל שנה? כדי לבדוק, גררי שנה למקרא בשאלה משלך.' },
  { id:'tr',    he:'באיזו חלקה?', st:{v:'rate', x:'treatment', vis:'bar'},
    note:'סוג החלקה נקבע בניסוי. לכן הבדל גדול בין סוגי החלקות רומז על סיבה, ולא רק על קשר.' },
  { id:'long',  he:'מאז 1977',    st:{ds:'long', v:'rate', x:'year', vis:'line'},
    note:'49 שנים. מה שנראה כמו מגמה בעשור אחד יכול להיות גל אחד מתוך כמה.' }
];
function spHighlight(st, res){
  var v=res.series[0].vals, cats=res.cats, hi=-1, lo=-1, zeros=0, n=0;
  for (var i=0;i<v.length;i++){ if (v[i]==null) continue; n++; if (hi<0 || v[i]>v[hi]) hi=i; if (lo<0 || v[i]<v[lo]) lo=i; if (!v[i]) zeros++; }
  if (hi<0 || !v[hi]) return 'אין אף לכידה בתקופה הזו.';
  var lab=function(i){ return dimLabel(st.x, cats[i]); };
  var t='הכי גבוה: <b>'+esc(String(lab(hi)))+'</b> ('+fmt(v[hi], st.v)+').';
  if (zeros>1) t+=' ב-'+zeros+' מתוך '+n+' '+({year:'השנים',month:'החודשים',treatment:'סוגי החלקות'}[st.x]||'')+' אין אף לכידה.';
  else t+=' הכי נמוך: <b>'+esc(String(lab(lo)))+'</b> ('+fmt(v[lo], st.v)+').';
  return t;
}
function speciesCard(code){
  var s=speciesBy(code), g=G.guide[code]||{seen:0,ok:0}, body=$('menuBody'), grp=RGROUP[code]||'pm', q=0;
  var name=esc(s.he);
  body.innerHTML =
    '<div class="spcard"><button class="back" id="spBack">→ חזרה למגדיר</button>'+
    '<canvas class="stage" id="spStage" width="200" height="64" aria-label="'+name+' בתנועה. לחיצה מפעילה אותו"></canvas>'+
    '<p class="small beh">'+esc(SP_BEH[grp])+'</p>'+
    '<h3>'+name+' <i>'+s.c+'</i></h3><p class="sci">'+esc(s.sci)+'</p>'+
    '<div class="stats"><div><b>'+s.w+'</b><span>גרם בממוצע</span><small dir="ltr">± '+s.ws+'</small></div><div><b>'+s.h+'</b><span>מ"מ כף רגל</span><small dir="ltr">± '+s.hs+'</small></div>'+
    '<div><b>'+s.n.toLocaleString('en-US')+'</b><span>לכידות</span><small>2016 עד 2026</small></div><div><b>'+g.ok+'/'+g.seen+'</b><span>זיהית נכון</span><small>במלכודות</small></div></div>'+
    '<p>'+esc(s.fact)+'</p>'+
    '<h4>ארבע שאלות על '+name+'</h4><div class="seg" id="spQ"></div>'+
    '<p class="bsent" id="spSent"></p><div class="cbox" id="spChart"></div><p class="sphi" id="spHi"></p><p class="small" id="spNote"></p>'+
    '<div class="spown"><b>ומה את רוצה לדעת?</b><p>נסחי שאלה עם מדד ושדה: "כמה ... בכל ...?". למשל, האם המשקל של '+name+' משתנה בין העונות?</p>'+
    (G.f.ch4done? '<button class="go" id="spOwn">לבנות שאלה משלך על '+name+'</button>' : '<p class="small">אחרי פרק 4 אפשר לבנות כאן גרף משלך, עם כל השדות.</p>')+'</div></div>';
  $('spBack').onclick=function(){ sfx('page'); menuTab('guide'); };
  if ($('spOwn')) $('spOwn').onclick=function(){ closeMenu(); runFree({f:{species:[code]}}); };
  var seg=$('spQ');
  SPQ.forEach(function(o,i){ var b=document.createElement('button'); b.textContent=o.he; b.onclick=function(){ q=i; tone(600,'triangle',.05,.04); show(); }; seg.appendChild(b); });
  function show(){
    var o=SPQ[q], st=newState(o.st); st.f={species:[code]}; st.fw=['species'];
    seg.querySelectorAll('button').forEach(function(b,i){ b.setAttribute('aria-pressed', i===q); });
    var res=query(st), box=$('spChart');
    $('spSent').innerHTML='<span>השאלה שהגרף עונה עליה</span>'+esc(questionFor(st));
    drawChart(box, st, res);
    $('spHi').innerHTML = res.err? '' : spHighlight(st, res);
    $('spNote').textContent=o.note;
  }
  show();
  spStage($('spStage'), s);
  body.scrollTop=0;
}
