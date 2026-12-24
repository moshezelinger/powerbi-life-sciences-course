// The chart builder: fields dragged into wells, as in Power BI, over the real data cube (cube.js).
// Also: Hebrew labels, the sentence "which question does this chart answer", charts in SVG,
// a drag helper shared with chapter 1, and step factories for research puzzles.

/* ---------- labels ---------- */
var MONTHS_HE = ['ינואר','פברואר','מרץ','אפריל','מאי','יוני','יולי','אוגוסט','ספטמבר','אוקטובר','נובמבר','דצמבר'];
var MONTHS_SH = ['ינו','פבר','מרץ','אפר','מאי','יוני','יולי','אוג','ספט','אוק','נוב','דצמ'];
var TREAT_HE = { control:'ביקורת', exclosure:'ניסוי', removal:'בלי מכרסמים' };
var TREAT_IN = { control:'בחלקות הביקורת', exclosure:'בחלקות הניסוי', removal:'בחלקות בלי מכרסמים' };
// Column headers: Hebrew first, the name in the file small underneath (the name students meet in Power BI).
var COLS_HE = { recordID:'מספר רשומה', date:'תאריך', period:'סבב', plot:'חלקה', species:'מין', sex:'זוויג', wgt:'משקל (גרם)', note1:'הערה', year:'שנה', month:'חודש', treatment:'טיפול' };
// One line per column (issue #16): what it measures, in what unit, and when it is empty.
var COLS_TIP = {
  recordID:'מספר שמזהה את השורה בקובץ. לא מודדים איתו כלום.',
  date:'היום שבו נבדקה המלכודת.',
  period:'מספר הסבב: כל הלילות של חודש אחד. מספר שלילי הוא סבב שלא היה חלק מהדגימה הרגילה.',
  plot:'מספר החלקה, מ-1 עד 24.',
  species:'קוד של שתי אותיות למין שנלכד. ריק כשהמלכודת נבדקה ולא נלכד בה כלום.',
  sex:'זכר (M) או נקבה (F). ריק כשלא קבעו.',
  wgt:'משקל החיה בגרמים. ריק כשהחיה לא נשקלה או כשלא נלכדה חיה.',
  note1:'הערה של צוות השטח.',
  year:'השנה של הסבב.',
  month:'החודש של הסבב, מ-1 עד 12.',
  treatment:'מה עשו בחלקה: ביקורת, ניסוי (גדר נגד מכרסמים גדולים) או בלי מכרסמים.'
};
function thead(cols){ return '<tr>'+cols.map(function(c){ var t=COLS_TIP[c]||''; return '<th tabindex="0" data-tip="'+t+'" aria-label="'+COLS_HE[c]+'. '+t+'">'+COLS_HE[c]+'<small>'+c+'</small></th>'; }).join('')+'</tr>'; }
// Hover, keyboard focus or a tap on a header writes its line under the table.
function colTip(e){
  var th=e.target.closest && e.target.closest('th[data-tip]'); if (!th) return;
  var box=th.closest('.scroll')||th.closest('table'), p=box.nextElementSibling;
  if (!p || !p.classList.contains('coltip')){ p=document.createElement('p'); p.className='coltip'; p.setAttribute('aria-live','polite'); box.parentNode.insertBefore(p, box.nextSibling); }
  p.innerHTML='<b>'+th.firstChild.textContent+'</b> <bdi dir="ltr">'+th.querySelector('small').textContent+'</bdi>: '+th.getAttribute('data-tip');
}
['mouseover','focusin','click'].forEach(function(ev){ document.addEventListener(ev, colTip); });
function spName(c){ if (c==='OTH') return 'מינים אחרים'; var s=speciesBy(c); return s? s.he : c; }
// A small picture of the species next to its name (issue #12). Cached as a data URL.
var THUMB = {};
function spThumb(c){ if (c==='OTH' || !speciesBy(c)) return ''; if (!THUMB[c]){ var t=mk(48,40); t.getContext('2d').drawImage(rodentArt(speciesBy(c)),0,0); THUMB[c]=t.toDataURL(); } return THUMB[c]; }
function spTag(c, full){ var u=spThumb(c); return (u?'<img class="th" src="'+u+'" alt="">':'')+'<span>'+esc(full===false? c : spName(c))+'</span>'; }

var FIELDS = {
  year:{he:'שנה', en:'year', kind:'d', all:'השנים'},
  month:{he:'חודש', en:'month', kind:'d', all:'החודשים'},
  species:{he:'מין', en:'species', kind:'d', all:'המינים'},
  treatment:{he:'טיפול', en:'treatment', kind:'d', all:'סוגי החלקות'},
  caps:{he:'לכידות', en:'COUNT(rows)', kind:'m'},
  animals:{he:'חיות שונות', en:'DISTINCTCOUNT(id)', kind:'m'},
  wgt:{he:'משקל ממוצע', en:'AVERAGE(wgt)', kind:'m'},
  rate:{he:'לכידות לחלקה בסבב', en:'COUNT ÷ בדיקות חלקה', kind:'m'}
};
var VIS = { col:'עמודות', bar:'פסים', line:'קו', card:'כרטיס', table:'טבלה' };
var VIS_ICO = { col:'cols', bar:'bar', line:'line', card:'kpi', table:'table' };
var WELLS = { v:['ערכים','מה מודדים?'], x:['ציר X','לפי מה מחלקים?'], lg:['מקרא','מה משווים בצבעים?'], f:['מסנן','על מי מסתכלים?'] };
// Colour follows the entity. Validated with the dataviz palette checker (all checks pass on white).
var PAL6 = ['#c4572c','#257de0','#00a07f','#d28e05','#6a4ce2','#e24d8b'];
var SP_COL = { DM:'#c4572c', PB:'#257de0', PP:'#00a07f', OT:'#d28e05', DO:'#6a4ce2', PE:'#e24d8b', DS:'#8a5a2b', NA:'#5d6b74', RM:'#257de0', PF:'#00a07f', OL:'#d28e05', OTH:'#8c8c8c' };
var TR_COL = { control:'#257de0', exclosure:'#c4572c', removal:'#6a4ce2' };

