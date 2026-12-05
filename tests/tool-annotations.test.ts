/**
 * Fleet annotation meta-test over the served `tools/list` of the built bundle:
 * a tool added without annotations fails here instead of publishing with the
 * spec defaults (destructiveHint and openWorldHint both default to TRUE).
 */
import { join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { annotationProblems, listBundleTools, type ListedTool } from '@chrischall/mcp-utils/test';

let tools: ListedTool[];
beforeAll(async () => {
  tools = await listBundleTools({ root: join(import.meta.dirname, '..') });
}, 60_000);

describe('every tool declares its annotations', () => {
  it('serves the full surface', () => {
    expect(tools.length).toBeGreaterThanOrEqual(6);
  });

  it('follows the fleet annotation rules', () => {
    expect(annotationProblems(tools)).toEqual([]);
  });

  it('is a read-only server: every tool is a read that reaches thumbtack.com', () => {
    // No write paths exist (they sit behind a reCAPTCHA-gated login), and every
    // tool — healthcheck included — fetches from Thumbtack over the network.
    for (const t of tools) expect(t.annotations, t.name).toMatchObject({ readOnlyHint: true, openWorldHint: true });
  });
});
