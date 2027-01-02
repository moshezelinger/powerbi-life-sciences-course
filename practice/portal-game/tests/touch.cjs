const {test}=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm'), fs=require('node:fs'), path=require('node:path');
const c=vm.createContext({window:{addEventListener(){}},document:{addEventListener(){}}});
vm.runInContext(fs.readFileSync(path.join(__dirname,'../game.js'),'utf8'),c);

test('the joystick has a dead zone, four directions and no flicker near a diagonal',()=>{
  assert.equal(c.stickDir(5,-6,null),null);
  assert.equal(c.stickDir(30,4,null),'r'); assert.equal(c.stickDir(-30,4,null),'l');
  assert.equal(c.stickDir(3,-30,null),'u'); assert.equal(c.stickDir(3,30,null),'d');
  assert.equal(c.stickDir(28,32,'r'),'r'); assert.equal(c.stickDir(32,28,'d'),'d');
  assert.equal(c.stickDir(10,40,'r'),'d');
});

test('the view keeps the proportions of the screen on every device',()=>{
  for(const [w,h] of [[300,448],[370,721],[832,320],[748,901],[1004,690]]){
    const [W,H]=c.viewSize(w,h);
    assert.ok(Math.abs(W/H-w/h)<.03*w/h); assert.ok(W>=170&&H>=155,W+'x'+H);
  }
});
