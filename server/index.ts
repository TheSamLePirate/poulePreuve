import { browserCommand } from './platform.ts';
import { fileURLToPath } from 'node:url';
import { resolve, sep } from 'node:path';
import { checkSource, poulePath } from './check.ts';
const dist = resolve(fileURLToPath(new URL('../dist', import.meta.url)));
if (!await Bun.file(poulePath).exists()) throw new Error('Poule absent : exécute bun run poule:build.');
if (!await Bun.file(resolve(dist, 'index.html')).exists()) throw new Error('Interface absente : exécute bun run build.');
let active = 0;
const server = Bun.serve({
  hostname: '127.0.0.1', port: Number(process.env.PORT ?? 4317), idleTimeout: 30, maxRequestBodySize: 1_048_576, development: false,
  async fetch(req) {
    const url = new URL(req.url);
    // Refuse cross-site requests and DNS rebinding to this local service.
    if (url.hostname !== '127.0.0.1' && url.hostname !== 'localhost') return new Response('Forbidden', { status: 403 });
    if (req.headers.get('origin') && req.headers.get('origin') !== url.origin) return new Response('Forbidden', { status: 403 });
    if (url.pathname === '/api/check') {
      if (req.method !== 'POST') return new Response('Method not allowed', { status: 405 });
      if (active >= 4) return new Response('Vérificateur occupé, réessaie.', { status: 429 });
      let body;
      try { body = await req.json(); } catch { return new Response('JSON invalide', { status: 400 }); }
      if (typeof body?.source !== 'string') return new Response('Source manquante', { status: 400 });
      active++;
      try { return Response.json(await checkSource(body.source)); }
      catch { return new Response('Impossible de lancer Poule.', { status: 500 }); }
      finally { active--; }
    }
    if (req.method !== 'GET' && req.method !== 'HEAD') return new Response('Method not allowed', { status: 405 });
    const filePath = resolve(dist, '.' + decodeURIComponent(url.pathname === '/' ? '/index.html' : url.pathname));
    if (!filePath.startsWith(dist + sep)) return new Response('Forbidden', { status: 403 });
    const file = Bun.file(filePath);
    return await file.exists() ? new Response(req.method === 'HEAD' ? null : file, { headers: { 'Content-Type': file.type } }) : new Response('Not found', { status: 404 });
  },
});
console.log(`Preuve : ${server.url}`);

// Open only once the socket is bound, using the actual port (including PORT=0).
if (process.argv.includes('--open')) {
  try {
    const child = Bun.spawn(browserCommand(server.url.href), { stdout: 'ignore', stderr: 'ignore' });
    void child.exited.then(code => { if (code) console.log(`Ouvre ${server.url} dans ton navigateur.`); });
  } catch { console.log(`Ouvre ${server.url} dans ton navigateur.`); }
}
