const header = `
<div class="utility"><div class="wrap utility-in">
  <a class="open-access-link" href="about.html" aria-label="Open Access information"><svg class="open-access-logo" viewBox="0 0 300 92" role="img" aria-label="Open Access" xmlns="http://www.w3.org/2000/svg">
<g fill="#f58220">
<text x="2" y="62" font-family="Arial,Helvetica,sans-serif" font-size="43" font-weight="800" letter-spacing="1">OPEN</text>
<text x="190" y="62" font-family="Arial,Helvetica,sans-serif" font-size="43" font-weight="800" letter-spacing="1">ACCESS</text>
<path d="M108 39V25a22 22 0 0 1 44 0v8" fill="none" stroke="#f58220" stroke-width="9" stroke-linecap="round"/>
<path d="M111 38h39a10 10 0 0 1 10 10v28a10 10 0 0 1-10 10h-39a10 10 0 0 1-10-10V48a10 10 0 0 1 10-10zm19 17a8 8 0 1 0 0 16 8 8 0 0 0 0-16z"/>
</g></svg></a>
  <div class="language-switch" role="group" aria-label="Select language">
    <button type="button" class="language-choice" data-lang="es" aria-pressed="false">Español</button>
    <span class="language-divider">|</span>
    <button type="button" class="language-choice active" data-lang="en" aria-pressed="true">English</button>
  </div>
  <button class="search-btn" aria-label="Search" id="searchToggle">⌕</button>
</div></div>
<header class="official-head"><div class="wrap official-head-in"><a class="official-brand" href="index.html"><img src="https://journal.paho.org/themes/paho/images/logo-en.png" alt="Pan American Journal of Public Health"></a><button class="toggle" id="menuToggle">☰ Menu</button></div></header>
<div id="siteSearch" class="site-search"><div class="wrap"><input id="globalSearchInput" type="search" placeholder="Search articles, authors or DOI"><button id="globalSearchButton">Search</button></div></div>
<nav><div class="wrap nav"><a href="index.html" data-i18n="home">Home</a><a href="about.html" data-i18n="about">About</a><a href="editorial-board.html" data-i18n="editorial">Editorial Board</a><a href="current-issue.html" data-i18n="current">Current Issue</a><a href="archives.html" data-i18n="issues">Issues</a><a href="authors.html" data-i18n="authors">Authors</a><a href="reviewers.html" data-i18n="reviewers">Reviewers</a><a href="ethics.html" data-i18n="ethics">Publication Ethics</a><a href="contact.html" data-i18n="contact">Contact</a></div></nav>`;
const footer = `<footer class="paho-footer"><div class="wrap footer-grid"><div class="footer-resources"><h3>Resources</h3><a href="archives.html">Journal Archives</a><a href="authors.html">Information for Authors</a><a href="reviewers.html">Information for Reviewers</a><a href="ethics.html">Publication Ethics</a><a href="about.html">About the Journal</a><a href="contact.html">Contact</a></div><div class="footer-policy"><h3>Policies</h3><a href="ethics.html">Editorial policies</a><a href="ethics.html">Peer review process</a><a href="ethics.html">Open access policy</a><a href="ethics.html">Privacy policy</a><a href="contact.html">Permissions</a><a href="contact.html">Contact</a></div><div class="footer-brand"><div class="paho-wordmark">PAHO</div><p>Pan American Health Organization<br>Regional Office for the Americas</p><div class="footer-social" aria-label="Social media">𝕏　f　◎　▶　in　◉</div></div></div><div class="wrap footer-bottom"><p>Pan American Journal of Public Health (PAJPH)</p><p>Regional scientific publication · © ${new Date().getFullYear()} Journal website</p></div></footer>`;

