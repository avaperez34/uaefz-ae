/* Infinitle assistant v1 - runs entirely in the browser on this site's own JSON data.
   No external requests, no API keys, no cookies, no tracking. */
(function(){
'use strict';
if(window.__infinitle) return; window.__infinitle = true;
var esc = function(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];}); };
var STOP = new RegExp('^(?:'+('a an the and or of to in on at near with for from by me my our we i you your it its is are was were be do does did can could would should will '+
 'show find list give get tell want wanna need looking look search any some all which what where who how many much more most less than also please there here have has had '+
 'that this these those one ones kids kid child children son daughter family best top good great nice cheap cheapest affordable budget under below over above '+
 'around about between max maximum min minimum least up upto per year yearly month annual aed usd sar qar bhd omr kwd dollar dollars dirham dirhams '+
 'million thousand rated rating ratings fee fees tuition price prices priced cost costs curriculum curricula language languages teach teaches teaching taught '+
 'school schools project projects development developments community communities property properties real estate new gulf gcc middle east area areas city cities '+
 'country countries type types status handover delivery delivered lowest highest sorted option options recommend suggestions suggest something anything everything stuff things thing').split(' ').join('|')+')$');

/* ---- shared parsing helpers ---- */
var MULT = {k:1e3,thousand:1e3,m:1e6,mn:1e6,million:1e6,b:1e9,billion:1e9};
var CURW = {aed:'AED',dh:'AED',dhs:'AED',dirham:'AED',dirhams:'AED',usd:'USD','us$':'USD','$':'USD',dollar:'USD',dollars:'USD',sar:'SAR',riyal:'SAR',riyals:'SAR',qar:'QAR',bhd:'BHD',bd:'BHD',omr:'OMR',kwd:'KWD'};
/* finds money amounts, e.g. "under AED 60,000", "$1.5m", "below 40k", "between 20k and 40k". Returns {min,max,cur,rest} */
function parseMoney(q){
  var re=/(?:(aed|usd|sar|qar|bhd|omr|kwd|us\$|\$|dhs?)\s*)?(\d{1,3}(?:,\d{3})+|\d+(?:\.\d+)?)\s*(k|m|mn|million|thousand|billion|b)?\b\s*(aed|usd|dollars?|dirhams?|sar|riyals?|qar|bhd|bd|omr|kwd|dhs?)?/g;
  var m, found=[], rest=q;
  while((m=re.exec(q))){
    var raw=m[2].replace(/,/g,''), val=parseFloat(raw), suf=m[3]&&m[3].toLowerCase(), cur=(m[1]||m[4]||'').toLowerCase();
    if(suf) val*=MULT[suf];
    var isYear = !suf && !cur && /^20[0-4]\d$/.test(raw);
    if(isYear || (!suf && !cur && val<1000) ) continue;
    var before=q.slice(Math.max(0,m.index-24),m.index);
    var dir = /(under|below|less than|up to|upto|max(?:imum)?|at most|within|cheaper than|no more than|<)\s*(?:aed|usd|us\$|\$|sar|qar|\s)*$/.test(before) ? 'max'
            : /(over|above|more than|at least|min(?:imum)?|from|starting|>)\s*(?:aed|usd|us\$|\$|sar|qar|\s)*$/.test(before) ? 'min' : '';
    found.push({val:val,cur:CURW[cur]||'',dir:dir,text:m[0],idx:m.index});
  }
  if(!found.length) return {rest:q};
  var out={cur:'',rest:q};
  found.forEach(function(f){ if(f.cur && !out.cur) out.cur=f.cur; });
  if(found.length>=2 && /between|from .* to|\bto\b|-/.test(q)){
    var a=found[0].val,b=found[1].val; out.min=Math.min(a,b); out.max=Math.max(a,b);
  } else {
    var f=found[0]; if(f.dir==='min') out.min=f.val; else out.max=f.val;
  }
  found.slice(0,2).forEach(function(f){ out.rest=out.rest.replace(f.text,' '); });
  out.rest=out.rest.replace(/\b(under|below|less than|up to|upto|max(?:imum)?|at most|within|cheaper than|no more than|over|above|more than|at least|min(?:imum)?|starting|between)\b/g,' ');
  return out;
}
function take(q, re){ var m=q.match(re); return m ? {hit:m, rest:q.replace(re,' ')} : null; }
function tokens(rest){ return rest.split(/[^a-z0-9\u0600-\u06ff'\-]+/).filter(function(t){ return t && t.length>1 && !STOP.test(t) && !/^(in|and|of|or)$/.test(t); }); }
function stem(t){ return t.replace(/'s$/,'').replace(/ies$/,'y').replace(/s$/,''); }
function wordRe(w){ var b=stem(w).replace(/[.*+?^${}()|[\]\\]/g,'\\$&'); return new RegExp('(?:^|[^a-z0-9])'+b+'(?:s|es|ies|y)?(?![a-z0-9])'); }
function fmtN(n){ return Math.round(n).toLocaleString('en-US'); }

/* ---- UI ---- */
var CSS = [
'.inf-btn{position:fixed;right:18px;bottom:18px;z-index:70;display:flex;align-items:center;gap:8px;height:54px;padding:0 18px 0 8px;border:0;border-radius:999px;background:#fff;color:#1C1633;font:600 14px/1 var(--sans,system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif);cursor:pointer;box-shadow:0 6px 24px rgba(28,22,51,.28),0 0 0 2px rgba(255,255,255,.9);transition:transform .15s,bottom .25s}',
'.inf-btn:hover{transform:translateY(-2px)}.inf-btn:focus-visible,.inf-panel button:focus-visible,.inf-panel input:focus-visible,.inf-panel a:focus-visible{outline:3px solid #E5447F;outline-offset:2px}',
'.inf-btn img{width:46px;height:auto;display:block}',
'.inf-spin{display:inline-grid;place-items:center;perspective:180px;flex:none;line-height:0}',
'.inf-spin img{transform-origin:50% 50%;animation:inf-face-spin 5.5s ease-in-out infinite;backface-visibility:visible;will-change:transform}',
'@keyframes inf-face-spin{0%,72%{transform:rotateY(0deg)}94%{transform:rotateY(360deg)}100%{transform:rotateY(360deg)}}',
'@keyframes inf-face-spin-once{from{transform:rotateY(0deg)}to{transform:rotateY(360deg)}}',
'.inf-btn:hover .inf-spin img,.inf-logo:hover .inf-spin img,.network:hover .inf-spin img,.inf-spin:hover img{animation:inf-face-spin-once 1.2s ease-in-out}',
'.inf-panel{position:fixed;right:18px;bottom:84px;z-index:71;width:392px;max-width:calc(100vw - 20px);height:min(600px,calc(100vh - 110px));display:none;flex-direction:column;background:var(--ivory,#faf8f3);color:var(--ink,#0E1726);border:1px solid rgba(28,22,51,.14);border-radius:18px;box-shadow:0 24px 60px rgba(14,23,38,.35);overflow:hidden;font:400 14px/1.45 var(--sans,system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif)}',
'.inf-panel.open{display:flex}',
'.inf-head{display:flex;align-items:center;gap:10px;padding:10px 12px;background:var(--ink,#0E1726);color:#fff}',
'.inf-head .inf-logo{flex:none;width:52px;height:38px;border-radius:12px;background:#fff;display:grid;place-items:center}.inf-head .inf-logo img{width:42px;display:block}',
'.inf-head b{display:block;font-size:15px;line-height:1.2}.inf-head small{display:block;font-size:11.5px;opacity:.75;line-height:1.25}',
'.inf-head .inf-x{margin-left:auto;background:none;border:0;color:#fff;font-size:26px;line-height:1;cursor:pointer;padding:4px 8px;border-radius:8px}.inf-head .inf-x:hover{background:rgba(255,255,255,.14)}',
'.inf-log{flex:1;overflow:auto;padding:12px;display:flex;flex-direction:column;gap:10px;-webkit-overflow-scrolling:touch}',
'.inf-m{max-width:92%;padding:9px 12px;border-radius:14px;word-wrap:break-word;overflow-wrap:anywhere}',
'.inf-m.bot{align-self:flex-start;background:#fff;border:1px solid var(--line,#e7e2d8);border-top-left-radius:4px}',
'.inf-m.me{align-self:flex-end;background:var(--ink,#0E1726);color:#fff;border-top-right-radius:4px}',
'.inf-m p{margin:0 0 6px}.inf-m p:last-child{margin-bottom:0}',
'.inf-int{display:flex;flex-wrap:wrap;gap:4px;margin:2px 0 8px}.inf-int span{font-size:11.5px;background:#f1ece0;border:1px solid var(--line,#e7e2d8);border-radius:999px;padding:1px 8px;color:#4a4a55}',
'.inf-res{display:block;margin:6px 0 0;padding:8px 10px;border:1px solid var(--line,#e7e2d8);border-radius:10px;background:var(--ivory,#faf8f3);text-decoration:none;color:inherit}',
'.inf-res:hover{border-color:var(--gold,#b08d4c);box-shadow:0 2px 8px rgba(14,23,38,.08)}.inf-res b{display:block;font-size:14px;color:var(--ink,#0E1726)}.inf-res span{display:block;font-size:12.5px;color:#5a6270;margin-top:1px}',
'.inf-all{display:inline-block;margin-top:8px;font-weight:600;color:var(--ink,#0E1726);text-decoration:underline;text-underline-offset:2px}',
'.inf-note{font-size:12.5px;color:#5a6270}',
'.inf-ex{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}.inf-ex button{font:inherit;font-size:12.5px;text-align:left;background:#fff;color:var(--ink,#0E1726);border:1px solid var(--gold,#b08d4c);border-radius:999px;padding:5px 11px;cursor:pointer}.inf-ex button:hover{background:var(--ink,#0E1726);color:#fff}',
'.inf-form{display:flex;gap:8px;padding:10px 12px;border-top:1px solid var(--line,#e7e2d8);background:#fff}',
'.inf-form input{flex:1;min-width:0;font:inherit;font-size:16px;border:1px solid var(--line,#d9d3c4);border-radius:999px;padding:9px 14px;color:var(--ink,#0E1726);background:#fff}',
'.inf-form button{flex:none;font:inherit;font-weight:700;border:0;border-radius:999px;padding:0 16px;background:linear-gradient(135deg,#6A3DF0,#E5447F 60%,#FF8A3D);color:#fff;cursor:pointer}',
'.inf-foot{padding:5px 12px 8px;text-align:center;font-size:11.5px;color:#7a808c;background:#fff}',
'@media (max-width:640px){.inf-btn{right:12px;bottom:12px;width:56px;height:56px;padding:0;justify-content:center}.inf-btn img{width:42px}.inf-btn .inf-lbl{display:none}',
'.inf-panel{left:8px;right:8px;width:auto;max-width:none;bottom:8px;height:min(78vh,calc(100vh - 24px));height:min(78dvh,calc(100dvh - 24px))}.inf-btn.inf-hide{display:none}}',
'@media (prefers-reduced-motion:reduce){.inf-btn{transition:none}.inf-spin img,.inf-btn:hover .inf-spin img,.inf-logo:hover .inf-spin img,.network:hover .inf-spin img,.inf-spin:hover img{animation:none!important}}'
].join('\n');

function boot(SITE){
  var st=document.createElement('style'); st.textContent=CSS; document.head.appendChild(st);
  var btn=document.createElement('button'); btn.type='button'; btn.className='inf-btn'; btn.setAttribute('aria-label','Ask Infinitle, the assistant'); btn.setAttribute('aria-expanded','false'); btn.setAttribute('aria-controls','inf-panel');
  btn.innerHTML='<span class="inf-spin"><img src="assets/img/infinitle-logo.svg" alt="" width="46" height="32"></span><span class="inf-lbl">Ask Infinitle</span>';
  var pan=document.createElement('div'); pan.className='inf-panel'; pan.id='inf-panel'; pan.setAttribute('role','dialog'); pan.setAttribute('aria-label','Infinitle assistant');
  pan.innerHTML='<div class="inf-head"><div class="inf-logo"><span class="inf-spin"><img src="assets/img/infinitle-logo.svg" alt="" width="42" height="29"></span></div><div><b>Infinitle</b><small>'+esc(SITE.tagline)+'</small></div><button type="button" class="inf-x" aria-label="Close assistant">&times;</button></div>'+
   '<div class="inf-log" role="log" aria-live="polite"></div>'+
   '<form class="inf-form" autocomplete="off"><input type="text" name="q" placeholder="'+esc(SITE.placeholder)+'" aria-label="Ask Infinitle a question" maxlength="200"><button type="submit">Ask</button></form>'+
   '<div class="inf-foot">Powered by Infinitle</div>';
  document.body.appendChild(pan); document.body.appendChild(btn);
  document.querySelectorAll('.network img, .site-footer img[src*="infinitle-logo"]').forEach(function(img){
    if(img.closest('.inf-spin')) return;
    var w=document.createElement('span'); w.className='inf-spin';
    img.parentNode.insertBefore(w,img); w.appendChild(img);
  });
  var log=pan.querySelector('.inf-log'), form=pan.querySelector('form'), inp=form.q, data=null, loading=null, started=false;
  function add(cls,html){ var d=document.createElement('div'); d.className='inf-m '+cls; d.innerHTML=html; log.appendChild(d); log.scrollTop=log.scrollHeight; return d; }
  function load(){ if(data) return Promise.resolve(data); if(!loading) loading=fetch(SITE.dataUrl).then(function(r){ if(!r.ok) throw new Error('HTTP '+r.status); return r.json(); }).then(function(j){ data=SITE.prepare(j); return data; }); return loading; }
  function start(){
    if(started) return; started=true;
    var ex=SITE.examples.map(function(e){ return '<button type="button">'+esc(e)+'</button>'; }).join('');
    add('bot','<p>'+esc(SITE.intro)+'</p><p class="inf-note">Try one of these:</p><div class="inf-ex">'+ex+'</div>');
    load().catch(function(){});
  }
  function open(){ pan.classList.add('open'); btn.setAttribute('aria-expanded','true'); btn.classList.add('inf-hide'); start(); setTimeout(function(){ inp.focus({preventScroll:true}); },30); }
  function close(){ pan.classList.remove('open'); btn.setAttribute('aria-expanded','false'); btn.classList.remove('inf-hide'); btn.focus({preventScroll:true}); }
  btn.addEventListener('click',open);
  pan.querySelector('.inf-x').addEventListener('click',close);
  document.addEventListener('keydown',function(e){ if(e.key==='Escape' && pan.classList.contains('open')) close(); });
  log.addEventListener('click',function(e){ var b=e.target.closest('.inf-ex button'); if(b) ask(b.textContent); });
  form.addEventListener('submit',function(e){ e.preventDefault(); var q=inp.value.trim(); if(q){ inp.value=''; ask(q); } });
  function ask(q){
    add('me',esc(q));
    var wait=add('bot','<span class="inf-note">Searching the directory…</span>');
    load().then(function(d){
      var r; try{ r=SITE.answer(q,d); }catch(err){ r={html:'<p>Sorry, something went wrong while searching. Please try the filters on the directory page.</p>'}; if(window.console) console.warn('Infinitle',err); }
      wait.innerHTML=r.html; log.scrollTop=log.scrollHeight;
    }).catch(function(){ wait.innerHTML='<p>I could not load the directory data just now. Please try again in a moment.</p>'; });
  }
  /* lift the button above this site's fixed compare bar on small screens */
  var bar=document.querySelector('.compare-bar,.tray');
  if(bar && window.MutationObserver){ var sync=function(){ var up=bar.classList.contains('show') && window.matchMedia('(max-width:640px)').matches; btn.style.bottom= up ? (bar.offsetHeight+28)+'px' : ''; }; new MutationObserver(sync).observe(bar,{attributes:true,attributeFilter:['class']}); window.addEventListener('resize',sync); sync(); }
}
window.__infinitleBoot = boot;
/* ---- UAEFZ.ae adapter: answers only from data/zones.json (zones + guide snippets) ---- */
(function(){
var EM=[['Abu Dhabi',/\babu ?dhabi\b|\bauh\b/],['Dubai',/\bdubai\b|\bdxb\b/],['Sharjah',/\bsharjah\b|\bshj\b/],['Ras Al Khaimah',/\bras al ?khaimah\b|\brak\b/],['Ajman',/\bajman\b/],['Umm Al Quwain',/\bumm al ?quwain\b|\buaq\b/],['Fujairah',/\bfujairah\b/]];
var SEC=[['Crypto & Web3',/\bcrypto\w*\b|\bweb ?3\b|\bblockchain\b|\bvirtual assets?\b|\bbitcoin\b|\btokens?\b|\bnft\b|\bdao\b/],['Media & creative',/\bmedia\b|\bcreative\b|\bcontent\b|\binfluencer\w*\b|\bfilm\b|\bmusic\b|\bpublish\w*\b|\bbroadcast\w*\b|\bgaming\b|\besports?\b|\bmarketing\b|\badvertis\w*\b/],
 ['Technology & AI',/\btech\w*\b|\bsoftware\b|\bit\b|\bai\b|\bsaas\b|\bapps?\b|\bstartups?\b|\bdigital\b|\bcoding\b|\bdeveloper\w*\b/],['Finance & wealth',/\bfinan\w*\b|\bfunds?\b|\bfamily offices?\b|\bwealth\b|\bbank\w*\b|\binvestment\b|\bfintech\b|\basset management\b|\bholding\w*\b|\bspv\b/],
 ['Industrial & manufacturing',/\bindustr\w*\b|\bmanufactur\w*\b|\bfactor(y|ies)\b|\bproduction\b|\bassembl\w*\b|\bfabricat\w*\b/],['Trading & logistics',/\btrad(e|ing|er)\b|\bimport\w*\b|\bexport\w*\b|\blogistic\w*\b|\bdistribut\w*\b|\bwholesale\b|\bre-?export\b|\bshipping\b|\bfreight\b/],
 ['E-commerce',/\be-?commerce\b|\bonline (shop|store|business|selling)\b|\bdropship\w*\b|\bamazon\b|\bshopify\b/],['Healthcare & science',/\bhealth\w*\b|\bclinic\w*\b|\bmedical\b|\bhospital\w*\b|\bpharma\w*\b|\bscience\b|\blife sciences?\b|\blab\b/],
 ['Education & training',/\beducation\w*\b|\btraining\b|\buniversit(y|ies)\b|\bschools?\b|\bacadem\w*\b|\bcoaching\b/],['Design & fashion',/\bdesign\w*\b|\bfashion\b|\bluxury\b|\barchitect\w*\b/],
 ['Maritime',/\bmaritime\b|\bships?\b|\bvessels?\b|\bmarine\b/],['Energy & sustainability',/\benergy\b|\bclean ?tech\b|\bsolar\b|\brenewable\w*\b|\bsustainab\w*\b|\boil\b|\bgas\b/],['Aviation',/\baviation\b|\baircraft\b|\bairlines?\b/],['Commodities & gold',/\bcommodit\w*\b|\bgold\b|\bdiamonds?\b|\bjewel\w*\b|\bcoffee\b|\btea\b|\bmetals?\b/]];
var OFF=[['Warehouse',/\bwarehouses?\b|\bstorage\b/],['Land',/\bland\b|\bplots?\b/],['Office',/\b(physical|real|private|dedicated) office\b|\boffice space\b/],['Flexi-desk',/\bflexi\w*\b|\bco-?working\b|\bvirtual office\b|\bno office\b|\bwithout (an )?office\b|\bdesk\b/]];
var NUMW={one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,a:1,an:1,single:1};
function norm(s){ return ' '+String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[\u2019']/g,"'").replace(/[?!;:()"\u201c\u201d]/g,' ').replace(/,(?!\d{3})/g,' ').replace(/\s+/g,' ')+' '; }
function prepare(j){
  j.zones.forEach(function(z){ z._names=[z.short,z.name].concat(z.alias||[]).map(function(n){ return norm(n).trim(); }); });
  j.kb.forEach(function(k){ k._re=new RegExp(k.k,'i'); });
  return j;
}
function zoneLine(z){ var bits=[z.emirate]; bits.push(z.price&&z.price.aed!=null?(z.price.aed===0?'fees waived':'from AED '+fmtN(z.price.aed)):'price on request');
  if(z.visas&&z.visas.max!=null) bits.push(z.visas.max===0?'no visas':'up to '+z.visas.max+' visas'); return bits.join(' \u00b7 '); }
function res(z){ return '<a class="inf-res" href="'+(/^ar\b/i.test(document.documentElement.lang||'')?'/ar/':'/')+'zone/'+encodeURIComponent(z.id)+'.html"><b>'+esc(z.short===z.name?z.name:z.short+' \u2013 '+z.name)+'</b><span>'+esc(zoneLine(z))+'</span></a>'; }
function intHtml(c){ return c.length? '<div class="inf-int">'+c.map(function(x){return '<span>'+esc(x)+'</span>';}).join('')+'</div>' : ''; }
function kbHtml(k,short){ return '<p><b>'+esc(k.t)+(/[?.!]$/.test(k.t)?'':'.')+'</b> '+esc(k.a)+'</p><a class="inf-all" href="'+esc(k.u)+'">'+(short?'Read more':'Read the full guide')+' &rarr;</a>'; }
function zoneDetail(z,q){
  var h='<p><b>'+esc(z.short===z.name?z.name:z.short+' ('+z.name+')')+'</b>, '+esc(z.emirate)+'. '+esc((z.focus.match(/^.*?\.(?=\s|$)/)||[z.focus])[0])+'</p>';
  var want={cost:/\b(cost|price|fees?|cheap|how much|package|aed|budget|expensive)\b/.test(q),visa:/\bvisas?\b|\bresiden\w*\b/.test(q),cap:/\bcapital\b|\bshare\b/.test(q),lic:/\blicen[cs]\w*\b|\blegal\b|\bfze\b|\bfzco\b|\bllc\b|\bentity\b|\bactivit\w*\b/.test(q)};
  var any=want.cost||want.visa||want.cap||want.lic;
  if(!any||want.cost) h+='<p>\ud83d\udcb0 '+(z.price?esc(z.price.text):'Starting cost: not stated by our sources (ask the zone for a quote).')+'</p>';
  if(!any||want.visa) h+='<p>\ud83d\udec2 '+(z.visas?esc(z.visas.text):'Visas: not stated by our sources.')+'</p>';
  if(want.cap||(!any&&z.capital)) h+='<p>\ud83c\udfe6 '+(z.capital?esc(z.capital.text):'Minimum capital: not stated by our sources.')+'</p>';
  if(want.lic) h+='<p>Licences: '+esc(z.licences.length?z.licences.join(', '):'not stated by our sources')+'. Legal forms: '+esc(z.legal.length?z.legal.join(', '):'not stated by our sources')+'.</p>';
  return h+res(z);
}
function answer(raw,D){
  var q=norm(raw);
  if(q.trim().length<2) return {html:'<p>Ask me about a free zone, a budget, visas, licences or setup steps.</p>'+exHtml()};
  /* 1. named zones */
  var named=D.zones.filter(function(z){ return z._names.some(function(n){ return n.length>=3 && new RegExp('(^|[^a-z0-9])'+n.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'($|[^a-z0-9])').test(q); }); });
  if(named.length>1) named=named.filter(function(z){ return !named.some(function(o){ return o!==z && o.short.length>z.short.length && o.short.toLowerCase().indexOf(z.short.toLowerCase())>=0; }); });
  /* 2. guide topics */
  var kbs=D.kb.map(function(k){ var m=q.match(k._re); return m?{k:k,s:m[0].length+(k.w||0)}:null; }).filter(Boolean).sort(function(a,b){return b.s-a.s;});
  if(named.length===1) return {html:zoneDetail(named[0],q)+(kbs.length&&/\btax|vat\b/.test(q)?'<p class="inf-note" style="margin-top:8px">'+esc(kbs[0].k.t)+': <a href="'+esc(kbs[0].k.u)+'">see the guide</a>.</p>':'')};
  if(named.length>1){ var ids=named.slice(0,4).map(function(z){return z.id;});
    return {html:'<p>Here are the '+named.length+' free zones you mentioned, from our sourced data:</p>'+named.slice(0,4).map(function(z){ return res(z)+'<p class="inf-note" style="margin:4px 2px 8px">'+esc(z.price?z.price.text:'Starting cost: not stated by our sources.')+'</p>'; }).join('')+'<a class="inf-all" href="compare.html" data-ids="'+esc(ids.join(','))+'" onclick="try{localStorage.setItem(\'fz-compare\',JSON.stringify(this.getAttribute(\'data-ids\').split(\',\')))}catch(e){}">Compare them side by side &rarr;</a>'}; }
  /* 3. structured filters */
  var f={em:[],sec:[],off:[],free:false,common:false,main:false,port:false,air:false,cheap:false,max:null,visas:0}, chips=[];
  EM.forEach(function(e){ if(e[1].test(q)) f.em.push(e[0]); });
  SEC.forEach(function(s){ if(s[1].test(q)) f.sec.push(s[0]); });
  OFF.forEach(function(o){ if(o[1].test(q)) f.off.push(o[0]); });
  if(/\bfreelanc\w*\b|\bsole trader\b|\bindividual licen/.test(q)) f.free=true;
  if(/\bcommon[- ]law\b|\benglish law\b|\bcourts?\b/.test(q)) f.common=true;
  if(/\bmainland\b|\bdual licen\w*\b|\bsell (in|to|on) the uae\b/.test(q) && !/\bvs\b|\bversus\b|\bor mainland\b|\bdifference\b/.test(q)) f.main=true;
  if(/\bsea ?ports?\b|\bports?\b/.test(q)) f.port=true;
  if(/\bairports?\b/.test(q)) f.air=true;
  if(/\bcheap\w*\b|\blow[- ]cost\b|\baffordable\b|\bbudget\b|\blowest\b|\bleast expensive\b/.test(q)) f.cheap=true;
  var mny=parseMoney(q); if(mny.max) f.max=mny.max*(mny.cur==='USD'?3.6725:1);
  var vm=q.match(/\b(\d{1,2}|one|two|three|four|five|six|seven|eight|nine|ten|a|an|single)\s+(residence |employee |investor |work )?visas?\b/); if(vm) f.visas=parseInt(vm[1],10)||NUMW[vm[1]]||0;
  if(/\bno visas?\b|\bwithout (a )?visas?\b|\b0 visas?\b/.test(q)) f.visas=0;
  var structured=f.em.length||f.sec.length||f.off.length||f.free||f.common||f.main||f.port||f.air||f.max||f.visas;
  if(!structured && kbs.length){ var h=kbHtml(kbs[0].k); if(kbs[1]&&kbs[1].k.u!==kbs[0].k.u) h+='<p class="inf-note" style="margin-top:8px">Related: <a href="'+esc(kbs[1].k.u)+'">'+esc(kbs[1].k.t)+'</a></p>'; return {html:h}; }
  if(!structured && !f.cheap && !/\bfree ?zones?\b|\bzones?\b|\bset ?up\b|\bcompany\b|\bbusiness\b/.test(q)) return {html:'<p>I couldn\u2019t find anything about &ldquo;'+esc(raw)+'&rdquo; in our sourced guide. I can answer about UAE free zones, their costs, visas, licences, corporate tax and setup steps.</p>'+exHtml()};
  var pool=D.zones.filter(function(z){
    if(f.em.length && f.em.indexOf(z.emirate)<0) return false;
    if(f.sec.length && !f.sec.some(function(s){ return z.sectors.indexOf(s)>=0; })) return false;
    if(f.off.length && !f.off.every(function(o){ return o==='Flexi-desk' ? (z.offices.indexOf('Flexi-desk')>=0||z.offices.indexOf('Co-working')>=0) : z.offices.indexOf(o)>=0; })) return false;
    if(f.free && z.licences.indexOf('Freelancer / individual')<0) return false;
    if(f.common && !z.flags.commonlaw) return false; if(f.main && !z.flags.mainland) return false; if(f.port && !z.flags.port) return false; if(f.air && !z.flags.airport) return false;
    if(f.max && !(z.price&&z.price.aed!=null&&z.price.aed<=f.max)) return false;
    if(f.visas && !(z.visas&&z.visas.max!=null&&z.visas.max>=f.visas)) return false;
    return true; });
  if(f.em.length) chips.push('Emirate: '+f.em.join(', ')); if(f.sec.length) chips.push('Sector: '+f.sec.join(', ')); if(f.off.length) chips.push('Space: '+f.off.join(', '));
  if(f.free) chips.push('Freelancer licence'); if(f.common) chips.push('Common-law courts'); if(f.main) chips.push('Mainland access route'); if(f.port) chips.push('Next to a seaport'); if(f.air) chips.push('At an airport');
  if(f.max) chips.push('Starting price \u2264 AED '+fmtN(f.max)); if(f.visas) chips.push('At least '+f.visas+' visa'+(f.visas>1?'s':'')); if(f.cheap) chips.push('Sorted by lowest published price');
  if(!pool.length){ return {html:intHtml(chips)+'<p>No free zone in our data confirms all of that from its published information. Some zones don\u2019t publish prices or visa quotas, so try fewer conditions or the finder.</p><a class="inf-all" href="finder.html">Open the free zone finder &rarr;</a>'}; }
  var priced=function(z){ return z.price&&z.price.aed!=null?z.price.aed:1e12; };
  pool=pool.slice().sort(function(a,b){ return (f.cheap||f.max)? priced(a)-priced(b) : ((a.price&&a.price.aed!=null?0:1)-(b.price&&b.price.aed!=null?0:1) || a.order-b.order); });
  var n=pool.length, html=intHtml(chips)+'<p>I found <b>'+n+'</b> free zone'+(n>1?'s':'')+' in our guide'+(n>5?'. Here are the first 5:':':')+'</p>'+pool.slice(0,5).map(res).join('');
  var p=new URLSearchParams(); if(f.em.length) p.set('emirate',f.em.join(',')); if(f.sec.length) p.set('sector',f.sec.join(',')); if(f.off.length) p.set('office',f.off.join(','));
  var sp=[]; if(f.free) sp.push('freelance'); if(f.common) sp.push('commonlaw'); if(f.main) sp.push('mainland'); if(f.port) sp.push('port'); if(f.air) sp.push('airport'); if(sp.length) p.set('special',sp.join(','));
  if(f.visas) p.set('visas',f.visas); if(f.cheap||f.max) p.set('sort','price');
  html+='<a class="inf-all" href="index.html?'+esc(p.toString())+'#directory">See '+(n>5?'all '+n:'them')+' in the directory &rarr;</a>';
  var notes=['Prices are each zone\u2019s lowest published option and change often.']; if(f.max||f.visas) notes.push('Zones that don\u2019t publish a price or visa quota are left out.');
  if(kbs.length) notes.push('Guide: <a href="'+esc(kbs[0].k.u)+'">'+esc(kbs[0].k.t)+'</a>.');
  html+='<p class="inf-note" style="margin-top:8px">'+notes.join(' ')+'</p>';
  return {html:html};
}
function exHtml(){ return '<div class="inf-ex">'+SITE.examples.map(function(e){return '<button type="button">'+esc(e)+'</button>';}).join('')+'</div>'; }
var SITE={
  tagline:'Middle East answer engine \u00b7 UAE free zones',
  placeholder:'Ask about free zones, costs, visas\u2026',
  intro:'Hi, I\u2019m Infinitle, the Middle East\u2019s answer engine and part of the Infinitle network. Ask me about UAE free zones, costs, visas or setup steps and I\u2019ll answer from our sourced guide.',
  examples:['Cheapest free zones with 1 visa','Crypto free zones in Dubai','How does the 0% free zone tax work?','DMCC cost and visas'],
  dataUrl:'data/zones.json', prepare:prepare, answer:answer
};
function go(){ window.__infinitleBoot(SITE); }
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',go); else go();
})();

})();
