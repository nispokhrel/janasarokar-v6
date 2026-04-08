const https = require('https');
const http = require('http');
const { getStore } = require("@netlify/blobs");

// ═══ JANASAROKAR SMART SCRAPER v2.0 — Nepal's Best Political News Engine ═══
// Runs every 30 minutes via Netlify cron. v2: 16 sources, image extraction,
// date intelligence, 48-promise matching, breaking detection, retry logic,
// per-source health tracking, age-weighted scoring, Nepali + English feeds.

const NEWS_SOURCES = [
  // Tier 1 — English flagships
  {name:'Kathmandu Post',rss:'https://kathmandupost.com/rss',tier:1,lang:'en'},
  {name:'Himalayan Times',rss:'https://thehimalayantimes.com/feed/',tier:1,lang:'en'},
  {name:'myRepublica',rss:'https://myrepublica.nagariknetwork.com/feed/',tier:1,lang:'en'},
  {name:'Online Khabar EN',rss:'https://english.onlinekhabar.com/feed',tier:1,lang:'en'},
  {name:'Setopati EN',rss:'https://en.setopati.com/feed/',tier:1,lang:'en'},
  // Tier 2 — Secondary English
  {name:'Nepali Times',rss:'https://www.nepalitimes.com/feed/',tier:2,lang:'en'},
  {name:'Rising Nepal',rss:'https://risingnepaldaily.com/feed/',tier:2,lang:'en'},
  {name:'Ratopati EN',rss:'https://english.ratopati.com/feed/',tier:2,lang:'en'},
  {name:'Annapurna Post',rss:'https://annapurnapost.com/feed/',tier:2,lang:'en'},
  // Tier 3 — Nepali language (stories often break in Nepali first)
  {name:'Online Khabar',rss:'https://www.onlinekhabar.com/feed',tier:1,lang:'np'},
  {name:'Setopati',rss:'https://www.setopati.com/feed/',tier:1,lang:'np'},
  {name:'Ratopati',rss:'https://ratopati.com/feed/',tier:2,lang:'np'},
  {name:'Naya Patrika',rss:'https://www.nayapatrikadaily.com/feed/',tier:2,lang:'np'},
  {name:'Nagarik News',rss:'https://nagariknews.nagariknetwork.com/feed/',tier:2,lang:'np'},
  {name:'Kantipur',rss:'https://ekantipur.com/feed/',tier:1,lang:'np'},
  {name:'Gorkhapatra',rss:'https://gorkhapatraonline.com/feed/',tier:2,lang:'np'},
];

