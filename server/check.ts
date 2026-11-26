import { platformFiles } from './platform.ts';
import { fileURLToPath } from 'node:url';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { resolve, join } from 'node:path';
export const poulePath = resolve(process.env.POULE_BIN || fileURLToPath(new URL(`../bin/${platformFiles().poule}`, import.meta.url)));
export async function checkSource(source: string) {
  const work = await mkdtemp(join(tmpdir(), 'preuve-'));
  const token = crypto.randomUUID();
  const start = performance.now();
  try {
    await Bun.write(join(work, 'proof.poule'), source);
    const child = Bun.spawn([poulePath, '--trace', 'proof.poule'], { cwd: work, stdout: 'pipe', stderr: 'pipe' });
    let timedOut = false;
    const timer = setTimeout(() => { timedOut = true; child.kill('SIGKILL'); }, 20_000);
    // Drain both streams concurrently to avoid blocking the checker on a full pipe.
    const [out, err, code] = await Promise.all([new Response(child.stdout).text(), new Response(child.stderr).text(), child.exited]).finally(() => clearTimeout(timer));
    const section = (name: string, value: string) => `\n@@PL:${token}:${name}@@\n${value}`;
    return { token, raw: section('version', 'Poule standalone') + section('out', out) + section('err', err) + section('meta', `${timedOut ? 124 : code} ${Math.round(performance.now() - start)}`) + section('end', '') };
  } finally { await rm(work, { recursive: true, force: true }); }
}
