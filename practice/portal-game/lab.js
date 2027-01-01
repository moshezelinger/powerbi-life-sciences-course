// Field puzzles: "what goes with what". Sahar's notebook of eight riddles.
// Every chart here is computed live: riddles 1-6 from the 15,120 rows of the class file (field.js),
// riddles 7-8 from the station's rain table and the storm table (RAIN_YEARS, STORMS in data.js).
// The player picks a chart, what goes into it, filters and cleaning; a companion judges
// whether the chart answers the question, and then asks what the chart shows.

/* ---------- rows ---------- */
var FR = null, SRC = null, LABP = null;
function fieldRows(){
  if (SRC) return SRC;
  if (FR) return FR;
  var n=FIELD.n, w=FIELD.w.split(','), h=FIELD.h.split(','), id=FIELD.id.split(','), rows=new Array(n);
  for (var i=0;i<n;i++){
    var p=parseInt(FIELD.p[i],36);
    // Portal_plots.csv has the same rodent treatment for each plot in every month of 2016-2026.
    // If the class file expands to earlier years, join treatments on year, month and plot instead.
    rows[i]={ y:2016+parseInt(FIELD.y[i],36), m:parseInt(FIELD.m[i],36), p:p, t:DATA.plots[p-1], s:FIELD.codes[FIELD.s.charCodeAt(i)-48],
      neg:FIELD.neg[i]==='1', w:w[i]===''?null:+w[i], h:h[i]===''?null:+h[i], id:id[i]===''?null:id[i] };
  }
  return FR=rows;
}
var PT_HE = {control:'ביקורת', exclosure:'ניסוי', removal:'בלי מכרסמים'};
var MONTHS_HE = ['ינו','פבר','מרץ','אפר','מאי','יוני','יולי','אוג','ספט','אוק','נוב','דצמ'];
var YEARS = [2016,2017,2018,2019,2020,2021,2022,2023,2024,2025,2026];
var MAIN_SP = ['PP','DM','PB','OT','DO','PE','RM','NA','PF','OL','DS'];
var SP_COL = {PP:'#c4572c', DM:'#3e6fa8', PB:'#1f7f78', OT:'#d4a017', DO:'#7b4fa0', PE:'#5c8a3a', RM:'#d17fa6', NA:'#2a1d14', PF:'#6fa3d6', OL:'#9a5b2e', DS:'#e8467c'};
var PT_COL = {control:'#3e6fa8', exclosure:'#c4572c', removal:'#7b6249'};
var CYCLE = ['#c4572c','#3e6fa8','#1f7f78','#c9a23a','#7b4fa0','#5c8a3a','#d17fa6','#2a1d14','#6fa3d6','#9a5b2e','#e07c46'];
var OTHER_COL = '#bdb09a';
function spEn(c){ return c ? (FIELD.names[c]||c) : ''; }
// Hebrew names for codes outside SPECIES (rare rodents, birds and reptiles that appear in the class file).
var SP_HE_EXTRA = {PM:'עכבר הצבי', SH:'חולדת הכותנה השעירה', RO:'עכבר הקציר של המישורים', PL:'עכבר לבן הרגל', AH:'סנאי האנטילופה של האריס', SS:'סנאי הקרקע המנוקד', BA:'עכבר ננסי צפוני', AB:'דרור שחור הגרון', SF:'חולדת הכותנה חומת הבטן', CB:'גדרון הקקטוס', DX:'חולדת קנגורו, מין לא מזוהה', PH:'עכבר הכיס השעיר', RF:'עכבר הקציר הצהבהב', EO:'סקינק המישורים', UR:'מכרסם לא מזוהה', RX:'עכבר קציר, מין לא מזוהה', PC:'טוהי ירוק הזנב', US:'דרור לא מזוהה', ZL:'דרור לבן הכתר', SB:'הדרור של ברואר', AS:'דרור החגבים', UL:'לטאה לא מזוהה', OX:'עכבר חגבים, מין לא מזוהה', UB:'ציפור לא מזוהה', PU:'טוהי חום'};
// Full Hebrew name for a species code (issue #11). The bare code appears only in the chapter 1 cards and next to the name in filter chips.
function spName(c){ var s=speciesBy(c); return s? s.he : (SP_HE_EXTRA[c]||c); }
function spLabel(c){ return c ? spName(c) : 'בלי מין'; }

var DIMS = {
  capture:{he:'לכידה אחת'},
  species:{he:'מין', key:function(r){ return r.s; }, label:spLabel},
  plot:{he:'חלקה', key:function(r){ return r.p; }, label:function(k){ return 'חלקה '+k; }, sort:'key'},
  ptype:{he:'סוג חלקה', key:function(r){ return r.t; }, label:function(k){ return PT_HE[k]; }, sort:['control','exclosure','removal']},
  year:{he:'שנה', key:function(r){ return r.y; }, label:String, sort:'key'},
  month:{he:'חודש', key:function(r){ return r.m; }, label:function(k){ return MONTHS_HE[k-1]; }, sort:'key'},
  ym:{he:'שנה וחודש', key:function(r){ return r.y*100+r.m; }, label:function(k){ return MONTHS_HE[k%100-1]+' '+String(Math.floor(k/100)).slice(2); }, sort:'key'},
  storm:{he:'סופה', key:function(r){ return r.k; }, label:function(k){ return stormLabel(k); }, sort:'key'},
  phase:{he:'לפני או אחרי', key:function(r){ return r.ph; }, label:function(k){ return k==='b'? 'הסבב שלפני הסופה' : 'הסבב שאחרי הסופה'; }, sort:['b','a']}
};
function stormLabel(k){ var d=STORMS[k][0].split('.'); return MONTHS_HE[+d[1]-1]+' '+d[2]; }
// Columns of the rain and storm tables: averaged per group (one row per group, so the value itself), caps summed.
var COLM = { rain:{f:'rain'}, prev:{f:'prev'}, ps:{f:'ps'}, caps:{f:'c', sum:1}, mm:{f:'mm'} };
var MEAS = { count:'מספר לכידות', perPlot:'לכידות לחלקה', perSurvey:'לכידות לסבב', distinct:'מספר חיות שונות (לפי תג)', wgt:'משקל', hfl:'אורך כף הרגל האחורית',
  rain:'גשם באותה שנה (מ"מ)', prev:'גשם בשנה הקודמת (מ"מ)', ps:'לכידות לסבב', caps:'לכידות בסבב', mm:'גשם ביום הסופה (מ"מ)' };
function measHe(k, g){
  if (k.indexOf('cnt:')===0) return 'לכידות של '+spName(k.slice(4));
  if (k==='wgt') return g==='capture'? 'משקל (גרם)' : 'משקל ממוצע (גרם)';
  if (k==='hfl') return g==='capture'? 'אורך כף הרגל האחורית (מ"מ)' : 'אורך ממוצע של כף הרגל האחורית (מ"מ)';
  return MEAS[k];
}
// [key, label, remove(row, cfg)]
var CLEAN = [
  ['neg','להוציא לכידות מחוץ לסבב הרשמי (מספר סבב שלילי)', function(r){ return r.neg; }],
  ['empty','להוציא שורות בלי מין (חלקה ריקה או שלא נבדקה)', function(r){ return !r.s; }],
  ['na','להוציא שורות שכתוב בהן NA', function(r){ return r.s==='NA'; }],
  ['nowgt','להוציא שורות בלי משקל', function(r){ return r.w==null; }]
];
// Distinct surveys (positive periods) per year in the class file. A survey can run across two months,
// so the monthly counts in FIELD.surv add up to more than this.
var YEAR_SURV = {2016:12,2017:13,2018:12,2019:12,2020:2,2021:5,2022:13,2023:11,2024:11,2025:11,2026:5};

/* ---------- computing ---------- */
function setOf(a){ var s={}; a.forEach(function(v){ s[v]=1; }); return s; }
function applyRows(cfg){
  var R=fieldRows(), out=[], f=cfg.f, cl=((LABP&&LABP.clean)||CLEAN).filter(function(c){ return cfg.clean[c[0]]; });
  var fs=f.sp.length?setOf(f.sp):null, ft=f.pt.length?setOf(f.pt):null, fy=f.yr.length?setOf(f.yr):null;
  for (var i=0;i<R.length;i++){ var r=R[i], drop=false;
    for (var j=0;j<cl.length && !drop;j++) drop=cl[j][2](r, cfg);
    if (drop) continue;
    if (fs && !fs[r.s]) continue; if (ft && !ft[r.t]) continue; if (fy && !fy[r.y]) continue;
    out.push(i); }
  return out;
}
function surveysFor(dim, key, cfg){
  var ys=cfg.f.yr.length? cfg.f.yr : YEARS, s=0;
  ys.forEach(function(y){
    if (dim==='year'){ if (y===key) s+=YEAR_SURV[y]; }
    else if (dim==='month') s+=FIELD.surv[y-2016][key-1];
    else if (dim==='ym'){ if (Math.floor(key/100)===y) s+=FIELD.surv[y-2016][key%100-1]; }
    else s+=YEAR_SURV[y]; });
  return s;
}
function plotsFor(dim, key, cfg){
  if (dim==='plot') return 1;
  var ts = dim==='ptype'? [key] : (cfg.f.pt.length? cfg.f.pt : ['control','exclosure','removal']);
  return DATA.plots.filter(function(t){ return ts.indexOf(t)>=0; }).length;
}
function measure(k, list, dim, key, cfg){
  var R=fieldRows(), i, c=0;
  if (k==='count') return list.length;
  if (COLM[k]){ var m=COLM[k], t=0; for (i=0;i<list.length;i++){ var v=R[list[i]][m.f]; if (v!=null){ t+=v; c++; } } return c? (m.sum? t : t/c) : null; }
  if (k.indexOf('cnt:')===0){ var code=k.slice(4); for (i=0;i<list.length;i++) if (R[list[i]].s===code) c++; return c; }
  if (k==='distinct'){ var s={}; for (i=0;i<list.length;i++){ var id=R[list[i]].id; if (id && !s[id]){ s[id]=1; c++; } } return c; }
  if (k==='wgt'||k==='hfl'){ var f=k==='wgt'?'w':'h', sum=0; for (i=0;i<list.length;i++){ var v=R[list[i]][f]; if (v!=null){ sum+=v; c++; } } return c? sum/c : null; }
  if (k==='perSurvey'){ var sv=surveysFor(dim,key,cfg); return sv? list.length/sv : null; }
  if (k==='perPlot'){ var pl=plotsFor(dim,key,cfg); return pl? list.length/pl : null; }
  return null;
}
function rowValue(k, r){
  if (k==='wgt') return r.w; if (k==='hfl') return r.h;
  if (k==='count'||k==='distinct') return 1;
  if (k.indexOf('cnt:')===0) return r.s===k.slice(4)?1:0;
  return null;
}
function groupKeys(map, dim){
  var ks=Object.keys(map), d=DIMS[dim];
  if (Array.isArray(d.sort)) return d.sort.filter(function(k){ return map[k]; });
  if (d.sort==='key') return ks.map(Number).sort(function(a,b){ return a-b; });
  return ks.sort(function(a,b){ return map[b].length-map[a].length; });
}
function groupBy(idx, dim){
  var R=fieldRows(), map={}, key=DIMS[dim].key;
  idx.forEach(function(i){ var k=key(R[i]); (map[k]||(map[k]=[])).push(i); });
  return map;
}
function seriesColor(dim, k, n){
  if (dim==='species') return SP_COL[k]||OTHER_COL;
  if (dim==='ptype') return PT_COL[k];
  if (dim==='phase') return k==='b'? '#3e6fa8' : '#c4572c';
  return CYCLE[n%CYCLE.length];
}
// Turn a configuration into something drawable: {kind, n, ...}
function build(cfg){
  var idx=applyRows(cfg), R=fieldRows(), res={n:idx.length, chart:cfg.chart}, c=cfg.c==='none'?null:cfg.c;
  if (cfg.chart==='scatter'){
    if (!cfg.g || !cfg.x || !cfg.y) return res;
    var pts=[], dropped=0, i;
    if (cfg.g==='capture'){
      var seen={};
      for (i=0;i<idx.length;i++){ var r=R[idx[i]], x=rowValue(cfg.x,r), y=rowValue(cfg.y,r);
        if (x==null||y==null){ dropped++; continue; }
        var s=c? DIMS[c].key(r) : '', kk=x+'|'+y+'|'+s;
        if (seen[kk]) seen[kk].n++; else { seen[kk]={x:x,y:y,s:s,n:1}; pts.push(seen[kk]); } }
    } else {
      var map=groupBy(idx, cfg.g);
      groupKeys(map, cfg.g).forEach(function(k){
        var lists={}; if (c && c!==cfg.g){ map[k].forEach(function(i){ var s=DIMS[c].key(R[i]); (lists[s]||(lists[s]=[])).push(i); }); } else lists[c? k : '']=map[k];
        Object.keys(lists).forEach(function(s){ var x=measure(cfg.x,lists[s],cfg.g,+k||k,cfg), y=measure(cfg.y,lists[s],cfg.g,+k||k,cfg);
          if (x==null||y==null){ dropped++; return; }
          pts.push({x:x, y:y, s:s, s0:k, n:lists[s].length, lab: cfg.g==='species'? spName(k) : (cfg.g==='plot'? String(k) : DIMS[cfg.g].label(+k||k))}); }); });
    }
    res.pts=pts; res.dropped=dropped; res.ok=true; return res;
  }
  if (cfg.chart==='card'){ if (!cfg.v) return res; res.val=measure(cfg.v, idx, 'all', null, cfg); res.ok=true; return res; }
  // Issue #54: histogram, box plot and 100% stacked columns.
  if (cfg.chart==='hist'){
    if (!cfg.x || !cfg.bin) return res;
    var bins={}, bk, top=0, miss=0; idx.forEach(function(i){ var v=rowValue(cfg.x, R[i]); if (v==null){ miss++; return; } bk=Math.min(Math.floor(v/cfg.bin)*cfg.bin, 200); bins[bk]=(bins[bk]||0)+1; top=Math.max(top,bk); });
    res.rows=[]; for (bk=0; bk<=top; bk+=cfg.bin) res.rows.push({k:bk, label: bk>=200? '200+' : bk+'–'+(bk+cfg.bin), vals:[bins[bk]||0]});
    res.series=[{k:'', label:'מספר לכידות', col:'#c4572c'}]; res.cats=res.rows.length; res.dropped=miss; res.ok=true; return res;
  }
  if (cfg.chart==='box'){
    if (!cfg.g || !cfg.x) return res;
    var bm=groupBy(idx, cfg.g); res.boxes=[];
    groupKeys(bm, cfg.g).forEach(function(k){
      var a=bm[k].map(function(i){ return rowValue(cfg.x, R[i]); }).filter(function(v){ return v!=null; }).sort(function(x,y){ return x-y; });
      if (a.length<5) return;
      var q=function(p){ return a[Math.floor(p*(a.length-1))]; }, q1=q(.25), q3=q(.75), iq=q3-q1, lo=q1-1.5*iq, hi=q3+1.5*iq;
      var inside=a.filter(function(v){ return v>=lo && v<=hi; }), out=a.filter(function(v){ return v<lo || v>hi; });
      res.boxes.push({k:k, label:DIMS[cfg.g].label(DIMS[cfg.g].sort==='key'? +k : k), n:a.length, min:inside[0], q1:q1, med:q(.5), q3:q3, max:inside[inside.length-1], out:out, lowOut:out.filter(function(v){ return v<lo; }).length}); });
    res.cats=res.boxes.length; res.ok=res.boxes.length>0; return res;
  }
  if (cfg.chart==='stack'){
    if (!cfg.g || !cfg.c || cfg.c==='none' || cfg.c===cfg.g) return res;
    var gm2=groupBy(idx, cfg.g), all=groupBy(idx, cfg.c), order=groupKeys(all, cfg.c), keep=order.slice(0,4);
    res.series=keep.map(function(k,n){ return {k:k, label:DIMS[cfg.c].label(k), col:seriesColor(cfg.c,k,n)}; });
    if (order.length>4) res.series.push({k:'_other', label:'אחרים', col:OTHER_COL});
    res.rows=groupKeys(gm2, cfg.g).map(function(k){ var cnt={}, n=gm2[k].length;
      gm2[k].forEach(function(i){ var s=DIMS[cfg.c].key(R[i]); if (keep.indexOf(s)<0) s='_other'; cnt[s]=(cnt[s]||0)+1; });
      return {k:k, label:DIMS[cfg.g].label(DIMS[cfg.g].sort==='key'? +k : k), n:n, vals:res.series.map(function(se){ return 100*(cnt[se.k]||0)/n; })}; });
    res.cats=res.rows.length; res.ok=true; return res;
  }
  if (!cfg.g || !cfg.v) return res;
  if (cfg.g==='capture'){ res.cats=idx.length; res.tooMany=true; res.idx=idx; return res; }
  var gm=groupBy(idx, cfg.g), keys=groupKeys(gm, cfg.g);
  res.cats=keys.length;
  var useC = c && c!==cfg.g && cfg.chart!=='pie';
  var sKeys=[''];
  if (useC){ var sm=groupBy(idx, c); sKeys=groupKeys(sm, c); }
  res.series=sKeys.map(function(s,n){ return {k:s, label: useC? DIMS[c].label(s) : measHe(cfg.v,cfg.g), col: useC? seriesColor(c,s,n) : '#c4572c'}; });
  res.rows=keys.map(function(k){
    var kv=DIMS[cfg.g].sort==='key'? +k : k, vals;
    if (useC){ var sub={}; gm[k].forEach(function(i){ var s=DIMS[c].key(R[i]); (sub[s]||(sub[s]=[])).push(i); }); vals=sKeys.map(function(s){ return sub[s]? measure(cfg.v, sub[s], cfg.g, kv, cfg) : (cfg.v==='wgt'||cfg.v==='hfl'? null : measure(cfg.v, [], cfg.g, kv, cfg)); }); }
    else vals=[measure(cfg.v, gm[k], cfg.g, kv, cfg)];
    return {k:kv, label:DIMS[cfg.g].label(kv), vals:vals};
  });
  res.ok=true; return res;
}

