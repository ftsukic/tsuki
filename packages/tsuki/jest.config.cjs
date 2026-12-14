const path = require('node:path')

const nativeConfig = {
  displayName: 'native',
  rootDir: __dirname,
  preset: '@react-native/jest-preset',
  resolver: 'react-native-reanimated/jest/resolver',
  roots: ['<rootDir>/bak/src', '<rootDir>/src/__tests__/compat'],
  testMatch: ['**/*.test.ts', '**/*.test.tsx'],
  // This v1 package-entry contract targets a manifest absent from the archive.
  testPathIgnorePatterns: [
    '/node_modules/',
    '<rootDir>/bak/src/__tests__/portal-entry\\.test\\.ts$',
  ],
  transform: {
    '^.+\\.(js|jsx|ts|tsx)$': [
      'babel-jest',
      {
        configFile: path.resolve(__dirname, 'babel.config.cjs'),
      },
    ],
  },
  transformIgnorePatterns: [
    'node_modules/(?!(?:((jest-)?react-native|@react-native|react-native-gesture-handler|react-native-popover-view|react-native-reanimated|react-native-worklets)/|\\.pnpm/))',
    'node_modules/\\.pnpm/(?!(?:((jest-)?react-native|@react-native\\+[^@]+|react-native-gesture-handler|react-native-popover-view|react-native-reanimated|react-native-worklets)@))',
  ],
  setupFiles: ['<rootDir>/node_modules/react-native-gesture-handler/jestSetup.js'],
  setupFilesAfterEnv: ['<rootDir>/jest.setup.cjs'],
  moduleNameMapper: {
    '^react-native-teleport$': '<rootDir>/node_modules/react-native-teleport/jest/index.js',
    '^@ftsukic/tsuki/(.*)$': '<rootDir>/bak/src/$1',
    '^@ftsukic/tsuki$': '<rootDir>/bak/src',
    '^react$': '<rootDir>/node_modules/react',
    '^react/jsx-runtime$': '<rootDir>/node_modules/react/jsx-runtime',
    '^react-native$': '<rootDir>/node_modules/react-native',
    '^react-native-safe-area-context$': '<rootDir>/node_modules/react-native-safe-area-context',
  },
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx'],
}

module.exports = nativeConfig
