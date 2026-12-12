/* Lilot Malkodet: chiptune music, ambient night sounds and a few extra effects.
   Everything is synthesized with Web Audio: no sound files. Two switches, saved in this browser:
   sound effects (muted) and music (musicOff). */
var AUDIO_KEY = SAVE_KEY + '.audio';
var musicOff = false;
(function(){ try { var a=JSON.parse(localStorage.getItem(AUDIO_KEY)||'{}'); muted=!!a.sfx; musicOff=!!a.mus; } catch(e){} })();
function saveAudio(){ try { localStorage.setItem(AUDIO_KEY, JSON.stringify({sfx:muted?1:0, mus:musicOff?1:0})); } catch(e){} hudSound(); }
function hudSound(){ var b=$('btnSound'); if (!b) return; var off=muted&&musicOff; b.classList.toggle('off', off); b.setAttribute('aria-pressed', !off); b.title = off? 'הפעלת קולות ומוזיקה' : 'השתקה'; }
function toggleAllSound(){ var off=!(muted&&musicOff); muted=off; musicOff=off; audio(); saveAudio(); if (!off) sfx('ok'); }

/* ---------- extra effects ---------- */
function glide(f1,f2,type,len,vol,at){ if (!AC||muted) return; try { var t=AC.currentTime+(at||0), o=AC.createOscillator(), g=AC.createGain(); o.type=type; o.frequency.setValueAtTime(f1,t); o.frequency.exponentialRampToValueAtTime(f2,t+len*.8); g.gain.setValueAtTime(vol,t); g.gain.exponentialRampToValueAtTime(.0001,t+len); o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t+len+.02); } catch(e){} }
function nburst(len,vol,freq,type,at){ if (!AC||muted) return; try { var t=AC.currentTime+(at||0), b=AC.createBuffer(1,Math.max(1,AC.sampleRate*len|0),AC.sampleRate), d=b.getChannelData(0); for (var i=0;i<d.length;i++) d[i]=(Math.random()*2-1)*(1-i/d.length); var s=AC.createBufferSource(), f=AC.createBiquadFilter(), g=AC.createGain(); f.type=type||'bandpass'; f.frequency.value=freq||2000; g.gain.value=vol; s.buffer=b; s.connect(f); f.connect(g); g.connect(AC.destination); s.start(t); } catch(e){} }
var SFX_MORE = {
  squeak: function(){ glide(1700,2600,'sine',.09,.05); glide(2100,2900,'sine',.08,.04,.11); },
  hop:    function(){ glide(260,520,'triangle',.16,.07); },
  land:   function(){ nburst(.07,.18,500,'lowpass'); },
  howl:   function(){ glide(1900,2400,'sine',.9,.03); glide(2400,2250,'sine',.6,.02,.85); },   // grasshopper mice really do howl
  page:   function(){ nburst(.12,.12,3200,'bandpass'); },
  win:    function(){ [523,659,784,1047].forEach(function(f,i){ setTimeout(function(){ tone(f,'square',.12,.045); }, i*85); }); setTimeout(function(){ tone(1047,'triangle',.5,.05); tone(784,'triangle',.5,.04); tone(659,'triangle',.5,.035); }, 360); },
  snap:   function(){ nburst(.05,.35,1400,'highpass'); tone(90,'square',.06,.05); }
};

/* ---------- music ---------- */
// Two short songs in the same key family. Day: light, C major-ish. Night: slower, A minor.
// Notes are MIDI numbers. 16 steps a bar; the melody is generated once from a fixed seed so it repeats like a tune.
var SONGS = {
  day:   { bpm:96, chords:[[60,64,67],[55,59,62],[57,60,64],[53,57,60]], scale:[60,62,64,67,69,72,74,76], lead:'square',   arp:'square',   bassAt:[0,6,8,14], hat:1, dens:.55 },
  night: { bpm:70, chords:[[57,60,64],[53,57,60],[48,52,55],[52,56,59]], scale:[57,60,62,64,67,69,72],   lead:'triangle', arp:'triangle', bassAt:[0,8],      hat:0, dens:.38, echo:1 },
  think: { bpm:84, chords:[[53,57,60],[55,59,62],[52,55,59],[57,60,64]], scale:[60,62,64,65,67,69,72],   lead:'triangle', arp:'sine',     bassAt:[0,10],     hat:0, dens:.0 }
};
function mseed(n){ return function(){ n=(n*16807)%2147483647; return (n-1)/2147483646; }; }
(function(){ Object.keys(SONGS).forEach(function(k,ix){ var S=SONGS[k], r=mseed(97+ix*31), mel=[];
  for (var bar=0; bar<8; bar++){ var row=[], ch=S.chords[bar%4];
    for (var s=0;s<16;s++){ var strong=s%4===0, p=strong? S.dens+.2 : (s%2? S.dens*.35 : S.dens*.7);
      if (bar%4===3 && s>8) p=0;   // breathe at the end of each phrase
      if (r()<p){ var pool = strong? ch.map(function(n){return n+12;}) : S.scale.map(function(n){return n+12;}); row.push(pool[Math.floor(r()*pool.length)]); } else row.push(0); }
    mel.push(row); }
  for (var b=4;b<8;b++) for (var s2=0;s2<8;s2++) mel[b][s2]=mel[b-4][s2];   // second phrase answers the first
  S.mel=mel; }); })();

