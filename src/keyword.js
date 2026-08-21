/*
  Copyright (C) 2013 Yusuke Suzuki <utatane.tea@gmail.com>

  Redistribution and use in source and binary forms, with or without
  modification, are permitted provided that the following conditions are met:

    * Redistributions of source code must retain the above copyright
      notice, this list of conditions and the following disclaimer.
    * Redistributions in binary form must reproduce the above copyright
      notice, this list of conditions and the following disclaimer in the
      documentation and/or other materials provided with the distribution.

  THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS"
  AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE
  IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE
  ARE DISCLAIMED. IN NO EVENT SHALL <COPYRIGHT HOLDER> BE LIABLE FOR ANY
  DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES
  (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES;
  LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND
  ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT
  (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF
  THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.
*/

import * as code from './code.js';

/**
 *
 * @param {string} id
 * @returns {boolean}
 */
function isStrictModeReservedWordES6 (id) {
  switch (id) {
  case 'implements':
  case 'interface':
  case 'package':
  case 'private':
  case 'protected':
  case 'public':
  case 'static':
  case 'let':
    return true;
  default:
    return false;
  }
}

/**
 *
 * @param {string} id
 * @param {boolean} [strict]
 * @returns {boolean}
 */
function isKeywordES6 (id, strict) {
  if (strict && isStrictModeReservedWordES6(id)) {
    return true;
  }

  switch (id.length) {
  case 2:
    return ['if', 'in', 'do'].includes(id);
  case 3:
    return ['var', 'for', 'new', 'try'].includes(id);
  case 4:
    return ['this', 'else', 'case', 'void', 'with', 'enum'].includes(id);
  case 5:
    return ['while', 'break', 'catch', 'throw', 'const', 'yield', 'class', 'super'].includes(id);
  case 6:
    return ['return', 'typeof', 'delete', 'switch', 'export', 'import'].includes(id);
  case 7:
    return ['default', 'finally', 'extends'].includes(id);
  case 8:
    return ['function', 'continue', 'debugger'].includes(id);
  case 10:
    return (id === 'instanceof');
  default:
    return false;
  }
}

/**
 *
 * @param {string} id
 * @param {boolean} [strict]
 * @returns {boolean}
 */
function isKeywordES5 (id, strict) {
  // yield should not be treated as keyword under non-strict mode.
  if (!strict && id === 'yield') {
    return false;
  }
  return isKeywordES6(id, strict);
}

/**
 *
 * @param {string} id
 * @param {boolean} [strict]
 * @returns {boolean}
 */
function isReservedWordES5 (id, strict) {
  return id === 'null' || id === 'true' || id === 'false' || isKeywordES5(id, strict);
}

/**
 *
 * @param {string} id
 * @param {boolean} [strict]
 * @returns {boolean}
 */
function isReservedWordES6 (id, strict) {
  return id === 'null' || id === 'true' || id === 'false' || isKeywordES6(id, strict);
}

/**
 *
 * @param {string} id
 * @returns {boolean}
 */
function isRestrictedWord (id) {
  return id === 'eval' || id === 'arguments';
}

/**
 *
 * @param {string} id
 * @returns {boolean}
 */
function isIdentifierNameES5 (id) {
  if (id.length === 0) {
    return false;
  }

  const ch = /** @type {number} */ (id.codePointAt(0));
  if (!code.isIdentifierStartES5(ch)) {
    return false;
  }

  for (let i = 1, iz = id.length; i < iz; ++i) {
    const c = id.codePointAt(i);
    if (!code.isIdentifierPartES5(/** @type {number} */ (c))) {
      return false;
    }
  }
  return true;
}

/**
 *
 * @param {number} lead
 * @param {number} trail
 * @returns {number}
 */
function decodeUtf16 (lead, trail) {
  return ((lead - 0xD800) * 0x400) + (trail - 0xDC00) + 0x10000;
}

/**
 *
 * @param {string} id
 * @returns {boolean}
 */
function isIdentifierNameES6 (id) {
  if (id.length === 0) {
    return false;
  }

  let check = code.isIdentifierStartES6;
  for (let i = 0, iz = id.length; i < iz; ++i) {
    // eslint-disable-next-line unicorn/prefer-code-point -- Want surrogates
    let ch = id.charCodeAt(i);
    if (ch >= 0xD800 && ch <= 0xDBFF) {
      ++i;
      if (i >= iz) {
        return false;
      }
      // eslint-disable-next-line unicorn/prefer-code-point -- Want surrogates
      const lowCh = id.charCodeAt(i);
      if (!(lowCh >= 0xDC00 && lowCh <= 0xDFFF)) {
        return false;
      }
      ch = decodeUtf16(ch, lowCh);
    }
    if (!check(ch)) {
      return false;
    }
    check = code.isIdentifierPartES6;
  }
  return true;
}

/**
 *
 * @param {string} id
 * @param {boolean} [strict]
 * @returns {boolean}
 */
function isIdentifierES5 (id, strict) {
  return isIdentifierNameES5(id) && !isReservedWordES5(id, strict);
}

/**
 *
 * @param {string} id
 * @param {boolean} [strict]
 * @returns {boolean}
 */
function isIdentifierES6 (id, strict) {
  return isIdentifierNameES6(id) && !isReservedWordES6(id, strict);
}

export {
  isKeywordES5,
  isKeywordES6,
  isReservedWordES5,
  isReservedWordES6,
  isRestrictedWord,
  isIdentifierNameES5,
  isIdentifierNameES6,
  isIdentifierES5,
  isIdentifierES6
};

/* vim: set sw=4 ts=4 et tw=80 : */
