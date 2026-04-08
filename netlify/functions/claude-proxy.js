const https = require('https');

const rateMap = {};
const RATE_LIMIT = 100;
const RATE_WINDOW = 3600000;

function checkRate(ip) {
  const now = Date.now();
  if (!rateMap[ip]) rateMap[ip] = { count: 0, start: now };
  if (now - rateMap[ip].start > RATE_WINDOW) { rateMap[ip] = { count: 0, start: now }; }
  rateMap[ip].count++;
  return rateMap[ip].count <= RATE_LIMIT;
}

exports.handler = async (event) => {
  const origin = event.headers?.origin || event.headers?.Origin || '*';
  const allowed = origin.includes('nepalelects.com') || origin.includes('janasarokar.com') || origin.includes('localhost') || origin.includes('netlify.app') || origin === '*';
  
  const headers = {
    'Access-Control-Allow-Origin': allowed ? origin : 'https://nepalelects.com',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Content-Type': 'application/json'
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' };
  }

  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, headers, body: JSON.stringify({ error: 'Method not allowed' }) };
  }

  const ip = event.headers['x-forwarded-for'] || event.headers['client-ip'] || 'unknown';
  if (!checkRate(ip)) {
    return { statusCode: 429, headers, body: JSON.stringify({ error: 'Rate limit exceeded' }) };
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return { statusCode: 500, headers, body: JSON.stringify({ error: 'ANTHROPIC_API_KEY not set in Netlify env vars. Go to Site settings > Environment variables.' }) };
  }

  try {
    const reqBody = JSON.parse(event.body);
    
    const apiBody = {
      model: reqBody.model || 'claude-haiku-4-5-20251001',
      max_tokens: Math.min(reqBody.max_tokens || 1500, 4096),
      messages: reqBody.messages || []
    };
    
    if (reqBody.system) apiBody.system = reqBody.system;
    if (reqBody.tools && Array.isArray(reqBody.tools)) apiBody.tools = reqBody.tools;
    
    const postData = JSON.stringify(apiBody);

    const data = await new Promise((resolve, reject) => {
      const req = https.request({
        hostname: 'api.anthropic.com',
        path: '/v1/messages',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
          'Content-Length': Buffer.byteLength(postData)
        },
        timeout: 55000
      }, (res) => {
        let body = '';
        res.on('data', chunk => body += chunk);
        res.on('end', () => {
          try { resolve({ status: res.statusCode, body: JSON.parse(body) }); }
          catch (e) { resolve({ status: res.statusCode, body: { error: 'Parse error', raw: body.substring(0, 300) } }); }
        });
      });
      req.on('timeout', () => { req.destroy(); reject(new Error('Timeout 55s')); });
      req.on('error', reject);
      req.write(postData);
      req.end();
    });

    return { statusCode: data.status, headers, body: JSON.stringify(data.body) };
  } catch (error) {
    return { statusCode: 500, headers, body: JSON.stringify({ error: error.message }) };
  }
};
