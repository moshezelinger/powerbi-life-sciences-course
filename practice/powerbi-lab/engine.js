/** Shared calculation semantics for the supported field/aggregation subset. */
export const OPERATIONS = {count:'Count',distinct:'Count (Distinct)',sum:'Sum',average:'Average',min:'Minimum',max:'Maximum'};
export function filterRows(rows, filters = {}) {return rows.filter(row=>Object.entries(filters).every(([key,values])=>!values.length||values.includes(String(row[key]))));}
const blank=v=>v===null||v===undefined||v==='';
export function summarize(rows,field,operation){
 if(!field||!rows.length)return null;
 const values=rows.map(r=>r[field]);
 if(operation==='distinct')return new Set(values.map(v=>blank(v)?null:v)).size;
 const present=values.filter(v=>!blank(v));
 if(operation==='count')return present.length||null;
 const numeric=present.filter(v=>typeof v==='number'&&Number.isFinite(v));
 if(!numeric.length)return null;
 if(operation==='sum')return numeric.reduce((a,v)=>a+v,0);
 if(operation==='average')return numeric.reduce((a,v)=>a+v,0)/numeric.length;
 if(operation==='min')return Math.min(...numeric);
 if(operation==='max')return Math.max(...numeric);
 throw Error('Unsupported aggregation');
}
export function groupValues(rows,dimension,field,operation){
 const groups=new Map();for(const row of rows){const k=String(row[dimension]);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(row);}
 return [...groups].sort(([a],[b])=>a.localeCompare(b,'en',{numeric:true})).map(([label,items])=>({label,value:summarize(items,field,operation),count:items.length,missing:items.every(r=>blank(r[field])),footnotes:[...new Set(items.map(r=>r.footnote).filter(Boolean))]}));
}
export function estimateStatus(rows){return !rows.length?'empty':rows.length>1?'multiple':blank(rows[0].data_value)?'missing':'single';}
export function uniqueValues(rows,field){return [...new Set(rows.map(r=>String(r[field])))].sort((a,b)=>a.localeCompare(b,'en',{numeric:true}));}
export function withoutAssistance(completion){return completion?.assistanceTracked===true&&completion.hints===0&&completion.helpFeedback===0&&(completion.desktopHelp||0)===0;}
export function validateAction(task,state,data){
 const rows=filterRows(data[state.dataset],state.filters),all=data[state.dataset];
 const exact=(f,v)=>state.filters[f]?.length===1&&state.filters[f][0]===String(v);
 const clear=Object.values(state.filters).every(a=>!a.length);
 const value=(f,op)=>state.valueField===f&&state.operation===op;
 const slicers=(...fs)=>fs.every(f=>state.slicerFields?.includes(f));
 switch(task){
 case 'inspect':return {ok:state.view==='table'&&!!state.selectedId&&all.filter(r=>r.id===state.selectedId).length>1,message:'בדקו שמיקדתם את הטבלה במזהה חיה שמופיע בכמה אירועי לכידה.'};
 case 'distinct':return {ok:state.view==='report'&&value('id','distinct')&&clear,message:'בדקו איזה שדה בחרתם ומה פעולת הסיכום שלו. נדרשת ספירת כל חיה פעם אחת במדגם ללא סינון.'};
 case 'filter':return {ok:state.view==='report'&&slicers('species','sex')&&exact('species','DM')&&exact('sex','F')&&value('recordID','count'),message:'בדקו שיש שני Slicers, שהבחירות עונות על שני התנאים ושנספרים אירועי לכידה.'};
 case 'chart':return {ok:state.view==='report'&&clear&&state.dimension==='species'&&state.chart==='column'&&value('id','distinct'),message:'בדקו את סוג התרשים, שדה הציר, השדה המסוכם ופעולת הסיכום. ההשוואה נדרשת על כל המדגם.'};
 case 'survey':return {ok:state.view==='report'&&slicers('state','year','population')&&exact('state','CA')&&exact('year',2023)&&exact('population','Total')&&value('data_value','max')&&estimateStatus(rows)==='single',message:'בדקו שהסינונים מגדירים את האוכלוסייה המבוקשת ושהערך נקרא מתוך שורה יחידה.'};
 case 'transfer':{const target=all.find(r=>r.state==='TX'&&r.year===2021&&r.population==='Female');const answer=Number(String(state.transferAnswer??'').trim().replace(',','.').replace('%',''));return {ok:state.view==='report'&&slicers('state','year','population')&&exact('state','TX')&&exact('year',2021)&&exact('population','Female')&&state.valueField==='data_value'&&['min','max','average'].includes(state.operation)&&estimateStatus(rows)==='single'&&String(state.transferAnswer??'').trim()!==''&&Math.abs(answer-target.data_value)<.001,message:'בדקו את המדינה, השנה, האוכלוסייה, השדה והאחוז. כמה שורות משתתפות בחישוב שלכם?'};}
 default:return {ok:false,message:'לא נמצאה משימה.'};
 }
}
