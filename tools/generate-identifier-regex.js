/* eslint-disable camelcase -- Unicode API */
// Based on https://gist.github.com/mathiasbynens/6334847 by @mathias
import {writeFile} from 'node:fs/promises';
import {join} from 'node:path';

import regenerate from 'regenerate';

// Which Unicode version should be used?
import pkg from '../package.json' with {type: 'json'};

const __dirname = import.meta.dirname;

const dependencies = Object.keys(pkg.devDependencies);
const unicodeDep = dependencies.find((name) => (/^@unicode\/unicode-\d/v).test(name));
if (!unicodeDep) {
  throw new Error('Unicode dependency not found');
}
const version = unicodeDep.match(/\D+(?<version>.+)$/v)?.groups?.version ?? '';

// Set up a shorthand function to import Unicode data.
/**
 * @param {string} what
 * @returns {Promise<string[]>}
 */
const get = async function (what) {
  return (await import(`@unicode/unicode-${version}/${what}/code-points.js`)).default;
};

// Get the Unicode categories needed to construct the ES5 regex.
const Lu = await get('General_Category/Uppercase_Letter');
const Ll = await get('General_Category/Lowercase_Letter');
const Lt = await get('General_Category/Titlecase_Letter');
const Lm = await get('General_Category/Modifier_Letter');
const Lo = await get('General_Category/Other_Letter');
const Nl = await get('General_Category/Letter_Number');
const Mn = await get('General_Category/Nonspacing_Mark');
const Mc = await get('General_Category/Spacing_Mark');
const Nd = await get('General_Category/Decimal_Number');
const Pc = await get('General_Category/Connector_Punctuation');

const es5regexes = (function () { // ES 5.1
// https://mathiasbynens.be/notes/javascript-identifiers#valid-identifier-names
const identifierStart = regenerate().
  add(Lu, Ll, Lt, Lm, Lo, Nl).
  removeRange(0x010000, 0x10FFFF). // remove astral symbols
  removeRange(0x00, 0x7F); // remove ASCII symbols (esutils-specific)
const identifierStartCodePoints = identifierStart.toArray();
const identifierPart = regenerate(identifierStartCodePoints).
  add('\u{200C}', '\u{200D}', Mn, Mc, Nd, Pc).
  removeRange(0x010000, 0x10FFFF). // remove astral symbols
  removeRange(0x00, 0x7F); // remove ASCII symbols (esutils-specific)
return {
  NonAsciiIdentifierStart: `/${identifierStart}/`,
  NonAsciiIdentifierPart: `/${identifierPart}/`
};
}());

// Get the Unicode properties needed to construct the ES6 regex.
const ID_Start = await get('Binary_Property/ID_Start');
const ID_Continue = await get('Binary_Property/ID_Continue');
const Other_ID_Start = await get('Binary_Property/Other_ID_Start');

const es6regexes = (function () {
// https://ecma-international.org/ecma-262/6.0/#sec-identifier-names-static-semantics-early-errors
// https://unicode.org/reports/tr31/#Default_Identifier_Syntax
// https://bugs.ecmascript.org/show_bug.cgi?id=2717#c0
const identifierStart = regenerate(ID_Start).
// Note: this already includes `Other_ID_Start`. https://git.io/wRCAfQ
  removeRange(0x00, 0x7F); // remove ASCII symbols (esutils-specific)
const identifierPart = regenerate(ID_Continue).
// Note: `ID_Continue` already includes `Other_ID_Continue`. https://git.io/wRCAfQ
  add(Other_ID_Start).
  add('\u{200C}', '\u{200D}').
  removeRange(0x00, 0x7F); // remove ASCII symbols (esutils-specific)

return {
  NonAsciiIdentifierStart: `/${identifierStart}/`,
  NonAsciiIdentifierPart: `/${identifierPart}/`
};
}());

await writeFile(
  join(__dirname, '../src/es5-identifier.js'),
  `// DO NOT EDIT -- File auto-generated from /tools/generate-identifier-regex.js

// ECMAScript 5.1/Unicode v${version} NonAsciiIdentifierStart:
const NonAsciiIdentifierStart = ${es5regexes.NonAsciiIdentifierStart};

// ECMAScript 5.1/Unicode v${version} NonAsciiIdentifierPart:
const NonAsciiIdentifierPart = ${es5regexes.NonAsciiIdentifierPart};

export { NonAsciiIdentifierStart, NonAsciiIdentifierPart };
`
);

await writeFile(
  join(__dirname, '../src/es6-identifier.js'),
  `// DO NOT EDIT -- File auto-generated from /tools/generate-identifier-regex.js

// ECMAScript 6/Unicode v${version} NonAsciiIdentifierStart:
const NonAsciiIdentifierStart = ${es6regexes.NonAsciiIdentifierStart};

// ECMAScript 6/Unicode v${version} NonAsciiIdentifierPart:
const NonAsciiIdentifierPart = ${es6regexes.NonAsciiIdentifierPart};

export { NonAsciiIdentifierStart, NonAsciiIdentifierPart };
`
);
