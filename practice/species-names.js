// Lookup table: species code -> common name, the web twin of DimSpecies in lesson 8
// (speciescode -> commonname in data/L08_DimSpecies.csv). Hebrew names as in the Portal games.
// Chart data keeps the codes. speciesName() joins the name in, and returns any other label unchanged.
var SPECIES_NAMES = [
  {code:'DM', en:"Merriam's kangaroo rat",     he:'חולדת הקנגורו של מריאם'},
  {code:'PP', en:'Desert pocket mouse',        he:'עכבר הכיס המדברי'},
  {code:'PB', en:"Bailey's pocket mouse",      he:'עכבר הכיס של ביילי'},
  {code:'OT', en:'Southern grasshopper mouse', he:'עכבר החגבים הדרומי'},
  {code:'DO', en:"Ord's kangaroo rat",         he:'חולדת הקנגורו של אורד'}
];
function speciesName(code){ var r=SPECIES_NAMES.find(function(s){ return s.code===code; }); return r? r.he : code; }
// Splits a label into lines of at most `max` characters, between words only. "של" stays with the word after it.
function labelLines(text, max){
  return String(text).replace(/(^| )של /g,'$1של\u00a0').split(' ').reduce(function(a,w){ var last=a[a.length-1];
    if (last && (last+' '+w).length<=max) a[a.length-1]=last+' '+w; else a.push(w); return a; }, []);
}