/* ---------- the data cube as rows ---------- */
var QROWS=null, QEFF=null, QDIST=null, QLONG=null, QLEFF=null;
function cubeRows(){
  if (QROWS) return; var y0=CUBE.y0, sp=CUBE.sp, tr=CUBE.tr;
  QROWS = CUBE.cells.map(function(c){ return {year:y0+c[0], month:c[1], species:sp[c[2]], treatment:tr[c[3]], n:c[4], ws:c[5], wn:c[6]}; });
  QEFF = CUBE.eff.map(function(e){ return {year:y0+e[0], month:e[1], treatment:tr[e[2]], e:e[3]}; });
  var d=CUBE.distinct;
  QDIST = {
    yst: d.yst.map(function(r){ return {year:y0+r[0], species:sp[r[1]], treatment:tr[r[2]], n:r[3]}; }),
    ys: d.ys.map(function(r){ return {year:y0+r[0], species:sp[r[1]], n:r[2]}; }),
    st: d.st.map(function(r){ return {species:sp[r[0]], treatment:tr[r[1]], n:r[2]}; }),
    s: d.s.map(function(r){ return {species:sp[r[0]], n:r[1]}; }),
    yt: d.yt.map(function(r){ return {year:y0+r[0], treatment:tr[r[1]], n:r[2]}; }),
    y: d.y.map(function(r){ return {year:y0+r[0], n:r[1]}; }),
    t: d.t.map(function(r){ return {treatment:tr[r[0]], n:r[1]}; }),
    all: [{n:d.all}]
  };
  QLONG = CUBE.long.cap.map(function(r){ return {year:r[0], species:sp[r[1]], n:r[2]}; });
  QLEFF = Object.keys(CUBE.long.eff).map(function(y){ return {year:+y, e:CUBE.long.eff[y]}; });
}
function range(a,b){ var r=[]; for (var i=a;i<=b;i++) r.push(i); return r; }
function dimVals(dim, ds){
  if (dim==='year') return ds==='long'? range(1977,2025) : range(2016,2026);
  if (dim==='month') return range(1,12);
  if (dim==='species') return CUBE.sp.slice();
  return CUBE.tr.slice();
}
function dimLabel(dim, v, short){
  if (dim==='month') return short? MONTHS_SH[v-1] : MONTHS_HE[v-1];
  if (dim==='species') return short? v : spName(v);
  if (dim==='treatment') return TREAT_HE[v];
  return String(v);
}
function newState(o){ var s={ds:'class', x:null, v:null, lg:null, f:{}, fw:[], vis:'col'}; o=o||{}; for (var k in o) s[k]= k==='f'? JSON.parse(JSON.stringify(o.f)) : o[k]; s.fw=Object.keys(s.f); return s; }
function passes(st, row, skip){ for (var d in st.f){ if (d===skip || !st.f[d] || !(d in row)) continue; if (st.f[d].indexOf(row[d])<0) return false; } return true; }
function partial(st, d){ var a=st.f[d]; return !!a && a.length < dimVals(d, st.ds).length; }

