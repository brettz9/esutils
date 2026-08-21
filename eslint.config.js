import ashNazg from 'eslint-config-ash-nazg';

export default [
  {
    ignores: [
      'dist',
      'coverage',
      'src/es5-identifier.js',
      'src/es6-identifier.js'
    ]
  },
  ...ashNazg(['sauron', 'node']),
  {
    files: ['**/*.md/*.js'],
    languageOptions: {
      globals: {
        cond: 'readonly',
        consequent: 'readonly'
      }
    },
    rules: {
      'no-unused-expressions': 0,
      'no-unused-vars': 0
    }
  },
  {
    rules: {
      '@stylistic/max-len': 0
    }
  }
];
