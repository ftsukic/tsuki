const { spawn } = require('node:child_process')
const fs = require('node:fs')
const path = require('node:path')

const workspaceRoot = path.resolve(__dirname, '..')
const defaultPackageRoot = path.join(workspaceRoot, 'packages', 'tsuki')

function listTree(root, relativePath = '', entries = new Map()) {
  for (const entry of fs.readdirSync(path.join(root, relativePath), { withFileTypes: true })) {
    const childPath = relativePath ? path.join(relativePath, entry.name) : entry.name
    const absolutePath = path.join(root, childPath)
    if (entry.isDirectory()) {
      entries.set(childPath, 'directory')
      listTree(root, childPath, entries)
    } else if (entry.isFile()) {
      entries.set(childPath, 'file')
    } else {
      throw new Error(`Unsupported build output entry: ${absolutePath}`)
    }
  }
  return entries
}

function replaceFile(targetPath, content) {
  const temporaryPath = `${targetPath}.${process.pid}-${Date.now()}.tmp`
  fs.writeFileSync(temporaryPath, content)
  try {
    fs.renameSync(temporaryPath, targetPath)
  } catch (error) {
    if (!['EACCES', 'EBUSY', 'EPERM'].includes(error.code)) throw error
    fs.writeFileSync(targetPath, content)
  } finally {
    if (fs.existsSync(temporaryPath)) fs.unlinkSync(temporaryPath)
  }
}

function syncDirectory(stagingDir, distDir) {
  const sourceRoot = path.resolve(stagingDir)
  const targetRoot = path.resolve(distDir)
  if (sourceRoot === targetRoot) throw new Error('Staging and dist directories must be different.')

  const entries = listTree(sourceRoot)

  // Update the complete staged output first so existing files remain available during sync.
  for (const [relativePath, type] of entries) {
    const sourcePath = path.join(sourceRoot, relativePath)
    const targetPath = path.join(targetRoot, relativePath)
    if (type === 'directory') {
      if (fs.existsSync(targetPath) && !fs.statSync(targetPath).isDirectory()) {
        fs.rmSync(targetPath, { force: true })
      }
      fs.mkdirSync(targetPath, { recursive: true })
      continue
    }

    fs.mkdirSync(path.dirname(targetPath), { recursive: true })
    if (fs.existsSync(targetPath) && fs.statSync(targetPath).isDirectory()) {
      fs.rmSync(targetPath, { recursive: true, force: true })
    }
    const content = fs.readFileSync(sourcePath)
    if (fs.existsSync(targetPath) && fs.readFileSync(targetPath).equals(content)) continue
    replaceFile(targetPath, content)
  }

  // Remove stale files and directories only after all staged files have been written.
  function removeStale(targetPath, relativePath = '') {
    for (const entry of fs.readdirSync(targetPath, { withFileTypes: true })) {
      const childRelativePath = relativePath ? path.join(relativePath, entry.name) : entry.name
      const childPath = path.join(targetPath, entry.name)
      const expectedType = entries.get(childRelativePath)
      if (expectedType === 'directory' && entry.isDirectory()) {
        removeStale(childPath, childRelativePath)
      } else if (expectedType !== 'file' || !entry.isFile()) {
        fs.rmSync(childPath, { recursive: true, force: true })
      }
    }
  }

  if (fs.existsSync(targetRoot)) removeStale(targetRoot)
}

function run(command, args, cwd) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { cwd, stdio: 'inherit' })
    child.once('error', reject)
    child.once('close', (code, signal) => {
      if (code === 0) {
        resolve()
      } else {
        reject(new Error(`${path.basename(command)} exited ${signal || `with code ${code}`}.`))
      }
    })
  })
}

function packageForStaging(packageRoot, builderRoot) {
  const packageJson = JSON.parse(fs.readFileSync(path.join(packageRoot, 'package.json'), 'utf8'))
  const bobConfig = packageJson['react-native-builder-bob']
  const packagePath = (value) =>
    typeof value === 'string' ? value.replace('./dist/', './../') : value
  const mapPaths = (value) => {
    if (typeof value === 'string') return packagePath(value)
    if (!value || typeof value !== 'object') return value
    return Object.fromEntries(Object.entries(value).map(([key, nested]) => [key, mapPaths(nested)]))
  }

  const projectPath = path.relative(builderRoot, path.join(packageRoot, 'tsconfig.build.json'))
  return {
    ...packageJson,
    source: path.relative(builderRoot, path.join(packageRoot, 'src', 'index.ts')),
    main: '../commonjs/index.js',
    module: '../module/index.js',
    'react-native': '../module/index.js',
    types: '../typescript/commonjs/index.d.ts',
    exports: mapPaths(packageJson.exports),
    'react-native-builder-bob': {
      ...bobConfig,
      source: path.resolve(packageRoot, bobConfig.source),
      output: '..',
      targets: bobConfig.targets.map((target) => {
        if (Array.isArray(target) && target[0] === 'typescript') {
          return [target[0], { ...target[1], project: projectPath }]
        }
        return target
      }),
    },
  }
}

async function buildWithBob(stagingDir, packageRoot) {
  const builderRoot = path.join(stagingDir, '.bob')
  fs.mkdirSync(builderRoot, { recursive: true })
  fs.writeFileSync(
    path.join(builderRoot, 'package.json'),
    JSON.stringify(packageForStaging(packageRoot, builderRoot), null, 2),
  )
  fs.symlinkSync(
    path.join(packageRoot, 'node_modules'),
    path.join(builderRoot, 'node_modules'),
    process.platform === 'win32' ? 'junction' : 'dir',
  )

  const bobCli = path.join(packageRoot, 'node_modules', 'react-native-builder-bob', 'bin', 'bob')
  await run(process.execPath, [bobCli, 'build'], builderRoot)
  fs.rmSync(builderRoot, { recursive: true, force: true })
}

function copyThemeAssets(themeOutputDir, packageRoot) {
  const scriptPath = path.join(workspaceRoot, 'scripts', 'copy-theme-assets.cjs')
  return run(process.execPath, [scriptPath, '--out-dir', themeOutputDir], packageRoot)
}

function createStagingDir(packageRoot) {
  const timestamp = Date.now()
  let attempt = 0
  while (true) {
    const suffix = attempt === 0 ? timestamp : `${timestamp}-${attempt}`
    const stagingDir = path.join(packageRoot, `.dist-staging-${process.pid}-${suffix}`)
    try {
      fs.mkdirSync(stagingDir)
      return stagingDir
    } catch (error) {
      if (error.code !== 'EEXIST') throw error
      attempt += 1
    }
  }
}

async function buildTsuki({
  packageRoot = defaultPackageRoot,
  build = buildWithBob,
  copyTheme = copyThemeAssets,
} = {}) {
  const stagingDir = createStagingDir(packageRoot)
  try {
    await copyTheme(path.join(stagingDir, 'theme'), packageRoot)
    await build(stagingDir, packageRoot)
    syncDirectory(stagingDir, path.join(packageRoot, 'dist'))
  } finally {
    fs.rmSync(stagingDir, { recursive: true, force: true })
  }
}

if (require.main === module) {
  buildTsuki().catch((error) => {
    console.error('[build-tsuki] Build failed.')
    console.error(error)
    process.exitCode = 1
  })
}

module.exports = { buildTsuki, syncDirectory }
