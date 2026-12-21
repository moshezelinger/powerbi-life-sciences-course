// Recomputes the numbers in docs/portal-game-new-analyses.md (#54). Run: node practice/portal-game/tools/new-analyses-numbers.js practice/portal-game
const fs=require('fs');const d=process.argv[2];
eval(fs.readFileSync(d+'/data.js','utf8')+';'+fs.readFileSync(d+'/field.js','utf8')+';global.FIELD=FIELD;global.DATA=DATA');
const n=FIELD.n,w=FIELD.w.split(','),rows=[];
for(let i=0;i<n;i++){rows.push({y:2016+parseInt(FIELD.y[i],36),m:parseInt(FIELD.m[i],36),s:FIELD.codes[FIELD.s.charCodeAt(i)-48],neg:FIELD.neg[i]==='1',w:w[i]===''?null:+w[i]});}
const caps=rows.filter(r=>r.s&&!r.neg);console.log('captures',caps.length);
const ww=caps.filter(r=>r.w!=null);console.log('weighed',ww.length);
// 1 histogram 10g bins
const H={};ww.forEach(r=>{const b=Math.min(Math.floor(r.w/10)*10,200);H[b]=(H[b]||0)+1});console.log('hist',JSON.stringify(H));
// top species in each bin region
const bySp=(f)=>{const o={};ww.filter(f).forEach(r=>o[r.s]=(o[r.s]||0)+1);return Object.entries(o).sort((a,b)=>b[1]-a[1]).slice(0,4)};
console.log('0-30',bySp(r=>r.w<30),'40-60',bySp(r=>r.w>=40&&r.w<60),'>100',bySp(r=>r.w>=100));
// 2 outliers per species IQR
for(const sp of ['DM','PP','PB','OT','DO']){const a=ww.filter(r=>r.s===sp).map(r=>r.w).sort((x,y)=>x-y);const q=p=>a[Math.floor(p*(a.length-1))];const q1=q(.25),q3=q(.75),iq=q3-q1;const out=a.filter(v=>v<q1-1.5*iq||v>q3+1.5*iq);console.log(sp,a.length,'min',a[0],'q1',q1,'med',q(.5),'q3',q3,'max',a[a.length-1],'out',out.length,JSON.stringify(out.slice(0,6)),JSON.stringify(out.slice(-6)));}
// 3 composition per year
const Y={};caps.forEach(r=>{Y[r.y]=Y[r.y]||{};Y[r.y][r.s]=(Y[r.y][r.s]||0)+1});
for(const y of Object.keys(Y)){const t=Object.values(Y[y]).reduce((a,b)=>a+b,0);const top=['PP','DM','PB','OT','DO'].map(s=>s+':'+Math.round(100*(Y[y][s]||0)/t)+'%');console.log(y,t,top.join(' '))}
// 4 monthly per survey
const M={};caps.forEach(r=>{const k=r.y+'-'+r.m;M[k]=(M[k]||0)+1});
const mp=[];for(let y=2016;y<=2026;y++){let line=y+':';for(let m=1;m<=12;m++){const s=FIELD.surv[y-2016]&&FIELD.surv[y-2016][m-1];line+=' '+(s?Math.round((M[y+'-'+m]||0)/s):'-')}mp.push(line)}console.log(mp.join('\n'));
// month average across years per survey
const mm=[];for(let m=1;m<=12;m++){let c=0,s=0;for(let y=2016;y<=2025;y++){const sv=FIELD.surv[y-2016][m-1];if(sv){s+=sv;c+=M[y+'-'+m]||0}}mm.push(Math.round(c/s))}console.log('by month all years',mm.join(' '));
const pm=[];for(let m=1;m<=12;m++){const c=caps.filter(r=>r.m===m);pm.push(m+':'+Math.round(100*c.filter(r=>r.s==='PP').length/c.length)+'%')}console.log('PP share by month',pm.join(' '));