// ── Political Relevance Keywords (EN + NP, all parties equal) ──
const POLITICAL_KW = {
  institutions:{w:15,rx:/\b(parliament|sansad|house of representatives|pratinidhi sabha|rastriya sabha|government|sarkar|cabinet|mantri parishad|ministry|mantralaya|supreme court|sarbochcha adalat|constitutional court|election commission|nirvachan aayog|rastra bank|nepal army|police|prahari|province|pradesh|local government|sthaniya sarkar|municipality|nagarpalika|gaun palika|national assembly|senate)\b/gi},
  actors:{w:12,rx:/\b(prime minister|pradhan mantri|minister|mantri|speaker|sabhamukh|president|rashtrapati|chief justice|pradhan nyayadhish|governor|mayor|deputy mayor|whip|opposition|birodhi|ruling party|sattapaksha|sworn|oath|sapath|mp|mps|member of parliament|sansad sadasya|lawmaker|legislator|seats|majority|supermajority)\b/gi},
  parties:{w:10,rx:/\b(rsp|rastriya swatantra|swatantra party|nepali congress|kangress|uml|emale|communist|ncp|maoist|ssp|samajwadi|rpp|rastriya prajatantra|janata samajwadi|party|dal|coalition|gathbandhan|janamorcha)\b/gi},
  figures:{w:10,rx:/\b(balen|balendra|lamichhane|rabi lamichhane|swarnim|wagle|dahal|prachanda|pushpa kamal|oli|kp oli|deuba|sher bahadur|thapa|surya thapa|karki|tosima|sovita|sobita|prakash pathak|sudan gurung|nisha mehta|biraj bhakta|suhang nembang|mahabir pun|khadak raj|ganesh parajuli|agni sapkota|bidya bhandari|ram sahaya)\b/gi},
  policy:{w:8,rx:/\b(budget|fiscal|tax|kar|gdp|economic|arthik|trade|fdi|investment|lagani|subsidy|inflation|mehangai|unemployment|berojgari|corruption|bhrashtachar|anti-corruption|reform|sudhar|bill|bidheyak|legislation|kanun|law|ain|amendment|sansodhan|ordinance|adhyadesh|policy|niti|regulation|manifesto|promise|bachan|diplomacy|bilateral|treaty|sandhi|border|sima|foreign policy)\b/gi},
  civic:{w:8,rx:/\b(constitution|sambidhan|constitutional|fundamental right|maulik adhikar|citizenship|nagarikta|federalism|sanghiyata|accountability|jawafdehi|transparency|audit|lekha parikshan|procurement|right to information|suchana ko hak|representation|women representation|mahila|quota|inclusive|samaveshi|e-governance)\b/gi},
  nepal:{w:6,rx:/\b(nepal|nepali|kathmandu|terai|madhesh|himal|pahad|lumbini|gandaki|koshi|karnali|bagmati|sudurpashchim|sheetal niwas|singha durbar|baluwatar|pokhara|biratnagar|bharatpur|dhangadhi|janakpur|butwal|hetauda|nepalgunj|birgunj)\b/gi},
  development:{w:5,rx:/\b(infrastructure|road|sadak|highway|airport|railway|hydropower|jalbidhyut|electricity|bijuli|irrigation|sinchai|drinking water|school|vidyalaya|hospital|aspatal|internet|digital|broadband|smart city|melamchi)\b/gi},
};
const NOISE=/\b(cricket|ipl|t20|bollywood|hollywood|movie|film|cinema|celebrity|gossip|horoscope|zodiac|entertainment|manoranjan|sports score|premier league|recipe|cooking|fashion|lifestyle|tiktok|instagram|youtube|dating|showbiz|glamour|trending video|viral)\b/gi;

