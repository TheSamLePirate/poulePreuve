import { parsePouleOutput } from './poule.ts';
export async function runPoule(source: string) {
  const response = await fetch('/api/check', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ source }) });
  if (!response.ok) throw new Error(await response.text());
  const { raw, token } = await response.json();
  return parsePouleOutput(raw, token);
}