// Returns {cats, series:[{key, vals}], err}. err is a short code the builder explains.
function query(st){
  cubeRows();
  if (!st.v) return {err:'nov'};
  if (st.x && st.x===st.lg) return {err:'same'};
  var ds=st.ds, x=st.x, lg=st.lg, v=st.v;
  var used=[x,lg].filter(Boolean);
  if (ds==='long'){
    if (v!=='caps' && v!=='rate') return {err:'longm'};
    if (used.some(function(d){ return d!=='year' && d!=='species'; }) || partial(st,'month') || partial(st,'treatment')) return {err:'longd'};
  }
  var num={}, den={}, wsum={}, wcnt={};
  function key(r, sp){ return (x? (x==='species'&&sp? '*' : r[x]) : '_')+'|'+(lg? (lg==='species'&&sp? '*' : r[lg]) : '_'); }
  if (v==='animals'){
    if (used.indexOf('month')>=0 || partial(st,'month')) return {err:'amonth'};
    var needY = used.indexOf('year')>=0 || partial(st,'year'), needT = used.indexOf('treatment')>=0 || partial(st,'treatment');
    if (['year','treatment','species'].some(function(d){ return partial(st,d) && used.indexOf(d)<0 && st.f[d].length>1; })) return {err:'apart'};
    var needS = used.indexOf('species')>=0 || partial(st,'species');
    var tab = needS? (needY&&needT? QDIST.yst : needY? QDIST.ys : needT? QDIST.st : QDIST.s) : (needY&&needT? QDIST.yt : needY? QDIST.y : needT? QDIST.t : QDIST.all);
    tab.forEach(function(r){ if (!passes(st,r)) return; var k=key(r); num[k]=(num[k]||0)+r.n; });
  } else {
    var rows = ds==='long'? QLONG : QROWS, effs = ds==='long'? QLEFF : QEFF;
    rows.forEach(function(r){ if (!passes(st,r)) return; var k=key(r); num[k]=(num[k]||0)+r.n; if (v==='wgt'){ wsum[k]=(wsum[k]||0)+r.ws; wcnt[k]=(wcnt[k]||0)+r.wn; } });
    if (v==='rate') effs.forEach(function(r){ if (!passes(st,r,'species')) return; var k=key(r,true); den[k]=(den[k]||0)+r.e; });
  }
  var cats = x? dimVals(x,ds).filter(function(c){ return !st.f[x] || st.f[x].indexOf(c)>=0; }) : ['_'];
  var keys = lg? dimVals(lg,ds).filter(function(c){ return !st.f[lg] || st.f[lg].indexOf(c)>=0; }) : ['_'];
  function val(c,s){
    var k=c+'|'+s, dk=(x==='species'?'*':c)+'|'+(lg==='species'?'*':s);
    if (v==='wgt') return wcnt[k]? wsum[k]/wcnt[k] : null;
    if (v==='rate') return den[dk]? (num[k]||0)/den[dk] : null;
    return num[k]||0;
  }
  var series = keys.map(function(s){ return {key:s, vals:cats.map(function(c){ return val(c,s); })}; });
  // drop categories and series that are empty everywhere (no survey, or no animal of that kind)
  var keepC = cats.map(function(c,i){ return series.some(function(s){ return s.vals[i]!=null && (s.vals[i]>0 || x==='year' || x==='month'); }); });
  cats = cats.filter(function(c,i){ return keepC[i]; }); series.forEach(function(s){ s.vals=s.vals.filter(function(v,i){ return keepC[i]; }); });
  series = series.filter(function(s){ return s.vals.some(function(v){ return v!=null && v>0; }) || series.length===1; });
  if (!cats.length || !series.length) return {err:'empty'};
  return {cats:cats, series:series};
}
function fmt(v, m){ if (v==null) return 'אין סבב'; if (m==='caps'||m==='animals') return Math.round(v).toLocaleString('en-US'); return v>0 && v<0.1? v.toFixed(3) : v>0 && v<1? v.toFixed(2) : v.toFixed(1); }
var QERR = {
  nov:'עוד אין מה למדוד. גררי מדד אל "ערכים".',
  same:'אותו שדה גם בציר וגם במקרא. כל תיבה צריכה שדה אחר.',
  longm:'בכרטיסים של 49 השנים יש רק לכידות ומאמץ. אין בהם משקל או תגים.',
  longd:'בכרטיסים של 49 השנים יש רק שנה ומין.',
  amonth:'ספירת חיות לפי חודש לא זמינה כאן. נסי שנה, מין או טיפול.',
  apart:'כדי לספור חיות, בחרי במסנן ערך אחד או את כולם. חיה אחת יכולה להופיע בכמה שנים.',
  empty:'אין שורות שעונות על הבחירה הזו. אולי המסנן צר מדי?'
};

/* ---------- which question does the chart answer ---------- */
function joinHe(a){ return a.length<2? a.join('') : a.slice(0,-1).join(', ')+' ו'+a[a.length-1]; }
function runs(vals, all){ var s=vals.slice().sort(function(a,b){return a-b;}); for (var i=1;i<s.length;i++) if (all.indexOf(s[i])!==all.indexOf(s[i-1])+1) return null; return [s[0], s[s.length-1]]; }
function questionFor(st){
  var f=st.f||{}, x=st.x, lg=st.lg, v=st.v; if (!v) return '';
  var sps = f.species && f.species.length<CUBE.sp.length ? f.species : null;
  var who='';
  if (sps && x!=='species' && lg!=='species') who = sps.length===1? ' של '+spName(sps[0]) : (sps.length===2? ' של '+spName(sps[0])+' ושל '+spName(sps[1]) : ' של '+sps.length+' מינים');
  var m = {caps:'כמה לכידות'+who+' היו', animals:'כמה חיות שונות'+who+' נלכדו', wgt:'מה המשקל הממוצע'+who, rate:'כמה לכידות'+who+' היו בממוצע בכל בדיקת חלקה'}[v];
  var xs = !x? ' בסך הכול' : {year:' בכל שנה', month:' בכל חודש', treatment:' בכל סוג חלקה', species: sps? ' אצל כל אחד מ-'+sps.length+' המינים שנבחרו' : ' אצל כל מין'}[x];
  if (x==='year' && st.ds==='long') xs=' בכל שנה מ-1977 עד 2025';
  var where='';
  if (f.treatment && f.treatment.length<3 && x!=='treatment' && lg!=='treatment') where += ' '+joinHe(f.treatment.map(function(t){ return TREAT_IN[t]; }));
  if (partial(st,'year') && x!=='year' && lg!=='year'){ var r=runs(f.year, dimVals('year',st.ds)); where += f.year.length===1? ' ב-'+f.year[0] : (r? ' בשנים '+r[0]+' עד '+r[1] : ' ב-'+f.year.length+' שנים'); }
  else if (partial(st,'year')){ var r2=runs(f.year, dimVals('year',st.ds)); if (r2) where += ' בין '+r2[0]+' ל-'+r2[1]; }
  if (partial(st,'month') && x!=='month' && lg!=='month'){ var rm=runs(f.month, range(1,12)); where += f.month.length===1? ' בחודש '+MONTHS_HE[f.month[0]-1] : (rm? ' בחודשים '+MONTHS_HE[rm[0]-1]+' עד '+MONTHS_HE[rm[1]-1] : ' ב-'+f.month.length+' חודשים'); }
  var lgs='';
  if (lg){ var lv = f[lg] && f[lg].length<dimVals(lg,st.ds).length ? f[lg] : null;
    lgs = lv && lv.length===2 ? ', ומה ההבדל בין '+dimLabel(lg,lv[0])+' ל'+(lg==='year'?'-':'')+dimLabel(lg,lv[1]) : ', ומה ההבדל בין '+FIELDS[lg].all; }
  return m+xs+where+lgs+'?';
}

