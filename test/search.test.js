/**
 * Tests the DSH search adapter against a local Knowledge Compiler checkout.
 * @author chenmiao8563
 * @date 2026/12/09 15:06
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { apply } from '../dist/index.js';

test('registers a read-only search tool and rejects an unconfigured scope', async () => {
  let tool;
  let disposed = false;
  let dispose;
  apply({ tools: { register(value) { tool = value; return () => { disposed = true; }; } }, effect(setup) { dispose = setup(); } }, {});
  assert.equal(tool.name, 'memory_atlas_search');
  assert.match((await tool.execute({ scope: 'project', query: 'test' })).message, /not configured/i);
  dispose();
  assert.equal(disposed, true);
});

test('searches the configured vault using the real compiler', async (t) => {
  const compiler = process.env.ATLAS_TEST_COMPILER;
  const vault = process.env.ATLAS_TEST_VAULT;
  if (!compiler || !vault) return t.skip('Set ATLAS_TEST_COMPILER and ATLAS_TEST_VAULT');
  let tool;
  apply({ tools: { register(value) { tool = value; return () => {}; } }, effect(setup) { setup(); } }, { compilerPath: compiler, personalVault: vault, python: process.env.ATLAS_TEST_PYTHON || 'python' });
  const result = await tool.execute({ scope: 'personal', query: 'BigQuery partition pruning' });
  assert.equal(result.ok, true, result.message);
  assert.match(result.message, /BigQuery Partition Pruning/i);
  assert.equal((await tool.execute({ scope: 'project', query: 'BigQuery' })).ok, false);
});
