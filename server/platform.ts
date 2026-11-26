/** Names refer to binaries built on the target OS; packaging does not cross-compile. */
export function platformFiles(platform: NodeJS.Platform = process.platform) {
  return {
    bun: platform === 'win32' ? 'bun.exe' : 'bun',
    poule: platform === 'win32' ? 'poule.exe' : 'poule',
    launcher: platform === 'win32' ? 'Preuve.cmd' : platform === 'darwin' ? 'Preuve.command' : 'preuve.sh',
  };
}

export function browserCommand(url: string, platform: NodeJS.Platform = process.platform): string[] {
  if (platform === 'win32') return ['rundll32.exe', 'url.dll,FileProtocolHandler', url];
  return [platform === 'darwin' ? 'open' : 'xdg-open', url];
}

export function launcherSource(platform: NodeJS.Platform = process.platform): string {
  if (platform === 'win32') return '@echo off\r\nsetlocal\r\ncd /d "%~dp0"\r\n"%~dp0bun.exe" server/index.ts --open\r\nif errorlevel 1 pause\r\n';
  return '#!/bin/sh\ncd "$(dirname "$0")" || exit 1\nexec ./bun server/index.ts --open\n';
}
