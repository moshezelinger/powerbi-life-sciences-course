const {test}=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const path=require('node:path');

function scene(width,dpr){
  const calls=[];
  const overlay={hidden:true,width:240,height:160};
  const text={
    setTransform(...args){ calls.push(['resolution',...args]); },
    clearRect(){}, save(){}, restore(){}, fillRect(){},
    transform(...args){ calls.push(['transform',...args]); },
    measureText(s){ return {width:s.length*5}; },
    fillText(s){ calls.push(['text',s,this.font]); }
  };
  const context=vm.createContext({window:{devicePixelRatio:dpr,addEventListener(){}},document:{addEventListener(){}}});
  vm.runInContext(fs.readFileSync(path.join(__dirname,'../game.js'),'utf8'),context);
  context.cv={width:240,height:160,clientWidth:width,clientHeight:width*2/3};
  context.encCv=overlay; context.encCx=text;
  context.cx={getTransform(){return {a:1,b:0,c:0,d:1,e:0,f:-18};}};
  return {context,calls,overlay};
}

test('encounter labels follow display size and device pixel ratio without resizing the world',()=>{
  const {context:c,overlay,calls}=scene(312,3);
  c.prepareEncLabels();
  assert.equal(overlay.hidden,false);
  assert.equal(overlay.width,936); assert.equal(overlay.height,624);
  assert.equal(c.cv.width,240); assert.equal(c.cv.height,160);
  assert.deepEqual(calls[0],['resolution',3.9,0,0,3.9,0,0]);
  c.cv.clientWidth=720; c.cv.clientHeight=480; c.window.devicePixelRatio=2;
  c.prepareEncLabels();
  assert.equal(overlay.width,1440); assert.equal(overlay.height,960);
});

test('Hebrew measurements and tag stay above the minimum readable size on small screens',()=>{
  for(const width of [248,312,708]){
    const {context:c,calls}=scene(width,3);
    c.prepareEncLabels();
    c.encCard({wgt:35,hfl:22,tail:'ארוך עם מברשת',sex:'F',tag:'AB12CD'},c.ENC_T.end);
    const labels=calls.filter(x=>x[0]==='text');
    assert.equal(labels.length,10);
    assert.ok(labels.some(x=>x[1]==='כף רגל'));
    assert.ok(labels.some(x=>x[1]==='AB12CD'));
    for(const [,s,font] of labels) assert.ok(parseFloat(font.split(' ')[1])*width/240>=12-1e-6,s);
  }
});

test('floating labels retain the moving scale transform',()=>{
  const {context:c,calls}=scene(312,3);
  c.prepareEncLabels(); c.encChip(170,24,'35 g');
  assert.deepEqual(calls.find(x=>x[0]==='transform'),['transform',1,0,0,1,0,-18]);
  assert.ok(calls.some(x=>x[0]==='text' && x[1]==='35 g'));
});