// ── All 48 RSP Promise Keywords ──
const PROMISE_KW=[
  {id:1,cat:'governance',kw:['anti-corruption','corruption','prosecutorial','CIAA','akhtiyar','bhrashtachar']},
  {id:2,cat:'governance',kw:['e-governance','digital governance','digital audit','online services','digital nepal']},
  {id:3,cat:'governance',kw:['federalism','provincial','devolution','local government','decentralization','sanghiyata']},
  {id:4,cat:'governance',kw:['judicial reform','judiciary','court reform','justice','judicial appointment']},
  {id:5,cat:'governance',kw:['police reform','community policing','law enforcement','security reform']},
  {id:6,cat:'economy',kw:['gdp growth','economic growth','8 percent','FDI','foreign investment']},
  {id:7,cat:'economy',kw:['special economic zone','SEZ','industrial','manufacturing','industrial park']},
  {id:8,cat:'economy',kw:['remittance','migrant workers','foreign employment','baideshik rojgari']},
  {id:9,cat:'economy',kw:['tax reform','revenue','customs','VAT','taxation','kar sudhar']},
  {id:10,cat:'economy',kw:['employment','job creation','500000 jobs','unemployment','youth employment','rojgari']},
  {id:11,cat:'education',kw:['education reform','school reform','curriculum','teacher training','STEM','scholarship']},
  {id:12,cat:'health',kw:['health insurance','universal health','healthcare','hospital','medical','swasthya bima']},
  {id:13,cat:'infrastructure',kw:['railway','rail','train','transport','mechi-mahakali','highway','national pride']},
  {id:14,cat:'infrastructure',kw:['hydropower','electricity','energy','power','megawatt','load shedding','jalbidhyut']},
  {id:15,cat:'environment',kw:['climate','environment','pollution','carbon','green','renewable','vataavaran']},
  {id:16,cat:'digital',kw:['digital economy','fintech','digital payment','mobile banking','digital rupee']},
  {id:17,cat:'digital',kw:['broadband','internet','fiber optic','connectivity','digital divide','5G']},
  {id:18,cat:'digital',kw:['artificial intelligence','tech hub','innovation','startup','technology park']},
  {id:19,cat:'agriculture',kw:['agriculture','farming','krishi','food security','khadya','irrigation']},
  {id:20,cat:'agriculture',kw:['cooperative','sahakari','rural development','gramin bikas']},
  {id:21,cat:'tourism',kw:['tourism','paryatan','visit nepal','trekking','national park','heritage']},
  {id:22,cat:'tourism',kw:['airport','aviation','international flights','pokhara airport','nijgadh']},
  {id:23,cat:'social',kw:['women empowerment','gender','mahila sashaktikaran','gender violence']},
  {id:24,cat:'social',kw:['dalit rights','caste discrimination','untouchability','social inclusion','janajati']},
  {id:25,cat:'social',kw:['social security','pension','allowance','old age','disability','jyeshtha nagarik']},
  {id:26,cat:'social',kw:['housing','affordable housing','aawas','homeless','sukumbasi']},
  {id:27,cat:'social',kw:['drinking water','khanepani','melamchi','water supply','sanitation']},
  {id:28,cat:'social',kw:['child rights','child labor','bal adhikar','child marriage']},
  {id:29,cat:'governance',kw:['public procurement','kharid','tender','transparency','e-procurement']},
  {id:30,cat:'governance',kw:['citizenship','nagarikta','nationality','birth certificate']},
  {id:31,cat:'governance',kw:['media freedom','press','journalist','freedom of expression']},
  {id:32,cat:'governance',kw:['right to information','suchana','transparency portal','open data']},
  {id:33,cat:'governance',kw:['public service','nijamati','civil service','lok sewa','bureaucracy reform']},
  {id:34,cat:'foreign_policy',kw:['india nepal','china nepal','bilateral','foreign aid','bikas sahayogi']},
  {id:35,cat:'foreign_policy',kw:['border','sima','encroachment','kalapani','lipulekh','limpiyadhura']},
  {id:36,cat:'foreign_policy',kw:['MCC','millennium','compact','BRI','belt and road']},
  {id:37,cat:'constitutional',kw:['constitutional commission','aayog','human rights','dalit commission']},
  {id:38,cat:'constitutional',kw:['federal budget','inter-governmental','fiscal transfer','rajaswa']},
  {id:39,cat:'constitutional',kw:['local election','sthaniya nirvachan','ward','municipal election']},
  {id:40,cat:'constitutional',kw:['proportional representation','samaanupatik','PR list','party list']},
  {id:41,cat:'security',kw:['transitional justice','conflict victim','disappeared','dwandwa pidit']},
  {id:42,cat:'security',kw:['drug trafficking','narcotics','laaguu aushadhi','smuggling']},
  {id:43,cat:'security',kw:['cyber security','cybercrime','online fraud','digital security']},
  {id:44,cat:'security',kw:['disaster','earthquake','flood','badhi','landslide','pahiro','relief']},
  {id:45,cat:'youth',kw:['youth council','yuva parishad','youth policy','young leaders']},
  {id:46,cat:'youth',kw:['sports development','khel','national games','stadium','olympic']},
  {id:47,cat:'economy',kw:['cooperative banking','micro finance','laghu bitta','financial inclusion']},
  {id:48,cat:'governance',kw:['performance contract','karyasampadan','accountability','public audit']},
];

// ── HTTP Fetch with retry + redirect following ──
function fetchURL(url,timeout=15000,retries=2){
  return new Promise((resolve,reject)=>{
    function attempt(n){
      const proto=url.startsWith('https')?https:http;
      const req=proto.get(url,{timeout,headers:{
        'User-Agent':'Janasarokar/2.0 (Nepal Civic Platform; +https://janasarokar.com)',
        'Accept':'application/rss+xml,application/xml,text/xml,application/atom+xml,*/*',
        'Accept-Language':'en,ne;q=0.9','Accept-Encoding':'identity',
      }},(res)=>{
        if([301,302,307,308].includes(res.statusCode)&&res.headers.location){
          let loc=res.headers.location;
          if(loc.startsWith('/')){const u=new URL(url);loc=u.origin+loc}
          fetchURL(loc,timeout,0).then(resolve).catch(reject);return;
        }
        if(res.statusCode!==200){if(n>0){setTimeout(()=>attempt(n-1),1000*(3-n));return}reject(new Error(`HTTP ${res.statusCode}`));return}
        let body='';res.on('data',c=>body+=c);res.on('end',()=>resolve(body));
      });
      req.on('timeout',()=>{req.destroy();if(n>0){setTimeout(()=>attempt(n-1),1000);return}reject(new Error('Timeout'))});
      req.on('error',(e)=>{if(n>0){setTimeout(()=>attempt(n-1),1000);return}reject(e)});
    }
    attempt(retries);
  });
}

