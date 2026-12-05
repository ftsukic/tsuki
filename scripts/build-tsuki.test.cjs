const assert = require('node:assert/strict')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const test = require('node:test')

const { buildTsuki, syncDirectory } = require('./build-tsuki.cjs')

function createDirectory() {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'tsuki-build-test-'))
}

function writeFile(root, relativePath, content) {
  const filePath = path.join(root, relativePath)
  fs.mkdirSync(path.dirname(filePath), { recursive: true })
  fs.writeFileSync(filePath, content)
  return filePath
}

test('keeps an existing module entry available while replacing staged files', (t) => {
  const root = createDirectory()
  t.after(() => fs.rmSync(root, { recursive: true, force: true }))
  const stagingDir = path.join(root, 'staging')
  const distDir = path.join(root, 'dist')
  fs.mkdirSync(stagingDir)
  const moduleEntry = writeFile(distDir, 'module/index.js', 'old entry')
  writeFile(stagingDir, 'module/index.js', 'new entry')

  const originalRename = fs.renameSync
  const checked = []
  fs.renameSync = function checkModuleEntry(source, target) {
    if (target === moduleEntry) {
      assert.equal(fs.existsSync(moduleEntry), true)
      checked.push('before')
    }
    try {
      return originalRename.call(fs, source, target)
    } finally {
      if (target === moduleEntry) {
        assert.equal(fs.existsSync(moduleEntry), true)
        checked.push('after')
      }
    }
  }
  try {
    syncDirectory(stagingDir, distDir)
  } finally {
    fs.renameSync = originalRename
  }

  assert.deepEqual(checked, ['before', 'after'])
  assert.equal(fs.readFileSync(moduleEntry, 'utf8'), 'new entry')
})

test('does not rewrite files whose bytes are unchanged', (t) => {
  const root = createDirectory()
  t.after(() => fs.rmSync(root, { recursive: true, force: true }))
  const stagingDir = path.join(root, 'staging')
  const distDir = path.join(root, 'dist')
  fs.mkdirSync(stagingDir)
  writeFile(distDir, 'module/index.js', 'same bytes')
  writeFile(stagingDir, 'module/index.js', 'same bytes')

  const originalWrite = fs.writeFileSync
  const originalRename = fs.renameSync
  let writes = 0
  fs.writeFileSync = function countWrites(...args) {
    writes += 1
    return originalWrite.apply(fs, args)
  }
  fs.renameSync = function countRenames(...args) {
    writes += 1
    return originalRename.apply(fs, args)
  }
  try {
    syncDirectory(stagingDir, distDir)
  } finally {
    fs.writeFileSync = originalWrite
    fs.renameSync = originalRename
  }

  assert.equal(writes, 0)
})

test('removes stale files and directories after updating staged files', (t) => {
  const root = createDirectory()
  t.after(() => fs.rmSync(root, { recursive: true, force: true }))
  const stagingDir = path.join(root, 'staging')
  const distDir = path.join(root, 'dist')
  fs.mkdirSync(stagingDir)
  writeFile(stagingDir, 'module/index.js', 'new entry')
  writeFile(distDir, 'module/index.js', 'old entry')
  writeFile(distDir, 'module/obsolete.js', 'stale')
  writeFile(distDir, 'old/unused.js', 'stale')
  fs.mkdirSync(path.join(distDir, 'empty-old'))

  syncDirectory(stagingDir, distDir)

  assert.equal(fs.existsSync(path.join(distDir, 'module/index.js')), true)
  assert.equal(fs.existsSync(path.join(distDir, 'module/obsolete.js')), false)
  assert.equal(fs.existsSync(path.join(distDir, 'old')), false)
  assert.equal(fs.existsSync(path.join(distDir, 'empty-old')), false)
})

test('preserves dist and removes staging when the build fails', async (t) => {
  const packageRoot = createDirectory()
  t.after(() => fs.rmSync(packageRoot, { recursive: true, force: true }))
  const entry = writeFile(packageRoot, 'dist/module/index.js', 'working build')
  const expectedError = new Error('simulated Bob failure')
  let copiedTheme = false

  await assert.rejects(
    buildTsuki({
      packageRoot,
      build: async () => {
        throw expectedError
      },
      copyTheme: async () => {
        copiedTheme = true
      },
    }),
    expectedError,
  )

  assert.equal(fs.readFileSync(entry, 'utf8'), 'working build')
  assert.equal(copiedTheme, true)
  assert.deepEqual(fs.readdirSync(packageRoot), ['dist'])
})