/* ---------- drawing ---------- */
function fmt(v){ if (v==null || isNaN(v)) return ''; return Math.abs(v-Math.round(v))<1e-9 ? Math.round(v).toLocaleString('en-US') : v.toLocaleString('en-US',{maximumFractionDigits:1, minimumFractionDigits:1}); }
function niceMax(v){ if (v<=0) return 1; var p=Math.pow(10, Math.floor(Math.log10(v))), m=v/p, c=[1,1.2,1.6,2,2.4,3,4,5,6,8,10]; for (var i=0;i<c.length;i++) if (m<=c[i]+1e-9) return c[i]*p; return 10*p; }
function ticks(max){ var out=[]; for (var i=0;i<=4;i++) out.push(max*i/4); return out; }
function xesc(s){ return esc(s); }
function legendHTML(items){
  var gray=items.filter(function(it){ return it.col===OTHER_COL; });
  if (gray.length>1){ items=items.filter(function(it){ return it.col!==OTHER_COL; }).concat([{col:OTHER_COL, label:'עוד '+gray.length+' מינים'}]); }
  return '<div class="legend">'+items.map(function(it){ return '<span><i style="background:'+it.col+'"></i><bdi>'+esc(it.label)+'</bdi></span>'; }).join('')+'</div>';
}
// Fewer drawing units in a narrow box, so the axis text stays readable.
function narrow(){ var w=CHART_W || (typeof innerWidth==='number'? innerWidth : 900); return w<=560; }
function drawScatter(res, cfg){
  var pts=res.pts; if (!pts.length) return '<p class="small">אין נקודות להציג. אולי הסינון או הניקוי הוציאו הכול?</p>';
  var Wd=narrow()?390:640, Ht=plotHeight(Wd, narrow()?320:360, cfg.c && cfg.c!=='none'), L=58, Rm=14, T=12, B=46, xs=0, ys=0;
  pts.forEach(function(p){ xs=Math.max(xs,p.x); ys=Math.max(ys,p.y); });
  var xm=niceMax(xs), ym=niceMax(ys), sx=function(v){ return L+(v/xm)*(Wd-L-Rm); }, sy=function(v){ return Ht-B-(v/ym)*(Ht-T-B); };
  var g='<svg class="plot" viewBox="0 0 '+Wd+' '+Ht+'" role="img" aria-label="גרף פיזור">';
  ticks(xm).forEach(function(t){ g+='<line x1="'+sx(t)+'" x2="'+sx(t)+'" y1="'+T+'" y2="'+(Ht-B)+'" class="gl"/><text x="'+sx(t)+'" y="'+(Ht-B+16)+'" text-anchor="middle">'+fmt(t)+'</text>'; });
  ticks(ym).forEach(function(t){ g+='<line x1="'+L+'" x2="'+(Wd-Rm)+'" y1="'+sy(t)+'" y2="'+sy(t)+'" class="gl"/><text x="'+(L-6)+'" y="'+(sy(t)+4)+'" text-anchor="end">'+fmt(t)+'</text>'; });
  g+='<text x="'+((L+Wd-Rm)/2)+'" y="'+(Ht-8)+'" text-anchor="middle" direction="rtl" class="ax">'+xesc(measHe(cfg.x,cfg.g))+'</text>';
  g+='<text transform="translate(14 '+((T+Ht-B)/2)+') rotate(-90)" text-anchor="middle" direction="rtl" class="ax">'+xesc(measHe(cfg.y,cfg.g))+'</text>';
  var c=cfg.c==='none'?null:cfg.c, counts={};
  pts.forEach(function(p){ counts[p.s]=(counts[p.s]||0)+p.n; });
  var order=Object.keys(counts).sort(function(a,b){ return counts[b]-counts[a]; }), col={};
  order.forEach(function(s,n){ col[s]= c? seriesColor(c, s, n) : '#c4572c'; });
  var many = cfg.g==='capture';
  order.forEach(function(s){ pts.filter(function(p){ return p.s===s; }).forEach(function(p){
    var r = many? Math.min(5, 1.8+Math.sqrt(p.n)*.5) : 5.5;
    g+='<circle cx="'+sx(p.x).toFixed(1)+'" cy="'+sy(p.y).toFixed(1)+'" r="'+r.toFixed(1)+'" fill="'+col[s]+'" fill-opacity="'+(many?.55:.85)+'"><title>'+xesc((p.lab? p.lab+': ' : '')+fmt(p.x)+', '+fmt(p.y)+(c? ' · '+DIMS[c].label(s):''))+'</title></circle>'; }); });
  if (!many && pts.length<=40){ var boxes=[];
    // Name the common species first; rare ones keep their dot and tooltip. Try right of the point, then left of it.
    pts.filter(function(p){ return cfg.g!=='species' || MAIN_SP.indexOf(p.s0)>=0; }).sort(function(a,b){ return b.n-a.n; }).forEach(function(p){
      var w=String(p.lab).length*6.4+4, px=sx(p.x), py=sy(p.y)+4;
      var spots=[[px+8,py,'start'],[px-8-w,py,'end']];
      for (var i=0;i<spots.length;i++){ var x=spots[i][0], y=spots[i][1];
        if (x<L || x+w>Wd-2 || y<T+10 || y>Ht-B+12) continue;
        if (boxes.some(function(q){ return x<q[0]+q[2] && q[0]<x+w && y-12<q[1] && q[1]-12<y; })) continue;
        boxes.push([x,y,w]); g+='<text x="'+(spots[i][2]==='end'? px-8 : x).toFixed(1)+'" y="'+y.toFixed(1)+'" class="pl" direction="ltr" text-anchor="'+spots[i][2]+'">'+xesc(p.lab)+'</text>'; return; }
    }); }
  g+='</svg>';
  var leg = c? legendHTML(order.map(function(s){ return {col:col[s], label:DIMS[c].label(s)}; }).slice(0, c==='species'? 99 : 12)) : '';
  var note = many? '<p class="small">כל רשומה היא לכידה. אותה חיה יכולה להופיע ברשומות מכמה לכידות. לכידות עם אותן מדידות ובאותו צבע מופיעות באותה נקודה.</p>' : '';
  return g+leg+note;
}
function drawLine(res, cfg){
  var rows=res.rows, Wd=narrow()?390:640, Ht=plotHeight(Wd, narrow()?290:330, res.series.length>1), L=52, Rm=14, T=12, B=40, mx=0;
  rows.forEach(function(r){ r.vals.forEach(function(v){ if (v!=null) mx=Math.max(mx,v); }); });
  var ym=niceMax(mx), n=rows.length, sx=function(i){ return n<2? (L+Wd-Rm)/2 : L+12+i*(Wd-L-Rm-24)/(n-1); }, sy=function(v){ return Ht-B-(v/ym)*(Ht-T-B); };
  var g='<svg class="plot" viewBox="0 0 '+Wd+' '+Ht+'" role="img" aria-label="גרף קו">';
  ticks(ym).forEach(function(t){ g+='<line x1="'+L+'" x2="'+(Wd-Rm)+'" y1="'+sy(t)+'" y2="'+sy(t)+'" class="gl"/><text x="'+(L-6)+'" y="'+(sy(t)+4)+'" text-anchor="end">'+fmt(t)+'</text>'; });
  var step = narrow()? (n>7? Math.ceil(n/6) : 1) : n>16? Math.ceil(n/12) : 1;
  rows.forEach(function(r,i){ if (i%step===0) g+='<text x="'+sx(i)+'" y="'+(Ht-B+16)+'" text-anchor="middle">'+xesc(r.label)+'</text>'; });
  g+='<text transform="translate(14 '+((T+Ht-B)/2)+') rotate(-90)" text-anchor="middle" direction="rtl" class="ax">'+xesc(measHe(cfg.v,cfg.g))+'</text>';
  res.series.forEach(function(s,si){ var d='', pen=false;
    rows.forEach(function(r,i){ var v=r.vals[si]; if (v==null){ pen=false; return; } d+=(pen?'L':'M')+sx(i).toFixed(1)+' '+sy(v).toFixed(1)+' '; pen=true; });
    g+='<path d="'+d+'" fill="none" stroke="'+s.col+'" stroke-width="2.5"/>';
    rows.forEach(function(r,i){ var v=r.vals[si]; if (v!=null) g+='<circle cx="'+sx(i).toFixed(1)+'" cy="'+sy(v).toFixed(1)+'" r="3.5" fill="'+s.col+'"><title>'+xesc(r.label+' · '+s.label+': '+fmt(v))+'</title></circle>'; }); });
  g+='</svg>';
  return g + (res.series.length>1? legendHTML(res.series.slice(0,12)) : '');
}
// Three bars fill the space; long names sit above their bar when the box is narrow.
function barClass(labels){ var long=labels.some(function(l){ return String(l).length>8; }); return (labels.length<=6? ' few' : '')+(narrow() && long? ' above' : ''); }
function drawBars(res, cfg){
  var mx=0; res.rows.forEach(function(r){ r.vals.forEach(function(v){ if (v!=null) mx=Math.max(mx,v); }); });
  var h='<div class="chart wide'+barClass(res.rows.map(function(r){ return r.label; }))+'"><p class="small">'+esc(measHe(cfg.v,cfg.g))+'</p>'+res.rows.map(function(r){
    return '<div class="row"><span><bdi>'+esc(r.label)+'</bdi></span><div>'+r.vals.map(function(v,si){ return '<i style="background:'+res.series[si].col+';width:'+(v? Math.max(1,v/mx*100):0).toFixed(1)+'%;'+(res.series.length>1?'height:'+(res.rows.length<=6?'14px':'8px'):'')+'"></i>'; }).join('')+'</div><b>'+r.vals.map(fmt).join(' · ')+'</b></div>'; }).join('')+'</div>';
  return h + (res.series.length>1? legendHTML(res.series.slice(0,12)) : '');
}
function drawPie(res, cfg){
  var rows=res.rows.filter(function(r){ return r.vals[0]>0; }), tot=0; rows.forEach(function(r){ tot+=r.vals[0]; });
  if (!tot) return '<p class="small">אין מה לחלק.</p>';
  rows.sort(function(a,b){ return b.vals[0]-a.vals[0]; });
  var top=rows.slice(0,8), rest=rows.slice(8), acc=0, stops=[], items=[];
  top.forEach(function(r,i){ var col=cfg.g==='species'? (SP_COL[r.k]||CYCLE[i%CYCLE.length]) : (cfg.g==='ptype'? PT_COL[r.k] : CYCLE[i%CYCLE.length]); var a=acc/tot*100; acc+=r.vals[0]; stops.push(col+' '+a.toFixed(2)+'% '+(acc/tot*100).toFixed(2)+'%'); items.push({col:col, label:r.label+' · '+Math.round(r.vals[0]/tot*100)+'%'}); });
  if (rest.length){ stops.push(OTHER_COL+' '+(acc/tot*100).toFixed(2)+'% 100%'); items.push({col:OTHER_COL, label:'עוד '+rest.length+' · '+Math.round((tot-acc)/tot*100)+'%'}); }
  return '<div class="pie" style="background:conic-gradient('+stops.join(',')+')"></div>'+legendHTML(items);
}
function drawTable(res, cfg){
  var rows=res.rows.slice(0,24), multi=res.series.length>1;
  var h='<div class="scroll"><table class="row1"><tr><th>'+esc(DIMS[cfg.g].he)+'</th>'+(multi? res.series.slice(0,8).map(function(s){ return '<th><bdi>'+esc(s.label)+'</bdi></th>'; }).join('') : '<th>'+esc(measHe(cfg.v,cfg.g))+'</th>')+'</tr>'+
    rows.map(function(r){ return '<tr><td><bdi>'+esc(r.label)+'</bdi></td>'+r.vals.slice(0,multi?8:1).map(function(v){ return '<td>'+fmt(v)+'</td>'; }).join('')+'</tr>'; }).join('')+'</table></div>';
  if (res.rows.length>24) h+='<p class="small">ועוד '+(res.rows.length-24)+' שורות.</p>';
  return h;
}
function drawRaw(res){
  var R=fieldRows(), rows=res.idx.slice(0,12);
  return '<div class="scroll"><table class="row1"><tr><th>שנה</th><th>חודש</th><th>חלקה</th><th>מין</th><th>משקל (גרם)</th><th>אורך כף הרגל האחורית (מ"מ)</th></tr>'+rows.map(function(i){ var r=R[i]; return '<tr><td>'+r.y+'</td><td>'+r.m+'</td><td>'+r.p+'</td><td>'+(r.s||'<span class="blank">ריק</span>')+'</td><td>'+(r.w==null?'':r.w)+'</td><td>'+(r.h==null?'':r.h)+'</td></tr>'; }).join('')+'</table></div><p class="small">ועוד '+(res.idx.length-12).toLocaleString('en-US')+' שורות. זו רשימה, עוד לא תשובה.</p>';
}
function drawCard(res, cfg){ return '<div class="card"><b>'+(res.val==null?'אין ערך':fmt(res.val))+'</b><span>'+esc(measHe(cfg.v,'all'))+'</span></div>'; }
function missingMsg(cfg){
  if (!cfg.chart) return 'בחרי גרף, והוא יופיע כאן.';
  if (cfg.chart==='scatter') return !cfg.g? 'מה כל נקודה מייצגת?' : (!cfg.x? 'מה יהיה על הציר האופקי?' : 'מה יהיה על הציר האנכי?');
  if (cfg.chart==='card') return 'איזה מספר יופיע בכרטיס?';
  if (cfg.chart==='hist') return !cfg.x? 'איזה ערך מחלקים לטווחים?' : 'כמה רחב כל טווח?';
  if (cfg.chart==='box') return !cfg.g? 'קופסה לכל מה?' : 'איזה ערך בקופסה?';
  if (cfg.chart==='stack') return !cfg.g? 'עמודה לכל מה?' : 'לפי מה מחלקים כל עמודה לחלקים?';
  return !cfg.g? (cfg.chart==='pie'?'לפי מה מחלקים את העוגה?':'מה יהיה על הציר?') : 'איזה מספר מודדים?';
}
var VAL_HE = { wgt:'משקל (גרם)', hfl:'אורך כף הרגל (מ"מ)' };
function drawHist(res, cfg){
  var mx=Math.max.apply(null, res.rows.map(function(r){ return r.vals[0]; }))||1;
  return '<div class="chart wide hist"><p class="small">מספר לכידות בכל טווח של '+esc(VAL_HE[cfg.x])+'</p>'+res.rows.map(function(r){
    return '<div class="row"><span><bdi dir="ltr">'+esc(r.label)+'</bdi></span><div><i style="background:#c4572c;width:'+(r.vals[0]/mx*100).toFixed(1)+'%"></i></div><b>'+fmt(r.vals[0])+'</b></div>'; }).join('')+'</div>'+
    (res.dropped? '<p class="small">'+res.dropped.toLocaleString('en-US')+' שורות בלי ערך לא נספרו.</p>' : '');
}
function drawBox(res, cfg){
  var mx=0; res.boxes.forEach(function(b){ mx=Math.max(mx, b.max, b.out.length? b.out[b.out.length-1] : 0); }); mx=niceMax(mx);
  var X=function(v){ return (v/mx*100).toFixed(1)+'%'; };
  return '<div class="chart wide box'+(narrow()?' above':'')+'"><p class="small">'+esc(VAL_HE[cfg.x])+'. הקופסה: רבע עד שלושה רבעים מהחיות, הקו בתוכה: החציון, הנקודות: ערכים רחוקים מהרוב. ליד כל קופסה: החציון · מספר הערכים הרחוקים.</p>'+res.boxes.map(function(b){
    var outs=b.out.filter(function(v,i,a){ return a.indexOf(v)===i; }).map(function(v){ return '<em style="inset-inline-start:'+X(v)+'"></em>'; }).join('');
    return '<div class="row"><span><bdi>'+esc(b.label)+'</bdi></span><div class="bx" role="img" aria-label="'+esc(b.label+': חציון '+fmt(b.med)+', רבעונים '+fmt(b.q1)+' ו-'+fmt(b.q3)+', '+b.out.length+' ערכים רחוקים')+'">'+
      '<s style="inset-inline-start:'+X(b.min)+';width:calc('+X(b.max)+' - '+X(b.min)+')"></s><u style="inset-inline-start:'+X(b.q1)+';width:calc('+X(b.q3)+' - '+X(b.q1)+')"></u><q style="inset-inline-start:'+X(b.med)+'"></q>'+outs+
      '</div><b>'+fmt(b.med)+' · '+b.out.length+'</b></div>'; }).join('')+'<p class="small">הסקאלה: 0 בצד ימין, '+fmt(mx)+' בצד שמאל.</p></div>';
}
function drawStack(res, cfg){
  return '<div class="chart wide stack'+(narrow()?' above':'')+'"><p class="small">חלק מכלל הלכידות בכל '+esc(DIMS[cfg.g].he)+' (100%). בסוגריים: מספר הלכידות. אחוז מדויק: מעבר עכבר על צבע.</p>'+res.rows.map(function(r){
    var al=r.label+': '+res.series.map(function(se,si){ return se.label+' '+Math.round(r.vals[si])+'%'; }).join(', ');
    return '<div class="row"><span><bdi>'+esc(r.label)+'</bdi> <small>('+r.n.toLocaleString('en-US')+')</small></span><div class="st" role="img" aria-label="'+esc(al)+'">'+r.vals.map(function(v,si){ return '<i style="background:'+res.series[si].col+';width:'+v.toFixed(1)+'%" title="'+esc(res.series[si].label+': '+Math.round(v)+'%')+'"></i>'; }).join('')+'</div><b></b></div>'; }).join('')+'</div>'+legendHTML(res.series);
}
function drawRes(res, cfg){
  if (res.ok && cfg.chart==='hist') return drawHist(res,cfg);
  if (res.ok && cfg.chart==='box') return drawBox(res,cfg);
  if (res.ok && cfg.chart==='stack') return drawStack(res,cfg);
  if (!res.ok && !res.tooMany) return '<p class="wb-wait">'+esc(missingMsg(cfg))+'</p>';
  if (cfg.chart==='scatter') return drawScatter(res,cfg) + (res.dropped? '<p class="small">'+res.dropped.toLocaleString('en-US')+' '+({capture:'לכידות',species:'מינים',plot:'חלקות',year:'שנים'}[cfg.g]||'קבוצות')+' בלי ערך באחד הצירים לא מופיעים בגרף.</p>' : '');
  if (cfg.chart==='card') return drawCard(res,cfg);
  if (res.tooMany){ if (cfg.chart==='table') return drawRaw(res); return '<p class="wb-wait">כל לכידה היא קבוצה לעצמה: '+res.cats.toLocaleString('en-US')+' '+(cfg.chart==='pie'?'פרוסות':'נקודות על הציר')+'. זה כבר לא גרף.</p>'; }
  if (res.cats>40 && cfg.chart!=='table' && !(cfg.chart==='line' && cfg.g==='ym')) return '<p class="wb-wait">'+res.cats+' קבוצות על ציר אחד. צפוף מדי לקריאה.</p>';
  if (cfg.chart==='line') return drawLine(res,cfg);
  if (cfg.chart==='cols') return drawBars(res,cfg);
  if (cfg.chart==='pie') return drawPie(res,cfg);
  if (cfg.chart==='table') return drawTable(res,cfg);
  return '';
}

