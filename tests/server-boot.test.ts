/**
 * Spawns the REAL built artifacts and drives an `initialize` + `tools/list`
 * handshake: `dist/bundle.js` alone in a temp dir with NO node_modules (the
 * `.mcpb` runtime) and `dist/index.js` with them (the npm `bin`). Unit tests,
 * which mock everything, see neither failure.
 */
import { join } from 'node:path';
import { defineServerBootSuite } from '@chrischall/mcp-utils/test';

defineServerBootSuite({
  root: join(import.meta.dirname, '..'),
  // A floor, never the exact count: PR CI runs the branch merged with main.
  minTools: 6,
  mustInclude: ['thumbtack_search_pros', 'thumbtack_healthcheck'],
});