/* ---------- drawing ---------- */
function colorOf(st, key, i){ if (!st.lg) return PAL6[0]; if (st.lg==='species') return SP_COL[key]||PAL6[i%6]; if (st.lg==='treatment') return TR_COL[key]; return PAL6[i%6]; }
function svgEsc(s){ return esc(s); }
function ticks(m){ if (!(m>0)) m=1; var raw=m/4, p=Math.pow(10,Math.floor(Math.log10(raw))), r=raw/p, st=(r<=1?1:r<=2?2:r<=2.5?2.5:r<=5?5:10)*p, n=Math.ceil(m/st-1e-9); return {step:st, n:n, max:st*n}; }
function legendHTML(st, res){ if (!st.lg) return ''; return '<div class="lgd">'+res.series.map(function(s,i){ return '<span><i style="background:'+colorOf(st,s.key,i)+'"></i>'+(st.lg==='species'? spTag(s.key) : esc(dimLabel(st.lg,s.key)))+'</span>'; }).join('')+'</div>'; }
function drawChart(el, st, res, opt){
  opt=opt||{};
  if (!res || res.err){ el.innerHTML='<p class="cmsg">'+esc(QERR[res&&res.err]||'')+'</p>'; return; }
  var vis=st.vis, W=Math.max(260, Math.min(680, el.clientWidth||520));
  if (vis==='card'){
    if (st.x||st.lg){ el.innerHTML='<p class="cmsg">כרטיס מציג מספר אחד. הוציאי את השדות מציר X ומהמקרא, או בחרי ויזואל אחר.</p>'; return; }
    el.innerHTML='<div class="kcard"><b>'+fmt(res.series[0].vals[0], st.v)+'</b><span>'+esc(FIELDS[st.v].he)+' <small>'+esc(FIELDS[st.v].en)+'</small></span><span class="cunit">'+filterNote(st).replace(' · מסנן','מסנן')+'</span></div>'; return;
  }
  if (vis==='table'){
    var h='<div class="scroll"><table class="row1 ctab"><tr><th>'+(st.x? esc(FIELDS[st.x].he) : '')+'</th>'+res.series.map(function(s){ return '<th>'+(st.lg? (st.lg==='species'? spTag(s.key) : esc(dimLabel(st.lg,s.key))) : esc(FIELDS[st.v].he))+'</th>'; }).join('')+'</tr>';
    res.cats.forEach(function(c,i){ h+='<tr><td>'+(st.x==='species'? spTag(c) : esc(st.x? dimLabel(st.x,c) : 'סך הכול'))+'</td>'+res.series.map(function(s){ return '<td>'+fmt(s.vals[i],st.v)+'</td>'; }).join('')+'</tr>'; });
    el.innerHTML=h+'</table></div>'; return;
  }
  if (!st.x && vis!=='bar' && vis!=='col'){ el.innerHTML='<p class="cmsg">לקו צריך ציר: גררי שדה אל "ציר X".</p>'; return; }
  var max=0; res.series.forEach(function(s){ s.vals.forEach(function(v){ if (v!=null) max=Math.max(max,v); }); }); var TK=ticks(max); max=TK.max;
  var nS=res.series.length, nC=res.cats.length, svg='', hi=opt.mark||{};
  var lab = function(c, short){ return st.x? dimLabel(st.x,c,short) : 'סך הכול'; };
  if (vis==='bar'){
    var rowH=Math.max(18, nS*11+8), L=st.x==='species'?150:110, H=nC*rowH+26, pw=W-L-48;
    svg+='<svg viewBox="0 0 '+W+' '+H+'" width="'+W+'" height="'+H+'" role="img">';
    for (var g=0;g<=TK.n;g++){ var gx=W-L-pw*g/TK.n; svg+='<line x1="'+gx+'" y1="4" x2="'+gx+'" y2="'+(H-22)+'" class="grid"/><text x="'+gx+'" y="'+(H-8)+'" class="ax" text-anchor="middle">'+fmtAx(TK.step*g)+'</text>'; }
    res.cats.forEach(function(c,i){ var y=4+i*rowH;
      if (st.x==='species' && spThumb(c)) svg+='<image href="'+spThumb(c)+'" x="'+(W-30)+'" y="'+(y+rowH/2-10)+'" width="24" height="20" class="pix"/>';
      svg+='<text x="'+(W-(st.x==='species'?34:4))+'" y="'+(y+rowH/2+4)+'" class="lb" text-anchor="end">'+svgEsc(lab(c))+'</text>';
      res.series.forEach(function(s,j){ var v=s.vals[i]; if (v==null) return; var bw=pw*v/max, by=y+4+j*((rowH-8)/nS), bh=Math.max(3,(rowH-8)/nS-2), x0=W-L-bw;
        svg+='<rect x="'+x0.toFixed(1)+'" y="'+by.toFixed(1)+'" width="'+Math.max(0,bw).toFixed(1)+'" height="'+bh.toFixed(1)+'" rx="2" fill="'+colorOf(st,s.key,j)+'" class="growx" style="animation-delay:'+(i*40)+'ms"><title>'+svgEsc(lab(c))+': '+fmt(v,st.v)+'</title></rect>';
        if (nS===1) svg+='<text x="'+(x0-4).toFixed(1)+'" y="'+(by+bh/2+4).toFixed(1)+'" class="vl" text-anchor="end">'+fmt(v,st.v)+'</text>'; });
    });
    el.innerHTML=legendHTML(st,res)+svg+'</svg><p class="cunit">'+esc(FIELDS[st.v].he)+(st.v==='wgt'?' (גרם)':'')+filterNote(st)+'</p>'; return;
  }
  var Hh=230, pl=44, pr=10, pt=12, pb=st.x==='species'?44:30, pW=W-pl-pr, pH=Hh-pt-pb;
  svg+='<svg viewBox="0 0 '+W+' '+Hh+'" width="'+W+'" height="'+Hh+'" role="img">';
  for (g=0;g<=TK.n;g++){ var gy=pt+pH-pH*g/TK.n; svg+='<line x1="'+pl+'" y1="'+gy+'" x2="'+(W-pr)+'" y2="'+gy+'" class="grid"/><text x="'+(pl-6)+'" y="'+(gy+4)+'" class="ax" text-anchor="end">'+fmtAx(TK.step*g)+'</text>'; }
  var step=pW/nC, every=Math.ceil(nC/(W/46));
  res.cats.forEach(function(c,i){ var cxp=pl+step*i+step/2;
    if (st.x==='species' && spThumb(c)) svg+='<image href="'+spThumb(c)+'" x="'+(cxp-11)+'" y="'+(pt+pH+4)+'" width="22" height="18" class="pix"/><text x="'+cxp+'" y="'+(Hh-6)+'" class="ax" text-anchor="middle">'+svgEsc(c==='OTH'?'אחר':c)+'</text>';
    else if (i%every===0 || hi[c]) svg+='<text x="'+cxp+'" y="'+(pt+pH+16)+'" class="ax'+(hi[c]?' hi':'')+'" text-anchor="middle">'+svgEsc(lab(c,true))+'</text>';
  });
  if (vis==='col'){
    var gw=Math.min(step*.8, nS*28), bw2=gw/nS;
    res.cats.forEach(function(c,i){ res.series.forEach(function(s,j){ var v=s.vals[i]; var x0=pl+step*i+(step-gw)/2+j*bw2;
      if (v==null){ svg+='<rect x="'+(x0+1)+'" y="'+(pt+pH-6)+'" width="'+Math.max(1,bw2-2)+'" height="6" class="nod"><title>'+svgEsc(lab(c))+': אין סבב</title></rect>'; return; }
      var h=pH*v/max; svg+='<rect x="'+(x0+1).toFixed(1)+'" y="'+(pt+pH-h).toFixed(1)+'" width="'+Math.max(1,bw2-2).toFixed(1)+'" height="'+Math.max(0,h).toFixed(1)+'" rx="2" fill="'+(hi[c]&&nS===1?'#2a1d14':colorOf(st,s.key,j))+'" class="grow" style="animation-delay:'+(i*35)+'ms"><title>'+svgEsc(lab(c)+(st.lg?' · '+dimLabel(st.lg,s.key):''))+': '+fmt(v,st.v)+'</title></rect>';
      if (nS===1 && nC<=12) svg+='<text x="'+(x0+bw2/2).toFixed(1)+'" y="'+(pt+pH-h-4).toFixed(1)+'" class="vl" text-anchor="middle">'+fmt(v,st.v)+'</text>'; }); });
  } else {
    res.series.forEach(function(s,j){ var col=colorOf(st,s.key,j), d='', pen=false;
      s.vals.forEach(function(v,i){ var px=pl+step*i+step/2; if (v==null){ pen=false; return; } var py=pt+pH-pH*v/max; d+=(pen?'L':'M')+px.toFixed(1)+' '+py.toFixed(1); pen=true; });
      svg+='<path d="'+d+'" fill="none" stroke="'+col+'" stroke-width="2.5" class="draw" pathLength="1"/>';
      s.vals.forEach(function(v,i){ if (v==null) return; var px=pl+step*i+step/2, py=pt+pH-pH*v/max;
        svg+='<circle cx="'+px.toFixed(1)+'" cy="'+py.toFixed(1)+'" r="'+(hi[res.cats[i]]?5:3.5)+'" fill="'+(hi[res.cats[i]]?'#2a1d14':col)+'" stroke="#fff" stroke-width="1.5"><title>'+svgEsc(lab(res.cats[i])+(st.lg?' · '+dimLabel(st.lg,s.key):''))+': '+fmt(v,st.v)+'</title></circle>'; });
      if (nS>1 && nS<=4){ var li=s.vals.length-1; while (li>0 && s.vals[li]==null) li--; }
    });
  }
  el.innerHTML=legendHTML(st,res)+svg+'</svg><p class="cunit">'+esc(FIELDS[st.v].he)+(st.v==='wgt'?' (גרם)':'')+filterNote(st)+'</p>';
}
// The filters, written under the chart: a reader cannot see them otherwise.
function filterNote(st){
  var parts=[]; ['species','treatment','year','month'].forEach(function(d){ if (!partial(st,d)) return; var a=st.f[d];
    var r = (d==='year'||d==='month') && a.length>2 ? runs(a, dimVals(d,st.ds)) : null;
    parts.push(FIELDS[d].he+': '+(r? dimLabel(d,r[0],true)+' עד '+dimLabel(d,r[1],true) : a.map(function(v){ return dimLabel(d,v,d==='month'); }).join(', '))); });
  if (st.ds==='long') parts.push('הכרטיסים של תמר, 1977 עד 2025');
  return parts.length? ' · מסנן: '+esc(parts.join(' · ')) : '';
}
function fmtAx(v){ v=Math.round(v*1000)/1000; return v>=1000? v.toLocaleString('en-US') : String(v); }

