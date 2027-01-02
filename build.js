/* Runs on Vercel at every deploy (vercel.json "buildCommand": "node build.js"). No packages.
   1. p/*.html      one copy of index.html per address, with its own title, description and share tags, and that view already open
   2. guides/…      pages from tools/guides.js (EN, /ko, /ja)
   3. sitemap.xml
   The outputs are not in git. To preview locally: node build.js */
const fs=require('fs'),path=require('path');
const S='https://www.nen-audio.com',src=fs.readFileSync('index.html','utf8'),G=require('./tools/guides.js');
const esc=s=>s.replace(/<[^>]*>/g,'').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim().replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
const say=k=>{const m=src.match(new RegExp('data-i18n="'+k.replace(/\./g,'\\.')+'"[^>]*>([\\s\\S]*?)</(?:span|p|b|h1|h2|li)>'));if(!m)throw new Error('no text for '+k);return m[1]};
const DEV=['set-monitor','strip-silence','strip-silence-pro','drum-slicer','elsewhere','elsewhen','video-float','name-tag','hub','deliver','set-monitor-lite'];
const names={};src.replace(/id="t-([a-z-]+)"[^>]*><b>([^<]+)<\/b>/g,(_,i,n)=>{names[i]=n.replace(/&amp;/g,'&')});
const home=src.match(/<meta name="description" content="([^"]*)">/)[1];
const pages=[['m4l','/m4l','v-plug','Max for Live devices · NEN AUDIO',say('n.h2w')+'. '+DEV.map(d=>names[d]).join(', ')+'.'],
 ['dry-run','/plug-ins/dry-run','v-vp','Dry Run · VST3 and AU plug-in · NEN AUDIO',say('vp.sub')],
 ['afterimage','/afterimage','v-util','AFTERIMAGE · NEN AUDIO',say('n.ai')],
 ['collect-sort','/collect-sort','v-cs','Collect & Sort · NEN AUDIO',say('cs.sub')],
 ['support','/support','v-support','Support · NEN AUDIO','Installing, updating and getting help with NEN AUDIO devices, plug-ins and apps.']];
DEV.forEach(d=>pages.push(['m4l-'+d,'/m4l/'+d,'v-plug',names[d]+' · Max for Live · NEN AUDIO',say('n.'+d),d]));
[['space-time','bd.st'],['cut-slice','bd.cs'],['complete','bd.nc']].forEach(([d,k])=>pages.push(['m4l-'+d,'/m4l/'+d,'v-plug',names[d]+' bundle · Max for Live · NEN AUDIO',say(k),d]));
fs.rmSync('p',{recursive:true,force:true});fs.mkdirSync('p');
const one=(s,re,to)=>{if(!re.test(s))throw new Error('not found: '+re);return s.replace(re,()=>to)};
for(const [f,url,view,title,desc,dev] of pages){let h=src;const t=esc(title),d=esc(desc);
 h=one(h,/<title>[^<]*<\/title>/,`<title>${t}</title>\n<link rel="canonical" href="${S+url}">`);
 h=one(h,/<meta name="description" content="[^"]*">/,`<meta name="description" content="${d}" data-home="${home}">`);
 h=one(h,/<meta property="og:title" content="[^"]*">/,`<meta property="og:title" content="${t}">\n<meta property="og:url" content="${S+url}">`);
 h=one(h,/<meta property="og:description" content="[^"]*">/,`<meta property="og:description" content="${d}">`);
 h=one(h,/<div class="view" id="v-home">/,'<div class="view" id="v-home" hidden>');
 h=one(h,new RegExp('(id="'+view+'"[^>]*?) hidden>'),(h.match(new RegExp('(id="'+view+'"[^>]*?) hidden>'))||[])[1]+'>');
 if(dev){h=h.replace(/class="view" id="v-plug"/,'class="view one" id="v-plug"');if(dev!=='set-monitor'){h=one(h,/(id="p-set-monitor" aria-labelledby="t-set-monitor")>/,'id="p-set-monitor" aria-labelledby="t-set-monitor" hidden>');h=one(h,new RegExp(`id="p-${dev}" aria-labelledby="t-${dev}" hidden>`),`id="p-${dev}" aria-labelledby="t-${dev}">`)}
  h=one(h,/<p class="dev-say" id="dev-say"><b><\/b><span><\/span>/,`<p class="dev-say" id="dev-say"><b>${esc(names[dev])}</b><span>${desc}</span>`)}
 fs.writeFileSync('p/'+f+'.html',h)}
