const {test}=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const path=require('node:path');
const root=path.join(__dirname,'..');
const el=()=>({getContext:()=>new Proxy({},{get:()=>()=>({addColorStop(){}}),set:()=>true}),style:{},addEventListener(){}});
const c=vm.createContext({window:{addEventListener(){}},document:{addEventListener(){},createElement:el,getElementById:el},innerWidth:900,console,setTimeout});
for(const f of ['data.js','art.js','scenery.js','sprites.js','world.js','field.js','sentences.js','inquiry.js','puzzles.js','lab.js']) vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),c,{filename:f});
const get=x=>vm.runInContext(x,c);

test('a finished decision is summed up in words',()=>{
  const cfg=o=>Object.assign(c.newCfg(),o);
  assert.equal(c.fieldsText(cfg({chart:'cols',g:'ptype',v:'perPlot'})),'לכידות לחלקה, לפי סוג חלקה');
  assert.equal(c.fieldsText(cfg({chart:'line',g:'month',v:'perSurvey',c:'species'})),'לכידות לסבב, לפי חודש, בצבעים לפי מין');
  assert.equal(c.fieldsText(cfg({chart:'hist',x:'wgt',bin:10})),'משקל (גרם), בטווחים של 10');
  const f=cfg({}); assert.equal(c.filterText(f,['sp','pt','yr']),'כל המינים, כל החלקות, כל השנים');
  f.f.pt=['control','exclosure']; f.f.yr=[2016,2017,2018];
  assert.equal(c.filterText(f,['pt','yr']),'ביקורת וניסוי, 3 שנים');
});

test('every cleaning option keeps its full text, as a name and an explanation',()=>{
  const all=[get('CLEAN'),...get('LAB').filter(p=>p.clean).map(p=>p.clean)].flat();
  assert.ok(all.length>=8);
  for(const o of all){ const p=c.cleanParts(o[1]); assert.ok(p.name,o[1]); assert.equal('להוציא '+p.name+(p.why?' ('+p.why+')':''),o[1]); }
});

test('the chart still gives the numbers the riddle talks about',()=>{
  const cfg=Object.assign(c.newCfg(),{kind:'compare',chart:'cols',g:'ptype',v:'perPlot'}); cfg.clean.neg=cfg.clean.empty=true;
  const res=c.build(cfg), P=get('LAB').find(p=>p.id==='fence');
  assert.equal(res.n,14492); assert.equal(P.check(cfg,res),null);
  assert.deepEqual([...res.rows].map(r=>Math.round(r.vals[0])),[784,613,291]);
});
