import { execFileSync, spawnSync } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'

// Each test runs the real script in a throwaway clone whose origin is a local bare repository.
const script = resolve('scripts/deploy.ts')
let temp: string
let clone: string

// Every test starts several git and npm processes, which can pass the default 5 seconds on a busy machine.
vi.setConfig({ testTimeout: 30_000 })

function git(...args: string[]) {
  return execFileSync('git', args, { cwd: clone, encoding: 'utf8', stdio: 'pipe' }).trim()
}

function commitAndPush(check: string) {
  writeFileSync(join(clone, 'package.json'), JSON.stringify({ scripts: { check } }))
  git('add', '.')
  git('commit', '-m', 'source')
  git('push', 'origin', 'main')
}

function deploy(...args: string[]) {
  const result = spawnSync('node', [script, ...args], { cwd: clone, encoding: 'utf8' })
  return { status: result.status, output: result.stdout + result.stderr }
}

function published() {
  return git('ls-remote', 'origin', 'refs/heads/gh-pages')
}

beforeEach(() => {
  temp = mkdtempSync(join(tmpdir(), 'deploy-test-'))
  clone = join(temp, 'clone')
  execFileSync('git', ['init', '--bare', '-b', 'main', join(temp, 'origin.git')])
  execFileSync('git', ['init', '-b', 'main', clone])
  git('remote', 'add', 'origin', join(temp, 'origin.git'))
  git('config', 'user.name', 'Test')
  git('config', 'user.email', 'test@example.com')
  git('config', 'commit.gpgsign', 'false')
  writeFileSync(join(clone, '.gitignore'), 'dist/\n')
  commitAndPush('mkdir -p dist/_assets && touch dist/index.html dist/.nojekyll dist/_assets/app.js')
})

afterEach(() => rmSync(temp, { recursive: true }))

test('publishes only the built files, on top of the previous deploy', () => {
  expect(deploy().status).toBe(0)
  expect(deploy().status).toBe(0)

  git('fetch', 'origin')
  expect(git('ls-tree', '-r', '--name-only', 'origin/gh-pages').split('\n')).toEqual([
    '.nojekyll',
    '_assets/app.js',
    'index.html',
  ])
  expect(git('rev-list', '--count', 'origin/gh-pages')).toBe('2')
  expect(git('status', '--porcelain')).toBe('')
})

test('pushes nothing when the checks fail', () => {
  commitAndPush('mkdir -p dist && touch dist/index.html && exit 1')

  expect(deploy().status).not.toBe(0)
  expect(published()).toBe('')
})

test('refuses on a branch other than main', () => {
  git('switch', '-c', 'feature')

  const { status, output } = deploy()
  expect(status).toBe(1)
  expect(output).toContain('the current branch is feature, not main')
  expect(published()).toBe('')
})

test('refuses with uncommitted changes', () => {
  writeFileSync(join(clone, 'new.txt'), '')

  const { status, output } = deploy()
  expect(status).toBe(1)
  expect(output).toContain('there are uncommitted changes')
  expect(published()).toBe('')
})

test('refuses when main is behind the remote', () => {
  commitAndPush('exit 0')
  git('reset', '--hard', 'HEAD~1')
  // Forget the newer commit, so the script has to ask the remote for it.
  git('update-ref', 'refs/remotes/origin/main', 'HEAD')

  const { status, output } = deploy()
  expect(status).toBe(1)
  expect(output).toContain('not the same as origin/main')
  expect(published()).toBe('')
})

test('a dry run lists the files and pushes nothing, from any branch', () => {
  git('switch', '-c', 'feature')

  const { status, output } = deploy('--dry-run')
  expect(status).toBe(0)
  expect(output).toContain('A real deploy would be refused')
  expect(output).toContain('.nojekyll\n_assets/app.js\nindex.html')
  expect(published()).toBe('')
})
