import terser from '@rollup/plugin-terser';

import babel from '@rollup/plugin-babel';

/**
 * @param {object} [config]
 * @param {boolean} [config.minifying]
 * @param {string} [config.format]
 * @returns {import('rollup').RollupPlugin}
 */
function getRollupObject ({minifying, format = 'umd'} = {}) {
  const nonMinified = {
    input: 'src/utils.js',
    output: {
      format,
      sourcemap: minifying,
      file: `dist/esutils${
        format === 'umd' ? '' : `.${format}`
      }${minifying ? '.min' : ''}.js`,
      name: 'esutils'
    },
    plugins: [
      babel({
        babelHelpers: 'bundled'
      })
    ]
  };
  if (minifying) {
    nonMinified.plugins.push(terser());
  }
  return nonMinified;
}

export default [
  getRollupObject({minifying: true, format: 'umd'}),
  getRollupObject({minifying: false, format: 'umd'}),
  getRollupObject({minifying: true, format: 'esm'}),
  getRollupObject({minifying: false, format: 'esm'})
];
