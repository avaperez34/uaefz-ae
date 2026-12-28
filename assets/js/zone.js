(function(){
'use strict';
var E=FZ.esc;
function list(a){ return a&&a.length? '<div class="tags">'+a.map(function(t){return '<span class="tag">'+E(t)+'</span>';}).join('')+'</div>' : '<span class="np">'+FZ.NS+'</span>'; }
function val(v){ return v? E(v) : '<span class="np">'+FZ.NS+'</span>'; }
function src(u){ return u? ' <a class="s" href="'+E(u)+'" target="_blank" rel="noopener">Source \u2197</a>' : ''; }
document.addEventListener('DOMContentLoaded',function(){
  var id=(window.__DETAIL_ID__||new URLSearchParams(location.search).get('id')||(location.pathname.match(/\/zone\/([^\/]+)\.html$/)||[])[1]), root=document.getElementById('zone');
  FZ.load().then(function(D){
    var z=D.byId[id];
    if(!z){ root.innerHTML='<section class="page-head"><div class="container"><h1>Free zone not found</h1><p>We couldn\u2019t find that free zone. <a href="'+(/^ar\b/i.test(document.documentElement.lang||'')?'/ar/':'/')+'index.html#directory" style="color:#fff;text-decoration:underline">Browse all '+D.zones.length+' free zones</a>.</p></div></section>'; return; }
    document.title=z.short+' ('+z.name+') \u2013 costs, visas, licences | UAEFZ.ae';
    var md=document.querySelector('meta[name=description]'); if(md) md.setAttribute('content',z.name+', '+z.emirate+': licence types, legal forms, starting cost, visas and official sources.');
    var inCmp=FZ.compareList().indexOf(z.id)>=0;
    var pr=z.price, vi=z.visas, ca=z.capital;
    var same=D.zones.filter(function(x){ return x.emirate===z.emirate && x.id!==z.id; }).slice(0,6);
    root.innerHTML=
    '<section class="page-head"><div class="container"><div class="crumbs"><a href="'+(/^ar\b/i.test(document.documentElement.lang||'')?'/ar/':'/')+'index.html">Home</a> / <a href="'+(/^ar\b/i.test(document.documentElement.lang||'')?'/ar/':'/')+'index.html?emirate='+encodeURIComponent(z.emirate)+'#directory">'+E(z.emirate)+'</a> / '+E(z.short)+'</div>'+
    '<div class="zhead"><div><span class="pill gold">'+E(z.kind)+'</span> <span class="pill" style="background:rgba(255,255,255,.12);color:#fff">'+E(z.emirate)+'</span><h1 style="margin-top:12px">'+E(z.short===z.name?z.name:z.short+' \u00b7 '+z.name)+'</h1><p>'+E(z.focus)+'</p></div>'+
    '<div class="acts"><label class="btn gold cmp-toggle" style="color:var(--navy)"><input type="checkbox" data-cmp="'+E(z.id)+'" '+(inCmp?'checked':'')+'> Add to compare</label>'+(z.website?'<a class="btn" href="'+E(z.website)+'" target="_blank" rel="noopener">Official website \u2197</a>':'')+'</div></div></div></section>'+
    '<div class="container"><div class="kf">'+
     '<div class="k"><small>Starting cost</small><b>'+(pr&&pr.aed!=null?(pr.aed===0?'Fees waived (see note)':'From '+FZ.aed(pr.aed)):'Not published')+'</b><p>'+(pr?E(pr.text):'Not stated by our sources. Ask the zone for a written quote.')+src(pr&&pr.src)+'</p></div>'+
     '<div class="k"><small>Residence visas</small><b>'+(vi?(vi.max===0?'None':vi.max!=null?'Up to '+vi.max+' in packages':'Available'):'Not stated')+'</b><p>'+(vi?E(vi.text):'Not stated by our sources.')+'</p></div>'+
     '<div class="k"><small>Minimum share capital</small><b>'+(ca?(ca.aed===0?'None required':FZ.aed(ca.aed)):'Not stated')+'</b><p>'+(ca?E(ca.text):'Not stated by our sources.')+src(ca&&ca.src)+'</p></div>'+
    '</div>'+
    '<div class="zgrid"><div>'+
     '<div class="panel"><h2>Licences and legal forms</h2><dl class="dl"><dt>Licence types</dt><dd>'+list(z.licences)+'</dd><dt>Legal forms</dt><dd>'+list(z.legal)+'</dd><dt>Office options</dt><dd>'+list(z.offices)+'</dd><dt>Sectors</dt><dd>'+list(z.sectors)+'</dd></dl></div>'+
     '<div class="panel"><h2>Notable points</h2>'+(z.perks&&z.perks.length?'<ul>'+z.perks.map(function(p){return '<li>'+E(p)+'</li>';}).join('')+'</ul>':'<p class="np">'+FZ.NS+'</p>')+(z.note?'<div class="callout">'+E(z.note)+'</div>':'')+'</div>'+
     '<div class="panel"><h2>Sources</h2><p style="font-size:14px;color:var(--muted);margin-top:0">Checked '+E(D.meta.checked)+'. Prices and rules change, so always confirm with the zone before you commit.</p><ol class="sources">'+z.sources.map(function(s){return '<li><a href="'+E(s.u)+'" target="_blank" rel="noopener">'+E(s.l)+'</a></li>';}).join('')+'</ol></div>'+
    '</div><aside>'+
     '<div class="panel"><h2>At a glance</h2><dl class="dl" style="grid-template-columns:110px 1fr"><dt>Emirate</dt><dd>'+E(z.emirate)+'</dd><dt>Authority</dt><dd>'+val(z.authority)+'</dd><dt>Established</dt><dd>'+val(z.year)+'</dd><dt>Location</dt><dd>'+val(z.location)+'</dd><dt>Setup time</dt><dd>'+val(z.setup)+'</dd><dt>Official website</dt><dd>'+(z.website?'<a href="'+E(z.website)+'" target="_blank" rel="noopener">'+E(z.website.replace(/^https?:\/\/(www\.)?/,'').replace(/\/$/,''))+' ↗</a> <span style="color:var(--muted)">· checked 2026-12-28</span>':'<span class="np">No verified website</span>')+'</dd></dl></div>'+
     '<div class="panel"><h2>Next steps</h2><p style="font-size:14.5px;margin-top:0">Read the <a href="'+(/^ar\b/i.test(document.documentElement.lang||'')?'/ar/':'/')+'guide-company-setup-steps.html">setup steps</a>, the <a href="'+(/^ar\b/i.test(document.documentElement.lang||'')?'/ar/':'/')+'guide-costs.html">cost guide</a> and the <a href="'+(/^ar\b/i.test(document.documentElement.lang||'')?'/ar/':'/')+'guide-corporate-tax.html">corporate tax rules</a>, then ask the zone for a written quote.</p><a class="btn ghost" href="'+(/^ar\b/i.test(document.documentElement.lang||'')?'/ar/':'/')+'compare.html">Open compare \u2192</a></div>'+
     (same.length?'<div class="panel"><h2>Also in '+E(z.emirate)+'</h2>'+same.map(function(x){return '<a style="display:block;padding:4px 0" href="'+(/^ar\b/i.test(document.documentElement.lang||'')?'/ar/':'/')+'zone/'+encodeURIComponent(x.id)+'.html">'+E(x.short)+' <span style="color:var(--muted);font-size:13px">'+E(FZ.priceShort(x)||'')+'</span></a>';}).join('')+'</div>':'')+
    '</aside></div></div>';
    var pageUrl='https://uaefz.ae'+(/^ar\b/i.test(document.documentElement.lang||'')?'/ar/':'/')+'zone/'+encodeURIComponent(z.id)+'.html';
    var typ=/offshore/i.test(z.kind)?'Place':'GovernmentOrganization';
    var addr={};
    addr['@type']='PostalAddress'; addr.addressRegion=z.emirate; addr.addressCountry='AE';
    if(z.location) addr.streetAddress=z.location;
    var ld={}; ld['@context']='https://schema.org'; ld['@type']=typ; ld.name=z.name; ld.url=pageUrl; ld.address=addr;
    if(z.short&&z.short!==z.name) ld.alternateName=z.short;
    if(z.website) ld.sameAs=z.website;
    if(z.focus) ld.description=z.focus;
    var crumbs={}; crumbs['@context']='https://schema.org'; crumbs['@type']='BreadcrumbList';
    crumbs.itemListElement=[
      {'@type':'ListItem',position:1,name:'Home',item:'https://uaefz.ae/'},
      {'@type':'ListItem',position:2,name:z.emirate,item:'https://uaefz.ae/index.html?emirate='+encodeURIComponent(z.emirate)+'#directory'},
      {'@type':'ListItem',position:3,name:z.short||z.name,item:pageUrl}
    ];
    function addLd(obj){ if(document.querySelector('script[data-static-ld]')) return; var sc=document.createElement('script'); sc.type='application/ld+json'; sc.textContent=JSON.stringify(obj); document.head.appendChild(sc); }
    addLd(ld); addLd(crumbs);
    FZ.bindCompare(root);
  });
});
})();