function setHeaderLanguage(lang){
  const es = lang === 'es';
  const labels = es
    ? {home:'Inicio',about:'Acerca de',editorial:'Consejo editorial',current:'Número actual',issues:'Números',authors:'Autores',reviewers:'Revisores',ethics:'Ética de publicación',contact:'Contacto',search:'Buscar artículos, autores o DOI',searchBtn:'Buscar',menu:'☰ Menú'}
    : {home:'Home',about:'About',editorial:'Editorial Board',current:'Current Issue',issues:'Issues',authors:'Authors',reviewers:'Reviewers',ethics:'Publication Ethics',contact:'Contact',search:'Search articles, authors or DOI',searchBtn:'Search',menu:'☰ Menu'};
  document.querySelectorAll('[data-i18n]').forEach(el=>{const key=el.getAttribute('data-i18n');if(labels[key])el.textContent=labels[key]});
  const input=document.getElementById('globalSearchInput');if(input)input.placeholder=labels.search;
  const searchBtn=document.getElementById('globalSearchButton');if(searchBtn)searchBtn.textContent=labels.searchBtn;
  const menuBtn=document.getElementById('menuToggle');if(menuBtn)menuBtn.textContent=labels.menu;
  document.querySelectorAll('.language-choice').forEach(btn=>{const active=btn.dataset.lang===lang;btn.classList.toggle('active',active);btn.setAttribute('aria-pressed',String(active))});
  document.documentElement.lang=lang;
  try{localStorage.setItem('pajph-language',lang)}catch(e){}
}

