import test from 'node:test';import assert from 'node:assert/strict';
import {thinking,workspaceKey,saveThinking,thinkingGate,correctedWork,thinkingStatus} from '../metacognition.js';
const lesson={correct:2,metacognition:{}};
const state=()=>({dataset:'portal',view:'report',valueField:'id',operation:'distinct',dimension:'species',chart:'column',filters:{species:['DM','PB'],sex:[]},slicerFields:['sex','species'],transferAnswer:''});
test('Planning, monitoring after action, and current context are distinct requirements',()=>{
 const p={attempts:[2],actionFailures:0},s=state();assert.match(thinkingGate(lesson,p,s),/תכנית/);
 assert.equal(saveThinking(p,'plan','   ',s).ok,false);
 assert.equal(saveThinking(p,'plan','אבחר שדה מתאים ואבדוק את הסיכום',s).ok,true);
 assert.equal(saveThinking(p,'monitor','בדקתי את התוצאה',s).ok,false);
 thinking(p).workspaceChanges++;
 assert.equal(saveThinking(p,'monitor','השוויתי את שני סוגי הספירה',s).ok,true);
 assert.equal(thinkingGate(lesson,p,s),null);
 const changed={...s,operation:'count'};assert.match(thinkingGate(lesson,p,changed),/שיניתם/);
});
test('First plan survives edits; monitoring must refer to latest plan and export survives reload',()=>{
 const p={},s=state();saveThinking(p,'plan','התכנית הראשונה',s,'2026-11-30T10:00:00Z');thinking(p).workspaceChanges=1;
 saveThinking(p,'monitor','בדקתי מול הרשומות',s);saveThinking(p,'plan','התכנית המעודכנת',s);
 assert.match(thinkingGate(lesson,p,s),/עדכנתם/);saveThinking(p,'monitor','בדקתי שוב מול התכנית החדשה',s);
 const restored=JSON.parse(JSON.stringify(p));assert.equal(restored.thinking.plan[0].text,'התכנית הראשונה');assert.equal(restored.thinking.plan.length,2);assert.equal(thinkingGate(lesson,restored,s),null);
 s.operation='sum';assert.equal(restored.thinking.monitor.at(-1).workspace.operation,'distinct');
});
test('Equivalent filter orders match; a different transfer answer requires monitoring again',()=>{
 const a=state(),b={...state(),filters:{sex:[],species:['PB','DM']},slicerFields:['species','sex']};assert.equal(workspaceKey(a),workspaceKey(b));
 assert.notEqual(workspaceKey({...a,transferAnswer:'27.1'}),workspaceKey({...a,transferAnswer:'18'}));
});
test('Correction prompts respond to actual wrong attempts, without scoring narrative quality',()=>{
 assert.equal(correctedWork(lesson,{attempts:[2],actionFailures:0}),false);assert.equal(correctedWork(lesson,{attempts:[1,2]}),true);assert.equal(correctedWork(lesson,{attempts:[2],actionFailures:1}),true);
 const p={attempts:[1,2]},s=state();assert.equal(saveThinking(p,'plan','התכנית שלי',s).ok,true);thinking(p).workspaceChanges=1;saveThinking(p,'monitor','אני מסביר את הבדיקה שלי',s);
 assert.match(thinkingStatus(lesson,p),/לקח טרם/);saveThinking(p,'reflect','תיקנתי את בחירת הפעולה; בפעם הבאה אבדוק אותה תחילה',s);assert.equal(thinkingStatus(lesson,p),'עצירות החשיבה תועדו');
 assert.equal('score' in p.thinking.reflect[0],false);
});
test('Existing completion and unrelated missions gain no retroactive gates or invented records',()=>{
 const p={done:true,completion:{revision:2},attempts:[2]};assert.equal(thinkingGate(lesson,p,state()),null);assert.equal(thinkingStatus(lesson,p),'טרם תועד');assert.equal(p.thinking,undefined);assert.equal(thinkingGate({}, {},state()),null);
});
