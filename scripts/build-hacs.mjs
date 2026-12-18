// Builds the HACS release zip (homescape.zip): the integration in custom_components/homescape/ with the built web app in
// its www/ folder and the version of package.json in its manifest. HACS unpacks it into custom_components/homescape/.
// Run with: npm run build:hacs (after npm run build). Needs the zip command.
import { execFileSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'

if (!existsSync('dist/index.html')) {
  console.error('dist/index.html is missing: run npm run build first')
  process.exit(1)
}
const { version } = JSON.parse(readFileSync('package.json', 'utf8'))
const out = 'dist-hacs/homescape'
rmSync('dist-hacs', { recursive: true, force: true })
mkdirSync('dist-hacs')
cpSync('custom_components/homescape', out, { recursive: true, filter: (src) => !/(__pycache__|[\\/]www)$/.test(src) })
cpSync('dist', `${out}/www`, { recursive: true })
const manifest = JSON.parse(readFileSync(`${out}/manifest.json`, 'utf8'))
writeFileSync(`${out}/manifest.json`, `${JSON.stringify({ ...manifest, version }, null, 2)}\n`)
execFileSync('zip', ['-qr', '../homescape.zip', '.'], { cwd: out })
console.log(`Built dist-hacs/homescape.zip (version ${version})`)
