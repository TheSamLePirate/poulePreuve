import { platformFiles } from '../server/platform.ts';
import { resolve } from 'node:path';
import { parsePouleOutput, POULE_EXAMPLES } from '../src/core/poule.ts';
const cwd = resolve(`release/preuve-${process.platform}-${process.arch}`);
const child = Bun.spawn([resolve(cwd, platformFiles().bun), 'server/index.ts'], { cwd, env: { ...process.env, PORT: '0' }, stdout: 'pipe', stderr: 'inherit' });
try {
  const reader = child.stdout.getReader();
  const { value } = await reader.read();
  const output = new TextDecoder().decode(value);
  const base = output.match(/http:\/\/[^\s]+/)?.[0];
  if (!base) throw new Error(`Server did not start: ${output}`);
  const page = await fetch(base);
  if (!page.ok || !(await page.text()).includes('<title>Preuve</title>')) throw new Error('Missing UI');
  const response = await fetch(new URL('/api/check', base), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ source: POULE_EXAMPLES.find(e => e.id === 'necessary-being')!.source }) });
  const { raw, token } = await response.json();
  const result = parsePouleOutput(raw, token);
  if (!result.theorems.length || result.fatal || result.theorems.some(t => !t.ok)) throw new Error(JSON.stringify(result));
  const forbidden = await fetch(new URL('/api/check', base), { method: 'POST', headers: { Origin: 'https://example.com' }, body: '{}' });
  if (forbidden.status !== 403) throw new Error('Origin check failed');
  console.log(`Packaged app OK: UI, ${result.theorems.length} checked theorem(s), origin guard.`);
} finally { child.kill(); await child.exited; }
