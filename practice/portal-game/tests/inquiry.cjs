const {test}=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const path=require('node:path');

const root=path.join(__dirname,'..');
const files=['data.js','art.js','scenery.js','sprites.js','world.js','field.js','sentences.js','inquiry.js','puzzles.js','lab.js'];
function load(){
  const el=()=>({getContext:()=>new Proxy({},{get:()=>()=>({addColorStop(){}}),set:()=>true}),style:{},addEventListener(){}});
  const c=vm.createContext({window:{addEventListener(){}},document:{addEventListener(){},createElement:el,getElementById:el},innerWidth:900,console,setTimeout});
  for(const f of files) vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),c,{filename:f});
  return c;
}
const c=load();
const get=x=>vm.runInContext(x,c);

test('every riddle has a story reason, research context and a consequence',()=>{
  for(const l of get('LAB')){
    const q=get('INQUIRY')[l.id]; assert.ok(q,l.id);
    for(const k of ['why','known','then']) assert.ok(q[k] && q[k].length>15, l.id+' '+k);
    if(q.opts){ assert.ok(q.ask,l.id); assert.equal(typeof q.ok,'number',l.id); assert.ok(q.opts[q.ok],l.id); }
  }
});

test('the moon chart covers all 107 official surveys and none near the full moon',()=>{
  const m=get('MOON_DIST');
  assert.equal(m.reduce((a,r)=>a+r[1],0),107);
  assert.equal(m[3][1],0);
});

test('the history cards are in order and match the data',()=>{
  const ev=get('EVENTS'), L=get('DATA').long, years=ev.map(e=>e[0]);
  assert.deepEqual([...years],[...years].sort((a,b)=>a-b));
  const text=y=>ev.find(e=>e[0]===y)[1];
  assert.match(text(2010),new RegExp(L[2010].toFixed(1).replace('.','\\.')));
  assert.match(text(2015),new RegExp(L[2015].toFixed(1).replace('.','\\.')));
  assert.match(text(2025),new RegExp(L[2025].toFixed(1).replace('.','\\.')));
  assert.equal(Math.min(...Object.values(L)),L[2025]);
});

test('a low year counts only when captures at least doubled within five years',()=>{
  const ok=get('LONG_YEARS').filter(y=>c.lowCheck(y).ok);
  assert.ok(ok.length>=2);
  for(const y of [1994,2010]) assert.ok(ok.includes(y),String(y));
  for(const y of [1977,2000,2015,2020,2025]) assert.ok(c.lowCheck(y).no,String(y));
  assert.match(c.lowCheck(2020).no,/ינואר ובפברואר/);
});

test('only one plot fits both the weight and the fence clue',()=>{
  const plots=get('DATA').plots, fit=get('TONIGHT').filter(r=>r[1]==='DM' && r[2]>=36 && r[2]<=47);
  assert.equal(fit.length,2);
  assert.equal(new Set(fit.map(r=>plots[r[0]-1])).size,2);
});

test('the next question is accepted only when the file can answer it fairly',()=>{
  const q=(meas,who,cmp)=>c.nextIssue({meas,who,cmp});
  assert.match(q('seed','all','year'),/זרעים/);
  assert.match(q('ps','all','full'),/ירח מלא/);
  assert.match(q('ps','PB','fence'),/חלקות/);
  assert.match(q('pp','PB','year'),/סבבים/);
  assert.match(q('wg','all','year'),/מין אחד/);
  assert.ok(c.nextIssue({}));
  const NQ=get('NQ'); let good=0;
  for(const m of NQ.meas) for(const w of NQ.who) for(const k of NQ.cmp){
    const choice={meas:m[0],who:w[0],cmp:k[0]};
    if(!c.nextIssue(choice)){ good++; assert.ok(!c.nextText(choice).includes('…')); }
  }
  assert.ok(good>=10,'several good questions, got '+good);
});

test('the plot counts quoted to the student match the plot table',()=>{
  const n={}; get('DATA').plots.forEach(p=>{ n[p]=(n[p]||0)+1; });
  assert.deepEqual(Object.values(n).sort((a,b)=>b-a),[10,8,6]);
});
