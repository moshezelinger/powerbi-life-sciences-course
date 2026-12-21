// Attempt log for a classroom trial (issue #14). The same format as practice/portal-game/tracking.js
// (issue #53), so the same teacher dashboard reads it: practice/portal-game/teacher-dashboard.html.
// Every start, hint, wrong answer (with the message shown), prediction and success is appended in
// this browser only. The student downloads it from the options tab. No server, no student data in the repo.
// How to run the trial: docs/portal-quest-classroom-trial.md.
var TRACK = (function(){
  var KEY='trapNights.attempts.v1', DEV='trapNights.device.v1', MAX=5000, IDLE=60;
  function read(){ try { return JSON.parse(localStorage.getItem(KEY))||[]; } catch(e){ return []; } }
  function write(a){ try { localStorage.setItem(KEY, JSON.stringify(a.slice(-MAX))); } catch(e){} }
  function uid(){ return Date.now().toString(36)+Math.random().toString(36).slice(2,8); }
  function device(){ try { var d=localStorage.getItem(DEV); if (!d){ d=uid(); localStorage.setItem(DEV,d); } return d; } catch(e){ return 'no-storage'; } }
  // Active time: gaps longer than IDLE seconds, or while the tab is hidden, are not counted.
  var last=Date.now(), hiddenAt=null;
  document.addEventListener('visibilitychange', function(){ if (document.hidden) hiddenAt=Date.now(); else if (hiddenAt){ last+=Date.now()-hiddenAt; hiddenAt=null; } });
  function active(){ var now=Date.now(), s=Math.min(IDLE, Math.max(0,(now-last)/1000)); last=now; return Math.round(s); }
  // Skill of a step: the step's own skill, the puzzle's skill, or "כללי".
  function skillOf(def, si){ var st=def.steps&&def.steps[si]; return (st&&st.skill) || def.skill || 'כללי'; }
  function start(def){ active(); var run={task:def.track||def.title, run:uid(), def:def}; ev(run,'start',0,{ch:(typeof G!=='undefined')? G.ch : null}); return run; }
  function ev(run, kind, si, extra){
    var e={ id:uid(), run:run.run, task:run.task, step:si, skill:skillOf(run.def, si), kind:kind, t:new Date().toISOString(), active:active() };
    if (extra) for (var k in extra) e[k]=extra[k];
    var a=read(); a.push(e); write(a);
  }
  function exportFile(name){
    var data={ schema:'portal-attempts/1', name:String(name||'').slice(0,60), device:device(), exported:new Date().toISOString(),
      game:'traps', progress:(typeof G!=='undefined')? {lab:G.lab, coins:G.coins, ch:G.ch} : null, events:read() };
    var b=new Blob([JSON.stringify(data)], {type:'application/json'}), a=document.createElement('a');
    a.href=URL.createObjectURL(b); a.download='traps-'+(data.name||'student').replace(/[^\w\u0590-\u05FF-]+/g,'_')+'.json';
    document.body.appendChild(a); a.click(); setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 500);
    return data.events.length;
  }
  return { start:start, ev:ev, read:read, exportFile:exportFile };
})();