// ── RSS/Atom Parser with image extraction ──
function parseRSS(xml){
  const items=[];
  const rssItems=[...xml.matchAll(/<item[^>]*>([\s\S]*?)<\/item>/gi)];
  for(const m of rssItems){
    const raw=m[1];
    const extract=(tag)=>{
      const cd=new RegExp(`<${tag}[^>]*><!\\[CDATA\\[([\\s\\S]*?)\\]\\]></${tag}>`,'i');
      const pl=new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`,'i');
      return(raw.match(cd)||raw.match(pl)||[])[1]?.trim()||'';
    };
    const title=extract('title').replace(/<[^>]+>/g,'');
    if(title.length<10)continue;
    let image='';
    const mc=raw.match(/media:content[^>]*url="([^"]+)"/i);if(mc)image=mc[1];
    if(!image){const enc=raw.match(/enclosure[^>]*url="([^"]+)"[^>]*type="image/i);if(enc)image=enc[1]}
    if(!image){const desc=extract('description')||extract('content:encoded')||'';const im=desc.match(/<img[^>]*src="([^"]+)"/i);if(im)image=im[1]}
    if(!image){const th=raw.match(/media:thumbnail[^>]*url="([^"]+)"/i);if(th)image=th[1]}
    items.push({title:title.substring(0,300),link:extract('link')||extract('guid'),
      description:extract('description').replace(/<[^>]+>/g,'').substring(0,500),
      pubDate:extract('pubDate')||extract('dc:date')||extract('published'),
      author:extract('author')||extract('dc:creator'),image:image?image.substring(0,500):''});
  }
  if(items.length===0){
    const ae=[...xml.matchAll(/<entry[^>]*>([\s\S]*?)<\/entry>/gi)];
    for(const m of ae){
      const raw=m[1];const extract=(tag)=>{const rx=new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`,'i');return(raw.match(rx)||[])[1]?.trim()||''};
      const title=extract('title').replace(/<[^>]+>/g,'');const link=(raw.match(/href="([^"]+)"/)||[])[1]||'';
      if(title.length<10)continue;
      let image='';const mc=raw.match(/media:content[^>]*url="([^"]+)"/i);if(mc)image=mc[1];
      items.push({title:title.substring(0,300),link,description:extract('summary').replace(/<[^>]+>/g,'').substring(0,500),
        pubDate:extract('published')||extract('updated'),image:image?image.substring(0,500):''});
    }
  }
  return items;
}

// ── Date Intelligence ──
function parseDate(s){if(!s)return null;try{const d=new Date(s);if(!isNaN(d.getTime()))return d}catch(e){}return null}
function isStale(s,maxHrs=72){const d=parseDate(s);if(!d)return false;return(Date.now()-d.getTime())>maxHrs*3600000}
function ageHours(s){const d=parseDate(s);if(!d)return 24;return Math.max(0,(Date.now()-d.getTime())/3600000)}

// ── Scoring ──
function scorePolitical(title,snippet){
  const text=((title||'')+' '+(snippet||'')).toLowerCase();
  const noiseHits=(text.match(NOISE)||[]).length;
  if(noiseHits>=2)return{score:0,promises:[],categories:{}};
  let score=0;const categories={};
  for(const[cat,c]of Object.entries(POLITICAL_KW)){
    const hits=new Set((text.match(c.rx)||[]).map(h=>h.toLowerCase().trim()));
    if(hits.size>0){score+=hits.size*c.w;categories[cat]=hits.size}
    c.rx.lastIndex=0;
  }
  score=Math.min(score,100);
  const promises=[];
  for(const p of PROMISE_KW){
    const overlap=p.kw.filter(kw=>text.includes(kw.toLowerCase())).length;
    if(overlap>=2)promises.push({id:p.id,cat:p.cat,confidence:overlap>=3?'high':'medium',
      matchedKeywords:p.kw.filter(kw=>text.includes(kw.toLowerCase())).slice(0,4)});
  }
  if(promises.length>0)score=Math.min(score+15,100);
  return{score,promises,categories};
}