/* ---------- the bench ---------- */
// The first decision has nothing to do with any software: what must the chart let us see?
var KINDS = [['compare','הבדל בין כמה קבוצות'],['time','איך משהו משתנה לאורך זמן'],['relation','אם שני מספרים עולים ויורדים יחד'],['part','איך שלם אחד מתחלק לחלקים'],['spread','איך מתפזרים הערכים'],['one','מספר אחד']];
var CHARTS_NEW = [['hist','היסטוגרמה'],['box','תרשים קופסה'],['stack','עמודות מוערמות 100%']];
var CHARTS = [['cols','עמודות'],['line','קו'],['scatter','פיזור'],['pie','עוגה'],['card','כרטיס מספר'],['table','טבלה']];
function newCfg(){ return {kind:null, chart:null, g:null, x:null, y:null, v:null, c:'none', f:{sp:[],pt:[],yr:[]}, clean:{neg:false,empty:false,na:false,nowgt:false}}; }
function el(tag, cls, html){ var e=document.createElement(tag); if (cls) e.className=cls; if (html!=null) e.innerHTML=html; return e; }
function chipRow(list, isOn, onTap){
  var d=el('div','chips');
  list.forEach(function(o){ var b=el('button',null,o[2]||esc(o[1])); b.type='button'; b.onclick=function(){ onTap(o[0]); sync(); }; b._v=o[0]; d.appendChild(b); });
  function sync(){ d.querySelectorAll('button').forEach(function(b){ b.setAttribute('aria-pressed', !!isOn(b._v)); }); }
  sync(); d.sync=sync; return d;
}
// One riddle screen: the chart stays in view, and one decision is open at a time.
// On a wide window finished decisions shrink to a row with "change"; on a phone they are tabs under the chart (index.html decides which).
var CHART_W = 0; // width of the box a chart is drawn in, so its text keeps a readable size
var CHART_H = 0; // height left for it in its pane; 0 when the pane grows with its content
function drawInto(box, res, cfg){
  var see=box.closest('.see'); CHART_W=box.clientWidth;
  CHART_H = see && getComputedStyle(see).overflowY==='auto' && !box.closest('.empty')? see.clientHeight-(box.getBoundingClientRect().top-see.getBoundingClientRect().top+see.scrollTop) : 0;
  box.innerHTML=drawRes(res, cfg);
}
// Drawing units for the height, so that the axis and the key are in view without scrolling.
function plotHeight(Wd, normal, key){ if (!CHART_H || !CHART_W) return normal; return Math.round(Math.max(Wd*.5, Math.min(normal*1.15, (CHART_H-(key? 62 : 26))*Wd/CHART_W))); }
// Draw now, and again when the phone is turned or the window is resized.
function liveChart(box, draw){
  function again(){ if (!box.isConnected) return window.removeEventListener('resize', again); draw(); }
  window.addEventListener('resize', again); draw();
}
function dimHe(k){ return DIMS[k]? DIMS[k].he : k; }
function fieldsText(cfg){
  var by=cfg.g? dimHe(cfg.g) : '', col=cfg.c && cfg.c!=='none'? ', בצבעים לפי '+dimHe(cfg.c) : '';
  if (cfg.chart==='scatter') return measHe(cfg.x,cfg.g)+' מול '+measHe(cfg.y,cfg.g)+', נקודה לכל '+by+col;
  if (cfg.chart==='card') return measHe(cfg.v,null);
  if (cfg.chart==='hist') return VAL_HE[cfg.x]+', בטווחים של '+cfg.bin;
  if (cfg.chart==='box') return VAL_HE[cfg.x]+', לפי '+by;
  if (cfg.chart==='stack') return 'חלקים לפי '+dimHe(cfg.c)+', עמודה לכל '+by;
  return measHe(cfg.v,cfg.g)+', לפי '+by+col;
}
function filterText(cfg, keys){
  var all={sp:'כל המינים', pt:'כל החלקות', yr:'כל השנים'}, many={sp:' מינים', pt:' סוגי חלקות', yr:' שנים'}, name={sp:spName, pt:function(t){ return PT_HE[t]; }, yr:String};
  return keys.map(function(k){ var a=cfg.f[k]; return !a.length? all[k] : (a.length<3? a.map(name[k]).join(' ו') : a.length+many[k]); }).join(', ');
}
// "להוציא שורות בלי מין (חלקה ריקה)" becomes a name and an explanation under it.
function cleanParts(label){ var m=/^(?:להוציא )?(.*?)(?: \((.*)\))?$/.exec(label); return {name:m[1], why:m[2]||''}; }
function bench(api, P, state){
  var cfg=state.cfg, total=fieldRows().length, fkeys=P.filters||['sp','pt','yr'], cleanList=P.clean||CLEAN;
  var root=el('div','bench'), see=el('div','see'), tabs=el('div','tabs'), dec=el('div','dec'), out=el('div','wb-out'), info=el('p','small rows');
  see.appendChild(el('p','big',esc(state.question||P.q)));
  see.appendChild(el('p','small','ההשערה שלך: '+esc(state.hypothesis)));
  var src=null; if (P.preview){ src=el('details','src','<summary>הטבלה שממנה בונים</summary>'+P.preview()); src.open=true; see.appendChild(src); }
  see.appendChild(out); see.appendChild(info);
  root.appendChild(see); root.appendChild(tabs); root.appendChild(dec); api.body.appendChild(root);
  tabs.setAttribute('role','group'); tabs.setAttribute('aria-label','ההחלטות על הגרף');

  var go=el('button','go'); go.type='button'; api.act(go);
  var secs=[], cur=0, reached=0, FIELDS=2, locked=false;
  function ready(){ return !!(state.res && (state.res.ok || state.res.tooMany)); }
  function sec(tab, title, text, ok){
    var box=el('section','dsec'), row=el('button','d-row'), open=el('div','d-open'), i=secs.length, t=el('button',null,'<span>'+tab+'</span>');
    row.type=t.type='button'; row.onclick=t.onclick=function(){ show(i, true); };
    open.appendChild(el('h3',null,title)); box.appendChild(row); box.appendChild(open); dec.appendChild(box); tabs.appendChild(t);
    secs.push({box:box, row:row, open:open, tab:t, name:tab, title:title, text:text, ok:ok}); return open;
  }
  function paint(){
    secs.forEach(function(s,i){
      var isCur=i===cur, done=i<reached && s.ok();
      s.box.hidden=i>reached; s.box.classList.toggle('cur',isCur); s.row.hidden=isCur; s.open.hidden=!isCur;
      s.row.innerHTML='<span>'+s.title+'</span><b>'+esc(s.ok()? s.text() : 'עוד לא נבחר')+'</b><i>שינוי</i>';
      s.tab.disabled=locked||i>reached; s.tab.classList.toggle('done',done&&!isCur); s.tab.setAttribute('aria-pressed',isCur);
    });
    var last=reached===secs.length-1;
    go.textContent= last? 'זה עונה על השאלה' : 'המשך ל'+secs[cur+1].name;
    go.disabled= last? false : !secs[cur].ok();
  }
  function show(i, focus){
    cur=i; reached=Math.max(reached,i); paint(); dec.scrollTop=0;
    if (focus){ var b=(secs[i].ok() && secs[i].open.querySelector('[aria-pressed=true]'))||secs[i].open.querySelector('button,summary'); if (b) b.focus({preventScroll:true}); }
    if (secs[i].box.scrollIntoView) secs[i].box.scrollIntoView({block:'nearest'});
  }
  function changed(){ state.res=build(cfg); root.classList.toggle('empty',!cfg.chart); drawInto(out, state.res, cfg);
    info.textContent=state.res.n.toLocaleString('en-US')+' '+(P.unit||'שורות')+' מתוך '+total.toLocaleString('en-US')+' אחרי הסינון והניקוי'; paint(); }

  // A choice was made, so the remark about the previous chart no longer applies.
  root.addEventListener('click', function(e){ if (e.target.closest('.d-open button') && !locked) $('pzTalk').innerHTML=''; });

  // 1. The purpose comes before the chart.
  var o=sec('מטרה','מה הגרף צריך להראות?', function(){ return KINDS.filter(function(k){ return k[0]===cfg.kind; })[0][1]; }, function(){ return !!cfg.kind; });
  var kinds=chipRow(KINDS, function(v){ return cfg.kind===v; }, function(v){ cfg.kind=v; show(reached>1? reached : 1, true); }); kinds.className='pickrows'; o.appendChild(kinds);
  // 2. The chart.
  var list=P.charts? CHARTS.concat(CHARTS_NEW) : CHARTS, ico={cols:'cols',line:'line',scatter:'dots',pie:'pie',card:'kpi',table:'table',hist:'cols',box:'table',stack:'cols'};
  o=sec('גרף','איזה גרף מראה את זה?', function(){ return list.filter(function(c){ return c[0]===cfg.chart; })[0][1]; }, function(){ return !!cfg.chart; });
  var charts=chipRow(list.map(function(c){ return [c[0], c[1], '<span class="ico '+ico[c[0]]+'"></span>'+esc(c[1])]; }), function(v){ return cfg.chart===v; },
    function(v){ cfg.chart=v; if (src) src.open=false; fields(); changed(); show(FIELDS, true); }); charts.className='pickcharts'; o.appendChild(charts);
  // 3. What goes into it.
  var fieldsBox=el('div'); sec('שדות','מה נכנס לגרף?', function(){ return fieldsText(cfg); }, ready).appendChild(fieldsBox);
  function group(label, row){ fieldsBox.appendChild(el('h4',null,label)); fieldsBox.appendChild(row); }
  function pick(label, opts, key){
    group(label, chipRow(opts.map(function(o){ return [o, o==='none'?'בלי':(DIMS[o]? DIMS[o].he : measHe(o, key==='g'?null:cfg.g))]; }), function(v){ return cfg[key]===v; }, function(v){ cfg[key]=v;
      if (key==='g'){ fields(); var b=fieldsBox.querySelector('[aria-pressed=true]'); if (b) b.focus({preventScroll:true}); } changed(); }));
  }
  function fields(){
    fieldsBox.innerHTML='';
    if (!cfg.chart) return;
    var dims=P.dims, meas=P.meas, colors=['none'].concat(P.colors||['species','ptype']);
    var col = colors.length>1? pick : function(){};
    if (cfg.chart==='scatter'){ pick('כל נקודה היא', dims, 'g'); pick('ציר אופקי', meas, 'x'); pick('ציר אנכי', meas, 'y'); col('צבע לפי', colors, 'c'); }
    else if (cfg.chart==='card'){ pick('המספר בכרטיס', meas, 'v'); }
    else if (cfg.chart==='hist'||cfg.chart==='box'){
      if (cfg.chart==='box') pick('קופסה לכל', dims.filter(function(d){ return d!=='capture'; }), 'g');
      group(cfg.chart==='hist'? 'הערך שמחלקים לטווחים' : 'הערך בקופסה', chipRow(['wgt','hfl'].map(function(o){ return [o, VAL_HE[o]]; }), function(v){ return cfg.x===v; }, function(v){ cfg.x=v; changed(); }));
      if (cfg.chart==='hist') group('רוחב כל טווח', chipRow([5,10,20,50].map(function(o){ return [o, String(o)]; }), function(v){ return cfg.bin===v; }, function(v){ cfg.bin=v; changed(); }));
    }
    else if (cfg.chart==='stack'){ pick('עמודה לכל', dims.filter(function(d){ return d!=='capture'; }), 'g'); pick('חלקים לפי', ['species','ptype'], 'c'); }
    else if (cfg.chart==='pie'){ pick('פרוסות לפי', dims, 'g'); pick('גודל הפרוסה', meas, 'v'); }
    else if (cfg.chart==='table'){ pick('שורה לכל', dims, 'g'); pick('המספר בטבלה', meas, 'v'); col('עמודה לכל', colors, 'c'); }
    else { pick(cfg.chart==='line'?'ציר אופקי':'פס לכל', dims, 'g'); pick(cfg.chart==='line'?'גובה הקו':'אורך הפס', meas, 'v'); col(cfg.chart==='line'?'קו נפרד לכל':'פסים בצבעים לפי', colors, 'c'); }
  }
  fields();
  // 4. Filters, for the riddles that have them.
  if (fkeys.length){
    var flt=el('div','flt'); sec('סינון','על מי השאלה? <small>(סינון)</small>', function(){ return filterText(cfg, fkeys); }, function(){ return true; }).appendChild(flt);
    var fgroup=function(title, key, list){
      var det=el('details'), sum=el('summary'); det.appendChild(sum);
      function label(){ var a=cfg.f[key]; sum.innerHTML='<span>'+title+'</span><b>'+(a.length? a.length+' נבחרו' : 'הכול')+'</b>'; clr.hidden=!a.length; }
      det.appendChild(chipRow(list, function(v){ return cfg.f[key].indexOf(v)>=0; }, function(v){ var a=cfg.f[key], i=a.indexOf(v); if (i>=0) a.splice(i,1); else a.push(v); label(); changed(); }));
      var clr=el('button','link','לבטל סינון'); clr.type='button'; clr.onclick=function(){ cfg.f[key]=[]; label(); det.querySelector('.chips').sync(); changed(); sum.focus(); }; det.appendChild(clr);
      label(); flt.appendChild(det);
    };
    if (has(fkeys,'sp')) fgroup('מינים', 'sp', (P.spList||MAIN_SP).map(function(c){ return [c, spLabel(c), esc(spName(c))+' <i>'+c+'</i>']; }));
    if (has(fkeys,'pt')) fgroup('סוג חלקה', 'pt', ['control','exclosure','removal'].map(function(t){ return [t, PT_HE[t]]; }));
    if (has(fkeys,'yr')) fgroup('שנים', 'yr', YEARS.map(function(y){ return [y, String(y)]; }));
  }
  // 5. Cleaning.
  o=sec('ניקוי','אילו שורות להוציא מהבדיקה? <small>(ניקוי)</small>', function(){ var n=cleanList.filter(function(c){ return cfg.clean[c[0]]; }).map(function(c){ return cleanParts(c[1]).name; }); return n.length? n.join(', ') : 'לא הוצאו שורות'; }, function(){ return true; });
  var cl=chipRow(cleanList.map(function(c){ var p=cleanParts(c[1]); return [c[0], c[1], '<span class="box"></span><span><b>'+esc(p.name)+'</b>'+(p.why? '<small>'+esc(p.why)+'</small>' : '')+'</span>']; }), function(v){ return cfg.clean[v]; }, function(v){ cfg.clean[v]=!cfg.clean[v]; changed(); }); cl.className='checks'; o.appendChild(cl);

  go.onclick=function(){
    if (reached<secs.length-1) return show(cur+1, true);
    if (P.kind.indexOf(cfg.kind)<0) return api.fail('עוד לפני הגרף: '+P.kindHint);
    if (!ready()) return api.fail(missingMsg(cfg));
    var issue=P.check(cfg, state.res);
    if (issue) return api.fail(issue[0], issue[1]);
    locked=true; paint(); root.querySelectorAll('button').forEach(function(b){ b.disabled=true; }); root.classList.add('locked');
    api.ok(P.win, P.helper, 'מה רואים בגרף?');
  };
  liveChart(out, changed); show(0);
}
// Reading and concluding keep the chart in the same place the learner built it.
function besideChart(api, res, cfg){
  var root=el('div','split'), see=el('div','see'), out=el('div','wb-out'), ask=el('div','askp');
  see.appendChild(out); root.appendChild(see); root.appendChild(ask); api.body.appendChild(root);
  liveChart(out, function(){ drawInto(out, res, cfg); });
  return ask;
}
function readStep(P, q, state){
  return { hints:q.hints, render:function(api){
    // q.alt: show a variation of the learner's chart (same choices, one thing changed) instead of the chart itself.
    var cfg=q.alt? q.alt(JSON.parse(JSON.stringify(state.cfg))) : state.cfg, res=q.alt? build(cfg) : state.res, ask=besideChart(api, res, cfg);
    if (q.lead) ask.appendChild(el('p',null,esc(q.lead)));
    ask.appendChild(el('p','big',esc(q.ask)));
    var w=el('div','opts');
    q.opts.forEach(function(t,i){ var b=el('button'); b.type='button'; b.innerHTML='<bdi>'+esc(t)+'</bdi>'; b.onclick=function(){
      if (i===q.ok){ b.classList.add('ok'); w.querySelectorAll('button').forEach(function(x){ x.disabled=true; }); api.ok(q.fb[i], q.who||P.helper); }
      else { b.classList.add('no'); api.fail(q.fb[i], q.who||P.helper); } }; w.appendChild(b); });
    ask.appendChild(w);
  }};
}