/* ---------- drag: pointer drag with a ghost, plus tap and keyboard ---------- */
var DRAG=null;
function dragify(el, onDrop){
  el.style.touchAction='none';
  // A scrolling table inside the card takes the finger for itself. Leave it sideways scrolling only when it is wider than the card.
  el.querySelectorAll('.scroll').forEach(function(s){ s.style.touchAction = s.scrollWidth>s.clientWidth+1? 'pan-x' : 'none'; });
  el.addEventListener('pointerdown', function(e){
    if (e.button>0) return; var sx=e.clientX, sy=e.clientY, moved=false, ghost=null, over=null;
    try { el.setPointerCapture(e.pointerId); } catch(_){}
    function mv(ev){
      if (!moved && Math.abs(ev.clientX-sx)+Math.abs(ev.clientY-sy)>7){ moved=true; DRAG=el; ghost=el.cloneNode(true); ghost.className+=' ghost'; ghost.style.width=el.offsetWidth+'px'; document.body.appendChild(ghost); el.classList.add('lift'); document.body.classList.add('dragging'); audio(); tone(520,'triangle',.05,.04); }
      if (!moved) return; ghost.style.left=ev.clientX+'px'; ghost.style.top=ev.clientY+'px';
      var t=document.elementFromPoint(ev.clientX, ev.clientY), w=t&&t.closest('[data-drop]');
      if (w!==over){ if (over) over.classList.remove('over'); over=w; if (over) over.classList.add('over'); }
    }
    function up(ev){
      el.removeEventListener('pointermove',mv); el.removeEventListener('pointerup',up); el.removeEventListener('pointercancel',up);
      if (!moved) return; el.__noclick=true; setTimeout(function(){ el.__noclick=false; },50);
      if (over) over.classList.remove('over'); if (ghost) ghost.remove(); el.classList.remove('lift'); document.body.classList.remove('dragging'); DRAG=null;
      var t=ev.type==='pointerup' && document.elementFromPoint(ev.clientX, ev.clientY), w=t&&t.closest('[data-drop]');
      onDrop(w? w.getAttribute('data-drop') : null, w);
    }
    el.addEventListener('pointermove',mv); el.addEventListener('pointerup',up); el.addEventListener('pointercancel',up);
  });
}

