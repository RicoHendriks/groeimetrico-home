import { createServer } from 'node:http';
import { request } from 'node:https';
import { pathToFileURL } from 'node:url';

const domain = 'groeimetrico.nl';
const githubPagesOrigin = 'ricohendriks.github.io';
const destination = '/export-en-overstappen/';
const oldPaths = new Set(['/overstappen', '/overstappen/', '/overstappen/index.html']);
const forwardedRequestHeaders = [
  'accept', 'accept-encoding', 'accept-language', 'if-modified-since', 'if-none-match', 'range',
];
const hopByHopHeaders = [
  'connection', 'keep-alive', 'proxy-authenticate', 'proxy-authorization',
  'te', 'trailer', 'transfer-encoding', 'upgrade',
];

export function createOverstapProxy() {
  return createServer((incoming, outgoing) => {
    outgoing.setHeader('X-Robots-Tag', 'noindex');
    if (incoming.method !== 'GET' && incoming.method !== 'HEAD') {
      outgoing.writeHead(405, { Allow: 'GET, HEAD' }).end();
      return;
    }

    const rawPath = (incoming.url ?? '/').split('?')[0];
    if (oldPaths.has(rawPath)) {
      // A relative Location keeps this one hop on both preview and production.
      outgoing.writeHead(301, { Location: destination }).end();
      return;
    }

    const headers = { host: domain };
    for (const name of forwardedRequestHeaders) {
      if (incoming.headers[name] !== undefined) headers[name] = incoming.headers[name];
    }

    const upstream = request({
      hostname: githubPagesOrigin,
      servername: githubPagesOrigin,
      method: incoming.method,
      path: incoming.url,
      headers,
    }, response => {
      const excluded = new Set([
        ...hopByHopHeaders,
        ...(response.headers.connection ?? '').toLowerCase().split(',').map(name => name.trim()),
        'x-robots-tag',
      ]);
      for (const [name, value] of Object.entries(response.headers)) {
        if (!excluded.has(name) && value !== undefined) outgoing.setHeader(name, value);
      }
      outgoing.writeHead(response.statusCode);
      response.on('error', error => outgoing.destroy(error));
      response.pipe(outgoing);
    });
    outgoing.on('close', () => upstream.destroy());
    upstream.setTimeout(10000, () => upstream.destroy(new Error('GitHub Pages timed out')));
    upstream.on('error', error => {
      if (!outgoing.headersSent) outgoing.writeHead(502).end();
      else outgoing.destroy(error);
    });
    upstream.end();
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const port = Number(process.env.PORT ?? 8787);
  const host = process.env.RICO_PROXY_BIND ?? (process.env.RENDER ? '0.0.0.0' : '127.0.0.1');
  createOverstapProxy().listen(port, host, () => console.log('Rico proxy listening on ' + host + ':' + port));
}
