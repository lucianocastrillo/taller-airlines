// Publishes the production build to the gh-pages branch. With --dry-run it lists the files and pushes nothing.
import { execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

const dryRun = process.argv.includes('--dry-run')

function git(args: string[], options: { cwd?: string; env?: NodeJS.ProcessEnv } = {}) {
  return execFileSync('git', args, { encoding: 'utf8', ...options }).trim()
}

function reasonsToRefuse() {
  const reasons: string[] = []
  const branch = git(['branch', '--show-current'])
  if (branch !== 'main') {
    reasons.push(`the current branch is ${branch || 'a detached HEAD'}, not main`)
  }
  if (git(['status', '--porcelain'])) {
    reasons.push('there are uncommitted changes')
  }
  if (git(['rev-parse', 'HEAD']) !== git(['rev-parse', 'origin/main'])) {
    reasons.push('the current commit is not the same as origin/main')
  }
  return reasons
}

// Writes dist/ as a git tree through a temporary index, so the working copy and its index are not touched.
function writeDistTree() {
  const temp = mkdtempSync(join(tmpdir(), 'deploy-'))
  const options = {
    cwd: resolve('dist'),
    env: {
      ...process.env,
      GIT_DIR: git(['rev-parse', '--absolute-git-dir']),
      GIT_WORK_TREE: resolve('dist'),
      GIT_INDEX_FILE: join(temp, 'index'),
    },
  }
  try {
    git(['add', '--all', '--force', '.'], options)
    return git(['write-tree'], options)
  } finally {
    rmSync(temp, { recursive: true })
  }
}

function deploy() {
  git(['fetch', 'origin'])
  const reasons = reasonsToRefuse()
  if (reasons.length > 0) {
    console.error(`${dryRun ? 'A real deploy would be refused' : 'Deploy refused'}:`)
    for (const reason of reasons) console.error(`- ${reason}`)
    if (!dryRun) {
      process.exitCode = 1
      return
    }
  }

  execFileSync('npm', ['run', 'check'], { stdio: 'inherit' })

  const tree = writeDistTree()
  if (dryRun) {
    console.log('\nDry run, nothing was pushed. Files that would be published:')
    console.log(git(['ls-tree', '-r', '--name-only', tree]))
    return
  }

  const previous = git(['for-each-ref', '--format=%(objectname)', 'refs/remotes/origin/gh-pages'])
  const message = `Deploy ${git(['rev-parse', '--short', 'HEAD'])}`
  const commit = git(['commit-tree', tree, '-m', message, ...(previous ? ['-p', previous] : [])])
  git(['push', 'origin', `${commit}:refs/heads/gh-pages`])
  console.log('\nPushed to gh-pages: https://lucianocastrillo.github.io/taller-airlines/')
}

deploy()
