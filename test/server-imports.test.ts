import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

// ServiceNow cannot resolve an extensionless import between server modules. The SDK build
// accepts one, so without this check it only fails at runtime on the instance.
test('relative imports in server modules end in .ts', () => {
    const missing: string[] = []
    const files = readdirSync('src/server', { recursive: true, encoding: 'utf8' }).filter((f) => f.endsWith('.ts'))
    assert.ok(files.length > 0)
    files.forEach((file) => {
        const source = readFileSync(join('src/server', file), 'utf8')
        for (const match of source.matchAll(/from\s+'(\.\.?\/[^']+)'/g)) {
            if (!match[1].endsWith('.ts')) missing.push(`${file}: ${match[1]}`)
        }
    })
    assert.deepEqual(missing, [])
})
