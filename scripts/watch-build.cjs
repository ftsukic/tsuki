const { spawn } = require('node:child_process')
const fs = require('node:fs')
const path = require('node:path')

const workspaceRoot = path.resolve(__dirname, '..')
const packageRoot = path.join(workspaceRoot, 'packages', 'tsuki')
const sourceRoot = path.join(packageRoot, 'src')
const ignoredDirectories = new Set(['__tests__', '__fixtures__', '__mocks__'])
const generatedSourceFiles = new Set([
  'theme/theme.css',
  'theme/nativewind-v4-preset.cjs',
  'theme/nativewind-v5.css',
  'theme/theme-variables.cjs',
  'style/tsuki-tw-merge.ts',
])

function getSourceRelativePath(filePath, root = sourceRoot) {
  const relativePath = path.relative(root, path.resolve(root, filePath))
  if (!relativePath || relativePath === '..' || relativePath.startsWith(`..${path.sep}`)) {
    return null
  }
  return relativePath.split(path.sep).join('/')
}

function shouldWatchFile(filePath, root = sourceRoot) {
  const relativePath = getSourceRelativePath(filePath, root)
  if (!relativePath) return false

  const segments = relativePath.split('/')
  if (segments.some((segment) => ignoredDirectories.has(segment))) return false
  if (segments.at(-1).toLowerCase().endsWith('.md')) return false
  return !generatedSourceFiles.has(relativePath)
}

function isThemeSourceFile(filePath, root = sourceRoot) {
  const relativePath = getSourceRelativePath(filePath, root)
  return relativePath === 'theme/defaults.ts' || relativePath === 'theme/serialize-theme.ts'
}

function createBuildQueue(runBuild, { debounceMs = 250, onError = console.error } = {}) {
  let timer
  let building = false
  let stopped = false
  let pendingRebuild = false
  const idleWaiters = []

  function resolveIdleWaiters() {
    if (timer || building || pendingRebuild) return
    while (idleWaiters.length > 0) idleWaiters.shift()()
  }

  function runNext() {
    if (stopped || building) return
    building = true
    Promise.resolve()
      .then(runBuild)
      .catch(onError)
      .finally(() => {
        building = false
        if (pendingRebuild && !stopped) {
          pendingRebuild = false
          runNext()
        } else {
          resolveIdleWaiters()
        }
      })
  }

  function schedule() {
    if (stopped) return
    clearTimeout(timer)
    timer = setTimeout(() => {
      timer = undefined
      if (building) {
        pendingRebuild = true
        return
      }
      runNext()
    }, debounceMs)
  }

  return {
    start: runNext,
    schedule,
    stop() {
      stopped = true
      clearTimeout(timer)
      timer = undefined
      pendingRebuild = false
      resolveIdleWaiters()
    },
    waitForIdle() {
      if (!timer && !building && !pendingRebuild) return Promise.resolve()
      return new Promise((resolve) => idleWaiters.push(resolve))
    },
    getState() {
      return { building, pendingRebuild, scheduled: Boolean(timer), stopped }
    },
  }
}

function runCommand(args) {
  const command = 'pnpm'
  const isWindows = process.platform === 'win32'
  const executable = isWindows ? process.env.ComSpec || 'cmd.exe' : command
  const commandArgs = isWindows ? ['/d', '/c', `${command} ${args.join(' ')}`] : args
  return new Promise((resolve, reject) => {
    const child = spawn(executable, commandArgs, {
      cwd: workspaceRoot,
      stdio: 'inherit',
    })
    child.once('error', reject)
    child.once('close', (code, signal) => {
      if (code === 0) {
        resolve()
        return
      }
      reject(
        new Error(
          `${command} ${args.join(' ')} exited ${signal ? `from ${signal}` : `with code ${code}`}.`,
        ),
      )
    })
  })
}

async function runFullBuild() {
  console.log('[watch-build] Regenerating theme source files...')
  await runCommand(['run', 'theme:generate'])
  console.log('[watch-build] Building @ftsukic/tsuki...')
  await runCommand(['run', 'build'])
  console.log('[watch-build] Build completed.')
}

function reportBuildError(error) {
  console.error('[watch-build] Build failed; waiting for the next source change to retry.')
  console.error(error)
}

async function main(args = process.argv.slice(2)) {
  const unknownArgs = args.filter((argument) => argument !== '--once')
  if (unknownArgs.length > 0) {
    throw new Error(`Unknown argument: ${unknownArgs.join(', ')}`)
  }

  if (args.includes('--once')) {
    await runFullBuild()
    return
  }

  const queue = createBuildQueue(runFullBuild, { onError: reportBuildError })
  let watcher
  let stopping = false

  function stop(exitCode) {
    if (stopping) return
    stopping = true
    process.exitCode = exitCode
    watcher?.close()
    queue.stop()
    queue.waitForIdle().then(() => console.log('[watch-build] Stopped.'))
  }

  try {
    watcher = fs.watch(sourceRoot, { recursive: true }, (_eventType, filename) => {
      // Unnamed events cannot be filtered and could be generated theme writes.
      if (filename == null) return
      const filePath = path.resolve(sourceRoot, filename.toString())
      if (!shouldWatchFile(filePath)) return
      if (isThemeSourceFile(filePath)) {
        console.log(`[watch-build] Theme source changed: ${filename.toString()}`)
      }
      queue.schedule()
    })
    watcher.on('error', (error) => {
      console.error('[watch-build] Source watcher failed.')
      console.error(error)
      stop(1)
    })
    process.once('SIGINT', () => stop(130))
    process.once('SIGTERM', () => stop(0))
    console.log(`[watch-build] Watching ${path.relative(workspaceRoot, sourceRoot)}...`)
    queue.start()
  } catch (error) {
    stop(1)
    throw error
  }
}

if (require.main === module) {
  main().catch((error) => {
    console.error('[watch-build] Unable to start or complete the build.')
    console.error(error)
    process.exitCode = 1
  })
}

module.exports = { createBuildQueue, isThemeSourceFile, shouldWatchFile }