function categorize(title){
  const l=(title||'').toLowerCase();
  if(/rsp|swatantra|balen|lamichhane|balendra/.test(l))return'rsp';
  if(/parliament|sansad|speaker|session|pratinidhi/.test(l))return'parliament';
  if(/budget|economy|gdp|tax|arthik|remittance/.test(l))return'economy';
  if(/constitution|sambidhan|court|amendment|adalat/.test(l))return'constitution';
  if(/election|vote|ecn|nirvachan/.test(l))return'election';
  if(/province|pradesh|municipality|nagarpalika/.test(l))return'province';
  return'policy';
}

// ── Deduplication ──
function normalize(t){return(t||'').toLowerCase().replace(/[^a-z0-9\u0900-\u097f\s]/g,'').split(/\s+/).filter(w=>w.length>2).slice(0,8).join(' ')}
function similarity(a,b){const wa=new Set(a.split(' ')),wb=new Set(b.split(' '));let c=0;wa.forEach(w=>{if(wb.has(w))c++});return c/Math.max(wa.size,wb.size,1)}

function dedup(articles){
  const groups=[];
  articles.forEach(a=>{
    const norm=normalize(a.title);
    const ex=groups.find(g=>similarity(g._norm,norm)>0.45);
    if(ex){
      ex.sources=[...new Set([...ex.sources,a.pub])];
      if((a.snip||'').length>(ex.snip||'').length)ex.snip=a.snip;
      if(a.url&&!a.url.includes('google.com')&&(!ex.url||ex.url.includes('google.com')))ex.url=a.url;
      if(a.image&&!ex.image)ex.image=a.image;
      if(a.promises&&a.promises.length>0){
        if(!ex.promises)ex.promises=[];
        a.promises.forEach(p=>{if(!ex.promises.some(ep=>ep.id===p.id))ex.promises.push(p)});
      }
      if((a.score||0)>(ex.score||0))ex.score=a.score;
    }else{
      groups.push({...a,sources:[a.pub||'Unknown',...(a.sources||[])].filter((v,i,s)=>s.indexOf(v)===i),_norm:norm});
    }
  });
  return groups.map(g=>{
    const srcCount=g.sources.length;
    const hasTier1=g.sources.some(s=>NEWS_SOURCES.find(n=>n.name===s&&n.tier===1));
    let conf='low';
    if(srcCount>=3||(srcCount>=2&&hasTier1))conf='high';
    else if(srcCount>=2||(hasTier1&&(g.snip||'').length>80))conf='medium';
    const age=ageHours(g.time);
    const isBreaking=srcCount>=3&&age<4;
    const agePenalty=Math.max(0,age-2)*0.5;
    const confBonus=conf==='high'?30:conf==='medium'?15:0;
    const finalScore=(g.score||0)+confBonus+(isBreaking?25:0)-agePenalty;
    return{title:g.title,snip:g.snip,pub:g.pub,url:g.url,time:g.time,cat:g.cat,
      sources:g.sources,promises:g.promises||[],score:g.score,conf,verified:srcCount>=2,
      srcCount,image:g.image||'',isBreaking,lang:g.lang||'en',categories:g.categories||{},_fs:finalScore};
  }).sort((a,b)=>{
    if(a.isBreaking&&!b.isBreaking)return-1;if(!a.isBreaking&&b.isBreaking)return 1;
    return(b._fs||0)-(a._fs||0);
  }).map(a=>{delete a._fs;delete a._norm;return a}).slice(0,80);
}

