import { configApp } from '@adonisjs/eslint-config'

const MODULE_BORDER = {
  regex: '^#modules/[^/]+/(?!index$)',
  message: 'Use the index file of the other module.',
}
// Modules are flat folders, so "../" always leaves the module.
const MODULE_ESCAPE = {
  regex: '^\\.\\./(?!\\.\\./\\.\\./inertia/lib/)',
  message: 'Use "#modules/<name>/index" for another module.',
}
const NO_MODULES = { regex: '^#modules/', message: 'The tripo module must not use other modules.' }

const restrictImports = (...patterns) => ({
  '@typescript-eslint/no-restricted-imports': ['error', { patterns }],
})

export default configApp(
  { files: ['app/**/*.ts'], rules: restrictImports(MODULE_BORDER) },
  { files: ['app/modules/**/*.ts'], rules: restrictImports(MODULE_BORDER, MODULE_ESCAPE) },
  { files: ['app/modules/tripo/**/*.ts'], rules: restrictImports(NO_MODULES, MODULE_ESCAPE) }
)
