import type { IncomingMessage, ServerResponse } from 'node:http';
import { fetchIdeasFromUpstream } from '../lib/ideasProxy.js';

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.statusCode = 405;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: 'Method not allowed.' }));
    return;
  }

  try {
    const requestUrl = new URL(req.url || '/api/ideas', 'http://localhost');
    const result = await fetchIdeasFromUpstream(requestUrl.searchParams);

    res.statusCode = result.status;
    res.setHeader('Content-Type', 'application/json');
    if (result.status === 200) {
      res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300');
    }
    res.end(JSON.stringify(result.body));
  } catch (error) {
    console.error('Vercel /api/ideas error:', error instanceof Error ? error.message : 'Unknown error');
    res.statusCode = 502;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: 'Unable to fetch ideas from the upstream service right now.' }));
  }
}
