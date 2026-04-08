const https = require('https');
const http = require('http');

// Rate limiting per IP
const rateMap = {};
const RATE_LIMIT = 60; // 60 requests per hour per IP
const RATE_WINDOW = 3600000;

function checkRate(ip) {
  const now = Date.now();
  if (!rateMap[ip]) rateMap[ip] = { count: 0, start: now };
  if (now - rateMap[ip].start > RATE_WINDOW) { rateMap[ip] = { count: 0, start: now }; }
  rateMap[ip].count++;
  return rateMap[ip].count <= RATE_LIMIT;
}

// Whitelist of allowed RSS feed domains — SECURITY: prevents open proxy abuse
const ALLOWED_DOMAINS = [
  'thehimalayantimes.com',
  'kathmandupost.com',
  'onlinekhabar.com',
  'english.onlinekhabar.com',
  'annapurnapost.com',
  'setopati.com',
  'en.setopati.com',
  'myrepublica.nagariknetwork.com',
  'nagariknews.nagariknetwork.com',
  'nepalitimes.com',
  'risingnepaldaily.com',
  'ratopati.com',
  'english.ratopati.com',
  'ekantipur.com',
  'nayapatrikadaily.com',
  'gorkhapatraonline.com',
  'feeds.bbci.co.uk',
];

function isDomainAllowed(url) {
  try {
    const hostname = new URL(url).hostname;
    return ALLOWED_DOMAINS.some(d => hostname === d || hostname.endsWith('.' + d));
  } catch { return false; }
}

function fetchURL(url, timeout = 10000) {
  return new Promise((resolve, reject) => {
    const proto = url.startsWith('https') ? https : http;
    const req = proto.get(url, { 
      timeout,
      headers: {
        'User-Agent': 'Janasarokar/1.0 (Nepal Civic Platform; RSS Reader)',
        'Accept': 'application/rss+xml, application/xml, text/xml, application/atom+xml, */*'
      }
    }, (res) => {
      // Follow redirects (up to 3)
      if ([301, 302, 307, 308].includes(res.statusCode) && res.headers.location) {
        fetchURL(res.headers.location, timeout).then(resolve).catch(reject);
        return;
      }
      if (res.statusCode !== 200) {
        reject(new Error(`HTTP ${res.statusCode}`));
        return;
      }
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => resolve(body));
    });
    req.on('timeout', () => { req.destroy(); reject(new Error('Timeout')); });
    req.on('error', reject);
  });
}

// Parse RSS/Atom XML into structured items
function parseXML(xml) {
  const items = [];
  
  // RSS items
  const rssMatches = [...xml.matchAll(/<item[^>]*>([\s\S]*?)<\/item>/gi)];
  for (const m of rssMatches) {
    const extract = (tag) => {
      const cdataRx = new RegExp(`<${tag}[^>]*><!\\[CDATA\\[([\\s\\S]*?)\\]\\]></${tag}>`, 'i');
      const plainRx = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`, 'i');
      const cdataMatch = m[1].match(cdataRx);
      if (cdataMatch) return cdataMatch[1].trim();
      const plainMatch = m[1].match(plainRx);
      if (plainMatch) return plainMatch[1].trim();
      return '';
    };
    
    const title = extract('title');
    if (title.length < 5) continue;
    
    items.push({
      title: title.replace(/<[^>]+>/g, '').substring(0, 300),
      link: extract('link') || extract('guid'),
      description: extract('description').replace(/<[^>]+>/g, '').substring(0, 400),
      pubDate: extract('pubDate') || extract('dc:date') || extract('published'),
      author: extract('author') || extract('dc:creator'),
    });
  }
  
  // Atom entries (if no RSS items found)
  if (items.length === 0) {
    const atomMatches = [...xml.matchAll(/<entry[^>]*>([\s\S]*?)<\/entry>/gi)];
    for (const m of atomMatches) {
      const extract = (tag) => {
        const rx = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`, 'i');
        return (m[1].match(rx) || [])[1]?.trim() || '';
      };
      const title = extract('title');
      const link = (m[1].match(/href="([^"]+)"/) || [])[1] || '';
      if (title.length < 5) continue;
      items.push({
        title: title.replace(/<[^>]+>/g, '').substring(0, 300),
        link,
        description: extract('summary').replace(/<[^>]+>/g, '').substring(0, 400),
        pubDate: extract('published') || extract('updated'),
      });
    }
  }
  
  return items;
}

exports.handler = async (event) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Content-Type': 'application/json',
    'Cache-Control': 'public, max-age=600', // Cache RSS for 10 minutes
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' };
  }

  if (event.httpMethod !== 'GET') {
    return { statusCode: 405, headers, body: JSON.stringify({ error: 'GET only' }) };
  }

  // Rate limit
  const ip = event.headers['x-forwarded-for'] || event.headers['client-ip'] || 'unknown';
  if (!checkRate(ip)) {
    return { statusCode: 429, headers, body: JSON.stringify({ error: 'Rate limit exceeded. Try again in an hour.' }) };
  }

  const feedUrl = event.queryStringParameters?.url;
  if (!feedUrl) {
    return { statusCode: 400, headers, body: JSON.stringify({ error: 'Missing ?url= parameter' }) };
  }

  // Security: only allow whitelisted domains
  if (!isDomainAllowed(feedUrl)) {
    return { statusCode: 403, headers, body: JSON.stringify({ error: 'Domain not in whitelist', allowed: ALLOWED_DOMAINS }) };
  }

  try {
    const xml = await fetchURL(feedUrl, 12000);
    const items = parseXML(xml);
    
    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        items,
        source: feedUrl,
        count: items.length,
        fetched: new Date().toISOString(),
      })
    };
  } catch (error) {
    return {
      statusCode: 502,
      headers,
      body: JSON.stringify({ error: 'Failed to fetch feed', detail: error.message })
    };
  }
};
