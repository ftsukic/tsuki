const { getDefaultConfig } = require('expo/metro-config')
const path = require('node:path')
const fs = require('node:fs')
const { withNativewind } = require('nativewind/metro')

const config = getDefaultConfig(__dirname)
const v2SourceRoot = path.resolve(__dirname, '../../packages/tsuki/src')
const playgroundAssetsPrefix = '../../../../../../apps/playground/assets/'

config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (moduleName === '@ftsukic/tsuki') {
    return context.resolveRequest(context, v2SourceRoot, platform)
  }

  if (moduleName.startsWith('@tsuki-v2/')) {
    const subpath = moduleName.slice('@tsuki-v2/'.length)
    return context.resolveRequest(context, path.join(v2SourceRoot, subpath), platform)
  }

  const packageSubpathPrefix = '@ftsukic/tsuki/'
  if (moduleName.startsWith(packageSubpathPrefix)) {
    const subpath = moduleName.slice(packageSubpathPrefix.length)
    return context.resolveRequest(context, path.join(v2SourceRoot, subpath), platform)
  }

  if (moduleName.startsWith(playgroundAssetsPrefix)) {
    const assetPath = path.join(
      __dirname,
      'assets',
      moduleName.slice(playgroundAssetsPrefix.length),
    )
    return context.resolveRequest(context, assetPath, platform)
  }

  const origin =
    moduleName === 'nativewind' ? { ...context, originModulePath: __filename } : context
  return context.resolveRequest(origin, moduleName, platform)
}

// Theme controls override these defaults at runtime.
const themeCss = fs.readFileSync(path.join(v2SourceRoot, 'theme/theme.css'), 'utf8')
const themeVariables = [
  ...new Set([...themeCss.matchAll(/(--tsuki-[\w-]+):/g)].map((match) => match[1])),
]

module.exports = withNativewind(config, { inlineVariables: { exclude: themeVariables } })