// ═══ MAIN HANDLER ═══
exports.handler=async(event)=>{
  console.log('🔄 Janasarokar Smart Scraper v2 starting...');
  const startTime=Date.now();
  const sourceHealth={};

  const results=await Promise.allSettled(NEWS_SOURCES.map(async(src)=>{
    const t0=Date.now();
    try{
      const xml=await fetchURL(src.rss,15000,2);
      const items=parseRSS(xml);
      sourceHealth[src.name]={status:'ok',items:items.length,ms:Date.now()-t0,tier:src.tier,lang:src.lang};
      return{src,items};
    }catch(e){
      sourceHealth[src.name]={status:'error',error:e.message,ms:Date.now()-t0,tier:src.tier,lang:src.lang};
      console.log(`❌ ${src.name}: ${e.message} (${Date.now()-t0}ms)`);
      return{src,items:[]};
    }
  }));

  const allItems=[];let sourceCount=0,totalRaw=0,staleRej=0,noiseRej=0;
  results.forEach(r=>{
    if(r.status!=='fulfilled'||!r.value.items.length)return;
    const{src,items}=r.value;sourceCount++;totalRaw+=items.length;
    items.forEach(item=>{
      if(isStale(item.pubDate,72)){staleRej++;return}
      const{score,promises,categories}=scorePolitical(item.title,item.description);
      if(score<20){noiseRej++;return}
      const pd=parseDate(item.pubDate);
      allItems.push({title:item.title,snip:item.description.substring(0,300),pub:src.name,
        url:(item.link||'').replace(/[<>"']/g,''),
        time:pd?pd.toLocaleDateString('en-US',{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}):'Recent',
        cat:categorize(item.title),sources:[src.name],promises,score,categories,
        image:item.image||'',lang:src.lang,fetchedAt:new Date().toISOString()});
    });
  });

  const news=dedup(allItems);
  const breakingCount=news.filter(a=>a.isBreaking).length;
  const stats={version:'2.0',total:news.length,
    high:news.filter(a=>a.conf==='high').length,medium:news.filter(a=>a.conf==='medium').length,
    low:news.filter(a=>a.conf==='low').length,breaking:breakingCount,
    sources:sourceCount,totalSources:NEWS_SOURCES.length,totalRawItems:totalRaw,
    staleRejected:staleRej,noiseRejected:noiseRej,
    promiseLinked:news.filter(a=>a.promises&&a.promises.length>0).length,
    withImages:news.filter(a=>a.image).length,
    nepaliLang:news.filter(a=>a.lang==='np').length,
    fetchedAt:new Date().toISOString(),durationMs:Date.now()-startTime,sourceHealth};

  console.log(`✅ v2: ${stats.total} articles from ${stats.sources}/${stats.totalSources} sources (${stats.high}H/${stats.medium}M/${stats.low}L) | 🔥${breakingCount} breaking | 🖼️${stats.withImages} imgs | 🇳🇵${stats.nepaliLang} NP | 🔗${stats.promiseLinked} promises | ⏱️${stats.durationMs}ms | 🗑️${staleRej}stale+${noiseRej}noise/${totalRaw}raw`);

  try{
    const store=getStore("janasarokar-news");
    await store.setJSON("latest-news",{news,stats});
    const today=new Date().toISOString().split('T')[0];
    await store.setJSON(`archive-${today}`,{news:news.slice(0,40),stats});
    await store.setJSON("source-health",{sourceHealth,checkedAt:new Date().toISOString()});
    if(news.length>=3){
      const catCounts={};news.forEach(a=>{catCounts[a.cat]=(catCounts[a.cat]||0)+1});
      const top=news.filter(a=>a.conf!=='low').slice(0,8);
      await store.setJSON("daily-digest",{date:today,title:`Nepal Political Digest — ${today}`,
        topStories:top.map(a=>({title:a.title,pub:a.pub,cat:a.cat,sources:a.sources,image:a.image,isBreaking:a.isBreaking,promises:a.promises})),
        categories:catCounts,totalArticles:news.length,totalSources:sourceCount,
        promiseLinked:stats.promiseLinked,breakingCount,generatedAt:new Date().toISOString()});
    }
    console.log('💾 Saved to Netlify Blobs');
  }catch(e){console.log('⚠️ Blobs save:',e.message)}

  return{statusCode:200,body:JSON.stringify(stats)};
};
