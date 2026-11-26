import { platformFiles, launcherSource } from '../server/platform.ts';
import { mkdir, cp, copyFile, chmod, rm } from 'node:fs/promises';
for (const command of [[process.execPath, 'run', 'poule:build'], [process.execPath, 'run', 'build']]) {
  const proc = Bun.spawn(command, { stdout: 'inherit', stderr: 'inherit' });
  if (await proc.exited) process.exit(1);
}
const target = `release/preuve-${process.platform}-${process.arch}`;
await rm(target, { recursive: true, force: true });
const files = platformFiles();
await mkdir(target, { recursive: true });
for (const dir of ['dist', 'server', 'bin']) await cp(dir, `${target}/${dir}`, { recursive: true });
await copyFile(process.execPath, `${target}/${files.bun}`);
await chmod(`${target}/${files.bun}`, 0o755);
await Bun.write(`${target}/${files.launcher}`, launcherSource());
await chmod(`${target}/${files.launcher}`, 0o755);
await copyFile('README.md', `${target}/README.md`);
console.log(`Paquet autonome : ${target}/${files.launcher}`);

const archive = Bun.spawn(['tar', '-czf', `${target}.tar.gz`, '-C', 'release', `preuve-${process.platform}-${process.arch}`], { stdout: 'inherit', stderr: 'inherit' });
if (await archive.exited) throw new Error('Archive failed');
console.log(`Archive : ${target}.tar.gz`);