/* ---------- the riddles ---------- */
function has(a, v){ return a.indexOf(v)>=0; }
function axes(cfg, a, b){ return (cfg.x===a && cfg.y===b) || (cfg.x===b && cfg.y===a); }
function notOnly(cfg, key, all){ return cfg.f[key].length && cfg.f[key].length<all; }
var LAB = [
  { id:'fence', title:'הגדר והשכנים', giver:'sahar', helper:'sahar',
    q:'האם סוג הגדר קשור למספר המכרסמים שנלכדים בחלקה?',
    kind:['compare'], kindHint:'השאלה משווה בין שלושה סוגי גדר.',
    intro:'שלושה סוגי גדרות, 24 חלקות. מה הגדר באמת משנה?',
    dims:['ptype','plot','species','year'], meas:['count','perPlot','distinct','wgt'], colors:['species','year'],
    hints:['השאלה משווה בין שלושה סוגי גדר. מה צריך להיות על הציר?','יש 10 חלקות ביקורת, 8 חלקות ניסוי עם גדר נגד מכרסמים גדולים ו-6 בלי מכרסמים. השוואה הוגנת סופרת לכל חלקה.','וזכרי מה מיינו בשורות הרטובות: שורה בלי מין היא לא לכידה, ושורה מחוץ לסבב לא נספרת.'],
    check:function(cfg){
      if (cfg.chart==='pie') return ['עוגה מראה איך שלם מתחלק לחלקים. כאן משווים שלוש קבוצות זו לזו.'];
      if (cfg.chart==='scatter') return ['נקודות מתאימות לשני מספרים שהולכים יחד. כאן יש קבוצה ומספר אחד.'];
      if (cfg.chart==='line') return ['קו מחבר דברים שבאים זה אחרי זה, כמו חודשים. בין סוגי גדר אין "אחרי".'];
      if (cfg.chart==='card') return ['מספר אחד לא משווה בין שלוש גדרות.'];
      if (cfg.chart==='table') return ['טבלה נותנת את המספרים, אבל גדעון לא יקרא טבלה. מה יראה את ההבדל במבט אחד?'];
      if (cfg.g!=='ptype') return [cfg.g==='plot'? '24 פסים. אפשר לראות, אבל השאלה על סוג הגדר, לא על כל חלקה.' : 'השאלה על סוג הגדר. מה יש אצלך על הציר?'];
      if (notOnly(cfg,'pt',3)) return ['חסר סוג גדר בגרף. איך משווים בלי כולם?'];
      if (cfg.v==='wgt') return ['משקל לא אומר כמה מכרסמים נלכדו.'];
      if (cfg.v==='count'||cfg.v==='distinct') return ['ספרת סך הכול. אבל לביקורת יש 10 חלקות, ולחלקות בלי מכרסמים רק 6. זו השוואה הוגנת?'];
      if (cfg.f.sp.length) return ['השאלה על כל המכרסמים, לא על מינים נבחרים.'];
      if (notOnly(cfg,'yr',11)) return ['למה רק חלק מהשנים? השאלה על כל התקופה.'];
      if (cfg.clean.na) return ['מישהו נעלם מהספירה. NA כאן הוא שם של מין.'];
      if (cfg.clean.nowgt) return ['מחקת לכידות אמיתיות רק כי חסר בהן משקל. כדי לספור לא צריך משקל.'];
      if (!cfg.clean.empty) return ['יש בספירה שורות בלי מין: חלקה שנבדקה ונמצאה ריקה. בחלקות בלי מכרסמים יש הרבה כאלה, והן מנפחות אותן.'];
      if (!cfg.clean.neg) return ['יש בקובץ לכידות מחוץ לסבב הרשמי. בהשוואה בין חלקות סופרים רק את הסבבים הרשמיים.'];
      return null;
    },
    win:'זה הגרף. כל חלקה נספרת באותו משקל.',
    reads:[
      {ask:'מה הגרף מראה?', opts:['בביקורת הכי הרבה לכל חלקה, ובחלקות בלי מכרסמים הכי מעט, אבל לא אפס','בחלקות בלי מכרסמים לא נלכד אף מכרסם','אין הבדל בין סוגי הגדר'], ok:0,
       fb:['כ-784 לחלקה בביקורת, 613 בחלקות הניסוי, ו-291 בלי מכרסמים.','תסתכלי שוב על הפס התחתון. הוא לא ריק.','ההבדל כמעט פי שלושה. זה לא "אין הבדל".'], hints:['השוו את שלושת הפסים.','הפס של "בלי מכרסמים" קצר, אבל לא ריק.','הראשונה.']},
      {ask:'חלקה "בלי מכרסמים", ובכל זאת כ-291 לכידות לחלקה. איך?', opts:['מכרסמים נכנסים בכל זאת. כשהם נלכדים מוציאים אותם מהחלקה','זו טעות בקובץ','בחלקות האלה אין גדר בכלל'], ok:0,
       fb:['נכון. לכן קוראים להן removal: מי שנכנס, מוצא החוצה.','אלה לכידות אמיתיות, עם משקל ותג.','יש גדר. היא פשוט לא מושלמת.'], hints:['מכרסם יכול לחפור או לטפס.','מה עושים עם מי שנלכד בחלקה כזו?','הראשונה.']}
    ]},
  { id:'feet', title:'רגליים וגוף', giver:'kaf', helper:'kaf',
    q:'האם משקל הגוף קשור לאורך כף הרגל האחורית, והאם הקשר דומה בכל המינים?',
    kind:['relation'], kindHint:'בכל לכידה נמדדים משקל הגוף ואורך כף הרגל האחורית. השאלה היא אם יש ביניהם קשר.',
    intro:'הופ! יש לי רגליים ענקיות. זה כי אני כבד, או כי אני קופץ?',
    dims:['capture','species','plot','year'], meas:['wgt','hfl','count','distinct'], colors:['species','ptype','year'],
    hints:['בכל רשומת לכידה יש שתי מדידות. איזה גרף יעזור לבדוק את הקשר ביניהן?','בחרי לכידה אחת לכל נקודה, משקל בציר אחד ואורך כף הרגל האחורית בשני. אפשר לבדוק גם ממוצעים לפי מין.','כדי לבדוק גם הבדלים בין מינים, צבעי את הנקודות לפי מין.'],
    check:function(cfg){
      if (cfg.chart!=='scatter') return [{cols:'עמודות משוות קבוצות. כאן בודקים קשר בין שתי מדידות בכל לכידה.', line:'קו מתאים לזמן. משקל הוא לא "לפני" ו"אחרי".', pie:'הופ? עוגה של משקלים?', card:'מספר אחד לא מראה שום קשר.', table:'14,000 שורות בטבלה. אף אחד לא יראה בהן קשר.'}[cfg.chart]];
      if (cfg.g!=='capture' && cfg.g!=='species') return ['בחרי מה כל נקודה תייצג: מדידות מלכידה אחת, או ממוצעים של מין.'];
      if (!axes(cfg,'wgt','hfl')) return ['השאלה עוסקת במשקל הגוף ובאורך כף הרגל האחורית. בדקי אילו מדדים בחרת לצירים.'];
      if (cfg.clean.na) return ['המכרסם הכבד ביותר בעמק נעלם מהגרף. NA הוא מין.'];
      if (cfg.f.sp.length) return ['השאלה על כל המינים. למה להסתיר חלק?'];
      if (cfg.c!=='species') return ['הקשר כבר נראה. צבע לפי מין יעזור להבחין גם בהבדלים בין מינים.'];
      return null;
    },
    win:'הופ! עכשיו רואים גם את הכלל וגם את היוצאים ממנו.',
    reads:[
      {ask:'איזה קשר רואים בין משקל הגוף לבין אורך כף הרגל האחורית?', opts:['ככל שהמשקל גבוה יותר, כף הרגל בדרך כלל ארוכה יותר','ככל שהמשקל גבוה יותר, כף הרגל קצרה יותר','אין שום קשר'], ok:0,
       fb:['נכון. הענן עולה משמאל לימין.','הענן עולה, לא יורד.','יש מגמה ברורה. היא לא מושלמת, אבל היא שם.'], hints:['לאן הענן הולך?','שמאל למטה, ימין למעלה.','הראשונה.']},
      {ask:'יש מין כבד מאוד, מעל 100 גרם, שאורך כף הרגל האחורית שלו הוא כ-31 מ"מ. מי זה?', opts:['חולדת העצים לבנת הגרון','חולדת הקנגורו בעלת זנב הדגל','חולדת הקנגורו של מריאם'], ok:0,
       fb:['כן. חולדת העצים מטפסת, לא קופצת. לחולדות הקנגורו, כמוני, רגליים ארוכות ביחס למשקל.','היא כבדה, אבל כף הרגל שלה ארוכה: כמעט 48 מ"מ.','לחולדת הקנגורו של מריאם משקל ממוצע של כ-44 גרם. חפשי מין כבד יותר.'], hints:['חפשי את הצבע של הנקודות הימניות.','מי מטפס במקום לקפוץ?','הראשונה.']}
    ]},
  { id:'season', title:'הקיץ של מי?', giver:'sahar', helper:'sahar',
    q:'עכבר הכיס המדברי וחולדת הקנגורו של מריאם: האם הם נלכדים הרבה באותה עונה?',
    kind:['time'], kindHint:'יש כאן קשר בין עונה לשכיחות, אבל כדי לראות אותו צריך לעקוב אחרי כל מין לאורך חודשי השנה.',
    intro:'ביומן שלי יש מינים של קיץ ומינים של חורף. תבדקי אם השניים האלה הולכים יחד.',
    dims:['month','year','species','plot'], meas:['count','perSurvey','distinct','wgt'], colors:['species','ptype'],
    hints:['עונה היא חלק מהשנה. מה צריך להיות על הציר?','השאלה על שני מינים בלבד, וכל אחד צריך קו משלו.','סנני רק את עכבר הכיס המדברי ואת חולדת הקנגורו של מריאם, ותני לכל מין צבע.'],
    check:function(cfg){
      if (cfg.chart==='scatter') return ['פיזור מראה זוגות של מספרים. כאן רוצים לראות איך כל מין עולה ויורד לאורך השנה.'];
      if (cfg.chart==='pie'||cfg.chart==='card') return ['השאלה על שינוי לאורך השנה. '+(cfg.chart==='pie'?'עוגה':'כרטיס')+' לא מראה שינוי.'];
      if (cfg.chart==='table') return ['טבלה של 12 חודשים ושני מינים? אפשר, אבל קשה לראות בה עלייה וירידה.'];
      if (cfg.g==='year') return ['שנים לא מראות עונות. איפה יש קיץ וחורף?'];
      if (cfg.g!=='month') return ['השאלה על עונה. מה יש אצלך על הציר?'];
      if (cfg.v==='wgt') return ['משקל לא אומר כמה נלכדו.'];
      if (!(has(cfg.f.sp,'PP') && has(cfg.f.sp,'DM'))) return [cfg.f.sp.length? 'חסר אחד משני המינים של השאלה.' : 'בגרף יש את כל המינים יחד. השאלה על שניים.'];
      if (cfg.f.sp.length>2) return ['יש בגרף מינים שהשאלה לא שואלת עליהם.'];
      if (cfg.c!=='species') return ['שני המינים מחוברים לקו אחד. איך תשווי ביניהם?'];
      if (cfg.clean.na||cfg.clean.nowgt) return ['ניקית יותר ממה שצריך. מה זה משנה לשני המינים האלה?'];
      return null;
    },
    win:'שני קווים, שתי עונות. בדיוק כמו ביומן.',
    reads:[
      {ask:'מה הקשר בין העונה לשני המינים?', opts:['הפוך: עכבר הכיס המדברי בשיא בקיץ ובסתיו, חולדת הקנגורו של מריאם בחורף ובאביב','שניהם בשיא באותם חודשים','אין הבדל בין החודשים'], ok:0,
       fb:['נכון. כשאחד עולה, השני יורד.','תסתכלי על יולי ואוגוסט. מי למעלה ומי למטה?','יש הבדל של פי עשרה בין פברואר לספטמבר אצל עכבר הכיס המדברי.'], hints:['מתי כל קו בשיא?','עכבר הכיס המדברי ממריא ביוני וספטמבר.','הראשונה.']},
      {ask:'ביולי ובאוגוסט היו רק 8 סבבים, ובמאי 11. איזה מדד מתקן את זה?', opts:['לכידות לסבב','מספר לכידות','משקל ממוצע'], ok:0,
       fb:['נכון. החלוקה במספר הסבבים מתקנת פער אחד בדגימה. כדי להשוות במדויק צריך לבדוק גם כמה מלכודות הופעלו בכל סבב.','מספר לכידות מעניש חודשים שבהם חיפשו פחות.','משקל לא סופר.'], hints:['יש חודשים שבהם חיפשו פחות.','מחלקים במספר הסבבים כצעד ראשון.','הראשונה.']}
    ]},
  { id:'neighbors', title:'השכנים מהחורים הקטנים', giver:'kaf', helper:'kaf',
    q:'בחלקה שיש בה הרבה חולדות קנגורו של מריאם, יש פחות עכברי כיס של ביילי?',
    kind:['relation'], kindHint:'לכל חלקה יש שני מספרים: כמה חולדות קנגורו וכמה עכברי כיס. השאלה אם כשאחד גבוה, השני נמוך.',
    intro:'הופ. אומרים שאיפה שאני גר, עכברי הכיס של ביילי לא באים. זה נכון?',
    dims:['plot','ptype','species','capture','year'], meas:['cnt:DM','cnt:PB','count','perPlot'], colors:['ptype','species'],
    hints:['הופ! לכל חלקה יש שני מספרים: כמה ממני וכמה מהם. איזה גרף מראה זוג מספרים?','כל נקודה צריכה להיות חלקה. ציר אחד לכל מין.','ויש חלקות שבהן אף מכרסם לא אמור להיות. הן מושכות את התמונה. סמני אותן בצבע או הוציאי אותן.'],
    check:function(cfg){
      if (cfg.chart==='cols'||cfg.chart==='table') return ['24 חלקות, 48 מספרים. אפשר, אבל קשה לראות אם כשאחד גבוה השני נמוך. יש גרף שמראה זוג מספרים כנקודה אחת.'];
      if (cfg.chart==='line') return ['קו מחבר דברים שבאים זה אחרי זה. חלקה 8 לא באה "אחרי" חלקה 7.'];
      if (cfg.chart!=='scatter') return ['הופ? זה לא מראה שני מינים יחד.'];
      if (cfg.g==='capture') return ['לכידה אחת היא חיה אחת. היא לא יכולה להיות גם אני וגם עכבר כיס.'];
      if (cfg.g==='ptype') return ['שלוש נקודות בלבד? השאלה על כל חלקה.'];
      if (cfg.g!=='plot') return ['מה כל נקודה מייצגת? השאלה על חלקות.'];
      if (!axes(cfg,'cnt:DM','cnt:PB')) return ['על הצירים צריך שני מינים, כל אחד בציר משלו.'];
      if (cfg.f.sp.length) return ['סיננת מינים, אבל כל ציר כבר סופר מין אחד. מה הסינון משנה?'];
      if (cfg.f.pt.length && !(has(cfg.f.pt,'control') && has(cfg.f.pt,'exclosure'))) return ['חסר בגרף סוג חלקה שבו אחד המינים שולט. איך תראי את הקשר בלי שני הצדדים?'];
      if (has(cfg.f.pt,'removal') || (!cfg.f.pt.length && cfg.c!=='ptype')) return ['יש בגרף חלקות בלי מכרסמים. שם אין כמעט אף אחד מאיתנו, והן מבלבלות את התמונה. איך תבדילי אותן?'];
      return null;
    },
    win:'הופ! תראי איך הנקודות בורחות זו מזו.',
    reads:[
      {ask:'מה הקשר?', opts:['שלילי: בחלקה עם הרבה חולדות קנגורו של מריאם יש מעט עכברי כיס של ביילי','חיובי: הרבה מזה, הרבה מזה','אין קשר'], ok:0,
       fb:['כן. חלקות הביקורת למטה מימין, חלקות הניסוי למעלה משמאל.','הנקודות לא עולות יחד. הן בורחות לשני צדדים.','יש שתי קבוצות ברורות, משני צדי הגרף.'], hints:['איפה נמצאות חלקות הביקורת?','ואיפה חלקות הניסוי?','הראשונה.']},
      {ask:'מה מחזק כאן טענה שהרחקת חולדות הקנגורו משפיעה על עכבר הכיס של ביילי?', opts:['החוקרים הגבילו את כניסתן לחלק מהחלקות והשוו לחלקות ביקורת','אי אפשר לבדוק השפעה בשום דרך','רק העובדה שהקשר בגרף חזק'], ok:0,
       fb:['נכון. ההתערבות וההשוואה לביקורת מוסיפות ראיה מעבר לקשר שבגרף.','כאן נערך ניסוי: שינו את הגישה של חולדות הקנגורו והשוו לחלקות ביקורת.','חוזק הקשר לבדו אינו מוכיח מה גרם להבדל.'], hints:['מי קבע לאילו חלקות חולדות הקנגורו יוכלו להיכנס?','החוקרים קבעו זאת בעזרת גדרות.','הראשונה.']}
    ]},
  { id:'together', title:'עולים ויורדים יחד', giver:'gid', helper:'sahar',
    q:'גדעון טוען: עכבר הקקטוס ועכבר החגבים הדרומי עולים ויורדים יחד משנה לשנה. בדקי בהשוואה הוגנת בין השנים.',
    kind:['time','relation'], kindHint:'גדעון מדבר על שני מינים שעולים ויורדים יחד משנה לשנה.',
    intro:'אני רואה דפוס. אם שניהם עולים יחד, אחד רודף אחרי השני. פשוט.',
    dims:['year','month','species','plot'], meas:['count','perSurvey','distinct','wgt'], colors:['species','ptype'],
    hints:['גדעון מדבר על שנים. ומה קרה בחלק מהשנים?','ב-2020 היו 2 סבבים, וב-2022 היו 13. מה ישווה חיפוש לחיפוש?','לכידות לסבב, לכל שנה, קו לכל אחד משני המינים.'],
    check:function(cfg){
      if (cfg.chart==='pie'||cfg.chart==='card') return ['השאלה על שינוי משנה לשנה. זה לא נראה ב'+(cfg.chart==='pie'?'עוגה':'כרטיס')+'.','gid'];
      if (cfg.chart==='table') return ['טבלה עם 22 מספרים. גדעון ירצה לראות את זה, לא לקרוא.','gid'];
      if (cfg.chart==='scatter') return ['פיזור יכול לעבוד, אבל אז לא רואים מתי. גדעון מדבר על שנים. מה מראה שנים ברצף?'];
      if (cfg.g==='month') return ['חודשים מראים עונה. גדעון מדבר על שנים.'];
      if (cfg.g!=='year') return ['מה יש על הציר? הטענה על שנים.'];
      if (cfg.v==='wgt') return ['משקל לא אומר כמה נלכדו.'];
      if (cfg.v==='count'||cfg.v==='distinct') return ['2020 שוב? ב-2020 היו 2 סבבים, וב-2022 היו 13. זו השוואה הוגנת בין שנים?'];
      if (!(has(cfg.f.sp,'PE') && has(cfg.f.sp,'OT'))) return [cfg.f.sp.length? 'חסר אחד משני המינים של הטענה.' : 'יש בגרף את כל המינים יחד. הטענה על שניים.'];
      if (cfg.f.sp.length>2) return ['יש בגרף מינים שגדעון לא דיבר עליהם.'];
      if (cfg.c!=='species') return ['שני המינים מחוברים לקו אחד. איך תראי שהם עולים יחד?'];
      return null;
    },
    win:'הוגן. עכשיו נראה מה גדעון יגיד.',
    reads:[
      {ask:'הם באמת עולים ויורדים יחד?', opts:['כן. שניהם בשיא ב-2023 ונמוכים ברוב השנים האחרות','לא, הם הפוכים','אי אפשר לדעת בלי ניסוי'], ok:0, who:'gid',
       fb:['אמרתי לכם.','תסתכלי על 2023. שניהם שם למעלה.','את זה שהם עולים יחד אפשר לראות. "למה" זו כבר שאלה אחרת.'], hints:['איפה השיא של כל קו?','2023, אצל שניהם.','הראשונה.']},
      {ask:'אז עכבר החגבים רודף אחרי עכבר הקקטוס?', opts:['לא בהכרח. ב-2023 כמעט כל המינים עלו, אולי כי הייתה שנה עשירה במזון','כן, הקשר חזק, אז זו הסיבה','כן, כי הוא טורף'], ok:0, who:'sahar',
       fb:['נכון. שני דברים יכולים לעלות יחד כי משהו שלישי מזיז את שניהם.','קשר חזק עדיין לא אומר מי גורם למה. אולי אף אחד מהם.','הוא טורף חרקים ועקרבים בעיקר. וגם אילו אכל עכברים, קשר לבד לא מוכיח סיבה.'], hints:['מה עוד עלה ב-2023?','עכבר הכיס של ביילי וחולדת הקנגורו של מריאם עלו גם הם.','הראשונה.']}
    ]},
  { id:'small', title:'קטן ושכיח?', giver:'dor', helper:'dor',
    q:'האם מינים קטנים נלכדים יותר פעמים ממינים גדולים?',
    kind:['relation'], kindHint:'לכל מין יש שני מספרים: כמה הוא שוקל וכמה פעמים נלכד. השאלה אם הם קשורים.',
    intro:'יש לי תחושה שהקטנים תמיד בכל מקום. תחושה זה לא נתון.',
    dims:['species','capture','plot','year'], meas:['wgt','count','distinct','hfl'], colors:['species','ptype'],
    spList:MAIN_SP.concat(['PM','SH','RO','PL','BA','SF']),
    hints:['לכל מין יש שני מספרים: כמה הוא שוקל, וכמה פעמים נלכד.','כל נקודה צריכה להיות מין.','ואל תשכחי: יש מין שהקוד שלו נראה כמו "אין נתון".'],
    check:function(cfg){
      if (cfg.chart==='cols') return ['פסים של משקל ופסים של לכידות, בשני גרפים? אפשר. אבל יש גרף אחד שמראה את שניהם לכל מין.'];
      if (cfg.chart==='table') return ['30 מינים בטבלה. את הקשר עוד צריך לחפש בעיניים.'];
      if (cfg.chart!=='scatter') return ['זה לא מראה גודל ושכיחות יחד.'];
      if (cfg.g==='capture') return ['כל לכידה שווה 1. איך תספרי כמה פעמים נלכד כל מין?'];
      if (cfg.g!=='species') return ['השאלה על מינים. מה כל נקודה מייצגת?'];
      if (!(axes(cfg,'wgt','count')||axes(cfg,'wgt','distinct'))) return ['צריך גודל על ציר אחד, וכמה נלכד על השני.'];
      if (cfg.clean.na) return ['המין הכבד בעמק נעלם. בלי הנקודה שלו התמונה אחרת.'];
      if (cfg.clean.nowgt) return ['מחקת לכידות רק כי חסר בהן משקל. כך כל מין נספר פחות ממה שנלכד.'];
      if (cfg.f.sp.length && cfg.f.sp.length<6) return ['כמה מינים בודדים לא מספיקים כדי לדבר על "קטנים" ו"גדולים".'];
      return null;
    },
    win:'נקודה לכל מין. עכשיו בואי נראה אם התחושה שלי מחזיקה.',
    reads:[
      {ask:'מה הגרף מראה?', opts:['אין קשר פשוט: הנלכד ביותר קטן, אבל קטנים אחרים נדירים, וחולדת הקנגורו של מריאם גם כבדה וגם שכיחה','ככל שהמין קטן יותר, הוא נלכד יותר','ככל שהמין כבד יותר, הוא נלכד יותר'], ok:0,
       fb:['נכון. עכבר הכיס המשיי הוא הקל ביותר, ונלכד רק כמאה פעמים.','ומה עם עכבר הכיס המשיי? 7.5 גרם, ומעט מאוד לכידות.','חולדת העצים לבנת הגרון היא הכבדה ביותר, ונדירה.'], hints:['תסתכלי על הנקודות השמאליות. כולן גבוהות?','עכבר הכיס המשיי, העכבר הננסי הצפוני ועכבר הקציר של המישורים קטנים ונדירים.','הראשונה.']},
      {ask:'גם "אין קשר" היא תשובה. מה היא אומרת?', opts:['שגודל הגוף לבד לא מסביר כמה מכל מין נלכד','שהנתונים לא טובים','שצריך לנסות עוד גרפים עד שיימצא קשר'], ok:0,
       fb:['נכון. ואז שואלים מה עוד משפיע: מזון, עונה, שכנים.','הנתונים טובים. הם פשוט לא מסכימים עם התחושה שלי.','מי שמחפש עד שהוא מוצא, ימצא גם קשר מקרי.'], hints:['תוצאה ריקה היא עדיין תוצאה.','מה לא מסביר את השכיחות?','הראשונה.']}
    ]},
  { id:'rain', title:'אחרי הגשם', giver:'eli', helper:'sahar',
    q:'אלי טוען: אחרי שנה גשומה, בשנה שאחריה נלכדים יותר מכרסמים. האם הגשם של שנה אחת קשור ללכידות של השנה הבאה?',
    kind:['relation'], kindHint:'לכל שנה יש שני מספרים: כמה גשם ירד, וכמה נלכדו בשנה שאחריה. השאלה אם הם הולכים יחד.',
    intro:'שלושים שנה אני רואה את זה אצל הציפורים: שנה של גשם, ובשנה שאחריה הכול מלא. אצל המכרסמים זה אותו דבר?',
    sub:'הנתונים: מד הגשם של התחנה ולכידות לסבב, 1990 עד 2025, מכל קובצי המחקר.',
    rows:function(){ return RAIN_YEARS.map(function(r){ return {y:r[0], rain:r[1], miss:r[2], prev:r[3], missPrev:r[4], ps:r[5]}; }); },
    unit:'שנים', filters:[], dims:['year'], meas:['prev','rain','ps'], colors:[],
    preview:function(){ return '<p class="small">כך נראית טבלת הגשם. שורה לכל שנה:</p><div class="scroll"><table class="row1"><tr><th>שנה</th><th>גשם באותה שנה (מ"מ)</th><th>חודשים בלי מדידה</th><th>גשם בשנה הקודמת (מ"מ)</th><th>חודשים בלי מדידה בשנה הקודמת</th><th>לכידות לסבב</th></tr>'+
      RAIN_YEARS.filter(function(r){ return r[0]>=2001 && r[0]<=2004; }).map(function(r){ return '<tr><td>'+r[0]+'</td><td>'+r[1]+'</td><td>'+r[2]+'</td><td>'+r[3]+'</td><td>'+r[4]+'</td><td>'+fmt(r[5])+'</td></tr>'; }).join('')+'<tr><td>…</td><td>…</td><td>…</td><td>…</td><td>…</td><td>…</td></tr></table></div>'; },
    clean:[
      ['gauge','להוציא שנים שבהן מד הגשם לא מדד חלק מהחודשים', function(r,cfg){ function on(m){ return cfg.x===m||cfg.y===m||cfg.v===m; } return (on('rain') && r.miss>0) || (on('prev') && r.missPrev>0); }],
      ['y2020','להוציא את 2020 (רק שני סבבים, ושניהם בחורף)', function(r){ return r.y===2020; }]
    ],
    hints:['יש כאן שני מספרים לכל שנה: כמה גשם ירד, וכמה מכרסמים נלכדו. איזה גרף מראה אם שני מספרים הולכים יחד?','כל נקודה היא שנה. ציר אחד לגשם של השנה הקודמת, ציר אחד ללכידות לסבב.','ותסתכלי בטבלה על 2002: 25 מ"מ, ו-11 חודשים בלי מדידה. שנה כזו לא הייתה יבשה. פשוט לא מדדו.'],
    check:function(cfg){
      if (cfg.chart==='line') return ['קו מראה מדד אחד לאורך השנים. כאן רוצים לבדוק אם שני מדדים הולכים יחד: כל שנה נקודה, עם גשם ועם לכידות.'];
      if (cfg.chart==='cols') return ['פסים מראים כל מדד לחוד. איזה גרף מראה שני מספרים לכל שנה, יחד?'];
      if (cfg.chart==='pie') return ['עוגה של גשם? אין כאן חלקים של שלם.'];
      if (cfg.chart==='card') return ['מספר אחד לא מראה שום קשר.'];
      if (cfg.chart==='table') return ['36 שורות של מספרים. את הקשר עוד צריך לחפש בעיניים.'];
      if (axes(cfg,'rain','ps')) return ['זה הגשם של אותה שנה. אלי מדבר על השנה שאחרי: הגשם צריך זמן להפוך לזרעים, והמכרסמים צריכים זמן להתרבות.'];
      if (!axes(cfg,'prev','ps')) return ['על ציר אחד הגשם של השנה הקודמת, ועל השני הלכידות לסבב.'];
      if (!cfg.clean.gauge) return ['תסתכלי על 2003. לפי הגרף, לפניה הייתה שנה של 25 מ"מ בלבד. אבל ב-2002 מד הגשם מדד רק חודש וחצי. שנה כזו נראית יבשה רק כי לא מדדו.'];
      return null;
    },
    win:'עכשיו כל נקודה היא שנה שבה הגשם נמדד באמת.',
    reads:[
      {ask:'מה הקשר בין הגשם של השנה הקודמת ללכידות?', opts:['חיובי אבל לא חזק: אחרי שנה גשומה בדרך כלל נלכדים יותר, ויש לא מעט חריגות','חזק כמעט מושלם: כל שנה גשומה מביאה שיא','אין שום קשר'], ok:0,
       fb:['נכון. הענן עולה, אבל מפוזר. 2007 באה אחרי 393 מ"מ והגיעה לשיא של כל השנים. 2013 באה אחרי שנה יבשה, ובכל זאת הייתה גבוהה.','תסתכלי על 2013: לפניה ירדו רק 103 מ"מ, ובכל זאת 151.6 לסבב, יותר מרוב השנים.','הענן עולה משמאל לימין. למשל 2007: אחרי 393 מ"מ, 374 לכידות לסבב.'], hints:['לאן הענן הולך משמאל לימין?','הוא עולה, אבל יש נקודות רחוקות מהמגמה.','הראשונה.']},
      {lead:'אותו גרף, עם הגשם של אותה שנה במקום הגשם של השנה הקודמת:', alt:function(c){ if (c.x==='prev') c.x='rain'; if (c.y==='prev') c.y='rain'; return c; },
       ask:'מה ההבדל בין שני הגרפים?', opts:['עם הגשם של אותה שנה כמעט אין קשר; הקשר בולט יותר עם הגשם של השנה הקודמת','אין הבדל, זה אותו קשר','עם הגשם של אותה שנה הקשר חזק יותר'], ok:0,
       fb:['נכון. זה מתאים להשערה שגשם קשור לצמחים, לזרעים ולרבייה לאורך חודשים. הגרף לבדו אינו מוכיח את ההסבר.','תשווי לגרף הקודם. כאן הענן כמעט שטוח.','כאן הענן אפילו יורד קצת. הקשר החזק יותר הוא עם השנה הקודמת.'], hints:['השווי את הכיוון של שני העננים.','כאן הענן כמעט שטוח.','הראשונה.']},
      {ask:'אפשר לומר שהגשם גורם לכך שיש יותר מכרסמים?', opts:['יש הסבר סביר, אבל זו תצפית: אף אחד לא שלט בגשם, ויש עוד דברים שמשפיעים','כן, הקשר מוכיח את זה','לא, אין שום דרך לדעת'], ok:0,
       fb:['נכון. כדי לומר "בגלל" צריך ניסוי, כמו הגדרות. כאן רק צפינו, ו-2025 מזכירה שיש עוד גורמים: היא באה אחרי שנה רגילה ונפלה לשפל.','קשר לא מוכיח סיבה. אולי משהו אחר, כמו טמפרטורה, הולך יחד עם הגשם.','אפשר להמשיך לבדוק: עוד שנים, מדידה של זרעים, השוואה בין אזורים. עד אז זו השערה טובה.'], hints:['מי החליט כמה גשם ירד?','אף אחד. זו תצפית, לא ניסוי.','הראשונה.']}
    ]},
  { id:'storm', title:'אחרי השיטפון', giver:'dor', helper:'dor',
    q:'דור חושש שהשיטפון הטביע את המכרסמים. האם אחרי יום של גשם כבד נלכדים פחות בסבב הבא?',
    kind:['compare','time'], kindHint:'השאלה משווה, לכל סופה, בין הסבב שלפניה לסבב שאחריה.',
    intro:'מאז 1989 היו כאן 18 ימים עם יותר מ-30 מ"מ גשם. לכל אחד רשמתי את הסבב שלפניו ואת הסבב שאחריו.',
    sub:'הנתונים: 18 הימים הגשומים ביותר מאז 1989, והסבבים שלפניהם ואחריהם, מכל קובצי המחקר.',
    rows:function(){ var out=[]; STORMS.forEach(function(s,i){ ['b','a'].forEach(function(ph){ out.push({k:i, ph:ph, c: ph==='b'? s[2] : s[4], mm:s[1], pl0:s[3], pl1:s[5], days:s[6]}); }); }); return out; },
    unit:'שורות', filters:[], dims:['storm','phase'], meas:['caps','mm'], colors:['phase'],
    preview:function(){ return '<p class="small">כך נראית טבלת הסופות. שורה לכל סופה:</p><div class="scroll"><table class="row1"><tr><th>תאריך</th><th>גשם ביום (מ"מ)</th><th>לכידות בסבב שלפני</th><th>חלקות שנבדקו לפני</th><th>לכידות בסבב שאחרי</th><th>חלקות שנבדקו אחרי</th><th>ימים עד הסבב שאחרי</th></tr>'+
      [8,14,16].map(function(i){ var r=STORMS[i]; return '<tr><td>'+r[0]+'</td><td>'+r[1]+'</td><td>'+r[2]+'</td><td>'+r[3]+'</td><td>'+r[4]+'</td><td>'+r[5]+'</td><td>'+r[6]+'</td></tr>'; }).join('')+'<tr><td>…</td><td>…</td><td>…</td><td>…</td><td>…</td><td>…</td><td>…</td></tr></table></div>'; },
    clean:[
      ['late','להוציא סופות שאחריהן עברו יותר מחודשיים עד הסבב', function(r){ return r.days>60; }],
      ['part','להוציא סופות שבאחד הסבבים שלהן לא נבדקו כל 24 החלקות', function(r){ return r.pl0<24 || r.pl1<24; }]
    ],
    hints:['לכל סופה יש שני מספרים: לפני ואחרי. איזה גרף שם אותם זה ליד זה?','פס לכל סופה, ובכל סופה שני צבעים: הסבב שלפני והסבב שאחרי.','ובדקי בטבלה: אחרי מרץ 2020 עברו 464 ימים עד הסבב. ויש סבבים שבהם נבדקו רק 12 חלקות.'],
    check:function(cfg){
      if (cfg.chart==='pie'||cfg.chart==='card') return ['השאלה משווה לפני ואחרי. '+(cfg.chart==='pie'?'עוגה':'כרטיס')+' לא מראה השוואה כזו.'];
      if (cfg.chart==='line') return ['קו מחבר סופות שאין ביניהן קשר. סופה של 1995 לא "ממשיכה" לסופה של 1996.'];
      if (cfg.chart==='scatter') return ['פיזור יכול לעבוד, אבל קשה לראות בו לפני ואחרי. איזה גרף שם את שני הסבבים של כל סופה זה ליד זה?'];
      if (cfg.chart==='table') return ['טבלה של 36 מספרים. דור רוצה לראות במבט אחד אם יש ירידה.'];
      if (cfg.g==='phase') return ['שני פסים, סכום של כל הסופות יחד. השאלה היא מה קרה אחרי כל סופה.'];
      if (cfg.g!=='storm') return ['מה יש על הציר? השאלה על סופות.'];
      if (cfg.v!=='caps') return ['גשם ביום הסופה לא אומר כמה מכרסמים נלכדו.'];
      if (cfg.c!=='phase') return ['כל סופה מקבלת פס אחד, הלכידות של לפני ושל אחרי יחד. איך תפרידי ביניהן?'];
      if (!cfg.clean.late) return ['תסתכלי על מרץ 2020: הסבב הבא היה רק אחרי 464 ימים, בגלל הקורונה. מה שהשתנה בזמן הזה כבר לא קשור לסופה.'];
      if (!cfg.clean.part) return ['בחלק מהסבבים נבדקו רק 12 או 16 חלקות מתוך 24. שם נלכדו פחות כי חיפשו פחות, לא בגלל הסופה.'];
      return null;
    },
    win:'עכשיו משווים סבבים שבהם נבדקו כל 24 החלקות, לפני הסופה ואחריה.',
    reads:[
      {ask:'אחרי סופה כבדה נלכדים פחות?', opts:['לא באופן עקבי: אחרי 7 סופות נלכדו פחות, ואחרי 6 נלכדו יותר','כן, אחרי כל סופה יש ירידה','כן, וככל שהסופה כבדה יותר הירידה גדולה יותר'], ok:0,
       fb:['נכון. סופה אחת לא מסבירה את השינוי.','תסתכלי על אוקטובר 2006: אחרי הסופה נלכדו כמעט פי שניים.','הסופה הכבדה ביותר, 67 מ"מ בספטמבר 2014, הורידה מ-303 ל-235. אחרי 40 מ"מ ביוני 2025 הירידה הייתה גדולה בהרבה, מ-126 ל-34.'], hints:['ספרי: בכמה סופות הפס של "אחרי" קצר יותר?','שבע ירידות ושש עליות.','הראשונה.']},
      {ask:'סופה אחת בולטת: אוגוסט 1999, מ-122 לכידות ל-33. מה עושים איתה?', opts:['בודקים אותה לחוד. "אין ירידה עקבית" יכול להסתיר אסון אחד','מתעלמים, היא רק אחת מתוך 13','מסיקים ממנה שכל סופה מטביעה מכרסמים'], ok:0,
       fb:['נכון. חוקרים בדקו אותה: אחרי השיטפון שרדו פחות מעשירית מחולדות הקנגורו, ובשני מינים של עכברי כיס כמעט לא נמצאה פגיעה.','מקרה אחד קיצוני יכול להיות החשוב ביותר. בשיטפון כזה מה שמשנה הוא המים שזרמו, לא רק כמות הגשם.','סופה אחת לא מלמדת על כולן. ומה עם שש הסופות שאחריהן נלכדו יותר?'], hints:['כלל על רוב הסופות לא מתאר כל סופה.','הסופה הזו נחקרה לחוד במאמר מ-2008.','הראשונה.']},
      {ask:'שש מתוך שבע הירידות באו אחרי סופות של סוף הקיץ והסתיו. מה עוד משתנה בחודשים האלה?', opts:['העונה: בסתיו נלכדים פחות עכברי כיס בכל שנה, גם בלי סופה','שום דבר. זו בטוח הסופה','המלכודות נרטבות'], ok:0,
       fb:['נכון. כשהעונה משתנה יחד עם הסופה, קשה להפריד ביניהן. משהו שלישי מזיז את המספר.','אם בכל סתיו יש ירידה, גם בלי סופה, אי אפשר לתלות אותה רק בסופה.','המלכודות מתייבשות ונבדקות לפני כל סבב. ומה עם העונה?'], hints:['זוכרת את הקיץ של עכבר הכיס?','מספטמבר עד נובמבר הוא נלכד פחות ופחות.','הראשונה.']},
      {ask:'אז מה אפשר לומר על השיטפון של השנה?', who:'dor', opts:['שאחרי סופות קודמות לא הייתה ירידה עקבית. כדי לדעת, מחכים לסבב הבא וסופרים','ברור שהם טבעו','ברור שלא קרה להם כלום'], ok:0,
       fb:['נכון. אז אני לא מתאבל מראש. מחכה לסבב.','"ברור" שוב. מה הנתונים מראים על סופות קודמות?','גם "ברור שלא" זה ניחוש. כל עוד לא ספרנו, לא יודעים.'], hints:['מה קרה אחרי הסופות הקודמות?','לפעמים ירידה, לפעמים עלייה.','הראשונה.']}
    ]},
  // ---- Issue #54: four analyses. Numbers in docs/portal-game-new-analyses.md. ----
  { id:'dist', title:'כמה שוקלות החיות?', giver:'kaf', helper:'kaf', charts:1,
    q:'צריך להזמין מלכודות חדשות. איך מתפזר המשקל של כל החיות שנכנסו למלכודות?',
    kind:['spread'], kindHint:'השאלה לא משווה קבוצות ולא עוקבת אחרי זמן. היא שואלת איך מתפזרים הרבה ערכים של משקל.',
    intro:'אני שוקל 45 גרם. אבל כמה שוקלים כל השאר? מלכודת צריכה להתאים לכולם.',
    dims:['capture','species','year'], meas:['count','wgt'], colors:['species'],
    hints:['השאלה על פיזור של ערכים. איזה גרף סופר כמה ערכים נופלים בכל טווח?','היסטוגרמה של משקל. ואילו שורות לא שייכות לבדיקה?','משקל, טווחים של 10 גרם, ולהוציא לכידות מחוץ לסבב הרשמי.'],
    check:function(cfg){
      if (cfg.chart==='cols'||cfg.chart==='line') return ['גרף כזה מראה מספר אחד לכל קבוצה. השאלה איך מתפזרים כל המשקלים, אחד אחד.'];
      if (cfg.chart==='box') return ['קופסה מסכמת את הפיזור במספרים מעטים. כאן רוצים לראות את הצורה כולה: כמה לכידות יש בכל טווח.'];
      if (cfg.chart!=='hist') return ['הגרף הזה לא מראה כמה לכידות יש בכל טווח משקל.'];
      if (cfg.x!=='wgt') return ['השאלה על משקל.'];
      if (cfg.bin===50) return ['בטווחים של 50 גרם כמעט הכול נופל לעמודה אחת. נסי טווח צר יותר.'];
      if (cfg.f.sp.length) return ['השאלה על כל החיות, בלי סינון מינים.'];
      if (!cfg.clean.neg) return ['יש בגרף לכידות מחוץ לסבב הרשמי. אילו שורות לא שייכות לבדיקה?'];
      return null;
    },
    win:'הנה הצורה של כל המשקלים יחד.',
    reads:[
      {ask:'מה צורת ההתפלגות?', opts:['שתי גבעות: אחת סביב 10 עד 20 גרם ואחת סביב 40 עד 50 גרם','גבעה אחת באמצע','המשקלים מתפזרים שווה בכל הטווחים'], ok:0,
       fb:['נכון. שתי גבעות ועמק ביניהן, סביב 30 עד 40 גרם.','תסתכלי על 30 עד 40 גרם. יש שם עמק.','יש טווחים עם אלפי לכידות וטווחים עם עשרות.'], hints:['איפה העמודות הגבוהות?','יש יותר מגבעה אחת.']},
      {alt:function(c){ c.bin=50; return c; }, lead:'זה אותו נתון, בטווחים של 50 גרם.', ask:'מה קרה לשתי הגבעות?', opts:['נעלמו: טווח רחב הסתיר אותן','הן עדיין ברורות','הנתונים השתנו'], ok:0,
       fb:['נכון. רוחב הטווח הוא החלטה, והיא יכולה להסתיר צורה.','בטווח של 0 עד 50 יש כמעט את כל הלכידות. איפה הגבעות?','הנתונים אותם נתונים. רק הטווחים השתנו.'], hints:['כמה עמודות יש עכשיו?']},
      {ask:'מה יכול ליצור שתי גבעות?', opts:['כנראה מינים בגדלים שונים. כדי לדעת, מסננים לפי מין','חיות צעירות ובוגרות של אותו מין','הגרף אומר בדיוק אילו מינים'], ok:0,
       fb:['נכון. בקובץ, רוב הלכידות עד 30 גרם הן של עכבר הכיס המדברי, ורוב הלכידות בין 40 ל-60 גרם הן של חולדת הקנגורו של מריאם.','אפשרי, אבל אין בגרף גיל. מה כן אפשר לבדוק בקובץ?','בהיסטוגרמה הזו אין צבע למין.'], hints:['מה הגרף לא מראה?']}
    ]},
  { id:'outlier', title:'14 גרם?', giver:'dor', helper:'dor', charts:1,
    q:'ביומן השטח רשומה חולדת קנגורו של מריאם במשקל 14 גרם. האם זה משקל רחוק מהרוב, ומה עושים עם הרשומה?',
    kind:['spread','compare'], kindHint:'צריך לראות איך מתפזר המשקל בתוך כל מין, ואיפה נמצא 14 גרם.',
    intro:'14 גרם? או שזה גור, או שמישהו הקליד לא נכון. לפני שמוחקים, בודקים.',
    dims:['species','year','plot'], meas:['wgt','count'], colors:['species'],
    hints:['משווים פיזור של משקל בין מינים. איזה גרף מראה את הרוב ואת הרחוקים?','תרשים קופסה, קופסה לכל מין, משקל בקופסה.','ולהוציא לכידות מחוץ לסבב הרשמי.'],
    check:function(cfg){
      if (cfg.chart==='hist') return ['היסטוגרמה של כל המינים יחד לא תראה מה רגיל לחולדת הקנגורו. צריך קופסה לכל מין.'];
      if (cfg.chart!=='box') return ['הגרף הזה לא מראה איפה נמצא הרוב ואיפה הערכים הרחוקים.'];
      if (cfg.g!=='species') return ['משקל רגיל תלוי במין. קופסה לכל מה?'];
      if (cfg.x!=='wgt') return ['השאלה על משקל.'];
      if (cfg.f.sp.length && !has(cfg.f.sp,'DM')) return ['חולדת הקנגורו של מריאם לא בגרף.'];
      if (!cfg.clean.neg) return ['יש בגרף לכידות מחוץ לסבב הרשמי. אילו שורות לא שייכות לבדיקה?'];
      return null;
    },
    win:'קופסה לכל מין. עכשיו אפשר לשאול אם 14 גרם רחוק מהרוב.',
    reads:[
      {ask:'איפה נמצא 14 גרם ביחס לקופסה של חולדת הקנגורו של מריאם?', opts:['רחוק מתחת לרוב: רוב החיות בין 40 ל-48 גרם','בתוך הקופסה, משקל רגיל','מעל החציון'], ok:0,
       fb:['נכון. הקופסה מ-40 עד 48, והחציון 45.','הקופסה מתחילה ב-40 גרם.','החציון 45 גרם. 14 הרבה מתחתיו.'], hints:['איפה מתחילה הקופסה?']},
      {ask:'לחולדת הקנגורו של מריאם 119 משקלים רחוקים, כמעט כולם נמוכים. מה ההסבר הסביר?', opts:['חיות צעירות שעוד לא גדלו: שונות ביולוגית','119 טעויות הקלדה','המאזניים מקולקלים'], ok:0,
       fb:['סביר. אצל מין שמתרבה בעמק, צעירים נלכדים כל שנה.','119 טעויות באותו כיוון? פחות סביר.','אז גם מינים אחרים היו מקבלים משקלים נמוכים מדי.'], hints:['למה דווקא נמוכים?']},
      {lead:'הרשומה המקורית: 30.7.2022, חלקה 11, נקבה, כף רגל 35 מ"מ, 14 גרם, תג BF0A90. תא הגיל ריק. מתוך 19 הלכידות של המין הזה עד 20 גרם, 9 סומנו כצעירות.', ask:'מה עושים עם הרשומה של 14 גרם?', opts:['בודקים אותה מול הרשומה המקורית ומחליטים','מוחקים, כי היא רחוקה מהרוב','לא בודקים, כל נתון נכון'], ok:0,
       fb:['נכון. ייתכן שזו חיה צעירה: כף הרגל כבר ארוכה והגוף עוד קל. אבל תא הגיל ריק, ולכן רושמים הערה ולא מוחקים.','מחיקה אוטומטית מוחקת גם גורים אמיתיים.','גם טעויות קורות. בודקים.'], hints:['מה ההבדל בין חריג לטעות?']}
    ]},
  { id:'share', title:'מי השתלט?', giver:'gid', helper:'sahar', charts:1,
    q:'גדעון: "ב-2024 חולדות הקנגורו של מריאם השתלטו על העמק." בדקי איך השתנה החלק של כל מין מכלל הלכידות בכל שנה.',
    kind:['part','time'], kindHint:'השאלה על חלקים של שלם (כל הלכידות), ואיך הם משתנים משנה לשנה.',
    intro:'פעם היו כאן בעיקר עכברי כיס. עכשיו אני רואה רק חולדות קנגורו.',
    dims:['year','month','plot'], meas:['count','perSurvey'], colors:['species','ptype'],
    hints:['חלק מהשלם, בכל שנה. איזה גרף מראה את זה לכמה שנים?','עמודות מוערמות 100%: עמודה לכל שנה, חלקים לפי מין.','ולהוציא שורות בלי מין ושורות מחוץ לסבב הרשמי.'],
    check:function(cfg){
      if (cfg.chart==='pie') return ['עוגה מראה שנה אחת או את כולן יחד. השאלה משווה שנים.'];
      if (cfg.chart==='cols'||cfg.chart==='line') return ['גרף כזה מראה כמה נלכדו. השאלה איזה חלק מהכלל.'];
      if (cfg.chart!=='stack') return ['הגרף הזה לא מראה חלקים של שלם בכל שנה.'];
      if (cfg.g!=='year') return ['גדעון מדבר על שנים.'];
      if (cfg.c!=='species') return ['השאלה על מינים.'];
      if (cfg.f.sp.length) return ['אם מסננים מינים, החלקים כבר לא מכלל הלכידות.'];
      if (!cfg.clean.neg || !cfg.clean.empty) return ['יש בגרף שורות בלי מין או מחוץ לסבב הרשמי. הן לא לכידות של אף מין.'];
      return null;
    },
    win:'כל עמודה היא 100% של אותה שנה.',
    reads:[
      {ask:'מה קרה לחלק של חולדת הקנגורו של מריאם ב-2024, לעומת 2023?', opts:['עלה מ-19% ל-46%','ירד','נשאר כמעט אותו דבר'], ok:0,
       fb:['נכון. החלק יותר מהוכפל.','תסתכלי שוב על הצבע של חולדת הקנגורו.','יש הבדל גדול בין שתי השנים.'], hints:['איזה צבע הוא חולדת הקנגורו של מריאם?']},
      {ask:'ב-2023 נלכדו 3,262 חיות, וב-2024 רק 1,041. האם היו יותר חולדות קנגורו ב-2024?', opts:['לא בהכרח: 46% מ-1,041 הם בערך 480, ו-19% מ-3,262 הם בערך 620','כן, החלק שלהן גדל','אי אפשר לדעת כלום'], ok:0,
       fb:['נכון. החלק גדל כי אחרים ירדו יותר. חלק יחסי הוא לא מספר חיות.','חלק גדול מעוגה קטנה יכול להיות פחות מחלק קטן מעוגה גדולה.','אפשר לחשב: אחוז כפול מספר הלכידות.'], hints:['כמה זה 46% מ-1,041?']},
      {ask:'ב-2020 אין בכלל עכבר כיס מדברי. למה?', opts:['ב-2020 נדגמו רק ינואר ופברואר, ובחורף עכבר הכיס נלכד מעט','עכבר הכיס נעלם מהעמק ב-2020','טעות בקובץ'], ok:0,
       fb:['נכון. ההרכב של 2020 מעיד על החורף, לא על השנה. כך גם 2026, שנמדדה רק עד מאי.','ב-2021 הוא חזר, ובגדול.','הקובץ תקין. מה היה מיוחד בדגימה של 2020?'], hints:['כמה סבבים היו ב-2020?']}
    ]},
  { id:'grain', title:'שנה או חודש?', giver:'dor', helper:'dor', charts:1,
    q:'דור רוצה לפתוח את התחנה למבקרים כשיש הכי הרבה מכרסמים. מה רואים בלכידות לסבב לפי שנה וחודש, שלא רואים לפי שנה?',
    kind:['time'], kindHint:'השאלה על שינוי לאורך זמן, ברמת פירוט של חודשים.',
    intro:'ראיתי ש-2023 הייתה שנת שיא. אז כל 2023 הייתה טובה?',
    dims:['year','month','ym','species'], meas:['count','perSurvey'], colors:['species','ptype'],
    hints:['שינוי לאורך זמן. ומה על הציר: שנה, חודש, או שניהם יחד?','קו, שנה וחודש על הציר.','לכידות לסבב, כי בכל חודש היה מספר סבבים אחר.'],
    check:function(cfg){
      if (cfg.chart!=='line') return ['שינוי לאורך הרבה חודשים נראה הכי טוב בקו.'];
      if (cfg.g==='year') return ['לפי שנה רואים 11 נקודות. השאלה מה מסתתר בתוך השנה.'];
      if (cfg.g==='month') return ['לפי חודש בלבד כל השנים מתערבבות. צריך שנה וחודש יחד.'];
      if (cfg.g!=='ym') return ['מה על הציר?'];
      if (cfg.v!=='perSurvey') return ['בחודשים שונים היה מספר סבבים שונה. איזה מדד הוגן?'];
      if (cfg.c && cfg.c!=='none') return ['השאלה על כל המכרסמים יחד. קו אחד מספיק.'];
      if (!cfg.clean.neg || !cfg.clean.empty) return ['יש בגרף שורות בלי מין או מחוץ לסבב הרשמי.'];
      return null;
    },
    win:'עשר שנים, חודש אחרי חודש.',
    reads:[
      {alt:function(c){ c.g='year'; return c; }, lead:'זה אותו מדד, לפי שנה בלבד.', ask:'איזו שנה נראית שנת שיא?', opts:['2023','2016','2025'], ok:0,
       fb:['נכון, לפי שנה.','2016 נמוכה בהרבה מ-2023.','2025 היא מהשנים הנמוכות.'], hints:['איפה הנקודה הגבוהה?']},
      {ask:'ועכשיו בגרף שלך, לפי שנה וחודש: מתי היה השיא של 2023?', opts:['באביב ובתחילת הקיץ, אפריל עד יוני','בדצמבר','כל השנה באותה רמה'], ok:0,
       fb:['נכון. השנה מסתירה את העונה.','בדצמבר 2023 הערך נמוך בהרבה.','יש הבדלים גדולים בין החודשים.'], hints:['חפשי את החודשים של 2023 על הציר.']},
      {ask:'הקו קופץ ישר מפברואר 2020 ליוני 2021. למה?', opts:['בחודשים האלה לא נערכו סבבים: אין מדידה, לא אין מכרסמים','לא היו מכרסמים בעמק','המלכודות היו ריקות'], ok:0,
       fb:['נכון. חודש בלי סבב הוא חודש בלי מדידה.','לא בדקו, ולכן אי אפשר לדעת.','מלכודת ריקה הייתה נרשמת. כאן לא הופעלו מלכודות.'], hints:['כמה סבבים היו ב-2020?']}
    ]}
];