/* guides */
const L={en:{p:'',buy:'Buy',all:'Guides',more:'More guides',see:'Details',ref:'Source',at:'At launch',price:'',desc:'Short guides for Ableton Live: latency, silence and breaths, drum loops, the video window and project folders.',lead:'How to do it in Live first, then the faster way.'},
 ko:{p:'/ko',buy:'구매',all:'가이드',more:'다른 가이드',see:'자세히 보기',ref:'출처',desc:'Ableton Live 가이드: 레이턴시, 무음과 숨소리, 드럼 루프, 비디오 창, 프로젝트 폴더.',lead:'Live에서 하는 방법 먼저, 그다음 더 빠른 방법이에요.'},
 ja:{p:'/ja',buy:'購入',all:'ガイド',more:'ほかのガイド',see:'詳しく見る',ref:'出典',desc:'Ableton Liveのガイド：レイテンシー、無音とブレス、ドラムループ、ビデオウィンドウ、プロジェクトフォルダ。',lead:'まずLiveでの方法、そのあとに早い方法を紹介します。'}};
const block=b=>b[0]==='h'?`<h2>${b[1]}</h2>`:b[0]==='p'?`<p>${b[1]}</p>`:b[0]==='ol'||b[0]==='ul'?`<${b[0]}>${b[1].map(x=>`<li>${x}</li>`).join('')}</${b[0]}>`:b[0]==='ab'?`<div class="ab" data-ab="${b[1]}"></div>`:`<figure${b[3]/b[4]>2.5?' class="wide"':''}><img src="${b[1]}" alt="${b[2].replace(/"/g,'&quot;')}" width="${b[3]}" height="${b[4]}" loading="lazy"></figure>`;
const shell=(l,rel,title,desc,main,ld)=>`<!doctype html>
<html lang="${l}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)} · NEN AUDIO</title><meta name="description" content="${esc(desc)}"><link rel="icon" href="/favicon.png">
<link rel="canonical" href="${S+L[l].p+rel}">${Object.keys(L).map(x=>`<link rel="alternate" hreflang="${x}" href="${S+L[x].p+rel}">`).join('')}<link rel="alternate" hreflang="x-default" href="${S+rel}">
<meta property="og:site_name" content="NEN AUDIO"><meta property="og:type" content="article"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${S+L[l].p+rel}"><meta property="og:image" content="${S}/img/og.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,400..900${l==='ko'?'&amp;family=Noto+Sans+KR:wght@400;600;800':l==='ja'?'&amp;family=Noto+Sans+JP:wght@400;600;800':''}&amp;display=swap">
<link rel="stylesheet" href="/guides.css?v=1"><script src="/promo.js?v=2"></script><script src="/listen.js?v=1" defer></script>
<script>window.va=window.va||function(){(window.vaq=window.vaq||[]).push(arguments)};</script><script defer src="/_vercel/insights/script.js"></script>${ld?`<script type="application/ld+json">${JSON.stringify(ld)}</script>`:''}</head>
<body><nav class="top" aria-label="Main"><a class="mark" href="/">NEN</a><div class="links"><a href="/m4l">M4L</a><a href="/plug-ins">Plug-ins</a><a href="/afterimage">AFTERIMAGE</a><a href="/collect-sort">Collect &amp; Sort</a><a href="${L[l].p}/guides" aria-current="true">${L[l].all}</a></div><div class="lang">${Object.keys(L).map(x=>`<a href="${L[x].p+rel}" lang="${x}"${x===l?' aria-current="page"':''}>${x.toUpperCase()}</a>`).join('')}</div></nav>
${main}
<footer><span>© 2027 NEN AUDIO</span><a href="/">nen-audio.com</a><a href="https://nodnxd.gumroad.com" target="_blank" rel="noopener">Gumroad</a><a href="https://www.instagram.com/nenaudio" target="_blank" rel="noopener">@nenaudio</a><a href="mailto:contact@nen-audio.com">contact@nen-audio.com</a></footer>
<script>(function(){var P=window.NEN_PROMO;if(P)[].forEach.call(document.querySelectorAll('[data-pid]'),function(e){var s=P.price(e.textContent,e.getAttribute('data-pid'));if(s)e.innerHTML='<s>'+e.textContent+'</s> '+s.now});
[].forEach.call(document.querySelectorAll('.lang a'),function(a){a.addEventListener('click',function(){try{localStorage.setItem('nen-lang',a.lang);localStorage.setItem('nen-lang-set','1')}catch(e){}})})})()</script></body></html>
`;
const put=(f,t)=>{fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,t)};
['guides','ko','ja'].forEach(d=>fs.rmSync(d,{recursive:true,force:true}));
const urls=[];
for(const l of Object.keys(L)){const w=L[l],list=x=>`<ul class="list">${G.filter(g=>g.slug!==x).map(g=>`<li><a href="${w.p}/guides/${g.slug}"><span class="k">${g[l].k}</span><b>${g[l].t}</b></a></li>`).join('')}</ul>`;
 put(`.${w.p}/guides/index.html`,shell(l,'/guides',w.all,w.desc,`<main><p class="eyebrow">NEN AUDIO</p><h1>${w.all}</h1><p class="lead">${w.lead}</p>${list('')}</main>`));
 for(const g of G){const c=g[l],rel='/guides/'+g.slug;
  put(`.${w.p}/guides/${g.slug}/index.html`,shell(l,rel,c.t,c.d,`<main><p class="eyebrow"><a href="${w.p}/guides">${w.all}</a> · ${c.k}</p><h1>${c.t}</h1><p class="lead">${c.lead}</p>
<article>${c.b.map(block).join('\n')}
<div class="buy"><div><b>${g.name.replace('&','&amp;')}</b><a href="${g.dev}">${w.see} →</a></div><a class="go" href="${g.buy}" target="_blank" rel="noopener">${l==='en'?`${w.buy} ${g.name.replace('&','&amp;')}`:`${g.name.replace('&','&amp;')} ${w.buy}`} <span class="num"${g.pid?` data-pid="${g.pid}"`:''}>${g.price}</span></a></div>
${g.ref?`<p class="ref">${w.ref}: <a href="${g.ref[0]}" target="_blank" rel="noopener">${g.ref[1]}</a></p>`:''}</article>
<h2 class="mh">${w.more}</h2>${list(g.slug)}</main>`,{'@context':'https://schema.org','@type':'TechArticle',headline:c.t,description:c.d,inLanguage:l,url:S+w.p+rel,publisher:{'@type':'Organization',name:'NEN AUDIO',url:S}}))}}
const rels=['/guides'].concat(G.map(g=>'/guides/'+g.slug));
fs.writeFileSync('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n'+['/'].concat(pages.map(p=>p[1])).map(u=>`  <url><loc>${S+u}</loc></url>`).join('\n')+'\n'+rels.map(r=>Object.keys(L).map(l=>`  <url><loc>${S+L[l].p+r}</loc>${Object.keys(L).map(x=>`<xhtml:link rel="alternate" hreflang="${x}" href="${S+L[x].p+r}"/>`).join('')}</url>`).join('\n')).join('\n')+'\n</urlset>\n');
console.log(pages.length+' pages, '+rels.length*3+' guide pages');
