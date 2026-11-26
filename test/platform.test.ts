import { expect, test } from 'bun:test';
import { platformFiles, launcherSource, browserCommand } from '../server/platform.ts';
test('Linux package launches local Bun and opens the bound URL with xdg-open', () => {
  expect(platformFiles('linux')).toEqual({ bun: 'bun', poule: 'poule', launcher: 'preuve.sh' });
  expect(launcherSource('linux')).toContain('exec ./bun server/index.ts --open');
  expect(browserCommand('http://127.0.0.1:4321/', 'linux')).toEqual(['xdg-open', 'http://127.0.0.1:4321/']);
});
test('Windows package preserves exe extensions and handles spaces and drive changes', () => {
  expect(platformFiles('win32')).toEqual({ bun: 'bun.exe', poule: 'poule.exe', launcher: 'Preuve.cmd' });
  expect(launcherSource('win32')).toContain('cd /d "%~dp0"\r\n');
  expect(launcherSource('win32')).toContain('"%~dp0bun.exe" server/index.ts --open');
  expect(browserCommand('http://127.0.0.1:4321/', 'win32')).toEqual(['rundll32.exe', 'url.dll,FileProtocolHandler', 'http://127.0.0.1:4321/']);
});
test('macOS keeps its double-click launcher', () => {
  expect(platformFiles('darwin').launcher).toBe('Preuve.command');
  expect(browserCommand('http://127.0.0.1:4321/', 'darwin')[0]).toBe('open');
});
