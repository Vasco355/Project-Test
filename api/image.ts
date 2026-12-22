import type { IncomingMessage, ServerResponse } from 'node:http';
import { fetchSafeImageFromUpstream } from '../lib/ideasProxy.js';

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  res.setHeader('X-Content-Type-Options', 'nosniff');

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.statusCode = 405;
    res.end();
    return;
  }

  try {
    const requestUrl = new URL(req.url || '/api/image', 'http://localhost');
    const rawUrl = requestUrl.searchParams.get('url') || '';
    const result = await fetchSafeImageFromUpstream(rawUrl);

    if (result.status !== 200 || !result.buffer || !result.contentType) {
      res.statusCode = result.status;
      if (result.error) {
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ error: result.error }));
        return;
      }
      res.end();
      return;
    }

    res.statusCode = 200;
    res.setHeader('Content-Type', result.contentType);
    res.setHeader('Cache-Control', 'public, s-maxage=86400, max-age=86400, immutable');
    res.end(result.buffer);
  } catch {
    res.statusCode = 502;
    res.end();
  }
}