/* ---------- the builder ---------- */
// cfg: {fields, wells, vis, ds:'class'|'long'|'both', st, q, onChange, mark}
function builder(parent, cfg){
  var st=newState(cfg.st), sel=null, root=document.createElement('div'); root.className='bld'; parent.appendChild(root);
  var wells=cfg.wells||['v','x'], visList=cfg.vis||['col'];
  function chip(fid, where){ var F=FIELDS[fid], b=document.createElement('button'); b.className='chip '+(F.kind==='m'?'m':'d')+(sel===fid?' sel':''); b.setAttribute('data-f',fid);
    b.innerHTML='<span class="k">'+(F.kind==='m'?'Σ':'▦')+'</span>'+esc(F.he)+'<small>'+esc(F.en)+'</small>'+(where?'<i class="rm" aria-label="הוצאה">✕</i>':'');
    b.title = F.kind==='m'? 'מדד: מספר שמחשבים' : 'שדה שמחלק לקבוצות';
    b.onclick=function(ev){ if (b.__noclick) return; if (where && ev.target.classList.contains('rm')){ remove(fid, where); return; } if (where){ remove(fid, where); return; } sel = sel===fid? null : fid; draw(); };
    dragify(b, function(to){ if (to==='fields'){ if (where) remove(fid, where); return; } if (to) put(fid, to, where); });
    return b; }
  function put(fid, w, from){
    var F=FIELDS[fid];
    if (w==='v' && F.kind!=='m'){ bad('"'+F.he+'" מחלק לקבוצות, הוא לא מספר שמחשבים. לערכים גוררים מדד, כמו לכידות.'); return; }
    if (w!=='v' && F.kind==='m'){ bad('"'+F.he+'" הוא מדד: מספר שמחשבים. הוא הולך לערכים. לציר, למקרא ולמסנן גוררים שדה שמחלק, כמו שנה או מין.'); return; }
    if (from && from!==w) remove(fid, from, true);
    if (w==='v') st.v=fid; else if (w==='x'){ if (st.lg===fid) st.lg=null; st.x=fid; } else if (w==='lg'){ if (st.x===fid) st.x=null; st.lg=fid; }
    else if (w==='f'){ st.fw=st.fw||[]; if (st.fw.indexOf(fid)<0){ st.fw.push(fid); st.f[fid]=dimVals(fid, st.ds).slice(); } }
    sel=null; tone(760,'triangle',.06,.05); changed();
  }
  function remove(fid, w, quiet){ if (w==='v') st.v=null; if (w==='x') st.x=null; if (w==='lg') st.lg=null; if (w==='f'){ st.fw=(st.fw||[]).filter(function(q){return q!==fid;}); delete st.f[fid]; } if (!quiet){ tone(330,'triangle',.05,.04); changed(); } }
  function bad(msg){ sfx('bad'); var n=root.querySelector('.bmsg'); n.textContent=msg; n.classList.remove('pop'); void n.offsetWidth; n.classList.add('pop'); }
  function changed(){ draw(); if (cfg.onChange) cfg.onChange(st); }
  function wellBox(w){
    var d=document.createElement('div'); d.className='well'; d.setAttribute('data-drop',w);
    d.innerHTML='<span class="wl"><b>'+WELLS[w][0]+'</b> · '+WELLS[w][1]+'</span>';
    var slot=document.createElement('div'); slot.className='slot';
    var has = w==='f'? (st.fw||[]) : [st[w]].filter(Boolean);
    if (!has.length) slot.innerHTML='<span class="ph">'+(sel? 'לחצי כאן כדי להכניס' : 'גררי לכאן')+'</span>';
    has.forEach(function(fid){ var host=slot; if (w==='f'){ host=document.createElement('div'); host.className='fgroup'; host.setAttribute('data-fdim',fid); slot.appendChild(host); }
      host.appendChild(chip(fid,w));
      if (w==='f'){ var vals=document.createElement('div'); vals.className='fv';
        dimVals(fid, st.ds).forEach(function(val){ var b=document.createElement('button'); var on=st.f[fid].indexOf(val)>=0; b.className='fvb'+(on?' on':''); b.setAttribute('aria-pressed',on);
          b.innerHTML = fid==='species'? spTag(val,false) : esc(dimLabel(fid,val,true)); b.title=dimLabel(fid,val);
          b.onclick=function(){ var a=st.f[fid], i=a.indexOf(val); if (i>=0) a.splice(i,1); else a.push(val); tone(on?400:600,'triangle',.04,.04); changed(); }; vals.appendChild(b); });
        var all=document.createElement('button'); all.className='fvb all'; all.textContent='הכול'; all.onclick=function(){ st.f[fid]=dimVals(fid,st.ds).slice(); changed(); };
        var none=document.createElement('button'); none.className='fvb all'; none.textContent='כלום'; none.onclick=function(){ st.f[fid]=[]; changed(); };
        vals.appendChild(all); vals.appendChild(none); host.appendChild(vals); } });
    d.appendChild(slot);
    d.onclick=function(ev){ if (sel && !ev.target.closest('.chip') && !ev.target.closest('.fvb')){ put(sel, w); } };
    return d;
  }
  function draw(){
    root.innerHTML='';
    if (cfg.q) root.insertAdjacentHTML('beforeend','<p class="bq"><span>שאלת החקר</span>'+esc(cfg.q)+'</p>');
    if (cfg.ds==='both'){ var dsw=document.createElement('div'); dsw.className='seg';
      [['class','קובץ הכיתה · 2016 עד 2026'],['long','הכרטיסים של תמר · 1977 עד 2025']].forEach(function(o){ var b=document.createElement('button'); b.textContent=o[1]; b.setAttribute('aria-pressed', st.ds===o[0]);
        b.onclick=function(){ if (st.ds===o[0]) return; st.ds=o[0]; if (st.f.year) st.f.year=dimVals('year',st.ds).slice(); tone(600,'triangle',.05,.04); changed(); }; dsw.appendChild(b); });
      root.appendChild(dsw); }
    var fl=document.createElement('div'); fl.className='fields'; fl.setAttribute('data-drop','fields'); fl.innerHTML='<span class="wl"><b>שדות</b> · גררי לתיבה</span>';
    var row=document.createElement('div'); row.className='chips';
    // like the Fields pane: every field stays here, and a used one is marked. A field can sit in the legend and the filter together.
    cfg.fields.forEach(function(fid){ var c=chip(fid); if (st.v===fid||st.x===fid||st.lg===fid||(st.fw||[]).indexOf(fid)>=0) c.classList.add('used'); row.appendChild(c); });
    fl.appendChild(row); root.appendChild(fl);
    var wg=document.createElement('div'); wg.className='wells'; wells.forEach(function(w){ wg.appendChild(wellBox(w)); }); root.appendChild(wg);
    if (visList.length>1){ var vz=document.createElement('div'); vz.className='vispick'; vz.innerHTML='<span class="wl"><b>ויזואל</b></span>';
      visList.forEach(function(k){ var b=document.createElement('button'); b.innerHTML='<span class="ico '+VIS_ICO[k]+'"></span>'+VIS[k]; b.setAttribute('aria-pressed', st.vis===k); b.onclick=function(){ st.vis=k; tone(700,'triangle',.05,.04); changed(); }; vz.appendChild(b); });
      root.appendChild(vz); }
    root.insertAdjacentHTML('beforeend','<p class="bmsg" aria-live="polite"></p>');
    var ch=document.createElement('div'); ch.className='cbox'; root.appendChild(ch);
    var res=query(st); drawChart(ch, st, st.v? res : {err:'nov'}, {mark:cfg.mark});
    var qs=questionFor(st); if (qs && !(res&&res.err)) root.insertAdjacentHTML('beforeend','<p class="bsent"><span>הגרף שלך עונה על השאלה</span>"'+esc(qs)+'"</p>');
  }
  draw();
  return { st:st, root:root, redraw:draw };
}

