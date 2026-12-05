(function(){
'use strict';
var E=FZ.esc, D, st={q:'',emirate:[],sector:[],licence:[],legal:[],band:[],office:[],visas:0,special:[],sort:'rec'};
var EMS=['Dubai','Abu Dhabi','Sharjah','Ajman','Umm Al Quwain','Ras Al Khaimah','Fujairah'];
var SPECIAL={crypto:'Crypto & Web3 focus',commonlaw:'Common-law courts',mainland:'Mainland access route',freelance:'Freelancer licence',port:'Next to a seaport',airport:'At an airport'};
var LEGAL_G={'FZE':/^FZE\b/,'FZCO / FZC':/^FZC/,'FZ-LLC':/FZ-?LLC|FZE-LLC/,'Branch':/branch/i,'Holding / SPV':/holding|spv|prescribed|ibc/i,'Foundation':/foundation/i,'Common-law company':/private company|public company|llp/i};
function legalGroups(z){ return Object.keys(LEGAL_G).filter(function(g){ return (z.legal||[]).some(function(l){ return LEGAL_G[g].test(l); }); }); }
function readURL(){ var p=new URLSearchParams(location.search); st.q=p.get('q')||''; ['emirate','sector','licence','legal','band','office','special'].forEach(function(k){ st[k]=p.get(k)?p.get(k).split(','):[]; }); st.visas=parseInt(p.get('visas')||'0',10)||0; st.sort=p.get('sort')||'rec'; }
function writeURL(){ var p=new URLSearchParams(); if(st.q) p.set('q',st.q); ['emirate','sector','licence','legal','band','office','special'].forEach(function(k){ if(st[k].length) p.set(k,st[k].join(',')); }); if(st.visas) p.set('visas',st.visas); if(st.sort!=='rec') p.set('sort',st.sort); var s=p.toString(); history.replaceState(null,'',location.pathname+(s?'?'+s:'')+'#directory'); }
function hay(z){ return (z._h||(z._h=[z.name,z.short,z.emirate,z.authority,z.focus,z.kind,(z.sectors||[]).join(' '),(z.licences||[]).join(' '),(z.legal||[]).join(' '),(z.perks||[]).join(' '),z.location||''].join(' ').toLowerCase())); }
function match(z){
  if(st.q){ var words=st.q.toLowerCase().split(/\s+/).filter(Boolean); if(!words.every(function(w){ return hay(z).indexOf(w)>=0; })) return false; }
  if(st.emirate.length && st.emirate.indexOf(z.emirate)<0) return false;
  if(st.sector.length && !st.sector.some(function(s){ return z.sectors.indexOf(s)>=0; })) return false;
  if(st.licence.length && !st.licence.every(function(s){ return z.licences.indexOf(s)>=0; })) return false;
  if(st.legal.length){ var g=legalGroups(z); if(!st.legal.every(function(s){ return g.indexOf(s)>=0; })) return false; }
  if(st.band.length && st.band.indexOf(z.band)<0) return false;
  if(st.office.length && !st.office.every(function(s){ return z.offices.indexOf(s)>=0; })) return false;
  if(st.visas && !(z.visas && z.visas.max!=null && z.visas.max>=st.visas)) return false;
  if(st.special.length && !st.special.every(function(s){ return z.flags[s]; })) return false;
  return true;
}
function counts(key,val,fn){ return D.zones.filter(fn).length; }
function checks(id,key,opts,labelFn){ var el=document.getElementById(id); if(!el) return; el.innerHTML=opts.map(function(o){ var n=D.zones.filter(function(z){ return key(z,o); }).length; return '<label><input type="checkbox" value="'+E(o)+'" '+(st[id.replace('f-','')].indexOf(o)>=0?'checked':'')+'> '+E(labelFn?labelFn(o):o)+'<small>'+n+'</small></label>'; }).join(''); }
function buildFilters(){
  var sectors={}, lic={}; D.zones.forEach(function(z){ z.sectors.forEach(function(s){sectors[s]=1;}); z.licences.forEach(function(s){lic[s]=1;}); });
  checks('f-emirate',function(z,o){return z.emirate===o;},EMS);
  checks('f-sector',function(z,o){return z.sectors.indexOf(o)>=0;},Object.keys(sectors).sort());
  checks('f-licence',function(z,o){return z.licences.indexOf(o)>=0;},Object.keys(lic).sort());
  checks('f-legal',function(z,o){return legalGroups(z).indexOf(o)>=0;},Object.keys(LEGAL_G));
  checks('f-band',function(z,o){return z.band===o;},['u10','10-20','20-50','50+','quote'],function(o){return FZ.BANDS[o];});
  checks('f-office',function(z,o){return z.offices.indexOf(o)>=0;},['Flexi-desk','Co-working','Office','Warehouse','Land']);
  checks('f-special',function(z,o){return z.flags[o];},Object.keys(SPECIAL),function(o){return SPECIAL[o];});
  document.getElementById('f-q').value=st.q; document.getElementById('f-visas').value=String(st.visas||0); document.getElementById('sort').value=st.sort;
}
function sortZ(a){ var by={rec:function(x,y){ return (x.price&&x.price.aed!=null?0:1)-(y.price&&y.price.aed!=null?0:1) || x.order-y.order; },
  price:function(x,y){ var px=x.price&&x.price.aed!=null?x.price.aed:1e12, py=y.price&&y.price.aed!=null?y.price.aed:1e12; return px-py || (x.short<y.short?-1:1); },
  visas:function(x,y){ return ((y.visas&&y.visas.max)||-1)-((x.visas&&x.visas.max)||-1); }, name:function(x,y){ return x.short.toLowerCase()<y.short.toLowerCase()?-1:1; } }[st.sort]||null; return by?a.sort(by):a; }
function render(){
  var res=sortZ(D.zones.filter(match)); var g=document.getElementById('results');
  document.getElementById('count').innerHTML='<b>'+res.length+'</b> of '+D.zones.length+' free zones';
  g.innerHTML=res.length?res.map(FZ.card).join(''):'<div class="empty">No free zone in our data matches all of these filters. Try removing one, or <a href="finder.html">use the finder</a>. Blank fields mean the zone does not publish that detail, so it can\u2019t match a filter on it.</div>';
}
function collect(){ ['emirate','sector','licence','legal','band','office','special'].forEach(function(k){ st[k]=[].map.call(document.querySelectorAll('#f-'+k+' input:checked'),function(i){return i.value;}); }); st.q=document.getElementById('f-q').value.trim(); st.visas=parseInt(document.getElementById('f-visas').value,10)||0; st.sort=document.getElementById('sort').value; writeURL(); render(); }
document.addEventListener('DOMContentLoaded',function(){
  readURL();
  FZ.load().then(function(d){ D=d; buildFilters(); render();
    var f=document.querySelector('.filters'); f.addEventListener('change',collect); document.getElementById('f-q').addEventListener('input',collect); document.getElementById('sort').addEventListener('change',collect);
    f.querySelector('.reset').addEventListener('click',function(){ st={q:'',emirate:[],sector:[],licence:[],legal:[],band:[],office:[],visas:0,special:[],sort:'rec'}; buildFilters(); writeURL(); render(); });
    var t=document.querySelector('.filters-toggle'); if(t) t.addEventListener('click',function(){ f.classList.toggle('open'); });
    FZ.bindCompare(document.getElementById('results'));
    document.querySelectorAll('[data-em]').forEach(function(b){ b.addEventListener('click',function(){ st.emirate=[b.getAttribute('data-em')]; buildFilters(); writeURL(); render(); document.getElementById('directory').scrollIntoView({behavior:'smooth'}); }); });
    var hs=document.getElementById('hero-search'); if(hs) hs.addEventListener('submit',function(e){ e.preventDefault(); st.q=document.getElementById('hero-q').value.trim(); buildFilters(); writeURL(); render(); document.getElementById('directory').scrollIntoView({behavior:'smooth'}); });
    if(location.search && location.hash==='#directory') setTimeout(function(){ document.getElementById('directory').scrollIntoView(); },50);
  }).catch(function(e){ document.getElementById('results').innerHTML='<div class="empty">Could not load the data ('+E(e.message)+').</div>'; });
});
})();
