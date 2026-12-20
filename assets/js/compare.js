(function(){
'use strict';
var E=FZ.esc, D;
function tags(a){ return a&&a.length? a.map(E).join(', ') : '<span class="np">Not stated</span>'; }
function render(){
  var ids=FZ.compareList().filter(function(i){return D.byId[i];}), zs=ids.map(function(i){return D.byId[i];}), root=document.getElementById('cmp');
  var sel=document.getElementById('cmp-pick');
  sel.innerHTML='<option value="">Add a free zone\u2026</option>'+D.zones.filter(function(z){return ids.indexOf(z.id)<0;}).sort(function(a,b){return a.short.localeCompare(b.short);}).map(function(z){return '<option value="'+E(z.id)+'">'+E(z.short)+' \u2013 '+E(z.emirate)+'</option>';}).join('');
  sel.disabled=ids.length>=4;
  if(!zs.length){ root.innerHTML='<div class="empty">Nothing to compare yet. Tick \u201cCompare\u201d on up to 4 free zones in the <a href="index.html#directory">directory</a>, or add one above.</div>'; return; }
  var rows=[['Emirate',function(z){return E(z.emirate);}],['Type',function(z){return E(z.kind);}],['Authority',function(z){return E(z.authority||'')||'<span class="np">Not stated</span>';}],
    ['Starting cost',function(z){ return z.price?'<b>'+(z.price.aed!=null?(z.price.aed===0?'Fees waived':'From '+FZ.aed(z.price.aed)):'See note')+'</b><br><span style="font-size:13px">'+E(z.price.text)+'</span>':'<span class="np">Not published</span>'; }],
    ['Visas',function(z){ return z.visas?E(z.visas.text):'<span class="np">Not stated</span>'; }],
    ['Min. capital',function(z){ return z.capital?E(z.capital.text):'<span class="np">Not stated</span>'; }],
    ['Licence types',function(z){return tags(z.licences);}],['Legal forms',function(z){return tags(z.legal);}],['Office options',function(z){return tags(z.offices);}],['Sectors',function(z){return tags(z.sectors);}],
    ['Setup time',function(z){ return z.setup?E(z.setup):'<span class="np">Not stated</span>'; }],['Location',function(z){ return z.location?E(z.location):'<span class="np">Not stated</span>'; }],
    ['Sources',function(z){ return z.sources.slice(0,3).map(function(s){return '<a href="'+E(s.u)+'" target="_blank" rel="noopener">'+E(s.l)+'</a>';}).join('<br>'); }]];
  root.innerHTML='<div class="cmp-wrap"><table class="cmp"><thead><tr><th></th>'+zs.map(function(z){return '<th><a href="'+(/^ar\b/i.test(document.documentElement.lang||'')?'/ar/':'/')+'zone/'+encodeURIComponent(z.id)+'.html" style="color:#fff">'+E(z.short)+'</a><small>'+E(z.name)+'</small><button class="rm" data-rm="'+E(z.id)+'" aria-label="Remove '+E(z.short)+'">\u2715</button></th>';}).join('')+'</tr></thead><tbody>'+
    rows.map(function(r){ return '<tr><th>'+r[0]+'</th>'+zs.map(function(z){return '<td>'+r[1](z)+'</td>';}).join('')+'</tr>'; }).join('')+'</tbody></table></div>';
}
document.addEventListener('DOMContentLoaded',function(){
  FZ.load().then(function(d){ D=d; render();
    document.getElementById('cmp').addEventListener('click',function(e){ var b=e.target.closest('[data-rm]'); if(b){ FZ.toggleCompare(b.getAttribute('data-rm'),false); render(); } });
    document.getElementById('cmp-pick').addEventListener('change',function(e){ if(e.target.value){ FZ.toggleCompare(e.target.value,true); render(); } });
    document.getElementById('cmp-clear').addEventListener('click',function(){ FZ.setCompare([]); render(); });
  });
});
})();