var MUS = { gain:null, next:0, step:0, song:'day', want:'day', timer:null, cricket:0 };
function midi(m){ return 440*Math.pow(2,(m-69)/12); }
function mnote(m, t, len, wave, vol){ try { var o=AC.createOscillator(), g=AC.createGain(); o.type=wave; o.frequency.value=midi(m); g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(vol,t+.01); g.gain.exponentialRampToValueAtTime(.0001,t+len); o.connect(g); g.connect(MUS.gain); o.start(t); o.stop(t+len+.03); } catch(e){} }
function mhat(t, vol){ try { var len=.03, b=AC.createBuffer(1,AC.sampleRate*len|0,AC.sampleRate), d=b.getChannelData(0); for (var i=0;i<d.length;i++) d[i]=(Math.random()*2-1)*(1-i/d.length); var s=AC.createBufferSource(), f=AC.createBiquadFilter(), g=AC.createGain(); f.type='highpass'; f.frequency.value=7000; g.gain.value=vol; s.buffer=b; s.connect(f); f.connect(g); g.connect(MUS.gain); s.start(t); } catch(e){} }
function musicMood(){
  if (!$('pz').hidden) return 'think';           // a calmer loop while building charts
  return night>.4 ? 'night' : 'day';
}
function musicStep(st, t){
  var S=SONGS[MUS.song], bar=Math.floor(st/16)%8, s=st%16, ch=S.chords[bar%4], dt=60/S.bpm/4;
  if (S.bassAt.indexOf(s)>=0) mnote(ch[0]-24, t, dt*(S.hat? 3 : 7), 'triangle', .5);
  if (s%2===0){ var a=ch[(s/2)%3]+(S.hat?12:0); mnote(a, t, dt*1.6, S.arp, S.hat? .07 : .09); }
  var m=S.mel[bar][s]; if (m){ mnote(m, t, dt*(S.echo?3.5:2.2), S.lead, S.lead==='square'? .1 : .2); if (S.echo) mnote(m, t+dt*3, dt*3, 'sine', .06); }
  if (S.hat && s%4===2) mhat(t, .12);
}
function musicTick(){
  if (!AC) return;
  var want = (musicOff || mode!=='play' || document.hidden) ? null : musicMood();
  if (!MUS.gain){ MUS.gain=AC.createGain(); MUS.gain.gain.value=0; var lp=AC.createBiquadFilter(); lp.type='lowpass'; lp.frequency.value=2400; MUS.gain.connect(lp); lp.connect(AC.destination); }
  var g=MUS.gain.gain, now=AC.currentTime, target = want? (want==='think'? .08 : .12) : 0;
  g.cancelScheduledValues(now); g.setTargetAtTime(target, now, .4);
  if (!want){ MUS.next=0; return; }
  if (MUS.next < now-.25 || !MUS.next){ MUS.next=now+.08; MUS.step=0; MUS.song=want; }
  while (MUS.next < now+.25){
    if (MUS.step%16===0 && want!==MUS.song){ MUS.song=want; MUS.step=0; }
    musicStep(MUS.step, MUS.next); MUS.next += 60/SONGS[MUS.song].bpm/4; MUS.step++;
  }
  // crickets on dark nights, out in the open
  if (!muted && night>.4 && $('pz').hidden && !enc && now>MUS.cricket){ MUS.cricket=now+1.5+Math.random()*3;
    var f=4200+Math.random()*600; for (var i=0;i<3;i++) glide(f, f*1.02, 'sine', .035, .012, i*.06); }
}
MUS.timer = setInterval(musicTick, 90);
document.addEventListener('visibilitychange', musicTick);
