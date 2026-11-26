import { mkdir, cp, copyFile, chmod } from 'node:fs/promises';
for (const command of [['bun', 'run', 'poule:build'], ['bun', 'run', 'build']]) {
  const proc = Bun.spawn(command, { stdout: 'inherit', stderr: 'inherit' });
  if (await proc.exited) process.exit(1);
}
const target = `release/preuve-${process.platform}-${process.arch}`;
await mkdir(target, { recursive: true });
for (const dir of ['dist', 'server', 'bin']) await cp(dir, `${target}/${dir}`, { recursive: true });
await copyFile(process.execPath, `${target}/bun`);
await Bun.write(`${target}/Preuve.command`, '#!/bin/sh\ncd "$(dirname "$0")" || exit 1\n(sleep 1; open http://127.0.0.1:4317 2>/dev/null || xdg-open http://127.0.0.1:4317 2>/dev/null) &\nexec ./bun server/index.ts\n');
await chmod(`${target}/Preuve.command`, 0o755);
await copyFile('README.md', `${target}/README.md`);
console.log(`Paquet autonome : ${target}/Preuve.command`);

const archive = Bun.spawn(['tar', '-czf', `${target}.tar.gz`, '-C', 'release', `preuve-${process.platform}-${process.arch}`], { stdout: 'inherit', stderr: 'inherit' });
if (await archive.exited) throw new Error('Archive failed');
console.log(`Archive : ${target}.tar.gz`);
