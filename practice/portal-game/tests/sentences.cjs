const {test}=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const context=vm.createContext({});
vm.runInContext(fs.readFileSync(require('node:path').join(__dirname,'../sentences.js'),'utf8'),context);
const {CONCLUSIONS,sentenceIssue,questionIssue}=context;
for(const [id,s] of Object.entries(CONCLUSIONS))test(id+': complete conclusion required',()=>{
 assert.equal(sentenceIssue([s.show,s.limit],s),null);
 assert.ok(sentenceIssue([s.show,[]],s));
 assert.ok(sentenceIssue([s.show.slice().reverse(),s.limit],s));
 assert.match(sentenceIssue([['טמפרטורת האוויר'],s.limit],s),/אינה מופיעה/);
});
test('causality feedback respects experimental context',()=>{
 assert.match(sentenceIssue([['גורם ל'],[]],CONCLUSIONS.rain),/תצפית/);
 assert.match(sentenceIssue([['גורם ל'],[]],CONCLUSIONS.neighbors),/ניסוי הגדרות/);
});
test('questions accept either variable order and all testable hypotheses',()=>{
 for(const q of [['האם','משקל','קשור ל','אורך כף הרגל'],['האם','אורך כף הרגל','קשור ל','משקל']])
 for(const hypothesis of context.QUESTION_WORDS.slice(7))assert.equal(questionIssue([q,['אני משערת ש',hypothesis]]),null);
 assert.match(questionIssue([['האם','משקל','משפיע על','אורך כף הרגל'],[]]),/תצפית/);
 assert.match(questionIssue([['טמפרטורת האוויר'],[]]),/אין בטבלה/);
 assert.ok(questionIssue([['האם','משקל','קשור ל','אורך כף הרגל'],[]]));
});
test('tiles join into natural Hebrew: one-letter prefixes attach to the next word',()=>{
 const {joinTiles}=context;
 assert.equal(joinTiles(['האם','משקל','קשור ל','אורך כף הרגל']),'האם משקל קשור לאורך כף הרגל');
 assert.equal(joinTiles(['אני משערת ש','אין קשר בין משקל לבין אורך כף הרגל']),'אני משערת שאין קשר בין משקל לבין אורך כף הרגל');
 for(const s of Object.values(CONCLUSIONS)) for(const line of [s.show,s.limit]){
  const out=joinTiles(line);
  assert.doesNotMatch(out,/(^|\s)[בהוכלמש]\s/,out);
  assert.doesNotMatch(out,/קשור לה/,out);
 }
});