/* ---------- board and flow ---------- */
function labSub(P){ return P.sub||'מחברת הקשרים של סהר. הנתונים: כל 15,120 השורות של קובץ הכיתה.'; }
var LAB_LADDER = [50, 100, 160];
function labOpen(id){
  var P=LAB.filter(function(p){ return p.id===id; })[0], state={cfg:newCfg(), res:null};
  LABP=P; SRC=P.rows? P.rows() : null;
  if (P.clean){ state.cfg.clean={}; P.clean.forEach(function(c){ state.cfg.clean[c[0]]=false; }); }
  // Every riddle runs the same way: a question or a guess, building the graph, reading it, a conclusion with its limit, and what is already known.
  var first = id==='feet'? questionTileStep(P, state) : predictStep(P, state);
  first.skill = first.skill || 'ניסוח שאלת חקר'; first.stage=0;
  var steps=[first, { stage:1, skill:'בחירת גרף', hints:P.hints, render:function(api){
      bench(api, P, state);
      api.say(P.helper, state.question? 'השאלה וההשערה שלך נרשמו. עכשיו בחרי גרף שיבדוק אותן.' : 'איזה גרף יראה אם ההשערה שלך נכונה?');
    }}].concat(P.reads.map(function(q){ var s=readStep(P, q, state); s.skill='קריאת גרף'; s.stage=2; return s; }));
  var end=conclusionTileStep(P, state); end.skill='הסקת מסקנה'; end.stage=3; var known=knownStep(P, state); known.stage=4; steps.push(end, known);
  return puzzle({ track:'lab:'+id, title:P.title, stages:['השערה','גרף','קריאה','מסקנה','מה כבר ידוע'], sub:labSub(P), helper:P.helper, ladder:LAB_LADDER,
    praise:({kaf:'הופ! לבד, בלי רמז אחד. בונוס!', sahar:'לבד ובלי רמז. רשמתי לך בונוס ביומן.', dor:'בלי רמז. גם הקורא שלי מתרשם. בונוס.', eli:'בלי רמז. כמו צפרית ותיקה. בונוס.'})[P.helper]||'לבד, בלי רמז. בונוס.',
    steps:steps,
    reward:function(fails, hints, alone){
      var pts=Math.max(40, 120-10*fails-5*hints)+(alone?30:0), prev=(G.lab[id]||{}).pts||0, gain=Math.max(0, pts-prev);
      G.lab[id]={pts:Math.max(pts,prev), alone: alone||(G.lab[id]||{}).alone, sentences:state.sentences, question:state.question, hypothesis:state.hypothesis};
      return {coins: prev? 0 : 3+(alone?2:0), pts:gain, why: prev? (gain? 'שיפרת את התוצאה' : 'כבר פתרת. התוצאה הטובה נשמרה') : (LAB_STORY[id].unlock? 'נקודת התקדמות מהמחברת' : 'חידה נפתרה')};
    }
  });
}
// Riddles become available when the story gives the player a reason to investigate them.
var LAB_STORY = {
  feet: {flag:'ch1done', where:'אחרי שסהר מוסר את המחברת, עם קפיץ'},
  season: {flag:'ch1done', where:'במחסן, אחרי שמקבלים את היומן מסהר'},
  storm: {flag:'ch3met', where:'בבקתה בקניון, אחרי המפגש עם דור', unlock:'המשך המסע מהקניון אל רשת החלקות'},
  small: {flag:'ch3done', where:'אחרי זיהוי התגים עם דור בקניון'},
  fence: {flag:'ch4start', where:'ברשת החלקות, אחרי שמאתרים את קפיץ', unlock:'פתיחת השער של חלקה 20'},
  neighbors: {flag:'ch4done', where:'אחרי חילוץ קפיץ מחלקה 20'},
  rain: {flag:'skyOpen', where:'אחרי פתיחת המעבר לאי בשמיים'},
  together: {flag:'ch5done', where:'אחרי המפגש עם תמר, לקראת הדיון עם גדעון'},
  // #54: default placement, the teacher may move them.
  dist: {flag:'ch3done', where:'אחרי זיהוי התגים עם דור בקניון'},
  outlier: {flag:'ch3done', where:'אחרי זיהוי התגים עם דור בקניון'},
  share: {flag:'ch4done', where:'אחרי חילוץ קפיץ מחלקה 20'},
  grain: {flag:'ch5done', where:'אחרי המפגש עם תמר'}
};
var LAB_STORY_ORDER = Object.keys(LAB_STORY);
function labUnlocked(id){
  return !!G.lab[id] || !!G.f[LAB_STORY[id].flag];
}
function labTab(){
  var solved=LAB.filter(function(p){ return G.lab[p.id]; }).length, rk=rank(), h='<h3>מחברת הקשרים: '+solved+' מתוך '+LAB.length+'</h3>';
  h+='<p>'+esc(rk.name)+' · <b>'+G.score.toLocaleString('en-US')+'</b> נקודות'+(rk.next? '. עוד '+(rk.next-G.score).toLocaleString('en-US')+' עד "'+esc(rk.nextName)+'".' : '.')+'</p><span class="bar"><i style="width:'+rk.pct+'%"></i></span>';
  if (!G.f.ch1done) return h+'<p>המחברת אצל סהר, במחסן שמתחת לרשת החלקות. קודם תעזרי לו עם השורות הרטובות.</p>';
  var required = LAB_STORY_ORDER.filter(function(id){ return LAB_STORY[id].unlock; });
  var progress = required.filter(function(id){ return G.lab[id]; }).length;
  h+='<p><b>נקודות התקדמות מהמחברת: '+progress+' מתוך '+required.length+'</b>. השלמה ראשונה של חידת עלילה מזכה בנקודת התקדמות, גם עם רמזים. כל החידות מעניקות גם ניקוד רגיל.</p>'+
    '<p>שערי, בני גרף, בדקי מה הוא מראה, הרכיבי מסקנה והסתייגות וגלי מה כבר ידוע במחקר. אפשר לחזור לחידה ולשפר את הניקוד.</p><div class="board">';
  LAB_STORY_ORDER.forEach(function(id){
    var p=LAB.find(function(riddle){ return riddle.id===id; }), entry=LAB_STORY[id], ok=G.lab[id], open=labUnlocked(id);
    var label=entry.unlock? 'חידת עלילה' : 'חידת רשות';
    var detail=!open? 'נפתחת '+entry.where : (ok? ok.pts+' נקודות'+(ok.alone?' · לבד':'') : INQUIRY[id].why);
    var unlock=entry.unlock? '<span>'+esc(entry.unlock)+(ok?' · הושלם':'')+'</span>' : '';
    h+='<button data-lab="'+id+'" class="'+(ok?'own':'')+'"'+(open?'':' disabled')+'><span class="kind">'+label+' · '+esc(NAMES[p.giver])+'</span><b>'+esc(p.title)+'</b><span>'+esc(detail)+'</span>'+unlock+'</button>';
  });
  h+='</div>';
  LAB.forEach(function(p){var saved=G.lab[p.id];if(!saved || !saved.sentences)return;h+='<details><summary>התוצרים שלי: '+esc(p.title)+'</summary>'+(saved.question?'<p>'+esc(saved.question)+'</p>':'')+(saved.hypothesis?'<p>'+(saved.question?'':'ההשערה שלי: ')+esc(saved.hypothesis)+'.</p>':'')+saved.sentences.map(function(t){return '<p>'+esc(t)+'.</p>';}).join('')+'</details>';});
  return h;
}
