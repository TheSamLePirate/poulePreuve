import { platformFiles } from '../server/platform.ts';
import { fileURLToPath } from 'node:url';
import { mkdir, copyFile, chmod } from 'node:fs/promises';
const cwd = fileURLToPath(new URL('../vendor/microml', import.meta.url));
const child = Bun.spawn(['dune', 'build', 'bin/poule.exe'], { cwd, stdout: 'inherit', stderr: 'inherit' });
if (await child.exited) throw new Error('Compilation Poule échouée. Installer OCaml, dune, menhir et menhirLib (voir README).');
await mkdir('bin', { recursive: true });
await copyFile(`${cwd}/_build/default/bin/poule.exe`, `bin/${platformFiles().poule}`);
await chmod(`bin/${platformFiles().poule}`, 0o755);
