/** Official-contract checks: what the DSH Loader and tool registry must see. */
import test from 'node:test'
import assert from 'node:assert/strict'
import * as plugin from '../lib/index.js'
import { createPushTool } from '../lib/tool.js'

test('the plugin module exposes the named-export form the Loader unwraps', () => {
  assert.equal(typeof plugin.apply, 'function')
  assert.equal(plugin.name, 'push-center')
  assert.ok(Array.isArray(plugin.inject))
  // A default export makes unwrapExports pick it, hiding Config/inject/name.
  assert.equal('default' in plugin, false)
  const standard = (plugin.Config as unknown as {
    '~standard': { validate: (value: unknown) => { issues?: unknown[] } }
  })['~standard']
  assert.ok(standard !== undefined)
  assert.equal(standard.validate({}).issues, undefined)
})

test('push_message declares a host-independent tool', () => {
  const tool = createPushTool({} as never)
  assert.equal(tool.host, 'independent')
})

test('the bundle no longer declares a detail document kept outside the repository', async () => {
  const { readFileSync } = await import('node:fs')
  const manifest = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')) as {
    version: string
    files: string[]
    engines: { dsh: string }
  }
  assert.equal(manifest.files.includes('docs/DETAIL.md'), false)
  assert.equal(manifest.version, '0.3.0-rc.1.0.1')
  assert.equal(manifest.engines.dsh, '^0.3.0-rc.1')
  for (const locale of ['en', 'zh']) {
    const meta = JSON.parse(readFileSync(new URL(`../locale/${locale}.json`, import.meta.url), 'utf8')) as {
      meta: { detail?: string }
    }
    assert.equal(meta.meta.detail, undefined)
  }
})