async function articles(){try{const r=await fetch('data/articles.json');if(!r.ok)throw new Error('HTTP '+r.status);return await r.json()}catch(e){console.error('Article data could not be loaded',e);return []}}
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function published(a){return !String(a.status||'').toUpperCase().includes('DEMO')&&!String(a.id||'').startsWith('demo-')&&a.title}
function card(a){return `<article class="card"><small>${esc(a.year||'')}${a.volume?' · Vol. '+esc(a.volume):''}${a.issue?' · No. '+esc(a.issue):''}</small><h3><a href="article.html?id=${encodeURIComponent(a.id)}">${esc(a.title)}</a></h3><p class="authors">${esc(a.authors)}</p><p>${esc(a.abstract||'')}</p><p class="muted">${a.pages?'Pages: '+esc(a.pages):''}${a.doi?' · DOI: '+esc(a.doi):''}</p><a class="download" href="article.html?id=${encodeURIComponent(a.id)}">Article details →</a>${a.pdf?' · <a class="download" href="'+esc(a.pdf)+'" target="_blank" rel="noopener">Full text PDF</a>':''}${a.source_url?' · <a class="download" href="'+esc(a.source_url)+'" target="_blank" rel="noopener">Official journal page</a>':''}</article>`}
document.addEventListener('DOMContentLoaded',async()=>{
 const h=document.getElementById('header');if(h)h.innerHTML=header;
 const savedLanguage=(()=>{try{return localStorage.getItem('pajph-language')}catch(e){return null}})()||'en';setHeaderLanguage(savedLanguage);
 document.querySelectorAll('.language-choice').forEach(btn=>btn.addEventListener('click',()=>setHeaderLanguage(btn.dataset.lang)));
 const f=document.getElementById('footer');if(f)f.innerHTML=footer;
 document.getElementById('searchToggle')?.addEventListener('click',()=>document.getElementById('siteSearch')?.classList.toggle('visible'));
 document.getElementById('menuToggle')?.addEventListener('click',()=>document.querySelector('nav')?.classList.toggle('open'));
 document.getElementById('globalSearchButton')?.addEventListener('click',()=>{const q=document.getElementById('globalSearchInput')?.value||'';location.href='archives.html?q='+encodeURIComponent(q)});
 const all=await articles();const records=all.filter(published);
 const home=document.getElementById('articles');if(home)home.innerHTML=records.slice(0,4).map(card).join('')||'<p>No article records are currently available.</p>';
 const archive=document.getElementById('archive');
 if(archive){const search=document.getElementById('articleSearch'),year=document.getElementById('yearFilter');const params=new URLSearchParams(location.search);if(search)search.value=params.get('q')||'';const years=[...new Set(records.map(a=>String(a.year||'')).filter(Boolean))].sort().reverse();if(year)year.innerHTML='<option value="">All years</option>'+years.map(y=>'<option value="'+esc(y)+'">'+esc(y)+'</option>').join('');const render=()=>{const q=(search?.value||'').toLowerCase().trim(),y=year?.value||'';const found=records.filter(a=>(!y||String(a.year)===y)&&(!q||[a.title,a.authors,a.abstract,a.doi].join(' ').toLowerCase().includes(q)));archive.innerHTML=found.map(card).join('')||'<p>No published articles match this selection.</p>'};search?.addEventListener('input',render);year?.addEventListener('change',render);render()}
 const current=document.getElementById('current');if(current)current.innerHTML=records.filter(a=>a.current_issue===true||a.status==='CURRENT').map(card).join('')||records.slice(0,4).map(card).join('')||'<p>No article records are currently available.</p>';
 const detail=document.getElementById('articleDetail');if(detail){
 const id=new URLSearchParams(location.search).get('id');const a=records.find(x=>String(x.id)===id);
 if(!a){detail.innerHTML='<div class="breadcrumbs"><a href="index.html">Home</a> / <a href="archives.html">Issues</a> / Article</div><h1>Article not found</h1><p>The requested article is not available in the journal archive.</p><a class="btn" href="archives.html">Browse the archive</a>';return}
 document.title=a.title+' | Pan American Journal of Public Health';
 const meta=[a.article_type,a.year?' '+a.year:'',a.volume?' · Volume '+a.volume:'',a.issue?' · Issue '+a.issue:'',a.pages?' · Pages '+a.pages:''].filter(Boolean).join('');
 const keywords=Array.isArray(a.keywords)?a.keywords.join('; '):(a.keywords||'');
 const authorMarkup=Array.isArray(a.author_details)?a.author_details.map(x=>'<div class="author-block"><strong>'+esc(x.name)+'</strong><div>'+esc(x.role||'')+'</div><p>'+esc(x.affiliation||'')+'</p></div>').join(''):'<div class="author-block"><strong>'+esc(a.authors||'')+'</strong></div>';
 detail.innerHTML='<div class="breadcrumbs"><a href="index.html">Home</a> / <a href="archives.html">Issues</a> / Article</div><div class="article-layout"><article class="article-main"><div class="article-kicker">'+esc(meta)+'</div><h1>'+esc(a.title)+'</h1><div class="article-authors-list">'+authorMarkup+'</div><div class="article-publication-meta">'+(a.language?'Language: '+esc(a.language)+' · ':'')+(a.year?'Year: '+esc(a.year):'')+'</div><div class="article-actions">'+(a.pdf?'<a class="btn" href="'+esc(a.pdf)+'" target="_blank" rel="noopener">Open / Download PDF</a>':'')+(a.source_url?'<a class="btn ghost" href="'+esc(a.source_url)+'" target="_blank" rel="noopener">Official article page</a>':'')+'</div><section class="article-section"><h2>Abstract</h2><p>'+esc(a.abstract||'Abstract not available.')+'</p></section>'+(keywords?'<section class="article-section"><h2>Keywords</h2><p>'+esc(keywords)+'</p></section>':'')+'<section class="article-section"><h2>Article information</h2><dl class="article-dl">'+(a.article_type?'<dt>Article type</dt><dd>'+esc(a.article_type)+'</dd>':'')+(a.year?'<dt>Publication year</dt><dd>'+esc(a.year)+'</dd>':'')+(a.volume?'<dt>Volume</dt><dd>'+esc(a.volume)+'</dd>':'')+(a.issue?'<dt>Issue</dt><dd>'+esc(a.issue)+'</dd>':'')+(a.pages?'<dt>Pages</dt><dd>'+esc(a.pages)+'</dd>':'')+(a.doi?'<dt>DOI</dt><dd>'+esc(a.doi)+' (not verified)</dd>':'')+'</dl></section><p class="article-back"><a href="archives.html">← Back to journal issues</a></p></article><aside class="article-side"><h2>Article tools</h2>'+(a.doi?'<div class="side-link">DOI: '+esc(a.doi)+' (not verified)</div>':'')+(a.pdf?'<div class="side-link"><a href="'+esc(a.pdf)+'" target="_blank" rel="noopener">Open / Download full text (PDF) ↓</a></div>':'')+(a.source_url?'<div class="side-link"><a href="'+esc(a.source_url)+'" target="_blank" rel="noopener">View official record</a></div>':'')+'<div class="side-note"><strong>Suggested citation</strong><p>'+esc(a.authors)+'. '+esc(a.title)+'. Pan American Journal of Public Health. '+esc(a.year||'')+(a.doi?' doi:'+esc(a.doi):'')+'</p></div></aside></div>';
 }
});