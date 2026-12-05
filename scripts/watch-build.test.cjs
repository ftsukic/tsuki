const assert = require('node:assert/strict')
const path = require('node:path')
const { setImmediate: nextTurn } = require('node:timers/promises')
const { test } = require('node:test')
const { createBuildQueue, isThemeSourceFile, shouldWatchFile } = require('./watch-build.cjs')

test('source filter watches package source and ignores fixtures, tests, mocks, docs, and generated theme files', () => {
  const sourceRoot = path.resolve('workspace', 'packages', 'tsuki', 'src')
  const sourceFile = (...segments) => path.join(sourceRoot, ...segments)

  assert.equal(shouldWatchFile(sourceFile('button', 'button.tsx'), sourceRoot), true)
  for (const ignoredPath of [
    sourceFile('__tests__', 'watch.test.ts'),
    sourceFile('button', '__fixtures__', 'example.tsx'),
    sourceFile('button', '__mocks__', 'mock.ts'),
    sourceFile('button', 'README.MD'),
    sourceFile('theme', 'theme.css'),
    sourceFile('theme', 'nativewind-v4-preset.cjs'),
    sourceFile('theme', 'nativewind-v5.css'),
    sourceFile('theme', 'theme-variables.cjs'),
    sourceFile('style', 'tsuki-tw-merge.ts'),
    path.resolve(sourceRoot, '..', '..', 'tsuki-other', 'src', 'index.ts'),
  ]) {
    assert.equal(shouldWatchFile(ignoredPath, sourceRoot), false, ignoredPath)
  }
})

test('theme changes are limited to defaults and serializer sources', () => {
  const sourceRoot = path.resolve('workspace', 'packages', 'tsuki', 'src')

  assert.equal(isThemeSourceFile(path.join(sourceRoot, 'theme', 'defaults.ts'), sourceRoot), true)
  assert.equal(
    isThemeSourceFile(path.join(sourceRoot, 'theme', 'serialize-theme.ts'), sourceRoot),
    true,
  )
  assert.equal(isThemeSourceFile(path.join(sourceRoot, 'theme', 'types.ts'), sourceRoot), false)
})

test('build queue debounces changes and runs at most one rebuild after an in-flight build', async () => {
  let finishFirstBuild
  let concurrentBuilds = 0
  let maxConcurrentBuilds = 0
  let callCount = 0
  const queue = createBuildQueue(
    () => {
      callCount += 1
      concurrentBuilds += 1
      maxConcurrentBuilds = Math.max(maxConcurrentBuilds, concurrentBuilds)
      const complete = () => {
        concurrentBuilds -= 1
      }
      if (callCount === 1) {
        return new Promise((resolve) => {
          finishFirstBuild = () => {
            complete()
            resolve()
          }
        })
      }
      complete()
      return Promise.resolve()
    },
    { debounceMs: 0, onError: (error) => assert.fail(error) },
  )

  queue.start()
  await nextTurn()
  queue.schedule()
  queue.schedule()
  await new Promise((resolve) => setTimeout(resolve, 5))
  assert.equal(callCount, 1)
  assert.equal(queue.getState().pendingRebuild, true)

  finishFirstBuild()
  await queue.waitForIdle()
  assert.equal(callCount, 2)
  assert.equal(maxConcurrentBuilds, 1)
  queue.stop()
})
