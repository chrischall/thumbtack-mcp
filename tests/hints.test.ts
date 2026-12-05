/**
 * Context-group hints (`_meta.mint`, the mcp-host context-groups contract),
 * read off the built bundle's `tools/list` — what a host actually sees.
 */
import { join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { expectMintHintContract, listBundleTools, mintHintReport, type ListedTool } from '@chrischall/mcp-utils/test';

let tools: ListedTool[];
beforeAll(async () => {
  tools = await listBundleTools({ root: join(import.meta.dirname, '..') });
}, 60_000);

/**
 * The intent every tool declares — this table is the assertion. Thumbtack is
 * an anonymous directory of pros: nothing here is new, due or on for the
 * person, so every read is a lookup and none is canonical.
 */
const EXPECTED_BY_INTENT: Record<string, string[]> = {
  lookup: ['thumbtack_get_pro', 'thumbtack_get_pro_reviews', 'thumbtack_resolve_service', 'thumbtack_search_pros'],
  other: ['thumbtack_graphql'],
};

const mint = (t: ListedTool): Record<string, unknown> | undefined =>
  (t._meta as { mint?: Record<string, unknown> } | undefined)?.mint;

describe('_meta.mint hints', () => {
  it('meets the mcp-host contract on every tool (domain home)', () => {
    expectMintHintContract(tools, { prefix: 'thumbtack', domain: 'home' });
  });

  it('names every served tool, so a new tool cannot skip the decision', () => {
    const { byIntent } = mintHintReport(tools, { prefix: 'thumbtack' });
    const sorted = Object.fromEntries(Object.entries(byIntent).map(([k, v]) => [k, [...v].sort()]));
    expect(sorted).toEqual(EXPECTED_BY_INTENT);
  });

  it('leaves the healthcheck unhinted', () => {
    expect(mint(tools.find((t) => t.name === 'thumbtack_healthcheck')!)).toBeUndefined();
  });

  it('marks nothing canonical: a pro directory answers no "what\'s new / due / on"', () => {
    expect(mintHintReport(tools, { prefix: 'thumbtack' }).canonical).toEqual([]);
  });

  it('declares no subject: Thumbtack has no listable set of the person’s subjects', () => {
    for (const t of tools) expect(mint(t)?.subject, t.name).toBeUndefined();
  });

  it('gives the search the words a person says when they need a pro', () => {
    const search = tools.find((t) => t.name === 'thumbtack_search_pros')!;
    expect(mint(search)?.aliases).toEqual(expect.arrayContaining(['plumber', 'electrician', 'house cleaner']));
  });
});
