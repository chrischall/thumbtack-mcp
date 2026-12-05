/**
 * Publish-time invariants that only fail once a tag exists (a missing
 * `repository.url` 422s `npm publish --provenance` after the GitHub Release is
 * already cut), plus the manifest roster and release-please file registration.
 */
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  checkManifestRoster,
  checkPackaging,
  checkReleaseFiles,
  listRegisteredTools,
} from '@chrischall/mcp-utils/test';
import { registerProTools } from '../src/tools/pros.js';
import { registerHealthcheckTools } from '../src/tools/healthcheck.js';
import { client } from '../src/client.js';

const root = join(import.meta.dirname, '..');

describe('packaging', () => {
  it('package.json, plugin.json, .mcp.json, server.json and manifest.json are publishable', () => {
    expect(checkPackaging({ root })).toEqual([]);
  });

  it('every version-bearing file is registered with release-please and in sync', () => {
    expect(checkReleaseFiles({ root, versionFiles: ['src/version.ts'] })).toEqual([]);
  });

  // mcp-host's enabledTools allowlist and marketplace listings are built from
  // manifest.tools — a server that registers tools but lists none reads as
  // empty (fleet-audit#1127).
  it('manifest.json lists exactly the tools the server registers', async () => {
    const registered = await listRegisteredTools([
      (s) => registerProTools(s, client),
      (s) => registerHealthcheckTools(s, client),
    ]);
    expect(checkManifestRoster({ root, registered })).toEqual([]);
  });
});
