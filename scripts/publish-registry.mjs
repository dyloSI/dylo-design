// Publishes one version of the registry as static files under public/r/<version>/.
//
//   pnpm registry:publish v3.2.0
//
// A version is published once and never changes: the script refuses a folder
// that exists. Each item's registry dependencies point at the same version, so
// installing `button` from v3.2.0 brings `theme` from v3.2.0 too.
//
// The shadcn CLI carries a file's content as text. A PNG would arrive broken,
// so binary files are left out of the published items and listed on the
// console. They are served as they are, at /brand/<file>.
//
// REGISTRY_BASE changes the address the dependencies point at, for a test
// against a local server. Nothing is published with it.

import { execFileSync } from 'node:child_process'
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'

const version = process.argv[2]
if (!/^v\d+\.\d+\.\d+$/.test(version ?? '')) {
  console.error('Give the version, as in: pnpm registry:publish v3.2.0')
  process.exit(1)
}

const base = (process.env.REGISTRY_BASE ?? 'https://design.dylo.dev').replace(/\/$/, '')
const out = process.env.REGISTRY_OUT ?? path.join('public', 'r', version)
if (existsSync(out)) {
  console.error(`${out} exists. A published version never changes: publish a new one.`)
  process.exit(1)
}

const SOURCE = 'dyloSI/dylo-design/'
const BINARY = /\.(png|jpe?g|gif|webp|ico|woff2?|ttf|otf)$/i
const at = (name) => `${base}/r/${version}/${name}.json`

const build = mkdtempSync(path.join(tmpdir(), 'dylo-registry-'))
execFileSync('pnpm', ['exec', 'shadcn', 'build', 'registry.json', '-o', build], { stdio: 'inherit' })

const left = []
for (const file of readdirSync(build).filter((name) => name.endsWith('.json'))) {
  const item = JSON.parse(readFileSync(path.join(build, file), 'utf8'))
  if (Array.isArray(item.registryDependencies)) {
    item.registryDependencies = item.registryDependencies.map((dep) =>
      dep.startsWith(SOURCE) ? at(dep.slice(SOURCE.length)) : dep
    )
  }
  if (Array.isArray(item.files)) {
    const kept = item.files.filter((one) => !BINARY.test(one.path))
    for (const one of item.files) if (BINARY.test(one.path)) left.push(`${item.name}: ${one.path}`)
    item.files = kept
  }
  if (Array.isArray(item.items)) {
    // The index lists every item with its files. It says the same as the items.
    item.items = item.items.map((one) => ({
      ...one,
      registryDependencies: one.registryDependencies?.map((dep) =>
        dep.startsWith(SOURCE) ? at(dep.slice(SOURCE.length)) : dep
      ),
      files: one.files?.filter((f) => !BINARY.test(f.path)),
    }))
  }
  writeFileSync(path.join(build, file), JSON.stringify(item, null, 2) + '\n')
}

execFileSync('mkdir', ['-p', path.dirname(out)])
execFileSync('cp', ['-R', build, out])
rmSync(build, { recursive: true, force: true })

console.log(`\nPublished ${version} in ${out}, for ${base}/r/${version}/<item>.json`)
if (left.length) {
  console.log(`Left out, as binary: ${left.length} files. They are served at ${base}/brand/.`)
}
