import { expect, test } from 'bun:test';
import { checkSource } from '../server/check.ts';
import { parsePouleOutput, POULE_EXAMPLES } from '../src/core/poule.ts';
import { narrate } from '../src/core/poule-story.ts';

test('real checker produces derivations and stories for the contingency examples', async () => {
  for (const id of ['necessary-being', 'necessary-being-critique']) {
    const example = POULE_EXAMPLES.find(e => e.id === id);
    expect(example).toBeDefined();
    const { raw, token } = await checkSource(example!.source);
    const result = parsePouleOutput(raw, token);
    expect(result.fatal).toBeNull();
    expect(result.theorems.length).toBeGreaterThan(0);
    for (const theorem of result.theorems) {
      expect(theorem.ok).toBe(true);
      expect(theorem.tree).not.toBeNull();
      expect(narrate(theorem, example!.source)).not.toBeNull();
    }
  }
});

test('invalid proof is rejected by the real checker', async () => {
  const { raw, token } = await checkSource('this is invalid');
  const result = parsePouleOutput(raw, token);
  expect(result.fatal).not.toBeNull();
});
