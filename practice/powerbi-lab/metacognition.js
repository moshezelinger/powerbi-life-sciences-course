/** Reflection records document a learner's process; they do not score reasoning quality. */
export function thinking(progress) {
  return progress.thinking ||= {drafts:{},plan:[],monitor:[],reflect:[],workspaceChanges:0};
}
export function workspaceKey(state) {
  const filters=Object.fromEntries(Object.entries(state.filters||{}).sort(([a],[b])=>a.localeCompare(b)).map(([key,values])=>[key,[...values].sort()]));
  return JSON.stringify({dataset:state.dataset,view:state.view,valueField:state.valueField,operation:state.operation,dimension:state.dimension,chart:state.chart,filters,slicerFields:[...(state.slicerFields||[])].sort(),selectedId:state.selectedId??null,transferAnswer:String(state.transferAnswer??'')});
}
export function saveThinking(progress,phase,text,state,at=new Date().toISOString()) {
  if(!['plan','monitor','reflect'].includes(phase))throw Error('Unknown thinking phase');
  const cleaned=String(text||'').trim();
  if(!cleaned)return {ok:false,message:'כתבו משפט קצר משלכם. התוכן נשמר לתיעוד ואינו מקבל ציון אוטומטי.'};
  const t=thinking(progress);
  if(phase!=='plan'&&!t.plan.length)return {ok:false,message:'קודם שמרו תכנית קצרה לעבודה.'};
  if(phase==='monitor'&&!t.workspaceChanges)return {ok:false,message:'נסו פעולה במעבדה לפני שתתעדו איך בדקתם את התוצאה.'};
  const record={text:cleaned,at,workspaceKey:workspaceKey(state),workspace:structuredClone(state),workspaceChanges:t.workspaceChanges,planVersion:t.plan.length};
  t[phase].push(record);t.drafts[phase]=cleaned;
  return {ok:true,record};
}
export function thinkingGate(lesson,progress,state) {
  if(!lesson.metacognition||progress.done)return null;
  const t=thinking(progress);
  if(!t.plan.length)return 'שמרו תכנית קצרה לפני בדיקת הביצוע.';
  const monitor=t.monitor.at(-1);
  if(!monitor)return 'תעדו איך בדקתם שהתוצאה עונה על השאלה.';
  if(monitor.planVersion!==t.plan.length)return 'עדכנתם את התכנית. בדקו שוב את התוצאה ושמרו תיעוד שמתאים לתכנית המעודכנת.';
  if(monitor.workspaceKey!==workspaceKey(state))return 'שיניתם את הדוח מאז בדיקת התוצאה שתיעדתם. בדקו אותו שוב ועדכנו את התיעוד.';
  return null;
}
export function correctedWork(lesson,progress) {
  return (progress.actionFailures||0)>0||(progress.attempts||[]).some(answer=>answer!==lesson.correct);
}
export function thinkingStatus(lesson,progress) {
  if(!lesson.metacognition)return 'לא נדרש במשימה זו';
  const t=progress.thinking;
  if(!t?.plan?.length)return 'טרם תועד';
  if(!t.monitor?.length)return 'תכנון תועד';
  if(correctedWork(lesson,progress)&&!t.reflect?.length)return 'תכנון ובדיקה תועדו; לקח טרם תועד';
  return 'עצירות החשיבה תועדו';
}
