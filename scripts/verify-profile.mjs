import { spawn } from 'node:child_process'
import { mkdtemp, readFile, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import assert from 'node:assert/strict'

// Use an explicitly selected published CLI; all mutations stay in a new home.
const [cliArgument, version, artifactArgument] = process.argv.slice(2)
assert(cliArgument && version && artifactArgument, 'Usage: node scripts/verify-profile.mjs CLI VERSION TARBALL')
const cli = resolve(cliArgument)
const artifact = resolve(artifactArgument)
const home = await mkdtemp(join(process.env.DSH_USAGE_TEST_ROOT ?? tmpdir(), 'dsh-usage-compat-'))
const env = { ...process.env, DSH_HOME: home, CI: 'true' }
delete env.DEEPSEEK_API_KEY
const evidence = { version, node: process.version, platform: process.platform, checkedAt: new Date().toISOString(), operations: {}, checks: {} }
function run(args) {
  return new Promise((resolveRun, reject) => {
    const child = spawn(process.execPath, [cli, ...args], { env, cwd: home, windowsHide: true, shell: false })
    let output = ''
    child.stdout.on('data', chunk => { output += chunk })
    child.stderr.on('data', chunk => { output += chunk })
    const timeout = setTimeout(() => { child.kill(); reject(new Error(`CLI timed out: ${args.join(' ')}`)) }, 240_000)
    child.on('error', reject)
    child.on('close', code => {
      clearTimeout(timeout)
      if (code !== 0) reject(new Error(output.replaceAll(home, '<temporary-home>')))
      else resolveRun(output)
    })
  })
}
async function configContainsPlugin(expected) {
  const config = await run(['--profile', 'web', '--dump-config'])
  assert.equal(config.includes('id: dsh-api-usage-bar'), expected)
}
let server
try {
  assert.match(await run(['--version']), new RegExp(version.replaceAll('.', '\\.')))
  await run(['plugin', '--profile', 'web', 'add', artifact])
  evidence.operations.install = 'passed'
  await configContainsPlugin(true)
  evidence.checks.dumpConfig = 'passed'
  server = spawn(process.execPath, [cli, '--profile', 'web', '--no-open', '--port', '0'], { env, cwd: home, windowsHide: true, shell: false })
  let output = ''
  server.stdout.on('data', chunk => { output += chunk })
  server.stderr.on('data', chunk => { output += chunk })
  let origin
  for (let attempt = 0; attempt < 120; attempt++) {
    if (server.exitCode !== null) throw new Error(output.replaceAll(home, '<temporary-home>'))
    origin = output.match(/http:\/\/127\.0\.0\.1:\d+[^\s]*/)?.[0]
    if (origin) break
    await new Promise(resolveWait => setTimeout(resolveWait, 500))
  }
  assert(origin, `No listening URL: ${output.replaceAll(home, '<temporary-home>')}`)
  const login = await fetch(origin, { redirect: 'manual' })
  const cookie = login.headers.get('set-cookie')?.split(';')[0]
  const cleanOrigin = new URL(origin).origin
  const response = cookie ? await fetch(cleanOrigin, { headers: { cookie } }) : login
  assert.equal(response.status, 200)
  const html = await response.text()
  assert(html.includes('dsh-api-usage-bar'), 'plugin missing from Web boot document')
  evidence.checks.bootManifest = 'passed'
  await writeFile(join(home, 'browser-qa.json'), JSON.stringify({ url: origin }))
  console.log(JSON.stringify({ origin: cleanOrigin, home, pid: server.pid, version }))
  await new Promise(resolveWait => setTimeout(resolveWait, 3000))
  assert.equal(server.exitCode, null)
  evidence.operations.start = 'passed'
  server.kill()
  await new Promise(resolveWait => server.once('close', resolveWait))
  server = undefined
  await run(['plugin', '--profile', 'web', 'remove', 'dsh-api-usage-bar'])
  await configContainsPlugin(false)
  evidence.operations.uninstall = 'passed'
  evidence.operations.rollback = 'unknown'
  const profile = JSON.parse(await readFile(join(home, 'profiles', 'web', 'package.json'), 'utf8'))
  assert(!profile.dependencies?.['dsh-api-usage-bar'])
  evidence.checks.removedDependency = 'passed'
} catch (error) {
  evidence.error = String(error).replaceAll(home, '<temporary-home>').replace(/([?&]token=)[^\s"&]+/g, '$1<redacted>').slice(0, 3000)
  process.exitCode = 1
} finally {
  server?.kill()
  await writeFile(resolve(`docs/compatibility-${version}.json`), JSON.stringify(evidence, null, 2) + '\n')
  console.log(JSON.stringify(evidence, null, 2))
}
