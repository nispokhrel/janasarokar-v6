// Netlify Function: Discussion Storage
// Uses Netlify Blobs for persistent cross-user comment storage
// Endpoint: /.netlify/functions/discussions

const { getStore } = require("@netlify/blobs");

exports.handler = async (event, context) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Content-Type': 'application/json'
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' };
  }

  try {
    const store = getStore({ name: "discussions", siteID: context.site.id, token: context.token });

    if (event.httpMethod === 'GET') {
      // Get all discussions
      const key = event.queryStringParameters?.key || 'all';
      try {
        const data = await store.get(key);
        return { statusCode: 200, headers, body: data || '{}' };
      } catch {
        return { statusCode: 200, headers, body: '{}' };
      }
    }

    if (event.httpMethod === 'POST') {
      const body = JSON.parse(event.body);
      const { key, post } = body;
      
      if (!key || !post) {
        return { statusCode: 400, headers, body: JSON.stringify({ error: 'key and post required' }) };
      }

      // Get existing posts for this key
      let existing = [];
      try {
        const raw = await store.get(key);
        if (raw) existing = JSON.parse(raw);
      } catch {}

      // Add new post with timestamp
      existing.push({
        ...post,
        time: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }),
        date: new Date().toISOString().split('T')[0],
        id: Date.now()
      });

      // Keep last 100 posts per thread
      if (existing.length > 100) existing = existing.slice(-100);

      await store.set(key, JSON.stringify(existing));

      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({ success: true, count: existing.length })
      };
    }

    return { statusCode: 405, headers, body: JSON.stringify({ error: 'Method not allowed' }) };
  } catch (error) {
    // Fallback: return empty data (localStorage will handle client-side)
    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ fallback: true, error: error.message })
    };
  }
};