// Checks a state against a need: {ds, v:[..], x:[..], lg:[..], f:{dim:[values]}, vis:[..]}. Returns a message or ''.
function sameSet(a,b){ if (!a||!b||a.length!==b.length) return false; return a.every(function(v){ return b.indexOf(v)>=0; }); }
function checkNeed(st, need, msgs){
  msgs=msgs||{}; function M(k, sub, def){ var m=msgs[k]; if (m && typeof m==='object'){ return m[sub]||m._||def; } return m||def; }
  if (need.ds && st.ds!==need.ds) return M('ds','', need.ds==='long'? 'בקובץ הכיתה יש רק עשר שנים. איפה יש את כל 49 השנים?' : 'השאלה על קובץ הכיתה.');
  if (need.v && need.v.indexOf(st.v)<0) return M('v', st.v||'none', st.v? 'הגרף מודד "'+FIELDS[st.v].he+'". זה מה שהשאלה שואלת?' : 'מה מודדים? עוד אין כלום בערכים.');
  if (need.x && need.x.indexOf(st.x)<0) return M('x', st.x||'none', st.x? 'הציר מחלק לפי '+FIELDS[st.x].he+'. לפי מה השאלה מחלקת?' : 'לפי מה מחלקים? ציר X עוד ריק.');
  if (need.lg && need.lg.indexOf(st.lg)<0) return M('lg', st.lg||'none', st.lg? 'השאלה לא משווה לפי '+FIELDS[st.lg].he+'. אפשר להוציא אותו מהמקרא.' : 'השאלה משווה בין קבוצות. איפה ההשוואה בגרף?');
  if (need.f){ for (var d in need.f){ var want=need.f[d], have=st.f[d];
    if (want===null? partial(st,d) : !sameSet(want, have)) return M('f', d, 'על מי השאלה? '+(st.f[d]? 'במסנן של '+FIELDS[d].he+' נבחרו '+st.f[d].length+'.' : 'אין מסנן של '+FIELDS[d].he+', אז הגרף מראה את כולם.')); } }
  if (need.vis && need.vis.indexOf(st.vis)<0) return M('vis', st.vis, '"'+VIS[st.vis]+'" הוא הוויזואל המתאים? מה השאלה צריכה להראות: מספר אחד, השוואה, או שינוי לאורך זמן?');
  var r=query(st); if (r.err) return QERR[r.err];
  return '';
}

