(function(){
'use strict';
var E=FZ.esc, D;
var FOCUS={crypto:['Crypto & Web3 focus',function(z){return z.flags.crypto;}],finance:['Finance / common law',function(z){return z.sectors.indexOf('Finance & wealth')>=0;}],media:['Media & creative',function(z){return z.sectors.indexOf('Media & creative')>=0;}],industrial:['Industrial / manufacturing',function(z){return z.sectors.indexOf('Industrial & manufacturing')>=0;}],logistics:['Trade & logistics',function(z){return z.sectors.indexOf('Trading & logistics')>=0;}]};
var OFFICE={flexi:['Flexi-desk or co-working',function(z){return z.offices.indexOf('Flexi-desk')>=0||z.offices.indexOf('Co-working')>=0;}],office:['Physical office',function(z){return z.offices.indexOf('Office')>=0;}],warehouse:['Warehouse',function(z){return z.offices.indexOf('Warehouse')>=0;}],land:['Land / plot',function(z){return z.offices.indexOf('Land')>=0;}]};
function q(){ var f=document.getElementById('finder'); return {sector:f.sector.value,licence:f.licence.value,budget:parseInt(f.budget.value,10)||0,visas:parseInt(f.visas.value,10)||0,emirate:f.emirate.value,office:f.office.value,focus:f.focus.value,mainland:f.mainland.checked}; }
function setForm(p){ var f=document.getElementById('finder'); ['sector','licence','budget','visas','emirate','office','focus'].forEach(function(k){ if(p.get(k)!=null) f[k].value=p.get(k); }); f.mainland.checked=p.get('mainland')==='1'; }
function evaluate(z,c){
  var ok=[], unk=[];
  if(c.emirate){ if(z.emirate!==c.emirate) return null; ok.push(z.emirate); }
  if(c.sector){ if(z.sectors.indexOf(c.sector)<0) return null; ok.push(c.sector); }
  if(c.focus){ if(!FOCUS[c.focus][1](z)) return null; ok.push(FOCUS[c.focus][0]); }
  if(c.office){ if(!OFFICE[c.office][1](z)){ if(!z.offices.length) unk.push('office options'); else return null; } else ok.push(OFFICE[c.office][0]); }
  if(c.mainland){ if(!z.flags.mainland) return null; ok.push('Mainland access route'); }
  if(c.licence){ if(z.licences.indexOf(c.licence)<0){ if(!z.licences.length) unk.push('licence types'); else return null; } else ok.push(c.licence+' licence'); }
  if(c.budget){ if(z.price&&z.price.aed!=null){ if(z.price.aed>c.budget) return null; ok.push('Starts at '+(z.price.aed===0?'fees waived':FZ.aed(z.price.aed))); } else unk.push('price'); }
  if(c.visas){ if(z.visas&&z.visas.max!=null){ if(z.visas.max<c.visas) return null; ok.push('Up to '+z.visas.max+' visas'); } else unk.push('visa quota'); }
  if(z.kind.indexOf('Offshore')===0 && c.visas) return null;
  return {ok:ok,unk:unk};
}
function row(z,r){ return '<article class="card"><div class="top"><span class="pill">'+E(z.emirate)+'</span><span>'+E(FZ.priceShort(z)||'Price on request')+'</span></div><h3><a href="'+(/^ar\b/i.test(document.documentElement.lang||'')?'/ar/':'/')+'zone/'+encodeURIComponent(z.id)+'.html">'+E(z.short)+'</a><small>'+E(z.name)+'</small></h3>'+
  (r.ok.length?'<div class="why">'+r.ok.map(function(x){return '<span>'+E(x)+'</span>';}).join('')+'</div>':'')+
  (r.unk.length?'<div class="warnline">Not published: '+E(r.unk.join(', '))+'. Confirm with the zone.</div>':'')+
  '<p class="focus">'+E(z.price?z.price.text:z.focus)+'</p><div class="foot"><label class="cmp-toggle"><input type="checkbox" data-cmp="'+E(z.id)+'" '+(FZ.compareList().indexOf(z.id)>=0?'checked':'')+'> Compare</label><a class="more" href="'+(/^ar\b/i.test(document.documentElement.lang||'')?'/ar/':'/')+'zone/'+encodeURIComponent(z.id)+'.html">Details \u2192</a></div></article>'; }
function run(push){
  var c=q(), good=[], maybe=[], out=0;
  D.zones.forEach(function(z){ var r=evaluate(z,c); if(!r){ out++; return; } (r.unk.length?maybe:good).push([z,r]); });
  var pr=function(a,b){ var x=a[0].price&&a[0].price.aed!=null?a[0].price.aed:1e12, y=b[0].price&&b[0].price.aed!=null?b[0].price.aed:1e12; return x-y; };
  good.sort(pr); maybe.sort(pr);
  var h='<p id="fcount" style="color:var(--muted);margin-top:0"><b style="color:var(--navy);font-size:20px">'+good.length+'</b> confirmed match'+(good.length===1?'':'es')+', <b style="color:var(--navy)">'+maybe.length+'</b> possible, '+out+' ruled out.</p>';
  h+='<div class="res-group"><h3>Confirmed by published data</h3>'+(good.length?'<div class="grid">'+good.map(function(x){return row(x[0],x[1]);}).join('')+'</div>':'<div class="empty">No free zone confirms every criterion from its published data. Try a bigger budget, fewer visas or any emirate.</div>')+'</div>';
  if(maybe.length) h+='<div class="res-group"><h3>Possible matches: some details not published</h3><div class="grid">'+maybe.map(function(x){return row(x[0],x[1]);}).join('')+'</div></div>';
  h+='<p class="warnline">Starting prices are each zone\u2019s cheapest published option and often exclude visas, medicals and deposits. See the <a href="guide-costs.html">cost guide</a>.</p>';
  document.getElementById('fres').innerHTML=h;
  if(push){ var p=new URLSearchParams(); Object.keys(c).forEach(function(k){ if(c[k]&&c[k]!==0) p.set(k,c[k]===true?'1':c[k]); }); history.replaceState(null,'','finder.html'+(p.toString()?'?'+p:'')); }
}
document.addEventListener('DOMContentLoaded',function(){
  FZ.load().then(function(d){ D=d; var f=document.getElementById('finder');
    var sectors={}, lic={}; D.zones.forEach(function(z){ z.sectors.forEach(function(s){sectors[s]=1;}); z.licences.forEach(function(s){lic[s]=1;}); });
    f.sector.innerHTML='<option value="">Any activity</option>'+Object.keys(sectors).sort().map(function(s){return '<option>'+E(s)+'</option>';}).join('');
    f.licence.innerHTML='<option value="">Any licence type</option>'+Object.keys(lic).sort().map(function(s){return '<option>'+E(s)+'</option>';}).join('');
    var p=new URLSearchParams(location.search); setForm(p); run(false);
    f.addEventListener('submit',function(e){ e.preventDefault(); run(true); document.getElementById('fres').scrollIntoView({behavior:'smooth'}); });
    f.addEventListener('change',function(){ run(true); });
    FZ.bindCompare(document.getElementById('fres'));
  });
});
})();
