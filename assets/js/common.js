/* UAEFZ.ae shared helpers */
window.FZ=(function(){
  'use strict';
  var data=null, loading=null;
  function load(){ if(data) return Promise.resolve(data); if(!loading) loading=fetch('/data/zones.json').then(function(r){ if(!r.ok) throw new Error('HTTP '+r.status); return r.json(); }).then(function(j){ data=j; j.byId={}; j.zones.forEach(function(z){ j.byId[z.id]=z; }); return j; }); return loading; }
  function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&','<':'<','>':'>','"':'"',"'":'&#39;'}[c];}); }
  function aed(n){ return 'AED '+Math.round(n).toLocaleString('en-US'); }
  var NS='Not stated by our sources';
  function priceShort(z){ if(z.price && z.price.aed!=null) return z.price.aed===0?'Fee waived*':'From '+aed(z.price.aed); return ''; }
  function visaShort(z){ if(!z.visas) return ''; if(z.visas.max===0) return 'None'; if(z.visas.max!=null) return 'Up to '+z.visas.max; return 'Available'; }
  function capShort(z){ if(!z.capital) return ''; if(z.capital.aed===0) return 'None'; if(z.capital.aed!=null) return aed(z.capital.aed); return 'See note'; }
  function fact(label,val){ return '<div><small>'+label+'</small>'+(val?'<b>'+esc(val)+'</b>':'<b class="np">Not stated</b>')+'</div>'; }
  var BANDS={u10:'Under AED 10k','10-20':'AED 10k\u201320k','20-50':'AED 20k\u201350k','50+':'Over AED 50k',quote:'Price on request'};
  function compareList(){ try{return JSON.parse(localStorage.getItem('fz-compare')||'[]')}catch(e){return []} }
  function setCompare(l){ try{localStorage.setItem('fz-compare', JSON.stringify(l.slice(0,4)));}catch(e){} updateNavCount(); }
  function toggleCompare(id,on){ var l=compareList();
    if(on){ if(l.indexOf(id)<0){ if(l.length>=4){ alert('You can compare up to 4 free zones. Remove one first.'); return false; } l.push(id); } }
    else l=l.filter(function(x){return x!==id;});
    setCompare(l); return true; }
  function updateNavCount(){ var n=compareList().length; document.querySelectorAll('[data-cmp-count]').forEach(function(e){ e.textContent=n; e.style.display=n?'':'none'; }); }
  function card(z){
    var inCmp=compareList().indexOf(z.id)>=0;
    var m=(z.focus||'').match(/^.*?\.(?=\s|$)/), first=m?m[0]:(z.focus||'');
    var lic=(z.licences||[]).slice(0,3);
    return '<article class="card"><div class="top"><span class="pill">'+esc(z.emirate)+'</span><span>'+esc(z.kind)+'</span></div>'+
      '<h3><a href="'+(/^ar\b/i.test(document.documentElement.lang||'')?'/ar/':'/')+'zone/'+encodeURIComponent(z.id)+'.html">'+esc(z.short)+'</a><small>'+esc(z.name)+'</small></h3>'+
      '<p class="focus">'+esc(first)+'</p>'+
      '<div class="entity-link">'+(z.website?'<a href="'+esc(z.website)+'" target="_blank" rel="noopener">Official website ↗</a>':'<span class="np">No verified website</span>')+'</div>'+
      '<div class="facts">'+fact('Starting cost',priceShort(z))+fact('Visas',visaShort(z))+fact('Min. capital',capShort(z))+'</div>'+
      (lic.length?'<div class="tags">'+lic.map(function(t){return '<span class="tag">'+esc(t)+'</span>';}).join('')+'</div>':'')+
      '<div class="foot"><label class="cmp-toggle"><input type="checkbox" data-cmp="'+esc(z.id)+'" '+(inCmp?'checked':'')+'> Compare</label><a class="more" href="'+(/^ar\b/i.test(document.documentElement.lang||'')?'/ar/':'/')+'zone/'+encodeURIComponent(z.id)+'.html">Details \u2192</a></div></article>';
  }
  function bindCompare(root){ root.addEventListener('change',function(e){ var t=e.target; if(t && t.matches && t.matches('[data-cmp]')){ if(!toggleCompare(t.getAttribute('data-cmp'),t.checked)) t.checked=false; } }); }
  function menu(){ var b=document.querySelector('.menu-btn'), n=document.querySelector('.nav'); if(b&&n) b.addEventListener('click',function(){ n.classList.toggle('open'); b.setAttribute('aria-expanded',n.classList.contains('open')); }); updateNavCount(); }
  document.addEventListener('DOMContentLoaded', menu);
  return {load:load,esc:esc,aed:aed,NS:NS,priceShort:priceShort,visaShort:visaShort,capShort:capShort,BANDS:BANDS,compareList:compareList,setCompare:setCompare,toggleCompare:toggleCompare,updateNavCount:updateNavCount,card:card,bindCompare:bindCompare};
})();
(function(){var s=document.createElement('script');s.src='/assets/js/infinitle.js';s.defer=true;document.head.appendChild(s);})();
/* inf-legal-nav */
(function(){
  function mount(){
    if (document.querySelector('.inf-legal')) return;
    var net = document.querySelector('nav.inf-net');
    if (!net) return;
    var ar = /^ar\b/i.test(document.documentElement.lang || '');
    var nav = document.createElement('nav');
    nav.className = 'inf-legal';
    nav.setAttribute('aria-label', ar ? 'قانوني' : 'Legal');
    nav.innerHTML = ar
      ? '<a href="privacy.html">الخصوصية</a><span aria-hidden="true"> · </span><a href="contact.html">اتصل بنا</a>'
      : '<a href="privacy.html">Privacy</a><span aria-hidden="true"> · </span><a href="contact.html">Contact</a>';
    net.insertAdjacentElement('afterend', nav);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
})();