/* ---------- puzzle steps built from the builder ---------- */
// A build step: the builder, a check button, and the companion's hint ladder.
function stepBuild(o){
  return { skill:'בניית גרף',  hints:o.hints, render:function(api){
    if (o.say) api.lead(o.who, o.say); if (o.intro) html(api, o.intro); if (o.more) html(api, more(o.moreT||'איך?', o.more));
    var ctx=api.ctx||{}, b=builder(api.body, {fields:o.fields, wells:o.wells, vis:o.vis, ds:o.ds, st:o.st, q:o.q, mark:o.mark});
    var go=document.createElement('button'); go.className='go chk'; go.textContent=o.btn||'בדיקה: הגרף עונה על השאלה?'; api.body.appendChild(go);
    go.onclick=function(){ var m=checkNeed(b.st, o.need, o.msgs); if (m){ api.fail(m, o.who); return; }
      go.remove(); b.root.classList.add('done'); b.root.querySelectorAll('button').forEach(function(x){ x.disabled=true; });
      ctx.built=b.st; if (o.onOk) o.onOk(api, b.st, query(b.st)); else api.ok(o.okMsg, o.okWho||o.who); };
  }};
}
// A prediction: no wrong answer. It is saved and returned to after the chart.
function stepPredict(o){
  return { skill:'ניחוש',  hints:[], render:function(api){
    if (o.q) html(api, '<p class="bq"><span>שאלת החקר</span>'+esc(o.q)+'</p>');
    api.lead(api.helper, 'אין כאן תשובה נכונה. ניחוש עוזר לשים לב להפתעות.');
    html(api, '<p class="ask">'+esc(o.ask||'לפני שבונים: מה את מצפה לראות?')+'</p>');
    var w=document.createElement('div'); w.className='opts';
    o.opts.forEach(function(t,i){ var b=document.createElement('button'); b.textContent=t; b.onclick=function(){ (api.ctx||{}).guess=i; if (api.log) api.log('guess',{pick:String(t).slice(0,80)}); w.querySelectorAll('button').forEach(function(x){ x.disabled=true; }); b.classList.add('pick'); tone(620,'triangle',.08,.05); api.ok(o.after||'רשמתי. עכשיו בונים ובודקים.'); }; w.appendChild(b); });
    api.body.appendChild(w);
  }};
}
// A conclusion: what the chart shows, and what it cannot.
function stepConclude(o){
  return { skill:'קריאת גרף ומסקנה',  hints:o.hints||[], render:function(api){
    var ctx=api.ctx||{};
    if (ctx.built){ var d=document.createElement('div'); d.className='cbox mini'; api.body.appendChild(d); drawChart(d, ctx.built, query(ctx.built), {mark:o.mark}); }
    if (o.predict && ctx.guess!=null) html(api,'<p class="small">הניחוש שלך: "'+esc(o.predict[ctx.guess])+'"</p>');
    html(api,'<p class="ask">'+esc(o.ask)+'</p>');
    opts(api, o.opts, o.ok, function(k){ api.fail(o.fb[k]); }, function(){ api.ok(o.fb[o.ok], o.okWho); });
  }};
}
