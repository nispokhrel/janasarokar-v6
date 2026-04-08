// ═══ JANASAROKAR NEWS API v2 — Serves pre-scraped news from Netlify Blobs ═══
// Endpoints:
//   ?type=latest     — Current news batch (default)
//   ?type=digest     — Daily digest/summary
//   ?type=archive&date=YYYY-MM-DD — Historical archive
//   ?type=health     — Source health report (which feeds are up/down)
//   ?type=breaking   — Only breaking news (3+ sources, <4hrs old)

const { getStore } = require("@netlify/blobs");

exports.handler = async (event) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Content-Type': 'application/json',
    'Cache-Control': 'public, max-age=180', // Cache 3 min (was 5)
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' };
  }

  const type = event.queryStringParameters?.type || 'latest';

  try {
    const store = getStore("janasarokar-news");

    if (type === 'latest') {
      const data = await store.get("latest-news", { type: "json" });
      if (data) {
        return { statusCode: 200, headers, body: JSON.stringify(data) };
      }
    }

    if (type === 'breaking') {
      const data = await store.get("latest-news", { type: "json" });
      if (data && data.news) {
        const breaking = data.news.filter(a => a.isBreaking);
        return { statusCode: 200, headers, body: JSON.stringify({
          news: breaking,
          stats: { ...data.stats, total: breaking.length, filtered: 'breaking-only' }
        })};
      }
    }

    if (type === 'digest') {
      const data = await store.get("daily-digest", { type: "json" });
      if (data) {
        return { statusCode: 200, headers, body: JSON.stringify(data) };
      }
    }

    if (type === 'health') {
      const data = await store.get("source-health", { type: "json" });
      if (data) {
        return { statusCode: 200, headers, body: JSON.stringify(data) };
      }
    }

    if (type === 'archive') {
      const date = event.queryStringParameters?.date || new Date().toISOString().split('T')[0];
      const data = await store.get(`archive-${date}`, { type: "json" });
      if (data) {
        return { statusCode: 200, headers, body: JSON.stringify(data) };
      }
    }

    // No data yet
    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        news: [],
        stats: { total: 0, sources: 0, fetchedAt: null, version: '2.0' },
        message: 'Scraper not yet run. News will appear within 30 minutes.'
      })
    };

  } catch (e) {
    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ news: [], stats: { total: 0 }, error: e.message })
    };
  }
};
